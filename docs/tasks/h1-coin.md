# h1-coin: Sliding Coin, the new Exchange Bridges puzzle
UI: evet

## Amaç
Replace the old Exchange Bridges mini game (c1-dex) with a real puzzle. First game of `h1-ch1-puzzles.md`; the idea and its review are there and in `docs/reviews/h1-ideas.md`.

## Kapsam
`src/lessons/minigames/coin*`, `index.ts` mapping, the c1-dex entry in `lessons.ts`, `tests/e2e/coin.spec.ts` and the two older specs that expected the old panel. Not touched: `src/chain/**`, `src/world/**`, `src/game/**`. The game still returns an unmodified live `PathQuote`.

## Kabul
Solver proves six levels; e2e solves them with real swipes at 390 and 1440; typecheck, test, build, chapter e2e; agy code review; vekil; `kapi h1-coin`.

## Durum
2026-12-25: agy review fixed, vekil 7 after three rounds, accepted by Yusuf ("iyi, canlıya al"). e2e: mobile 39 passed 2 skipped, desktop 41 passed.

## Sorular
None.
