// Rules for `rezerv-butce`. All amounts are integer stroops (1 XLM = 10,000,000).
// Real: 1 XLM base (2 base reserves), 0.5 XLM per item, 100 stroop minimum fee.
// Example numbers: the pockets and the 0.05 XLM busy-network fee bid.
export const XLM = 10_000_000;
export const BASE = XLM;
export const RESERVE = XLM / 2;
export const FEE = 100;
export const SURGE_FEE = XLM / 20;

export type Kind = 'trustline' | 'offer' | 'data';
export const KINDS: Kind[] = ['trustline', 'offer', 'data'];

export interface Tile { need?: Kind; old?: Kind }
export interface Surge { calm: number; busy: number }
export interface Round {
  pocket: number;
  tiles: Tile[];          // six tiles, 3 × 2 on the island
  goal: string;
  surge?: Surge;          // busy-network windows (ms), calm first
  limit?: number;         // ms before the round times out
}

export const rounds: Round[] = [
  {
    pocket: 3 * XLM,
    goal: 'Build the three items on the plan.',
    tiles: [{}, { need: 'trustline' }, {}, { need: 'offer' }, { need: 'data' }, {}],
  },
  {
    pocket: 3.5 * XLM,
    goal: 'Five items on the island, but only four fit above the waterline.',
    tiles: [{ need: 'offer' }, { old: 'offer' }, { need: 'trustline' }, {}, { need: 'data' }, { need: 'trustline' }],
  },
  {
    pocket: 3.2 * XLM,
    goal: 'Build between busy spells. A busy network bids 0.05 XLM per action.',
    tiles: [{ need: 'data' }, { old: 'offer' }, { need: 'trustline' }, { old: 'data' }, { need: 'offer' }, { need: 'trustline' }],
    surge: { calm: 2600, busy: 2200 },
    limit: 32_000,
  },
];

export interface State { balance: number; items: (Kind | null)[]; actions: number; surged: number }

export function initial(round: Round): State {
  return { balance: round.pocket, items: round.tiles.map(t => t.old ?? null), actions: 0, surged: 0 };
}

export const count = (s: State) => s.items.filter(Boolean).length;
export const minimum = (s: State) => BASE + RESERVE * count(s);
export const slack = (s: State) => s.balance - minimum(s);

export function busy(surge: Surge | undefined, ms: number) {
  if (!surge) return false;
  return ms % (surge.calm + surge.busy) >= surge.calm;
}

/** Milliseconds until the network flips between calm and busy. */
export function untilFlip(surge: Surge, ms: number) {
  const t = ms % (surge.calm + surge.busy);
  return t < surge.calm ? surge.calm - t : surge.calm + surge.busy - t;
}

export type Op = { place: Kind; tile: number } | { remove: number };
export type Outcome = 'ok' | 'collapse' | 'invalid';

/** Apply one action. A tile holds one item. The fee is paid either way. */
export function act(s: State, op: Op, fee = FEE): { state: State; outcome: Outcome } {
  const items = [...s.items];
  if ('place' in op) {
    if (items[op.tile] !== null) return { state: s, outcome: 'invalid' };
    items[op.tile] = op.place;
  } else {
    if (items[op.remove] === null) return { state: s, outcome: 'invalid' };
    items[op.remove] = null;
  }
  const state = { balance: s.balance - fee, items, actions: s.actions + 1, surged: s.surged + Number(fee > FEE) };
  return { state, outcome: state.balance < minimum(state) ? 'collapse' : 'ok' };
}

/** What the gauge shows before the player commits: the minimum after the action. */
export function preview(s: State, op: Op, fee = FEE) {
  const { state, outcome } = act(s, op, fee);
  return { minimum: minimum(state), balance: state.balance, falls: outcome === 'collapse', invalid: outcome === 'invalid' };
}

export function complete(round: Round, s: State) {
  return round.tiles.every((t, i) => !t.need || s.items[i] === t.need);
}

/** 1000 per round + 1 per 0.001 XLM left above the waterline + up to 200 for speed. */
export function points(s: State, ms: number) {
  return 1000 + Math.max(0, Math.floor(slack(s) / 10_000)) + Math.max(0, 200 - Math.floor(ms / 100));
}

/** XLM with five decimals: 2.99997 */
export function xlm(stroops: number) {
  return (stroops / XLM).toFixed(5);
}
