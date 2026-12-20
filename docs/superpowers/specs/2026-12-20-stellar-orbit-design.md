> Superseded by v2 for structure and visuals: `2026-12-20-stellar-orbit-v2-design.md`. The Chain contract and the testnet / no-backend rules below still apply.

# Stellar Orbit — design (approved by Yusuf 2026-12-20)

## Intent
A small, polished pixel-art web game that teaches anyone what Stellar is and what happened on Stellar this year, by doing real things on Stellar testnet. Someone opens a link, plays 2 minutes, has fun — and can keep playing much longer (collection, stars, speedruns, year-in-review chapter).

Submitted to two hackathons: Build Your Bridge (Stellar Passport; deadline 2026-12-21 02:59 UTC) and Stellar Hacks: Full Orbit (DoraHacks, ~Dec 29).

Judges ask "How does it use Stellar?": every planet must do a REAL testnet transaction, shown with a link to the explorer.

## Goals
- Zero-setup onboarding: open link → play. No wallet extension, no seed phrase shown up front.
- Teach real Stellar concepts through play, each tied to a real tx: account creation, Friendbot funding, trustlines & asset issuers (scam-asset lesson), path payments across currencies via the SDEX, sending value by link, Soroban smart contract (leaderboard).
- Chapter 2 "2026 on Stellar": the year's real milestones as planets/cards with short stories + quiz (content from research, sourced).
- Replayability: 1–3 stars per planet (speed + quiz), unlockable characters (collection), per-planet speedrun leaderboard on Soroban, gift links that pull friends in.
- Very high UX polish: juicy animation, sound with mute, mobile-first + keyboard, instant feedback, tx progress shown as part of the fiction (never a frozen spinner).

## Non-goals / anti-goals
- No backend server, no mainnet money, no real user funds.
- No famous/copyrighted characters (no Batman/Mario/TMNT/Simpsons etc.), no real people.
- Not a gambling/price-betting game.
- Failure even if it "works": feels like a form wizard with a skin; text walls; tx waits that freeze the game; anything that fakes a transaction.

## Structure
Orbit map (scrollable/rotating solar system) → planets.

### Chapter 1 "Basics" (5 planets, ~20–40 s each)
1. **BIRTH** — NPC: baby (68). Account is born: keypair generated in browser (stored in localStorage, honest "browser key" label; exportable secret in settings). Mini-game: hatch/tap.
2. **FUEL** — NPC: Santa (60). Friendbot funds the account; mini-game: catch falling XLM stars.
3. **TRUST** — NPC: knight (52). Choose the real USDC shield among look-alike fake issuers (same code, different issuer/home domain) → real changeTrust tx. Lesson: asset = code + issuer.
4. **BRIDGE** — NPC: builder (5). Drag planks between currency islands (e.g. TRY → XLM → USDC); executes a real path payment (strict send/receive) on testnet SDEX using project-issued test assets with seeded offers. Score = amount received vs best path.
5. **GIFT** — NPC: wizard (57). Send a gift link: creates a fresh funded account (createAccount + USDC) whose secret travels in the URL fragment; the friend opening it claims (merge/payment) into their own account and lands in the game.

**Finale — DOJO** — NPC: karate master (58). Times submitted to a Soroban leaderboard contract (best time per player per planet + top list). Shareable result card.

### Chapter 2 "2026 on Stellar"
Planets/cards for the year's milestones, each with a 2–3 line story, source link, and a quiz question; where possible, a matching testnet action.

Player picks an avatar from the generic character set; more characters unlock with stars.

## Characters (generic set only, from dojoduelcharacters/)
Allowed: 2, 3, 4, 5, 6, 8, 22, 39, 42, 43, 47, 48, 52, 53, 54, 55, 56, 57, 58, 59, 60, 63, 64, 65, 66, 68 (and the astronaut 54 as default avatar). Everything else is excluded.

11x16 pixel SVGs, render with `crispEdges` / `image-rendering: pixelated`.

## Approaches considered
- **A. Köprü Kur** (single deep mechanic: path payment bridge game) — more polish, teaches one concept.
- **B. Orbit** (multi-planet tour, one concept per planet + year chapter) — **PICKED**: best fit for "introduce Stellar to everyone" and for the Full Orbit theme; the bridge game lives inside as planet 4.
- **C. Price prediction with Reflector** — rejected: reads as gambling.

## Decided how
- Static SPA: Vite + TypeScript, plain DOM/CSS for UI + `<canvas>` for mini-games; `@stellar/stellar-sdk`; deployed to GitHub Pages from the public repo `codekaya/stellarorbit`.
- Testnet only; tx fees paid by the player's Friendbot-funded account.
- Project-issued test assets (e.g. TRYx, USDx or similar) + seeded SDEX offers via a one-time setup script; issuer/market-maker secrets never committed.
- Soroban leaderboard contract (Rust, soroban-sdk), deployed to testnet; contract id in config.
- Passkey smart-wallet onboarding deferred to the Full Orbit version (by Dec 29).
- English UI.

## Interface contract between game and chain (`src/chain/types.ts`)

```ts
interface TxResult { hash: string; explorerUrl: string }

interface Chain {
  ensureAccount(): Promise<{ publicKey: string; created: boolean }>; // keypair in localStorage
  fundWithFriendbot(): Promise<TxResult>;
  trustOptions(): Promise<AssetOption[]>; // real + decoy issuers for the TRUST planet
  addTrustline(option: AssetOption): Promise<TxResult>;
  quotePaths(from: string, to: string, amount: string): Promise<PathQuote[]>;
  pathPay(quote: PathQuote): Promise<TxResult>;
  createGift(amount: string): Promise<{ link: string; tx: TxResult }>;
  claimGift(fragment: string): Promise<TxResult>;
  submitScore(planet: string, ms: number): Promise<TxResult>;
  topScores(planet: string): Promise<{ player: string; ms: number }[]>;
  balances(): Promise<{ code: string; amount: string }[]>;
}
```

A `MockChain` implementing the same interface lets the UI be built and tested without network.

## Left to the builder
Mini-game feel details, sound design, exact art for planets/backgrounds (pixel style matching the characters), exact asset names, leaderboard storage layout.
