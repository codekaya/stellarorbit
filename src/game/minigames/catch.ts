import { popText, shake } from '../../ui/dom';
import { drawCoin } from '../../ui/pixelart';
import { drawBackdrop, groundY } from '../backdrop';
import { Particles, loop } from '../canvas';
import type { TxResult } from '../../chain/types';
import type { MiniFactory, MiniResult } from './types';

const NEEDED = 12;

interface Drop { x: number; y: number; vy: number; rock: boolean; spin: number }

/** FUEL: catch XLM stars dropped by Santa's sleigh; Friendbot funds the account meanwhile. */
export const catchStars: MiniFactory = (ctx) => {
  const { gc, app, def, tx, stage } = ctx;
  const parts = new Particles();
  const drops: Drop[] = [];
  let px = gc.W / 2, target = px, caught = 0, stun = 0, goalAt = 0, finished = false, spawn = 0, sleighX = gc.W / 2, sleighDir = 1;
  let keys = { l: false, r: false };
  let res: TxResult | null = null;
  let resolve: (r: MiniResult) => void = () => {};
  const done = new Promise<MiniResult>((r) => (resolve = r));

  const onMove = (e: PointerEvent) => {
    if (e.pointerType === 'mouse' && e.type === 'pointermove' && e.buttons === 0 && false) return;
    target = gc.toLocal(e).x;
  };
  const onKey = (e: KeyboardEvent) => {
    const down = e.type === 'keydown';
    if (e.key === 'ArrowLeft' || e.key === 'a') { keys.l = down; e.preventDefault(); }
    if (e.key === 'ArrowRight' || e.key === 'd') { keys.r = down; e.preventDefault(); }
  };
  gc.el.addEventListener('pointerdown', onMove);
  gc.el.addEventListener('pointermove', onMove);
  addEventListener('keydown', onKey);
  addEventListener('keyup', onKey);

  const gotOne = () => {
    caught++;
    app.sfx.coin();
    if (caught === NEEDED) {
      goalAt = ctx.stopClock();
      ctx.setGoal(tx.state === 'done' ? 'Tank full!' : 'Friendbot still pouring…');
    } else if (caught < NEEDED) ctx.setGoal(`Stars ${caught}/${NEEDED}`);
  };
  if (ctx.e2e) window.__soWin = () => { while (caught < NEEDED) gotOne(); };

  const stop = loop((dt, t) => {
    const k = dt / 16.7;
    const { W, H } = gc;
    const gy = groundY(H);
    drawBackdrop(gc, def.look, t);
    // sleigh
    sleighX += sleighDir * 0.9 * k * (W / 180);
    if (sleighX > W - 20) sleighDir = -1;
    if (sleighX < 20) sleighDir = 1;
    const sy = Math.round(H * 0.16 + Math.sin(t / 300) * 3);
    gc.ctx.fillStyle = '#c0392b';
    gc.ctx.fillRect(Math.round(sleighX) - 14, sy, 28, 6);
    gc.ctx.fillStyle = '#3b2a4f';
    gc.ctx.fillRect(Math.round(sleighX) - 16, sy + 7, 32, 1);
    gc.ctx.fillRect(Math.round(sleighX) + (sleighDir > 0 ? 15 : -17), sy + 4, 2, 3);
    gc.drawChar(def.npc, sleighX, sy + 1, sleighDir < 0, gc.unit);
    // spawn
    spawn -= dt;
    if (spawn <= 0 && !finished) {
      const rock = caught > 2 && Math.random() < 0.22;
      drops.push({ x: sleighX, y: sy + 6, vy: 0.5 + Math.random() * 0.4, rock, spin: Math.random() * 6 });
      spawn = caught >= NEEDED ? 280 : 520 - Math.min(200, caught * 15);
    }
    // player
    if (keys.l) target = px - 6;
    if (keys.r) target = px + 6;
    if (stun <= 0) px += (target - px) * Math.min(1, 0.22 * k);
    px = Math.max(8, Math.min(W - 8, px));
    stun -= dt;
    // drops
    for (const d of drops) {
      d.vy += 0.035 * k;
      d.y += d.vy * k;
      d.spin += 0.15 * k;
    }
    for (let i = drops.length - 1; i >= 0; i--) {
      const d = drops[i];
      const hitY = gy - 14 * gc.unit;
      if (d.y > hitY && d.y < gy && Math.abs(d.x - px) < 11 * gc.unit) {
        drops.splice(i, 1);
        const p = gc.toCss(d.x, d.y);
        if (d.rock) {
          stun = 650;
          if (caught > 0 && caught < NEEDED) caught--;
          ctx.setGoal(`Stars ${Math.min(caught, NEEDED)}/${NEEDED}`);
          app.sfx.hit();
          shake(stage);
          parts.burst(d.x, d.y, ['#8a7a9c', '#5a4a6c'], 10);
          popText(stage, 'BONK! -1', p.x, p.y, 'bad');
        } else {
          parts.burst(d.x, d.y, ['#ffb627', '#fff1a8', '#ff8a3d'], 10);
          popText(stage, '+1', p.x, p.y, 'good');
          gotOne();
        }
      } else if (d.y > gy + 4) {
        drops.splice(i, 1);
        if (!d.rock) parts.burst(d.x, gy, ['#ffb627'], 4, 0.8);
      }
    }
    for (const d of drops) {
      if (d.rock) {
        const c = gc.ctx;
        c.fillStyle = '#3b2a4f';
        c.fillRect(Math.round(d.x) - 4, Math.round(d.y) - 3, 8, 7);
        c.fillStyle = '#8a7a9c';
        c.fillRect(Math.round(d.x) - 3, Math.round(d.y) - 2, 6, 5);
        c.fillStyle = '#b5a7c4';
        c.fillRect(Math.round(d.x) - 2, Math.round(d.y) - 2, 2, 1);
      } else drawCoin(gc.ctx, d.x, d.y, d.spin);
    }
    // player with a basket
    const bob = stun > 0 ? Math.round(Math.sin(t / 30) * 2) : 0;
    gc.drawChar(app.progress.avatar, px + bob, gy + 1, target < px - 1, gc.unit);
    const c = gc.ctx;
    const u = gc.unit, bx = Math.round(px), by = gy - 12 * u;
    c.fillStyle = '#3b2a4f';
    c.fillRect(bx - 10 * u, by - 1, 20 * u, u + 1);
    c.fillStyle = '#a0522d';
    c.fillRect(bx - 9 * u, by, 18 * u, 4 * u);
    c.fillStyle = '#d2864a';
    c.fillRect(bx - 9 * u, by, 18 * u, u);
    // fuel gauge
    const gw = Math.min(90, W * 0.5), gx = (W - gw) / 2, gyy = H - 8;
    c.fillStyle = '#3b2a4f';
    c.fillRect(Math.round(gx) - 1, gyy - 1, Math.round(gw) + 2, 5);
    c.fillStyle = '#fff6e8';
    c.fillRect(Math.round(gx), gyy, Math.round(gw), 3);
    c.fillStyle = '#ffb627';
    c.fillRect(Math.round(gx), gyy, Math.round((gw * Math.min(caught, NEEDED)) / NEEDED), 3);
    if (caught >= NEEDED && tx.state !== 'done') gc.text('Friendbot pouring…', W / 2, H * 0.32, '#3b2a4f', 6);
    parts.update(dt);
    parts.draw(c);
    if (!finished && caught >= NEEDED && tx.state === 'done' && res) finish();
  });

  function finish(): void {
    finished = true;
    app.sfx.confirm();
    const p = gc.toCss(gc.W / 2, gc.H * 0.4);
    popText(stage, '+10,000 XLM!', p.x, p.y, 'good');
    for (let i = 0; i < 6; i++) setTimeout(() => parts.burst(Math.random() * gc.W, gc.H * 0.3, ['#ffb627', '#fff1a8', '#ff7a8a'], 12, 2), i * 120);
    ctx.setGoal('Tank full!');
    setTimeout(() => resolve({ ms: goalAt, skill: goalAt <= (def.par ?? 0), txUrl: res?.explorerUrl ?? null }), ctx.e2e ? 100 : 1400);
  }

  ctx.setGoal(`Stars 0/${NEEDED}`);
  ctx.startClock();
  void tx.run(() => app.chain.fundWithFriendbot()).then((r) => {
    res = r;
    ctx.setTxHash(r.hash);
  });

  return {
    done,
    destroy() {
      stop();
      gc.el.removeEventListener('pointerdown', onMove);
      gc.el.removeEventListener('pointermove', onMove);
      removeEventListener('keydown', onKey);
      removeEventListener('keyup', onKey);
      keys = { l: false, r: false };
    },
  };
};
