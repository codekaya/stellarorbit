import { CHAPTERS, LESSON_META, chapterState, lessonState } from './chapters';
import type { ChapterId, LessonId, Progress, View } from './types';

export function route(view: View): string {
  return '#/' + view.screen + ('id' in view ? '/' + view.id : '');
}

export function parseRoute(hash: string): View | null {
  const match = /^#\/(\w+)(?:\/([\w-]+))?$/.exec(hash);
  if (!match) return null;
  const [,screen,id] = match;
  if (screen === 'chapter' && Object.hasOwn(CHAPTERS, id)) return { screen, id: id as ChapterId };
  if (screen === 'lesson' && Object.hasOwn(LESSON_META, id)) return { screen, id: id as LessonId };
  if (!id && (screen === 'title' || screen === 'galaxy' || screen === 'settings' ||
    screen === 'dojo' || screen === 'timeline')) return { screen };
  return null;
}

export function accessible(view: View, progress: Progress): View {
  if (view.screen === 'lesson' && lessonState(progress, view.id) === 'locked') {
    const id = LESSON_META[view.id].chapter;
    view = id === 'final' ? { screen: 'galaxy' } : { screen: 'chapter', id };
  }
  if (view.screen === 'chapter' && chapterState(progress, view.id) === 'locked') return { screen: 'galaxy' };
  return view;
}
