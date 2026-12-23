// Adresse unique à chaque visite : le téléphone ne garde jamais de vieux textes.
const { CHASSE } = await import(`./chasse.js?v=${Date.now()}`);

const { etapes, finale, cadeau, prenom } = CHASSE;
const contenu = document.getElementById("contenu");
const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;

// ── Progression : une aide seulement. Sans stockage, chaque code fonctionne quand même.
const CLE = "chasse-noel";
const apercu = new URLSearchParams(location.search).has("apercu"); // aperçu : rien n'est mémorisé
const lire = () => {
  if (apercu) return null;
  try { const v = localStorage.getItem(CLE); return v === null ? null : Number(v); } catch { return null; }
};
const noter = (n) => {
  if (apercu) return;
  try { if (n > (lire() ?? -1)) localStorage.setItem(CLE, n); } catch {}
};

// ── Petits outils
function el(balise, props = {}, ...enfants) {
  const e = document.createElement(balise);
  for (const [k, v] of Object.entries(props)) k in e ? (e[k] = v) : e.setAttribute(k, v);
  e.append(...enfants);
  return e;
}
const simplifier = (t) =>
  t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[’']/g, " ").replace(/[^a-z0-9 ]/g, " ").trim().replace(/\s+/g, " ")
    .replace(/^(?:(?:c est|dans|sous|sur|le|la|les|l|un|une|mon|ma|mes|ton|ta|du|de|d) )+/, "");
const estBonne = (etape, texte) => etape.reponses.some((r) => simplifier(r) === simplifier(texte));

// ── Le sapin
const POSITIONS = [[162, 262], [234, 206], [160, 210], [212, 146]];
const COULEURS = ["#ff5a5f", "#ffb52e", "#5cc8ff", "#ff8ad1"];
const SVG = "http://www.w3.org/2000/svg";
const groupe = document.getElementById("ampoules");
etapes.forEach((_, i) => {
  const [x, y] = POSITIONS[i % POSITIONS.length];
  const g = document.createElementNS(SVG, "g");
  g.setAttribute("transform", `translate(${x} ${y})`);
  g.style.color = COULEURS[i % COULEURS.length];
  const c = COULEURS[i % COULEURS.length];
  g.innerHTML = `<radialGradient id="halo${i}"><stop offset="0" stop-color="${c}" stop-opacity=".9"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient><circle class="halo" r="34" cy="8" fill="url(#halo${i})"/><rect x="-4" y="-5" width="8" height="6" rx="1" fill="#0d3227"/><path class="verre" d="M-6 1H6Q10 11 0 20Q-10 11-6 1Z"/>`;
  groupe.append(g);
});
function allumer(nombre, nouvelle = false) {
  [...groupe.children].forEach((g, i) => {
    g.classList.toggle("allumee", i < nombre);
    g.classList.toggle("vient-de", nouvelle && i === nombre - 1);
  });
}
const etoile = document.getElementById("etoile");

// ── Écrans
function afficher(...elements) {
  contenu.replaceChildren(...elements);
  scrollTo(0, 0);
}

function ecranAccueil() {
  allumer(0);
  afficher(
    el("h1", { textContent: "L'atelier est fermé" }),
    el("p", { className: "intro", textContent: "Pour entrer, scanne le code QR que tu as reçu." }),
  );
}

function ecranEnAvance(progres, continuer) {
  allumer(progres);
  const bouton = el("button", { className: "discret", textContent: "J'ai déjà fait les autres, continuer" });
  bouton.onclick = continuer;
  const rappel = progres > 0
    ? `Petit rappel : ${etapes[progres - 1].suite}`
    : "Commence par l'énigme du premier code que tu as reçu.";
  afficher(
    el("h1", { textContent: "Oh! Tu es en avance" }),
    el("p", { className: "intro", textContent: "Tu as trouvé ce code avant son tour. Remets-le à sa place, on fait comme si je n'avais rien vu." }),
    el("p", { className: "enigme", textContent: rappel }),
    bouton,
  );
}

function blocTrouve(etape, i) {
  const reste = etapes.length - i - 1;
  return [
    el("div", { className: "trouve", role: "status" },
      el("strong", { textContent: `${etape.solution}!` }),
      el("p", { textContent: etape.suite })),
    el("p", {
      className: "apres",
      textContent: (reste === 0 ? "Toutes les ampoules sont allumées." : reste === 1 ? "Encore une ampoule à rallumer." : `Encore ${reste} ampoules à rallumer.`)
        + " Trouve le prochain code et scanne-le.",
    }),
  ];
}

function ecranEtape(i) {
  const etape = etapes[i];
  if (i === 0 && lire() === null) noter(0);
  const dejaFait = (lire() ?? 0) > i;
  allumer(dejaFait ? i + 1 : i);

  const titre = el("h1", { textContent: etape.titre });
  if (dejaFait) return afficher(titre, ...blocTrouve(etape, i));

  const salut = i === 0 && prenom ? `Bonjour ${prenom}! ` : "";
  const retour = el("p", { className: "retour", role: "status" });
  const zone = el("div");

  const reussir = () => {
    noter(i + 1);
    document.activeElement?.blur();
    afficher(titre, ...blocTrouve(etape, i));
    allumer(i + 1, true);
  };
  const essais = ["Pas tout à fait. Réessaie!", "Filou se gratte la tête… Ce n'est pas ça.", "Non, mais tu chauffes peut-être. Prends un indice!"];
  let rates = 0;
  const rater = () => {
    retour.textContent = essais[Math.min(rates++, essais.length - 1)];
    zone.classList.remove("secoue");
    void zone.offsetWidth;
    zone.classList.add("secoue");
  };

  if (etape.type === "lettres") {
    zone.append(el("p", { className: "question", textContent: etape.question }), jeuLettres(etape, reussir, rater, () => (retour.textContent = "")));
  } else {
    const champ = el("input", { id: "reponse", type: "text", autocomplete: "off", autocapitalize: "none", spellcheck: false, enterKeyHint: "go" });
    const form = el("form", { noValidate: true },
      el("label", { htmlFor: "reponse", textContent: etape.question }),
      el("div", { className: "ligne" }, champ, el("button", { className: "principal", type: "submit", textContent: "Valider" })));
    form.onsubmit = (e) => {
      e.preventDefault();
      if (!champ.value.trim()) return champ.focus();
      estBonne(etape, champ.value) ? reussir() : rater();
    };
    zone.append(form);
  }

  // Indices, puis la réponse : personne ne reste coincé.
  const liste = el("ul", { className: "indices" });
  const aide = el("button", { className: "discret", type: "button", textContent: "Demander un indice" });
  let donnes = 0;
  aide.onclick = () => {
    if (donnes >= etape.indices.length) return reussir();
    liste.append(el("li", { textContent: etape.indices[donnes++] }));
    aide.textContent = donnes < etape.indices.length ? "Un autre indice" : "Je donne ma langue au renne";
  };

  const tuiles = etape.tuiles
    ? [el("div", { className: "tuiles" }, ...etape.tuiles.map((t) => el("span", { className: [...t].length < 3 ? "gros" : "", textContent: t })))]
    : [];
  afficher(
    titre,
    el("p", { className: "intro", textContent: salut + etape.intro }),
    ...tuiles,
    el("ul", { className: "enigme" }, ...etape.enigme.map((l) => el("li", { textContent: l }))),
    zone, retour, liste, aide,
  );
}

function jeuLettres(etape, reussir, rater, effacer) {
  const lettres = [...etape.melange];
  const choix = []; // positions dans "lettres"
  const cases = el("div", { className: "cases" });
  cases.style.setProperty("--n", lettres.length);
  const reserve = el("div", { className: "lettres" });

  const boutonsCases = lettres.map((_, p) => {
    const b = el("button", { type: "button" });
    b.onclick = () => { if (p < choix.length) { choix.splice(p, 1); dessiner(); } };
    return b;
  });
  const boutonsLettres = lettres.map((l, p) => {
    const b = el("button", { type: "button", textContent: l });
    b.onclick = () => {
      choix.push(p);
      effacer();
      dessiner();
      if (choix.length === lettres.length) {
        estBonne(etape, choix.map((c) => lettres[c]).join("")) ? reussir() : rater();
      }
    };
    return b;
  });
  function dessiner() {
    boutonsCases.forEach((b, p) => {
      const l = p < choix.length ? lettres[choix[p]] : "";
      b.textContent = l;
      b.classList.toggle("pleine", !!l);
      b.setAttribute("aria-label", l ? `Retirer la lettre ${l}` : `Case ${p + 1} vide`);
    });
    boutonsLettres.forEach((b, p) => (b.disabled = choix.includes(p)));
  }
  const vider = el("button", { className: "discret", type: "button", textContent: "Tout effacer" });
  vider.onclick = () => { choix.length = 0; effacer(); dessiner(); };
  cases.append(...boutonsCases);
  reserve.append(...boutonsLettres);
  dessiner();
  return el("div", {}, cases, reserve, vider);
}

function ecranFinale() {
  allumer(etapes.length);
  if ((lire() ?? 0) > etapes.length) return ecranCadeau(false);
  const bouton = el("button", { className: "principal large", type: "button", textContent: finale.bouton });
  bouton.onclick = () => { noter(etapes.length + 1); ecranCadeau(true); };
  afficher(
    el("h1", { textContent: finale.titre }),
    el("p", { className: "intro", textContent: finale.intro }),
    bouton,
  );
}

function dessinerBillet(b) {
  const scene = el("div", { className: "b-scene" });
  scene.innerHTML = `<svg viewBox="0 0 327 300" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
    <defs>
      <linearGradient id="mur" x1="0" x2="1"><stop offset="0" stop-color="#04191e"/><stop offset="1" stop-color="#0b454d"/></linearGradient>
      <linearGradient id="mur2" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="#0c4a50"/><stop offset=".5" stop-color="#23807f"/><stop offset="1" stop-color="#0d5257"/></linearGradient>
      <linearGradient id="faisceau" x1=".8" y1="0" x2=".5" y2="1"><stop offset="0" stop-color="#fff3d2" stop-opacity=".42"/><stop offset="1" stop-color="#fff3d2" stop-opacity="0"/></linearGradient>
      <linearGradient id="metal" x1="0" x2="1"><stop offset="0" stop-color="#4c6f71"/><stop offset=".35" stop-color="#fff0cd"/><stop offset=".6" stop-color="#a9b8ab"/><stop offset="1" stop-color="#17383c"/></linearGradient>
      <pattern id="grille" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0H6M0 0V6" stroke="#0a2c31" stroke-width="1.6"/></pattern>
    </defs>
    <path d="M0 0H327V300H0Z" fill="url(#mur)"/><path d="M252 0H327V300H252Z" fill="url(#mur2)"/>
    <path d="M300 0H327L316 300H120Z" fill="url(#faisceau)"/>
    <g transform="translate(246 92) rotate(-24)">
      <path d="M-15 34H15L9 150H-9Z" fill="#0a2226"/><path d="M-15 34H-7L-5 150H-9Z" fill="#3d6466"/>
      <rect x="-25" y="-36" width="50" height="66" rx="25" fill="url(#metal)"/><rect x="-25" y="-36" width="50" height="66" rx="25" fill="url(#grille)"/>
      <rect x="-27" y="-5" width="54" height="9" rx="3" fill="url(#metal)"/><rect x="-18" y="27" width="36" height="10" rx="3" fill="url(#metal)"/>
    </g>
    <path d="M286 196 262 300H275L296 204Z" fill="#071c20"/><circle cx="289" cy="199" r="11" fill="#0a2226"/><circle cx="286" cy="196" r="4" fill="#5d8483"/>
  </svg>`;
  if (b.photo) {
    scene.classList.add("avec-photo");
    scene.append(el("img", { src: b.photo, alt: `Affiche de ${b.artiste}`, onerror() { this.remove(); scene.classList.remove("avec-photo"); } }));
  }
  scene.append(
    el("p", { className: "b-artiste", textContent: b.artiste }),
    el("p", { className: "b-titre" }, ...b.spectacle.map((l) => el("span", { textContent: l }))));
  const info = (nom, valeur) => el("div", {}, el("dt", { textContent: nom }), el("dd", { textContent: valeur }));
  return el("div", { className: "b-ombre" }, el("div", { className: "billet" }, scene,
    el("dl", { className: "b-talon" }, info(b.jour, b.date), info("Heure", b.heure), info(b.salle, b.lieu))));
}

function ecranCadeau(fete) {
  etoile.classList.add("allumee");
  etoile.classList.toggle("vient-de", fete);
  const carte = el("article", { className: "cadeau" },
    el("p", { className: "surtitre", textContent: cadeau.surtitre }),
    el("h1", { textContent: cadeau.titre }));
  if (cadeau.billet) carte.append(dessinerBillet(cadeau.billet));
  if (cadeau.image) carte.append(el("img", { src: cadeau.image, alt: "" }));
  carte.append(
    el("p", { className: "message", textContent: cadeau.message }),
    el("p", { className: "signature", textContent: cadeau.signature }));
  if (fete) carte.style.animationDelay = calme ? "0s" : ".9s";
  afficher(carte);
  if (fete) confettis();
}

// ── Aiguillage : l'adresse du code QR choisit l'écran
function router() {
  const code = decodeURIComponent(location.hash.slice(1));
  etoile.classList.remove("allumee", "vient-de");
  if (code === "recommencer") {
    try { localStorage.removeItem(CLE); } catch {}
    history.replaceState(null, "", location.pathname);
    return ecranAccueil();
  }
  const i = code === finale.code ? etapes.length : etapes.findIndex((e) => e.code === code);
  if (i < 0) return ecranAccueil();
  const montrer = () => (i === etapes.length ? ecranFinale() : ecranEtape(i));
  const progres = lire();
  if (progres !== null && progres < i) {
    return ecranEnAvance(progres, () => { noter(i); montrer(); });
  }
  if (progres === null) noter(i);
  montrer();
}
addEventListener("hashchange", router);
router();

// ── Neige et confettis
const toile = document.getElementById("neige");
const ctx = toile.getContext("2d");
let flocons = [], fete = [], avant = 0;
function dimensionner() {
  const d = Math.min(devicePixelRatio || 1, 2);
  toile.width = innerWidth * d;
  toile.height = innerHeight * d;
  ctx.setTransform(d, 0, 0, d, 0, 0);
}
function confettis() {
  if (calme) return;
  fete = Array.from({ length: 130 }, () => {
    const a = Math.random() * Math.PI * 2, v = 60 + Math.random() * 300;
    return { x: innerWidth / 2, y: 60, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 90, r: 3 + Math.random() * 4, c: COULEURS[Math.floor(Math.random() * 4)], t: 0 };
  });
}
function animer(t) {
  const dt = Math.min((t - avant) / 1000, 0.05);
  avant = t;
  ctx.clearRect(0, 0, innerWidth, innerHeight);
  // La neige reste dans le ciel, pour ne pas nuire à la lecture.
  const sol = document.querySelector(".scene").getBoundingClientRect().bottom - 25;
  ctx.fillStyle = "#fff";
  for (const f of flocons) {
    f.y += f.v * dt;
    f.x += Math.sin(t / 1400 + f.p) * 9 * dt;
    if (f.y > sol) { f.y = -5; f.x = Math.random() * innerWidth; }
    ctx.globalAlpha = f.o;
    ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 7); ctx.fill();
  }
  fete = fete.filter((c) => (c.t += dt) < 4);
  for (const c of fete) {
    c.vy += 170 * dt; c.vx *= 0.985; c.x += c.vx * dt; c.y += c.vy * dt;
    ctx.globalAlpha = Math.max(0, 1 - c.t / 4);
    ctx.fillStyle = c.c;
    ctx.beginPath(); ctx.arc(c.x, c.y, c.r, 0, 7); ctx.fill();
  }
  ctx.globalAlpha = 1;
  requestAnimationFrame(animer);
}
if (!calme) {
  dimensionner();
  addEventListener("resize", dimensionner);
  flocons = Array.from({ length: 45 }, () => ({
    x: Math.random() * innerWidth, y: Math.random() * 300, r: 1 + Math.random() * 2,
    v: 14 + Math.random() * 26, p: Math.random() * 7, o: 0.4 + Math.random() * 0.5,
  }));
  requestAnimationFrame(animer);
}
