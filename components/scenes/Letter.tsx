"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useT } from "@/lib/i18n";
import { Cta, Heading, SceneFrame, ease } from "../ui/Bits";
import { hearts } from "@/lib/confetti";
import { sound } from "@/lib/sound";

type Phase = "closed" | "opening" | "reading";

function Envelope({ phase, onOpen }: { phase: Phase; onOpen: () => void }) {
  const t = useT();
  const open = phase !== "closed";
  return (
    <motion.button
      type="button"
      onClick={onOpen}
      aria-label={t.letter.open}
      className="relative block w-[min(82vw,420px)] cursor-pointer"
      style={{ aspectRatio: "3 / 2", perspective: 900 }}
      initial={{ y: 40, opacity: 0, rotate: -4 }}
      animate={open ? { y: 30, opacity: 1, rotate: 0 } : { y: [0, -8, 0], opacity: 1, rotate: [-2, 1, -2] }}
      transition={
        open
          ? { duration: 0.6 }
          : {
              opacity: { duration: 0.6 },
              y: { duration: 3.2, repeat: Infinity, ease: "easeInOut" },
              rotate: { duration: 3.2, repeat: Infinity, ease: "easeInOut" },
            }
      }
    >
      {/* back */}
      <div className="absolute inset-0 rounded-xl" style={{ background: "linear-gradient(160deg,#5b2bbf,#3b1a7a)", boxShadow: "0 30px 50px -22px rgba(91,43,191,0.6)" }} />
      {/* letter inside */}
      <motion.div
        className="paper paper-lines absolute inset-x-[7%] top-[8%] h-[84%] rounded-md px-4 pt-3"
        animate={open ? { y: "-58%" } : { y: 0 }}
        transition={{ delay: 0.55, duration: 0.8, ease }}
        style={{ zIndex: 2 }}
      >
        <p className="hand text-left text-xl font-bold text-amethyst">{t.letter.greeting}</p>
      </motion.div>
      {/* front pocket */}
      <svg viewBox="0 0 300 200" className="absolute inset-0 h-full w-full" style={{ zIndex: 3 }} aria-hidden>
        <path d="M0 200 L0 18 L150 128 L300 18 L300 200 Z" fill="#6a35d4" />
        <path d="M0 200 L150 108 L300 200 Z" fill="#7b3fe4" />
        <path d="M0 200 L150 112 L300 200" stroke="#c9b6ff" strokeOpacity="0.25" fill="none" />
      </svg>
      {/* flap */}
      <motion.div
        className="absolute inset-x-0 top-0 h-[62%]"
        style={{ transformOrigin: "50% 0%", transformStyle: "preserve-3d" }}
        animate={{ rotateX: open ? 180 : 0, zIndex: open ? 1 : 4 }}
        transition={{ delay: 0.2, duration: 0.7, ease }}
      >
        <svg viewBox="0 0 300 124" preserveAspectRatio="none" className="h-full w-full" aria-hidden>
          <defs>
            <linearGradient id="flap" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="#8f55f0" />
              <stop offset="1" stopColor="#5b2bbf" />
            </linearGradient>
          </defs>
          <path d="M0 0 H300 L150 124 Z" fill="url(#flap)" style={{ filter: "drop-shadow(0 6px 6px rgba(20,6,40,0.35))" }} />
          <path d="M0 0 L150 124 L300 0" stroke="#c9b6ff" strokeOpacity="0.3" fill="none" />
        </svg>
      </motion.div>
      {/* wax seal */}
      <AnimatePresence>
        {!open && (
          <motion.span
            className="display absolute left-1/2 top-[62%] z-[5] grid h-16 w-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full text-3xl italic text-white/90"
            style={{
              background: "radial-gradient(circle at 35% 30%, #ff9fd0, #f25c9a 45%, #a2275e 100%)",
              boxShadow: "0 6px 16px rgba(0,0,0,0.45), inset 0 -3px 6px rgba(0,0,0,0.25), inset 0 3px 6px rgba(255,255,255,0.35)",
            }}
            exit={{ scale: 1.4, opacity: 0, rotate: 30, transition: { duration: 0.35 } }}
          >
            {t.letter.seal}
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  );
}

export default function Letter({ onNext }: { onNext: () => void }) {
  const t = useT();
  const [phase, setPhase] = useState<Phase>("closed");
  const full = useMemo(() => t.letter.paragraphs.join("\n\n"), [t]);
  const [shown, setShown] = useState(0);

  // Switching language while reading shows the whole letter in the new language.
  const prevFull = useRef(full);
  useEffect(() => {
    if (prevFull.current !== full) {
      prevFull.current = full;
      setShown((s) => (s > 0 ? full.length : 0));
    }
  }, [full]);
  const typedDone = shown >= full.length;
  const box = useRef<HTMLDivElement>(null);

  const open = () => {
    if (phase !== "closed") return;
    sound.pop();
    sound.chime();
    setPhase("opening");
    setTimeout(() => setPhase("reading"), 1700);
  };

  useEffect(() => {
    if (phase !== "reading" || typedDone) return;
    const ch = full[shown];
    const delay = ch === "\n" ? 260 : /[.,—…]/.test(ch ?? "") ? 180 : 26;
    const t = setTimeout(() => setShown((s) => s + 1), delay);
    return () => clearTimeout(t);
  }, [phase, shown, full, typedDone]);

  useEffect(() => {
    if (box.current) box.current.scrollTop = box.current.scrollHeight;
  }, [shown]);

  useEffect(() => {
    if (typedDone && phase === "reading") {
      hearts(0.5, 0.75, 22);
      sound.sparkle();
    }
  }, [typedDone, phase]);

  const paragraphs = full.slice(0, shown).split("\n\n");

  return (
    <SceneFrame>
      <AnimatePresence mode="wait">
        {phase !== "reading" ? (
          <motion.div key="env" className="flex flex-1 flex-col items-center justify-between" exit={{ opacity: 0, scale: 0.94, transition: { duration: 0.4 } }}>
            <Heading title={t.letter.title} hint={t.letter.hint} />
            <Envelope phase={phase} onOpen={open} />
            <div className="flex h-16 items-center">
              <Cta onClick={open} show={phase === "closed"} delay={1}>
                {t.letter.open}
              </Cta>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="paper"
            className="flex flex-1 flex-col items-center justify-between gap-4"
            initial={{ opacity: 0, y: 40, rotate: -3, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, rotate: -0.8, scale: 1 }}
            transition={{ duration: 0.8, ease }}
          >
            <div />
            <article
              ref={box}
              className="paper paper-lines scroll-thin relative w-[min(90vw,540px)] overflow-y-auto rounded-md px-7 text-left sm:px-10"
              style={{ maxHeight: "68dvh", fontSize: "clamp(1.35rem, 4.6vw, 1.7rem)", lineHeight: "1.9em", paddingTop: "1.9em", paddingBottom: "1.9em" }}
            >
              <div className="hand" style={{ lineHeight: "1.9em" }}>
                <p className="font-bold text-amethyst">{t.letter.greeting}</p>
                {paragraphs.map((p, i) => (
                  <p key={i} className="text-ink" style={{ textIndent: i === 0 ? 0 : "1.4em" }}>
                    {p}
                    {i === paragraphs.length - 1 && !typedDone && <span className="caret" />}
                  </p>
                ))}
                <motion.p
                  className="text-right font-bold text-rose-ink"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: typedDone ? 1 : 0 }}
                  transition={{ duration: 0.8 }}
                >
                  {t.letter.signature}
                </motion.p>
              </div>
              <span aria-hidden className="absolute right-4 top-3 rotate-12 text-2xl text-rose-soft">♥</span>
            </article>
            <div className="flex h-16 items-center gap-3">
              {!typedDone ? (
                <button type="button" className="btn-ghost" onClick={() => setShown(full.length)}>
                  {t.letter.skip}
                </button>
              ) : (
                <Cta onClick={onNext} delay={0.6}>
                  {t.letter.button}
                </Cta>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </SceneFrame>
  );
}
