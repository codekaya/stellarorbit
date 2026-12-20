import { afterEach, describe, expect, it } from 'vitest';
import { BOARD, CHAPTERS, LESSON_META, PLAYABLE, chapterState, lessonState, playable, setUnlockAll } from './chapters';
import type { LessonId, Progress } from './types';

const chapters = Object.values(CHAPTERS);
const lessons = chapters.flatMap(c => c.lessons);

function progress(completed: LessonId[] = []): Progress {
  const stars: Progress['stars'] = {};
  for (const id of completed) stars[id] = 1;
  return {
    v: 2, stars, bestMs: {}, submitted: {}, txs: {}, events: [], read: [],
    resume: null, view: { screen: 'title' }, muted: false, motion: 'system',
  };
}

describe('curriculum', () => {
  it('uses the English display titles in curriculum order', () => {
    expect(chapters.map(c => c.title)).toEqual([
      'First Orbit', 'Money World', 'Wall Street Onchain', "Tomorrow's Network",
    ]);
    expect(lessons.map(id => LESSON_META[id].title)).toEqual([
      'Two Keys', 'Fuel & Reserve', 'Five-Second Pages', 'Check the Issuer',
      'Exchange Bridges', 'Message in a Bottle', 'Code That Keeps Score',
      'The Real Dollar', 'Cash In, Cash Out', 'Money Home', "A Bank's Own Dollar",
      'An Island Economy', 'Doors In', 'Funds as Tokens', 'Wall Street Plumbing',
      'Prices from Outside', 'Pools Built In', 'The Public Brake', 'Three Bad Days',
      'Prove It, Show Nothing', 'Hand Over the Pen', 'Unjam the Vote', 'Locks for Tomorrow',
      'Robots Pay Their Way', 'Six Upgrades',
    ]);
    expect(LESSON_META.final.title).toBe('Meridian Lisbon');
  });

  it('gives each island a unique seed using one-based chapter and lesson numbers', () => {
    expect(chapters.map(c => c.lessons.length)).toEqual([7, 6, 6, 6]);
    chapters.forEach((c, i) => {
      c.lessons.forEach((id, j) => {
        expect(LESSON_META[id]).toMatchObject({ chapter: c.id, seed: 100 * (i + 1) + j + 1 });
      });
    });
    expect(LESSON_META.final).toMatchObject({ chapter: 'final', seed: 500 });
    expect(new Set(Object.values(LESSON_META).map(m => m.seed)).size).toBe(26);
  });

  it('maps only the five supported lessons to score boards', () => {
    expect(BOARD).toEqual({
      'c1-keys': 'birth', 'c1-lumens': 'fuel', 'c1-assets': 'trust', 'c1-dex': 'bridge', 'c1-gifts': 'gift',
    });
  });
});

describe('unlocks', () => {
  afterEach(() => setUnlockAll(false));

  it('starts on Two Keys and requires a star to move forward', () => {
    const p = progress();
    p.stars['c1-keys'] = 0;
    expect(chapterState(p, 'ch1')).toBe('open');
    expect(lessonState(p, 'c1-keys')).toBe('current');
    expect(lessonState(p, 'c1-lumens')).toBe('locked');
    p.stars['c1-keys'] = 3;
    expect(lessonState(p, 'c1-keys')).toBe('done');
    expect(lessonState(p, 'c1-lumens')).toBe('current');
    expect(lessonState(p, 'c1-ledgers')).toBe('locked');
  });

  it('keeps chapters without playable lessons, and the Final, as Coming soon', () => {
    const p = progress(CHAPTERS.ch1.lessons);
    expect(PLAYABLE).toEqual(['ch1']);
    expect(chapterState(p, 'ch1')).toBe('done');
    for (const c of chapters.filter(c => !playable(c.id))) {
      expect(chapterState(p, c.id)).toBe('locked');
      expect(lessonState(p, c.lessons[0])).toBe('locked');
    }
    setUnlockAll(true);
    for (const c of chapters.filter(c => !playable(c.id))) expect(chapterState(p, c.id)).toBe('locked');
    expect(lessonState(progress(lessons), 'final')).toBe('locked');
  });

  it('unlock=all opens every lesson of the playable chapters and keeps finished ones done', () => {
    const p = progress(['c1-ledgers']);
    setUnlockAll(true);
    expect(lessonState(p, 'c1-keys')).toBe('current');
    expect(lessonState(p, 'c1-lumens')).toBe('open');
    expect(lessonState(p, 'c1-ledgers')).toBe('done');
    expect(lessonState(p, 'c1-contracts')).toBe('open');
    setUnlockAll(false);
    expect(lessonState(p, 'c1-lumens')).toBe('locked');
    expect(lessonState(p, 'c1-ledgers')).toBe('done');
  });

  it('keeps a completed Final done', () => {
    const p = progress(lessons);
    p.stars.final = 1;
    expect(lessonState(p, 'final')).toBe('done');
    expect(lessonState(progress(['final']), 'final')).toBe('done');
  });
});
