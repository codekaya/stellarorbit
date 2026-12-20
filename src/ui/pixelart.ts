/** Procedural pixel art: planets, stars and small icons drawn at low resolution. */

export interface PlanetLook { base: string; dark: string; light: string; band?: string; ring?: string; seed: number; craters?: boolean }

function rng(seed: number): () => number {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13; s ^= s >>> 17; s ^= s << 5;
    return ((s >>> 0) % 10000) / 10000;
  };
}

/** Draws a shaded pixel planet of diameter d into ctx at (cx,cy). */
export function drawPlanet(ctx: CanvasRenderingContext2D, cx: number, cy: number, d: number, look: PlanetLook, spin = 0): void {
  const r = d / 2;
  const rand = rng(look.seed);
  const bands = Array.from({ length: 5 }, () => rand());
  const craters = look.craters ? Array.from({ length: 4 }, () => [rand() * 2 - 1, rand() * 2 - 1, 0.12 + rand() * 0.15]) : [];
  if (look.ring) {
    ctx.fillStyle = look.ring;
    for (let x = -r * 1.7; x <= r * 1.7; x++) {
      const y = Math.round((x / (r * 1.7)) * r * 0.25);
      if (Math.abs(x) > r * 0.9 || y > 0) ctx.fillRect(Math.round(cx + x), Math.round(cy + y + r * 0.05), 1, 1);
    }
  }
  for (let y = -r; y < r; y++) {
    for (let x = -r; x < r; x++) {
      const nx = (x + 0.5) / r, ny = (y + 0.5) / r;
      const dd = nx * nx + ny * ny;
      if (dd > 1) continue;
      let col = look.base;
      if (look.band) {
        const b = Math.floor((ny + 1) * 2.5);
        const wob = Math.sin((nx * 3 + spin + bands[b % 5] * 6)) * 0.12;
        if (Math.floor((ny + wob + 1) * 4) % 2 === 0) col = look.band;
      }
      for (const [crx, cry, crr] of craters) {
        const ox = ((crx + spin * 0.15 + 1) % 2) - 1;
        if ((nx - ox) ** 2 + (ny - cry) ** 2 < crr * crr) col = look.dark;
      }
      const light = -nx * 0.6 - ny * 0.6 + (1 - dd) * 0.4;
      if (light < -0.35 || dd > 0.86 && nx > 0) col = look.dark;
      else if (light > 0.55 && dd < 0.5) col = look.light;
      ctx.fillStyle = col;
      ctx.fillRect(Math.round(cx + x), Math.round(cy + y), 1, 1);
    }
  }
  if (look.ring) {
    ctx.fillStyle = look.ring;
    for (let x = -r * 1.7; x <= r * 1.7; x++) {
      const y = Math.round((x / (r * 1.7)) * r * 0.25);
      if (Math.abs(x) <= r * 0.9 && y <= 0) continue;
      if (Math.abs(x) <= r * 0.95) ctx.fillRect(Math.round(cx + x), Math.round(cy + y + r * 0.05) + 1, 1, 1);
    }
  }
}

/** Returns a small canvas element showing a planet; scaled by CSS with pixelated rendering. */
export function planetCanvas(look: PlanetLook, px: number, scale: number): HTMLCanvasElement {
  const pad = look.ring ? Math.ceil(px * 0.4) : 1;
  const c = document.createElement('canvas');
  c.width = px + pad * 2;
  c.height = px + 2;
  c.style.width = `${c.width * scale}px`;
  c.style.height = `${c.height * scale}px`;
  c.className = 'pixel';
  const ctx = c.getContext('2d');
  if (ctx) drawPlanet(ctx, c.width / 2, c.height / 2, px, look);
  return c;
}

/** 5x5 star sprite */
export function drawStar(ctx: CanvasRenderingContext2D, x: number, y: number, color: string, big = false): void {
  ctx.fillStyle = color;
  const X = Math.round(x), Y = Math.round(y);
  if (!big) {
    ctx.fillRect(X - 1, Y, 3, 1);
    ctx.fillRect(X, Y - 1, 1, 3);
    return;
  }
  ctx.fillRect(X - 2, Y, 5, 1);
  ctx.fillRect(X, Y - 2, 1, 5);
  ctx.fillRect(X - 1, Y - 1, 3, 3);
}

/** Pixel "XLM coin": a rocket-ish star token. 9x9 */
export function drawCoin(ctx: CanvasRenderingContext2D, x: number, y: number, t: number): void {
  const X = Math.round(x) - 4, Y = Math.round(y) - 4;
  const w = Math.max(1, Math.round(Math.abs(Math.cos(t)) * 4));
  ctx.fillStyle = '#000';
  ctx.fillRect(X + 4 - w - 1, Y, w * 2 + 3, 9);
  ctx.fillRect(X + 4 - w, Y - 1, w * 2 + 1, 11);
  ctx.fillStyle = '#ffd23f';
  ctx.fillRect(X + 4 - w, Y, w * 2 + 1, 9);
  ctx.fillStyle = '#fff6b0';
  ctx.fillRect(X + 4 - w, Y + 1, 1, 3);
  if (w > 2) {
    ctx.fillStyle = '#b8860b';
    ctx.fillRect(X + 3, Y + 2, 3, 1);
    ctx.fillRect(X + 4, Y + 3, 1, 3);
    ctx.fillRect(X + 3, Y + 6, 3, 1);
  }
}

export const LOOKS: Record<string, PlanetLook> = {
  birth: { base: '#f7c6d9', dark: '#b06b9a', light: '#fff0f6', band: '#f3a6c6', seed: 11 },
  fuel: { base: '#ff9f43', dark: '#a8441c', light: '#ffd8a0', band: '#ffbd59', seed: 22, craters: true },
  trust: { base: '#7f8fa6', dark: '#3d4a63', light: '#c9d6ea', seed: 33, craters: true },
  bridge: { base: '#3fb68b', dark: '#1d6b55', light: '#a8f0c8', band: '#2f9cd6', seed: 44 },
  gift: { base: '#9b6bff', dark: '#4b2a9c', light: '#d8c4ff', band: '#c08bff', ring: '#ffd23f', seed: 55 },
  dojo: { base: '#e84a5f', dark: '#7a1f2e', light: '#ffb0b8', band: '#ff7a5c', seed: 66 },
  y2026: { base: '#4de8ff', dark: '#1a6f9c', light: '#d6fbff', band: '#7c9cff', ring: '#ffffff', seed: 77 },
  sun: { base: '#ffd23f', dark: '#ff8c1a', light: '#fff6b0', seed: 1 },
};
