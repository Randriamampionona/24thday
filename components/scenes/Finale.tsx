"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { profile } from "@/content/birthday";
import { useT } from "@/lib/i18n";
import Coupon from "../ui/Coupon";
import { SceneFrame, ease } from "../ui/Bits";
import { cannons, fireworks, hearts } from "@/lib/confetti";
import { sound } from "@/lib/sound";

export default function Finale({ opened, onReplay }: { opened: number[]; onReplay: () => void }) {
  const [kisses, setKisses] = useState(0);
  const t = useT();
  const f = t.finale;
  const big = f.name.split("");

  useEffect(() => {
    let stop = () => {};
    const t1 = setTimeout(() => {
      cannons();
      sound.playMelody(100);
      stop = fireworks(9000);
    }, 700);
    // keep the sky alive with a small firework every so often — the "endless" feel
    const loop = setInterval(() => {
      stop = fireworks(1800);
    }, 12000);
    return () => {
      clearTimeout(t1);
      clearInterval(loop);
      stop();
    };
  }, []);

  const kiss = (e: React.MouseEvent) => {
    setKisses((k) => k + 1);
    hearts(e.clientX / innerWidth, e.clientY / innerHeight, 30);
    sound.sparkle();
  };

  return (
    <SceneFrame className="overflow-y-auto">
      <div />
      <div className="flex flex-col items-center px-4 text-center">
        <motion.p
          className="title"
          style={{ fontSize: "clamp(1.7rem, 6vw, 3.2rem)" }}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.9, ease }}
        >
          {f.before}
        </motion.p>
        <h1 className="display relative italic" style={{ fontSize: "clamp(7rem, 34vw, 16rem)", fontWeight: 480 }} aria-label={`${f.before} ${f.name}`}>
          {big.map((c, i) => (
            <motion.span
              key={i}
              className="name-gradient inline-block"
              style={{ paddingInline: "0.04em", filter: "drop-shadow(0 12px 28px rgba(106,51,214,0.28))" }}
              initial={{ y: 120, opacity: 0, rotate: -12, scale: 0.6 }}
              animate={{ y: 0, opacity: 1, rotate: 0, scale: 1 }}
              transition={{ delay: 0.8 + i * 0.14, type: "spring", stiffness: 160, damping: 11 }}
            >
              {c}
            </motion.span>
          ))}
          <motion.span
            aria-hidden
            className="absolute -right-6 top-[18%] text-4xl text-rose-soft sm:-right-10 sm:text-5xl"
            initial={{ scale: 0, rotate: -40 }}
            animate={{ scale: [0, 1.3, 1], rotate: 12 }}
            transition={{ delay: 1.5, duration: 0.6 }}
          >
            ♥
          </motion.span>
        </h1>
        <motion.p
          className="hand text-[clamp(1.8rem,6vw,2.6rem)] font-bold leading-tight text-rose"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.8, duration: 0.9, ease }}
        >
          {f.subtitle}
        </motion.p>

        {opened.length > 0 && (
          <motion.div className="mt-6 flex flex-col items-center gap-2" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2.4 }}>
            <span className="text-sm text-ink-soft">{f.couponsLabel}</span>
            <div className="scroll-thin flex max-w-[94vw] gap-3 overflow-x-auto px-4 pb-2">
              {opened.map((i, k) => {
                const it = { ...t.gifts.items[i], ...profile.giftColors[i % profile.giftColors.length] };
                return (
                  <motion.div
                    key={i}
                    className="shrink-0"
                    initial={{ y: 30, opacity: 0, rotate: 0 }}
                    animate={{ y: 0, opacity: 1, rotate: k % 2 ? 2 : -2 }}
                    transition={{ delay: 2.5 + k * 0.12, type: "spring", stiffness: 140, damping: 14 }}
                  >
                    <Coupon title={it.title} note={it.note} color={it.box} index={i} compact />
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        )}
      </div>

      <div className="flex flex-col items-center gap-4">
        <motion.div className="flex flex-wrap items-center justify-center gap-3" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 2.8, ease }}>
          <button type="button" className="btn" onClick={kiss}>
            {f.kiss}
            <span aria-hidden>💋</span>
          </button>
          <button type="button" className="btn-ghost" onClick={onReplay}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
              <path d="M3 3v5h5" />
            </svg>
            {f.replay}
          </button>
        </motion.div>
        <AnimatePresence>
          {kisses > 0 && (
            <motion.p key={kisses} className="hand text-2xl font-bold text-rose" initial={{ scale: 1.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
              {f.kissed(kisses)}
            </motion.p>
          )}
        </AnimatePresence>
        <motion.p className="text-xs text-ink-soft" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 3.4 }}>
          {f.footer}
        </motion.p>
      </div>
    </SceneFrame>
  );
}
