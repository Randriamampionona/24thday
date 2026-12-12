/**
 * Sound engine (Web Audio API) — no audio files needed, and light enough for phones.
 *
 * Why it's built this way: synthesising every note live (several oscillators +
 * a live reverb per note) is too heavy for phones and makes the audio crackle.
 * Instead, every sound is rendered ONCE, offline, into small audio buffers while
 * the first screen is showing (OfflineAudioContext needs no user tap). Playing a
 * sound afterwards is just one buffer source → master volume → limiter, which
 * costs almost nothing.
 *
 * The "Happy Birthday" melody is public domain.
 */

type Note = [freq: number, beats: number];

const N: Record<string, number> = {
  C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.0, A4: 440.0, B4: 493.88,
  C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.0, B5: 987.77,
  C6: 1046.5, D6: 1174.66, E6: 1318.51,
};

const HAPPY_BIRTHDAY: Note[] = [
  [N.G4, 0.75], [N.G4, 0.25], [N.A4, 1], [N.G4, 1], [N.C5, 1], [N.B4, 2],
  [N.G4, 0.75], [N.G4, 0.25], [N.A4, 1], [N.G4, 1], [N.D5, 1], [N.C5, 2],
  [N.G4, 0.75], [N.G4, 0.25], [N.G5, 1], [N.E5, 1], [N.C5, 1], [N.B4, 1], [N.A4, 2],
  [N.F5, 0.75], [N.F5, 0.25], [N.E5, 1], [N.C5, 1], [N.D5, 1], [N.C5, 3],
];
const BPM = 100;

// Soft pentatonic in C for the ambient "music box" sparkle.
const AMBIENT = [N.C5, N.D5, N.E5, N.G5, N.A5, N.C6, N.D6, N.E6, N.G4, N.A4];

/** Sample rate of the pre-rendered buffers: plenty for a music box, half the memory of 48 kHz. */
const SR = 32000;

type Bank = {
  melody: AudioBuffer;
  ambient: AudioBuffer[];
  chime: AudioBuffer;
  sparkle: AudioBuffer;
  tick: AudioBuffer;
  pops: AudioBuffer[];
  whoosh: AudioBuffer;
  blow: AudioBuffer;
};

/* ---------- offline rendering helpers ---------- */

type OCtx = OfflineAudioContext;

function offline(seconds: number): OCtx {
  const O = window.OfflineAudioContext || (window as unknown as { webkitOfflineAudioContext: typeof OfflineAudioContext }).webkitOfflineAudioContext;
  return new O(1, Math.ceil(seconds * SR), SR);
}

function impulse(ctx: OCtx, seconds: number) {
  const len = Math.floor(SR * seconds);
  const buf = ctx.createBuffer(1, len, SR);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
  return buf;
}

/** Output bus with a baked-in reverb (only ever runs offline). */
function bus(ctx: OCtx, wetAmount = 0.35) {
  const dry = ctx.createGain();
  dry.connect(ctx.destination);
  if (wetAmount > 0) {
    const rev = ctx.createConvolver();
    rev.buffer = impulse(ctx, 2.2);
    const wet = ctx.createGain();
    wet.gain.value = wetAmount;
    dry.connect(rev).connect(wet).connect(ctx.destination);
  }
  return dry;
}

/** One music-box "tine": fundamental + bright inharmonic partials. */
function tine(ctx: OCtx, out: AudioNode, freq: number, when: number, vel = 0.22, decay = 1.6) {
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, when);
  g.gain.exponentialRampToValueAtTime(vel, when + 0.006);
  g.gain.exponentialRampToValueAtTime(0.0001, when + decay);
  g.connect(out);
  [
    [1, 1],
    [2.0, 0.28],
    [3.01, 0.12],
    [5.4, 0.05],
  ].forEach(([mult, amp]) => {
    if (freq * mult > SR / 2 - 500) return;
    const o = ctx.createOscillator();
    const a = ctx.createGain();
    o.type = "sine";
    o.frequency.value = freq * mult;
    a.gain.value = amp;
    o.connect(a).connect(g);
    o.start(when);
    o.stop(when + decay + 0.05);
  });
}

function noiseSource(ctx: OCtx, dur: number) {
  const buf = ctx.createBuffer(1, Math.floor(SR * dur), SR);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource();
  src.buffer = buf;
  return src;
}

/** Scale a buffer so its loudest sample sits at `peak` (keeps every sound clean). */
function normalize(buf: AudioBuffer, peak: number) {
  const d = buf.getChannelData(0);
  let max = 0;
  for (let i = 0; i < d.length; i++) {
    const v = Math.abs(d[i]);
    if (v > max) max = v;
  }
  if (max > 0) {
    const k = peak / max;
    for (let i = 0; i < d.length; i++) d[i] *= k;
  }
  return buf;
}

async function renderBank(): Promise<Bank> {
  const beat = 60 / BPM;
  const melodySeconds = HAPPY_BIRTHDAY.reduce((t, [, b]) => t + b * beat, 0) + 3;

  const melody = () => {
    const ctx = offline(melodySeconds);
    const out = bus(ctx, 0.35);
    let t = 0.05;
    for (const [f, b] of HAPPY_BIRTHDAY) {
      tine(ctx, out, f, t, 0.2, Math.max(1.2, b * beat * 1.6));
      if (b >= 1) tine(ctx, out, f / 2, t, 0.07, 1.8);
      t += b * beat;
    }
    return ctx.startRendering();
  };

  const ambient = AMBIENT.map((f) => () => {
    const ctx = offline(3);
    tine(ctx, bus(ctx, 0.4), f, 0.01, 0.1, 2.4);
    return ctx.startRendering();
  });

  const chime = () => {
    const ctx = offline(2);
    const out = bus(ctx, 0.3);
    [N.C5, N.E5, N.G5, N.C6].forEach((f, i) => tine(ctx, out, f, 0.01 + i * 0.07, 0.14, 1.3));
    return ctx.startRendering();
  };

  const sparkle = () => {
    const ctx = offline(1.4);
    const out = bus(ctx, 0.3);
    [N.E6, N.G5, N.C6].forEach((f, i) => tine(ctx, out, f, 0.01 + i * 0.05, 0.08, 0.9));
    return ctx.startRendering();
  };

  const tick = () => {
    const ctx = offline(0.35);
    tine(ctx, bus(ctx, 0), N.C6, 0.003, 0.08, 0.25);
    return ctx.startRendering();
  };

  const pops = [1, 1.06, 1.12].map((pitch) => () => {
    const ctx = offline(1);
    const out = bus(ctx, 0.15);
    const src = noiseSource(ctx, 0.25);
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(1800, 0);
    bp.frequency.exponentialRampToValueAtTime(300, 0.15);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.9, 0);
    g.gain.exponentialRampToValueAtTime(0.001, 0.18);
    src.connect(bp).connect(g).connect(out);
    src.start(0);
    tine(ctx, out, N.G5 * pitch, 0.08, 0.1, 0.7);
    return ctx.startRendering();
  });

  const whoosh = () => {
    const ctx = offline(1);
    const src = noiseSource(ctx, 0.9);
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.Q.value = 0.8;
    bp.frequency.setValueAtTime(300, 0);
    bp.frequency.exponentialRampToValueAtTime(3200, 0.6);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, 0);
    g.gain.exponentialRampToValueAtTime(0.35, 0.25);
    g.gain.exponentialRampToValueAtTime(0.0001, 0.85);
    src.connect(bp).connect(g).connect(ctx.destination);
    src.start(0);
    return ctx.startRendering();
  };

  const blow = () => {
    const ctx = offline(0.8);
    const src = noiseSource(ctx, 0.7);
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 900;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, 0);
    g.gain.exponentialRampToValueAtTime(0.5, 0.08);
    g.gain.exponentialRampToValueAtTime(0.0001, 0.6);
    src.connect(lp).connect(g).connect(ctx.destination);
    src.start(0);
    return ctx.startRendering();
  };

  // One at a time (gentle on phones), small UI sounds first, then the melody, then ambience.
  const jobs = [tick, chime, sparkle, whoosh, blow, ...pops, melody, ...ambient];
  const out: AudioBuffer[] = [];
  for (const job of jobs) {
    out.push(await job());
    await new Promise((r) => setTimeout(r, 0)); // let the page breathe between renders
  }
  const [tk, ch, sp, wh, bl, ...rest] = out;
  const p = rest.slice(0, 3);
  const mel = rest[3];
  const amb = rest.slice(4);

  return {
    melody: normalize(mel, 0.85),
    ambient: amb.map((b) => normalize(b, 0.32)),
    chime: normalize(ch, 0.5),
    sparkle: normalize(sp, 0.35),
    tick: normalize(tk, 0.25),
    pops: p.map((b) => normalize(b, 0.6)),
    whoosh: normalize(wh, 0.35),
    blow: normalize(bl, 0.5),
  };
}

/* ---------- realtime engine ---------- */

const MASTER = 0.8;

class SoundEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private bank: Bank | null = null;
  private preparing: Promise<void> | null = null;
  private ambientOn = false;
  private ambientTimer: ReturnType<typeof setTimeout> | null = null;
  private melodySrc: AudioBufferSourceNode | null = null;
  private melodyUntil = 0;
  private pendingMelodyAt = 0;
  private voices = 0;
  private _muted = false;
  private listeners = new Set<(muted: boolean) => void>();
  private visibilityWired = false;

  get muted() {
    return this._muted;
  }

  /** Pre-render every sound. Safe to call early (no user gesture needed) and more than once. */
  prepare() {
    if (typeof window === "undefined") return Promise.resolve();
    if (!this.preparing) {
      this.preparing = renderBank()
        .then((bank) => {
          this.bank = bank;
          // A melody asked for while we were still rendering: play it now if it's recent.
          if (this.pendingMelodyAt && performance.now() - this.pendingMelodyAt < 5000) this.playMelody();
          this.pendingMelodyAt = 0;
        })
        .catch(() => {
          this.preparing = null; // allow a retry later
        });
    }
    return this.preparing;
  }

  /** Must be called from a user gesture (click / tap). */
  unlock() {
    if (typeof window === "undefined") return;
    void this.prepare();
    if (!this.ctx) {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!Ctx) return;
      // iPhone: play through the silent switch like a media app (Safari 17+).
      try {
        const session = (navigator as unknown as { audioSession?: { type: string } }).audioSession;
        if (session) session.type = "playback";
      } catch {
        /* ignore */
      }
      // "playback" = bigger audio buffers → no crackling on phones (latency doesn't matter here).
      try {
        this.ctx = new Ctx({ latencyHint: "playback" });
      } catch {
        this.ctx = new Ctx();
      }
      const limiter = this.ctx.createDynamicsCompressor();
      limiter.threshold.value = -6;
      limiter.knee.value = 4;
      limiter.ratio.value = 12;
      limiter.attack.value = 0.003;
      limiter.release.value = 0.2;
      this.master = this.ctx.createGain();
      this.master.gain.value = this._muted ? 0 : MASTER;
      this.master.connect(limiter).connect(this.ctx.destination);
      // iOS needs a sound started inside the gesture to fully unlock.
      const silent = this.ctx.createBuffer(1, 1, this.ctx.sampleRate);
      const s = this.ctx.createBufferSource();
      s.buffer = silent;
      s.connect(this.ctx.destination);
      s.start(0);
      this.wireVisibility();
    }
    if (this.ctx.state === "suspended" && !this._muted) void this.ctx.resume().catch(() => {});
  }

  private wireVisibility() {
    if (this.visibilityWired) return;
    this.visibilityWired = true;
    // Stop the audio thread entirely while the tab/app is in the background.
    document.addEventListener("visibilitychange", () => {
      if (!this.ctx) return;
      if (document.hidden) void this.ctx.suspend().catch(() => {});
      else if (!this._muted) void this.ctx.resume().catch(() => {});
    });
  }

  onChange(fn: (muted: boolean) => void) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  setMuted(m: boolean) {
    this._muted = m;
    const ctx = this.ctx;
    if (ctx && this.master) {
      const now = ctx.currentTime;
      this.master.gain.cancelScheduledValues(now);
      this.master.gain.setValueAtTime(this.master.gain.value, now);
      this.master.gain.linearRampToValueAtTime(m ? 0 : MASTER, now + 0.2);
      if (m) {
        // Fully pause the audio thread when muted — saves battery and CPU.
        setTimeout(() => this._muted && void ctx.suspend().catch(() => {}), 260);
      } else {
        void ctx.resume().catch(() => {});
      }
    }
    this.listeners.forEach((l) => l(m));
  }

  toggle() {
    this.unlock();
    this.setMuted(!this._muted);
  }

  /** Play a pre-rendered buffer. Cheap: one source + one gain node, auto-cleaned. */
  private play(buf: AudioBuffer | undefined, gain = 1, when = 0) {
    const ctx = this.ctx;
    // A suspended context (iOS right after the tap) still queues the sound; it plays on resume.
    if (!ctx || !this.master || !buf || this._muted || ctx.state === "closed") return null;
    if (this.voices > 14) return null; // hard cap on overlapping sounds
    const src = ctx.createBufferSource();
    src.buffer = buf;
    let node: AudioNode = src;
    if (gain !== 1) {
      const g = ctx.createGain();
      g.gain.value = gain;
      src.connect(g);
      node = g;
    }
    node.connect(this.master);
    this.voices++;
    src.onended = () => {
      this.voices--;
      src.disconnect();
      if (node !== src) node.disconnect();
    };
    src.start(ctx.currentTime + when);
    return src;
  }

  startAmbient() {
    if (this.ambientOn) return;
    this.ambientOn = true;
    const loop = () => {
      if (!this.ambientOn) return;
      const ctx = this.ctx;
      if (this.bank && ctx && !document.hidden && ctx.currentTime > this.melodyUntil) {
        const amb = this.bank.ambient;
        const i = Math.floor(Math.random() * amb.length);
        this.play(amb[i], 0.6 + Math.random() * 0.4);
        if (Math.random() < 0.25) this.play(amb[(i + 3) % amb.length], 0.5, 0.18);
      }
      this.ambientTimer = setTimeout(loop, 900 + Math.random() * 1300);
    };
    loop();
  }

  stopAmbient() {
    this.ambientOn = false;
    if (this.ambientTimer) clearTimeout(this.ambientTimer);
    this.ambientTimer = null;
  }

  /** The tempo is baked into the pre-rendered melody; the argument is kept for compatibility. */
  playMelody(_bpm?: number) {
    void _bpm;
    if (!this.bank) {
      this.pendingMelodyAt = performance.now();
      return;
    }
    if (!this.ctx) return;
    // Never stack two melodies on top of each other.
    try {
      this.melodySrc?.stop();
    } catch {
      /* already stopped */
    }
    this.melodySrc = this.play(this.bank.melody, 1);
    if (this.melodySrc) this.melodyUntil = this.ctx.currentTime + this.bank.melody.duration - 2.5;
  }

  chime() {
    this.play(this.bank?.chime);
  }
  sparkle() {
    this.play(this.bank?.sparkle);
  }
  tick() {
    this.play(this.bank?.tick);
  }
  pop() {
    const p = this.bank?.pops;
    if (p) this.play(p[Math.floor(Math.random() * p.length)]);
  }
  whoosh() {
    this.play(this.bank?.whoosh);
  }
  blow() {
    this.play(this.bank?.blow);
  }
}

export const sound = new SoundEngine();
