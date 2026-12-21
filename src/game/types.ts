import type { AssetOption, PathQuote, PlanetId, TxResult } from '../chain/types';

export type ChapterId = 'ch1' | 'ch2' | 'ch3' | 'ch4';

export type LessonId =
  | 'c1-keys' | 'c1-lumens' | 'c1-ledgers' | 'c1-assets' | 'c1-dex' | 'c1-gifts' | 'c1-contracts'
  | 'c2-stablecoins' | 'c2-anchors' | 'c2-remittance' | 'c2-banks' | 'c2-country' | 'c2-wallets'
  | 'c3-funds' | 'c3-plumbing' | 'c3-oracles' | 'c3-defi' | 'c3-brake' | 'c3-attacks'
  | 'c4-privacy' | 'c4-smart-accounts' | 'c4-consensus' | 'c4-quantum' | 'c4-agents' | 'c4-upgrades'
  | 'final';

export type HatKind = 'cone' | 'brim' | 'cap' | 'hood' | 'crown' | 'none';
export type Accessory =
  | 'key' | 'lantern' | 'bell' | 'lens' | 'compass' | 'parcel'
  | 'scroll' | 'coin' | 'anchor' | 'flag' | 'telescope' | 'shield' | 'none';

export interface Npc { name: string; colour: string; hat: HatKind; accessory: Accessory }

export type ChainAction = 'ensureAccount' | 'fundWithFriendbot' | 'addTrustline' | 'pathPay' | 'createGift' | 'submitScore';

export type MinigameId =
  | 'donen-yol' | 'rezerv-butce' | 'yeter-cogunluk' | 'gumruk' | 'kur-koprusu' | 'sise-mesaj'
  | 'kontrat-tamiri' | 'kasa-yarisi' | 'kontrol-paneli' | 'kahin' | 'havuz' | 'saldiri'
  | 'magara' | 'kuantum' | 'robot-dukkan' | 'zaman-cizelgesi' | 'final-patron';

export interface Minigame {
  id: MinigameId;                   // template
  variant: string;                  // 'base' or the variant name from the spec mapping
  prompt: string;                   // one-line goal shown above the game
  rounds: number;                   // levels; 5 to 6 under docs/game-standard.md (old games: 3)
  goodScore: number;                // score needed for the skill star
  params: Record<string, unknown>;  // validated by the template module (src/lessons/minigames/<id>.ts)
}

export interface MinigameResult { won: boolean; score: number; ms: number; choice?: AssetOption | PathQuote; ledgers?: number[] }

export interface Quiz { q: string; options: [string, string, string]; answer: 0 | 1 | 2; why: string }

export interface Lesson {
  id: LessonId;
  chapter: ChapterId | 'final';
  title: string;            // equals LESSON_META[id].title
  npc: Npc;                 // equals LESSON_META[id].npc
  dialogue: string[];       // 3 to 6 lines, each ≤ 110 characters
  minigame: Minigame;
  chainAction?: ChainAction;
  proof: string;            // 1 to 2 sentences for the proof card
  quiz: Quiz;
  sources: string[];        // non-empty; every URL appears in docs/content/*.md
  timelineEventIds: string[];
}

export type Category =
  | 'protocol' | 'stablecoin' | 'payments' | 'institutions' | 'rwa' | 'defi'
  | 'wallets' | 'dev' | 'funding' | 'network' | 'event' | 'agents';

export interface TimelineEvent {
  id: string;               // 'MM-DD-slug' or 'MM-slug'; first two chars = month
  month: number;            // 1..12
  dateLabel: string;        // as in the content file: 'Jan 22', 'Apr (early)', 'Mar 30 – Apr 13', 'Q1'
  title: string;
  body: string;             // the two plain sentences from the content file
  category: Category;
  sources: string[];
  secondary: boolean;       // true only for the 10 ids listed in "Timeline events"; the card shows a `Reportedly` badge
}

export type Stars = 0 | 1 | 2 | 3;
export type LessonStep = 'dialogue' | 'minigame' | 'chain' | 'proof' | 'quiz' | 'stars';

export interface Resume {
  lesson: LessonId;
  step: LessonStep;
  result?: MinigameResult;
  tx?: TxResult;
  quizFirstTry?: boolean;
}

export type View =
  | { screen: 'title' } | { screen: 'galaxy' } | { screen: 'chapter'; id: ChapterId }
  | { screen: 'lesson'; id: LessonId } | { screen: 'timeline'; month?: number }
  | { screen: 'dojo' } | { screen: 'settings' };

export interface Progress {
  v: 2;
  stars: Partial<Record<LessonId, Stars>>;
  bestMs: Partial<Record<LessonId, number>>;
  submitted: Partial<Record<PlanetId, number>>; // best ms already on the Soroban board
  txs: Partial<Record<LessonId, TxResult>>;
  events: string[];          // unlocked timeline event ids
  read: string[];            // timeline cards opened
  resume: Resume | null;
  view: View;
  muted: boolean;
  motion: 'system' | 'reduce' | 'full';
  giftLink?: string;
}

export type LessonState = 'done' | 'current' | 'open' | 'locked';
export type ChapterState = 'locked' | 'open' | 'done';
