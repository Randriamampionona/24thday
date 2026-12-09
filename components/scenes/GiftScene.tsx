"use client";

import { useRef, useState } from "react";
import { motion } from "motion/react";
import gsap from "gsap";
import GiftBox from "../art/GiftBox";
import { Cta, Heading, SceneFrame } from "../ui/Bits";
import { birthday } from "@/content/birthday";
import { burst, cannons } from "@/lib/confetti";
import { sound } from "@/lib/sound";

export default function GiftScene({ onNext }: { onNext: () => void }) {
  const svg = useRef<SVGSVGElement>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const [opened, setOpened] = useState(false);

  const unwrap = () => {
    if (opened || !svg.current) return;
    setOpened(true);
    const q = (p: string) => svg.current!.querySelector(`[data-part="${p}"]`);
    const lid = q("lid");
    const rays = q("rays");
    const body = q("body");
    const tl = gsap.timeline();
    tl.to(wrap.current, { rotate: -4, duration: 0.07, yoyo: true, repeat: 5, ease: "sine.inOut" })
      .set(wrap.current, { rotate: 0 })
      .to(body, { scaleY: 0.94, transformOrigin: "50% 100%", duration: 0.12, ease: "power2.in" })
      .to(body, { scaleY: 1, duration: 0.35, ease: "elastic.out(1.2, 0.4)" })
      .to(lid, { y: -170, x: 40, rotate: 28, opacity: 0, duration: 0.9, ease: "power3.out" }, "<")
      .to(rays, { opacity: 1, scale: 1.25, duration: 0.6, ease: "power2.out" }, "<")
      .to(rays, { rotate: 60, duration: 4, ease: "none" }, "<");
    setTimeout(() => {
      sound.pop();
      sound.sparkle();
      const r = svg.current!.getBoundingClientRect();
      burst((r.left + r.width / 2) / innerWidth, (r.top + r.height * 0.45) / innerHeight, 120);
      cannons();
    }, 480);
  };

  return (
    <SceneFrame>
      <Heading title={birthday.gift.title} hint={birthday.gift.hint} />

      <motion.div
        className="relative w-[min(70vw,380px,44dvh)] cursor-pointer"
        initial={{ y: 40, opacity: 0, scale: 0.8 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        transition={{ delay: 0.5, type: "spring", stiffness: 120, damping: 14 }}
        onClick={unwrap}
        role="button"
        tabIndex={0}
        aria-label={birthday.gift.button}
        onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && unwrap()}
      >
        <div ref={wrap}>
          <motion.div
            animate={opened ? { rotate: 0, y: 0 } : { rotate: [0, -3, 3, -2, 0], y: [0, -6, 0] }}
            transition={{ duration: 0.9, repeat: opened ? 0 : Infinity, repeatDelay: 1.8 }}
          >
            <GiftBox ref={svg} tag={`To my ${birthday.petName}`} idPrefix="main" className="w-full overflow-visible" />
          </motion.div>
        </div>
      </motion.div>

      <div className="flex h-16 items-center">
        {!opened ? (
          <Cta onClick={unwrap} delay={1.1}>
            {birthday.gift.button}
          </Cta>
        ) : (
          <Cta onClick={onNext} delay={1.6}>
            Open the next part
          </Cta>
        )}
      </div>
    </SceneFrame>
  );
}
