"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { birthday } from "@/content/birthday";
import Cake from "../art/Cake";
import { Cta, SceneFrame, ease } from "../ui/Bits";
import { cannons, drizzle } from "@/lib/confetti";
import { sound } from "@/lib/sound";

export default function CakeScene({ onNext }: { onNext: () => void }) {
  const digits = String(birthday.age).split("");
  const [lit, setLit] = useState<boolean[]>(digits.map(() => true));
  const [listening, setListening] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);
  const stopMic = useRef<() => void>(() => {});
  const done = lit.every((l) => !l);
  const celebrated = useRef(false);

  const blowAll = useCallback(() => {
    sound.blow();
    setLit((l) => l.map(() => false));
  }, []);

  const blowOne = (i: number) => {
    sound.blow();
    setLit((l) => l.map((v, j) => (j === i ? false : v)));
  };

  useEffect(() => {
    if (done && !celebrated.current) {
      celebrated.current = true;
      stopMic.current();
      setListening(false);
      setTimeout(() => {
        cannons();
        drizzle(4000);
        sound.playMelody(100);
      }, 500);
    }
  }, [done]);

  useEffect(() => () => stopMic.current(), []);

  const listen = async () => {
    setMicError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false } });
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new Ctx();
      const src = ctx.createMediaStreamSource(stream);
      const an = ctx.createAnalyser();
      an.fftSize = 1024;
      src.connect(an);
      const buf = new Float32Array(an.fftSize);
      let hits = 0;
      let raf = 0;
      setListening(true);
      const loop = () => {
        an.getFloatTimeDomainData(buf);
        let sum = 0;
        for (let i = 0; i < buf.length; i++) sum += buf[i] * buf[i];
        const rms = Math.sqrt(sum / buf.length);
        hits = rms > 0.12 ? hits + 1 : Math.max(0, hits - 1);
        if (hits > 8) {
          blowAll();
          return;
        }
        raf = requestAnimationFrame(loop);
      };
      loop();
      stopMic.current = () => {
        cancelAnimationFrame(raf);
        stream.getTracks().forEach((t) => t.stop());
        void ctx.close();
      };
    } catch {
      setMicError("The microphone isn't available here. Tap the candles instead.");
    }
  };

  return (
    <SceneFrame>
      <AnimatePresence mode="wait">
        {!done ? (
          <motion.div key="a" exit={{ opacity: 0, y: -10 }}>
            <div className="flex flex-col items-center gap-3 px-6 text-center">
              <motion.h2 className="title" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.8, ease }}>
                {birthday.cake.title}
              </motion.h2>
              <motion.p className="hint" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }}>
                {birthday.cake.hint}
              </motion.p>
            </div>
          </motion.div>
        ) : (
          <motion.div key="b" className="flex flex-col items-center gap-3 px-6 text-center" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4, duration: 0.8, ease }}>
            <h2 className="title">{birthday.cake.doneTitle}</h2>
            <p className="hint">{birthday.cake.doneHint}</p>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div
        className="relative w-[min(78vw,420px,46dvh)]"
        initial={{ y: 60, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.3, type: "spring", stiffness: 90, damping: 15 }}
      >
        {/* warm candle light on the scene */}
        <motion.div
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-[10%] -z-10 h-[90%] w-[140%] -translate-x-1/2 rounded-full"
          style={{ background: "radial-gradient(circle, rgba(255,195,90,0.32), rgba(255,195,90,0) 60%)" }}
          animate={{ opacity: done ? 0 : [0.8, 1, 0.85] }}
          transition={{ duration: done ? 1 : 1.4, repeat: done ? 0 : Infinity }}
        />
        <Cake digits={digits} lit={lit} onCandle={blowOne} className="w-full" />
      </motion.div>

      <div className="flex min-h-16 flex-col items-center gap-3 px-6 text-center">
        {!done ? (
          <>
            <motion.button
              type="button"
              className="btn-ghost"
              onClick={listening ? undefined : listen}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1 }}
              aria-pressed={listening}
            >
              <MicIcon active={listening} />
              {listening ? birthday.cake.micListening : birthday.cake.micButton}
            </motion.button>
            <motion.p className="hand text-2xl text-lavender/90" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.3 }}>
              {micError ?? `or ${birthday.cake.tapHint.toLowerCase()}`}
            </motion.p>
          </>
        ) : (
          <Cta onClick={onNext} delay={2.2}>
            {birthday.cake.button}
          </Cta>
        )}
      </div>
    </SceneFrame>
  );
}

function MicIcon({ active }: { active: boolean }) {
  return (
    <span className="relative grid place-items-center">
      {active && (
        <motion.span
          className="absolute h-7 w-7 rounded-full bg-rose/40"
          animate={{ scale: [0.7, 1.4], opacity: [0.8, 0] }}
          transition={{ duration: 1.1, repeat: Infinity }}
        />
      )}
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
        <rect x="9" y="3" width="6" height="11" rx="3" />
        <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
      </svg>
    </span>
  );
}
