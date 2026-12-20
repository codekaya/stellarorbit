import { describe, expect, it } from 'vitest';
import {
  chapter1Done, chapter2Unlocked, currentStop, fmtTime, fresh, hasProgress, isUnlocked, load, parse,
  pendingScores, recordMilestone, recordRun, save, starsFor, totalStars, unlockedAvatars, STORAGE_KEY,
} from './progress';

const memStore = () => {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), m };
};

describe('stars', () => {
  it('gives 1 for finishing, +1 skill, +1 quiz', () => {
    expect(starsFor({ skill: false, quizCorrect: false })).toBe(1);
    expect(starsFor({ skill: true, quizCorrect: false })).toBe(2);
    expect(starsFor({ skill: true, quizCorrect: true })).toBe(3);
  });

  it('keeps the best stars and best time', () => {
    const p = fresh();
    expect(recordRun(p, 'birth', { ms: 9000, skill: true, quizCorrect: true })).toMatchObject({ stars: 3, newBestStars: true, newBestTime: true });
    const r = recordRun(p, 'birth', { ms: 7000, skill: false, quizCorrect: false });
    expect(r).toMatchObject({ stars: 1, newBestStars: false, newBestTime: true });
    expect(p.stars.birth).toBe(3);
    expect(p.best.birth).toBe(7000);
    expect(totalStars(p)).toBe(3);
  });
});

describe('unlocks', () => {
  it('opens planets in order and the dojo after all five', () => {
    const p = fresh();
    expect(isUnlocked(p, 'birth')).toBe(true);
    expect(isUnlocked(p, 'fuel')).toBe(false);
    expect(currentStop(p)).toBe('birth');
    for (const id of ['birth', 'fuel', 'trust', 'bridge'] as const) recordRun(p, id, { ms: 1, skill: false, quizCorrect: false });
    expect(isUnlocked(p, 'gift')).toBe(true);
    expect(isUnlocked(p, 'dojo')).toBe(false);
    expect(chapter1Done(p)).toBe(false);
    recordRun(p, 'gift', { ms: 1, skill: false, quizCorrect: false });
    expect(isUnlocked(p, 'dojo')).toBe(true);
    expect(chapter2Unlocked(p)).toBe(true);
    expect(currentStop(p)).toBe('dojo');
  });

  it('unlocks one avatar per star', () => {
    const p = fresh();
    expect(unlockedAvatars(p)).toEqual(['54']);
    recordRun(p, 'birth', { ms: 1, skill: true, quizCorrect: true });
    expect(unlockedAvatars(p)).toHaveLength(4);
  });

  it('counts milestone stars once', () => {
    const p = fresh();
    recordMilestone(p, 'm1', false);
    expect(totalStars(p)).toBe(0);
    recordMilestone(p, 'm1', true);
    recordMilestone(p, 'm1', true);
    expect(totalStars(p)).toBe(1);
  });
});

describe('storage', () => {
  it('round-trips and survives garbage', () => {
    const s = memStore();
    expect(hasProgress(load(s))).toBe(false);
    const p = fresh();
    p.avatar = '68';
    recordRun(p, 'birth', { ms: 1234, skill: false, quizCorrect: true });
    save(s, p);
    const q = load(s);
    expect(q.avatar).toBe('68');
    expect(q.stars.birth).toBe(2);
    expect(hasProgress(q)).toBe(true);
    s.m.set(STORAGE_KEY, '{not json');
    expect(load(s)).toEqual(fresh());
    expect(parse('{"v":2}')).toEqual(fresh());
    expect(load(null)).toEqual(fresh());
  });

  it('lists only improved scores for the leaderboard', () => {
    const p = fresh();
    p.best = { birth: 5000, fuel: 9000 };
    p.submitted = { birth: 5000, fuel: 9500 };
    expect(pendingScores(p)).toEqual([['fuel', 9000]]);
  });

  it('formats times', () => {
    expect(fmtTime(12345)).toBe('12.35s');
    expect(fmtTime(75000)).toBe('1:15.0');
  });
});
