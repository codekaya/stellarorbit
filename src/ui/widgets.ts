import type { Sfx } from '../audio/sfx';
import type { TxRunner } from '../game/tx';
import { ERROR_TEXT } from '../game/tx';
import { h, reducedMotion, shortKey, sleep } from './dom';

const STAR_D = 'M12 2.6c.5 0 .9.3 1.1.7l2.3 4.7 5.1.8c1 .1 1.4 1.4.7 2.1l-3.7 3.6.9 5.1c.2 1-.9 1.7-1.8 1.3L12 18.5l-4.6 2.4c-.9.5-2-.3-1.8-1.3l.9-5.1-3.7-3.6c-.7-.7-.3-2 .7-2.1l5.1-.8 2.3-4.7c.2-.4.6-.7 1.1-.7z';

/** Rounded star icon. */
export function starIcon(filled: boolean, cls = ''): SVGSVGElement {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('class', `pstar ${cls}`);
  svg.setAttribute('aria-hidden', 'true');
  const p = document.createElementNS(ns, 'path');
  p.setAttribute('d', STAR_D);
  p.setAttribute('fill', filled ? '#ffc94d' : 'rgba(61,50,86,0.12)');
  svg.append(p);
  if (filled) {
    const hi = document.createElementNS(ns, 'path');
    hi.setAttribute('d', 'M9.4 9.6l1.6-3.2c.2-.4.7-.3.7.1l-.3 3.3c0 .4-.4.6-.8.5l-1-.2c-.3-.1-.4-.3-.2-.5z');
    hi.setAttribute('fill', '#fff3c4');
    svg.append(hi);
  }
  return svg;
}

export function starsRow(n: number, max = 3, cls = ''): HTMLElement {
  const row = h('span', { class: 'mini-stars', 'aria-label': `${n} of ${max} stars`, role: 'img' });
  for (let i = 0; i < max; i++) row.append(starIcon(i < n, cls));
  return row;
}

/**
 * Typewriter speech bubble. Resolves when the player has read every line.
 * Tap / Enter / Space: finish the line, then advance.
 */
export function dialogue(stage: HTMLElement, who: string, lines: string[], sfx: Sfx, pitch = 1): { done: Promise<void>; skip: () => void } {
  const text = h('span');
  const more = h('span', { class: 'more', text: '▼' });
  const bubble = h('div', { class: 'bubble', role: 'status', 'aria-live': 'polite', tabindex: '0' }, h('span', { class: 'who', text: who }), text, more);
  stage.append(bubble);
  let i = 0, shown = 0, full = false, alive = true;
  let resolve: () => void = () => {};
  const done = new Promise<void>((r) => (resolve = r));
  const instant = reducedMotion();

  const finish = () => {
    alive = false;
    bubble.remove();
    removeEventListener('keydown', onKey);
    resolve();
  };
  const typeLine = async () => {
    const line = lines[i];
    shown = 0;
    full = false;
    more.style.visibility = 'hidden';
    if (instant) shown = line.length;
    while (alive && shown < line.length) {
      shown++;
      text.textContent = line.slice(0, shown);
      if (line[shown - 1] !== ' ') sfx.blip(pitch);
      await sleep(/[.,!?]/.test(line[shown - 1]) ? 90 : 24);
    }
    if (!alive) return;
    text.textContent = line;
    full = true;
    more.style.visibility = 'visible';
  };
  const advance = () => {
    if (!alive) return;
    if (!full) {
      shown = lines[i].length;
      return;
    }
    sfx.tap();
    i++;
    if (i >= lines.length) finish();
    else void typeLine();
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      advance();
    }
  };
  bubble.addEventListener('click', advance);
  addEventListener('keydown', onKey);
  void typeLine();
  return { done, skip: () => alive && finish() };
}

/** Modal panel inside a container. Returns the panel and a close(). */
export function overlay(parent: HTMLElement, ...children: (Node | string | null | false)[]): { panel: HTMLElement; close: () => void; root: HTMLElement } {
  const panel = h('div', { class: 'panel', role: 'dialog', 'aria-modal': 'true' }, ...children.filter((c): c is Node | string => !!c));
  const root = h('div', { class: 'overlay' }, panel);
  parent.append(root);
  setTimeout(() => (panel.querySelector<HTMLElement>('button, a, [tabindex]') ?? panel).focus(), 50);
  return { panel, root, close: () => root.remove() };
}

/** 3-2-1-GO in the stage. */
export async function countdown(stage: HTMLElement, sfx: Sfx, fast = false): Promise<void> {
  const el = h('div', { class: 'overlay', style: { background: 'rgba(255,226,214,.25)' } });
  const big = h('div', { class: 'countdown' });
  el.append(big);
  stage.append(el);
  for (const s of ['3', '2', '1']) {
    big.textContent = s;
    big.style.animation = 'none';
    void big.offsetWidth;
    big.style.animation = 'popIn .35s cubic-bezier(.3,.7,.4,1.5)';
    sfx.rune(0);
    await sleep(fast ? 30 : 520);
  }
  big.textContent = 'GO!';
  sfx.rune(2);
  await sleep(fast ? 30 : 380);
  el.remove();
}

/** The ledger status strip shown while a transaction is in flight. */
export function txBar(stage: HTMLElement, runner: TxRunner, pending: string, done: string, getHash: () => string | null, onRetry: () => void): () => void {
  const msg = h('span', { class: 'msg' });
  const bar = h('div', { class: 'txbar', role: 'status', 'aria-live': 'polite' }, h('span', { class: 'blocks' }, h('i'), h('i'), h('i'), h('i'), h('i')), msg);
  bar.hidden = true;
  stage.append(bar);
  let errBox: { close: () => void } | null = null;
  const render = () => {
    bar.hidden = runner.state === 'idle';
    bar.className = `txbar ${runner.state}`;
    if (runner.state === 'pending') msg.textContent = `${pending} · Stellar testnet`;
    if (runner.state === 'done') {
      const hsh = getHash();
      msg.textContent = hsh ? `✓ ${done} tx ${shortKey(hsh, 5)}` : `✓ ${done}`;
    }
    errBox?.close();
    errBox = null;
    if (runner.state === 'error' && runner.error) {
      const t = ERROR_TEXT[runner.error.kind];
      msg.textContent = `✗ ${t.title}`;
      errBox = overlay(
        stage,
        h('span', { class: 'kicker', text: 'TRANSMISSION ERROR' }),
        h('h2', { text: t.title }),
        h('p', { text: t.body }),
        h('div', { class: 'row' }, h('button', { class: 'btn', text: 'Try again', 'data-test': 'retry', on: { click: () => { onRetry(); runner.retry(); } } })),
      );
    }
  };
  const off = runner.on(render);
  render();
  return () => { off(); errBox?.close(); bar.remove(); };
}
