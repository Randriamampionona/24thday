"use client";

import { motion, type HTMLMotionProps } from "motion/react";
import { sound } from "@/lib/sound";

export const ease = [0.22, 1, 0.36, 1] as const;

/** Primary call to action. Gently breathes to draw the eye once it appears. */
export function Cta({
  children,
  onClick,
  delay = 0,
  show = true,
  ...rest
}: { children: React.ReactNode; onClick: () => void; delay?: number; show?: boolean } & Omit<HTMLMotionProps<"button">, "onClick" | "children">) {
  return (
    <motion.button
      type="button"
      className="btn"
      initial={{ opacity: 0, y: 16, scale: 0.96 }}
      animate={show ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: 16, scale: 0.96 }}
      transition={{ delay: show ? delay : 0, duration: 0.6, ease }}
      style={{ pointerEvents: show ? "auto" : "none" }}
      onClick={() => {
        sound.chime();
        onClick();
      }}
      {...rest}
    >
      {children}
      <motion.span
        aria-hidden
        animate={{ scale: [1, 1.25, 1] }}
        transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
        className="heart"
        style={{ display: "inline-block" }}
      >
        ♥
      </motion.span>
    </motion.button>
  );
}

/** Scene heading + hint, revealed in one short sequence. */
export function Heading({ title, hint, delay = 0.1 }: { title: React.ReactNode; hint?: React.ReactNode; delay?: number }) {
  return (
    <div className="flex flex-col items-center gap-3 px-6 text-center">
      <motion.h2
        className="title"
        initial={{ opacity: 0, y: 18, filter: "blur(8px)" }}
        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
        transition={{ delay, duration: 0.9, ease }}
      >
        {title}
      </motion.h2>
      {hint && (
        <motion.p
          className="hint"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: delay + 0.45, duration: 0.8 }}
        >
          {hint}
        </motion.p>
      )}
    </div>
  );
}

export function SceneFrame({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div
      className={`absolute inset-0 flex flex-col items-center justify-between ${className}`}
      style={{
        paddingTop: "max(4.5rem, env(safe-area-inset-top))",
        paddingBottom: "max(2rem, calc(env(safe-area-inset-bottom) + 1.25rem))",
      }}
    >
      {children}
    </div>
  );
}
