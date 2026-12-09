"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { birthday } from "@/content/birthday";
import { Cta, Heading, SceneFrame, ease } from "../ui/Bits";
import { burst, cannons } from "@/lib/confetti";
import { sound } from "@/lib/sound";

const COLORS = ["#a56bff", "#ff8fc7", "#7b3fe4", "#f25c9a", "#c9b6ff", "#ffd27a"];
const SPOTS: [number, number][] = [
  [14, 30], [38, 6], [62, 26], [86, 6], [28, 60], [74, 58], [50, 70], [8, 4],
];

function Balloon({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 80 170" className="w-full overflow-visible" aria-hidden>
      <path d="M40 104 C 34 120, 48 132, 40 146 S 36 162, 42 170" stroke="#e7dcff" strokeOpacity="0.6" strokeWidth="1.4" fill="none" />
      <path d="M40 4 C 66 4, 78 26, 78 46 C 78 74, 56 96, 40 100 C 24 96, 2 74, 2 46 C 2 26, 14 4, 40 4 Z" fill={color} />
      <path d="M40 4 C 66 4, 78 26, 78 46 C 78 74, 56 96, 40 100 C 52 86, 64 66, 62 44 C 60 22, 52 8, 40 4 Z" fill="#000" opacity="0.14" />
      <ellipse cx="24" cy="30" rx="7" ry="13" fill="#fff" opacity="0.45" transform="rotate(20 24 30)" />
      <path d="M35 100 L45 100 L42 106 L38 106 Z" fill={color} />
    </svg>
  );
}

export default function Balloons({ onNext }: { onNext: () => void }) {
  const reasons = birthday.balloons.reasons;
  const [popped, setPopped] = useState<number[]>([]);
  const allDone = popped.length === reasons.length;

  const pop = (i: number, e: React.MouseEvent) => {
    if (popped.includes(i)) return;
    sound.pop();
    burst(e.clientX / innerWidth, e.clientY / innerHeight, 40, [COLORS[i % COLORS.length], "#ffffff", "#ffd6ea"]);
    const next = [...popped, i];
    setPopped(next);
    if (next.length === reasons.length) {
      setTimeout(() => {
        cannons();
        sound.sparkle();
      }, 600);
    }
  };

  const latest = popped.length ? popped.length - 1 : -1;

  return (
    <SceneFrame>
      <Heading title={birthday.balloons.title} hint={birthday.balloons.hint} />

      <div className="relative w-full max-w-[560px] flex-1" style={{ maxHeight: "40vh", minHeight: 210 }}>
        {reasons.map((_, i) => {
          const [x, y] = SPOTS[i % SPOTS.length];
          const isPopped = popped.includes(i);
          return (
            <AnimatePresence key={i}>
              {!isPopped && (
                <motion.button
                  type="button"
                  aria-label={`Pop balloon ${i + 1}`}
                  className="absolute w-[clamp(54px,13vw,82px)] cursor-pointer"
                  style={{ left: `${x}%`, top: `${y}%`, translateX: "-50%" }}
                  initial={{ y: 400, opacity: 0 }}
                  animate={{ y: [0, -14, 0], opacity: 1, rotate: [-3, 3, -3] }}
                  exit={{ scale: 1.6, opacity: 0, transition: { duration: 0.18 } }}
                  transition={{
                    y: { duration: 3 + (i % 3) * 0.6, repeat: Infinity, ease: "easeInOut", delay: 0.4 + i * 0.12 },
                    rotate: { duration: 4 + (i % 2), repeat: Infinity, ease: "easeInOut" },
                    opacity: { duration: 0.6, delay: 0.3 + i * 0.12 },
                  }}
                  whileHover={{ scale: 1.08 }}
                  onClick={(e) => pop(i, e)}
                >
                  <Balloon color={COLORS[i % COLORS.length]} />
                </motion.button>
              )}
            </AnimatePresence>
          );
        })}

        {allDone && (
          <motion.p
            className="hand absolute inset-0 grid place-items-center text-center text-4xl text-rose"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3, duration: 0.8, ease }}
          >
            …and a thousand more.
          </motion.p>
        )}
      </div>

      {/* note stack */}
      <div className="relative mb-4 grid h-[clamp(118px,19vh,150px)] w-[min(88vw,420px)] place-items-center">
        <AnimatePresence>
          {latest < 0 && (
            <motion.p className="hand text-2xl text-lavender/80" exit={{ opacity: 0 }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.2 }}>
              Tap a balloon
            </motion.p>
          )}
        </AnimatePresence>
        {popped.map((b, k) => {
          const depth = popped.length - 1 - k;
          if (depth > 2) return null;
          return (
            <motion.div
              key={b}
              className="paper absolute inset-0 flex flex-col justify-center rounded-md px-6 py-4 text-left"
              initial={{ y: -160, opacity: 0, rotate: -12, scale: 0.6 }}
              animate={{
                y: depth * -10,
                opacity: depth === 0 ? 1 : 0.6 - depth * 0.15,
                rotate: depth === 0 ? -1.5 : (k % 2 ? 4 : -5),
                scale: 1 - depth * 0.05,
              }}
              transition={{ type: "spring", stiffness: 160, damping: 18 }}
              style={{ zIndex: 10 - depth }}
            >
              <span className="text-xs font-semibold text-amethyst/70">
                Reason {k + 1} of {reasons.length}
              </span>
              <span className="hand mt-1 text-[clamp(1.5rem,5vw,1.9rem)] leading-tight text-[#33175f]">{reasons[b]}</span>
            </motion.div>
          );
        })}
      </div>

      <div className="flex h-16 items-center">
        <Cta onClick={onNext} show={allDone} delay={1.2}>
          {birthday.balloons.button}
        </Cta>
      </div>
    </SceneFrame>
  );
}
