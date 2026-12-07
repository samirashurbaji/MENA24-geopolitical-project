// @ts-nocheck
import { useState, useEffect, useRef } from "react";

// ============================================================
// TYPES
// ============================================================
type Page = "home" | "login" | "dashboard" | "admin" | "map";
type Role = "admin" | "user" | null;

// ============================================================
// CONSTANTS - Admin Credentials
// ============================================================
const ADMIN_CREDENTIALS = {
  email: "mohamadalzabbar@gmail.com",
  password: "mlk123"
};

const STATS = [
  { value: "147", label: "ACTIVE CONFLICTS", delta: "+3" },
  { value: "2.4B", label: "PEOPLE MONITORED", delta: "" },
  { value: "98.7%", label: "DATA ACCURACY", delta: "" },
  { value: "0.3s", label: "UPDATE LATENCY", delta: "" },
];

const NAV_LINKS = [
  { label: "Intelligence Map", href: "#map" },
  { label: "Analytics", href: "#analytics" },
  { label: "Alliances", href: "#alliances" },
  { label: "Live Feed", href: "#feed" },
  { label: "About", href: "#about" },
];

const THREAT_ZONES = [
  { name: "Middle East", level: "CRITICAL", color: "#ef4444", pct: 89 },
  { name: "Eastern Europe", level: "HIGH", color: "#f97316", pct: 72 },
  { name: "North Africa", level: "HIGH", color: "#f97316", pct: 65 },
  { name: "South Asia", level: "MEDIUM", color: "#eab308", pct: 48 },
  { name: "East Asia", level: "MEDIUM", color: "#eab308", pct: 41 },
];

const ADMIN_STATS = [
  { label: "Total Users", value: "3,841", icon: "👥", delta: "+12%", color: "#22d3ee" },
  { label: "Active Sessions", value: "247", icon: "🟢", delta: "+5%", color: "#4ade80" },
  { label: "API Calls / Min", value: "18,432", icon: "⚡", delta: "+23%", color: "#f59e0b" },
  { label: "Alerts Fired", value: "94", icon: "🔔", delta: "-8%", color: "#f87171" },
];

const RECENT_USERS = [
  { name: "Ahmad Al-Rashidi", role: "Analyst", country: "🇸🇦", status: "online", time: "2m ago" },
  { name: "Sarah Chen", role: "Admin", country: "🇺🇸", status: "online", time: "5m ago" },
  { name: "Yusuf Osman", role: "Viewer", country: "🇪🇬", status: "away", time: "12m ago" },
  { name: "Iman Khalil", role: "Analyst", country: "🇮🇶", status: "offline", time: "1h ago" },
  { name: "Marcus Webb", role: "Viewer", country: "🇬🇧", status: "online", time: "3m ago" },
];

const ACTIVITY_LOG = [
  { event: "New critical event in Gaza Strip", time: "00:32", type: "critical" },
  { event: "User sarah.chen@intel.gov logged in", time: "00:28", type: "info" },
  { event: "Military movement detected: Syria border", time: "00:19", type: "warning" },
  { event: "API rate limit warning — Node 4", time: "00:14", type: "warning" },
  { event: "Database backup completed", time: "00:08", type: "success" },
  { event: "New alliance data synchronized", time: "00:02", type: "info" },
];

// ============================================================
// COMPONENTS
// ============================================================

// Animated counter
const Counter = ({ target, suffix = "" }: { target: string; suffix?: string }) => {
  const [display, setDisplay] = useState("0");
  useEffect(() => {
    const isNum = !isNaN(parseFloat(target.replace(/[^0-9.]/g, "")));
    if (!isNum) { setDisplay(target); return; }
    let start = 0;
    const end = parseFloat(target.replace(/[^0-9.]/g, ""));
    const suffix2 = target.replace(/[0-9.]/g, "");
    const duration = 1200;
    const step = 16;
    const inc = end / (duration / step);
    const timer = setInterval(() => {
      start += inc;
      if (start >= end) { setDisplay(target); clearInterval(timer); }
      else setDisplay(start.toFixed(end < 10 ? 1 : 0) + suffix2);
    }, step);
    return () => clearInterval(timer);
  }, [target]);
  return <span>{display}{suffix}</span>;
};

// Scanline overlay
const Scanlines = () => (
  <div style={{
    position: "absolute", inset: 0, pointerEvents: "none", zIndex: 3,
    background: "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.03) 2px, rgba(0,0,0,0.03) 4px)"
  }} />
);

// Progress bar
const Bar = ({ pct, color }: { pct: number; color: string }) => (
  <div style={{ background: "#0f172a", borderRadius: 4, height: 6, overflow: "hidden" }}>
    <div style={{
      height: "100%", width: `${pct}%`, background: color, borderRadius: 4,
      transition: "width 1.5s cubic-bezier(.4,0,.2,1)",
      boxShadow: `0 0 8px ${color}88`
    }} />
  </div>
);

// ============================================================
// PAGE: HOME
// ============================================================
const HomePage = ({ onNavigate, onGoToMap }: { onNavigate: (p: Page) => void; onGoToMap: () => void }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [showStats, setShowStats] = useState(false);
  const heroRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll);
    setTimeout(() => setShowStats(true), 800);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div style={{ minHeight: "100vh", background: "#020810", color: "#e2e8f0", fontFamily: "'Rajdhani', 'Orbitron', monospace", overflowX: "hidden" }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Rajdhani:wght@300;400;500;600;700&family=Orbitron:wght@400;600;700;900&family=Share+Tech+Mono&display=swap'); 
      * { box-sizing: border-box; margin: 0; padding: 0; } 
      ::-webkit-scrollbar { width: 4px; } 
      ::-webkit-scrollbar-track { background: #020810; } 
      ::-webkit-scrollbar-thumb { background: #22d3ee44; } 
      @keyframes float { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-12px)} } 
      @keyframes pulse-ring { 0%{transform:scale(1);opacity:.8} 100%{transform:scale(2.2);opacity:0} } 
      @keyframes scan { 0%{transform:translateY(-100%)} 100%{transform:translateY(100vh)} } 
      @keyframes fadeUp { from{opacity:0;transform:translateY(32px)} to{opacity:1;transform:translateY(0)} } 
      @keyframes glow-text { 0%,100%{text-shadow:0 0 20px #22d3ee88} 50%{text-shadow:0 0 40px #22d3ee,0 0 80px #22d3ee44} } 
      @keyframes ticker { 0%{transform:translateX(100%)} 100%{transform:translateX(-100%)} } 
      @keyframes blink { 0%,100%{opacity:1} 50%{opacity:0} } 
      .nav-link { color: #94a3b8; text-decoration: none; font-size: 13px; letter-spacing: 2px; text-transform: uppercase; transition: color .2s; padding: 4px 0; border-bottom: 1px solid transparent; } 
      .nav-link:hover { color: #22d3ee; border-bottom-color: #22d3ee; } 
      .btn-primary { background: linear-gradient(135deg, #22d3ee, #0ea5e9); color: #020810; font-family: inherit; font-weight: 700; font-size: 13px; letter-spacing: 3px; text-transform: uppercase; border: none; padding: 14px 36px; cursor: pointer; clip-path: polygon(8px 0%, 100% 0%, calc(100% - 8px) 100%, 0% 100%); transition: all .3s; } 
      .btn-primary:hover { transform: translateY(-2px); box-shadow: 0 8px 32px #22d3ee44; } 
      .btn-outline { background: transparent; color: #22d3ee; font-family: inherit; font-weight: 600; font-size: 13px; letter-spacing: 3px; text-transform: uppercase; border: 1px solid #22d3ee44; padding: 13px 32px; cursor: pointer; clip-path: polygon(8px 0%, 100% 0%, calc(100% - 8px) 100%, 0% 100%); transition: all .3s; } 
      .btn-outline:hover { background: #22d3ee11; border-color: #22d3ee; } 
      .stat-card { background: linear-gradient(135deg, #0a111f, #050b14); border: 1px solid #1e293b; padding: 24px 28px; position: relative; overflow: hidden; transition: border-color .3s, transform .3s; } 
      .stat-card:hover { border-color: #22d3ee44; transform: translateY(-4px); } 
      .stat-card::before { content: ''; position: absolute; top: 0; left: 0; right: 0; height: 1px; background: linear-gradient(90deg, transparent, #22d3ee, transparent); } 
      .threat-row { display: flex; align-items: center; gap: 12px; padding: 12px 0; border-bottom: 1px solid #1e293b22; } 
      .threat-row:last-child { border: none; }`}</style>

      {/* ── NAVBAR ── */}
      <nav style={{
        position: "fixed", top: 0, left: 0, right: 0, zIndex: 100,
        background: scrolled ? "rgba(2,8,16,0.95)" : "transparent",
        backdropFilter: scrolled ? "blur(20px)" : "none",
        borderBottom: scrolled ? "1px solid #1e293b" : "1px solid transparent",
        transition: "all .4s", padding: "0 40px",
        display: "flex", alignItems: "center", justifyContent: "space-between", height: 64,
      }}>
        {/* Logo */}
        <div style={{ display: "flex", alignItems: "center", gap: 12, cursor: "pointer" }} onClick={() => onNavigate("home")}>
          <div style={{
            width: 36, height: 36, border: "2px solid #22d3ee", display: "flex", alignItems: "center", justifyContent: "center",
            transform: "rotate(45deg)", background: "#22d3ee11"
          }}>
            <span style={{ transform: "rotate(-45deg)", fontSize: 14 }}>◈</span>
          </div>
          <div>
            <div style={{ fontFamily: "Orbitron", fontWeight: 900, fontSize: 16, color: "#fff", letterSpacing: 3 }}>MENA24</div>
            <div style={{ fontSize: 9, color: "#22d3ee", letterSpacing: 4, textTransform: "uppercase" }}>Geopolitics Intelligence</div>
          </div>
        </div>

        {/* Desktop Nav */}
        <div style={{ display: "flex", gap: 32, alignItems: "center" }}>
          {NAV_LINKS.map(l => <a key={l.label} href={l.href} className="nav-link">{l.label}</a>)}
          <div style={{ width: 1, height: 20, background: "#1e293b" }} />
          <button className="btn-outline" onClick={() => onNavigate("login")} style={{ padding: "8px 20px", fontSize: 11 }}>
            Sign In
          </button>
          {/* ✅ زر الخريطة للجميع */}
          <button className="btn-primary" onClick={onGoToMap} style={{ padding: "8px 20px", fontSize: 11 }}>
            🗺️ Intelligent Map →
          </button>
        </div>
      </nav>

      {/* ── HERO ── */}
      <div ref={heroRef} style={{ position: "relative", height: "100vh", overflow: "hidden", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
        {/* BG Image */}
        <div style={{
          position: "absolute", inset: 0, zIndex: 0,
          backgroundImage: `url(/Gemini_Generated_Image_aapiw4aapiw4aapi.png)`,
          backgroundSize: "cover", backgroundPosition: "center",
          filter: "brightness(0.45) saturate(1.2)",
        }} />

        {/* Gradient overlays */}
        <div style={{ position: "absolute", inset: 0, zIndex: 1, background: "linear-gradient(to bottom, rgba(2,8,16,0.6) 0%, rgba(2,8,16,0.1) 40%, rgba(2,8,16,0.5) 70%, rgba(2,8,16,1) 100%)" }} />
        <div style={{ position: "absolute", inset: 0, zIndex: 1, background: "radial-gradient(ellipse 80% 60% at 50% 50%, transparent 30%, rgba(2,8,16,0.7) 100%)" }} />
        <Scanlines />

        {/* Scanning line */}
        <div style={{
          position: "absolute", left: 0, right: 0, height: 1, zIndex: 4, pointerEvents: "none",
          background: "linear-gradient(90deg, transparent, #22d3ee66, transparent)",
          animation: "scan 6s linear infinite"
        }} />

        {/* Live indicator */}
        <div style={{ position: "absolute", top: 88, left: 40, zIndex: 5, display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#ef4444", animation: "blink 1s infinite" }} />
          <span style={{ fontSize: 10, color: "#ef4444", letterSpacing: 3, fontFamily: "Share Tech Mono" }}>LIVE INTELLIGENCE FEED</span>
        </div>

        {/* Coordinates */}
        <div style={{ position: "absolute", top: 88, right: 40, zIndex: 5, textAlign: "right" }}>
          <div style={{ fontSize: 10, color: "#22d3ee88", fontFamily: "Share Tech Mono", letterSpacing: 2 }}>SYS.COORD</div>
          <div style={{ fontSize: 11, color: "#22d3ee", fontFamily: "Share Tech Mono" }}>24.7136° N / 46.6753° E</div>
        </div>

        {/* ── HERO CONTENT ── */}
        <div style={{ position: "relative", zIndex: 5, textAlign: "center", maxWidth: 900, padding: "0 40px", animation: "fadeUp .8s ease both" }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 10, marginBottom: 24, padding: "6px 18px", border: "1px solid #22d3ee33", background: "#22d3ee08" }}>
            <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#22d3ee", display: "inline-block", boxShadow: "0 0 8px #22d3ee" }} />
            <span style={{ fontSize: 10, letterSpacing: 4, color: "#22d3ee", fontFamily: "Share Tech Mono" }}>REAL-TIME GEOPOLITICAL ANALYSIS PLATFORM</span>
          </div>

          <h1 style={{
            fontFamily: "Orbitron", fontWeight: 900, lineHeight: 1.05,
            fontSize: "clamp(42px, 7vw, 88px)", color: "#fff",
            letterSpacing: "-1px", marginBottom: 8,
            animation: "glow-text 3s ease infinite"
          }}>
            MENA24
          </h1>
          <h2 style={{
            fontFamily: "Orbitron", fontWeight: 400, fontSize: "clamp(14px, 2.5vw, 22px)",
            color: "#22d3ee", letterSpacing: 8, textTransform: "uppercase", marginBottom: 32
          }}>
            Intelligence · Analysis · Prediction
          </h2>

          <p style={{ fontSize: 17, color: "#94a3b8", lineHeight: 1.7, maxWidth: 620, margin: "0 auto 48px", fontWeight: 300 }}>
            The world's most advanced real-time geopolitical monitoring platform. Track conflicts, alliances, military movements, and economic shifts across the Middle East and North Africa.
          </p>

          <div style={{ display: "flex", gap: 16, justifyContent: "center", flexWrap: "wrap" }}>
            {/* ✅ زر الخريطة للجميع */}
            <button className="btn-primary" onClick={onGoToMap}>
              🗺️ Enter Intelligent Map →
            </button>
            <button className="btn-outline" onClick={() => onNavigate("login")}>
              🔐 Secure Login
            </button>
            <a href="#about" style={{ textDecoration: "none" }}>
              <button className="btn-outline" style={{ color: "#64748b", borderColor: "#1e293b" }}>
                Learn More
              </button>
            </a>
          </div>
        </div>

        {/* Scroll indicator */}
        <div style={{ position: "absolute", bottom: 40, left: "50%", transform: "translateX(-50%)", zIndex: 5, display: "flex", flexDirection: "column", alignItems: "center", gap: 8, opacity: .6 }}>
          <span style={{ fontSize: 9, letterSpacing: 4, color: "#475569" }}>SCROLL</span>
          <div style={{ width: 1, height: 48, background: "linear-gradient(to bottom, #22d3ee, transparent)" }} />
        </div>
      </div>

      {/* ── LIVE TICKER ── */}
      <div style={{ background: "#ef444411", borderTop: "1px solid #ef444422", borderBottom: "1px solid #ef444422", overflow: "hidden", padding: "8px 0" }}>
        <div style={{ display: "flex", alignItems: "center" }}>
          <div style={{ flexShrink: 0, padding: "0 20px", background: "#ef4444", fontSize: 10, fontWeight: 700, letterSpacing: 2, color: "#fff", alignSelf: "stretch", display: "flex", alignItems: "center" }}>
            BREAKING
          </div>
          <div style={{ overflow: "hidden", flex: 1 }}>
            <div style={{ animation: "ticker 35s linear infinite", whiteSpace: "nowrap", fontSize: 12, color: "#fca5a5", letterSpacing: 1, fontFamily: "Share Tech Mono" }}>
              ● CRITICAL: Military buildup detected along Northern Syria border &nbsp; &nbsp; ● Iran nuclear talks resume in Vienna &nbsp; &nbsp; ● Saudi-Yemen ceasefire extended for 2 months &nbsp; &nbsp; ● Egypt military exercise — Red Sea zone &nbsp; &nbsp; ● Israeli forces on elevated alert — Gaza perimeter &nbsp; &nbsp; ● Turkey deploys additional assets to Idlib &nbsp; &nbsp;
            </div>
          </div>
        </div>
      </div>

      {/* ── STATS ── */}
      <div style={{ padding: "80px 40px 60px", maxWidth: 1200, margin: "0 auto" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 20 }}>
          {STATS.map((s, i) => (
            <div key={i} className="stat-card" style={{ animationDelay: `${i * .1}s`, animation: showStats ? `fadeUp .6s ${i * .1}s both` : "none" }}>
              <div style={{ fontSize: 36, fontFamily: "Orbitron", fontWeight: 700, color: "#22d3ee", lineHeight: 1 }}>
                {showStats ? <Counter target={s.value} /> : "0"}
              </div>
              {s.delta && <span style={{ fontSize: 10, color: "#4ade80", fontFamily: "Share Tech Mono" }}>{s.delta}</span>}
              <div style={{ fontSize: 11, color: "#64748b", letterSpacing: 2, textTransform: "uppercase", marginTop: 8 }}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* ── THREAT ZONES ── */}
      <div style={{ padding: "40px 40px 80px", maxWidth: 1200, margin: "0 auto", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 40 }}>
        <div>
          <div style={{ marginBottom: 8, fontSize: 10, color: "#22d3ee", letterSpacing: 4, textTransform: "uppercase" }}>// Regional Threat Index</div>
          <h3 style={{ fontFamily: "Orbitron", fontWeight: 700, fontSize: 28, color: "#fff", marginBottom: 32 }}>Live Threat Assessment</h3>
          {THREAT_ZONES.map((z, i) => (
            <div key={i} className="threat-row">
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                  <span style={{ fontSize: 14, color: "#e2e8f0", fontWeight: 500 }}>{z.name}</span>
                  <span style={{ fontSize: 10, color: z.color, fontFamily: "Share Tech Mono", letterSpacing: 2 }}>{z.level}</span>
                </div>
                <Bar pct={z.pct} color={z.color} />
              </div>
              <span style={{ fontSize: 13, color: z.color, fontFamily: "Orbitron", width: 40, textAlign: "right" }}>{z.pct}%</span>
            </div>
          ))}
        </div>

        <div style={{ background: "#0a111f", border: "1px solid #1e293b", padding: "32px", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <div>
            <div style={{ fontSize: 10, color: "#f97316", letterSpacing: 4, marginBottom: 8 }}>// SYSTEM ACCESS</div>
            <h3 style={{ fontFamily: "Orbitron", fontWeight: 700, fontSize: 22, color: "#fff", marginBottom: 16 }}>Join the Platform</h3>
            <p style={{ fontSize: 14, color: "#64748b", lineHeight: 1.7, marginBottom: 24 }}>
              Access real-time intelligence, predictive analytics, and comprehensive geopolitical data streams. Trusted by analysts worldwide.
            </p>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {[["🔐", "Secure Authentication", "Military-grade encryption"],
              ["📡", "Real-Time Data", "Sub-second latency updates"],
              ["🤖", "AI Predictions", "Machine learning risk models"],
              ["🌍", "Global Coverage", "195 countries monitored"]
            ].map(([icon, title, sub], i) => (
              <div key={i} style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
                <span style={{ fontSize: 18, flexShrink: 0 }}>{icon}</span>
                <div>
                  <div style={{ fontSize: 13, color: "#e2e8f0", fontWeight: 600 }}>{title}</div>
                  <div style={{ fontSize: 11, color: "#475569" }}>{sub}</div>
                </div>
              </div>
            ))}
            <div style={{ marginTop: 12, display: "flex", gap: 12 }}>
              <button className="btn-primary" onClick={() => onNavigate("login")} style={{ flex: 1 }}>Access Now</button>
            </div>
          </div>
        </div>
      </div>

      {/* ── FOOTER ── */}
      <footer style={{ borderTop: "1px solid #1e293b", padding: "32px 40px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ fontFamily: "Orbitron", fontWeight: 700, fontSize: 14, color: "#22d3ee" }}>MENA24</div>
        <div style={{ fontSize: 11, color: "#334155", letterSpacing: 2 }}>© 2025 MENA24 GEOPOLITICS INTELLIGENCE — ALL RIGHTS RESERVED</div>
        <div style={{ display: "flex", gap: 20 }}>
          {["Privacy", "Terms", "Contact"].map(l => (
            <a key={l} href="#" style={{ fontSize: 11, color: "#475569", textDecoration: "none", letterSpacing: 1 }}>{l}</a>
          ))}
        </div>
      </footer>
    </div>
  );
};

// ============================================================
// PAGE: LOGIN
// ============================================================
const LoginPage = ({ onNavigate, onLogin }: { onNavigate: (p: Page) => void; onLogin: (r: Role) => void }) => {
  const [tab, setTab] = useState<"user" | "admin">("user");
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = () => {
    setError("");
    if (!email || !pass) { setError("All fields required."); return; }
    
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      
      // ✅ تحقق من بيانات الأدمن المحددة
      if (tab === "admin" && 
          email.toLowerCase() === ADMIN_CREDENTIALS.email.toLowerCase() && 
          pass === ADMIN_CREDENTIALS.password) {
        onLogin("admin");
        onNavigate("admin");
        return;
      }
      
      // ✅ مستخدم عادي - يوديه على الخريطة مباشرة
      if (tab === "user" && email.includes("@")) {
        onLogin("user");
        window.location.href = '/map';
        return;
      }
      
      setError("Invalid credentials. Contact support for access.");
    }, 1400);
  };

  return (
    <div style={{ minHeight: "100vh", background: "#020810", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Rajdhani', monospace", position: "relative", overflow: "hidden" }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Rajdhani:wght@300;400;500;600;700&family=Orbitron:wght@400;700;900&family=Share+Tech+Mono&display=swap'); 
      .inp { background: #0a111f; border: 1px solid #1e293b; color: #e2e8f0; padding: 14px 16px; font-family: 'Rajdhani'; font-size: 14px; outline: none; transition: border .2s; width: 100%; } 
      .inp:focus { border-color: #22d3ee; box-shadow: 0 0 0 3px #22d3ee11; } 
      .inp::placeholder { color: #334155; letter-spacing: 1px; font-size: 12px; text-transform: uppercase; } 
      @keyframes fadeUp { from{opacity:0;transform:translateY(24px)} to{opacity:1;transform:translateY(0)} }`}</style>
      
      {/* BG grid */}
      <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(#1e293b22 1px, transparent 1px), linear-gradient(90deg, #1e293b22 1px, transparent 1px)", backgroundSize: "60px 60px", opacity: .4 }} />
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse 60% 60% at 50% 50%, #22d3ee08, transparent)" }} />

      <div style={{ position: "relative", zIndex: 10, width: "100%", maxWidth: 480, padding: "0 24px", animation: "fadeUp .5s ease both" }}>
        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: 40 }}>
          <div style={{ fontFamily: "Orbitron", fontWeight: 900, fontSize: 28, color: "#fff", letterSpacing: 4 }}>MENA24</div>
          <div style={{ fontSize: 10, color: "#22d3ee", letterSpacing: 6, marginTop: 4 }}>SECURE INTELLIGENCE ACCESS</div>
        </div>

        {/* Card */}
        <div style={{ background: "#0a111f", border: "1px solid #1e293b", padding: "40px", position: "relative", overflow: "hidden" }}>
          <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 1, background: "linear-gradient(90deg, transparent, #22d3ee, transparent)" }} />

          {/* Tab switcher */}
          <div style={{ display: "flex", marginBottom: 32, background: "#050b14", border: "1px solid #1e293b", padding: 4, borderRadius: 2 }}>
            {(["user", "admin"] as const).map(t => (
              <button key={t} onClick={() => { setTab(t); setError(""); }}
                style={{
                  flex: 1, padding: "10px", border: "none", cursor: "pointer", fontFamily: "Rajdhani", fontWeight: 600,
                  fontSize: 12, letterSpacing: 3, textTransform: "uppercase", transition: "all .2s",
                  background: tab === t ? "linear-gradient(135deg, #22d3ee, #0ea5e9)" : "transparent",
                  color: tab === t ? "#020810" : "#475569",
                }}>
                {t === "admin" ? "🔐 Admin" : "👤 User"}
              </button>
            ))}
          </div>

          {tab === "admin" && (
            <div style={{ marginBottom: 20, padding: "10px 14px", background: "#f9731611", border: "1px solid #f9731633", fontSize: 11, color: "#fb923c", letterSpacing: 1 }}>
              ⚠ Admin access requires elevated credentials
            </div>
          )}

          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div>
              <div style={{ fontSize: 10, color: "#475569", letterSpacing: 3, marginBottom: 8, textTransform: "uppercase" }}>Email / Username</div>
              <input className="inp" placeholder="operative@intel.gov" value={email} onChange={e => setEmail(e.target.value)} type="email" />
            </div>
            <div>
              <div style={{ fontSize: 10, color: "#475569", letterSpacing: 3, marginBottom: 8, textTransform: "uppercase" }}>Password</div>
              <input className="inp" placeholder="••••••••••••" value={pass} onChange={e => setPass(e.target.value)} type="password"
                onKeyDown={e => e.key === "Enter" && handleLogin()} />
            </div>
            {tab === "admin" && <div style={{ fontSize: 10, color: "#334155" }}>Demo: Use your admin credentials</div>}
            {error && <div style={{ fontSize: 12, color: "#f87171", padding: "10px 14px", background: "#ef444411", border: "1px solid #ef444433" }}>{error}</div>}
            <button onClick={handleLogin} disabled={loading}
              style={{
                marginTop: 8, padding: "16px", background: loading ? "#0a111f" : "linear-gradient(135deg, #22d3ee, #0ea5e9)",
                border: "none", color: loading ? "#22d3ee" : "#020810", fontFamily: "Rajdhani", fontWeight: 700,
                fontSize: 13, letterSpacing: 4, textTransform: "uppercase", cursor: loading ? "wait" : "pointer",
                transition: "all .3s",
              }}>
              {loading ? "AUTHENTICATING..." : "ACCESS SYSTEM"}
            </button>
          </div>
        </div>

        <div style={{ textAlign: "center", marginTop: 24 }}>
          <button onClick={() => onNavigate("home")} style={{ background: "none", border: "none", color: "#475569", fontSize: 12, cursor: "pointer", letterSpacing: 2 }}>
            ← Back to Home
          </button>
        </div>
      </div>
    </div>
  );
};

// ============================================================
// PAGE: USER DASHBOARD
// ============================================================
const DashboardPage = ({ onNavigate, role, onGoToMap }: { onNavigate: (p: Page) => void; role: Role; onGoToMap: () => void }) => {
  return (
    <div style={{ minHeight: "100vh", background: "#020810", color: "#e2e8f0", fontFamily: "'Rajdhani', monospace" }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Rajdhani:wght@400;600;700&family=Orbitron:wght@700;900&family=Share+Tech+Mono&display=swap');`}</style>
      
      {/* Topbar */}
      <div style={{ height: 56, background: "#0a111f", borderBottom: "1px solid #1e293b", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 24px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <span style={{ fontFamily: "Orbitron", fontWeight: 900, fontSize: 16, color: "#22d3ee", letterSpacing: 3 }}>MENA24</span>
          <span style={{ fontSize: 10, color: "#22d3ee", background: "#22d3ee15", padding: "3px 10px", letterSpacing: 2 }}>
            {role === "admin" ? "ADMIN" : "ANALYST"}
          </span>
        </div>
        <div style={{ display: "flex", gap: 12 }}>
          {role === "admin" && (
            <button onClick={() => onNavigate("admin")}
              style={{ background: "#f9731615", border: "1px solid #f9731633", color: "#fb923c", padding: "6px 16px", fontSize: 11, letterSpacing: 2, cursor: "pointer", fontFamily: "Rajdhani" }}>
              ⚙️ ADMIN PANEL
            </button>
          )}
          <button onClick={() => onNavigate("home")}
            style={{ background: "transparent", border: "1px solid #1e293b", color: "#64748b", padding: "6px 16px", fontSize: 11, letterSpacing: 2, cursor: "pointer", fontFamily: "Rajdhani" }}>
            ← HOME
          </button>
        </div>
      </div>

      <div style={{ padding: "40px", textAlign: "center" }}>
        <div style={{ fontFamily: "Orbitron", fontSize: 28, fontWeight: 700, color: "#22d3ee", marginBottom: 16 }}>INTELLIGENCE DASHBOARD</div>
        <p style={{ color: "#64748b", fontSize: 15, marginBottom: 40 }}>Your main app runs here — MapView, LeftPanel, RightPanel.</p>
        
        {/* ✅ زر كبير للدخول للخريطة */}
        <button onClick={onGoToMap}
          style={{
            background: "linear-gradient(135deg, #22d3ee, #0ea5e9)",
            border: "none", color: "#020810", padding: "16px 48px", fontSize: 14, letterSpacing: 3,
            fontFamily: "Orbitron", fontWeight: 700, cursor: "pointer", marginBottom: 40,
            clipPath: "polygon(12px 0%, 100% 0%, calc(100% - 12px) 100%, 0% 100%)",
            transition: "all .3s",
          }}
          onMouseOver={(e: any) => e.target.style.transform = "translateY(-2px)"}
          onMouseOut={(e: any) => e.target.style.transform = "translateY(0)"}
        >
          🗺️ LAUNCH INTELLIGENT MAP →
        </button>
        
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 20, maxWidth: 800, margin: "0 auto" }}>
          {[["🗺️", "Interactive Map", "Real-time event tracking"],
            ["📡", "Intel Feed", "Live news stream"],
            ["📊", "Analytics", "Geopolitical analysis"]].map(([icon, t, s], i) => (
            <div key={i} style={{ background: "#0a111f", border: "1px solid #1e293b", padding: 28, cursor: "pointer" }}
              onClick={onGoToMap}>
              <div style={{ fontSize: 32, marginBottom: 12 }}>{icon}</div>
              <div style={{ fontSize: 15, fontWeight: 600, color: "#e2e8f0", marginBottom: 6 }}>{t}</div>
              <div style={{ fontSize: 12, color: "#475569" }}>{s}</div>
              <div style={{ marginTop: 16, fontSize: 11, color: "#22d3ee", letterSpacing: 2 }}>OPEN →</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// ============================================================
// PAGE: ADMIN DASHBOARD (Professional)
// ============================================================
const AdminDashboard = ({ onNavigate, onGoToMap }: { onNavigate: (p: Page) => void; onGoToMap: () => void }) => {
  const [activeMenu, setActiveMenu] = useState("overview");
  const [showData, setShowData] = useState(false);
  
  // ✅ محاكاة بيانات حقيقية للإدارة
  const [adminStats, setAdminStats] = useState({
    totalVisitors: 12847,
    activeUsers: 247,
    newRegistrations: 156,
    apiCalls: 1843200,
    systemUptime: "99.97%",
    alertsFired: 94,
    dataProcessed: "2.4TB",
    lastBackup: "2 hours ago"
  });

  const [features, setFeatures] = useState({
    liveMap: true,
    newsStream: true,
    predictions: true,
    userRegistration: true,
    apiAccess: false,
    exportData: true
  });

  useEffect(() => { 
    setTimeout(() => setShowData(true), 300); 
    // تحديث البيانات كل دقيقة (محاكاة)
    const interval = setInterval(() => {
      setAdminStats(prev => ({
        ...prev,
        activeUsers: Math.floor(Math.random() * 50) + 200,
        apiCalls: prev.apiCalls + Math.floor(Math.random() * 1000)
      }));
    }, 60000);
    return () => clearInterval(interval);
  }, []);

  const toggleFeature = (key: keyof typeof features) => {
    setFeatures(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const menuItems = [
    { id: "overview", icon: "⬡", label: "Overview" },
    { id: "users", icon: "👥", label: "Users" },
    { id: "features", icon: "⚙️", label: "Features" },
    { id: "analytics", icon: "📈", label: "Analytics" },
    { id: "logs", icon: "📋", label: "Activity Log" },
    { id: "settings", icon: "🔧", label: "Settings" },
  ];

  const kpiCards = [
    { label: "Total Visitors", value: adminStats.totalVisitors.toLocaleString(), icon: "🌐", delta: "+12%", color: "#22d3ee", trend: "up" },
    { label: "Signed In Users", value: adminStats.newRegistrations.toLocaleString(), icon: "🔐", delta: "+18%", color: "#a78bfa", trend: "up" },
    { label: "Active Sessions", value: adminStats.activeUsers.toLocaleString(), icon: "🟢", delta: "+5%", color: "#4ade80", trend: "up" },
    { label: "Alerts Fired", value: adminStats.alertsFired, icon: "🔔", delta: "-8%", color: "#f87171", trend: "down" },
  ];

  const recentUsers = [
    { name: "Ahmad Al-Rashidi", role: "Analyst", country: "🇸🇦", status: "online", time: "2m ago" },
    { name: "Sarah Chen", role: "Admin", country: "🇺🇸", status: "online", time: "5m ago" },
    { name: "Yusuf Osman", role: "Viewer", country: "🇪🇬", status: "away", time: "12m ago" },
    { name: "Iman Khalil", role: "Analyst", country: "🇮🇶", status: "offline", time: "1h ago" },
    { name: "Marcus Webb", role: "Viewer", country: "🇬🇧", status: "online", time: "3m ago" },
  ];

  const activityLog = [
    { event: "New critical event in Gaza Strip", time: "00:32", type: "critical" },
    { event: "User sarah.chen@intel.gov logged in", time: "00:28", type: "info" },
    { event: "Military movement detected: Syria border", time: "00:19", type: "warning" },
    { event: "API rate limit warning — Node 4", time: "00:14", type: "warning" },
    { event: "Database backup completed", time: "00:08", type: "success" },
    { event: "New alliance data synchronized", time: "00:02", type: "info" },
  ];

  return (
    <div style={{ height: "100vh", background: "#020810", color: "#e2e8f0", fontFamily: "'Rajdhani', monospace", display: "flex", overflow: "hidden" }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Rajdhani:wght@400;500;600;700&family=Orbitron:wght@700;900&family=Share+Tech+Mono&display=swap'); 
      @keyframes fadeUp { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} } 
      .menu-item { display:flex; align-items:center; gap:12px; padding:12px 20px; cursor:pointer; transition:all .2s; border-left:2px solid transparent; font-size:13px; letter-spacing:1px; color:#475569; } 
      .menu-item:hover { background:#0a111f; color:#94a3b8; } 
      .menu-item.active { background:#22d3ee0d; border-left-color:#22d3ee; color:#22d3ee; } 
      .kpi { background:#0a111f; border:1px solid #1e293b; padding:24px; position:relative; overflow:hidden; transition:border-color .2s; } 
      .kpi:hover { border-color:#22d3ee33; } 
      .kpi::after { content:''; position:absolute; top:0; left:0; right:0; height:1px; background:linear-gradient(90deg,transparent,var(--accent),transparent); } 
      .data-row { display:grid; grid-template-columns:1fr 100px 80px 80px 80px; gap:16px; align-items:center; padding:12px 16px; border-bottom:1px solid #1e293b11; font-size:13px; transition:background .15s; } 
      .data-row:hover { background:#0a111f55; }
      .toggle-switch { position: relative; display: inline-block; width: 48px; height: 24px; }
      .toggle-switch input { opacity: 0; width: 0; height: 0; }
      .toggle-slider { position: absolute; cursor: pointer; top: 0; left: 0; right: 0; bottom: 0; background-color: #1e293b; transition: .3s; border-radius: 24px; }
      .toggle-slider:before { position: absolute; content: ""; height: 18px; width: 18px; left: 3px; bottom: 3px; background-color: #64748b; transition: .3s; border-radius: 50%; }
      input:checked + .toggle-slider { background-color: #22d3ee; }
      input:checked + .toggle-slider:before { transform: translateX(24px); background-color: #020810; }`}</style>

      {/* ── SIDEBAR ── */}
      <aside style={{ width: 220, background: "#060d1a", borderRight: "1px solid #1e293b", display: "flex", flexDirection: "column", flexShrink: 0 }}>
        <div style={{ padding: "24px 20px", borderBottom: "1px solid #1e293b" }}>
          <div style={{ fontFamily: "Orbitron", fontWeight: 900, fontSize: 16, color: "#fff", letterSpacing: 2 }}>MENA24</div>
          <div style={{ fontSize: 9, color: "#ef4444", letterSpacing: 4, marginTop: 4 }}>ADMIN CONTROL</div>
        </div>
        <nav style={{ flex: 1, padding: "16px 0" }}>
          {menuItems.map(m => (
            <div key={m.id} className={`menu-item${activeMenu === m.id ? " active" : ""}`} onClick={() => setActiveMenu(m.id)}>
              <span style={{ fontSize: 16 }}>{m.icon}</span>
              <span>{m.label}</span>
            </div>
          ))}
        </nav>
        <div style={{ padding: "16px 20px", borderTop: "1px solid #1e293b" }}>
          <div style={{ fontSize: 11, color: "#475569", marginBottom: 8 }}>Logged in as</div>
          <div style={{ fontSize: 13, color: "#e2e8f0", fontWeight: 600 }}>System Admin</div>
          <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
            <button onClick={onGoToMap}
              style={{ flex: 1, background: "transparent", border: "1px solid #1e293b", color: "#22d3ee", padding: "8px", fontSize: 10, letterSpacing: 2, cursor: "pointer", fontFamily: "Rajdhani" }}>
              🗺️ MAP
            </button>
            <button onClick={() => onNavigate("home")}
              style={{ flex: 1, background: "transparent", border: "1px solid #1e293b", color: "#64748b", padding: "8px", fontSize: 10, letterSpacing: 2, cursor: "pointer", fontFamily: "Rajdhani" }}>
              HOME
            </button>
          </div>
        </div>
      </aside>

      {/* ── MAIN ── */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
        {/* Topbar */}
        <div style={{ height: 56, background: "#060d1a", borderBottom: "1px solid #1e293b", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 28px", flexShrink: 0 }}>
          <div>
            <span style={{ fontSize: 10, color: "#475569", letterSpacing: 3 }}>ADMIN / </span>
            <span style={{ fontSize: 13, color: "#e2e8f0", textTransform: "capitalize", letterSpacing: 1 }}>{activeMenu}</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div style={{ fontSize: 10, color: "#22d3ee", fontFamily: "Share Tech Mono" }}>
              SYS: <span style={{ color: "#4ade80" }}>● NOMINAL</span>
            </div>
            <div style={{ width: 32, height: 32, borderRadius: "50%", background: "linear-gradient(135deg, #22d3ee, #0ea5e9)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14 }}>👤</div>
          </div>
        </div>

        {/* ── CONTENT ─ */}
        <div style={{ flex: 1, overflow: "auto", padding: "28px" }}>
          
          {/* OVERVIEW */}
          {activeMenu === "overview" && (
            <div style={{ animation: "fadeUp .4s ease both" }}>
              <div style={{ marginBottom: 28 }}>
                <h1 style={{ fontFamily: "Orbitron", fontSize: 22, fontWeight: 700, color: "#fff" }}>System Overview</h1>
                <p style={{ fontSize: 13, color: "#475569", marginTop: 4 }}>Real-time platform health & activity metrics</p>
              </div>

              {/* KPIs */}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 20, marginBottom: 32 }}>
                {kpiCards.map((s, i) => (
                  <div key={i} className="kpi" style={{ "--accent": s.color } as any}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
                      <span style={{ fontSize: 22 }}>{s.icon}</span>
                      <span style={{ fontSize: 11, color: s.delta.startsWith("+") ? "#4ade80" : "#f87171", background: s.delta.startsWith("+") ? "#4ade8015" : "#f8717115", padding: "2px 8px", fontFamily: "Share Tech Mono" }}>
                        {s.delta}
                      </span>
                    </div>
                    <div style={{ fontSize: 30, fontFamily: "Orbitron", fontWeight: 700, color: s.color }}>
                      {showData ? <Counter target={s.value} /> : "0"}
                    </div>
                    <div style={{ fontSize: 11, color: "#475569", letterSpacing: 2, textTransform: "uppercase", marginTop: 6 }}>{s.label}</div>
                  </div>
                ))}
              </div>

              {/* Charts row */}
              <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 20 }}>
                <div style={{ background: "#0a111f", border: "1px solid #1e293b", padding: 24 }}>
                  <div style={{ marginBottom: 20, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 600, color: "#e2e8f0" }}>API Traffic</div>
                      <div style={{ fontSize: 11, color: "#475569", marginTop: 2 }}>Last 24 hours</div>
                    </div>
                    <span style={{ fontSize: 10, color: "#22d3ee", background: "#22d3ee15", padding: "4px 12px", letterSpacing: 2 }}>LIVE</span>
                  </div>
                  <svg viewBox="0 0 400 120" style={{ width: "100%", height: 120 }}>
                    {[18, 32, 24, 45, 38, 52, 41, 63, 58, 72, 65, 80, 70, 88, 75, 92, 85, 78, 68, 74, 82, 70, 60, 55].map((v, i) => (
                      <g key={i}>
                        <rect x={i * 16 + 4} y={120 - v * 1.3} width={12} height={v * 1.3}
                          fill={`rgba(34,211,238,${0.3 + (v / 92) * 0.5})`} rx={2} />
                      </g>
                    ))}
                    <line x1="0" y1="119" x2="400" y2="119" stroke="#1e293b" strokeWidth="1" />
                  </svg>
                </div>

                <div style={{ background: "#0a111f", border: "1px solid #1e293b", padding: 24 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: "#e2e8f0", marginBottom: 4 }}>Alert Distribution</div>
                  <div style={{ fontSize: 11, color: "#475569", marginBottom: 20 }}>By severity</div>
                  {[{ l: "Critical", v: 12, c: "#ef4444" }, { l: "High", v: 31, c: "#f97316" }, { l: "Medium", v: 38, c: "#eab308" }, { l: "Low", v: 19, c: "#22d3ee" }].map((x, i) => (
                    <div key={i} style={{ marginBottom: 14 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 6 }}>
                        <span style={{ color: "#94a3b8" }}>{x.l}</span>
                        <span style={{ color: x.c, fontFamily: "Share Tech Mono" }}>{x.v}%</span>
                      </div>
                      <Bar pct={x.v} color={x.c} />
                    </div>
                  ))}
                </div>
              </div>

              {/* ── SUGGESTED FEATURES (Admin Proposals) ── */}
              <div style={{ marginTop: 28, background: "#0a111f", border: "1px solid #a78bfa33", padding: 24, position: "relative", overflow: "hidden" }}>
                <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 1, background: "linear-gradient(90deg, transparent, #a78bfa, transparent)" }} />
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 600, color: "#e2e8f0" }}>💡 Suggested Platform Enhancements</div>
                    <div style={{ fontSize: 11, color: "#475569", marginTop: 2 }}>Admin proposals — pending review & approval</div>
                  </div>
                  <span style={{ fontSize: 10, color: "#a78bfa", background: "#a78bfa15", padding: "4px 12px", letterSpacing: 2, border: "1px solid #a78bfa33" }}>ADMIN ONLY</span>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 14 }}>
                  {[
                    { icon: "🔔", title: "Smart Alert Grouping", desc: "Auto-cluster related alerts to reduce noise by ~60%", priority: "HIGH", color: "#f97316" },
                    { icon: "🌐", title: "Multi-language Support", desc: "Add Arabic & French UI localization for MENA analysts", priority: "MEDIUM", color: "#eab308" },
                    { icon: "📊", title: "Custom Report Builder", desc: "Let users generate & schedule PDF intelligence reports", priority: "HIGH", color: "#f97316" },
                    { icon: "🤝", title: "Analyst Collaboration", desc: "Shared annotations & comments on map events", priority: "MEDIUM", color: "#eab308" },
                    { icon: "📱", title: "Mobile App (PWA)", desc: "Progressive Web App for field analysts on mobile", priority: "LOW", color: "#22d3ee" },
                    { icon: "🛡️", title: "Role-Based Dashboards", desc: "Separate views for Analyst, Viewer, and Admin roles", priority: "HIGH", color: "#f97316" },
                  ].map((f, i) => (
                    <div key={i} style={{ background: "#060d1a", border: "1px solid #1e293b", padding: 16, transition: "border-color .2s", cursor: "default" }}
                      onMouseEnter={e => (e.currentTarget as HTMLElement).style.borderColor = "#a78bfa44"}
                      onMouseLeave={e => (e.currentTarget as HTMLElement).style.borderColor = "#1e293b"}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
                        <span style={{ fontSize: 22 }}>{f.icon}</span>
                        <span style={{ fontSize: 9, color: f.color, background: f.color + "15", padding: "2px 8px", letterSpacing: 2, border: `1px solid ${f.color}33` }}>{f.priority}</span>
                      </div>
                      <div style={{ fontSize: 13, fontWeight: 600, color: "#e2e8f0", marginBottom: 6 }}>{f.title}</div>
                      <div style={{ fontSize: 11, color: "#475569", lineHeight: 1.5 }}>{f.desc}</div>
                      <div style={{ marginTop: 12, display: "flex", gap: 8 }}>
                        <button style={{ flex: 1, background: "#a78bfa15", border: "1px solid #a78bfa33", color: "#a78bfa", padding: "6px", fontSize: 10, letterSpacing: 1, cursor: "pointer", fontFamily: "Rajdhani" }}>
                          ✓ APPROVE
                        </button>
                        <button style={{ background: "transparent", border: "1px solid #1e293b", color: "#475569", padding: "6px 10px", fontSize: 10, cursor: "pointer", fontFamily: "Rajdhani" }}>
                          ✕
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* USERS */}
          {activeMenu === "users" && (
            <div style={{ animation: "fadeUp .4s ease both" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 28 }}>
                <div>
                  <h1 style={{ fontFamily: "Orbitron", fontSize: 22, fontWeight: 700, color: "#fff" }}>User Management</h1>
                  <p style={{ fontSize: 13, color: "#475569", marginTop: 4 }}>3,841 registered accounts</p>
                </div>
                <button style={{ background: "linear-gradient(135deg,#22d3ee,#0ea5e9)", border: "none", color: "#020810", padding: "10px 24px", fontFamily: "Rajdhani", fontWeight: 700, fontSize: 12, letterSpacing: 3, cursor: "pointer" }}>
                  + ADD USER
                </button>
              </div>
              <div style={{ background: "#0a111f", border: "1px solid #1e293b", overflow: "hidden" }}>
                <div className="data-row" style={{ background: "#060d1a", borderBottom: "1px solid #1e293b" }}>
                  {["USER", "ROLE", "STATUS", "REGION", "LAST ACTIVE"].map(h => (
                    <span key={h} style={{ fontSize: 10, color: "#475569", letterSpacing: 3 }}>{h}</span>
                  ))}
                </div>
                {recentUsers.map((u, i) => (
                  <div key={i} className="data-row">
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <div style={{ width: 32, height: 32, borderRadius: "50%", background: `hsl(${i * 60}, 60%, 30%)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, flexShrink: 0 }}>
                        {u.name[0]}
                      </div>
                      <div>
                        <div style={{ fontSize: 13, color: "#e2e8f0", fontWeight: 500 }}>{u.name}</div>
                      </div>
                    </div>
                    <span style={{ fontSize: 11, color: u.role === "Admin" ? "#f97316" : u.role === "Analyst" ? "#22d3ee" : "#64748b", background: u.role === "Admin" ? "#f9731615" : "#22d3ee10", padding: "2px 8px", width: "fit-content" }}>{u.role}</span>
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <div style={{ width: 6, height: 6, borderRadius: "50%", background: u.status === "online" ? "#4ade80" : u.status === "away" ? "#eab308" : "#475569" }} />
                      <span style={{ fontSize: 11, color: "#64748b", textTransform: "capitalize" }}>{u.status}</span>
                    </div>
                    <span style={{ fontSize: 18 }}>{u.country}</span>
                    <span style={{ fontSize: 11, color: "#475569", fontFamily: "Share Tech Mono" }}>{u.time}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* FEATURES */}
          {activeMenu === "features" && (
            <div style={{ animation: "fadeUp .4s ease both", maxWidth: 700 }}>
              <h1 style={{ fontFamily: "Orbitron", fontSize: 22, fontWeight: 700, color: "#fff", marginBottom: 8 }}>Feature Control</h1>
              <p style={{ fontSize: 13, color: "#475569", marginBottom: 28 }}>Enable or disable platform features</p>
              
              {[
                { key: "liveMap", label: "🗺️ Intelligent Map", desc: "Real-time geopolitical mapping", enabled: features.liveMap },
                { key: "newsStream", label: "📡 Live News Stream", desc: "Real-time intelligence feed", enabled: features.newsStream },
                { key: "predictions", label: "🤖 AI Predictions", desc: "Machine learning risk models", enabled: features.predictions },
                { key: "userRegistration", label: "👥 User Registration", desc: "Allow new user signups", enabled: features.userRegistration },
                { key: "apiAccess", label: "⚡ API Access", desc: "External API endpoints", enabled: features.apiAccess },
                { key: "exportData", label: "📤 Data Export", desc: "Export reports and analytics", enabled: features.exportData },
              ].map((f, i) => (
                <div key={i} style={{ background: "#0a111f", border: "1px solid #1e293b", padding: "16px 20px", marginBottom: 12, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 600, color: "#e2e8f0" }}>{f.label}</div>
                    <div style={{ fontSize: 11, color: "#475569" }}>{f.desc}</div>
                  </div>
                  <label className="toggle-switch">
                    <input type="checkbox" checked={f.enabled} onChange={() => toggleFeature(f.key as keyof typeof features)} />
                    <span className="toggle-slider"></span>
                  </label>
                </div>
              ))}
            </div>
          )}

          {/* LOGS */}
          {activeMenu === "logs" && (
            <div style={{ animation: "fadeUp .4s ease both" }}>
              <h1 style={{ fontFamily: "Orbitron", fontSize: 22, fontWeight: 700, color: "#fff", marginBottom: 8 }}>Activity Log</h1>
              <p style={{ fontSize: 13, color: "#475569", marginBottom: 28 }}>System events — live</p>
              <div style={{ background: "#060d1a", border: "1px solid #1e293b", fontFamily: "Share Tech Mono", fontSize: 12 }}>
                <div style={{ padding: "10px 16px", borderBottom: "1px solid #1e293b", display: "flex", gap: 12, alignItems: "center" }}>
                  <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#4ade80", boxShadow: "0 0 8px #4ade80" }} />
                  <span style={{ fontSize: 10, color: "#4ade80", letterSpacing: 3 }}>LIVE SYSTEM LOG</span>
                </div>
                {activityLog.map((l, i) => (
                  <div key={i} style={{ display: "flex", gap: 20, padding: "12px 16px", borderBottom: "1px solid #1e293b0a", alignItems: "center" }}>
                    <span style={{ color: "#334155", flexShrink: 0 }}>0{i + 1}</span>
                    <span style={{ color: "#334155", flexShrink: 0 }}>{l.time}</span>
                    <div style={{ width: 8, height: 8, borderRadius: "50%", flexShrink: 0, background: l.type === "critical" ? "#ef4444" : l.type === "warning" ? "#f97316" : l.type === "success" ? "#4ade80" : "#22d3ee" }} />
                    <span style={{ color: l.type === "critical" ? "#fca5a5" : l.type === "warning" ? "#fdba74" : l.type === "success" ? "#86efac" : "#93c5fd" }}>
                      {l.event}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SETTINGS */}
          {activeMenu === "settings" && (
            <div style={{ animation: "fadeUp .4s ease both", maxWidth: 600 }}>
              <h1 style={{ fontFamily: "Orbitron", fontSize: 22, fontWeight: 700, color: "#fff", marginBottom: 28 }}>System Settings</h1>
              {[
                { section: "Data", items: [["Refresh Interval", "15 seconds"], ["Max Events", "500"], ["Map Provider", "Leaflet"]] },
                { section: "Security", items: [["Session Timeout", "30 min"], ["2FA Required", "Enabled"], ["Audit Log", "Active"]] },
                { section: "Notifications", items: [["Critical Alerts", "All admins"], ["Daily Report", "Enabled"]] },
              ].map((g, gi) => (
                <div key={gi} style={{ background: "#0a111f", border: "1px solid #1e293b", marginBottom: 20, overflow: "hidden" }}>
                  <div style={{ padding: "12px 20px", background: "#060d1a", borderBottom: "1px solid #1e293b", fontSize: 10, letterSpacing: 3, color: "#22d3ee", textTransform: "uppercase" }}>
                    {g.section}
                  </div>
                  {g.items.map(([k, v], j) => (
                    <div key={j} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px 20px", borderBottom: j < g.items.length - 1 ? "1px solid #1e293b22" : "none" }}>
                      <span style={{ fontSize: 14, color: "#94a3b8" }}>{k}</span>
                      <span style={{ fontSize: 13, color: "#22d3ee", fontFamily: "Share Tech Mono" }}>{v}</span>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          )}

          {/* ANALYTICS placeholder */}
          {activeMenu === "analytics" && (
            <div style={{ animation: "fadeUp .4s ease both" }}>
              <h1 style={{ fontFamily: "Orbitron", fontSize: 22, fontWeight: 700, color: "#fff", marginBottom: 28 }}>Analytics</h1>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
                {THREAT_ZONES.map((z, i) => (
                  <div key={i} style={{ background: "#0a111f", border: "1px solid #1e293b", padding: 24 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
                      <span style={{ fontSize: 15, fontWeight: 600, color: "#e2e8f0" }}>{z.name}</span>
                      <span style={{ fontSize: 10, color: z.color, letterSpacing: 2 }}>{z.level}</span>
                    </div>
                    <Bar pct={z.pct} color={z.color} />
                    <div style={{ marginTop: 8, fontSize: 24, fontFamily: "Orbitron", fontWeight: 700, color: z.color }}>{z.pct}%</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================
// ROOT APP
// ============================================================
export default function LandingApp() {
  const [page, setPage] = useState<Page>("home");
  const [role, setRole] = useState<Role>(null);

  const navigate = (p: Page) => setPage(p);
  
  // ✅ دالة للدخول للخريطة الرئيسية (لجميع المستخدمين)
  const goToMap = () => {
    console.log('[NAV] Opening Intelligent Map for:', role || 'guest');
    window.location.href = '/map';
  };

  if (page === "home") return <HomePage onNavigate={navigate} onGoToMap={goToMap} />;
  if (page === "login") return <LoginPage onNavigate={navigate} onLogin={setRole} />;
  // ✅ إذا الأدمن حاول يفتح dashboard، وجّهه على admin page
  if (page === "dashboard") {
    if (role === "admin") return <AdminDashboard onNavigate={navigate} onGoToMap={goToMap} />;
    return <DashboardPage onNavigate={navigate} role={role} onGoToMap={goToMap} />;
  }
  if (page === "admin") return <AdminDashboard onNavigate={navigate} onGoToMap={goToMap} />;
  
  return null;
}