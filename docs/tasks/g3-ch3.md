# g3: Chapter 3 "Wall Street Onchain"

## Amaç
Make Chapter 3 playable to the depth standard (`docs/game-standard.md`): templates `havuz`, `zaman-cizelgesi`, `kahin`, `saldiri` with their variants, and all six Chapter 3 lessons. Spec: `docs/superpowers/specs/2026-12-20-stellar-orbit-v2-design.md` sections "Chapter 3", "NPCs and lesson meta", "Minigames". Facts only from `docs/content/`; note the spec's content rules (no Reflector; February freeze was validators refusing transactions, never credited to Yardstick; no TVL number for Curve; Chainlink CCIP is not live; Securitize is a plan).

## Kapsam
Branch `g3-ch3` from the integration branch `fo-base` (orchestrator-made: main + shared coach caption/learned strip (built by g2; Fuel & Reserve stays as live, no sample), lessons split into `src/lessons/content/ch1.ts`..`ch4.ts` + `final.ts`, `howSteps` keyed by `id:variant` with fallback `id`, non-persisted `?preview=all` flag that makes every chapter and the Final playable, `PLAYWRIGHT_BASE_URL` support).

Order (report after each, then continue):
1. `havuz` base (c3-funds) + lesson
2. `zaman-cizelgesi · plumbing` (c3-plumbing) + lesson, and the base variant (used by c4-upgrades; its lesson content is written by g4). `zaman-cizelgesi` has 3 to 4 stages (standard rule 4 exception).
3. `kahin` (c3-oracles) + lesson
4. `havuz · stable-pool` (c3-defi) + lesson
5. `saldiri` base (c3-brake) + lesson
6. `saldiri · year-2026` (c3-attacks) + lesson

Touch: new modules for these four templates in `src/lessons/minigames/` (+ helpers, tests, css), their registry lines and your own `how-steps.ts` entries keyed `id:variant` (additive only), `src/lessons/content/ch3.ts`, Chapter 3 e2e.
Do not touch: `src/chain/**`, `src/world/**`, other chapters' content files (including c4-upgrades), other templates, the shared `coach.ts` / `coach.css` (ask via hc if they need a change), `PLAYABLE` in `src/game/chapters.ts` and `src/game/chapters.test.ts` (the orchestrator opens chapters at merge; use `?preview=all`). No chain actions.

## Kabul
`npm run typecheck && npm test && npm run build`; `npm run e2e` for Chapter 3 on your own port via `PLAYWRIGHT_BASE_URL` (also against `vite preview`); screenshots of 3 representative states per game (guided level 1, a later level, a fail or the learned strip) at 390 and 1440 to `/tmp/stellarorbit-shots/g3/`; standard rules checked per game.

## Çıktı
Dev server: `npx vite --port 5185 --strictPort --host 127.0.0.1` (keep running), seen at `https://vps.tail151d86.ts.net:8452/stellarorbit/?chain=mock&preview=all#/lesson/<id>`. After each game: commit + push branch `g3-ch3`, `hc send t8g 'g3: <game> hazır — <teaching list in one line>'`, continue without waiting. Orchestrator feedback (hc) has priority. If `git commit` is refused, say so and continue.

## Durum
Not started.

## Sorular
None.
