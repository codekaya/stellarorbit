import { ChainError, type Chain, type ChainErrorKind, type TxResult } from '../chain/types';
import { award, starsFor } from '../game/progress';
import type { Lesson, MinigameResult, Progress, Resume } from '../game/types';
import type { World } from '../world/api';
import type { GameContext } from './minigames/donen-yol';
import { games } from './minigames';
import { chainAction } from './actions';
import { proofCard } from './proof';
import { boardNote, giftShare } from './gift-share';
import { shareButton, shareText } from './share';
import './lesson.css';

export function begin(p: Progress, lesson: Lesson, direct = false): Resume {
  if (p.resume?.lesson !== lesson.id || direct) {
    p.resume = { lesson: lesson.id, step: direct ? 'minigame' : 'dialogue' };
  }
  return p.resume;
}

export function gameOver(r: Resume, lesson: Lesson, result: MinigameResult) {
  if (r.step !== 'minigame' || !result.won) return;
  r.result = result;
  r.step = lesson.chainAction ? 'chain' : 'proof';
}

type Action = () => Promise<TxResult | void>;
const running = new WeakMap<Resume, Promise<void>>();

// Keep work tied to its attempt when the player leaves and returns mid-action.
export async function runAction(p: Progress, r: Resume, action: Action, save: () => void) {
  if (r.step !== 'chain' || !r.result?.won) return;
  if (running.has(r)) return running.get(r);
  const work = (async () => {
    const tx = r.tx ?? await action();
    if (tx) {
      r.tx = tx;
      p.txs[r.lesson] = tx;
    }
    r.step = 'proof';
    save();
  })();
  running.set(r, work);
  try { await work; } finally { running.delete(r); }
}

const pendingText: Partial<Record<NonNullable<Lesson['chainAction']>, string>> = {
  ensureAccount: 'Preparing your keys…',
  fundWithFriendbot: 'Friendbot is filling your pocket…',
  addTrustline: 'Opening a trustline…',
};

const errors: Record<ChainErrorKind, string> = {
  network: 'The gate is out of reach. Check your connection and allow browser storage.',
  friendbot: 'The fountain needs a moment to refill.',
  insufficient: 'There are too few lumens in your pocket.',
  no_path: 'The bridge moved. Try another crossing.',
  gift_invalid: 'The seal on this parcel is broken.',
  gift_claimed: 'This parcel has already been opened.',
  contract: 'The scorekeeper missed your time. Try again.',
};

interface RunnerContext extends Omit<GameContext,'chain'> {
  getChain: () => Promise<Chain>;
  mock: boolean;
  save: () => void;
  back: () => void;
  world: World;
  direct: boolean;
}

export function runLesson(el: HTMLElement, p: Progress, lesson: Lesson, ctx: RunnerContext) {
  const { world, signal, save, back } = ctx;
  const r = begin(p, lesson, ctx.direct);
  let line = 0;
  let chain: Chain;
  let pending = false;
  const quiz = lesson.quiz;
  const button = (text: string, action: () => void, primary = true) => {
    const b = document.createElement('button');
    if (primary) b.className = 'primary';
    b.textContent = text;
    b.onclick = action;
    return b;
  };
  function card(kicker: string, title: string) {
    const box = document.createElement('section');
    box.className = 'lesson-card panel';
    box.innerHTML = `<div class="eyebrow">${kicker}</div><h1>${title}</h1>`;
    el.replaceChildren(box);
    return box;
  }
  const next = (step: Resume['step']) => { r.step = step; void render(); };

  function retry(error: unknown) {
    const box = card('Journey paused', 'The gate is closed');
    const message = document.createElement('p');
    message.textContent = errors[error instanceof ChainError ? error.kind : 'network'];
    box.append(message, button('Retry', () => void render()), button('Back to map', back, false));
  }

  async function render() {
    if (signal.aborted || pending) return;
    save();
    world.setPaused(r.step === 'minigame' || r.step === 'chain');
    el.dataset.step = r.step;
    if (r.step === 'dialogue') {
      const box = card(`${lesson.npc.name} · ${line+1} / ${lesson.dialogue.length}`, lesson.title);
      box.insertAdjacentHTML('beforeend', `<blockquote>“${lesson.dialogue[line]}”</blockquote>`);
      const last = line === lesson.dialogue.length-1;
      box.append(button(last ? 'Start puzzle' : 'Next', () => {
        if (last) next('minigame');
        else { line++; void render(); }
      }));
      if (line) box.append(button('Previous', () => { line--; void render(); }, false));
      return;
    }
    if (r.step === 'minigame' || r.step === 'chain' || r.step === 'proof') {
      pending = true;
      if (!chain) card(lesson.title, 'Opening the gate…');
      try {
        chain ??= await ctx.getChain();
        if (signal.aborted) return;
        if (r.step === 'minigame') {
          const load = games[lesson.minigame.id];
          if (!load) throw new Error('Unknown game ' + lesson.minigame.id);
          const { mount } = await load();
          if (signal.aborted) return;
          let hooked = false;
          const onWinHook = ctx.onWinHook && ((win: () => void) => ctx.onWinHook!(() => { hooked = true; win(); }));
          const result = await mount(el, lesson.minigame, { ...ctx, chain, title: lesson.title, onWinHook });
          // A test-hook win is marked so its time never reaches a leaderboard.
          if (hooked) Object.assign(result, { hooked: true });
          if (signal.aborted) return;
          gameOver(r, lesson, result);
          save();
        }
        if (r.step === 'chain') {
          el.dataset.step = 'chain';
          const text = pendingText[lesson.chainAction!] ?? 'Writing to the ledger…';
          // Over a finished game the scene keeps animating behind a small card;
          // after a reload or Retry one card replaces whatever was shown.
          if (el.querySelector(':scope > .path-game')) {
            el.querySelector(':scope > .pending')?.remove();
            const wait = document.createElement('div');
            wait.className = 'pending panel';
            wait.setAttribute('role','status');
            wait.textContent = text;
            el.append(wait);
          } else {
            card(lesson.title, text).setAttribute('role', 'status');
          }
          const action = chainAction(lesson.chainAction!);
          await runAction(p, r, () => action(chain, r.result!, p), save);
          if (signal.aborted) return;
        }
        if (r.step === 'proof') {
          world.setPaused(false);
          el.dataset.step = r.step;
          if (lesson.chainAction === 'ensureAccount' && !chain.publicKey()) {
            r.step = 'chain';
            save();
            throw new ChainError('network', 'No browser key');
          }
          const box = card('', '');
          proofCard(box, lesson, r, chain, ctx.mock);
          if (lesson.chainAction === 'createGift') giftShare(box, p.giftLink, ctx.mock);
          if (lesson.chainAction === 'submitScore') boardNote(box, p);
          box.append(button('Take quiz', () => next('quiz')));
        }
      } catch (error) {
        if (!signal.aborted) { world.setPaused(false); retry(error); }
      } finally { pending = false; }
      return;
    }
    if (r.step === 'quiz') {
      const box = card('Quick question', quiz.q);
      if (r.quizFirstTry === undefined) {
        const options = document.createElement('div');
        options.className = 'quiz-options';
        quiz.options.forEach((text, i) => options.append(button(text, () => {
          r.quizFirstTry = i === quiz.answer;
          void render();
        }, false)));
        box.append(options);
      } else {
        box.insertAdjacentHTML('beforeend', `<p><b>${r.quizFirstTry ? 'Correct:' : 'Answer:'} ${quiz.options[quiz.answer]}</b></p><p>${quiz.why}</p>`);
        box.append(button('See stars', () => { award(p, lesson); void render(); }));
      }
      return;
    }
    const stars = starsFor(lesson,r);
    const box = card('Lesson complete', lesson.title);
    box.insertAdjacentHTML('beforeend', `<div class="stars" aria-label="${stars} stars">${'★'.repeat(stars)}<span>${'☆'.repeat(3-stars)}</span></div>
      <p>${r.result!.score} pts · ${(r.result!.ms/1000).toFixed(1)} s</p>
      <p>One star for finishing, one for a first-try answer and one for ${lesson.minigame.goodScore} points.</p>`);
    const done = () => { p.resume = null; save(); };
    box.append(button('Back to map', () => { done(); back(); }),
      button('Play again', () => { done(); focus.disconnect(); runLesson(el,p,lesson,{...ctx, direct:false}); }, false),
      // Claims a real transaction only when one was written on testnet.
      shareButton(shareText(lesson, !!r.tx && !ctx.mock)));
    world.celebrate('star');
  }

  // Keyboard players land on the card's main action after every step.
  const focus = new MutationObserver(() => {
    const main = el.querySelector<HTMLButtonElement>(':scope > .lesson-card button.primary');
    if (main && !el.contains(document.activeElement)) main.focus({ preventScroll: true });
  });
  focus.observe(el, { childList: true });
  signal.addEventListener('abort', () => focus.disconnect(), { once: true });
  el.className = 'lesson';
  void render();
}
