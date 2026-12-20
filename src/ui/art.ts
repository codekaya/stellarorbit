/**
 * Soft, flat vector art (Monument Valley / Islanders direction): floating island-planets
 * with layered striped undersides, pastel skies, gentle shadows. Pixel art is kept only
 * for the characters.
 */

export interface IslandLook {
  top: string;
  topHi: string;
  bands: string[];
  prop: 'egg' | 'tree' | 'tower' | 'arch' | 'dome' | 'torii' | 'ring' | 'none';
  accent: string;
}

export const ISLANDS: Record<string, IslandLook> = {
  birth: { top: '#ffd0da', topHi: '#ffe6ec', bands: ['#ffa8bd', '#ffd98a', '#8ed8c8', '#ff8fa8', '#4b3f72'], prop: 'egg', accent: '#ff8fa8' },
  fuel: { top: '#ffd98f', topHi: '#ffecc0', bands: ['#ffb35c', '#ff8c7a', '#ffe1a8', '#f6a04d', '#5a4a86'], prop: 'tree', accent: '#ff9b4a' },
  trust: { top: '#c9dcf5', topHi: '#e3eefb', bands: ['#97b6e6', '#f7d590', '#86cfc6', '#7a95d6', '#3e4677'], prop: 'tower', accent: '#6f8fd8' },
  bridge: { top: '#a8e6cf', topHi: '#d2f5e6', bands: ['#64c9ac', '#ffd27f', '#ff9f8f', '#4fb39a', '#3b5878'], prop: 'arch', accent: '#3fb38f' },
  gift: { top: '#dccdff', topHi: '#eee6ff', bands: ['#b9a2ff', '#ffb8cb', '#ffe28f', '#a58cf2', '#4a3a7d'], prop: 'dome', accent: '#9b7bff' },
  dojo: { top: '#ffb3ad', topHi: '#ffd6d2', bands: ['#ff8a84', '#ffd98a', '#8ed8c8', '#f06c6c', '#463a6e'], prop: 'torii', accent: '#f0645e' },
  y2026: { top: '#b4e6ff', topHi: '#dcf4ff', bands: ['#86c9f0', '#ffd8ad', '#c9b8ff', '#6bb3e6', '#34416e'], prop: 'ring', accent: '#4aa8e0' },
};

export const INK = '#3d3256';

/** Floating island planet. (cx, cy) is the centre of its flat top; r is the top radius. */
export function drawIsland(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, look: IslandLook, opts: { t?: number; shadow?: boolean; prop?: boolean; depth?: number } = {}): void {
  const t = opts.t ?? 0;
  const ry = r * 0.36;
  const depth = r * (opts.depth ?? 0.95);
  const slab = Math.max(2, r * 0.1);
  if (opts.shadow !== false) {
    const sy = cy + depth + r * 0.45;
    const g = ctx.createRadialGradient(cx, sy, 0, cx, sy, r * 0.9);
    g.addColorStop(0, 'rgba(214,120,110,0.22)');
    g.addColorStop(1, 'rgba(214,120,110,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(cx, sy, r * 0.9, r * 0.22, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // underside: a rounded keel cut into stripes
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cx - r, cy + slab);
  ctx.bezierCurveTo(cx - r, cy + depth * 0.75, cx - r * 0.45, cy + depth, cx, cy + depth);
  ctx.bezierCurveTo(cx + r * 0.45, cy + depth, cx + r, cy + depth * 0.75, cx + r, cy + slab);
  ctx.ellipse(cx, cy + slab, r, ry, 0, 0, Math.PI, false);
  ctx.closePath();
  ctx.clip();
  const n = look.bands.length;
  let y = cy;
  for (let i = 0; i < n; i++) {
    const hgt = ((depth + ry) / n) * (i === n - 1 ? 1.6 : 1 - i * 0.06);
    ctx.fillStyle = look.bands[i];
    ctx.fillRect(cx - r - 2, y, r * 2 + 4, hgt + 1);
    y += hgt;
  }
  // side shading: light from the left
  const sh = ctx.createLinearGradient(cx - r, 0, cx + r, 0);
  sh.addColorStop(0, 'rgba(255,255,255,0.18)');
  sh.addColorStop(0.5, 'rgba(255,255,255,0)');
  sh.addColorStop(1, 'rgba(60,30,80,0.16)');
  ctx.fillStyle = sh;
  ctx.fillRect(cx - r - 2, cy, r * 2 + 4, depth + ry + 2);
  ctx.restore();
  // slab edge and top
  ctx.fillStyle = look.bands[0];
  ctx.beginPath();
  ctx.ellipse(cx, cy + slab, r, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = look.top;
  ctx.beginPath();
  ctx.ellipse(cx, cy, r, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = look.topHi;
  ctx.beginPath();
  ctx.ellipse(cx - r * 0.18, cy - ry * 0.12, r * 0.62, ry * 0.55, 0, 0, Math.PI * 2);
  ctx.fill();
  if (opts.prop !== false) drawProp(ctx, cx + r * 0.52, cy - ry * 0.1, r, look, t);
}

function drawProp(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, look: IslandLook, t: number): void {
  const s = r * 0.22;
  ctx.save();
  switch (look.prop) {
    case 'egg':
      ctx.fillStyle = '#fff7fb';
      ctx.beginPath();
      ctx.ellipse(x, y - s * 0.7, s * 0.55, s * 0.72, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = look.accent;
      dot(ctx, x - s * 0.15, y - s * 0.9, s * 0.1);
      dot(ctx, x + s * 0.2, y - s * 0.5, s * 0.08);
      break;
    case 'tree':
      for (const [dx, k] of [[-0.35, 0.8], [0.2, 1.1]] as const) {
        ctx.fillStyle = '#8f5a3c';
        ctx.fillRect(x + dx * s - s * 0.06, y - s * 0.35 * k, s * 0.12, s * 0.35 * k);
        ctx.fillStyle = look.accent;
        tri(ctx, x + dx * s, y - s * 1.5 * k, s * 0.38 * k, s * 1.2 * k);
      }
      break;
    case 'tower':
      ctx.fillStyle = '#f4f0ff';
      ctx.fillRect(x - s * 0.3, y - s * 1.3, s * 0.6, s * 1.3);
      ctx.fillStyle = 'rgba(60,40,90,0.12)';
      ctx.fillRect(x + s * 0.05, y - s * 1.3, s * 0.25, s * 1.3);
      ctx.fillStyle = look.bands[4];
      tri(ctx, x, y - s * 2.1, s * 0.42, s * 0.8);
      ctx.fillStyle = look.accent;
      ctx.fillRect(x - s * 0.08, y - s * 0.9, s * 0.16, s * 0.3);
      flag(ctx, x, y - s * 2.1, s, '#ff8fa8', t);
      break;
    case 'arch':
      ctx.strokeStyle = look.bands[2];
      ctx.lineWidth = s * 0.28;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(x, y - s * 0.1, s * 0.7, Math.PI, 0);
      ctx.stroke();
      break;
    case 'dome':
      ctx.fillStyle = '#fff3d6';
      ctx.beginPath();
      ctx.arc(x, y - s * 0.1, s * 0.7, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = look.accent;
      tri(ctx, x, y - s * 1.35, s * 0.18, s * 0.6);
      break;
    case 'torii':
      ctx.fillStyle = look.accent;
      ctx.fillRect(x - s * 0.6, y - s * 1.2, s * 0.14, s * 1.2);
      ctx.fillRect(x + s * 0.46, y - s * 1.2, s * 0.14, s * 1.2);
      ctx.fillRect(x - s * 0.8, y - s * 1.35, s * 1.6, s * 0.18);
      ctx.fillRect(x - s * 0.62, y - s * 1.0, s * 1.24, s * 0.12);
      break;
    case 'ring':
      ctx.strokeStyle = '#ffd27f';
      ctx.lineWidth = s * 0.16;
      ctx.beginPath();
      ctx.ellipse(x, y - s * 0.9, s * 0.8, s * 0.3, -0.3, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = look.accent;
      dot(ctx, x, y - s * 0.9, s * 0.38);
      break;
    default:
  }
  ctx.restore();
}

function dot(ctx: CanvasRenderingContext2D, x: number, y: number, r: number): void {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function tri(ctx: CanvasRenderingContext2D, x: number, top: number, halfW: number, h: number): void {
  ctx.beginPath();
  ctx.moveTo(x, top);
  ctx.lineTo(x + halfW, top + h);
  ctx.lineTo(x - halfW, top + h);
  ctx.closePath();
  ctx.fill();
}

function flag(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, color: string, t: number): void {
  ctx.strokeStyle = '#3d3256';
  ctx.lineWidth = Math.max(1, s * 0.05);
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x, y - s * 0.6);
  ctx.stroke();
  ctx.fillStyle = color;
  const w = Math.sin(t / 300) * s * 0.08;
  ctx.beginPath();
  ctx.moveTo(x, y - s * 0.6);
  ctx.quadraticCurveTo(x + s * 0.35, y - s * 0.55 + w, x + s * 0.7, y - s * 0.5);
  ctx.lineTo(x, y - s * 0.35);
  ctx.closePath();
  ctx.fill();
}

/** A soft glowing sun. */
export function drawSun(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, t = 0): void {
  const glow = ctx.createRadialGradient(x, y, r * 0.5, x, y, r * 2.2);
  glow.addColorStop(0, 'rgba(255,196,110,0.55)');
  glow.addColorStop(1, 'rgba(255,196,110,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y, r * 2.2, 0, Math.PI * 2);
  ctx.fill();
  const g = ctx.createLinearGradient(x - r, y - r, x + r, y + r);
  g.addColorStop(0, '#ffe08a');
  g.addColorStop(1, '#ffa45c');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y + Math.sin(t / 900) * r * 0.03, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  ctx.beginPath();
  ctx.ellipse(x - r * 0.35, y - r * 0.35, r * 0.32, r * 0.2, -0.6, 0, Math.PI * 2);
  ctx.fill();
}

/** Soft four-point sparkle. */
export function drawSparkle(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, color: string): void {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y - s);
  ctx.quadraticCurveTo(x, y, x + s, y);
  ctx.quadraticCurveTo(x, y, x, y + s);
  ctx.quadraticCurveTo(x, y, x - s, y);
  ctx.quadraticCurveTo(x, y, x, y - s);
  ctx.fill();
}

/** Golden lumen coin with a sparkle. */
export function drawCoin(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, spin: number): void {
  const w = Math.max(0.25, Math.abs(Math.cos(spin)));
  ctx.fillStyle = '#e39a2d';
  ctx.beginPath();
  ctx.ellipse(x, y + r * 0.12, r * w, r, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffc94d';
  ctx.beginPath();
  ctx.ellipse(x, y, r * w, r, 0, 0, Math.PI * 2);
  ctx.fill();
  if (w > 0.5) drawSparkle(ctx, x, y, r * 0.55 * w, '#fff6d6');
}

/** Small canvas element with an island on it (for DOM use: map, title). */
export function islandCanvas(look: IslandLook, cssW: number, t = 0): HTMLCanvasElement {
  const dpr = Math.min(2, typeof devicePixelRatio === 'number' ? devicePixelRatio : 1);
  const c = document.createElement('canvas');
  const cssH = cssW * 1.15;
  c.width = Math.round(cssW * dpr);
  c.height = Math.round(cssH * dpr);
  c.style.width = `${cssW}px`;
  c.style.height = `${cssH}px`;
  const ctx = c.getContext('2d') as CanvasRenderingContext2D;
  ctx.scale(dpr, dpr);
  const r = cssW * 0.4;
  drawIsland(ctx, cssW / 2, cssH * 0.38, r, look, { t, depth: 0.85 });
  return c;
}
