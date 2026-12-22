// Lift the Isles, the puzzle of Fuel & Reserve. Rules, levels and what each one teaches: ./isles.ts
import type { Minigame, MinigameResult } from '../../game/types';
import type { GameContext } from './donen-yol';
import { animator, frame, keys, wait } from './frame';
import { body, centre, link, links, lock, scene, token } from './isles-art';
import {
  assets, canTake, count, first, height, isHeld, isLit, levels, neighbours, points, putBack, ready, refusal, route,
  solve, take, toggle, won, type State, type Step,
} from './isles';
import './isles.css';

const goals = ['Walk Wick to the gate.', 'Bring USDC to the gate.', 'Bring USDC to the gate.',
  'Two free lights now. Bring USDC to the gate.', 'Bring USDC and EURC to the gate.'];
const learned = [
  'Each light is 0.5 XLM. Opening a trustline locks it. Close it, and the 0.5 XLM is yours again.',
  'To hold USDC you need an open trustline. While USDC is in it, its 0.5 XLM stays locked.',
  'Two lights never leave the lantern: every Stellar account keeps at least 1 XLM.',
  'Every open or close is one operation. The real minimum fee is tiny: 0.00001 XLM.',
  'Each asset you hold locks its own 0.5 XLM. Empty the trustline, close it, and the XLM is free.',
];
const bulb = (extra = '') => `<svg viewBox="-15 -15 30 30" aria-hidden="true"><circle class="bulb" r="11"/>${extra}</svg>`;
const smooth = (t: number) => t * t * (3 - 2 * t);

export function mount(el: HTMLElement, game: Minigame, ctx: GameContext): Promise<MinigameResult> {
  if (game.variant !== 'base' || game.rounds !== levels.length || Object.keys(game.params).length)
    throw new Error('Unsupported Lift the Isles configuration');
  return new Promise(resolve => {
    const controller = new AbortController();
    const { signal } = controller;
    ctx.signal.addEventListener('abort', () => finish(false), { once: true, signal });
    const view = frame(el, ctx.title ?? 'Fuel & Reserve', 'isles-game');
    const animate = animator(signal, ctx.reduced);
    const started = performance.now();
    let index = 0, score = 0, moves = 0, hints = 0;
    let l = levels[0], s: State = first(l);
    let shown: number[] = [];                      // drawn height of each isle, animated
    let past: { s: State; moves: number }[] = [];
    let phase: 'play' | 'done' = 'play', busy = false;
    let pending: (() => Promise<void>) | undefined;   // one tap made during a move
    let svg: SVGSVGElement, walker: SVGGElement;
    let hintNext = false;                          // Hint pressed during a move
    let idle = 0, tipTimer = 0, hinted = '';

    const tip = document.createElement('div');
    tip.className = 'isles-tip';
    tip.setAttribute('role', 'status');

    function finish(isWon: boolean) {
      if (signal.aborted) return;
      controller.abort();
      clearTimeout(idle);
      clearTimeout(tipTimer);
      resolve({ won: isWon, score, ms: Math.round(performance.now() - started) });
    }
    ctx.onWinHook?.(() => { score = game.goodScore; finish(true); });

    const isleEl = (i: number) => svg.querySelector<SVGGElement>(`[data-isle="${i}"]`)!;
    const lampEl = (i: number) => svg.querySelector<SVGGElement>(`[data-lamp="${i}"]`)!;

    function start() {
      l = levels[index];
      s = first(l);
      moves = hints = 0;
      past = [];
      phase = 'play';
      view.stage.innerHTML = scene(l);
      view.stage.append(tip);
      svg = view.get<SVGSVGElement>('svg.isles');
      walker = view.get<SVGGElement>('.walker');
      shown = l.isles.map(isle => isle?.height ?? 0);
      view.prompt(goals[index]);
      view.controls.innerHTML = `<div class="purse">
          <div><span class="row">${bulb(lock).repeat(2)}</span><span><span class="num">1 XLM</span> always stays</span></div>
          <div><span class="row free"></span><span><span class="num spare"></span> free</span></div>
          <div><span class="row"><b class="moves" aria-live="polite"></b></span><span>best is ${l.best}</span></div>
        </div>
        <div class="tools"><button class="undo">Undo</button><button class="again">Restart</button><button class="hint">Hint</button></div>`;
      draw();
      guide();
      poke();
    }

    /** Everything that follows from the state at once: lamps, marks, bridges, purse. */
    function draw() {
      view.hud(index + 1, levels.length, 3, score);
      view.get('.round').textContent = `Level ${index + 1} / ${levels.length}`;
      const near = [s.at, ...neighbours(l, s.at)];
      l.isles.forEach((isle, i) => {
        if (!isle) return;
        lift(i);
        const g = isleEl(i), can = i !== s.at && route(l, s, i) !== null;
        g.classList.toggle('walkable', can && phase === 'play');
        g.classList.toggle('on', isLit(s, i));
        g.querySelector('.top')!.setAttribute('aria-label',
          `${i === l.gate ? 'Gate' : isle.asset ?? 'Isle'}, height ${height(l, s, i)}${i === s.at ? ', Wick is here' : can ? ', walk here' : ''}`);
        g.querySelector('.asset')?.classList.toggle('gone', isHeld(s, i));
        if (!isle.lamp) return;
        const lamp = lampEl(i);
        lamp.classList.toggle('lit', isLit(s, i));
        lamp.classList.toggle('near', near.includes(i) && phase === 'play');
        lamp.classList.toggle('locked', isHeld(s, i));
        // A faint outline shows where a light would lift this isle.
        g.querySelector('.rise')!.classList.toggle('on', phase === 'play' && !refusal(l, s, i) && !isLit(s, i));
        lamp.setAttribute('aria-label', isHeld(s, i) ? `Lamp, locked while you hold ${isle.asset}` : isLit(s, i) ? 'Take this light back' : 'Set a light here');
      });
      bridges();
      place();
      const held = assets(l).filter(i => isHeld(s, i)).map(i => l.isles[i]!.asset!);
      walker.querySelector('.carried')!.innerHTML = held.map((a, k) => `<g transform="translate(${-26 - k * 6} ${-30 - k * 30}) scale(.62)">${token(a)}</g>`).join('');
      svg.querySelectorAll<SVGGElement>('.want').forEach(w => w.classList.toggle('have', held.includes(w.dataset.want as 'USDC')));
      view.get('.gate').classList.toggle('open', ready(l, s));
      const purse = view.root.querySelector('.free');
      if (!purse) return;
      const away = count(s.lit), locked = count(s.held);
      purse.innerHTML = Array.from({ length: l.lights }, (_, i) => i < l.lights - away
        ? bulb() : `<span class="away">${bulb(i >= l.lights - locked ? lock : '')}</span>`).join('');
      purse.setAttribute('aria-label', `${l.lights - away} free of ${l.lights} lights`);
      view.get('.spare').textContent = `${(l.lights - away) / 2} XLM`;
      view.get('.moves').textContent = `${moves} move${moves === 1 ? '' : 's'}`;
      view.get<HTMLButtonElement>('.undo').disabled = !past.length;
      view.get<HTMLButtonElement>('.again').disabled = !past.length;
    }

    function lift(i: number) {
      const [x, y] = centre(l, i, shown[i]), g = isleEl(i);
      g.querySelector('.body')!.innerHTML = body(l, i, shown[i]);
      for (const part of ['.top', '.things', '.rise']) g.querySelector(part)?.setAttribute('transform', `translate(${x} ${y})`);
    }
    function bridges() {
      for (const [a, b] of links(l)) {
        const g = svg.querySelector(`[data-link="${a}-${b}"]`)!;
        const art = link(l, a, b, shown[a], shown[b]);
        if (g.innerHTML !== art && g.getAttribute('data-key') !== `${shown[a]},${shown[b]}`) g.innerHTML = art;
        g.setAttribute('data-key', `${shown[a]},${shown[b]}`);
      }
    }
    const spot = (i: number): [number, number] => {
      const [x, y] = centre(l, i, shown[i]);
      return i === l.gate ? [x - 6, y + 20] : l.isles[i]!.asset ? [x + 6, y + 20] : [x - 2, y + 12];
    };
    function place([x, y] = spot(s.at)) { walker.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`); }

    /** Isles glide to the heights of the state, and carry Wick with them. */
    async function settle() {
      const from = [...shown], to = l.isles.map((isle, i) => isle ? height(l, s, i) : 0);
      const moving = to.flatMap((h, i) => h !== from[i] ? [i] : []);
      await animate(340, t => {
        for (const i of moving) { shown[i] = t === 1 ? to[i] : from[i] + (to[i] - from[i]) * smooth(t); lift(i); }
        bridges();
        place();
      });
    }

    async function fly(from: [number, number], to: [number, number], art: string, ms = 260) {
      const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      g.innerHTML = art;
      view.get('.fx').append(g);
      await animate(ms, t => g.setAttribute('transform',
        `translate(${from[0] + (to[0] - from[0]) * smooth(t)} ${from[1] + (to[1] - from[1]) * smooth(t) - Math.sin(t * Math.PI) * 34})`));
      g.remove();
    }
    const orb = '<circle r="22" fill="#ffd36e" opacity=".4"/><circle r="9" fill="#ffc53f"/>';
    const lampAt = (i: number): [number, number] => { const [x, y] = centre(l, i, shown[i]); return [x + 31, y - 37]; };
    const wickAt = (): [number, number] => { const [x, y] = spot(s.at); return [x, y - 30]; };

    /** One action at a time; the latest tap during a move runs right after it. */
    async function act(run: () => Promise<void>) {
      if (phase !== 'play') return;
      if (busy) { pending = run; return; }
      busy = true;
      view.root.toggleAttribute('data-busy', true);
      hush();
      await run();
      busy = false;
      if (signal.aborted) return;
      draw();
      if (won(l, s)) return win();
      const next = pending;
      pending = undefined;
      if (next) return act(next);
      view.root.removeAttribute('data-busy');
      guide();
      poke();
      if (hintNext) hint();
    }

    async function pickUp() {
      past.push({ s, moves });
      const [x, y] = centre(l, s.at, shown[s.at]), asset = l.isles[s.at]!.asset!;
      ctx.sfx('pickup');
      const once = !count(s.held) && index === 1;
      const at = s.at;
      s = take(s);
      isleEl(at).querySelector('.asset')!.classList.add('gone');
      await fly([x - 30, y - 22], wickAt(), token(asset), 320);
      if (signal.aborted) return;
      say(once ? 'USDC is yours. This light is locked now.' : `${asset} taken. Its light is locked.`, at, 3200);
    }

    const walk = (target: number | (() => number), grab = false) => act(async () => {
      const to = typeof target === 'number' ? target : target();
      if (to < 0) return;
      if (to === s.at) {
        if (isHeld(s, to)) return giveBack();
        if (canTake(l, s)) return pickUp();
        if (l.isles[to]!.asset) say(`Light this isle to take ${l.isles[to]!.asset}.`, to);
        return;
      }
      const path = route(l, s, to);
      if (!path) {
        refuse(isleEl(to));
        const next = neighbours(l, s.at).includes(to);
        say(next ? 'Not level. Wick walks only between equal heights.' : 'No level way there yet.', to);
        return;
      }
      for (const [k, i] of path.entries()) {
        if (!k) continue;
        const [x, y] = spot(path[k - 1]), [x2, y2] = spot(i);
        walker.classList.toggle('left', x2 < x);
        await animate(250, t => place([x + (x2 - x) * t, y + (y2 - y) * t - Math.abs(Math.sin(t * Math.PI * 2)) * 6]));
        if (signal.aborted) return;
        s = { ...s, at: i };
      }
      if (grab && canTake(l, s)) return pickUp();
      if (to === l.gate && !ready(l, s)) {
        const missing = assets(l).filter(i => !isHeld(s, i)).map(i => l.isles[i]!.asset);
        say(`The gate needs ${missing.join(' and ')}.`, to);
      }
    });

    const press = (target: number | (() => number)) => act(async () => {
      const isle = typeof target === 'number' ? target : target();
      if (isle < 0 || !l.isles[isle]!.lamp) return;
      const no = refusal(l, s, isle);
      if (no) {
        refuse(lampEl(isle));
        ctx.sfx('loss');
        say(no === 'far' ? 'Too far. Wick reaches only the next isle.'
          : no === 'no-light' ? 'No free light. Take one back first.'
          : `Locked. Put ${l.isles[isle]!.asset} back here to free this light.`, isle);
        return;
      }
      past.push({ s, moves });
      moves++;
      const on = !isLit(s, isle);
      ctx.sfx('turn');
      if (on) {
        await fly(wickAt(), lampAt(isle), orb, 200);
        if (signal.aborted) return;
        s = toggle(s, isle);
        lampEl(isle).classList.add('lit');
        await settle();
      } else {
        s = toggle(s, isle);
        lampEl(isle).classList.remove('lit');
        await Promise.all([fly(lampAt(isle), wickAt(), orb, 260), settle()]);
      }
    });

    async function giveBack() {
      past.push({ s, moves });
      const asset = l.isles[s.at]!.asset!, [x, y] = centre(l, s.at, shown[s.at]);
      s = putBack(s);
      ctx.sfx('turn');
      await fly(wickAt(), [x - 30, y - 22], token(asset), 260);
      if (signal.aborted) return;
      say(`${asset} is back. This light is free to take.`, s.at);
    }

    const rewind = (all: boolean) => act(async () => {
      if (!past.length) return;
      const target = all ? { s: first(l), moves: 0 } : past.pop()!;
      if (all) past = [];
      ({ s, moves } = target);
      ctx.sfx('turn');
      await settle();
    });

    function refuse(node: Element) {
      node.classList.remove('no');
      void (node as SVGGElement).getBoundingClientRect();
      node.classList.add('no');
    }

    /** One short line beside the isle it is about, kept inside the stage. */
    let tipAt = 0;
    function say(text: string, isle: number, ms = 2600) {
      if (signal.aborted) return;
      clearTimeout(tipTimer);
      tip.textContent = text;
      tipAt = isle;
      aim();
      tip.classList.add('on');
      if (ms) tipTimer = window.setTimeout(() => tip.classList.remove('on'), ctx.reduced ? ms * 1.5 : ms);
    }
    function aim() {
      const matrix = svg.getScreenCTM();
      if (!matrix) return;
      const stage = view.stage.getBoundingClientRect();
      const [x, y] = centre(l, tipAt, shown[tipAt]);
      const p = new DOMPoint(x, y).matrixTransform(matrix);
      const w = tip.offsetWidth, h = tip.offsetHeight;
      const left = Math.min(Math.max(p.x - stage.left - w / 2, 10 - stage.left), innerWidth - stage.left - w - 10);
      const above = p.y - stage.top - 70 * matrix.a - h, below = p.y - stage.top + 46 * matrix.a;
      const frontRow = l.isles.length > l.width && tipAt >= l.isles.length - l.width;
      tip.style.transform = `translate(${left}px, ${tipAt === l.gate || above < 0 || frontRow ? below : above}px)`;
    }
    window.addEventListener('resize', () => { if (tip.classList.contains('on')) aim(); }, { signal });
    function hush() {
      clearTimeout(tipTimer);
      tip.classList.remove('on');
      svg.querySelectorAll('.pulse').forEach(n => n.classList.remove('pulse'));
      view.root.querySelector('.nudge')?.classList.remove('nudge');
    }
    function poke() {
      clearTimeout(idle);
      idle = window.setTimeout(() => { if (phase === 'play') view.root.querySelector('.hint')?.classList.add('nudge'); }, 20_000);
    }

    /** Points at the next step: where to walk, or which lamp to tap. */
    function point(step: Step, text?: string) {
      if (step.from !== s.at || step.kind === 'gate') {
        isleEl(step.from).classList.add('pulse');
        say(text ?? (step.kind === 'gate' ? 'The way is open. Tap the gate.' : 'Level ground. Tap here to walk.'), step.from, 0);
      } else if (step.kind === 'lamp') {
        lampEl(step.isle).classList.add('pulse');
        say(text ?? (isLit(s, step.isle) ? 'Take this light back.' : 'Set a light here.'), step.isle, 0);
      } else {
        isleEl(step.from).classList.add('pulse');
        const asset = l.isles[step.from]!.asset;
        say(step.kind === 'back' ? `Tap to put ${asset} back.` : `Tap ${asset} to take it.`, step.from, 0);
      }
    }
    /** Level 1 is guided all the way; level 2 only explains what is new. */
    function guide() {
      if (index === 0) {
        const step = solve(l, s)?.[0];
        if (!step) return;
        // An answer to a wrong tap stays readable; the pointer comes back after it.
        if (tip.classList.contains('on')) {
          clearTimeout(tipTimer);
          tipTimer = window.setTimeout(() => { hush(); guide(); }, 2400);
          return;
        }
        const text = !past.length ? 'Lock 0.5 XLM in this lamp. Its light lifts the isle.'
          : step.kind === 'gate' ? 'Level with the gate. Tap it.'
          : step.from !== s.at ? 'Same height, so there is a bridge. Tap the isle.'
          : step.kind === 'lamp' && isLit(s, step.isle) ? 'Take your 0.5 XLM back. You need it again.' : 'Now lift this one.';
        point(step, text);
      } else if (canTake(l, s) && !tip.classList.contains('on')) {
        say(`Tap ${l.isles[s.at]!.asset} to take it.`, s.at, index === 1 ? 0 : 2600);
      } else if (index === 1 && !past.length && s.at === l.start) {
        say('USDC waits here. Light its isle to take it.', assets(l)[0], 6000);
      }
    }
    function hint() {
      if (phase !== 'play') return;
      hintNext = busy;
      if (busy) return;
      const step = solve(l, s)?.[0];
      if (!step) return;
      const key = `${index},${s.at},${s.lit},${s.held}`;
      if (index && hinted !== key) hints++;
      hinted = key;
      hush();
      point(step);
      poke();
    }

    async function win() {
      phase = 'done';
      pending = undefined;
      hintNext = false;
      clearTimeout(idle);
      hush();
      const gained = points(l, moves, hints);
      score += gained;
      draw();
      ctx.sfx('win');
      view.controls.querySelectorAll('button').forEach(b => { b.disabled = true; });
      const [x, y] = centre(l, l.gate, shown[l.gate]);
      const [fx, fy] = spot(l.gate);
      const stars = Array.from({ length: 12 }, (_, i) => {
        const a = i / 12 * Math.PI * 2;
        const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        g.innerHTML = '<path class="burst" d="M0-9L2-2L9 0L2 2L0 9L-2 2L-9 0L-2-2Z"/>';
        view.get('.fx').append(g);
        return { g, a };
      });
      await animate(850, t => {
        place([fx + (x + 1 - fx) * Math.min(1, t * 1.8), fy + (y - fy) * Math.min(1, t * 1.8)]);
        walker.setAttribute('opacity', String(1 - Math.max(0, t * 2 - .9)));
        for (const { g, a } of stars) {
          const r = 20 + 78 * (1 - (1 - t) ** 3);
          g.setAttribute('transform', `translate(${x + Math.cos(a) * r} ${y - 36 + Math.sin(a) * r * .8}) scale(${1 - t * .7})`);
          g.setAttribute('opacity', String(1 - t));
        }
      });
      if (signal.aborted) return;
      view.root.removeAttribute('data-busy');
      view.prompt(moves <= l.best && !hints ? 'Best route found.' : 'Wick is through.');
      view.controls.innerHTML = `<div class="done" role="status"><h2>+${gained} points</h2><p>${learned[index]}</p></div>
        <button class="primary continue">Continue</button>`;
      view.get<HTMLButtonElement>('.continue').focus({ preventScroll: true });
      await wait(signal, 0);
    }

    svgEvents();
    function svgEvents() {
      const on = (target: Element) => {
        const lamp = target.closest<SVGGElement>('[data-lamp]');
        if (lamp) return void press(Number(lamp.dataset.lamp));
        const asset = target.closest<SVGGElement>('[data-asset]');
        if (asset) return void walk(Number(asset.dataset.asset), true);
        const isle = target.closest<SVGGElement>('[data-isle]');
        if (isle) void walk(Number(isle.dataset.isle));
      };
      view.stage.addEventListener('click', e => on(e.target as Element), { signal });
      view.controls.addEventListener('click', e => {
        const b = (e.target as Element).closest('button');
        if (!b) return;
        if (b.classList.contains('undo')) void rewind(false);
        if (b.classList.contains('again')) void rewind(true);
        if (b.classList.contains('hint')) hint();
        if (b.classList.contains('continue') && phase === 'done') {
          if (index === levels.length - 1) finish(true);
          else { index++; start(); }
        }
      }, { signal });
      // Arrows walk one isle; with Shift they switch the lamp there. Space is Wick's own lamp, T takes or returns an asset.
      const side: Record<string, [number, number]> = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] };
      keys(signal, e => {
        const target = e.target as Element | null;
        if ((e.key === 'Enter' || e.key === ' ') && target?.closest?.('button')) return;
        if (e.repeat || phase !== 'play') return;
        const d = side[e.key];
        if (d) {
          // Read where Wick stands when the move runs, not when the key goes down.
          const next = () => { const to = s.at + d[0] + d[1] * l.width; return neighbours(l, s.at).includes(to) ? to : -1; };
          void (e.shiftKey ? press(next) : walk(next));
          return true;
        }
        const role = target?.closest?.('.isles [role=button]');
        if ((e.key === 'Enter' || e.key === ' ') && role) { on(role); return true; }
        if (e.key === ' ') { void press(() => s.at); return true; }
        const k = e.key.toLowerCase();
        if (k === 'u') { void rewind(false); return true; }
        if (k === 'h') { hint(); return true; }
        if (k === 't') { void walk(() => s.at); return true; }
      });
    }
    start();
  });
}
