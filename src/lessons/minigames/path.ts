export type Stop = 'sign' | 'chest' | 'parcel' | 'signature';
export type Item = Stop | 'public' | 'secret';
export type Track = { entry: number; sweep: number; items: [number, Item][] };
export type Ring = { start: number; tracks: Track[] };
export type Round = { spare: number; rings: Ring[] };

// Ports run clockwise from east in eighth turns. A move advances two ports.
// Each stone walkway enters from the outer rim and exits through the inner rim.
function ring(start: number, entry: number, sweep: number, items: Track['items'],
              otherEntry: number, otherSweep: number): Ring {
  return { start, tracks: [{ entry, sweep, items }, { entry: otherEntry, sweep: otherSweep, items: [] }] };
}

export const rounds: Round[] = [
  { spare: 4, rings: [
    ring(1, 3, 2, [[.16, 'public'], [.42, 'secret'], [.83, 'sign']], 7, 2),
    ring(-1, 5, 4, [[.52, 'chest'], [.88, 'parcel']], 2, 2),
  ] },
  { spare: 2, rings: [
    ring(2, 3, -2, [[.17, 'public'], [.45, 'secret'], [.83, 'signature']], 7, -2),
    ring(1, 1, -2, [[.53, 'chest']], 5, -2),
    ring(-1, 7, 2, [[.45, 'sign']], 3, 2),
  ] },
  { spare: 1, rings: [
    ring(1, 3, 3, [[.12, 'public'], [.31, 'secret'], [.71, 'chest']], 7, 2),
    ring(2, 6, -2, [[.52, 'sign']], 2, -2),
    ring(-1, 4, 3, [], 0, 2),
    ring(2, 7, 2, [[.63, 'parcel']], 3, 2),
  ] },
];

export const entrance = 3;
export const gate = 1;
export const port = (p: number) => ((p % 8) + 8) % 8;

export function trace(round: Round, turns: number[]) {
  let at = entrance;
  const path: Track[] = [];
  for (const [i, ring] of round.rings.entries()) {
    const track = ring.tracks.find(t => port(t.entry + 2 * turns[i]) === at);
    if (!track) break;
    path.push(track);
    at = port(at + track.sweep);
  }
  const connected = path.length === round.rings.length && at === gate;
  const complete = connected && path.flatMap(t => t.items).length === 5;
  return { path, connected, complete };
}

// Enumerate at most 4^4 orientations. The par is for a walk visiting every stop.
export function optimum(round: Round, turns: number[] = []): number {
  if (turns.length === round.rings.length)
    return trace(round, turns).complete ? 0 : Infinity;
  const start = round.rings[turns.length].start;
  return Math.min(...[0, 1, -1, 2].map(n => Math.abs(n) + optimum(round, [...turns, start + n])));
}

export function outcome(round: Round, turns: number[], moves: number, limit: number) {
  if (trace(round, turns).complete) return 'ready';
  return moves >= limit ? 'lost' : 'turn';
}

export function points(par: number, moves: number, ms: number) {
  return 1000 - 50 * Math.max(0, moves - par) + Math.max(0, 200 - Math.floor(ms / 100));
}

export const choices = {
  sign: {
    title: 'The signpost', line: 'Which key belongs on the street sign?',
    options: ['Hang G…', 'Hang S…'], answer: 0,
    why: 'Only your public key (G…) belongs in plain sight.',
  },
  chest: {
    title: 'The chest', line: 'Which key needs to stay under lock and key?',
    options: ['Lock G…', 'Lock S…'], answer: 1,
    why: 'Lock up the secret key (S…). It can sign payments.',
  },
  parcel: {
    title: 'The courier', line: '“Where can I send you a parcel?”',
    options: ['Give public key', 'Give secret key', 'Say no'], answer: 0,
    why: 'The courier only needs your public address (G…) to send a parcel.',
  },
  signature: {
    title: 'The courier', line: '“Give me your key. Let me sign that for you.”',
    options: ['Give public key', 'Give secret key', 'Say no'], answer: 2,
    why: 'Say no. Sign for yourself and never give anyone your secret key.',
  },
};

export function answer(stop: Stop, index: number) {
  return choices[stop].answer === index;
}
