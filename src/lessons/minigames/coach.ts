// How-to card before round 1 and a one-line contextual hint when the player stalls.
// Same pattern as the shared component planned on w2-lessons; unify on merge.
import './coach.css';

export interface Step { art: string; text: string }

/** Three small visual steps shown in the control station before round 1. Resolves on Start. */
export function howTo(controls: HTMLElement, title: string, steps: [Step, Step, Step], signal: AbortSignal) {
  controls.innerHTML = `<div class="howto" role="group" aria-label="How to play">
    <h2>${title}</h2>
    <ol>${steps.map((s, i) => `<li><svg viewBox="-30 -30 60 60" aria-hidden="true">${s.art}</svg>
      <span><b>${i + 1}</b>${s.text}</span></li>`).join('')}</ol>
    <button class="primary start">Start <span aria-hidden="true">→</span></button>
  </div>`;
  const start = controls.querySelector<HTMLButtonElement>('.start')!;
  start.focus({ preventScroll: true });
  return new Promise<void>(done => {
    const go = () => { window.removeEventListener('keydown', key); done(); };
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Enter' && !(e.target as Element)?.closest?.('nav')) { e.preventDefault(); go(); }
    };
    start.addEventListener('click', go, { once: true });
    window.addEventListener('keydown', key);
    signal.addEventListener('abort', () => window.removeEventListener('keydown', key), { once: true });
  });
}

/**
 * Shows `hint()` after 10 s without a move, or at once after a wrong move.
 * Call `poke()` on every player action and `hide()` when a round ends.
 */
export function coach(host: HTMLElement, signal: AbortSignal, hint: () => string | null, idleMs = 10_000) {
  const bubble = document.createElement('p');
  bubble.className = 'hint';
  bubble.setAttribute('role', 'status');
  bubble.hidden = true;
  host.prepend(bubble);
  let timer = 0;
  const show = (text: string | null) => {
    if (!text || signal.aborted) return;
    bubble.textContent = text;
    bubble.hidden = false;
  };
  const arm = () => { clearTimeout(timer); timer = window.setTimeout(() => show(hint()), idleMs); };
  signal.addEventListener('abort', () => clearTimeout(timer), { once: true });
  return {
    poke() { bubble.hidden = true; arm(); },
    wrong(text?: string) { arm(); show(text ?? hint()); },
    hide() { clearTimeout(timer); bubble.hidden = true; },
    start() { bubble.hidden = true; arm(); },
  };
}
