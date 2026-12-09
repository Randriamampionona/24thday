"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { profile } from "@/content/birthday";
import { useT } from "@/lib/i18n";
import Cake from "../art/Cake";
import { Cta, SceneFrame, ease } from "../ui/Bits";
import { cannons, drizzle } from "@/lib/confetti";
import { sound } from "@/lib/sound";
import { keepFullscreen } from "@/lib/fullscreen";

/**
 * Microphone listener. Owns its stream + AudioContext and can be stopped any
 * number of times safely (the old version closed the same AudioContext twice:
 * once when the candles went out and again on unmount → InvalidStateError).
 */
function createMicListener(onBlow: () => void) {
  let stopped = false;
  let raf = 0;
  let stream: MediaStream | null = null;
  let ctx: AudioContext | null = null;

  const stop = () => {
    if (stopped) return;
    stopped = true;
    cancelAnimationFrame(raf);
    stream?.getTracks().forEach((t) => t.stop());
    if (ctx && ctx.state !== "closed") ctx.close().catch(() => {});
    stream = null;
    ctx = null;
  };

  const start = async () => {
    const s = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false } });
    // The scene may have been left while the permission prompt was open.
    if (stopped) {
      s.getTracks().forEach((t) => t.stop());
      return;
    }
    stream = s;
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    ctx = new Ctx();
    const an = ctx.createAnalyser();
    an.fftSize = 1024;
    ctx.createMediaStreamSource(s).connect(an);
    const buf = new Float32Array(an.fftSize);
    let hits = 0;
    const loop = () => {
      if (stopped) return;
      an.getFloatTimeDomainData(buf);
      let sum = 0;
      for (let i = 0; i < buf.length; i++) sum += buf[i] * buf[i];
      const rms = Math.sqrt(sum / buf.length);
      hits = rms > 0.12 ? hits + 1 : Math.max(0, hits - 1);
      if (hits > 8) {
        onBlow();
        stop();
        return;
      }
      raf = requestAnimationFrame(loop);
    };
    loop();
  };

  return { start, stop };
}

export default function CakeScene({ onNext }: { onNext: () => void }) {
  const t = useT();
  const digits = String(profile.age).split("");
  const [lit, setLit] = useState<boolean[]>(digits.map(() => true));
  const [listening, setListening] = useState(false);
  const [micError, setMicError] = useState(false);
  const mic = useRef<ReturnType<typeof createMicListener> | null>(null);
  const done = lit.every((l) => !l);
  const celebrated = useRef(false);

  const stopMic = useCallback(() => {
    mic.current?.stop();
    mic.current = null;
    setListening(false);
  }, []);

  const blowAll = useCallback(() => {
    sound.blow();
    setLit((l) => l.map(() => false));
  }, []);

  const blowOne = (i: number) => {
    sound.blow();
    setLit((l) => l.map((v, j) => (j === i ? false : v)));
  };

  useEffect(() => {
    if (!done || celebrated.current) return;
    celebrated.current = true;
    stopMic();
    const id = setTimeout(() => {
      cannons();
      drizzle(4000);
      sound.playMelody(100);
    }, 500);
    return () => clearTimeout(id);
  }, [done, stopMic]);

  // Always release the microphone when leaving the scene.
  useEffect(() => () => mic.current?.stop(), []);

  const listen = async () => {
    if (mic.current) return;
    setMicError(false);
    const m = createMicListener(blowAll);
    mic.current = m;
    setListening(true);
    try {
      // The permission prompt kicks the browser out of full screen; this brings it back.
      await keepFullscreen(() => m.start());
    } catch {
      m.stop();
      if (mic.current === m) mic.current = null;
      setListening(false);
      setMicError(true);
    }
  };

  return (
    <SceneFrame>
      <AnimatePresence mode="wait">
        {!done ? (
          <motion.div key="a" exit={{ opacity: 0, y: -10 }}>
            <div className="flex flex-col items-center gap-3 px-6 text-center">
              <motion.h2 className="title" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.8, ease }}>
                {t.cake.title}
              </motion.h2>
              <motion.p className="hint" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }}>
                {t.cake.hint}
              </motion.p>
            </div>
          </motion.div>
        ) : (
          <motion.div key="b" className="flex flex-col items-center gap-3 px-6 text-center" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4, duration: 0.8, ease }}>
            <h2 className="title">{t.cake.doneTitle}</h2>
            <p className="hint">{t.cake.doneHint}</p>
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
          className="pointer-events-none absolute left-1/2 top-[4%] -z-10 h-[80%] w-[140%] -translate-x-1/2 rounded-full"
          style={{ background: "radial-gradient(circle, rgba(255,200,110,0.4), rgba(255,200,110,0) 58%)" }}
          animate={{ opacity: done ? 0 : [0.8, 1, 0.85] }}
          transition={{ duration: done ? 1 : 1.4, repeat: done ? 0 : Infinity }}
        />
        <Cake digits={digits} lit={lit} onCandle={blowOne} label={t.cake.aria} className="w-full" />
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
              {listening ? t.cake.micListening : t.cake.micButton}
            </motion.button>
            <motion.p className="hand text-2xl font-bold text-ink-soft" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.3 }}>
              {micError ? t.cake.micError : t.cake.orTap}
            </motion.p>
          </>
        ) : (
          <Cta onClick={onNext} delay={2.2}>
            {t.cake.button}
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
          className="absolute h-7 w-7 rounded-full bg-rose-soft/50"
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
