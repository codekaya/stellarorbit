import { describe, expect, it } from 'vitest';
import { allowed, blocks, check, fresh, nextDay, points, rounds, type Cond, type Rule, type Who } from './bottle';

const c = (kind: Cond['kind'], day = 3): Cond => ({ kind, day });
const r = (who: Who, a: Cond, op: Rule['op'] = 'none', b: Cond = c('any')): Rule => ({ who, a, op, b });

// The shortest labels that satisfy each brief.
const solutions: Rule[][] = [
  [r('Ana', c('before', 4))],
  [r('Ben', c('before', 3)), r('Cleo', c('notbefore', 3), 'and', c('before', 6))],
  [r('Ana', c('before', 5)), r('Ben', c('before', 5)),
    r('Cleo', c('notbefore', 2), 'and', c('before', 5)), r('You', c('notbefore', 5))],
];

describe('sise-mesaj rounds', () => {
  it('escalates: one friend, two friends with windows, three friends + stranger + refund', () => {
    expect(rounds.map(x => x.rules.length)).toEqual([1, 2, 4]);
    expect(rounds[2].scenarios.some(s => s.attempts.some(a => a.who === 'Stranger'))).toBe(true);
    expect(rounds[2].scenarios.some(s => s.attempts.some(a => a.who === 'You'))).toBe(true);
  });

  it('the starting label always fails, so no round passes without building', () => {
    for (const round of rounds) expect(check(fresh(round), round)).not.toBeNull();
  });

  it('each brief has a working label', () => {
    rounds.forEach((round, i) => expect(check(solutions[i], round)).toBeNull());
  });

  it('r3 rejects a label that skips the day-5 deadline (agy review)', () => {
    const lazy = [r('Ana', c('any')), r('Ben', c('any')), r('Cleo', c('notbefore', 2)), r('You', c('notbefore', 5))];
    expect(check(lazy, rounds[2])).toMatchObject({ kind: 'wrong', scenario: 3 });
  });

  it('r3 starts with an "Anyone" row that lets the stranger in', () => {
    const f = check(fresh(rounds[2]), rounds[2])!;
    expect(f).toMatchObject({ kind: 'wrong', attempt: { who: 'Stranger' } });
  });
});

describe('sise-mesaj rules', () => {
  it('reads before / NOT before / AND / OR like claimable-balance predicates', () => {
    const window = [r('Cleo', c('notbefore', 3), 'and', c('before', 6))];
    expect([2, 3, 5, 6].map(d => allowed(window, 'Cleo', d))).toEqual([false, true, true, false]);
    const either = [r('Ben', c('before', 2), 'or', c('notbefore', 6))];
    expect([1, 3, 6].map(d => allowed(either, 'Ben', d))).toEqual([true, false, true]);
    expect(allowed(window, 'Ben', 4)).toBe(false);
    expect(allowed([r('Anyone', c('any'))], 'Stranger', 1)).toBe(true);
    expect(allowed([r('Nobody', c('any'))], 'Ana', 1)).toBe(false);
  });

  it('a friend turned away is a blocked failure; an early wrong claim is a wrong failure', () => {
    expect(check([r('Ben', c('any')), r('Cleo', c('any'))], rounds[1])).toMatchObject({ kind: 'wrong', scenario: 1 });
    expect(check([r('Ben', c('before', 3)), r('Cleo', c('before', 1))], rounds[1])).toMatchObject({ kind: 'blocked', scenario: 1 });
  });

  it('scores 1000 per round minus 50 per block', () => {
    expect(solutions.map(blocks)).toEqual([1, 5, 8]);
    expect(points(solutions[0])).toBe(950);
    expect(solutions.reduce((s, x) => s + points(x), 0)).toBe(2300);
  });

  it('days cycle 1 to 7', () => {
    expect(nextDay(7)).toBe(1);
    expect(nextDay(1, -1)).toBe(7);
  });
});
