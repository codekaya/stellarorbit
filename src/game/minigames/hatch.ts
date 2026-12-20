import { popText, shake } from '../../ui/dom';
import { groundY, drawBackdrop } from '../backdrop';
import { Particles, loop } from '../canvas';
import type { MiniFactory, MiniResult } from './types';

const NEEDED = 15;

/** BIRTH: tap the account egg until it hatches; ensureAccount runs meanwhile. */
export const hatch: MiniFactory = (ctx) => {
  const { gc, app, def, tx, stage } = ctx;
  const parts = new Particles();
  let taps = 0, wob = 0, goalAt = 0, hatched = 0, started = false;
  let pub: string | null = null;
  let resolve: (r: MiniResult) => void = () => {};
  const done = new Promise<MiniResult>((r) => (resolve = r));
  const cracks: [number, number, number, number][] = [];

  const egg = () => {
    const gy = groundY(gc.H);
    const ew = Math.round(Math.min(gc.W, gc.H) * 0.2);
    return { cx: Math.round(gc.W / 2), cy: gy - Math.round(ew * 0.65), rx: ew / 2, ry: ew * 0.65 };
  };

  const doTap = () => {
    if (!started || hatched) return;
    taps++;
    wob = 1;
    const e = egg();
    if (taps <= NEEDED) {
      const a = Math.random() * Math.PI * 2;
      const r = e.rx * 0.5;
      cracks.push([e.cx + Math.cos(a) * r * 0.3, e.cy + Math.sin(a) * r * 0.5, Math.cos(a + 0.6) * r, Math.sin(a + 0.6) * r]);
    }
    parts.burst(e.cx, e.cy - e.ry * 0.3, ['#fff', '#f7c6d9', '#ffd23f'], 6, 1.4);
    app.sfx.crack(Math.min(taps, NEEDED));
    const p = gc.toCss(e.cx, e.cy - e.ry);
    popText(stage, taps < NEEDED ? `${NEEDED - taps}` : 'READY!', p.x + (Math.random() * 40 - 20), p.y, taps >= NEEDED ? 'good' : '');
    if (taps === NEEDED) {
      goalAt = ctx.stopClock();
      ctx.setGoal(tx.state === 'done' ? 'Hatching!' : 'Waiting for keys…');
    } else if (taps < NEEDED) ctx.setGoal(`Tap the egg! ${taps}/${NEEDED}`);
  };

  const onDown = (e: PointerEvent) => {
    const p = gc.toLocal(e);
    const g = egg();
    if (Math.abs(p.x - g.cx) < g.rx * 1.8 && Math.abs(p.y - g.cy) < g.ry * 1.6) doTap();
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); doTap(); }
  };
  gc.el.addEventListener('pointerdown', onDown);
  addEventListener('keydown', onKey);
  if (ctx.e2e) window.__soWin = () => { while (taps < NEEDED) doTap(); };

  const stop = loop((dt, t) => {
    drawBackdrop(gc, def.look, t);
    const g = egg();
    const c = gc.ctx;
    const gy = groundY(gc.H);
    gc.drawChar(def.npc, gc.W * 0.15, gy + 2, false, gc.unit + 1);
    gc.drawChar(app.progress.avatar, gc.W * 0.86, gy + 2, true, gc.unit + 1);
    wob *= 0.86;
    const waiting = taps >= NEEDED && !hatched;
    const shakeX = Math.round(Math.sin(t / 30) * wob * 3 + (waiting && !ctx.reduced ? Math.sin(t / 50) * 1.5 : 0));
    if (!hatched) {
      // glow while waiting for the chain
      if (waiting) {
        c.fillStyle = `rgba(255,182,39,${0.25 + 0.15 * Math.sin(t / 120)})`;
        c.beginPath();
        c.ellipse(g.cx, g.cy, g.rx * 1.6, g.ry * 1.4, 0, 0, Math.PI * 2);
        c.fill();
      }
      for (let y = -g.ry; y <= g.ry; y++) {
        for (let x = -g.rx; x <= g.rx; x++) {
          const ny = y / g.ry, k = ny < 0 ? 1 - ny * 0.15 : 1 + ny * 0.1;
          const nx = x / (g.rx * k);
          const d = nx * nx + ny * ny;
          if (d > 1) continue;
          let col = '#fdf6ff';
          if (d > 0.82) col = '#000';
          else if (nx > 0.35 && ny > -0.2) col = '#e0c8ee';
          else if (nx < -0.3 && ny < -0.3) col = '#ffffff';
          if (d <= 0.82 && ((Math.round(x * 3 + y * 7) % 11 === 0 && Math.abs(ny) < 0.6) || (Math.round(x * 5 - y * 3) % 17 === 0 && ny > 0))) col = '#f3a6c6';
          c.fillStyle = col;
          c.fillRect(Math.round(g.cx + x + shakeX), Math.round(g.cy + y), 1, 1);
        }
      }
      c.fillStyle = '#3a2350';
      for (const [x, y, dx, dy] of cracks) {
        const steps = 6;
        for (let i = 0; i < steps; i++) {
          const zig = i % 2 ? 1 : -1;
          c.fillRect(Math.round(x + (dx * i) / steps + shakeX + zig), Math.round(y + (dy * i) / steps), 1, 1);
        }
      }
      if (!started) gc.text('', g.cx, g.cy);
      else if (taps < NEEDED) gc.text('TAP!', g.cx, g.cy - g.ry - 10 + (ctx.reduced ? 0 : Math.round(Math.sin(t / 150) * 2)), '#ff8a3d', 8);
      else gc.text('waiting for keys…', gc.W / 2, g.cy - g.ry - 12, '#3b2a4f', 6);
    } else {
      // the newborn key floats up
      const k = Math.min(1, (performance.now() - hatched) / 900);
      const ky = g.cy - k * g.ry * 1.4;
      drawKey(c, g.cx, ky);
      if (pub) gc.text(`${pub.slice(0, 4)}…${pub.slice(-4)}`, g.cx, ky - 14, '#3b2a4f', 7);
      // shell halves on the ground
      c.fillStyle = '#fdf6ff';
      c.fillRect(g.cx - g.rx - 4, gy - 4, g.rx, 4);
      c.fillRect(g.cx + 4, gy - 4, g.rx, 4);
      c.fillStyle = '#000';
      c.fillRect(g.cx - g.rx - 4, gy - 5, g.rx, 1);
      c.fillRect(g.cx + 4, gy - 5, g.rx, 1);
    }
    parts.update(dt);
    parts.draw(c);
    if (waiting && tx.state === 'done' && pub) doHatch();
  });

  function doHatch(): void {
    if (hatched) return;
    hatched = performance.now();
    const g = egg();
    parts.burst(g.cx, g.cy, ['#fff', '#ffd23f', '#f3a6c6', '#4de8ff'], 40, 2.4);
    stage.append(Object.assign(document.createElement('div'), { className: 'flash' }));
    shake(stage);
    app.sfx.confirm();
    ctx.setGoal('Hatched!');
    setTimeout(() => {
      resolve({ ms: goalAt, skill: goalAt <= (def.par ?? 0), txUrl: pub ? `https://stellar.expert/explorer/testnet/account/${pub}` : null });
    }, ctx.e2e ? 100 : 1500);
  }

  started = true;
  ctx.setGoal(`Tap the egg! 0/${NEEDED}`);
  ctx.startClock();
  void tx.run(() => app.chain.ensureAccount()).then((r) => {
    pub = r.publicKey;
  });

  return {
    done,
    destroy() {
      stop();
      gc.el.removeEventListener('pointerdown', onDown);
      removeEventListener('keydown', onKey);
    },
  };
};

function drawKey(c: CanvasRenderingContext2D, x: number, y: number): void {
  const X = Math.round(x) - 7, Y = Math.round(y) - 4;
  c.fillStyle = '#000';
  c.fillRect(X - 1, Y - 1, 8, 9);
  c.fillRect(X + 6, Y + 2, 10, 4);
  c.fillStyle = '#ffd23f';
  c.fillRect(X, Y, 6, 7);
  c.fillRect(X + 6, Y + 3, 9, 2);
  c.fillRect(X + 11, Y + 5, 2, 2);
  c.fillRect(X + 14, Y + 5, 1, 2);
  c.fillStyle = '#1e1650';
  c.fillRect(X + 2, Y + 2, 2, 3);
  c.fillStyle = '#fff6b0';
  c.fillRect(X + 1, Y + 1, 1, 2);
}
