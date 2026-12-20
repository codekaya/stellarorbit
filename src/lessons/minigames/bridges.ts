// Exchange Bridges (kur-koprusu): pure rules, no DOM.
// Three lanes link XLM to USDC: over the top stop, the direct bridge, over the bottom stop.
// Each lane is made of rotating bridge spans. A span is either aligned or crosswise;
// a quarter turn flips it, and geared spans turn together.
import type { PathQuote } from '../../chain/types';

export type Lane = 0 | 1 | 2; // 0 top stop, 1 direct, 2 bottom stop
export interface Span { lane: Lane; leg: 0 | 1; open: boolean }
export interface Level {
  amount: number;      // XLM sent this round
  slippage: boolean;   // r2: local depth model, example numbers
  closes: boolean;     // r3: one stop closes after the first move
  spare: number;       // moves allowed above par
  min: number;         // minimum to receive, as a share of the best open route
  spans: Span[];
  gears: [number, number][]; // [from, to]
}

const s = (lane: Lane, leg: 0 | 1, open: boolean): Span => ({ lane, leg, open });

export const levels: Level[] = [
  { amount: 10, slippage: false, closes: false, spare: 2, min: .98, gears: [], spans: [
    s(0, 0, false), s(0, 1, true),
    s(1, 0, false), s(1, 0, true), s(1, 0, false),
    s(2, 0, true), s(2, 1, false),
  ] },
  { amount: 2000, slippage: true, closes: false, spare: 2, min: .9, spans: [
    s(0, 0, true), s(0, 0, false), s(0, 1, false), s(0, 1, true),
    s(1, 0, false), s(1, 0, true), s(1, 0, true),
    s(2, 0, false), s(2, 0, true), s(2, 1, true), s(2, 1, false),
  ], gears: [[0, 1], [2, 3], [4, 5], [5, 6], [8, 9]] },
  { amount: 10, slippage: false, closes: true, spare: 1, min: .98, spans: [
    s(0, 0, false), s(0, 0, true), s(0, 1, false), s(0, 1, true),
    s(1, 0, true), s(1, 0, false), s(1, 0, true),
    s(2, 0, true), s(2, 0, false), s(2, 1, false), s(2, 1, true),
  ], gears: [[0, 4], [1, 2], [5, 6], [6, 10], [7, 8], [3, 9]] },
];

/** Gears are one-way drive shafts: turning `from` also turns `to`, never the reverse. */
export const linked = (level: Level, i: number) =>
  [i, ...level.gears.flatMap(([from, to]) => from === i ? [to] : [])];

export function press(level: Level, state: boolean[], i: number): boolean[] {
  const next = [...state];
  for (const j of linked(level, i)) next[j] = !next[j];
  return next;
}

export const laneOpen = (level: Level, state: boolean[], lane: Lane) =>
  level.spans.every((sp, i) => sp.lane !== lane || state[i]);

/** Fewest quarter turns that open `lane` from `state` (turning twice cancels out). */
export function par(level: Level, state: boolean[], lane: Lane): number {
  const n = level.spans.length;
  let best = Infinity;
  for (let mask = 0; mask < 1 << n; mask++) {
    let count = 0, st = state;
    for (let i = 0; i < n; i++) if (mask & 1 << i) { count++; st = press(level, st, i); }
    if (count < best && laneOpen(level, st, lane)) best = count;
  }
  return best;
}

/** Which live quote a lane carries: direct = empty path, a stop = path [stop]. */
export function laneQuotes(quotes: PathQuote[], stops: [string, string]): (PathQuote | undefined)[] {
  const key = (q: PathQuote) => q.path.join('>');
  const pick = (k: string) => quotes.find(q => key(q) === k);
  return [pick(stops[0]), pick(''), pick(stops[1])];
}

const DEPTHS = [2500, 8000, 20000]; // example numbers, in XLM

/** r2 depth: the lane with the best small-amount rate is the shallowest one. */
export function depths(quotes: (PathQuote | undefined)[]): (number | undefined)[] {
  const ranked = [0, 1, 2].filter(i => quotes[i])
    .sort((a, b) => Number(quotes[b]!.destAmount) - Number(quotes[a]!.destAmount));
  const out: (number | undefined)[] = [undefined, undefined, undefined];
  ranked.forEach((lane, rank) => { out[lane] = DEPTHS[rank]; });
  return out;
}

/** USDC a lane delivers this round. The live quote is for 10 XLM; r2 scales it with slippage. */
export function delivered(level: Level, quote: PathQuote | undefined, depth?: number): number {
  if (!quote) return 0;
  const rate = Number(quote.destAmount) / Number(quote.sendAmount);
  const raw = level.amount * rate;
  return level.slippage && depth ? raw * depth / (depth + level.amount) : raw;
}

/** r3 closes one stop (never the direct leg) and always leaves a live route. */
export function closing(quotes: (PathQuote | undefined)[]): Lane {
  const live = (l: Lane) => !!quotes[l];
  const order: Lane[] = Number(quotes[0]?.destAmount ?? 0) >= Number(quotes[2]?.destAmount ?? 0) ? [0, 2] : [2, 0];
  for (const lane of order) {
    if (!live(lane)) continue;
    if (([0, 1, 2] as Lane[]).some(o => o !== lane && live(o))) return lane;
  }
  return order.find(l => !live(l)) ?? order[1];
}

export const points = (received: number, best: number) =>
  best > 0 ? Math.max(0, Math.round(1000 * received / best)) : 0;

/** One fewest-turns set of spans to press so `lane` opens (order does not matter). */
export function solution(level: Level, state: boolean[], lane: Lane): number[] | null {
  const n = level.spans.length;
  let best: number[] | null = null;
  for (let mask = 0; mask < 1 << n; mask++) {
    const picks: number[] = [];
    let st = state;
    for (let i = 0; i < n; i++) if (mask & 1 << i) { picks.push(i); st = press(level, st, i); }
    if ((!best || picks.length < best.length) && laneOpen(level, st, lane)) best = picks;
  }
  return best;
}
