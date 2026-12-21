# g2: Chapter 2 "Money World"

## Amaç
Make Chapter 2 playable to the depth standard (`docs/game-standard.md`): the templates `kasa-yarisi` and `kontrol-paneli` with their variants, and all six Chapter 2 lessons. Spec: `docs/superpowers/specs/2026-12-20-stellar-orbit-v2-design.md` sections "Chapter 2" (facts, quiz, timeline ids per lesson), "NPCs and lesson meta", "Minigames" (template mechanics). Facts only from `docs/content/`.

## Kapsam
Order (report after each, then continue):
1. `kasa-yarisi` base (c2-anchors) + lesson c2-anchors
2. `kasa-yarisi · send-home` (c2-remittance) + lesson
3. `kontrol-paneli` base (c2-banks) + lesson
4. `kontrol-paneli · merchant-fees` (c2-country) + lesson
5. Lesson content for c2-stablecoins (`gumruk · stablecoins`) and c2-wallets (`donen-yol · wallets`); those variants' code is written by g1 in branch `g1-ch1-rework`, so write the lesson entries to the spec and leave the game wiring to the merge.
6. Add `'ch2'` to `PLAYABLE` in `src/game/chapters.ts` (orchestrator-approved one-line change).

Touch: new modules `src/lessons/minigames/kasa-yarisi*.ts`, `kontrol-paneli*.ts` (+ helpers, tests, css), their registry lines in `minigames/index.ts` and `how-steps.ts` entries (additive only), the Chapter 2 section of `src/lessons/content/lessons.ts`, Chapter 2 e2e.
Do not touch: `src/chain/**`, `src/world/**`, Chapter 1/3/4 lessons, other templates. Chapter 2 lessons have no chain action.

## Kabul
`npm run typecheck && npm test && npm run build`; `npm run e2e` for Chapter 2 (also against `vite preview`); screenshots of every level at 390 and 1440 to `/tmp/stellarorbit-shots/g2/`; standard rules 1 to 10 checked per game.

## Çıktı
Dev server: `npx vite --port 5184 --strictPort --host 127.0.0.1` (keep running), seen at `https://vps.tail151d86.ts.net:8451/stellarorbit/?chain=mock&unlock=all#/lesson/<id>`. After each game: commit + push branch `g2-ch2`, `hc send t8g 'g2: <game> hazır — <teaching list in one line>'`, continue without waiting. Orchestrator feedback (hc) has priority. If `git commit` is refused, say so and continue.

## Durum
Not started.

## Sorular
None.
