// Rules for `gumruk`. Each ship carries a token called USDC. It is the real one
// only if its issuer and home domain match the reference board, and the
// stellar.toml at that domain lists the same issuer.
import type { AssetOption } from '../../chain/types';

export interface Ship {
  code: string;
  issuer: string;
  domain: string;
  tomlIssuer: string;   // the issuer the domain's stellar.toml vouches for
  real: boolean;
  why: string;          // shown after a wrong call
}

export interface Round { ships: Ship[]; limits?: number[]; goal: string }

const B32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
type Rand = () => number;

export function randomKey(rand: Rand) {
  return 'G' + Array.from({ length: 55 }, () => B32[Math.floor(rand() * 32)]).join('');
}

/** Same first and last 12 characters; three changes in the middle. */
export function midTwin(key: string, rand: Rand) {
  const chars = [...key];
  const spots = new Set<number>();
  while (spots.size < 3) spots.add(18 + Math.floor(rand() * 20));
  for (const i of spots) {
    let c: string;
    do c = B32[Math.floor(rand() * 32)]; while (c === chars[i]);
    chars[i] = c;
  }
  return chars.join('');
}

export const short = (key: string) => `${key.slice(0, 4)}…${key.slice(-4)}`;
export const chunks = (key: string) => key.match(/.{1,4}/g)!.join(' ');

export function rounds(options: AssetOption[], rand: Rand = Math.random): Round[] {
  const real = options.find(o => o.isReal)!;
  const decoy = (domain: string) => options.find(o => !o.isReal && o.homeDomain === domain);
  const ok: Ship = { code: 'USDC', issuer: real.issuer, domain: real.homeDomain, tomlIssuer: real.issuer, real: true, why: '' };
  const fromOption = (o: AssetOption | undefined, fallback: string, why: string): Ship => {
    const issuer = o?.issuer ?? randomKey(rand);
    return { code: 'USDC', issuer, domain: o?.homeDomain ?? fallback, tomlIssuer: issuer, real: false, why };
  };
  const fake = (domain: string, why: string): Ship => {
    const issuer = randomKey(rand);
    return { code: 'USDC', issuer, domain, tomlIssuer: issuer, real: false, why };
  };
  const twin = (): Ship => ({
    code: 'USDC', issuer: midTwin(real.issuer, rand), domain: real.homeDomain, tomlIssuer: real.issuer, real: false,
    why: `The issuer matches at both ends but differs in the middle. ${real.homeDomain} vouches for a different key.`,
  });
  const airdrop = fromOption(decoy('free-usdc-airdrop.xyz'), 'free-usdc-airdrop.xyz',
    'free-usdc-airdrop.xyz is not the board\'s domain, and its issuer is a different key.');
  const dash = fromOption(decoy('stellarorbit-github.io'), 'stellarorbit-github.io',
    'stellarorbit-github.io uses a dash where the real domain has a dot.');
  const zero = fromOption(decoy('stellar0rbit.github.io'), 'stellar0rbit.github.io',
    'stellar0rbit.github.io has a zero where the real domain has the letter o.');
  return [
    {
      goal: 'Accept only ships whose issuer and domain match the board. Reject the rest.',
      ships: [{ ...ok }, airdrop, fake('usdc-giveaway.top', 'usdc-giveaway.top is not the board\'s domain.'), { ...ok },
        fake('claim-free-usdc.net', 'claim-free-usdc.net is not the board\'s domain.')],
    },
    {
      goal: 'Look-alike domains now. Read every letter of the domain against the board.',
      ships: [dash, { ...ok }, zero, fake('stellarorbit.gitbub.io', 'stellarorbit.gitbub.io has "gitbub", not "github".'), { ...ok }],
    },
    {
      goal: 'Same domain, fake issuers that differ only mid-string. Press I to compare the full key. The clock shrinks.',
      ships: [twin(), { ...ok }, twin(), { ...ok }, twin(), { ...ok }],
      limits: [10_000, 9_000, 8_000, 7_000, 6_500, 6_000],
    },
  ];
}

export function correct(ship: Ship, accept: boolean) {
  return ship.real === accept;
}

/** Each right call: 100 plus a speed bonus that runs out after 8 s. */
export function points(ms: number) {
  return 100 + Math.max(0, 100 - Math.floor(ms / 80));
}
