/** Tiny WebAudio synth: every sound is generated, no audio files. */
type Wave = OscillatorType;

interface Note { f: number; f2?: number; d: number; t?: number; wave?: Wave; vol?: number }

export class Sfx {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private lastBlip = 0;
  muted: boolean;

  constructor(muted: boolean) {
    this.muted = muted;
  }

  /** Must be called from a user gesture at least once. */
  unlock(): void {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') void this.ctx.resume();
      return;
    }
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.22;
    this.master.connect(this.ctx.destination);
  }

  setMuted(m: boolean): void {
    this.muted = m;
  }

  private play(notes: Note[]): void {
    if (this.muted || !this.ctx || !this.master) return;
    const now = this.ctx.currentTime;
    for (const n of notes) {
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      const t0 = now + (n.t ?? 0);
      o.type = n.wave ?? 'square';
      o.frequency.setValueAtTime(n.f, t0);
      if (n.f2) o.frequency.exponentialRampToValueAtTime(n.f2, t0 + n.d);
      const v = n.vol ?? 0.5;
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(v, t0 + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + n.d);
      o.connect(g).connect(this.master);
      o.start(t0);
      o.stop(t0 + n.d + 0.02);
    }
  }

  private noise(d: number, vol = 0.4, t = 0, hp = 800): void {
    if (this.muted || !this.ctx || !this.master) return;
    const len = Math.floor(this.ctx.sampleRate * d);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const filt = this.ctx.createBiquadFilter();
    filt.type = 'highpass';
    filt.frequency.value = hp;
    const g = this.ctx.createGain();
    g.gain.value = vol;
    src.connect(filt).connect(g).connect(this.master);
    src.start(this.ctx.currentTime + t);
  }

  /** typewriter blip, rate limited */
  blip(pitch = 1): void {
    const now = performance.now();
    if (now - this.lastBlip < 45) return;
    this.lastBlip = now;
    this.play([{ f: 520 * pitch + Math.random() * 60, d: 0.04, wave: 'square', vol: 0.18 }]);
  }
  tap(): void { this.play([{ f: 660, f2: 880, d: 0.06, vol: 0.3 }]); }
  select(): void { this.play([{ f: 440, d: 0.05, vol: 0.3 }, { f: 880, d: 0.08, t: 0.05, vol: 0.3 }]); }
  back(): void { this.play([{ f: 500, f2: 300, d: 0.1, vol: 0.25 }]); }
  coin(): void { this.play([{ f: 988, d: 0.06, vol: 0.35 }, { f: 1319, d: 0.16, t: 0.06, vol: 0.35 }]); }
  crack(n = 0): void { this.noise(0.08, 0.35, 0, 1200); this.play([{ f: 220 + n * 30, f2: 120, d: 0.08, wave: 'triangle', vol: 0.5 }]); }
  hit(): void { this.noise(0.12, 0.5, 0, 300); this.play([{ f: 160, f2: 60, d: 0.15, wave: 'triangle', vol: 0.6 }]); }
  clang(): void { this.play([{ f: 1200, f2: 900, d: 0.18, wave: 'square', vol: 0.2 }, { f: 1800, f2: 1500, d: 0.12, wave: 'sine', vol: 0.3 }]); this.noise(0.05, 0.3, 0, 3000); }
  fail(): void { this.play([{ f: 330, d: 0.12, vol: 0.3 }, { f: 262, d: 0.12, t: 0.12, vol: 0.3 }, { f: 196, f2: 150, d: 0.3, t: 0.24, vol: 0.3 }]); }
  whoosh(): void { this.noise(0.35, 0.25, 0, 1500); }
  rune(i: number): void { const f = [523, 659, 784, 988][i % 4]; this.play([{ f, d: 0.18, wave: 'triangle', vol: 0.5 }, { f: f * 2, d: 0.1, wave: 'sine', vol: 0.15 }]); }
  star(i = 0): void { const f = 784 * Math.pow(1.26, i); this.play([{ f, d: 0.08, vol: 0.3 }, { f: f * 1.5, d: 0.2, t: 0.07, vol: 0.3 }]); }
  confirm(): void {
    this.play([
      { f: 523, d: 0.1, vol: 0.3 }, { f: 659, d: 0.1, t: 0.1, vol: 0.3 },
      { f: 784, d: 0.1, t: 0.2, vol: 0.3 }, { f: 1047, d: 0.3, t: 0.3, vol: 0.3 },
    ]);
  }
  fanfare(): void {
    this.play([
      { f: 523, d: 0.12, vol: 0.3 }, { f: 523, d: 0.12, t: 0.13, vol: 0.3 }, { f: 523, d: 0.12, t: 0.26, vol: 0.3 },
      { f: 698, d: 0.5, t: 0.4, vol: 0.3 }, { f: 880, d: 0.5, t: 0.4, wave: 'triangle', vol: 0.25 },
      { f: 784, d: 0.15, t: 0.9, vol: 0.3 }, { f: 1047, d: 0.6, t: 1.05, vol: 0.3 }, { f: 1319, d: 0.6, t: 1.05, wave: 'triangle', vol: 0.2 },
    ]);
  }
  tick(): void { this.play([{ f: 1500, d: 0.02, wave: 'sine', vol: 0.12 }]); }
}
