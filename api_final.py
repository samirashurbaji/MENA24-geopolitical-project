import requests
import json

BASE = "http://localhost:8005"

def test(name, method, url, data=None):
    """Run a test and print results."""
    print(f"\n{'='*70}")
    print(f"  TEST: {name}")
    print(f"  {method} {url}")
    print(f"{'='*70}")

    try:
        if method == "GET":
            r = requests.get(url, timeout=30)
        else:
            r = requests.post(url, json=data, timeout=30)

        if r.status_code == 200:
            result = r.json()
            print(json.dumps(result, ensure_ascii=False, indent=2))
            print(f"\n  ✓ Status: {r.status_code}")
        else:
            print(f"\n  ✗ Status: {r.status_code}")
            print(f"  Error: {r.text}")
    except requests.ConnectionError:
        print("  ✗ الـ API مش شغال — شغله أولاً بـ:")
        print("    uvicorn geopolitical_api:app --port 8005")
    except Exception as e:
        print(f"  ✗ Error: {e}")

test("Health Check", "GET", f"{BASE}/health")

test("Countries List", "GET", f"{BASE}/countries")

test("Predict — سوريا (عربي)", "GET", f"{BASE}/predict/سوريا")

test("Predict — syria (lowercase)", "GET", f"{BASE}/predict/syria")

test("Predict — leb (partial)", "GET", f"{BASE}/predict/leb")

test("Predict — ksa (alias)", "GET", f"{BASE}/predict/ksa")

test("Country Profile — العراق", "GET", f"{BASE}/country/العراق?months=6")

test("Dashboard", "GET", f"{BASE}/dashboard")

test("Heatmap", "GET", f"{BASE}/heatmap")

test("Alerts", "GET", f"{BASE}/alerts")

test(
    "Analyze — خبر تصعيد عربي",
    "POST",
    f"{BASE}/analyze",
    {
        "text": "شنّت القوات الإسرائيلية غارات جوية مكثفة على مواقع في جنوب لبنان فجر اليوم، ما أدى إلى مقتل 15 شخصاً وإصابة العشرات. وأعلن حزب الله إطلاق صواريخ باتجاه الجليل الأعلى رداً على القصف. وحذّر المتحدث باسم الجيش الإسرائيلي من عملية برية واسعة النطاق إذا استمرت الهجمات الصاروخية.",
        "sources": ["العربية", "الجزيرة", "رويترز"]
    }
)

test(
    "Analyze — توتر متوسط",
    "POST",
    f"{BASE}/analyze",
    {
        "text": "أعلنت وزارة الخارجية التركية استدعاء السفير السوري للاحتجاج على تحركات عسكرية قرب الحدود المشتركة. وقالت مصادر دبلوماسية إن أنقرة قد تعزز انتشار قواتها في شمال سوريا إذا لم تتوقف التحركات. من جهتها، نفت دمشق أي تصعيد ودعت إلى حوار مباشر.",
        "sources": ["الأناضول", "سانا"]
    }
)

test(
    "Analyze — وضع مستقر",
    "POST",
    f"{BASE}/analyze",
    {
        "text": "وقّعت مصر والأردن اتفاقية تعاون اقتصادي جديدة تهدف إلى تعزيز التبادل التجاري بين البلدين. وأكد الرئيس المصري خلال المؤتمر الصحفي المشترك أن الاتفاقية ستسهم في تحقيق التنمية المستدامة. كما أشاد العاهل الأردني بالعلاقات الثنائية المتميزة بين البلدين.",
        "sources": ["الأهرام", "الرأي"]
    }
)

test(
    "Analyze — English escalation",
    "POST",
    f"{BASE}/analyze",
    {
        "text": "Iran's Revolutionary Guard launched a barrage of ballistic missiles targeting military installations in northern Iraq early Thursday, killing at least 12 people. The Pentagon condemned the attack and announced the deployment of additional carrier strike groups to the Persian Gulf. Iraqi officials called for an emergency UN Security Council session.",
        "sources": ["Reuters", "AP", "CNN"]
    }
)

test(
    "Analyze — English diplomatic",
    "POST",
    f"{BASE}/analyze",
    {
        "text": "Saudi Arabia and Iran held a third round of diplomatic talks in Beijing, with both sides expressing optimism about restoring full diplomatic relations. The Chinese foreign ministry praised the constructive dialogue and announced plans for a follow-up summit. Regional analysts described the development as a potential turning point for Middle East stability.",
        "sources": ["Al Jazeera English", "BBC"]
    }
)

test(
    "Analyze Batch — 3 articles",
    "POST",
    f"{BASE}/analyze/batch",
    {
        "articles": [
            {
                "text": "قصف مدفعي عنيف يستهدف مدينة مأرب اليمنية وسقوط ضحايا مدنيين",
                "sources": ["سبأ"]
            },
            {
                "text": "مفاوضات وقف إطلاق النار في غزة تحقق تقدماً ملموساً بوساطة قطرية مصرية",
                "sources": ["الجزيرة"]
            },
            {
                "text": "Massive explosion rocks Beirut port area, initial reports suggest an ammunition depot detonation. Emergency services responding to the scene.",
                "sources": ["Reuters"]
            }
        ]
    }
)

test("Error — unknown country", "GET", f"{BASE}/predict/اليابان")

print(f"\n\n{'='*70}")
print("  TESTING COMPLETE")
print(f"{'='*70}")
print("""
  Endpoints tested:
    ✓ GET  /health
    ✓ GET  /countries
    ✓ GET  /predict/{country}  — Arabic, English, lowercase, partial, alias
    ✓ GET  /country/{country}  — with history
    ✓ GET  /dashboard
    ✓ GET  /heatmap
    ✓ GET  /alerts
    ✓ POST /analyze            — Arabic high/medium/low + English
    ✓ POST /analyze/batch
    ✓ Error handling
""")
