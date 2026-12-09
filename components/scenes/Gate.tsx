"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { birthday } from "@/content/birthday";
import { ease } from "../ui/Bits";

function useCountdown(target: string | null) {
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    if (!target) return;
    if (new URLSearchParams(window.location.search).has("preview")) return;
    const t = new Date(target).getTime();
    const tick = () => setLeft(Math.max(0, t - Date.now()));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [target]);
  return left;
}

export default function Gate({ onStart }: { onStart: () => void }) {
  const left = useCountdown(birthday.unlockAt);
  const locked = left !== null && left > 0;
  const d = left ? Math.floor(left / 86400000) : 0;
  const h = left ? Math.floor((left / 3600000) % 24) : 0;
  const m = left ? Math.floor((left / 60000) % 60) : 0;
  const s = left ? Math.floor((left / 1000) % 60) : 0;

  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-10 px-6 text-center">
      {/* Breathing orb */}
      <div className="relative grid h-44 w-44 place-items-center sm:h-52 sm:w-52">
        {[0, 1, 2].map((i) => (
          <motion.span
            key={i}
            className="absolute inset-0 rounded-full"
            style={{ border: "1px solid rgba(201,182,255,0.45)" }}
            animate={{ scale: [0.6, 1.35], opacity: [0.8, 0] }}
            transition={{ duration: 3.6, repeat: Infinity, delay: i * 1.2, ease: "easeOut" }}
          />
        ))}
        <motion.div
          className="relative grid h-28 w-28 place-items-center rounded-full sm:h-32 sm:w-32"
          style={{
            background: "radial-gradient(circle at 35% 30%, #fbe6ff 0%, #c9b6ff 30%, #7b3fe4 70%, #4c2a9a 100%)",
            boxShadow: "0 0 60px 10px rgba(165,107,255,0.55), 0 0 120px 30px rgba(255,143,199,0.25)",
          }}
          animate={{ scale: [1, 1.06, 1] }}
          transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
        >
          <span className="display text-6xl italic text-white/95 sm:text-7xl" style={{ textShadow: "0 2px 18px rgba(76,42,154,0.7)" }}>
            M
          </span>
        </motion.div>
      </div>

      <div className="flex flex-col items-center gap-4">
        <motion.h1
          className="title"
          initial={{ opacity: 0, y: 14, filter: "blur(8px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ delay: 0.3, duration: 1, ease }}
        >
          {birthday.gate.title}
        </motion.h1>
        <motion.p className="hint" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.9, duration: 0.8 }}>
          {locked ? `It opens on ${birthday.dateLabel}. Come back when the clock hits zero.` : birthday.gate.hint}
        </motion.p>
      </div>

      {locked && (
        <div className="flex gap-3" role="timer" aria-label="Time left before the surprise opens">
          {[
            [d, "days"],
            [h, "hours"],
            [m, "min"],
            [s, "sec"],
          ].map(([v, l]) => (
            <div key={l as string} className="flex w-16 flex-col items-center rounded-2xl border border-lavender/25 bg-night-2/50 py-3 backdrop-blur">
              <span className="display text-3xl tabular-nums">{String(v).padStart(2, "0")}</span>
              <span className="mt-1 text-xs text-lavender/80">{l}</span>
            </div>
          ))}
        </div>
      )}

      <motion.button
        type="button"
        className="btn"
        disabled={locked}
        onClick={onStart}
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.3, duration: 0.7, ease }}
      >
        {birthday.gate.button}
        <span aria-hidden style={{ color: "#f25c9a" }}>♥</span>
      </motion.button>

      <motion.p
        className="hand absolute text-xl text-lavender/70"
        style={{ bottom: "max(1.5rem, env(safe-area-inset-bottom))" }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.8, duration: 1 }}
      >
        for {birthday.fullName}
      </motion.p>
    </div>
  );
}
