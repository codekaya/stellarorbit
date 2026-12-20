import { charInfo, charUrl } from './chars';

type Child = Node | string | null | undefined | false;
type Attrs = Record<string, unknown> & { class?: string; text?: string; on?: Record<string, (e: Event) => void> };

export function h<K extends keyof HTMLElementTagNameMap>(tag: K, attrs: Attrs = {}, ...children: Child[]): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === null || v === false) continue;
    if (k === 'class') el.className = String(v);
    else if (k === 'text') el.textContent = String(v);
    else if (k === 'html') el.innerHTML = String(v);
    else if (k === 'on') for (const [ev, fn] of Object.entries(v as Record<string, EventListener>)) el.addEventListener(ev, fn);
    else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
    else el.setAttribute(k, v === true ? '' : String(v));
  }
  for (const c of children) if (c !== null && c !== undefined && c !== false) el.append(c);
  return el;
}

/** A character sprite at an integer scale. */
export function sprite(id: string, scale: number, extra = ''): HTMLImageElement {
  const c = charInfo(id);
  return h('img', {
    class: `sprite ${extra}`,
    src: charUrl(id),
    alt: c.name,
    width: c.w * scale,
    height: c.h * scale,
    draggable: 'false',
  });
}

export const reducedMotion = (): boolean =>
  typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

export const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

export function shortKey(k: string, n = 4): string {
  return k.length > n * 2 + 1 ? `${k.slice(0, n)}…${k.slice(-n)}` : k;
}

export const isE2E = (): boolean => new URLSearchParams(location.search).has('e2e');

/** Floating text popup at a point inside a positioned parent. */
export function popText(parent: HTMLElement, text: string, x: number, y: number, cls = ''): void {
  const el = h('div', { class: `pop ${cls}`, text, style: { left: `${x}px`, top: `${y}px` } });
  parent.append(el);
  setTimeout(() => el.remove(), 900);
}

export function shake(el: HTMLElement): void {
  if (reducedMotion()) return;
  el.classList.remove('shake');
  void el.offsetWidth;
  el.classList.add('shake');
}
