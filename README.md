# Stellar Atlas

Stellar Atlas is a calm 3D island game in the style of Monument Valley that teaches how Stellar works and what happened on Stellar in 2026. Each lesson is a short puzzle with a guide character, and winning it sends a real transaction on Stellar testnet: you fund an account, add a trustline, convert XLM to USDC on the built-in exchange, send a gift and post a score to a Soroban contract, with an explorer link for each step. There is no wallet to install and no seed phrase to write down. The game makes a testnet key in your browser and signs locally.

![Stellar Atlas](public/og.png)

## Play

- Live: https://codekaya.github.io/stellarorbit/
- For judges, all Chapter 1 lessons open at once: https://codekaya.github.io/stellarorbit/?unlock=all
- Offline demo with a mock chain (no transactions): https://codekaya.github.io/stellarorbit/?chain=mock

Works on desktop and phones, with touch, keyboard and a reduce motion setting.

## How it uses Stellar

Everything runs on testnet, from the browser, with no backend.

| Lesson | Real testnet action | SDK / API |
|---|---|---|
| Two Keys | Makes a key pair in the browser; the proof explains the account does not exist until it holds 1 XLM | `Keypair.random()` (stellar-sdk) |
| Fuel & Reserve | Funds the account with 10,000 test XLM; teaches fees (100 stroops) and the 0.5 XLM reserve per entry | Friendbot, Horizon |
| Five-Second Pages | The quorum game rings on each real ledger close; the proof links the ledger numbers | Horizon ledger stream (Server-Sent Events) |
| Check the Issuer | Adds a trustline to the game's USDC, picked from four assets all named USDC (one real, three decoys with look-alike home domains) | `Operation.changeTrust`, Horizon |
| Exchange Bridges | Sends 10 XLM and receives USDC in one transaction, on a live route quoted from the order books | `strictSendPaths`, `Operation.pathPaymentStrictSend` (SDEX) |
| Message in a Bottle | Creates a gift: a fresh account funded with 5 XLM, shared as a link. The recipient claims it by merging it into their own account | `Operation.createAccount`, `Operation.accountMerge` |
| Code That Keeps Score | Submits the player's best time to a Soroban leaderboard; the contract calls `require_auth` on the player | Soroban RPC, `soroban-sdk` 30.1.0 (Rust) |

**Leaderboard contract:** [`CCZ36GXBG5HVVZ7ZWAP55MAQJDVQQW5PVCDXLSUPI5NDBWCLG7H4ANKT`](https://stellar.expert/explorer/testnet/contract/CCZ36GXBG5HVVZ7ZWAP55MAQJDVQQW5PVCDXLSUPI5NDBWCLG7H4ANKT). It stores the lowest time per player and board and keeps a top ten. Source: `contracts/leaderboard/`.

**Game assets and market:**
- [Game issuer (TRY, BRL, USDC)](https://stellar.expert/explorer/testnet/account/GBLMAGZTKIMMQBXUWJZSQO2WOCGVA2QHHPEOPYHCI4SODE37EPXLGPND), home domain `stellarorbit.github.io`
- Decoy USDC issuers: [stellarorbit-github.io](https://stellar.expert/explorer/testnet/account/GCT4S73GXO7P6NEK7IVXON5NYD24JFF23ACHTAGKFK6J7ONQAX554BEW), [stellar0rbit.github.io](https://stellar.expert/explorer/testnet/account/GD7GZE76HKTDMTMMHVNSVBISK4JSVLTIOIEVAOWCMODQUJYEGEPTFG35), [free-usdc-airdrop.xyz](https://stellar.expert/explorer/testnet/account/GCKTCA5PP26XXPLDSYCNGO6HLU5ZCN4XDSJJBLVRPLXYJYAV5MP7YMWW)
- [Market maker](https://stellar.expert/explorer/testnet/account/GB3TCCDXBHGQ4IWTOSSRRXEOT7SVFHNU2H65NSRBRFBSDSRJDD7H7UWY) · [its current offers on Horizon](https://horizon-testnet.stellar.org/accounts/GB3TCCDXBHGQ4IWTOSSRRXEOT7SVFHNU2H65NSRBRFBSDSRJDD7H7UWY/offers) · [the transaction that placed the initial offers](https://stellar.expert/explorer/testnet/tx/88e14cae2d8159039c73893496dbcddbf45c779642094d660be3fb052d455b21)

More detail on setup and each transaction: [docs/chain.md](docs/chain.md).

## What's in Chapter 1 "First Orbit"

1. **Two Keys:** your public key is your address, your secret key signs. Turn rings to build a path to the gate.
2. **Fuel & Reserve:** each trustline locks 0.5 XLM until you empty and close it. Lift floating isles with your lights, collect USDC and EURC, and lead Wick to the gate.
3. **Five-Second Pages:** how validators agree on a new ledger about every 5 seconds without mining. Build trust bridges until the network agrees.
4. **Check the Issuer:** a token is a code plus an issuer. Inspect ships at customs and let only the real USDC in.
5. **Exchange Bridges:** path payments convert one asset to another in a single transaction. Line up the route that pays the most USDC.
6. **Message in a Bottle:** conditions on who can claim a payment, and when. Write the label, then send a real 5 XLM gift link.
7. **Code That Keeps Score:** Soroban smart contracts. Put a scrambled leaderboard contract back in order so fake scores bounce off.

Each lesson ends with a proof card (with explorer links), a one-question quiz and up to three stars.

## Roadmap

Chapters 2 to 4 and a Final are designed and show as "Coming soon" on the map. They cover Stellar in 2026:

- **Chapter 2, Money World:** stablecoins, anchors, remittances, banks issuing their own dollar, a country moving payments to Stellar, wallets.
- **Chapter 3, Wall Street Onchain:** tokenized funds, market plumbing, price oracles, DeFi pools, the 2026 attacks and the validator emergency brake.
- **Chapter 4, Tomorrow's Network:** privacy proofs, smart accounts, consensus speed, quantum-safe signatures, AI agents that pay, the year's protocol upgrades.
- **Final, Meridian Lisbon.**
- **2026 Timeline:** 73 events with sources, unlocked as you play (researched in [docs/content/stellar-2026-timeline.md](docs/content/stellar-2026-timeline.md)).
- **Planned for Stellar Hacks: Full Orbit:** Reflector oracle and Passkey Kit smart wallet onboarding, and more chain actions in Chapters 2 to 4.

Design: [docs/superpowers/specs/2026-12-20-stellar-orbit-v2-design.md](docs/superpowers/specs/2026-12-20-stellar-orbit-v2-design.md).

## Tech stack

TypeScript, Vite, three.js (orthographic isometric camera, flat-shaded pastel scenes), `@stellar/stellar-sdk`, a Soroban contract in Rust, Vitest, Playwright. No backend; deployed on GitHub Pages.

## Run locally

Requires Node.js 24.

```bash
npm ci
npm run dev            # open the printed URL; add ?chain=mock to play without testnet
npm run typecheck
npm test               # Vitest
npm run e2e            # Playwright
```

The public testnet config is checked in, so playing locally needs no keys. Provisioning a new testnet environment and deploying the contract are described in [docs/chain.md](docs/chain.md).

## Security

- Testnet only. Never reuse these keys or gift links with real funds.
- The player's key lives in the browser's `localStorage`. Clearing site data removes access to that account; there is no recovery service. Settings can reveal and copy it.
- A gift link carries the gift account's key in the URL fragment, so whoever opens it first claims it. Share it privately.
- Operator keys (issuers, market maker, deployer) are never in the repository. They live in a private file outside the checkout.
- The leaderboard authenticates the submitter but cannot verify a time measured in the browser.
