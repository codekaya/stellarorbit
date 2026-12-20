# T3 — Integrate, content, deploy (orchestrator)

Branch: `main`. Depends on T1 (`t1-chain`) and T2 (`t2-game`).

## Amaç
Merge T1 + T2; switch the default chain to `testnet`; fill `src/content/year2026.ts` from `docs/content/stellar-2026.md`; deploy to GitHub Pages via Actions; README for judges (what it is, how to play, how it uses Stellar, tools used, architecture, testnet setup); demo video script.

## Kapsam
### Dokunulacak
Merges, `src/main.ts` chain default, `src/content/year2026.ts`, `.github/workflows/`, `README.md`, `docs/demo-script.md`.

### Dokunulmayacak
Contract logic and setup script (T1 owns), game mechanics (T2 owns) except integration fixes.

## Kabul
Live URL (`https://codekaya.github.io/stellarorbit/`) plays end-to-end on testnet at 390 and 1440 px: every planet's tx opens on stellar.expert; DOJO shows the on-chain leaderboard.

## Çıktı
Live URL, README, demo script; `STATE.md` updated.

## Durum
bekliyor

## Sorular
-
