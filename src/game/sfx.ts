// Soft generated sounds (no audio files): rounded sine and triangle tones.
export type Sound = 'turn' | 'pickup' | 'win' | 'loss' | 'tap';

interface Tone { f: number; to?: number; at?: number; d: number; wave?: OscillatorType; vol?: number }

const sounds: Record<Sound, Tone[]> = {
  tap: [{ f: 660, d: .06, vol: .12 }],
  turn: [{ f: 392, to: 440, d: .09, wave: 'triangle', vol: .16 }],
  pickup: [{ f: 659, d: .12, vol: .18 }, { f: 988, at: .07, d: .16, vol: .14 }],
  win: [{ f: 523, d: .18, vol: .16 }, { f: 659, at: .1, d: .2, vol: .16 }, { f: 784, at: .2, d: .34, vol: .16 }],
  loss: [{ f: 330, to: 247, d: .32, wave: 'triangle', vol: .16 }],
};

export class Sfx {
  private ctx: AudioContext | null = null;
  private out: GainNode | null = null;

  constructor(public muted: boolean) {
    // Audio may start only after a user gesture.
    const wake = () => this.wake();
    window.addEventListener('pointerdown', wake, { once: true, capture: true });
    window.addEventListener('keydown', wake, { once: true, capture: true });
  }

  private wake() {
    if (this.ctx) { if (this.ctx.state === 'suspended') void this.ctx.resume(); return; }
    const AC = window.AudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.out = this.ctx.createGain();
    this.out.gain.value = .5;
    this.out.connect(this.ctx.destination);
  }

  play = (sound: Sound) => {
    if (this.muted || !this.ctx || !this.out) return;
    const now = this.ctx.currentTime;
    for (const t of sounds[sound]) {
      const o = this.ctx.createOscillator(), g = this.ctx.createGain();
      const start = now + (t.at ?? 0);
      o.type = t.wave ?? 'sine';
      o.frequency.setValueAtTime(t.f, start);
      if (t.to) o.frequency.exponentialRampToValueAtTime(t.to, start + t.d);
      g.gain.setValueAtTime(.0001, start);
      g.gain.exponentialRampToValueAtTime(t.vol ?? .15, start + .012);
      g.gain.exponentialRampToValueAtTime(.0001, start + t.d);
      o.connect(g).connect(this.out);
      o.start(start);
      o.stop(start + t.d + .03);
    }
  };
}
