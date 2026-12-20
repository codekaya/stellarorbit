import { describe, expect, it } from 'vitest';
import {
  execute, exploitsBlocked, move, passes, reason, rounds, start, swap, timeBonus, type Block, type Line,
} from './contract';

const lines = (order: Block[], off: Block[] = []): Line[] => order.map(block => ({ block, on: !off.includes(block) }));
const fixed = lines(['auth', 'read', 'write', 'list']);
const fixedDecoy = lines(['auth', 'read', 'write', 'list', 'decoy'], ['decoy']);

describe('kontrat-tamiri rounds', () => {
  it('escalates 4 blocks → 5 with a decoy → 3 exploits under a timer', () => {
    expect(rounds.map(r => r.order.length)).toEqual([4, 5, 5]);
    expect(rounds.map(r => r.order.includes('decoy'))).toEqual([false, true, true]);
    expect(rounds.map(r => r.tests.filter(t => t !== 'honest').length)).toEqual([2, 2, 3]);
    expect(rounds[2].timer).toBeGreaterThan(0);
  });

  it('every scrambled start lets at least one exploit through', () => {
    for (const r of rounds) expect(exploitsBlocked(start(r), r)).toBeLessThan(r.tests.length - 1);
  });

  it('the repaired contract blocks every exploit and keeps honest runs', () => {
    for (const r of rounds) {
      const good = r.order.includes('decoy') ? fixedDecoy : fixed;
      expect(r.tests.every(t => passes(good, t))).toBe(true);
    }
  });
});

describe('kontrat-tamiri rules', () => {
  it('a decoy must be switched off, not just moved', () => {
    expect(passes(lines(['auth', 'read', 'write', 'list', 'decoy']), 'forge')).toBe(false);
    expect(passes(lines(['decoy', 'auth', 'read', 'write', 'list']), 'forge')).toBe(false);
    expect(reason(lines(['auth', 'read', 'write', 'list', 'decoy']), 'forge')).toMatch(/Switch off/);
  });

  it('a late signature check lets a forged time in', () => {
    const late = lines(['read', 'write', 'auth', 'list']);
    expect(execute(late, { player: 'you', signed: false, ms: 5000 }).best).toBe(5000);
    expect(passes(late, 'forge')).toBe(false);
  });

  it('reading the old best after saving lets a slower run overwrite it', () => {
    expect(passes(lines(['auth', 'write', 'read', 'list']), 'worse')).toBe(false);
    expect(passes(lines(['auth', 'read', 'write', 'list']), 'worse')).toBe(true);
  });

  it('a list before the save lets refused runs onto the top list', () => {
    expect(passes(lines(['auth', 'read', 'list', 'write']), 'junk')).toBe(false);
  });

  it('switching blocks off is not a free fix: honest runs must still be saved and listed', () => {
    expect(passes(lines(['auth', 'read', 'write', 'list'], ['write']), 'honest')).toBe(false);
    expect(passes(lines(['auth', 'read', 'write', 'list'], ['list']), 'honest')).toBe(false);
  });

  it('scores 300 per blocked exploit plus a time bonus', () => {
    expect(exploitsBlocked(fixed, rounds[0]) * 300).toBe(600);
    expect(timeBonus(0)).toBe(200);
    expect(timeBonus(20_000)).toBe(100);
    expect(timeBonus(60_000)).toBe(0);
  });

  it('moves and swaps blocks', () => {
    expect(move(['a', 'b', 'c'], 2, 0)).toEqual(['c', 'a', 'b']);
    expect(swap(['a', 'b', 'c'], 0, 2)).toEqual(['c', 'b', 'a']);
  });
});
