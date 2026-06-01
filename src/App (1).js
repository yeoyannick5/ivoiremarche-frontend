import { useState, useEffect, useCallback } from "react";

// ─── CONFIG API ──────────────────────────────
// Change this to your deployed backend URL
const API_URL = "https://ivoiremarche-backend.onrender.com/api";

const api = async (path, options = {}, token = null) => {
  const headers = { "Content-Type": "application/json" };
  if (token) headers["Authorization"] = `Bearer ${token}`;
  const res = await fetch(`${API_URL}${path}`, { ...options, headers: { ...headers, ...options.headers } });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Erreur serveur");
  return data;
};

// ─── DESIGN TOKENS ───────────────────────────
const C = {
  orange: "#F47920", green: "#009A44",
  dark: "#0A0D13", card: "#111620",
  card2: "#161D2B", border: "#1E2A3D",
  text: "#E8EFF8", muted: "#5A7194",
  danger: "#E84545", success: "#22C55E",
};

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&display=swap');
  *{box-sizing:border-box;margin:0;padding:0}
  body{background:${C.dark};font-family:'Outfit',sans-serif;color:${C.text};overflow-x:hidden}
  ::-webkit-scrollbar{width:5px}::-webkit-scrollbar-track{background:${C.dark}}
  ::-webkit-scrollbar-thumb{background:${C.border};border-radius:4px}
  input,select{font-family:'Outfit',sans-serif}
  input[type=number]::-webkit-inner-spin-button{-webkit-appearance:none}
  input::placeholder{color:${C.muted}}
  @keyframes fadeIn{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}
  @keyframes ticker{from{transform:translateX(0)}to{transform:translateX(-50%)}}
  @keyframes pulse{0%,100%{opacity:1}50%{opacity:.5}}
  @keyframes spin{to{transform:rotate(360deg)}}
  .fadeIn{animation:fadeIn .35s ease forwards}
  .spin{animation:spin 1s linear infinite}
`;

// ─── ATOMS ───────────────────────────────────
const Spinner = () => (
  <div style={{width:20,height:20,border:`2px solid ${C.border}`,borderTop:`2px solid ${C.orange}`,borderRadius:"50%"}} className="spin"/>
);

const Btn = ({ children, onClick, variant="primary", loading, disabled, full, small, style={} }) => {
  const base = {
    display:"flex",alignItems:"center",justifyContent:"center",gap:8,
    padding: small ? "8px 16px" : "13px 22px",
    borderRadius:12,border:"none",cursor: disabled||loading ? "not-allowed" : "pointer",
    fontFamily:"'Outfit',sans-serif",fontWeight:700,fontSize: small ? 13 : 15,
    transition:"all .2s",width: full ? "100%" : "auto",
    opacity: disabled||loading ? .6 : 1, ...style,
  };
  const variants = {
    primary: { background:`linear-gradient(135deg,${C.orange},#e06010)`, color:"#fff" },
    secondary: { background:C.card2, color:C.text, outline:`1px solid ${C.border}` },
    ghost: { background:"transparent", color:C.muted, outline:`1px solid ${C.border}` },
    danger: { background:"#E8454522", color:C.danger, outline:`1px solid #E8454544` },
    success: { background:"#22C55E22", color:C.success, outline:`1px solid #22C55E44` },
  };
  return (
    <button onClick={onClick} disabled={disabled||loading} style={{...base,...variants[variant]}}>
      {loading ? <Spinner/> : children}
    </button>
  );
};

const Input = ({ label, ...props }) => (
  <div style={{display:"flex",flexDirection:"column",gap:6}}>
    {label && <label style={{fontSize:12,color:C.muted,fontWeight:600,letterSpacing:.5}}>{label}</label>}
    <input {...props} style={{
      padding:"12px 16px",background:C.card2,border:`1px solid ${C.border}`,
      borderRadius:12,color:C.text,fontSize:15,outline:"none",
      transition:"border .2s",...props.style,
    }}
    onFocus={e=>e.target.style.borderColor=C.orange}
    onBlur={e=>e.target.style.borderColor=C.border}
    />
  </div>
);

const Tag = ({ children, color=C.orange }) => (
  <span style={{
    fontSize:10,fontWeight:700,padding:"2px 8px",borderRadius:20,letterSpacing:.8,
    background:`${color}20`,color,border:`1px solid ${color}40`,
  }}>{children}</span>
);

const Alert = ({ msg, type="error" }) => !msg ? null : (
  <div style={{
    padding:"11px 16px",borderRadius:10,fontSize:13,fontWeight:500,
    background: type==="error" ? "#E8454515" : "#22C55E15",
    border: `1px solid ${type==="error" ? "#E8454540" : "#22C55E40"}`,
    color: type==="error" ? C.danger : C.success,
  }}>{type==="error"?"⚠️ ":"✅ "}{msg}</div>
);

const ProbBar = ({ prob, color }) => (
  <div style={{background:C.border,borderRadius:8,height:5,overflow:"hidden",margin:"10px 0"}}>
    <div style={{width:`${prob}%`,height:"100%",background:`linear-gradient(90deg,${color},${color}bb)`,borderRadius:8}}/>
  </div>
);

// ─── TICKER ──────────────────────────────────
const FLASH = [
  "🍫 Crise cacao : prix tombé à 1 200 FCFA/kg en mars 2026",
  "⚽ Les Éléphants qualifiés pour le Mondial 2026 — Pot 3 du tirage",
  "🏛️ Ouattara réélu avec 89 % — opposition dénonce une mascarade",
  "🔒 Flintlock 2026 : exercice militaire à Jacqueville avec 30 pays",
  "💰 FMI : croissance CI prévue à 6,7 % en 2026",
];
const Ticker = () => (
  <div style={{background:"#F4792008",borderBottom:`1px solid ${C.border}`,padding:"7px 0",overflow:"hidden"}}>
    <div style={{display:"flex",gap:80,animation:"ticker 35s linear infinite",whiteSpace:"nowrap"}}>
      {[...FLASH,...FLASH].map((t,i)=>(
        <span key={i} style={{fontSize:12,color:C.muted}}>
          <span style={{color:C.orange,marginRight:8}}>◆</span>{t}
        </span>
      ))}
    </div>
  </div>
);

// ─── HEADER ──────────────────────────────────
const Header = ({ user, solde, onNav, activePage }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <div style={{background:C.card,borderBottom:`1px solid ${C.border}`,position:"sticky",top:0,zIndex:200}}>
      <div style={{maxWidth:960,margin:"0 auto",padding:"0 20px",display:"flex",alignItems:"center",justifyContent:"space-between",height:62}}>
        <div style={{display:"flex",alignItems:"center",gap:10,cursor:"pointer"}} onClick={()=>onNav("markets")}>
          <div style={{
            width:34,height:34,borderRadius:9,
            background:`linear-gradient(135deg,${C.orange},${C.green})`,
            display:"flex",alignItems:"center",justifyContent:"center",fontSize:17,
          }}>🇨🇮</div>
          <div>
            <div style={{fontWeight:800,fontSize:17,letterSpacing:-.3}}>IvoireMarché</div>
            <div style={{fontSize:9,color:C.muted,letterSpacing:1.5,fontWeight:600}}>MARCHÉS DE PRÉDICTION</div>
          </div>
        </div>

        {user && (
          <div style={{display:"flex",gap:8,alignItems:"center"}}>
            {/* Nav desktop */}
            <div style={{display:"flex",gap:4}}>
              {[["markets","📊 Marchés"],["bets","🎯 Mes paris"],["wallet","💳 Wallet"]].map(([page,label])=>(
                <button key={page} onClick={()=>onNav(page)} style={{
                  padding:"6px 12px",borderRadius:9,border:"none",
                  background: activePage===page ? `${C.orange}20` : "transparent",
                  color: activePage===page ? C.orange : C.muted,
                  fontWeight:600,fontSize:13,cursor:"pointer",
                  outline: activePage===page ? `1px solid ${C.orange}50` : "none",
                }}>{label}</button>
              ))}
            </div>

            <div onClick={()=>setMenuOpen(o=>!o)} style={{
              display:"flex",alignItems:"center",gap:8,cursor:"pointer",
              background:C.card2,border:`1px solid ${C.border}`,
              borderRadius:10,padding:"6px 12px",position:"relative",
            }}>
              <span style={{fontSize:13,fontWeight:700,color:C.orange}}>
                {Number(solde||0).toLocaleString("fr-FR")} FCFA
              </span>
              <span style={{fontSize:12,color:C.muted}}>▾</span>
              {menuOpen && (
                <div style={{
                  position:"absolute",top:"calc(100% + 8px)",right:0,
                  background:C.card,border:`1px solid ${C.border}`,
                  borderRadius:12,padding:8,minWidth:160,zIndex:300,
                }}>
                  <div style={{padding:"8px 12px",fontSize:13,color:C.muted,borderBottom:`1px solid ${C.border}`,marginBottom:4}}>
                    {user.prenom} {user.nom}
                  </div>
                  <button onClick={()=>{onNav("deposit");setMenuOpen(false)}} style={{
                    display:"block",width:"100%",padding:"9px 12px",textAlign:"left",
                    background:"none",border:"none",color:C.text,fontSize:13,cursor:"pointer",borderRadius:8,
                  }}>➕ Déposer</button>
                  <button onClick={()=>{onNav("withdraw");setMenuOpen(false)}} style={{
                    display:"block",width:"100%",padding:"9px 12px",textAlign:"left",
                    background:"none",border:"none",color:C.text,fontSize:13,cursor:"pointer",borderRadius:8,
                  }}>📤 Retirer</button>
                  <button onClick={()=>{onNav("logout");setMenuOpen(false)}} style={{
                    display:"block",width:"100%",padding:"9px 12px",textAlign:"left",
                    background:"none",border:"none",color:C.danger,fontSize:13,cursor:"pointer",borderRadius:8,
                  }}>🚪 Déconnexion</button>
                </div>
              )}
            </div>
          </div>
        )}

        {!user && (
          <div style={{display:"flex",gap:8}}>
            <Btn variant="ghost" small onClick={()=>onNav("login")}>Connexion</Btn>
            <Btn variant="primary" small onClick={()=>onNav("register")}>S'inscrire</Btn>
          </div>
        )}
      </div>
    </div>
  );
};

// ─── AUTH SCREEN ─────────────────────────────
const AuthScreen = ({ mode, onAuth, onSwitch }) => {
  const isLogin = mode === "login";
  const [form, setForm] = useState({ phone:"+225", nom:"", prenom:"", password:"" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const set = (k,v) => setForm(f=>({...f,[k]:v}));

  const submit = async () => {
    setError(""); setLoading(true);
    try {
      const endpoint = isLogin ? "/auth/login" : "/auth/register";
      const body = isLogin
        ? { phone: form.phone, password: form.password }
        : { phone: form.phone, nom: form.nom, prenom: form.prenom, password: form.password };
      const data = await api(endpoint, { method:"POST", body: JSON.stringify(body) });
      onAuth(data);
    } catch(e) { setError(e.message); }
    finally { setLoading(false); }
  };

  return (
    <div style={{minHeight:"100vh",display:"flex",alignItems:"center",justifyContent:"center",padding:20}}>
      <div className="fadeIn" style={{
        background:C.card,border:`1px solid ${C.border}`,borderRadius:20,
        padding:36,width:"100%",maxWidth:420,
      }}>
        {/* Logo */}
        <div style={{textAlign:"center",marginBottom:28}}>
          <div style={{
            width:56,height:56,borderRadius:16,margin:"0 auto 14px",
            background:`linear-gradient(135deg,${C.orange},${C.green})`,
            display:"flex",alignItems:"center",justifyContent:"center",fontSize:28,
          }}>🇨🇮</div>
          <div style={{fontWeight:800,fontSize:22}}>IvoireMarché</div>
          <div style={{fontSize:13,color:C.muted,marginTop:4}}>
            {isLogin ? "Connecte-toi à ton compte" : "Crée ton compte gratuitement"}
          </div>
        </div>

        <div style={{display:"flex",flexDirection:"column",gap:14}}>
          {!isLogin && (
            <div style={{display:"flex",gap:10}}>
              <Input label="Prénom" value={form.prenom} onChange={e=>set("prenom",e.target.value)} placeholder="Mamadou" style={{flex:1}}/>
              <Input label="Nom" value={form.nom} onChange={e=>set("nom",e.target.value)} placeholder="Koné" style={{flex:1}}/>
            </div>
          )}
          <Input label="Numéro de téléphone (CI)" value={form.phone} onChange={e=>set("phone",e.target.value)} placeholder="+2250701234567"/>
          <Input label="Mot de passe" type="password" value={form.password} onChange={e=>set("password",e.target.value)} placeholder="••••••••"/>

          <Alert msg={error}/>

          <Btn full loading={loading} onClick={submit}>
            {isLogin ? "Se connecter" : "Créer mon compte"}
          </Btn>

          <div style={{textAlign:"center",fontSize:13,color:C.muted}}>
            {isLogin ? "Pas encore de compte ? " : "Déjà un compte ? "}
            <span onClick={onSwitch} style={{color:C.orange,cursor:"pointer",fontWeight:700}}>
              {isLogin ? "S'inscrire" : "Se connecter"}
            </span>
          </div>
        </div>

        {/* Demo info */}
        <div style={{
          marginTop:20,padding:"12px 16px",background:`${C.orange}08`,
          borderRadius:10,border:`1px solid ${C.orange}25`,fontSize:12,color:C.muted,
        }}>
          💡 <strong style={{color:C.text}}>Mode démo :</strong> Le backend tourne en local sur <code style={{color:C.orange}}>localhost:3000</code>. Configure <code style={{color:C.orange}}>MOBILE_MONEY_MOCK=true</code> pour tester les paiements.
        </div>
      </div>
    </div>
  );
};

// ─── MARKETS SCREEN ──────────────────────────
const CAT_COLORS = { SPORT:"#009A44", POLITIQUE:"#A855F7", ECONOMIE:"#F5C518", SECURITE:"#EF4444", TECH:"#06B6D4", CULTURE:"#EC4899" };
const CAT_ICONS  = { SPORT:"⚽", POLITIQUE:"🏛️", ECONOMIE:"💰", SECURITE:"🔒", TECH:"📱", CULTURE:"🎭" };

const MarketCard = ({ m, onBet, isLoggedIn }) => {
  const color = CAT_COLORS[m.category] || C.orange;
  const [hov, setHov] = useState(false);
  return (
    <div
      onMouseEnter={()=>setHov(true)} onMouseLeave={()=>setHov(false)}
      style={{
        background:C.card,border:`1px solid ${hov ? color : C.border}`,
        borderRadius:16,padding:20,transition:"all .2s",
        transform: hov ? "translateY(-2px)" : "none",
        boxShadow: hov ? `0 8px 28px ${color}18` : "none",
        position:"relative",
      }}
    >
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:8}}>
        <Tag color={color}>{CAT_ICONS[m.category]} {m.category}</Tag>
        {m.statut === "OUVERT" && <Tag color={C.success}>🟢 OUVERT</Tag>}
        {m.statut === "RESOLU" && <Tag color={C.muted}>🔒 RÉSOLU</Tag>}
      </div>
      <div style={{fontSize:14,fontWeight:700,lineHeight:1.45,marginBottom:8,color:C.text}}>
        {m.question}
      </div>
      <div style={{
        fontSize:11,color:C.muted,lineHeight:1.55,marginBottom:8,
        borderLeft:`2px solid ${color}50`,paddingLeft:8,
      }}>
        {m.context}
      </div>
      <ProbBar prob={m.probOui} color={color}/>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}}>
        <div>
          <span style={{fontSize:21,fontWeight:800,color}}>{m.probOui}%</span>
          <span style={{fontSize:11,color:C.muted,marginLeft:5}}>chances OUI</span>
        </div>
        <div style={{textAlign:"right"}}>
          <div style={{fontSize:10,color:C.muted}}>Volume</div>
          <div style={{fontSize:13,fontWeight:700}}>{Number(m.volumeTotal||0).toLocaleString("fr-FR")} FCFA</div>
        </div>
      </div>
      {m.statut === "OUVERT" && (
        isLoggedIn
          ? <div style={{display:"flex",gap:8}}>
              <button onClick={()=>onBet(m,true)} style={{
                flex:1,padding:"9px 0",borderRadius:10,border:"none",
                background:`${color}20`,color,fontWeight:700,fontSize:13,cursor:"pointer",
              }}>👍 OUI</button>
              <button onClick={()=>onBet(m,false)} style={{
                flex:1,padding:"9px 0",borderRadius:10,border:"none",
                background:"#E8454518",color:C.danger,fontWeight:700,fontSize:13,cursor:"pointer",
              }}>👎 NON</button>
            </div>
          : <div style={{
              padding:"10px",textAlign:"center",fontSize:12,color:C.muted,
              background:C.card2,borderRadius:10,border:`1px solid ${C.border}`,
            }}>🔒 Connecte-toi pour parier</div>
      )}
    </div>
  );
};

const MarketsScreen = ({ token, user, onBet, onSoldeUpdate }) => {
  const [markets, setMarkets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cat, setCat] = useState("Tous");
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const data = await api("/markets?statut=OUVERT");
      setMarkets(data.markets || []);
    } catch(e) {
      setError("Impossible de charger les marchés. Le backend est-il démarré ?");
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const cats = ["Tous", ...new Set(markets.map(m=>m.category))];
  const filtered = markets.filter(m=>
    (cat==="Tous" || m.category===cat) &&
    (search==="" || m.question.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div style={{maxWidth:960,margin:"0 auto",padding:"24px 20px"}}>
      {/* Hero */}
      <div style={{
        background:`linear-gradient(135deg,${C.orange}12,${C.green}12)`,
        border:`1px solid ${C.border}`,borderRadius:20,padding:"28px 28px",
        marginBottom:24,textAlign:"center",
      }}>
        <div style={{fontSize:11,color:C.orange,fontWeight:700,letterSpacing:2,marginBottom:10}}>
          🗓️ MAI 2026 — ÉDITION ACTUALISÉE
        </div>
        <div style={{fontSize:24,fontWeight:800,lineHeight:1.25,marginBottom:8}}>
          Parie sur l'actualité de la{" "}
          <span style={{background:`linear-gradient(90deg,${C.orange},${C.green})`,WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent"}}>
            Côte d'Ivoire 🇨🇮
          </span>
        </div>
        <div style={{color:C.muted,fontSize:13,marginBottom:20}}>
          Mondial 2026 · Crise cacao · Politique · Sécurité — Paye via Mobile Money
        </div>
        <input placeholder="🔍 Chercher un marché..." value={search} onChange={e=>setSearch(e.target.value)}
          style={{width:"100%",maxWidth:480,padding:"12px 18px",background:C.card,border:`1px solid ${C.border}`,borderRadius:12,color:C.text,fontSize:14,outline:"none"}}
        />
      </div>

      {/* Cats */}
      <div style={{display:"flex",gap:8,overflowX:"auto",paddingBottom:4,marginBottom:20}}>
        {cats.map(c=>(
          <button key={c} onClick={()=>setCat(c)} style={{
            padding:"7px 14px",borderRadius:10,border:"none",whiteSpace:"nowrap",
            background: cat===c ? C.orange : C.card,
            color: cat===c ? "#fff" : C.muted,
            fontWeight:700,fontSize:12,cursor:"pointer",
            outline:`1px solid ${cat===c ? C.orange : C.border}`,
          }}>{c==="Tous" ? "Tous" : `${CAT_ICONS[c]||""} ${c}`}</button>
        ))}
      </div>

      {error && <Alert msg={error}/>}

      {loading ? (
        <div style={{display:"flex",justifyContent:"center",padding:60}}><Spinner/></div>
      ) : (
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(290px,1fr))",gap:16}}>
          {filtered.map(m=>(
            <div key={m.id} className="fadeIn">
              <MarketCard m={m} onBet={onBet} isLoggedIn={!!token}/>
            </div>
          ))}
          {filtered.length===0 && (
            <div style={{gridColumn:"1/-1",textAlign:"center",padding:60,color:C.muted}}>
              Aucun marché trouvé 🤷
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// ─── BET MODAL ───────────────────────────────
const BetModal = ({ market, choixInit, token, onClose, onSuccess }) => {
  const color = CAT_COLORS[market.category] || C.orange;
  const [choix, setChoix] = useState(choixInit);
  const [montant, setMontant] = useState("");
  const [provider, setProvider] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const prob = choix ? market.probOui / 100 : (100 - market.probOui) / 100;
  const cote = (1 / prob).toFixed(2);
  const gain = montant ? Math.round(Number(montant) * cote) : 0;

  const submit = async () => {
    if (!montant || Number(montant) < 500) return setError("Mise minimale : 500 FCFA");
    setError(""); setLoading(true);
    try {
      await api("/bets", {
        method:"POST",
        body: JSON.stringify({ marketId: market.id, choix, montant: Number(montant) }),
      }, token);
      setSuccess(`Pari de ${Number(montant).toLocaleString()} FCFA enregistré ! 🎯`);
      setTimeout(() => { onSuccess(); onClose(); }, 1800);
    } catch(e) { setError(e.message); }
    finally { setLoading(false); }
  };

  return (
    <div onClick={onClose} style={{position:"fixed",inset:0,background:"#000c",zIndex:999,display:"flex",alignItems:"center",justifyContent:"center",padding:16}}>
      <div onClick={e=>e.stopPropagation()} className="fadeIn" style={{
        background:C.card,borderRadius:22,padding:28,maxWidth:430,width:"100%",
        border:`1px solid ${color}50`,boxShadow:`0 24px 60px ${color}20`,
        maxHeight:"90vh",overflowY:"auto",
      }}>
        <div style={{display:"flex",justifyContent:"space-between",marginBottom:14}}>
          <Tag color={color}>{CAT_ICONS[market.category]} {market.category}</Tag>
          <button onClick={onClose} style={{background:"none",border:"none",color:C.muted,fontSize:20,cursor:"pointer"}}>✕</button>
        </div>
        <div style={{fontSize:15,fontWeight:700,lineHeight:1.4,marginBottom:10}}>{market.question}</div>
        <div style={{fontSize:11,color:C.muted,lineHeight:1.6,marginBottom:14,background:"#ffffff06",borderRadius:10,padding:"10px 12px",borderLeft:`3px solid ${color}`}}>
          📋 {market.context}
        </div>
        <ProbBar prob={market.probOui} color={color}/>
        <div style={{fontSize:20,fontWeight:800,color,marginBottom:20}}>{market.probOui}% OUI</div>

        {/* Choix */}
        <div style={{display:"flex",gap:10,marginBottom:18}}>
          {[true,false].map(c=>(
            <button key={String(c)} onClick={()=>setChoix(c)} style={{
              flex:1,padding:"11px 0",borderRadius:11,
              border:`2px solid ${choix===c ? (c ? color : C.danger) : C.border}`,
              background: choix===c ? (c ? `${color}22` : "#E8454518") : "transparent",
              color: choix===c ? (c ? color : C.danger) : C.muted,
              fontWeight:800,fontSize:14,cursor:"pointer",
            }}>{c ? "👍 OUI" : "👎 NON"}</button>
          ))}
        </div>

        {/* Montant */}
        <Input label="Montant (FCFA)" type="number" placeholder="Ex: 5 000"
          value={montant} onChange={e=>setMontant(e.target.value)} style={{marginBottom:14}}/>

        {/* Cote + gain */}
        {montant && Number(montant) >= 500 && (
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:16}}>
            <div style={{background:C.card2,borderRadius:10,padding:"10px 14px",border:`1px solid ${C.border}`}}>
              <div style={{fontSize:10,color:C.muted}}>Cote</div>
              <div style={{fontSize:18,fontWeight:800,color}}>{cote}x</div>
            </div>
            <div style={{background:"#22C55E10",borderRadius:10,padding:"10px 14px",border:"1px solid #22C55E30"}}>
              <div style={{fontSize:10,color:C.muted}}>Gain potentiel</div>
              <div style={{fontSize:18,fontWeight:800,color:C.success}}>+{gain.toLocaleString()} FCFA</div>
            </div>
          </div>
        )}

        <Alert msg={error}/> <div style={{height:error?8:0}}/>
        <Alert msg={success} type="success"/> <div style={{height:success?8:0}}/>

        <Btn full loading={loading} onClick={submit} disabled={!!success}>
          Parier {montant ? `${Number(montant).toLocaleString()} FCFA` : ""} sur {choix ? "OUI" : "NON"} →
        </Btn>
        <div style={{fontSize:11,color:C.muted,textAlign:"center",marginTop:10}}>
          Clôture : {new Date(market.endsAt).toLocaleDateString("fr-FR")} · Min : 500 FCFA
        </div>
      </div>
    </div>
  );
};

// ─── WALLET SCREEN ───────────────────────────
const WalletScreen = ({ token, solde, onNav }) => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(()=>{
    api("/wallet",{},$token).then(d=>{ setTransactions(d.transactions||[]); setLoading(false); }).catch(()=>setLoading(false));
  },[token]);

  const TYPE_STYLE = {
    DEPOT:  { icon:"⬇️", color:C.success, label:"Dépôt" },
    RETRAIT:{ icon:"⬆️", color:C.danger,  label:"Retrait" },
    PARI:   { icon:"🎯", color:C.orange,  label:"Pari" },
    GAIN:   { icon:"🏆", color:"#F5C518", label:"Gain" },
    REMBOURSEMENT:{ icon:"↩️", color:C.muted, label:"Remboursement" },
  };

  // Fix: use the correct token variable
  const loadWallet = useCallback(async () => {
    try {
      const data = await api("/wallet", {}, token);
      setTransactions(data.transactions || []);
    } catch(e) {}
    finally { setLoading(false); }
  }, [token]);

  useEffect(() => { loadWallet(); }, [loadWallet]);

  return (
    <div style={{maxWidth:600,margin:"0 auto",padding:"24px 20px"}}>
      {/* Balance card */}
      <div style={{
        background:`linear-gradient(135deg,${C.orange}20,${C.green}15)`,
        border:`1px solid ${C.border}`,borderRadius:20,padding:28,marginBottom:20,
      }}>
        <div style={{fontSize:12,color:C.muted,fontWeight:600,letterSpacing:.5,marginBottom:6}}>SOLDE DISPONIBLE</div>
        <div style={{fontSize:36,fontWeight:900,background:`linear-gradient(90deg,${C.orange},${C.green})`,WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent"}}>
          {Number(solde||0).toLocaleString("fr-FR")} FCFA
        </div>
        <div style={{display:"flex",gap:10,marginTop:20}}>
          <Btn onClick={()=>onNav("deposit")} style={{flex:1}}>➕ Déposer</Btn>
          <Btn variant="secondary" onClick={()=>onNav("withdraw")} style={{flex:1}}>📤 Retirer</Btn>
        </div>
      </div>

      {/* Transactions */}
      <div style={{fontWeight:700,fontSize:15,marginBottom:14}}>Historique des transactions</div>
      {loading ? (
        <div style={{display:"flex",justifyContent:"center",padding:40}}><Spinner/></div>
      ) : transactions.length === 0 ? (
        <div style={{textAlign:"center",padding:40,color:C.muted,background:C.card,borderRadius:16,border:`1px solid ${C.border}`}}>
          Aucune transaction pour le moment.
        </div>
      ) : (
        <div style={{display:"flex",flexDirection:"column",gap:8}}>
          {transactions.map(t=>{
            const s = TYPE_STYLE[t.type] || { icon:"💸", color:C.muted, label:t.type };
            return (
              <div key={t.id} style={{
                background:C.card,border:`1px solid ${C.border}`,borderRadius:12,
                padding:"14px 16px",display:"flex",justifyContent:"space-between",alignItems:"center",
              }}>
                <div style={{display:"flex",gap:12,alignItems:"center"}}>
                  <div style={{fontSize:20}}>{s.icon}</div>
                  <div>
                    <div style={{fontWeight:600,fontSize:14}}>{s.label}</div>
                    <div style={{fontSize:11,color:C.muted}}>{new Date(t.createdAt).toLocaleDateString("fr-FR")} · {t.provider||""}</div>
                  </div>
                </div>
                <div style={{textAlign:"right"}}>
                  <div style={{fontWeight:800,fontSize:15,color:s.color}}>
                    {["PARI","RETRAIT"].includes(t.type)?"-":"+"}{Number(t.montant).toLocaleString("fr-FR")} FCFA
                  </div>
                  <Tag color={t.statut==="SUCCES"?C.success:t.statut==="PENDING"?C.orange:C.danger}>
                    {t.statut}
                  </Tag>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

// ─── BETS SCREEN ─────────────────────────────
const BetsScreen = ({ token }) => {
  const [bets, setBets] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(()=>{
    api("/bets/mes-paris",{},token)
      .then(d=>{ setBets(d.bets||[]); setStats(d.stats||{}); })
      .catch(()=>{})
      .finally(()=>setLoading(false));
  },[token]);

  const STATUT = {
    EN_ATTENTE:{ color:C.orange, icon:"⏳" },
    GAGNE:     { color:C.success, icon:"🏆" },
    PERDU:     { color:C.danger, icon:"❌" },
    REMBOURSE: { color:C.muted, icon:"↩️" },
  };

  return (
    <div style={{maxWidth:700,margin:"0 auto",padding:"24px 20px"}}>
      {/* Stats */}
      <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:12,marginBottom:24}}>
        {[
          ["Total paris", stats.totalParis||0,""],
          ["Total misé", stats.totalMises||"0 FCFA",""],
          ["Total gagné", stats.totalGains||"0 FCFA","🏆"],
        ].map(([l,v,ic])=>(
          <div key={l} style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:14,padding:"16px 18px"}}>
            <div style={{fontSize:11,color:C.muted,marginBottom:4}}>{l}</div>
            <div style={{fontSize:18,fontWeight:800,color:C.orange}}>{ic}{v}</div>
          </div>
        ))}
      </div>

      <div style={{fontWeight:700,fontSize:15,marginBottom:14}}>Mes paris</div>

      {loading ? (
        <div style={{display:"flex",justifyContent:"center",padding:60}}><Spinner/></div>
      ) : bets.length===0 ? (
        <div style={{textAlign:"center",padding:50,background:C.card,borderRadius:16,border:`1px solid ${C.border}`,color:C.muted}}>
          Tu n'as pas encore placé de paris. 🎯
        </div>
      ) : (
        <div style={{display:"flex",flexDirection:"column",gap:10}}>
          {bets.map(b=>{
            const s = STATUT[b.statut] || STATUT.EN_ATTENTE;
            const color = CAT_COLORS[b.market?.category] || C.orange;
            return (
              <div key={b.id} style={{
                background:C.card,border:`1px solid ${C.border}`,borderRadius:14,
                padding:"16px 18px",display:"flex",justifyContent:"space-between",alignItems:"flex-start",
              }}>
                <div style={{flex:1,marginRight:16}}>
                  <div style={{fontSize:13,fontWeight:600,lineHeight:1.4,marginBottom:6}}>{b.market?.question}</div>
                  <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
                    <Tag color={b.choix?C.success:C.danger}>{b.choix?"👍 OUI":"👎 NON"}</Tag>
                    <Tag color={color}>{b.market?.category}</Tag>
                    <span style={{fontSize:11,color:C.muted}}>Cote {b.cote}x</span>
                  </div>
                </div>
                <div style={{textAlign:"right"}}>
                  <div style={{fontSize:14,fontWeight:800,color}}>{Number(b.montant).toLocaleString()} FCFA</div>
                  <div style={{fontSize:12,color:s.color,fontWeight:700}}>{s.icon} {b.statut.replace("_"," ")}</div>
                  {b.gainReel>0 && <div style={{fontSize:12,color:C.success}}>+{Number(b.gainReel).toLocaleString()} FCFA</div>}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

// ─── MOBILE MONEY MODAL ──────────────────────
const PROVIDERS = [
  { key:"ORANGE_MONEY", label:"Orange Money", color:"#FF6600", icon:"🟠", ussd:"#144#" },
  { key:"WAVE",         label:"Wave",         color:"#1C9BE0", icon:"🔵", ussd:"*808#" },
  { key:"MTN_MOMO",     label:"MTN MoMo",     color:"#FFC000", icon:"🟡", ussd:"*133#" },
];

const MobileMoneyModal = ({ type, token, onClose, onSuccess }) => {
  const isDepot = type === "deposit";
  const [step, setStep] = useState(1); // 1=saisie, 2=confirmation, 3=pin, 4=succes
  const [provider, setProvider] = useState("ORANGE_MONEY");
  const [phone, setPhone] = useState("+225");
  const [montant, setMontant] = useState("");
  const [pin, setPin] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [dots, setDots] = useState(0);

  const prov = PROVIDERS.find(p=>p.key===provider);

  // Animation de chargement
  useEffect(()=>{
    if (step===3) {
      const t = setInterval(()=>setDots(d=>(d+1)%4), 500);
      setTimeout(()=>{ clearInterval(t); setStep(4); finaliserDepot(); }, 4000);
      return ()=>clearInterval(t);
    }
  },[step]);

  const finaliserDepot = async () => {
    setLoading(true);
    try {
      const endpoint = isDepot ? "/mobile-money/depot" : "/mobile-money/retrait";
      await api(endpoint, {
        method:"POST",
        body: JSON.stringify({ provider, phone, montant: Number(montant) }),
      }, token);
    } catch(e) {}
    finally { setLoading(false); }
  };

  const goStep2 = () => {
    if (!montant || Number(montant) < (isDepot?500:1000))
      return setError(`Minimum : ${isDepot?"500":"1 000"} FCFA`);
    if (!/^\+2250\d{9}$/.test(phone))
      return setError("Numéro invalide. Format : +2250XXXXXXXXX");
    setError(""); setStep(2);
  };

  const goStep3 = () => {
    if (pin.length < 4) return setError("Saisis ton code PIN (4 chiffres min)");
    setError(""); setStep(3);
  };

  return (
    <div onClick={step<3?onClose:undefined} style={{position:"fixed",inset:0,background:"#000d",zIndex:999,display:"flex",alignItems:"center",justifyContent:"center",padding:16}}>
      <div onClick={e=>e.stopPropagation()} className="fadeIn" style={{
        background:C.card,borderRadius:22,padding:28,maxWidth:400,width:"100%",
        border:`1px solid ${prov.color}55`,boxShadow:`0 24px 60px ${prov.color}15`,
        maxHeight:"90vh",overflowY:"auto",
      }}>

        {/* ── ÉTAPE 1 : Saisie ── */}
        {step===1 && <>
          <div style={{display:"flex",justifyContent:"space-between",marginBottom:22}}>
            <div style={{fontWeight:800,fontSize:18}}>{isDepot ? "➕ Déposer des FCFA" : "📤 Retirer des FCFA"}</div>
            <button onClick={onClose} style={{background:"none",border:"none",color:C.muted,fontSize:20,cursor:"pointer"}}>✕</button>
          </div>

          <div style={{marginBottom:18}}>
            <div style={{fontSize:12,color:C.muted,fontWeight:600,marginBottom:8}}>Opérateur Mobile Money</div>
            <div style={{display:"flex",gap:8}}>
              {PROVIDERS.map(p=>(
                <button key={p.key} onClick={()=>setProvider(p.key)} style={{
                  flex:1,padding:"10px 4px",borderRadius:10,fontSize:11,fontWeight:700,cursor:"pointer",
                  border:`2px solid ${provider===p.key ? p.color : C.border}`,
                  background: provider===p.key ? `${p.color}20` : "transparent",
                  color: provider===p.key ? p.color : C.muted,
                }}>{p.icon} {p.label}</button>
              ))}
            </div>
          </div>

          <div style={{display:"flex",flexDirection:"column",gap:14,marginBottom:16}}>
            <Input label="Numéro Mobile Money" value={phone} onChange={e=>setPhone(e.target.value)} placeholder="+2250701234567"/>
            <Input label={`Montant FCFA (min ${isDepot?"500":"1 000"})`} type="number" value={montant} onChange={e=>setMontant(e.target.value)} placeholder="Ex: 10 000"/>
          </div>

          {montant && Number(montant)>0 && (
            <div style={{marginBottom:16,padding:"12px 16px",background:`${prov.color}10`,borderRadius:10,border:`1px solid ${prov.color}30`}}>
              <div style={{fontSize:11,color:C.muted}}>{isDepot?"Montant à créditer":"Montant à envoyer"}</div>
              <div style={{fontSize:22,fontWeight:800,color:prov.color}}>{Number(montant).toLocaleString("fr-FR")} FCFA</div>
            </div>
          )}

          <Alert msg={error}/> <div style={{height:error?8:0}}/>
          <Btn full onClick={goStep2}>Continuer →</Btn>
        </>}

        {/* ── ÉTAPE 2 : Confirmation ── */}
        {step===2 && <>
          <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:20}}>
            <button onClick={()=>setStep(1)} style={{background:"none",border:"none",color:C.muted,fontSize:20,cursor:"pointer"}}>←</button>
            <div style={{fontWeight:800,fontSize:16}}>Confirmer la transaction</div>
          </div>

          {/* Récapitulatif style SMS opérateur */}
          <div style={{
            background:C.dark,borderRadius:16,padding:20,marginBottom:20,
            border:`2px solid ${prov.color}40`,fontFamily:"monospace",
          }}>
            <div style={{fontSize:12,color:prov.color,fontWeight:700,marginBottom:12}}>
              {prov.icon} {prov.label} — Confirmation
            </div>
            <div style={{fontSize:13,color:C.text,lineHeight:2}}>
              <div>📱 <strong>Numéro :</strong> {phone}</div>
              <div>💰 <strong>Montant :</strong> {Number(montant).toLocaleString("fr-FR")} FCFA</div>
              <div>🏦 <strong>Opération :</strong> {isDepot ? "Dépôt IvoireMarché" : "Retrait IvoireMarché"}</div>
              <div>📅 <strong>Date :</strong> {new Date().toLocaleDateString("fr-FR")}</div>
            </div>
          </div>

          <div style={{marginBottom:20}}>
            <div style={{fontSize:12,color:C.muted,fontWeight:600,marginBottom:8}}>
              🔐 Code PIN {prov.label}
            </div>
            <input
              type="password" maxLength={6} value={pin}
              onChange={e=>setPin(e.target.value.replace(/\D/g,""))}
              placeholder="••••"
              style={{
                width:"100%",padding:"14px",background:C.dark,
                border:`2px solid ${pin.length>=4 ? prov.color : C.border}`,
                borderRadius:12,color:C.text,fontSize:24,letterSpacing:8,
                textAlign:"center",outline:"none",boxSizing:"border-box",
              }}
            />
            <div style={{fontSize:11,color:C.muted,marginTop:6,textAlign:"center"}}>
              C'est le même code que pour {prov.ussd}
            </div>
          </div>

          <Alert msg={error}/> <div style={{height:error?8:0}}/>

          <Btn full onClick={goStep3} style={{background:`linear-gradient(135deg,${prov.color},${prov.color}bb)`}}>
            ✅ Valider le paiement
          </Btn>

          <div style={{textAlign:"center",fontSize:11,color:C.muted,marginTop:10}}>
            🔒 Connexion sécurisée — Tes données sont protégées
          </div>
        </>}

        {/* ── ÉTAPE 3 : Traitement ── */}
        {step===3 && <>
          <div style={{textAlign:"center",padding:"30px 0"}}>
            <div style={{fontSize:48,marginBottom:16}}>
              {prov.icon}
            </div>
            <div style={{fontWeight:800,fontSize:18,marginBottom:8}}>Traitement en cours</div>
            <div style={{color:C.muted,fontSize:13,marginBottom:24}}>
              Connexion avec {prov.label}{".".repeat(dots)}
            </div>
            <div style={{display:"flex",justifyContent:"center",marginBottom:20}}>
              <Spinner/>
            </div>
            <div style={{
              background:C.dark,borderRadius:12,padding:"12px 16px",
              fontSize:12,color:C.muted,border:`1px solid ${C.border}`,
            }}>
              📱 Tu vas recevoir une notification sur ton téléphone pour confirmer
            </div>
          </div>
        </>}

        {/* ── ÉTAPE 4 : Succès ── */}
        {step===4 && <>
          <div style={{textAlign:"center",padding:"20px 0"}}>
            <div style={{fontSize:60,marginBottom:16}}>✅</div>
            <div style={{fontWeight:800,fontSize:20,color:C.success,marginBottom:8}}>
              {isDepot ? "Dépôt confirmé !" : "Retrait confirmé !"}
            </div>
            <div style={{color:C.muted,fontSize:14,marginBottom:20}}>
              {Number(montant).toLocaleString("fr-FR")} FCFA {isDepot?"crédités sur ton wallet":"envoyés sur "+phone}
            </div>
            <div style={{
              background:"#22C55E10",border:"1px solid #22C55E30",
              borderRadius:12,padding:"14px",marginBottom:20,fontSize:12,color:C.muted,
            }}>
              📨 Un SMS de confirmation a été envoyé au {phone}
            </div>
            <Btn full variant="success" onClick={()=>{onSuccess();onClose();}}>
              🏠 Retour au wallet
            </Btn>
          </div>
        </>}
      </div>
    </div>
  );
};

// ─── FOOTER COPYRIGHT ─────────────────────────
const Footer = () => (
  <div style={{
    background:C.card,borderTop:`1px solid ${C.border}`,
    padding:"28px 24px",marginTop:40,
  }}>
    <div style={{maxWidth:960,margin:"0 auto"}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",flexWrap:"wrap",gap:20,marginBottom:20}}>
        <div>
          <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:8}}>
            <div style={{
              width:30,height:30,borderRadius:8,
              background:`linear-gradient(135deg,${C.orange},${C.green})`,
              display:"flex",alignItems:"center",justifyContent:"center",fontSize:15,
            }}>🇨🇮</div>
            <div style={{fontWeight:800,fontSize:16}}>IvoireMarché</div>
          </div>
          <div style={{fontSize:12,color:C.muted,maxWidth:280,lineHeight:1.6}}>
            La première plateforme de marchés de prédiction 100% ivoirienne. Parie sur l'actualité de la Côte d'Ivoire via Mobile Money.
          </div>
        </div>
        <div style={{display:"flex",gap:40,flexWrap:"wrap"}}>
          <div>
            <div style={{fontSize:12,fontWeight:700,color:C.text,marginBottom:10}}>Légal</div>
            {["Conditions d'utilisation","Politique de confidentialité","Mentions légales","Jeu responsable"].map(l=>(
              <div key={l} style={{fontSize:12,color:C.muted,marginBottom:6,cursor:"pointer"}}>{l}</div>
            ))}
          </div>
          <div>
            <div style={{fontSize:12,fontWeight:700,color:C.text,marginBottom:10}}>Paiements</div>
            {["Orange Money CI","MTN MoMo CI","Wave CI","Dépôt min. : 500 FCFA"].map(l=>(
              <div key={l} style={{fontSize:12,color:C.muted,marginBottom:6}}>{l}</div>
            ))}
          </div>
          <div>
            <div style={{fontSize:12,fontWeight:700,color:C.text,marginBottom:10}}>Contact</div>
            {["support@ivoiremarche.ci","Abidjan, Côte d'Ivoire","WhatsApp : +225 07 XX XX XX"].map(l=>(
              <div key={l} style={{fontSize:12,color:C.muted,marginBottom:6}}>{l}</div>
            ))}
          </div>
        </div>
      </div>

      <div style={{borderTop:`1px solid ${C.border}`,paddingTop:16,display:"flex",justifyContent:"space-between",flexWrap:"wrap",gap:10}}>
        <div style={{fontSize:11,color:C.muted}}>
          © {new Date().getFullYear()} IvoireMarché — Tous droits réservés. Développé en Côte d'Ivoire 🇨🇮
        </div>
        <div style={{fontSize:11,color:C.muted}}>
          ⚠️ Les marchés de prédiction comportent des risques. Ne misez que ce que vous pouvez vous permettre de perdre. Interdit aux moins de 18 ans.
        </div>
      </div>
    </div>
  </div>
);

// ─── APP ROOT ────────────────────────────────
export default function App() {
  const [authMode, setAuthMode] = useState("login");
  const [page, setPage] = useState("markets");
  const [token, setToken] = useState(() => localStorage.getItem("im_token"));
  const [user, setUser] = useState(null);
  const [solde, setSolde] = useState(0);
  const [betContext, setBetContext] = useState(null);
  const [mmContext, setMmContext] = useState(null);

  // Load user from token
  useEffect(()=>{
    if (!token) return;
    api("/auth/me",{},token)
      .then(u=>{ setUser(u); setSolde(u.solde||0); })
      .catch(()=>{ localStorage.removeItem("im_token"); setToken(null); });
  },[token]);

  const onAuth = (data) => {
    localStorage.setItem("im_token", data.token);
    setToken(data.token);
    setUser(data.user);
    setSolde(data.user?.solde||0);
    setPage("markets");
  };

  const onLogout = () => {
    localStorage.removeItem("im_token");
    setToken(null); setUser(null); setSolde(0);
    setPage("markets");
  };

  const refreshSolde = async () => {
    if (!token) return;
    try {
      const d = await api("/auth/me",{},token);
      setSolde(d.solde||0);
    } catch {}
  };

  const onNav = (p) => {
    if (p==="logout") { onLogout(); return; }
    if ((p==="deposit"||p==="withdraw") && token) { setMmContext(p); return; }
    if (!token && ["bets","wallet","deposit","withdraw"].includes(p)) {
      setAuthMode("login"); setPage("login"); return;
    }
    setPage(p);
  };

  const onBet = (market, choix) => {
    if (!token) { setAuthMode("login"); setPage("login"); return; }
    setBetContext({ market, choix });
  };

  const showAuth = !token && (page==="login"||page==="register");

  return (
    <>
      <style>{css}</style>

      <Header user={user} solde={solde} onNav={onNav} activePage={page}/>
      <Ticker/>

      {showAuth && (
        <AuthScreen
          mode={page==="register"?"register":"login"}
          onAuth={onAuth}
          onSwitch={()=>setPage(page==="login"?"register":"login")}
        />
      )}

      {(!showAuth) && (
        <>
          {page==="markets" && <MarketsScreen token={token} user={user} onBet={onBet} onSoldeUpdate={refreshSolde}/>}
          {page==="bets"    && token && <BetsScreen token={token}/>}
          {page==="wallet"  && token && <WalletScreen token={token} solde={solde} onNav={onNav}/>}
          {page==="markets" && !token && null}
        </>
      )}

      {/* Modals */}
      {betContext && (
        <BetModal
          market={betContext.market}
          choixInit={betContext.choix}
          token={token}
          onClose={()=>setBetContext(null)}
          onSuccess={refreshSolde}
        />
      )}
      {mmContext && token && (
        <MobileMoneyModal
          type={mmContext}
          token={token}
          onClose={()=>setMmContext(null)}
          onSuccess={refreshSolde}
        />
      )}

      {!showAuth && <Footer/>}
    </>
  );
}
