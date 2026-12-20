import { CHARS, charInfo } from '../../ui/chars';
import { h, shake, sprite } from '../../ui/dom';
import { starIcon } from '../../ui/widgets';
import type { Route, Screen } from '../app';
import { avatarCost, totalStars, unlockedAvatars } from '../progress';
import { topBar } from '../topbar';

export const avatarScreen: Screen<{ next?: Route }> = (app, root, { next }) => {
  root.classList.add('avatar-screen');
  const open = new Set(unlockedAvatars(app.progress));
  const stars = totalStars(app.progress);
  const heroSlot = h('div', { class: 'avatar-hero' });
  const renderHero = () => {
    heroSlot.textContent = '';
    const c = charInfo(app.progress.avatar);
    heroSlot.append(sprite(c.id, 5), h('div', {}, h('h2', { text: c.name }), h('p', { class: 'footnote', text: `Each star you earn unlocks a new friend. ${open.size}/${CHARS.length} unlocked.` })));
  };
  const grid = h('div', { class: 'grid', role: 'radiogroup', 'aria-label': 'Choose your hero' });
  CHARS.forEach((c, i) => {
    const locked = !open.has(c.id);
    const cost = avatarCost(i);
    const card = h('button', {
      class: `avatar-card ${locked ? 'locked' : ''} ${c.id === app.progress.avatar ? 'sel' : ''}`,
      role: 'radio', 'aria-checked': c.id === app.progress.avatar ? 'true' : 'false',
      'aria-label': locked ? `${c.name}, locked, needs ${cost} stars` : c.name,
      'data-test': `avatar-${c.id}`,
    }, sprite(c.id, 3), h('span', { text: locked ? `${cost}` : c.name }, ));
    if (locked) card.prepend(h('span', { class: 'lock' }, starIcon(true)));
    card.addEventListener('click', () => {
      if (locked) {
        app.sfx.fail();
        shake(card);
        app.toast(`Collect ${cost - stars} more star${cost - stars > 1 ? 's' : ''} to unlock ${c.name}`);
        return;
      }
      app.sfx.select();
      app.progress.avatar = c.id;
      app.save();
      for (const el of grid.querySelectorAll('.avatar-card')) { el.classList.remove('sel'); el.setAttribute('aria-checked', 'false'); }
      card.classList.add('sel');
      card.setAttribute('aria-checked', 'true');
      renderHero();
    });
    grid.append(card);
  });
  const go = h('button', { class: 'btn big', text: next ? 'Launch!' : 'Done', 'data-test': 'avatar-done', style: { alignSelf: 'center', minWidth: '220px', marginTop: '8px' } });
  go.addEventListener('click', () => { app.sfx.select(); app.sky.warp(); app.go(next ?? { name: 'map' }); });
  renderHero();
  root.append(topBar(app, 'Choose your hero', () => app.go({ name: 'title' })), heroSlot, grid, go);
};
