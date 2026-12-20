import type { PickTarget, World } from '../world/api';
import type { ChapterId, LessonId, Progress } from './types';
import { CHAPTERS, LESSON_META, chapterState, lessonState } from './chapters';
import { island } from '../lessons/minigames/island';
import { rounds } from '../lessons/minigames/path';
import { lessons } from '../lessons/content/lessons';

const citadel = `<g fill="currentColor">
  <path d="M-70 0L0-33L70 0V22L0 90L-70 22Z"/>
  <path d="M-49-12V-50L-32-59L-14-50V-9M-44-51L-32-113L-19-51M-10-10V-27H28V-5M20 2V-36H45V-3"/>
  <path d="M-70 0L0 36V90L-70 22M-32-57L-19-51L-32-113" fill="#fff5df" opacity=".42"/>
</g>`;

export class FakeWorld implements World {
  private root!: HTMLElement;
  private pick!: (target: PickTarget) => void;

  mount(el: HTMLElement) {
    el.innerHTML = `<div class="sky" aria-hidden="true">
      <div class="sun"></div>
      <svg class="horizon" viewBox="0 0 1440 900" preserveAspectRatio="none">
        <g fill="#fff6ec">
          <path opacity=".48" d="M-40 356Q84 336 110 341Q157 282 228 328Q276 326 297 354Q376 344 520 374H-40Z"/>
          <path opacity=".56" d="M1037 493Q1140 472 1210 471Q1247 427 1302 456Q1385 382 1470 449V493Z"/>
          <path opacity=".4" d="M-70 662Q65 554 166 637Q241 627 296 667L535 692H-70Z"/>
          <path opacity=".35" d="M840 798L1084 766Q1130 716 1208 734Q1391 706 1470 613V820Z"/>
        </g>
      </svg>
      <svg class="far west" viewBox="-80 -120 160 220">${citadel}</svg>
      <svg class="far east" viewBox="-80 -120 160 220">${citadel}</svg>
      <svg class="birds" viewBox="0 0 130 66" fill="none" stroke="#ab6867" stroke-width="2.5" stroke-linecap="round">
        <path d="M5 10Q19 11 25 21Q30 8 45 4M58 34Q70 31 76 41Q81 31 92 31M103 18Q109 18 115 24Q118 15 126 14"/>
      </svg>
      ${[[28,26],[69,76],[74,32],[85,65],[19,70],[34,62],[12,44],[61,22]].map(([x,y],i) =>
        `<i style="left:${x}%;top:${y}%;animation-delay:-${i*.6}s"></i>`).join('')}
    </div><div class="fake"></div>`;
    this.root = el.querySelector('.fake')!;
  }

  private clear() { this.root.replaceChildren(); }
  private map(title: string) {
    this.root.innerHTML = `<section class="panel"><h1>${title}</h1></section>`;
    return this.root.firstElementChild!;
  }

  async showTitle() {
    this.root.innerHTML = island(rounds[0]);
    this.root.querySelectorAll('[data-item], .walker').forEach(item => item.remove());
  }

  async showGalaxy(p: Progress) {
    const map = this.map('Stellar Atlas');
    Object.values(CHAPTERS).forEach(({id,title}) => {
      const button = document.createElement('button');
      button.textContent = title;
      button.disabled = chapterState(p,id) === 'locked';
      button.onclick = () => this.pick({ kind:'chapter', id });
      map.append(button);
    });
  }

  async showChapter(id: ChapterId, p: Progress) {
    const map = this.map(CHAPTERS[id].title);
    CHAPTERS[id].lessons.forEach(lesson => {
      const button = document.createElement('button');
      button.textContent = LESSON_META[lesson].title + ' ' + '★'.repeat(p.stars[lesson] ?? 0);
      button.disabled = !lessons[lesson] || lessonState(p, lesson) === 'locked';
      button.onclick = () => this.pick({kind:'lesson', id:lesson});
      map.append(button);
    });
  }

  async focusLesson(_id: LessonId) { this.clear(); }
  async showTimeline(_progress: Progress) { this.clear(); }
  async showGift() { this.clear(); }
  celebrate(_kind: 'star' | 'chapter') {}
  setMotion(_mode: Progress['motion']) {}
  setPaused(_paused: boolean) {}
  onPick(cb: (target: PickTarget) => void) { this.pick = cb; }
}
