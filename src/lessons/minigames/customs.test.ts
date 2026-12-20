import { describe, expect, it } from 'vitest';
import type { AssetOption } from '../../chain/types';
import { chunks, correct, midTwin, points, randomKey, rounds, short } from './customs';

let seed = 7;
const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const domains = ['stellarorbit.github.io', 'stellarorbit-github.io', 'stellar0rbit.github.io', 'free-usdc-airdrop.xyz'];
const options: AssetOption[] = domains.map((homeDomain, i) => ({
  id: i ? 'decoy-' + i : 'real', code: 'USDC', issuer: randomKey(rand), homeDomain, label: 'Orbit Dollar', isReal: !i,
}));
const real = options[0];

describe('gumruk rules', () => {
  const r = rounds(options, rand);

  it('uses the real option and all three on-chain decoys', () => {
    const ships = r.flatMap(x => x.ships);
    for (const o of options.slice(1)) expect(ships.some(s => s.issuer === o.issuer && s.domain === o.homeDomain && !s.real)).toBe(true);
    expect(ships.filter(s => s.real).every(s => s.issuer === real.issuer && s.domain === real.homeDomain)).toBe(true);
  });

  it('escalates: obvious fakes, look-alike domains, then mid-string issuers on a shrinking clock', () => {
    expect(r[0].ships.some(s => s.domain === 'free-usdc-airdrop.xyz')).toBe(true);
    expect(r[1].ships.filter(s => !s.real).map(s => s.domain)).toEqual(expect.arrayContaining(['stellarorbit-github.io', 'stellar0rbit.github.io']));
    const twins = r[2].ships.filter(s => !s.real);
    for (const t of twins) {
      expect(t.domain).toBe(real.homeDomain);
      expect(short(t.issuer)).toBe(short(real.issuer));
      expect(t.issuer.slice(0, 12)).toBe(real.issuer.slice(0, 12));
      expect(t.issuer).not.toBe(real.issuer);
      expect(t.tomlIssuer).toBe(real.issuer);
    }
    const limits = r[2].limits!;
    expect(limits).toHaveLength(r[2].ships.length);
    expect([...limits].sort((a, b) => b - a)).toEqual(limits);
  });

  it('every round needs both accepts and rejects, and ends on the real ship', () => {
    for (const x of r) {
      expect(x.ships.some(s => s.real)).toBe(true);
      expect(x.ships.some(s => !s.real)).toBe(true);
    }
    expect(r[2].ships.at(-1)!.real).toBe(true);
  });

  it('a strike for a fake accepted or a real one rejected', () => {
    const fake = r[0].ships.find(s => !s.real)!;
    expect(correct(fake, true)).toBe(false);
    expect(correct(fake, false)).toBe(true);
    expect(correct(r[0].ships[0], false)).toBe(false);
  });

  it('mid twins keep valid keys', () => {
    const t = midTwin(real.issuer, rand);
    expect(t).toMatch(/^G[A-Z2-7]{55}$/);
    expect([...t].filter((c, i) => c !== real.issuer[i])).toHaveLength(3);
    expect(chunks('GABCDEFG')).toBe('GABC DEFG');
  });

  it('scores 100 per right call plus a speed bonus', () => {
    expect(points(0)).toBe(200);
    expect(points(4000)).toBe(150);
    expect(points(9000)).toBe(100);
  });
});
