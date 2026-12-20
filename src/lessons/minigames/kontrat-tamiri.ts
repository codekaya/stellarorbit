import type { Minigame, MinigameResult } from '../../game/types';
import type { GameContext } from './donen-yol';
import { wanderer } from './island';
import { animator, frame, wait } from './frame';
import { drum, drumDefs, gameKey } from './scene';
import { Coach, howTo } from './coach';
import {
  CODE, TESTS, TEXT, exploitsBlocked, move, passes, reason, rounds, start as fresh, swap, timeBonus, trace,
  type Line, type Test,
} from './contract';
import './kontrat-tamiri.css';

const tilt = .42;
const GATE: [number, number] = [70, 52];
const CALLER: [number, number] = [-150, 66];
const LEVEL = 17;
const TEST_NAME: Record<Test, string> = { honest: 'Honest run', forge: 'Forged name', worse: 'Slow overwrite', junk: 'List junk' };

const mallory = `<ellipse rx="17" ry="5.5" cx="3" fill="#613f50" opacity=".22"/>
  <path d="M-15-2Q-12-40 0-52Q12-40 15-2Q0 5-15-2" fill="#5d6272"/>
  <path d="M0-52Q12-40 15-2L6 0Q6-30 0-52" fill="#454958"/>
  <ellipse cy="-33" rx="7" ry="8" fill="#2f3340"/>
  <path d="M10-24L24-30V-16L10-12Z" fill="#fff4d8"/><path d="M13-22h8M13-18h6" stroke="#c98a5a" stroke-width="1.4"/>`;

function level(i: number) {
  const y = -i * LEVEL;
  return `<g class="level" data-level="${i}" transform="translate(0 ${y})">
    <path d="M-44 0V-${LEVEL}L0-${LEVEL + 12}V-12Z" fill="#e08a6d"/><path d="M0-12V-${LEVEL + 12}L44-${LEVEL}V0Z" fill="#b65a5a"/>
    <path d="M-44-${LEVEL}L0-${LEVEL + 12}L44-${LEVEL}L0-${LEVEL - 12}Z" fill="#ffe1b8"/>
    <path d="M-30-6v-6M-16-8v-7M16-8v-7M30-6v-6" stroke="#fff2d6" stroke-width="3" stroke-linecap="round" opacity=".7"/>
  </g>`;
}

function scene() {
  const [gx, gy] = GATE;
  return `<svg class="fort" viewBox="-250 -205 500 330" role="img" aria-label="The leaderboard fortress on its island. An attacker waits at the gate.">
    <defs>${drumDefs}</defs>
    <g class="clouds" fill="#fff6ec" opacity=".7"><ellipse cx="-190" cy="-150" rx="70" ry="10"/><ellipse cx="190" cy="-170" rx="80" ry="11"/></g>
    ${drum(0, 62, 210, tilt, '#ffefcd', 1, .45)}
    <path d="M${CALLER[0] + 20} ${CALLER[1]}Q-40 84 ${gx - 40} ${gy + 6}" stroke="#fff2cf" stroke-width="18" fill="none" stroke-linecap="round"/>
    <path d="M${CALLER[0] + 20} ${CALLER[1]}Q-40 84 ${gx - 40} ${gy + 6}" stroke="#d6a073" stroke-width="3" stroke-dasharray="1 11" fill="none" stroke-linecap="round"/>
    <g class="tower" transform="translate(${gx} ${gy})">
      <path d="M-50 4V-28L0-46L50-28V4L0 22Z" fill="#cf6f62"/><path d="M0 22V-10L50-28V4Z" fill="#a74d51"/>
      <path d="M-50-28L0-46L50-28L0-10Z" fill="#ffd9b5"/>
      <path d="M-34-4V-24Q-34-34-24-34Q-14-34-14-24V3Z" fill="#343f54"/><path d="M-31-4V-22Q-30-30-24-30C-18-30-17-22-17-20V2Z" fill="#ffc16b"/>
      <g class="levels" transform="translate(0 -28)"></g>
      <g class="crown"><path d="M-30 0L0-48L4 8" fill="#435369"/><path d="M4 8L0-48L30 0Z" fill="#303c51"/>
        <path d="M0-46V-70" stroke="#324356" stroke-width="2.5"/><path d="M1-68C14-71 20-61 36-65C24-55 14-62 1-59" fill="#ee584d"/></g>
      <g class="crack" opacity="0"><path d="M-20-30L-8-14L-16 0L-4 14M18-24L8-6L16 6" stroke="#3a2b33" stroke-width="3" fill="none" stroke-linecap="round"/></g>
      <circle class="shield" r="62" cy="-16" fill="none" stroke="#7fd0c0" stroke-width="5" opacity="0"/>
    </g>
    <g class="caller" transform="translate(${CALLER[0]} ${CALLER[1]})"><g class="as-mallory">${mallory}</g><g class="as-you" style="display:none"><g transform="scale(.8)">${wanderer}</g></g></g>
    <g class="packet" opacity="0"><rect x="-14" y="-10" width="28" height="20" rx="4" fill="#fff4d8" stroke="#c98a5a" stroke-width="2"/><path d="M-14-10L0 2L14-10" fill="none" stroke="#c98a5a" stroke-width="2"/></g>
    <g class="levels-tag" transform="translate(${gx + 74} ${gy - 70})"><rect x="-34" y="-14" width="68" height="28" rx="14" fill="#fffaf4"/><text text-anchor="middle" y="5"></text></g>
  </svg>`;
}

export function mount(el: HTMLElement, game: Minigame, ctx: GameContext): Promise<MinigameResult> {
  if (game.variant !== 'base' || game.rounds !== 3) throw new Error('Unsupported Contract Repair configuration');
  return new Promise(resolve => {
    const controller = new AbortController();
    const { signal } = controller;
    ctx.signal.addEventListener('abort', () => finish(false), { once: true, signal });
    const f = frame(el, 'Code That Keeps Score', 'mg contract-game');
    f.get('h1').style.setProperty('--chars', String(f.get('h1').textContent!.length));
    const animate = animator(signal, ctx.reduced);
    let started = performance.now(), roundStart = started;
    let score = 0, lives = 3, index = 0, levels = 0, selected = 0, picked: number | null = null;
    let round = rounds[0], lines: Line[] = [];
    let phase: 'intro' | 'build' | 'run' | 'lost' | 'win' = 'intro';
    let clock = 0, deadline = 0;
    let lastFail: Test | null = null;

    function finish(won: boolean) {
      if (signal.aborted) return;
      controller.abort();
      clearInterval(clock);
      resolve({ won, score, ms: Math.round(performance.now() - started) });
    }
    ctx.onWinHook?.(() => { score = 2400; finish(true); });

    const hud = () => f.hud(index + 1, 3, lives, score);
    const failing = () => round.tests.find(t => !passes(lines, t)) ?? null;
    const tips = new Coach(f.get('.station'), signal, () => {
      if (phase !== 'build') return null;
      const t = failing();
      return t ? reason(lines, t) : 'Every test should hold now. Press Run (Enter).';
    });

    function drawLevels() {
      f.get('.levels').innerHTML = Array.from({ length: levels }, (_, i) => level(i)).join('');
      f.get('.crown').setAttribute('transform', `translate(0 ${-28 - levels * LEVEL})`);
      f.get('.levels-tag text').textContent = `Level ${levels + 1}`;
    }

    function start(keep = false) {
      round = rounds[index];
      if (!keep) lines = fresh(round);
      roundStart = performance.now();
      selected = 0;
      picked = null;
      phase = 'build';
      hud();
      f.stage.innerHTML = `<div class="contract-wrap">${scene()}<div class="code-card panel">
        <div class="eyebrow">leaderboard.rs · submit(player, time)</div>
        <ol class="lines" role="listbox" aria-label="Contract blocks, run top to bottom"></ol>
      </div></div>`;

      drawLevels();
      f.prompt([
        'Goal: order the 4 blocks so an honest run is saved and both attacks bounce off.',
        'Goal: a 5th block appeared. Switch off anything that trusts a typed name.',
        'Goal: stop 3 attacks before the clock runs out.',
      ][index]);
      f.controls.innerHTML = `<div class="ledger-line" aria-live="polite"></div>
        <div class="runs" aria-label="Tests">${round.tests.map(t => `<span data-test="${t}" title="${TESTS[t].title}">${TEST_NAME[t]}</span>`).join('')}</div>
        <button class="primary run">Run the attacks <span aria-hidden="true">→</span></button>`;
      clearInterval(clock);
      if (round.timer) {
        deadline = performance.now() + round.timer * 1000;
        clock = window.setInterval(tick, 250);
      }
      render();
      tips.start();
      if (keep && lastFail) tips.say(reason(lines, lastFail));
    }

    function tick() {
      if (phase !== 'build') return;
      const left = Math.max(0, Math.ceil((deadline - performance.now()) / 1000));
      const t = f.root.querySelector('.timer');
      if (t) { t.textContent = `0:${String(left).padStart(2, '0')}`; t.classList.toggle('low', left <= 10); }
      if (left <= 0) {
        clearInterval(clock);
        void breakWall('The clock ran out', 'Mallory got in while the contract was still open on the bench.', null);
      }
    }

    function render() {
      const focused = document.activeElement?.closest?.('.lines') !== null;
      f.get('.lines').innerHTML = lines.map((l, i) => `<li class="line ${l.on ? '' : 'off'} ${l.block === 'decoy' ? 'decoy' : ''} ${i === selected ? 'selected' : ''} ${i === picked ? 'picked' : ''}"
          data-i="${i}" role="option" aria-selected="${i === selected}" tabindex="${i === selected ? 0 : -1}">
          <span class="grip" aria-hidden="true">⋮⋮</span><span class="n">${i + 1}</span>
          <span class="txt"><b>${TEXT[l.block]}</b><code>${CODE[l.block]}</code></span>
          <button class="switch" data-toggle="${i}" role="switch" aria-checked="${l.on}" aria-label="${l.on ? 'Switch off' : 'Switch on'}: ${TEXT[l.block]}"><i></i></button>
        </li>`).join('');
      const timer = round.timer ? `<span class="timer">0:${String(Math.max(0, Math.ceil((deadline - performance.now()) / 1000))).padStart(2, '0')}</span>` : '';
      f.get('.ledger-line').innerHTML = `<b>${round.tests.length - 1} attacks</b><span>300 points each blocked</span>${timer}`;
      if (focused) f.root.querySelector<HTMLElement>('.line.selected')?.focus({ preventScroll: true });
    }

    function act(next: Line[], note?: string) {
      const before = round.tests.filter(t => passes(lines, t)).length;
      lines = next;
      ctx.sfx('turn');
      render();
      const after = round.tests.filter(t => passes(lines, t)).length;
      if (after < before) tips.say(note ?? `That change broke a test that was holding. ${reason(lines, failing()!)}`);
      else tips.poke();
    }

    function select(i: number) { selected = (i + lines.length) % lines.length; render(); }
    function tapLine(i: number) {
      if (phase !== 'build') return;
      if (picked === null) { picked = i; selected = i; render(); return; }
      const a = picked;
      picked = null;
      selected = i;
      if (a === i) { render(); return; }
      act(swap(lines, a, i));
    }
    function shift(d: number) {
      if (phase !== 'build') return;
      const to = selected + d;
      if (to < 0 || to >= lines.length) return;
      const next = move(lines, selected, to);
      selected = to;
      act(next);
    }
    function toggle(i: number) {
      if (phase !== 'build') return;
      selected = i;
      const next = lines.map((l, j) => j === i ? { ...l, on: !l.on } : l);
      const needed = !next[i].on && (next[i].block === 'write' || next[i].block === 'list');
      act(next, needed ? 'Careful: honest runs need that block to be saved and listed.' : undefined);
    }

    const place = (g: Element, [x, y]: [number, number]) => g.setAttribute('transform', `translate(${x} ${y})`);

    async function play(test: Test): Promise<boolean> {
      const spec = TESTS[test];
      const tag = f.get(`[data-test="${test}"]`);
      tag.className = 'now';
      f.prompt(spec.title + '.');
      const mine = !spec.attacker;
      (f.get('.as-mallory') as unknown as SVGGElement).style.display = mine ? 'none' : '';
      (f.get('.as-you') as unknown as SVGGElement).style.display = mine ? '' : 'none';
      const packet = f.get('.packet');
      packet.setAttribute('opacity', '1');
      const [x0, y0] = [CALLER[0] + 26, CALLER[1] - 30], [x1, y1] = [GATE[0] - 36, GATE[1] - 10];
      await animate(520, t => place(packet, [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t - 34 * Math.sin(t * Math.PI)]));
      if (signal.aborted) return false;
      const { ran, stopped } = trace(lines, spec.call);
      const rows = [...f.root.querySelectorAll<HTMLElement>('.line')];
      for (const i of ran) {
        rows[i]?.classList.add('running');
        await wait(signal, ctx.reduced ? 40 : 170);
        rows[i]?.classList.remove('running');
        rows[i]?.classList.add(i === stopped ? 'stopped' : 'ran');
      }
      packet.setAttribute('opacity', '0');
      const ok = passes(lines, test);
      tag.className = ok ? 'pass' : 'fail';
      if (ok && spec.attacker) {
        const shield = f.get('.shield');
        ctx.sfx('pickup');
        await animate(420, t => shield.setAttribute('opacity', String(Math.sin(t * Math.PI))));
        levels++;
        drawLevels();
      }
      await wait(signal, ctx.reduced ? 60 : 260);
      rows.forEach(r => r.classList.remove('ran', 'stopped'));
      return ok;
    }

    async function run() {
      if (phase !== 'build') return;
      phase = 'run';
      tips.stop();
      const levelsBefore = levels;
      for (const t of round.tests) {
        const ok = await play(t);
        if (signal.aborted) return;
        if (!ok) {
          levels = levelsBefore;
          return breakWall(t === 'honest' ? 'An honest score was refused' : 'The wall broke', reason(lines, t), t);
        }
      }
      clearInterval(clock);
      const blocked = exploitsBlocked(lines, round);
      const ms = performance.now() - roundStart;
      const gained = blocked * 300 + timeBonus(ms);
      score += gained;
      phase = 'win';
      hud();
      ctx.sfx('win');
      f.prompt('Every attack bounced off. The fortress rises.');
      f.controls.innerHTML = `<h2>+${gained} points</h2><p>${blocked} attacks blocked · ${(ms / 1000).toFixed(1)} s</p>`;
      await wait(signal, ctx.reduced ? 500 : 1300);
      if (signal.aborted) return;
      if (index === 2) finish(true);
      else { index++; lastFail = null; start(); }
    }

    async function breakWall(title: string, why: string, test: Test | null) {
      phase = 'lost';
      clearInterval(clock);
      tips.stop();
      const crack = f.get('.crack');
      await animate(360, t => crack.setAttribute('opacity', String(t)));
      drawLevels();
      lives--;
      lastFail = test;
      ctx.sfx('loss');
      hud();
      f.prompt(lives ? 'One life lost. Your blocks are kept: fix them and run again.' : 'No lives left. Back to the first contract.');
      f.controls.innerHTML = `<h2>${title}</h2><p>${why}</p>
        <button class="primary retry">${lives ? 'Fix the contract' : 'Restart game'}</button>`;
      f.get<HTMLButtonElement>('.retry').focus({ preventScroll: true });
      if (!lives) { index = 0; score = 0; lives = 3; levels = 0; lastFail = null; }
    }

    // Drag a block by its grip to reorder.
    let drag: { id: number; from: number } | null = null;
    f.root.addEventListener('pointerdown', e => {
      const grip = (e.target as Element).closest('.grip');
      if (!grip || phase !== 'build') return;
      const li = grip.closest<HTMLElement>('.line')!;
      drag = { id: e.pointerId, from: Number(li.dataset.i) };
      li.setPointerCapture(e.pointerId);
      e.preventDefault();
    }, { signal });
    f.root.addEventListener('pointermove', e => {
      if (!drag || drag.id !== e.pointerId) return;
      const rows = [...f.root.querySelectorAll<HTMLElement>('.line')];
      const to = rows.findIndex(r => { const b = r.getBoundingClientRect(); return e.clientY >= b.top && e.clientY < b.bottom; });
      if (to < 0 || to === drag.from) return;
      selected = drag.from;
      const next = move(lines, drag.from, to);
      drag = { id: drag.id, from: to };
      selected = to;
      picked = null;
      act(next);
      f.root.querySelectorAll<HTMLElement>('.line')[to]?.setPointerCapture(e.pointerId);
    }, { signal });
    const endDrag = () => { drag = null; };
    f.root.addEventListener('pointerup', endDrag, { signal });
    f.root.addEventListener('pointercancel', endDrag, { signal });

    f.root.addEventListener('click', e => {
      const target = e.target as Element;
      const btn = target.closest('button');
      if (btn?.dataset.toggle) return toggle(Number(btn.dataset.toggle));
      if (btn?.classList.contains('run')) return void run();
      if (btn?.classList.contains('retry')) {
        const restart = !index && lives === 3 && !lastFail;
        if (restart) started = performance.now();
        f.get('.crack').setAttribute('opacity', '0');
        return start(!restart);
      }
      const li = target.closest<HTMLElement>('.line');
      if (li && !target.closest('.grip')) tapLine(Number(li.dataset.i));
    }, { signal });
    window.addEventListener('keydown', e => {
      if (!gameKey(e) || e.repeat) return;
      // A focused button keeps its own Enter and Space.
      const onButton = !!(e.target as Element)?.closest?.('button');
      if (phase === 'build') {
        if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
          const d = e.key === 'ArrowUp' ? -1 : 1;
          if (e.shiftKey) shift(d); else select(selected + d);
        } else if ((e.key === ' ' && !onButton) || e.key === 'Backspace') toggle(selected);
        else if (e.key === 'Enter' && !onButton) void run();
        else return;
        e.preventDefault();
      } else if (phase === 'lost' && e.key === 'Enter' && !onButton) {
        e.preventDefault();
        f.get('.retry').click();
      }
    }, { signal });

    (async () => {
      start();
      phase = 'intro';
      clearInterval(clock);
      tips.stop();
      f.prompt('Repair the leaderboard contract before Mallory tries her tricks.');
      await howTo(f.root, [
        { art: '<svg viewBox="-40 -30 80 60"><rect x="-26" y="-20" width="52" height="11" rx="3" fill="#fff4d8" stroke="#c98a5a"/><rect x="-26" y="-5" width="52" height="11" rx="3" fill="#ffe1b8" stroke="#f08a3c" stroke-width="2"/><rect x="-26" y="10" width="52" height="11" rx="3" fill="#fff4d8" stroke="#c98a5a"/><path d="M32-14v26M28 8l4 5 4-5M28-10l4-5 4 5" stroke="#33475b" stroke-width="2" fill="none" stroke-linecap="round"/></svg>',
          text: 'The contract runs top to bottom. Drag a block, or tap two blocks to swap them.' },
        { art: '<svg viewBox="-40 -30 80 60"><rect x="-22" y="-10" width="44" height="20" rx="10" fill="#d9cfc9"/><circle cx="-11" r="8" fill="#fff"/><path d="M-6-22L6-8" stroke="#c9605a" stroke-width="3" stroke-linecap="round"/></svg>',
          text: 'Switch off a block that should not run at all. Honest runs still need to be saved.' },
        { art: '<svg viewBox="-40 -30 80 60"><path d="M-14 18V-6L0-14L14-6V18Z" fill="#cf6f62"/><path d="M-14-6L0-24L14-6Z" fill="#435369"/><circle cy="0" r="26" fill="none" stroke="#7fd0c0" stroke-width="4"/></svg>',
          text: 'Run the attacks. Each one you stop raises the fortress a level.' },
      ], signal);
      if (signal.aborted) return;
      started = performance.now();
      start();
    })();
  });
}
