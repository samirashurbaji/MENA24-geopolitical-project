import sys, os, time, json, re, torch, pickle
import pandas as pd, numpy as np
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from transformers import AutoTokenizer, AutoModel, pipeline as hf_pipeline
from fastapi.middleware.cors import CORSMiddleware

sys.path.append(os.path.dirname(__file__))
from text_preprocessor import GeopoliticalTextPreprocessor
from ner_module import predict_entities as predict_entities_ar

# ═══════════════ الإعدادات الأساسية ═══════════════
device = torch.device("mps" if torch.backends.mps.is_available() else "cpu")
preprocessor = GeopoliticalTextPreprocessor()

# ═══════════════ Geo Database ═══════════════
GEO_DB = {
    "سوريا": (34.8021, 38.9968), "العراق": (33.2232, 43.6793),
    "إيران": (32.4279, 53.6880), "تركيا": (38.9637, 35.2433),
    "إسرائيل": (31.0461, 34.8516), "فلسطين": (31.9474, 35.2272),
    "غزة": (31.5017, 34.4668), "لبنان": (33.8547, 35.8623),
    "الأردن": (30.5852, 36.2384), "مصر": (26.8206, 30.8025),
    "السعودية": (23.8859, 45.0792), "اليمن": (15.5527, 48.5164),
    "الإمارات": (23.4241, 53.8478), "الكويت": (29.3117, 47.4818),
    "قطر": (25.3548, 51.1839), "ليبيا": (26.3351, 17.2283),
}

def clean_location_name(name):
    name = name.strip().replace(" - ", "-")
    en_to_ar = {"Syria":"سوريا","Iraq":"العراق","Iran":"إيران","Turkey":"تركيا",
                "Israel":"إسرائيل","Palestine":"فلسطين","Lebanon":"لبنان",
                "Jordan":"الأردن","Egypt":"مصر","Saudi Arabia":"السعودية",
                "Yemen":"اليمن","Libya":"ليبيا"}
    return en_to_ar.get(name, name)

def resolve_location(name):
    name = clean_location_name(name)
    if name in GEO_DB:
        lat, lon = GEO_DB[name]
        return {"location_name": name, "coordinates": [lat, lon], "radius_km": 50, "accuracy": "high"}
    return {"location_name": name, "coordinates": [0.0, 0.0], "radius_km": 0, "accuracy": "low"}

# ═══════════════ NER ═══════════════
ner_arabic = hf_pipeline("ner", model="CAMeL-Lab/bert-base-arabic-camelbert-mix-ner", aggregation_strategy="simple", device=-1)
ner_english = hf_pipeline("ner", model="dslim/bert-base-NER", aggregation_strategy="simple", device=-1)

def predict_entities_bilingual(text):
    arabic_chars = sum(1 for c in text if '\u0600' <= c <= '\u06FF')
    if arabic_chars > len(text) * 0.3:
        return predict_entities_ar(preprocessor.clean(text))
    else:
        raw = ner_english(text)
        result = []
        seen = set()
        type_map = {"PER": "PERS", "LOC": "LOC", "ORG": "ORG"}
        for ent in raw:
            word = ent['word'].strip()
            if float(ent['score']) < 0.85 or word.startswith("##") or len(word) < 2 or word in seen: continue
            seen.add(word)
            result.append({"text": word, "type": type_map.get(ent['entity_group'], "MISC")})
        return result

# ═══════════════ نموذج النصوص ═══════════════
MODEL_NAME = "aubmindlab/bert-base-arabertv2"
class GeopoliticalBERT(torch.nn.Module):
    def __init__(self):
        super().__init__()
        self.bert = AutoModel.from_pretrained(MODEL_NAME, attn_implementation='eager')
        h = self.bert.config.hidden_size
        self.risk_head = torch.nn.Sequential(torch.nn.Dropout(0.3), torch.nn.Linear(h,256), torch.nn.GELU(), torch.nn.Dropout(0.3), torch.nn.Linear(256,1))
        self.cat_head = torch.nn.Sequential(torch.nn.Dropout(0.3), torch.nn.Linear(h,4))
    def forward(self, ids, am):
        cls = self.bert(input_ids=ids, attention_mask=am).last_hidden_state[:,0,:]
        risk = torch.sigmoid(self.risk_head(cls))*100.0
        logits = self.cat_head(cls)
        return risk.view(-1), logits

model = GeopoliticalBERT().to(device)
model.load_state_dict(torch.load("geobert_enhanced.pt", map_location=device))
model.eval()
tokenizer = AutoTokenizer.from_pretrained(MODEL_NAME)

def predict_risk(text):
    enc = tokenizer(text, return_tensors='pt', truncation=True, max_length=256).to(device)
    with torch.no_grad():
        risk, cat_logits = model(enc['input_ids'], enc['attention_mask'])
        cat_id = torch.argmax(cat_logits, dim=1).item()
    return round(risk.item(),1), ['low','medium','high','critical'][cat_id]

# ═══════════════ نموذج التصعيد ═══════════════
try:
    with open("escalation_model.pkl", "rb") as f: esc_model = pickle.load(f)
    with open("escalation_columns.pkl", "rb") as f: esc_cols = pickle.load(f)
except:
    esc_model = None

def predict_escalation_prob(risk_score, risk_cat, hour=None):
    if esc_model is None: return 0.5
    import datetime
    if hour is None: hour = datetime.datetime.now().hour
    cat_vals = [0]*4
    if risk_cat=='low': cat_vals[0]=1
    elif risk_cat=='medium': cat_vals[1]=1
    elif risk_cat=='high': cat_vals[2]=1
    elif risk_cat=='critical': cat_vals[3]=1
    row = {'risk_score':risk_score, 'hour':hour, 'day_of_week':datetime.datetime.now().weekday()}
    for i,col in enumerate(['cat_low','cat_medium','cat_high','cat_critical']): row[col]=cat_vals[i]
    df = pd.DataFrame([row]).reindex(columns=esc_cols, fill_value=0).astype(float)
    return round(float(esc_model.predict_proba(df)[0,1]),2)

# ═══════════════ تحليل النص ═══════════════
def analyze(text, sources=[]):
    start = time.time()
    cleaned = preprocessor.clean(text)
    entities = predict_entities_bilingual(text)
    locations = [e for e in entities if e["type"]=="LOC"]
    raw_risk, risk_cat = predict_risk(cleaned)
    risk = max(raw_risk, 90) if risk_cat=='critical' else max(raw_risk, 70) if risk_cat=='high' else min(raw_risk, 55) if risk_cat=='medium' else min(raw_risk,25)
    geo = resolve_location(locations[0]["text"]) if locations else {"location_name":"unknown","coordinates":[0,0],"radius_km":0,"accuracy":"low"}
    esc_48 = predict_escalation_prob(risk, risk_cat)
    loc_names = [e["text"] for e in locations[:2]]
    loc_str = " و".join(loc_names) if loc_names else "المنطقة"
    pred = f"مرتفع احتمال تصعيد أمني في {loc_str} خلال 72 ساعة" if risk>=70 else f"توتر متوسط في {loc_str}" if risk>=35 else f"الوضع مستقر نسبياً في {loc_str}"
    return {
        "prediction_text": pred, "risk_score": float(risk), "risk_category": risk_cat,
        "geo_data": geo, "timeframe_hours": 72 if risk>=70 else 48 if risk>=35 else 24,
        "confidence": 0.88, "source_count": len(sources), "sources": sources,
        "entities": {"locations": [e["text"] for e in locations]},
        "escalation_probability_48h": esc_48,
        "processing_time_s": round(time.time()-start,3)
    }

# ═══════════════ Country Profile ═══════════════
COUNTRY_ALIASES = {"ksa":"Saudi Arabia","uae":"United Arab Emirates","usa":"United States"}

def _load_data():
    df = pd.read_csv("ucdp_mena_monthly.csv")
    df['year_month'] = pd.to_datetime(df['year_month'])
    return df

def _find_country(name):
    df = _load_data()
    search = name.strip().title()
    if search.lower() in COUNTRY_ALIASES: search = COUNTRY_ALIASES[search.lower()]
    match = df[df['country'].str.strip().str.title() == search]
    if len(match) > 0: return match
    match = df[df['country'].str.strip().str.title().str.startswith(search)]
    if len(match) > 0: return match
    return None

# ═══════════════ FastAPI ═══════════════
app = FastAPI(title="Geopolitical Risk AI – Complete API")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

class SingleRequest(BaseModel):
    text: str
    sources: list[str] = []

class BatchRequest(BaseModel):
    articles: list[SingleRequest]

@app.get("/health")
def health():
    return {"status": "healthy", "version": "3.0"}

@app.get("/countries")
def countries():
    df = _load_data()
    return sorted(df['country'].unique().tolist())

@app.get("/predict/{country}")
def predict_country(country: str):
    match = _find_country(country)
    if match is None: raise HTTPException(404, f"Country '{country}' not found")
    latest = match.iloc[-1]
    return {
        "country": latest['country'],
        "last_updated": str(latest['year_month']),
        "fatalities": int(latest['fatalities']),
        "events": int(latest['event_count'])
    }

@app.get("/country/{country}")
def country_profile(country: str, months: int = 6):
    match = _find_country(country)
    if match is None: raise HTTPException(404, f"Country '{country}' not found")
    data = match.tail(months)
    return {
        "country": data.iloc[-1]['country'],
        "history": [{"period": str(row['year_month']), "fatalities": int(row['fatalities']), "events": int(row['event_count'])} for _, row in data.iterrows()]
    }

@app.get("/dashboard")
def dashboard():
    df = _load_data()
    latest = df[df['year_month'] == df['year_month'].max()]
    return latest[['country','fatalities','event_count']].to_dict(orient='records')

@app.get("/heatmap")
def heatmap():
    df = _load_data()
    return [{"country": row['country'], "fatalities": int(row['fatalities']), "events": int(row['event_count'])} for _, row in df.iterrows()]

@app.get("/alerts")
def alerts():
    df = _load_data()
    latest = df[df['year_month'] == df['year_month'].max()]
    high_risk = latest[latest['fatalities'] > 50]
    return [{"country": row['country'], "alert": "High", "fatalities": int(row['fatalities'])} for _, row in high_risk.iterrows()]

@app.post("/analyze")
def analyze_endpoint(req: SingleRequest):
    return analyze(req.text, req.sources)

@app.post("/analyze/batch")
def analyze_batch(req: BatchRequest):
    results = [analyze(a.text, a.sources) for a in req.articles[:20]]
    return {"count": len(results), "results": results}
