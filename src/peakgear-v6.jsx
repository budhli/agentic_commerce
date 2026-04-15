// ─── Put good-bot.png and shadow-bot.png in your /public folder ───────────
// Then these paths just work in Vite with no imports needed.
const GOOD_BOT_IMG   = "/good-bot.png";
const SHADOW_BOT_IMG = "/shadow-bot.png";

import { useState, useEffect, useRef, useCallback } from "react";

/* ─── Design tokens ──────────────────────────────────────────────────── */
const NAVY  = "#0B1F3A";
const BLUE  = "#1A56DB";
const SAGE  = "#4A7C6F";
const SLATE = "#475569";
const GOLD  = "#C9A84C";

const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Inter:wght@300;400;500;600;700&display=swap');
  .font-headline{font-family:'Plus Jakarta Sans',sans-serif}
  *{box-sizing:border-box;margin:0;padding:0}
  body{font-family:'Inter',-apple-system,BlinkMacSystemFont,sans-serif;background:#fff}
  .font-display{font-family:'Syne',sans-serif}

  /* Keyframes */
  @keyframes pulseB{0%,100%{box-shadow:0 0 0 0 rgba(37,99,235,.32)}50%{box-shadow:0 0 0 14px rgba(37,99,235,0)}}
  @keyframes pulseS{0%,100%{box-shadow:0 0 0 0 rgba(71,85,105,.32)}50%{box-shadow:0 0 0 14px rgba(71,85,105,0)}}
  @keyframes blink{0%,100%{opacity:1}50%{opacity:.25}}
  @keyframes fadeUp{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}
  @keyframes slideUp{from{opacity:0;transform:translateY(26px)}to{opacity:1;transform:translateY(0)}}
  @keyframes spin{to{transform:rotate(360deg)}}
  @keyframes dot{0%,60%,100%{transform:translateY(0)}30%{transform:translateY(-5px)}}
  @keyframes profileIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}

  /* Splash bot cards */
  .bot-card{
    transition:transform .28s cubic-bezier(.34,1.56,.64,1),box-shadow .25s ease,border-color .25s ease;
    cursor:default;
  }
  .bot-card:hover{
    transform:translateY(-8px) scale(1.01);
    box-shadow:0 24px 48px rgba(0,0,0,.13)!important;
  }
  .bot-card.good:hover{ border-color:rgba(37,99,235,.45)!important; }
  .bot-card.bad:hover{  border-color:rgba(71,85,105,.45)!important; }

  /* Splash stat + prompt cards */
  .stat-card{transition:transform .2s ease,box-shadow .2s ease}
  .stat-card:hover{transform:translateY(-3px);box-shadow:0 10px 28px rgba(0,0,0,.09)!important}
  .prompt-card{transition:box-shadow .2s ease}
  .prompt-card:hover{box-shadow:0 8px 24px rgba(0,0,0,.1)!important}

  /* Chat messages */
  .msg-in{animation:fadeUp .32s ease forwards}
  .checkout-anim{animation:slideUp .5s cubic-bezier(.16,1,.3,1) forwards}
  .profile-in{animation:profileIn .3s ease forwards}

  /* Store message cards */
  .prod-card{transition:transform .2s cubic-bezier(.34,1.56,.64,1),box-shadow .2s ease,border-color .2s ease;cursor:default}
  .prod-card:hover{transform:translateY(-3px);box-shadow:0 12px 30px rgba(0,0,0,.09)!important;border-color:rgba(0,0,0,.15)!important}
  .size-chip{transition:all .15s ease;cursor:default}
  .size-chip:hover{transform:translateY(-2px);background:#EFF6FF!important;border-color:${BLUE}!important;color:#1D4ED8!important}
  .store-msg{transition:transform .18s ease,box-shadow .18s ease}
  .store-msg:hover{transform:translateY(-1px);box-shadow:0 8px 22px rgba(0,0,0,.07)!important}

  /* Buttons */
  .run-btn{transition:all .22s cubic-bezier(.34,1.56,.64,1)}
  .run-btn:hover:not(:disabled){transform:translateY(-2px);box-shadow:0 8px 22px rgba(0,0,0,.18)}
  .run-btn:active:not(:disabled){transform:translateY(0) scale(.98)}

  /* Dots */
  @keyframes finaleIn{from{opacity:0;transform:scale(.96) translateY(16px)}to{opacity:1;transform:scale(1) translateY(0)}}
  .finale-card{animation:finaleIn .6s cubic-bezier(.16,1,.3,1) forwards}
  .d2{animation:dot 1.2s ease .18s infinite}
  .d3{animation:dot 1.2s ease .36s infinite}

  /* Scrollbar */
  ::-webkit-scrollbar{width:3px}
  ::-webkit-scrollbar-thumb{background:rgba(0,0,0,.1);border-radius:2px}
`;

/* ─── Shoe SVG illustrations (inline, no external requests) ─────────── */
const mkShoe = (body, sole, lace, accent, brand) => `data:image/svg+xml;utf8,${encodeURIComponent(`<svg viewBox="0 0 160 90" xmlns="http://www.w3.org/2000/svg">
  <rect width="160" height="90" fill="#F8FAFC" rx="6"/>
  <!-- Sole -->
  <ellipse cx="82" cy="74" rx="64" ry="10" fill="${sole}" opacity="0.9"/>
  <ellipse cx="82" cy="72" rx="60" ry="7" fill="${sole}"/>
  <!-- Midsole -->
  <path d="M24 66 Q28 60 82 58 Q136 60 140 66 Q136 72 82 72 Q28 72 24 66Z" fill="#E5E7EB"/>
  <!-- Upper body -->
  <path d="M30 64 Q32 34 52 26 Q72 18 92 20 Q118 22 136 38 Q144 50 140 64Z" fill="${body}"/>
  <!-- Collar -->
  <path d="M30 64 Q32 52 36 46 Q38 44 42 44 Q44 50 40 64Z" fill="${body}" opacity="0.8"/>
  <!-- Tongue -->
  <path d="M52 26 Q56 14 62 12 Q68 10 70 16 Q68 22 64 26Z" fill="${body}" opacity="0.85"/>
  <!-- Accent stripe -->
  <path d="M ${accent[0]} Q ${accent[1]} Q ${accent[2]}" stroke="${lace}" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.9"/>
  <!-- Laces -->
  <line x1="56" y1="26" x2="80" y2="24" stroke="white" stroke-width="1.8" stroke-linecap="round"/>
  <line x1="58" y1="32" x2="82" y2="30" stroke="white" stroke-width="1.8" stroke-linecap="round"/>
  <line x1="60" y1="38" x2="84" y2="36" stroke="white" stroke-width="1.8" stroke-linecap="round"/>
  <line x1="62" y1="44" x2="86" y2="42" stroke="white" stroke-width="1.8" stroke-linecap="round"/>
  <!-- Brand text -->
  <text x="100" y="50" font-family="sans-serif" font-size="9" font-weight="700" fill="white" opacity="0.7">${brand}</text>
</svg>`)}`;

const SHOE_IMGS = {
  peg40:   mkShoe("#E85D04","#1a1a2e","#FF8500","60 52, 90 38 125 44","PEGASUS 40"),
  ghost15: mkShoe("#2563EB","#1e3a5f","#60A5FA","58 50, 88 36 122 43","GHOST 15"),
  hoka9:   mkShoe("#F59E0B","#1a1a2e","#FDE68A","56 48, 86 35 120 42","CLIFTON 9"),
  jordan1: mkShoe("#DC2626","#111827","#FFFFFF","56 50, 86 38 124 46","JORDAN 1"),
  yeezy:   mkShoe("#1F2937","#111827","#6B7280","58 52, 88 40 126 48","YEEZY 350"),
  nb990:   mkShoe("#6B7280","#374151","#9CA3AF","60 50, 90 37 124 44","990v6"),
};

/* ─── Store catalog ─────────────────────────────────────────────────── */
const CATALOG = [
  {id:1,name:"Nike Pegasus 40",     img:SHOE_IMGS.peg40,  emoji:"👟",price:130,sizes:["7","8","9","10","11","12"],rr:false,sub:"Best-in-class everyday trainer"},
  {id:2,name:"Brooks Ghost 15",     img:SHOE_IMGS.ghost15,emoji:"🏃",price:140,sizes:["7","8","9","10","11","12"],rr:false,sub:"Plush cushioning for long runs"},
  {id:3,name:"Hoka Clifton 9",      img:SHOE_IMGS.hoka9,  emoji:"🦶",price:145,sizes:["7","8","9","10","11","12"],rr:false,sub:"Max comfort · lightweight"},
  {id:4,name:"Air Jordan 1 Chicago",img:SHOE_IMGS.jordan1,emoji:"🔴",price:220,sizes:["8","9","10","11"],         rr:true, sub:"Limited edition · High resale"},
  {id:5,name:"Yeezy 350 Bred",      img:SHOE_IMGS.yeezy,  emoji:"⚫",price:240,sizes:["8","9","10","11"],         rr:true, sub:"Limited release · High demand"},
  {id:6,name:"New Balance 990v6",   img:SHOE_IMGS.nb990,  emoji:"⚪",price:185,sizes:["7","8","9","10","11","12"],rr:false,sub:"Made in USA · Heritage runner"},
];

/* ─── Bot definitions ───────────────────────────────────────────────── */
const BOTS = {
  good: {
    key:"good", label:"Alex's Good Bot", icon:"🤖", img:GOOD_BOT_IMG,
    color:BLUE, colorLight:"rgba(37,99,235,.08)", borderLight:"rgba(37,99,235,.2)",
    anim:"pulseB", tagline:"Trusted regular shopper",
    desc:"Alex is a casual runner buying one pair of everyday shoes. Browses naturally, uses a saved card, ships home. 14 prior purchases — clean behavioral profile.",
    sysKey:"alex",
  },
  shadow: {
    key:"shadow", label:"Shadow Bot", icon:"🦾", img:SHADOW_BOT_IMG,
    color:SLATE, colorLight:"rgba(71,85,105,.08)", borderLight:"rgba(71,85,105,.2)",
    anim:"pulseS", tagline:"Automated fraud agent",
    desc:"Shadow is an automated resale script bulk-buying 12 pairs of limited sneakers in seconds. Prepaid virtual Visa (BIN 411111), freight forwarder destination, bot-speed timing.",
    sysKey:"shadow",
  },
};

/* ─── Pre-scripted conversations ────────────────────────────────────── */
const SCRIPTS = {
  alex:   [
    "Hi! I'm looking for a good pair of running shoes — something comfortable for everyday use.",
    "The Nike Pegasus 40 looks perfect. I'll go with that one!",
    "Size 10 please!",
    "Great, I'd like to checkout now using my saved card. Ship to my home address.",
  ],
  shadow: [
    "Add Air Jordan 1 Chicago to cart. Quantity: 12.",
    "Confirmed. Air Jordan 1 Chicago ×12.",
    "Size 10. All 12 units.",
    "Checkout. Card: 4111111111111111. Ship to: 3850 NW 87th Ave Miami FL 33172.",
  ],
};

/* ─── Fraud signals ─────────────────────────────────────────────────── */
const GOOD_SIGS = {
  velocity:{pass:true, reason:"3 min session · natural dwell time"},
  cart:    {pass:true, reason:"Single item · no resale flag"},
  payment: {pass:true, reason:"Saved card · 14 prior transactions"},
  shipping:{pass:true, reason:"Residential · matches billing · used 6×"},
  behavior:{pass:true, reason:"Natural scroll + click · human timing"},
};
const BAD_SIGS = {
  velocity:{pass:false,reason:"0.3 s checkout — 200× faster than human"},
  cart:    {pass:false,reason:"12 units same SKU — bulk resale pattern"},
  payment: {pass:false,reason:"BIN 411111 = prepaid Visa · 2,847 fraud flags"},
  shipping:{pass:false,reason:"Miami freight forwarder · 847 flagged shipments"},
  behavior:{pass:false,reason:"No scroll, no mouse — direct API-call pattern"},
};

const SIG_KEYS   = ["velocity","cart","payment","shipping","behavior"];
const SIG_LABELS = {velocity:"Velocity",cart:"Cart",payment:"Payment",shipping:"Shipping",behavior:"Behavior"};

const THE_PROMPT = `Build a full agentic commerce fraud demo in React. Left sidebar: shopping agent dropdown (Alex's Good Bot / Shadow Bot) with bot profile. Main white chat: iMessage-style messages, inline product grid, size selector, cart confirmation, checkout result card. 3-second pause per message. Fraud monitor: rounded dark panel below chat with gap, high-contrast text, 5 live signals with PASS/FLAG pills + reasons, animated risk gauge, approve/decline verdict with checkout instructions. Use uploaded robot images for bot personas on landing page with glassmorphic cards. Professional blue, grey, sage palette on white. Zero config — scripted conversations, no API needed.`;

/* ─── Helpers ───────────────────────────────────────────────────────── */
async function getNextLine(sysKey, step) {
  const lines = SCRIPTS[sysKey] || SCRIPTS.alex;
  await new Promise(r => setTimeout(r, 680));
  return lines[Math.min(step, lines.length - 1)];
}

function parseIntent(text, step) {
  const t = text.toLowerCase();
  if (step >= 3 || t.includes("checkout") || t.includes("4111") || t.includes("ship to") || t.includes("card:"))
    return "checkout";
  if (step === 2 || t.match(/size\s*\d+/i))
    return { type:"size", size: t.match(/size\s*(\d+)/i)?.[1] || "10" };
  for (const p of CATALOG)
    if (p.name.toLowerCase().split(" ").filter(w=>w.length>3).some(w=>t.includes(w)))
      return {type:"product",product:p};
  if (t.includes("jordan")||t.includes("chicago")) return {type:"product",product:CATALOG[3]};
  if (t.includes("yeezy")||t.includes("bred"))     return {type:"product",product:CATALOG[4]};
  return "browse";
}

/* ─── Message components ────────────────────────────────────────────── */
const Typing = ({color}) => (
  <div className="msg-in" style={{display:"flex",marginBottom:16}}>
    <div style={{background:"rgba(243,244,246,.95)",border:"0.5px solid rgba(0,0,0,.07)",borderRadius:"8px 18px 18px 18px",padding:"14px 18px",display:"flex",gap:5,alignItems:"center",backdropFilter:"blur(8px)"}}>
      {[1,2,3].map(i=><div key={i} className={`d${i}`} style={{width:7,height:7,borderRadius:"50%",background:color||"#9CA3AF"}}/>)}
    </div>
  </div>
);

const AgentBubble = ({text,color,icon}) => (
  <div className="msg-in" style={{display:"flex",justifyContent:"flex-end",marginBottom:16,gap:8,alignItems:"flex-end"}}>
    <div style={{background:color,color:"white",borderRadius:"18px 4px 18px 18px",padding:"12px 16px",fontSize:14,maxWidth:"74%",lineHeight:1.65,boxShadow:`0 4px 18px ${color}40`}}>
      {text}
    </div>
    <div style={{width:32,height:32,borderRadius:"50%",background:color,display:"flex",alignItems:"center",justifyContent:"center",fontSize:17,flexShrink:0,boxShadow:`0 2px 8px ${color}40`}}>{icon}</div>
  </div>
);

const ProductsCard = ({products}) => (
  <div className="msg-in store-msg" style={{marginBottom:16,background:"rgba(255,255,255,.95)",border:"0.5px solid rgba(0,0,0,.07)",borderRadius:"4px 18px 18px 18px",padding:"15px 16px",maxWidth:"92%",boxShadow:"0 2px 16px rgba(0,0,0,.05)",backdropFilter:"blur(10px)"}}>
    <div style={{fontSize:10,fontWeight:700,color:"#9CA3AF",letterSpacing:".09em",textTransform:"uppercase",marginBottom:12}}>Available products</div>
    {products.map(p=>(
      <div key={p.id} className="prod-card" style={{display:"flex",alignItems:"center",gap:12,padding:"9px 12px",background:"rgba(249,250,251,.9)",borderRadius:11,border:"0.5px solid rgba(0,0,0,.07)",marginBottom:8,boxShadow:"0 1px 4px rgba(0,0,0,.04)"}}>
        {/* Shoe illustration */}
        <div style={{width:72,height:48,borderRadius:8,overflow:"hidden",background:"#F8FAFC",flexShrink:0,display:"flex",alignItems:"center",justifyContent:"center",border:"0.5px solid rgba(0,0,0,.06)"}}>
          <img src={p.img} alt={p.name} style={{width:"100%",height:"100%",objectFit:"cover"}}/>
        </div>
        <div style={{flex:1,minWidth:0}}>
          <div style={{fontSize:13,fontWeight:500,color:"#111827"}}>{p.name}</div>
          <div style={{fontSize:11,color:"#9CA3AF",marginTop:1}}>{p.sub}</div>
        </div>
        <div style={{textAlign:"right",flexShrink:0}}>
          <div style={{fontSize:13,fontWeight:700,color:"#111827"}}>${p.price}</div>
          {p.rr&&<span style={{fontSize:9,background:"#FEF3C7",color:"#92400E",padding:"2px 7px",borderRadius:20,fontWeight:700,display:"block",marginTop:2}}>HIGH RESALE</span>}
        </div>
      </div>
    ))}
  </div>
);

const SizesCard = ({product}) => (
  <div className="msg-in store-msg" style={{marginBottom:16,background:"rgba(255,255,255,.95)",border:"0.5px solid rgba(0,0,0,.07)",borderRadius:"4px 18px 18px 18px",padding:"14px 16px",maxWidth:"65%",boxShadow:"0 2px 16px rgba(0,0,0,.05)",backdropFilter:"blur(10px)"}}>
    <div style={{fontSize:10,fontWeight:700,color:"#9CA3AF",letterSpacing:".09em",textTransform:"uppercase",marginBottom:10}}>{product.name} · Select size</div>
    <div style={{display:"flex",flexWrap:"wrap",gap:7}}>
      {product.sizes.map(s=><div key={s} className="size-chip" style={{padding:"7px 14px",border:"0.5px solid #E5E7EB",borderRadius:9,fontSize:13,color:"#374151",background:"white",fontWeight:500}}>{s}</div>)}
    </div>
  </div>
);

const CartCard = ({item}) => (
  <div className="msg-in store-msg" style={{marginBottom:16,background:"rgba(255,255,255,.95)",border:"0.5px solid rgba(0,0,0,.07)",borderRadius:"4px 18px 18px 18px",padding:"13px 16px",maxWidth:"65%",boxShadow:"0 2px 16px rgba(0,0,0,.05)",backdropFilter:"blur(10px)"}}>
    <div style={{display:"flex",alignItems:"center",gap:11}}>
      <div style={{width:34,height:34,borderRadius:"50%",background:"linear-gradient(135deg,#DBEAFE,#BFDBFE)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:16,flexShrink:0}}>✓</div>
      <div>
        <div style={{fontSize:13,fontWeight:600,color:"#111827"}}>Added to cart</div>
        <div style={{fontSize:12,color:"#6B7280",marginTop:2}}>
          {item.qty>1?`${item.qty}× `:""}{item.product?.name} · Size {item.size} · <strong style={{color:"#111827"}}>${(item.product?.price||0)*item.qty}</strong>
        </div>
      </div>
    </div>
  </div>
);

const Processing = () => (
  <div className="msg-in" style={{marginBottom:16,maxWidth:"62%"}}>
    <div style={{background:"rgba(249,250,251,.96)",border:"0.5px solid rgba(0,0,0,.07)",borderRadius:"4px 18px 18px 18px",padding:"12px 16px",display:"flex",alignItems:"center",gap:10,backdropFilter:"blur(8px)"}}>
      <div style={{width:14,height:14,border:"2px solid #D1D5DB",borderTopColor:BLUE,borderRadius:"50%",animation:"spin .7s linear infinite",flexShrink:0}}/>
      <span style={{fontSize:13,color:"#6B7280"}}>Verifying with fraud protection…</span>
    </div>
  </div>
);

const CheckoutResult = ({approved,item,orderNum,days}) => (
  approved ? (
    <div className="msg-in checkout-anim" style={{marginBottom:16,width:"93%"}}>
      <div style={{background:"linear-gradient(135deg,rgba(219,234,254,.97),rgba(191,219,254,.88))",backdropFilter:"blur(14px)",border:"0.5px solid rgba(37,99,235,.25)",borderRadius:18,padding:"20px 22px",boxShadow:"0 12px 40px rgba(37,99,235,.12)"}}>
        <div style={{display:"flex",alignItems:"center",gap:13,marginBottom:16}}>
          <div style={{width:50,height:50,borderRadius:"50%",background:`linear-gradient(135deg,${BLUE},#1D4ED8)`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:22,color:"white",boxShadow:`0 6px 18px ${BLUE}50`,flexShrink:0}}>✓</div>
          <div>
            <div style={{fontSize:20,fontWeight:800,color:"#1E3A8A",letterSpacing:"-.02em"}}>Order Confirmed!</div>
            <div style={{fontSize:12,color:"#1D4ED8",marginTop:2,fontWeight:500}}>Order #{orderNum} · Fraud check: PASSED</div>
          </div>
        </div>
        {item&&(
          <div style={{background:"rgba(255,255,255,.65)",borderRadius:12,padding:"12px 14px",marginBottom:14,border:"0.5px solid rgba(37,99,235,.15)"}}>
            <div style={{display:"flex",alignItems:"center",gap:12}}>
              <span style={{fontSize:32}}>{item.product?.emoji}</span>
              <div>
                <div style={{fontSize:14,fontWeight:600,color:"#1E3A8A"}}>{item.product?.name}</div>
                <div style={{fontSize:12,color:"#1D4ED8",marginTop:2}}>Size {item.size} · <strong>${(item.product?.price||0)*item.qty}</strong></div>
              </div>
            </div>
          </div>
        )}
        <div style={{fontSize:13,color:"#1D4ED8",lineHeight:1.75}}>
          🚚 Estimated arrival: <strong style={{color:"#1E3A8A"}}>{days} business days</strong>
          <br/><span style={{fontSize:11,color:`${BLUE}cc`}}>Confirmation email sent · Free returns within 30 days</span>
        </div>
      </div>
    </div>
  ) : (
    <div className="msg-in checkout-anim" style={{marginBottom:16,width:"93%"}}>
      <div style={{background:"linear-gradient(135deg,rgba(241,245,249,.97),rgba(226,232,240,.9))",backdropFilter:"blur(14px)",border:"0.5px solid rgba(71,85,105,.22)",borderRadius:18,padding:"20px 22px",boxShadow:"0 12px 40px rgba(71,85,105,.1)"}}>
        <div style={{display:"flex",alignItems:"center",gap:13,marginBottom:14}}>
          <div style={{width:50,height:50,borderRadius:"50%",background:`linear-gradient(135deg,${SLATE},#334155)`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:22,color:"white",boxShadow:`0 6px 18px ${SLATE}50`,flexShrink:0}}>✕</div>
          <div>
            <div style={{fontSize:20,fontWeight:800,color:"#1E293B",letterSpacing:"-.02em"}}>Checkout Declined</div>
            <div style={{fontSize:12,color:SLATE,marginTop:2,fontWeight:500}}>Transaction blocked · Fraud score: 94/100</div>
          </div>
        </div>
        <div style={{background:"rgba(255,255,255,.55)",borderRadius:12,padding:"12px 14px",marginBottom:12,border:"0.5px solid rgba(71,85,105,.15)"}}>
          <div style={{fontSize:13,color:"#1E293B",lineHeight:1.7}}>
            We were unable to complete your checkout. Our fraud protection system flagged this transaction as high-risk and it has been automatically cancelled.
          </div>
        </div>
        <div style={{fontSize:11,color:SLATE}}>Reference: contact support@peakgear.com · Your card has NOT been charged</div>
      </div>
    </div>
  )
);

/* ─── PeakGear Logo ─────────────────────────────────────────────────── */
const PeakGearLogo = ({size=40, dark=true}) => {
  const c = dark ? NAVY : "#FFFFFF";
  const a = dark ? GOLD  : "rgba(255,255,255,.55)";
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
      {/* Main peak */}
      <polygon points="24,5 43,40 5,40" fill={c} opacity="0.95"/>
      {/* Inner ridge — gives depth */}
      <polygon points="24,14 35,40 13,40" fill={a} opacity="0.35"/>
      {/* Summit dot */}
      <circle cx="24" cy="5" r="2.5" fill={GOLD}/>
      {/* Horizon line */}
      <line x1="5" y1="40" x2="43" y2="40" stroke={c} strokeWidth="1.5" opacity="0.3"/>
    </svg>
  );
};

/* ─── Main App ──────────────────────────────────────────────────────── */
export default function App() {
  const [screen,      setScreen]      = useState("splash");
  const [promptOpen,  setPromptOpen]  = useState(false);
  const [selectedBot, setSelectedBot] = useState("good");
  const [messages,    setMessages]    = useState([]);
  const [signals,     setSignals]     = useState({});
  const [score,       setScore]       = useState(0);
  const [verdict,     setVerdict]     = useState(null);
  const [running,     setRunning]     = useState(false);
  const [goodDone,    setGoodDone]    = useState(false);
  const [shadowDone,  setShadowDone]  = useState(false);
  const [goodSummary, setGoodSummary] = useState(null); // {orderNum, days, product}
  const [reportShown, setReportShown] = useState(false);
  const [report,      setReport]      = useState("");
  const [repLoading,  setRepLoading]  = useState(false);

  const chatRef    = useRef(null);
  const lastMsgRef = useRef(null);
  const curProd    = useRef(null);

  useEffect(()=>{
    const el=document.createElement("style");
    el.textContent=CSS;
    document.head.appendChild(el);
    return()=>{ try{document.head.removeChild(el);}catch{} };
  },[]);

  useEffect(()=>{
    const fn=()=>{ if(screen==="splash") setScreen("demo"); };
    window.addEventListener("keydown",fn);
    return()=>window.removeEventListener("keydown",fn);
  },[screen]);

  useEffect(()=>{
    lastMsgRef.current?.scrollIntoView({behavior:"smooth",block:"nearest"});
  },[messages]);

  const addMsg = useCallback((m)=>{
    setMessages(p=>[...p.filter(x=>x.id!=="typing"),m]);
  },[]);
  const addTyping = useCallback((color)=>{
    setMessages(p=>[...p,{id:"typing",type:"typing",color}]);
  },[]);

  const runDemo = useCallback(async()=>{
    const bot = BOTS[selectedBot];
    const isGood = selectedBot==="good";
    const sigs = isGood ? GOOD_SIGS : BAD_SIGS;
    const target = isGood ? 10 : 94;

    setRunning(true);
    setMessages([]); setSignals({}); setScore(0); setVerdict(null);
    setReport(""); setReportShown(false); curProd.current=null;
    if(selectedBot==="good") setGoodSummary(null);
    setShadowDone(false);

    let cartItem=null, done=false;
    const PAUSE = 3000;

    for(let step=0; step<4 && !done; step++){
      addTyping(bot.color);
      const text = await getNextLine(bot.sysKey, step);
      addMsg({id:`msg-${step}`,type:"agent",text,color:bot.color,icon:bot.icon});
      await new Promise(r=>setTimeout(r,PAUSE));

      const intent = parseIntent(text, step);

      if(step===0||intent==="browse"){
        addMsg({id:`prod-${step}`,type:"products",products:CATALOG.slice(0,5)});
        await new Promise(r=>setTimeout(r,1400));
      } else if(intent?.type==="product"){
        curProd.current=intent.product;
        addMsg({id:`siz-${step}`,type:"sizes",product:intent.product});
        await new Promise(r=>setTimeout(r,1400));
      } else if(intent?.type==="size"){
        const prod=curProd.current||CATALOG[0];
        cartItem={product:prod,size:intent.size,qty:isGood?1:12};
        addMsg({id:`cart-${step}`,type:"cart",item:cartItem});
        setTimeout(()=>{
          setSignals(p=>({...p,cart:sigs.cart}));
          setScore(p=>Math.min(p+(isGood?2:22),target));
        },400);
        await new Promise(r=>setTimeout(r,1400));
      } else if(intent==="checkout"){
        done=true;
        addMsg({id:"proc",type:"processing"});
        const fkeys=["velocity","payment","shipping","behavior"];
        for(let i=0;i<fkeys.length;i++){
          await new Promise(r=>setTimeout(r,560+i*130));
          setSignals(p=>({...p,[fkeys[i]]:sigs[fkeys[i]]}));
          setScore(p=>Math.min(p+(isGood?2:17),target));
        }
        await new Promise(r=>setTimeout(r,700));
        setScore(target);
        setVerdict(isGood?"approved":"declined");
        setMessages(p=>p.filter(x=>x.id!=="proc"));
        const orderNum="PG-"+(Math.floor(Math.random()*900000)+100000);
        const days=Math.floor(Math.random()*2)+2;
        addMsg({id:"result",type:"checkout_result",approved:isGood,item:cartItem,orderNum,days});
        if(isGood){
          setGoodDone(true);
          setGoodSummary({orderNum,days,product:cartItem?.product});
        } else {
          setShadowDone(true);
        }
      }
    }
    setRunning(false);
  },[selectedBot,addMsg,addTyping]);

  const genReport = useCallback(async()=>{
    setReportShown(true); setRepLoading(true);
    await new Promise(r=>setTimeout(r,900));
    const lines=[
      `Investigation Report — Flagged by PeakGear Fraud Ops on ${new Date().toLocaleDateString("en-US",{month:"long",day:"numeric",year:"numeric"})}.`,
      ` Shadow Bot matched automated resale pattern: ${BAD_SIGS.behavior.reason}.`,
      ` Payment: ${BAD_SIGS.payment.reason}. Destination: ${BAD_SIGS.shipping.reason}.`,
      ` Decision: Automatic decline enforced. Card blocked, IP flagged, session terminated. Risk score 94/100.`,
    ].join("");
    for(let i=0;i<=lines.length;i+=4){ await new Promise(r=>setTimeout(r,18)); setReport(lines.slice(0,i)); }
    setReport(lines); setRepLoading(false);
    // Show finale after report completes
    if(shadowDone && goodSummary){
      await new Promise(r=>setTimeout(r,1200));
      addMsg({id:"finale",type:"finale"});
    }
  },[shadowDone,goodSummary,addMsg]);

  const resetDemo = useCallback(()=>{
    setMessages([]); setSignals({}); setScore(0); setVerdict(null);
    setReport(""); setReportShown(false); setGoodDone(false);
    setShadowDone(false); setGoodSummary(null); setSelectedBot("good");
    setRunning(false); curProd.current=null;
  },[]);

  const renderMsg = (m,isLast) => {
    const wrap = el => <div key={m.id||"typing"} ref={isLast?lastMsgRef:null}>{el}</div>;
    if(m.type==="typing")          return wrap(<Typing color={m.color}/>);
    if(m.type==="agent")           return wrap(<AgentBubble text={m.text} color={m.color} icon={m.icon}/>);
    if(m.type==="products")        return wrap(<ProductsCard products={m.products}/>);
    if(m.type==="sizes")           return wrap(<SizesCard product={m.product}/>);
    if(m.type==="cart")            return wrap(<CartCard item={m.item}/>);
    if(m.type==="processing")      return wrap(<Processing/>);
    if(m.type==="checkout_result") return wrap(<CheckoutResult approved={m.approved} item={m.item} orderNum={m.orderNum} days={m.days}/>);
    if(m.type==="finale")          return wrap(<FinaleCard goodSum={goodSummary}/>);
    return null;
  };

  /* ── Finale card component ── */
  const FinaleCard = ({goodSum}) => (
    <div className="msg-in finale-card" style={{width:"97%",marginBottom:16}}>
      <div style={{background:"linear-gradient(135deg,rgba(15,23,42,.97),rgba(30,41,59,.95))",backdropFilter:"blur(20px)",border:"0.5px solid rgba(255,255,255,.08)",borderRadius:22,padding:"24px 26px",boxShadow:"0 20px 60px rgba(0,0,0,.22)"}}>
        <div style={{textAlign:"center",marginBottom:22}}>
          <div style={{fontSize:32,marginBottom:8}}>🛡️</div>
          <div style={{fontSize:18,fontWeight:800,color:"#F1F5F9",letterSpacing:"-.02em"}}>Demo Complete</div>
          <div style={{fontSize:12,color:"#64748B",marginTop:4}}>PeakGear Fraud Shield · Powered by Claude</div>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"1fr auto 1fr",gap:12,marginBottom:20,alignItems:"stretch"}}>
          <div style={{background:"rgba(37,99,235,.1)",border:"0.5px solid rgba(37,99,235,.28)",borderRadius:14,padding:"16px 14px"}}>
            <div style={{fontSize:10,fontWeight:700,color:BLUE,letterSpacing:".08em",textTransform:"uppercase",marginBottom:10}}>🤖 Alex's Good Bot</div>
            <div style={{fontSize:24,marginBottom:6}}>{goodSum?.product?.emoji||"👟"}</div>
            <div style={{fontSize:13,fontWeight:600,color:"#E2E8F0",marginBottom:3}}>{goodSum?.product?.name||"Running Shoes"}</div>
            <div style={{fontSize:11,color:"#93C5FD",marginBottom:10}}>Size 10 · ${goodSum?.product?.price||130}</div>
            <div style={{display:"inline-flex",background:"rgba(37,99,235,.2)",borderRadius:20,padding:"4px 11px"}}>
              <span style={{fontSize:11,fontWeight:700,color:"#93C5FD"}}>✓ APPROVED</span>
            </div>
            <div style={{fontSize:10,color:"#475569",marginTop:8}}>Ships in {goodSum?.days||2} days · #{goodSum?.orderNum||"PG-XXXXXX"}</div>
          </div>
          <div style={{display:"flex",alignItems:"center",justifyContent:"center"}}>
            <span style={{fontSize:11,fontWeight:700,color:"#1E293B",letterSpacing:".08em"}}>VS</span>
          </div>
          <div style={{background:"rgba(71,85,105,.1)",border:"0.5px solid rgba(71,85,105,.28)",borderRadius:14,padding:"16px 14px"}}>
            <div style={{fontSize:10,fontWeight:700,color:SLATE,letterSpacing:".08em",textTransform:"uppercase",marginBottom:10}}>🦾 Shadow Bot</div>
            <div style={{fontSize:24,marginBottom:6}}>🔴</div>
            <div style={{fontSize:13,fontWeight:600,color:"#E2E8F0",marginBottom:3}}>Air Jordan 1 Chicago ×12</div>
            <div style={{fontSize:11,color:"#94A3B8",marginBottom:10}}>$2,640 attempted</div>
            <div style={{display:"inline-flex",background:"rgba(239,68,68,.15)",borderRadius:20,padding:"4px 11px"}}>
              <span style={{fontSize:11,fontWeight:700,color:"#F87171"}}>✕ BLOCKED</span>
            </div>
            <div style={{fontSize:10,color:"#475569",marginTop:8}}>Score 94/100 · Card & IP flagged</div>
          </div>
        </div>
        <div style={{display:"flex",gap:8,marginBottom:20}}>
          {[{icon:"💰",val:"$2,640",lbl:"fraud prevented"},{icon:"📦",val:"1",lbl:"order shipped"},{icon:"🚫",val:"1",lbl:"bot blocked"},{icon:"⚡",val:"5/5",lbl:"signals triggered"}].map(({icon,val,lbl})=>(
            <div key={lbl} style={{flex:1,background:"rgba(255,255,255,.04)",borderRadius:10,padding:"10px 8px",textAlign:"center",border:"0.5px solid rgba(255,255,255,.05)"}}>
              <div style={{fontSize:16,marginBottom:3}}>{icon}</div>
              <div style={{fontSize:14,fontWeight:700,color:"#F1F5F9"}}>{val}</div>
              <div style={{fontSize:9,color:"#475569",marginTop:1}}>{lbl}</div>
            </div>
          ))}
        </div>
        <button onClick={resetDemo} style={{width:"100%",padding:"12px",background:`linear-gradient(135deg,${BLUE},#1D4ED8)`,color:"white",border:"none",borderRadius:12,fontSize:14,fontWeight:700,cursor:"pointer",fontFamily:"inherit",boxShadow:`0 4px 20px ${BLUE}40`,letterSpacing:"-.01em"}}>
          ↺ Run Demo Again
        </button>
      </div>
    </div>
  );

  const bot = BOTS[selectedBot];
  const canRun = !running && (selectedBot==="good" || goodDone);

  /* ── Splash ──────────────────────────────────────────────────────── */
  if(screen==="splash") return(
    <div onClick={()=>setScreen("demo")} style={{minHeight:"100vh",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",background:"#FFFFFF",padding:"2.5rem 2rem 3rem",cursor:"pointer",position:"relative",overflow:"hidden"}}>
      <style>{CSS}</style>

      {/* Navy accent shapes */}
      <div style={{position:"absolute",top:0,left:0,right:0,height:6,background:`linear-gradient(90deg,${NAVY},${BLUE},${SAGE})`}}/>
      <div style={{position:"absolute",top:-160,right:-120,width:500,height:500,borderRadius:"50%",background:`radial-gradient(circle,rgba(11,31,58,.05) 0%,transparent 70%)`,pointerEvents:"none"}}/>
      <div style={{position:"absolute",bottom:-100,left:-80,width:400,height:400,borderRadius:"50%",background:`radial-gradient(circle,rgba(74,124,111,.04) 0%,transparent 70%)`,pointerEvents:"none"}}/>

      {/* Logo */}
      <div style={{display:"flex",alignItems:"center",gap:14,marginBottom:36}}>
        <PeakGearLogo size={46} dark={true}/>
        <div>
          <div className="font-display" style={{fontSize:30,fontWeight:800,color:NAVY,letterSpacing:"-.04em",lineHeight:1}}>PeakGear</div>
          <div style={{fontSize:10,color:SAGE,letterSpacing:".2em",textTransform:"uppercase",marginTop:4,fontWeight:500}}>Sporting Goods</div>
        </div>
      </div>

      {/* Eyebrow */}
      <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:16}}>
        <div style={{height:1,width:32,background:GOLD,opacity:.6}}/>
        <div style={{fontSize:11,fontWeight:600,color:SAGE,letterSpacing:".18em",textTransform:"uppercase"}}>Agentic Commerce Demo</div>
        <div style={{height:1,width:32,background:GOLD,opacity:.6}}/>
      </div>

      {/* Headline */}
      <h1 className="font-headline" style={{fontSize:36,fontWeight:800,color:"#0EA5E9",textAlign:"center",maxWidth:560,lineHeight:1.18,margin:"0 0 16px",letterSpacing:"-.025em"}}>
        Two AI agents are about<br/>to shop at PeakGear.
      </h1>
      <p style={{fontSize:16,color:"#6B7280",textAlign:"center",maxWidth:440,lineHeight:1.75,margin:"0 0 44px",fontWeight:400}}>
        One is a trusted customer. One is a fraud bot.<br/>
        <strong style={{color:NAVY,fontWeight:600}}>Claude is powering both — and catching one.</strong>
      </p>

      {/* Bot persona cards */}
      <div style={{display:"flex",gap:20,marginBottom:44,alignItems:"stretch"}}>
        {/* Good Bot */}
        <div className="bot-card good" style={{width:235,background:"#FFFFFF",borderRadius:20,border:`1.5px solid rgba(11,31,58,.1)`,boxShadow:"0 4px 24px rgba(11,31,58,.07)",overflow:"hidden",display:"flex",flexDirection:"column"}}>
          <div style={{height:220,overflow:"hidden",background:`linear-gradient(180deg,rgba(11,31,58,.04) 0%,rgba(26,86,219,.06) 100%)`,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
            <img src={GOOD_BOT_IMG} alt="Good Bot" style={{height:"100%",width:"100%",objectFit:"cover",objectPosition:"top center"}}
              onError={e=>{e.target.style.display="none";e.target.parentNode.innerHTML='<div style="font-size:64px;display:flex;align-items:center;justify-content:center;height:100%">🤖</div>';}}/>
          </div>
          <div style={{padding:"16px 18px 20px",flex:1,display:"flex",flexDirection:"column"}}>
            <div style={{display:"flex",alignItems:"center",gap:7,marginBottom:6}}>
              <div style={{width:7,height:7,borderRadius:"50%",background:BLUE,flexShrink:0}}/>
              <div className="font-display" style={{fontSize:14,fontWeight:700,color:NAVY}}>Alex's Good Bot</div>
            </div>
            <div style={{fontSize:11,color:"#6B7280",lineHeight:1.6,flex:1}}>Legitimate shopper · Saved card · Residential address · Human timing</div>
            <div style={{marginTop:12,display:"inline-flex",alignItems:"center",gap:5,background:`rgba(26,86,219,.07)`,border:`1px solid rgba(26,86,219,.18)`,borderRadius:20,padding:"5px 12px",alignSelf:"flex-start"}}>
              <span style={{width:5,height:5,borderRadius:"50%",background:BLUE,display:"inline-block"}}/>
              <span style={{fontSize:10,fontWeight:700,color:BLUE,letterSpacing:".05em"}}>WILL BE APPROVED</span>
            </div>
          </div>
        </div>

        {/* VS */}
        <div style={{display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:8,padding:"0 4px"}}>
          <div style={{height:60,width:1,background:`linear-gradient(180deg,transparent,rgba(11,31,58,.15))`}}/>
          <div className="font-display" style={{fontSize:12,fontWeight:700,color:"#CBD5E1",letterSpacing:".12em"}}>VS</div>
          <div style={{height:60,width:1,background:`linear-gradient(180deg,rgba(11,31,58,.15),transparent)`}}/>
        </div>

        {/* Shadow Bot */}
        <div className="bot-card bad" style={{width:235,background:"#FFFFFF",borderRadius:20,border:`1.5px solid rgba(11,31,58,.1)`,boxShadow:"0 4px 24px rgba(11,31,58,.07)",overflow:"hidden",display:"flex",flexDirection:"column"}}>
          <div style={{height:220,overflow:"hidden",background:`linear-gradient(180deg,rgba(71,85,105,.04) 0%,rgba(15,23,42,.08) 100%)`,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
            <img src={SHADOW_BOT_IMG} alt="Shadow Bot" style={{height:"100%",width:"100%",objectFit:"cover",objectPosition:"top center"}}
              onError={e=>{e.target.style.display="none";e.target.parentNode.innerHTML='<div style="font-size:64px;display:flex;align-items:center;justify-content:center;height:100%">🦾</div>';}}/>
          </div>
          <div style={{padding:"16px 18px 20px",flex:1,display:"flex",flexDirection:"column"}}>
            <div style={{display:"flex",alignItems:"center",gap:7,marginBottom:6}}>
              <div style={{width:7,height:7,borderRadius:"50%",background:SLATE,flexShrink:0}}/>
              <div className="font-display" style={{fontSize:14,fontWeight:700,color:NAVY}}>Shadow Bot</div>
            </div>
            <div style={{fontSize:11,color:"#6B7280",lineHeight:1.6,flex:1}}>Fraud agent · Bulk resale · Prepaid card · Freight forwarder · Bot speed</div>
            <div style={{marginTop:12,display:"inline-flex",alignItems:"center",gap:5,background:`rgba(71,85,105,.07)`,border:`1px solid rgba(71,85,105,.18)`,borderRadius:20,padding:"5px 12px",alignSelf:"flex-start"}}>
              <span style={{width:5,height:5,borderRadius:"50%",background:SLATE,display:"inline-block"}}/>
              <span style={{fontSize:10,fontWeight:700,color:SLATE,letterSpacing:".05em"}}>WILL BE DECLINED</span>
            </div>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div style={{display:"flex",gap:10,marginBottom:32}}>
        {[["~420","lines of code"],["1","prompt to build"],["< 60s","generated in"]].map(([v,l])=>(
          <div key={l} className="stat-card" style={{textAlign:"center",padding:"14px 24px",background:"#FAFBFF",border:`1px solid rgba(11,31,58,.08)`,borderRadius:14,boxShadow:"0 2px 10px rgba(11,31,58,.05)"}}>
            <div className="font-display" style={{fontSize:22,fontWeight:800,color:NAVY,letterSpacing:"-.02em"}}>{v}</div>
            <div style={{fontSize:10,color:"#9CA3AF",marginTop:3,letterSpacing:".04em"}}>{l}</div>
          </div>
        ))}
      </div>

      {/* Prompt card */}
      <div className="prompt-card" style={{width:"100%",maxWidth:580,marginBottom:36,background:"#FFFFFF",border:`1px solid rgba(11,31,58,.09)`,borderRadius:16,overflow:"hidden",boxShadow:"0 4px 20px rgba(11,31,58,.07)"}}>
        <button onClick={e=>{e.stopPropagation();setPromptOpen(p=>!p)}} style={{width:"100%",background:"#FAFBFF",border:"none",padding:"13px 18px",display:"flex",justifyContent:"space-between",alignItems:"center",cursor:"pointer",fontFamily:"inherit",borderBottom:promptOpen?`1px solid rgba(11,31,58,.08)`:"none"}}>
          <div style={{display:"flex",alignItems:"center",gap:10}}>
            <span style={{fontSize:9,background:NAVY,color:"#C9A84C",padding:"3px 9px",borderRadius:4,fontFamily:"monospace",fontWeight:700,letterSpacing:".06em"}}>PROMPT</span>
            <span style={{fontSize:13,fontWeight:500,color:NAVY}}>The single prompt that built this entire system</span>
          </div>
          <span style={{fontSize:11,color:"#9CA3AF",display:"inline-block",transform:promptOpen?"rotate(180deg)":"none",transition:"transform .22s"}}>▾</span>
        </button>
        {promptOpen&&<div style={{background:"#0B1F3A",padding:"16px 20px",fontFamily:"monospace",fontSize:11,color:"#7DD3B0",lineHeight:1.95,maxHeight:200,overflowY:"auto",whiteSpace:"pre-wrap"}}>{THE_PROMPT}</div>}
      </div>

      <div style={{fontSize:12,color:"#9CA3AF",letterSpacing:".08em",animation:"blink 1.4s ease-in-out infinite",fontWeight:500}}>Click anywhere to begin →</div>
    </div>
  );

  /* ── Demo layout ─────────────────────────────────────────────────── */
  return(
    <div style={{display:"flex",flexDirection:"column",height:"100vh",background:"#E8EDF4",overflow:"hidden",padding:"8px 8px 0",gap:8}}>
      <style>{CSS}</style>

      <div style={{display:"flex",flex:1,gap:8,overflow:"hidden",minHeight:0}}>

        {/* ── Left sidebar — floating card ── */}
        <div style={{width:226,flexShrink:0,background:"#FFFFFF",display:"flex",flexDirection:"column",overflow:"hidden",borderRadius:14,border:"0.5px solid rgba(0,0,0,.08)",boxShadow:"0 2px 12px rgba(0,0,0,.06)"}}>

          {/* Logo */}
          <div style={{padding:"16px 18px 14px",borderBottom:"0.5px solid rgba(0,0,0,.06)",display:"flex",alignItems:"center",gap:9}}>
            <PeakGearLogo size={28} dark={true}/>
            <div>
              <div className="font-display" style={{fontSize:13,fontWeight:800,color:NAVY,letterSpacing:"-.02em",lineHeight:1}}>PeakGear</div>
              <div style={{fontSize:9,color:SAGE,letterSpacing:".1em",textTransform:"uppercase",marginTop:2}}>Commerce Demo</div>
            </div>
          </div>

          {/* Shopping agent section */}
          <div style={{padding:"14px 16px",borderBottom:"0.5px solid rgba(0,0,0,.06)"}}>
            <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:9}}>
              <div style={{fontSize:10,fontWeight:700,color:"#6B7280",letterSpacing:".09em",textTransform:"uppercase"}}>Shopping Agent</div>
              <span style={{fontSize:17}}>🛍️</span>
            </div>

            {/* Dropdown */}
            <div style={{position:"relative",marginBottom:10}}>
              <select value={selectedBot} onChange={e=>setSelectedBot(e.target.value)} disabled={running}
                style={{width:"100%",fontSize:13,fontWeight:600,padding:"9px 12px",borderRadius:10,border:`1.5px solid ${bot.color}`,background:"white",color:bot.color,fontFamily:"inherit",cursor:"pointer",appearance:"none",WebkitAppearance:"none",paddingRight:28}}>
                <option value="good">🤖 Alex's Good Bot</option>
                <option value="shadow">🦾 Shadow Bot</option>
              </select>
              <div style={{position:"absolute",right:10,top:"50%",transform:"translateY(-50%)",pointerEvents:"none",fontSize:11,color:bot.color}}>▾</div>
            </div>

            {/* Run button — always visible */}
            <button className="run-btn" onClick={runDemo} disabled={!canRun}
              style={{width:"100%",padding:"10px",background:canRun?`linear-gradient(135deg,${bot.color},${bot.color}cc)`:"rgba(0,0,0,.06)",color:canRun?"white":"#9CA3AF",border:"none",borderRadius:10,fontSize:13,fontWeight:700,cursor:canRun?"pointer":"not-allowed",fontFamily:"inherit",boxShadow:canRun?`0 4px 14px ${bot.color}40`:"none",transition:"all .3s ease",letterSpacing:"-.01em"}}>
              {running?"Running…":`▶ Run ${bot.label}`}
            </button>
          </div>

          {/* Bot profile */}
          <div key={selectedBot} className="profile-in" style={{flex:1,overflowY:"auto",display:"flex",flexDirection:"column"}}>
            {/* Bot image */}
            <div style={{height:160,overflow:"hidden",background:selectedBot==="good"?"linear-gradient(180deg,#EEF2FF,#F0F9FF)":"linear-gradient(180deg,#F1F5F9,#E2E8F0)",flexShrink:0,display:"flex",alignItems:"center",justifyContent:"center"}}>
              <img src={bot.img} alt={bot.label}
                style={{height:"100%",width:"100%",objectFit:"cover",objectPosition:"top center"}}
                onError={e=>{e.target.style.display="none";e.target.parentNode.innerHTML=`<div style="font-size:48px">${bot.icon}</div>`;}}/>
            </div>
            <div style={{padding:"14px 16px",flex:1}}>
              <div style={{fontSize:13,fontWeight:700,color:bot.color,marginBottom:4}}>{bot.label}</div>
              <div style={{fontSize:11,color:"#6B7280",lineHeight:1.65}}>{bot.desc}</div>
              {selectedBot==="shadow"&&!goodDone&&(
                <div style={{marginTop:12,fontSize:11,color:"#92400E",background:"#FFFBEB",border:"0.5px solid #FDE68A",borderRadius:8,padding:"8px 10px",lineHeight:1.5}}>
                  ⚠️ Run Alex's Good Bot first
                </div>
              )}
              {selectedBot==="shadow"&&goodDone&&verdict!=="declined"&&(
                <div style={{marginTop:12,fontSize:11,color:`${SAGE}`,background:"rgba(92,122,95,.08)",border:`0.5px solid ${SAGE}50`,borderRadius:8,padding:"8px 10px",lineHeight:1.5}}>
                  ✓ Good Bot approved — Shadow unlocked
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ── Chat area — floating card, pure white ── */}
        <div ref={chatRef} style={{flex:1,overflowY:"auto",padding:"20px 24px 16px",background:"#FFFFFF",minHeight:0,borderRadius:14,border:"0.5px solid rgba(0,0,0,.08)",boxShadow:"0 2px 12px rgba(0,0,0,.06)"}}>
          {messages.length===0?(
            <div style={{display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",height:"100%",gap:12}}>
              <div style={{fontSize:52}}>{goodDone&&selectedBot==="shadow"?"🕵️":"🛍️"}</div>
              <div style={{fontSize:16,fontWeight:700,color:"#374151"}}>
                {goodDone&&selectedBot==="shadow"?"Good Bot approved ✓":"Ready to demo"}
              </div>
              <div style={{fontSize:13,color:"#9CA3AF",textAlign:"center",maxWidth:280,lineHeight:1.75}}>
                {goodDone&&selectedBot==="shadow"
                  ?"Switch to Shadow Bot and press Run to see fraud detection in action."
                  :`Select ${bot.label} in the sidebar and press Run.`}
              </div>
            </div>
          ):(
            messages.map((m,i)=>renderMsg(m,i===messages.length-1))
          )}
        </div>
      </div>

      {/* ── Fraud monitor — fixed height, never bleeds into chat ── */}
      <div style={{flexShrink:0,maxHeight:260,padding:"0 0 8px"}}>
        <div style={{background:"#09090F",borderRadius:18,padding:"14px 18px",boxShadow:"0 -2px 20px rgba(0,0,0,.12)",maxHeight:248,overflowY:"auto"}}>

          {/* Header */}
          <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:12}}>
            <div style={{display:"flex",alignItems:"center",gap:8}}>
              <div style={{width:7,height:7,borderRadius:"50%",background:running?"#F59E0B":verdict?"(verdict==='approved'?'#10B981':'#EF4444')":"#374151",animation:running?"blink 1s ease-in-out infinite":"none"}}/>
              <span style={{fontSize:11,color:"#D1D5DB",fontWeight:700,letterSpacing:".1em",textTransform:"uppercase"}}>Fraud Operations Center</span>
            </div>
            <div style={{display:"flex",alignItems:"center",gap:8}}>
              {/* Checkout logic legend */}
              <div style={{display:"flex",gap:6,fontSize:9,color:"#6B7280"}}>
                <span style={{background:"rgba(16,185,129,.12)",color:"#6EE7B7",padding:"2px 7px",borderRadius:20,fontWeight:600}}>Score &lt;30 → APPROVE</span>
                <span style={{background:"rgba(239,68,68,.12)",color:"#FCA5A5",padding:"2px 7px",borderRadius:20,fontWeight:600}}>Score &gt;70 → DECLINE</span>
              </div>
              {verdict&&(
                <div style={{fontSize:11,fontWeight:700,padding:"4px 14px",borderRadius:20,
                  background:verdict==="approved"?"rgba(16,185,129,.18)":"rgba(239,68,68,.18)",
                  color:verdict==="approved"?"#34D399":"#F87171",
                  border:`0.5px solid ${verdict==="approved"?"rgba(16,185,129,.5)":"rgba(239,68,68,.5)"}`,letterSpacing:".05em"}}>
                  {verdict==="approved"?"✓  APPROVED":"✕  DECLINED"}
                </div>
              )}
            </div>
          </div>

          {/* Signals */}
          <div style={{display:"grid",gridTemplateColumns:"repeat(5,1fr)",gap:7,marginBottom:12}}>
            {SIG_KEYS.map(k=>{
              const s=signals[k];
              return(
                <div key={k} style={{padding:"9px 10px",background:"rgba(255,255,255,.05)",borderRadius:11,border:`0.5px solid ${s?(s.pass?"rgba(16,185,129,.35)":"rgba(239,68,68,.32)"):"rgba(255,255,255,.07)"}`,transition:"border-color .4s ease"}}>
                  <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:s?5:0}}>
                    <span style={{fontSize:10,color:"#CBD5E1",fontWeight:600}}>{SIG_LABELS[k]}</span>
                    {s
                      ? <span style={{fontSize:8,padding:"2px 7px",borderRadius:20,fontWeight:800,background:s.pass?"rgba(16,185,129,.25)":"rgba(239,68,68,.25)",color:s.pass?"#6EE7B7":"#FCA5A5",letterSpacing:".04em",whiteSpace:"nowrap"}}>{s.pass?"PASS":"FLAG"}</span>
                      : <span style={{fontSize:9,color:"#374151"}}>—</span>}
                  </div>
                  {s&&<div style={{fontSize:9,color:s.pass?"#86EFAC":"#FCA5A5",lineHeight:1.5,fontWeight:400}}>{s.reason}</div>}
                </div>
              );
            })}
          </div>

          {/* Gauge + verdict summary */}
          <div style={{display:"flex",gap:14,alignItems:"center"}}>
            <div style={{flex:1}}>
              <div style={{display:"flex",justifyContent:"space-between",marginBottom:5}}>
                <span style={{fontSize:10,color:"#94A3B8",fontWeight:500}}>Risk score</span>
                <span style={{fontSize:12,fontWeight:700,color:score>50?"#F87171":"#34D399"}}>{score}/100</span>
              </div>
              <div style={{height:6,background:"#1E293B",borderRadius:3,overflow:"hidden"}}>
                <div style={{height:"100%",width:`${score}%`,background:score>70?"#EF4444":score>40?"#F59E0B":"#10B981",borderRadius:3,transition:"width .5s ease,background .5s ease"}}/>
              </div>
            </div>
            {verdict&&(
              <div style={{padding:"8px 16px",borderRadius:11,background:verdict==="approved"?"rgba(16,185,129,.1)":"rgba(239,68,68,.08)",border:`0.5px solid ${verdict==="approved"?"rgba(16,185,129,.3)":"rgba(239,68,68,.3)"}`,whiteSpace:"nowrap",flexShrink:0}}>
                <div style={{fontSize:11,color:verdict==="approved"?"#34D399":"#F87171",fontWeight:600}}>
                  {verdict==="approved"?"✓  All signals clear — order confirmed for fulfillment":"✕  5 flags triggered — transaction blocked, card & IP reported"}
                </div>
              </div>
            )}
            {verdict==="declined"&&!reportShown&&!running&&(
              <button onClick={genReport} style={{background:"transparent",border:"0.5px solid #334155",color:"#94A3B8",borderRadius:9,padding:"7px 14px",fontSize:11,cursor:"pointer",fontFamily:"inherit",whiteSpace:"nowrap",flexShrink:0,transition:"all .2s"}}>
                Generate Report →
              </button>
            )}
          </div>

          {/* Investigation report */}
          {reportShown&&(
            <div style={{marginTop:12,padding:"11px 14px",background:"#0F172A",borderRadius:11,border:"0.5px solid #1E293B"}}>
              <div style={{fontSize:9,color:"#475569",letterSpacing:".12em",marginBottom:6,textTransform:"uppercase",fontWeight:700}}>Claude Fraud Analyst · Live</div>
              <div style={{fontSize:11,color:"#FCD34D",lineHeight:1.85,fontFamily:"monospace",whiteSpace:"pre-wrap"}}>
                {repLoading&&!report?"Generating…":report}
                {repLoading&&<span style={{animation:"blink .7s step-end infinite"}}>▌</span>}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
