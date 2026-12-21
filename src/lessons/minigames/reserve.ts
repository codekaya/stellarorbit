// Integer stroops throughout. Amounts and busy bids are illustrative.
export const XLM = 10_000_000;
export const BASE_RESERVE = XLM / 2;
export const ACCOUNT_MINIMUM = 2 * BASE_RESERVE;
export const FEE = 100;
export const SURGE_FEE = XLM / 20;

export type Kind = 'trustline' | 'offer' | 'data';
export const sites = {
  gate:     { label: 'Gate',      kind: 'trustline', tile: 0 },
  market:   { label: 'Market',    kind: 'offer',     tile: 2 },
  archive:  { label: 'Archive',   kind: 'data',      tile: 3 },
  oldOffer: { label: 'Old stall', kind: 'offer',     tile: 1 },
  oldData:  { label: 'Old note',  kind: 'data',      tile: 4 },
} as const;
export type Site = keyof typeof sites;

interface Leg {
  goal: string;
  keep: Site[];
  retire?: Site[];
}
export interface Level {
  spare: number;
  initial: Site[];
  choices: Site[];
  legs: Leg[];
  caption: string;
  learned: string;
  focus: Site | 'fee' | 'spare';
  surge?: boolean;
  showFees?: boolean;
}

export const levels: Level[] = [
  {
    spare: XLM + FEE, initial: [], choices: ['gate'],
    legs: [{ goal: 'Open the USDC gate for Wick.', keep: ['gate'] }],
    focus: 'gate', caption: 'Pick Gate to build a trustline. The two fixed stones hold 1 XLM.',
    learned: 'An account must keep 1 XLM, two base reserves of 0.5 XLM each.',
  },
  {
    spare: 1.1 * XLM, initial: [], choices: ['market', 'archive', 'gate'],
    legs: [{ goal: 'Open the gate and market. Only two fit.', keep: ['gate', 'market'] }],
    focus: 'spare', caption: 'Each entry locks 0.5 XLM. Pick two that Wick needs.',
    learned: 'A trustline, offer or data entry each raises the minimum by 0.5 XLM.',
  },
  {
    spare: .1 * XLM, initial: ['oldOffer', 'oldData'], choices: ['gate', 'oldOffer', 'oldData', 'archive'],
    legs: [{ goal: 'Make room for the archive and gate.', keep: ['archive', 'gate'] }],
    focus: 'oldOffer', caption: 'Remove an old entry to lift the island by 0.5 XLM.',
    learned: 'Removing the old offer and data entry freed 1 XLM of reserve.',
  },
  {
    spare: BASE_RESERVE + FEE, initial: ['archive', 'oldOffer'], choices: ['gate', 'archive', 'oldOffer', 'market'],
    legs: [
      { goal: 'Keep the archive. Replace the old stall with a gate.', keep: ['gate', 'archive'], retire: ['oldOffer'] },
      { goal: 'Keep the gate. Trade the archive for a market.', keep: ['gate', 'market'], retire: ['archive'] },
    ],
    focus: 'fee', showFees: true,
    caption: 'Even removal needs 100 stroops up front. Which move leaves enough for the next?',
    learned: 'Each operation costs at least 100 stroops. In 2026 SDF reported about $0.0007 per typical 2025 operation.',
  },
  {
    spare: 1.06 * XLM, initial: [], choices: ['archive', 'gate', 'market'], surge: true, showFees: true,
    legs: [
      { goal: 'Open the archive and market. Watch the fee.', keep: ['archive', 'market'] },
      { goal: 'Keep the market. Swap the archive for a gate.', keep: ['market', 'gate'], retire: ['archive'] },
    ],
    focus: 'fee', caption: 'Busy fees rise to 0.05 XLM here. You can afford one or wait for calm.',
    learned: 'Surge pricing raises fees when the network is busy. Waiting leaves more XLM free.',
  },
  {
    spare: BASE_RESERVE + SURGE_FEE + 7 * FEE, initial: ['oldOffer', 'oldData'],
    choices: ['gate', 'oldOffer', 'archive', 'oldData', 'market'], surge: true, showFees: true,
    legs: [
      { goal: 'Wick needs the gate and market together.', keep: ['gate', 'market'] },
      { goal: 'Close the market. Keep the gate and open the archive.', keep: ['gate', 'archive'], retire: ['market'] },
      { goal: 'Reopen the market. Keep all three afloat.', keep: ['gate', 'archive', 'market'] },
    ],
    focus: 'spare', caption: 'Three stops. Free both old reserves and budget for every fee.',
    learned: 'Three entries lock 1.5 XLM above the 1 XLM minimum. Fees come out of the spare.',
  },
];

export interface State {
  balance: number;
  built: Site[];
  leg: number;
  actions: number;
  busyFees: number;
}

export function start(level: Level): State {
  return {
    balance: ACCOUNT_MINIMUM + level.initial.length * BASE_RESERVE + level.spare,
    built: [...level.initial], leg: 0, actions: 0, busyFees: 0,
  };
}

export const minimum = (s: State) => ACCOUNT_MINIMUM + s.built.length * BASE_RESERVE;
export const spare = (s: State) => s.balance - minimum(s);
export const old = (id: Site) => id === 'oldOffer' || id === 'oldData';
export const available = (s: State, id: Site) => !old(id) || s.built.includes(id);

export function network(level: Level, ms: number) {
  const phase = ms % 9000;
  const busy = !!level.surge && phase < 3500;
  return { fee: busy ? SURGE_FEE : FEE, remaining: (busy ? 3500 : 9000) - phase };
}

export const failures = {
  reserve: 'The island sank. Each entry locks 0.5 XLM, more than you had spare.',
  fee: 'No spare left. Even removing an entry needs 100 stroops up front.',
  busy: 'Busy fees ate into your reserve. Wait for 100 stroops before building.',
  edge: 'The fee put you below the minimum. Free 0.5 XLM before building.',
};
export type Failure = keyof typeof failures;
export interface Move {
  state: State;
  remove: boolean;
  fee: number;
  fail?: Failure;
  visit?: Site;
  won: boolean;
}

// The same transition feeds the live ghost and committed move. No network calls.
export function preview(level: Level, s: State, site: Site, fee: number): Move {
  const remove = s.built.includes(site);
  if (!available(s, site) || !level.choices.includes(site) || !level.legs[s.leg])
    throw new Error('Unavailable island action');
  if (spare(s) < fee) {
    return { state: s, remove, fee, won: false, fail: spare(s) < FEE ? 'fee' : 'busy' };
  }
  const state: State = {
    balance: s.balance - fee, actions: s.actions + 1, leg: s.leg,
    built: remove ? s.built.filter(id => id !== site) : [...s.built, site],
    busyFees: s.busyFees + Number(fee > FEE),
  };
  const leg = level.legs[s.leg];
  const reached = leg.keep.every(id => state.built.includes(id))
    && !leg.retire?.some(id => state.built.includes(id));
  if (reached) state.leg++;
  const won = state.leg === level.legs.length;
  let fail: Failure | undefined;
  if (spare(state) < 0) {
    fail = state.busyFees ? 'busy' : spare(s) >= BASE_RESERVE ? 'edge' : 'reserve';
  } else if (!won && spare(state) < FEE) fail = 'fee';
  const visit = !remove && leg.keep.includes(site) ? site : reached ? leg.keep.at(-1) : undefined;
  return { state, remove, fee, fail, visit: fail ? undefined : visit, won: !fail && won };
}

export function xlm(amount: number, precise: boolean) {
  return String(Number((amount / XLM).toFixed(precise ? 5 : 2)));
}

export function points(s: State, ms: number, streak: number) {
  return 1000 + streak * 30 + Math.max(0, 180 - Math.floor(ms / 250)) - Math.min(300, s.actions * 10);
}
