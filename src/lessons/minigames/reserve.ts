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
  caption: string;
  learned: string;
  focus: 'minimum' | 'fee' | 'balance' | 'remove';
  surge?: Surge;          // busy-network windows (ms), calm first
  limit?: number;         // ms before the round times out
}

export const rounds: Round[] = [
  {
    pocket: 3 * XLM,
    goal: 'Match the three faded shapes to light the lantern.',
    caption: 'Keep 1 XLM in the lantern. Pick Trustline to start.',
    focus: 'minimum',
    learned: 'Even an empty Stellar account needs 1 XLM, worth two base reserves.',
    tiles: [{}, { need: 'trustline' }, {}, { need: 'offer' }, { need: 'data' }, {}],
  },
  {
    pocket: 3.1 * XLM,
    goal: 'Fit four buildings without crossing the minimum.',
    caption: 'Each trustline, offer or data entry locks 0.5 XLM. Watch the line rise.',
    focus: 'minimum',
    learned: 'Four entries lock 2 XLM on top of the 1 XLM account minimum.',
    tiles: [{ need: 'data' }, {}, { need: 'offer' }, { need: 'trustline' }, {}, { need: 'offer' }],
  },
  {
    pocket: 3.5 * XLM + 5 * FEE,
    goal: 'Five tiles, exactly five fees. Make every move count.',
    caption: 'Each operation costs at least 100 stroops (0.00001 XLM). Even undoing costs a fee.',
    focus: 'fee',
    learned: 'The minimum is 100 stroops per operation. In 2026 SDF reported a typical 2025 cost of $0.0007.',
    tiles: [{ need: 'offer' }, { need: 'data' }, { need: 'trustline' }, {}, { need: 'data' }, { need: 'trustline' }],
  },
  {
    pocket: 3.5 * XLM,
    goal: 'Make room for four new entries. Find the old stall.',
    caption: 'Select the old offer and press Remove to free 0.5 XLM.',
    focus: 'remove',
    learned: 'Removing an entry frees its reserve, but the operation still costs a fee.',
    tiles: [{ need: 'offer' }, { old: 'offer' }, { need: 'trustline' }, {}, { need: 'data' }, { need: 'trustline' }],
  },
  {
    pocket: 3.54 * XLM,
    goal: 'Place five entries. Wait for a calm network to build.',
    caption: 'Fees rise on busy networks. One 0.05 XLM surge here would use up your margin.',
    focus: 'fee',
    learned: 'Surge pricing raises fees when the network is busy. Waiting kept your balance safe.',
    tiles: [{ need: 'data' }, { need: 'trustline' }, {}, { need: 'offer' }, { need: 'trustline' }, { need: 'offer' }],
    surge: { calm: 4000, busy: 3000 },
  },
  {
    pocket: 3.06 * XLM,
    goal: 'Retire two old entries and build four before time runs out.',
    caption: 'You can afford just one busy fee. Budget for both removals and all four builds.',
    focus: 'balance',
    learned: 'Your balance covered the 1 XLM base, four half-XLM reserves and all six operation fees.',
    tiles: [{ need: 'data' }, { old: 'offer' }, { need: 'trustline' }, { old: 'data' }, { need: 'offer' }, { need: 'trustline' }],
    surge: { calm: 3000, busy: 2600 },
    limit: 55_000,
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

export function missing(round: Round, s: State) {
  return round.tiles.flatMap((t, i) => t.need && t.need !== s.items[i] ? [i] : []);
}

// A wrong placement also needs a paid removal. Warn as soon as the plan
// becomes unaffordable, even if the lantern hasn't fallen yet.
export function failure(round: Round, s: State, ms: number): string | null {
  if (round === rounds[0]) return null;
  if (round.limit && ms >= round.limit) return 'Time ran out. Save the calm windows for building and removing entries.';
  const floor = minimum(s);
  if (s.balance < floor) return `Balance ${xlm(s.balance)} is below ${xlm(floor)}. Each entry locks 0.5 XLM.`;
  const target = BASE + round.tiles.filter(t => t.need).length * RESERVE;
  const removals = s.items.filter((k, i) => k && k !== round.tiles[i].need).length;
  const fees = (missing(round, s).length + removals) * FEE;
  if (s.balance - fees >= target) return null;
  return s.surged
    ? `Busy fees cost ${xlm(s.surged * SURGE_FEE)} XLM. You need ${xlm(target + fees)} to finish.`
    : `Only ${xlm(s.balance)} XLM left. The plan needs ${xlm(target)} plus ${xlm(fees)} in fees.`;
}
