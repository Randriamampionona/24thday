"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import Background from "./Background";
import CursorSparkles from "./CursorSparkles";
import LanguageToggle from "./ui/LanguageToggle";
import { sound } from "@/lib/sound";
import { enterFullscreen, exitFullscreen, isSupported as fullscreenSupported, subscribe as onFullscreen } from "@/lib/fullscreen";
import { LocaleProvider, useT } from "@/lib/i18n";
import Gate from "./scenes/Gate";
import GiftScene from "./scenes/GiftScene";
import Reveal from "./scenes/Reveal";
import Hero from "./scenes/Hero";
import CakeScene from "./scenes/CakeScene";
import Balloons from "./scenes/Balloons";
import Gifts from "./scenes/Gifts";
import Gallery from "./scenes/Gallery";
import Letter from "./scenes/Letter";
import Finale from "./scenes/Finale";

const TOTAL = 10; // gate + 9 scenes

export default function Experience() {
  return (
    <LocaleProvider>
      <Stage />
    </LocaleProvider>
  );
}

function Stage() {
  const t = useT();
  const [scene, setScene] = useState(0);
  const [run, setRun] = useState(0);
  const [opened, setOpened] = useState<number[]>([]);
  const [muted, setMuted] = useState(false);
  const [isFs, setIsFs] = useState(false);
  const [restoreFs, setRestoreFs] = useState(false);
  const [fsSupported, setFsSupported] = useState(false);
  // Phones: skip the full-screen blur in scene transitions (expensive to animate on mobile GPUs).
  const [lite, setLite] = useState(false);
  useEffect(() => setLite(window.matchMedia("(pointer: coarse)").matches), []);

  useEffect(() => {
    setFsSupported(fullscreenSupported());
    const offFs = onFullscreen((s) => {
      setIsFs(s.isFullscreen);
      setRestoreFs(s.pendingRestore);
    });
    const off = sound.onChange(setMuted);
    // Pre-render all sounds while the first screen is showing (no tap needed for this).
    const prep = setTimeout(() => void sound.prepare(), 300);
    return () => {
      clearTimeout(prep);
      offFs();
      off();
    };
  }, []);

  // Preview helper: ?scene=5 jumps straight to a scene.
  useEffect(() => {
    const s = new URLSearchParams(window.location.search).get("scene");
    if (s && !Number.isNaN(+s)) setScene(Math.max(0, Math.min(TOTAL - 1, +s)));
  }, []);

  const next = useCallback(() => {
    sound.whoosh();
    setScene((s) => Math.min(TOTAL - 1, s + 1));
  }, []);

  const start = useCallback(() => {
    sound.unlock();
    void enterFullscreen();
    sound.startAmbient();
    sound.playMelody(104);
    setScene(1);
  }, []);

  const replay = useCallback(() => {
    sound.whoosh();
    setOpened([]);
    setRun((r) => r + 1);
    setScene(1);
  }, []);

  const scenes = [
    <Gate key="gate" onStart={start} />,
    <GiftScene key="gift" onNext={next} />,
    <Reveal key="reveal" onNext={next} />,
    <Hero key="hero" onNext={next} />,
    <CakeScene key="cake" onNext={next} />,
    <Balloons key="balloons" onNext={next} />,
    <Gifts key="gifts" onNext={next} opened={opened} setOpened={setOpened} />,
    <Gallery key="gallery" onNext={next} />,
    <Letter key="letter" onNext={next} />,
    <Finale key="finale" opened={opened} onReplay={replay} />,
  ];

  return (
    <main className="stage">
      <Background scene={scene} />

      <AnimatePresence mode="wait">
        <motion.section
          key={`${run}-${scene}`}
          className="absolute inset-0"
          initial={{ opacity: 0, scale: 1.035, filter: lite ? "blur(0px)" : "blur(14px)" }}
          // transitionEnd drops the filter once the scene is in, so it costs nothing afterwards.
          animate={{ opacity: 1, scale: 1, filter: "blur(0px)", transitionEnd: { filter: "none" } }}
          exit={{ opacity: 0, scale: 0.97, y: -18, filter: lite ? "blur(0px)" : "blur(10px)" }}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          aria-live="polite"
        >
          {scenes[scene]}
        </motion.section>
      </AnimatePresence>

      {/* Top bar: language + progress + controls */}
      <motion.div
        className="pointer-events-none absolute inset-x-0 top-0 z-50 flex items-center justify-between gap-2 px-3 sm:px-4"
        style={{ paddingTop: "max(0.9rem, env(safe-area-inset-top))" }}
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <div className="pointer-events-auto flex w-[96px]">
          <LanguageToggle />
        </div>

        {restoreFs ? (
          // Shown only if the browser refused to go back to full screen on its own
          // (e.g. right after the microphone prompt). Any tap also restores it.
          <motion.button
            type="button"
            className="btn-ghost pointer-events-auto !gap-1.5 whitespace-nowrap !px-3 !py-2 !text-[13px] sm:!text-sm"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            onClick={() => void enterFullscreen()}
          >
            <IconExpand />
            {t.ui.backToFullscreen}
          </motion.button>
        ) : scene > 0 ? (
          <ol className="flex items-center gap-1.5" aria-label={t.ui.progress(scene, TOTAL - 1)}>
            {Array.from({ length: TOTAL - 1 }, (_, i) => (
              <motion.li
                key={i}
                className="h-1.5 rounded-full"
                animate={{
                  width: i + 1 === scene ? 20 : 6,
                  backgroundColor: i + 1 <= scene ? "#d93d83" : "rgba(106,51,214,0.2)",
                }}
                transition={{ duration: 0.5 }}
              />
            ))}
          </ol>
        ) : (
          <span />
        )}

        <div className={`pointer-events-auto flex justify-end gap-2 ${restoreFs ? "" : "w-[96px]"}`}>
          <button
            type="button"
            className="icon-btn"
            onClick={() => sound.toggle()}
            aria-label={muted ? t.ui.soundOn : t.ui.soundOff}
            title={muted ? t.ui.soundOn : t.ui.soundOff}
          >
            {muted ? <IconMuted /> : <IconSound />}
          </button>
          {fsSupported && !restoreFs && (
            <button
              type="button"
              className="icon-btn"
              onClick={() => (isFs ? exitFullscreen() : void enterFullscreen())}
              aria-label={isFs ? t.ui.exitFullscreen : t.ui.fullscreen}
              title={isFs ? t.ui.exitFullscreen : t.ui.fullscreen}
            >
              {isFs ? <IconShrink /> : <IconExpand />}
            </button>
          )}
        </div>
      </motion.div>

      <CursorSparkles />
    </main>
  );
}

const ic = { width: 18, height: 18, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
function IconSound() {
  return (
    <svg {...ic}>
      <path d="M4 9v6h4l5 4V5L8 9H4z" />
      <path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" />
    </svg>
  );
}
function IconMuted() {
  return (
    <svg {...ic}>
      <path d="M4 9v6h4l5 4V5L8 9H4z" />
      <path d="M17 9l5 6M22 9l-5 6" />
    </svg>
  );
}
function IconExpand() {
  return (
    <svg {...ic}>
      <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
    </svg>
  );
}
function IconShrink() {
  return (
    <svg {...ic}>
      <path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" />
    </svg>
  );
}
