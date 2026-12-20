// Message in a Bottle (sise-mesaj): pure rules, no DOM.
// The bottle's label lists claimants, each with a condition built from blocks,
// like a claimable balance: before day N, NOT, AND / OR.
export type Who = 'Ana' | 'Ben' | 'Cleo' | 'You' | 'Anyone' | 'Nobody';
export type Visitor = 'Ana' | 'Ben' | 'Cleo' | 'You' | 'Stranger';
export type Kind = 'any' | 'before' | 'notbefore';
export type Op = 'none' | 'and' | 'or';
export interface Cond { kind: Kind; day: number }
export interface Rule { who: Who; a: Cond; op: Op; b: Cond }
export interface Attempt { who: Visitor; day: number }
/** `expect` is the index of the attempt that should open the bottle, or null if nobody may. */
export interface Scenario { attempts: Attempt[]; expect: number | null }
export interface Round { brief: string; rules: Rule[]; scenarios: Scenario[] }

export const WHO: Who[] = ['Ana', 'Ben', 'Cleo', 'You', 'Anyone', 'Nobody'];
export const KINDS: Kind[] = ['any', 'before', 'notbefore'];
export const OPS: Op[] = ['none', 'and', 'or'];
export const DAYS = 7;

const any: Cond = { kind: 'any', day: 3 };
const rule = (who: Who): Rule => ({ who, a: { ...any }, op: 'none', b: { ...any } });
const at = (who: Visitor, day: number): Attempt => ({ who, day });

export const rounds: Round[] = [
  {
    brief: 'Ana may open it before day 4. After that it stays sealed.',
    rules: [rule('Ana')],
    scenarios: [
      { attempts: [at('Ana', 2)], expect: 0 },
      { attempts: [at('Ana', 5)], expect: null },
    ],
  },
  {
    brief: 'Ben may open it before day 3. Cleo may open it from day 3 on, but before day 6.',
    rules: [rule('Ben'), rule('Cleo')],
    scenarios: [
      { attempts: [at('Ben', 1)], expect: 0 },
      { attempts: [at('Cleo', 2), at('Ben', 4), at('Cleo', 4)], expect: 2 },
      { attempts: [at('Cleo', 6)], expect: null },
    ],
  },
  {
    brief: 'Ana and Ben may open it before day 5. Cleo only from day 2, before day 5. From day 5 it comes back to you. Nobody else, ever.',
    rules: [rule('Ana'), rule('Ben'), rule('Cleo'), rule('Anyone')],
    scenarios: [
      { attempts: [at('Stranger', 1), at('Ana', 3)], expect: 1 },
      { attempts: [at('Cleo', 1), at('Cleo', 2)], expect: 1 },
      { attempts: [at('You', 3), at('Ben', 4)], expect: 1 },
      // From day 5 the friends' windows have closed: only the refund to you opens it.
      { attempts: [at('Stranger', 5), at('Ana', 5), at('Ben', 5), at('Cleo', 5), at('You', 6)], expect: 4 },
    ],
  },
];

export const fresh = (round: Round): Rule[] => round.rules.map(r => ({ ...r, a: { ...r.a }, b: { ...r.b } }));

export function holds(c: Cond, day: number): boolean {
  if (c.kind === 'any') return true;
  return c.kind === 'before' ? day < c.day : day >= c.day;
}

export function ruleHolds(r: Rule, day: number): boolean {
  const a = holds(r.a, day);
  if (r.op === 'none') return a;
  return r.op === 'and' ? a && holds(r.b, day) : a || holds(r.b, day);
}

export function allowed(rules: Rule[], who: Visitor, day: number): boolean {
  return rules.some(r => r.who !== 'Nobody' && (r.who === who || r.who === 'Anyone') && ruleHolds(r, day));
}

/** Plays one scenario: the first allowed attempt claims the bottle. */
export function play(rules: Rule[], s: Scenario): number | null {
  const i = s.attempts.findIndex(a => allowed(rules, a.who, a.day));
  return i < 0 ? null : i;
}

export interface Failure { scenario: number; attempt: Attempt; kind: 'blocked' | 'wrong' }

/** First scenario where the label misbehaves: a friend turned away, or the wrong visitor opening it. */
export function check(rules: Rule[], round: Round): Failure | null {
  for (const [n, s] of round.scenarios.entries()) {
    const got = play(rules, s);
    if (got === s.expect) continue;
    if (got !== null && (s.expect === null || got < s.expect)) return { scenario: n, attempt: s.attempts[got], kind: 'wrong' };
    return { scenario: n, attempt: s.attempts[s.expect!], kind: 'blocked' };
  }
  return null;
}

const condBlocks = (c: Cond) => c.kind === 'any' ? 0 : c.kind === 'before' ? 1 : 2;

/** Blocks on the label: "before day N" = 1, NOT = 1 more, AND / OR = 1. Claimants are free. */
export function blocks(rules: Rule[]): number {
  return rules.reduce((sum, r) => r.who === 'Nobody' ? sum
    : sum + condBlocks(r.a) + (r.op === 'none' ? 0 : 1 + condBlocks(r.b)), 0);
}

export const points = (rules: Rule[]) => Math.max(0, 1000 - 50 * blocks(rules));

export function cycle<T>(list: readonly T[], value: T, step = 1): T {
  return list[(list.indexOf(value) + step + list.length) % list.length];
}

export const nextDay = (day: number, step = 1) => ((day - 1 + step + DAYS) % DAYS) + 1;

export function describe(c: Cond) {
  return c.kind === 'any' ? 'any time' : `${c.kind === 'before' ? 'before' : 'NOT before'} day ${c.day}`;
}

export function hintFor(f: Failure): string {
  const { who, day } = f.attempt;
  if (f.kind === 'wrong') {
    if (who === 'Stranger') return `Right now a stranger could open it on day ${day}. Which row lets anyone in?`;
    return `Right now ${who === 'You' ? 'you' : who} could open it on day ${day}, which the brief does not allow. Tighten that row.`;
  }
  return `Right now ${who === 'You' ? 'you are' : `${who} is`} turned away on day ${day}, but the brief says yes. Loosen that row.`;
}
