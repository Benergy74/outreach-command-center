import { useState, useEffect, useCallback } from "react";

// ─── STORAGE (localStorage for web deployment) ──────────────────
function load(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch { return fallback; }
}
function save(key, val) {
  try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) { console.error(e); }
}

// ─── SEED DATA ──────────────────────────────────────────────────
const SEED_COMPANIES = [
  { id: 1, name: "Barilla Group", sector: "F&B", hq: "Parma", revenue: "€4.9B", tier: 1, status: "not_started", contacts: [], notes: "30 plants globally, new CEO since 2023 — likely reorganising operations", nextAction: "" },
  { id: 2, name: "Lavazza", sector: "F&B", hq: "Turin", revenue: "€3.1B", tier: 1, status: "not_started", contacts: [], notes: "International expansion, 6 production sites, multiple acquisitions", nextAction: "" },
  { id: 3, name: "Campari Group", sector: "Beverage", hq: "Milan", revenue: "€3.1B", tier: 1, status: "not_started", contacts: [], notes: "Spirits & beverages, aggressive M&A, global manufacturing", nextAction: "" },
  { id: 4, name: "Amadori Group", sector: "F&B", hq: "Cesena", revenue: "€1.7B", tier: 1, status: "not_started", contacts: [], notes: "9,400+ employees, acquired Unconventional May 2026, needs ops integration", nextAction: "" },
  { id: 5, name: "Granarolo", sector: "Dairy", hq: "Bologna", revenue: "€1.8B", tier: 1, status: "not_started", contacts: [], notes: "Leadership change 2026, simplifying model, international growth 5.2%", nextAction: "" },
  { id: 6, name: "Mutti", sector: "F&B", hq: "Parma", revenue: "~€600M", tier: 1, status: "not_started", contacts: [], notes: "Premium tomato, rapid international expansion, new plant investments", nextAction: "" },
  { id: 7, name: "Bauli Group", sector: "Bakery", hq: "Verona", revenue: "~€600M", tier: 1, status: "not_started", contacts: [], notes: "Bakery/confectionery, seasonal production complexity", nextAction: "" },
  { id: 8, name: "Bolton Group", sector: "FMCG", hq: "Milan", revenue: "€4.5B", tier: 1, status: "not_started", contacts: [], notes: "Rio Mare, Simmenthal — multi-category operations", nextAction: "" },
  { id: 9, name: "Inalca (Cremonini)", sector: "Meat", hq: "Modena", revenue: "€2.8B grp", tier: 1, status: "not_started", contacts: [], notes: "14 plants, complex cold chain supply", nextAction: "" },
  { id: 10, name: "Fabbri 1905", sector: "Ingredients", hq: "Bologna", revenue: "~€150M", tier: 1, status: "not_started", contacts: [], notes: "Premium ingredients, family-owned transitioning", nextAction: "" },
  { id: 11, name: "Nestlé Italia", sector: "FMCG", hq: "Milan", revenue: "Global", tier: 2, status: "not_started", contacts: [], notes: "Your Ferrero contract manufacturing = direct competitor knowledge", nextAction: "" },
  { id: 12, name: "Unilever Italia", sector: "FMCG", hq: "Rome", revenue: "Global", tier: 2, status: "not_started", contacts: [], notes: "Ice cream (Caivano) matches your frozen/chilled experience", nextAction: "" },
  { id: 13, name: "Danone Italia", sector: "Dairy", hq: "Milan", revenue: "Global", tier: 2, status: "not_started", contacts: [], notes: "Operations transformation agenda, sustainability-driven", nextAction: "" },
  { id: 14, name: "Mondelēz Italia", sector: "Confectionery", hq: "Milan", revenue: "Global", tier: 2, status: "not_started", contacts: [], notes: "Direct overlap with your Ferrero chocolate expertise", nextAction: "" },
  { id: 15, name: "Perfetti Van Melle", sector: "Confectionery", hq: "Lainate", revenue: "~€3B", tier: 2, status: "not_started", contacts: [], notes: "Italian HQ, global, family-owned going professional", nextAction: "" },
  { id: 16, name: "Sammontana", sector: "Ice cream", hq: "Empoli", revenue: "~€500M", tier: 3, status: "not_started", contacts: [], notes: "Your frozen/chilled experience is directly relevant", nextAction: "" },
  { id: 17, name: "De Cecco", sector: "Pasta", hq: "Fara S.M.", revenue: "~€600M", tier: 3, status: "not_started", contacts: [], notes: "Quality-obsessed — matches your Nutella '100 Score' work", nextAction: "" },
  { id: 18, name: "Andriani", sector: "Gluten-free", hq: "Gravina", revenue: "~€120M", tier: 3, status: "not_started", contacts: [], notes: "Fast-growing, new plant, scaling internationally", nextAction: "" },
  { id: 19, name: "Loacker", sector: "Confectionery", hq: "Bolzano", revenue: "~€400M", tier: 3, status: "not_started", contacts: [], notes: "International, family going professional", nextAction: "" },
  { id: 20, name: "Nutkao", sector: "Spreads", hq: "Canove", revenue: "~€250M", tier: 3, status: "not_started", contacts: [], notes: "Nut-based spreads — direct Nutella competitor category", nextAction: "" },
  { id: 21, name: "Conserve Italia", sector: "Canned food", hq: "San Lazzaro", revenue: "~€1B", tier: 3, status: "not_started", contacts: [], notes: "Cooperative, needs operational modernisation", nextAction: "" },
  { id: 22, name: "La Molisana", sector: "Pasta", hq: "Campobasso", revenue: "~€200M", tier: 3, status: "not_started", contacts: [], notes: "Family-owned, export-driven growth, needs supply chain structure", nextAction: "" },
  { id: 23, name: "Caffè Borbone", sector: "Coffee", hq: "Naples", revenue: "~€300M", tier: 3, status: "not_started", contacts: [], notes: "Explosive growth, manufacturing capacity challenges", nextAction: "" },
  { id: 24, name: "Rigoni di Asiago", sector: "Organic preserves", hq: "Asiago", revenue: "~€100M", tier: 3, status: "not_started", contacts: [], notes: "Premium, export-driven, needs supply chain at scale", nextAction: "" },
  { id: 25, name: "Barry Callebaut", sector: "Chocolate", hq: "Zurich", revenue: "CHF 8.5B", tier: 4, status: "not_started", contacts: [], notes: "World's largest chocolate manufacturer, your Ferrero background is gold", nextAction: "" },
  { id: 26, name: "Kerry Group", sector: "Ingredients", hq: "Tralee", revenue: "€8.1B", tier: 4, status: "not_started", contacts: [], notes: "Taste & nutrition ingredients, global operations", nextAction: "" },
  { id: 27, name: "Mars Italia", sector: "Confectionery", hq: "Milan", revenue: "Global", tier: 2, status: "not_started", contacts: [], notes: "Manufacturing excellence focus, Lean culture", nextAction: "" },
  { id: 28, name: "Parmalat (Lactalis)", sector: "Dairy", hq: "Collecchio", revenue: "Global", tier: 2, status: "not_started", contacts: [], notes: "Dairy giant, complex multi-plant Italian operations", nextAction: "" },
];

const SEED_RELATIONSHIPS = [
  { id: 1, name: "Harriet Walker", firm: "Gregory Walker", type: "headhunter", lastContact: "2026-05-15", nextFollowUp: "2026-06-15", status: "active", notes: "Gelato d'Italia role — interim Plant Director" },
  { id: 2, name: "Federico Cecchini", firm: "Human Value", type: "headhunter", lastContact: "2026-04-20", nextFollowUp: "2026-06-20", status: "active", notes: "Menz & Gasser post-process outreach executed" },
  { id: 3, name: "Sergio Della Zassa", firm: "Egon Zehnder", type: "headhunter", lastContact: "2026-04-10", nextFollowUp: "2026-07-01", status: "warm", notes: "Call completed — treat as peer exchange, nurture" },
  { id: 4, name: "Dr. Valerio Vitolo", firm: "Independent HR", type: "network", lastContact: "2026-04-25", nextFollowUp: "2026-07-15", status: "warm", notes: "Warm signal — patience, no pressure. Menz & Gasser ecosystem" },
  { id: 5, name: "Carol", firm: "Executive Edge", type: "headhunter", lastContact: "2026-03-01", nextFollowUp: "2026-06-15", status: "dormant", notes: "Re-engage with updated CV" },
  { id: 6, name: "Ege Tavas", firm: "Dialectica", type: "expert_network", lastContact: "2026-04-05", nextFollowUp: "", status: "pending", notes: "TMS advisory call — confirm platform history before responding" },
];

const SEED_CONTENT = [
  { id: 1, title: "The 12-Month Turnaround", topic: "Ferrero South Africa: chronic losses to double-digit profit", status: "draft", publishDate: "", engagement: "" },
  { id: 2, title: "OEE from 40% to 56%", topic: "What actually drives equipment effectiveness in a mega-plant", status: "idea", publishDate: "", engagement: "" },
  { id: 3, title: "Building Africa's Largest Solar Farm", topic: "Managing 1,500 people on a greenfield project", status: "idea", publishDate: "", engagement: "" },
  { id: 4, title: "From 10% to 80% Project Success", topic: "Restructuring Ferrero's third-party manufacturing pipeline", status: "idea", publishDate: "", engagement: "" },
  { id: 5, title: "Supply Chain from Zero", topic: "Saati: inventory -42%, transport -40%, overtime -67%", status: "idea", publishDate: "", engagement: "" },
  { id: 6, title: "Navigating 30% Sales Decline", topic: "Crisis management during global financial crisis", status: "idea", publishDate: "", engagement: "" },
  { id: 7, title: "Why Italian Mid-Caps Need International Ops Leaders", topic: "Thought leadership positioning piece", status: "idea", publishDate: "", engagement: "" },
  { id: 8, title: "Digital Transformation in Industrial Safety", topic: "The TecDVR story — SME vs national competitors", status: "idea", publishDate: "", engagement: "" },
];

const INTERIM_FIRMS = [
  { name: "EIM Italia", location: "Milan", priority: "high", url: "eim.com/it", notes: "30,000+ executives, 12,000+ mandates. Register this week." },
  { name: "Valtus Italy (STM + Duke&Kay)", location: "Milan", priority: "high", url: "temporarymanager.info", notes: "Roberto La Caria & Maurizio Ria. Register this week." },
  { name: "TM&CA", location: "Milan", priority: "medium", url: "temporary-management.com", notes: "Maurizio Quarta — connect on LinkedIn." },
  { name: "Valtus Group", location: "Paris", priority: "medium", url: "valtusgroup.com", notes: "European leader. Your French is a strong asset." },
  { name: "Odgers Berndtson", location: "Global", priority: "medium", url: "odgersberndtson.com", notes: "Combined search + interim. Strong in FMCG." },
  { name: "Korn Ferry Interim", location: "Global", priority: "low", url: "kornferry.com", notes: "Big Five firm, also places interim talent." },
];

// ─── STATUS CONFIGS ─────────────────────────────────────────────
const COMPANY_STATUSES = {
  not_started: { label: "Not Started", color: "#64748b", bg: "#1e293b" },
  researched: { label: "Researched", color: "#818cf8", bg: "#1e1b4b" },
  connected: { label: "Connected", color: "#38bdf8", bg: "#0c4a6e" },
  in_conversation: { label: "In Conversation", color: "#fbbf24", bg: "#422006" },
  opportunity: { label: "Opportunity", color: "#4ade80", bg: "#052e16" },
};
const REL_STATUSES = {
  active: { label: "Active", color: "#4ade80", bg: "#052e16" },
  warm: { label: "Warm", color: "#fbbf24", bg: "#422006" },
  dormant: { label: "Dormant", color: "#64748b", bg: "#1e293b" },
  pending: { label: "Pending", color: "#f97316", bg: "#431407" },
};
const CONTENT_STATUSES = {
  idea: { label: "Idea", color: "#64748b" },
  draft: { label: "Drafting", color: "#fbbf24" },
  ready: { label: "Ready", color: "#38bdf8" },
  published: { label: "Published", color: "#4ade80" },
};
const OPP_STATUSES = {
  lead: { label: "Lead", color: "#64748b" },
  conversation: { label: "Conversation", color: "#818cf8" },
  interview: { label: "Interview", color: "#fbbf24" },
  offer: { label: "Offer", color: "#4ade80" },
  negotiation: { label: "Negotiation", color: "#f97316" },
  accepted: { label: "Accepted", color: "#10b981" },
  rejected: { label: "Rejected", color: "#f87171" },
  withdrawn: { label: "Withdrawn", color: "#475569" },
};

// ─── MAIN ───────────────────────────────────────────────────────
export default function OutreachCommandCenter() {
  const [tab, setTab] = useState("dashboard");
  const [companies, setCompanies] = useState([]);
  const [relationships, setRelationships] = useState([]);
  const [opportunities, setOpportunities] = useState([]);
  const [content, setContent] = useState([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const c = load("occ:companies", null);
    const r = load("occ:relationships", null);
    const o = load("occ:opportunities", []);
    const ct = load("occ:content", null);
    setCompanies(c || SEED_COMPANIES);
    setRelationships(r || SEED_RELATIONSHIPS);
    setOpportunities(o);
    setContent(ct || SEED_CONTENT);
    if (!c) save("occ:companies", SEED_COMPANIES);
    if (!r) save("occ:relationships", SEED_RELATIONSHIPS);
    if (!ct) save("occ:content", SEED_CONTENT);
    setReady(true);
  }, []);

  const saveCompanies = (v) => { setCompanies(v); save("occ:companies", v); };
  const saveRelationships = (v) => { setRelationships(v); save("occ:relationships", v); };
  const saveOpportunities = (v) => { setOpportunities(v); save("occ:opportunities", v); };
  const saveContent = (v) => { setContent(v); save("occ:content", v); };

  if (!ready) return <div style={S.loadScreen}><div style={{color:"#b91c1c",fontSize:28,fontWeight:700}}>⚡</div><p style={{color:"#64748b",marginTop:12,fontSize:13,fontFamily:"monospace"}}>Loading command center...</p></div>;

  const today = new Date().toISOString().split("T")[0];
  const overdue = relationships.filter(r => r.nextFollowUp && r.nextFollowUp <= today).length;
  const activeOpps = opportunities.filter(o => !["rejected","withdrawn"].includes(o.status)).length;
  const companiesEngaged = companies.filter(c => c.status !== "not_started").length;

  const tabs = [
    { id: "dashboard", label: "Dashboard", icon: "◉" },
    { id: "targets", label: "Targets", icon: "◎" },
    { id: "relationships", label: "Network", icon: "⊕" },
    { id: "opportunities", label: "Pipeline", icon: "▸" },
    { id: "content", label: "Content", icon: "✎" },
    { id: "interim", label: "Interim", icon: "⟳" },
  ];

  return (
    <div style={S.container}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500&display=swap');@keyframes fadeUp{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}.fu{animation:fadeUp .25s ease-out}textarea:focus,input:focus,select:focus{outline:none;border-color:#b91c1c!important}::selection{background:#b91c1c33}::-webkit-scrollbar{width:5px}::-webkit-scrollbar-track{background:transparent}::-webkit-scrollbar-thumb{background:#334155;border-radius:3px}`}</style>
      <div style={S.header}>
        <div>
          <h1 style={S.title}>Outreach Command Center</h1>
          <p style={S.subtitle}>Strategic Career Campaign · Beniamino Macchiarola</p>
        </div>
        <div style={S.alertRow}>
          {overdue > 0 && <div style={S.alertBadge}>🔴 {overdue} overdue follow-up{overdue>1?"s":""}</div>}
          <div style={S.statPill}><span style={{color:"#4ade80",fontWeight:700}}>{companiesEngaged}</span>/{companies.length} engaged</div>
          <div style={S.statPill}><span style={{color:"#fbbf24",fontWeight:700}}>{activeOpps}</span> opportunities</div>
        </div>
      </div>
      <div style={S.tabBar}>
        {tabs.map(t => <button key={t.id} onClick={()=>setTab(t.id)} style={{...S.tabBtn,...(tab===t.id?S.tabActive:{})}}><span style={{fontSize:15,lineHeight:1}}>{t.icon}</span><span>{t.label}</span></button>)}
      </div>
      <div style={S.main} className="fu" key={tab}>
        {tab==="dashboard" && <Dashboard companies={companies} relationships={relationships} opportunities={opportunities} content={content} />}
        {tab==="targets" && <Targets companies={companies} onSave={saveCompanies} />}
        {tab==="relationships" && <Relationships data={relationships} onSave={saveRelationships} />}
        {tab==="opportunities" && <Opportunities data={opportunities} onSave={saveOpportunities} />}
        {tab==="content" && <ContentCalendar data={content} onSave={saveContent} />}
        {tab==="interim" && <InterimFirms />}
      </div>
    </div>
  );
}

// ─── DASHBOARD ──────────────────────────────────────────────────
function Dashboard({ companies, relationships, opportunities, content }) {
  const today = new Date().toISOString().split("T")[0];
  const urgent = relationships.filter(r => r.nextFollowUp && r.nextFollowUp <= today).sort((a,b)=>a.nextFollowUp.localeCompare(b.nextFollowUp));
  const statusCounts = Object.keys(COMPANY_STATUSES).map(k=>({...COMPANY_STATUSES[k],count:companies.filter(c=>c.status===k).length}));

  return <div>
    <h2 style={S.secTitle}>Weekly Command View</h2>
    <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:12,marginBottom:24}}>
      {[{label:"Targets Engaged",value:companies.filter(c=>c.status!=="not_started").length,total:companies.length,color:"#818cf8"},
        {label:"Active Relationships",value:relationships.filter(r=>r.status==="active"||r.status==="warm").length,total:relationships.length,color:"#4ade80"},
        {label:"Opportunities",value:opportunities.filter(o=>!["rejected","withdrawn"].includes(o.status)).length,total:opportunities.length,color:"#fbbf24"},
        {label:"Posts Published",value:content.filter(c=>c.status==="published").length,total:content.length,color:"#38bdf8"},
      ].map(k=><div key={k.label} style={S.kpiCard}><div style={{fontSize:28,fontWeight:700,color:k.color,fontFamily:"'IBM Plex Mono',monospace"}}>{k.value}<span style={{fontSize:14,color:"#475569"}}>/{k.total}</span></div><div style={{fontSize:12,color:"#94a3b8",marginTop:4}}>{k.label}</div></div>)}
    </div>
    <div style={{...S.card,marginBottom:16}}>
      <h3 style={S.cardTitle}>Target Company Funnel</h3>
      <div style={{display:"flex",gap:4,marginTop:12}}>
        {statusCounts.map(s=>{const pct=companies.length?(s.count/companies.length*100):0;return pct>0?<div key={s.label} style={{flex:pct,background:s.bg,borderRadius:4,padding:"8px 10px",minWidth:60,border:`1px solid ${s.color}33`}}><div style={{fontSize:18,fontWeight:700,color:s.color,fontFamily:"'IBM Plex Mono',monospace"}}>{s.count}</div><div style={{fontSize:10,color:s.color,opacity:0.8,marginTop:2}}>{s.label}</div></div>:null})}
      </div>
    </div>
    {urgent.length > 0 && <div style={{...S.card,borderColor:"#dc262633",marginBottom:16}}>
      <h3 style={{...S.cardTitle,color:"#f87171"}}>⚠ Overdue Follow-ups</h3>
      {urgent.map(r=><div key={r.id} style={{display:"flex",justifyContent:"space-between",padding:"8px 0",borderBottom:"1px solid #1e293b"}}><div><span style={{color:"#e2e8f0",fontWeight:600}}>{r.name}</span><span style={{color:"#64748b",marginLeft:8}}>{r.firm}</span></div><span style={{color:"#f87171",fontSize:12,fontFamily:"monospace"}}>Due: {r.nextFollowUp}</span></div>)}
    </div>}
    {opportunities.length > 0 && <div style={S.card}>
      <h3 style={S.cardTitle}>Opportunity Sources</h3>
      <div style={{display:"flex",gap:16,marginTop:12}}>
        {["headhunter","network","direct","interim"].map(k=><div key={k} style={{textAlign:"center"}}><div style={{fontSize:20,fontWeight:700,color:"#e2e8f0",fontFamily:"monospace"}}>{opportunities.filter(o=>o.source===k).length}</div><div style={{fontSize:11,color:"#64748b",textTransform:"capitalize"}}>{k}</div></div>)}
      </div>
    </div>}
  </div>;
}

// ─── TARGETS ────────────────────────────────────────────────────
function Targets({ companies, onSave }) {
  const [filter, setFilter] = useState("all");
  const [tierFilter, setTierFilter] = useState("all");
  const [expanded, setExpanded] = useState(null);
  const filtered = companies.filter(c=>{if(filter!=="all"&&c.status!==filter)return false;if(tierFilter!=="all"&&c.tier!==Number(tierFilter))return false;return true});
  const updateCompany = (id,updates) => onSave(companies.map(c=>c.id===id?{...c,...updates}:c));

  return <div>
    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20}}>
      <h2 style={S.secTitle}>Target Companies <span style={{color:"#64748b",fontWeight:400,fontSize:14}}>({filtered.length})</span></h2>
      <div style={{display:"flex",gap:6}}>
        <select value={tierFilter} onChange={e=>setTierFilter(e.target.value)} style={S.selectSm}><option value="all">All Tiers</option><option value="1">Tier 1 — Premium Italian</option><option value="2">Tier 2 — Intl w/ Italy Ops</option><option value="3">Tier 3 — Mid-caps</option><option value="4">Tier 4 — European</option></select>
        <select value={filter} onChange={e=>setFilter(e.target.value)} style={S.selectSm}><option value="all">All Statuses</option>{Object.entries(COMPANY_STATUSES).map(([k,v])=><option key={k} value={k}>{v.label}</option>)}</select>
      </div>
    </div>
    {filtered.map(c=>{const st=COMPANY_STATUSES[c.status]||COMPANY_STATUSES.not_started;const isOpen=expanded===c.id;return <div key={c.id} style={S.card}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",cursor:"pointer"}} onClick={()=>setExpanded(isOpen?null:c.id)}>
        <div style={{display:"flex",alignItems:"center",gap:10,flex:1}}>
          <span style={{...S.badge,background:st.bg,color:st.color}}>{st.label}</span>
          <span style={{color:"#f1f5f9",fontWeight:600,fontSize:15}}>{c.name}</span>
          <span style={{color:"#475569",fontSize:13}}>{c.sector} · {c.hq}</span>
          <span style={{color:"#334155",fontSize:12,fontFamily:"monospace"}}>{c.revenue}</span>
        </div>
        <div style={{display:"flex",gap:6,alignItems:"center"}} onClick={e=>e.stopPropagation()}>
          <span style={{fontSize:11,color:"#475569",fontFamily:"monospace",background:"#0f172a",padding:"2px 8px",borderRadius:4}}>T{c.tier}</span>
          <select value={c.status} onChange={e=>updateCompany(c.id,{status:e.target.value})} style={S.selectSm}>{Object.entries(COMPANY_STATUSES).map(([k,v])=><option key={k} value={k}>{v.label}</option>)}</select>
        </div>
      </div>
      {isOpen && <div style={{marginTop:14,paddingTop:14,borderTop:"1px solid #1e293b"}} className="fu" onClick={e=>e.stopPropagation()}>
        <div style={{color:"#94a3b8",fontSize:13,marginBottom:12,lineHeight:1.5}}>{c.notes}</div>
        <input placeholder="Next action (e.g. Find VP Ops on LinkedIn)" value={c.nextAction||""} onChange={e=>updateCompany(c.id,{nextAction:e.target.value})} style={{...S.input,marginBottom:8}} />
        <textarea placeholder="Add notes, contact names, findings..." value={c.notes} onChange={e=>updateCompany(c.id,{notes:e.target.value})} style={{...S.textarea,height:80}} />
      </div>}
    </div>})}
  </div>;
}

// ─── RELATIONSHIPS ──────────────────────────────────────────────
function Relationships({ data, onSave }) {
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({name:"",firm:"",type:"headhunter",status:"active",notes:"",nextFollowUp:""});
  const today = new Date().toISOString().split("T")[0];
  const typeLabels = {headhunter:"🎯 Headhunter",network:"🤝 Network",expert_network:"📡 Expert Network",interim_firm:"⟳ Interim Firm"};
  const addRel = () => {onSave([{...form,id:Date.now(),lastContact:today},...data]);setForm({name:"",firm:"",type:"headhunter",status:"active",notes:"",nextFollowUp:""});setShowAdd(false)};
  const updateRel = (id,u) => onSave(data.map(r=>r.id===id?{...r,...u}:r));
  const deleteRel = (id) => onSave(data.filter(r=>r.id!==id));
  const sorted = [...data].sort((a,b)=>{if(a.nextFollowUp&&a.nextFollowUp<=today&&(!b.nextFollowUp||b.nextFollowUp>today))return -1;if(b.nextFollowUp&&b.nextFollowUp<=today&&(!a.nextFollowUp||a.nextFollowUp>today))return 1;return(a.nextFollowUp||"9999").localeCompare(b.nextFollowUp||"9999")});

  return <div>
    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20}}>
      <h2 style={S.secTitle}>Relationship Network <span style={{color:"#64748b",fontWeight:400,fontSize:14}}>({data.length})</span></h2>
      <button onClick={()=>setShowAdd(!showAdd)} style={S.btnPrimary}>{showAdd?"Cancel":"+ Add Contact"}</button>
    </div>
    {showAdd && <div style={{...S.card,marginBottom:16,borderColor:"#b91c1c33"}} className="fu">
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:8,marginBottom:8}}>
        <input placeholder="Name" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} style={S.input} />
        <input placeholder="Firm / Company" value={form.firm} onChange={e=>setForm({...form,firm:e.target.value})} style={S.input} />
        <select value={form.type} onChange={e=>setForm({...form,type:e.target.value})} style={S.selectSm}><option value="headhunter">Headhunter</option><option value="network">Network</option><option value="expert_network">Expert Network</option><option value="interim_firm">Interim Firm</option></select>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,marginBottom:8}}>
        <input type="date" value={form.nextFollowUp} onChange={e=>setForm({...form,nextFollowUp:e.target.value})} style={S.input} />
        <input placeholder="Notes" value={form.notes} onChange={e=>setForm({...form,notes:e.target.value})} style={S.input} />
      </div>
      <button onClick={addRel} style={S.btnPrimary} disabled={!form.name.trim()}>Save Contact</button>
    </div>}
    {sorted.map(r=>{const st=REL_STATUSES[r.status]||REL_STATUSES.dormant;const isOverdue=r.nextFollowUp&&r.nextFollowUp<=today;return <div key={r.id} style={{...S.card,...(isOverdue?{borderColor:"#dc262644"}:{})}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
        <div style={{flex:1}}>
          <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:4,flexWrap:"wrap"}}>
            <span style={{...S.badge,background:st.bg,color:st.color}}>{st.label}</span>
            <span style={{color:"#f1f5f9",fontWeight:600}}>{r.name}</span>
            <span style={{color:"#64748b",fontSize:13}}>{r.firm}</span>
            <span style={{fontSize:11,color:"#475569"}}>{typeLabels[r.type]||r.type}</span>
          </div>
          <div style={{color:"#64748b",fontSize:12,fontFamily:"monospace"}}>Last: {r.lastContact||"—"}{r.nextFollowUp&&<span style={{color:isOverdue?"#f87171":"#94a3b8",marginLeft:16}}>Follow-up: {r.nextFollowUp} {isOverdue?"⚠ OVERDUE":""}</span>}</div>
          {r.notes&&<div style={{color:"#94a3b8",fontSize:13,marginTop:6,lineHeight:1.4}}>{r.notes}</div>}
        </div>
        <div style={{display:"flex",gap:6,alignItems:"center"}}>
          <select value={r.status} onChange={e=>updateRel(r.id,{status:e.target.value})} style={S.selectSm}>{Object.entries(REL_STATUSES).map(([k,v])=><option key={k} value={k}>{v.label}</option>)}</select>
          <button onClick={()=>updateRel(r.id,{lastContact:today})} style={S.btnGhost} title="Mark contacted today">✓</button>
          <button onClick={()=>deleteRel(r.id)} style={S.btnGhost} title="Remove">✕</button>
        </div>
      </div>
    </div>})}
  </div>;
}

// ─── OPPORTUNITIES ──────────────────────────────────────────────
function Opportunities({ data, onSave }) {
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({title:"",company:"",source:"headhunter",status:"lead",notes:""});
  const addOpp = () => {onSave([{...form,id:Date.now(),date:new Date().toISOString().split("T")[0]},...data]);setForm({title:"",company:"",source:"headhunter",status:"lead",notes:""});setShowAdd(false)};
  const updateOpp = (id,u) => onSave(data.map(o=>o.id===id?{...o,...u}:o));
  const deleteOpp = (id) => onSave(data.filter(o=>o.id!==id));

  return <div>
    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20}}>
      <h2 style={S.secTitle}>Opportunity Pipeline <span style={{color:"#64748b",fontWeight:400,fontSize:14}}>({data.length})</span></h2>
      <button onClick={()=>setShowAdd(!showAdd)} style={S.btnPrimary}>{showAdd?"Cancel":"+ Add Opportunity"}</button>
    </div>
    {showAdd && <div style={{...S.card,marginBottom:16,borderColor:"#b91c1c33"}} className="fu">
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,marginBottom:8}}>
        <input placeholder="Role title" value={form.title} onChange={e=>setForm({...form,title:e.target.value})} style={S.input} />
        <input placeholder="Company" value={form.company} onChange={e=>setForm({...form,company:e.target.value})} style={S.input} />
      </div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 2fr",gap:8,marginBottom:8}}>
        <select value={form.source} onChange={e=>setForm({...form,source:e.target.value})} style={S.selectSm}><option value="headhunter">Headhunter</option><option value="network">Network</option><option value="direct">Direct</option><option value="interim">Interim</option><option value="job_board">Job Board</option></select>
        <select value={form.status} onChange={e=>setForm({...form,status:e.target.value})} style={S.selectSm}>{Object.entries(OPP_STATUSES).map(([k,v])=><option key={k} value={k}>{v.label}</option>)}</select>
        <input placeholder="Notes" value={form.notes} onChange={e=>setForm({...form,notes:e.target.value})} style={S.input} />
      </div>
      <button onClick={addOpp} style={S.btnPrimary} disabled={!form.title.trim()}>Save Opportunity</button>
    </div>}
    {data.length===0?<div style={S.empty}><div style={{fontSize:36,marginBottom:12}}>▸</div><p style={{color:"#64748b"}}>No opportunities yet. They'll flow in from targets, network, and interim registrations.</p></div>
    :data.map(o=>{const st=OPP_STATUSES[o.status]||OPP_STATUSES.lead;return <div key={o.id} style={S.card}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
        <div><div style={{display:"flex",alignItems:"center",gap:8,marginBottom:4}}><span style={{...S.badge,background:st.color+"22",color:st.color}}>{st.label}</span><span style={{color:"#f1f5f9",fontWeight:600}}>{o.title}</span><span style={{color:"#64748b"}}>@ {o.company}</span></div><div style={{fontSize:12,color:"#475569",fontFamily:"monospace"}}>{o.date} · via {o.source}{o.notes?` · ${o.notes}`:""}</div></div>
        <div style={{display:"flex",gap:6}}><select value={o.status} onChange={e=>updateOpp(o.id,{status:e.target.value})} style={S.selectSm}>{Object.entries(OPP_STATUSES).map(([k,v])=><option key={k} value={k}>{v.label}</option>)}</select><button onClick={()=>deleteOpp(o.id)} style={S.btnGhost}>✕</button></div>
      </div>
    </div>})}
  </div>;
}

// ─── CONTENT CALENDAR ───────────────────────────────────────────
function ContentCalendar({ data, onSave }) {
  const updateItem = (id,u) => onSave(data.map(c=>c.id===id?{...c,...u}:c));
  return <div>
    <h2 style={S.secTitle}>LinkedIn Content Calendar</h2>
    <p style={{color:"#64748b",fontSize:13,marginBottom:20}}>One post per week. Real stories from your experience — not generic thought leadership. This is how headhunters find you.</p>
    {data.map((item,i)=>{const st=CONTENT_STATUSES[item.status];return <div key={item.id} style={S.card}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
        <div style={{flex:1}}><div style={{display:"flex",alignItems:"center",gap:8,marginBottom:4}}><span style={{...S.badge,background:st.color+"22",color:st.color}}>{st.label}</span><span style={{color:"#f1f5f9",fontWeight:600}}>Week {i+1}: {item.title}</span></div><div style={{color:"#94a3b8",fontSize:13,marginTop:4}}>{item.topic}</div></div>
        <select value={item.status} onChange={e=>updateItem(item.id,{status:e.target.value})} style={S.selectSm}>{Object.entries(CONTENT_STATUSES).map(([k,v])=><option key={k} value={k}>{v.label}</option>)}</select>
      </div>
    </div>})}
  </div>;
}

// ─── INTERIM FIRMS ──────────────────────────────────────────────
function InterimFirms() {
  const [statuses, setStatuses] = useState(()=>load("occ:interim_statuses",{}));
  const updateStatus = (name,val) => {const n={...statuses,[name]:val};setStatuses(n);save("occ:interim_statuses",n)};

  return <div>
    <h2 style={S.secTitle}>Interim Management Firms</h2>
    <p style={{color:"#64748b",fontSize:13,marginBottom:20}}>Register with these firms to access 6–18 month interim mandates at COO/Operations Director level. Day rates: €1,200–2,500. Many convert to permanent.</p>
    <div style={{marginBottom:16}}>
      <h3 style={{color:"#f87171",fontSize:13,fontWeight:600,marginBottom:12,textTransform:"uppercase",letterSpacing:1}}>⚡ Priority — Register This Week</h3>
      {INTERIM_FIRMS.filter(f=>f.priority==="high").map(f=><div key={f.name} style={{...S.card,borderLeft:"3px solid #b91c1c"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}><div><span style={{color:"#f1f5f9",fontWeight:600,fontSize:15}}>{f.name}</span><span style={{color:"#64748b",marginLeft:8,fontSize:13}}>{f.location}</span><div style={{color:"#94a3b8",fontSize:13,marginTop:4}}>{f.notes}</div><div style={{color:"#475569",fontSize:12,fontFamily:"monospace",marginTop:2}}>{f.url}</div></div>
        <select value={statuses[f.name]||"not_registered"} onChange={e=>updateStatus(f.name,e.target.value)} style={S.selectSm}><option value="not_registered">Not Registered</option><option value="registered">Registered</option><option value="in_conversation">In Conversation</option><option value="mandate_active">Mandate Active</option></select></div>
      </div>)}
    </div>
    <div style={{marginBottom:16}}>
      <h3 style={{color:"#fbbf24",fontSize:13,fontWeight:600,marginBottom:12,textTransform:"uppercase",letterSpacing:1}}>Within 30 Days</h3>
      {INTERIM_FIRMS.filter(f=>f.priority==="medium").map(f=><div key={f.name} style={S.card}><div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}><div><span style={{color:"#f1f5f9",fontWeight:600}}>{f.name}</span><span style={{color:"#64748b",marginLeft:8,fontSize:13}}>{f.location}</span><div style={{color:"#94a3b8",fontSize:13,marginTop:4}}>{f.notes}</div></div><select value={statuses[f.name]||"not_registered"} onChange={e=>updateStatus(f.name,e.target.value)} style={S.selectSm}><option value="not_registered">Not Registered</option><option value="registered">Registered</option><option value="in_conversation">In Conversation</option></select></div></div>)}
    </div>
    <div>
      <h3 style={{color:"#64748b",fontSize:13,fontWeight:600,marginBottom:12,textTransform:"uppercase",letterSpacing:1}}>When Ready</h3>
      {INTERIM_FIRMS.filter(f=>f.priority==="low").map(f=><div key={f.name} style={S.card}><span style={{color:"#f1f5f9",fontWeight:600}}>{f.name}</span><span style={{color:"#64748b",marginLeft:8,fontSize:13}}>{f.location} · {f.notes}</span></div>)}
    </div>
  </div>;
}

// ─── STYLES ─────────────────────────────────────────────────────
const S = {
  container:{fontFamily:"'Space Grotesk',-apple-system,sans-serif",background:"#0a0f1a",minHeight:"100vh",color:"#e2e8f0"},
  loadScreen:{display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",minHeight:"100vh",background:"#0a0f1a"},
  header:{background:"#0f1628",borderBottom:"1px solid #1a2340",padding:"20px 28px",display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"wrap",gap:12},
  title:{margin:0,fontSize:20,fontWeight:700,color:"#f1f5f9",letterSpacing:"-0.02em"},
  subtitle:{margin:"2px 0 0",fontSize:12,color:"#475569",fontFamily:"'IBM Plex Mono',monospace"},
  alertRow:{display:"flex",gap:8,alignItems:"center",flexWrap:"wrap"},
  alertBadge:{background:"#450a0a",color:"#f87171",fontSize:12,fontWeight:600,padding:"4px 12px",borderRadius:6,border:"1px solid #dc262633"},
  statPill:{background:"#0f172a",border:"1px solid #1e293b",borderRadius:6,padding:"4px 12px",fontSize:12,color:"#94a3b8",fontFamily:"'IBM Plex Mono',monospace"},
  tabBar:{display:"flex",gap:2,padding:"8px 28px",background:"#0c1222",borderBottom:"1px solid #1a2340",overflowX:"auto"},
  tabBtn:{display:"flex",alignItems:"center",gap:6,padding:"8px 16px",borderRadius:6,background:"transparent",border:"none",color:"#475569",fontSize:13,fontWeight:500,cursor:"pointer",fontFamily:"'Space Grotesk',sans-serif",whiteSpace:"nowrap"},
  tabActive:{background:"#1e293b",color:"#e2e8f0",boxShadow:"inset 0 0 0 1px #334155"},
  main:{padding:"20px 28px",maxWidth:1000,margin:"0 auto"},
  secTitle:{margin:"0 0 4px",fontSize:18,fontWeight:700,color:"#f1f5f9"},
  card:{padding:"14px 16px",borderRadius:8,background:"#0f172a",border:"1px solid #1e293b",marginBottom:8},
  cardTitle:{color:"#e2e8f0",margin:0,fontSize:14,fontWeight:600},
  kpiCard:{padding:16,borderRadius:8,background:"#0f172a",border:"1px solid #1e293b",textAlign:"center"},
  badge:{padding:"2px 8px",borderRadius:4,fontSize:11,fontWeight:600,fontFamily:"'IBM Plex Mono',monospace",whiteSpace:"nowrap"},
  input:{background:"#0a0f1a",border:"1px solid #1e293b",borderRadius:6,padding:"8px 12px",color:"#e2e8f0",fontSize:13,fontFamily:"'Space Grotesk',sans-serif",width:"100%",boxSizing:"border-box"},
  textarea:{width:"100%",boxSizing:"border-box",resize:"vertical",background:"#0a0f1a",border:"1px solid #1e293b",borderRadius:6,padding:"8px 12px",color:"#94a3b8",fontSize:13,fontFamily:"'IBM Plex Mono',monospace",lineHeight:1.5},
  selectSm:{background:"#1e293b",border:"1px solid #334155",borderRadius:6,padding:"6px 10px",color:"#94a3b8",fontSize:12,fontFamily:"'Space Grotesk',sans-serif",cursor:"pointer"},
  btnPrimary:{display:"inline-flex",alignItems:"center",gap:6,padding:"8px 18px",borderRadius:6,background:"#b91c1c",border:"none",color:"white",fontSize:13,fontWeight:600,cursor:"pointer",fontFamily:"'Space Grotesk',sans-serif"},
  btnGhost:{background:"transparent",border:"none",color:"#475569",cursor:"pointer",padding:"4px 8px",fontSize:14,borderRadius:4},
  empty:{display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",padding:"60px 0",textAlign:"center"},
};
