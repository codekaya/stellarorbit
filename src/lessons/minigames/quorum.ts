// Rules for `yeter-cogunluk`. A tower's slice is the set of towers it trusts,
// itself included. It accepts a ledger when at least 2/3 of its slice
// (rounded up) accepts. The network agrees when no two quorums are disjoint.
// Sets are bitmasks over at most 8 towers.

export const need = (size: number) => Math.ceil(size * 2 / 3);
const bits = (m: number) => { let n = 0; for (; m; m &= m - 1) n++; return n; };
export const members = (m: number) => [...Array(8).keys()].filter(i => m >> i & 1);

export type Slices = number[]; // slices[v]: mask of towers v trusts, v included

export function satisfied(slices: Slices, v: number, q: number) {
  return bits(slices[v] & q) >= need(bits(slices[v]));
}

export function isQuorum(slices: Slices, q: number) {
  return q !== 0 && members(q).every(v => satisfied(slices, v, q));
}

/** The largest quorum inside `set` (0 if none): drop unsatisfied towers until stable. */
export function largestQuorum(slices: Slices, set: number) {
  let q = set;
  for (let changed = true; changed && q;) {
    changed = false;
    for (const v of members(q)) if (!satisfied(slices, v, q)) { q &= ~(1 << v); changed = true; }
  }
  return q;
}

/** Two disjoint quorums of live towers (a dark tower never votes), smallest first; null if none. */
export function split(slices: Slices, dark = -1): [number, number] | null {
  const all = (1 << slices.length) - 1;
  const live = dark < 0 ? all : all & ~(1 << dark);
  const masks = [...Array(all).keys()].map(m => m + 1).filter(m => (m & live) === m)
    .sort((a, b) => bits(a) - bits(b) || a - b);
  for (const q of masks) {
    if (!isQuorum(slices, q)) continue;
    const other = largestQuorum(slices, live & ~q);
    if (other) return [q, other];
  }
  return null;
}

/** Towers that stall when `dark` stops voting: they can no longer reach their threshold. */
export function stalled(slices: Slices, dark: number) {
  const live = ((1 << slices.length) - 1) & ~(1 << dark);
  return live & ~largestQuorum(slices, live);
}

export interface Round {
  names: string[];
  slices: Slices;     // starting trust
  budget: number;     // bridges you may build
  limit: number;      // ms
  dark?: number;      // r3: this tower goes dark and agreement must survive
  goal: string;       // concrete goal line shown above the game
}

export type Check = { ok: true } | { ok: false; why: 'split'; groups: [number, number] }
  | { ok: false; why: 'dark-split'; groups: [number, number] } | { ok: false; why: 'stall'; towers: number };

export function check(round: Round, slices: Slices): Check {
  const s = split(slices);
  if (s) return { ok: false, why: 'split', groups: s };
  if (round.dark === undefined) return { ok: true };
  const d = split(slices, round.dark);
  if (d) return { ok: false, why: 'dark-split', groups: d };
  const st = stalled(slices, round.dark);
  if (st) return { ok: false, why: 'stall', towers: st };
  return { ok: true };
}

/** A bridge from `from` to `to` adds `to` to the slice of `from`. */
export function link(slices: Slices, from: number, to: number): Slices {
  return slices.map((m, v) => v === from ? m | 1 << to : m);
}
export function unlink(slices: Slices, from: number, to: number): Slices {
  return slices.map((m, v) => v === from && v !== to ? m & ~(1 << to) : m);
}

/** Fewest bridges that make the round pass (search up to `max`); Infinity if none. */
export function fewest(round: Round, max = round.budget) {
  const n = round.slices.length;
  const edges: [number, number][] = [];
  for (let a = 0; a < n; a++) for (let b = 0; b < n; b++)
    if (a !== b && !(round.slices[a] >> b & 1)) edges.push([a, b]);
  function go(slices: Slices, from: number, left: number): boolean {
    if (check(round, slices).ok) return true;
    if (!left) return false;
    for (let i = from; i < edges.length; i++)
      if (go(link(slices, ...edges[i]), i + 1, left - 1)) return true;
    return false;
  }
  for (let k = 0; k <= max; k++) if (go(round.slices, 0, k)) return k;
  return Infinity;
}

const S = (...v: number[]) => v.reduce((m, i) => m | 1 << i, 0);

export const rounds: Round[] = [
  {
    names: ['MoneyGram', 'Harbor', 'Mill', 'Orchard'],
    slices: [S(0, 1), S(0, 1), S(2, 3), S(2, 3)],
    budget: 4, limit: 45_000,
    goal: 'Two pairs agree alone. Give MoneyGram 2 bridges, to Mill and Orchard, so it needs them.',
  },
  {
    names: ['MoneyGram', 'Harbor', 'Mill', 'Orchard', 'Quarry', 'Kiln'],
    slices: [S(0, 1, 2), S(0, 1, 2), S(0, 1, 2), S(3, 4, 5), S(3, 4, 5), S(3, 4, 5)],
    budget: 5, limit: 55_000,
    goal: 'Two triangles agree alone. Raise the bar of one triangle: it should need the other one.',
  },
  {
    names: ['MoneyGram', 'Harbor', 'Mill', 'Orchard', 'Quarry', 'Kiln', 'Ferry', 'Lark'],
    slices: [S(0, 1), S(0, 1), S(2, 3), S(2, 3), S(4, 5, 6), S(4, 5, 6), S(4, 5, 6), S(7, 0)],
    budget: 6, limit: 70_000, dark: 1,
    goal: 'Join the three groups. Harbor will go dark, so nobody may depend on Harbor alone.',
  },
];

/** rounds solved × 1000 − bridges × 40 + rhythm bonus (paid separately per caught ledger). */
export function points(bridges: number) {
  return 1000 - 40 * bridges;
}

export const CATCH_MS = 900;
export const BELL_BONUS = 200;
/** A tap catches a ledger when it lands within 900 ms after the close. */
export function caught(closeAt: number, tapAt: number) {
  return tapAt >= closeAt && tapAt - closeAt <= CATCH_MS;
}
