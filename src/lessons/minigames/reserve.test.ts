import { describe, expect, it } from 'vitest';
import { act, busy, complete, FEE, initial, minimum, points, preview, rounds, slack, SURGE_FEE, untilFlip, XLM, type Op, type State } from './reserve';

// Play a list of actions; stop at the first collapse.
function play(n: number, ops: Op[], fees: number[] = []) {
  let s: State = initial(rounds[n]);
  for (const [i, op] of ops.entries()) {
    const r = act(s, op, fees[i] ?? FEE);
    s = r.state;
    if (r.outcome !== 'ok') return { s, outcome: r.outcome };
  }
  return { s, outcome: 'ok' as const };
}
const build = (n: number) => rounds[n].tiles.flatMap((t, i) => t.need ? [{ place: t.need, tile: i }] : []);
const clear = (n: number) => rounds[n].tiles.flatMap((t, i) => t.old ? [{ remove: i }] : []);

describe('rezerv-butce rules', () => {
  it('uses the real reserve, base and fee', () => {
    const s = initial(rounds[0]);
    expect(minimum(s)).toBe(1 * XLM);
    const { state } = act(s, { place: 'trustline', tile: 1 });
    expect(minimum(state)).toBe(1.5 * XLM);
    expect(state.balance).toBe(3 * XLM - 100);
  });

  it('round 1: the plan fits, one extra item does not because of fees', () => {
    const { s, outcome } = play(0, build(0));
    expect(outcome).toBe('ok');
    expect(complete(rounds[0], s)).toBe(true);
    expect(minimum(s)).toBe(2.5 * XLM);
    expect(play(0, [...build(0), { place: 'offer', tile: 0 }]).outcome).toBe('collapse');
  });

  it('round 2: building all four with the old offer standing collapses', () => {
    expect(play(1, build(1)).outcome).toBe('collapse');
    const ok = play(1, [...clear(1), ...build(1)]);
    expect(ok.outcome).toBe('ok');
    expect(complete(rounds[1], ok.s)).toBe(true);
  });

  it('round 2: removing the old offer just before the last item also works', () => {
    const ops = build(1);
    expect(play(1, [...ops.slice(0, 3), ...clear(1), ops[3]]).outcome).toBe('ok');
  });

  it('round 3: three busy-network actions fit the slack, four do not', () => {
    const ops = [...clear(2), ...build(2)];
    expect(ops).toHaveLength(6);
    expect(play(2, ops).outcome).toBe('ok');
    expect(play(2, ops, [SURGE_FEE, SURGE_FEE, SURGE_FEE]).outcome).toBe('ok');
    expect(play(2, ops, [SURGE_FEE, SURGE_FEE, SURGE_FEE, SURGE_FEE]).outcome).toBe('collapse');
  });

  it('a tile holds one item and removing needs an item', () => {
    const s = initial(rounds[1]);
    expect(act(s, { place: 'data', tile: 1 }).outcome).toBe('invalid');
    expect(act(s, { remove: 0 }).outcome).toBe('invalid');
  });

  it('preview warns before a collapse', () => {
    const { s } = play(0, build(0));
    expect(preview(s, { place: 'data', tile: 0 })).toMatchObject({ falls: true, minimum: 3 * XLM });
  });

  it('busy windows alternate after a calm start', () => {
    const surge = rounds[2].surge!;
    expect(busy(surge, 0)).toBe(false);
    expect(busy(surge, surge.calm)).toBe(true);
    expect(busy(surge, surge.calm + surge.busy)).toBe(false);
    expect(untilFlip(surge, 100)).toBe(surge.calm - 100);
  });

  it('scores 1000 per round, XLM left and speed', () => {
    const { s } = play(0, build(0));
    expect(slack(s)).toBe(0.5 * XLM - 300);
    expect(points(s, 0)).toBe(1000 + 499 + 200);
    expect(points(s, 30_000)).toBe(1499);
  });
});
