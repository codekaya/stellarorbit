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

## Sample v2: Floating Island (Yusuf rejected v1, 2026-12-21)
Why: Yusuf found v1 "boring" and "not understandable while playing". v1 was matching: pick an item, tap the faded tile with the same shape. No decision, no puzzle; the lesson lived in 5-decimal numbers in a panel and in a lantern gauge off to the side of the island.
Keep: the island art and palette, the frame, Wick, `?chain=mock` only (no chain call), 6 levels, lives rule from the standard.
Replace the mechanic:
- XLM keeps the island afloat. The island floats above a cloud sea; its height above the sea is the spare XLM (balance minus minimum). Every entry (trustline, offer, data) is a stone block on the island: placing one makes the whole island visibly sink one step (0.5 XLM), removing one makes it rise one step. The 1 XLM account minimum is the island's keel: two fixed stones of 0.5 XLM that cannot be removed. If the minimum goes above the balance, the island touches the sea and sinks (fail line names the rule).
- Every action (build or remove) costs a fee, shown as a small visible puff and drop. With no spare at all nothing can be done, not even a remove, because the fee cannot be paid without going under the minimum (real Stellar rule). So order and spare matter.
- Every level is a decision, not matching: Wick wants to reach goals on the island (for example a USDC gate needs a trustline, a market stall needs an offer). The island cannot carry everything; the player chooses what to remove, keep and build, and in what order. When a goal is met, Wick walks to it (the payoff, Two Keys feel).
- Live preview: hovering or selecting an action shows a ghost of where the island would sit before committing (standard rule 2b).
- Numbers: one readout "Spare X XLM" plus a height ruler on the island's side in 0.5 steps; no 5-decimal numbers except on the fee levels, where the fee reads "100 stroops". The lantern gauge goes; the island itself is the gauge.
- Text: at most one short caption anchored to the object (standard rule 1/2); no paragraph hints in the panel. HUD says "Level N / 6" (v1 said "Round").
Levels, one idea each:
1. Guided, cannot fail: build one trustline, the island drops 0.5; the keel shows the 1 XLM minimum as 2 x 0.5.
2. Limited room: three wishes, spare for two; the goal shows which two Wick needs. A wrong build sinks the island with the rule line.
3. Remove frees reserve: old unused entries (an old offer, an old data entry) hold the island down; remove them to rise, then build what Wick needs.
4. Fees and the edge: very tight spare, every action costs 100 stroops; the wrong order leaves no spare to pay for the next action. Order puzzle. Numbers labelled "example numbers".
5. Surge: a busy network raises the fee (example numbers); wait for calm or pay, and paying surge on every action does not fit the spare.
6. Mastery: all ideas together with two or three goals.
Show: commit + push, then hc send to the orchestrator with 3 screenshot paths (guided level 1, level 3 or 4, a sink fail) at 390 and 1440, and STOP for Yusuf's review. Do not start the other games.

## Kabul
`npm run typecheck && npm test && npm run build`; `npm run e2e` for Chapter 1 on your own port via `PLAYWRIGHT_BASE_URL` (also against `vite preview` of the build); screenshots of 3 representative states per game (guided level 1, a later level, a fail or the learned strip) at 390 and 1440 to `/tmp/stellarorbit-shots/g1/`; standard rules checked per game.

## Çıktı
Dev server for Yusuf: `npx vite --port 5183 --strictPort --host 127.0.0.1` (keep it running), seen at `https://vps.tail151d86.ts.net:8450/stellarorbit/?chain=mock&unlock=all#/lesson/<id>`. After each game: commit + push branch `g1-ch1-rework`, then `hc send t8g 'g1: <game> hazır — <teaching list in one line>'` and continue with the next game without waiting. Feedback from the orchestrator (hc) has priority over the order. If `git commit` is refused, say so in the hc message and continue.

## Durum
Sample v1 (a2a3e6d) rejected by Yusuf 2026-12-21 (boring, not understandable). Sample v2 Floating Island hazır. Altı seviye, fareyle önizleme, dokunma ve klavye, üç can sonrası aynı seviyeyi yeniden oynama. t8g son talimatıyla doğrulama typecheck, rezerv birim ve tarayıcı testleriyle sınırlı. Görüntüler /tmp/stellarorbit-shots/g1/{guided,old-entries,sink}-{390,1440}.png. Yusuf değerlendirmesi bekleniyor. Diğer oyunlar durdu.

## Sorular
None.
