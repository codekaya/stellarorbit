import { CHAPTERS, LESSON_META } from '../game/chapters';
import type { ChapterId, LessonId, Progress } from '../game/types';
import { createWorld } from './index';
import './title.css';

const TITLE = document.querySelector('.boot-title')!.textContent!;
const ui = document.querySelector<HTMLElement>('#ui')!;
const titleMarkup = `
    <h1 class="boot-title"></h1>
    <p class="subtitle">A journey through Stellar in 2026</p>
    <div class="title-actions">
      <button class="play">Play</button>
      <button class="settings" aria-label="Settings">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.25" aria-hidden="true">
          <circle cx="12" cy="12" r="3.3"/>
          <path d="M10 2h4l.6 2.5 2 .9 2.3-1.3 2.2 3.4-2 2 .4 2.2 2.5 1-1 4-2.6-.1-1.4 1.7.4 2.4-3.8 1.4-1.5-2-2-.2-2 1.7-3.3-2.2.9-2.6-1.1-1.9-2.6-.4v-4l2.5-.9.9-2-1.3-2.2 3.4-2.2 1.7 1.5Z"/>
        </svg>
      </button>
    </div>
  `;
const root = document.querySelector<HTMLElement>('#world')!;
const query = new URLSearchParams(location.search);
const chapters = Object.values(CHAPTERS);

function sample(chapter: ChapterId): Progress {
  const [a,b] = CHAPTERS[chapter].lessons;
  const progress: Progress = {
    v:2, stars:{[a]:3,[b]:2}, bestMs:{}, submitted:{}, txs:{}, events:['01-22','03-q1-kenanga','04-16-alchemy','04-18','05-04-ascend','08-01','09-23-scf-45','10-25-meridian'],
    read:[], resume:null, view:{screen:'title'}, muted:false, motion:'system',
  };
  if (chapter !== 'ch1') for (const id of CHAPTERS.ch1.lessons) progress.stars[id]=3;
  return progress;
}

async function start() {
  const world = await createWorld();
  world.mount(root);
  if (import.meta.env.DEV) Object.assign(window,{ __soWorld: world });
  let reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let paused = false;

  function header(kicker: string, heading: string, back: string) {
    ui.innerHTML = `
      <button class="map-nav back" aria-label="Back">←</button>
      <header class="map-heading"><p></p><h1></h1></header>
      <button class="map-nav home" aria-label="Home">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><path d="M3 11 12 3l9 8v10h-6v-7H9v7H3z"/></svg>
      </button>`;
    ui.querySelector('.map-heading p')!.textContent = kicker;
    ui.querySelector('.map-heading h1')!.textContent = heading;
    ui.querySelector<HTMLButtonElement>('.back')!.onclick = () => show(back);
    ui.querySelector<HTMLButtonElement>('.home')!.onclick = () => show('title');
  }

  function show(screen: string) {
    const chapter = chapters.find(c => screen === 'chapter-'+c.id);
    if (screen === 'lesson' || screen.startsWith('lesson-')) {
      const id = (screen.slice(7) || 'c1-ledgers') as LessonId;
      const meta = LESSON_META[id];
      if (!meta) return show('galaxy');
      const owner = meta.chapter === 'final' ? null : CHAPTERS[meta.chapter];
      const number = owner ? String(owner.lessons.indexOf(id)+1).padStart(2,'0') : '';
      header(owner ? 'Lesson '+number+' · '+owner.title : 'Final', meta.title, owner ? 'chapter-'+owner.id : 'galaxy');
      // Stand-in for the game's dialogue panel (W2), so the framing can be judged.
      const panel = document.createElement('section');
      panel.className = 'demo-keeper';
      panel.innerHTML = '<p class="who"></p><p class="line"></p><button class="begin">Begin</button>';
      panel.querySelector('.who')!.textContent = meta.npc.name;
      panel.querySelector('.line')!.textContent = 'Welcome to ' + meta.title + '. Walk with me, and I will show you how it works.';
      ui.append(panel);
      void world.focusLesson(id);
      return;
    }
    if (screen === 'timeline') {
      header('Twelve months of Stellar','2026 Timeline','galaxy');
      void world.showTimeline(sample('ch1'));
      return;
    }
    if (screen === 'gift') {
      header('A gift has landed','A parcel for you','title');
      void world.showGift();
      return;
    }
    if (!chapter && screen !== 'galaxy') {
      ui.innerHTML = titleMarkup;
      ui.querySelector('h1')!.textContent = TITLE;
      ui.querySelector<HTMLButtonElement>('.play')!.onclick = () => show('galaxy');
      const settings = ui.querySelector<HTMLButtonElement>('.settings')!;
      settings.onclick = () => {
        reduced = !reduced;
        world.setMotion(reduced ? 'reduce' : 'full');
        notify(reduced ? 'Reduced motion' : 'Full motion');
      };
      void world.showTitle();
      return;
    }
    header(chapter ? 'Chapter 0'+chapter.id.slice(2) : 'Galaxy', chapter ? chapter.title : TITLE, chapter ? 'galaxy' : 'title');
    if (chapter) void world.showChapter(chapter.id,sample(chapter.id));
    else void world.showGalaxy(sample('ch1'));
  }

  function notify(message: string) {
    ui.querySelector('output')?.remove();
    const text = document.createElement('output');
    text.textContent = message;
    ui.append(text);
    setTimeout(() => text.remove(),1800);
  }

  world.onPick(target => {
    root.dispatchEvent(new CustomEvent('world-pick',{detail:target}));
    if (target.kind === 'chapter') show('chapter-'+target.id);
    else if (target.kind === 'lesson') notify(LESSON_META[target.id].title);
    else if (target.kind === 'final') notify(LESSON_META.final.title);
    else if (target.kind === 'month') notify('Month '+target.month);
    else notify('2026 Timeline');
  });
  if (query.get('chrome') !== '0') {
    const bar = document.createElement('nav');
    bar.className = 'demo-bar';
    const actions = ['title','galaxy',...chapters.map(c => 'chapter-'+c.id),'timeline','gift',
      'star','chapter','motion','pause'];
    for (const action of actions) {
      const button = document.createElement('button');
      button.textContent = action;
      button.onclick = () => {
        if (action === 'motion') {
          reduced = !reduced;
          world.setMotion(reduced ? 'reduce' : 'full');
        } else if (action === 'pause') world.setPaused(paused = !paused);
        else if (action === 'star' || action === 'chapter') world.celebrate(action);
        else show(action);
      };
      bar.append(button);
    }
    const lessons = document.createElement('select');
    lessons.setAttribute('aria-label','Focus lesson');
    lessons.append(new Option('lesson…',''));
    for (const id of Object.keys(LESSON_META)) lessons.append(new Option(id,id));
    lessons.onchange = () => { if (lessons.value) show('lesson-'+lessons.value); };
    bar.append(lessons);
    document.body.append(bar);
  }
  show(query.get('screen') ?? 'title');
}
void start();
