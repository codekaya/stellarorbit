import type { Minigame, MinigameResult } from '../../game/types';
import type { GameContext } from './donen-yol';
import { wanderer } from './island';
import { animator, frame, wait } from './frame';
import { drum, drumDefs, ease, figure, gameKey } from './scene';
import { Coach, howTo } from './coach';
import {
  DAYS, KINDS, OPS, WHO, blocks, check, cycle, fresh, hintFor, nextDay, play, points, rounds,
  type Cond, type Failure, type Rule, type Visitor,
} from './bottle';
import './sise-mesaj.css';

const tilt = .34;
const dayX = (d: number) => -231 + d * 66;
const LANTERN_Y = 92;
const POND: [number, number] = [0, 18];
const QUEUE: Record<Visitor, [number, number]> = {
  Ana: [-205, 14], Ben: [-168, -6], Cleo: [-128, -22], You: [172, 4], Stranger: [214, -12],
};
const STAND: Record<'left' | 'right', [number, number]> = { left: [-74, 30], right: [74, 30] };
const LOOK: Record<Visitor, string> = {
  Ana: figure('#e98a7a', '#435a6d'),
  Ben: figure('#5fa596', '#f2a65a'),
  Cleo: figure('#c97b8e', '#33475b'),
  Stranger: `<ellipse rx="17" ry="5.5" cx="3" fill="#613f50" opacity=".22"/>
    <path d="M-15-2Q-12-40 0-52Q12-40 15-2Q0 5-15-2" fill="#5d6272"/>
    <path d="M0-52Q12-40 15-2L6 0Q6-30 0-52" fill="#454958"/>
    <ellipse cy="-33" rx="7" ry="8" fill="#2f3340"/>`,
  You: `<g transform="scale(.78)">${wanderer}</g>`,
};
const NAME: Record<Visitor, string> = { Ana: 'Ana', Ben: 'Ben', Cleo: 'Cleo', You: 'You', Stranger: 'A stranger' };

const bottleArt = `<g class="bottle">
  <ellipse rx="26" ry="7" cy="4" fill="#3f7679" opacity=".35"/>
  <g transform="rotate(-18)">
    <path d="M-10-4Q-12-30-4-36V-48H4V-36Q12-30 10-4Q0 4-10-4Z" fill="#bfe3da" stroke="#5c9e98" stroke-width="2"/>
    <path d="M-4-48H4V-54H-4Z" fill="#c98a5a"/>
    <rect x="-5" y="-30" width="10" height="20" rx="2" fill="#fff4d8"/>
    <path d="M-3-24H3M-3-19H3M-3-14H1" stroke="#c98a5a" stroke-width="1.4"/>
    <path d="M-6-30Q-8-18-6-8" stroke="#ffffff" stroke-width="2.4" fill="none" opacity=".7"/>
  </g>
</g>`;

function scene() {
  const lanterns = Array.from({ length: DAYS + 1 }, (_, d) => `<g class="lantern" data-day="${d}" transform="translate(${dayX(d)} ${LANTERN_Y})">
      <path d="M-1.5 0V-26h3V0Z" fill="#674151"/>
      <path d="M-7-26h14l-2-12h-10Z" class="glass"/><path d="M-8-38h16l-8-7Z" fill="#33475b"/>
      <text y="20" text-anchor="middle">${d}</text>
    </g>`).join('');
  const people = (Object.keys(QUEUE) as Visitor[]).map(v =>
    `<g class="visitor" data-who="${v}" transform="translate(${QUEUE[v][0]} ${QUEUE[v][1]})"><g transform="scale(1.25)">${LOOK[v]}<g class="bubble"></g></g></g>`).join('');
  return `<svg class="shore" viewBox="-300 -120 600 270" role="img" aria-label="A bottle floats in a pond on the island. Lanterns along the edge count the days from 0 to 7.">
    <defs>${drumDefs}<radialGradient id="mg-pond"><stop offset=".55" stop-color="#7cc3b6"/><stop offset="1" stop-color="#4f9b97"/></radialGradient></defs>
    <g class="clouds" fill="#fff6ec" opacity=".7"><ellipse cx="-230" cy="-90" rx="70" ry="10"/><ellipse cx="220" cy="-100" rx="90" ry="12"/></g>
    ${drum(0, 30, 286, tilt, '#ffefcd', 1.1, .3)}
    <g transform="translate(-120 -20)">
      <path fill="#d87361" d="M-22 0V-44L4-37V7Z"/><path fill="#a74d51" d="M4 7V-37L22-46V-2Z"/>
      <path fill="#343f54" d="M-15 1V-20C-15-36 0-33 0-18V4Z"/><path fill="#ffc16b" d="M-13 1V-19Q-12-27-8-27C0-26-3-14-3 3Z"/>
      <path d="M-25-45L4-37L25-48L-4-54Z" fill="#ffebba"/>
      <path d="M-25-45L0-86L4-37" fill="#435369"/><path d="M4-37L0-86L25-48" fill="#303c51"/>
    </g>
    <g transform="translate(130 -26)">
      <path d="M-30 4V-10H30V4Z" fill="#b65a5a"/><path d="M-30-10H30L26-15H-26Z" fill="#ffe7bd"/>
      <path d="M-24-10V-34H24V-10" fill="#f6d9c0"/><path d="M-10-10V-24Q-10-30-4-30H4Q10-30 10-24V-10Z" fill="#343f54"/>
      <path d="M-32-34H32L0-56Z" fill="#3f4f66"/><path d="M0-56L32-34H10Z" fill="#2f3c51"/>
    </g>
    <ellipse cx="${POND[0]}" cy="${POND[1] + 4}" rx="88" ry="26" fill="#e6ad89"/>
    <ellipse cx="${POND[0]}" cy="${POND[1]}" rx="86" ry="24" fill="url(#mg-pond)"/>
    <ellipse cx="${POND[0] - 20}" cy="${POND[1] - 8}" rx="26" ry="4" fill="#fff" opacity=".35"/>
    <g class="bottle-at" transform="translate(${POND[0]} ${POND[1] + 6})">${bottleArt}<g class="burst" opacity="0">
      ${Array.from({ length: 8 }, (_, i) => `<path transform="rotate(${i * 45})" d="M0-46V-60" stroke="#ffc052" stroke-width="4" stroke-linecap="round"/>`).join('')}</g></g>
    <path d="M${dayX(0)} ${LANTERN_Y - 2}H${dayX(DAYS)}" stroke="#d6a073" stroke-width="3" stroke-dasharray="1 10" stroke-linecap="round"/>
    ${lanterns}
    <g class="sun" transform="translate(${dayX(0)} ${LANTERN_Y - 64})"><circle r="11" fill="#ffd27a"/><circle r="17" fill="#ffd27a" opacity=".3"/></g>
    ${people}
  </svg>`;
}

const kindLabel = (c: Cond) => c.kind === 'any' ? 'any time' : c.kind === 'before' ? 'before' : 'NOT before';
const whoLabel = (w: Rule['who']) => w === 'Nobody' ? 'Nobody' : w;

export function mount(el: HTMLElement, game: Minigame, ctx: GameContext): Promise<MinigameResult> {
  if (game.variant !== 'base' || game.rounds !== 3) throw new Error('Unsupported Message in a Bottle configuration');
  return new Promise(resolve => {
    const controller = new AbortController();
    const { signal } = controller;
    ctx.signal.addEventListener('abort', () => finish(false), { once: true, signal });
    const f = frame(el, 'Message in a Bottle', 'mg bottle-game');
    const animate = animator(signal, ctx.reduced);
    f.get('h1').style.setProperty('--chars', String(f.get('h1').textContent!.length));
    let started = performance.now(), roundStart = started;
    let score = 0, lives = 3, index = 0;
    let round = rounds[0], rules: Rule[] = [];
    let phase: 'intro' | 'build' | 'run' | 'lost' | 'win' = 'intro';
    let svg: SVGSVGElement;
    let lastFailure: Failure | null = null;
    let sunDay = 0;

    function finish(won: boolean) {
      if (signal.aborted) return;
      controller.abort();
      resolve({ won, score, ms: Math.round(performance.now() - started) });
    }
    ctx.onWinHook?.(() => { score = 2300; finish(true); });

    const hud = () => f.hud(index + 1, 3, lives, score);
    const tips = new Coach(f.get('.station'), signal, () => {
      if (phase !== 'build') return null;
      const fail = check(rules, round);
      return fail ? hintFor(fail) : 'The label matches the brief. Press Run (Space) to test it.';
    });

    function layout() {
      f.stage.innerHTML = `<div class="bottle-wrap">${scene()}<div class="label-card panel">
        <div class="eyebrow">The brief</div><p class="brief"></p>
        <div class="rules" role="group" aria-label="The bottle's label: who may open it, and when"></div>
      </div></div>`;
      svg = f.get<SVGSVGElement>('svg.shore');
    }

    function start(keep = false) {
      round = rounds[index];
      sunDay = 0;
      if (!keep) rules = fresh(round);
      roundStart = performance.now();
      phase = 'build';
      hud();
      layout();
      f.get('.brief').textContent = round.brief;
      const visible = new Set<Visitor>(round.scenarios.flatMap(s => s.attempts.map(a => a.who)));
      svg.querySelectorAll<SVGGElement>('.visitor').forEach(g => { g.style.display = visible.has(g.dataset.who as Visitor) ? '' : 'none'; });
      f.prompt([
        'Goal: write a label so only Ana can open the bottle, and only before day 4.',
        'Goal: give Ben and Cleo their own time windows. Test runs 3 visits.',
        'Goal: three friends, a stranger and a refund to you. Test runs 4 visits.',
      ][index]);
      f.controls.innerHTML = `<div class="ledger-line" aria-live="polite"></div>
        <div class="runs" aria-label="Test visits">${round.scenarios.map((_, i) => `<span data-run="${i}">Visit ${i + 1}</span>`).join('')}</div>
        <button class="primary run">Run the test <span aria-hidden="true">→</span></button>`;
      renderRules();
      tips.start();
      if (keep && lastFailure) tips.say(hintFor(lastFailure));
    }

    function chip(key: string, label: string, cls: string, aria: string) {
      return `<button class="chip ${cls}" data-key="${key}" aria-label="${aria}">${label}</button>`;
    }

    function renderRules() {
      const focused = (document.activeElement as HTMLElement | null)?.dataset?.key;
      f.get('.rules').innerHTML = rules.map((r, i) => {
        const cond = (part: 'a' | 'b', c: Cond) => `<span class="cond ${c.kind}">
          ${chip(`${i}-${part}-kind`, kindLabel(c), 'kind', `Condition: ${kindLabel(c)}. Change`)}
          ${c.kind === 'any' ? '' : chip(`${i}-${part}-day`, `<span class="dw">day </span>${c.day}`, 'day', `Day ${c.day}. Change`)}</span>`;
        return `<div class="rule ${r.who === 'Nobody' ? 'off' : ''}">
          ${chip(`${i}-who`, whoLabel(r.who), `who who-${r.who}`, `Who: ${r.who}. Change`)}
          <span class="can">can open</span>
          ${cond('a', r.a)}
          ${chip(`${i}-op`, r.op === 'none' ? '+' : r.op.toUpperCase(), `op ${r.op}`, r.op === 'none' ? 'Add AND or OR' : `${r.op.toUpperCase()}. Change`)}
          ${r.op === 'none' ? '' : cond('b', r.b)}
        </div>`;
      }).join('');
      f.get('.ledger-line').innerHTML = `<b>${blocks(rules)} block${blocks(rules) === 1 ? '' : 's'}</b>
        <span>−50 points each</span><span>${points(rules)} points if it works</span>`;
      if (focused) f.root.querySelector<HTMLElement>(`[data-key="${focused}"]`)?.focus({ preventScroll: true });
    }

    function change(key: string, step: 1 | -1) {
      if (phase !== 'build') return;
      const [row, part, field] = key.split('-');
      const r = rules[Number(row)];
      if (part === 'who') r.who = cycle(WHO, r.who, step);
      else if (part === 'op') r.op = cycle(OPS, r.op, step);
      else {
        const c = part === 'a' ? r.a : r.b;
        if (field === 'kind') c.kind = cycle(KINDS, c.kind, step);
        else c.day = nextDay(c.day, step);
      }
      ctx.sfx('turn');
      tips.poke();
      renderRules();
    }

    const place = (g: Element, [x, y]: [number, number]) => g.setAttribute('transform', `translate(${x} ${y})`);
    async function setDay(to: number) {
      const from = sunDay;
      sunDay = to;
      const sun = f.get('.sun');
      svg.querySelectorAll('.lantern').forEach(l => l.classList.toggle('lit', Number((l as SVGElement).dataset.day) <= to));
      await animate(Math.max(160, Math.abs(to - from) * 110), t =>
        place(sun, [dayX(from + (to - from) * ease(t)), LANTERN_Y - 64 - Math.sin(t * Math.PI) * 6]));
    }

    async function visit(who: Visitor, opens: boolean, side: 'left' | 'right') {
      const g = svg.querySelector<SVGGElement>(`[data-who="${who}"]`)!;
      const home = QUEUE[who], stand = STAND[side];
      const walk = (a: [number, number], b: [number, number]) => animate(420, t =>
        place(g, [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - 4 * Math.abs(Math.sin(t * Math.PI * 2))]));
      await walk(home, stand);
      if (signal.aborted) return;
      const bubble = g.querySelector('.bubble')!;
      bubble.innerHTML = opens
        ? '<g transform="translate(0 -74)"><circle r="13" fill="#5fa596"/><path d="M-6 0l4 4 8-8" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/></g>'
        : '<g transform="translate(0 -74)"><circle r="13" fill="#c9605a"/><path d="M-5-5l10 10M5-5l-10 10" stroke="#fff" stroke-width="3" stroke-linecap="round"/></g>';
      ctx.sfx(opens ? 'pickup' : 'turn');
      if (opens) {
        const burst = f.get('.burst');
        await animate(380, t => burst.setAttribute('opacity', String(Math.sin(t * Math.PI))));
      } else await wait(signal, ctx.reduced ? 120 : 380);
      bubble.innerHTML = '';
      if (!opens) await walk(stand, home);
    }

    async function run() {
      if (phase !== 'build') return;
      phase = 'run';
      tips.stop();
      f.root.querySelectorAll<HTMLButtonElement>('.rules button, .run').forEach(b => { b.disabled = true; });
      const failure = check(rules, round);
      const bottle = f.get('.bottle-at');
      for (const [n, s] of round.scenarios.entries()) {
        const tag = f.get(`[data-run="${n}"]`);
        tag.className = 'now';
        f.prompt(`Visit ${n + 1}: ${s.attempts.map(a => `${NAME[a.who]} on day ${a.day}`).join(', then ')}.`);
        const winner = play(rules, s);
        await setDay(0);
        for (const [k, a] of s.attempts.entries()) {
          await setDay(a.day);
          if (signal.aborted) return;
          await visit(a.who, winner === k, a.who === 'You' || a.who === 'Stranger' ? 'right' : 'left');
          if (signal.aborted) return;
          if (winner === k) break;
        }
        const ok = failure?.scenario !== n;
        tag.className = ok ? 'pass' : 'fail';
        // Reset everyone for the next visit.
        svg.querySelectorAll<SVGGElement>('.visitor').forEach(g => place(g, QUEUE[g.dataset.who as Visitor]));
        if (!ok) {
          await animate(700, t => bottle.setAttribute('transform', `translate(${POND[0]} ${POND[1] + 6 + 26 * t}) rotate(${40 * t})`));
          const who = NAME[failure!.attempt.who];
          return lose('The bottle sank', failure!.kind === 'wrong'
            ? `${who} opened it on day ${failure!.attempt.day}. The brief did not allow that.`
            : `${who} was turned away on day ${failure!.attempt.day}, but the brief says yes.`, failure!);
        }
        await wait(signal, ctx.reduced ? 80 : 260);
        if (signal.aborted) return;
      }
      const gained = points(rules);
      score += gained;
      phase = 'win';
      hud();
      ctx.sfx('win');
      f.prompt('Every visit went to plan. The right people, at the right time.');
      f.controls.innerHTML = `<h2>+${gained} points</h2><p>${blocks(rules)} blocks · ${((performance.now() - roundStart) / 1000).toFixed(1)} s</p>`;
      await wait(signal, ctx.reduced ? 500 : 1300);
      if (signal.aborted) return;
      if (index === 2) finish(true);
      else { index++; lastFailure = null; start(); }
    }

    function lose(title: string, reason: string, failure: Failure) {
      lives--;
      phase = 'lost';
      lastFailure = failure;
      ctx.sfx('loss');
      hud();
      f.prompt(lives ? 'One life lost. Your label is kept: fix it and test again.' : 'No lives left. Back to the first bottle.');
      f.controls.innerHTML = `<h2>${title}</h2><p>${reason}</p>
        <button class="primary retry">${lives ? 'Fix the label' : 'Restart game'}</button>`;
      f.get<HTMLButtonElement>('.retry').focus({ preventScroll: true });
      if (!lives) { index = 0; score = 0; lives = 3; lastFailure = null; }
    }

    f.root.addEventListener('click', e => {
      const btn = (e.target as Element).closest('button');
      if (!btn) return;
      if (btn.dataset.key) change(btn.dataset.key, 1);
      if (btn.classList.contains('run')) void run();
      if (btn.classList.contains('retry')) {
        const restart = !index && lives === 3 && !lastFailure;
        if (restart) started = performance.now();
        start(!restart);
      }
    }, { signal });
    window.addEventListener('keydown', e => {
      if (!gameKey(e) || e.repeat) return;
      const key = (e.target as HTMLElement)?.dataset?.key;
      if (phase === 'build') {
        if (e.key === ' ') { e.preventDefault(); void run(); }
        else if (key && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
          e.preventDefault();
          change(key, e.key === 'ArrowUp' ? -1 : 1);
        }
      } else if (phase === 'lost' && e.key === 'Enter' && !key) {
        e.preventDefault();
        f.get('.retry').click();
      }
    }, { signal });

    (async () => {
      start();
      phase = 'intro';
      tips.stop();
      f.prompt('Decide who can open the bottle, and when.');
      await howTo(f.root, [
        { art: '<svg viewBox="-40 -30 80 60"><rect x="-22" y="-12" width="44" height="24" rx="8" fill="#fff4d8" stroke="#c98a5a" stroke-width="2"/><path d="M-14-2h20M-14 5h12" stroke="#c98a5a" stroke-width="2.4" stroke-linecap="round"/></svg>',
          text: 'Read the brief: who may open the bottle, and on which days.' },
        { art: '<svg viewBox="-40 -30 80 60"><rect x="-24" y="-10" width="22" height="20" rx="6" fill="#3a5667"/><rect x="2" y="-10" width="22" height="20" rx="6" fill="#ffc078"/><path d="M13-18v-6M9-21l4-4 4 4" stroke="#f08a3c" stroke-width="2.4" fill="none" stroke-linecap="round"/></svg>',
          text: 'Tap a block to change it: who, before day N, NOT, AND or OR.' },
        { art: '<svg viewBox="-40 -30 80 60"><circle r="14" fill="#5fa596"/><path d="M-6 0l4 4 8-8" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/></svg>',
          text: 'Run the test. Every visit must go to plan. Fewer blocks score more.' },
      ], signal);
      if (signal.aborted) return;
      started = performance.now();
      start();
    })();
  });
}
