import { describe, expect, it } from 'vitest';
import { first, levels, offers, points, slide, solve, type Coin, type Direction } from './coin';

describe('Sliding Coin', () => {
  it.each(levels.map((l, i) => [i + 1, l] as const))('level %i is paid in its best number of swipes', (_, l) => {
    const path = solve(l, first(l))!;
    expect(path).toHaveLength(l.best);
    let coin: Coin = first(l);
    path.forEach((d, i) => {
      const s = slide(l, coin, d);
      expect(s.end).toBe(i === path.length - 1 ? 'paid' : 'stop');
      coin = s.cells.at(-1)!;
    });
    expect(coin.money).toBe('USDC');
    expect(coin.amount).toBeGreaterThanOrEqual(l.min);
  });

  it('levels 4 to 6 have a route that reaches the friend but pays too little', () => {
    for (const l of levels.slice(3)) {
      const seen = new Set<string>(), queue = [first(l)], ends = new Set<string>();
      for (const c of queue) for (const d of [0, 1, 2, 3] as Direction[]) {
        const s = slide(l, c, d), last = s.cells.at(-1);
        ends.add(s.end);
        if (!last || s.end !== 'stop' || seen.has(JSON.stringify(last))) continue;
        seen.add(JSON.stringify(last));
        queue.push(last);
      }
      expect(ends).toContain('less');
    }
  });

  it('an offer for another currency is a wall, and the friend refuses XLM', () => {
    const l = levels[0];
    expect(slide(l, first(l), 1).cells.at(-1)!.at).toBe(15);
    expect(slide(l, { ...first(l), at: 15 }, 0).end).toBe('wrong');
    expect(slide(l, { at: 0, money: 'TRY', amount: 1 }, 0).cells.at(-1)!.at).toBe(2);
    expect(slide(l, first(l), 0).cells.at(-1)).toEqual({ at: 3, money: 'USDC', amount: 2 });
  });

  it('no level can need more than five currencies in between', () => {
    expect(new Set(Object.values(offers).flatMap(o => [o.from, o.to])).size - 2).toBeLessThanOrEqual(5);
  });

  it('scores with a floor', () => {
    expect(points(levels[0], 2, 0, 0)).toBe(1000);
    expect(points(levels[0], 40, 0, 0)).toBe(400);
  });
});
