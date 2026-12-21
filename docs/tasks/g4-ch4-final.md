# g4: Chapter 4 "Tomorrow's Network", the Final and the Timeline

## Amaç
Make Chapter 4 and the Final playable to the depth standard (`docs/game-standard.md`) and fill the 2026 Timeline with all 73 events. Spec: `docs/superpowers/specs/2026-12-20-stellar-orbit-v2-design.md` sections "Chapter 4", "Final", "Timeline events", "NPCs and lesson meta", "Minigames", "Lesson flow and stars" (Final stars by score, Final opens when all 25 lessons have a star, Timeline unlocks). Facts only from `docs/content/`; Adapter did NOT cause 5 s ledgers; Thruput is FutureNet only; no dated 2026 passkey claim.

## Kapsam
Order (report after each, then continue):
1. `magara` (c4-privacy) + lesson
2. `kuantum` (c4-quantum) + lesson
3. `robot-dukkan` base (c4-agents) + lesson
4. `robot-dukkan · delegation` (c4-smart-accounts) + lesson
5. Lesson content for c4-consensus (`yeter-cogunluk · speed`, variant code by g1) and c4-upgrades (`zaman-cizelgesi` base, code by g3); write the entries to the spec, wiring is checked at merge.
6. `src/lessons/content/timeline.ts` with all 73 events exactly as the spec's "Timeline events" section says (copied from `docs/content/stellar-2026-timeline.md`, fixed `secondary` list) and a content-integrity test (every id in exactly one lesson's `timelineEventIds`, all sources present in `docs/content/*.md`); make sure the Timeline screen shows them and unlocks work.
7. `final-patron` (Meridian Lisbon) + the Final lesson; it may draw questions from all 25 lessons' content.
8. Add `'ch4'` and the Final to `PLAYABLE` in `src/game/chapters.ts` (orchestrator-approved change).

Touch: new modules for `magara`, `kuantum`, `robot-dukkan`, `final-patron` in `src/lessons/minigames/` (+ helpers, tests, css), registry lines and `how-steps.ts` entries (additive only), the Chapter 4 and Final sections of `src/lessons/content/lessons.ts`, `src/lessons/content/timeline.ts`, the timeline screen code if it needs the data wired, e2e for Chapter 4, Final and Timeline.
Do not touch: `src/chain/**`, `src/world/**` (the 3D Timeline ring exists), other chapters' lessons, other templates.

## Kabul
`npm run typecheck && npm test && npm run build`; `npm run e2e` for Chapter 4, Final and Timeline (also against `vite preview`); screenshots of every level at 390 and 1440 to `/tmp/stellarorbit-shots/g4/`; standard rules 1 to 10 checked per game.

## Çıktı
Dev server: `npx vite --port 5186 --strictPort --host 127.0.0.1` (keep running), seen at `https://vps.tail151d86.ts.net:8453/stellarorbit/?chain=mock&unlock=all#/lesson/<id>`. After each game: commit + push branch `g4-ch4-final`, `hc send t8g 'g4: <game> hazır — <teaching list in one line>'`, continue without waiting. Orchestrator feedback (hc) has priority. If `git commit` is refused, say so and continue.

## Durum
Not started.

## Sorular
None.
