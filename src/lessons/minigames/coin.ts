// Rules for Sliding Coin (`kur-koprusu`): the coin slides until something stops it.
// Teaches: 1. A path payment sends one currency and delivers another. 2. It converts through
// offers on the way, up to five currencies in between, in one transaction. 3. You set the least
// the receiver must get; if a route pays less, the whole payment fails and nothing is sent.
export type Money = 'XLM' | 'TRY' | 'BRL' | 'USDC';
export interface Offer { from: Money; to: Money; rate: number }
/** Example numbers, not live prices. An offer goes one way. */
export const offers: Record<string, Offer> = {
  a: { from: 'XLM', to: 'USDC', rate: .2 },
  b: { from: 'XLM', to: 'TRY', rate: 12 },
  c: { from: 'TRY', to: 'USDC', rate: .025 },
  d: { from: 'XLM', to: 'BRL', rate: 2 },
  e: { from: 'BRL', to: 'USDC', rate: .2 },
  f: { from: 'TRY', to: 'BRL', rate: 25 / 120 },
};
export interface Level { width: number; height: number; cells: string[]; start: number; friend: number; min: number; best: number }
export interface Coin { at: number; money: Money; amount: number }
export type Direction = 0 | 1 | 2 | 3;                   // right, down, left, up
export const steps = [[1, 0], [0, 1], [-1, 0], [0, -1]] as const;

/** Rows split by "/": "." ice, "#" stone, a letter from `offers`, "S" start, "F" friend. */
export function level(min: number, best: number, map: string): Level {
  const rows = map.split('/'), cells = [...rows.join('')];
  return { width: rows[0].length, height: rows.length, cells, start: cells.indexOf('S'), friend: cells.indexOf('F'), min, best };
}

export const levels: Level[] = [
  level(2, 2, 'S..a#/...../...../...F.'),
  level(2, 4, '....a../......./S....#./......./..F...#/....#../.......'),
  level(3, 6, '......b/..#...S/#....../...c.../......./......./.F.....'),
  level(3, 6, '......./..#..../b....ca/.S.#.../......./......./..F....'),
  level(4, 7, '..d..a./...#.../#.F...e/..S.c../......./......./#....b.'),
  level(5, 8, '..F.c../......./#....../.e.S.#./.#...a./....b../f...#..'),
];

export const first = (l: Level): Coin => ({ at: l.start, money: 'XLM', amount: 10 });
export const isOpen = (cell: string, money: Money) => !offers[cell] || offers[cell].from === money;

export interface Slide {
  cells: { at: number; money: Money; amount: number }[];  // every cell passed, the last one is where it stops
  end: 'stop' | 'paid' | 'wrong' | 'less';                // the last two: the friend cannot accept it
}

export function slide(l: Level, coin: Coin, direction: Direction): Slide {
  const [dx, dy] = steps[direction], cells: Slide['cells'] = [];
  let { at, money, amount } = coin;
  for (;;) {
    const x = at % l.width + dx, y = Math.floor(at / l.width) + dy;
    if (x < 0 || y < 0 || x >= l.width || y >= l.height) break;
    const next = y * l.width + x, cell = l.cells[next];
    if (cell === '#' || !isOpen(cell, money)) break;
    at = next;
    if (offers[cell]) {
      money = offers[cell].to;
      amount = Math.round(amount * offers[cell].rate * 100) / 100;
    }
    cells.push({ at, money, amount });
    if (cell === 'F') return { cells, end: money !== 'USDC' ? 'wrong' : amount < l.min ? 'less' : 'paid' };
  }
  return { cells, end: 'stop' };
}

/** Fewest swipes to a payment the friend accepts, or null if this route can no longer get there. */
export function solve(l: Level, from: Coin): Direction[] | null {
  const key = (c: Coin) => `${c.at},${c.money},${c.amount}`;
  const seen = new Set([key(from)]);
  const queue: { coin: Coin; path: Direction[] }[] = [{ coin: from, path: [] }];
  for (const { coin, path } of queue) {
    for (const d of [0, 1, 2, 3] as Direction[]) {
      const s = slide(l, coin, d);
      if (s.end === 'paid') return [...path, d];
      const last = s.cells.at(-1);
      if (s.end !== 'stop' || !last || seen.has(key(last))) continue;
      seen.add(key(last));
      queue.push({ coin: last, path: [...path, d] });
    }
  }
  return null;
}

/** 1000 for the best number of swipes, less for extra swipes, hints and failed payments; never under 400. */
export const points = (l: Level, moves: number, hints: number, failed: number) =>
  Math.max(400, 1000 - 60 * Math.max(0, moves - l.best) - 80 * hints - 60 * failed);
