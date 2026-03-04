import { useState, useEffect, useRef } from "react";

// ─── PALETTE & CONSTANTES ────────────────────────────────────────────────────
const PRODUITS = [
  { id:"eq1", gamme:"Équilibre", icon:"🌿", nom:"Huile Équilibre Cycle", desc:"Régule et apaise le cycle menstruel naturellement grâce aux plantes rares d'Afrique Centrale.", prix:12, tags:["Cycle irrégulier","Douleurs","Équilibre hormonal"], badge:"Bestseller" },
  { id:"eq2", gamme:"Équilibre", icon:"🌿", nom:"Tisane Régulation", desc:"Infusion de plantes ancestrales pour harmoniser votre cycle en douceur.", prix:8.5, tags:["Cycle irrégulier","Détox","Douceur"], badge:"" },
  { id:"eq3", gamme:"Équilibre", icon:"🌿", nom:"Huile Anti-Douleur", desc:"Formule puissante contre les douleurs menstruelles et les crampes abdominales.", prix:14, tags:["Douleurs intenses","Crampes","Soulagement rapide"], badge:"Puissant" },
  { id:"eq4", gamme:"Équilibre", icon:"🌿", nom:"Complément Énergie", desc:"Boost d'énergie naturel pour les jours de fatigue intense liés au cycle.", prix:15, tags:["Fatigue","Énergie","Vitalité"], badge:"" },
  { id:"so1", gamme:"Soin", icon:"💜", nom:"Sérum Éclat Peau", desc:"Sérum concentré aux huiles précieuses pour une peau lumineuse et unifiée.", prix:18, tags:["Teint terne","Éclat","Anti-taches"], badge:"Premium" },
  { id:"so2", gamme:"Soin", icon:"💜", nom:"Crème Anti-Acné Hormonale", desc:"Cible spécifiquement l'acné liée aux fluctuations hormonales du cycle.", prix:11, tags:["Acné hormonale","Pore","Matifiant"], badge:"" },
  { id:"so3", gamme:"Soin", icon:"💜", nom:"Masque Purifiant Naturel", desc:"Argile et extraits végétaux africains pour une peau nette et ressourcée.", prix:9.5, tags:["Pores dilatés","Purification","Douceur"], badge:"" },
  { id:"pr1", gamme:"Protection", icon:"✨", nom:"Kit Découverte", desc:"Votre premier pas CONDDY : les essentiels pour commencer votre transformation.", prix:7.5, tags:["Débutante","Découverte","Essentiel"], badge:"Idéal pour débuter" },
  { id:"pr2", gamme:"Protection", icon:"✨", nom:"Pack Maman & Fille", desc:"Un coffret pensé pour partager le soin naturel entre générations.", prix:35, tags:["Famille","Partage","Coffret"], badge:"Cadeau parfait" },
  { id:"pr3", gamme:"Protection", icon:"✨", nom:"Pack Rarissime Premium", desc:"Notre formule la plus rare, issue de plantes introuvables ailleurs.", prix:35, tags:["Exclusive","Rarissime","Luxe naturel"], badge:"Édition limitée" },
];

const QUESTIONS = [
  { id:1, q:"Quel est votre âge ?", type:"choice", choices:["15–20 ans","21–28 ans","29–35 ans","36–45 ans","46 ans et plus"] },
  { id:2, q:"Quelle est votre situation ?", type:"choice", choices:["Étudiante","Active / Salariée","Entrepreneuse","Maman à la maison","Autre"] },
  { id:3, q:"Dans quelle ville êtes-vous ?", type:"choice", choices:["Brazzaville","Pointe-Noire","Kinshasa","Lubumbashi","Autre ville"] },
  { id:4, q:"Votre cycle menstruel est :", type:"choice", choices:["Régulier (28–30 jours)","Irrégulier (cycles variables)","Absent ou très rare","Je ne sais pas"] },
  { id:5, q:"Vos douleurs pendant les règles :", type:"scale", label:"0 = aucune douleur  →  5 = douleurs très intenses", min:0, max:5 },
  { id:6, q:"Ce qui vous dérange le plus :", type:"multi", choices:["Douleurs abdominales","Fatigue intense","Sautes d'humeur","Gêne / inconfort","Irrégularité du cycle","Autre"] },
  { id:7, q:"Votre type de peau :", type:"choice", choices:["Peau grasse","Peau mixte","Peau sèche","Peau sensible","Je ne sais pas"] },
  { id:8, q:"Votre principal problème de peau :", type:"choice", choices:["Acné / boutons","Taches & hyperpigmentation","Teint terne / manque d'éclat","Sécheresse","Aucun problème particulier"] },
  { id:9, q:"Votre niveau d'énergie en ce moment :", type:"scale", label:"1 = épuisée  →  5 = pleine d'énergie", min:1, max:5 },
  { id:10, q:"Votre budget mensuel pour les soins :", type:"choice", choices:["Moins de 5 000 CDF","5 000 – 15 000 CDF","15 000 – 40 000 CDF","Plus de 40 000 CDF"] },
  { id:11, q:"Utilisez-vous déjà des produits naturels ?", type:"choice", choices:["Oui, régulièrement","Parfois","Non, c'est nouveau pour moi","J'ai essayé mais abandonné"] },
  { id:12, q:"Si dans 3 mois vous pouviez ressentir UNE chose, ce serait :", type:"text", placeholder:"Ex: me lever sans douleur, me sentir belle et confiante, avoir de l'énergie pour mes enfants..." },
];

// ─── MAIN APP ────────────────────────────────────────────────────────────────
export default function CONDDYApp() {
  const [page, setPage] = useState("home"); // home | diag | products | pioneer | result
  const [answers, setAnswers] = useState({});
  const [currentQ, setCurrentQ] = useState(0);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [selectedGamme, setSelectedGamme] = useState("Tous");
  const [cart, setCart] = useState([]);
  const [notification, setNotification] = useState(null);
  const [pioneerForm, setPioneerForm] = useState({ nom:"", ville:"", whatsapp:"", motivation:"" });
  const [pioneerSent, setPioneerSent] = useState(false);

  const notify = (msg, type="success") => {
    setNotification({ msg, type });
    setTimeout(() => setNotification(null), 3000);
  };

  const addToCart = (prod) => {
    setCart(c => {
      const ex = c.find(i => i.id === prod.id);
      if (ex) return c.map(i => i.id === prod.id ? {...i, qty: i.qty+1} : i);
      return [...c, {...prod, qty:1}];
    });
    notify(`${prod.nom} ajouté au panier 🌿`);
  };

  const totalCart = cart.reduce((s,i) => s + i.prix*i.qty, 0);

  // Diagnostic answer
  const answerQ = (val) => {
    const newAnswers = { ...answers, [currentQ]: val };
    setAnswers(newAnswers);
    if (currentQ < QUESTIONS.length - 1) {
      setCurrentQ(q => q + 1);
    } else {
      generateProfile(newAnswers);
    }
  };

  const generateProfile = async (ans) => {
    setLoading(true);
    setPage("result");
    try {
      const summary = QUESTIONS.map((q, i) => `Q${i+1}: ${q.q} → ${JSON.stringify(ans[i] ?? "")}`).join("\n");
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method:"POST",
        headers:{"Content-Type":"application/json"},
        body: JSON.stringify({
          model:"claude-sonnet-4-20250514",
          max_tokens:1000,
          system: `Tu es l'expert santé de CONDDY Africa. À partir du diagnostic d'une femme africaine, génère un profil personnalisé en JSON uniquement, sans backticks ni markdown. Structure exacte:
{
  "prenom_type": "Nom symbolique du profil (ex: La Guerrière, La Lumineuse)",
  "resume": "2 phrases synthétisant son profil santé",
  "points_cles": ["point 1", "point 2", "point 3"],
  "reve": "reformulation poétique de son rêve (question 12)",
  "recommandations": [
    {"id":"eq1","raison":"pourquoi ce produit pour elle"},
    {"id":"so1","raison":"..."},
    {"id":"pr1","raison":"..."}
  ],
  "message_personnel": "message chaleureux et motivant de 3 phrases, en tutoyant",
  "niveau_urgence": "faible|modéré|élevé"
}
Utilise uniquement ces IDs produits: eq1,eq2,eq3,eq4,so1,so2,so3,pr1,pr2,pr3. Maximum 3 recommandations.`,
          messages:[{ role:"user", content:`Voici les réponses au diagnostic:\n${summary}` }]
        })
      });
      const data = await res.json();
      const text = data.content?.map(c => c.text||"").join("") || "";
      const clean = text.replace(/```json|```/g,"").trim();
      setProfile(JSON.parse(clean));
    } catch(e) {
      setProfile({
        prenom_type:"La Précieuse",
        resume:"Votre profil révèle une femme forte qui mérite un accompagnement sur mesure. CONDDY est là pour vous.",
        points_cles:["Cycle à rééquilibrer","Énergie à restaurer","Peau à chouchouter"],
        reve:"Se lever chaque matin légère, confiante et rayonnante 🌸",
        recommandations:[
          {id:"eq1",raison:"Pour réguler votre cycle en douceur"},
          {id:"so1",raison:"Pour retrouver l'éclat naturel de votre peau"},
          {id:"pr1",raison:"Pour démarrer votre parcours CONDDY sereinement"}
        ],
        message_personnel:"Tu mérites ce soin. Ce n'est pas un luxe — c'est ton droit. CONDDY sera avec toi à chaque étape de cette transformation. 💜",
        niveau_urgence:"modéré"
      });
    }
    setLoading(false);
  };

  return (
    <div style={styles.app}>
      {/* Notification */}
      {notification && (
        <div style={{...styles.notif, background: notification.type==="success" ? "#1B5E20" : "#B71C1C"}}>
          {notification.msg}
        </div>
      )}

      {/* NAV */}
      <Nav page={page} setPage={setPage} cartCount={cart.reduce((s,i)=>s+i.qty,0)} totalCart={totalCart} />

      {/* PAGES */}
      {page === "home"     && <HomePage setPage={setPage} />}
      {page === "diag"     && <DiagPage questions={QUESTIONS} currentQ={currentQ} setCurrentQ={setCurrentQ} answers={answers} setAnswers={setAnswers} onAnswer={answerQ} />}
      {page === "products" && <ProductsPage produits={PRODUITS} selectedGamme={selectedGamme} setSelectedGamme={setSelectedGamme} onAdd={addToCart} cart={cart} />}
      {page === "pioneer"  && <PioneerPage form={pioneerForm} setForm={setPioneerForm} sent={pioneerSent} setSent={setPioneerSent} />}
      {page === "result"   && <ResultPage profile={profile} loading={loading} produits={PRODUITS} onAdd={addToCart} setPage={setPage} />}
      {page === "cart"     && <CartPage cart={cart} setCart={setCart} total={totalCart} setPage={setPage} />}
    </div>
  );
}

// ─── NAV ─────────────────────────────────────────────────────────────────────
function Nav({ page, setPage, cartCount, totalCart }) {
  return (
    <nav style={styles.nav}>
      <div style={styles.navLogo} onClick={() => setPage("home")}>
        <span style={styles.navLogoTxt}>CONDDY</span>
        <span style={styles.navLogoSub}>AFRICA</span>
      </div>
      <div style={styles.navLinks}>
        {[
          ["home","Accueil"],
          ["diag","🌿 Diagnostic"],
          ["products","Produits"],
          ["pioneer","Devenir Pionnière"],
        ].map(([id,label]) => (
          <button key={id} onClick={() => { if(id==="diag"){ setPage("diag"); } else setPage(id); }}
            style={{...styles.navBtn, ...(page===id ? styles.navBtnActive : {})}}>
            {label}
          </button>
        ))}
        <button onClick={() => setPage("cart")} style={styles.cartBtn}>
          🛒 {cartCount > 0 && <span style={styles.cartBadge}>{cartCount}</span>}
          {totalCart > 0 && <span style={{fontSize:11}}> {totalCart.toFixed(0)} USD</span>}
        </button>
      </div>
    </nav>
  );
}

// ─── HOME ─────────────────────────────────────────────────────────────────────
function HomePage({ setPage }) {
  return (
    <div style={styles.page}>
      {/* Hero */}
      <div style={styles.hero}>
        <div style={styles.heroOverlay} />
        <div style={styles.heroContent}>
          <div style={styles.heroBadge}>✨ Diagnostic First · Mobile First · Africa First</div>
          <h1 style={styles.heroTitle}>La santé naturelle<br/>féminine enfin<br/><span style={styles.heroAccent}>personnalisée</span></h1>
          <p style={styles.heroSub}>Avant tout produit, CONDDY comprend.<br/>8 minutes de diagnostic — une transformation à vie.</p>
          <div style={styles.heroBtns}>
            <button style={styles.btnPrimary} onClick={() => setPage("diag")}>
              🌿 Faire mon Diagnostic Gratuit
            </button>
            <button style={styles.btnSecondary} onClick={() => setPage("products")}>
              Voir les Produits
            </button>
          </div>
        </div>
        <div style={styles.heroStats}>
          {[["44M","Femmes cibles"],["12Q","Diagnostic précis"],["48h","Livraison max"],["100%","Naturel & Traçable"]].map(([v,l]) => (
            <div key={v} style={styles.statCard}>
              <div style={styles.statVal}>{v}</div>
              <div style={styles.statLbl}>{l}</div>
            </div>
          ))}
        </div>
      </div>

      {/* How it works */}
      <section style={styles.section}>
        <h2 style={styles.sectionTitle}>Comment ça marche ?</h2>
        <p style={styles.sectionSub}>Le modèle Diagnostic First — unique en Afrique Centrale</p>
        <div style={styles.stepsRow}>
          {[
            ["①","Diagnostic","12 questions · 8 minutes · WhatsApp ou app","5C2D91"],
            ["②","Profil CONDDY","Analyse personnalisée · sous 24h · 3 recommandations","C9A84C"],
            ["③","Commande","Mobile Money · Airtel · MTN · M-Pesa","00695C"],
            ["④","Livraison","48h max · Note personnalisée · Suivi J+7","1B5E20"],
          ].map(([num,title,desc,col]) => (
            <div key={num} style={styles.stepCard}>
              <div style={{...styles.stepNum, background:`#${col}`}}>{num}</div>
              <div style={styles.stepTitle}>{title}</div>
              <div style={styles.stepDesc}>{desc}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Valeurs */}
      <section style={{...styles.section, background:"#1A0A30"}}>
        <h2 style={{...styles.sectionTitle, color:"#C9A84C"}}>Nos Valeurs</h2>
        <div style={styles.valsRow}>
          {[
            ["🌿","PARTAGE","Chaque Pionnière partage son expérience authentique avant de recommander."],
            ["💜","CONFIANCE","Le diagnostic avant la vente — toujours. Jamais un produit sans comprendre."],
            ["✨","RÊVE","Derrière chaque produit, le rêve d'une femme. La question 12 en est la preuve."],
          ].map(([icon,val,desc]) => (
            <div key={val} style={styles.valCard}>
              <div style={styles.valIcon}>{icon}</div>
              <div style={styles.valTitle}>{val}</div>
              <div style={styles.valDesc}>{desc}</div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Pioneer */}
      <section style={{...styles.section, background:"#F5F0FF", textAlign:"center"}}>
        <h2 style={styles.sectionTitle}>Devenez Pionnière CONDDY</h2>
        <p style={styles.sectionSub}>Rejoignez les 50 premières femmes entrepreneures du réseau.<br/>Formation offerte · Commissions 8–15% · Impact réel.</p>
        <button style={styles.btnPrimary} onClick={() => setPage("pioneer")}>
          💜 Je veux devenir Pionnière
        </button>
      </section>
    </div>
  );
}

// ─── DIAGNOSTIC ───────────────────────────────────────────────────────────────
function DiagPage({ questions, currentQ, setCurrentQ, answers, setAnswers, onAnswer }) {
  const q = questions[currentQ];
  const progress = ((currentQ) / questions.length) * 100;
  const [scaleVal, setScaleVal] = useState(null);
  const [multiSel, setMultiSel] = useState([]);
  const [textVal, setTextVal] = useState("");

  useEffect(() => {
    setScaleVal(null); setMultiSel([]); setTextVal("");
  }, [currentQ]);

  const handleNext = () => {
    if (q.type === "scale" && scaleVal !== null) onAnswer(scaleVal);
    else if (q.type === "multi" && multiSel.length > 0) onAnswer(multiSel);
    else if (q.type === "text" && textVal.trim()) onAnswer(textVal.trim());
  };

  return (
    <div style={styles.page}>
      <div style={styles.diagWrap}>
        {/* Header */}
        <div style={styles.diagHeader}>
          <div style={styles.diagHeaderTxt}>
            <span style={styles.diagQ}>{currentQ + 1} / {questions.length}</span>
            <span style={styles.diagLabel}>Diagnostic CONDDY</span>
          </div>
          <div style={styles.progressBar}>
            <div style={{...styles.progressFill, width:`${progress}%`}} />
          </div>
        </div>

        {/* Question */}
        <div style={styles.diagCard}>
          <div style={styles.diagQNum}>Question {currentQ + 1}</div>
          <h2 style={styles.diagQText}>{q.q}</h2>
          {q.label && <p style={styles.diagQSub}>{q.label}</p>}

          {/* Choices */}
          {q.type === "choice" && (
            <div style={styles.choicesGrid}>
              {q.choices.map(c => (
                <button key={c} style={{...styles.choiceBtn,
                  ...(answers[currentQ]===c ? styles.choiceBtnActive : {})}}
                  onClick={() => onAnswer(c)}>
                  {c}
                </button>
              ))}
            </div>
          )}

          {/* Scale */}
          {q.type === "scale" && (
            <div style={styles.scaleWrap}>
              <div style={styles.scaleBtns}>
                {Array.from({length: q.max - q.min + 1}, (_,i) => i + q.min).map(v => (
                  <button key={v} style={{...styles.scaleBtn,
                    ...(scaleVal===v ? styles.scaleBtnActive : {})}}
                    onClick={() => setScaleVal(v)}>{v}</button>
                ))}
              </div>
              {scaleVal !== null && (
                <button style={styles.btnPrimary} onClick={handleNext}>
                  Continuer →
                </button>
              )}
            </div>
          )}

          {/* Multi */}
          {q.type === "multi" && (
            <div>
              <div style={styles.choicesGrid}>
                {q.choices.map(c => (
                  <button key={c}
                    style={{...styles.choiceBtn,
                      ...(multiSel.includes(c) ? styles.choiceBtnActive : {})}}
                    onClick={() => setMultiSel(ms =>
                      ms.includes(c) ? ms.filter(x=>x!==c) : [...ms,c])}>
                    {c}
                  </button>
                ))}
              </div>
              {multiSel.length > 0 && (
                <button style={{...styles.btnPrimary, marginTop:16}} onClick={handleNext}>
                  Continuer ({multiSel.length} sélection{multiSel.length>1?"s":""}) →
                </button>
              )}
            </div>
          )}

          {/* Text */}
          {q.type === "text" && (
            <div>
              <textarea
                style={styles.diagTextarea}
                placeholder={q.placeholder}
                value={textVal}
                onChange={e => setTextVal(e.target.value)}
                rows={3}
              />
              <button style={{...styles.btnPrimary, marginTop:12,
                opacity: textVal.trim() ? 1 : 0.5,
                cursor: textVal.trim() ? "pointer" : "not-allowed"}}
                onClick={handleNext} disabled={!textVal.trim()}>
                ✨ Générer mon Profil CONDDY
              </button>
            </div>
          )}
        </div>

        {currentQ > 0 && (
          <button style={styles.backBtn} onClick={() => setCurrentQ(q => q-1)}>
            ← Précédent
          </button>
        )}
      </div>
    </div>
  );
}

// ─── RESULT ───────────────────────────────────────────────────────────────────
function ResultPage({ profile, loading, produits, onAdd, setPage }) {
  if (loading) return (
    <div style={{...styles.page, display:"flex", alignItems:"center", justifyContent:"center", minHeight:"80vh"}}>
      <div style={styles.loadingWrap}>
        <div style={styles.spinner} />
        <div style={styles.loadingTxt}>Analyse de votre profil en cours…</div>
        <div style={styles.loadingSubTxt}>L'IA CONDDY prépare vos recommandations personnalisées 🌿</div>
      </div>
    </div>
  );
  if (!profile) return null;

  const recoProds = profile.recommandations?.map(r => ({
    ...produits.find(p => p.id === r.id),
    raison: r.raison
  })).filter(Boolean) || [];

  const urgenceColor = {faible:"#1B5E20", modéré:"#E65100", élevé:"#B71C1C"}[profile.niveau_urgence] || "#5C2D91";

  return (
    <div style={styles.page}>
      <div style={styles.resultWrap}>
        {/* Header profil */}
        <div style={styles.resultHero}>
          <div style={styles.resultBadge}>✨ Votre Profil CONDDY</div>
          <h1 style={styles.resultTitle}>{profile.prenom_type}</h1>
          <p style={styles.resultResume}>{profile.resume}</p>
          <div style={{...styles.urgenceBadge, background: urgenceColor}}>
            Suivi {profile.niveau_urgence === "faible" ? "🟢 Doux" : profile.niveau_urgence === "modéré" ? "🟡 Prioritaire" : "🔴 Urgent"}
          </div>
        </div>

        {/* Points clés */}
        <div style={styles.resultSection}>
          <h3 style={styles.resultSectionTitle}>Ce que votre diagnostic révèle</h3>
          <div style={styles.keysGrid}>
            {profile.points_cles?.map((pt, i) => (
              <div key={i} style={styles.keyCard}>
                <span style={styles.keyIcon}>💜</span>
                <span>{pt}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Rêve */}
        <div style={styles.reveBox}>
          <div style={styles.reveLbl}>✨ Votre Grand Rêve</div>
          <div style={styles.reveText}>"{profile.reve}"</div>
        </div>

        {/* Recommandations */}
        <div style={styles.resultSection}>
          <h3 style={styles.resultSectionTitle}>Vos 3 Recommandations Personnalisées</h3>
          <div style={styles.recoGrid}>
            {recoProds.map((prod, i) => (
              <div key={prod.id} style={styles.recoCard}>
                <div style={styles.recoBadge}>#{i+1} Recommandé</div>
                <div style={styles.recoIcon}>{prod.icon}</div>
                <div style={styles.recoNom}>{prod.nom}</div>
                <div style={styles.recoPrix}>{prod.prix} USD</div>
                <div style={styles.recoRaison}>💜 {prod.raison}</div>
                <button style={styles.btnPrimary} onClick={() => onAdd(prod)}>
                  Ajouter au panier
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Message personnel */}
        <div style={styles.msgBox}>
          <div style={styles.msgLabel}>Message de votre conseillère CONDDY</div>
          <div style={styles.msgText}>{profile.message_personnel}</div>
          <div style={styles.msgSig}>— L'équipe CONDDY Africa 💜</div>
        </div>

        {/* Actions */}
        <div style={styles.resultActions}>
          <button style={styles.btnPrimary} onClick={() => setPage("cart")}>
            🛒 Voir mon panier
          </button>
          <button style={styles.btnSecondary} onClick={() => setPage("pioneer")}>
            💜 Devenir Pionnière
          </button>
          <button style={{...styles.btnSecondary, borderColor:"#00695C", color:"#00695C"}}
            onClick={() => { window.location.href="https://wa.me/?text=Bonjour CONDDY Africa, j'ai reçu mon profil et j'aimerais commander !"; }}>
            📱 Commander via WhatsApp
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── PRODUITS ─────────────────────────────────────────────────────────────────
function ProductsPage({ produits, selectedGamme, setSelectedGamme, onAdd, cart }) {
  const gammes = ["Tous","Équilibre","Soin","Protection"];
  const filtered = selectedGamme === "Tous" ? produits : produits.filter(p => p.gamme === selectedGamme);

  return (
    <div style={styles.page}>
      <div style={styles.prodHeader}>
        <h1 style={styles.prodTitle}>Nos Produits</h1>
        <p style={styles.prodSub}>Sourcing rarissime traçable · Formulées pour les femmes africaines · 13 références</p>
        <div style={styles.gammeFilter}>
          {gammes.map(g => (
            <button key={g} style={{...styles.gammeBtn,
              ...(selectedGamme===g ? styles.gammeBtnActive : {})}}
              onClick={() => setSelectedGamme(g)}>{g}</button>
          ))}
        </div>
      </div>
      <div style={styles.prodGrid}>
        {filtered.map(prod => {
          const inCart = cart.find(c => c.id === prod.id);
          return (
            <div key={prod.id} style={styles.prodCard}>
              {prod.badge && <div style={styles.prodBadge}>{prod.badge}</div>}
              <div style={styles.prodCardIcon}>{prod.icon}</div>
              <div style={styles.prodGamme}>{prod.gamme}</div>
              <div style={styles.prodNom}>{prod.nom}</div>
              <div style={styles.prodDesc}>{prod.desc}</div>
              <div style={styles.prodTags}>
                {prod.tags.map(t => <span key={t} style={styles.prodTag}>{t}</span>)}
              </div>
              <div style={styles.prodFooter}>
                <div style={styles.prodPrix}>{prod.prix} USD</div>
                <button style={{...styles.btnPrimary, fontSize:13, padding:"8px 16px",
                  ...(inCart ? {background:"#1B5E20"} : {})}}
                  onClick={() => onAdd(prod)}>
                  {inCart ? `✓ Dans le panier (${inCart.qty})` : "Ajouter"}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── PIONEER ─────────────────────────────────────────────────────────────────
function PioneerPage({ form, setForm, sent, setSent }) {
  const [loading, setLoading] = useState(false);
  const [motivation, setMotivation] = useState(null);

  const handleSubmit = async () => {
    if (!form.nom || !form.ville || !form.whatsapp || !form.motivation) return;
    setLoading(true);
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method:"POST",
        headers:{"Content-Type":"application/json"},
        body: JSON.stringify({
          model:"claude-sonnet-4-20250514",
          max_tokens:400,
          system:"Tu es la fondatrice de CONDDY Africa. Écris un message d'accueil chaleureux et motivant (3–4 phrases) pour une nouvelle candidate Pionnière, en la tutoyant, en utilisant son prénom et en mentionnant sa ville. Sois authentique, encourageante, et termine par une phrase sur l'impact qu'elle va avoir. Pas de mise en forme, juste le texte.",
          messages:[{role:"user", content:`Prénom: ${form.nom}\nVille: ${form.ville}\nMotivation: ${form.motivation}`}]
        })
      });
      const data = await res.json();
      setMotivation(data.content?.[0]?.text || "Bienvenue dans la famille CONDDY ! Votre candidature a été reçue. 💜");
    } catch(e) {
      setMotivation("Bienvenue dans la famille CONDDY Africa ! Nous avons bien reçu votre candidature et vous contacterons dans les 24h. 💜");
    }
    setSent(true);
    setLoading(false);
  };

  const levels = [
    {icon:"🌱",name:"PIONNIÈRE",cond:"0–10 clientes",comm:"8%",rev:"7–10 USD/mois"},
    {icon:"🌿",name:"LEADER",cond:"11–30 clientes",comm:"10% + 3%",rev:"35–50 USD/mois"},
    {icon:"🌸",name:"CHAMPION",cond:"31–75 clientes",comm:"12% + 4%",rev:"80–120 USD/mois"},
    {icon:"👑",name:"AMBASSADRICE",cond:"76+ clientes",comm:"15% + 5%",rev:"200–500+ USD/mois"},
  ];

  return (
    <div style={styles.page}>
      <div style={styles.pioneerWrap}>
        <div style={styles.pioneerHero}>
          <h1 style={styles.pioneerTitle}>Devenez Pionnière CONDDY</h1>
          <p style={styles.pioneerSub}>
            "Une Pionnière CONDDY n'est pas une revendeuse.<br/>
            Elle est une femme qui a vécu la transformation. Et qui veut la transmettre."
          </p>
        </div>

        {/* Niveaux */}
        <div style={styles.levelsRow}>
          {levels.map(l => (
            <div key={l.name} style={styles.levelCard}>
              <div style={styles.levelIcon}>{l.icon}</div>
              <div style={styles.levelName}>{l.name}</div>
              <div style={styles.levelCond}>{l.cond}</div>
              <div style={styles.levelComm}>{l.comm}</div>
              <div style={styles.levelRev}>{l.rev}</div>
            </div>
          ))}
        </div>

        {/* Avantages */}
        <div style={styles.avantRow}>
          {[
            ["🎓","Formation Offerte","6 sessions CONDDY Academy · Scripts · Guide · Valeur 200 USD"],
            ["📦","Kit Démarrage Offert","Produits personnalisés + 2 démos · Cartes de visite CONDDY"],
            ["👥","Communauté Active","Groupe Pionnières · Coaching fondatrice · Réunion mensuelle"],
            ["📱","0 Stock Requis","Tout sur WhatsApp · CONDDY gère la livraison · 0 investissement"],
          ].map(([icon,title,desc]) => (
            <div key={title} style={styles.avantCard}>
              <div style={styles.avantIcon}>{icon}</div>
              <div style={styles.avantTitle}>{title}</div>
              <div style={styles.avantDesc}>{desc}</div>
            </div>
          ))}
        </div>

        {/* Form */}
        {!sent ? (
          <div style={styles.pioneerForm}>
            <h3 style={styles.formTitle}>Candidature Pionnière</h3>
            <p style={styles.formSub}>Remplissez ce formulaire — nous vous répondons sous 24h</p>
            {[
              ["nom","Votre prénom","text"],
              ["ville","Votre ville","text"],
              ["whatsapp","Votre numéro WhatsApp","tel"],
            ].map(([key, ph, type]) => (
              <input key={key} type={type} placeholder={ph} style={styles.formInput}
                value={form[key]} onChange={e => setForm(f => ({...f, [key]:e.target.value}))} />
            ))}
            <textarea placeholder="Pourquoi voulez-vous devenir Pionnière CONDDY ? (votre motivation en quelques mots)"
              style={{...styles.formInput, height:90, resize:"none"}}
              value={form.motivation}
              onChange={e => setForm(f => ({...f, motivation:e.target.value}))} />
            <button style={{...styles.btnPrimary, width:"100%", marginTop:8,
              opacity: (form.nom&&form.ville&&form.whatsapp&&form.motivation) ? 1 : 0.5}}
              onClick={handleSubmit} disabled={loading || !(form.nom&&form.ville&&form.whatsapp&&form.motivation)}>
              {loading ? "Envoi en cours..." : "💜 Envoyer ma Candidature"}
            </button>
          </div>
        ) : (
          <div style={styles.sentBox}>
            <div style={styles.sentIcon}>💜</div>
            <h3 style={styles.sentTitle}>Candidature reçue, {form.nom} !</h3>
            {motivation && <p style={styles.sentMsg}>{motivation}</p>}
            <div style={styles.sentSteps}>
              <div style={styles.sentStep}>① Appel de bienvenue sous 24h</div>
              <div style={styles.sentStep}>② Onboarding & signature de la Charte</div>
              <div style={styles.sentStep}>③ Réception de votre Kit de Démarrage</div>
              <div style={styles.sentStep}>④ CONDDY Academy — 6 sessions offertes</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── CART ─────────────────────────────────────────────────────────────────────
function CartPage({ cart, setCart, total, setPage }) {
  const updateQty = (id, delta) => {
    setCart(c => c.map(i => i.id===id ? {...i, qty:Math.max(0,i.qty+delta)} : i).filter(i => i.qty>0));
  };

  return (
    <div style={styles.page}>
      <div style={styles.cartWrap}>
        <h1 style={styles.cartTitle}>Mon Panier</h1>
        {cart.length === 0 ? (
          <div style={styles.emptyCart}>
            <div style={{fontSize:48}}>🛒</div>
            <p>Votre panier est vide.</p>
            <button style={styles.btnPrimary} onClick={() => setPage("products")}>Voir les produits</button>
          </div>
        ) : (
          <>
            {cart.map(item => (
              <div key={item.id} style={styles.cartItem}>
                <div style={styles.cartItemIcon}>{item.icon}</div>
                <div style={styles.cartItemInfo}>
                  <div style={styles.cartItemName}>{item.nom}</div>
                  <div style={styles.cartItemPrix}>{item.prix} USD / unité</div>
                </div>
                <div style={styles.cartQtyCtrl}>
                  <button style={styles.qtyBtn} onClick={() => updateQty(item.id,-1)}>−</button>
                  <span style={styles.qtyVal}>{item.qty}</span>
                  <button style={styles.qtyBtn} onClick={() => updateQty(item.id,1)}>+</button>
                </div>
                <div style={styles.cartItemTotal}>{(item.prix*item.qty).toFixed(2)} USD</div>
              </div>
            ))}
            <div style={styles.cartSummary}>
              <div style={styles.cartTotal}>Total : {total.toFixed(2)} USD</div>
              <div style={styles.cartNote}>
                💡 Livraison assurée par CONDDY Africa sous 48h · Paiement Mobile Money
              </div>
              <button style={{...styles.btnPrimary, width:"100%", padding:"14px"}}
                onClick={() => { window.location.href=`https://wa.me/?text=Bonjour CONDDY Africa ! Je souhaite commander les produits suivants :%0A${cart.map(i=>`- ${i.nom} x${i.qty} = ${(i.prix*i.qty).toFixed(2)} USD`).join('%0A')}%0A%0ATotal : ${total.toFixed(2)} USD`; }}>
                📱 Commander via WhatsApp
              </button>
              <button style={{...styles.btnSecondary, width:"100%", marginTop:8}}
                onClick={() => setPage("diag")}>
                🌿 Refaire le Diagnostic
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// ─── STYLES ───────────────────────────────────────────────────────────────────
const styles = {
  app:{ fontFamily:"'Segoe UI', system-ui, sans-serif", background:"#FAF8FF", minHeight:"100vh", color:"#1A1A2E" },
  notif:{ position:"fixed", top:70, left:"50%", transform:"translateX(-50%)", zIndex:1000,
    padding:"10px 24px", borderRadius:24, color:"#fff", fontSize:14, fontWeight:600,
    boxShadow:"0 4px 20px rgba(0,0,0,0.3)", whiteSpace:"nowrap" },

  // NAV
  nav:{ display:"flex", alignItems:"center", justifyContent:"space-between",
    background:"#1A0A30", padding:"0 24px", height:58, position:"sticky", top:0, zIndex:100,
    borderBottom:"2px solid #C9A84C" },
  navLogo:{ cursor:"pointer", display:"flex", alignItems:"baseline", gap:6 },
  navLogoTxt:{ fontSize:20, fontWeight:800, color:"#C9A84C", letterSpacing:2 },
  navLogoSub:{ fontSize:10, color:"#888", letterSpacing:3 },
  navLinks:{ display:"flex", gap:4, alignItems:"center" },
  navBtn:{ background:"transparent", border:"none", color:"#C5B8E0", cursor:"pointer",
    padding:"8px 14px", borderRadius:6, fontSize:13, transition:"all 0.2s" },
  navBtnActive:{ background:"rgba(92,45,145,0.4)", color:"#C9A84C", fontWeight:700 },
  cartBtn:{ background:"#5C2D91", border:"none", color:"#fff", cursor:"pointer",
    padding:"8px 16px", borderRadius:20, fontSize:13, fontWeight:600, position:"relative",
    display:"flex", alignItems:"center", gap:4 },
  cartBadge:{ background:"#C9A84C", color:"#1A1A2E", borderRadius:"50%", fontSize:10,
    width:18, height:18, display:"flex", alignItems:"center", justifyContent:"center", fontWeight:800 },

  // PAGE
  page:{ maxWidth:1100, margin:"0 auto", padding:"24px 16px" },

  // HERO
  hero:{ borderRadius:16, overflow:"hidden", background:"linear-gradient(135deg, #1A0A30, #5C2D91)",
    padding:"48px 40px 32px", position:"relative", marginBottom:40 },
  heroOverlay:{ position:"absolute", inset:0, background:"url(\"data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23C9A84C' fill-opacity='0.04'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E\")" },
  heroContent:{ position:"relative", zIndex:1 },
  heroBadge:{ display:"inline-block", background:"rgba(201,168,76,0.2)", border:"1px solid #C9A84C",
    color:"#C9A84C", padding:"6px 14px", borderRadius:20, fontSize:12, fontWeight:600, marginBottom:16 },
  heroTitle:{ fontSize:42, fontWeight:800, color:"#fff", lineHeight:1.15, marginBottom:12 },
  heroAccent:{ color:"#C9A84C" },
  heroSub:{ fontSize:16, color:"rgba(255,255,255,0.75)", lineHeight:1.6, marginBottom:28 },
  heroBtns:{ display:"flex", gap:12, flexWrap:"wrap" },
  heroStats:{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:12, marginTop:32, position:"relative", zIndex:1 },
  statCard:{ background:"rgba(255,255,255,0.08)", borderRadius:10, padding:"12px 16px",
    border:"1px solid rgba(201,168,76,0.2)", textAlign:"center" },
  statVal:{ fontSize:22, fontWeight:800, color:"#C9A84C" },
  statLbl:{ fontSize:11, color:"rgba(255,255,255,0.6)", marginTop:2 },

  // BUTTONS
  btnPrimary:{ background:"linear-gradient(135deg, #5C2D91, #3D1470)", color:"#fff",
    border:"none", borderRadius:25, padding:"11px 24px", fontSize:14, fontWeight:700,
    cursor:"pointer", transition:"all 0.2s", boxShadow:"0 4px 15px rgba(92,45,145,0.3)" },
  btnSecondary:{ background:"transparent", color:"#5C2D91", border:"2px solid #5C2D91",
    borderRadius:25, padding:"9px 22px", fontSize:14, fontWeight:600, cursor:"pointer" },

  // SECTIONS
  section:{ borderRadius:16, padding:"40px 32px", marginBottom:24 },
  sectionTitle:{ fontSize:28, fontWeight:800, color:"#5C2D91", marginBottom:8, textAlign:"center" },
  sectionSub:{ fontSize:15, color:"#6B6B80", textAlign:"center", marginBottom:28, lineHeight:1.6 },

  // STEPS
  stepsRow:{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:16 },
  stepCard:{ background:"#fff", borderRadius:12, padding:"24px 16px", textAlign:"center",
    boxShadow:"0 2px 12px rgba(92,45,145,0.08)", border:"1px solid #EDE7F6" },
  stepNum:{ width:44, height:44, borderRadius:"50%", display:"flex", alignItems:"center",
    justifyContent:"center", margin:"0 auto 12px", fontSize:20, fontWeight:800, color:"#fff" },
  stepTitle:{ fontSize:15, fontWeight:700, color:"#1A1A2E", marginBottom:6 },
  stepDesc:{ fontSize:12, color:"#6B6B80", lineHeight:1.5 },

  // VALEURS
  valsRow:{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:20 },
  valCard:{ background:"rgba(255,255,255,0.08)", borderRadius:12, padding:"28px 20px",
    border:"1px solid rgba(201,168,76,0.2)", textAlign:"center" },
  valIcon:{ fontSize:36, marginBottom:12 },
  valTitle:{ fontSize:16, fontWeight:800, color:"#C9A84C", marginBottom:8, letterSpacing:2 },
  valDesc:{ fontSize:13, color:"rgba(255,255,255,0.7)", lineHeight:1.6 },

  // DIAGNOSTIC
  diagWrap:{ maxWidth:680, margin:"0 auto" },
  diagHeader:{ marginBottom:24 },
  diagHeaderTxt:{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:8 },
  diagQ:{ fontSize:13, fontWeight:700, color:"#5C2D91" },
  diagLabel:{ fontSize:12, color:"#888" },
  progressBar:{ height:6, background:"#EDE7F6", borderRadius:3, overflow:"hidden" },
  progressFill:{ height:"100%", background:"linear-gradient(90deg,#5C2D91,#C9A84C)", borderRadius:3, transition:"width 0.4s ease" },
  diagCard:{ background:"#fff", borderRadius:20, padding:"36px 32px",
    boxShadow:"0 4px 30px rgba(92,45,145,0.1)", border:"1px solid #EDE7F6" },
  diagQNum:{ fontSize:12, fontWeight:700, color:"#C9A84C", letterSpacing:2, marginBottom:8, textTransform:"uppercase" },
  diagQText:{ fontSize:22, fontWeight:800, color:"#1A1A2E", marginBottom:6, lineHeight:1.3 },
  diagQSub:{ fontSize:13, color:"#888", marginBottom:20 },
  choicesGrid:{ display:"grid", gridTemplateColumns:"repeat(2,1fr)", gap:10, marginTop:8 },
  choiceBtn:{ background:"#F5F0FF", border:"2px solid #EDE7F6", borderRadius:10, padding:"12px 16px",
    fontSize:14, cursor:"pointer", color:"#1A1A2E", transition:"all 0.18s", textAlign:"left" },
  choiceBtnActive:{ background:"linear-gradient(135deg,#5C2D91,#3D1470)", color:"#fff",
    border:"2px solid #5C2D91" },
  scaleWrap:{ display:"flex", flexDirection:"column", alignItems:"center", gap:16 },
  scaleBtns:{ display:"flex", gap:10 },
  scaleBtn:{ width:52, height:52, borderRadius:"50%", border:"2px solid #EDE7F6",
    background:"#F5F0FF", fontSize:18, fontWeight:700, cursor:"pointer", transition:"all 0.18s", color:"#5C2D91" },
  scaleBtnActive:{ background:"linear-gradient(135deg,#5C2D91,#3D1470)", color:"#fff", border:"2px solid #5C2D91" },
  diagTextarea:{ width:"100%", border:"2px solid #EDE7F6", borderRadius:12, padding:"14px",
    fontSize:15, fontFamily:"inherit", resize:"vertical", outline:"none", boxSizing:"border-box" },
  backBtn:{ background:"transparent", border:"none", color:"#888", cursor:"pointer",
    fontSize:13, marginTop:12, padding:"8px" },

  // LOADING
  loadingWrap:{ textAlign:"center" },
  spinner:{ width:48, height:48, border:"4px solid #EDE7F6", borderTopColor:"#5C2D91",
    borderRadius:"50%", margin:"0 auto 16px",
    animation:"spin 0.8s linear infinite" },
  loadingTxt:{ fontSize:18, fontWeight:700, color:"#5C2D91" },
  loadingSubTxt:{ fontSize:13, color:"#888", marginTop:6 },

  // RESULT
  resultWrap:{ maxWidth:800, margin:"0 auto" },
  resultHero:{ background:"linear-gradient(135deg,#1A0A30,#5C2D91)", borderRadius:20,
    padding:"40px 36px", textAlign:"center", marginBottom:24 },
  resultBadge:{ display:"inline-block", background:"rgba(201,168,76,0.2)", border:"1px solid #C9A84C",
    color:"#C9A84C", padding:"6px 16px", borderRadius:20, fontSize:12, fontWeight:700, marginBottom:12 },
  resultTitle:{ fontSize:36, fontWeight:800, color:"#fff", marginBottom:10 },
  resultResume:{ fontSize:16, color:"rgba(255,255,255,0.8)", lineHeight:1.6, marginBottom:16 },
  urgenceBadge:{ display:"inline-block", padding:"6px 18px", borderRadius:20,
    color:"#fff", fontSize:13, fontWeight:700 },
  resultSection:{ background:"#fff", borderRadius:16, padding:"28px 28px", marginBottom:20,
    boxShadow:"0 2px 12px rgba(92,45,145,0.06)", border:"1px solid #EDE7F6" },
  resultSectionTitle:{ fontSize:18, fontWeight:800, color:"#5C2D91", marginBottom:16 },
  keysGrid:{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:12 },
  keyCard:{ background:"#F5F0FF", borderRadius:10, padding:"12px 14px", fontSize:13,
    color:"#1A1A2E", display:"flex", alignItems:"flex-start", gap:8 },
  keyIcon:{ fontSize:16 },
  reveBox:{ background:"linear-gradient(135deg,#FFF8E1,#FFF3E0)", borderRadius:16,
    padding:"24px 28px", marginBottom:20, border:"2px solid #C9A84C", textAlign:"center" },
  reveLbl:{ fontSize:12, fontWeight:700, color:"#C9A84C", letterSpacing:2, marginBottom:8, textTransform:"uppercase" },
  reveText:{ fontSize:18, fontStyle:"italic", color:"#1A1A2E", lineHeight:1.6, fontWeight:600 },
  recoGrid:{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:16 },
  recoCard:{ background:"#F5F0FF", borderRadius:14, padding:"20px 16px", textAlign:"center",
    border:"2px solid #EDE7F6", display:"flex", flexDirection:"column", gap:8 },
  recoBadge:{ fontSize:10, fontWeight:700, color:"#5C2D91", letterSpacing:1.5, textTransform:"uppercase" },
  recoIcon:{ fontSize:32 },
  recoNom:{ fontSize:14, fontWeight:700, color:"#1A1A2E" },
  recoPrix:{ fontSize:18, fontWeight:800, color:"#C9A84C" },
  recoRaison:{ fontSize:12, color:"#5C2D91", lineHeight:1.5, flexGrow:1 },
  msgBox:{ background:"#1A0A30", borderRadius:16, padding:"28px 28px", marginBottom:24, color:"#fff" },
  msgLabel:{ fontSize:11, fontWeight:700, color:"#C9A84C", letterSpacing:2, marginBottom:10, textTransform:"uppercase" },
  msgText:{ fontSize:15, lineHeight:1.7, fontStyle:"italic" },
  msgSig:{ fontSize:12, color:"#C9A84C", marginTop:10, fontWeight:600 },
  resultActions:{ display:"flex", gap:12, flexWrap:"wrap", justifyContent:"center" },

  // PRODUCTS
  prodHeader:{ textAlign:"center", marginBottom:28, padding:"32px 0 0" },
  prodTitle:{ fontSize:32, fontWeight:800, color:"#5C2D91", marginBottom:6 },
  prodSub:{ fontSize:14, color:"#888", marginBottom:20 },
  gammeFilter:{ display:"flex", gap:8, justifyContent:"center", flexWrap:"wrap" },
  gammeBtn:{ background:"#F5F0FF", border:"2px solid #EDE7F6", borderRadius:20,
    padding:"8px 20px", fontSize:13, fontWeight:600, cursor:"pointer", color:"#5C2D91" },
  gammeBtnActive:{ background:"#5C2D91", borderColor:"#5C2D91", color:"#fff" },
  prodGrid:{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:20 },
  prodCard:{ background:"#fff", borderRadius:16, padding:"24px", position:"relative",
    boxShadow:"0 2px 12px rgba(92,45,145,0.06)", border:"1px solid #EDE7F6",
    display:"flex", flexDirection:"column", gap:8 },
  prodBadge:{ position:"absolute", top:12, right:12, background:"#C9A84C", color:"#1A1A2E",
    fontSize:10, fontWeight:800, padding:"3px 10px", borderRadius:12 },
  prodCardIcon:{ fontSize:36 },
  prodGamme:{ fontSize:11, fontWeight:700, color:"#00695C", textTransform:"uppercase", letterSpacing:1.5 },
  prodNom:{ fontSize:16, fontWeight:800, color:"#1A1A2E" },
  prodDesc:{ fontSize:13, color:"#6B6B80", lineHeight:1.5, flexGrow:1 },
  prodTags:{ display:"flex", gap:6, flexWrap:"wrap" },
  prodTag:{ background:"#EDE7F6", color:"#5C2D91", fontSize:11, padding:"3px 8px", borderRadius:8 },
  prodFooter:{ display:"flex", justifyContent:"space-between", alignItems:"center", marginTop:4 },
  prodPrix:{ fontSize:20, fontWeight:800, color:"#5C2D91" },

  // PIONEER
  pioneerWrap:{ maxWidth:860, margin:"0 auto" },
  pioneerHero:{ background:"linear-gradient(135deg,#1A0A30,#5C2D91)", borderRadius:20,
    padding:"40px 36px", textAlign:"center", marginBottom:28 },
  pioneerTitle:{ fontSize:34, fontWeight:800, color:"#C9A84C", marginBottom:12 },
  pioneerSub:{ fontSize:15, color:"rgba(255,255,255,0.8)", lineHeight:1.7 },
  levelsRow:{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:14, marginBottom:24 },
  levelCard:{ background:"#fff", borderRadius:14, padding:"20px 14px", textAlign:"center",
    border:"2px solid #EDE7F6", boxShadow:"0 2px 10px rgba(92,45,145,0.06)" },
  levelIcon:{ fontSize:30, marginBottom:6 },
  levelName:{ fontSize:12, fontWeight:800, color:"#5C2D91", letterSpacing:1.5, marginBottom:4 },
  levelCond:{ fontSize:11, color:"#888", marginBottom:6 },
  levelComm:{ fontSize:18, fontWeight:800, color:"#C9A84C" },
  levelRev:{ fontSize:12, color:"#1B5E20", fontWeight:600, marginTop:4 },
  avantRow:{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:14, marginBottom:28 },
  avantCard:{ background:"#F5F0FF", borderRadius:12, padding:"20px 16px", textAlign:"center" },
  avantIcon:{ fontSize:28, marginBottom:8 },
  avantTitle:{ fontSize:13, fontWeight:700, color:"#5C2D91", marginBottom:4 },
  avantDesc:{ fontSize:11, color:"#6B6B80", lineHeight:1.5 },
  pioneerForm:{ background:"#fff", borderRadius:20, padding:"32px", border:"1px solid #EDE7F6",
    boxShadow:"0 2px 16px rgba(92,45,145,0.08)" },
  formTitle:{ fontSize:22, fontWeight:800, color:"#5C2D91", marginBottom:4 },
  formSub:{ fontSize:13, color:"#888", marginBottom:20 },
  formInput:{ width:"100%", border:"2px solid #EDE7F6", borderRadius:10, padding:"12px 14px",
    fontSize:14, fontFamily:"inherit", outline:"none", marginBottom:12, boxSizing:"border-box",
    background:"#FAF8FF" },
  sentBox:{ background:"linear-gradient(135deg,#1A0A30,#5C2D91)", borderRadius:20,
    padding:"40px", textAlign:"center", color:"#fff" },
  sentIcon:{ fontSize:48, marginBottom:12 },
  sentTitle:{ fontSize:24, fontWeight:800, color:"#C9A84C", marginBottom:16 },
  sentMsg:{ fontSize:15, lineHeight:1.7, color:"rgba(255,255,255,0.85)", fontStyle:"italic", marginBottom:24 },
  sentSteps:{ display:"flex", flexDirection:"column", gap:10 },
  sentStep:{ background:"rgba(255,255,255,0.1)", borderRadius:10, padding:"10px 16px",
    fontSize:14, color:"#fff", textAlign:"left" },

  // CART
  cartWrap:{ maxWidth:680, margin:"0 auto" },
  cartTitle:{ fontSize:28, fontWeight:800, color:"#5C2D91", marginBottom:20 },
  emptyCart:{ textAlign:"center", padding:"60px 0", color:"#888" },
  cartItem:{ display:"flex", alignItems:"center", gap:16, background:"#fff", borderRadius:12,
    padding:"16px 20px", marginBottom:12, border:"1px solid #EDE7F6",
    boxShadow:"0 2px 8px rgba(92,45,145,0.04)" },
  cartItemIcon:{ fontSize:28 },
  cartItemInfo:{ flexGrow:1 },
  cartItemName:{ fontSize:15, fontWeight:700, color:"#1A1A2E" },
  cartItemPrix:{ fontSize:12, color:"#888", marginTop:2 },
  cartQtyCtrl:{ display:"flex", alignItems:"center", gap:8 },
  qtyBtn:{ width:30, height:30, borderRadius:"50%", border:"2px solid #EDE7F6",
    background:"#F5F0FF", cursor:"pointer", fontSize:16, fontWeight:700, color:"#5C2D91" },
  qtyVal:{ fontSize:16, fontWeight:700, minWidth:20, textAlign:"center" },
  cartItemTotal:{ fontSize:16, fontWeight:800, color:"#5C2D91", minWidth:70, textAlign:"right" },
  cartSummary:{ background:"linear-gradient(135deg,#F5F0FF,#EDE7F6)", borderRadius:16,
    padding:"24px", marginTop:8, border:"2px solid #C9A84C" },
  cartTotal:{ fontSize:24, fontWeight:800, color:"#5C2D91", marginBottom:8 },
  cartNote:{ fontSize:12, color:"#6B6B80", marginBottom:16, lineHeight:1.6 },
};
