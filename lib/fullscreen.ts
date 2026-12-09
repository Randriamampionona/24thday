/**
 * Full-screen helpers.
 *
 * Browsers drop out of full screen whenever they show a permission prompt
 * (e.g. the microphone one on the cake). They also only allow going back to
 * full screen during a user gesture, which the "Allow" click in the browser's
 * own UI is not. So, around a permission request we:
 *   1. try to re-enter full screen right away (works while the original tap
 *      is still "fresh", ~5 s in Chrome);
 *   2. otherwise re-enter on the very next tap / key press anywhere, and
 *      expose `pendingRestore` so the UI can show a small "back to full
 *      screen" button.
 */

type State = { isFullscreen: boolean; pendingRestore: boolean };
type Listener = (s: State) => void;

const listeners = new Set<Listener>();
let pendingRestore = false;
let guardUntil = 0;
let inflight: Promise<boolean> | null = null;
let gestureCleanup: (() => void) | null = null;
let wired = false;

type FsElement = HTMLElement & { webkitRequestFullscreen?: () => void };
type FsDocument = Document & { webkitFullscreenElement?: Element | null; webkitExitFullscreen?: () => void };

export function isSupported() {
  if (typeof document === "undefined") return false;
  const el = document.documentElement as FsElement;
  return !!(el.requestFullscreen || el.webkitRequestFullscreen);
}

export function isFullscreen() {
  if (typeof document === "undefined") return false;
  const d = document as FsDocument;
  return !!(d.fullscreenElement || d.webkitFullscreenElement);
}

function state(): State {
  return { isFullscreen: isFullscreen(), pendingRestore };
}
function emit() {
  const s = state();
  listeners.forEach((l) => l(s));
}

function wire() {
  if (wired || typeof document === "undefined") return;
  wired = true;
  const onChange = () => {
    if (isFullscreen()) {
      clearRestore();
    } else if (Date.now() < guardUntil) {
      // Kicked out right after a permission prompt: try to come back.
      void restore();
    }
    emit();
  };
  document.addEventListener("fullscreenchange", onChange);
  document.addEventListener("webkitfullscreenchange", onChange);
}

export function subscribe(fn: Listener) {
  wire();
  listeners.add(fn);
  fn(state());
  return () => {
    listeners.delete(fn);
  };
}

/** Request full screen. Resolves true if it worked. Safe to call repeatedly. */
export function enterFullscreen(): Promise<boolean> {
  wire();
  if (isFullscreen()) return Promise.resolve(true);
  if (inflight) return inflight;
  const el = document.documentElement as FsElement;
  inflight = (async () => {
    try {
      if (el.requestFullscreen) {
        await el.requestFullscreen({ navigationUI: "hide" });
      } else if (el.webkitRequestFullscreen) {
        el.webkitRequestFullscreen();
        await new Promise((r) => setTimeout(r, 120));
      } else {
        return false; // iPhone Safari: no full-screen API
      }
      return isFullscreen();
    } catch {
      return false; // no user gesture available right now
    } finally {
      setTimeout(() => (inflight = null), 0);
    }
  })();
  return inflight;
}

export function exitFullscreen() {
  guardUntil = 0;
  clearRestore();
  const d = document as FsDocument;
  if (d.fullscreenElement) void d.exitFullscreen().catch(() => {});
  else if (d.webkitFullscreenElement) d.webkitExitFullscreen?.();
}

function clearRestore() {
  gestureCleanup?.();
  gestureCleanup = null;
  if (pendingRestore) {
    pendingRestore = false;
    emit();
  }
}

/** Re-enter full screen on the next user gesture anywhere on the page. */
function armRestoreOnGesture() {
  if (pendingRestore) return;
  pendingRestore = true;
  const events = ["touchend", "click", "keydown"] as const;
  const handler = (e: Event) => {
    if (e instanceof KeyboardEvent && e.key === "Escape") return;
    void enterFullscreen();
  };
  events.forEach((ev) => window.addEventListener(ev, handler, { capture: true }));
  gestureCleanup = () => events.forEach((ev) => window.removeEventListener(ev, handler, { capture: true }));
  emit();
}

async function restore() {
  if (isFullscreen()) return;
  const ok = await enterFullscreen();
  if (!ok) armRestoreOnGesture();
}

/**
 * Run something that may show a browser permission prompt (microphone,
 * camera…) without losing full screen. If the app was in full screen before,
 * it is restored afterwards — automatically when the browser allows it,
 * otherwise on the next tap.
 */
export async function keepFullscreen<T>(task: () => Promise<T>): Promise<T> {
  wire();
  // Don't fight the browser while its prompt is open; restore once it's answered.
  const was = isFullscreen();
  try {
    return await task();
  } finally {
    if (was) {
      // Some browsers finish leaving full screen a moment after the prompt closes.
      guardUntil = Date.now() + 1500;
      await new Promise((r) => setTimeout(r, 60));
      await restore();
    }
  }
}
