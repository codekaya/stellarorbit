import { charInfo, charUrl } from '../ui/chars';

const imgCache = new Map<string, HTMLImageElement>();

export function charImage(id: string): HTMLImageElement {
  let img = imgCache.get(id);
  if (!img) {
    img = new Image();
    img.src = charUrl(id);
    imgCache.set(id, img);
  }
  return img;
}

/** A low-res canvas that fills its parent at an integer scale. */
export class GameCanvas {
  el: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  W = 0;
  H = 0;
  scale = 2;
  /** sprite multiplier that keeps characters readable on tall phone stages */
  unit = 1;
  private ro: ResizeObserver | null = null;
  onResize: (() => void) | null = null;

  constructor(private parent: HTMLElement, cls = 'game') {
    this.el = document.createElement('canvas');
    this.el.className = cls;
    parent.append(this.el);
    this.ctx = this.el.getContext('2d') as CanvasRenderingContext2D;
    this.fit();
    if (typeof ResizeObserver !== 'undefined') {
      this.ro = new ResizeObserver(() => this.fit());
      this.ro.observe(parent);
    }
  }

  fit(): void {
    const r = this.parent.getBoundingClientRect();
    const w = Math.max(100, r.width), hgt = Math.max(100, r.height);
    this.scale = Math.max(2, Math.floor(Math.min(w, hgt) / 150));
    const W = Math.ceil(w / this.scale), H = Math.ceil(hgt / this.scale);
    if (W === this.W && H === this.H) return;
    this.W = W;
    this.H = H;
    this.unit = Math.max(1, Math.round(H / 160));
    const dpr = Math.min(2, devicePixelRatio || 1);
    this.el.width = Math.round(W * this.scale * dpr);
    this.el.height = Math.round(H * this.scale * dpr);
    this.el.style.width = `${W * this.scale}px`;
    this.el.style.height = `${H * this.scale}px`;
    this.ctx.setTransform(this.scale * dpr, 0, 0, this.scale * dpr, 0, 0);
    this.ctx.imageSmoothingEnabled = false;
    this.onResize?.();
  }

  /** client coords -> logical canvas coords */
  toLocal(e: { clientX: number; clientY: number }): { x: number; y: number } {
    const r = this.el.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * this.W, y: ((e.clientY - r.top) / r.height) * this.H };
  }

  /** logical -> parent-relative CSS px (for DOM popups) */
  toCss(x: number, y: number): { x: number; y: number } {
    const r = this.el.getBoundingClientRect();
    const pr = this.parent.getBoundingClientRect();
    return { x: r.left - pr.left + (x / this.W) * r.width, y: r.top - pr.top + (y / this.H) * r.height };
  }

  drawChar(id: string, x: number, y: number, flip = false, mult = 1): void {
    const img = charImage(id);
    if (!img.complete || !img.naturalWidth) return;
    const c = charInfo(id);
    const w = c.w * mult, hh = c.h * mult;
    const X = Math.round(x - w / 2), Y = Math.round(y - hh);
    if (flip) {
      this.ctx.save();
      this.ctx.translate(X + w, Y);
      this.ctx.scale(-1, 1);
      this.ctx.drawImage(img, 0, 0, w, hh);
      this.ctx.restore();
    } else this.ctx.drawImage(img, X, Y, w, hh);
  }

  /** Text with a soft white halo. size is in CSS px. */
  text(s: string, x: number, y: number, color = '#3d3256', size = 15, align: CanvasTextAlign = 'center'): void {
    const { ctx } = this;
    ctx.font = `700 ${size / this.scale}px Nunito, system-ui, sans-serif`;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 4 / this.scale;
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.strokeText(s, x, y);
    ctx.fillStyle = color;
    ctx.fillText(s, x, y);
  }

  /** clears to transparent */
  clear(): void {
    this.ctx.clearRect(0, 0, this.W, this.H);
  }

  destroy(): void {
    this.ro?.disconnect();
    this.el.remove();
  }
}

/** requestAnimationFrame loop with dt in ms (capped). Returns stop(). */
export function loop(fn: (dt: number, t: number) => void): () => void {
  let raf = 0, last = 0, alive = true;
  const step = (t: number) => {
    if (!alive) return;
    const dt = Math.min(50, t - (last || t));
    last = t;
    fn(dt, t);
    raf = requestAnimationFrame(step);
  };
  raf = requestAnimationFrame(step);
  return () => { alive = false; cancelAnimationFrame(raf); };
}

export interface Particle { x: number; y: number; vx: number; vy: number; life: number; max: number; color: string; size: number }

export class Particles {
  list: Particle[] = [];
  burst(x: number, y: number, colors: string[], n = 14, speed = 1.6, gravity = true): void {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = speed * (0.4 + Math.random());
      this.list.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - (gravity ? 1 : 0), life: 0, max: 30 + Math.random() * 25, color: colors[i % colors.length], size: Math.random() < 0.3 ? 2 : 1 });
    }
  }
  update(dt: number, gravity = 0.06): void {
    const k = dt / 16.7;
    for (const p of this.list) {
      p.x += p.vx * k;
      p.y += p.vy * k;
      p.vy += gravity * k;
      p.life += k;
    }
    this.list = this.list.filter((p) => p.life < p.max);
  }
  draw(ctx: CanvasRenderingContext2D): void {
    for (const p of this.list) {
      ctx.globalAlpha = Math.max(0, 1 - p.life / p.max);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * 0.75, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
}
