import type { AssetOption, TxResult } from '../../chain/types';
import { h, popText, shake, shortKey } from '../../ui/dom';
import { overlay } from '../../ui/widgets';
import { drawBackdrop, groundY } from '../backdrop';
import { Particles, loop } from '../canvas';
import { shared } from '../cache';
import type { MiniFactory, MiniResult } from './types';

const HITS = 6;

function shieldSvg(): string {
  return `<svg viewBox="0 0 48 56" width="44" height="52" aria-hidden="true">
<path d="M24 3 L44 10 V26 C44 40 35 49 24 53 C13 49 4 40 4 26 V10 Z" fill="#7fa3e8"/>
<path d="M24 3 L44 10 V26 C44 40 35 49 24 53 Z" fill="#5f86d6"/>
<path d="M24 9 L38 14 V26 C38 36 32 43 24 46 C16 43 10 36 10 26 V14 Z" fill="#dce8ff"/>
<text x="24" y="33" text-anchor="middle" font-family="Fredoka, Nunito, sans-serif" font-weight="700" font-size="17" fill="#3d3256">$</text>
</svg>`;
}

/** TRUST: pick the real USDC among look-alikes, then forge the trustline while the tx confirms. */
export const trust: MiniFactory = (ctx) => {
  const { gc, app, def, tx, stage } = ctx;
  const parts = new Particles();
  let phase: 'pick' | 'forge' | 'done' = 'pick';
  let firstTry = true, goalAt = 0, hits = 0, hammer = 0, finished = false;
  let res: TxResult | null = null;
  let resolve: (r: MiniResult) => void = () => {};
  const done = new Promise<MiniResult>((r) => (resolve = r));
  const grid = h('div', { class: 'shields', role: 'group', 'aria-label': 'Four USDC shields' });
  stage.append(grid);
  let options: AssetOption[] = [];

  const inspect = (opt: AssetOption, btn: HTMLElement) => {
    app.sfx.select();
    const equip = h('button', { class: 'btn green', text: 'Equip this one', 'data-test': 'equip' });
    const back = h('button', { class: 'btn ghost', text: 'Back' });
    const o = overlay(stage,
      h('span', { class: 'kicker', text: 'INSPECTING SHIELD' }),
      h('h2', { text: `${opt.code} · ${opt.label}` }),
      h('h3', { text: 'Home domain' }),
      h('p', { class: 'mono', text: opt.homeDomain, 'data-test': 'inspect-domain' }),
      h('h3', { text: 'Issuer account' }),
      h('p', { class: 'mono', text: opt.issuer }),
      h('div', { class: 'row' }, back, equip),
    );
    back.addEventListener('click', () => { app.sfx.back(); o.close(); btn.focus(); });
    equip.addEventListener('click', () => { o.close(); choose(opt, btn); });
  };

  const choose = (opt: AssetOption, btn: HTMLElement) => {
    if (!opt.isReal) {
      firstTry = false;
      btn.classList.add('broken');
      btn.setAttribute('aria-disabled', 'true');
      app.sfx.fail();
      shake(stage);
      const r = btn.getBoundingClientRect(), pr = stage.getBoundingClientRect();
      popText(stage, 'SCAM!', r.left - pr.left + r.width / 2, r.top - pr.top + 20, 'bad');
      const ok = h('button', { class: 'btn', text: 'Got it, try again', 'data-test': 'scam-ok' });
      const o = overlay(stage,
        h('span', { class: 'kicker', text: 'SIR SHIELD LAUGHS' }),
        h('h2', { text: 'Ha! A fake!' }),
        h('p', { text: `Same code "${opt.code}", but the issuer lives at ${opt.homeDomain}. Asset = code + issuer. The name alone proves nothing.` }),
        h('div', { class: 'row' }, ok),
      );
      ok.addEventListener('click', () => { app.sfx.tap(); o.close(); });
      return;
    }
    btn.classList.add('chosen');
    app.sfx.clang();
    goalAt = ctx.stopClock();
    grid.remove();
    phase = 'forge';
    ctx.setGoal(`Hammer! 0/${HITS}`);
    void tx.run(() => app.chain.addTrustline(opt)).then((r) => {
      res = r;
      ctx.setTxHash(r.hash);
    });
  };

  const render = () => {
    grid.textContent = '';
    options.forEach((opt, i) => {
      const b = h('button', { class: 'shield', 'data-test': `shield-${i}`, 'data-real': opt.isReal ? '1' : '0', html: shieldSvg() },
        h('strong', { text: opt.code }), h('span', { text: opt.label }), h('span', { class: 'dom', text: `${shortKey(opt.issuer, 3)}` }));
      b.addEventListener('click', () => inspect(opt, b));
      grid.append(b);
    });
  };

  const anvil = () => ({ x: gc.W / 2 + 4 * gc.unit, y: groundY(gc.H) - 6 * gc.unit });
  const strike = () => {
    if (phase !== 'forge') return;
    hits++;
    hammer = 1;
    const a = anvil();
    parts.burst(a.x, a.y - 8 * gc.unit, ['#ffc94d', '#ff9b6b', '#fff1c4'], 12, 2);
    app.sfx.clang();
    const p = gc.toCss(a.x, a.y - 16);
    popText(stage, hits >= HITS ? (tx.state === 'done' ? 'FORGED!' : 'Cooling…') : 'CLANG!', p.x + (Math.random() * 30 - 15), p.y);
    if (hits <= HITS) ctx.setGoal(hits >= HITS ? 'Waiting for the ledger…' : `Hammer! ${hits}/${HITS}`);
  };
  const onDown = () => strike();
  const onKey = (e: KeyboardEvent) => {
    if (phase === 'forge' && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); strike(); }
  };
  gc.el.addEventListener('pointerdown', onDown);
  addEventListener('keydown', onKey);
  if (ctx.e2e) window.__soWin = () => {
    if (phase === 'pick') {
      const i = options.findIndex((o) => o.isReal);
      const btn = grid.children[i] as HTMLElement;
      choose(options[i], btn);
    }
    while (hits < HITS) strike();
  };

  const stop = loop((dt, t) => {
    drawBackdrop(gc, def.look, t);
    const gy = groundY(gc.H);
    const c = gc.ctx;
    if (phase === 'pick') {
      gc.drawChar(def.npc, gc.W * 0.5, gy + 2, false, gc.unit);
    } else {
      const a = anvil();
      const u = gc.unit;
      // anvil: soft geometric block
      c.fillStyle = '#8a86b8';
      c.beginPath(); c.roundRect(a.x - 13 * u, a.y - 8 * u, 26 * u, 5 * u, 2 * u); c.fill();
      c.fillStyle = '#6f6aa3';
      c.beginPath(); c.roundRect(a.x - 6 * u, a.y - 3 * u, 12 * u, 6 * u, 1 * u); c.fill();
      c.beginPath(); c.roundRect(a.x - 10 * u, a.y + 3 * u, 20 * u, 3 * u, 1.5 * u); c.fill();
      c.fillStyle = '#b9b5e0';
      c.beginPath(); c.roundRect(a.x - 13 * u, a.y - 8 * u, 26 * u, 1.6 * u, 0.8 * u); c.fill();
      // glowing shield on the anvil
      c.fillStyle = res ? '#5cc99a' : `rgba(255,201,77,${0.6 + 0.4 * Math.sin(t / 100)})`;
      c.beginPath();
      c.moveTo(a.x - 4 * u, a.y - 14 * u);
      c.lineTo(a.x + 4 * u, a.y - 14 * u);
      c.lineTo(a.x + 4 * u, a.y - 11 * u);
      c.quadraticCurveTo(a.x + 3 * u, a.y - 8.5 * u, a.x, a.y - 8 * u);
      c.quadraticCurveTo(a.x - 3 * u, a.y - 8.5 * u, a.x - 4 * u, a.y - 11 * u);
      c.closePath();
      c.fill();
      // knight with hammer
      hammer *= 0.8;
      const kx = a.x - 21 * u;
      gc.drawChar(def.npc, kx, gy + 2, false, u);
      const ang = hammer > 0.2 ? 1 : 0;
      c.fillStyle = '#8f5a3c';
      c.beginPath(); c.roundRect(kx + 8 * u, gy - (18 - ang * 6) * u, 1.6 * u, 10 * u, 0.8 * u); c.fill();
      c.fillStyle = '#6f6aa3';
      c.beginPath(); c.roundRect(kx + (5 + ang * 3) * u, gy - (20 - ang * 8) * u, 8 * u, 4 * u, 1.2 * u); c.fill();
      gc.drawChar(app.progress.avatar, a.x + 26 * gc.unit, gy + 2, true, gc.unit);
      if (hits < HITS) gc.text('Tap to hammer!', a.x, a.y - 30 * gc.unit + (ctx.reduced ? 0 : Math.sin(t / 150) * 1.5), '#ff7a59', 18);
      else if (!res) gc.text('waiting for the ledger…', a.x, a.y - 30 * gc.unit, '#3d3256', 14);
    }
    parts.update(dt);
    parts.draw(c);
    if (phase === 'forge' && hits >= HITS && res && !finished) {
      finished = true;
      phase = 'done';
      app.sfx.confirm();
      const a = anvil();
      parts.burst(a.x, a.y - 12, ['#5cc99a', '#ffffff', '#ffc94d'], 40, 2.5);
      ctx.setGoal('Shield equipped!');
      setTimeout(() => resolve({ ms: goalAt, skill: firstTry, txUrl: res?.explorerUrl ?? null }), ctx.e2e ? 100 : 1300);
    }
  });

  ctx.setGoal('Find the real one');
  const begin = (opts: AssetOption[]) => {
    options = opts;
    render();
    ctx.startClock();
    (grid.querySelector('button') as HTMLElement | null)?.focus();
  };
  const fetchOpts = () => {
    grid.textContent = '';
    grid.append(h('div', { class: 'chip', text: 'Polishing shields…' }));
    app.chain.trustOptions().then(begin, () => {
      grid.textContent = '';
      const r = h('button', { class: 'btn', text: 'Signal lost · retry', 'data-test': 'retry' });
      r.addEventListener('click', fetchOpts);
      grid.append(r);
    });
  };
  if (shared.trustOptions && shared.trustOptions.length) begin(shared.trustOptions);
  else fetchOpts();

  return {
    done,
    destroy() {
      stop();
      grid.remove();
      gc.el.removeEventListener('pointerdown', onDown);
      removeEventListener('keydown', onKey);
    },
  };
};
