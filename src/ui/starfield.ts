import { reducedMotion } from './dom';
import { drawSparkle } from './art';

interface Mote { x: number; y: number; r: number; v: number; ph: number; c: string }

/** Full-screen soft peach sky behind every screen: drifting light motes and sparkles. */
export class Starfield {
  private c: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private motes: Mote[] = [];
  private raf = 0;
  private last = 0;
  private boost = 0;
  private w = 0;
  private h = 0;

  constructor(parent: HTMLElement) {
    this.c = document.createElement('canvas');
    this.c.className = 'starfield';
    this.c.setAttribute('aria-hidden', 'true');
    parent.prepend(this.c);
    this.ctx = this.c.getContext('2d') as CanvasRenderingContext2D;
    this.resize();
    addEventListener('resize', () => this.resize());
    this.raf = requestAnimationFrame((t) => this.frame(t));
  }

  private resize(): void {
    const dpr = Math.min(2, devicePixelRatio || 1);
    this.w = innerWidth;
    this.h = innerHeight;
    this.c.width = Math.round(this.w * dpr);
    this.c.height = Math.round(this.h * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round((this.w * this.h) / 16000);
    const cols = ['#ffffff', '#ffd9a8', '#ffc2cf', '#d9ccff'];
    this.motes = Array.from({ length: n }, (_, i) => ({
      x: Math.random() * this.w, y: Math.random() * this.h, r: 1 + Math.random() * 2.2,
      v: 0.004 + Math.random() * 0.01, ph: Math.random() * 6, c: cols[i % cols.length],
    }));
  }

  /** A gentle whoosh of motion on screen changes. */
  warp(ms = 600): void {
    if (reducedMotion()) return;
    this.boost = 1;
    setTimeout(() => (this.boost = 0), ms);
  }

  private frame(t: number): void {
    const dt = Math.min(50, t - (this.last || t));
    this.last = t;
    const still = reducedMotion();
    const { ctx, w, h } = this;
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#ffeee6');
    g.addColorStop(0.55, '#ffe0d6');
    g.addColorStop(1, '#ffd2cc');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    const glow = ctx.createRadialGradient(w * 0.75, h * 0.15, 0, w * 0.75, h * 0.15, Math.max(w, h) * 0.6);
    glow.addColorStop(0, 'rgba(255,240,200,0.55)');
    glow.addColorStop(1, 'rgba(255,240,200,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);
    for (const m of this.motes) {
      if (!still) {
        m.y -= m.v * dt * (1 + this.boost * 14);
        m.x += Math.sin(t / 2000 + m.ph) * 0.05;
        if (m.y < -5) { m.y = h + 5; m.x = Math.random() * w; }
      }
      ctx.globalAlpha = still ? 0.7 : 0.45 + 0.35 * Math.sin(t / 900 + m.ph);
      if (m.r > 2.6) drawSparkle(ctx, m.x, m.y, m.r * 1.6, m.c);
      else {
        ctx.fillStyle = m.c;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
    this.raf = requestAnimationFrame((tt) => this.frame(tt));
  }

  destroy(): void {
    cancelAnimationFrame(this.raf);
    this.c.remove();
  }
}
