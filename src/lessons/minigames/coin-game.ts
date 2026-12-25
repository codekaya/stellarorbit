// Sliding Coin, the puzzle of Exchange Bridges. Rules, levels and what each one teaches: ./coin.ts
import type { PathQuote } from '../../chain/types';
import type { Minigame, MinigameResult } from '../../game/types';
import type { GameContext } from './donen-yol';
import { chip, centre, coinArt, H, paint, scene, W } from './coin-art';
import { first, isOpen, levels, offers, points, slide, solve, steps, type Coin, type Direction, type Money } from './coin';
import { animator, frame, keys, wait } from './frame';
import './coin.css';

const goals = ['Swipe to send the coin to your friend.', 'Turn XLM into USDC on the way.', 'No direct offer here. Go through TRY.',
  'Your friend needs at least 3 USDC.', 'Your friend needs at least 4 USDC.', 'Your friend needs at least 5 USDC.'];
const learned = [
  'A path payment: you send XLM, your friend gets USDC. It changes on the way.',
  'It changes at an offer, where someone on Stellar\'s exchange buys what you hold and sells what your friend wants.',
  'No direct offer? The payment can hop from XLM to TRY to USDC. Still one transaction.',
  'You set the least your friend must get. If a route pays less, the payment fails and your XLM is not sent.',
  'Different routes pay different amounts, so it is worth comparing them. (The rates here are examples.)',
  'A payment can pass through up to five currencies on the way. Next, a real one: 10 XLM on testnet.',
];
const dock = -1;                                          // a tip under the board, where it hides nothing
const smooth = (t: number) => 1 - (1 - t) ** 2;
const show = (n: number) => String(Math.round(n * 100) / 100);

export function mount(el: HTMLElement, game: Minigame, ctx: GameContext): Promise<MinigameResult> {
  if (game.variant !== 'base' || game.rounds !== levels.length || Object.keys(game.params).length)
    throw new Error('Unsupported Sliding Coin configuration');
  return new Promise(resolve => {
    const controller = new AbortController();
    const { signal } = controller;
    ctx.signal.addEventListener('abort', () => finish(false), { once: true, signal });
    const view = frame(el, ctx.title ?? 'Exchange Bridges', 'coin-game');
    const animate = animator(signal, ctx.reduced);
    const started = performance.now();
    let index = 0, score = 0, moves = 0, hints = 0, failed = 0;
    let l = levels[0], coin: Coin = first(l);
    let past: Coin[] = [], track: Coin[] = [], tracks: Coin[][] = [];
    let phase: 'play' | 'done' = 'play', busy = false, refusing = false, next: Direction | undefined, hintNext = false;
    let svg: SVGSVGElement, piece: SVGGElement, tipAt = 0, tipTimer = 0, idle = 0, hinted = '', told = -1;
    let choice: PathQuote | undefined;

    // The real payment after the puzzle uses the live route that pays the most.
    const loadQuote = async () => {
      const quotes = await ctx.chain.quotePaths('XLM', 'USDC', '10').catch(() => []);
      choice = quotes.reduce<PathQuote | undefined>((a, q) => !a || Number(q.destAmount) > Number(a.destAmount) ? q : a, undefined);
    };
    let loading = loadQuote();

    const tip = document.createElement('div');
    tip.className = 'coin-tip';
    tip.setAttribute('role', 'status');

    function finish(won: boolean) {
      if (signal.aborted) return;
      controller.abort();
      clearTimeout(tipTimer);
      clearTimeout(idle);
      resolve({ won, score, ms: Math.round(performance.now() - started), choice: won ? choice : undefined });
    }
    void loading.then(() => { if (!signal.aborted) ctx.onWinHook?.(() => { score = game.goodScore; finish(true); }); });

    function begin() {
      l = levels[index];
      moves = hints = failed = 0;
      phase = 'play';
      view.stage.innerHTML = scene(l);
      view.stage.append(tip);
      svg = view.get<SVGSVGElement>('svg.plaza');
      view.prompt(goals[index]);
      view.controls.innerHTML = `<div class="route" aria-live="polite"></div><div class="goal"></div>
        <div class="tools"><button class="undo">Undo</button><button class="again">Restart</button><button class="hint">Hint</button></div>`;
      reset();
      draw();
      guide();
      poke();
    }
    function reset() {
      coin = first(l);
      past = [];
      tracks = [];
      track = [coin];
    }

    function draw() {
      view.hud(index + 1, levels.length, 3, score);
      view.get('.round').textContent = `Level ${index + 1} / ${levels.length}`;
      svg.querySelectorAll<SVGGElement>('.offer').forEach(o =>
        o.classList.toggle('open', Number(o.dataset.offer) === coin.at || isOpen(l.cells[Number(o.dataset.offer)], coin.money)));
      put();
      trail();
      landings();
      const route = view.root.querySelector('.route');
      if (!route) return;
      const parts = track.filter((c, i) => !i || c.money !== track[i - 1].money);
      const mini = (m: Money) => `<svg viewBox="-13 -13 26 27" aria-hidden="true">${chip(m, 12)}</svg>`;
      route.innerHTML = parts.map(c => `<span>${mini(c.money)}${show(c.amount)} ${c.money}</span>`).join('<i>→</i>');
      view.get('.goal').innerHTML = `Friend wants <b>${l.min} USDC</b> or more · <b class="moves">${moves} swipe${moves === 1 ? '' : 's'}</b>, best ${l.best}`;
      view.get<HTMLButtonElement>('.undo').disabled = view.get<HTMLButtonElement>('.again').disabled = phase !== 'play' || !past.length;
    }

    /** The coin lives in the row it is on, so towers in front of it stay in front. */
    function put([x, y] = centre(l, coin.at)) {
      const row = Math.max(0, Math.min(l.height - 1, Math.floor(y / H)));
      if (!piece?.isConnected) {
        svg.querySelector(`[data-row="${row}"]`)!.insertAdjacentHTML('beforeend', coinArt);
        piece = svg.querySelector<SVGGElement>('.coin')!;
      } else if ((piece.parentElement as Element).getAttribute('data-row') !== String(row)) {
        svg.querySelector(`[data-row="${row}"]`)!.append(piece);
      }
      piece.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
      if (piece.dataset.money !== `${coin.money}${coin.amount}`) face(coin.money, coin.amount);
    }
    function face(money: Money, amount: number, flip = false) {
      piece.dataset.money = `${money}${amount}`;
      piece.querySelector('.face-up')!.innerHTML = `<g class="${flip ? 'flip' : ''}">${chip(money, 20)}</g>`;
      piece.querySelector('.tag text')!.textContent = `${show(amount)} ${money}`;
    }

    function trail(extra: Coin[] = []) {
      const all = [...track, ...extra];
      let out = '';
      for (let i = 1; i < all.length; i++) {
        const a = centre(l, all[i - 1].at), b = centre(l, all[i].at);
        out += `<path d="M${a.join(' ')}L${b.join(' ')}" stroke="${paint[all[i - 1].money][0]}"/>`;
      }
      view.get('.trail').innerHTML = out;
    }

    function rings(ice = '', tiles = '') {
      view.get('.spots').innerHTML = ice;
      view.get('.marks').innerHTML = tiles;
    }
    /** Shows where each swipe would stop, and in which currency. */
    function landings() {
      const arrows = ['M-5-8L4 0L-5 8', 'M-8-5L0 4L8-5', 'M5-8L-4 0L5 8', 'M-8 5L0-4L8 5'];
      // A ring on the ice lies under the towers; on an offer it is a frame around the tile.
      let ice = '', tiles = '';
      if (phase === 'play') for (const d of [0, 1, 2, 3] as Direction[]) {
        const s = slide(l, coin, d), last = s.cells.at(-1);
        if (!last) continue;
        const [fill, edge] = paint[last.money];
        const place = `<g transform="translate(${centre(l, last.at).join(' ')})"><g class="landing" data-go="${d}">`;
        if (offers[l.cells[last.at]]) tiles += `${place}<rect x="-31" y="-27" width="62" height="54" rx="9" stroke="${edge}"/></g></g>`;
        else ice += `${place}<circle r="21" fill="${fill}" stroke="${fill}"/><path d="${arrows[d]}" stroke="${edge}"/></g></g>`;
      }
      rings(ice, tiles);
    }

    async function go(d: Direction) {
      if (phase !== 'play') return;
      if (refusing) return;
      hintNext = false;
      if (busy) { next = d; return; }
      const s = slide(l, coin, d);
      hush();
      if (!s.cells.length) {
        const [dx, dy] = steps[d], to = coin.at + dx + dy * l.width;
        const offer = (dx === 0 || Math.floor(to / l.width) === Math.floor(coin.at / l.width)) && offers[l.cells[to]];
        const face = piece.querySelector<SVGGElement>('.face-up')!;
        face.style.setProperty('--bx', `${dx * 9}px`);
        face.style.setProperty('--by', `${dy * 9}px`);
        face.classList.remove('bump');
        void face.getBoundingClientRect();
        face.classList.add('bump');
        if (offer) say(`This offer buys ${offer.from}. You hold ${coin.money}.`, to);
        else guide();
        return;
      }
      busy = true;
      view.root.toggleAttribute('data-busy', true);
      rings();
      ctx.sfx('turn');
      past.push(coin);
      tracks.push(track);
      moves++;
      const from = centre(l, coin.at), cells = s.cells.map(c => ({ ...c, xy: centre(l, c.at) }));
      let reached = 0;
      const pass = (to: number) => {
        for (; reached < to; reached++) {
          const before = reached ? cells[reached - 1] : coin, c = cells[reached];
          if (before.money === c.money) continue;
          face(c.money, c.amount, true);
          ctx.sfx('pickup');
        }
      };
      await animate(120 + cells.length * 75, t => {
        const p = smooth(t) * cells.length, k = Math.min(cells.length - 1, Math.floor(p));
        const a = k ? cells[k - 1].xy : from, b = cells[k].xy, u = Math.min(1, p - k);
        put2(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u);
        pass(t === 1 ? cells.length : Math.floor(p + .5));
      });
      if (signal.aborted) return;
      coin = s.cells.at(-1)!;
      track = [...track, ...s.cells];
      draw();
      if (s.end === 'paid') return win();
      if (s.end !== 'stop') await refuse(s.end);
      if (signal.aborted) return;
      busy = false;
      view.root.removeAttribute('data-busy');
      const queued = next;
      next = undefined;
      if (queued !== undefined) return go(queued);
      if (hintNext) return hint();
      guide();
      poke();
    }
    /** Moves the drawing only; the state changes when the slide ends. */
    function put2(x: number, y: number) {
      const row = String(Math.max(0, Math.min(l.height - 1, Math.floor(y / H))));
      if (piece.parentElement!.getAttribute('data-row') !== row) svg.querySelector(`[data-row="${row}"]`)!.append(piece);
      piece.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
    }

    /** The friend cannot take it: the whole payment rolls back to the start, as XLM. */
    async function refuse(why: 'wrong' | 'less') {
      failed++;
      refusing = true;
      next = undefined;
      hintNext = false;
      ctx.sfx('loss');
      rings();
      const back = [...track].reverse();
      say(why === 'wrong' ? `"I asked for USDC, not ${coin.money}." The payment fails.`
        : `Only ${show(coin.amount)} USDC. Your friend needs ${l.min}. The payment fails.`, l.friend, 0);
      await wait(signal, 1700);
      if (signal.aborted) return;
      const path = back.map(c => centre(l, c.at));
      let shown = '';
      await animate(700, t => {
        const p = t * (path.length - 1), k = Math.min(path.length - 2, Math.floor(p)), u = p - k, [a, b] = [path[k], path[k + 1]];
        put2(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u);
        const c = back[Math.round(p)], id = `${c.money}${c.amount}`;
        if (id !== shown) { face(c.money, c.amount); shown = id; }
      });
      if (signal.aborted) return;
      reset();
      moves = 0;
      draw();
      refusing = false;
      say('Nothing was sent. You still have your 10 XLM.', dock, 2600);
    }

    function rewind(all: boolean) {
      if (phase !== 'play' || busy || !past.length) return;
      hush();
      ctx.sfx('turn');
      if (all) { reset(); moves = 0; }
      else { coin = past.pop()!; track = tracks.pop()!; moves--; }
      draw();
      guide();
      poke();
    }

    function say(text: string, at: number, ms = 2600) {
      if (signal.aborted) return;
      clearTimeout(tipTimer);
      tip.textContent = text;
      tipAt = at;
      aim();
      tip.classList.add('on');
      if (ms) tipTimer = window.setTimeout(() => { tip.classList.remove('on'); guide(); }, ms);
    }
    function aim() {
      const matrix = svg.getScreenCTM();
      if (!matrix) return;
      const stage = view.stage.getBoundingClientRect(), 
        [x, y] = tipAt === dock ? [l.width * W / 2, l.height * H + 84] : centre(l, tipAt);
      const p = new DOMPoint(x, y).matrixTransform(matrix), w = tip.offsetWidth, h = tip.offsetHeight;
      const left = Math.min(Math.max(p.x - stage.left - w / 2, 10 - stage.left), innerWidth - stage.left - w - 10);
      const top = tipAt === dock ? p.y - stage.top : Math.floor(tipAt / l.width) < l.height / 2 ? p.y - stage.top + (H / 2 + 6) * matrix.a : p.y - stage.top - 60 * matrix.a - h;
      tip.style.transform = `translate(${left}px, ${top}px)`;
    }
    window.addEventListener('resize', () => { if (tip.classList.contains('on')) aim(); }, { signal });
    function hush() {
      clearTimeout(tipTimer);
      tip.classList.remove('on');
      svg.querySelector('.push')?.remove();
      svg.querySelectorAll('.pulse').forEach(n => n.classList.remove('pulse'));
      view.root.querySelector('.nudge')?.classList.remove('nudge');
    }
    function poke() {
      clearTimeout(idle);
      idle = window.setTimeout(() => { if (phase === 'play') view.root.querySelector('.hint')?.classList.add('nudge'); }, 20_000);
    }

    function point(d: Direction, text: string) {
      const spot = svg.querySelector(`[data-go="${d}"]`);
      spot?.classList.add('pulse');
      // Three arrows leave the coin in the direction to swipe.
      view.get('.marks').insertAdjacentHTML('beforeend', `<g class="push" transform="translate(${centre(l, coin.at).join(' ')}) rotate(${d * 90})">${
        [36, 50, 64].map((x, i) => `<path style="animation-delay:${i * .16}s" d="M${x - 5}-9L${x + 4} 0L${x - 5} 9"/>`).join('')}</g>`);
      say(text, dock, 0);
    }
    /** Level 1 is guided. The others say one line about what is new. */
    function guide() {
      if (phase !== 'play' || busy || tip.classList.contains('on')) return;
      if (index === 0) {
        const d = solve(l, coin)?.[0];
        if (d === undefined) return;
        const way = ['right', 'down', 'left', 'up'][d];
        point(d, slide(l, coin, d).end === 'paid' ? `Now it is USDC. Swipe it ${way} to your friend.`
          : coin.money === 'XLM' && coin.at === l.start ? `Swipe the coin ${way}, over the offer. It turns into USDC.` : `Swipe ${way}.`);
      } else if (told !== index && index === 1) {
        told = index;
        say('Rings show where each swipe stops.', dock, 6000);
      } else if (told !== index && index === 2) {
        told = index;
        say('An offer that buys TRY stands up like a wall for XLM.', dock, 6000);
      }
    }
    function hint() {
      if (phase !== 'play' || refusing) return;
      hintNext = busy;
      if (busy) return;
      const id = `${index},${coin.at},${coin.money},${coin.amount}`;
      if (index && hinted !== id) hints++;
      hinted = id;
      hush();
      const d = solve(l, coin)?.[0];
      if (d === undefined) {
        view.get('.undo').classList.add('nudge');
        say('This route cannot pay enough any more. Undo, or restart.', dock, 0);
      } else point(d, 'This way.');
      poke();
    }

    async function win() {
      phase = 'done';
      next = undefined;
      hintNext = false;
      clearTimeout(idle);
      hush();
      view.controls.querySelectorAll('button').forEach(b => { b.disabled = true; });
      const gained = points(l, moves, hints, failed), route = track, at = centre(l, l.friend);
      score += gained;
      draw();
      ctx.sfx('win');
      // One transaction: the whole path again, in a single stroke.
      const path = route.map(c => centre(l, c.at));
      view.get('.trail').innerHTML = `<path class="stroke" d="M${path.map(p => p.join(' ')).join('L')}" stroke="#ffc53f" style="opacity:.95"/>`;
      const stroke = view.get<SVGPathElement>('.stroke'), length = stroke.getTotalLength();
      stroke.setAttribute('stroke-dasharray', `${length}`);
      const stars = Array.from({ length: 12 }, (_, i) => {
        const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        g.innerHTML = '<path class="burst" d="M0-9L2-2L9 0L2 2L0 9L-2 2L-9 0L-2-2Z"/>';
        g.setAttribute('opacity', '0');
        view.get('.fx').append(g);
        return { g, a: i / 12 * Math.PI * 2 };
      });
      await animate(650, t => stroke.setAttribute('stroke-dashoffset', String(length * (1 - t))));
      await animate(600, t => {
        piece.setAttribute('opacity', String(1 - t));
        for (const { g, a } of stars) {
          const r = 16 + 66 * (1 - (1 - t) ** 3);
          g.setAttribute('transform', `translate(${at[0] + Math.cos(a) * r} ${at[1] - 14 + Math.sin(a) * r}) scale(${1 - t * .7})`);
          g.setAttribute('opacity', String(1 - t));
        }
      });
      if (signal.aborted) return;
      busy = false;
      view.root.removeAttribute('data-busy');
      view.prompt(moves <= l.best && !hints && !failed ? 'Best route found.' : 'Paid.');
      view.controls.innerHTML = `<div class="done" role="status"><h2>+${gained} points</h2><p>${learned[index]}</p></div>
        <button class="primary continue">Continue</button>`;
      view.get<HTMLButtonElement>('.continue').focus({ preventScroll: true });
    }

    async function forward(button: HTMLButtonElement) {
      if (phase !== 'done' || button.disabled) return;
      if (index < levels.length - 1) { index++; begin(); return; }
      button.disabled = true;
      if (!choice) button.textContent = 'Asking the exchange...';
      await loading;
      if (!choice && !signal.aborted) { loading = loadQuote(); await loading; }
      if (signal.aborted) return;
      if (choice) return finish(true);
      view.prompt('The exchange is out of reach. Try again in a moment.');
      button.textContent = 'Try again';
      button.disabled = false;
    }

    let down: { x: number; y: number; id: number } | undefined;
    view.stage.addEventListener('pointerdown', e => { down = { x: e.clientX, y: e.clientY, id: e.pointerId }; }, { signal });
    window.addEventListener('pointercancel', () => { down = undefined; }, { signal });
    window.addEventListener('pointerup', e => {
      if (!down || down.id !== e.pointerId) return;
      let dx = e.clientX - down.x, dy = e.clientY - down.y;
      down = undefined;
      if (Math.hypot(dx, dy) < 18) {
        // A tap: a ring goes there; anywhere else counts as a direction from the coin.
        const ring = (e.target as Element).closest?.<SVGGElement>('[data-go]');
        if (ring) return void go(Number(ring.dataset.go) as Direction);
        const matrix = svg.getScreenCTM();
        if (!matrix) return;
        const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(matrix.inverse()), [x, y] = centre(l, coin.at);
        dx = (p.x - x) / W;
        dy = (p.y - y) / H;
        if (Math.max(Math.abs(dx), Math.abs(dy)) < .5) return;
      }
      void go(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 0 : 2) : dy > 0 ? 1 : 3);
    }, { signal });
    view.controls.addEventListener('click', e => {
      const b = (e.target as Element).closest('button');
      if (!b) return;
      if (b.classList.contains('undo')) rewind(false);
      if (b.classList.contains('again')) rewind(true);
      if (b.classList.contains('hint')) hint();
      if (b.classList.contains('continue')) void forward(b);
    }, { signal });
    const arrows: Record<string, Direction> = { ArrowRight: 0, ArrowDown: 1, ArrowLeft: 2, ArrowUp: 3 };
    keys(signal, e => {
      if (e.key in arrows) { if (!e.repeat) void go(arrows[e.key]); return phase === 'play'; }
      if (e.repeat || phase !== 'play') return;
      const k = e.key.toLowerCase();
      if (k === 'u') { rewind(false); return true; }
      if (k === 'r') { rewind(true); return true; }
      if (k === 'h') { hint(); return true; }
    });
    begin();
  });
}
