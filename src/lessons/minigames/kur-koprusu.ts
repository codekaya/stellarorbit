import { ChainError, type PathQuote } from '../../chain/types';
import type { Minigame, MinigameResult } from '../../game/types';
import type { GameContext } from './donen-yol';
import { wanderer } from './island';
import { animator, frame } from './frame';
import { drum, drumDefs, ease, gameKey } from './scene';
import { Coach, howTo } from './coach';
import {
  closing, delivered, depths, laneOpen, laneQuotes, levels, linked, par, points, press, solution,
  type Lane, type Level,
} from './bridges';
import './kur-koprusu.css';

const tilt = .6;
type P = [number, number];
interface Layout { XLM: P; USDC: P; TOP: P; BOTTOM: P; big: number; stop: number; view: string; walker: P; portrait: boolean }
const WIDE: Layout = {
  XLM: [-262, 6], USDC: [262, 6], TOP: [0, -196], BOTTOM: [0, 204], big: 74, stop: 60,
  view: '-350 -250 700 500', walker: [-32, 14], portrait: false,
};
const TALL: Layout = {
  XLM: [0, -310], USDC: [0, 300], TOP: [-178, 0], BOTTOM: [178, 0], big: 70, stop: 56,
  view: '-240 -312 480 604', walker: [-34, 12], portrait: true,
};
let L = WIDE;
const screen = ([x, y]: P): P => [x, y * tilt];
const fmt = (n: number) => n >= 100 ? n.toFixed(1) : n.toFixed(4);
const laneName = (lane: Lane, stops: string[]) => lane === 1 ? 'direct' : `via ${stops[lane === 0 ? 0 : 1]}`;

interface Geo { at: P; angle: number; length: number }

function legs(lane: Lane): [P, number, P, number][] {
  if (lane === 1) return [[L.XLM, L.big, L.USDC, L.big]];
  const stop = lane === 0 ? L.TOP : L.BOTTOM;
  return [[L.XLM, L.big, stop, L.stop], [stop, L.stop, L.USDC, L.big]];
}

function geometry(level: Level): Geo[] {
  return level.spans.map((span, i) => {
    const [a, ra, b, rb] = legs(span.lane)[span.leg];
    const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy);
    const [ux, uy] = [dx / len, dy / len];
    const peers = level.spans.filter(s => s.lane === span.lane && s.leg === span.leg);
    const k = peers.indexOf(span), n = peers.length;
    const start = ra + 4, gap = len - ra - rb - 8, length = gap / n;
    const d = start + length * (k + .5);
    void i;
    return { at: [a[0] + ux * d, a[1] + uy * d], angle: Math.atan2(dy, dx) * 180 / Math.PI, length };
  });
}

const home = `<g transform="translate(16 -12)">
  <path fill="#d87361" d="M-20 0V-40L4-34V6Z"/><path fill="#a74d51" d="M4 6V-34L20-42V-2Z"/>
  <path fill="#343f54" d="M-14 0V-18C-14-33 0-30 0-16V3Z"/>
  <path fill="#ffc16b" d="M-12 0V-17Q-11-25-7-25C0-24-3-12-3 2Z"/>
  <path d="M-23-41L4-34L23-44L-4-49Z" fill="#ffebba"/>
  <path d="M-23-41L0-78L4-34" fill="#435369"/><path d="M4-34L0-78L23-44" fill="#303c51"/>
  <path d="M0-76V-96" stroke="#324356" stroke-width="2"/><path d="M1-94C12-96 18-87 34-90C22-81 13-89 1-85" fill="#ee584d"/>
</g>`;
const bank = `<g transform="translate(4 -6)">
  <path d="M-30 2V-12H30V2Z" fill="#b65a5a"/><path d="M-30-12H30L26-17H-26Z" fill="#ffe7bd"/>
  ${[-21, -7, 7, 21].map(x => `<rect x="${x - 3}" y="-40" width="6" height="28" fill="#fff2d6"/>`).join('')}
  <path d="M-32-40H32L0-60Z" fill="#3f4f66"/><path d="M0-60L32-40H10Z" fill="#2f3c51"/>
  <circle cy="-48" r="5" fill="#ffc052"/>
</g>`;
const arch = (flag: string) => `<g transform="translate(-2 -4)">
  <path d="M-20 2V-26Q-20-40 0-40Q20-40 20-26V2H10V-22Q10-30 0-30Q-10-30-10-22V2Z" fill="#e08a6d"/>
  <path d="M10 2V-22Q10-30 0-30" fill="none" stroke="#a74d51" stroke-width="3"/>
  <path d="M0-40V-66" stroke="#324356" stroke-width="2"/><path d="M1-64C10-66 15-58 27-61C18-53 10-59 1-56" fill="${flag}"/>
</g>`;

function tag(p: P, code: string, dy: number) {
  const [x, y] = screen(p);
  return `<g class="code-tag" transform="translate(${x} ${y + dy})"><rect x="-34" y="-15" width="68" height="30" rx="15"/>
    <text text-anchor="middle" y="7">${code}</text></g>`;
}

function scene(level: Level, geo: Geo[], stops: string[]) {
  const spans = level.spans.map((span, i) => {
    const g = geo[i];
    const half = g.length / 2 - 5;
    return `<g class="span" data-span="${i}" data-lane="${span.lane}" transform="translate(${g.at[0]} ${g.at[1]})">
      <circle r="17" class="pivot"/>
      <g class="plank" transform="rotate(${g.angle + (span.open ? 0 : 90)})">
        <rect x="${-half}" y="-17" width="${2 * half}" height="34" rx="6" class="deck-shadow" transform="translate(0 5)"/>
        <rect x="${-half}" y="-17" width="${2 * half}" height="34" rx="6" class="deck"/>
        <path d="M${-half + 8} -9H${half - 8}M${-half + 8} 9H${half - 8}" class="rail"/>
        <circle r="6" class="hub"/>
      </g>
      <rect class="hit" x="-34" y="-34" width="68" height="68" rx="20"/>
    </g>`;
  }).join('');
  const gears = level.gears.map(([from, to]) => {
    const [a, b] = [geo[from].at, geo[to].at];
    const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
    const ang = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI;
    return `<g class="gear" data-from="${from}" data-to="${to}">
      <path d="M${a[0]} ${a[1]}L${b[0]} ${b[1]}" class="shaft"/>
      <path transform="translate(${mx} ${my}) rotate(${ang})" d="M-7-8L7 0L-7 8Z" class="shaft-arrow"/>
    </g>`;
  }).join('');
  const { XLM, USDC, TOP, BOTTOM } = L;
  const [xx, xy] = screen(XLM), [ux, uy] = screen(USDC);
  const tracks = ([0, 1, 2] as Lane[]).flatMap(lane => legs(lane).map(([a, , b]) =>
    `<path d="M${a[0]} ${a[1]}L${b[0]} ${b[1]}" class="track"/>`)).join('');
  const pillars = geo.map(g => {
    const [x, y] = screen(g.at);
    return `<path d="M${x - 9} ${y}V${y + 30}L${x} ${y + 44}L${x + 9} ${y + 30}V${y}Z" class="pillar"/>`;
  }).join('');
  const stopsBack = L.portrait ? [TOP, BOTTOM] : [TOP];
  const stopArt = (p: P, i: 0 | 2) => {
    const [x, y] = screen(p);
    return `<g class="stop" data-stop="${i}">${drum(x, y, L.stop, tilt, '#ffefcd', .8)}<g transform="translate(${x} ${y})">${arch(i ? '#7fb7a8' : '#f2a65a')}</g></g>`;
  };
  return `<svg class="bridges" viewBox="${L.view}" role="img" aria-label="Three routes from XLM to USDC: over ${stops[0]}, direct, and over ${stops[1]}">
    <defs>${drumDefs}</defs>
    <g class="clouds" fill="#fff6ec" opacity=".7">
      <ellipse cx="-180" cy="150" rx="90" ry="16"/><ellipse cx="200" cy="-150" rx="110" ry="14"/><ellipse cx="160" cy="190" rx="70" ry="11"/>
    </g>
    ${pillars}
    ${stopsBack.includes(TOP) ? stopArt(TOP, 0) : ''}
    ${drum(xx, xy, L.big, tilt)}
    ${stopsBack.includes(BOTTOM) ? stopArt(BOTTOM, 2) : ''}
    <g transform="translate(${xx} ${xy})">${home}</g>
    <g transform="scale(1 ${tilt})">${tracks}${gears}${spans}</g>
    ${drum(ux, uy, L.big, tilt)}
    <g transform="translate(${ux} ${uy})">${bank}</g>
    ${!stopsBack.includes(BOTTOM) ? stopArt(BOTTOM, 2) : ''}
    ${tag(XLM, 'XLM', 46)}${tag(USDC, 'USDC', 46)}${tag(TOP, stops[0], 40)}${tag(BOTTOM, stops[1], 40)}
    <g class="closed-sign" opacity="0"></g>
    <g class="chips"></g>
    <g class="walker">${wanderer}</g>
    <g class="toast" opacity="0"><rect x="-80" y="-20" width="160" height="40" rx="20"/><text text-anchor="middle" y="7"></text></g>
  </svg>`;
}

export function mount(el: HTMLElement, game: Minigame, ctx: GameContext): Promise<MinigameResult> {
  if (game.variant !== 'base' || game.rounds !== 3) throw new Error('Unsupported Exchange Bridges configuration');
  return new Promise((resolve, reject) => {
    const controller = new AbortController();
    const { signal } = controller;
    ctx.signal.addEventListener('abort', () => finish(false), { once: true, signal });
    const f = frame(el, 'Exchange Bridges', 'mg kur-game');
    const animate = animator(signal, ctx.reduced);
    f.get('h1').style.setProperty('--chars', String(f.get('h1').textContent!.length));
    L = matchMedia('(max-width: 640px)').matches ? TALL : WIDE;
    const { XLM, USDC, TOP, BOTTOM } = L;
    const stops = ctx.chain.islands().filter(c => c !== 'XLM' && c !== 'USDC').slice(0, 2);
    while (stops.length < 2) stops.push(['TRY', 'BRL'][stops.length]);
    let quotes: PathQuote[] = [];
    let lanes: (PathQuote | undefined)[] = [];
    let started = performance.now(), roundStart = started;
    let score = 0, lives = 3, index = 0, moves = 0, limit = 0, selected = 0;
    let level = levels[0], state: boolean[] = [], geo: Geo[] = [];
    let closed: Lane | null = null, depth: (number | undefined)[] = [];
    let phase: 'load' | 'turn' | 'send' | 'choice' | 'lost' | 'win' = 'load';
    let svg: SVGSVGElement;
    let finalQuote: PathQuote | undefined;
    let resolveChoice: ((lane: Lane | -1) => void) | undefined;

    function finish(won: boolean) {
      if (signal.aborted) return;
      controller.abort();
      resolveChoice?.(-1);
      resolve({ won, score, ms: Math.round(performance.now() - started), choice: won ? finalQuote : undefined });
    }
    const available = (lane: Lane) => !!lanes[lane] && lane !== closed;
    const out = (lane: Lane) => delivered(level, lanes[lane], depth[lane]);
    const bestLane = () => ([0, 1, 2] as Lane[]).filter(available).sort((a, b) => out(b) - out(a))[0];
    const bestOut = () => out(bestLane());
    const minimum = () => bestOut() * level.min;
    const open = () => ([0, 1, 2] as Lane[]).filter(l => laneOpen(level, state, l) && lane(l) !== 'closed');
    const lane = (l: Lane) => l === closed ? 'closed' : lanes[l] ? 'live' : 'dry';

    function hud() { f.hud(index + 1, 3, lives, score); }
    const name = (l: Lane) => l === 1 ? 'direct' : `${stops[l === 0 ? 0 : 1]}`;
    function hint(): string | null {
      if (phase !== 'turn') return null;
      const best = bestLane();
      const ready = open().filter(l => out(l) >= minimum());
      if (ready.length) return `The ${name(ready[0])} route is lined up and pays enough. Press Send.`;
      if (open().length) return `That open route pays under the minimum. Line up the ${name(best)} route instead.`;
      const plan = solution(level, state, best);
      if (!plan?.length) return null;
      svg.querySelectorAll('.span.hinted').forEach(g => g.classList.remove('hinted'));
      svg.querySelector(`[data-span="${plan[0]}"]`)?.classList.add('hinted');
      return `The ${name(best)} route pays most. Turn the pulsing bridge (${plan.length} turn${plan.length === 1 ? '' : 's'} to go).`;
    }
    const tips = new Coach(f.get('.station'), signal, hint);

    async function load() {
      f.prompt('Reading the live order books…');
      f.controls.innerHTML = '<div role="status">Asking the network for live XLM → USDC quotes…</div>';
      hud();
      try {
        quotes = await ctx.chain.quotePaths('XLM', 'USDC', '10');
      } catch (error) {
        if (signal.aborted) return;
        controller.abort();
        return reject(error instanceof ChainError ? error : new ChainError('no_path', 'No live route'));
      }
      if (signal.aborted) return;
      lanes = laneQuotes(quotes, [stops[0], stops[1]]);
      if (!lanes.some(Boolean)) {
        controller.abort();
        return reject(new ChainError('no_path', 'No live route through these islands'));
      }
      // The test hook opens only once live lanes exist.
      ctx.onWinHook?.(() => {
        const best = ([0, 1, 2] as Lane[]).filter(l => lanes[l]).sort((a, b) => out(b) - out(a))[0];
        finalQuote = lanes[best ?? 1] ?? quotes[0];
        score = 3000;
        finish(true);
      });
      start();
      tips.stop();
      phase = 'load';
      f.prompt('Get the most USDC for your XLM.');
      await howTo(f.root, [
        { art: '<svg viewBox="-40 -30 80 60"><rect x="-20" y="2" width="10" height="16" rx="2" fill="#e6c9b5"/><rect x="-5" y="-14" width="10" height="32" rx="2" fill="#f2a65a"/><rect x="10" y="-4" width="10" height="22" rx="2" fill="#e6c9b5"/></svg>',
          text: 'Compare the three routes. Each shows the USDC it delivers.' },
        { art: '<svg viewBox="-40 -30 80 60"><g transform="rotate(-30)"><rect x="-20" y="-6" width="40" height="12" rx="3" fill="#fff2cf" stroke="#397377" stroke-width="2"/></g><path d="M14-18a20 20 0 0 1 6 16M20-2l-6-2M20-2l2-6" fill="none" stroke="#f08a3c" stroke-width="3" stroke-linecap="round"/></svg>',
          text: 'Tap a crosswise bridge to turn it. A dashed arrow turns one more bridge.' },
        { art: '<svg viewBox="-40 -30 80 60"><path d="M-22 10H6" stroke="#ffcd67" stroke-width="10" stroke-linecap="round"/><path d="M6 10H18M12 4l7 6-7 6" fill="none" stroke="#33475b" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><circle cx="-14" cy="-10" r="7" fill="#f08a3c"/></svg>',
          text: 'When the best route glows gold end to end, press Send.' },
      ], signal);
      if (signal.aborted) return;
      started = performance.now();
      start();
    }

    let anim = 0;
    function start() {
      anim++;
      level = levels[index];
      roundStart = performance.now();
      state = level.spans.map(s => s.open);
      geo = geometry(level);
      closed = null;
      depth = level.slippage ? depths(lanes) : [];
      moves = 0;
      limit = par(level, state, bestLane()) + level.spare;
      selected = level.spans.findIndex(s => !s.open);
      phase = 'turn';
      hud();
      f.stage.innerHTML = scene(level, geo, stops);
      svg = f.get<SVGSVGElement>('svg.bridges');
      place(f.get('.walker'), walkerHome());
      f.controls.innerHTML = `${L.portrait ? '<div class="routes"></div>' : ''}<div class="ledger-line" aria-live="polite"></div>
        <div class="turns">
          <button data-step="-1" aria-label="Previous bridge">‹</button>
          <button class="rotate" aria-label="Turn the selected bridge (R)">Turn <span aria-hidden="true">⟳</span></button>
          <button data-step="1" aria-label="Next bridge">›</button>
          <button class="primary send">Send <span aria-hidden="true">→</span></button>
        </div>
        <div class="gesture">Tap a bridge to turn it. Arrows show bridges that turn together.</div>`;
      f.prompt([
        `Goal: open the route that pays the most USDC for 10 XLM, within ${limit} moves.`,
        `Goal: send 2,000 XLM and receive at least ${fmt(minimum())} USDC. Shallow bridges lose more.`,
        `Goal: send 10 real XLM for the most USDC within ${limit} moves. One stop will close.`,
      ][index]);
      update();
      tips.start();
    }

    function chips() {
      const best = bestLane();
      const info = ([0, 1, 2] as Lane[]).map(l => {
        const st = lane(l);
        const value = st === 'live' ? `${fmt(out(l))} USDC` : st === 'closed' ? 'Closed' : 'No offers';
        const d = depth[l];
        const sub = level.slippage && d ? `depth ${(d / 1000).toFixed(d < 10000 ? 1 : 0)}k XLM` : laneName(l, stops);
        const cls = `chip ${st} ${laneOpen(level, state, l) && st !== 'closed' ? 'open' : ''} ${l === best && phase !== 'turn' ? 'best' : ''}`;
        return { l, value, sub, cls, meter: level.slippage && d ? Math.min(1, d / 20000) : 0 };
      });
      if (L.portrait) {
        f.get('.routes').innerHTML = info.map(c => `<div class="${c.cls}"><small>${c.l === 1 ? 'direct' : `via ${stops[c.l === 0 ? 0 : 1]}`}</small>
          <b>${c.value}</b>${c.meter ? `<i style="--m:${c.meter}"></i><small>${c.sub.replace('depth ', '')} depth</small>` : ''}</div>`).join('');
        return;
      }
      const spots: P[] = [[TOP[0], TOP[1] - 150], [0, 76], [BOTTOM[0], BOTTOM[1] + 128]];
      f.get('.chips').innerHTML = info.map(c => {
        const [x, y] = screen(spots[c.l]);
        const w = 150;
        return `<g class="${c.cls}" transform="translate(${x} ${y})">
          <rect x="${-w / 2}" y="-24" width="${w}" height="48" rx="16"/>
          <text class="value" text-anchor="middle" y="-2">${c.value}</text>
          <text class="sub" text-anchor="middle" y="15">${c.sub}</text>
          ${c.meter ? `<rect class="meter" x="${-w / 2 + 14}" y="19" width="${(w - 28) * c.meter}" height="3" rx="1.5"/>` : ''}
        </g>`;
      }).join('');
    }

    function update() {
      svg.querySelectorAll<SVGGElement>('.span').forEach((g, i) => {
        g.classList.toggle('selected', i === selected);
        g.classList.toggle('aligned', state[i]);
        g.classList.toggle('lane-open', laneOpen(level, state, level.spans[i].lane));
        g.classList.toggle('lane-closed', level.spans[i].lane === closed);
      });
      svg.querySelectorAll('.gear').forEach(g => g.classList.toggle('hot',
        Number((g as SVGElement).dataset.from) === selected));
      chips();
      const left = Math.max(0, limit - moves);
      f.get('.ledger-line').innerHTML = `<b>Send ${level.amount.toLocaleString('en-US')} XLM</b>
        <span>Minimum ${fmt(minimum())} USDC</span><span>${left} move${left === 1 ? '' : 's'} left</span>`;
      f.get<HTMLButtonElement>('.send').disabled = phase !== 'turn' || !open().length;
      f.get<HTMLButtonElement>('.rotate').disabled = phase !== 'turn' || moves >= limit;
    }

    function walkerHome(): P { const [x, y] = screen(XLM); return [x + L.walker[0], y + L.walker[1]]; }
    function place(node: Element, [x, y]: P) { node.setAttribute('transform', `translate(${x} ${y})`); }
    function select(i: number) {
      selected = (i + level.spans.length) % level.spans.length;
      update();
    }

    // State changes at once; the quarter turn is only drawn, so quick taps never get lost.
    // A new round or a loss ends any turn still being drawn (its plank may not exist any more).
    const plank = (j: number, deg: number) =>
      svg.querySelector(`[data-span="${j}"] .plank`)?.setAttribute('transform', `rotate(${deg})`);
    const rest = (j: number) => geo[j].angle + (state[j] ? 0 : 90);
    function turn(i = selected) {
      if (phase !== 'turn' || moves >= limit) return;
      level.spans.forEach((_, j) => plank(j, rest(j)));
      selected = i;
      const group = linked(level, i);
      const from = group.map(rest);
      const before = par(level, state, bestLane());
      state = press(level, state, i);
      svg.querySelectorAll('.span.hinted').forEach(g => g.classList.remove('hinted'));
      moves++;
      const token = ++anim;
      ctx.sfx('turn');
      void animate(240, t => {
        if (token === anim) group.forEach((j, k) => plank(j, from[k] + 90 * ease(t)));
      }).then(() => { if (token === anim && !signal.aborted) group.forEach(j => plank(j, rest(j))); });
      if (level.closes && closed === null) closeStop();
      update();
      const after = par(level, state, bestLane());
      if (after > before && closed === null || after > before + 1) tips.say(`That turn pushed the ${name(bestLane())} route further away. ${hint() ?? ''}`.trim());
      else tips.poke();
      if (moves >= limit && !open().length)
        lose('Out of moves', 'Every bridge you turn also turns the ones its arrows point to. Plan the order first.');
    }

    function closeStop() {
      closed = closing(lanes);
      const stop = closed === 0 ? TOP : BOTTOM;
      const [x, y] = screen(stop);
      const sign = f.get('.closed-sign');
      sign.innerHTML = `<g transform="translate(${x} ${y - 20})">
        <ellipse rx="64" ry="20" cy="-34" fill="#efe6ea"/><ellipse rx="40" ry="17" cx="-20" cy="-46" fill="#f8f1f2"/><ellipse rx="34" ry="15" cx="24" cy="-44" fill="#f8f1f2"/>
        <rect x="-38" y="-12" width="76" height="26" rx="13" fill="#3a4a5e"/><text y="6" text-anchor="middle">Closed</text></g>`;
      void animate(300, t => sign.setAttribute('opacity', String(t)));
      svg.querySelector(`[data-stop="${closed}"]`)!.classList.add('shut');
      limit = moves + par(level, state, bestLane()) + level.spare;
      f.prompt(`The ${stops[closed === 0 ? 0 : 1]} stop just closed. Find another way.`);
    }

    function lose(title: string, reason: string) {
      anim++;
      tips.stop();
      lives--;
      phase = 'lost';
      ctx.sfx('loss');
      hud();
      f.prompt(lives ? 'One life lost. The round is yours to try again.' : 'No lives left. Back to the first round.');
      f.controls.innerHTML = `<h2>${title}</h2><p>${reason}</p>
        <button class="primary retry">${lives ? 'Retry round' : 'Restart game'}</button>`;
      if (!lives) { index = 0; score = 0; lives = 3; }
    }

    function chooseLane(options: Lane[]) {
      phase = 'choice';
      f.controls.innerHTML = `<h2>Two routes are open</h2><p>Which one carries your XLM?</p>
        <div class="answers">${options.map((l, i) =>
          `<button data-lane="${l}"><small>${i + 1}</small>${laneName(l, stops)}</button>`).join('')}</div>`;
      return new Promise<Lane | -1>(done => { resolveChoice = done; });
    }

    function route(l: Lane): P[] {
      const plane: P[] = [XLM];
      level.spans.forEach((sp, i) => {
        if (sp.lane !== l) return;
        if (sp.leg === 1 && plane.length && !plane.includes(TOP) && !plane.includes(BOTTOM)) plane.push(l === 0 ? TOP : BOTTOM);
        plane.push(geo[i].at);
      });
      plane.push(USDC);
      return [walkerHome(), ...plane.map(screen)];
    }

    async function send() {
      if (phase !== 'turn') return;
      let options = open();
      if (!options.length) return;
      let l: Lane | -1 = options[0];
      if (options.length > 1) {
        options = options.sort((a, b) => a - b);
        l = await chooseLane(options);
        resolveChoice = undefined;
        if (l === -1 || signal.aborted) return;
      }
      const chosen = l as Lane;
      tips.stop();
      phase = 'send';
      update();
      f.controls.innerHTML = `<div role="status">Converting on the way ${laneName(chosen, stops)}…</div>`;
      const walker = f.get('.walker');
      const pts = route(chosen);
      for (let i = 1; i < pts.length; i++) {
        const [a, b] = [pts[i - 1], pts[i]];
        const dist = Math.hypot(b[0] - a[0], b[1] - a[1]);
        await animate(dist * 3.2, t => place(walker, [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - 5 * Math.abs(Math.sin(t * Math.PI * 2))]));
        if (signal.aborted) return;
      }
      const got = out(chosen), best = bestOut();
      const toast = f.get('.toast');
      const [ux, uy] = screen(USDC);
      toast.setAttribute('transform', `translate(${ux} ${uy - 112})`);
      toast.querySelector('text')!.textContent = `+${fmt(got)} USDC`;
      toast.setAttribute('opacity', '1');
      if (got < minimum()) {
        return lose('Below the minimum', `This route delivered ${fmt(got)} USDC, under the ${fmt(minimum())} minimum. ` +
          (level.slippage ? 'Big amounts slip on shallow bridges.' : 'Compare the live quotes first.'));
      }
      const gained = points(got, best);
      score += gained;
      if (index === 2) finalQuote = lanes[chosen];
      phase = 'win';
      hud();
      ctx.sfx('win');
      f.prompt(gained >= 1000 ? 'The best route. Nothing left on the table.' : 'Delivered, but a better route was open.');
      f.controls.innerHTML = `<h2>+${gained} points</h2><p>${fmt(got)} of ${fmt(best)} USDC possible · ${((performance.now() - roundStart) / 1000).toFixed(1)} s</p>`;
      await animate(1100, () => {});
      if (signal.aborted) return;
      if (index === 2) finish(true);
      else { index++; start(); }
    }

    f.stage.addEventListener('click', e => {
      const span = (e.target as Element).closest<SVGGElement>('.span');
      if (span && phase === 'turn') void turn(Number(span.dataset.span));
    }, { signal });
    f.controls.addEventListener('click', e => {
      const btn = (e.target as Element).closest('button');
      if (!btn) return;
      if (btn.dataset.step) select(selected + Number(btn.dataset.step));
      if (btn.classList.contains('rotate')) void turn();
      if (btn.classList.contains('send')) void send();
      if (btn.dataset.lane) resolveChoice?.(Number(btn.dataset.lane) as Lane);
      if (btn.classList.contains('retry')) {
        if (!index && lives === 3) started = performance.now();
        start();
      }
    }, { signal });
    window.addEventListener('keydown', e => {
      if (!gameKey(e) || e.repeat) return;
      // A focused button keeps its own Enter and Space.
      const onButton = !!(e.target as Element)?.closest?.('button');
      if (phase === 'choice' && /^[123]$/.test(e.key)) {
        f.root.querySelectorAll<HTMLButtonElement>('[data-lane]')[Number(e.key) - 1]?.click();
      } else if (phase === 'turn') {
        const lanesOrder = (d: number) => {
          const cur = level.spans[selected].lane;
          const target = ((cur + d + 3) % 3) as Lane;
          return level.spans.findIndex(s => s.lane === target);
        };
        if (e.key === 'ArrowRight') select(selected + 1);
        else if (e.key === 'ArrowLeft') select(selected - 1);
        else if (e.key === 'ArrowUp') select(lanesOrder(-1));
        else if (e.key === 'ArrowDown') select(lanesOrder(1));
        else if (e.key === 'r' || e.key === 'R' || (e.key === ' ' && !onButton)) void turn();
        else if (e.key === 'Enter' && !onButton) void send();
        else return;
        e.preventDefault();
      } else if (phase === 'lost' && e.key === 'Enter' && !onButton) {
        e.preventDefault();
        f.get('.retry').click();
      }
    }, { signal });
    void load();
  });
}
