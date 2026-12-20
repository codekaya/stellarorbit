import { ChainError } from '../../chain/types';
import { h, sprite } from '../../ui/dom';
import { dialogue } from '../../ui/widgets';
import type { Screen } from '../app';
import { ERROR_TEXT, toChainError } from '../tx';
import { topBar } from '../topbar';

/** Someone opened a #gift= link: welcome them and claim the gift into their own account. */
export const giftScreen: Screen<{ fragment: string }> = (app, root, { fragment }) => {
  let alive = true;
  const stage = h('div', { class: 'stage', style: { background: 'linear-gradient(#e3d9ff, #ffe8d6)' } });
  const box = h('button', { class: 'btn big', text: 'Open the gift', 'data-test': 'open-gift' });
  const center = h('div', { style: { position: 'absolute', inset: '30% 0 auto', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '18px', zIndex: '5' } }, giftBox(), box);
  stage.append(h('div', { class: 'actors' }, sprite('57', 4, 'npc'), sprite(app.progress.avatar, 4, 'me')), center);
  root.append(topBar(app, 'A GIFT FOR YOU', () => leave()), h('div', { class: 'scene' }, stage));
  const leave = () => {
    history.replaceState(null, '', location.pathname + location.search);
    app.go({ name: 'title' });
  };
  const d = dialogue(stage, 'ZAP', ['A friend sealed some test XLM in a magic link… and sent it to YOU!', 'Open it and the XLM lands in your own Stellar account.'], app.sfx);
  void d.done;

  const show = (title: string, body: string, url?: string) => {
    center.textContent = '';
    center.append(h('div', { class: 'panel', style: { maxWidth: '480px', margin: '0 12px' } },
      h('h2', { text: title }), h('p', { text: body }),
      url ? h('a', { class: 'txlink', href: url, target: '_blank', rel: 'noopener', text: '↗ See it on stellar.expert' }) : '',
      h('div', { class: 'row' }, h('button', { class: 'btn', text: 'Start playing', 'data-test': 'gift-play', on: { click: () => { app.sfx.select(); leave(); } } }))));
    (center.querySelector('button') as HTMLElement).focus();
  };

  const claim = async () => {
    d.skip();
    app.sfx.unlock();
    box.setAttribute('disabled', '');
    box.textContent = 'Opening…';
    app.sfx.whoosh();
    try {
      await app.chain.ensureAccount();
      const tx = await app.chain.claimGift(fragment);
      if (!alive) return;
      app.sfx.fanfare();
      show('The gift is yours!', 'The XLM moved into your new Stellar account. Now learn what just happened: five tiny planets await.', tx.explorerUrl);
    } catch (e) {
      if (!alive) return;
      const err = e instanceof ChainError ? e : toChainError(e);
      app.sfx.fail();
      if (err.kind === 'gift_claimed' || err.kind === 'gift_invalid') {
        const t = ERROR_TEXT[err.kind];
        show(t.title, `${t.body} No worries: you can still play and earn your own XLM from Friendbot.`);
      } else {
        box.removeAttribute('disabled');
        box.textContent = 'Try again';
        app.toast(ERROR_TEXT[err.kind].title + ' ' + ERROR_TEXT[err.kind].body);
      }
    }
  };
  box.addEventListener('click', () => void claim());
  return () => { alive = false; d.skip(); };
};

function giftBox(): HTMLElement {
  const el = h('div', { html: `<svg viewBox="0 0 16 16" width="96" height="96" shape-rendering="crispEdges" aria-hidden="true" class="pixel">
<path fill="#3b2a4f" d="M1 5h14v4h-1v7h-12v-7h-1z"/>
<path fill="#a58cff" d="M2 6h12v2h-12zM3 9h10v6h-10z"/>
<path fill="#ffb627" d="M7 5h2v11h-2zM2 6h12v1h-12z"/>
<path fill="#3b2a4f" d="M4 1h3v1h1v-1h3v1h1v3h-10v-3h1z"/>
<path fill="#ffb627" d="M5 2h2v2h-2zM9 2h2v2h-2z"/>
</svg>` });
  el.style.animation = 'bob 1s steps(3) infinite';
  return el;
}
