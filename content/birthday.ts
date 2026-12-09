/**
 * Everything personal lives here: names, words, reasons, gifts, photos, letter.
 * Edit this file to personalise the experience — no other file needs touching.
 */

export const birthday = {
  /** Her full name, shown on the gift tag. */
  fullName: "Mioraniaina ANDRIAFENOHANITR",
  /** What most people call her. */
  firstName: "Miora",
  /** Her other name. */
  otherName: "Chloé",
  /** Your pet name for her. */
  petName: "Ma",
  /** What "Ma" is short for (shown in the letter sign-off area). */
  petNameLong: "Mamour",
  /** Your name, as you sign. */
  from: "Andino",
  /** The age she is turning. */
  age: 24,
  /** Pretty date shown in the experience. */
  dateLabel: "12 December",

  /**
   * Optional: lock the surprise until a moment, shown as a countdown on the
   * first screen. ISO string with timezone, e.g. "2026-12-12T00:00:00+03:00"
   * (Madagascar) or "2026-12-12T00:00:00+01:00" (France). Leave null to keep
   * it open. You can always bypass the lock with ?preview at the end of the URL.
   */
  unlockAt: null as string | null,

  gate: {
    title: "Ma, this one is for you.",
    hint: "Best with the sound on, in full screen.",
    button: "Open your surprise",
  },

  gift: {
    title: "Something arrived for you",
    hint: "Careful, it's fragile. Mostly because it's full of love.",
    button: "Unwrap it",
  },

  reveal: {
    lines: ["Psst… Ma.", "Today is 12 December,", "and the most beautiful girl I know is turning"],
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
    tapHint: "Tap the candles to blow",
    micButton: "Blow into the mic",
    micListening: "Listening… blow now",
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
    button: "Open your gifts",
  },

  gifts: {
    title: "Four gifts, all yours",
    hint: "Tap a box to open it. Every coupon is valid forever.",
    items: [
      { title: "A day where you decide everything", note: "Plans, food, films. I just say yes.", ribbon: "#ff8fc7", box: "#7b3fe4" },
      { title: "Breakfast in bed", note: "Cooked with more love than skill.", ribbon: "#ffd27a", box: "#c04f9c" },
      { title: "One date night, your pick", note: "Anywhere you want. My treat.", ribbon: "#c9b6ff", box: "#4c2a9a" },
      { title: "Unlimited hugs", note: "No expiry date. No limit per day.", ribbon: "#ffffff", box: "#e25c9a" },
    ],
    couponFooter: "Redeemable anytime. Signed, Andino.",
    close: "Keep it",
    button: "See our photos",
  },

  gallery: {
    title: "Us, so far",
    hint: "Swipe through. Double-tap a photo you love.",
    button: "One last thing",
    /**
     * 20 slides. Replace the files in /public/photos (01.jpg … 20.jpg) with real
     * photos — any size works, portrait 4:5 looks best — and edit the captions.
     */
    slides: [
      { src: "/photos/01.jpg", caption: "The very first one" },
      { src: "/photos/02.jpg", caption: "That smile, again" },
      { src: "/photos/03.jpg", caption: "Sunday mornings" },
      { src: "/photos/04.jpg", caption: "You, mid-laugh" },
      { src: "/photos/05.jpg", caption: "Our favourite place" },
      { src: "/photos/06.jpg", caption: "The trip we still talk about" },
      { src: "/photos/07.jpg", caption: "Golden hour, golden you" },
      { src: "/photos/08.jpg", caption: "Dinner that went on for hours" },
      { src: "/photos/09.jpg", caption: "When I knew" },
      { src: "/photos/10.jpg", caption: "Silly faces only" },
      { src: "/photos/11.jpg", caption: "Rainy day plans" },
      { src: "/photos/12.jpg", caption: "Your birthday last year" },
      { src: "/photos/13.jpg", caption: "Dancing badly together" },
      { src: "/photos/14.jpg", caption: "The day you said yes" },
      { src: "/photos/15.jpg", caption: "Lazy afternoons" },
      { src: "/photos/16.jpg", caption: "City lights" },
      { src: "/photos/17.jpg", caption: "Purple everything" },
      { src: "/photos/18.jpg", caption: "My favourite view" },
      { src: "/photos/19.jpg", caption: "Just because" },
      { src: "/photos/20.jpg", caption: "To many more" },
    ],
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
    /** The big word under it. Defaults to her pet name. */
    name: "Ma",
    subtitle: "Twenty-four looks beautiful on you.",
    couponsLabel: "Your gifts",
    kiss: "Send a kiss",
    replay: "Watch it again",
    footer: "Made with love by Andino, for 12 December 2026",
  },
};

export type Birthday = typeof birthday;
