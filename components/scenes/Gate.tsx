"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { profile } from "@/content/birthday";
import { useT } from "@/lib/i18n";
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
  const t = useT();
  const left = useCountdown(profile.unlockAt);
  const locked = left !== null && left > 0;
  const parts = left
    ? [Math.floor(left / 86400000), Math.floor((left / 3600000) % 24), Math.floor((left / 60000) % 60), Math.floor((left / 1000) % 60)]
    : [0, 0, 0, 0];

  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-10 px-6 text-center">
      {/* Breathing orb */}
      <div className="relative grid h-44 w-44 place-items-center sm:h-52 sm:w-52">
        {[0, 1, 2].map((i) => (
          <motion.span
            key={i}
            className="absolute inset-0 rounded-full"
            style={{ border: "1.5px solid rgba(106,51,214,0.28)" }}
            animate={{ scale: [0.6, 1.35], opacity: [0.9, 0] }}
            transition={{ duration: 3.6, repeat: Infinity, delay: i * 1.2, ease: "easeOut" }}
          />
        ))}
        <motion.div
          className="relative grid h-28 w-28 place-items-center rounded-full sm:h-32 sm:w-32"
          style={{
            background: "radial-gradient(circle at 35% 30%, #fbe6ff 0%, #c9b6ff 28%, #7a43e6 68%, #4a1fa8 100%)",
            boxShadow: "0 18px 40px -10px rgba(106,51,214,0.55), 0 0 70px 10px rgba(255,156,203,0.35)",
          }}
          animate={{ scale: [1, 1.06, 1] }}
          transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
        >
          <span className="display text-6xl italic text-white sm:text-7xl" style={{ textShadow: "0 2px 18px rgba(74,31,168,0.6)" }}>
            M
          </span>
        </motion.div>
      </div>

      <div className="flex flex-col items-center gap-4">
        <motion.h1
          key={t.gate.title}
          className="title"
          initial={{ opacity: 0, y: 14, filter: "blur(8px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ delay: 0.3, duration: 1, ease }}
        >
          {t.gate.title}
        </motion.h1>
        <motion.p className="hint" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.9, duration: 0.8 }}>
          {locked ? t.gate.locked : t.gate.hint}
        </motion.p>
      </div>

      {locked && (
        <div className="flex gap-3" role="timer">
          {parts.map((v, i) => (
            <div key={i} className="paper flex w-16 flex-col items-center rounded-2xl py-3">
              <span className="display text-3xl tabular-nums text-amethyst">{String(v).padStart(2, "0")}</span>
              <span className="mt-1 text-xs text-ink-soft">{t.gate.units[i]}</span>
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
        {t.gate.button}
        <span aria-hidden className="heart">♥</span>
      </motion.button>

      <motion.p
        className="hand absolute text-xl text-ink-soft"
        style={{ bottom: "max(1.5rem, env(safe-area-inset-bottom))" }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.8, duration: 1 }}
      >
        {t.gate.forLabel} {profile.fullName}
      </motion.p>
    </div>
  );
}
