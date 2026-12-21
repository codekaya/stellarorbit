import { describe, expect, it } from 'vitest';
import {
  ACCOUNT_MINIMUM, BASE_RESERVE, failures, FEE, levels, minimum, network,
  preview, spare, start, SURGE_FEE, XLM, type Site,
} from './reserve';

const plans: Site[][] = [
  ['gate'],
  ['market', 'gate'],
  ['oldOffer', 'oldData', 'archive', 'gate'],
  ['oldOffer', 'gate', 'archive', 'market'],
  ['archive', 'market', 'archive', 'gate'],
  ['oldData', 'oldOffer', 'gate', 'market', 'market', 'archive', 'market'],
];

function play(n: number, plan: Site[], busy = 0) {
  const level = levels[n];
  let s = start(level);
  for (const [i,id] of plan.entries()) {
    const move = preview(level, s, id, i < busy ? SURGE_FEE : FEE);
    if (move.fail || move.won) return move;
    s = move.state;
  }
  throw new Error('Unfinished plan');
}

describe('Floating Island', () => {
  levels.forEach((level,i) => {
    it(`level ${i+1} has a reachable route and a short caption`, () => {
      const result = play(i,plans[i]);
      expect(result.won).toBe(true);
      expect(result.state.leg).toBe(level.legs.length);
      expect(result.state.actions).toBe(plans[i].length);
      expect(spare(result.state)).toBeGreaterThanOrEqual(0);
      expect(level.caption.length).toBeLessThanOrEqual(90);
      expect(level.learned).toBeTruthy();
    });
  });
  it('only offers a safe first move and never spends for a preview', () => {
    const l = levels[0], s = start(l);
    expect(l.choices).toEqual(['gate']);
    expect(minimum(s)).toBe(ACCOUNT_MINIMUM);
    expect(ACCOUNT_MINIMUM).toBe(XLM);
    expect(BASE_RESERVE).toBe(XLM/2);
    const move = preview(l,s,'gate',FEE);
    expect(move.visit).toBe('gate');
    expect(move.won).toBe(true);
    expect(move.state.balance).toBe(s.balance-100);
    expect(minimum(move.state)).toBe(XLM*1.5);
    expect(s).toEqual(start(l));
  });
  it('2: a third choice exceeds the minimum balance budget', () => {
    expect(play(1,['archive','gate','market']).fail).toBe('reserve');
  });
  it('3: remove before building to pay one fee and free a half XLM', () => {
    expect(play(2,['gate']).fail).toBe('reserve');
    const l = levels[2], s = start(l);
    const removed = preview(l,s,'oldOffer',FEE);
    expect(spare(removed.state)).toBe(spare(s)+BASE_RESERVE-FEE);
    expect(() => preview(l,removed.state,'oldOffer',FEE)).toThrow();
  });
  it('4: building first leaves no spare, even to remove the old offer', () => {
    const blocked = play(3,['gate']);
    expect(blocked.fail).toBe('fee');
    expect(spare(blocked.state)).toBe(0);
    const retry = preview(levels[3],blocked.state,'oldOffer',FEE);
    expect(retry.fail).toBe('fee');
    expect(retry.state).toBe(blocked.state);
    const edge = {...start(levels[3]),balance:2.5*XLM};
    expect(preview(levels[3],edge,'gate',FEE).fail).toBe('edge');
  });
  it('5: waiting out a busy spell preserves the plan', () => {
    expect(network(levels[4],0).fee).toBe(SURGE_FEE);
    expect(network(levels[4],3500).fee).toBe(FEE);
    expect(network(levels[4],9000).fee).toBe(SURGE_FEE);
    expect(play(4,plans[4],1).won).toBe(true);
    expect(play(4,plans[4],2).fail).toBe('busy');
  });
  it('6: keep the gate, recycle the market, budget for all three stops', () => {
    expect(play(5,plans[5],1).won).toBe(true);
    expect(play(5,plans[5],2).fail).toBe('busy');
    expect(play(5,['gate','market']).fail).toBe('reserve');
  });
  it('each failure names its reserve or fee rule', () => {
    for (const line of Object.values(failures)) {
      expect(line).toMatch(/0\.5 XLM|100 stroops|fee/i);
      expect(line.length).toBeLessThanOrEqual(90);
    }
  });
});
