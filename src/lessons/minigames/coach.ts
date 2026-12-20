// Shared teaching layer for every mini-game (any template may use it):
//  - howTo(): one "How to play" screen before round 1, three animated steps.
//  - Coach: a one-line hint above the controls when the player is stuck
//    (10 s without a move) or right after a wrong move. Never a card.
import './coach.css';

export interface Step { art: string; text: string }

/** Shows the three steps over the game; resolves on Start (click, Enter or Space). */
export function howTo(game: HTMLElement, steps: Step[], signal: AbortSignal): Promise<void> {
  return new Promise(done => {
    const box = document.createElement('div');
    box.className = 'how-to';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-label', 'How to play');
    box.innerHTML = `<div class="how-panel">
      <h2>How to play</h2>
      <ol>${steps.map((s, i) => `<li><div class="how-art" aria-hidden="true">${s.art}</div>
        <p><b>${i + 1}</b>${s.text}</p></li>`).join('')}</ol>
      <button class="primary how-start">Start</button></div>`;
    game.append(box);
    game.classList.add('intro');
    // Phones: the panel starts under the game's title and task, as long as Start still fits on screen.
    if (matchMedia('(max-width: 640px)').matches) {
      const head = game.closest('main')?.querySelector('header')?.getBoundingClientRect();
      const panel = box.querySelector<HTMLElement>('.how-panel')!.getBoundingClientRect();
      const top = box.getBoundingClientRect().top;
      if (head && head.height) {
        const below = head.bottom - top + 10, room = box.clientHeight - panel.height - 12;
        box.style.paddingTop = Math.max(Math.min(below, room), 12) + 'px';
      }
    }
    const start = box.querySelector<HTMLButtonElement>('.how-start')!;
    start.focus({ preventScroll: true });
    const close = () => {
      box.remove();
      game.classList.remove('intro');
      done();
    };
    start.addEventListener('click', close, { once: true, signal });
    signal.addEventListener('abort', close, { once: true });
  });
}

const bulb = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3Z"/></svg>`;

export class Coach {
  private el: HTMLElement;
  private timer = 0;
  private live = false;

  /** `idle` returns the hint for the current situation, or null for none. */
  constructor(station: HTMLElement, private signal: AbortSignal, private idle: () => string | null, private ms = 10_000) {
    this.el = document.createElement('div');
    this.el.className = 'coach-hint';
    this.el.setAttribute('role', 'status');
    station.append(this.el);
    signal.addEventListener('abort', () => clearTimeout(this.timer), { once: true });
  }

  /** Start listening for a stuck player (call when a round begins). */
  start() { this.live = true; this.poke(); }

  /** The player acted: hide the hint and restart the idle clock. */
  poke() {
    this.hide();
    clearTimeout(this.timer);
    if (!this.live || this.signal.aborted) return;
    this.timer = window.setTimeout(() => {
      const text = this.idle();
      if (text) this.show(text);
    }, this.ms);
  }

  /** A wrong move: show why at once; it stays until the next move. */
  say(text: string) {
    clearTimeout(this.timer);
    this.show(text);
    if (this.live) this.timer = window.setTimeout(() => this.poke(), this.ms);
  }

  /** Round over (win, loss, intro): no hints until start() again. */
  stop() { this.live = false; clearTimeout(this.timer); this.hide(); }

  private show(text: string) {
    this.el.innerHTML = `${bulb}<span></span>`;
    this.el.querySelector('span')!.textContent = text;
    this.el.classList.add('on');
  }
  private hide() { this.el.classList.remove('on'); }
}
