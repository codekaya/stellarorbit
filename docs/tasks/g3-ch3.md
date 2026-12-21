# g3: Chapter 3 "Wall Street Onchain"

## Amaç
Make Chapter 3 playable to the depth standard (`docs/game-standard.md`): templates `havuz`, `zaman-cizelgesi`, `kahin`, `saldiri` with their variants, and all six Chapter 3 lessons. Spec: `docs/superpowers/specs/2026-12-20-stellar-orbit-v2-design.md` sections "Chapter 3", "NPCs and lesson meta", "Minigames". Facts only from `docs/content/`; note the spec's content rules (no Reflector; February freeze was validators refusing transactions, never credited to Yardstick; no TVL number for Curve).

## Kapsam
Order (report after each, then continue):
1. `havuz` base (c3-funds) + lesson
2. `zaman-cizelgesi · plumbing` (c3-plumbing) + lesson, and the base variant (used by c4-upgrades; its lesson content is written by g4)
3. `kahin` (c3-oracles) + lesson
4. `havuz · stable-pool` (c3-defi) + lesson
5. `saldiri` base (c3-brake) + lesson
6. `saldiri · year-2026` (c3-attacks) + lesson
7. Add `'ch3'` to `PLAYABLE` in `src/game/chapters.ts` (orchestrator-approved one-line change).

Touch: new modules for these four templates in `src/lessons/minigames/` (+ helpers, tests, css), their registry lines and `how-steps.ts` entries (additive only), the Chapter 3 section of `src/lessons/content/lessons.ts`, Chapter 3 e2e.
Do not touch: `src/chain/**`, `src/world/**`, other chapters' lessons, other templates. No chain actions.

## Kabul
`npm run typecheck && npm test && npm run build`; `npm run e2e` for Chapter 3 (also against `vite preview`); screenshots of every level at 390 and 1440 to `/tmp/stellarorbit-shots/g3/`; standard rules 1 to 10 checked per game.

## Çıktı
Dev server: `npx vite --port 5185 --strictPort --host 127.0.0.1` (keep running), seen at `https://vps.tail151d86.ts.net:8452/stellarorbit/?chain=mock&unlock=all#/lesson/<id>`. After each game: commit + push branch `g3-ch3`, `hc send t8g 'g3: <game> hazır — <teaching list in one line>'`, continue without waiting. Orchestrator feedback (hc) has priority. If `git commit` is refused, say so and continue.

## Durum
Not started.

## Sorular
None.
