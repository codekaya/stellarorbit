import type { PickTarget } from './api';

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
  if (state === 'locked') {
    const lock = document.createElement('span');
    lock.className = 'map-lock';
    button.append(lock);
  }
  const score = stars === undefined || state === 'locked' ? '' : stars + ' of ' + (max ?? 3) + ' stars';
  button.setAttribute('aria-label', [title,state,score].filter(Boolean).join(', '));
  button.onclick = () => {
    button.focus({preventScroll:true});
    pick(target);
  };
  return button;
}

export function place(button: HTMLButtonElement, x: number, y: number) {
  button.style.transform = `translate3d(${x}px,${y}px,0) translate(-50%,-50%)`;
}
