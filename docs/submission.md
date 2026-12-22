# Submission texts

Ready to paste. Facts match `README.md` and `docs/chain.md`. Chapter 1 is live; Chapters 2 to 4 and the Final are in progress.

## (a) Build Your Bridge (Stellar Passport)

**project_name**
Stellar Atlas

**tagline**
A calm 3D island game that teaches Stellar by sending real testnet transactions, with no wallet install and no seed phrase.

**summary**
Stellar Atlas is a Monument Valley style 3D web game that teaches how Stellar works and what happened on Stellar in 2026. Each lesson pairs a guide character with a short puzzle: turn rings to reach a gate, plan spending above the reserve line, let only the real USDC through customs, line up currency bridges, write the rules for a gift, repair a scrambled leaderboard contract. Winning a lesson sends a real transaction on Stellar testnet and shows a proof card with explorer links, then a one-question quiz. The game creates a testnet key in the browser, so players start in seconds without installing a wallet. Chapter 1 "First Orbit" (7 lessons) is live. Chapters 2 to 4 cover stablecoins, anchors, banks, tokenized funds, the 2026 attacks, privacy, smart accounts and AI agents.

**stellar_usage**
Everything runs on testnet from the browser, with no backend, using `@stellar/stellar-sdk`. Friendbot funds the player's account. A live Horizon ledger stream drives the consensus lesson. The player adds a trustline to the game's USDC, chosen from four assets named USDC with look-alike home domains, so they learn that the issuer is what matters. A path payment sends 10 XLM and delivers USDC in one transaction, using `strictSendPaths` quotes and `pathPaymentStrictSend` against order books kept by a market maker account. A gift is a fresh account funded with 5 XLM, shared as a link and claimed with `accountMerge`. Scores go to a Soroban leaderboard contract in Rust (CCZ36GXBG5HVVZ7ZWAP55MAQJDVQQW5PVCDXLSUPI5NDBWCLG7H4ANKT) that calls `require_auth` on the player.

**track / area**
Build your Bridge, Payments & Remittances

**repo_url**
https://github.com/codekaya/stellarorbit

**demo_url**
https://codekaya.github.io/stellarorbit/

**video_url**
<YouTube link>

## (b) Stellar Hacks: Full Orbit (DoraHacks)

**BUIDL name**
Stellar Atlas

**One-line intro**
A calm 3D puzzle game that teaches Stellar by sending real testnet transactions. No wallet install, no seed phrase.

**Category / tags**
Gaming, Education, Payments, Soroban

**Links**
- Live: https://codekaya.github.io/stellarorbit/
- For judges, all Chapter 1 lessons open: https://codekaya.github.io/stellarorbit/?unlock=all
- Code: https://github.com/codekaya/stellarorbit
- Video: <YouTube link, optional>

**Description**

People hear about Stellar and still can't say what it does. Stellar Atlas lets them play it. You travel between pastel islands, meet a guide, solve a short puzzle, and then the game does the real thing on Stellar testnet and shows you the transaction in an explorer. The game creates a testnet key in your browser and signs locally, so a newcomer starts in seconds.

**Live now: Chapter 1 "First Orbit", 7 lessons**
- Two Keys: turn rings to build a path; learn what a public and a secret key do.
- Fuel & Reserve: every light you set locks 0.5 XLM and lifts an isle. Pick up USDC and that light stays locked, which changes the way ahead. This is how trustline reserves work, as a puzzle.
- Five-Second Pages: a quorum puzzle that rings on each real ledger close, from a Horizon stream.
- Check the Issuer: find the real USDC among decoys with look-alike domains, then open a trustline to it.
- Exchange Bridges: a real 10 XLM to USDC path payment on the SDEX.
- Message in a Bottle: a 5 XLM gift link a friend claims by merging the gift account.
- Code That Keeps Score: repair a Soroban contract, then post your time to an onchain leaderboard.

**How it uses Stellar (testnet)**
Friendbot, Horizon ledger stream, changeTrust, strictSendPaths and pathPaymentStrictSend, createAccount, accountMerge, and a Soroban leaderboard in Rust that calls require_auth on the player. No backend.

**Verify it**
- Leaderboard contract: CCZ36GXBG5HVVZ7ZWAP55MAQJDVQQW5PVCDXLSUPI5NDBWCLG7H4ANKT
  https://stellar.expert/explorer/testnet/contract/CCZ36GXBG5HVVZ7ZWAP55MAQJDVQQW5PVCDXLSUPI5NDBWCLG7H4ANKT
- Market maker's first offers: https://stellar.expert/explorer/testnet/tx/88e14cae2d8159039c73893496dbcddbf45c779642094d660be3fb052d455b21

**Who it is for**
Newcomers who want to understand Stellar before they hold any funds, and communities or ambassadors who need one link to share with them.

**Built with**
TypeScript, Vite, three.js, @stellar/stellar-sdk, Soroban (Rust), Vitest, Playwright. Works on desktop and phone, with touch, keyboard and reduced motion. The repository starts on December 20, 2026.

**Next**
Chapters 2 to 4 are designed and marked "Coming soon" in the game: stablecoins and remittances, tokenized funds and oracles, privacy, smart accounts and AI agents that pay.

**Also submitted to**
Build Your Bridge (Stellar Passport), December 2026.
