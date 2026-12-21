# g1: Chapter 1 games to the depth standard

## Amaç
Rework the seven Chapter 1 base games so they meet `docs/game-standard.md` (six that Yusuf found too simple and short, plus extending Two Keys). Spec for each template: `docs/superpowers/specs/2026-12-20-stellar-orbit-v2-design.md` section "Minigames" (keep its mechanic, extend it to 5 to 6 levels with one idea per level). Variants (`gumruk · stablecoins`, `donen-yol · wallets`, `yeter-cogunluk · speed`) are NOT g1's: g2 and g4 write them.

## Kapsam
Order (report after each, then continue):
1. `rezerv-butce` (c1-lumens) — the sample game; Yusuf said "I did not understand how to solve it". Ideas to teach in levels: account minimum 1 XLM (2 base reserves of 0.5 XLM), 0.5 XLM per trustline/offer/data entry, the fee per operation (100 stroops), freeing reserve by removing an entry, surge pricing when the network is busy (surge fee numbers labelled "example numbers"), mastery.
   After Yusuf approves the sample, first extract its caption/spotlight (anchored to a target, edge-safe at 390 px) and learned strip into shared `src/lessons/minigames/coach.ts` / `coach.css` (standard rule 7), then build the other games on them.
2. `gumruk` (c1-assets)
3. `yeter-cogunluk` (c1-ledgers)
4. `kur-koprusu` (c1-dex)
5. `sise-mesaj` (c1-gifts)
6. `kontrat-tamiri` (c1-contracts)
7. `donen-yol` (c1-keys): Yusuf liked it; only extend to 5 levels with one idea each and add the learned strip; keep its feel.

Chain guards (chain actions must keep working exactly as today):
- `kur-koprusu` takes the final quote on the LAST level (`levels.length - 1`, not index 2) and returns the unmodified live `PathQuote` from `quotePaths('XLM','USDC','10')`.
- `gumruk` returns the real `trustOptions()` choice.
- `yeter-cogunluk` base returns the caught `ledgers`.

Also: update `tests/e2e/review-fixes.spec.ts` where guided level 1 changes its selectors; keep the `rounds` export and `island(rounds[0])` of `path.ts` that `src/game/fake-world.ts` uses working; HUD shows "Level N / M" from the real level count.

Touch: these seven template modules and their helpers/tests/css in `src/lessons/minigames/`, `coach.ts` / `coach.css` (shared caption and learned strip), their `how-steps.ts` entries, the Chapter 1 entries in `src/lessons/content/lessons.ts` (minigame `rounds`, `goodScore`, prompt), Chapter 1 e2e, `tests/e2e/review-fixes.spec.ts`.
Do not touch: `src/chain/**`, `src/world/**`, `src/game/fake-world.ts`, other chapters' lessons, variant code, templates owned by g2/g3/g4, `PLAYABLE` and `src/game/chapters.test.ts`.

## Kabul
`npm run typecheck && npm test && npm run build`; `npm run e2e` for Chapter 1 on your own port via `PLAYWRIGHT_BASE_URL` (also against `vite preview` of the build); screenshots of 3 representative states per game (guided level 1, a later level, a fail or the learned strip) at 390 and 1440 to `/tmp/stellarorbit-shots/g1/`; standard rules checked per game.

## Çıktı
Dev server for Yusuf: `npx vite --port 5183 --strictPort --host 127.0.0.1` (keep it running), seen at `https://vps.tail151d86.ts.net:8450/stellarorbit/?chain=mock&unlock=all#/lesson/<id>`. After each game: commit + push branch `g1-ch1-rework`, then `hc send t8g 'g1: <game> hazır — <teaching list in one line>'` and continue with the next game without waiting. Feedback from the orchestrator (hc) has priority over the order. If `git commit` is refused, say so in the hc message and continue.

## Durum
Sample rezerv-butce ready (a2a3e6d), waiting for Yusuf.

## Sorular
None.
