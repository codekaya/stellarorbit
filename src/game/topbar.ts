import { h } from '../ui/dom';
import { starIcon } from '../ui/widgets';
import type { App } from './app';
import { totalStars } from './progress';

export function topBar(app: App, title: string, onBack: (() => void) | null): HTMLElement {
  const back = onBack
    ? h('button', { class: 'btn ghost icon', 'aria-label': 'Back', 'data-test': 'back', text: '◀' })
    : h('span', { style: { width: '44px' } });
  if (onBack) back.addEventListener('click', () => { app.sfx.back(); onBack(); });
  return h('div', { class: 'topbar' },
    back,
    h('span', { class: 'chip', title: 'Stars', 'data-test': 'total-stars' }, starIcon(true), String(totalStars(app.progress))),
    h('span', { class: 'title', text: title }),
    app.controls(),
  );
}
