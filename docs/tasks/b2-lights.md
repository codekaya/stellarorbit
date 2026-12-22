# b2: Lift the Isles (new puzzle for Fuel & Reserve)

UI: evet

## Amaç
Yusuf (2026-12-22) on the balloon: "not fun at all; find a proper idea, have it reviewed well, the idea must be good, you write the code". Earlier: Two Keys (rotating rings puzzle) is very good; one game should teach two or three things; not hard. The balloon failed because the hand was busy and the mind was not: blind tapping finished it.

## Fikir (after two reviews, docs/reviews/b2-lights-idea.md)
Floating isles at different heights. Wick stands on one and wants the gate. Three rules:
1. Wick walks only between neighbouring isles of the same height; a bridge appears between them.
2. A light set on an isle lifts it one step; taken back, it sinks. Wick reaches the lamp on his own isle and on the isles next to it.
3. Asset isles (USDC, EURC): when the isle is lit and Wick is on it he can tap the asset to take it, and **that light is locked while he holds it**. The isle stays high, so the ways change. He can put the asset back. The gate opens only with every asset.
Every step can be undone, nobody gets stuck, no lives, no timer. Hint shows the next step (solver in the browser). Undo, restart, move count against the best.

First version (no rule 3) was dropped: both reviewers showed that one light always suffices, so it was a walk, not a puzzle.

## Ne öğretir (three things)
1. An open trustline locks 0.5 XLM (one light). Locked, not spent; close it and it is free.
2. While it holds an asset it cannot be closed.
3. 1 XLM always stays (two fixed lights in Wick's lantern). Each open or close is one operation, real minimum fee 0.00001 XLM.
The free lights shown are this traveler's example balance, not a Stellar limit.

## Seviyeler
`S` start, `G` gate, digit = height, `o` lamp, `A` USDC isle, `B` EURC isle (both have a lamp), `.` open sky. Best = light operations; walking and taking are free. Checked by solver: L4 and L5 cannot be done with one light; L5 has one working order.
- L1, 1 light, best 3: `S0o 1o G2`
- L2, 1 light, best 3: `0o 1 G1 / S1 0 0A`
- L3, 1 light, best 5: `1A 2 G2 / 0 1 1o / S0o 1 0`
- L4, 2 lights, best 5: `2 1o G1 / 1A 1o 0o / S0 0 0`
- L5, 2 lights, best 6: `1o 0B G1 / 0 0 1o / S0 2 1A`, only A before B works.

## Kapsam
Written by Claude (orchestrator) on branch `b2-lights`: `src/lessons/minigames/isles.ts` (rules, solver), `isles-game.ts`, `isles-art.ts`, `isles.css`, `isles.test.ts`, `tests/e2e/isles.spec.ts`; `index.ts` mapping, `c1-lumens` minigame config and lantern line; `review-fixes.spec.ts` where it expects the How to play panel on `c1-lumens`. Old Fuel & Reserve files stay until Yusuf decides. Not touched: `src/chain/**`, `src/world/**`, `src/game/**`.

## Kabul
Unit tests for rules and all five levels; e2e solves the game with real taps at 390 and 1440; typecheck, test, build. Then Yusuf plays. Before merging: agy code review, vekil, chapter e2e.

## Durum
2026-12-22: all five levels playable; waiting for Yusuf. Before merging: agy code review, vekil, chapter e2e.

## Sorular
None.
