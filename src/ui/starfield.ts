import { reducedMotion } from './dom';

interface Star { x: number; y: number; z: number; tw: number }

/** Full-screen low-res animated starfield behind every screen. */
export class Starfield {
  private c: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private stars: Star[] = [];
  private speed = 0.02;
  private target = 0.02;
  private shoot: { x: number; y: number; vx: number; vy: number; life: number } | null = null;
  private scale = 3;
  private raf = 0;
  private last = 0;
  

  constructor(parent: HTMLElement) {
    this.c = document.createElement('canvas');
    this.c.className = 'starfield pixel';
    this.c.setAttribute('aria-hidden', 'true');
    parent.prepend(this.c);
    this.ctx = this.c.getContext('2d') as CanvasRenderingContext2D;
    this.resize();
    addEventListener('resize', () => this.resize());
    this.raf = requestAnimationFrame((t) => this.frame(t));
  }

  private resize(): void {
    this.scale = innerWidth < 700 ? 2 : 3;
    this.c.width = Math.ceil(innerWidth / this.scale);
    this.c.height = Math.ceil(innerHeight / this.scale);
    const n = Math.floor((this.c.width * this.c.height) / 90);
    this.stars = Array.from({ length: n }, () => ({ x: Math.random() * this.c.width, y: Math.random() * this.c.height, z: Math.random(), tw: Math.random() * 6 }));
  }

  /** Brief hyperspace streak, used on screen transitions. */
  warp(ms = 700): void {
    if (reducedMotion()) return;
    this.target = 0.45;
    setTimeout(() => (this.target = 0.02), ms);
  }


  private clouds: { x: number; y: number; w: number; v: number }[] = [];

  private frame(t: number): void {
    const dt = Math.min(50, t - (this.last || t));
    this.last = t;
    const still = reducedMotion();
    this.speed += (this.target - this.speed) * 0.08;
    const { ctx, c } = this;
    // warm pastel sky: cream at the horizon, peach, then soft lilac up high
    const g = ctx.createLinearGradient(0, 0, 0, c.height);
    g.addColorStop(0, '#cfd8ff');
    g.addColorStop(0.45, '#ffe1cf');
    g.addColorStop(1, '#fff4df');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, c.width, c.height);
    // dithered bands for a hand-made texture
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    for (let y = 0; y < c.height; y += 2) {
      const band = Math.floor((y / c.height) * 7);
      if (band % 2) for (let x = (y / 2) % 4; x < c.width; x += 4) ctx.fillRect(x, y, 1, 1);
    }
    if (!this.clouds.length) {
      for (let i = 0; i < Math.max(4, Math.floor(c.width / 60)); i++) {
        this.clouds.push({ x: Math.random() * c.width, y: 10 + Math.random() * c.height * 0.8, w: 18 + Math.random() * 30, v: 0.004 + Math.random() * 0.006 });
      }
    }
    for (const cl of this.clouds) {
      if (!still) {
        cl.x -= cl.v * dt * (1 + this.speed * 20);
        if (cl.x < -cl.w * 2) { cl.x = c.width + cl.w; cl.y = 10 + Math.random() * c.height * 0.8; }
      }
      drawCloud(ctx, cl.x, cl.y, cl.w);
    }
    for (const s of this.stars) {
      if (!still) {
        s.x -= (0.15 + s.z) * this.speed * dt * 0.6;
        if (s.x < -4) { s.x = c.width + 2; s.y = Math.random() * c.height; }
      }
      if (s.z < 0.55) continue;
      const tw = still ? 1 : Math.sin(t / 600 + s.tw);
      if (tw < 0.1) continue;
      const len = Math.max(1, Math.round(this.speed * 8 * (0.3 + s.z)));
      ctx.fillStyle = s.z > 0.85 ? '#ffb627' : s.z > 0.7 ? '#ff9db0' : '#a58cff';
      ctx.fillRect(Math.round(s.x), Math.round(s.y), len, 1);
      if (s.z > 0.9 && tw > 0.7 && len === 1) {
        ctx.fillRect(Math.round(s.x) - 1, Math.round(s.y), 3, 1);
        ctx.fillRect(Math.round(s.x), Math.round(s.y) - 1, 1, 3);
      }
    }
    if (!still) {
      if (!this.shoot && Math.random() < 0.002) {
        this.shoot = { x: Math.random() * c.width, y: Math.random() * c.height * 0.4, vx: -1.6, vy: 0.7, life: 40 };
      }
      if (this.shoot) {
        const s = this.shoot;
        for (let i = 0; i < 8; i++) {
          ctx.fillStyle = `rgba(255,150,80,${(1 - i / 8) * (s.life / 40)})`;
          ctx.fillRect(Math.round(s.x - s.vx * i), Math.round(s.y - s.vy * i), 1, 1);
        }
        s.x += s.vx; s.y += s.vy; s.life--;
        if (s.life <= 0) this.shoot = null;
      }
    }
    this.raf = requestAnimationFrame((tt) => this.frame(tt));
  }

  destroy(): void {
    cancelAnimationFrame(this.raf);
    this.c.remove();
  }
}

/** soft pixel cloud */
export function drawCloud(ctx: CanvasRenderingContext2D, x: number, y: number, w: number): void {
  const X = Math.round(x), Y = Math.round(y), W = Math.round(w), hh = Math.round(w / 4);
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.fillRect(X, Y, W, hh);
  ctx.fillRect(X + Math.round(W * 0.2), Y - Math.round(hh * 0.8), Math.round(W * 0.4), hh);
  ctx.fillRect(X + Math.round(W * 0.5), Y - Math.round(hh * 0.5), Math.round(W * 0.35), hh);
  ctx.fillStyle = 'rgba(255,214,196,0.6)';
  ctx.fillRect(X + 1, Y + hh - 1, W - 2, 1);
}
