import type { Chain } from '../chain/types';
import type { LessonId, View } from './types';
import { LESSON_META, setUnlockAll } from './chapters';
import { FakeWorld } from './fake-world';
import { load, save, STORAGE_KEY, V1_KEY } from './progress';
import { accessible, parseRoute, route } from './router';
import { lessons } from '../lessons/content/lessons';
import { runLesson } from '../lessons/runner';
import { Sfx } from './sfx';
import { renderSettings } from './settings';
import { renderDojo } from './dojo';
import { renderGift } from './gift';
import './shell.css';

document.title = 'Stellar Atlas';
const params = new URLSearchParams(location.search);
const mock = params.get('chain') === 'mock';
const testing = mock && params.get('test') === '1';
// Mock progress stays apart so mock hashes never mix with testnet ones.
const key = mock ? STORAGE_KEY + '.mock' : STORAGE_KEY;
const p = load(key, mock ? null : V1_KEY);
const persist = () => save(p, key);
setUnlockAll(params.get('unlock') === 'all');
const world = new FakeWorld();
const el = document.getElementById('ui')!;
world.mount(document.getElementById('world')!);
world.setMotion(p.motion);
const sfx = new Sfx(p.muted);
let controller: AbortController | undefined;
let chain: Chain | undefined;

async function getChain() {
  if (chain) return chain;
  if (mock) {
    const { MockChain } = await import('../chain/mock');
    chain = new MockChain(testing ? {delay: [0,0]} : {});
  } else {
    const { StellarChain } = await import('../chain/stellar');
    chain = new StellarChain();
  }
  return chain;
}

function navigate(view: View) { location.hash = route(view); }

const isReduced = () => p.motion === 'reduce' || (p.motion === 'system' && matchMedia('(prefers-reduced-motion: reduce)').matches);
function applyMotion() {
  document.body.classList.toggle('still', isReduced());
  world.setMotion(p.motion);
}

/** Dojo and Settings links under the galaxy map. */
function shellLinks() {
  const bar = document.createElement('div');
  bar.className = 'shell-links';
  bar.innerHTML = '<button data-go="dojo">Dojo</button><button data-go="settings">Settings</button>';
  bar.onclick = e => {
    const go = (e.target as Element).closest<HTMLElement>('[data-go]')?.dataset.go;
    if (go) { sfx.play('tap'); navigate({screen: go as 'dojo' | 'settings'}); }
  };
  el.append(bar);
}

function sheetHost() {
  const host = document.createElement('main');
  host.className = 'sheet-host';
  el.append(host);
  world.setPaused(true);
  return host;
}

function nav(back: () => void) {
  const bar = document.createElement('nav');
  bar.innerHTML = `<button aria-label="Back"><svg viewBox="0 0 24 24"><path d="M20 12H4M11 5L4 12L11 19"/></svg></button>
    <button aria-label="Home"><svg viewBox="0 0 24 24"><path d="M2 11L12 3L22 11M5 9V21H10V15H14V21H19V9"/></svg></button>`;
  const [prev, home] = bar.querySelectorAll('button');
  prev.onclick = back;
  home.onclick = () => navigate({screen:'title'});
  el.append(bar);
}

world.onPick(target => {
  if (target.kind === 'chapter') navigate({screen:'chapter',id:target.id});
  if (target.kind === 'lesson') navigate({screen:'lesson',id:target.id});
});

declare global { interface Window { __so?: {win: () => void} } }

async function display(direct = false) {
  controller?.abort();
  controller = new AbortController();
  const { signal } = controller;
  if (testing) delete window.__so;
  const parsed = parseRoute(location.hash) ?? {screen:'title'};
  // A direct `?lesson=` link opens its game even before the map unlocks it.
  // The lesson in progress stays open on reload, even one a direct link opened early.
  const resuming = parsed.screen === 'lesson' && p.resume?.lesson === parsed.id;
  let view = direct || resuming ? parsed : accessible(parsed, p);
  if ((view.screen === 'lesson' && !lessons[view.id]) ||
      view.screen === 'timeline') view = {screen:'galaxy'};
  if (location.hash && route(view) !== location.hash) history.replaceState(null, '', route(view));
  // A finished attempt waits on its stars screen only while that lesson is open.
  if (p.resume?.step === 'stars' && !(view.screen === 'lesson' && view.id === p.resume.lesson)) p.resume = null;
  // The title is never saved as the place to continue from.
  if (view.screen !== 'title') p.view = view;
  persist();
  el.replaceChildren();
  world.setPaused(false);
  const reduced = isReduced();
  document.body.classList.toggle('still', reduced);
  document.body.dataset.scene = view.screen === 'lesson' ? LESSON_META[view.id].chapter :
    view.screen === 'chapter' ? view.id : 'home';
  switch (view.screen) {
    case 'title': {
      await world.showTitle();
      if (signal.aborted) return;
      const resume = p.resume;
      const saved = !!resume || Object.keys(p.stars).length > 0;
      let last: View = p.view.screen === 'title' ? {screen:'galaxy'} : accessible(p.view, p);
      if (last.screen === 'lesson') {
        const chapter = LESSON_META[last.id].chapter;
        last = chapter === 'final' ? {screen:'galaxy'} : {screen:'chapter', id: chapter};
      }
      el.innerHTML = `<div class="title-page"><h1>Stellar Atlas</h1><div class="title-actions"><button class="primary">${saved ? 'Continue' : 'Play'}</button>
        <button class="settings-link">Settings</button></div></div>`;
      el.querySelector<HTMLButtonElement>('.primary')!.onclick = () => { sfx.play('tap'); navigate(resume ? {screen:'lesson',id:resume.lesson} : last); };
      el.querySelector<HTMLButtonElement>('.settings-link')!.onclick = () => navigate({screen:'settings'});
      return;
    }
    case 'galaxy':
      nav(() => navigate({screen:'title'}));
      shellLinks();
      return world.showGalaxy(p);
    case 'dojo':
      nav(() => navigate({screen:'galaxy'}));
      renderDojo(sheetHost(), { p, persist, getChain, mock, signal, tap: () => sfx.play('tap'), win: () => sfx.play('win') });
      return;
    case 'settings':
      nav(() => history.length > 1 ? history.back() : navigate({screen:'title'}));
      renderSettings(sheetHost(), {
        p, persist, mock, tap: () => sfx.play('tap'),
        setMotion: () => applyMotion(),
        setMuted: muted => { sfx.muted = muted; },
        restart: () => { location.hash = route({screen:'title'}); location.reload(); },
      });
      return;
    case 'chapter':
      nav(() => navigate({screen:'galaxy'}));
      return world.showChapter(view.id,p);
    case 'lesson': {
      const lesson = lessons[view.id]!;
      const chapter = lesson.chapter;
      const back = () => navigate(chapter === 'final' ? {screen:'galaxy'} : {screen:'chapter',id:chapter});
      nav(back);
      await world.focusLesson(view.id);
      if (signal.aborted) return;
      const root = document.createElement('main');
      el.append(root);
      runLesson(root, p, lesson, {
        getChain, world, reduced, mock, back, save: persist, signal, direct, sfx: sfx.play,
        onWinHook: testing ? win => {
          window.__so = {win};
          signal.addEventListener('abort', () => { delete window.__so; }, {once:true});
        } : undefined,
      });
    }
  }
}

/** `#gift=S…` is handled first; the secret leaves the address bar at once. */
async function giftLanding(fragment: string) {
  controller?.abort();
  controller = new AbortController();
  const { signal } = controller;
  history.replaceState(null, '', location.pathname + location.search);
  el.replaceChildren();
  document.body.dataset.scene = 'home';
  await world.showGift();
  if (signal.aborted) return;
  const host = document.createElement('main');
  host.className = 'sheet-host gift-host';
  el.append(host);
  renderGift(host, { fragment, getChain, mock, signal, sfx: sfx.play, start: () => navigate({screen:'galaxy'}) });
}

const directId = params.get('lesson') as LessonId | null;
const direct = !location.hash && !!directId && Object.hasOwn(lessons, directId);
if (direct) history.replaceState(null, '', route({screen:'lesson',id:directId!}));
window.addEventListener('hashchange', () => {
  if (location.hash.startsWith('#gift=')) void giftLanding(location.hash);
  else void display();
});
if (location.hash.startsWith('#gift=')) void giftLanding(location.hash);
else void display(direct);
