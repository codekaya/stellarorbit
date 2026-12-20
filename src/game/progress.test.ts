import { describe, expect, it } from 'vitest';
import { award, fresh, load, MIN_BOARD_MS, parse, save, starsFor, STORAGE_KEY, V1_KEY } from './progress';
import { keys } from '../lessons/content/lessons';
import type { Lesson, Resume } from './types';

const hash = 'a'.repeat(64);
const tx = { hash, explorerUrl: 'https://stellar.expert/explorer/testnet/tx/' + hash };

describe('progress load', () => {
  it('returns fresh progress for missing, broken or invalid data and never throws', () => {
    for (const raw of [null, '', '{', '[]', '42', '{"v":3}', JSON.stringify({ ...fresh(), motion: 'fast' }),
      JSON.stringify({ ...fresh(), stars: { 'c1-keys': 7 } }),
      JSON.stringify({ ...fresh(), resume: { lesson: 'c1-keys', step: 'quiz' } }),
      JSON.stringify({ ...fresh(), view: { screen: 'lesson', id: 'nope' } })])
      expect(parse(raw)).toEqual(fresh());
  });

  it('round-trips valid progress', () => {
    const p = { ...fresh(), stars: { 'c1-keys': 2 as const }, txs: { 'c1-keys': tx },
      resume: { lesson: 'c1-keys' as const, step: 'proof' as const, result: { won: true, score: 3000, ms: 40_000 }, tx } };
    expect(parse(JSON.stringify(p))).toEqual(p);
  });

  it('migrates v1 boards to their lessons', () => {
    const p = parse(JSON.stringify({ v: 1, stars: { birth: 3, nav: 2 }, best: { birth: 1234 },
      submitted: {}, txs: { birth: tx.explorerUrl }, muted: true }));
    expect(p.v).toBe(2);
    expect(p.muted).toBe(true);
    expect(Object.values(p.stars)).toEqual([3]);
    expect(Object.values(p.txs)).toEqual([tx]);
  });
});

describe('progress storage', () => {
  it('saves to so.v2.progress and reads v1 only when no v2 record exists', () => {
    const store = new Map<string, string>();
    globalThis.localStorage = {
      getItem: k => store.get(k) ?? null, setItem: (k, v) => void store.set(k, v),
    } as Storage;
    store.set(V1_KEY, JSON.stringify({ v: 1, stars: { birth: 3 }, best: {}, submitted: {}, muted: false }));
    expect(STORAGE_KEY).toBe('so.v2.progress');
    const migrated = load();
    expect(Object.values(migrated.stars)).toEqual([3]);
    save(migrated);
    expect(store.has(STORAGE_KEY)).toBe(true);
    store.set(V1_KEY, 'v1 stays untouched');
    expect(load().stars).toEqual(migrated.stars);
    expect(store.get(V1_KEY)).toBe('v1 stays untouched');
    expect(load(STORAGE_KEY + '.mock', null)).toEqual(fresh());
    Reflect.deleteProperty(globalThis, 'localStorage');
  });
});

describe('stars', () => {
  const attempt = (score: number, quizFirstTry: boolean): Resume =>
    ({ lesson: 'c1-keys', step: 'quiz', result: { won: true, score, ms: 1000 }, quizFirstTry });

  it('gives one for the win, one for a first-try quiz and one for a good score', () => {
    const good = keys.minigame.goodScore;
    expect(starsFor(keys, attempt(good - 1, false))).toBe(1);
    expect(starsFor(keys, attempt(good - 1, true))).toBe(2);
    expect(starsFor(keys, attempt(good, true))).toBe(3);
    expect(starsFor(keys, { lesson: 'c1-keys', step: 'quiz' })).toBe(0);
  });

  it('keeps the best result and unlocks timeline events on the first star', () => {
    const lesson: Lesson = { ...keys, timelineEventIds: ['01-test'] };
    const p = fresh();
    p.resume = attempt(lesson.minigame.goodScore, true);
    award(p, lesson);
    expect(p.stars['c1-keys']).toBe(3);
    expect(p.events).toEqual(['01-test']);
    expect(p.resume?.step).toBe('stars');
    p.resume = attempt(0, false);
    award(p, lesson);
    expect(p.stars['c1-keys']).toBe(3);
    expect(p.events).toEqual(['01-test']);
  });

  it('keeps only plausible, unhooked times as board times (testnet leaderboard guard)', () => {
    const won = (ms: number, hooked = false): Resume =>
      ({ lesson: 'c1-keys', step: 'quiz', result: { won: true, score: 1, ms, ...(hooked ? { hooked: true } : {}) }, quizFirstTry: true });
    const p = fresh();
    p.resume = won(MIN_BOARD_MS - 1);
    award(p, keys);
    expect(p.bestMs['c1-keys']).toBeUndefined();
    p.resume = won(9000, true);
    award(p, keys);
    expect(p.bestMs['c1-keys']).toBeUndefined();
    expect(p.stars['c1-keys']).toBeGreaterThan(0);
    p.resume = won(9000);
    award(p, keys);
    expect(p.bestMs['c1-keys']).toBe(9000);
  });

  it('a hooked result stays hooked after a reload', () => {
    const p = fresh();
    p.resume = { lesson: 'c1-keys', step: 'quiz', result: { won: true, score: 1, ms: 9000, hooked: true } as never };
    const back = parse(JSON.stringify(p));
    award(Object.assign(back, { resume: { ...back.resume!, quizFirstTry: true } }), keys);
    expect(back.bestMs['c1-keys']).toBeUndefined();
  });
});
