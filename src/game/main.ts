import type { Chain } from '../chain/types';
import type { LessonId, View } from './types';
import { CHAPTERS, LESSON_META, lessonState, setUnlockAll } from './chapters';
import type { World } from '../world/api';
import { comingSoon } from '../world/labels';
import '../world/title.css';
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
// `test=1` opens the win hook, on the mock chain only: it never runs against testnet.
const testing = mock && params.get('test') === '1';
// Mock progress stays apart so mock hashes never mix with testnet ones.
const key = mock ? STORAGE_KEY + '.mock' : STORAGE_KEY;
const p = load(key, mock ? null : V1_KEY);
const persist = () => save(p, key);
setUnlockAll(params.get('unlock') === 'all');
// The three.js world (DOM fallback without WebGL). FakeWorld is only for tests: `?chain=mock&test=1&world=fake`.
const world: World = testing && params.get('world') === 'fake'
  ? new (await import('./fake-world')).FakeWorld()
  : await (await import('../world/index')).createWorld();
const el = document.getElementById('ui')!;
world.mount(document.getElementById('world')!);
world.setMotion(p.motion);
const sfx = new Sfx(p.muted);
let controller: AbortController | undefined;
// Settings returns here; a direct #/settings link has none and goes to the title.
let previous: View | undefined;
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

/** While a lesson or a sheet covers the world, its map labels are hidden and out of the tab order. */
const worldEl = document.getElementById('world')!;
function cover(on: boolean) {
  worldEl.inert = on;
  if (on) worldEl.setAttribute('aria-hidden', 'true'); else worldEl.removeAttribute('aria-hidden');
  document.body.classList.toggle('world-covered', on);
}

function sheetHost() {
  const host = document.createElement('main');
  host.className = 'sheet-host';
  el.append(host);
  world.setPaused(true);
  return host;
}

/** One short line over the map: a locked island, a Coming soon chapter. */
function note(text: string) {
  el.querySelector('.map-note')?.remove();
  const out = document.createElement('output');
  out.className = 'map-note';
  out.setAttribute('role', 'status');
  out.textContent = text;
  el.append(out);
  setTimeout(() => out.remove(), 2600);
}

/** Kicker and title over the galaxy and chapter maps. */
function heading(kicker: string, title: string) {
  const head = document.createElement('header');
  head.className = 'map-heading';
  head.innerHTML = '<p></p><h1></h1>';
  head.querySelector('p')!.textContent = kicker;
  head.querySelector('h1')!.textContent = title;
  el.append(head);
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
  sfx.play('tap');
  if (comingSoon(target)) return note('Coming soon. Chapter 1 is open now.');
  if (target.kind === 'chapter') navigate({screen:'chapter',id:target.id});
  if (target.kind === 'timeline') navigate({screen:'timeline'});
  if (target.kind === 'month') note('Stories for each month are coming soon.');
  if (target.kind === 'lesson') {
    if (lessonState(p, target.id) === 'locked') {
      const order = CHAPTERS[LESSON_META[target.id].chapter as 'ch1'].lessons;
      const before = order[order.indexOf(target.id) - 1];
      return note(before ? `Finish ${LESSON_META[before].title} first.` : 'Locked for now.');
    }
    navigate({screen:'lesson',id:target.id});
  }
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
  if (view.screen === 'lesson' && !lessons[view.id]) view = {screen:'galaxy'};
  if (location.hash && route(view) !== location.hash) history.replaceState(null, '', route(view));
  // A finished attempt waits on its stars screen only while that lesson is open.
  if (p.resume?.step === 'stars' && !(view.screen === 'lesson' && view.id === p.resume.lesson)) p.resume = null;
  // The title is never saved as the place to continue from.
  if (view.screen !== 'title' && view.screen !== 'settings') p.view = view;
  const back = previous;
  if (view.screen !== 'settings') previous = view;
  persist();
  el.replaceChildren();
  world.setPaused(false);
  cover(view.screen === 'lesson' || view.screen === 'dojo' || view.screen === 'settings');
  const reduced = isReduced();
  document.body.classList.toggle('still', reduced);
  document.body.dataset.scene = view.screen === 'lesson' ? LESSON_META[view.id].chapter :
    view.screen === 'chapter' ? view.id : 'home';
  switch (view.screen) {
    case 'title': {
      // The title draws at once; the world settles behind it.
      void world.showTitle();
      const resume = p.resume;
      const saved = !!resume || Object.keys(p.stars).length > 0;
      let last: View = p.view.screen === 'title' ? {screen:'galaxy'} : accessible(p.view, p);
      if (last.screen === 'lesson') {
        const chapter = LESSON_META[last.id].chapter;
        last = chapter === 'final' ? {screen:'galaxy'} : {screen:'chapter', id: chapter};
      }
      el.innerHTML = `<h1 class="boot-title">Stellar Atlas</h1>
        <p class="subtitle">A journey through Stellar in 2026</p>
        <div class="title-actions">
          <button class="play">${saved ? 'Continue' : 'Play'}</button>
          <button class="settings" aria-label="Settings">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.25" aria-hidden="true">
              <circle cx="12" cy="12" r="3.3"/>
              <path d="M10 2h4l.6 2.5 2 .9 2.3-1.3 2.2 3.4-2 2 .4 2.2 2.5 1-1 4-2.6-.1-1.4 1.7.4 2.4-3.8 1.4-1.5-2-2-.2-2 1.7-3.3-2.2.9-2.6-1.1-1.9-2.6-.4v-4l2.5-.9.9-2-1.3-2.2 3.4-2.2 1.7 1.5Z"/>
            </svg>
          </button>
        </div>`;
      el.querySelector<HTMLButtonElement>('.play')!.onclick = () => { sfx.play('tap'); navigate(resume ? {screen:'lesson',id:resume.lesson} : last); };
      el.querySelector<HTMLButtonElement>('.settings')!.onclick = () => { sfx.play('tap'); navigate({screen:'settings'}); };
      return;
    }
    case 'galaxy':
      nav(() => navigate({screen:'title'}));
      heading('Stellar in 2026', 'The Atlas');
      shellLinks();
      return world.showGalaxy(p);
    case 'timeline':
      nav(() => navigate({screen:'galaxy'}));
      heading('Twelve months of Stellar', '2026 Timeline');
      return world.showTimeline(p);
    case 'dojo':
      nav(() => navigate({screen:'galaxy'}));
      renderDojo(sheetHost(), { p, persist, getChain, mock, signal, tap: () => sfx.play('tap'), win: () => sfx.play('win') });
      return;
    case 'settings':
      nav(() => navigate(back ?? {screen:'title'}));
      renderSettings(sheetHost(), {
        p, persist, mock, tap: () => sfx.play('tap'),
        setMotion: () => applyMotion(),
        setMuted: muted => { sfx.muted = muted; },
        restart: () => { location.hash = route({screen:'title'}); location.reload(); },
      });
      return;
    case 'chapter':
      nav(() => navigate({screen:'galaxy'}));
      heading('Chapter ' + view.id.slice(2).padStart(2, '0'), CHAPTERS[view.id].title);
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
  document.body.classList.toggle('still', isReduced());
  world.setPaused(false);
  await world.showGift();
  if (signal.aborted) return;
  const host = document.createElement('main');
  host.className = 'sheet-host gift-host';
  el.append(host);
  cover(true);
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
