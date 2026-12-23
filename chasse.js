// ─────────────────────────────────────────────────────────────
//  TOUT CE QUI SE PERSONNALISE EST ICI
//  Les "code" servent d'adresse aux codes QR : si tu en changes un,
//  il faut réimprimer les cartes.
// ─────────────────────────────────────────────────────────────

export const CHASSE = {
  // Son prénom ou son surnom. Vide = le lutin ne la nomme pas.
  prenom: "",

  etapes: [
    {
      code: "flocon-r4t",
      cachette: "À lui donner en cadeau (dans une enveloppe ou une boîte)",
      type: "devinette",
      titre: "Le sapin s'est éteint",
      intro:
        "Ici Filou, lutin électricien. J'ai une mauvaise nouvelle : ton cadeau est prêt, mais il refuse d'apparaître tant que le sapin est éteint. J'ai semé quatre énigmes dans la maison. Chacune rallume une ampoule.",
      enigme: [
        "Je ronronne jour et nuit sans être un chat.",
        "Ma lumière s'allume quand tu me rends visite.",
        "Et plus je travaille fort, plus je reste froid.",
      ],
      question: "Qui suis-je?",
      reponses: ["frigo", "frigidaire", "refrigerateur"],
      indices: [
        "Je suis dans la cuisine.",
        "Tu m'ouvres souvent juste pour regarder, sans rien prendre.",
      ],
      solution: "Le frigo",
      suite: "Va ouvrir la porte du frigo. Un code t'attend au frais.",
    },
    {
      code: "grelot-m8k",
      cachette: "Dans le frigo, sur une tablette",
      type: "devinette",
      titre: "Une charade au frais",
      intro: "Referme la porte, on ne chauffe pas le pôle Nord!",
      enigme: [
        "Mon premier est ce que fait Pinocchio quand son nez allonge.",
        "Mon second est le contraire de tard.",
        "Mon tout te garde au chaud tout l'hiver.",
      ],
      question: "Quel est mon tout?",
      reponses: ["manteau", "manteau d'hiver"],
      indices: [
        "Pinocchio ne dit pas la vérité : il…",
        "Tu l'enlèves en rentrant dans la maison.",
      ],
      solution: "Le manteau",
      suite: "Va fouiller dans les poches de ton manteau d'hiver.",
    },
    {
      code: "tuque-w2p",
      cachette: "Dans une poche de son manteau d'hiver",
      type: "lettres",
      titre: "Les lettres échappées",
      intro:
        "J'avais écrit le nom de la prochaine cachette, mais j'ai échappé mes lettres dans la neige. Remets-les en ordre.",
      enigme: ["Je connais tous tes rêves, mais je n'en répète aucun."],
      question: "Touche les lettres dans le bon ordre",
      melange: "LROEIRLE",
      reponses: ["oreiller"],
      indices: ["Tu poses ta tête dessus chaque soir.", "Ça commence par OREI…"],
      solution: "L'oreiller",
      suite: "Va regarder sous ton oreiller. Mais pas de sieste!",
    },
    {
      code: "renne-j6v",
      cachette: "Sous son oreiller",
      type: "rebus",
      titre: "Le dernier rébus",
      intro: "Il ne reste qu'une ampoule. Lis les deux cases à la suite, à voix haute.",
      tuiles: ["ma, ta, …?", "🍞"],
      enigme: ["J'ai des milliers d'aiguilles, mais je ne sais pas coudre."],
      question: "Quel mot obtiens-tu?",
      reponses: ["sapin", "sapin de noel", "arbre de noel", "arbre"],
      indices: [
        "Ma tuque, ta tuque, … tuque. Quel mot manque-t-il?",
        "Le mot qui manque + ce qu'on met dans le grille-pain.",
      ],
      solution: "Le sapin",
      suite: "Reviens au sapin, le vrai! Cherche bien entre les branches.",
    },
  ],

  finale: {
    code: "etoile-z9n",
    cachette: "Dans le sapin de Noël, entre les branches",
    titre: "Il ne manque que l'étoile",
    intro:
      "Te revoilà au pied du sapin! Grâce à toi, toutes les ampoules brillent. Il reste une seule chose à allumer, et l'honneur te revient.",
    bouton: "Allumer l'étoile",
  },

  // ── LE CADEAU ──────────────────────────────────────────────
  cadeau: {
    surtitre: "Ton cadeau de Noël",
    titre: "Tu vas voir Sam Breton!",
    billet: {
      photo: "sam-breton.jpg", // fichier dans site/. Vide = micro dessiné
      artiste: "Sam Breton",
      spectacle: ["Ga-lé", "aller"], // une ligne par élément
      jour: "Samedi",
      date: "27 mars 2027",
      heure: "20 h",
      lieu: "Grand Théâtre de Québec",
      salle: "Salle Louis-Fréchette",
    },
    message: "Repose tes joues d'ici là, elles vont avoir mal à force de rire.",
    signature: "Joyeux Noël!",
    // Facultatif : dépose une photo dans le dossier site/ et écris son nom, ex. "photo.jpg"
    image: "",
  },
};
