# g4: Chapter 4 "Tomorrow's Network", the Final and the Timeline

## Amaç
Make Chapter 4 and the Final playable to the depth standard (`docs/game-standard.md`), fill the 2026 Timeline with all 73 events and build its month screen. Spec: `docs/superpowers/specs/2026-12-20-stellar-orbit-v2-design.md` sections "Chapter 4", "Final", "Timeline events", "NPCs and lesson meta", "Minigames", "Lesson flow and stars" (Final stars by score, Final opens when all 25 lessons have a star, Timeline unlocks). Facts only from `docs/content/`; Adapter did NOT cause 5 s ledgers; Thruput is FutureNet only; Bell does not make normal transactions quantum-safe (they still use Ed25519); no dated 2026 passkey claim.

## Kapsam
Branch `g4-ch4-final` from the integration branch `fo-base` (orchestrator-made: main + shared coach caption/learned strip (built by g2; Fuel & Reserve stays as live, no sample), lessons split into `src/lessons/content/ch1.ts`..`ch4.ts` + `final.ts`, `howSteps` keyed by `id:variant` with fallback `id`, non-persisted `?preview=all` flag that makes every chapter and the Final playable, `PLAYWRIGHT_BASE_URL` support).

Order (report after each, then continue):
1. `magara` (c4-privacy) + lesson
2. `kuantum` (c4-quantum) + lesson
3. `robot-dukkan` base (c4-agents) + lesson
4. `robot-dukkan · delegation` (c4-smart-accounts) + lesson
5. `yeter-cogunluk · speed` (c4-consensus): variant code + lesson. It must NOT start the live `LedgerFeed` and must NOT return `ledgers` (else the proof card turns into a ledger card); keep the base variant's behaviour and tests unchanged.
6. Lesson content for c4-upgrades (`zaman-cizelgesi` base, code by g3; wiring is checked at merge).
7. `src/lessons/content/timeline.ts` with all 73 events exactly as the spec's "Timeline events" section says (copied from `docs/content/stellar-2026-timeline.md`, fixed `secondary` list). In this branch, test the 73 events' format (ids, months, sources present in `docs/content/*.md`) and Ch4/Final coverage; the full "every id in exactly one lesson's `timelineEventIds`" test runs at integration.
8. Timeline month screen `src/game/timeline.ts` (DOM): month cards with a Reportedly badge, sources, marks `progress.read`, locked cards say "Unlocks in <title>"; wired in `src/game/main.ts` in place of the "coming soon" note.
9. `final-patron` (Meridian Lisbon) + the Final lesson: 3 acts (3 + 4 + 5 questions, standard rule 4 exception). It keeps its own question bank module, each question tagged by lesson id with its source from `docs/content/`.
10. Final routing in `src/game/main.ts`: `target.kind === 'final'` opens the Final lesson, or a locked note. Final stars by score in `src/game/progress.ts` `starsFor` and the stars text in `src/lessons/runner.ts`: >= 80% right 3, >= 60% 2, finishing 1; the closing quiz does not change stars.

Touch: new modules for `magara`, `kuantum`, `robot-dukkan`, `final-patron` (+ question bank) in `src/lessons/minigames/` (+ helpers, tests, css); variant code for `yeter-cogunluk`; registry lines and your own `how-steps.ts` entries keyed `id:variant` (additive only); `src/lessons/content/ch4.ts`, `src/lessons/content/final.ts`, `src/lessons/content/timeline.ts`; orchestrator-approved: `src/game/timeline.ts` (new), Final and Timeline wiring in `src/game/main.ts`, Final stars in `src/game/progress.ts` and `src/lessons/runner.ts`; e2e for Chapter 4, Final and Timeline.
Do not touch: `src/chain/**`, `src/world/**` (the 3D Timeline ring exists), other chapters' content files, other templates, the shared `coach.ts` / `coach.css` (ask via hc if they need a change), `PLAYABLE` in `src/game/chapters.ts` and `src/game/chapters.test.ts` (the orchestrator opens chapters and the Final at merge; use `?preview=all`).

## Kabul
`npm run typecheck && npm test && npm run build`; `npm run e2e` for Chapter 4, Final and Timeline on your own port via `PLAYWRIGHT_BASE_URL` (also against `vite preview`); screenshots of 3 representative states per game (guided level 1, a later level, a fail or the learned strip) plus the Timeline screen at 390 and 1440 to `/tmp/stellarorbit-shots/g4/`; standard rules checked per game.

## Çıktı
Dev server: `npx vite --port 5186 --strictPort --host 127.0.0.1` (keep running), seen at `https://vps.tail151d86.ts.net:8453/stellarorbit/?chain=mock&preview=all#/lesson/<id>`. After each game: commit + push branch `g4-ch4-final`, `hc send t8g 'g4: <game> hazır — <teaching list in one line>'`, continue without waiting. Orchestrator feedback (hc) has priority. If `git commit` is refused, say so and continue.

## Durum
Not started.

## Sorular
None.
