import type { AssetOption, TxResult } from '../../chain/types';
import { h, popText, shake, shortKey } from '../../ui/dom';
import { overlay } from '../../ui/widgets';
import { drawBackdrop, groundY } from '../backdrop';
import { Particles, loop } from '../canvas';
import { shared } from '../cache';
import type { MiniFactory, MiniResult } from './types';

const HITS = 6;

function shieldSvg(): string {
  return `<svg viewBox="0 0 12 14" width="48" height="56" shape-rendering="crispEdges" class="pixel" aria-hidden="true">
<path fill="#3b2a4f" d="M1 0h10v1h1v7h-1v2h-1v1h-1v1h-1v1h-1v1h-2v-1h-1v-1h-1v-1h-1v-1h-1v-2h-1v-7h1z"/>
<path fill="#5b8def" d="M1 1h10v7h-1v2h-1v1h-1v1h-1v1h-2v-1h-1v-1h-1v-1h-1v-2h-1z"/>
<path fill="#8fb4ff" d="M2 2h3v5h-1v-4h-2z"/>
<path fill="#fff" d="M5 3h2v1h1v1h-2v1h1v1h1v1h-1v1h-2v-1h-1v-1h2v-1h-1v-1h-1v-1h1z"/>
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

  const anvil = () => ({ x: Math.round(gc.W / 2), y: groundY(gc.H) - 6 });
  const strike = () => {
    if (phase !== 'forge') return;
    hits++;
    hammer = 1;
    const a = anvil();
    parts.burst(a.x, a.y - 8, ['#ffb627', '#ff8a3d', '#fff1a8'], 12, 2);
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
      // anvil
      c.fillStyle = '#3b2a4f';
      c.fillRect(a.x - 13, a.y - 8, 26, 6);
      c.fillRect(a.x - 6, a.y - 2, 12, 6);
      c.fillRect(a.x - 10, a.y + 4, 20, 3);
      c.fillStyle = '#7f8fa6';
      c.fillRect(a.x - 12, a.y - 7, 24, 4);
      c.fillStyle = '#c9d6ea';
      c.fillRect(a.x - 12, a.y - 7, 24, 1);
      // glowing shield on the anvil
      const glow = res ? '#3fbf7f' : `rgba(255,182,39,${0.6 + 0.4 * Math.sin(t / 100)})`;
      c.fillStyle = glow;
      c.fillRect(a.x - 4, a.y - 14, 8, 6);
      c.fillRect(a.x - 3, a.y - 8, 6, 1);
      // knight with hammer
      hammer *= 0.8;
      const kx = a.x - 20;
      gc.drawChar(def.npc, kx, gy + 2, false, 1);
      c.fillStyle = '#3b2a4f';
      const ang = hammer > 0.2 ? 1 : 0;
      c.fillRect(kx + 8, gy - 18 + ang * 6, 2, 10);
      c.fillRect(kx + 5 + ang * 3, gy - 20 + ang * 8, 8, 4);
      gc.drawChar(app.progress.avatar, a.x + 26, gy + 2, true, 1);
      if (hits < HITS) gc.text('TAP TO HAMMER', a.x, a.y - 30 + (ctx.reduced ? 0 : Math.round(Math.sin(t / 150) * 2)), '#ff8a3d', 7);
      else if (!res) gc.text('waiting for the ledger…', a.x, a.y - 30, '#3b2a4f', 6);
    }
    parts.update(dt);
    parts.draw(c);
    if (phase === 'forge' && hits >= HITS && res && !finished) {
      finished = true;
      phase = 'done';
      app.sfx.confirm();
      const a = anvil();
      parts.burst(a.x, a.y - 12, ['#3fbf7f', '#fff', '#ffb627'], 40, 2.5);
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
