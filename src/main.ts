import './style.css';
import { Sfx } from './audio/sfx';
import { MockChain } from './chain/mock';
import type { Chain } from './chain/types';
import type { App, Route } from './game/app';
import { fresh, load, save } from './game/progress';
import { planetScreen } from './game/scene';
import { avatarScreen } from './game/screens/avatar';
import { dojoScreen } from './game/screens/dojo';
import { giftScreen } from './game/screens/gift';
import { mapScreen } from './game/screens/map';
import { titleScreen } from './game/screens/title';
import { milestoneScreen, yearScreen } from './game/screens/year';
import { h, isE2E } from './ui/dom';
import { Starfield } from './ui/starfield';
import { overlay } from './ui/widgets';

const store = (() => { try { return localStorage; } catch { return null; } })();
const params = new URLSearchParams(location.search);

async function makeChain(): Promise<{ chain: Chain; name: 'mock' | 'testnet' }> {
  const want = params.get('chain') ?? 'mock';
  if (want === 'testnet') {
    const mods = import.meta.glob<{ StellarChain?: new () => Chain }>('./chain/stellar.ts');
    const load = mods['./chain/stellar.ts'];
    if (load) {
      const m = await load();
      if (m.StellarChain) return { chain: new m.StellarChain(), name: 'testnet' };
    }
  }
  return { chain: new MockChain(isE2E() ? { delay: [150, 400] } : {}), name: 'mock' };
}

async function boot(): Promise<void> {
  const host = document.querySelector<HTMLDivElement>('#app');
  if (!host) return;
  const sky = new Starfield(document.body);
  const progress = load(store);
  const sfx = new Sfx(progress.muted);
  const { chain, name } = await makeChain();
  if (isE2E()) (window as unknown as { __soChain: Chain }).__soChain = chain;
  await Promise.all([document.fonts?.load("700 16px Nunito"), document.fonts?.load("600 16px Fredoka")]).catch(() => undefined);

  let cleanup: (() => void) | void;
  let screenEl: HTMLElement | null = null;

  const app: App = {
    chain, chainName: name, sfx, sky, progress,
    save: () => save(store, app.progress),
    toast(msg) {
      document.querySelector('.toast')?.remove();
      const t = h('div', { class: 'toast', role: 'status', text: msg });
      document.body.append(t);
      setTimeout(() => t.remove(), 2600);
    },
    go(route: Route) {
      try { cleanup?.(); } catch { /* ignore */ }
      screenEl?.remove();
      screenEl = h('div', { class: 'screen', 'data-screen': route.name });
      host.append(screenEl);
      const s = screenEl;
      switch (route.name) {
        case 'title': cleanup = titleScreen(app, s, {}); break;
        case 'avatar': cleanup = avatarScreen(app, s, { next: route.next }); break;
        case 'map': cleanup = mapScreen(app, s, {}); break;
        case 'planet': cleanup = planetScreen(app, s, { id: route.id }); break;
        case 'dojo': cleanup = dojoScreen(app, s, {}); break;
        case 'year': cleanup = yearScreen(app, s, {}); break;
        case 'milestone': cleanup = milestoneScreen(app, s, { id: route.id }); break;
        case 'gift': cleanup = giftScreen(app, s, { fragment: route.fragment }); break;
      }
    },
    controls() {
      const mute = h('button', { class: 'btn ghost icon', 'data-test': 'mute', 'aria-pressed': String(app.progress.muted) });
      const paint = () => {
        mute.innerHTML = speakerSvg(!app.progress.muted);
        mute.setAttribute('aria-label', app.progress.muted ? 'Sound off' : 'Sound on');
        mute.setAttribute('aria-pressed', String(app.progress.muted));
      };
      paint();
      mute.addEventListener('click', () => {
        app.progress.muted = !app.progress.muted;
        sfx.setMuted(app.progress.muted);
        sfx.unlock();
        app.save();
        paint();
        sfx.tap();
      });
      const gear = h('button', { class: 'btn ghost icon', 'aria-label': 'Settings', 'data-test': 'settings', html: gearSvg() });
      gear.addEventListener('click', () => { sfx.tap(); settings(app); });
      return h('span', { style: { display: 'flex', gap: '6px' } }, mute, gear);
    },
  };

  const unlock = () => sfx.unlock();
  addEventListener('pointerdown', unlock, { once: true });
  addEventListener('keydown', unlock, { once: true });

  const m = /gift=(S[A-Z2-7]{55})/.exec(location.hash);
  if (location.hash.includes('gift=')) app.go({ name: 'gift', fragment: m ? `gift=${m[1]}` : location.hash.slice(1) });
  else app.go({ name: 'title' });
}

function settings(app: App): void {
  const pub = app.chain.publicKey();
  const secretBox = h('p', { class: 'mono' });
  const reveal = h('button', { class: 'btn ghost', text: 'Show my browser key' });
  reveal.addEventListener('click', () => {
    const s = (() => { try { return localStorage.getItem('so.secret'); } catch { return null; } })();
    secretBox.textContent = s ?? 'No key yet. Play the first planet!';
    reveal.remove();
  });
  const reset = h('button', { class: 'btn pink', text: 'Reset progress' });
  const close = h('button', { class: 'btn', text: 'Close' });
  const o = overlay(document.body,
    h('span', { class: 'kicker', text: 'SETTINGS' }),
    h('h2', { text: 'Your Stellar account' }),
    h('p', { text: `Network: ${app.chainName === 'testnet' ? 'Stellar testnet' : 'demo (simulated chain)'}` }),
    pub ? h('p', { class: 'mono', text: pub }) : h('p', { text: 'No account yet.' }),
    h('p', { class: 'footnote', text: 'Your secret key lives only in this browser. It holds test money, but never paste it anywhere you do not trust.' }),
    secretBox,
    h('div', { class: 'row' }, reveal, reset, close),
  );
  o.root.style.position = 'fixed';
  o.root.style.zIndex = '50';
  close.addEventListener('click', () => o.close());
  reset.addEventListener('click', () => {
    if (!confirm('Reset stars, times and hero? Your browser key stays.')) return;
    Object.assign(app.progress, fresh());
    app.save();
    o.close();
    app.go({ name: 'title' });
  });
}

function speakerSvg(on: boolean): string {
  return `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor"/>${on ? '<path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>' : '<path d="M16 9.5l5 5M21 9.5l-5 5"/>'}</svg>`;
}

function gearSvg(): string {
  return '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M5.5 18.5l1.7-1.7M16.8 7.2l1.7-1.7"/></svg>';
}

void boot();
