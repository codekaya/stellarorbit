# Stellar Orbit v2: implementation plan

**Goal:** A Monument Valley style 3D web game that teaches Stellar basics and Stellar's 2026 through 25 lessons, a Final and a 73-event Timeline, with real testnet transactions in Chapter 1. Build Your Bridge deadline 2026-12-21 02:59 UTC; Full Orbit about 2026-12-29.

**Spec:** `docs/superpowers/specs/2026-12-20-stellar-orbit-v2-design.md` (shared contract, curriculum, 17 game templates).

**Architecture:** static Vite + TypeScript SPA, no backend. `src/world/` (three.js world behind the `World` interface in `src/world/api.ts`), `src/lessons/` (lesson runner, game templates, content), `src/game/` (progress, router, sfx, settings, dojo, gift). The game talks to the chain only through the frozen `Chain` interface (`src/chain/types.ts`); `StellarChain` (testnet, default) and `MockChain` (`?chain=mock`) already exist and are not touched.

**Tech stack:** Vite 8, TypeScript 7, three.js (exact pinned version), vitest 5, Playwright, `@stellar/stellar-sdk` 17, WebAudio (synthesized), self-hosted Fraunces + Nunito (OFL). GitHub Pages via `.github/workflows/pages.yml`, base `/stellarorbit/`.

**Commands:** `npm run dev`, `npm run typecheck`, `npm test`, `npm run build`, `npm run e2e`.

## Global constraints
- Testnet only; never fake a transaction in testnet mode. Repo is public: no secrets committed.
- `src/chain/**`, `src/game/types.ts`, `src/game/chapters.ts`, `src/world/api.ts`, `src/main.ts`, `index.html` skeleton, `package.json`, `playwright.config.ts`, `public/fonts/`, `src/theme.css` are owned by the orchestrator after W0; changes only with orchestrator approval.
- Only facts from `docs/content/stellar-2026.md` and `docs/content/stellar-2026-timeline.md`; every lesson and event links its sources; secondary-only facts say "reportedly".
- No pixel art, no dark or neon UI, no famous or copyrighted characters (no Ida look-alike), no gambling. English game text, no em dash characters in it.
- 390 px and 1440 px both first-class; touch and keyboard; `prefers-reduced-motion` respected; no layout jumps; skeleton while loading.
- Brain `## Çıta` applies; UI passes the vekil (`fits:true`, `predicted_score >= 8`, at most 3 rounds).
- **Feedback-driven work (Yusuf's standing rule):** every task has STOP-AND-WAIT checkpoints. At a checkpoint the implementer commits, pushes, reports with `hc send t8g '<w1|w2>: checkpoint N hazır'` and stops. It continues only after an explicit approval or feedback message from the orchestrator. No agent proceeds past a checkpoint on its own.

## Review focus
1. Low-end phone: frame budget holds (≤ 120 draw calls, ≤ 80k triangles); WebGL missing or context lost → DOM fallback world, game still playable.
2. A tx failing mid-lesson keeps progress and offers in-fiction retry; a succeeded tx is never re-sent on resume.
3. A returning player resumes the exact place (view, lesson, step, game result); `so.secret` is preserved.
4. Content correctness against the two content files: dates, amounts, "reportedly", no Reflector, no Adapter-caused 5 s claim, no February freeze credited to Yardstick.
5. Reduced motion and keyboard: every screen and all 17 games are fully playable without a pointer and without animation.

## Tasks
| Task | File | Branch | Who | Depends |
|---|---|---|---|---|
| W0 contract | (this plan, below) | `main` | orchestrator | agy plan review |
| W1 world3d | `docs/tasks/w1-world3d.md` | `w1-world3d` | impl-codex | W0 |
| W2 lessons | `docs/tasks/w2-lessons.md` | `w2-lessons` | impl-codex | W0 |
| W3 integrate | (below) | `main` | orchestrator + Codex | W1, W2 |

W1 and W2 run in parallel in separate worktrees; they share only the W0 contract files (read-only).

### W0 contract (orchestrator, on `main`, before W1 and W2 start)
Create exactly as in the spec: `src/game/types.ts`, `src/game/chapters.ts` (data + `chapterState`/`lessonState`/`setUnlockAll` with a vitest), `src/world/api.ts`, `src/main.ts` boot switch (`?world=demo` → `./world/demo`, else `./game/main`), `index.html` skeleton (`#world` with CSS sky gradient, `#ui`), `public/fonts/` (Fraunces, Nunito, OFL files), `src/theme.css`, `playwright.config.ts` (projects `mobile` 390×844, `desktop` 1440×900; web server on port 5199), and pinned deps `three`, `@types/three`, `@playwright/test` with script `e2e`. Update `AGENTS.md` `## Tasarım çıtası` to the v2 visual spec (remove the pixel-character lines). Accept: `npm run typecheck && npm test && npm run build` pass.

### W1 world3d (Codex, `w1-world3d`)
three.js world per the visual spec, `src/world/index.ts` `createWorld()`, DOM fallback, dev harness `?world=demo` that shows every screen without lessons. Checkpoints:
1. Title screen only: one hero island in Monument Valley style with real 3D depth (orthographic isometric camera, flat pastel shading, fog, cloud planes, bobbing, wanderer). STOP.
2. Galaxy map + Chapter map (all four archipelagos, festival island, timeline ring placement, lesson islands with stairs/bridges, done/current/locked states, DOM labels, picking). STOP.
3. Lesson zoom (`focusLesson`, NPCs with hats/accessories) + Timeline ring + `celebrate` + fallback + perf check. STOP.
Each checkpoint: Playwright screenshots at 390 and 1440 to `/tmp/stellarorbit-shots/w1/`, self-check against the reference images.

### W2 lessons (Codex, `w2-lessons`)
Lesson runner overlay, the 17 game templates with their variants, 25 lessons + Final content, 73 timeline events, progress/stars/unlocks, chain integration, gift landing, dojo, settings; against `FakeWorld` (`src/game/fake-world.ts`, a plain 2D `World`). Port progress, sfx and the tx runner from `t2-game` where sensible (not its visuals). Checkpoints:
1. Runner + progress + router + `donen-yol` fully playable in lesson `c1-keys` (real `ensureAccount` on testnet, mock on `?chain=mock`). STOP.
2. `rezerv-butce`, `yeter-cogunluk`, `gumruk` (base + `stablecoins`), `kur-koprusu`. STOP.
3. `sise-mesaj`, `kontrat-tamiri`, `kasa-yarisi` (+ `send-home`), `kontrol-paneli` (+ `merchant-fees`), `donen-yol` `wallets`. STOP.
4. `kahin`, `havuz` (+ `stable-pool`), `saldiri` (+ `year-2026`), `magara`. STOP.
5. `kuantum`, `robot-dukkan` (+ `delegation`), `yeter-cogunluk` `speed`, `zaman-cizelgesi` (+ `plumbing`), `final-patron`. STOP.
6. Timeline (73 events), dojo, settings, gift landing, content-integrity tests, e2e of all Ch1 lessons on mock. STOP.
Each lesson's content lands with its game's batch. Screenshots to `/tmp/stellarorbit-shots/w2/`.

### W3 integrate (orchestrator + Codex, `main`)
Wire the real `World` into the game (`createWorld()` instead of `FakeWorld`; FakeWorld stays for tests only), testnet default, `?unlock=all` for judges, GitHub Pages deploy, README for judges (how it uses Stellar, tx list, contract id), demo script. Accept: the live URL plays Ch1 end to end on testnet at 390 and 1440 px; vekil passes on the integrated build.

## Gates per task
1. `npm run typecheck && npm test && npm run build` (+ `npm run e2e` where the task has e2e).
2. agy code review (`review-agy`, started from the main repo folder, not the worktree), one review per task at its end; backup `review-claude` if agy is unavailable.
3. Fixes are checked by the orchestrator (diff + tests); no second review.
4. UI: vekil `brain review` by the orchestrator (`fits:true`, score ≥ 8, at most 3 rounds). W1 on `?world=demo`; W2's overlay is judged on the integrated build in W3 (FakeWorld would distort the score).
5. Merge to `main`, update `STATE.md`.

Reporting: W1 and W2 report every checkpoint, blocker and finish with `hc send t8g '<w1|w2>: …'`.
