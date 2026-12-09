/**
 * Everything personal lives here: names, photos, and every word in both
 * languages. Edit this file to personalise the experience.
 *
 * - `profile`: things that don't change with the language.
 * - `copy.fr` / `copy.en`: all the text, French first (French is the default).
 */

export const profile = {
  /** Her full name, shown on the first screen. */
  fullName: "Mioraniaina ANDRIAFENOHANITR",
  firstName: "Miora",
  otherName: "Chloé",
  petName: "Ma",
  /** Your name, as you sign. */
  from: "Andino",
  age: 24,

  /**
   * Optional: lock the surprise until a moment, shown as a countdown on the
   * first screen. ISO string with timezone, e.g. "2026-12-12T00:00:00+03:00"
   * (Madagascar) or "2026-12-12T00:00:00+01:00" (France). Leave null to keep
   * it open. You can always bypass the lock with ?preview at the end of the URL.
   */
  unlockAt: null as string | null,

  /** Colours of the four gift boxes (box + ribbon), same order as the coupons. */
  giftColors: [
    { box: "#7b3fe4", ribbon: "#ff8fc7" },
    { box: "#d8458a", ribbon: "#ffd27a" },
    { box: "#5b2bbf", ribbon: "#e7dcff" },
    { box: "#ef6aa8", ribbon: "#ffffff" },
  ],

  /**
   * 20 photos. Replace the files in /public/photos (01.jpg … 20.jpg) with real
   * ones — portrait 4:5 looks best. Captions are in `copy.*.gallery.captions`.
   */
  photos: Array.from({ length: 20 }, (_, i) => `/photos/${String(i + 1).padStart(2, "0")}.jpg`),
};

export type Locale = "fr" | "en";
export const DEFAULT_LOCALE: Locale = "fr";
export const LOCALES: { id: Locale; tag: string; label: string; name: string }[] = [
  { id: "fr", tag: "fr-FR", label: "FR", name: "Français" },
  { id: "en", tag: "en-US", label: "EN", name: "English" },
];

const fr = {
  ui: {
    progress: (n: number, t: number) => `Partie ${n} sur ${t}`,
    soundOn: "Activer le son",
    soundOff: "Couper le son",
    fullscreen: "Plein écran",
    exitFullscreen: "Quitter le plein écran",
    backToFullscreen: "Retour plein écran",
    language: "Langue",
  },

  gate: {
    title: "Ma, celle-ci est pour toi.",
    hint: "À ouvrir avec le son, en plein écran.",
    locked: "Elle s'ouvre le 12 décembre. Reviens quand le compteur arrive à zéro.",
    units: ["jours", "heures", "min", "sec"],
    button: "Ouvrir ta surprise",
    forLabel: "pour",
  },

  gift: {
    title: "Un colis est arrivé pour toi",
    hint: "Attention, c'est fragile. Surtout parce qu'il est rempli d'amour.",
    tag: "Pour toi, Ma",
    button: "Le déballer",
    next: "Ouvrir la suite",
  },

  reveal: {
    lines: ["Psst… Ma.", "Aujourd'hui, c'est le 12 décembre,", "et la plus belle fille que je connaisse fête ses"],
    after: "ans… et toujours plus belle.",
    button: "Continuer",
  },

  hero: {
    before: "Joyeux anniversaire,",
    names: ["Miora pour tout le monde.", "Chloé pour certains.", "Ma, pour moi."],
    button: "D'abord le gâteau, évidemment",
  },

  cake: {
    title: "Fais un vœu",
    hint: "Ferme les yeux, fais un grand vœu, puis souffle les bougies.",
    orTap: "ou touche les bougies pour souffler",
    micButton: "Souffler dans le micro",
    micListening: "Je t'écoute… souffle !",
    micError: "Le micro n'est pas disponible ici. Touche plutôt les bougies.",
    aria: "Gâteau d'anniversaire avec des bougies",
    doneTitle: "Vœu envoyé.",
    doneHint: "J'espère qu'il est grand. Je t'aiderai à le réaliser.",
    button: "Ce n'est pas fini",
  },

  balloons: {
    title: "Éclate les ballons",
    hint: "Six raisons pour lesquelles je t'aime s'y cachent. Un ballon à la fois.",
    reasons: [
      "Tu rends les jours ordinaires aussi doux qu'un week-end.",
      "Ton rire. Le vrai, celui que tu essaies de cacher.",
      "Tu es gentille même quand personne ne regarde.",
      "Tu crois en moi plus fort que moi.",
      "La maison n'est plus un endroit. C'est toi.",
      "Tu as dit oui. Je n'en reviens toujours pas.",
    ],
    tap: "Touche un ballon",
    pop: (n: number) => `Éclater le ballon ${n}`,
    reasonLabel: (n: number, t: number) => `Raison ${n} sur ${t}`,
    more: "…et mille autres.",
    button: "Ouvrir tes cadeaux",
  },

  gifts: {
    title: "Quatre cadeaux, rien que pour toi",
    hint: "Touche une boîte pour l'ouvrir. Chaque bon est valable pour toujours.",
    items: [
      { title: "Une journée où tu décides de tout", note: "Les plans, les repas, les films. Moi, je dis oui." },
      { title: "Petit-déjeuner au lit", note: "Préparé avec plus d'amour que de talent." },
      { title: "Un dîner en amoureux, au choix", note: "Où tu veux. C'est moi qui invite." },
      { title: "Câlins illimités", note: "Sans date d'expiration. Sans limite par jour." },
    ],
    couponLabel: (n: number) => `Bon d'amour n° ${n}`,
    couponFooter: "Valable à tout moment. Signé, Andino.",
    stamp: "valable pour toujours",
    giftLabel: (n: number) => `cadeau ${n}`,
    openedLabel: "ouvert",
    openAria: (n: number) => `Ouvrir le cadeau ${n}`,
    viewAria: (n: number, title: string) => `Revoir le cadeau ${n} : ${title}`,
    count: (o: number, t: number) => `${o} sur ${t} ouverts`,
    close: "Je le garde",
    button: "Voir nos photos",
  },

  gallery: {
    title: "Nous, jusqu'ici",
    hint: "Fais défiler. Touche deux fois une photo que tu aimes.",
    captions: [
      "La toute première",
      "Ce sourire, encore",
      "Les dimanches matin",
      "Toi, en plein fou rire",
      "Notre endroit préféré",
      "Le voyage dont on parle encore",
      "L'heure dorée",
      "Le dîner qui a duré des heures",
      "Le moment où j'ai su",
      "Grimaces uniquement",
      "Plans de jour de pluie",
      "Ton anniversaire l'an dernier",
      "On danse mal, ensemble",
      "Le jour où tu as dit oui",
      "Après-midi paresseux",
      "Les lumières de la ville",
      "Du violet partout",
      "Ma vue préférée",
      "Juste comme ça",
      "À toutes les prochaines",
    ],
    prev: "Photo précédente",
    next: "Photo suivante",
    play: "Lancer le diaporama",
    pause: "Mettre en pause",
    photoAria: (n: number, c: string) => `Photo ${n} : ${c}`,
    button: "Une dernière chose",
  },

  letter: {
    title: "Avant que ça se termine, Ma…",
    hint: "Une lettre t'attend à l'intérieur. Ouvre-la quand tu es prête.",
    seal: "M",
    greeting: "Mamour,",
    paragraphs: [
      "Vingt-quatre ans. J'ai cherché des mots assez grands pour toi, et ils sortaient toujours trop petits, alors voici les plus simples.",
      "Merci de me choisir chaque jour, même les jours difficiles. Merci pour ta patience, ton rire, et ta façon de transformer n'importe quelle pièce en maison.",
      "Cette année, j'espère que tu auras tout ce que tu souhaites en silence, et que tu me laisseras t'aider pour tout ça. J'ai hâte de t'appeler ma femme.",
      "Joyeux anniversaire, Ma. Je t'aime plus que ce petit site ne peut en contenir.",
    ],
    signature: "À toi, pour toujours — Andino",
    open: "Ouvrir la lettre",
    skip: "Tout afficher",
    button: "Continuer",
  },

  finale: {
    before: "Joyeux anniversaire,",
    name: "Ma",
    subtitle: "Vingt-quatre ans te vont à merveille.",
    couponsLabel: "Tes cadeaux",
    kiss: "Envoyer un bisou",
    kissed: (n: number) => (n === 1 ? "Bisou reçu. Je t'en renvoie un." : `${n} bisous reçus. Je t'en dois ${n} en vrai.`),
    replay: "Revoir depuis le début",
    footer: "Fait avec amour par Andino, pour le 12 décembre 2026",
  },
};

export type Copy = typeof fr;

const en: Copy = {
  ui: {
    progress: (n, t) => `Part ${n} of ${t}`,
    soundOn: "Turn sound on",
    soundOff: "Turn sound off",
    fullscreen: "Full screen",
    exitFullscreen: "Exit full screen",
    backToFullscreen: "Back to full screen",
    language: "Language",
  },

  gate: {
    title: "Ma, this one is for you.",
    hint: "Best with the sound on, in full screen.",
    locked: "It opens on 12 December. Come back when the clock hits zero.",
    units: ["days", "hours", "min", "sec"],
    button: "Open your surprise",
    forLabel: "for",
  },

  gift: {
    title: "Something arrived for you",
    hint: "Careful, it's fragile. Mostly because it's full of love.",
    tag: "To my Ma",
    button: "Unwrap it",
    next: "Open the next part",
  },

  reveal: {
    lines: ["Psst… Ma.", "Today is 12 December,", "and the most beautiful girl I know is turning"],
    after: "and somehow even more beautiful.",
    button: "Keep going",
  },

  hero: {
    before: "Happy birthday,",
    names: ["Miora to most.", "Chloé to some.", "Ma, to me."],
    button: "Cake first, obviously",
  },

  cake: {
    title: "Make a wish",
    hint: "Close your eyes, wish for something big, then blow out the candles.",
    orTap: "or tap the candles to blow",
    micButton: "Blow into the mic",
    micListening: "Listening… blow now",
    micError: "The microphone isn't available here. Tap the candles instead.",
    aria: "Birthday cake with candles",
    doneTitle: "Wish sent.",
    doneHint: "I hope it's a big one. I'll help make it happen.",
    button: "There's more",
  },

  balloons: {
    title: "Pop the balloons",
    hint: "Six reasons I love you are hiding inside. One pop at a time.",
    reasons: [
      "You make ordinary days feel like weekends.",
      "Your laugh. The real one, the one you try to hide.",
      "You're kind even when nobody is watching.",
      "You believe in me louder than I do.",
      "Home stopped being a place. It's you now.",
      "You said yes. I still can't get over it.",
    ],
    tap: "Tap a balloon",
    pop: (n) => `Pop balloon ${n}`,
    reasonLabel: (n, t) => `Reason ${n} of ${t}`,
    more: "…and a thousand more.",
    button: "Open your gifts",
  },

  gifts: {
    title: "Four gifts, all yours",
    hint: "Tap a box to open it. Every coupon is valid forever.",
    items: [
      { title: "A day where you decide everything", note: "Plans, food, films. I just say yes." },
      { title: "Breakfast in bed", note: "Cooked with more love than skill." },
      { title: "One date night, your pick", note: "Anywhere you want. My treat." },
      { title: "Unlimited hugs", note: "No expiry date. No limit per day." },
    ],
    couponLabel: (n) => `Love coupon no. ${n}`,
    couponFooter: "Redeemable anytime. Signed, Andino.",
    stamp: "valid forever",
    giftLabel: (n) => `gift ${n}`,
    openedLabel: "opened",
    openAria: (n) => `Open gift ${n}`,
    viewAria: (n, title) => `Look at gift ${n}: ${title}`,
    count: (o, t) => `${o} of ${t} opened`,
    close: "Keep it",
    button: "See our photos",
  },

  gallery: {
    title: "Us, so far",
    hint: "Swipe through. Double-tap a photo you love.",
    captions: [
      "The very first one",
      "That smile, again",
      "Sunday mornings",
      "You, mid-laugh",
      "Our favourite place",
      "The trip we still talk about",
      "Golden hour, golden you",
      "Dinner that went on for hours",
      "When I knew",
      "Silly faces only",
      "Rainy day plans",
      "Your birthday last year",
      "Dancing badly together",
      "The day you said yes",
      "Lazy afternoons",
      "City lights",
      "Purple everything",
      "My favourite view",
      "Just because",
      "To many more",
    ],
    prev: "Previous photo",
    next: "Next photo",
    play: "Play slideshow",
    pause: "Pause slideshow",
    photoAria: (n, c) => `Photo ${n}: ${c}`,
    button: "One last thing",
  },

  letter: {
    title: "Before this ends, Ma…",
    hint: "A letter is waiting inside. Open it when you're ready.",
    seal: "M",
    greeting: "Mamour,",
    paragraphs: [
      "Twenty-four. I kept looking for words big enough for you, and they kept coming out small, so here are the simple ones.",
      "Thank you for choosing me, every day, even on the hard ones. Thank you for your patience, your laugh, and the way you turn any room into home.",
      "This year I hope you get everything you've been quietly wishing for, and I hope you let me help with all of it. I can't wait to call you my wife.",
      "Happy birthday, Ma. I love you more than this little website can hold.",
    ],
    signature: "Yours, always — Andino",
    open: "Open the letter",
    skip: "Show all",
    button: "Keep going",
  },

  finale: {
    before: "Happy birthday,",
    name: "Ma",
    subtitle: "Twenty-four looks beautiful on you.",
    couponsLabel: "Your gifts",
    kiss: "Send a kiss",
    kissed: (n) => (n === 1 ? "Kiss received. Sending one back." : `${n} kisses received. I owe you ${n} in person.`),
    replay: "Watch it again",
    footer: "Made with love by Andino, for 12 December 2026",
  },
};

export const copy: Record<Locale, Copy> = { fr, en };
