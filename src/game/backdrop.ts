import { ISLANDS, drawIsland, drawSparkle } from '../ui/art';
import type { GameCanvas } from './canvas';

/** y of the island's flat top, where characters stand */
export const groundY = (H: number) => Math.round(H * 0.7);

/** The planet stage: soft peach sky, distant floating islands, and the planet's own big island. */
export function drawBackdrop(gc: GameCanvas, lookKey: string, t = 0): void {
  const { ctx, W, H } = gc;
  const look = ISLANDS[lookKey] ?? ISLANDS.birth;
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#ffe9df');
  sky.addColorStop(0.6, '#ffdcd2');
  sky.addColorStop(1, '#ffcfc8');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);
  // far islands drift slowly
  const far = [ISLANDS.trust, ISLANDS.gift, ISLANDS.fuel];
  far.forEach((l, i) => {
    const x = ((i * 0.37 + 0.18 + t * 0.000004 * (i + 1)) % 1.2 - 0.1) * W;
    const y = H * (0.16 + i * 0.1) + Math.sin(t / 1400 + i) * 1.2;
    ctx.globalAlpha = 0.55;
    drawIsland(ctx, x, y, Math.min(W, H) * (0.05 + i * 0.012), l, { prop: false, shadow: false, depth: 0.8 });
  });
  ctx.globalAlpha = 1;
  for (let i = 0; i < 7; i++) {
    const tw = Math.sin(t / 700 + i * 1.9);
    if (tw > 0.2) drawSparkle(ctx, ((i * 61 + 23) % 97) / 97 * W, ((i * 37 + 11) % 53) / 53 * H * 0.5, 1.2 + tw * 1.5, i % 2 ? '#ffffff' : '#ffc977');
  }
  // the planet: a big floating island filling the stage
  const r = Math.min(W * 0.47, H * 0.75);
  const bob = Math.sin(t / 1600) * 0.8;
  drawIsland(ctx, W / 2, groundY(H) + bob, r, look, { t, depth: 0.7, prop: false });
}
