import type { PathQuote, TxResult } from '../../chain/types';
import { h, popText } from '../../ui/dom';
import { Particles, loop } from '../canvas';
import type { MiniFactory, MiniResult } from './types';

const FROM = 'XLM', TO = 'USDC', AMOUNT = '10';

/** BRIDGE: lay planks between currency islands; the chosen route becomes a real path payment. */
export const bridge: MiniFactory = (ctx) => {
  const { gc, app, def, tx, stage } = ctx;
  const parts = new Particles();
  const islands = app.chain.islands();
  const pos = new Map<string, { x: number; y: number }>();
  const btns = new Map<string, HTMLButtonElement>();
  let quotes: PathQuote[] = [];
  let route: string[] = [FROM];
  let chosen: PathQuote | null = null;
  let walking = false, walkS = 0, goalAt = 0, finished = false;
  let res: TxResult | null = null;
  let resolve: (r: MiniResult) => void = () => {};
  const done = new Promise<MiniResult>((r) => (resolve = r));
  const layer = h('div', { style: { position: 'absolute', inset: '0', zIndex: '5', pointerEvents: 'none' } });
  const panel = h('div', { class: 'panel', style: { position: 'absolute', left: '8px', right: '8px', bottom: '52px', zIndex: '7', padding: '10px 12px' } });
  panel.hidden = true;
  stage.append(layer, panel);

  const best = () => quotes.reduce((m, q) => Math.max(m, Number(q.destAmount)), 0);
  const fullRoute = (q: PathQuote) => [q.from, ...q.path, q.to];
  const strength = (q: PathQuote) => {
    const r = Number(q.destAmount) / (best() || 1);
    return r >= 0.9995 ? 3 : r >= 0.99 ? 2 : 1;
  };

  const layout = () => {
    const { W, H } = gc;
    const mids = islands.filter((c) => c !== FROM && c !== TO);
    pos.set(FROM, { x: W * 0.14, y: H * 0.55 });
    pos.set(TO, { x: W * 0.86, y: H * 0.55 });
    mids.forEach((c, i) => {
      const n = mids.length;
      const y = H * (0.3 + (0.5 * (i + 0.5)) / Math.max(1, n));
      const x = n > 2 ? W * (i % 2 ? 0.6 : 0.4) : W * 0.5;
      pos.set(c, { x, y: n === 1 ? H * 0.3 : y });
    });
    for (const [c, b] of btns) {
      const p = pos.get(c);
      if (!p) continue;
      const css = gc.toCss(p.x, p.y);
      b.style.left = `${css.x}px`;
      b.style.top = `${css.y}px`;
    }
  };

  const reachable = (): Set<string> => {
    const s = new Set<string>();
    for (const q of quotes) {
      const r = fullRoute(q);
      if (route.every((c, i) => r[i] === c) && r.length > route.length) s.add(r[route.length]);
    }
    return s;
  };

  const refresh = () => {
    const reach = reachable();
    for (const [c, b] of btns) {
      b.classList.toggle('on', route.includes(c));
      b.classList.toggle('reachable', !walking && !chosen && reach.has(c));
      b.setAttribute('aria-pressed', route.includes(c) ? 'true' : 'false');
    }
  };

  const tapIsland = (c: string) => {
    if (walking || !quotes.length) return;
    if (c === FROM) {
      route = [FROM];
      chosen = null;
      panel.hidden = true;
      app.sfx.back();
      refresh();
      return;
    }
    if (chosen || !reachable().has(c)) {
      app.sfx.fail();
      const p = pos.get(c);
      if (p) { const css = gc.toCss(p.x, p.y); popText(stage, 'No plank!', css.x, css.y - 30, 'bad'); }
      return;
    }
    route.push(c);
    app.sfx.hit();
    const p = pos.get(c);
    if (p) parts.burst(p.x, p.y, ['#c98a5a', '#ead0b0'], 8, 1.2);
    if (c === TO) {
      chosen = quotes.find((q) => fullRoute(q).join('>') === route.join('>')) ?? null;
      showChoice();
    }
    refresh();
  };

  const showChoice = () => {
    if (!chosen) return;
    panel.hidden = false;
    panel.textContent = '';
    const isBest = Number(chosen.destAmount) >= best();
    const cross = h('button', { class: 'btn green', text: 'Cross!', 'data-test': 'cross' });
    const redo = h('button', { class: 'btn ghost', text: 'Rebuild' });
    panel.append(
      h('div', { style: { lineHeight: '1.9' } },
        h('strong', { text: route.join(' → ') }), h('br'),
        `Send ${chosen.sendAmount} XLM · get ≈ ${Number(chosen.destAmount).toFixed(4)} USDC`,
        h('br'),
        h('span', { style: { color: isBest ? 'var(--green)' : 'var(--dim)' }, text: isBest ? 'Strongest planks!' : `Best route pays ${best().toFixed(4)}` }),
      ),
      h('div', { class: 'row', style: { marginTop: '8px' } }, redo, cross),
    );
    redo.addEventListener('click', () => tapIsland(FROM));
    cross.addEventListener('click', () => startCross());
    cross.focus();
  };

  const startCross = () => {
    if (!chosen || walking) return;
    walking = true;
    panel.hidden = true;
    goalAt = ctx.stopClock();
    app.sfx.whoosh();
    ctx.setGoal('Crossing…');
    refresh();
    const q = chosen;
    void tx.run(() => app.chain.pathPay(q)).then((r) => {
      res = r;
      ctx.setTxHash(r.hash);
    });
  };

  for (const c of islands) {
    const b = h('button', { class: `island ${c === FROM ? 'start' : c === TO ? 'goal' : ''}`, 'data-test': `island-${c}`, style: { pointerEvents: 'auto' } },
      h('span', { class: 'rock', text: c }),
      h('span', { class: 'tag', text: c === FROM ? 'you' : c === TO ? 'goal' : 'island' }));
    b.addEventListener('click', () => tapIsland(c));
    btns.set(c, b as HTMLButtonElement);
    layer.append(b);
  }
  gc.onResize = layout;
  layout();

  if (ctx.e2e) window.__soWin = () => {
    const q = quotes.reduce((a, b) => (Number(b.destAmount) > Number(a.destAmount) ? b : a), quotes[0]);
    if (!q) return;
    route = fullRoute(q);
    chosen = q;
    startCross();
  };

  const pointAt = (s: number) => {
    const pts = route.map((c) => pos.get(c) ?? { x: 0, y: 0 });
    const seg = Math.min(pts.length - 2, Math.floor(s * (pts.length - 1)));
    const f = s * (pts.length - 1) - seg;
    const a = pts[seg], b = pts[seg + 1] ?? a;
    return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f };
  };

  const drawPlank = (a: { x: number; y: number }, b: { x: number; y: number }, tier: number, built: boolean, t: number) => {
    const c = gc.ctx;
    const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy);
    const n = Math.floor(len / 5);
    const w = tier === 3 ? 7 : tier === 2 ? 5 : 3.5;
    const ang = Math.atan2(dy, dx);
    // rope
    c.strokeStyle = 'rgba(143,90,60,0.5)';
    c.lineWidth = 0.7;
    for (const side of [-1, 1]) {
      c.beginPath();
      c.moveTo(a.x + Math.sin(ang) * side * w * 0.5, a.y - Math.cos(ang) * side * w * 0.5);
      c.quadraticCurveTo((a.x + b.x) / 2, (a.y + b.y) / 2 + 3, b.x + Math.sin(ang) * side * w * 0.5, b.y - Math.cos(ang) * side * w * 0.5);
      c.stroke();
    }
    for (let i = 1; i < n; i++) {
      if (tier === 1 && i % 3 === 0) continue; // missing planks
      const f = i / n;
      const sag = Math.sin(f * Math.PI) * 3 + (built ? 0 : Math.sin(t / 500 + i) * 0.4);
      const x = a.x + dx * f, y = a.y + dy * f + sag;
      c.save();
      c.translate(x, y);
      c.rotate(ang);
      c.fillStyle = built ? '#ffc94d' : tier === 3 ? '#c98a5a' : tier === 2 ? '#dcab7f' : '#ead0b0';
      c.beginPath();
      c.roundRect(-1.6, -w / 2, 3.2, w, 1);
      c.fill();
      c.restore();
    }
  };

  const stop = loop((dt, t) => {
    const { W, H } = gc;
    const c = gc.ctx;
    // calm sea (Islanders-like)
    const sea = c.createLinearGradient(0, 0, 0, H);
    sea.addColorStop(0, '#bfeaf0');
    sea.addColorStop(1, '#8fd3e0');
    c.fillStyle = sea;
    c.fillRect(0, 0, W, H);
    c.strokeStyle = 'rgba(255,255,255,0.55)';
    c.lineWidth = 0.8;
    c.lineCap = 'round';
    for (let y = 8; y < H; y += 14) {
      for (let x = ((y * 7) % 40) - 40; x < W; x += 40) {
        const o = ctx.reduced ? 0 : Math.sin(t / 900 + y) * 3;
        c.beginPath();
        c.moveTo(x + o, y);
        c.quadraticCurveTo(x + o + 4, y - 2, x + o + 8, y);
        c.stroke();
      }
    }
    // planks per quote route
    const tiers = new Map<string, number>();
    for (const q of quotes) {
      const r = fullRoute(q), tier = strength(q);
      for (let i = 0; i < r.length - 1; i++) {
        const k = `${r[i]}>${r[i + 1]}`;
        tiers.set(k, Math.max(tiers.get(k) ?? 0, tier));
      }
    }
    const builtSet = new Set(route.slice(0, -1).map((cc, i) => `${cc}>${route[i + 1]}`));
    for (const [k, tier] of tiers) {
      const [a, b] = k.split('>');
      const pa = pos.get(a), pb = pos.get(b);
      if (pa && pb) drawPlank(pa, pb, tier, builtSet.has(k), t);
    }
    if (!quotes.length) gc.text('surveying the sea…', W / 2, H * 0.85, '#3d3256', 14);
    // avatar
    if (walking) {
      const cap = res ? 1 : 0.82;
      walkS = Math.min(cap, walkS + dt / (ctx.e2e ? 300 : 2600));
      const p = pointAt(walkS);
      const hop = ctx.reduced ? 0 : Math.abs(Math.sin(t / 90)) * 2;
      gc.drawChar(app.progress.avatar, p.x, p.y - 2 - hop, false, 1);
      if (!res && walkS >= 0.82) gc.text('the exchange is matching offers…', W / 2, H * 0.14, '#3d3256', 14);
      if (res && walkS >= 1 && !finished) finish();
    } else {
      const p = pos.get(FROM);
      if (p) gc.drawChar(app.progress.avatar, p.x, p.y - 12, false, 1);
    }
    const g = pos.get(TO);
    if (g) gc.drawChar(def.npc, g.x + 18, g.y - 6, true, 1);
    parts.update(dt);
    parts.draw(c);
  });

  function finish(): void {
    finished = true;
    const g = pos.get(TO);
    if (g) {
      parts.burst(g.x, g.y - 10, ['#ffc94d', '#5cc99a', '#ffffff'], 40, 2.4);
      const css = gc.toCss(g.x, g.y - 30);
      popText(stage, `+${Number(chosen?.destAmount ?? 0).toFixed(2)} USDC`, css.x, css.y, 'good');
    }
    app.sfx.confirm();
    ctx.setGoal('Bridge crossed!');
    const skill = !!chosen && Number(chosen.destAmount) >= best();
    setTimeout(() => resolve({ ms: goalAt, skill, txUrl: res?.explorerUrl ?? null }), ctx.e2e ? 100 : 1300);
  }

  const loadQuotes = () => {
    app.chain.quotePaths(FROM, TO, AMOUNT).then((q) => {
      quotes = q;
      ctx.setGoal('Tap islands: XLM → USDC');
      ctx.startClock();
      refresh();
    }, () => {
      const r = h('button', { class: 'btn', text: 'Signal lost · retry', 'data-test': 'retry', style: { position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%,-50%)', zIndex: '8' } });
      r.addEventListener('click', () => { r.remove(); loadQuotes(); });
      stage.append(r);
    });
  };
  ctx.setGoal('Surveying routes…');
  loadQuotes();

  return {
    done,
    destroy() {
      stop();
      layer.remove();
      panel.remove();
      gc.onResize = null;
    },
  };
};
