import type { PlanetId } from '../chain/types';
import { CHARS, DEFAULT_AVATAR } from '../ui/chars';

export const PLANETS: PlanetId[] = ['birth', 'fuel', 'trust', 'bridge', 'gift'];
export type StopId = PlanetId | 'dojo';
export const STOPS: StopId[] = [...PLANETS, 'dojo'];

export interface Progress {
  v: 1;
  avatar: string;
  /** planet id or milestone id -> best stars earned (0..3 for planets, 0..1 for milestones) */
  stars: Record<string, number>;
  /** best mini-game time per planet, ms */
  best: Partial<Record<PlanetId, number>>;
  /** best time already submitted to the leaderboard, ms */
  submitted: Partial<Record<PlanetId, number>>;
  /** last explorer link per planet / action */
  txs: Record<string, string>;
  dojoVisited: boolean;
  muted: boolean;
  giftLink?: string;
}

export const STORAGE_KEY = 'so.progress';

export function fresh(): Progress {
  return { v: 1, avatar: DEFAULT_AVATAR, stars: {}, best: {}, submitted: {}, txs: {}, dojoVisited: false, muted: false };
}

export function parse(raw: string | null): Progress {
  if (!raw) return fresh();
  try {
    const p = JSON.parse(raw) as Partial<Progress>;
    if (!p || p.v !== 1) return fresh();
    const base = fresh();
    return {
      ...base,
      ...p,
      stars: { ...(p.stars ?? {}) },
      best: { ...(p.best ?? {}) },
      submitted: { ...(p.submitted ?? {}) },
      txs: { ...(p.txs ?? {}) },
    };
  } catch {
    return fresh();
  }
}

export function load(store: Pick<Storage, 'getItem'> | null): Progress {
  try {
    return parse(store?.getItem(STORAGE_KEY) ?? null);
  } catch {
    return fresh();
  }
}

export function save(store: Pick<Storage, 'setItem'> | null, p: Progress): void {
  try {
    store?.setItem(STORAGE_KEY, JSON.stringify(p));
  } catch {
    /* private mode or quota: keep playing in memory */
  }
}

export function hasProgress(p: Progress): boolean {
  return Object.keys(p.stars).length > 0;
}

export function totalStars(p: Progress): number {
  return Object.values(p.stars).reduce((a, b) => a + b, 0);
}

export function isDone(p: Progress, id: string): boolean {
  return (p.stars[id] ?? 0) > 0;
}

export function chapter1Done(p: Progress): boolean {
  return PLANETS.every((id) => isDone(p, id));
}

/** A stop is open when every stop before it is done. */
export function isUnlocked(p: Progress, id: StopId): boolean {
  const i = STOPS.indexOf(id);
  if (i <= 0) return true;
  return STOPS.slice(0, i).filter((s): s is PlanetId => s !== 'dojo').every((s) => isDone(p, s));
}

/** The next stop to play: first unfinished planet, then the dojo. */
export function currentStop(p: Progress): StopId {
  return PLANETS.find((id) => !isDone(p, id)) ?? 'dojo';
}

export function chapter2Unlocked(p: Progress): boolean {
  return chapter1Done(p);
}

/** Stars needed to unlock the avatar at a given position in CHARS (index 0 is free). */
export function avatarCost(index: number): number {
  return index;
}

export function unlockedAvatars(p: Progress): string[] {
  const n = totalStars(p);
  return CHARS.filter((_, i) => avatarCost(i) <= n).map((c) => c.id);
}

export interface RunOutcome { ms: number; skill: boolean; quizCorrect: boolean }

/** 1 star for finishing, +1 for the skill goal (speed or best choice), +1 for the quiz. */
export function starsFor(o: Pick<RunOutcome, 'skill' | 'quizCorrect'>): number {
  return 1 + (o.skill ? 1 : 0) + (o.quizCorrect ? 1 : 0);
}

/** Records a planet run: keeps best stars and best time. Returns what improved. */
export function recordRun(p: Progress, id: PlanetId, o: RunOutcome): { stars: number; newBestStars: boolean; newBestTime: boolean } {
  const stars = starsFor(o);
  const prevStars = p.stars[id] ?? 0;
  const prevMs = p.best[id];
  const newBestStars = stars > prevStars;
  const newBestTime = prevMs === undefined || o.ms < prevMs;
  if (newBestStars) p.stars[id] = stars;
  if (newBestTime) p.best[id] = Math.round(o.ms);
  return { stars, newBestStars, newBestTime };
}

export function recordMilestone(p: Progress, id: string, correct: boolean): void {
  if (correct) p.stars[id] = 1;
  else if (!(id in p.stars)) p.stars[id] = 0;
}

/** Best times that beat what was last submitted to the leaderboard. */
export function pendingScores(p: Progress): [PlanetId, number][] {
  return PLANETS.flatMap((id): [PlanetId, number][] => {
    const ms = p.best[id];
    if (ms === undefined) return [];
    const sent = p.submitted[id];
    return sent === undefined || ms < sent ? [[id, ms]] : [];
  });
}

export function fmtTime(ms: number): string {
  const s = ms / 1000;
  return s < 60 ? `${s.toFixed(2)}s` : `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, '0')}`;
}
