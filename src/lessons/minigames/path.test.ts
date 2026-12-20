import { describe, expect, it } from 'vitest';
import { answer, choices, optimum, outcome, points, rounds, trace } from './path';

describe('donen-yol rounds', () => {
  it('escalates 2 → 3 → 4 rings with fewer spare moves', () => {
    expect(rounds.map(r => r.rings.length)).toEqual([2, 3, 4]);
    expect(rounds.map(r => r.spare)).toEqual([4, 2, 1]);
  });

  it('every round is solvable, but not at the start', () => {
    for (const round of rounds) {
      const par = optimum(round);
      expect(Number.isFinite(par)).toBe(true);
      expect(par).toBeGreaterThan(0);
      expect(trace(round, round.rings.map(r => r.start)).complete).toBe(false);
    }
  });

  it('each round needs both keys and all three stops on the path', () => {
    for (const round of rounds) {
      const items = round.rings.flatMap(r => r.tracks.flatMap(t => t.items.map(([, i]) => i)));
      expect(items.filter(i => i === 'public' || i === 'secret').sort()).toEqual(['public', 'secret']);
      expect(items).toHaveLength(5);
    }
  });

  it('places the stops on different rings each round', () => {
    const ringOf = (n: number, item: string) =>
      rounds[n].rings.findIndex(r => r.tracks.some(t => t.items.some(([, i]) => i === item)));
    expect(new Set(rounds.map((_, n) => ringOf(n, 'chest'))).size).toBeGreaterThan(1);
    expect(new Set(rounds.map((_, n) => ringOf(n, 'sign'))).size).toBeGreaterThan(1);
  });
});

describe('donen-yol rules', () => {
  const round = rounds[0];
  const start = round.rings.map(r => r.start);

  it('loses when the move limit is used without a complete path', () => {
    expect(outcome(round, start, 5, 6)).toBe('turn');
    expect(outcome(round, start, 6, 6)).toBe('lost');
  });

  it('scores 1000 per round, minus 50 per move over par, plus a time bonus', () => {
    expect(points(2, 2, 0)).toBe(1200);
    expect(points(2, 4, 0)).toBe(1100);
    expect(points(2, 2, 25_000)).toBe(1000);
    expect(points(2, 3, 10_000)).toBe(1050);
  });

  it('accepts only safe key handling', () => {
    expect(answer('sign', 0)).toBe(true);
    expect(answer('sign', 1)).toBe(false);
    expect(answer('chest', 1)).toBe(true);
    expect(answer('chest', 0)).toBe(false);
    expect(answer('parcel', 0)).toBe(true);
    expect(answer('parcel', 1)).toBe(false);
    expect(answer('signature', 2)).toBe(true);
    expect(answer('signature', 1)).toBe(false);
    expect(choices.parcel.options).toHaveLength(3);
  });
});
