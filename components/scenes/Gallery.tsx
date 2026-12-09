"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, type PanInfo } from "motion/react";
import { profile } from "@/content/birthday";
import { useT } from "@/lib/i18n";
import { Cta, Heading, SceneFrame } from "../ui/Bits";
import { hearts } from "@/lib/confetti";
import { sound } from "@/lib/sound";

const N = profile.photos.length;
const tilt = (i: number) => ((i * 37) % 7) - 3; // stable little polaroid tilt

function rel(i: number, index: number) {
  let d = (((i - index) % N) + N) % N;
  if (d > N / 2) d -= N;
  return d;
}

const sag = (t: number) => 4 + 20 * Math.sin(Math.PI * t);

function FairyLights() {
  const bulbs = 15;
  const colors = ["#f2b544", "#ff8fc7", "#a56bff", "#e0458b", "#7a43e6"];
  return (
    <svg viewBox="0 0 400 40" preserveAspectRatio="none" className="pointer-events-none absolute inset-x-0 -top-1 h-10 w-full" aria-hidden>
      <path d={`M ${Array.from({ length: 41 }, (_, k) => `${k * 10} ${sag(k / 40)}`).join(" L ")}`} stroke="#a98bd6" strokeOpacity="0.7" strokeWidth="1" fill="none" />
      {Array.from({ length: bulbs }, (_, i) => {
        const t = (i + 0.5) / bulbs;
        const x = t * 400;
        const y = sag(t);
        const c = colors[i % colors.length];
        return (
          <g key={i}>
            <line x1={x} y1={y} x2={x} y2={y + 5} stroke="#a98bd6" strokeOpacity="0.7" strokeWidth="0.8" />
            <ellipse className="bulb" cx={x} cy={y + 8} rx="2.6" ry="3.6" fill={c} style={{ color: c, animationDelay: `${(i * 0.37) % 2.4}s` }} />
          </g>
        );
      })}
    </svg>
  );
}

export default function Gallery({ onNext }: { onNext: () => void }) {
  const t = useT();
  const slides = profile.photos.map((src, i) => ({ src, caption: t.gallery.captions[i] ?? "" }));
  const [index, setIndex] = useState(0);
  const [seen, setSeen] = useState<Set<number>>(() => new Set([0]));
  const [playing, setPlaying] = useState(false);
  const [heartAt, setHeartAt] = useState<number | null>(null);
  const [liked, setLiked] = useState<Set<number>>(() => new Set());
  const lastTap = useRef(0);
  const thumbs = useRef<HTMLDivElement>(null);

  const go = useCallback((to: number) => {
    const n = ((to % N) + N) % N;
    setIndex(n);
    setSeen((s) => new Set(s).add(n));
    sound.tick();
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") go(index + 1);
      if (e.key === "ArrowLeft") go(index - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index, go]);

  useEffect(() => {
    if (!playing) return;
    const t = setTimeout(() => go(index + 1), 3200);
    return () => clearTimeout(t);
  }, [playing, index, go]);

  useEffect(() => {
    const el = thumbs.current?.children[index] as HTMLElement | undefined;
    el?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
  }, [index]);

  const onPanEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.x < -40 || info.velocity.x < -300) go(index + 1);
    else if (info.offset.x > 40 || info.velocity.x > 300) go(index - 1);
  };

  const love = (e: React.PointerEvent) => {
    const now = Date.now();
    if (now - lastTap.current < 320) {
      setHeartAt(Date.now());
      setLiked((l) => new Set(l).add(index));
      hearts(e.clientX / innerWidth, e.clientY / innerHeight, 16);
      sound.sparkle();
    }
    lastTap.current = now;
  };

  // Show the CTA once she has wandered through a good part of the album.
  const enough = seen.size >= Math.min(6, N);

  return (
    <SceneFrame>
      <Heading title={t.gallery.title} hint={t.gallery.hint} />

      <div className="relative flex w-full flex-1 flex-col items-center justify-center">
        <div className="relative w-full max-w-[1100px] pt-8">
          <FairyLights />
          <motion.div
            className="relative mx-auto touch-pan-y"
            style={{
              perspective: 1200,
              ["--cw" as string]: "min(62vw, 290px, 30dvh)",
              width: "var(--cw)",
              height: "calc(var(--cw) * 1.25 + 64px)",
            }}
            onPanEnd={onPanEnd}
          >
            {slides.map((s, i) => {
              const d = rel(i, index);
              const abs = Math.abs(d);
              if (abs > 3) return null;
              const isCenter = d === 0;
              return (
                <motion.figure
                  key={i}
                  className="absolute inset-0 m-0 cursor-pointer rounded-[6px] bg-paper p-[10px] pb-[54px]"
                  style={{
                    zIndex: 100 - abs,
                    transformStyle: "preserve-3d",
                    boxShadow: isCenter ? "0 30px 50px -20px rgba(91,43,191,0.5), 0 0 0 1px rgba(106,51,214,0.08)" : "0 18px 36px -20px rgba(91,43,191,0.45), 0 0 0 1px rgba(106,51,214,0.08)",
                  }}
                  initial={false}
                  animate={{
                    x: `${d * 64}%`,
                    rotateY: Math.max(-50, Math.min(50, d * -24)),
                    rotateZ: isCenter ? tilt(i) * 0.5 : tilt(i),
                    scale: isCenter ? 1 : 0.86 - abs * 0.04,
                    z: -abs * 80,
                    opacity: abs > 2 ? 0 : 1 - abs * 0.18,
                    filter: isCenter ? "saturate(1)" : `saturate(${0.75 - abs * 0.1})`,
                  }}
                  transition={{ type: "spring", stiffness: 170, damping: 24 }}
                  onClick={() => !isCenter && go(i)}
                  onPointerUp={isCenter ? love : undefined}
                  aria-hidden={!isCenter}
                >
                  <div className="relative h-full w-full overflow-hidden rounded-[2px] bg-mist">
                    <Image
                      src={s.src}
                      alt={s.caption}
                      fill
                      sizes="(max-width: 640px) 62vw, 290px"
                      className="pointer-events-none object-cover"
                      draggable={false}
                      priority={abs <= 1}
                    />
                    {liked.has(i) && <span className="absolute right-2 top-2 text-lg text-rose drop-shadow">♥</span>}
                  </div>
                  <figcaption className="hand absolute inset-x-3 bottom-2 truncate text-center text-[1.45rem] font-bold leading-[42px] text-ink">
                    {s.caption}
                  </figcaption>
                </motion.figure>
              );
            })}

            <AnimatePresence>
              {heartAt && (
                <motion.span
                  key={heartAt}
                  className="pointer-events-none absolute left-1/2 top-[42%] z-[200] -translate-x-1/2 -translate-y-1/2 text-8xl text-rose drop-shadow-[0_0_24px_rgba(255,255,255,0.9)]"
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: [0, 1.3, 1], opacity: [0, 1, 1] }}
                  exit={{ scale: 1.6, opacity: 0 }}
                  transition={{ duration: 0.5 }}
                  onAnimationComplete={() => setTimeout(() => setHeartAt(null), 350)}
                >
                  ♥
                </motion.span>
              )}
            </AnimatePresence>
          </motion.div>
        </div>

        {/* controls */}
        <div className="mt-4 flex items-center gap-3">
          <button type="button" className="icon-btn" onClick={() => go(index - 1)} aria-label={t.gallery.prev}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M15 6l-6 6 6 6" /></svg>
          </button>
          <span className="min-w-[4.5rem] text-center tabular-nums text-ink-soft" aria-live="polite">
            {String(index + 1).padStart(2, "0")} / {N}
          </span>
          <button type="button" className="icon-btn" onClick={() => go(index + 1)} aria-label={t.gallery.next}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M9 6l6 6-6 6" /></svg>
          </button>
          <button type="button" className="icon-btn" onClick={() => setPlaying((p) => !p)} aria-label={playing ? t.gallery.pause : t.gallery.play} aria-pressed={playing}>
            {playing ? (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1" /><rect x="14" y="5" width="4" height="14" rx="1" /></svg>
            ) : (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M7 5l12 7-12 7z" /></svg>
            )}
          </button>
        </div>

        {/* thumbnails */}
        <div ref={thumbs} className="scroll-thin mt-3 flex w-[min(92vw,640px)] gap-2 overflow-x-auto px-[40%] py-1 [@media(max-height:720px)]:hidden">
          {slides.map((s, i) => (
            <button
              key={i}
              type="button"
              onClick={() => go(i)}
              aria-label={t.gallery.photoAria(i + 1, s.caption)}
              className="relative h-11 w-9 shrink-0 overflow-hidden rounded-md transition-all"
              style={{
                outline: i === index ? "2px solid #d93d83" : "1px solid rgba(106,51,214,0.18)",
                outlineOffset: i === index ? 2 : 0,
                opacity: i === index ? 1 : 0.7,
              }}
            >
              <Image src={s.src} alt="" fill sizes="36px" className="object-cover" />
            </button>
          ))}
        </div>
      </div>

      <div className="flex h-16 items-center">
        <Cta onClick={onNext} show={enough} delay={0.3}>
          {t.gallery.button}
        </Cta>
      </div>
    </SceneFrame>
  );
}
