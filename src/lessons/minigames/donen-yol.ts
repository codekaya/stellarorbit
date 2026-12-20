import { howSteps } from './how-steps';
import type { Chain } from '../../chain/types';
import type { Minigame, MinigameResult } from '../../game/types';
import { island, position, project, ringAt, tilt } from './island';
import { answer, choices, entrance, optimum, outcome, points, rounds, trace, type Stop } from './path';
import { wait } from './frame';
import { Coach, howTo } from './coach';
import './path.css';

export interface GameContext {
  chain: Chain;
  reduced: boolean;
  signal: AbortSignal;
  sfx: (sound: 'turn' | 'pickup' | 'win' | 'loss') => void;
  onWinHook?: (win: () => void) => void;
  title?: string;                   // lesson title for the game header
  mock?: boolean;                   // ?chain=mock: synthetic ledgers, labelled so
}

const arrow = (clockwise: boolean) => `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor"
  stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <path transform="${clockwise ? '' : 'translate(24) scale(-1 1)'}" d="M20 10a8 8 0 1 0-1.6 7M20 4v6h-6"/></svg>`;
const heart = '<svg width="19" height="18" viewBox="0 0 20 18" aria-hidden="true"><path d="M10 17C5 13 1 10 1 5.5C1 .4 7-1 10 3.5C13-1 19 .4 19 5.5C19 10 15 13 10 17"/></svg>';

export function mount(el: HTMLElement, game: Minigame, ctx: GameContext): Promise<MinigameResult> {
  if (game.variant !== 'base' || game.rounds !== 3 || Object.keys(game.params).length)
    throw new Error('Unsupported Rotating Path configuration');
  return new Promise(resolve => {
    const controller = new AbortController();
    const { signal } = controller;
    ctx.signal.addEventListener('abort', () => finish(false), { once: true, signal });
    let started = performance.now(), roundStart = started;
    let score = 0, lives = 3, index = 0;
    let round = rounds[0], turns: number[], selected: number, moves: number, par: number;
    let phase: 'intro' | 'turn' | 'walk' | 'choice' | 'lost' | 'win';
    let intro = true;
    let svg: SVGSVGElement;
    let resolveChoice: ((index: number) => void) | undefined;
    let drag: { id: number; angle: number } | undefined;

    el.innerHTML = `<section class="path-game">
      <header><h1 style="--chars:${(ctx.title ?? 'Two Keys').length}">${ctx.title ?? 'Two Keys'}</h1><p class="prompt" aria-live="polite"></p>
        <div class="status"><span class="round"></span><span class="lives"></span><span class="points"></span></div>
      </header>
      <div class="stage"></div>
      <div class="station"><div class="controls"></div></div>
    </section>`;
    const get = <T extends Element = HTMLElement>(selector: string) => el.querySelector<T>(selector)!;
    const stage = get('.stage'), controls = get('.controls');
    const prompt = get('.prompt');
    const setPrompt = (text: string) => { prompt.textContent = text; };

    function finish(won: boolean) {
      if (signal.aborted) return;
      controller.abort();
      resolveChoice?.(-1);
      resolve({ won, score, ms: Math.round(performance.now() - started) });
    }
    ctx.onWinHook?.(() => { score = 3300; finish(true); });

    function hud() {
      get('.round').textContent = `Round ${index+1} / 3`;
      get('.points').textContent = `${score} pts`;
      get('.lives').innerHTML = heart.repeat(lives) + `<span>${heart.repeat(3-lives)}</span>`;
      get('.lives').setAttribute('aria-label', `${lives} lives`);
    }

    function start() {
      roundStart = performance.now();
      round = rounds[index];
      turns = round.rings.map(r => r.start);
      par = optimum(round);
      selected = 0;
      moves = 0;
      drag = undefined;
      phase = intro ? 'intro' : 'turn';
      hud();
      stage.innerHTML = island(round);
      svg = get<SVGSVGElement>('svg.island');
      place(get('.walker'), project(302, entrance));
      turns.forEach((turn, i) => rotateArt(i, turn));
      controls.innerHTML = `<div class="move-count" aria-live="polite"></div>
        <div class="turns">
          <button data-dir="-1" aria-label="Rotate counterclockwise">${arrow(false)}</button>
          <div class="selector" role="group" aria-label="Select ring, outermost first">
            ${turns.map((_, i) => `<button data-select="${i}" aria-label="Ring ${i+1}">${i+1}</button>`).join('')}
          </div>
          <button data-dir="1" aria-label="Rotate clockwise">${arrow(true)}</button>
          <button class="primary walk">Walk <span aria-hidden="true">→</span></button>
        </div>
        <div class="gesture">Drag a ring or select its number and turn it.</div>`;
      select(0);
      update();
      if (!intro) begin();
    }

    function begin() {
      phase = 'turn';
      roundStart = performance.now();
      coach.start();
    }

    const goal = () => `Turn the ${turns.length} rings so one walkway runs from the traveler to the gate, past both keys and all 3 stops. Par ${par}.`;

    function stuck(): string | null {
      if (phase !== 'turn') return null;
      const { path, connected, complete } = trace(round, turns);
      if (complete) return 'The path is ready. Press Walk (or Enter).';
      if (connected) return 'This path reaches the gate but skips a stop. Turn a ring so its walkway passes the stop.';
      return `Ring ${path.length + 1} breaks the gold path. Select ${path.length + 1} and turn it until the walkways meet.`;
    }

    function select(i: number) {
      selected = (i + turns.length) % turns.length;
      el.querySelectorAll('[data-select]').forEach((btn, j) => btn.setAttribute('aria-pressed', String(j === selected)));
      svg.querySelectorAll('.rotor').forEach((g, j) => g.classList.toggle('selected', j === selected));
    }

    function update() {
      const { path, connected, complete } = trace(round, turns);
      svg.querySelectorAll('.rotor').forEach((g, i) => {
        g.querySelectorAll('.walkway').forEach((line, j) =>
          line.classList.toggle('lit', path[i] === round.rings[i].tracks[j]));
      });
      const remaining = par + round.spare - moves;
      get('.move-count').textContent = `${remaining} move${remaining === 1 ? '' : 's'} left   ·   Par ${par}`;
      get<HTMLButtonElement>('.walk').disabled = !complete;
      setPrompt(complete ? 'Path complete. Walk to the gate.' : connected
        ? 'This path skips a stop. Connect both keys and all three stops.' : goal());
    }

    function place(node: Element, [x, y]: number[]) {
      node.setAttribute('transform', `translate(${x} ${y})`);
    }

    function rotateArt(i: number, turn: number) {
      get(`.rotor[data-ring="${i}"]`).setAttribute('transform', `rotate(${turn*90})`);
      svg.querySelectorAll<SVGGElement>(`[data-item][data-ring="${i}"]`).forEach(obj =>
        place(obj, project(Number(obj.dataset.r), Number(obj.dataset.p) + turn * 2)));
    }

    function animate(ms: number, draw: (t: number) => void) {
      return new Promise<void>(done => {
        const begin = performance.now();
        function frame(time: number) {
          if (signal.aborted) return done();
          const t = ctx.reduced ? 1 : Math.min(1, Math.max(0, (time - begin) / ms));
          draw(t);
          if (t === 1) done();
          else requestAnimationFrame(frame);
        }
        frame(begin);
      });
    }

    let turning = false;
    async function turn(delta: number) {
      if (turning || phase !== 'turn' || moves >= par + round.spare) return;
      const i = selected, from = turns[i];
      turning = true;
      ctx.sfx('turn');
      await animate(220, t => rotateArt(i, from + delta*(1-(1-t)**3)));
      turning = false;
      if (signal.aborted) return;
      turns[i] += delta;
      moves++;
      coach.poke();
      update();
      if (outcome(round, turns, moves, par + round.spare) === 'lost')
        lose('Out of moves', 'Follow the gold path from the traveler. Line up the gaps before you walk.');
    }

    function lose(title: string, reason: string) {
      coach.stop();
      lives--;
      phase = 'lost';
      ctx.sfx('loss');
      hud();
      setPrompt(lives ? 'One life lost. The round is yours to try again.' : 'No lives left. Back to the first ring.');
      controls.innerHTML = `<div role="alert"><h2>${title}</h2><p>${reason}</p></div>
        <button class="primary retry">${lives ? 'Retry round' : 'Restart game'}</button>`;
      get<HTMLButtonElement>('.retry').focus({ preventScroll: true });
      if (!lives) {
        index = 0;
        score = 0;
        lives = 3;
      }
    }

    function choose(stop: Stop) {
      const choice = choices[stop];
      phase = 'choice';
      controls.innerHTML = `<div role="status"><h2>${choice.title}</h2><p>${choice.line}</p></div>
        <div class="answers">${choice.options.map((label, i) =>
          `<button data-answer="${i}"><small>${i+1}</small>${label}</button>`).join('')}</div>`;
      get<HTMLButtonElement>('[data-answer="0"]').focus({ preventScroll: true });
      return new Promise<number>(done => { resolveChoice = done; });
    }

    async function walk() {
      if (phase !== 'turn' || turning) return;
      const { complete, path } = trace(round, turns);
      if (!complete) return;
      phase = 'walk';
      coach.stop();
      drag = undefined;
      svg.classList.add('walking');
      const walker = get('.walker');
      const walking = () => { controls.innerHTML = '<div role="status">Walking to the gate…</div>'; };
      walking();
      setPrompt('Collect both keys and decide who can use them.');
      for (const [i, track] of path.entries()) {
        const pos = (f: number) => position(round, i, track, turns[i], f);
        let previous = -.5;
        async function go(to: number, duration: number) {
          await animate(duration, t => {
            const [x,y] = pos(previous + (to-previous)*t);
            place(walker, [x,y-5*Math.abs(Math.sin(t * Math.PI * 3))]);
          });
          previous = to;
        }
        if (i === 0) {
          const [x,y] = project(302, entrance), [endX,endY] = pos(-.5);
          await animate(160, t => place(walker, [x+(endX-x)*t, y+(endY-y)*t]));
        }
        await go(0, 170);
        for (const [fraction, item] of track.items) {
          await go(fraction, 260 + (fraction-previous)*400);
          if (signal.aborted) return;
          const obj = get(`[data-item="${item}"]`);
          obj.setAttribute('opacity', '.25');
          if (item === 'public' || item === 'secret') {
            ctx.sfx('pickup');
            obj.remove();
            setPrompt(item === 'public' ? 'G… is your public address.' : 'S… signs payments. Keep it secret.');
            if (ctx.reduced) await wait(signal, 900);
          } else {
            const index = await choose(item);
            resolveChoice = undefined;
            if (signal.aborted) return;
            if (!answer(item, index)) return lose('Wrong key', choices[item].why);
            phase = 'walk';
            ctx.sfx('pickup');
            walking();
            setPrompt('Keep the secret key safe. Share only your address.');
          }
        }
        await go(1, 330);
        await go(1.5, 170);
        if (signal.aborted) return;
      }
      const [x,y] = project(66, 1);
      await animate(300, t => place(walker, [x*(1-t), y*(1-t)]));
      if (signal.aborted) return;
      phase = 'win';
      const gained = points(par, moves, performance.now()-roundStart);
      score += gained;
      hud();
      ctx.sfx('win');
      setPrompt('Both keys are safe.');
      controls.innerHTML = `<div role="status"><h2>+${gained} points</h2><p>${moves} moves · Par ${par}</p></div>`;
      await wait(signal, ctx.reduced ? 1400 : 900);
      if (signal.aborted) return;
      if (index === rounds.length - 1) finish(true);
      else { index++; start(); }
    }

    function pointer(event: PointerEvent) {
      const p = new DOMPoint(event.clientX, event.clientY).matrixTransform(svg.getScreenCTM()!.inverse());
      return { radius: Math.hypot(p.x, p.y/tilt), angle: Math.atan2(p.y/tilt, p.x) };
    }
    stage.addEventListener('pointerdown', e => {
      if (phase !== 'turn' || drag || turning || e.button !== 0) return;
      const { radius, angle } = pointer(e);
      const ring = ringAt(round, radius);
      if (ring < 0) return;
      select(ring);
      stage.setPointerCapture(e.pointerId);
      drag = { id: e.pointerId, angle };
    }, { signal });
    stage.addEventListener('pointermove', e => {
      if (!drag || drag.id !== e.pointerId) return;
      const delta = pointer(e).angle - drag.angle;
      const angle = Math.atan2(Math.sin(delta), Math.cos(delta));
      if (Math.abs(angle) < .22) return;
      drag = undefined;
      void turn(Math.sign(angle));
    }, { signal });
    stage.addEventListener('lostpointercapture', () => { drag = undefined; }, { signal });

    controls.addEventListener('click', e => {
      const btn = (e.target as Element).closest('button');
      if (!btn) return;
      if (btn.dataset.dir) void turn(Number(btn.dataset.dir));
      if (btn.dataset.select) select(Number(btn.dataset.select));
      if (btn.dataset.answer) resolveChoice?.(Number(btn.dataset.answer));
      if (btn.classList.contains('walk')) void walk();
      if (btn.classList.contains('retry')) {
        if (!index && lives === 3) started = performance.now();
        start();
      }
    }, { signal });
    window.addEventListener('keydown', e => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.repeat) return;
      if (phase === 'choice' && /^[123]$/.test(e.key)) {
        get<HTMLButtonElement>(`[data-answer="${Number(e.key)-1}"]`)?.click();
      } else if (phase === 'turn' && e.key.startsWith('Arrow')) {
        e.preventDefault();
        if (e.key === 'ArrowUp') select(selected - 1);
        if (e.key === 'ArrowDown') select(selected + 1);
        if (e.key === 'ArrowRight') void turn(1);
        if (e.key === 'ArrowLeft') void turn(-1);
      } else if (e.key === 'Enter' && !(e.target as Element)?.closest?.('nav')) {
        if (phase === 'turn' && trace(round, turns).complete) { e.preventDefault(); void walk(); }
        if (phase === 'lost' && !(e.target as Element)?.closest?.('button')) { e.preventDefault(); get('.retry').click(); }
      }
    }, { signal });
    const coach = new Coach(get('.station'), signal, stuck);
    start();
    void howTo(get('.path-game'), howSteps['donen-yol'], signal).then(() => {
      if (signal.aborted) return;
      intro = false;
      started = performance.now();   // board times count play, not reading How to play
      begin();
    });
  });
}
