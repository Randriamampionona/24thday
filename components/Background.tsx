"use client";

import { useEffect, useRef } from "react";
import { motion } from "motion/react";

/** Per-scene aurora moods: [x%, y%, color] for three blobs. */
const MOODS: [number, number, string][][] = [
  [[20, 18, "#eadcff"], [82, 70, "#ffd3e6"], [50, 112, "#f3e6ff"]], // gate
  [[28, 28, "#e6d6ff"], [78, 62, "#ffcfe3"], [40, 104, "#fde3ee"]], // gift
  [[62, 22, "#efe2ff"], [18, 74, "#e2d0ff"], [86, 88, "#ffd6e8"]], // reveal
  [[24, 30, "#ffd0e4"], [76, 34, "#e6d6ff"], [50, 98, "#f6e8ff"]], // hero
  [[50, 14, "#ffe6c9"], [18, 80, "#ead9ff"], [86, 70, "#ffd3e6"]], // cake (warm candle glow)
  [[72, 24, "#e6d6ff"], [18, 52, "#ffcfe3"], [60, 104, "#f3e6ff"]], // balloons
  [[30, 18, "#ffd0e4"], [76, 64, "#e4d3ff"], [40, 104, "#fde3ee"]], // gifts
  [[50, 8, "#ece0ff"], [14, 70, "#e6d6ff"], [90, 80, "#ffd6e8"]], // gallery
  [[40, 28, "#e9dbff"], [82, 42, "#ffd3e6"], [30, 100, "#f6e9ff"]], // letter
  [[50, 26, "#e6d6ff"], [14, 62, "#ffcfe3"], [86, 60, "#efe0ff"]], // finale
];

type P = { x: number; y: number; r: number; vx: number; vy: number; a: number; t: number; kind: 0 | 1 | 2; hue: string; rot: number; vr: number };

export default function Background({ scene }: { scene: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mood = MOODS[Math.min(scene, MOODS.length - 1)];

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    let w = 0,
      h = 0,
      dpr = 1,
      raf = 0;
    let parts: P[] = [];
    const colors = ["#f59cc6", "#c4a5f5", "#a56bff", "#ec6aa6", "#d9c3fb"];

    const resize = () => {
      // Phones: 1.5x is plenty for soft particles and halves the pixels to clear every frame.
      dpr = Math.min(window.devicePixelRatio || 1, coarse ? 1.5 : 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = w + "px";
      canvas.style.height = h + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const area = w * h;
      const stars = Math.round(area / 5200);
      const floaters = Math.round(Math.min(26, area / 42000));
      parts = [];
      for (let i = 0; i < stars; i++) {
        parts.push({ x: Math.random() * w, y: Math.random() * h, r: Math.random() * 1.2 + 0.2, vx: 0, vy: -0.02 - Math.random() * 0.05, a: Math.random(), t: Math.random() * 6.28, kind: 0, hue: "#fff", rot: 0, vr: 0 });
      }
      for (let i = 0; i < floaters; i++) {
        parts.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: 4 + Math.random() * 7,
          vx: (Math.random() - 0.5) * 0.15,
          vy: -0.12 - Math.random() * 0.28,
          a: 0.28 + Math.random() * 0.32,
          t: Math.random() * 6.28,
          kind: Math.random() < 0.55 ? 1 : 2,
          hue: colors[i % colors.length],
          rot: Math.random() * 6.28,
          vr: (Math.random() - 0.5) * 0.01,
        });
      }
    };

    const heart = (x: number, y: number, s: number, rot: number) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot * 0.3);
      ctx.scale(s / 12, s / 12);
      ctx.beginPath();
      ctx.moveTo(0, 6);
      ctx.bezierCurveTo(-12, -2, -6, -12, 0, -5);
      ctx.bezierCurveTo(6, -12, 12, -2, 0, 6);
      ctx.fill();
      ctx.restore();
    };
    const petal = (x: number, y: number, s: number, rot: number) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.beginPath();
      ctx.ellipse(0, 0, s * 0.55, s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      for (const p of parts) {
        p.t += 0.02;
        if (!reduced) {
          p.x += p.vx + (p.kind ? Math.sin(p.t * 0.6) * 0.25 : 0);
          p.y += p.vy;
          p.rot += p.vr;
        }
        if (p.y < -20) {
          p.y = h + 20;
          p.x = Math.random() * w;
        }
        if (p.x < -20) p.x = w + 20;
        if (p.x > w + 20) p.x = -20;
        if (p.kind === 0) {
          const tw = 0.35 + 0.65 * Math.abs(Math.sin(p.t * 0.7 + p.a * 6));
          ctx.globalAlpha = tw * 0.55;
          ctx.fillStyle = p.r > 0.9 ? "#e08cbc" : "#b893ef";
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.globalAlpha = p.a;
          ctx.fillStyle = p.hue;
          if (p.kind === 1) heart(p.x, p.y, p.r, p.rot);
          else petal(p.x, p.y, p.r * 0.7, p.rot);
        }
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(draw);
    };

    resize();
    draw();
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <div className="absolute inset-0 overflow-hidden" aria-hidden>
      <div className="absolute inset-0" style={{ background: "radial-gradient(120% 90% at 50% 0%, #fffafc 0%, #fff6f9 55%, #fdecf3 100%)" }} />
      {/* Soft pastel glows. Drawn as masked gradients moved with transforms (no CSS blur),
          so phones only composite them instead of re-blurring huge layers every frame. */}
      <div className="aurora">
        {mood.map(([x, y, c], i) => (
          <motion.div
            key={i}
            initial={false}
            animate={{ x: `${1.4 * x - 20}vw`, y: `${1.4 * y - 20}vh`, backgroundColor: c }}
            transition={{ duration: 2.4, ease: [0.22, 1, 0.36, 1] }}
          />
        ))}
      </div>
      <canvas ref={canvasRef} className="absolute inset-0" />
      <div className="grain" />
      <div className="vignette" />
    </div>
  );
}
