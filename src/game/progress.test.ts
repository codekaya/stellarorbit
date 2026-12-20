import { describe, expect, it } from 'vitest';
import { award, fresh, parse, starsFor } from './progress';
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
});
