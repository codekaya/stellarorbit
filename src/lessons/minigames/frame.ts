// Shared frame for the Chapter 1 games: header, status line, panel and timing.
import './path.css';
import './frame.css';

export const heart = '<svg width="19" height="18" viewBox="0 0 20 18" aria-hidden="true"><path d="M10 17C5 13 1 10 1 5.5C1 .4 7-1 10 3.5C13-1 19 .4 19 5.5C19 10 15 13 10 17"/></svg>';

export interface Frame {
  root: HTMLElement;
  stage: HTMLElement;
  controls: HTMLElement;
  get<T extends Element = HTMLElement>(selector: string): T;
  prompt(text: string): void;
  hud(round: number, rounds: number, lives: number, score: number): void;
}

export function frame(el: HTMLElement, title: string, kind: string): Frame {
  el.innerHTML = `<section class="path-game ${kind}">
    <header><h1 style="--chars:${title.length}">${title}</h1><p class="prompt" aria-live="polite"></p>
      <div class="status"><span class="round"></span><span class="lives"></span><span class="points"></span></div>
    </header>
    <div class="stage"></div>
    <div class="station"><div class="controls"></div></div>
  </section>`;
  const get = <T extends Element = HTMLElement>(selector: string) => el.querySelector<T>(selector)!;
  return {
    root: get('.path-game'), stage: get('.stage'), controls: get('.controls'), get,
    prompt: text => { get('.prompt').textContent = text; },
    hud(round, rounds, lives, score) {
      get('.round').textContent = `Round ${round} / ${rounds}`;
      get('.points').textContent = `${score} pts`;
      const l = get('.lives');
      l.innerHTML = heart.repeat(lives) + `<span>${heart.repeat(3 - lives)}</span>`;
      l.setAttribute('aria-label', `${lives} lives`);
    },
  };
}

export function animator(signal: AbortSignal, reduced: boolean) {
  return (ms: number, draw: (t: number) => void) => new Promise<void>(done => {
    const begin = performance.now();
    function step(time: number) {
      if (signal.aborted) return done();
      const t = reduced ? 1 : Math.min(1, Math.max(0, (time - begin) / ms));
      draw(t);
      if (t === 1) done();
      else requestAnimationFrame(step);
    }
    step(begin);
  });
}

export const wait = (signal: AbortSignal, ms: number) => new Promise<void>(done => {
  const id = setTimeout(done, ms);
  signal.addEventListener('abort', () => { clearTimeout(id); done(); }, { once: true });
});

/** Keyboard handler that ignores modified keys and typing in the nav bar. */
export function keys(signal: AbortSignal, handle: (e: KeyboardEvent) => boolean | void) {
  window.addEventListener('keydown', e => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if ((e.target as Element)?.closest?.('nav')) return;
    if (handle(e)) e.preventDefault();
  }, { signal });
}
