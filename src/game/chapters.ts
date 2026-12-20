import type { PlanetId } from '../chain/types';
import type { ChapterId, ChapterState, LessonId, LessonState, Npc, Progress } from './types';

export interface Palette {
  skyTop: string; skyBottom: string; island: string; islandShade: string; accent: string; fog: string;
  roof: string;                       // dark-soft contrast: roofs, door recesses, finials
  stripes: [string, string, string];  // pastel layer bands of the island body, top → bottom
}
export interface ChapterMeta { id: ChapterId; title: string; subtitle: string; lessons: LessonId[]; palette: Palette }
export interface LessonMeta { chapter: ChapterId | 'final'; title: string; npc: Npc; seed: number }

export const HOME_PALETTE: Palette = {
  skyTop: '#fde9dc', skyBottom: '#f3b7b5', island: '#f7d9c4', islandShade: '#d99a8f',
  accent: '#e5b75e', fog: '#f6d3c8', roof: '#384a5e', stripes: ['#f9e4cf', '#f2c1b0', '#e3a7a0'],
};

export const FINAL_PALETTE: Palette = {
  skyTop: '#fdf3dc', skyBottom: '#eec37a', island: '#f8e3b8', islandShade: '#c99a4e',
  accent: '#e07a6a', fog: '#f7e2bd', roof: '#6b443c', stripes: ['#fbecc8', '#f1d08f', '#e8a98c'],
};

export const CHAPTERS: Record<ChapterId, ChapterMeta> = {
  ch1: {
    id: 'ch1',
    title: 'First Orbit',
    subtitle: 'Follow your first payment from keys to contracts.',
    lessons: ['c1-keys', 'c1-lumens', 'c1-ledgers', 'c1-assets', 'c1-dex', 'c1-gifts', 'c1-contracts'],
    palette: {
      skyTop: '#fbe3d3', skyBottom: '#e99aa6', island: '#f6cdb8', islandShade: '#d9837f',
      accent: '#f2a65a', fog: '#f4c9c0', roof: '#2f4052', stripes: ['#f8d8c2', '#f0b3a3', '#e59a92'],
    },
  },
  ch2: {
    id: 'ch2',
    title: 'Money World',
    subtitle: 'Trace a dollar from a wallet to a cash counter.',
    lessons: ['c2-stablecoins', 'c2-anchors', 'c2-remittance', 'c2-banks', 'c2-country', 'c2-wallets'],
    palette: {
      skyTop: '#e4f5ec', skyBottom: '#8cc9bb', island: '#cdebdc', islandShade: '#5fa596',
      accent: '#f0b86e', fog: '#cfe9df', roof: '#35524d', stripes: ['#d9f0e4', '#a9d8c8', '#86c0b0'],
    },
  },
  ch3: {
    id: 'ch3',
    title: 'Wall Street Onchain',
    subtitle: 'Run a pool, check prices and track stolen funds.',
    lessons: ['c3-funds', 'c3-plumbing', 'c3-oracles', 'c3-defi', 'c3-brake', 'c3-attacks'],
    palette: {
      skyTop: '#efe6f7', skyBottom: '#b9a0d8', island: '#e0d2ef', islandShade: '#9479b8',
      accent: '#e3bd6b', fog: '#e2d6f0', roof: '#44365c', stripes: ['#ebe0f5', '#cdb8e6', '#ad94cf'],
    },
  },
  ch4: {
    id: 'ch4',
    title: "Tomorrow's Network",
    subtitle: 'Explore private proofs, smart accounts and paying robots.',
    lessons: ['c4-privacy', 'c4-smart-accounts', 'c4-consensus', 'c4-quantum', 'c4-agents', 'c4-upgrades'],
    palette: {
      skyTop: '#e2e8f5', skyBottom: '#e7a9b5', island: '#cdd7ec', islandShade: '#7f92bd',
      accent: '#f0c08a', fog: '#dcdcef', roof: '#3a4663', stripes: ['#dbe3f3', '#b9c6e3', '#e9b9c3'],
    },
  },
};

export const LESSON_META: Record<LessonId, LessonMeta> = {
  'c1-keys': {
    chapter: 'ch1', title: 'Two Keys', seed: 101,
    npc: { name: 'Pip', colour: '#e98a7a', hat: 'cone', accessory: 'key' },
  },
  'c1-lumens': {
    chapter: 'ch1', title: 'Fuel & Reserve', seed: 102,
    npc: { name: 'Wick', colour: '#f2a65a', hat: 'brim', accessory: 'lantern' },
  },
  'c1-ledgers': {
    chapter: 'ch1', title: 'Five-Second Pages', seed: 103,
    npc: { name: 'Tally', colour: '#d9837f', hat: 'cap', accessory: 'bell' },
  },
  'c1-assets': {
    chapter: 'ch1', title: 'Check the Issuer', seed: 104,
    npc: { name: 'Vera', colour: '#c97b8e', hat: 'hood', accessory: 'lens' },
  },
  'c1-dex': {
    chapter: 'ch1', title: 'Exchange Bridges', seed: 105,
    npc: { name: 'Mira', colour: '#e7a36f', hat: 'brim', accessory: 'compass' },
  },
  'c1-gifts': {
    chapter: 'ch1', title: 'Message in a Bottle', seed: 106,
    npc: { name: 'Bow', colour: '#ef8f8a', hat: 'crown', accessory: 'parcel' },
  },
  'c1-contracts': {
    chapter: 'ch1', title: 'Code That Keeps Score', seed: 107,
    npc: { name: 'Quill', colour: '#b9806f', hat: 'cap', accessory: 'scroll' },
  },
  'c2-stablecoins': {
    chapter: 'ch2', title: 'The Real Dollar', seed: 201,
    npc: { name: 'Penny', colour: '#5fa596', hat: 'cap', accessory: 'coin' },
  },
  'c2-anchors': {
    chapter: 'ch2', title: 'Cash In, Cash Out', seed: 202,
    npc: { name: 'Moor', colour: '#4f8f8a', hat: 'brim', accessory: 'anchor' },
  },
  'c2-remittance': {
    chapter: 'ch2', title: 'Money Home', seed: 203,
    npc: { name: 'Nana Lu', colour: '#e0a26a', hat: 'hood', accessory: 'parcel' },
  },
  'c2-banks': {
    chapter: 'ch2', title: "A Bank's Own Dollar", seed: 204,
    npc: { name: 'Bram', colour: '#6e9c8f', hat: 'brim', accessory: 'shield' },
  },
  'c2-country': {
    chapter: 'ch2', title: 'An Island Economy', seed: 205,
    npc: { name: 'Harbourmaster Isla', colour: '#78b7a6', hat: 'cap', accessory: 'flag' },
  },
  'c2-wallets': {
    chapter: 'ch2', title: 'Doors In', seed: 206,
    npc: { name: 'Satch', colour: '#8fbf9c', hat: 'hood', accessory: 'key' },
  },
  'c3-funds': {
    chapter: 'ch3', title: 'Funds as Tokens', seed: 301,
    npc: { name: 'Auntie Bond', colour: '#9479b8', hat: 'crown', accessory: 'coin' },
  },
  'c3-plumbing': {
    chapter: 'ch3', title: 'Wall Street Plumbing', seed: 302,
    npc: { name: 'Otto', colour: '#a48ac6', hat: 'cap', accessory: 'scroll' },
  },
  'c3-oracles': {
    chapter: 'ch3', title: 'Prices from Outside', seed: 303,
    npc: { name: 'Ora', colour: '#b89ad3', hat: 'hood', accessory: 'telescope' },
  },
  'c3-defi': {
    chapter: 'ch3', title: 'Pools Built In', seed: 304,
    npc: { name: 'Kit', colour: '#c9a35e', hat: 'brim', accessory: 'coin' },
  },
  'c3-brake': {
    chapter: 'ch3', title: 'The Public Brake', seed: 305,
    npc: { name: 'Warden Hale', colour: '#8a73a8', hat: 'cap', accessory: 'bell' },
  },
  'c3-attacks': {
    chapter: 'ch3', title: 'Three Bad Days', seed: 306,
    npc: { name: 'Captain Rue', colour: '#b07a9e', hat: 'brim', accessory: 'lantern' },
  },
  'c4-privacy': {
    chapter: 'ch4', title: 'Prove It, Show Nothing', seed: 401,
    npc: { name: 'Shade', colour: '#7f92bd', hat: 'hood', accessory: 'lens' },
  },
  'c4-smart-accounts': {
    chapter: 'ch4', title: 'Hand Over the Pen', seed: 402,
    npc: { name: 'Deputy Dot', colour: '#d996a5', hat: 'cap', accessory: 'shield' },
  },
  'c4-consensus': {
    chapter: 'ch4', title: 'Unjam the Vote', seed: 403,
    npc: { name: 'Conductor Vo', colour: '#8aa0cf', hat: 'brim', accessory: 'bell' },
  },
  'c4-quantum': {
    chapter: 'ch4', title: 'Locks for Tomorrow', seed: 404,
    npc: { name: 'Dr. Lattice', colour: '#a7b4dc', hat: 'crown', accessory: 'telescope' },
  },
  'c4-agents': {
    chapter: 'ch4', title: 'Robots Pay Their Way', seed: 405,
    npc: { name: 'Tick', colour: '#e7a9b5', hat: 'cone', accessory: 'coin' },
  },
  'c4-upgrades': {
    chapter: 'ch4', title: 'Six Upgrades', seed: 406,
    npc: { name: 'Sol', colour: '#c58fa0', hat: 'crown', accessory: 'scroll' },
  },
  'final': {
    chapter: 'final', title: 'Meridian Lisbon', seed: 500,
    npc: { name: 'Host Lina', colour: '#e07a6a', hat: 'crown', accessory: 'flag' },
  },
};

export const BOARD: Partial<Record<LessonId, PlanetId>> = {
  'c1-keys': 'birth', 'c1-lumens': 'fuel', 'c1-assets': 'trust', 'c1-dex': 'bridge', 'c1-gifts': 'gift',
};

let unlockAll = false;

export function setUnlockAll(on: boolean): void {
  unlockAll = on;
}

const done = (p: Progress, id: LessonId) => (p.stars[id] ?? 0) >= 1;
const completed = (p: Progress, id: ChapterId) => CHAPTERS[id].lessons.every(lesson => done(p, lesson));

/** Chapters with playable lessons. The rest show as Coming soon; add a chapter here to open it. */
export const PLAYABLE: readonly ChapterId[] = ['ch1'];
export const playable = (id: ChapterId) => PLAYABLE.includes(id);

export function chapterState(p: Progress, id: ChapterId): ChapterState {
  if (!playable(id)) return 'locked';
  if (completed(p, id)) return 'done';
  return id === 'ch1' || unlockAll || completed(p, 'ch1') ? 'open' : 'locked';
}

export function lessonState(p: Progress, id: LessonId): LessonState {
  if (done(p, id)) return 'done';
  const { chapter } = LESSON_META[id];
  if (chapter === 'final') {
    if (!Object.values(CHAPTERS).every(c => playable(c.id))) return 'locked';
    return unlockAll || Object.values(CHAPTERS).every(c => completed(p, c.id)) ? 'current' : 'locked';
  }
  if (chapterState(p, chapter) === 'locked') return 'locked';
  if (CHAPTERS[chapter].lessons.find(lesson => !done(p, lesson)) === id) return 'current';
  return unlockAll ? 'open' : 'locked';
}
