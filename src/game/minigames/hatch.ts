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
    const ew = Math.min(gc.W, gc.H) * 0.24;
    return { cx: gc.W / 2, cy: gy - ew * 0.62, rx: ew / 2, ry: ew * 0.65 };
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
    parts.burst(e.cx, e.cy - e.ry * 0.3, ['#ffffff', '#ffb3c8', '#ffc94d'], 6, 1.4);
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
        c.fillStyle = `rgba(255,201,77,${0.25 + 0.15 * Math.sin(t / 120)})`;
        c.beginPath();
        c.ellipse(g.cx, g.cy, g.rx * 1.6, g.ry * 1.4, 0, 0, Math.PI * 2);
        c.fill();
      }
      drawEgg(c, g.cx + shakeX, g.cy, g.rx, g.ry);
      c.strokeStyle = '#7a4f8c';
      c.lineWidth = Math.max(0.6, g.rx * 0.06);
      c.lineJoin = 'round';
      for (const [x, y, dx, dy] of cracks) {
        c.beginPath();
        for (let i = 0; i <= 4; i++) {
          const zig = (i % 2 ? 1 : -1) * g.rx * 0.06;
          c.lineTo(x + (dx * i) / 4 + shakeX + zig, y + (dy * i) / 4);
        }
        c.stroke();
      }
      if (taps < NEEDED) gc.text('Tap!', g.cx, g.cy - g.ry - 8 + (ctx.reduced ? 0 : Math.sin(t / 150) * 1.5), '#ff7a59', 18);
      else gc.text('waiting for your keys…', gc.W / 2, g.cy - g.ry - 10, '#3d3256', 14);
    } else {
      // the newborn key floats up
      const k = Math.min(1, (performance.now() - hatched) / 900);
      const ky = g.cy - k * g.ry * 1.2;
      drawKey(c, g.cx, ky, g.rx * 0.9);
      if (pub) gc.text(`${pub.slice(0, 4)}…${pub.slice(-4)}`, g.cx, ky - g.rx * 0.8, '#3d3256', 15);
      // shell halves
      c.fillStyle = '#fff7fb';
      c.beginPath();
      c.ellipse(g.cx - g.rx * 1.1, gy - 1, g.rx * 0.6, g.ry * 0.28, -0.2, Math.PI, 0);
      c.ellipse(g.cx + g.rx * 1.1, gy - 1, g.rx * 0.6, g.ry * 0.28, 0.2, Math.PI, 0);
      c.fill();
    }
    parts.update(dt);
    parts.draw(c);
    if (waiting && tx.state === 'done' && pub) doHatch();
  });

  function doHatch(): void {
    if (hatched) return;
    hatched = performance.now();
    const g = egg();
    parts.burst(g.cx, g.cy, ['#ffffff', '#ffc94d', '#ffb3c8', '#8ed8c8'], 40, 2.4);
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

function drawEgg(c: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number): void {
  c.save();
  c.beginPath();
  c.moveTo(x, y - ry);
  c.bezierCurveTo(x + rx * 0.9, y - ry, x + rx * 1.05, y + ry * 0.2, x + rx * 0.95, y + ry * 0.45);
  c.bezierCurveTo(x + rx * 0.8, y + ry, x - rx * 0.8, y + ry, x - rx * 0.95, y + ry * 0.45);
  c.bezierCurveTo(x - rx * 1.05, y + ry * 0.2, x - rx * 0.9, y - ry, x, y - ry);
  const g = c.createLinearGradient(x - rx, y - ry, x + rx, y + ry);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(1, '#f6dcef');
  c.fillStyle = g;
  c.fill();
  c.clip();
  c.fillStyle = '#ffb3c8';
  for (const [dx, dy, r] of [[-0.4, -0.3, 0.16], [0.35, 0.05, 0.2], [-0.1, 0.45, 0.13], [0.15, -0.6, 0.1]]) {
    c.beginPath();
    c.arc(x + dx * rx, y + dy * ry, r * rx, 0, Math.PI * 2);
    c.fill();
  }
  c.fillStyle = 'rgba(120,70,140,0.12)';
  c.fillRect(x + rx * 0.25, y - ry, rx, ry * 2);
  c.restore();
}

function drawKey(c: CanvasRenderingContext2D, x: number, y: number, s: number): void {
  c.fillStyle = '#ffc94d';
  c.strokeStyle = '#e39a2d';
  c.lineWidth = s * 0.08;
  c.beginPath();
  c.arc(x - s * 0.5, y, s * 0.42, 0, Math.PI * 2);
  c.fill();
  c.stroke();
  c.fillStyle = '#ffeec0';
  c.beginPath();
  c.arc(x - s * 0.5, y, s * 0.16, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = '#ffc94d';
  c.fillRect(x - s * 0.1, y - s * 0.1, s * 1.1, s * 0.2);
  c.fillRect(x + s * 0.55, y + s * 0.05, s * 0.14, s * 0.28);
  c.fillRect(x + s * 0.82, y + s * 0.05, s * 0.14, s * 0.2);
}
