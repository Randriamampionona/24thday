/**
 * Tiny synthesised sound engine (Web Audio API) — no audio files needed.
 * A soft music box plays generative ambience, and the "Happy Birthday"
 * melody (public domain) at key moments.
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

// Soft pentatonic in C for the ambient "music box" sparkle.
const AMBIENT = [N.C5, N.D5, N.E5, N.G5, N.A5, N.C6, N.D6, N.E6, N.G4, N.A4];

class SoundEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private reverb: ConvolverNode | null = null;
  private ambientTimer: ReturnType<typeof setTimeout> | null = null;
  private melodyUntil = 0;
  private _muted = false;
  private listeners = new Set<(muted: boolean) => void>();

  get muted() {
    return this._muted;
  }

  /** Must be called from a user gesture (click / tap). */
  unlock() {
    if (typeof window === "undefined") return;
    if (!this.ctx) {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!Ctx) return;
      this.ctx = new Ctx();
      this.master = this.ctx.createGain();
      this.master.gain.value = this._muted ? 0 : 0.55;
      this.reverb = this.ctx.createConvolver();
      this.reverb.buffer = this.makeImpulse(2.4);
      const wet = this.ctx.createGain();
      wet.gain.value = 0.35;
      this.reverb.connect(wet).connect(this.master);
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === "suspended") void this.ctx.resume();
  }

  onChange(fn: (muted: boolean) => void) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  setMuted(m: boolean) {
    this._muted = m;
    if (this.ctx && this.master) {
      this.master.gain.cancelScheduledValues(this.ctx.currentTime);
      this.master.gain.linearRampToValueAtTime(m ? 0 : 0.55, this.ctx.currentTime + 0.25);
    }
    this.listeners.forEach((l) => l(m));
  }

  toggle() {
    this.unlock();
    this.setMuted(!this._muted);
  }

  private makeImpulse(seconds: number) {
    const ctx = this.ctx!;
    const len = Math.floor(ctx.sampleRate * seconds);
    const buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = buf.getChannelData(c);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
    }
    return buf;
  }

  /** One music-box "tine". */
  private tine(freq: number, when: number, vel = 0.22, decay = 1.6) {
    const ctx = this.ctx!;
    const out = ctx.createGain();
    out.gain.setValueAtTime(0.0001, when);
    out.gain.exponentialRampToValueAtTime(vel, when + 0.006);
    out.gain.exponentialRampToValueAtTime(0.0001, when + decay);
    out.connect(this.master!);
    out.connect(this.reverb!);
    // fundamental + bright inharmonic partials = music box
    [
      [1, 1],
      [2.0, 0.28],
      [3.01, 0.12],
      [5.4, 0.05],
    ].forEach(([mult, amp]) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = "sine";
      o.frequency.value = freq * mult;
      g.gain.value = amp;
      o.connect(g).connect(out);
      o.start(when);
      o.stop(when + decay + 0.05);
    });
  }

  startAmbient() {
    if (!this.ctx || this.ambientTimer) return;
    const loop = () => {
      if (this.ctx && this.ctx.currentTime > this.melodyUntil) {
        const f = AMBIENT[Math.floor(Math.random() * AMBIENT.length)];
        this.tine(f, this.ctx.currentTime + 0.02, 0.05 + Math.random() * 0.05, 2.6);
        if (Math.random() < 0.3) this.tine(f * 1.5, this.ctx.currentTime + 0.18, 0.03, 2.2);
      }
      this.ambientTimer = setTimeout(loop, 700 + Math.random() * 1300);
    };
    loop();
  }

  stopAmbient() {
    if (this.ambientTimer) clearTimeout(this.ambientTimer);
    this.ambientTimer = null;
  }

  playMelody(bpm = 96) {
    if (!this.ctx) return;
    const beat = 60 / bpm;
    let t = this.ctx.currentTime + 0.1;
    for (const [f, b] of HAPPY_BIRTHDAY) {
      this.tine(f, t, 0.2, Math.max(1.2, b * beat * 1.6));
      // gentle lower octave on strong notes
      if (b >= 1) this.tine(f / 2, t, 0.07, 1.8);
      t += b * beat;
    }
    this.melodyUntil = t + 0.5;
  }

  chime() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime + 0.01;
    [N.C5, N.E5, N.G5, N.C6].forEach((f, i) => this.tine(f, t + i * 0.07, 0.14, 1.4));
  }

  sparkle() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime + 0.01;
    [N.E6, N.G5, N.C6].forEach((f, i) => this.tine(f, t + i * 0.05, 0.06, 0.9));
  }

  tick() {
    if (!this.ctx) return;
    this.tine(N.C6, this.ctx.currentTime + 0.005, 0.05, 0.25);
  }

  private noise(dur: number) {
    const ctx = this.ctx!;
    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    return src;
  }

  pop() {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const src = this.noise(0.25);
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(1800, t);
    bp.frequency.exponentialRampToValueAtTime(300, t + 0.15);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.9, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
    src.connect(bp).connect(g).connect(this.master!);
    src.start(t);
    // a happy blip after the pop
    this.tine(N.G5 * (1 + Math.random() * 0.12), t + 0.08, 0.08, 0.7);
  }

  whoosh() {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const src = this.noise(0.9);
    const lp = ctx.createBiquadFilter();
    lp.type = "bandpass";
    lp.Q.value = 0.8;
    lp.frequency.setValueAtTime(300, t);
    lp.frequency.exponentialRampToValueAtTime(3200, t + 0.6);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.35, t + 0.25);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.85);
    src.connect(lp).connect(g).connect(this.master!);
    src.start(t);
  }

  blow() {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const src = this.noise(0.7);
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 900;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.5, t + 0.08);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.6);
    src.connect(lp).connect(g).connect(this.master!);
    src.start(t);
  }
}

export const sound = new SoundEngine();
