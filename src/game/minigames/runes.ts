import { h, shake, sleep } from '../../ui/dom';
import { drawBackdrop, groundY } from '../backdrop';
import { Particles, loop } from '../canvas';
import type { MiniFactory, MiniResult } from './types';

const COLORS = ['#ffb627', '#5bc0eb', '#ff7a8a', '#6fd08c'];
const KEYS = [['ArrowUp', '1', 'w'], ['ArrowRight', '2', 'd'], ['ArrowDown', '3', 's'], ['ArrowLeft', '4', 'a']];
// 7x7 pixel glyphs: sun, moon, heart, leaf
const GLYPHS = [
  'M3 0h1v1h-1zM0 3h1v1h-1zM6 3h1v1h-1zM3 6h1v1h-1zM2 2h3v3h-3zM1 1h1v1h-1zM5 1h1v1h-1zM1 5h1v1h-1zM5 5h1v1h-1z',
  'M2 0h3v1h-2v1h-1v3h1v1h2v1h-3v-1h-1v-1h-1v-3h1v-1h1z',
  'M1 1h2v1h1v-1h2v1h1v2h-1v1h-1v1h-1v1h-1v-1h-1v-1h-1v-1h-1v-2h1z',
  'M4 0h3v3h-1v1h-1v1h-2v1h-1v1h-1v-1h1v-1h1v-2h1v-1h1v-1h-1z',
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
      html: `<svg viewBox="0 0 7 7" width="28" height="28" shape-rendering="crispEdges" aria-hidden="true"><path fill="#3b2a4f" d="${GLYPHS[i]}"/></svg>` });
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

  const wand = () => ({ x: Math.round(gc.W * 0.3) + 8, y: groundY(gc.H) - 20 });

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
    const bx = Math.round(gc.W * 0.55), by = gy - 12;
    const glow = round >= ROUNDS.length && !link ? 0.5 + 0.5 * Math.sin(t / 90) : charge;
    c.fillStyle = `rgba(255,182,39,${0.25 * glow})`;
    c.fillRect(bx - 12, by - 12, 24, 24);
    c.fillStyle = '#3b2a4f';
    c.fillRect(bx - 8, by - 6, 16, 13);
    c.fillStyle = '#a58cff';
    c.fillRect(bx - 7, by - 5, 14, 11);
    c.fillStyle = '#ffb627';
    c.fillRect(bx - 1, by - 5, 2, 11);
    c.fillRect(bx - 7, by - 1, 14, 2);
    c.fillRect(bx - 4, by - 9, 3, 3);
    c.fillRect(bx + 1, by - 9, 3, 3);
    if (round >= ROUNDS.length && !link) gc.text('sealing XLM…', bx, by - 20, '#3b2a4f', 6);
    if (!ctx.reduced && charge > 0 && Math.random() < charge * 0.3) parts.burst(bx, by, ['#ffb627', '#a58cff', '#fff'], 1, 0.8, false);
    parts.update(dt, 0.01);
    parts.draw(c);
    if (!finished && round >= ROUNDS.length && link) {
      finished = true;
      parts.burst(bx, by, ['#ffb627', '#a58cff', '#ff7a8a', '#fff'], 46, 2.6);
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
