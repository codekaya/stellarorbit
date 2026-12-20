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
  await document.fonts?.load("10px 'Press Start 2P'").catch(() => undefined);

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
  return `<svg viewBox="0 0 9 8" width="18" height="16" shape-rendering="crispEdges" aria-hidden="true"><path fill="currentColor" d="M0 2h2v-1h1v-1h1v8h-1v-1h-1v-1h-2z"/>${on ? '<path fill="currentColor" d="M5 3h1v2h-1zM7 1h1v1h1v4h-1v1h-1v-1h1v-4h-1z"/>' : '<path fill="currentColor" d="M5 2h1v1h1v-1h1v1h-1v1h1v1h-1v-1h-1v1h-1v-1h1v-1h-1z"/>'}</svg>`;
}

function gearSvg(): string {
  return '<svg viewBox="0 0 8 8" width="16" height="16" shape-rendering="crispEdges" aria-hidden="true"><path fill="currentColor" d="M3 0h2v1h1v-1h1v1h-1v1h1v1h1v2h-1v1h-1v1h1v1h-1v-1h-1v1h-2v-1h-1v1h-1v-1h1v-1h-1v-1h-1v-2h1v-1h1v-1h-1v-1h1v1h1zM3 3v2h2v-2z"/></svg>';
}

void boot();
