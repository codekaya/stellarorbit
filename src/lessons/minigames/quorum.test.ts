import { describe, expect, it } from 'vitest';
import { caught, check, fewest, isQuorum, largestQuorum, link, members, need, points, rounds, split, stalled, unlink } from './quorum';

const S = (...v: number[]) => v.reduce((m, i) => m | 1 << i, 0);

describe('yeter-cogunluk rules', () => {
  it('a tower needs 2/3 of its slice, rounded up, itself included', () => {
    expect([1, 2, 3, 4, 5].map(need)).toEqual([1, 2, 2, 3, 4]);
    const slices = [S(0, 1, 2), S(1), S(2)];
    expect(isQuorum(slices, S(0, 1))).toBe(true);
    expect(isQuorum(slices, S(0))).toBe(false);
  });

  it('finds forks on the slices, not on graph connectivity', () => {
    // Everyone is connected, yet {0,1} and {2,3} each satisfy their own slices.
    const slices = [S(0, 1, 2), S(0, 1, 3), S(2, 3, 0), S(2, 3, 1)];
    expect(split(slices)?.map(members)).toEqual([[0, 1], [2, 3]]);
    expect(largestQuorum(slices, S(2, 3))).toBe(S(2, 3));
  });

  it('round 1: one bridge cannot fix the split, raising one tower\'s bar can', () => {
    const r = rounds[0];
    expect(check(r, r.slices).ok).toBe(false);
    expect(check(r, link(r.slices, 0, 2)).ok).toBe(false);
    expect(check(r, link(link(r.slices, 0, 2), 0, 3)).ok).toBe(true);
    expect(fewest(r)).toBe(2);
  });

  it('escalates 4 → 6 → 8 towers, every round solvable within budget but not in one move', () => {
    expect(rounds.map(r => r.names.length)).toEqual([4, 6, 8]);
    expect(rounds.every(r => r.names.includes('MoneyGram'))).toBe(true);
    expect(fewest(rounds[1])).toBe(3);
    expect(fewest(rounds[2], 4)).toBe(4);
    rounds.forEach(r => expect(r.budget).toBeGreaterThan(fewest(r, r.budget) - 1));
  }, 30_000);   // brute-force search: slow when the machine is busy

  it('round 3: agreement must survive the dark tower without stalls', () => {
    const r = rounds[2];
    expect(r.dark).toBe(1);
    const lark = [S(0, 1), S(0, 1), S(2), S(3)];
    expect(stalled(lark, 1)).toBe(S(0));
  });

  it('only removes bridges, never a tower from its own slice', () => {
    const s = link([S(0), S(1)], 0, 1);
    expect(unlink(s, 0, 1)).toEqual([S(0), S(1)]);
    expect(unlink(s, 0, 0)).toEqual(s);
  });

  it('scores 1000 per round minus 40 per bridge, bell within 900 ms', () => {
    expect(points(2)).toBe(920);
    expect(caught(1000, 1900)).toBe(true);
    expect(caught(1000, 1901)).toBe(false);
    expect(caught(1000, 999)).toBe(false);
  });
});
