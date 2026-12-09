"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { profile } from "@/content/birthday";
import { useT } from "@/lib/i18n";
import { Cta, SceneFrame, ease } from "../ui/Bits";
import { burst, drizzle } from "@/lib/confetti";
import { sound } from "@/lib/sound";

export default function Reveal({ onNext }: { onNext: () => void }) {
  const t = useT();
  const lines = t.reveal.lines;
  const [step, setStep] = useState(0);
  const [count, setCount] = useState(0);
  const [done, setDone] = useState(false);
  const numRef = useRef<HTMLDivElement>(null);

  // reveal lines one by one
  useEffect(() => {
    if (step >= lines.length) return;
    const t = setTimeout(() => setStep((s) => s + 1), step === 0 ? 500 : 1500);
    return () => clearTimeout(t);
  }, [step, lines.length]);

  // count up to the age, slowing down at the end
  useEffect(() => {
    if (step < lines.length) return;
    let n = 0;
    let timer: ReturnType<typeof setTimeout>;
    const go = () => {
      n += 1;
      setCount(n);
      sound.tick();
      if (n >= profile.age) {
        setDone(true);
        const r = numRef.current?.getBoundingClientRect();
        if (r) burst((r.left + r.width / 2) / innerWidth, (r.top + r.height / 2) / innerHeight, 140);
        drizzle(2500);
        sound.sparkle();
        return;
      }
      const remaining = profile.age - n;
      timer = setTimeout(go, remaining < 5 ? 260 - remaining * 30 : 55);
    };
    timer = setTimeout(go, 900);
    return () => clearTimeout(timer);
  }, [step, lines.length]);

  return (
    <SceneFrame>
      <div />
      <div className="flex flex-col items-center gap-3 px-6 text-center">
        {lines.map((l, i) => (
          <motion.p
            key={i}
            className={i === 0 ? "hand text-4xl font-bold text-rose sm:text-5xl" : "title"}
            style={i === 0 ? undefined : { fontSize: "clamp(1.5rem, 5vw, 2.6rem)" }}
            initial={{ opacity: 0, y: 14, filter: "blur(10px)" }}
            animate={step > i ? { opacity: 1, y: 0, filter: "blur(0px)" } : {}}
            transition={{ duration: 0.9, ease }}
          >
            {l}
          </motion.p>
        ))}

        <div ref={numRef} className="relative mt-4 grid h-[clamp(9rem,34vw,15rem)] place-items-center">
          <AnimatePresence>
            {step >= lines.length && (
              <motion.div
                initial={{ opacity: 0, scale: 0.6 }}
                animate={{ opacity: 1, scale: done ? [1, 1.12, 1] : 1 }}
                transition={{ duration: done ? 0.6 : 0.5, ease }}
                className="relative"
              >
                {done && (
                  <motion.span
                    className="absolute left-1/2 top-1/2 -z-10 block h-[140%] w-[140%] -translate-x-1/2 -translate-y-1/2 rounded-full"
                    style={{ background: "radial-gradient(circle, rgba(255,156,203,0.55), rgba(201,182,255,0.25) 40%, rgba(255,255,255,0) 68%)" }}
                    initial={{ scale: 0.3, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 1.2 }}
                  />
                )}
                <span
                  className="display name-gradient block italic tabular-nums"
                  style={{ fontSize: "clamp(8rem, 34vw, 15rem)", fontWeight: 600, filter: "drop-shadow(0 10px 30px rgba(106,51,214,0.3))" }}
                >
                  {count}
                </span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <motion.p
          className="hand text-3xl font-bold text-rose"
          initial={{ opacity: 0 }}
          animate={{ opacity: done ? 1 : 0 }}
          transition={{ delay: 0.4, duration: 0.8 }}
        >
          {t.reveal.after}
        </motion.p>
      </div>
      <div className="flex h-16 items-center">
        <Cta onClick={onNext} show={done} delay={1}>
          {t.reveal.button}
        </Cta>
      </div>
    </SceneFrame>
  );
}
