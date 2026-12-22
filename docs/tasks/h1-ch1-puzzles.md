# h1: real puzzles for Chapter 1 games 3 to 7
UI: evet

## Amaç
Yusuf (2026-12-22): Two Keys and Lift the Isles are good; the other five are "boring, there is no game". They ask the player to read and pick the right part. Each gets a real puzzle: hand on the object, every move changes the world, the solution is not written out, the rule IS the Stellar idea. Undo, restart, hint from a solver; no lives, no timer. Claude writes the code.

## Fikirler
1. **Harbor (c1-assets), first to be built.** Sliding-block puzzle on water. Ships move only forward and back along their own length. Several ships say USDC; only one flies the real issuer's flag. Clear the way and sail that one out of the harbor gate. A look-alike at the gate is turned back: same code, other issuer. Later levels: two exits (USDC and EURC, each with its own issuer), flags that nearly match. Teaches: asset = code + issuer; the name alone proves nothing; the trustline you open names one issuer.
2. **Chain of bells (c1-ledgers).** Towers joined by trust bridges. Tap a tower to ring it; every tower rings by itself once two thirds of the towers it trusts ring. You have only a few taps: find the ones that start a chain reaction through the whole network. Later: a silent (offline) tower; two groups that need a bridge. Teaches: no miner, agreement spreads through trust; two thirds; the network survives a silent member.
3. **Sliding coin (c1-dex).** Swipe a coin on ice; it slides until something stops it. Passing a market changes its currency if it holds the one the market buys, otherwise the market is a wall. Arrive at the friend as USDC. At the end the whole path replays as one swoosh: one transaction, all or nothing. Teaches: path payment converts on the way through several markets, the receiver gets the asset they want.
4. **Bottle chase (c1-gifts).** Turn based on a small grid. You carry a gift link to a friend; a gull moves after each of your steps by a fixed, visible rule and takes the bottle if it gets there first. Later the bottle is a claimable balance: only the named person can open it, but only before a given day. Teaches: a gift link opens for whoever comes first; a claimable balance names who and when.
5. **Contract machine (c1-contracts).** Score letters ride belts. Place and turn a few gates (signed? better than the old score?) and press Run: every letter follows the same rules. Honest best scores must reach the board, forged ones fall out. Teaches: a contract runs exactly what is written, for everyone; the order of checks matters; require_auth.

## Kapsam
Per game: rules + solver module, game module, art, css, unit tests, one e2e; mapping in `index.ts`; its entry in `lessons.ts`. Not touched: `src/chain/**`, `src/world/**`, `src/game/**`. The chain results stay as today (gumruk returns the real `trustOptions()` choice, ledgers returns caught ledgers, dex returns the live quote).

## Kabul
Solver proves every level and its best count; e2e solves the levels with real input at 390 and 1440; typecheck, test, build. Yusuf plays each game before the next is built. Before merging: agy code review, vekil, chapter e2e, `kapi`.

## Durum
2026-12-22: ideas under review; Harbor levels being generated.

## Sorular
None.
