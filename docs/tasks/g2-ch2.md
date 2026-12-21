# g2: Chapter 2 "Money World"

## Amaç
Make Chapter 2 playable to the depth standard (`docs/game-standard.md`): the templates `kasa-yarisi` and `kontrol-paneli` with their variants, the variants `gumruk · stablecoins` and `donen-yol · wallets`, and all six Chapter 2 lessons. Spec: `docs/superpowers/specs/2026-12-20-stellar-orbit-v2-design.md` sections "Chapter 2" (facts, quiz, timeline ids per lesson), "NPCs and lesson meta", "Minigames" (template mechanics). Facts only from `docs/content/`.

Content rules (on top of standard rule 2):
- Bank lane in `kasa-yarisi · send-home` shows hops only: no invented durations or fees.
- USBDC is an internal pilot, not for sale. CHFD: "SDF reports". Bermuda is a plan (no launch date).
- YLDS, USDe, Accra (Chipper, Onafriq), UNDP 2027 and Marshall Islands USDM1 say "reportedly".
- MetaMask: "SDF says about 30M accounts".

## Kapsam
Branch `g2-ch2` from the integration branch `fo-base` (orchestrator-made: main + shared coach caption/learned strip (built by g2; Fuel & Reserve stays as live, no sample), lessons split into `src/lessons/content/ch1.ts`..`ch4.ts` + `final.ts`, `howSteps` keyed by `id:variant` with fallback `id`, non-persisted `?preview=all` flag that makes every chapter and the Final playable, `PLAYWRIGHT_BASE_URL` support).

Order (report after each, then continue):
1. `kasa-yarisi` base (c2-anchors) + lesson c2-anchors
2. `kasa-yarisi · send-home` (c2-remittance) + lesson
3. `kontrol-paneli` base (c2-banks) + lesson
4. `kontrol-paneli · merchant-fees` (c2-country) + lesson
5. `gumruk · stablecoins` (c2-stablecoins): variant code + lesson. Ch2 has no chain: it must NOT call `chain.trustOptions()`.
6. `donen-yol · wallets` (c2-wallets): variant code + lesson.

Touch: new modules `src/lessons/minigames/kasa-yarisi*.ts`, `kontrol-paneli*.ts` (+ helpers, tests, css); variant code for `gumruk` and `donen-yol` (keep their base behaviour and tests unchanged); registry lines in `minigames/index.ts` and your own `how-steps.ts` entries keyed `id:variant` (additive only); `src/lessons/content/ch2.ts`; Chapter 2 e2e.
Do not touch: `src/chain/**`, `src/world/**`, other chapters' content files, other templates, the shared `coach.ts` / `coach.css` (ask via hc if they need a change), `PLAYABLE` in `src/game/chapters.ts` and `src/game/chapters.test.ts` (the orchestrator opens chapters at merge; use `?preview=all`). Chapter 2 lessons have no chain action.

## Kabul
`npm run typecheck && npm test && npm run build`; `npm run e2e` for Chapter 2 on your own port via `PLAYWRIGHT_BASE_URL` (also against `vite preview`); screenshots of 3 representative states per game (guided level 1, a later level, a fail or the learned strip) at 390 and 1440 to `/tmp/stellarorbit-shots/g2/`; standard rules checked per game.

## Çıktı
Dev server: `npx vite --port 5184 --strictPort --host 127.0.0.1` (keep running), seen at `https://vps.tail151d86.ts.net:8451/stellarorbit/?chain=mock&preview=all#/lesson/<id>`. After each game: commit + push branch `g2-ch2`, `hc send t8g 'g2: <game> hazır — <teaching list in one line>'`, continue without waiting. Orchestrator feedback (hc) has priority. If `git commit` is refused, say so and continue.

## Durum
Not started.

## Sorular
None.
