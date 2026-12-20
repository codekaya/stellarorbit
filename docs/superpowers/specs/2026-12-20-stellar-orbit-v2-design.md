# Stellar Orbit v2: design

Status: approved direction by Yusuf on 2026-12-20. This file replaces the Structure, Characters and visual parts of `2026-12-20-stellar-orbit-design.md` (v1). The v1 Chain contract, testnet-only rule, "no backend" rule and gift/leaderboard mechanics still hold.

## Decisions (Yusuf, 2026-12-20)
- Curriculum below is approved: 4 chapters, 25 lessons, a Final, and a 2026 Timeline with all 73 events.
- Visual direction: Monument Valley 2 style with real 3D depth (three.js). Primary reference: brain `references/design/2026-12-20-stellarorbit/05-monument-valley-2.jpg`; Unpacking and Islanders are secondary (pastel, clean objects, flat colour, soft shadow, sparse UI).
- The previous pastel 2D attempt on branch `t2-game` was rejected ("seçtiğim referanslara benzememiş", and too pixel). Its visuals are not reused. Its progress, sfx, tx-runner and e2e logic may be ported.
- The friend's pixel characters are optional and are dropped. No pixel art anywhere.
- Code is written by Codex (GPT-6.3 Astra). Every plan and code change is reviewed by agy (`review-agy`); Claude (`review-claude`) is the backup reviewer.
- UI must pass the brain vekil: `fits:true` and `predicted_score >= 8`.
- Minigames: the first set was judged too childish ("burda 3 yaşında çocuklar yok"). Yusuf reviewed 17 adult-level candidates and selected all 17 as templates; mapping in "Minigames".
- Work is feedback-driven: implementers stop at each checkpoint and wait for explicit approval (see the plan).
- The Final's best time stays local (no Soroban board for it); `src/chain/types.ts` `PlanetId` stays frozen (orchestrator, 2026-12-20, after the agy plan review).
- agy plan review `docs/reviews/plan-v2-agy.md` (5 critical, 9 important, 3 small) is applied in this spec, the plan and the task files. The shared contract is built as task W0 (`docs/tasks/w0-contracts.md`, Codex) and merged to `main` before W1 and W2 start.

## Intent
Teach anyone the fundamentals of Stellar and what happened on Stellar in 2026, through a beautiful 3D game. A first session can be 2 minutes (one lesson); the whole game is 40 to 50 minutes. Chapter 1 does real testnet transactions with explorer links.

Deadlines: Build Your Bridge 2026-12-21 02:59 UTC; Stellar Hacks: Full Orbit about 2026-12-29.

## Approaches considered
- **A. three.js 3D, Monument Valley style: PICKED.** Yusuf asked for real 3D depth; an orthographic isometric camera over low-poly pastel geometry is the closest match to the reference, and three.js gives full control of look and size.
- **B. 2.5D SVG/CSS isometric: rejected.** No real depth, no camera moves; the 2D attempt was already rejected.
- **C. Game engine (Phaser, Babylon): rejected.** Heavier, slower to style to this look, no gain for this scope.

## Non-goals
Mainnet, any backend, user accounts, pixel art, dark or neon themes, famous or copyrighted characters (including an imitation of Monument Valley's Ida), gambling or price betting, invented facts.

## Visual spec
- **Renderer:** three.js (exact pinned version), `WebGLRenderer({ antialias: true, alpha: true })`, transparent canvas over a CSS gradient sky (`#world` background). `setPixelRatio(Math.min(devicePixelRatio, 2))`. No post-processing; scene fog is the only depth effect.
- **Camera:** `OrthographicCamera`, isometric: yaw 45°, pitch about 35°. Zoom and position move only through a camera director with eased tweens (900 to 1200 ms, ease-in-out cubic). Under `prefers-reduced-motion` (or the Settings override) moves become a 200 ms cross-fade or an instant cut, and idle bobbing stops. The orthographic frustum is fitted to the visible islands' 3D bounding box in both directions (`zoom = Math.min(viewW / boxW, viewH / boxH)` with a margin), so 390×844 portrait and 1440×900 landscape both show every island of the current screen; on portrait the chapter islands may be laid out in a vertical S-curve.
- **Materials:** flat-shaded low-poly pastel (`MeshLambertMaterial` or `MeshToonMaterial` with `flatShading`, or a tiny face-normal 3-tone shader: top face lightest, left face base, right face about 18% darker). Pick whichever matches the reference screenshot best. No textures, no PBR, no bloom.
- **Light:** one `HemisphereLight` (warm sky, cool ground) plus one soft `DirectionalLight` from top-left. No shadow maps: characters, NPCs and objects standing on an island get a blob contact shadow (a soft radial-gradient plane on the island surface under them). Floating islands get no shadow disc under them (nothing for it to fall on; the reference has none).
- **Depth:** `scene.fog` in the chapter's fog colour; 3 to 4 parallax cloud planes at different depths that drift slowly; floating islands bob gently (±0.08 units, 4 to 7 s period, phase per island).
- **Palettes (sky top → bottom, island, accent, fog, plus the dark-soft contrast colour for roofs/door recesses/finials and 3 pastel layer stripes for the island body):**

| Scene | skyTop | skyBottom | island | islandShade | accent | fog | roof | stripes (top → bottom) |
|---|---|---|---|---|---|---|---|---|
| Title / galaxy | `#fde9dc` | `#f3b7b5` | `#f7d9c4` | `#d99a8f` | `#e5b75e` | `#f6d3c8` | `#384a5e` | `#f9e4cf`, `#f2c1b0`, `#e3a7a0` |
| Ch1 First Orbit (peach/coral) | `#fbe3d3` | `#e99aa6` | `#f6cdb8` | `#d9837f` | `#f2a65a` | `#f4c9c0` | `#2f4052` | `#f8d8c2`, `#f0b3a3`, `#e59a92` |
| Ch2 Money World (mint/teal) | `#e4f5ec` | `#8cc9bb` | `#cdebdc` | `#5fa596` | `#f0b86e` | `#cfe9df` | `#35524d` | `#d9f0e4`, `#a9d8c8`, `#86c0b0` |
| Ch3 Wall Street Onchain (lilac/gold) | `#efe6f7` | `#b9a0d8` | `#e0d2ef` | `#9479b8` | `#e3bd6b` | `#e2d6f0` | `#44365c` | `#ebe0f5`, `#cdb8e6`, `#ad94cf` |
| Ch4 Tomorrow's Network (dusk blue/rose) | `#e2e8f5` | `#e7a9b5` | `#cdd7ec` | `#7f92bd` | `#f0c08a` | `#dcdcef` | `#3a4663` | `#dbe3f3`, `#b9c6e3`, `#e9b9c3` |
| Final Meridian festival (warm gold) | `#fdf3dc` | `#eec37a` | `#f8e3b8` | `#c99a4e` | `#e07a6a` | `#f7e2bd` | `#6b443c` | `#fbecc8`, `#f1d08f`, `#e8a98c` |

- **Architecture kit (procedural, seeded):** stacked blocks, stairs, arches with recessed doorways, towers, domes, finials, small flags, columns, bridges and floating staircases between islands; the island body shows the palette's 2 to 3 pastel layer stripes as horizontal bands, and its underside is an inverted stepped rock in the darker shade. Conical/peaked roofs, recessed doorways, finials and thin flag poles use the palette's `roof` colour (the dark-soft contrast that keeps the islands from reading as plain pastel boxes); warm window glow sits inside the recessed doors. A seeded generator (`LESSON_META[id].seed`) builds each lesson island so every island is distinct but the chapter set shares one palette and motif. Static geometry per island is merged (`mergeGeometries`) with a single material and `vertexColors: true` (or the 3-tone face-normal shader reading vertex colours), or instanced, so colour variety never adds draw calls.
- **Characters:** one original geometric wanderer for the player: coral cone body, cream sphere head, short cone hat with a small gold star on the tip, a trailing scarf ribbon; no face. NPCs use the same figure with per-lesson colour, hat kind and accessory (`LESSON_META`). Idle: slight sway; walking: hop-step along a path of stairs.
- **Typography:** self-hosted OFL fonts: Fraunces (display serif: titles, island names, NPC lines) and Nunito (body, buttons). License files next to the fonts.
- **UI panels (DOM overlay):** light, airy, rounded (16 to 20 px radius), cream backgrounds `#fffaf4` at 92 to 96% opacity, soft shadow, chapter accent for primary buttons. Never dark, never neon. Every screen has a visible way back and a way home.
- **Performance:** 390 px mid-range phone and 1440 px desktop both first-class. Budget per frame: ≤ 120 draw calls and ≤ 80k triangles (`renderer.info`), checked in tests. The loop runs only while something moves (clouds, bobbing, a camera move); under reduced motion nothing idles, so it renders on demand. The loop stops when the tab is hidden and when the game calls `World.setPaused(true)` (a mini-game, Settings or Dojo overlay is open): the last frame stays on screen. Only one WebGL context exists in the page (the world's); mini-games never create a second `WebGLRenderer`. DOM labels are positioned with `transform: translate3d(...)` only (never `left`/`top`), from each island's fixed centre point without the bob offset, so labels cause no layout reflow. Lazy-load three.js and `@stellar/stellar-sdk` so the HTML skeleton (gradient sky + title text) paints immediately; no layout jumps when the canvas arrives.
- **WebGL fallback:** if WebGL is missing, or the context is lost and not restored within 2 s, the world swaps to a DOM fallback (`src/world/fallback.ts`) that implements the same `World` interface with flat pastel island buttons in the chapter palette. The game stays playable.
- **Design bar:** brain `profile/design-taste.md` `## Çıta` applies in full (not AI-generic, alive at first second, full but not crowded, no lag or jumps, skeleton while loading, consistent, readable at first glance, light and warm, modern texture with small surprises). No em dash characters in game text.

## Screens
1. **Title:** the camera slowly orbits the hero island (one full turn in about 60 s); game name in Fraunces; `Play` (new player) or `Continue` (saved progress) plus a small `Settings` link.
2. **Galaxy map:** four chapter archipelagos around a raised Final festival island; the Timeline ring (12 pedestals) floats around the festival island. Locked chapters are desaturated but still coloured; each archipelago shows its title tag and star count.
3. **Chapter map:** the chapter's lesson islands linked by floating stairs and bridges in order. Done = lit (warm window glow), current = gently glowing and the wanderer stands there, locked = desaturated but still coloured. Tapping a done or current island opens the lesson. At 390 px only the current and the selected/focused island show their full title label; the others show a small number + stars badge, so labels never overlap.
4. **Lesson:** the camera zooms to the island, the wanderer walks to the NPC. DOM overlay steps: NPC dialogue in a serif panel → mini-game → proof card (tx hash + explorer link when the lesson has a chain action; otherwise a fact card with its source link) → one quiz → 1 to 3 stars → back to the chapter map with the next island lit.
5. **Timeline:** 12 month pedestals in a ring; a pedestal glows when it holds unlocked events. Tapping a pedestal opens a DOM list of that month's events; unlocked cards open to read (title, date, two sentences, sources; the 10 secondary events carry a small `Reportedly` badge next to the date); locked cards show "Unlocks in <lesson title>".
6. **Dojo (leaderboard):** five Soroban boards (Ch1 chain lessons), `topScores` per board, the player's row highlighted, `Submit best` when the local best beats the submitted one.
7. **Settings:** sound on/off, motion (system / reduce / full), export browser key (hidden behind "Reveal", with a testnet-only warning and copy button), reset progress (keeps key), forget browser key (removes `so.secret` after a confirm).
8. **Gift landing (`#gift=S…`):** `World.showGift()` shows the wanderer on the hero island receiving a parcel (home palette); `ensureAccount` then `claimGift`; proof card; `Start your journey` → galaxy. `gift_claimed` and `gift_invalid` get a friendly message and still lead into the game. The secret is removed from the URL (`history.replaceState`) as soon as it is read.

Routing: hash routes `#/title`, `#/galaxy`, `#/chapter/<ChapterId>`, `#/lesson/<LessonId>`, `#/timeline`, `#/dojo`, `#/settings`; `#gift=` is handled first. Query flags: `?chain=mock|testnet` (default testnet), `?unlock=all` (opens Ch2 to Ch4 and the Final for judges; Ch1 stays linear because its transactions depend on each other; not persisted), `?test=1` (mock only: exposes `window.__so` test hooks), `?world=demo` (world harness, no lessons; `&screen=<title|galaxy|chapter-ch1..ch4|lesson-<LessonId>|timeline|gift>` opens one screen directly and `&chrome=0` hides the dev button bar, so screenshots and the vekil see a clean screen, e.g. `?world=demo&screen=title&chrome=0`).

## Lesson flow and stars
- Steps: `dialogue` → `minigame` → `chain` (only if `chainAction`) → `proof` → `quiz` → `stars`. Progress saves after every step, so a reload resumes at the same step.
- The chain action is the outcome of the game: it runs in the `chain` step after the game is won, for every lesson with no exception (`fundWithFriendbot` too: `rezerv-butce` is a local puzzle with an illustrative pocket, so nothing needs the real money during the game). The chain step keeps the game's final scene animating behind the pending card while the tx runs (even beyond 10 s). A wrong move inside a game (for example accepting a fake USDC in `gumruk`) never sends a tx; it costs a life and explains why.
- Tx failure: the runner shows an in-fiction message per `ChainErrorKind` with `Retry` (re-runs only the chain action; the mini-game result is kept in `resume`) and `Back to map` (lesson stays unfinished, nothing lost).
- Resume guard: the attempt in progress lives in `progress.resume`. When `resume.tx` is set, the chain action of that attempt already succeeded and is never sent again on resume or reload; the runner goes on to `proof`. `progress.txs[id]` only records the latest successful tx for display and is NOT used as a skip check.
- Stars: 1 for winning the game; +1 if the quiz is right on the first try; +1 if the game score is at least `goodScore`. Wrong quiz answer: show the right one plus `why`, then continue. Stars keep the best result over replays. A replay starts a fresh `resume` (no `tx`), so it re-runs the chain action (all are safe to repeat; `fundWithFriendbot` returns the original funding tx).
- Final (`final-patron`): stars by its score (see the template); its quiz step is still shown as a closing question but does not change the stars. Its best time stays local (`bestMs.final`), no Soroban board.
- Timeline unlock: when a lesson gets its first star, its `timelineEventIds` are added to `progress.events`. The Final's list holds the remaining events, so after the Final all 73 are unlocked.
- Unlocks: Ch1 lessons are linear. Ch2, Ch3 and Ch4 open when Ch1 is done; inside each chapter lessons are linear; the three chapters are independent of each other. The Final opens when all 25 lessons have at least one star.

## Shared contract (built by task W0, `docs/tasks/w0-contracts.md`, merged to `main` before W1 and W2 start; frozen afterwards like `src/chain/types.ts`)

### `src/game/types.ts`
```ts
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
  rounds: 2 | 3;                    // escalating rounds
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
```
Storage key `so.v2.progress` (unknown or invalid data → fresh progress; never throw). The browser key stays in `so.secret` (owned by the chain layer).

### `src/game/chapters.ts`
Pure data plus two pure functions, shared by world and game.
```ts
import type { PlanetId } from '../chain/types';
import type { ChapterId, ChapterState, LessonId, LessonState, Npc, Progress } from './types';

export interface Palette {
  skyTop: string; skyBottom: string; island: string; islandShade: string; accent: string; fog: string;
  roof: string;                       // dark-soft contrast: roofs, door recesses, finials
  stripes: [string, string, string];  // pastel layer bands of the island body, top → bottom
}
export interface ChapterMeta { id: ChapterId; title: string; subtitle: string; lessons: LessonId[]; palette: Palette }
export interface LessonMeta { chapter: ChapterId | 'final'; title: string; npc: Npc; seed: number }

export const HOME_PALETTE: Palette;               // Title / galaxy row of the palette table
export const FINAL_PALETTE: Palette;              // Final row
export const CHAPTERS: Record<ChapterId, ChapterMeta>; // palettes from the table; lessons in curriculum order
export const LESSON_META: Record<LessonId, LessonMeta>; // from the curriculum table below; seed = 100*chapter + 1-based index (c1-keys 101 … c1-contracts 107, c2 201…206, c3 301…306, c4 401…406, final 500)
export const BOARD: Partial<Record<LessonId, PlanetId>> = {
  'c1-keys': 'birth', 'c1-lumens': 'fuel', 'c1-assets': 'trust', 'c1-dex': 'bridge', 'c1-gifts': 'gift',
};
export function setUnlockAll(on: boolean): void;
export function chapterState(p: Progress, id: ChapterId): ChapterState;
export function lessonState(p: Progress, id: LessonId): LessonState;
```
Rules (implement exactly):
```ts
const done = (p: Progress, id: LessonId) => (p.stars[id] ?? 0) >= 1;
// chapterState: 'done' if every lesson done; else 'open' if id === 'ch1' || unlockAll || all ch1 lessons done; else 'locked'.
// lessonState('final'): 'done' if done; 'current' if unlockAll or all 25 lessons done; else 'locked'.
// lessonState(other): 'done' if done; 'locked' if its chapter is locked;
//   'current' if it is the first not-done lesson of its chapter;
//   otherwise 'open' when unlockAll && chapter !== 'ch1', else 'locked'.
```

### `src/world/api.ts`
```ts
import type { ChapterId, LessonId, Progress } from '../game/types';

export type PickTarget =
  | { kind: 'chapter'; id: ChapterId }
  | { kind: 'lesson'; id: LessonId }
  | { kind: 'timeline' }
  | { kind: 'month'; month: number } // 1..12, picked on the Timeline ring (addition to the brief)
  | { kind: 'final' };

export interface World {
  mount(el: HTMLElement): void;
  showTitle(): Promise<void>;
  showGalaxy(progress: Progress): Promise<void>;
  showChapter(id: ChapterId, progress: Progress): Promise<void>;
  focusLesson(id: LessonId): Promise<void>;       // 'final' focuses the festival island
  showTimeline(progress: Progress): Promise<void>; // pedestal glow = month has ids in progress.events
  showGift(): Promise<void>;                      // gift landing: wanderer receives a parcel on the hero island
  celebrate(kind: 'star' | 'chapter'): void;
  setMotion(mode: Progress['motion']): void;      // Settings override; 'system' follows prefers-reduced-motion
  setPaused(paused: boolean): void;               // true while a mini-game/Settings/Dojo overlay covers the world
  onPick(cb: (target: PickTarget) => void): void;
}
```
Semantics: `show*` and `focusLesson` resolve when the camera move ends (≤ 1.2 s; immediately under reduced motion) and never reject; a new call interrupts the running move and the old promise resolves. `focusLesson(id)` works on its own (direct `#/lesson/<id>` or a reload): if the lesson's chapter scene is not built yet it builds it with the right palette first, without a prior `showChapter`/`showGalaxy`. `setPaused(true)` stops the render loop and keeps the last frame; `setPaused(false)` resumes. `setMotion` applies at once (cuts/cross-fades and no bobbing for `reduce`). Island, chapter and month name tags are DOM labels drawn by the world inside `el` (Fraunces), positioned with `transform: translate3d` from projected 3D centre points; every label is a focusable `<button>` and Enter/Space on it calls the `onPick` callback, so all maps are keyboard-playable. `src/world/index.ts` exports `createWorld(): Promise<World>` (dynamic-imports three.js; returns the fallback world when WebGL is unavailable).

### Also in the contract commit (W0)
- `src/main.ts` (boot: `?world=demo` → `import('./world/demo')`, else `import('./game/main')`), plus minimal stubs `src/world/demo.ts` and `src/game/main.ts` (each just `export {};`) so typecheck and build pass on `main` and in both worktrees. W1 replaces `src/world/demo.ts`, W2 replaces `src/game/main.ts`; nobody else touches them, so W3 merges without conflict.
- `index.html` skeleton: `#world` with the CSS sky gradient, `#ui` overlay root, the game name in Fraunces painted before JS, fonts preloaded; `<meta name="description">` rewritten for v2 (no "pixel", no em dash).
- `public/fonts/` (Fraunces + Nunito woff2 + OFL license files), `src/theme.css` (font faces, palette CSS variables per scene, cream panel/radius/shadow tokens).
- `playwright.config.ts`: projects `mobile` 390×844 and `desktop` 1440×900; `use.baseURL` and `webServer.url` both `http://localhost:5199/stellarorbit/` (Vite base is `/stellarorbit/`); web server `npm run dev -- --port 5199 --strictPort`.
- `package.json` dependencies pinned to exact versions (no `^`): `three`, `@types/three`, `@playwright/test`; script `e2e`.
- `src/chain/mock.ts` (one-time orchestrator-approved change; `types.ts` and `stellar.ts` untouched): `MockChain` persists `bal`, `trusted`, `fundTx` and the claimed gift secrets in `localStorage` key `so.mock.state` (JSON with the owner public key; state for another key is ignored), so a reload on `?chain=mock` keeps balances, trustlines and claimed gifts like the real testnet. Settings "Reset progress" and "Forget browser key" both remove `so.mock.state`.

W1 and W2 do not edit these files (except their own stub); they ask the orchestrator.

## Curriculum (25 lessons + Final)
Content rule: only facts from `docs/content/stellar-2026.md` and `docs/content/stellar-2026-timeline.md`. Amounts are "about" figures with who reported them ("SDF says…"). Events marked *(secondary)* use "reportedly". General mechanics (what a key, a pool or a proof is) may be explained without numbers. Every lesson and event card links its sources.

Dialogue style: 3 to 6 short lines, plain English, warm, a little funny, specific to the lesson (no generic "Welcome to the world of blockchain!"). Example for `c1-keys` (Pip):
1. "Oh! A new wanderer. Everyone on these islands carries two keys."
2. "The public one is your address. Shout it from the stairs and people can send you things."
3. "The secret one signs for you. Never show it to anyone. Not even me. Especially not me."
4. "Turn the rings until the path reaches the door. And if anyone asks for your secret key on the way: no."

### NPCs and lesson meta (`LESSON_META`)
`title` is the English lesson title shown on 3D island labels, the lesson header and locked Timeline cards ("Unlocks in <title>"). The game template per lesson is in "Minigames".

| id | title | NPC (name, colour, hat, accessory) |
|---|---|---|
| c1-keys | Two Keys | Pip, `#e98a7a`, cone, key |
| c1-lumens | Fuel & Reserve | Wick, `#f2a65a`, brim, lantern |
| c1-ledgers | Five-Second Pages | Tally, `#d9837f`, cap, bell |
| c1-assets | Check the Issuer | Vera, `#c97b8e`, hood, lens |
| c1-dex | Exchange Bridges | Mira, `#e7a36f`, brim, compass |
| c1-gifts | Message in a Bottle | Bow, `#ef8f8a`, crown, parcel |
| c1-contracts | Code That Keeps Score | Quill, `#b9806f`, cap, scroll |
| c2-stablecoins | The Real Dollar | Penny, `#5fa596`, cap, coin |
| c2-anchors | Cash In, Cash Out | Moor, `#4f8f8a`, brim, anchor |
| c2-remittance | Money Home | Nana Lu, `#e0a26a`, hood, parcel |
| c2-banks | A Bank's Own Dollar | Bram, `#6e9c8f`, brim, shield |
| c2-country | An Island Economy | Harbourmaster Isla, `#78b7a6`, cap, flag |
| c2-wallets | Doors In | Satch, `#8fbf9c`, hood, key |
| c3-funds | Funds as Tokens | Auntie Bond, `#9479b8`, crown, coin |
| c3-plumbing | Wall Street Plumbing | Otto, `#a48ac6`, cap, scroll |
| c3-oracles | Prices from Outside | Ora, `#b89ad3`, hood, telescope |
| c3-defi | Pools Built In | Kit, `#c9a35e`, brim, coin |
| c3-brake | The Public Brake | Warden Hale, `#8a73a8`, cap, bell |
| c3-attacks | Three Bad Days | Captain Rue, `#b07a9e`, brim, lantern |
| c4-privacy | Prove It, Show Nothing | Shade, `#7f92bd`, hood, lens |
| c4-smart-accounts | Hand Over the Pen | Deputy Dot, `#d996a5`, cap, shield |
| c4-consensus | Unjam the Vote | Conductor Vo, `#8aa0cf`, brim, bell |
| c4-quantum | Locks for Tomorrow | Dr. Lattice, `#a7b4dc`, crown, telescope |
| c4-agents | Robots Pay Their Way | Tick, `#e7a9b5`, cone, coin |
| c4-upgrades | Six Upgrades | Sol, `#c58fa0`, crown, scroll |
| final | Meridian Lisbon | Host Lina, `#e07a6a`, crown, flag |

### Chapter 1 "First Orbit" (real testnet transactions)
| id | game (template · variant) | chainAction | key facts | quiz (✅ = answer) | timeline |
|---|---|---|---|---|---|
| c1-keys | `donen-yol` | ensureAccount (no tx; proof shows the public key and "not on the ledger until it holds 1 XLM") | public vs secret key; an account needs at least 1 XLM (2 base reserves) to exist | What does a new Stellar account need before it exists on the ledger? A username and password / ✅ At least 1 XLM / A bank's approval | none |
| c1-lumens | `rezerv-butce` | fundWithFriendbot | Friendbot gives 10,000 test XLM; minimum fee 100 stroops = 0.00001 XLM per operation; each trustline or offer locks 0.5 XLM; SDF: typical operation about $0.0007 | How much is the minimum fee for one operation? 1 XLM / ✅ 0.00001 XLM (100 stroops) / Nothing, ever | 02-13-sdf-2025-report |
| c1-ledgers | `yeter-cogunluk` | none (live ledger closes from the Horizon stream; proof lists the ledger numbers, each linked to `https://stellar.expert/explorer/testnet/ledger/<seq>`; on `?chain=mock` the numbers are synthetic, shown with a "(mock)" label and not linked) | a new ledger about every 5 s; SCP without mining, validators pick whom they trust; Jul 16: MoneyGram, Figure, Range join Tier 1, ten organizations | About how often does a new Stellar ledger close in late 2026? Every 10 minutes / ✅ About every 5 seconds / Once a day | 07-16-tier1-validators |
| c1-assets | `gumruk` | addTrustline (the real option from `trustOptions()`) | asset = code + issuer; you hold a token only after a trustline; Circle CCTP moves real USDC across 20+ chains (May 19) | Two tokens are both called USDC. What tells them apart? Their colour / ✅ Their issuer / Their price | 05-19-cctp |
| c1-dex | `kur-koprusu` | pathPay (`from = 'XLM'`, `to = 'USDC'`; the live `PathQuote` of the player's final open route from `quotePaths('XLM', 'USDC', '10')`, unmodified) | built-in exchange (SDEX) and pools; a path payment converts on the way in one transaction | What does a path payment do? ✅ Sends one asset while the receiver gets another, converted on the way / Splits a bill between friends / Waits until tomorrow to pay | none |
| c1-gifts | `sise-mesaj` | createGift("5"), then the link with copy/share | the link carries the gift's key in the URL fragment, so whoever opens it first claims it; real-world cousin: claimable balances | Why share a gift link only with the person it is for? ✅ The link holds the key, so whoever opens it first can claim it / It expires after one minute / It only works on phones | none |
| c1-contracts | `kontrat-tamiri` | submitScore (board = the BOARD lesson with the player's fastest bestMs) | Soroban is Stellar's smart-contract platform; contracts are usually Rust compiled to WebAssembly; this game's leaderboard is one; Full Orbit hackathon | What is Soroban? A wallet app / ✅ Stellar's smart-contract platform / A validator in Lisbon | 12-10-full-orbit |

Sources: fact sheet items 1 to 10 in `stellar-2026.md` (developers.stellar.org lumens, fees, networks, assets, liquidity, list-of-operations, smart-contracts overview, SCP; stellar-docs PR #2931), plus the event sources.

### Chapter 2 "Money World"
| id | game (template · variant) | key facts | quiz | timeline |
|---|---|---|---|---|
| c2-stablecoins | `gumruk · stablecoins` | stablecoin = token meant to stay worth one dollar/euro; USDC (Circle, CCTP across 20+ chains), EURAU (AllUnity, MiCA), MGUSD (MoneyGram, issued by Bridge), USDT0 (Tether, one supply across chains), YLDS (Figure, SEC-registered, pays interest); dates Apr 13, May 5 (reportedly), May 19, Jun 2, Sep 2; USDe reportedly Nov 19 | What is USDT0 on Stellar? ✅ A cross-chain version of Tether's USDT, backed 1:1 / A new national currency / A fee discount | 04-13-eurau, 05-05-ylds, 06-02-mgusd, 09-02-usdt0, 11-19-usde |
| c2-anchors | `kasa-yarisi` | anchors turn cash into tokens and back; SEP-24 deposits/withdrawals, SEP-31 cross-border; SDF regional teams (May 8: PIX, SEPA); BVNK adds Stellar (Sep); Accra: Chipper for cedis, Onafriq pays USDC to mobile money, first transfers expected early 2027 (reportedly) | What does an anchor do? ✅ Turns cash into tokens and back / Mines new XLM / Holds ships still | 05-08-regional-teams, 09-bvnk, 12-15-accra |
| c2-remittance | `kasa-yarisi · send-home` | MoneyGram renewed with SDF (Apr 22), digital-dollar balance in El Salvador after Colombia; MGUSD (Jun 2), cash out at MoneyGram shops. No invented wire-transfer times or fees. | What is MGUSD? A video game token / ✅ MoneyGram's own U.S. dollar stablecoin, issued on Stellar / A new validator | 04-22-moneygram-renews |
| c2-banks | `kontrol-paneli` | U.S. Bank USBDC (Sep 9) settled a real payment between its own branches; six controls (mint, pay, redeem, freeze, claw back, approve who may hold); internal pilot, not for sale; Swiss banks test CHFD (Sep 8, SDF reports); PwC cuts payouts from 30 days to one (Oct 7) | What was special about U.S. Bank's USBDC pilot? It was sold to the public on day one / ✅ It settled a real cross-border payment between the bank's own branches on Stellar / It replaced the dollar | 09-08-chfd, 09-09-usbdc, 10-07-pwc |
| c2-country | `kontrol-paneli · merchant-fees` | Bermuda plan (May 12): wages, shops, government fees from Stellar wallets; shops pay 3 to 5% per card payment today; WalletConnect Pay in Bermuda, LOBSTR first (Oct 29); UNDP extended to 2027 (reportedly); Marshall Islands USDM1 (reportedly) | Which country announced plans to run its economy's payments on Stellar? Iceland / ✅ Bermuda / Japan | 05-12-bermuda, 07-06-undp, 10-29-walletconnect-bermuda, 12-01-usdm1 |
| c2-wallets | `donen-yol · wallets` | MetaMask (Oct 29) gives every account a Stellar address from the existing recovery phrase (SDF: 30M accounts); Freighter → Varial; Wirex + LOBSTR's maker payments (Apr 2); Barça Mobile (Aug 5) | What did MetaMask do on October 29, 2026? ✅ Made Stellar a default network for every account / Bought SDF / Launched a new blockchain | 04-02-wirex-lobstr, 08-05-barca-mobile, 10-29-varial, 10-29-metamask |

### Chapter 3 "Wall Street Onchain"
| id | game (template · variant) | key facts | quiz | timeline |
|---|---|---|---|---|
| c3-funds | `havuz` | RWA = bonds, funds, gold as tokens; $785M (end 2025) → $1B Jan → $2B Apr → $3B Jun → $4.1B Sep → more than $5B Nov; SDF: 42% of tokenized non-U.S. government debt; BENJI five years, more than $650M (Apr); Spiko euro fund above $1.6B | Roughly how much real-world asset value was on Stellar by November 2026? $50 million / ✅ About $5 billion / $500 billion | 01-rwa-1b, 01-19-etherfuse-shinhan, 03-19-amundi-spiko, 04-rwa-2b, 04-30-benji-five, 07-15-tradable, 10-28-archax, 11-rwa-5b, 12-15-wisdomtree |
| c3-plumbing | `zaman-cizelgesi · plumbing` | DTCC May 27; Marketnode/BNY Aug 13; State Street/Galaxy Sep 29; Securitize Oct 28 (plan); 21X May 6; first institutional repo Oct 16 to 19 (72 hourly rollovers) | When are DTC-tokenized assets expected to arrive on Stellar? December 2026 / ✅ First half of 2027 / 2030 | 05-06-21x, 05-27-dtcc, 08-13-bny-marketnode, 09-29-state-street-galaxy, 10-16-first-repo, 10-28-securitize |
| c3-oracles | `kahin` | oracle brings outside data such as prices onchain; RedStone (Mar 4, SEP-40, nine assets by June); USDY becomes collateral (Aug 5); Chainlink Data Feeds + Data Streams (Oct 14), CCIP not announced live | What does an oracle like Chainlink do? ✅ Brings real-world data (like prices) onto the blockchain / Predicts XLM's future price / Creates wallets | 03-04-redstone, 08-05-usdy, 10-14-chainlink |
| c3-defi | `havuz · stable-pool` | pools are built into the protocol; Curve launches (Oct 29), its first native home outside Ethereum-style chains; Varial adds Blend savings pools; Templar Precept isolated markets (Nov 9); Soroswap adds 46 tokenized stocks (reportedly, Nov 9). No TVL number. | What did Curve bring to Stellar on Oct 29? ✅ A major exchange for swapping stablecoins / A new validator / A hardware wallet | 10-29-curve, 11-09-templar, 11-09-soroswap-stocks |
| c3-brake | `saldiri` | Yardstick (P26, May 6): a public, validator-voted way to freeze specific ledger data (CAP-77), "identifiable, observable, and reversible"; safer contract math; cheaper ZK proofs | What was Yardstick's headline feature? ✅ A public, validator-approved way to freeze specific ledger data / Doubling the XLM supply / Removing all fees | 05-06-yardstick |
| c3-attacks | `saldiri · year-2026` | YieldBlox: pushed-up price of a rarely traded token as fake collateral, about $10.2M borrowed, other Blend pools unaffected; top validators refused the attacker's transactions, locking about 48M XLM (about $7.3M). Aug 25 Comet (Blend's backstop): about 717,500 USDC taken, white hats secured about 190,000, Blend V2 to be wound down. Dec 6 Aquarius (reportedly): about $119,600 from six pools, about half frozen, Ultra Stellar covered the loss, bugs fixed the same day. The February freeze was validators refusing transactions; do NOT credit it to Yardstick (which came in May). | After the Feb 22 attack, what did Stellar's top validators do? Shut the network down / ✅ Refused the attacker's transactions, locking about 48M XLM in place / Printed new XLM to repay everyone | 02-22-yieldblox, 08-25-comet, 12-06-aquarius |

### Chapter 4 "Tomorrow's Network"
| id | game (template · variant) | key facts | quiz | timeline |
|---|---|---|---|---|
| c4-privacy | `magara` | zero-knowledge proof = show something is true without the private data; X-Ray (P25, Jan 22): BN254 + Poseidon; ZK hackathon (Jun, reportedly); confidential tokens on testnet (Jun 29) then OpenZeppelin v0.8.0 (Oct 22), auditors can still see when allowed; Arcane + Predicate privacy stack for banks (Oct 28) | What did the X-Ray upgrade mainly give developers? A new coin / ✅ Building blocks for zero-knowledge (privacy) proofs / Free transactions forever | 01-22-x-ray, 06-15-hacks-zk, 06-29-confidential-testnet, 10-22-oz-confidential, 10-28-privacy-stack |
| c4-smart-accounts | `robot-dukkan · delegation` | Zipper (P27, Jul 8): a smart account can hand its sign-in check to another account (CAP-71) and an old signature cannot be replayed | What did the Zipper upgrade let a smart account do? ✅ Hand its sign-in check to another account / Change its address every day / Skip all fees | 07-08-zipper |
| c4-consensus | `yeter-cogunluk · speed` | Adapter (P28, Sep 16): drop a stuck transaction set (CAP-83), upgrade many copies of one contract at once (CAP-85); ledgers about 5 s by October and docs updated in November (do NOT say Adapter caused it); Project Thruput: about 7M payments/s on eight machines inside one validator, FutureNet only | Project Thruput ran about 7 million payments per second. Where? On mainnet / ✅ On the FutureNet test network, inside one validator / On a phone | 09-16-adapter |
| c4-quantum | `kuantum` | three-stage plan (Jun 9): tools 2026, a quantum-safe key for every account 2027, then retire old signatures; Bell (P30, Nov 23) lets contracts check ML-DSA, ms ledger timestamps, but normal transactions still use Ed25519; MoneyGram signs with a post-quantum key via Crossmint (Dec 17, reportedly) | What did the Bell upgrade add for smart contracts? ✅ Verification of post-quantum (ML-DSA) signatures / A game engine / Unlimited storage | 06-09-quantum-plan, 11-23-bell, 12-17-moneygram-pq |
| c4-agents | `robot-dukkan` | x402 (Mar 10): pay inside a web request, no account; settles in under 5 s, fee covered by a facilitator; MPP SDK (Q1); Agents hackathon: 591 hackers, 288 submissions; SDF joins the x402 Foundation with a board seat (Jul) | What is x402 designed for? ✅ Letting software (like AI agents) pay for things on the web automatically / Mining XLM / Storing photos | 03-10-x402, 03-30-hacks-agents, 07-x402-foundation |
| c4-upgrades | `zaman-cizelgesi` | X-Ray P25 Jan 22, Yardstick P26 May 6, Zipper P27 Jul 8, Adapter P28 Sep 16, security fixes P29 Oct 1, Bell P30 Nov 23; about one per quarter, voted in by validators without stopping the network | Which upgrade came first in 2026? Bell (P30) / ✅ X-Ray (P25) / Adapter (P28) | 10-01-p29 |

### Final "Meridian Lisbon festival" (Oct 28 to 29; HackMeridian Oct 25 to 26)
- game: `final-patron`.
- key facts: nearly 80 sessions, 188 speakers, 338 HackMeridian builders from 36 countries; Thruput preview; Curve launch; Freighter → Varial.
- quiz: Where was Meridian 2026 held? Rio de Janeiro / ✅ Lisbon / Singapore.
- timeline (the remaining events): 03-q1-kenanga, 04-16-alchemy, 05-04-ascend, 05-26-scf-7m, 08-03-q2-report, 09-23-scf-45, 10-25-meridian, 11-16-q3-report, 12-17-instawards, 12-18-scf-46.

### Corrections to the brief (content files win)
- Reflector is not in the content files ("not researched"), so the oracle lesson uses RedStone and Chainlink and does not name Reflector.
- No dated 2026 passkey milestone exists in the content files, so tonight's lessons do not claim one; passkey onboarding is a Dec 29 feature.
- The bank-wire lane in `c2-remittance` has no invented durations or fees.

## Timeline events (73, ids fixed)
`src/lessons/content/timeline.ts` exports `TIMELINE: TimelineEvent[]` in file order, one entry per `**…** · [tag]` block in `stellar-2026-timeline.md` section 1. Title, dateLabel, body, category and sources copied from the file; a trailing `*(secondary…)*` tag is stripped from the body (it appears at the end of the body in `11-19-usde` and `12-06-aquarius`).

`secondary: true` for exactly these 10 ids (fixed list; every other event is `false`, including `03-19-amundi-spiko`, which SDF's Q1 report also lists): `05-05-ylds`, `06-15-hacks-zk`, `07-06-undp`, `11-09-soroswap-stocks`, `11-19-usde`, `12-01-usdm1`, `12-06-aquarius`, `12-15-accra`, `12-17-moneygram-pq`, `12-17-instawards`. Their cards show a `Reportedly` badge next to the date (the copied body is not reworded). Lesson dialogue that mentions them says "reportedly".

Ids:

01-rwa-1b, 01-19-etherfuse-shinhan, 01-22-x-ray, 02-13-sdf-2025-report, 02-22-yieldblox, 03-04-redstone, 03-10-x402, 03-19-amundi-spiko, 03-30-hacks-agents, 03-q1-kenanga, 04-02-wirex-lobstr, 04-rwa-2b, 04-13-eurau, 04-16-alchemy, 04-22-moneygram-renews, 04-30-benji-five, 05-04-ascend, 05-05-ylds, 05-06-yardstick, 05-06-21x, 05-08-regional-teams, 05-12-bermuda, 05-19-cctp, 05-26-scf-7m, 05-27-dtcc, 06-02-mgusd, 06-09-quantum-plan, 06-15-hacks-zk, 06-29-confidential-testnet, 07-06-undp, 07-08-zipper, 07-x402-foundation, 07-15-tradable, 07-16-tier1-validators, 08-03-q2-report, 08-05-barca-mobile, 08-05-usdy, 08-13-bny-marketnode, 08-25-comet, 09-02-usdt0, 09-08-chfd, 09-09-usbdc, 09-16-adapter, 09-23-scf-45, 09-29-state-street-galaxy, 09-bvnk, 10-01-p29, 10-07-pwc, 10-14-chainlink, 10-16-first-repo, 10-22-oz-confidential, 10-25-meridian, 10-28-archax, 10-28-privacy-stack, 10-28-securitize, 10-29-curve, 10-29-varial, 10-29-metamask, 10-29-walletconnect-bermuda, 11-rwa-5b, 11-09-templar, 11-09-soroswap-stocks, 11-16-q3-report, 11-19-usde, 11-23-bell, 12-01-usdm1, 12-06-aquarius, 12-10-full-orbit, 12-15-wisdomtree, 12-15-accra, 12-17-moneygram-pq, 12-17-instawards, 12-18-scf-46.

Every id appears in exactly one lesson's `timelineEventIds` (the tables above). "Year in numbers" figures may be used as loading-screen tips with their source.

## Minigames (Yusuf selected all 17 templates, 2026-12-20)
The first set was judged too childish. Rules for every game: adult-level skill or puzzle in the Monument Valley spirit; 30 to 90 s; 2 to 3 escalating rounds; a fail state and a score; no tap-to-pass. Touch and keyboard for everything. Flat pastel shapes in the chapter palette and fonts (never pixel). Games render inside the lesson overlay with 2D Canvas, SVG or DOM only; a second `WebGLRenderer` (a second WebGL context) is not allowed. While a game is open the runner calls `World.setPaused(true)`. Each mechanic is one reusable template with params (`src/lessons/minigames/<id>.ts`), used by at most 2 lessons via `variant`. Module shape: `mount(el, minigame, ctx) → Promise<MinigameResult>`; `ctx` gives the chain, sfx, reduced-motion flag and a `win()` test hook (mock + `?test=1` only). A lost round costs one of 3 lives; losing all lives restarts the game at once (no progress lost). In-game numbers that are not in the content files (fees, rates, prices) are illustrative and labelled "example numbers".

| lesson | template | variant | Chain on win |
|---|---|---|---|
| c1-keys | `donen-yol` | base | `ensureAccount` |
| c1-lumens | `rezerv-butce` | base | `fundWithFriendbot` (standard `chain` step after the win) |
| c1-ledgers | `yeter-cogunluk` | base | none (live Horizon ledger stream for the bonus) |
| c1-assets | `gumruk` | base | `addTrustline` (the real option from `trustOptions()`) |
| c1-dex | `kur-koprusu` | base | `pathPay` (XLM → USDC, live quote of the player's final open route) |
| c1-gifts | `sise-mesaj` | base | `createGift("5")` |
| c1-contracts | `kontrat-tamiri` | base | `submitScore` (board = BOARD lesson with the player's fastest `bestMs`) |
| c2-stablecoins | `gumruk` | stablecoins | none |
| c2-anchors | `kasa-yarisi` | base | none |
| c2-remittance | `kasa-yarisi` | send-home | none |
| c2-banks | `kontrol-paneli` | base | none |
| c2-country | `kontrol-paneli` | merchant-fees | none |
| c2-wallets | `donen-yol` | wallets | none |
| c3-funds | `havuz` | base | none |
| c3-plumbing | `zaman-cizelgesi` | plumbing | none |
| c3-oracles | `kahin` | base | none |
| c3-defi | `havuz` | stable-pool | none |
| c3-brake | `saldiri` | base | none |
| c3-attacks | `saldiri` | year-2026 | none |
| c4-privacy | `magara` | base | none |
| c4-smart-accounts | `robot-dukkan` | delegation | none |
| c4-consensus | `yeter-cogunluk` | speed | none |
| c4-quantum | `kuantum` | base | none |
| c4-agents | `robot-dukkan` | base | none |
| c4-upgrades | `zaman-cizelgesi` | base | none |
| final | `final-patron` | base | none (best time stays local; decided) |

### Templates
Format per template: loop · escalation · fail · score · controls.

**`donen-yol` (Rotating Path).** Loop: the island has concentric rings that rotate in 90° steps; rotate them so a continuous walkway links the wanderer to the door, then walk. Base (c1-keys): two keys lie on the path; hang the public key (G…) on the signpost, lock the secret key (S…) in the chest; an NPC asks for "your key" and handing over the secret loses the round. Interaction: the wanderer walks the connected path and stops at each object on it; a small choice card opens (tap, or keys 1 to 3): signpost → hang G… / hang S…; chest → lock G… / lock S…; NPC → give public key / give secret key / say no (the NPC's line decides: "where can I send you a parcel?" wants the public key, "let me sign that for you" wants "say no"). A wrong choice loses the round. Each round places the objects on a different ring, so the ring puzzle decides the order they are met. Variant `wallets` (c2-wallets): doors are wallets (MetaMask, Varial, LOBSTR, Barça Mobile); each round shows a prompt naming one wallet trait from the content (e.g. "Stellar on by default for every account" → MetaMask, "Freighter's new name, now for everyday users" → Varial, "a wallet inside a football club's phone service" → Barça Mobile, "its maker built a payment system with Wirex" → LOBSTR); turn the rings so the path reaches the matching door. No recovery phrase is carried or shared between wallets. Escalation: 2 → 3 → 4 rings, fewer spare moves each round. Fail: move limit used up, or secret key given away. Score: 1000 per round − 50 per move over the optimum + time bonus. Controls: drag a ring or tap its arrow; keyboard ↑/↓ select ring, ←/→ rotate, Enter walk, 1 to 3 answer a choice card.

**`rezerv-butce` (Reserve Budget).** Loop: build a blueprint on the island from a small XLM pocket; each trustline, offer or data entry locks 0.5 XLM, every action pays the 0.00001 XLM fee; the minimum balance is shown as a waterline (1 XLM + 0.5 per item). Escalation (example numbers, labelled so; the 0.5 XLM reserve, 1 XLM base and 0.00001 XLM fee are real): r1 pocket 3 XLM, blueprint of 3 items (waterline 2.5 XLM). r2 pocket 3.5 XLM, blueprint of 5 items but only 4 fit above the waterline (1 + 4 × 0.5 = 3), so the player must remove an old offer (frees 0.5) at the right moment before placing the last item. r3 pocket 3.2 XLM, 4 items (waterline 3, slack 0.2) and "busy network" windows every few seconds where the fee bid jumps to 0.05 XLM per action (surge pricing): acting inside a window eats the slack, so the player times actions between windows. Fail: balance drops below the waterline → the tower collapses. The real Friendbot funding (10,000 test XLM) runs in the `chain` step after the win. Score: blueprint items + optional items + XLM left. Controls: tap a palette item then a slot, long-press to remove; keyboard 1 to 4 pick, arrows move, Enter place, Backspace remove.

**`yeter-cogunluk` (Quorum).** Loop: validator towers each show the towers they trust (their slice); draw trust bridges, within a bridge budget, until every pair of quorums overlaps and the network agrees on one ledger. Base (c1-ledgers): one tower is MoneyGram (Tier 1 since Jul 16); after each solved round a bell swings on live testnet ledger closes (Horizon stream, mock: 5 s ticks) and tapping within 900 ms of a close adds a bonus; the caught ledger numbers go on the proof card with explorer links. Variant `speed` (c4-consensus): timed; a stuck transaction set jams a vote and must be dropped so voting moves on (Adapter, CAP-83); goal = N ledgers before time runs out; text never says Adapter caused 5 s ledgers. Rule (fixed, no free-form graph): each tower lists its slice (the towers it trusts, itself included) and accepts a ledger when at least 2/3 of its slice (rounded up) accepts it. A bridge adds a tower to another tower's slice. The network agrees when every two quorums share at least one tower; a fork happens when two groups each satisfy their own slices without sharing a tower (the check runs on the slices, not on simple graph connectivity). Live ledgers: wait at most 12 s for the next Horizon SSE ledger; on timeout or stream error switch to synthetic 5 s ticks labelled "(offline)" for the rest of the bonus, never wait forever. Escalation: 4 → 6 → 8 towers; r3 one tower goes dark and agreement must survive. Fail: budget spent with a split network (fork animation) or time out. Score: rounds solved × 1000 − bridges used × 40 + rhythm bonus. Controls: drag tower to tower or tap-tap; keyboard arrows select, Enter link, Delete unlink, Space bell.

**`gumruk` (Customs).** Loop: Papers, Please style port: asset ships arrive with a manifest (code, issuer G…, home domain, a stellar.toml snippet); compare with the reference board and accept or reject. Base (c1-assets): the real USDC and the three on-chain decoys from `trustOptions()` plus generated obvious fakes; accepting the real one at the end opens the trustline. Variant `stablecoins` (c2-stablecoins): sort arriving stablecoins into 5 bins by issuer & key trait, only traits that are in the content files (USDC: Circle, moves across 20+ chains with CCTP; EURAU: AllUnity, a euro under MiCA; MGUSD: MoneyGram, issued by Bridge; USDT0: Tether, backed 1:1 with one shared supply across chains; YLDS: Figure, pays interest, reportedly) and reject an impostor. No claims about reserves or backing beyond these. Escalation: r1 obvious fakes (free-usdc-airdrop.xyz); r2 look-alike domains (stellarorbit-github.io, stellar0rbit.github.io); r3 shrinking timer and issuers that differ only mid-string. Fail: 3 strikes (fake accepted or real rejected). Score: correct decisions × speed bonus. Controls: swipe right/left or tap Accept/Reject, tap a field to magnify; keyboard → accept, ← reject, I inspect; `stablecoins`: tap a bin or keys 1 to 5, ← or 0 reject.

**`kur-koprusu` (Exchange Bridges).** Loop: currency islands from `chain.islands()` (XLM, TRY, BRL, USDC); rotating bridges between them show rate and depth taken from `quotePaths`; align bridges into a route that delivers the most USDC within a move limit; slippage shrinks output through shallow bridges. Every round sends from `XLM` to `USDC` (the player holds only XLM and the USDC trustline from `c1-assets`). Escalation: r1 pick the best of the live quotes from `quotePaths('XLM', 'USDC', '10')`; r2 a bigger amount where slippage matters (local model built from those quotes, for scoring only); r3 move limit and one bridge closes: the closed bridge is the `TRY` or the `BRL` stop, never the direct leg, so at least one live route stays open. Fail: out of moves, or the route delivers below the minimum. Score: received ÷ best possible × 1000 per round. Controls: tap a bridge to rotate, drag to connect; keyboard arrows select, R rotate, Enter send. On win the game returns, as `MinigameResult.choice`, the unmodified live `PathQuote` (from the same `quotePaths('XLM', 'USDC', '10')` call) whose `path` matches the player's final open r3 route; the r2 slippage model never changes `destAmount`. The real `pathPay` sends that quote (its `destMin` is 98% of the live `destAmount`).

**`sise-mesaj` (Message in a Bottle).** Loop: write who can claim a parcel and when, from blocks (friend A/B/C, before/after a time, AND/OR/NOT, "back to sender after"); a simulation plays each friend and a thief trying to claim at different times. Teaches claimable-balance conditions. Escalation: r1 one friend; r2 two friends with time windows; r3 three friends, a thief and a refund after the deadline. Fail: a friend is blocked or the thief claims → the bottle sinks. Score: rounds × 1000 − blocks used × 50. Controls: drag blocks into slots or tap to cycle; keyboard Tab move, Enter place, Space run. Proof card says honestly that the game's own gift is a link carrying a funded account's key, not a claimable balance.

**`kontrat-tamiri` (Contract Repair).** Loop: the leaderboard contract's blocks are scrambled ("require the player's signature", "read the old best", "write only if better", "update the top list"); order them, then an attacker NPC runs exploits (score for someone else, a worse score overwriting a better one, a decoy block "trust the caller's name"); each exploit blocked raises the fortress a level. Escalation: 4 blocks → 5 with a decoy → 3 exploits under a timer. Fail: an exploit gets through → wall breaks. Score: exploits blocked × 300 + time bonus. Each block has an on/off switch: the decoy ("trust the caller's name") must be switched off (greyed, skipped when the contract runs), not just moved. Controls: drag to reorder or tap two blocks to swap, tap a block's switch to disable/enable it; keyboard ↑/↓ select, Shift+↑/↓ move, Space or Backspace disable/enable, Enter run.

**`kasa-yarisi` (Money Race).** Loop: the same amount travels two lanes side by side; the bank lane auto-advances through more hops; the player drives the Stellar lane: choose an anchor from offers (fee, rate, payout methods), convert to local money, pick the cash-out point the family can reach. Base (c2-anchors): anchors, SEP-24 / SEP-31, mobile money vs bank (Accra: Chipper, Onafriq, reportedly). Variant `send-home` (c2-remittance): hold dollars in a MoneyGram-style app (MGUSD) and cash out at a shop; destinations El Salvador and Colombia. No invented wire durations or fees: the bank lane shows hops, not numbers. Escalation: r1 pick the anchor; r2 conversion with a spread; r3 the recipient's method changes mid-way. Fail: money arrives where the recipient cannot cash out, or the timer ends. Score: amount delivered (example numbers) + time bonus. Controls: tap choices; keyboard 1 to 3, Enter.

**`kontrol-paneli` (Control Desk).** Loop: incidents flow in on a belt ("stolen wallet", "holder not approved", "refund request", "new deposit", "redeem for dollars", "pay a branch"); answer each with one of the six controls: mint, pay, redeem, freeze, claw back, approve holder. Base (c2-banks): U.S. Bank USBDC pilot. Variant `merchant-fees` (c2-country): Bermuda payments (wages, shop, government fee) arrive; route each through a card (3 to 5% fee) or a Stellar wallet and keep the shop's margin bar up; WalletConnect Pay with LOBSTR appears in r3. Constraint so it is never "always Stellar": every payment shows what the payer has (card only, e.g. a visiting tourist, or a Stellar wallet) and whether the receiving shop or office accepts wallets yet; sending a card-only payer or a wallet-less shop to the wallet route fails the payment and counts as wrong; the margin bar drops for each card payment that could have gone through a wallet. Escalation: belt speeds up; r3 two incidents at once. Fail: 3 wrong or missed incidents (the angry-customer meter fills). Score: correct × streak multiplier. Controls: tap the control button; keyboard 1 to 6.

**`kahin` (Oracle Hunt).** Loop: 4 to 6 price feeds draw live lines; a lending pool reads their combined price; one feed gets manipulated (a thin-market spike, like the February attack); cut the bad feed before the pool acts on it; cutting a healthy feed lowers accuracy. Feeds are generic (Feed A to F); the dialogue names RedStone and Chainlink only (no Reflector: not in the content files). Escalation: r1 an obvious spike; r2 slow drift; r3 two bad feeds and a clock. Fail: the pool liquidates an innocent borrower on a bad price. Score: speed of detection − healthy feeds cut. Controls: tap a feed to cut; keyboard 1 to 6.

**`havuz` (Pool Balance).** Loop: a two-pan pool tips with each incoming swap; arbitrage it back toward the reference price, earning a profit, without draining either side. Base (c3-funds): one side is a tokenized money-market fund share whose reference price creeps up with yield; r3 the share is posted as collateral and a margin line appears: the same single slider now also must keep the share's pool price above the margin line (below it the position is liquidated = fail), so the player balances the band and the margin with one control. Variant `stable-pool` (c3-defi): two stablecoins that should sit near 1:1 (a Curve-style pool). Escalation: r1 one swap; r2 a stream of swaps; r3 bigger swaps plus a pool fee. Fail: a side drops below its floor (pool drained). Score: profit + time inside the band. Controls: drag the slider or hold ◀ ▶; keyboard ←/→, Shift for big steps.

**`saldiri` (Trace the Attacker).** Loop: a flow graph of accounts; stolen funds hop along edges each tick toward an exit bridge; trace them and freeze the right account in public (every freeze is logged on a board) before they leave; freezing an innocent account costs reputation and must be undone. Base (c3-brake): a freeze needs a validator vote and is "identifiable, observable, and reversible" (Yardstick, CAP-77). Freeze flow: tapping a node proposes the freeze; validator towers then vote one by one on a vote bar (about 1.5 s to reach the quorum) while funds keep hopping, so the player must propose early and on the right node; the freeze applies when the bar reaches quorum, and the board logs it. Variant `year-2026` (c3-attacks): three rounds staged as Feb 22 YieldBlox, Aug 25 Comet and Dec 6 Aquarius (reportedly); after each round the real outcome card appears (about 48M XLM locked by validators refusing the attacker's transactions; white hats secured about 190,000 of about 717,500 USDC; about half frozen, loss covered). The February freeze is never credited to Yardstick. Escalation: more accounts, decoy hops, faster ticks. Fail: funds reach the exit, or 2 innocent freezes. Score: value kept + reputation. Controls: tap a node to freeze, long-press to unfreeze; keyboard arrows move, F freeze, U unfreeze.

**`magara` (The Cave).** Loop: the classic zero-knowledge cave: a ring-shaped cave with paths A and B joined by a locked door. r1 prover: the door's pattern lock is a 3×3 dot pattern shown for 3 s at the start (the "password"); the player enters the side the guard cannot see, then the guard calls A or B and the player must exit on that side, re-drawing the pattern to pass the door when needed, round after round. r2 guard: a figure enters A or B out of sight; the player calls a side, the figure exits; a real prover always exits correctly, the impostor (no password) only half the time. The player presses Accept (Enter) when the confidence meter (1 − ½ⁿ) is at least 99%, or Accuse (X) on a wrong exit; accepting the impostor fails, accusing the real prover fails. r3 both: prover and guard turns alternate under one timer. Fail: prover exits the wrong side, or guard accepts the impostor. Score: correct calls, fewest calls needed, time. Controls: tap a side, door, Accept or Accuse, draw the pattern by dragging; keyboard A/B call or exit, arrows + Space draw the pattern, Enter accept, X accuse. Ties to X-Ray (BN254, Poseidon) and confidential tokens.

**`kuantum` (Quantum Lock).** Loop: vaults with old Ed25519 locks sit on a grid; a quantum machine cracks one lock every few seconds following a visible queue; limited crews fit ML-DSA locks; choose what to upgrade first by value and crack order. Escalation: more vaults, faster machine, fewer crews. Fail: lost value passes the threshold. Score: value saved. Text: Bell lets contracts check ML-DSA; normal transactions still use Ed25519; the 3-stage plan (2026 tools, 2027 keys for every account, then retire old signatures). Controls: tap a vault to send a crew; keyboard arrows + Enter.

**`robot-dukkan` (Robot Shopping).** Loop: set the robot's rules with sliders and toggles (per-request cap, daily budget, allowed sellers), then run: the robot visits sellers, each answers "this costs X" (HTTP 402), the robot pays in a stablecoin per its rules and gets the data; a greedy seller overcharges, a fake one is not on the allow-list. Base (c4-agents): x402, no account needed, fee covered by a facilitator. Variant `delegation` (c4-smart-accounts): the rules belong to a smart account that hands its sign-in check to a helper account (Zipper, CAP-71); replayed old signatures must be refused. Escalation: more sellers, prices change mid-run, a tighter budget. Fail: budget overspent or tasks unfinished. Score: tasks done + budget left. Controls: drag sliders, tap toggles, Run; keyboard Tab, ←/→, Space.

**`zaman-cizelgesi` (Timeline).** Loop: cards drop in; place each on its month and in order; a hint reveals the month but costs points; consecutive correct placements build a combo. Base (c4-upgrades): X-Ray P25 Jan 22, Yardstick P26 May 6, Zipper P27 Jul 8, Adapter P28 Sep 16, security fixes P29 Oct 1, Bell P30 Nov 23. Variant `plumbing` (c3-plumbing): 21X May 6, DTCC May 27, Marketnode/BNY Aug 13, State Street & Galaxy Sep 29, first repo Oct 16 to 19, Securitize plan Oct 28. Escalation: r1 month labels visible and every card shows a one-line context clue from the content (e.g. the protocol number "P25" or "the first institutional repo"), so a new player can reason the order; r2 labels and clues hidden; r3 a timer. Fail: 3 misplacements in a round. Score: correct × combo − hints. Controls: drag cards or tap card then slot; keyboard ←/→ pick slot, Enter drop, H hint.

**`final-patron` (Meridian Finale).** Loop: on the Lisbon stage, timed mixed questions drawn from all lessons (at least one per chapter, at most one per lesson), 3 lives; every right answer lights part of the festival. Escalation: three acts of 3, 4 and 5 questions (12 in total) with less time per question each act. Fail: lives run out (restart). Score: correct answers + time; 3 stars at ≥ 80% right, 2 at ≥ 60%, 1 for finishing. The lesson's quiz step (Meridian location) follows as a closing question and does not change the stars.

## Architecture
- `src/world/` (W1): three.js scene graph, island kit, character, camera director, map layouts (title, galaxy, chapter, timeline), DOM labels, fallback, `demo.ts` harness. Exposes `src/world/api.ts` + `src/world/index.ts`.
- `src/lessons/` (W2): lesson runner overlay, the 17 game templates (`src/lessons/minigames/<id>.ts`), `content/lessons.ts` (`LESSONS: Lesson[]`), `content/timeline.ts` (`TIMELINE`).
- `src/game/` (W2): `main.ts` (boot game), progress/stars/unlocks in localStorage, sfx (WebAudio, synthesized), router, settings, dojo, gift landing, `fake-world.ts` (a simple 2D `World` for parallel work and tests; not shipped once W3 wires the real world). Port progress, sfx and the tx runner from `t2-game` where sensible.
- Chain: existing `Chain` / `StellarChain` unchanged; `src/chain/types.ts` and `src/chain/stellar.ts` are not touched. The only chain change is W0's `MockChain` persistence (`so.mock.state`, see the contract); after W0, `src/chain/**` is not touched. `?chain=mock|testnet`, default testnet. `StellarChain` is dynamic-imported.
- Build: Vite base `/stellarorbit/`, GitHub Pages via the existing workflow. English UI.

## Scope
- **Minimum shippable slice:** W2 checkpoint 3 (Ch1 end to end with real testnet transactions, gift landing, Dojo, Settings, Ch1 e2e) on the W1 world; W2 is ordered so this slice is complete before Ch2 to Ch4 start.
- **For Build Your Bridge (2026-12-21 02:59 UTC), as far as approved checkpoints allow:** Ch1 fully polished with real testnet transactions; Ch2 to Ch4, the Final and the Timeline complete on the templates (all 25 lessons playable with their templates, all 73 events); dojo, settings, gift landing; deployed on GitHub Pages.
- **By Dec 29 (Full Orbit):** polish pass, passkey onboarding, game polish and any templates not approved before the first deadline, more chain actions in Ch2 to Ch4.

## Closed questions
1. `final-patron` best time: **decided, stays local** (`bestMs.final`); `PlanetId` in `src/chain/types.ts` stays frozen, no Soroban board for the Final.
2. `AGENTS.md` `## Tasarım çıtası`: **done**, now describes the v2 3D direction (no pixel characters).
