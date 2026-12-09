"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import gsap from "gsap";
import { profile } from "@/content/birthday";
import { useT } from "@/lib/i18n";
import GiftBox from "../art/GiftBox";
import Coupon from "../ui/Coupon";
import { Cta, Heading, SceneFrame, ease } from "../ui/Bits";
import { burst, hearts } from "@/lib/confetti";
import { sound } from "@/lib/sound";

export default function Gifts({
  onNext,
  opened,
  setOpened,
}: {
  onNext: () => void;
  opened: number[];
  setOpened: (fn: (o: number[]) => number[]) => void;
}) {
  const t = useT();
  const items = t.gifts.items.map((it, i) => ({ ...it, ...profile.giftColors[i % profile.giftColors.length] }));
  const [active, setActive] = useState<number | null>(null);
  const refs = useRef<(SVGSVGElement | null)[]>([]);
  const allDone = opened.length === items.length;

  const open = (i: number) => {
    if (opened.includes(i)) {
      setActive(i);
      return;
    }
    const svg = refs.current[i];
    if (svg) {
      const lid = svg.querySelector('[data-part="lid"]');
      const rays = svg.querySelector('[data-part="rays"]');
      gsap
        .timeline()
        .to(svg, { rotate: -6, duration: 0.06, yoyo: true, repeat: 5 })
        .set(svg, { rotate: 0 })
        .to(lid, { y: -130, rotate: -24, opacity: 0, duration: 0.7, ease: "power3.out" })
        .to(rays, { opacity: 1, scale: 1.1, duration: 0.5 }, "<")
        .to(rays, { opacity: 0.35, scale: 0.75, duration: 1.2, ease: "power2.inOut" }, "+=0.6");
      const r = svg.getBoundingClientRect();
      setTimeout(() => {
        sound.pop();
        sound.sparkle();
        burst((r.left + r.width / 2) / innerWidth, (r.top + r.height / 2) / innerHeight, 70, [items[i].ribbon, items[i].box, "#ff9ccb"]);
      }, 380);
    }
    setTimeout(() => {
      setOpened((o) => (o.includes(i) ? o : [...o, i]));
      setActive(i);
    }, 700);
  };

  const close = () => {
    sound.chime();
    if (active !== null) hearts(0.5, 0.6, 18);
    setActive(null);
  };

  return (
    <SceneFrame>
      <Heading title={t.gifts.title} hint={t.gifts.hint} />

      <div className="grid w-[min(90vw,820px)] grid-cols-2 gap-x-6 gap-y-2 sm:grid-cols-4">
        {items.map((it, i) => {
          const isOpen = opened.includes(i);
          return (
            <motion.button
              key={i}
              type="button"
              className="relative flex flex-col items-center gap-1"
              initial={{ opacity: 0, y: 40, scale: 0.8 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ delay: 0.5 + i * 0.12, type: "spring", stiffness: 140, damping: 14 }}
              whileHover={{ y: -6 }}
              onClick={() => open(i)}
              aria-label={isOpen ? t.gifts.viewAria(i + 1, it.title) : t.gifts.openAria(i + 1)}
            >
              <motion.div
                className="w-[clamp(110px,min(30vw,22dvh),170px)]"
                animate={isOpen ? {} : { rotate: [0, -2, 2, 0] }}
                transition={{ duration: 0.8, repeat: Infinity, repeatDelay: 2 + i * 0.4 }}
              >
                <GiftBox
                  ref={(el) => {
                    refs.current[i] = el;
                  }}
                  box={it.box}
                  ribbon={it.ribbon}
                  idPrefix={`gift${i}`}
                  className="w-full overflow-visible"
                />
              </motion.div>
              <span className={`hand text-xl font-bold leading-none ${isOpen ? "text-rose" : "text-ink-soft"}`}>
                {isOpen ? `${t.gifts.openedLabel} ♥` : t.gifts.giftLabel(i + 1)}
              </span>
            </motion.button>
          );
        })}
      </div>

      <div className="flex h-16 items-center">
        {allDone ? (
          <Cta onClick={onNext} delay={0.4}>
            {t.gifts.button}
          </Cta>
        ) : (
          <p className="hand text-2xl font-bold text-ink-soft">{t.gifts.count(opened.length, items.length)}</p>
        )}
      </div>

      <AnimatePresence>
        {active !== null && (
          <motion.div
            className="fixed inset-0 z-[55] flex flex-col items-center justify-center gap-6 px-4"
            style={{ background: "rgba(255,246,249,0.78)", backdropFilter: "blur(12px)" }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={close}
            role="dialog"
            aria-modal="true"
            aria-label={items[active].title}
          >
            <motion.div
              initial={{ y: 120, rotate: -10, scale: 0.6 }}
              animate={{ y: 0, rotate: -2, scale: 1 }}
              exit={{ y: 80, scale: 0.7, opacity: 0 }}
              transition={{ type: "spring", stiffness: 160, damping: 16 }}
              onClick={(e) => e.stopPropagation()}
            >
              <Coupon title={items[active].title} note={items[active].note} color={items[active].box} index={active} />
            </motion.div>
            <motion.button
              type="button"
              className="btn"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, ease }}
              onClick={(e) => {
                e.stopPropagation();
                close();
              }}
              autoFocus
            >
              {t.gifts.close}
              <span aria-hidden className="heart">♥</span>
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
    </SceneFrame>
  );
}
