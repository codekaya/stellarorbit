import { describe, expect, it } from 'vitest';
import {
  assets, canTake, first, free, isHeld, levels, operations, points, putBack, refusal, route, solve, take, toggle, won,
  type Level, type State,
} from './isles';

/** Plays solver steps through the same rules the game uses. */
function play(l: Level) {
  let s: State = first(l);
  for (const step of solve(l, s)!) {
    expect(route(l, s, step.from)).not.toBeNull();
    s = { ...s, at: step.from };
    if (step.kind === 'lamp') { expect(refusal(l, s, step.isle)).toBeNull(); s = toggle(s, step.isle); }
    if (step.kind === 'take') { expect(canTake(l, s)).toBe(true); s = take(s); }
    if (step.kind === 'back') s = putBack(s);
  }
  return s;
}

describe('Lift the Isles', () => {
  it.each(levels.map((l, i) => [i + 1, l] as const))('level %i is solved in its best number of moves', (_, l) => {
    expect(operations(solve(l, first(l))!)).toBe(l.best);
    expect(won(l, play(l))).toBe(true);
  });

  it('needs both lights in levels 4 and 5', () => {
    for (const l of levels.slice(3)) expect(solve({ ...l, lights: 1 }, first(l))).toBeNull();
  });

  it('level 5 has one working order: USDC, then EURC', () => {
    const taken = solve(levels[4], first(levels[4]))!.filter(s => s.kind === 'take').map(s => levels[4].isles[s.from]!.asset);
    expect(taken).toEqual(['USDC', 'EURC']);
  });

  it('never leaves the player stuck, whatever they do', () => {
    for (const l of levels) {
      const seen = new Set<string>(), queue = [first(l)];
      for (const s of queue) {
        const key = JSON.stringify(s);
        if (seen.has(key)) continue;
        seen.add(key);
        l.isles.forEach((isle, i) => {
          if (!isle) return;
          if (route(l, s, i)) queue.push({ ...s, at: i });
          if (isle.lamp && !refusal(l, s, i)) queue.push(toggle(s, i));
        });
        if (canTake(l, s)) queue.push(take(s));
        if (isHeld(s, s.at)) queue.push(putBack(s));
      }
      for (const key of seen) expect(solve(l, JSON.parse(key))).not.toBeNull();
    }
  });

  it('keeps the light locked while the asset is held, and frees it after', () => {
    const l = levels[1], usdc = assets(l)[0];
    let s: State = { at: usdc, lit: 1 << usdc, held: 0 };
    expect(free(l, s)).toBe(0);
    s = take(s);
    expect(refusal(l, s, usdc)).toBe('holding');
    s = putBack(s);
    expect(free(l, toggle(s, usdc))).toBe(1);
  });

  it('scores extra moves and hints, with a floor', () => {
    expect(points(levels[0], 3, 0)).toBe(1000);
    expect(points(levels[0], 5, 1)).toBe(760);
    expect(points(levels[0], 60, 0)).toBe(400);
  });
});
