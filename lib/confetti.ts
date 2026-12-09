import confetti from "canvas-confetti";

export const PALETTE = ["#6a33d6", "#a56bff", "#c9b6ff", "#ff8fc7", "#d93d83", "#f2b544", "#ef6aa8"];
const PURPLES = ["#5b2bbf", "#6a33d6", "#a56bff", "#c9b6ff", "#b893ef"];

let heart: confetti.Shape | null = null;
function heartShape() {
  if (typeof window === "undefined") return null;
  if (!heart) {
    try {
      heart = confetti.shapeFromPath({
        path: "M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 5 6.4 5c2 0 3.4 1.1 4.1 2.3h3C14.2 6.1 15.6 5 17.6 5 21 5 23.1 8.4 21.6 11.8 19.5 16.4 12 21 12 21z",
      });
    } catch {
      heart = null;
    }
  }
  return heart;
}

const reduced = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** A big celebratory double cannon from the bottom corners. */
export function cannons() {
  if (reduced()) return burst(0.5, 0.6, 60);
  const base = { particleCount: 90, spread: 60, startVelocity: 62, ticks: 260, colors: PALETTE, zIndex: 60 };
  confetti({ ...base, angle: 60, origin: { x: 0, y: 0.95 } });
  confetti({ ...base, angle: 120, origin: { x: 1, y: 0.95 } });
  const h = heartShape();
  if (h) {
    setTimeout(() => {
      confetti({ ...base, particleCount: 26, angle: 70, scalar: 1.6, shapes: [h], colors: ["#ff8fc7", "#f25c9a", "#a56bff"], origin: { x: 0.1, y: 1 } });
      confetti({ ...base, particleCount: 26, angle: 110, scalar: 1.6, shapes: [h], colors: ["#ff8fc7", "#f25c9a", "#a56bff"], origin: { x: 0.9, y: 1 } });
    }, 220);
  }
}

/** A round burst at a point (0–1 coordinates). */
export function burst(x = 0.5, y = 0.5, count = 80, colors = PALETTE) {
  confetti({
    particleCount: reduced() ? Math.min(30, count) : count,
    spread: 360,
    startVelocity: 28,
    gravity: 0.7,
    ticks: 160,
    scalar: 0.9,
    origin: { x, y },
    colors,
    zIndex: 60,
  });
}

/** Hearts floating out from a point. */
export function hearts(x = 0.5, y = 0.6, count = 24) {
  const h = heartShape();
  confetti({
    particleCount: count,
    spread: 100,
    startVelocity: 34,
    gravity: 0.45,
    ticks: 220,
    scalar: 2.1,
    drift: 0,
    origin: { x, y },
    shapes: h ? [h] : ["circle"],
    colors: ["#ff8fc7", "#d93d83", "#b893ef", "#a56bff"],
    zIndex: 60,
  });
}

/** Gentle purple snowfall of confetti for a few seconds. */
export function drizzle(ms = 3500) {
  if (reduced()) return;
  const end = Date.now() + ms;
  const frame = () => {
    confetti({
      particleCount: 3,
      startVelocity: 0,
      ticks: 320,
      gravity: 0.5,
      origin: { x: Math.random(), y: -0.05 },
      colors: PURPLES.concat(["#ff8fc7"]),
      scalar: 0.8,
      drift: Math.random() - 0.5,
      zIndex: 60,
    });
    if (Date.now() < end) requestAnimationFrame(frame);
  };
  frame();
}

/** Fireworks: random bursts in the upper half for a while. Returns a stop fn. */
export function fireworks(ms = 6000) {
  const end = Date.now() + ms;
  let stopped = false;
  const fire = () => {
    if (stopped || Date.now() > end) return;
    const x = 0.15 + Math.random() * 0.7;
    const y = 0.15 + Math.random() * 0.3;
    const set = Math.random() < 0.5 ? PURPLES : ["#ff8fc7", "#d93d83", "#f2b544", "#ef6aa8"];
    confetti({
      particleCount: reduced() ? 25 : 70,
      spread: 360,
      startVelocity: 24,
      gravity: 0.55,
      decay: 0.92,
      ticks: 140,
      scalar: 0.75,
      origin: { x, y },
      colors: set,
      zIndex: 5,
    });
    setTimeout(fire, 450 + Math.random() * 600);
  };
  fire();
  return () => {
    stopped = true;
  };
}
