// Rules for Lift the Isles (`rezerv-butce`): a light raises an isle one step, and
// Wick walks between neighbouring isles of the same height.
// Teaches: 1. An open trustline locks 0.5 XLM (one light), and closing it frees the light.
// 2. While it holds an asset it cannot be closed. 3. 1 XLM always stays in the account,
// and every open or close is one operation with a tiny fee.
export type Asset = 'USDC' | 'EURC';
export interface Isle { height: number; lamp: boolean; asset?: Asset }
export interface Level {
  width: number;
  lights: number;                 // free lights, 0.5 XLM each (example balance)
  isles: (Isle | null)[];         // row by row; null is open sky
  start: number;
  gate: number;
  best: number;                   // fewest light operations
}
/** One bit per isle: `lit` lamps, and `held` assets taken from their isle. */
export interface State { at: number; lit: number; held: number }

/** "S0o" start, height 0, lamp. "G2" gate. "1A" USDC isle, "1B" EURC isle. "." open sky. */
export function level(lights: number, best: number, map: string): Level {
  const rows = map.split('/').map(row => row.trim().split(/\s+/));
  const cells = rows.flat();
  return {
    width: rows[0].length, lights, best,
    isles: cells.map(c => c === '.' ? null : {
      height: Number(c.match(/\d/)![0]), lamp: /[oAB]$/.test(c),
      ...(c.endsWith('A') ? { asset: 'USDC' as const } : c.endsWith('B') ? { asset: 'EURC' as const } : {}),
    }),
    start: cells.findIndex(c => c[0] === 'S'),
    gate: cells.findIndex(c => c[0] === 'G'),
  };
}

export const levels: Level[] = [
  level(1, 3, 'S0o 1o G2'),
  level(1, 3, '0o 1 G1 / S1 0 0A'),
  level(1, 5, '1A 2 G2 / 0 1 1o / S0o 1 0'),
  level(2, 5, '2 1o G1 / 1A 1o 0o / S0 0 0'),
  level(2, 6, '1o 0B G1 / 0 0 1o / S0 2 1A'),
];

const bit = (bits: number, i: number) => (bits >> i & 1) === 1;
export const isLit = (s: State, isle: number) => bit(s.lit, isle);
export const isHeld = (s: State, isle: number) => bit(s.held, isle);
export const height = (l: Level, s: State, isle: number) => l.isles[isle]!.height + Number(isLit(s, isle));
export const first = (l: Level): State => ({ at: l.start, lit: 0, held: 0 });
export const assets = (l: Level) => l.isles.flatMap((isle, i) => isle?.asset ? [i] : []);
export const ready = (l: Level, s: State) => assets(l).every(i => isHeld(s, i));
export const won = (l: Level, s: State) => s.at === l.gate && ready(l, s);

export function count(bits: number) {
  let n = 0;
  for (; bits; bits >>= 1) n += bits & 1;
  return n;
}
export const free = (l: Level, s: State) => l.lights - count(s.lit);

export function neighbours(l: Level, isle: number) {
  const x = isle % l.width, out = [isle - l.width, isle + l.width];
  if (x > 0) out.push(isle - 1);
  if (x < l.width - 1) out.push(isle + 1);
  return out.filter(n => l.isles[n]);
}

/** Shortest walk over isles of the same height, start included; null if there is none. */
export function route(l: Level, s: State, to: number): number[] | null {
  const from = new Map<number, number>([[s.at, -1]]);
  for (const here of from.keys()) {
    if (here === to) break;
    for (const n of neighbours(l, here))
      if (!from.has(n) && height(l, s, n) === height(l, s, here)) from.set(n, here);
  }
  if (!from.has(to)) return null;
  const path = [to];
  while (path[0] !== s.at) path.unshift(from.get(path[0])!);
  return path;
}
export const reachable = (l: Level, s: State) => l.isles.flatMap((isle, i) => isle && route(l, s, i) ? [i] : []);

export type Refusal = 'far' | 'no-light' | 'holding' | null;
/** Why this lamp cannot be switched now, or null. */
export function refusal(l: Level, s: State, isle: number): Refusal {
  if (isle !== s.at && !neighbours(l, s.at).includes(isle)) return 'far';
  if (isHeld(s, isle)) return 'holding';
  return !isLit(s, isle) && free(l, s) < 1 ? 'no-light' : null;
}
export const toggle = (s: State, isle: number): State => ({ ...s, lit: s.lit ^ 1 << isle });
export const canTake = (l: Level, s: State) => !!l.isles[s.at]!.asset && isLit(s, s.at) && !isHeld(s, s.at);
export const take = (s: State): State => ({ ...s, held: s.held | 1 << s.at });
export const putBack = (s: State): State => ({ ...s, held: s.held & ~(1 << s.at) });

export type Step = { kind: 'lamp'; isle: number; from: number } | { kind: 'take' | 'back'; from: number } | { kind: 'gate'; from: number };

/** Fewest light operations from any position; walking, taking and putting back are free. */
export function solve(l: Level, from: State): Step[] | null {
  type Node = { s: State; steps: Step[] };
  const key = (s: State) => `${s.at},${s.lit},${s.held}`;
  const seen = new Set<string>();
  const spread = (seeds: Node[]) => {
    const all: Node[] = [];
    const add = (s: State, steps: Step[]) => {
      if (!seen.has(key(s))) { seen.add(key(s)); all.push({ s, steps }); }
    };
    seeds.forEach(n => add(n.s, n.steps));
    for (const { s, steps } of all) {
      for (const at of reachable(l, s)) add({ ...s, at }, steps);
      if (canTake(l, s)) add(take(s), [...steps, { kind: 'take', from: s.at }]);
      if (isHeld(s, s.at)) add(putBack(s), [...steps, { kind: 'back', from: s.at }]);
    }
    return all;
  };
  let layer = spread([{ s: from, steps: [] }]);
  while (layer.length) {
    const end = layer.find(n => won(l, n.s));
    if (end) return [...end.steps, { kind: 'gate', from: l.gate }];
    layer = spread(layer.flatMap(({ s, steps }) => [s.at, ...neighbours(l, s.at)]
      .filter(isle => l.isles[isle]!.lamp && !refusal(l, s, isle))
      .map(isle => ({ s: toggle(s, isle), steps: [...steps, { kind: 'lamp' as const, isle, from: s.at }] }))));
  }
  return null;
}

export const operations = (steps: Step[]) => steps.filter(s => s.kind === 'lamp').length;

/** 1000 for the best number of moves, 80 less for each extra move or hint, never under 400. */
export const points = (l: Level, moves: number, hints: number) =>
  Math.max(400, 1000 - 80 * (Math.max(0, moves - l.best) + hints));
