import type { Chain, PlanetId, Score, TxResult } from '../chain/types';
import { ChainError } from '../chain/types';
import { BOARD, LESSON_META } from './chapters';
import type { LessonId, Progress } from './types';
import { ensureFunded } from '../lessons/actions';
import { MIN_BOARD_MS } from './progress';
import './screens.css';

export interface DojoContext {
  p: Progress;
  persist: () => void;
  getChain: () => Promise<Chain>;
  mock: boolean;
  signal: AbortSignal;
  tap: () => void;
  win: () => void;
}

const boards = Object.entries(BOARD) as [LessonId, PlanetId][];
const time = (ms: number) => `${(ms / 1000).toFixed(1)} s`;
const shortKey = (k: string) => `${k.slice(0, 4)}…${k.slice(-4)}`;

const failText: Partial<Record<string, string>> = {
  network: 'The scoreboard is out of reach. Check your connection and try again.',
  insufficient: 'Your account needs a few lumens for the fee. Play Fuel & Reserve first.',
  contract: 'The scorekeeper missed your time. Try again.',
};

/** Five Soroban boards, one per Chapter 1 lesson with a chain action. */
export function renderDojo(el: HTMLElement, ctx: DojoContext) {
  const { p, signal } = ctx;
  // Only plausible play times count; anything under MIN_BOARD_MS is never sent.
  const bestOf = (id: LessonId) => { const ms = p.bestMs[id]; return ms !== undefined && ms >= MIN_BOARD_MS ? ms : undefined; };
  let tab = boards.find(([id]) => bestOf(id) !== undefined)?.[1] ?? boards[0][1];
  let status = '';
  // One Soroban submit at a time: two from one account collide on the sequence number.
  let sending: PlanetId | null = null;
  const box = document.createElement('section');
  box.className = 'sheet panel dojo';
  box.setAttribute('aria-labelledby', 'dojo-title');
  box.innerHTML = `<div class="eyebrow">${ctx.mock ? 'Mock' : 'Testnet'} · Soroban contract</div><h1 id="dojo-title">Dojo</h1>
    <p>Best lesson times, kept by a smart contract on Stellar. Send yours when you beat it.</p>
    <div class="tabs" role="tablist" aria-label="Boards"></div>
    <ol class="board-list" aria-live="polite"></ol>
    <div class="mine"></div>`;
  el.append(box);
  const list = box.querySelector('.board-list')!;

  function tabs() {
    box.querySelector('.tabs')!.innerHTML = boards.map(([id, planet]) =>
      `<button role="tab" data-board="${planet}" aria-selected="${planet === tab}">${LESSON_META[id].title}</button>`).join('');
  }

  const lessonOf = (planet: PlanetId) => boards.find(([, b]) => b === planet)![0];

  function mine() {
    const best = bestOf(lessonOf(tab));
    const sent = p.submitted[tab];
    const better = best !== undefined && (sent === undefined || best < sent);
    box.querySelector('.mine')!.innerHTML = `<div>Your best <b>${best === undefined ? 'none yet' : time(best)}</b>
        · On the board <b>${sent === undefined ? 'nothing' : time(sent)}</b></div>
      ${better ? `<button class="primary submit" ${sending ? 'disabled' : ''}>${sending === tab ? 'Sending…' : 'Submit best'}</button>` : ''}
      ${status ? `<p class="status" role="status">${status}</p>` : best === undefined ? `<p class="status">Finish ${LESSON_META[lessonOf(tab)].title} to post a time.</p>` : ''}`;
  }

  async function load() {
    const planet = tab;
    list.innerHTML = Array.from({ length: 5 }, () => '<li class="skeleton" aria-hidden="true"></li>').join('');
    let rows: Score[];
    let me: string | null = null;
    try {
      const chain = await ctx.getChain();
      me = chain.publicKey();
      rows = await chain.topScores(planet);
    } catch {
      if (signal.aborted || planet !== tab) return;
      list.innerHTML = '<li class="empty">The scoreboard is out of reach. <button class="retry">Try again</button></li>';
      return;
    }
    if (signal.aborted || planet !== tab) return;
    list.innerHTML = rows.length ? rows.slice(0, 10).map((s, i) => `<li class="${s.player === me ? 'me' : ''}">
        <span class="rank">${i + 1}</span><span class="who">${s.player === me ? 'You' : shortKey(s.player)}</span><span class="ms">${time(s.ms)}</span></li>`).join('')
      : '<li class="empty">No times yet. Be the first.</li>';
  }

  async function submit() {
    if (sending) return;
    const planet = tab, best = bestOf(lessonOf(planet));
    if (best === undefined) return;
    sending = planet;
    mine();
    let text: string;
    try {
      const chain = await ctx.getChain();
      await ensureFunded(chain);
      const tx: TxResult = await chain.submitScore(planet, best);
      if (signal.aborted) return;
      p.submitted[planet] = Math.min(p.submitted[planet] ?? Infinity, best);
      ctx.persist();
      ctx.win();
      text = `Sent. <a href="${tx.explorerUrl}" target="_blank" rel="noopener noreferrer">View the transaction ↗</a>`;
    } catch (e) {
      if (signal.aborted) return;
      text = failText[e instanceof ChainError ? e.kind : 'network'] ?? failText.network!;
    } finally {
      sending = null;
    }
    // The player may have moved to another board while this one was sending.
    if (planet === tab) { status = text; void load(); }
    mine();
  }

  box.addEventListener('click', e => {
    const btn = (e.target as Element).closest('button');
    if (!btn) return;
    ctx.tap();
    if (btn.dataset.board) { tab = btn.dataset.board as PlanetId; status = ''; tabs(); mine(); void load(); }
    if (btn.classList.contains('submit')) void submit();
    if (btn.classList.contains('retry')) void load();
  });
  box.querySelector('.tabs')!.addEventListener('keydown', e => {
    const k = (e as KeyboardEvent).key;
    if (k !== 'ArrowRight' && k !== 'ArrowLeft') return;
    const i = boards.findIndex(([, b]) => b === tab);
    const next = boards[(i + (k === 'ArrowRight' ? 1 : boards.length - 1)) % boards.length][1];
    box.querySelector<HTMLButtonElement>(`[data-board=${next}]`)!.click();
    box.querySelector<HTMLButtonElement>(`[data-board=${next}]`)!.focus();
  });
  tabs();
  mine();
  void load();
}
