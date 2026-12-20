import { CHAPTERS, LESSON_META, chapterState, lessonState } from '../game/chapters';
import type { ChapterId, Progress } from '../game/types';
import type { PickTarget, World } from './api';
import { label } from './labels';
import './maps.css';

const MONTHS = ['January','February','March','April','May','June','July','August',
  'September','October','November','December'];

// Same World contract without WebGL: flat pastel island buttons in the
// chapter palette, so the game stays playable.
export function fallbackWorld(): World {
  let el: HTMLElement;
  let onPick: (target: PickTarget) => void = () => {};
  const board = document.createElement('div');
  board.className = 'flat-world';
  const pick = (target: PickTarget) => onPick(target);

  function render(view: string, scene: string, buttons: HTMLButtonElement[]) {
    el.dataset.view = view;
    el.dataset.scene = scene;
    delete el.dataset.focus;
    board.replaceChildren(...buttons);
    board.dataset.kind = view === 'title' ? 'title' : buttons.length === 12 ? 'months' : 'islands';
    return Promise.resolve();
  }

  function islands(chapter: ChapterId, progress: Progress) {
    return CHAPTERS[chapter].lessons.map((id,i) => label({
      target:{kind:'lesson',id}, title:LESSON_META[id].title, state:lessonState(progress,id),
      number:i+1, stars:progress.stars[id] ?? 0,
    },pick));
  }

  return {
    mount(root) {
      el = root;
      el.append(board);
    },
    showTitle: () => render('title','home',[]),
    showGift: () => render('title','home',[]),
    showGalaxy(progress) {
      const chapters = Object.values(CHAPTERS).map(c => label({
        target:{kind:'chapter',id:c.id}, title:c.title, state:chapterState(progress,c.id),
        stars:c.lessons.reduce((n,id) => n+(progress.stars[id] ?? 0),0), max:c.lessons.length*3,
      },pick));
      const final = label({target:{kind:'final'},title:LESSON_META.final.title,state:lessonState(progress,'final')},pick);
      const timeline = label({target:{kind:'timeline'},title:'2026 Timeline',state:''},pick);
      return render('map','home',[...chapters,final,timeline]);
    },
    showChapter: (id,progress) => render('map',id,islands(id,progress)),
    async focusLesson(id) {
      const chapter = LESSON_META[id].chapter;
      if (chapter !== 'final' && el.dataset.scene !== chapter) {
        const progress = { stars:{} } as Progress;
        await render('map',chapter,islands(chapter,progress));
      }
      el.dataset.focus = id;
      board.querySelector<HTMLElement>(`[data-id="${id}"]`)?.scrollIntoView({block:'nearest'});
    },
    showTimeline(progress) {
      const lit = new Set(progress.events.map(id => Number(id.slice(0,2))));
      return render('map','final',MONTHS.map((name,i) => {
        const button = label({target:{kind:'month',month:i+1},title:name.slice(0,3),state:lit.has(i+1) ? 'lit' : 'dim'},pick);
        button.setAttribute('aria-label',name);
        return button;
      }));
    },
    celebrate() {},
    setMotion() {},
    setPaused() {},
    onPick(callback) { onPick = callback; },
  };
}
