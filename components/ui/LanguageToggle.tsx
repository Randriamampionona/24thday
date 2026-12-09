"use client";

import { motion } from "motion/react";
import { LOCALES } from "@/content/birthday";
import { useLocale } from "@/lib/i18n";
import { sound } from "@/lib/sound";

/** FR / EN segmented switch. French is the default. */
export default function LanguageToggle() {
  const { locale, setLocale, t } = useLocale();
  return (
    <div
      role="radiogroup"
      aria-label={t.ui.language}
      className="relative flex h-[42px] items-center rounded-full border border-amethyst/20 bg-white/70 p-1 shadow-[0_4px_14px_-8px_rgba(106,51,214,0.35)] backdrop-blur"
    >
      {LOCALES.map((l) => {
        const active = l.id === locale;
        return (
          <button
            key={l.id}
            type="button"
            role="radio"
            aria-checked={active}
            aria-label={`${l.name} (${l.tag})`}
            title={`${l.name} (${l.tag})`}
            onClick={() => {
              if (!active) sound.tick();
              setLocale(l.id);
            }}
            className={`relative z-10 h-full min-w-[42px] rounded-full px-3 text-sm font-semibold transition-colors ${
              active ? "text-white" : "text-amethyst hover:text-ink"
            }`}
          >
            {active && (
              <motion.span
                layoutId="lang-pill"
                className="absolute inset-0 -z-10 rounded-full"
                style={{ background: "linear-gradient(180deg,#7a43e6,#6a33d6)" }}
                transition={{ type: "spring", stiffness: 400, damping: 32 }}
              />
            )}
            {l.label}
          </button>
        );
      })}
    </div>
  );
}
