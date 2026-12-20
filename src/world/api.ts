import type { ChapterId, LessonId, Progress } from '../game/types';

export type PickTarget =
  | { kind: 'chapter'; id: ChapterId }
  | { kind: 'lesson'; id: LessonId }
  | { kind: 'timeline' }
  | { kind: 'month'; month: number } // 1..12, picked on the Timeline ring (addition to the brief)
  | { kind: 'final' };

export interface World {
  mount(el: HTMLElement): void;
  showTitle(): Promise<void>;
  showGalaxy(progress: Progress): Promise<void>;
  showChapter(id: ChapterId, progress: Progress): Promise<void>;
  focusLesson(id: LessonId): Promise<void>;       // 'final' focuses the festival island
  showTimeline(progress: Progress): Promise<void>; // pedestal glow = month has ids in progress.events
  showGift(): Promise<void>;                      // gift landing: wanderer receives a parcel on the hero island
  celebrate(kind: 'star' | 'chapter'): void;
  setMotion(mode: Progress['motion']): void;      // Settings override; 'system' follows prefers-reduced-motion
  setPaused(paused: boolean): void;               // true while a mini-game/Settings/Dojo overlay covers the world
  onPick(cb: (target: PickTarget) => void): void;
}
