import { BOARD, CHAPTERS, LESSON_META } from './chapters';
import type { Lesson, LessonId, MinigameResult, Progress, Resume, Stars, View } from './types';
import type { TxResult } from '../chain/types';

export function fresh(): Progress {
  return {
    v: 2, stars: {}, bestMs: {}, submitted: {}, txs: {}, events: [], read: [],
    resume: null, view: {screen: 'title'}, muted: false, motion: 'system',
  };
}

const record = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const strings = (v: unknown) => Array.isArray(v) && v.every(x => typeof x === 'string');
const count = (v: unknown): v is number => typeof v === 'number' && Number.isSafeInteger(v) && v >= 0;
const lessonId = (id: unknown): id is LessonId => typeof id === 'string' && Object.hasOwn(LESSON_META,id);
const tx = (v: unknown): v is TxResult => record(v) && typeof v.hash === 'string' &&
  /^[a-f0-9]{64}$/i.test(v.hash) && v.explorerUrl === 'https://stellar.expert/explorer/testnet/tx/' + v.hash;

function validView(v: View) {
  switch (v.screen) {
    case 'lesson': return lessonId(v.id);
    case 'chapter': return Object.hasOwn(CHAPTERS, v.id);
    case 'timeline': return v.month === undefined || (count(v.month) && v.month > 0 && v.month <= 12);
    default: return ['title','galaxy','dojo','settings'].includes(v.screen);
  }
}

function validResume(r: Resume | null) {
  if (r === null) return true;
  if (!lessonId(r.lesson) || (r.tx !== undefined && !tx(r.tx))) return false;
  if (r.quizFirstTry !== undefined && typeof r.quizFirstTry !== 'boolean') return false;
  if (r.step === 'dialogue' || r.step === 'minigame')
    return r.result === undefined && r.tx === undefined && r.quizFirstTry === undefined;
  if (r.result?.won !== true || !count(r.result.score) || !count(r.result.ms)) return false;
  if (r.step === 'stars') return r.quizFirstTry !== undefined;
  if (r.step === 'quiz') return true;
  return (r.step === 'chain' || r.step === 'proof') && r.quizFirstTry === undefined;
}

// V1's five boards have direct equivalents. Its avatar, navigation and
// milestone stars have no corresponding lessons in the new curriculum.
function migrate(old: Record<string, unknown>): Progress {
  const p = fresh();
  if (!record(old.stars) || !record(old.best) || !record(old.submitted)) return p;
  p.muted = old.muted === true;
  for (const [id, planet] of Object.entries(BOARD)) {
    const lesson = id as LessonId;
    const stars = old.stars[planet], best = old.best[planet], submitted = old.submitted[planet];
    if (count(stars) && stars <= 3) p.stars[lesson] = stars as Stars;
    if (count(best)) p.bestMs[lesson] = best;
    if (count(submitted)) p.submitted[planet] = submitted;
    const url = record(old.txs) && old.txs[planet];
    if (typeof url === 'string') {
      const result = { hash: url.split('/').pop(), explorerUrl: url };
      if (tx(result)) p.txs[lesson] = result;
    }
  }
  return p;
}

export function parse(raw: string | null): Progress {
  if (!raw) return fresh();
  try {
    const data = JSON.parse(raw);
    if (!record(data)) return fresh();
    if (data.v === 1) return migrate(data);
    const p = data as unknown as Progress;
    if (p.v !== 2 || typeof p.muted !== 'boolean' || !['system','reduce','full'].includes(p.motion)
      || !validView(p.view) || !validResume(p.resume) || !strings(p.events) || !strings(p.read)
      || (p.giftLink !== undefined && typeof p.giftLink !== 'string')) return fresh();
    if (!record(p.stars) || !Object.entries(p.stars).every(([k,n]) => lessonId(k) && count(n) && n <= 3)
      || !record(p.bestMs) || !Object.entries(p.bestMs).every(([k,n]) => lessonId(k) && count(n))
      || !record(p.submitted) || !Object.entries(p.submitted).every(([k,n]) => Object.values(BOARD).some(id => id === k) && count(n))
      || !record(p.txs) || !Object.entries(p.txs).every(([k,v]) => lessonId(k) && tx(v))) return fresh();
    return p;
  } catch { return fresh(); }
}

export const STORAGE_KEY = 'so.v2.progress';
export const V1_KEY = 'so.progress';

/** Reads the v2 key; a missing v2 record falls back to the v1 key for migration only. */
export function load(key = STORAGE_KEY, legacy: string | null = V1_KEY): Progress {
  try {
    const raw = localStorage.getItem(key);
    return parse(raw ?? (legacy ? localStorage.getItem(legacy) : null));
  } catch { return fresh(); }
}

export function save(p: Progress, key = STORAGE_KEY) {
  try { localStorage.setItem(key, JSON.stringify(p)); } catch { /* Continue in memory. */ }
}

export function starsFor(lesson: Lesson, attempt: Resume): Stars {
  if (!attempt.result?.won) return 0;
  return (1 + Number(attempt.quizFirstTry === true) +
    Number(attempt.result.score >= lesson.minigame.goodScore)) as Stars;
}

/** No real round of three finishes this fast: shorter times never reach a leaderboard. */
export const MIN_BOARD_MS = 3000;

/** A win from the `?test=1` hook carries `hooked`; it and implausible times never become board times. */
export const boardable = (result: MinigameResult) =>
  result.ms >= MIN_BOARD_MS && !(result as MinigameResult & { hooked?: true }).hooked;

export function award(p: Progress, lesson: Lesson) {
  const r = p.resume;
  if (r?.lesson !== lesson.id || !r.result?.won || r.quizFirstTry === undefined) return;
  const { id } = lesson;
  if (!p.stars[id]) p.events = [...new Set([...p.events, ...lesson.timelineEventIds])];
  p.stars[id] = Math.max(p.stars[id] ?? 0, starsFor(lesson, r)) as Stars;
  if (boardable(r.result)) p.bestMs[id] = Math.min(p.bestMs[id] ?? Infinity, r.result.ms);
  r.step = 'stars';
}
