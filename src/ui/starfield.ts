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
  private tint = '#07071a';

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
    this.target = 1.6;
    setTimeout(() => (this.target = 0.02), ms);
  }

  setTint(color: string): void {
    this.tint = color;
  }

  private frame(t: number): void {
    const dt = Math.min(50, t - (this.last || t));
    this.last = t;
    const still = reducedMotion();
    this.speed += (this.target - this.speed) * 0.08;
    const { ctx, c } = this;
    ctx.fillStyle = this.tint;
    ctx.fillRect(0, 0, c.width, c.height);
    // nebula blobs
    const g = ctx.createRadialGradient(c.width * 0.2, c.height * 0.25, 0, c.width * 0.2, c.height * 0.25, c.width * 0.6);
    g.addColorStop(0, 'rgba(110,60,200,0.22)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, c.width, c.height);
    const g2 = ctx.createRadialGradient(c.width * 0.85, c.height * 0.8, 0, c.width * 0.85, c.height * 0.8, c.width * 0.5);
    g2.addColorStop(0, 'rgba(30,140,200,0.16)');
    g2.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, c.width, c.height);
    for (const s of this.stars) {
      if (!still) {
        s.x -= (0.15 + s.z) * this.speed * dt * 0.6;
        if (s.x < -4) { s.x = c.width + 2; s.y = Math.random() * c.height; }
      }
      const tw = still ? 1 : 0.6 + 0.4 * Math.sin(t / 500 + s.tw);
      const b = Math.floor(120 + 135 * s.z * tw);
      ctx.fillStyle = s.z > 0.92 ? `rgb(${b},${b},${Math.min(255, b + 40)})` : `rgb(${b * 0.7},${b * 0.7},${b})`;
      const len = Math.max(1, Math.round(this.speed * 8 * (0.3 + s.z)));
      ctx.fillRect(Math.round(s.x), Math.round(s.y), len, 1);
      if (s.z > 0.97 && len === 1) {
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
          ctx.fillStyle = `rgba(255,255,255,${(1 - i / 8) * (s.life / 40)})`;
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
