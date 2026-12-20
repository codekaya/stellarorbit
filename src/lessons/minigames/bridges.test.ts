import { describe, expect, it } from 'vitest';
import type { PathQuote } from '../../chain/types';
import {
  closing, delivered, depths, laneOpen, laneQuotes, levels, par, points, press, solution, type Lane,
} from './bridges';

const q = (path: string[], dest: string): PathQuote => ({ from: 'XLM', to: 'USDC', sendAmount: '10', destAmount: dest, path });
const live = [q([], '1.0967'), q(['TRY'], '1.0934'), q(['BRL'], '1.0901')];
const lanes: Lane[] = [0, 1, 2];

describe('kur-koprusu levels', () => {
  it('every lane is closed at the start and can be opened', () => {
    for (const level of levels) {
      const start = level.spans.map(s => s.open);
      for (const lane of lanes) {
        expect(laneOpen(level, start, lane)).toBe(false);
        expect(Number.isFinite(par(level, start, lane))).toBe(true);
      }
    }
  });

  it('escalates: more spans and gears, fewer spare moves, a closing stop in r3', () => {
    expect(levels.map(l => l.spans.length)).toEqual([7, 11, 11]);
    expect(levels.map(l => l.gears.length)).toEqual([0, 5, 6]);
    expect(levels.map(l => l.spare)).toEqual([2, 2, 1]);
    expect(levels.map(l => l.closes)).toEqual([false, false, true]);
    expect(levels[1].amount).toBeGreaterThan(levels[0].amount);
  });

  it('gears turn one way only', () => {
    const level = levels[1];
    const start = level.spans.map(s => s.open);
    const [from, to] = level.gears[0];
    const a = press(level, start, from), b = press(level, start, to);
    expect([a[from] !== start[from], a[to] !== start[to]]).toEqual([true, true]);
    expect(b[from]).toBe(start[from]);
  });

  it('a solution found by search really opens the lane in par moves', () => {
    for (const level of levels) {
      const start = level.spans.map(s => s.open);
      for (const lane of lanes) {
        const plan = solution(level, start, lane)!;
        expect(plan).toHaveLength(par(level, start, lane));
        expect(laneOpen(level, plan.reduce((st, i) => press(level, st, i), start), lane)).toBe(true);
      }
    }
  });
});

describe('kur-koprusu quotes and scoring', () => {
  it('maps live quotes to lanes by path, unmodified', () => {
    const mapped = laneQuotes(live, ['TRY', 'BRL']);
    expect(mapped[0]).toBe(live[1]);
    expect(mapped[1]).toBe(live[0]);
    expect(mapped[2]).toBe(live[2]);
    expect(laneQuotes([live[0]], ['TRY', 'BRL'])).toEqual([undefined, live[0], undefined]);
  });

  it('r2 slippage makes the best small-amount route the worst for a big amount', () => {
    const mapped = laneQuotes(live, ['TRY', 'BRL']);
    const d = depths(mapped);
    expect(d[1]).toBeLessThan(d[2]!);
    const r2 = levels[1];
    const outs = lanes.map(l => delivered(r2, mapped[l], d[l]));
    expect(Math.max(...outs)).toBe(outs[2]);
    expect(outs[1]).toBeLessThan(outs[2] * r2.min);
    // r1 and r3 use the live quote as is.
    expect(delivered(levels[0], mapped[1])).toBeCloseTo(1.0967, 6);
  });

  it('r3 closes a stop, never the direct leg, and keeps a live route', () => {
    expect(closing(laneQuotes(live, ['TRY', 'BRL']))).toBe(0);
    expect(closing(laneQuotes([live[2]], ['TRY', 'BRL']))).toBe(0);
    expect(closing(laneQuotes([live[1]], ['TRY', 'BRL']))).toBe(2);
    expect(closing(laneQuotes([live[0], live[2]], ['TRY', 'BRL']))).toBe(2);
  });

  it('scores received ÷ best × 1000', () => {
    expect(points(1.0967, 1.0967)).toBe(1000);
    expect(points(1.0934, 1.0967)).toBe(997);
    expect(points(0, 1)).toBe(0);
  });
});
