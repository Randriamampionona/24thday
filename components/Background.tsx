"use client";

import { useEffect, useRef } from "react";
import { motion } from "motion/react";

/** Per-scene aurora moods: [x%, y%, color] for three blobs. */
const MOODS: [number, number, string][][] = [
  [[20, 20, "#5b2bbf"], [80, 70, "#a0306f"], [50, 110, "#3b1a7a"]], // gate
  [[30, 30, "#7b3fe4"], [75, 60, "#c04f9c"], [40, 100, "#2a1250"]], // gift
  [[60, 25, "#4c2a9a"], [20, 75, "#7b3fe4"], [85, 90, "#a0306f"]], // reveal
  [[25, 30, "#a0306f"], [75, 35, "#7b3fe4"], [50, 95, "#4c2a9a"]], // hero
  [[50, 15, "#8a4a2a"], [20, 80, "#5b2bbf"], [85, 70, "#a0306f"]], // cake (warm candle glow)
  [[70, 25, "#7b3fe4"], [20, 50, "#c04f9c"], [60, 100, "#2a1250"]], // balloons
  [[30, 20, "#c04f9c"], [75, 65, "#5b2bbf"], [40, 100, "#7b3fe4"]], // gifts
  [[50, 10, "#4c2a9a"], [15, 70, "#7b3fe4"], [90, 80, "#a0306f"]], // gallery
  [[40, 30, "#5b2bbf"], [80, 40, "#a0306f"], [30, 100, "#3b1a7a"]], // letter
  [[50, 30, "#7b3fe4"], [15, 60, "#c04f9c"], [85, 60, "#a56bff"]], // finale
];

type P = { x: number; y: number; r: number; vx: number; vy: number; a: number; t: number; kind: 0 | 1 | 2; hue: string; rot: number; vr: number };

export default function Background({ scene }: { scene: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mood = MOODS[Math.min(scene, MOODS.length - 1)];

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0,
      h = 0,
      dpr = 1,
      raf = 0;
    let parts: P[] = [];
    const colors = ["#ff8fc7", "#c9b6ff", "#a56bff", "#f25c9a", "#e7dcff"];

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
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
          a: 0.25 + Math.random() * 0.35,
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
          ctx.globalAlpha = tw * 0.8;
          ctx.fillStyle = "#f3eaff";
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.globalAlpha = p.a;
          ctx.fillStyle = p.hue;
          ctx.shadowColor = p.hue;
          ctx.shadowBlur = 10;
          if (p.kind === 1) heart(p.x, p.y, p.r, p.rot);
          else petal(p.x, p.y, p.r * 0.7, p.rot);
          ctx.shadowBlur = 0;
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
      <div className="absolute inset-0" style={{ background: "radial-gradient(120% 90% at 50% 0%, #2a1250 0%, #1a0b2e 55%, #12071f 100%)" }} />
      <div className="aurora">
        {mood.map(([x, y, c], i) => (
          <motion.div
            key={i}
            initial={false}
            animate={{ left: `${x}%`, top: `${y}%`, backgroundColor: c }}
            transition={{ duration: 2.4, ease: [0.22, 1, 0.36, 1] }}
            style={{
              width: "55vmax",
              height: "55vmax",
              marginLeft: "-27.5vmax",
              marginTop: "-27.5vmax",
              opacity: 0.55,
            }}
          />
        ))}
      </div>
      <canvas ref={canvasRef} className="absolute inset-0" />
      <div className="grain" />
      <div className="vignette" />
    </div>
  );
}
