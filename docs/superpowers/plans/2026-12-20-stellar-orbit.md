# Stellar Orbit — implementation plan

**Goal:** A polished pixel-art web game that teaches Stellar (and what happened on Stellar in 2026) by doing real testnet transactions, playable in 2 minutes and replayable for much longer. Submitted to Build Your Bridge (deadline 2026-12-21 02:59 UTC) and Stellar Hacks: Full Orbit (~Dec 29).

**Spec:** `docs/superpowers/specs/2026-12-20-stellar-orbit-design.md`

**Architecture:**
- Static SPA, no backend. Deployed to GitHub Pages under `/stellarorbit/`.
- The game talks **only** to the `Chain` interface in `src/chain/types.ts` (frozen contract; changes need orchestrator approval).
- `MockChain` (`src/chain/mock.ts`): in-memory, random 600–1800 ms latency, `failNext(kind)` hook for error UI. Used for UI dev and e2e tests.
- `StellarChain` (`src/chain/stellar.ts`): real testnet via Horizon + Soroban RPC, browser keypair in localStorage `so.secret`.
- Selected with `?chain=mock|testnet` (default `testnet` after T1 lands).
- Soroban leaderboard contract (`contracts/leaderboard/`, Rust soroban-sdk) on testnet; contract id in `src/chain/config.ts`.
- Project-issued test assets (TRY, USDC, BRL) + seeded SDEX offers from a one-time setup script.

**Tech stack:** Vite 8, TypeScript 7, vitest 5, `@stellar/stellar-sdk` 17, plain DOM/CSS + `<canvas>`, WebAudio (synthesized), Playwright for e2e, Rust + soroban-sdk + stellar-cli for the contract.

**Commands:** `npm run dev`, `npm run typecheck`, `npm test`, `npm run build`.

## Global constraints
- **Testnet only.** No mainnet, no real funds.
- **No secrets in the repo** (it is public). Setup secrets (issuer, market maker, decoy issuers, deployer) live in `~/.config/stellarorbit/.env`. `config.ts` holds public values only.
- **Characters:** only the allowed generic ids from the spec (2,3,4,5,6,8,22,39,42,43,47,48,52,53,54,55,56,57,58,59,60,63,64,65,66,68). `dojoduelcharacters/` itself is never committed.
- **English UI.**
- **Base path** `/stellarorbit/` (all asset URLs via `import.meta.env.BASE_URL`).
- **Viewports:** mobile 390 px and desktop 1440 px both first-class; keyboard + touch.
- Every planet does a **real** tx and shows its explorer link. Never fake a transaction on testnet mode.

## Review focus
1. A tx failing mid-planet must not lose progress and must offer retry (in-fiction).
2. Friendbot rate-limited/down → clear in-fiction message + retry; no dead end.
3. Returning player with an existing `so.secret` resumes (account, stars, current planet).
4. Gift link opened twice / already claimed → friendly message, game continues.
5. Slow network (>10 s tx) keeps the game animated; no frozen spinner.

## Decision: bridge source asset
A player cannot be given TRY without an issuer secret in the browser (not allowed). The player holds only XLM (+ USDC trustline from TRUST). So the bridge **starts from XLM**: islands `['XLM','TRY','BRL','USDC']`, routes such as XLM→TRY→USDC, XLM→BRL→USDC, XLM→USDC. Intermediate hops need no player trustline; only the destination (USDC) does. Seeded offers must make at least one multi-hop route beat the direct one so the "find the best bridge" lesson is real. `MockChain` follows this.

## Tasks
| Task | File | Branch | Who | Depends |
|---|---|---|---|---|
| T1 Chain: StellarChain, setup script, Soroban leaderboard | `docs/tasks/t1-chain.md` | `t1-chain` | impl-codex | — |
| T2 Game: whole client + UX on MockChain | `docs/tasks/t2-game.md` | `t2-game` | impl-claude | — |
| T3 Integrate + content + deploy | `docs/tasks/t3-integrate.md` | main | orchestrator | T1, T2 |

T1 and T2 run in parallel; they share only `src/chain/types.ts` (read-only for both). T3 merges, switches default to testnet, fills Chapter 2 content, deploys to GitHub Pages, writes the judges' README and demo script.

### T1 summary
`StellarChain` implementing `Chain` against testnet; `scripts/setup-testnet.ts` (idempotent: issuer, market maker, 3 decoy USDC issuers, assets with home_domain, SDEX offers); Soroban leaderboard contract with tests + deploy; pure-helper unit tests + opt-in `LIVE=1` full-flow test.

### T2 summary
Title → avatar pick → orbit map → 5 planets (BIRTH, FUEL, TRUST, BRIDGE, GIFT) each with NPC dialogue, a 20–40 s canvas mini-game running while the real tx runs, a "What just happened on Stellar" card with explorer link, a quiz and 1–3 stars → DOJO leaderboard + share card → Chapter 2 "2026 on Stellar" milestone planets. Progress in localStorage, WebAudio sound with mute, pixel font, 390/1440 px, reduced-motion. Playwright e2e on mock.

### T3 summary
Merge, default `testnet`, `src/content/year2026.ts` from `docs/content/stellar-2026.md`, GitHub Pages via Actions, README for judges, demo video script. Accept: live URL plays end-to-end on testnet at 390 and 1440 px.
