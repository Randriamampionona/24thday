"use client";

import { useEffect } from "react";
import { motion } from "motion/react";
import { profile } from "@/content/birthday";
import { useT } from "@/lib/i18n";
import Bouquet from "../art/Bouquet";
import { Cta, SceneFrame, ease } from "../ui/Bits";
import { cannons } from "@/lib/confetti";
import { sound } from "@/lib/sound";

const WRITE = 1.9; // seconds to "write" her name

export default function Hero({ onNext }: { onNext: () => void }) {
  const t = useT();
  useEffect(() => {
    const t = setTimeout(() => {
      cannons();
      sound.sparkle();
    }, (0.9 + WRITE) * 1000);
    return () => clearTimeout(t);
  }, []);

  return (
    <SceneFrame>
      <div />
      <div className="relative flex flex-col items-center px-4 text-center">
        <motion.p
          className="title"
          style={{ fontSize: "clamp(1.6rem, 5.6vw, 3rem)" }}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.8, ease }}
        >
          {t.hero.before}
        </motion.p>

        {/* Her name, written in light */}
        <div className="relative">
          <motion.h1
            className="display name-gradient relative z-10 italic"
            style={{ fontSize: "clamp(5.5rem, 26vw, 13rem)", fontWeight: 420, paddingInline: "0.12em", paddingBottom: "0.08em" }}
            initial={{ clipPath: "inset(-20% 100% -20% 0)" }}
            animate={{ clipPath: "inset(-20% 0% -20% 0)" }}
            transition={{ delay: 0.9, duration: WRITE, ease: [0.45, 0.05, 0.35, 1] }}
          >
            {profile.firstName}
          </motion.h1>
          {/* the pen of light */}
          <motion.span
            aria-hidden
            className="absolute top-[55%] z-20 block h-3.5 w-3.5 -translate-y-1/2 rounded-full bg-white"
            style={{ boxShadow: "0 0 10px 4px rgba(255,156,203,0.95), 0 0 34px 14px rgba(165,107,255,0.55)" }}
            initial={{ left: "4%", opacity: 0 }}
            animate={{ left: ["4%", "96%"], opacity: [0, 1, 1, 0] }}
            transition={{ delay: 0.9, duration: WRITE, ease: [0.45, 0.05, 0.35, 1], times: [0, 0.1, 0.9, 1] }}
          />
          <motion.div
            className="pointer-events-none absolute -bottom-8 -right-36 z-20 hidden w-[170px] sm:block"
            initial={{ opacity: 0, rotate: 30, scale: 0.4, y: 30 }}
            animate={{ opacity: 1, rotate: 14, scale: 1, y: 0 }}
            transition={{ delay: 0.9 + WRITE, type: "spring", stiffness: 140, damping: 12 }}
          >
            <Bouquet className="w-full drop-shadow-[0_12px_24px_rgba(217,61,131,0.3)]" />
          </motion.div>
        </div>

        <div className="mt-6 flex flex-col items-center gap-1">
          {t.hero.names.map((n, i) => {
            const last = i === t.hero.names.length - 1;
            return (
              <motion.p
                key={i}
                className={last ? "hand font-bold text-rose" : "text-ink-soft"}
                style={{ fontSize: last ? "clamp(2.2rem, 7vw, 3.2rem)" : "clamp(1.05rem, 3.4vw, 1.35rem)", lineHeight: 1.25 }}
                initial={{ opacity: 0, y: 10, filter: "blur(6px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                transition={{ delay: 1.2 + WRITE + i * 0.7, duration: 0.8, ease }}
              >
                {n}
              </motion.p>
            );
          })}
        </div>

        <motion.div
          className="pointer-events-none mt-4 w-[clamp(96px,30vw,130px)] sm:hidden"
          initial={{ opacity: 0, rotate: 30, scale: 0.4, y: 30 }}
          animate={{ opacity: 1, rotate: 8, scale: 1, y: 0 }}
          transition={{ delay: 0.9 + WRITE, type: "spring", stiffness: 140, damping: 12 }}
        >
          <Bouquet id="bqm" className="w-full drop-shadow-[0_12px_24px_rgba(217,61,131,0.3)]" />
        </motion.div>
      </div>
      <div className="flex h-16 items-center">
        <Cta onClick={onNext} delay={1.4 + WRITE + t.hero.names.length * 0.7}>
          {t.hero.button}
        </Cta>
      </div>
    </SceneFrame>
  );
}
