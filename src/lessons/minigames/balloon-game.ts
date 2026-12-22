import { flight, step, STEP, drop } from './balloon';
import { artwork } from './balloon-art';
import { frame, keys } from './frame';
import type { Mount } from './index';
import './balloon.css';

export const mount: Mount = (el, game, ctx) => new Promise(resolve => {
  const controller = new AbortController();
  const { signal } = controller;
  const ui = frame(el, ctx.title ?? 'Fuel & Reserve', 'balloon-game');
  ui.stage.innerHTML = `<canvas aria-label="Hold to rise, release to descend. Tap a crate to drop it or press D."></canvas>
    <div class="flight-tip" role="status"></div>`;
  const canvas = ui.get<HTMLCanvasElement>('canvas');
  const tip = ui.get('.flight-tip'), points = ui.get('.points');
  const art = artwork(canvas,ctx.reduced);
  let f = flight(1), previous = 0, last = 0, debt = 0, raf = 0;
  let pointer: number | undefined;
  const pressed = new Set<string>();
  const observer = new ResizeObserver(() => { art.resize(); paint(); });
  observer.observe(canvas);
  const started = performance.now();
  function finish(won: boolean, score = previous + f.points) {
    if (signal.aborted) return;
    controller.abort();
    observer.disconnect();
    cancelAnimationFrame(raf);
    resolve({ won, score, ms: Math.round(performance.now()-started) });
  }
  ctx.signal.addEventListener('abort', () => finish(false), { once: true, signal });
  ctx.onWinHook?.(() => finish(true, game.goodScore));

  function paint() {
    const { left, top } = art.draw(f);
    if (tip.textContent !== f.caption) tip.textContent = f.caption;
    if (f.caption) tip.style.transform = `translate(${left}px,${top}px) translateY(-50%)`;
    const score = `${previous + f.points} pts`;
    if (points.textContent !== score) points.textContent = score;
  }
  function begin() {
    ui.get('.round').textContent = f.level === 1 ? '1 / 2   First flight' : '2 / 2   Pack light';
    ui.controls.replaceChildren();
    last = performance.now();
    debt = 0;
    art.resize();
    paint();
    raf = requestAnimationFrame(tick);
  }
  function clear() {
    pointer = undefined;
    pressed.clear();
  }
  function tick(now: number) {
    if (signal.aborted || document.hidden) return;
    debt += Math.max(0,Math.min(.2, (now-last)/1000));
    last = now;
    const score = f.points, crates = f.cargo.length, landing = f.landing, returning = f.returning;
    while (debt >= STEP) {
      step(f,pointer !== undefined || pressed.size > 0,ctx.reduced);
      debt -= STEP;
    }
    if (!landing && f.landing) ctx.sfx('win');
    else if (!returning && f.returning) ctx.sfx('turn');
    else if (crates < f.cargo.length || score < f.points) ctx.sfx('pickup');
    paint();
    if (!f.done) {
      raf = requestAnimationFrame(tick);
      return;
    }
    clear();
    const learned = f.level === 1
      ? 'Fees enlarged for play. Real minimum: 0.00001 XLM per operation.'
      : 'Removing a trustline frees 0.5 XLM of reserve.';
    ui.controls.innerHTML = `<p role="status">${learned}</p><button class="primary">Continue</button>`;
    const button = ui.get<HTMLButtonElement>('.controls button');
    button.focus({ preventScroll: true });
    button.addEventListener('click', () => {
      if (f.level === 2) return finish(true);
      previous = f.points;
      f = flight(2);
      begin();
    }, { once: true, signal });
  }
  canvas.addEventListener('pointerdown', e => {
    if (e.button !== 0 || f.done || f.landing || f.returning) return;
    e.preventDefault();
    const index = art.hit(f,e.offsetX,e.offsetY);
    if (index >= 0) { drop(f,index); ctx.sfx('turn'); return; }
    if (pointer !== undefined) return;
    canvas.setPointerCapture(e.pointerId);
    pointer = e.pointerId;
  }, { signal });
  function release(e: PointerEvent) {
    if (e.pointerId === pointer) pointer = undefined;
  }
  canvas.addEventListener('lostpointercapture',release,{ signal });
  canvas.addEventListener('pointerup',release,{ signal });
  canvas.addEventListener('pointercancel',release,{ signal });
  canvas.addEventListener('contextmenu', e => e.preventDefault(),{ signal });
  keys(signal,e => {
    if (f.done) return;
    if (e.code === 'Space' || e.code === 'ArrowUp') {
      if (!e.repeat) pressed.add(e.code);
      return true;
    }
    if (e.code === 'KeyD' && !e.repeat && f.cargo.length) {
      drop(f); ctx.sfx('turn'); return true;
    }
  });
  window.addEventListener('keyup', e => pressed.delete(e.code), { signal });
  window.addEventListener('blur', clear, { signal });
  document.addEventListener('visibilitychange', () => {
    clear();
    cancelAnimationFrame(raf);
    if (!document.hidden && !f.done) {
      last = performance.now();
      raf = requestAnimationFrame(tick);
    }
  }, { signal });
  begin();
});
