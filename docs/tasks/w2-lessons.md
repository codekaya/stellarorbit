# W2: lessons, games and game shell (lessons)

Branch: `w2-lessons` (own worktree, from `main` after W0). Who: Codex (`impl-codex`). Spec: `docs/superpowers/specs/2026-12-20-stellar-orbit-v2-design.md` (sections "Screens", "Lesson flow and stars", "Shared contract", "Curriculum", "Timeline events", "Minigames"). Plan: `docs/superpowers/plans/2026-12-20-stellar-orbit-v2.md`.

## Amaç
Everything the player does: lesson runner overlay, the 17 game templates with their variants, the 25 lessons and the Final, the 73-event Timeline, progress/stars/unlocks, chain integration, gift landing, dojo and settings. Built against `FakeWorld` (a plain 2D `World` you write) so it can run in parallel with W1. Games are adult-level skill/puzzle games: 30 to 90 s, 2 to 3 escalating rounds, a fail state and a score, no tap-to-pass. The previous games were rejected as childish; the bar is high.

Contract files already on `main` (read-only for you): `src/game/types.ts` (`ChapterId`, `LessonId`, `Lesson`, `Minigame`, `MinigameId`, `MinigameResult`, `Quiz`, `TimelineEvent`, `Progress`, `Resume`, `View`, `LessonState`, `ChapterState`), `src/game/chapters.ts` (`CHAPTERS`, `LESSON_META`, `BOARD`, `chapterState`, `lessonState`, `setUnlockAll`), `src/world/api.ts`:
```ts
export interface World {
  mount(el: HTMLElement): void;
  showTitle(): Promise<void>;
  showGalaxy(progress: Progress): Promise<void>;
  showChapter(id: ChapterId, progress: Progress): Promise<void>;
  focusLesson(id: LessonId): Promise<void>;
  showTimeline(progress: Progress): Promise<void>;
  celebrate(kind: 'star' | 'chapter'): void;
  onPick(cb: (target: PickTarget) => void): void;
}
```
Chain: use only the `Chain` interface (`src/chain/types.ts`); `?chain=mock|testnet`, default testnet; `StellarChain` dynamic-imported. Live ledgers for `yeter-cogunluk`: Horizon `ledgers` stream with `horizonUrl` from `src/chain/config.ts` (read-only import); synthetic 5 s ticks on mock.

## Kapsam
### Dokunulacak
`src/game/**` except `types.ts` and `chapters.ts` (`main.ts`, `progress.ts`, `router.ts`, `sfx.ts`, `settings.ts`, `dojo.ts`, `gift.ts`, `fake-world.ts`, tests), `src/lessons/**` (`runner.ts`, `minigames/<id>.ts` for all 17, `content/lessons.ts`, `content/timeline.ts`, tests), overlay markup and styles inside `#ui` (in your own CSS under `src/lessons/` / `src/game/`; the `index.html` skeleton itself is orchestrator-owned: ask if it must change), `tests/e2e/**`.

### Dokunulmayacak
`src/chain/**`, `src/world/**`, `src/game/types.ts`, `src/game/chapters.ts`, `src/main.ts`, `package.json`, `playwright.config.ts`, `public/fonts/`, `src/theme.css`. Need a dependency or a contract change: ask the orchestrator (`hc send t8g`) and wait.

## Kabul
- `npm run typecheck && npm test && npm run build && npm run e2e` pass.
- vitest: progress load/save/migrate (invalid data → fresh, never throws), stars rule, unlock rules via `lessonState`, timeline unlock on first star, resume (a succeeded tx is never re-sent), each game's scoring/fail logic as pure functions.
- Content integrity test: 26 lessons, ids match `LessonId`; each has a quiz with exactly 3 options and a valid answer, 3 to 6 dialogue lines ≤ 110 chars, non-empty `sources`, `npc`/`title` equal `LESSON_META`, `minigame.id`/`variant` per the spec mapping; 73 timeline events with the spec ids in file order; every event id referenced by exactly one lesson; every source URL appears in `docs/content/*.md`; no em dash in game text.
- Playwright e2e on `?chain=mock&test=1` plays all Ch1 lessons (game via `window.__so.win()`, proof card with explorer link, quiz, stars) at 390 and 1440 with no console errors; plus one lesson of each other chapter with `?unlock=all`, the gift landing (`#gift=` claimed and already-claimed) and a reload mid-lesson that resumes the same step.
- Screenshots to `/tmp/stellarorbit-shots/w2/` as `<mobile|desktop>-<lesson-id>-<dialogue|game-r1|game-r3|proof|quiz|stars>.png` plus `timeline`, `dojo`, `settings`, `gift`.
- Every game: touch and keyboard, reduced-motion path, a visible fail state and score, 30 to 90 s on a normal play.
- Self-check: look at your screenshots and fix anything childish, crowded, dark or generic before reporting.

## Kontrol noktaları (STOP-AND-WAIT)
At each checkpoint: commit, push, `hc send t8g 'w2: checkpoint N hazır'` (add screenshot paths and how to play it), then STOP. Continue only after an explicit approval or feedback message from the orchestrator. Never start the next checkpoint on your own. Each lesson's content lands with its game's batch.
1. Runner + progress + router + FakeWorld + **only `donen-yol`**, fully playable in lesson `c1-keys` (dialogue → game → `ensureAccount` → proof → quiz → stars; mock and testnet).
2. `rezerv-butce`, `yeter-cogunluk`, `gumruk` (base + `stablecoins`), `kur-koprusu`.
3. `sise-mesaj`, `kontrat-tamiri`, `kasa-yarisi` (+ `send-home`), `kontrol-paneli` (+ `merchant-fees`), `donen-yol` `wallets`.
4. `kahin`, `havuz` (+ `stable-pool`), `saldiri` (+ `year-2026`), `magara`.
5. `kuantum`, `robot-dukkan` (+ `delegation`), `yeter-cogunluk` `speed`, `zaman-cizelgesi` (+ `plumbing`), `final-patron`.
6. Timeline (73 events), dojo, settings, gift landing, integrity tests, full e2e.

## Çıktı
Branch `w2-lessons` pushed. Update `## Durum` with screenshot paths, test counts and known gaps. Report with `hc send t8g 'w2: …'`.

## Durum
bekliyor (W0 contract on `main` first)

## Sorular
-
