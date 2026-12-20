import { LOOKS, drawPlanet, drawStar, type PlanetLook } from '../ui/pixelart';
import type { GameCanvas } from './canvas';
import { drawCloud } from '../ui/starfield';

const cache = new Map<string, HTMLCanvasElement>();

export const groundY = (H: number) => Math.round(H * 0.82);

/** Static scenery for a planet stage: sky, stars, a big planet in the sky, ground. Cached per size. */
export function drawBackdrop(gc: GameCanvas, lookKey: string, t = 0): void {
  const key = `${lookKey}:${gc.W}x${gc.H}`;
  let off = cache.get(key);
  if (!off) {
    off = document.createElement('canvas');
    off.width = gc.W;
    off.height = gc.H;
    paint(off, LOOKS[lookKey] ?? LOOKS.birth);
    cache.set(key, off);
  }
  gc.ctx.drawImage(off, 0, 0);
  // twinkles
  const { ctx, W, H } = gc;
  for (let i = 0; i < 6; i++) {
    const x = (i * 53 + 17) % W, y = (i * 37 + 11) % Math.round(H * 0.55);
    if (Math.sin(t / 400 + i * 1.7) > 0.6) drawStar(ctx, x, y, '#ffb627', false);
  }
}

function paint(c: HTMLCanvasElement, look: PlanetLook): void {
  const ctx = c.getContext('2d') as CanvasRenderingContext2D;
  const W = c.width, H = c.height, gy = groundY(H);
  const sky = ctx.createLinearGradient(0, 0, 0, gy);
  sky.addColorStop(0, '#bcd7ff');
  sky.addColorStop(0.6, '#ffdccb');
  sky.addColorStop(1, '#fff1dc');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);
  let s = look.seed * 9301;
  const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  // dithered light bands
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  for (let y = 0; y < gy; y += 2) if (Math.floor((y / gy) * 6) % 2) for (let x = (y / 2) % 4; x < W; x += 4) ctx.fillRect(x, y, 1, 1);
  for (let i = 0; i < 5; i++) drawCloud(ctx, rnd() * W, 8 + rnd() * gy * 0.6, 16 + rnd() * 24);
  for (let i = 0; i < (W * H) / 900; i++) {
    ctx.fillStyle = rnd() > 0.5 ? '#ffb627' : '#ff9db0';
    ctx.fillRect(Math.floor(rnd() * W), Math.floor(rnd() * gy * 0.7), 1, 1);
  }
  // a big neighbour planet in the sky
  const d = Math.round(Math.min(W, H) * 0.34);
  drawPlanet(ctx, Math.round(W * 0.8), Math.round(H * 0.2), d, { ...LOOKS.sun, ...shift(look), seed: look.seed + 3 });
  drawPlanet(ctx, Math.round(W * 0.14), Math.round(H * 0.12), Math.max(8, Math.round(d * 0.28)), { ...LOOKS.trust, craters: true, seed: look.seed + 5 });
  // ground: the planet's own surface, slightly curved
  for (let x = 0; x < W; x++) {
    const curve = Math.round(((x - W / 2) / W) ** 2 * 14);
    const top = gy + curve;
    ctx.fillStyle = '#3b2a4f';
    ctx.fillRect(x, top - 1, 1, 1);
    ctx.fillStyle = look.light;
    ctx.fillRect(x, top, 1, 2);
    ctx.fillStyle = look.base;
    ctx.fillRect(x, top + 2, 1, H - top);
    if ((x * 7 + look.seed) % 11 === 0) {
      ctx.fillStyle = look.dark;
      ctx.fillRect(x, top + 5 + ((x * 3) % 6), 3, 2);
    }
    if ((x * 13 + look.seed) % 17 === 0) {
      ctx.fillStyle = look.band ?? look.dark;
      ctx.fillRect(x, top + 12 + ((x * 5) % 9), 2, 1);
    }
  }
}

function shift(look: PlanetLook): Partial<PlanetLook> {
  // the sky planet uses a complementary palette
  return { base: look.band ?? look.dark, dark: '#b98fb0', light: look.light, band: look.base, ring: look.ring };
}
