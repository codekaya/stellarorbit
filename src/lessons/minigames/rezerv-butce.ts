// 1. An account starts with a 1 XLM minimum.
// 2. Trustlines, offers and data entries lock 0.5 XLM each.
// 3. Each operation costs at least 100 stroops.
// 4. Removing an entry releases its reserve.
// 5. Surge pricing makes timing matter.
// 6. Budget for the final minimum and fees for both removals and builds.
import { howSteps } from './how-steps';
import type { Minigame, MinigameResult } from '../../game/types';
import type { GameContext } from './donen-yol';
import { animator, frame, keys } from './frame';
import { Coach, howTo } from './coach';
import {
  act, BASE, busy, complete, count, failure, missing, FEE, RESERVE, initial, KINDS, minimum, points, preview, rounds, SURGE_FEE,
  untilFlip, xlm, type Kind, type Op, type State,
} from './reserve';
import { gaugeFill, gaugeMarks, gaugeRange, icon, itemArt, palette, scene, tileCenter, type Gauge } from './reserve-art';
import './reserve.css';

const LONG_PRESS = 480;
const oldTag = (cx: number, cy: number) => `<g class="old-tag" transform="translate(${cx} ${cy - 104})">
  <rect x="-34" y="-15" width="68" height="28" rx="14"/><text y="5" text-anchor="middle">old</text></g>`;

export function mount(el: HTMLElement, game: Minigame, ctx: GameContext): Promise<MinigameResult> {
  if (game.variant !== 'base' || game.rounds !== rounds.length || Object.keys(game.params).length)
    throw new Error('Unsupported Reserve Budget configuration');
  return new Promise(resolve => {
    const controller = new AbortController();
    const { signal } = controller;
    ctx.signal.addEventListener('abort', () => finish(false), { once: true, signal });
    const f = frame(el, ctx.title ?? 'Fuel & Reserve', 'reserve-game');
    const animate = animator(signal, ctx.reduced);
    let started = performance.now(), roundStart = started;
    let score = 0, lives = 3, index = 0;
    let round = rounds[0], s: State = initial(round), g: Gauge = gaugeRange(round);
    let kind: Kind | null = null, cursor = 0, hover: number | null = null;
    let phase: 'intro' | 'build' | 'lost' | 'win' = 'intro';
    let tick = 0, lastFlip = false;
    let svg: SVGSVGElement;
    let olds = new Set<number>();
    let intro = true;
    const coach = new Coach(f.get('.station'), signal, stuck);

    function finish(won: boolean) {
      if (signal.aborted) return;
      controller.abort();
      cancelAnimationFrame(tick);
      resolve({ won, score, ms: Math.round(performance.now() - started) });
    }
    ctx.onWinHook?.(() => { score = 7400; finish(true); });

    const elapsed = () => performance.now() - roundStart;
    // Begin the first surge lesson in a busy spell so the price change is visible.
    const networkTime = () => elapsed() + (round.surge && !round.limit ? round.surge.calm : 0);
    const fee = () => busy(round.surge, networkTime()) ? SURGE_FEE : FEE;
    const hud = () => f.hud(index + 1, rounds.length, lives, score);

    function start() {
      round = rounds[index];
      s = initial(round);
      olds = new Set(round.tiles.flatMap((t, i) => t.old ? [i] : []));
      g = gaugeRange(round);
      kind = null;
      selected = false;
      cursor = [...olds][0] ?? missing(round, s)[0];
      hover = null;
      phase = intro ? 'intro' : 'build';
      roundStart = performance.now();
      lastFlip = false;
      hud();
      f.prompt(round.goal);
      f.stage.innerHTML = scene(round);
      svg = f.get<SVGSVGElement>('svg.reserve');
      f.controls.innerHTML = `<div class="readout" aria-live="polite">
          <span class="balance">Balance <b></b></span><span class="minimum">Minimum <b></b></span>
          <span class="fee"><span></span> <b></b></span>
          ${round.limit ? '<span>Time <b class="time"></b></span>' : ''}
        </div>
        <div class="palette" role="group" aria-label="Items">
          ${KINDS.map((k, i) => `<button data-kind="${k}" aria-pressed="false" aria-label="${palette[k].name}, key ${i + 1}">
            ${icon(k)}<span>${palette[k].short}</span><small>${i + 1}</small></button>`).join('')}
          <button class="remove" aria-label="Remove the item on the selected tile, Backspace">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7H20M9 7V4H15V7M6 7L7 20H17L18 7M10 11V16M14 11V16"/></svg><span>Remove</span></button>
        </div>
        <div class="hint" role="status"></div>
        <small class="units">XLM · example numbers · <b class="built-count"></b></small>`;
      draw();
      if (!intro) begin();
    }

    // The round clock and hints start once the player has seen How to play.
    function begin() {
      phase = 'build';
      roundStart = performance.now();
      coach.start();
      draw();
      if (round.surge) loop();
    }

    function stuck(): string | null {
      if (phase !== 'build' || index === 0) return null;
      const missing = round.tiles.filter((t, i) => t.need && s.items[i] !== t.need).length;
      const fits = Math.floor((s.balance - BASE) / RESERVE) - count(s);
      if (busy(round.surge, networkTime())) return 'Busy network now. Wait until the fee shows 0.00001, then build.';
      if (olds.size && missing > fits) {
        const i = [...olds][0];
        return `The old ${palette[s.items[i]!].name.toLowerCase()} still locks 0.5 XLM. Tap it, then press Remove.`;
      }
      const wrong = round.tiles.findIndex((t, i) => s.items[i] && !olds.has(i) && s.items[i] !== t.need);
      if (wrong >= 0) return 'One item is off the plan and locks 0.5 XLM. Tap it and press Remove.';
      if (!kind) return 'Pick an item below, then tap the faded tile that shows the same item.';
      if (!round.tiles.some((t, i) => t.need === kind && !s.items[i])) return `No faded tile needs a ${palette[kind].name.toLowerCase()} now. Pick another item.`;
      return `Tap the faded ${palette[kind].name.toLowerCase()} on the island to build it.`;
    }

    function opAt(tile: number): Op | null {
      if (s.items[tile]) return { remove: tile };
      return kind ? { place: kind, tile } : null;
    }

    function meter(selector: string, value: string) {
      const field = f.get(selector);
      if (field.textContent === value) return;
      field.textContent = value;
      if (!ctx.reduced) field.animate([{ opacity: .5, transform: 'translateY(-3px)' },
        { opacity: 1, transform: 'none' }], 240);
    }

    function readout(text?: string) {
      const surge = fee() === SURGE_FEE;
      const total = round.tiles.filter(t => t.need).length;
      meter('.balance b', xlm(s.balance));
      meter('.minimum b', xlm(minimum(s)));
      meter('.fee span', surge ? 'Busy fee' : 'Fee');
      meter('.fee b', xlm(fee()));
      if (round.limit) meter('.time', Math.max(0, Math.ceil((round.limit - elapsed()) / 1000)) + 's');
      meter('.built-count', `${total - missing(round, s).length} / ${total} built`);
      f.get('.fee').classList.toggle('surge', surge);
      const opening = !kind && !s.actions && !text && !selected;
      for (const field of ['balance', 'minimum', 'fee', 'remove']) {
        f.get('.' + field).classList.toggle('cue', opening && round.focus === field && field !== 'remove');
      }
      f.get('.hint').textContent = text ?? (opening ? round.caption : hint());
    }

    function hint() {
      if (complete(round, s)) return '';
      if (!index) {
        const name = palette[round.tiles[missing(round, s)[0]].need!].name;
        return kind ? `Tap the glowing ${name} shape on the island to build it.`
          : `The 1 XLM base stays locked. Pick ${name} next.`;
      }
      if (fee() === SURGE_FEE) return 'Busy network. Wait for 0.00001 XLM or pay the higher fee now.';
      const op = opAt(hover ?? cursor);
      if (!op) return 'Pick an item below, then tap its matching faded shape.';
      const p = preview(s, op, fee());
      const verb = 'remove' in op ? 'Remove to free 0.5 XLM' : `${palette[op.place].name} locks 0.5 XLM`;
      return p.falls ? `${verb}. Balance ${xlm(p.balance)} would fall below ${xlm(p.minimum)}.`
        : `${verb}. Next minimum ${xlm(p.minimum)}, balance ${xlm(p.balance)}.`;
    }

    let selected = false;
    function draw() {
      const next = missing(round, s)[0];
      const guide = !index && phase === 'build';
      svg.querySelectorAll<SVGGElement>('.tile').forEach((tile, i) => {
        const item = s.items[i];
        const need = round.tiles[i].need;
        tile.classList.toggle('cursor-on', i === (guide ? next : cursor) && phase === 'build');
        tile.classList.toggle('built', !!item);
        tile.classList.toggle('done', !!item && item === need);
        tile.classList.toggle('open', !item && !!kind && need === kind && phase === 'build');
        tile.classList.toggle('target', guide && !!kind && i === next);
        const holder = tile.querySelector('.item')!;
        const old = olds.has(i);
        const key = item ? item + (old ? '-old' : '') : '';
        tile.classList.toggle('stale', old);
        if (holder.getAttribute('data-art') !== key) {
          const [cx, cy] = tileCenter(i);
          holder.setAttribute('data-art', key);
          holder.innerHTML = item ? itemArt(item, cx, cy, old) + (old ? oldTag(cx, cy) : '') : '';
          holder.classList.toggle('drop', !!item && !old);
        }
      });
      const op = phase === 'build' ? opAt(hover ?? cursor) : null;
      const p = op ? preview(s, op, fee()) : undefined;
      const pv = p && !p.invalid ? p : undefined;
      svg.querySelector('.lantern .fill')!.innerHTML = gaugeFill(g, s, pv);
      svg.querySelector('.lantern .marks')!.innerHTML = gaugeMarks(g, s, minimum(s), pv);
      f.root.querySelectorAll<HTMLButtonElement>('button[data-kind]').forEach(b => {
        b.setAttribute('aria-pressed', String(b.dataset.kind === kind));
        b.classList.toggle('cue', guide && !kind && b.dataset.kind === round.tiles[next]?.need);
      });
      const remove = f.root.querySelector<HTMLButtonElement>('.remove');
      if (remove) {
        remove.disabled = phase !== 'build' || !index || !s.items[cursor];
        remove.classList.toggle('cue', !remove.disabled && olds.has(cursor) && !kind);
      }
      if (f.root.querySelector('.readout')) readout();
    }

    function loop() {
      cancelAnimationFrame(tick);
      const frameTick = () => {
        if (signal.aborted || phase !== 'build') return;
        const surge = round.surge!;
        const now = networkTime();
        const on = busy(surge, now);
        if (on !== lastFlip) {
          lastFlip = on;
          f.root.classList.toggle('surging', on);
          draw();
        }
        const bar = svg.querySelector<SVGElement>('.busy-lane');
        bar?.style.setProperty('--left', String(untilFlip(surge, now) / (on ? surge.busy : surge.calm)));
        if (round.limit && now >= round.limit) {
          lose('Out of time', failure(round, s, now)!);
          return;
        }
        const time = f.root.querySelector('.readout .time');
        if (time) meter('.time', Math.max(0, Math.ceil((round.limit! - now) / 1000)) + 's');
        tick = requestAnimationFrame(frameTick);
      };
      tick = requestAnimationFrame(frameTick);
    }

    function pick(k: Kind) {
      if (phase !== 'build') return;
      const targets = missing(round, s);
      if (!index && k !== round.tiles[targets[0]].need) {
        readout(hint());
        return;
      }
      kind = kind === k ? null : k;
      selected = true;
      hover = null;
      cursor = targets.find(i => round.tiles[i].need === kind) ?? cursor;
      coach.poke();
      draw();
    }

    function apply(op: Op) {
      if (phase !== 'build') return;
      if (!index && ('remove' in op || op.tile !== missing(round, s)[0] || op.place !== round.tiles[op.tile].need)) {
        cursor = missing(round, s)[0];
        draw();
        return;
      }
      if (round.limit && elapsed() >= round.limit) return lose('Out of time', failure(round, s, elapsed())!);
      const paid = fee();
      const r = act(s, op, paid);
      if (r.outcome === 'invalid') {
        readout('place' in op ? 'That tile is taken. Remove the item first.' : 'Nothing to remove there.');
        return;
      }
      s = r.state;
      coach.poke();
      if ('remove' in op) olds.delete(op.remove);
      if ('place' in op && round.tiles[op.tile].need !== op.place && r.outcome === 'ok') {
        const need = round.tiles[op.tile].need;
        coach.say(need ? `This tile's plan is a ${palette[need].name.toLowerCase()}. Your ${palette[op.place].name.toLowerCase()} still locks 0.5 XLM.`
          : `That tile is not on the plan, and the ${palette[op.place].name.toLowerCase()} still locks 0.5 XLM.`);
      }
      ctx.sfx('place' in op ? 'pickup' : 'turn');
      kind = null;
      selected = false;
      hover = null;
      cursor = [...olds][0] ?? missing(round, s)[0] ?? cursor;
      draw();
      const why = failure(round, s, elapsed());
      if (why) {
        if (r.outcome === 'collapse') return collapse(why);
        return lose('Not enough XLM', why);
      }
      if (complete(round, s)) win();
    }

    async function collapse(reason: string) {
      phase = 'lost';
      coach.stop();
      cancelAnimationFrame(tick);
      svg.classList.add('collapse');
      f.prompt('The balance sank below the waterline.');
      await animate(900, () => {});
      if (signal.aborted) return;
      lose('The tower fell', reason);
    }

    function lose(title: string, reason: string) {
      phase = 'lost';
      coach.stop();
      cancelAnimationFrame(tick);
      f.root.classList.remove('surging');
      lives--;
      ctx.sfx('loss');
      hud();
      f.prompt(lives ? 'One life lost. The round is yours to try again.' : 'No lives left. Back to the first plan.');
      f.controls.innerHTML = `<div role="alert"><h2>${title}</h2><p>${reason}</p></div>
        <button class="primary retry">${lives ? 'Retry round' : 'Restart game'}</button>`;
      f.get<HTMLButtonElement>('.retry').focus({ preventScroll: true });
      if (!lives) { index = 0; score = 0; lives = 3; }
    }

    function win() {
      phase = 'win';
      coach.stop();
      cancelAnimationFrame(tick);
      f.root.classList.remove('surging');
      const gained = points(s, elapsed());
      score += gained;
      hud();
      ctx.sfx('win');
      svg.classList.add('won');
      draw();
      f.prompt(index === rounds.length - 1 ? 'Every plan stands. Wick lights the lantern.' : 'The plan stands above the waterline.');
      f.controls.innerHTML = `<div role="status"><h2>+${gained} points</h2><p>${round.learned}</p></div>
        <button class="primary continue">Continue</button>`;
      f.get<HTMLButtonElement>('.continue').focus({ preventScroll: true });
    }

    // Pointer: tap a tile to place or select; long-press a built tile to remove.
    let press: { id: number; tile: number; timer: number } | undefined;
    const tileOf = (e: Event) => {
      const t = (e.target as Element).closest<SVGGElement>('.tile');
      return t ? Number(t.dataset.tile) : null;
    };
    f.stage.addEventListener('pointerdown', e => {
      if (phase !== 'build' || e.button !== 0) return;
      const tile = tileOf(e);
      if (tile === null) return;
      selected = true;
      cursor = tile;
      const timer = index && s.items[tile] ? window.setTimeout(() => {
        press = undefined;
        if (!signal.aborted && phase === 'build') apply({ remove: tile });
      }, LONG_PRESS) : 0;
      press = { id: e.pointerId, tile, timer };
      draw();
    }, { signal });
    const cancel = () => { if (press) clearTimeout(press.timer); press = undefined; };
    signal.addEventListener('abort', cancel, { once: true });   // leaving mid-press removes nothing
    f.stage.addEventListener('pointerup', e => {
      if (!press || press.id !== e.pointerId) return;
      const { tile } = press;
      cancel();
      if (!s.items[tile]) {
        if (kind) apply({ place: kind, tile });
        else readout(round.tiles[tile].need ? `Pick ${palette[round.tiles[tile].need!].name} below, then tap this shape.` : 'Match a faded shape on the island.');
      } else draw();
    }, { signal });
    f.stage.addEventListener('pointercancel', cancel, { signal });
    f.stage.addEventListener('pointerleave', () => { cancel(); if (hover !== null) { hover = null; draw(); } }, { signal });
    f.stage.addEventListener('pointerover', e => {
      if (e.pointerType !== 'mouse') return;
      const tile = tileOf(e);
      if (tile !== hover) { hover = tile; if (phase === 'build') draw(); }
    }, { signal });
    f.stage.addEventListener('contextmenu', e => e.preventDefault(), { signal });

    f.controls.addEventListener('click', e => {
      const btn = (e.target as Element).closest('button');
      if (!btn) return;
      if (btn.classList.contains('continue') && phase === 'win') {
        if (index === rounds.length - 1) finish(true);
        else { index++; start(); }
        return;
      }
      if (btn.dataset.kind) pick(btn.dataset.kind as Kind);
      if (btn.classList.contains('remove') && s.items[cursor]) apply({ remove: cursor });
      if (btn.classList.contains('retry')) {
        if (!index && lives === 3) { started = performance.now(); score = 0; }
        svg.classList.remove('collapse');
        start();
      }
    }, { signal });

    keys(signal, e => {
      if ((phase === 'win' || phase === 'lost') && (e.key === 'Enter' || e.key === ' ')) {
        if (!e.repeat) f.root.querySelector<HTMLButtonElement>('.retry, .continue')?.click();
        return true;
      }
      if (phase !== 'build' || e.repeat) return;
      if (/^[123]$/.test(e.key)) { pick(KINDS[Number(e.key) - 1]); return true; }
      const i = cursor % 3, j = Math.floor(cursor / 3);
      const move: Record<string, [number, number]> = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] };
      if (move[e.key]) {
        selected = true;
        const [di, dj] = move[e.key];
        cursor = ((j + dj + 2) % 2) * 3 + (i + di + 3) % 3;
        hover = null;
        draw();
        return true;
      }
      if (e.key === 'Enter' && (kind || !(e.target as Element)?.closest?.('button'))) {
        if (!s.items[cursor] && kind) apply({ place: kind, tile: cursor });
        else readout(s.items[cursor] ? 'That tile is taken. Backspace removes it.' : 'Pick an item first (1 to 3).');
        return true;
      }
      if (e.key === 'Backspace' || e.key === 'Delete') {
        if (s.items[cursor]) apply({ remove: cursor });
        return true;
      }
    });
    start();
    void howTo(f.root, howSteps['rezerv-butce'], signal).then(() => {
      if (signal.aborted) return;
      intro = false;
      started = performance.now();   // board times count play, not reading How to play
      begin();
    });
  });
}
