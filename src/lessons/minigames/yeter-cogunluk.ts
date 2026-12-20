import { howSteps } from './how-steps';
import type { Minigame, MinigameResult } from '../../game/types';
import type { GameContext } from './donen-yol';
import { frame, keys, wait } from './frame';
import { Coach, howTo } from './coach';
import { LedgerFeed, type Close } from './ledgers';
import { BELL_BONUS, CATCH_MS, caught, check, link, members, need, points, rounds, unlink, type Check, type Slices } from './quorum';
import { badge, edgePath, edges, scene } from './quorum-art';
import './quorum.css';

const list = (names: string[], m: number) => {
  const n = members(m).map(i => names[i]);
  return n.length > 2 ? n.slice(0, -1).join(', ') + ' and ' + n.at(-1) : n.join(' and ');
};

export function mount(el: HTMLElement, game: Minigame, ctx: GameContext): Promise<MinigameResult> {
  if (game.variant !== 'base' || game.rounds !== 3 || Object.keys(game.params).length)
    throw new Error('Unsupported Quorum configuration');
  return new Promise(resolve => {
    const controller = new AbortController();
    const { signal } = controller;
    ctx.signal.addEventListener('abort', () => finish(false), { once: true, signal });
    const f = frame(el, ctx.title ?? 'Five-Second Pages', 'quorum-game');
    const feed = new LedgerFeed(!!ctx.mock, signal);
    let started = performance.now(), roundStart = started;
    let score = 0, lives = 3, index = 0;
    let round = rounds[0], slices: Slices = [], built = new Set<string>(), left = 0;
    let source: number | null = null, focus = 0, hover: number | null = null;
    let phase: 'intro' | 'build' | 'bell' | 'lost' | 'won' = 'intro';
    let intro = true;
    let svg: SVGSVGElement, timer = 0;
    const ledgers: number[] = [];
    let bellClose: Close | null = null, bellTapped = false;

    function finish(won: boolean) {
      if (signal.aborted) return;
      controller.abort();
      clearInterval(timer);
      resolve({ won, score, ms: Math.round(performance.now() - started), ledgers: [...ledgers] });
    }
    ctx.onWinHook?.(() => {
      score = 3100;
      if (feed.last && (feed.last.real || feed.mode === 'mock')) ledgers.push(feed.last.seq);
      finish(true);
    });

    const n = () => round.names.length;
    const hud = () => f.hud(index + 1, rounds.length, lives, score);

    function start() {
      round = rounds[index];
      slices = [...round.slices];
      built = new Set();
      left = round.budget;
      source = null;
      focus = 0;
      phase = intro ? 'intro' : 'build';
      roundStart = performance.now();
      hud();
      f.prompt(round.goal);
      f.stage.innerHTML = scene(round);
      svg = f.get<SVGSVGElement>('svg.quorum');
      f.controls.innerHTML = `<div class="readout"><span>Bridges left <b class="left"></b></span>
          <span class="clock"></span><span class="ledger"></span></div>
        <div class="message" aria-live="polite"></div>
        <div class="keys-hint">Tap a tower, then the tower it should trust. Keys: arrows, Enter, Delete.</div>`;
      clearInterval(timer);
      timer = window.setInterval(tickClock, 250);
      draw();
      say(verdict(check(round, slices)));
      if (!intro) begin();
    }

    function begin() {
      phase = 'build';
      roundStart = performance.now();
      coach.start();
      draw();
    }

    function stuck(): string | null {
      if (phase !== 'build') return null;
      const c = check(round, slices);
      if (c.ok) return null;
      if (source !== null) return `Now tap a tower ${round.names[source]} should trust. Each new bridge raises its bar.`;
      if (c.why === 'stall') return `Give ${list(round.names, c.towers)} more trust beyond ${round.names[round.dark!]}.`;
      const [a] = c.groups;
      const first = members(a)[0];
      return `${list(round.names, a)} still agree alone. Tap ${round.names[first]}, then a tower in the other group.`;
    }
    const coach = new Coach(f.get('.station'), signal, stuck);

    function verdict(c: Check) {
      if (c.ok) return 'Every quorum overlaps. The network agrees on one ledger.';
      if (c.why === 'split') return `Split: ${list(round.names, c.groups[0])} can agree without ${list(round.names, c.groups[1])}.`;
      if (c.why === 'dark-split') return `If ${round.names[round.dark!]} goes dark, ${list(round.names, c.groups[0])} split from ${list(round.names, c.groups[1])}.`;
      return `If ${round.names[round.dark!]} goes dark, ${list(round.names, c.towers)} stall: too few of their trusted towers are left.`;
    }

    function say(text: string) { f.get('.message').textContent = text; }

    function tickClock() {
      if (signal.aborted) return;
      const c = feed.last;
      const label = feed.mode === 'mock' ? ' (mock)' : feed.mode === 'offline' ? ' (offline)' : '';
      f.root.querySelector('.ledger')!.innerHTML = c
        ? `Ledger <b>#${c.seq.toLocaleString('en-US')}</b>${label}`
        : feed.mode === 'waiting' ? 'Listening for testnet ledgers…' : '';
      if (phase !== 'build') return;
      const rest = Math.max(0, Math.ceil((round.limit - (performance.now() - roundStart)) / 1000));
      f.root.querySelector('.clock')!.innerHTML = `Time <b>${rest}</b> s`;
      if (!rest) lose('Out of time', 'The vote timed out with the network still split.');
    }

    function draw() {
      const c = check(round, slices);
      svg.querySelector('.edges')!.innerHTML = edges(slices, built, n());
      const groups = !c.ok && c.why !== 'stall' ? c.groups : [0, 0];
      const stall = !c.ok && c.why === 'stall' ? c.towers : 0;
      svg.querySelectorAll<SVGGElement>('.tower').forEach((t, i) => {
        t.classList.toggle('source', i === source);
        t.classList.toggle('focused', i === focus && phase === 'build');
        t.classList.toggle('in-slice', source !== null && i !== source && !!(slices[source] >> i & 1));
        t.classList.toggle('group-a', !!(groups[0] >> i & 1));
        t.classList.toggle('group-b', !!(groups[1] >> i & 1));
        t.classList.toggle('stall', !!(stall >> i & 1));
        t.querySelector('.badge text')!.textContent = badge(slices, i);
      });
      svg.classList.toggle('agreed', c.ok);
      ghost();
      f.root.querySelector('.left')!.textContent = String(left);
      return c;
    }

    function ghost() {
      const g = svg.querySelector('.ghost-edge')!;
      const target = hover ?? focus;
      if (source === null || target === source || phase !== 'build') { g.innerHTML = ''; return; }
      const has = !!(slices[source] >> target & 1);
      g.innerHTML = has ? '' : `<path class="edge ghost" d="${edgePath(source, target, n())}" marker-end="url(#arrow-ghost)"/>`;
    }

    function describe(v: number) {
      let size = 0;
      for (let m = slices[v]; m; m &= m - 1) size++;
      return `${round.names[v]} trusts ${list(round.names, slices[v])}, so it needs ${need(size)} of ${size}.`;
    }

    function choose(v: number) {
      if (phase !== 'build') return;
      focus = v;
      if (source === null || source === v) {
        source = source === v ? null : v;
        coach.poke();
        draw();
        say(source === null ? verdict(check(round, slices)) : describe(v) + ' Tap the tower it should trust.');
        return;
      }
      toggle(source, v);
    }

    function toggle(a: number, b: number) {
      const key = `${a}>${b}`;
      if (slices[a] >> b & 1) {
        if (!built.has(key)) { say(`${round.names[a]} already trusted ${round.names[b]} before you came. Build new bridges instead.`); return; }
        slices = unlink(slices, a, b);
        built.delete(key);
        left++;   // a removed bridge gives its plank back
        ctx.sfx('turn');
      } else {
        if (!left) return;
        slices = link(slices, a, b);
        built.add(key);
        left--;
        ctx.sfx('pickup');
      }
      const before = check(round, slices.map((m, v) => v === a ? m ^ 1 << b : m));
      source = null;
      const c = draw();
      say(`${describe(a)} ${verdict(c)}`);
      coach.poke();
      if (!c.ok && !before.ok && before.why === c.why && 'groups' in before && 'groups' in c
        && before.groups[0] === c.groups[0] && before.groups[1] === c.groups[1])
        coach.say(`That bridge did not break the split: ${round.names[a]} still reaches its bar inside its own group.`);
      if (c.ok) void solved();
      else if (!left) void fork(c);
    }

    async function fork(c: Check) {
      phase = 'lost';
      coach.stop();
      svg.classList.add('forking');
      f.prompt('Two ledgers at once: the network forked.');
      await wait(signal, ctx.reduced ? 1400 : 1100);
      if (signal.aborted) return;
      lose('The network forked', `No bridges left. ${verdict(c)}`);
    }

    function lose(title: string, reason: string) {
      phase = 'lost';
      coach.stop();
      clearInterval(timer);
      timer = window.setInterval(tickClock, 250);
      lives--;
      ctx.sfx('loss');
      hud();
      f.prompt(lives ? 'One life lost. The round is yours to try again.' : 'No lives left. Back to the first network.');
      f.controls.innerHTML = `<div class="readout"><span class="ledger"></span></div><div role="alert"><h2>${title}</h2><p>${reason}</p></div>
        <button class="primary retry">${lives ? 'Retry round' : 'Restart game'}</button>`;
      f.get<HTMLButtonElement>('.retry').focus({ preventScroll: true });
      if (!lives) { index = 0; score = 0; lives = 3; ledgers.length = 0; }
    }

    async function solved() {
      phase = 'bell';
      coach.stop();
      const used = round.budget - left;
      const gained = points(used);
      score += gained;
      hud();
      ctx.sfx('win');
      if (round.dark !== undefined) svg.querySelector(`[data-tower="${round.dark}"]`)!.classList.add('dark');
      f.prompt(round.dark !== undefined ? `${round.names[round.dark]} went dark and the rest still agree.` : 'One network, one ledger.');
      f.controls.innerHTML = `<div class="readout"><span>+${gained} points · ${used} bridge${used === 1 ? '' : 's'}</span><span class="ledger"></span></div>
        <div class="message" aria-live="polite">Ring the bell when the next ledger closes: within 0.9 s for +${BELL_BONUS}.</div>
        <button class="primary ring">Ring <kbd>Space</kbd></button>`;
      tickClock();
      bellClose = null;
      bellTapped = false;
      const close = await new Promise<Close | null>(done => {
        const off = feed.onClose(c => { off(); done(c); });
        signal.addEventListener('abort', () => done(null), { once: true });
      });
      if (!close || signal.aborted) return;
      bellClose = close;
      svg.classList.add('ringing');
      tickClock();
      await wait(signal, CATCH_MS + 60);
      if (signal.aborted) return;
      svg.classList.remove('ringing');
      if (!bellTapped) say('The bell rang without you. No bonus this time.');
      await wait(signal, ctx.reduced ? 1500 : 1000);
      if (signal.aborted) return;
      if (index === rounds.length - 1) finish(true);
      else { index++; start(); }
    }

    function ring() {
      if (phase !== 'bell' || bellTapped) return;
      const now = performance.now();
      if (!bellClose) { say('Not yet. Wait for the bell to swing.'); return; }
      bellTapped = true;
      if (caught(bellClose.at, now)) {
        score += BELL_BONUS;
        hud();
        if (bellClose.real || feed.mode === 'mock') ledgers.push(bellClose.seq);
        ctx.sfx('pickup');
        svg.querySelector('.pop')!.innerHTML = `<rect x="-112" y="-22" width="224" height="40" rx="20"/><text y="6" text-anchor="middle">#${bellClose.seq.toLocaleString('en-US')} +${BELL_BONUS}</text>`;
        say(`Caught ledger #${bellClose.seq.toLocaleString('en-US')}, ${Math.round(now - bellClose.at)} ms after it closed.`);
      } else say('Too late for this ledger.');
    }

    // Pointer: tap-tap or drag from one tower to another.
    let drag: { from: number; id: number } | null = null;
    const towerOf = (x: number, y: number) => {
      const t = document.elementFromPoint(x, y)?.closest<SVGGElement>('.tower');
      return t ? Number(t.dataset.tower) : null;
    };
    f.stage.addEventListener('pointerdown', e => {
      if (phase === 'bell') { ring(); return; }
      if (phase !== 'build' || e.button !== 0) return;
      const v = towerOf(e.clientX, e.clientY);
      if (v === null) { if (source !== null) { source = null; draw(); say(verdict(check(round, slices))); } return; }
      drag = { from: v, id: e.pointerId };
      f.stage.setPointerCapture(e.pointerId);
    }, { signal });
    f.stage.addEventListener('pointermove', e => {
      const v = towerOf(e.clientX, e.clientY);
      if (v !== hover) { hover = v; if (phase === 'build') ghost(); }
      if (drag && v !== null && v !== drag.from && source !== drag.from) { source = drag.from; draw(); }
    }, { signal });
    f.stage.addEventListener('pointerup', e => {
      if (!drag || drag.id !== e.pointerId) return;
      const v = towerOf(e.clientX, e.clientY);
      const from = drag.from;
      drag = null;
      if (v === null) return;
      if (v !== from && source === from) toggle(from, v);
      else choose(v);
    }, { signal });
    f.stage.addEventListener('pointercancel', () => { drag = null; }, { signal });

    f.controls.addEventListener('click', e => {
      const btn = (e.target as Element).closest('button');
      if (!btn) return;
      if (btn.classList.contains('ring')) ring();
      if (btn.classList.contains('retry')) {
        if (!index && lives === 3) started = performance.now();
        svg.classList.remove('forking');
        start();
      }
    }, { signal });

    keys(signal, e => {
      if (e.key === ' ' && phase === 'bell') { ring(); return true; }
      if (phase === 'lost' && e.key === 'Enter' && !(e.target as Element)?.closest?.('button')) { f.get('.retry').click(); return true; }
      if (phase !== 'build' || e.repeat) return;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { focus = (focus + 1) % n(); hover = null; draw(); return true; }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { focus = (focus + n() - 1) % n(); hover = null; draw(); return true; }
      if (e.key === 'Enter' && !(e.target as Element)?.closest?.('button')) { choose(focus); return true; }
      if (e.key === 'Escape' && source !== null) { source = null; draw(); return true; }
      if ((e.key === 'Delete' || e.key === 'Backspace') && source !== null && focus !== source) {
        if (built.has(`${source}>${focus}`)) toggle(source, focus);
        return true;
      }
    });
    start();
    void howTo(f.root, howSteps['yeter-cogunluk'], signal).then(() => {
      if (signal.aborted) return;
      intro = false;
      started = performance.now();   // board times count play, not reading How to play
      begin();
    });
  });
}
