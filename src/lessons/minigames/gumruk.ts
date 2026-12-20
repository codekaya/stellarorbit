import { howSteps } from './how-steps';
import type { AssetOption } from '../../chain/types';
import type { Minigame, MinigameResult } from '../../game/types';
import { Coach, howTo } from './coach';
import { chunks, correct, points, rounds as build, short, type Round, type Ship } from './customs';
import { harbor, ship as shipArt } from './customs-art';
import type { GameContext } from './donen-yol';
import { frame, keys, wait } from './frame';
import './customs.css';

const flags = ['#5fa596', '#ef8f7c', '#a99ad3', '#f2b36b', '#7fa8d6', '#d98aa0'];
const SWIPE = 80;

export function mount(el: HTMLElement, game: Minigame, ctx: GameContext): Promise<MinigameResult> {
  if (game.variant !== 'base' || game.rounds !== 3 || Object.keys(game.params).length)
    throw new Error('Unsupported Customs configuration');
  return new Promise(resolve => {
    const controller = new AbortController();
    const { signal } = controller;
    ctx.signal.addEventListener('abort', () => finish(false), { once: true, signal });
    const f = frame(el, ctx.title ?? 'Check the Issuer', 'customs-game');
    let started = performance.now(), shipAt = started;
    let score = 0, lives = 3, index = 0, at = 0, right = 0;
    let real: AssetOption | undefined, all: Round[] = [], round: Round;
    let phase: 'loading' | 'intro' | 'check' | 'moving' | 'lost' | 'done' = 'loading';
    let intro = true, zoom = false, timer = 0;

    function finish(won: boolean) {
      if (signal.aborted) return;
      controller.abort();
      clearInterval(timer);
      resolve({ won, score, ms: Math.round(performance.now() - started), choice: won ? real : undefined });
    }

    const hud = () => f.hud(index + 1, 3, lives, score);
    const ship = (): Ship => round.ships[at];

    f.stage.innerHTML = `<div class="port">${harbor()}<div class="desk">
      <section class="board panel" aria-label="Reference board"><h3>Reference board</h3><div class="rows"></div></section>
      <section class="manifest panel" aria-live="polite"><div class="clock-bar"><i></i></div><h3></h3><div class="rows"></div></section>
    </div></div>`;
    f.controls.innerHTML = `<div class="readout"><span class="ship-count"></span><span class="right-count"></span><span class="time"></span></div>
      <div class="verdict">
        <button class="reject" aria-label="Reject, left arrow"><span aria-hidden="true">←</span> Reject</button>
        <button class="inspect" aria-label="Magnify the issuer, key I"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="6"/><path d="M15 15L21 21"/></svg> Inspect</button>
        <button class="primary accept" aria-label="Accept, right arrow">Accept <span aria-hidden="true">→</span></button>
      </div>`;
    f.prompt('Ships are on the horizon…');
    const card = f.get('.manifest');
    const coach = new Coach(f.get('.station'), signal, stuck);

    function stuck(): string | null {
      if (phase !== 'check') return null;
      const s = ship();
      if (index === 2 && !zoom) return 'The short key looks right. Press I (or Inspect) and compare the middle groups with the board.';
      if (index === 1) return 'Read the domain letter by letter: a dash for a dot, a zero for an o, "gitbub" for "github".';
      return s.domain === real!.homeDomain ? 'Domain and issuer match the board? Then Accept.' : 'Does the home domain match the board exactly? If not, Reject.';
    }

    function board() {
      f.get('.board .rows').innerHTML = `<div><dt>Token</dt><dd>USDC · ${real!.label}</dd></div>
        <div><dt>Issuer</dt><dd class="mono">${chunks(real!.issuer)}</dd></div>
        <div><dt>Home domain</dt><dd class="mono">${real!.homeDomain}</dd></div>`;
    }

    function manifest() {
      const s = ship();
      f.get('.manifest h3').textContent = `Manifest · ship ${at + 1} of ${round.ships.length}`;
      const issuer = zoom ? `<dd class="mono zoom">${chunks(s.issuer)}</dd>` : `<dd class="mono"><button class="field" data-zoom>${short(s.issuer)} <small>tap to magnify</small></button></dd>`;
      const toml = zoom ? chunks(s.tomlIssuer) : short(s.tomlIssuer);
      f.get('.manifest .rows').innerHTML = `<div><dt>Code</dt><dd>${s.code}</dd></div>
        <div><dt>Issuer</dt>${issuer}</div>
        <div><dt>Home domain</dt><dd class="mono">${s.domain}</dd></div>
        <div class="toml"><dt>${s.domain}/.well-known/stellar.toml</dt>
          <dd><pre>[[CURRENCIES]]\ncode = "USDC"\nissuer = "<span class="${zoom ? 'zoom' : ''}">${toml}</span>"</pre></dd></div>`;
    }

    function readout() {
      f.get('.ship-count').innerHTML = `Ship <b>${at + 1}</b> / ${round.ships.length}`;
      f.get('.right-count').innerHTML = `Right calls <b>${right}</b>`;
      const limit = round.limits?.[at];
      f.get('.time').innerHTML = limit && phase === 'check' ? `Time <b>${Math.max(0, Math.ceil((limit - (performance.now() - shipAt)) / 1000))}</b> s` : '';
    }

    function setButtons(on: boolean) {
      f.root.querySelectorAll<HTMLButtonElement>('.verdict button').forEach(b => { b.disabled = !on; });
    }

    async function startRound() {
      round = all[index];
      at = 0;
      hud();
      f.prompt(round.goal);
      await arrive();
    }

    async function arrive() {
      phase = 'moving';
      zoom = false;
      setButtons(false);
      card.classList.remove('gone-left', 'gone-right', 'shake');
      card.style.translate = '';
      const slot = f.stage.querySelector('.ship-slot')!;
      slot.innerHTML = shipArt(flags[(index * 7 + at) % flags.length]);
      slot.classList.remove('leave-dock', 'leave-sea');
      slot.classList.add('arrive');
      manifest();
      readout();
      card.classList.add('fresh');
      await wait(signal, ctx.reduced ? 0 : 420);
      if (signal.aborted) return;
      card.classList.remove('fresh');
      slot.classList.remove('arrive');
      phase = intro ? 'intro' : 'check';
      shipAt = performance.now();
      card.querySelector<HTMLElement>('.clock-bar i')!.style.scale = '';   // full again, also after a restart
      setButtons(!intro);
      if (!intro) coach.start();
    }

    async function decide(accept: boolean, timeout = false) {
      if (phase !== 'check') return;
      phase = 'moving';
      coach.poke();
      setButtons(false);
      const s = ship();
      const ok = !timeout && correct(s, accept);
      const slot = f.stage.querySelector('.ship-slot')!;
      slot.classList.add(accept ? 'leave-dock' : 'leave-sea');
      card.classList.add(accept ? 'gone-right' : 'gone-left');
      if (ok) {
        right++;
        score += points(performance.now() - shipAt);
        ctx.sfx('pickup');
      } else {
        lives--;
        ctx.sfx('loss');
        card.classList.add('shake');
        coach.say(timeout ? 'Too slow: the ship left the queue. That counts as a strike.'
          : s.real ? 'That was the real Orbit Dollar: issuer, domain and stellar.toml all matched the board.' : s.why);
      }
      hud();
      readout();
      if (!lives) { await wait(signal, ctx.reduced ? 1200 : 900); return portClosed(); }
      await wait(signal, ctx.reduced ? (ok ? 500 : 1800) : (ok ? 520 : 1500));
      if (signal.aborted) return;
      at++;
      if (at < round.ships.length) return arrive();
      coach.stop();
      if (index === 2) {
        phase = 'done';
        f.prompt('The real Orbit Dollar is cleared. Next, a trustline to its issuer.');
        await wait(signal, ctx.reduced ? 1200 : 900);
        return finish(true);
      }
      f.prompt(`Round ${index + 1} cleared.`);
      await wait(signal, ctx.reduced ? 1200 : 800);
      if (signal.aborted) return;
      index++;
      void startRound();
    }

    function portClosed() {
      phase = 'lost';
      coach.stop();
      f.prompt('Three strikes. The port closes for the day.');
      const box = document.createElement('div');
      box.className = 'closed';
      box.setAttribute('role', 'alert');
      box.innerHTML = `<h2>Port closed</h2><p>Three wrong calls. A fake let in or a real one turned away both count. Start again from the first ship.</p>
        <button class="primary retry">Restart game</button>`;
      f.controls.append(box);
      f.controls.classList.add('is-closed');
      box.querySelector<HTMLButtonElement>('.retry')!.focus({ preventScroll: true });
    }

    function restart() {
      f.controls.querySelector('.closed')?.remove();
      f.controls.classList.remove('is-closed');
      index = 0; score = 0; lives = 3; right = 0;
      started = performance.now();
      all = build([real!, ...decoys]);
      void startRound();
    }

    function toggleZoom() {
      if (phase !== 'check') return;
      zoom = !zoom;
      coach.poke();
      manifest();
    }

    timer = window.setInterval(() => {
      if (phase !== 'check') return;
      const limit = round.limits?.[at];
      if (!limit) return;
      const left = limit - (performance.now() - shipAt);
      card.querySelector<HTMLElement>('.clock-bar i')!.style.scale = `${Math.max(0, left / limit)} 1`;
      readout();
      if (left <= 0) void decide(false, true);
    }, 100);

    // Swipe the manifest: right accepts, left rejects.
    let swipe: { id: number; x: number } | null = null;
    card.addEventListener('pointerdown', e => {
      if (phase !== 'check' || (e.target as Element).closest('button')) return;
      swipe = { id: e.pointerId, x: e.clientX };
      card.setPointerCapture(e.pointerId);
    }, { signal });
    card.addEventListener('pointermove', e => {
      if (!swipe || swipe.id !== e.pointerId) return;
      const dx = e.clientX - swipe.x;
      card.style.translate = `${dx}px 0`;
      card.dataset.lean = dx > 30 ? 'accept' : dx < -30 ? 'reject' : '';
    }, { signal });
    const end = (e: PointerEvent) => {
      if (!swipe || swipe.id !== e.pointerId) return;
      const dx = e.clientX - swipe.x;
      swipe = null;
      card.dataset.lean = '';
      if (Math.abs(dx) >= SWIPE) void decide(dx > 0);
      else card.style.translate = '';
    };
    card.addEventListener('pointerup', end, { signal });
    // A cancelled gesture (the page scrolled) never decides: it only puts the card back.
    card.addEventListener('pointercancel', e => {
      if (!swipe || swipe.id !== e.pointerId) return;
      swipe = null;
      card.dataset.lean = '';
      card.style.translate = '';
    }, { signal });
    card.addEventListener('click', e => { if ((e.target as Element).closest('[data-zoom]')) toggleZoom(); }, { signal });

    f.controls.addEventListener('click', e => {
      const btn = (e.target as Element).closest('button');
      if (!btn) return;
      if (btn.classList.contains('accept')) void decide(true);
      if (btn.classList.contains('reject')) void decide(false);
      if (btn.classList.contains('inspect')) toggleZoom();
      if (btn.classList.contains('retry')) restart();
    }, { signal });

    keys(signal, e => {
      if (phase === 'lost' && e.key === 'Enter' && !(e.target as Element)?.closest?.('button')) { restart(); return true; }
      if (phase !== 'check' || e.repeat) return;
      if (e.key === 'ArrowRight') { void decide(true); return true; }
      if (e.key === 'ArrowLeft') { void decide(false); return true; }
      if (e.key === 'i' || e.key === 'I') { toggleZoom(); return true; }
    });

    let decoys: AssetOption[] = [];
    void (async () => {
      const options = await ctx.chain.trustOptions().catch(() => null);
      if (!options) { f.prompt('The harbor is out of reach. Go back to the map and try again.'); return; }
      if (signal.aborted) return;
      real = options.find(o => o.isReal);
      if (!real) throw new Error('No real asset option');
      decoys = options.filter(o => !o.isReal);
      all = build(options);
      // The test hook opens only once the real issuer is known.
      ctx.onWinHook?.(() => { score = 2800; finish(true); });
      board();
      await startRound();
      await howTo(f.root, howSteps.gumruk, signal);
      if (signal.aborted) return;
      intro = false;
      started = performance.now();   // board times count play, not reading How to play
      phase = 'check';
      shipAt = performance.now();
      setButtons(true);
      coach.start();
    })();
  });
}
