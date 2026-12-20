import { CHAPTERS, playable } from '../game/chapters';
import type { PickTarget } from './api';

/** Chapters with no playable lessons yet, and the Final while any exist. */
export const comingSoon = (target: PickTarget) =>
  target.kind === 'chapter' ? !playable(target.id) :
  target.kind === 'final' && Object.values(CHAPTERS).some(c => !playable(c.id));

export interface Label {
  target: PickTarget;
  title: string;
  state: string;
  stars?: number;
  max?: number;
  number?: number;
}

export function label(data: Label, pick: (target: PickTarget) => void) {
  const { number, title, state, stars, max, target } = data;
  const button = document.createElement('button');
  button.className = 'map-label';
  button.dataset.state = state;
  button.dataset.kind = target.kind;
  button.dataset.id = 'id' in target ? target.id : target.kind;
  const name = document.createElement('span');
  name.textContent = title;
  name.className = 'map-name';
  if (number) {
    const n = document.createElement('span');
    n.className = 'map-number';
    n.textContent = String(number).padStart(2,'0');
    button.append(n);
  }
  button.append(name);
  if (stars !== undefined) {
    const count = document.createElement('span');
    count.className = 'map-score';
    count.textContent = number ? '★'.repeat(stars) + '☆'.repeat(3-stars) : '★ ' + stars + '/' + max;
    button.append(count);
  }
  const soon = comingSoon(target);
  if (state === 'locked') {
    const lock = document.createElement('span');
    lock.className = 'map-lock';
    button.append(lock);
  }
  if (soon) {
    button.dataset.soon = '';
    const note = document.createElement('span');
    note.className = 'map-soon';
    note.textContent = 'Coming soon';
    button.append(note);
  }
  const score = stars === undefined || state === 'locked' ? '' : stars + ' of ' + (max ?? 3) + ' stars';
  button.setAttribute('aria-label', [title,soon ? 'coming soon' : state,score].filter(Boolean).join(', '));
  button.onclick = () => {
    button.focus({preventScroll:true});
    pick(target);
  };
  return button;
}

export function place(button: HTMLButtonElement, x: number, y: number) {
  button.style.transform = `translate3d(${x}px,${y}px,0) translate(-50%,-50%)`;
}
