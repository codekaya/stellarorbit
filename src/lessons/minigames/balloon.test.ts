import { expect, it } from 'vitest';
import { checkpoints, drop, flight, line, reserve, step, type Flight } from './balloon';

function follow(f: Flight) {
  for (let i=0; i<65*60 && !f.done; i++) step(f, f.y > line(f.level, f.at));
  expect(f.done).toBe(true);
}

it('reaches both gates by holding below the lumen curve', () => {
  follow(flight(1));
  const second = flight(2);
  follow(second);
  expect(second.cargo).toEqual(['USDC']);
});

it('lands the first flight even with no input or a continuous hold', () => {
  for (const hold of [false,true]) {
    const f = flight(1);
    for (let i=0; i<43*60; i++) step(f,hold);
    expect(f.done).toBe(true);
  }
});

it('hooking and releasing a crate moves the lock by 0.5 XLM', () => {
  const f = flight(2);
  for (let i=0; i<9*60; i++) step(f, f.y > line(2,f.at));
  expect(reserve(f)).toBe(1.5);
  const gold = f.fuel - reserve(f);
  drop(f);
  expect(reserve(f)).toBe(1);
  expect(f.fuel - reserve(f)).toBeCloseTo(gold + .5);
});

it('can drop excess cargo and finish from every lantern even with three crates', () => {
  for (const at of checkpoints) {
    const f = flight(2);
    f.checkpoint = f.at = at;
    f.y = line(2,at);
    f.parcels = [];
    f.cargo = ['EURC','USDC','AQUA'];
    f.fuel = reserve(f);
    drop(f);
    drop(f);
    follow(f);
  }
});
