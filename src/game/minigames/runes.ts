import { h, shake, sleep } from '../../ui/dom';
import { drawBackdrop, groundY } from '../backdrop';
import { Particles, loop } from '../canvas';
import type { MiniFactory, MiniResult } from './types';

const COLORS = ['#ffc94d', '#8fd0f5', '#ff9fb2', '#8fdcae'];
const KEYS = [['ArrowUp', '1', 'w'], ['ArrowRight', '2', 'd'], ['ArrowDown', '3', 's'], ['ArrowLeft', '4', 'a']];
// soft glyphs: sun, moon, heart, leaf
const GLYPHS = [
  '<circle cx="12" cy="12" r="5"/><g stroke="#3d3256" stroke-width="2.2" stroke-linecap="round"><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/></g>',
  '<path d="M15.5 3A9 9 0 1 0 21 15.5 7 7 0 0 1 15.5 3z"/>',
  '<path d="M12 20s-7.5-4.6-7.5-10A4.2 4.2 0 0 1 12 7.4 4.2 4.2 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z"/>',
  '<path d="M20 4C9 4 4 9.5 4 16c0 1.4.3 2.6.8 3.6C6 13 10 9.5 15 8c-4.2 2.3-7.4 6-8.6 11.2C7.6 19.7 9 20 10.5 20 17 20 20 13 20 4z"/>',
];
const ROUNDS = [3, 4, 5];

/** GIFT: repeat the wizard's rune sequence; createGift seals XLM into a link meanwhile. */
export const runes: MiniFactory = (ctx) => {
  const { gc, app, def, tx, stage } = ctx;
  const parts = new Particles();
  let round = 0, seq: number[] = [], input: number[] = [], showing = true, goalAt = 0, finished = false, charge = 0, alive = true;
  let link: string | null = null, url: string | null = null;
  let resolve: (r: MiniResult) => void = () => {};
  const done = new Promise<MiniResult>((r) => (resolve = r));
  const pad = h('div', { class: 'runes', role: 'group', 'aria-label': 'Runes' });
  const btns = COLORS.map((col, i) => {
    const b = h('button', { class: 'rune', 'data-test': `rune-${i}`, 'aria-label': ['Sun', 'Moon', 'Heart', 'Leaf'][i], style: { background: col },
      html: `<svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true" fill="#3d3256">${GLYPHS[i]}</svg>` });
    b.addEventListener('pointerdown', (e) => { e.preventDefault(); press(i); });
    b.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); press(i); } });
    pad.append(b);
    return b;
  });
  stage.append(pad);

  const lightUp = async (i: number, ms: number) => {
    btns[i].classList.add('lit');
    app.sfx.rune(i);
    const w = wand();
    parts.burst(w.x, w.y, [COLORS[i], '#fff'], 8, 1.2, false);
    await sleep(ms);
    btns[i].classList.remove('lit');
  };

  const wand = () => ({ x: gc.W * 0.22 + 8 * gc.unit, y: groundY(gc.H) - 20 * gc.unit });

  const playRound = async () => {
    showing = true;
    input = [];
    ctx.setGoal(`Watch… (${round + 1}/${ROUNDS.length})`);
    await sleep(ctx.e2e ? 10 : 450);
    for (const i of seq) {
      if (!alive) return;
      await lightUp(i, ctx.e2e ? 10 : 330);
      await sleep(ctx.e2e ? 5 : 140);
    }
    showing = false;
    ctx.setGoal(`Your turn! (${round + 1}/${ROUNDS.length})`);
  };

  const nextRound = () => {
    while (seq.length < ROUNDS[round]) seq.push(Math.floor(Math.random() * 4));
    void playRound();
  };

  function press(i: number): void {
    if (showing || round >= ROUNDS.length) return;
    void lightUp(i, 160);
    input.push(i);
    const k = input.length - 1;
    if (input[k] !== seq[k]) {
      app.sfx.fail();
      shake(pad);
      ctx.setGoal('Fizzle! Watch again…');
      void playRound();
      return;
    }
    if (input.length === seq.length) {
      round++;
      charge = round / ROUNDS.length;
      app.sfx.coin();
      if (round >= ROUNDS.length) {
        goalAt = ctx.stopClock();
        pad.remove();
        ctx.setGoal(link ? 'Spell cast!' : 'Sealing the gift…');
      } else setTimeout(nextRound, 350);
    }
  }

  const onKey = (e: KeyboardEvent) => {
    const i = KEYS.findIndex((ks) => ks.includes(e.key));
    if (i >= 0) { e.preventDefault(); press(i); }
  };
  addEventListener('keydown', onKey);
  if (ctx.e2e) window.__soWin = () => {
    showing = false;
    while (round < ROUNDS.length) {
      while (seq.length < ROUNDS[round]) seq.push(0);
      input = [];
      for (const s of seq) press(s);
      showing = false;
    }
  };

  const stop = loop((dt, t) => {
    drawBackdrop(gc, def.look, t);
    const c = gc.ctx;
    const gy = groundY(gc.H);
    gc.drawChar(def.npc, gc.W * 0.22, gy + 2, false, gc.unit + 1);
    gc.drawChar(app.progress.avatar, gc.W * 0.84, gy + 2, true, gc.unit + 1);
    // the gift box charging
    const u = gc.unit;
    const bx = gc.W * 0.53, by = gy - 9 * u;
    const glow = round >= ROUNDS.length && !link ? 0.5 + 0.5 * Math.sin(t / 90) : charge;
    const gg = c.createRadialGradient(bx, by, 0, bx, by, 20 * u);
    gg.addColorStop(0, `rgba(255,214,120,${0.6 * glow})`);
    gg.addColorStop(1, 'rgba(255,214,120,0)');
    c.fillStyle = gg;
    c.fillRect(bx - 20 * u, by - 20 * u, 40 * u, 40 * u);
    c.fillStyle = '#b9a2ff';
    c.beginPath(); c.roundRect(bx - 8 * u, by - 5 * u, 16 * u, 12 * u, 2 * u); c.fill();
    c.fillStyle = '#a58cf2';
    c.beginPath(); c.roundRect(bx - 9 * u, by - 7 * u, 18 * u, 4 * u, 1.5 * u); c.fill();
    c.fillStyle = '#ffc94d';
    c.fillRect(bx - 1.2 * u, by - 7 * u, 2.4 * u, 14 * u);
    c.beginPath(); c.ellipse(bx - 3 * u, by - 8.5 * u, 3 * u, 1.8 * u, -0.5, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.ellipse(bx + 3 * u, by - 8.5 * u, 3 * u, 1.8 * u, 0.5, 0, Math.PI * 2); c.fill();
    if (round >= ROUNDS.length && !link) gc.text('sealing XLM…', bx, by - 16 * u, '#3d3256', 14);
    if (!ctx.reduced && charge > 0 && Math.random() < charge * 0.3) parts.burst(bx, by, ['#ffc94d', '#b9a2ff', '#ffffff'], 1, 0.8, false);
    parts.update(dt, 0.01);
    parts.draw(c);
    if (!finished && round >= ROUNDS.length && link) {
      finished = true;
      parts.burst(bx, by, ['#ffc94d', '#b9a2ff', '#ff9fb2', '#ffffff'], 46, 2.6);
      stage.append(Object.assign(document.createElement('div'), { className: 'flash' }));
      app.sfx.confirm();
      ctx.setGoal('Gift sealed!');
      setTimeout(() => resolve({ ms: goalAt, skill: goalAt <= (def.par ?? 0), txUrl: url, giftLink: link ?? undefined }), ctx.e2e ? 100 : 1300);
    }
  });

  ctx.startClock();
  nextRound();
  void tx.run(() => app.chain.createGift('5')).then((r) => {
    link = r.link;
    url = r.tx.explorerUrl;
    ctx.setTxHash(r.tx.hash);
    app.progress.giftLink = r.link;
    app.save();
  });

  return {
    done,
    destroy() {
      alive = false;
      stop();
      pad.remove();
      removeEventListener('keydown', onKey);
    },
  };
};
