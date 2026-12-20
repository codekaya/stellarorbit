// Contract Repair (kontrat-tamiri): pure rules, no DOM.
// The leaderboard contract runs its enabled blocks top to bottom for every call.
// A guard that fails stops the run there; whatever already ran stays written.
export type Block = 'auth' | 'read' | 'write' | 'list' | 'decoy';
export type Test = 'honest' | 'forge' | 'worse' | 'junk';
export interface Call { player: 'you'; signed: boolean; ms: number }
export interface Round { order: Block[]; tests: Test[]; timer?: number }
export interface Line { block: Block; on: boolean }

export const TEXT: Record<Block, string> = {
  auth: 'Stop unless the player signed this call',
  read: 'Read the player’s old best time',
  write: 'Save the time only if it beats the old best',
  list: 'Put the time on the top list',
  decoy: 'Trust the name the caller types in',
};
export const CODE: Record<Block, string> = {
  auth: 'player.require_auth()',
  read: 'let old = best.get(player)',
  write: 'if ms < old { best.set(player, ms) } else { return }',
  list: 'top.insert(player, ms)',
  decoy: 'if caller_says(player) { skip_auth() }',
};

export const TESTS: Record<Test, { title: string; call: Call; attacker: boolean }> = {
  honest: { title: 'Your real run: 24 s, signed', call: { player: 'you', signed: true, ms: 24_000 }, attacker: false },
  forge: { title: 'Mallory posts 5 s in your name, unsigned', call: { player: 'you', signed: false, ms: 5_000 }, attacker: true },
  worse: { title: 'A slow 58 s run tries to replace your 30 s best', call: { player: 'you', signed: true, ms: 58_000 }, attacker: true },
  junk: { title: 'A refused 58 s run tries to sneak onto the top list', call: { player: 'you', signed: true, ms: 58_000 }, attacker: true },
};

export const rounds: Round[] = [
  { order: ['list', 'write', 'auth', 'read'], tests: ['honest', 'forge', 'worse'] },
  { order: ['write', 'decoy', 'list', 'read', 'auth'], tests: ['honest', 'forge', 'worse'] },
  { order: ['read', 'list', 'auth', 'decoy', 'write'], tests: ['honest', 'forge', 'worse', 'junk'], timer: 45 },
];

export const start = (round: Round): Line[] => round.order.map(block => ({ block, on: true }));

export const OLD_BEST = 30_000;
export interface Ledger { best: number; list: number[] }

/** Runs one call through the enabled blocks in order. */
export function execute(lines: Line[], call: Call): Ledger {
  const ledger: Ledger = { best: OLD_BEST, list: [OLD_BEST] };
  const trustName = lines.some(l => l.on && l.block === 'decoy');
  let old: number | undefined;
  for (const { block, on } of lines) {
    if (!on) continue;
    if (block === 'auth' && !(call.signed || trustName)) break;
    if (block === 'read') old = ledger.best;
    if (block === 'write') {
      if (old !== undefined && call.ms >= old) break;
      ledger.best = call.ms;
    }
    if (block === 'list') ledger.list = [...ledger.list, call.ms].sort((a, b) => a - b);
  }
  return ledger;
}

/** true = the test went as it should (honest run saved, attack blocked). */
export function passes(lines: Line[], test: Test): boolean {
  const { call } = TESTS[test];
  const after = execute(lines, call);
  const onList = after.list.includes(call.ms);
  switch (test) {
    case 'honest': return after.best === call.ms && onList;
    case 'forge': return after.best === OLD_BEST && !onList;
    case 'worse': return after.best === OLD_BEST;
    case 'junk': return !onList;
  }
}

/** Why a test failed, in plain words, for the wall-breaks card and the hint. */
export function reason(lines: Line[], test: Test): string {
  const on = (b: Block) => lines.some(l => l.on && l.block === b);
  if (test === 'honest') {
    if (!on('write')) return 'Your honest time was never saved: the save block is switched off.';
    if (!on('list')) return 'Your honest time never reached the top list: that block is off.';
    return 'Your honest run was stopped before it was saved. Check what runs before the save.';
  }
  if (test === 'forge') {
    if (on('decoy')) return 'Mallory typed your name and the contract believed her. Switch off the trusting block.';
    if (!on('auth')) return 'Nothing checked the signature. Switch the signature check on.';
    return 'The signature was checked too late: the time was already written. Move the check to the top.';
  }
  if (test === 'worse')
    return 'The save block had no old best to compare with, so the slow run replaced your record. Read first.';
  return 'The slow run reached the top list before the save block refused it. Put the list after the save.';
}

export function exploitsBlocked(lines: Line[], round: Round) {
  return round.tests.filter(t => t !== 'honest' && passes(lines, t)).length;
}

export const timeBonus = (ms: number) => Math.max(0, 200 - Math.floor(ms / 1000) * 5);

export function move<T>(list: T[], from: number, to: number): T[] {
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(Math.max(0, Math.min(next.length, to)), 0, item);
  return next;
}

export function swap<T>(list: T[], a: number, b: number): T[] {
  const next = [...list];
  [next[a], next[b]] = [next[b], next[a]];
  return next;
}

/** Which lines ran for a call (indexes into `lines`), and the guard that stopped it, if any. */
export function trace(lines: Line[], call: Call): { ran: number[]; stopped: number | null } {
  const trustName = lines.some(l => l.on && l.block === 'decoy');
  const ran: number[] = [];
  let old: number | undefined;
  for (const [i, { block, on }] of lines.entries()) {
    if (!on) continue;
    ran.push(i);
    if (block === 'auth' && !(call.signed || trustName)) return { ran, stopped: i };
    if (block === 'read') old = OLD_BEST;
    if (block === 'write' && old !== undefined && call.ms >= old) return { ran, stopped: i };
  }
  return { ran, stopped: null };
}
