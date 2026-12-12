"use client";

import { useEffect, useRef } from "react";

/** A trail of tiny stars following the pointer, and a ring on every tap. */
export default function CursorSparkles() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    type S = { x: number; y: number; vx: number; vy: number; life: number; size: number; c: string };
    type R = { x: number; y: number; life: number };
    let sparks: S[] = [];
    let rings: R[] = [];
    let raf = 0;
    let running = false;
    let last = 0;
    // Only animate while there is something to draw (phones would otherwise
    // redraw an empty full-screen canvas 60 times a second).
    const wake = () => {
      if (!running) {
        running = true;
        raf = requestAnimationFrame(loop);
      }
    };
    const colors = ["#a56bff", "#ff8fc7", "#f2b544", "#d93d83", "#7a43e6"];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = innerWidth * dpr;
      canvas.height = innerHeight * dpr;
      canvas.style.width = innerWidth + "px";
      canvas.style.height = innerHeight + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const star = (x: number, y: number, s: number) => {
      ctx.beginPath();
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2;
        ctx.lineTo(x + Math.cos(a) * s, y + Math.sin(a) * s);
        ctx.lineTo(x + Math.cos(a + Math.PI / 4) * s * 0.3, y + Math.sin(a + Math.PI / 4) * s * 0.3);
      }
      ctx.closePath();
      ctx.fill();
    };

    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const now = performance.now();
      if (now - last < 24) return;
      last = now;
      sparks.push({
        x: e.clientX,
        y: e.clientY,
        vx: (Math.random() - 0.5) * 0.8,
        vy: Math.random() * 0.6 + 0.2,
        life: 1,
        size: Math.random() * 4 + 2.5,
        c: colors[(Math.random() * colors.length) | 0],
      });
      wake();
    };
    const down = (e: PointerEvent) => {
      rings.push({ x: e.clientX, y: e.clientY, life: 1 });
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        sparks.push({ x: e.clientX, y: e.clientY, vx: Math.cos(a) * 2, vy: Math.sin(a) * 2, life: 1, size: 3, c: colors[i % colors.length] });
      }
      wake();
    };

    const loop = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      sparks = sparks.filter((s) => s.life > 0);
      for (const s of sparks) {
        s.x += s.vx;
        s.y += s.vy;
        s.vx *= 0.96;
        s.vy *= 0.96;
        s.life -= 0.025;
        ctx.globalAlpha = Math.max(0, s.life);
        ctx.fillStyle = s.c;
        ctx.shadowColor = s.c;
        ctx.shadowBlur = 4;
        star(s.x, s.y, s.size * s.life);
      }
      ctx.shadowBlur = 0;
      rings = rings.filter((r) => r.life > 0);
      for (const r of rings) {
        r.life -= 0.04;
        ctx.globalAlpha = Math.max(0, r.life) * 0.7;
        ctx.strokeStyle = "#d93d83";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(r.x, r.y, (1 - r.life) * 34 + 4, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      if (sparks.length || rings.length) raf = requestAnimationFrame(loop);
      else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        running = false;
      }
    };

    resize();
    addEventListener("resize", resize);
    addEventListener("pointermove", move, { passive: true });
    addEventListener("pointerdown", down, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("resize", resize);
      removeEventListener("pointermove", move);
      removeEventListener("pointerdown", down);
    };
  }, []);

  return <canvas ref={ref} className="pointer-events-none fixed inset-0 z-[70]" aria-hidden />;
}
