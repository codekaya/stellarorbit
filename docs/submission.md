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

## (b) Stellar Hacks: Full Orbit (DoraHacks), BUIDL description

**Stellar Atlas: learn Stellar, and Stellar's 2026, by playing**

Stellar Atlas is a 3D web game in the style of Monument Valley. You travel between pastel islands, meet a guide on each one, solve a short puzzle and then do the real thing on Stellar testnet. There is no wallet to install and no seed phrase: the game creates a testnet key in your browser and signs locally.

**Built and live now (Chapter 1 "First Orbit", 7 lessons):**
- Two Keys: a key pair made in the browser; why an account needs 1 XLM to exist.
- Fuel & Reserve: Friendbot funding, the 100 stroop fee and the 0.5 XLM reserve per entry.
- Five-Second Pages: a quorum puzzle that rings on each real ledger close from a Horizon stream.
- Check the Issuer: a trustline to the right USDC among three decoys with look-alike domains.
- Exchange Bridges: a 10 XLM to USDC path payment on the SDEX (strict send).
- Message in a Bottle: a 5 XLM gift link, claimed by merging the gift account.
- Code That Keeps Score: a Soroban leaderboard in Rust with `require_auth`.

Every transaction ends with a proof card and explorer links. Stack: TypeScript, Vite, three.js, `@stellar/stellar-sdk`, Soroban (Rust), Vitest and Playwright. Desktop and phone, touch and keyboard.

**Roadmap to December 29:**
- Chapter 2, Money World: stablecoins, anchors, remittances, bank-issued dollars, wallets.
- Chapter 3, Wall Street Onchain: tokenized funds, oracles, DeFi pools, the 2026 attacks and the validator emergency brake.
- Chapter 4, Tomorrow's Network: privacy proofs, smart accounts, consensus speed, quantum-safe signatures, AI agents that pay.
- A Final set at Meridian Lisbon, and a 2026 Timeline of 73 sourced events unlocked as you play.
- Reflector oracle and Passkey Kit smart wallet onboarding, plus more chain actions in Chapters 2 to 4.

Play: https://codekaya.github.io/stellarorbit/ (all Chapter 1 lessons: `?unlock=all`)
Code: https://github.com/codekaya/stellarorbit
