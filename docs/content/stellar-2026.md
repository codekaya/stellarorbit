# 2026 on Stellar — game content

Research date: 2026-12-20. Every card below was checked against at least one primary source (stellar.org blog/press, developers.stellar.org, partner press release) unless marked otherwise. Secondary sources (Lumen Loop, CoinDesk, news) are listed only as backup. Correct quiz answers are marked with ✅.

Writing rule for the game: keep amounts as "about" figures and always say who reported them. Most network numbers come from the Stellar Development Foundation (SDF) itself.

---

## Milestone cards (14)

### 1. X-Ray: privacy building blocks
- **When:** January 22, 2026 (Protocol 25, mainnet vote)
- **What happened:** Stellar's first network upgrade of the year added new math tools to its smart-contract system (BN254 curve operations and the Poseidon hash). These are the standard ingredients of "zero-knowledge proofs": a way to prove something is true without showing the private data behind it. SDF called it the first big step in its privacy roadmap.
- **Why it matters:** Apps on Stellar can now build privacy features that still satisfy regulators, without making the whole network secret.
- **Quiz:** What did the X-Ray upgrade mainly give developers?
  - A) A new coin to replace XLM
  - B) ✅ Building blocks for zero-knowledge (privacy) proofs
  - C) Free transactions forever
- **Sources:** https://stellar.org/blog/developers/announcing-stellar-x-ray-protocol-25 · https://stellar.org/protocol-upgrades

### 2. AI agents learn to pay
- **When:** March 10, 2026 (x402 on Stellar); SDF joined the x402 Foundation in July 2026
- **What happened:** x402 is a way for a computer program to pay for something inside a normal web request: the website says "this costs 1 cent," the program pays in a stablecoin, and gets the data, with no account or password. In March, Stellar became a settlement network for x402, with payments settling in under 5 seconds and the network fee covered by a "facilitator." Later in the year SDF joined the new x402 Foundation (run under the Linux Foundation) with a board seat.
- **Why it matters:** AI agents that buy data or services by themselves need cheap, fast, tiny payments, which is what Stellar was built for.
- **Quiz:** What is x402 designed for?
  - A) ✅ Letting software (like AI agents) pay for things on the web automatically
  - B) Mining new XLM
  - C) Storing photos on the blockchain
- **Sources:** https://stellar.org/blog/foundation-news/x402-on-stellar · https://stellar.org/blog/foundation-news/q2-2026-what-stellar-was-built-for-has-arrived (secondary for date: https://lumenloop.com/news/x402-stellar-unlocking-payments-new-agent-economy)

### 3. Yardstick adds an emergency brake
- **When:** May 6, 2026 (Protocol 26, mainnet)
- **What happened:** Yardstick gave Stellar's validators (the computers that agree on every ledger) a shared, public way to "freeze" specific pieces of data, for example during a hack. It also added safer math for smart contracts (an overflow returns "nothing" instead of crashing) and made privacy proofs cheaper. SDF calls the freeze "identifiable, observable, and reversible."
- **Why it matters:** Banks and regulated firms want to know a network can respond to an incident quickly and in the open, not with secret patches.
- **Quiz:** What was Yardstick's headline feature?
  - A) ✅ A public, validator-approved way to freeze specific ledger data
  - B) Doubling the XLM supply
  - C) Removing all fees
- **Sources:** https://stellar.org/blog/foundation-news/yardstick-stellar-protocol-26 · https://developers.stellar.org/docs/networks/software-versions

### 4. A country moves onchain
- **When:** May 12, 2026
- **What happened:** The Government of Bermuda and SDF announced that Bermuda will start moving key payments and financial services onto Stellar. The goal is that residents can get wages, pay shops and pay government fees from Stellar wallets. Shops in Bermuda pay 3–5% per card payment today, and Bermuda wants to become the world's first fully onchain national economy.
- **Why it matters:** It is a whole country, not just a company, choosing Stellar for everyday money.
- **Quiz:** Which country announced plans to run its economy's payments on Stellar?
  - A) Iceland
  - B) ✅ Bermuda
  - C) Japan
- **Sources:** https://stellar.org/press/stellar-to-power-bermuda-s-plan-to-become-world-s-first-fully-onchain-economy · https://www.royalgazette.com/international-business/business/article/20260513/watch-bermuda-economy-to-move-on-chain-on-stellar-network/

### 5. Wall Street's plumbing picks Stellar
- **When:** May 27, 2026
- **What happened:** DTCC, the company whose subsidiary DTC holds and settles most U.S. stocks and bonds, said its tokenization service will connect to Stellar. Stellar is the first public blockchain in its multi-chain plan. Tokenized assets held at DTC are expected on Stellar in the first half of 2027.
- **Why it matters:** The back office of the U.S. stock market is preparing to put real securities on a public blockchain, and Stellar is first in line.
- **Quiz:** When are DTC-tokenized assets expected to arrive on Stellar?
  - A) December 2026
  - B) ✅ First half of 2027
  - C) 2030
- **Sources:** https://www.dtcc.com/news/2026/may/27/tokenization-service-to-connect-with-stellar-public-blockchain-as-dtc-advances-multi-chain-strategy · https://www.coindesk.com/business/2026/05/31/how-stellar-became-part-of-dtcc-s-tokenization-push-for-wall-street-securities-onchain

### 6. MoneyGram launches its own dollar
- **When:** June 2, 2026 (after a multi-year partnership extension on April 22, 2026)
- **What happened:** In April, MoneyGram and SDF renewed their partnership and brought a digital-dollar balance in the MoneyGram app to El Salvador, after Colombia. In June, MoneyGram launched MGUSD, its own U.S. dollar stablecoin, issued on Stellar (issuer: Bridge, a Stripe company), starting in the U.S. Customers can hold dollars in the app and cash out at MoneyGram shops.
- **Why it matters:** One of the world's biggest money-transfer companies now runs its own digital dollar on Stellar for families sending money home.
- **Quiz:** What is MGUSD?
  - A) A video game token
  - B) ✅ MoneyGram's own U.S. dollar stablecoin, issued on Stellar
  - C) A new Stellar validator
- **Sources:** https://www.prnewswire.com/news-releases/moneygram-launches-mgusd-a-stablecoin-to-power-its-own-global-network-302787799.html · https://stellar.org/press/moneygram-and-stellar-extend-partnership-to-scale-real-world-stablecoin-utility-globally

### 7. Ready for quantum computers
- **When:** June 9, 2026 (plan published) → November 23, 2026 (Bell, Protocol 30, live on mainnet)
- **What happened:** SDF published a three-stage Quantum Preparedness Plan: build quantum-safe tools in 2026, let every account add a quantum-safe key in 2027, and later retire old signatures. Stage one arrived with the Bell upgrade, which lets smart contracts check ML-DSA signatures, a NIST post-quantum standard. Bell also added a new "W…" address type for contracts and millisecond-precise ledger timestamps.
- **Why it matters:** Future quantum computers could break today's signatures, so Stellar started the switch early. SDF is clear that Bell alone does not make the network post-quantum: normal transactions still use Ed25519.
- **Quiz:** What did the Bell upgrade add for smart contracts?
  - A) ✅ Verification of post-quantum (ML-DSA) signatures
  - B) A built-in game engine
  - C) Unlimited storage
- **Sources:** https://stellar.org/blog/foundation-news/introducing-the-quantum-preparedness-plan · https://stellar.org/blog/developers/bell-protocol-30-upgrade-guide

### 8. Six upgrades in one year
- **When:** January → November 2026
- **What happened:** Stellar shipped six protocol upgrades in 2026: X-Ray (P25, Jan 22), Yardstick (P26, May 6), Zipper (P27, Jul 8: smart accounts can hand off sign-in checks to other accounts), Adapter (P28, Sep 16: validators can start voting before the full block arrives, and many copies of one contract can be upgraded at once), a security-fix release (P29, Oct 1) and Bell (P30, Nov 23). By October 2026, mainnet ledgers were closing about every 5 seconds, and the official docs were updated in November from "5–7 seconds."
- **Why it matters:** SDF set a pace of roughly one major upgrade per quarter, and validators voted each one in without stopping the network.
- **Quiz:** About how often does a new Stellar ledger close in late 2026?
  - A) Every 10 minutes
  - B) ✅ About every 5 seconds
  - C) Once a day
- **Sources:** https://developers.stellar.org/docs/networks/software-versions · https://github.com/stellar/stellar-docs/pull/2931 · https://stellar.org/blog/developers/introducing-adapter-protocol-28-on-stellar

### 9. Tether's dollar arrives (USDT0)
- **When:** September 2, 2026
- **What happened:** USDT0, the cross-chain version of Tether's USDT dollar token, went live on Stellar. It is backed 1:1 by USDT and keeps one shared supply across many blockchains, so it is not a separate "wrapped" copy. On day one it was available in apps like Kraken, Lobstr, Freighter, Fireblocks and SushiSwap.
- **Why it matters:** USDT is the world's largest stablecoin (more than $180B), and Stellar now connects to that pool of dollars directly.
- **Quiz:** What is USDT0 on Stellar?
  - A) ✅ A cross-chain version of Tether's USDT, backed 1:1
  - B) A new national currency
  - C) A Stellar fee discount
- **Sources:** https://stellar.org/blog/foundation-news/usdt0-is-now-live-on-stellar · https://www.cryptotimes.io/2026/09/02/stellar-integrates-usdt0-connects-to-180b-usdt-liquidity/

### 10. A big U.S. bank tests a stablecoin
- **When:** September 9, 2026
- **What happened:** U.S. Bank issued its own test stablecoin, USBDC, on Stellar and used it to settle a real cross-border payment between its North American and European branches. The pilot tested six controls a bank needs: minting, paying, redeeming, freezing, clawing back and approving who may hold the asset. It is an internal pilot, not a product customers can buy.
- **Why it matters:** One of the largest U.S. banks chose a public blockchain for a live money movement, using Stellar's built-in compliance features.
- **Quiz:** What was special about U.S. Bank's USBDC pilot?
  - A) It was sold to the public on day one
  - B) ✅ It settled a real cross-border payment between the bank's own entities on Stellar
  - C) It replaced the U.S. dollar
- **Sources:** https://stellar.org/blog/foundation-news/q3-2026-the-rail-put-to-work · https://ir.usbank.com/news-events/news/news-details/2026/U-S--Bank-Launches-USBDC-Stablecoin/default.aspx

### 11. Chainlink price feeds go live
- **When:** October 14, 2026
- **What happened:** Chainlink, the most widely used "oracle" service, switched on its Data Feeds and Data Streams on Stellar. An oracle brings real-world information, such as the price of gold or of a fund, onto the blockchain so smart contracts can use it. Chainlink's cross-chain messaging (CCIP) was not announced as live.
- **Why it matters:** Lending and trading apps need trustworthy prices before they can safely accept tokenized assets as collateral.
- **Quiz:** What does an oracle like Chainlink do?
  - A) ✅ Brings real-world data (like prices) onto the blockchain
  - B) Predicts the future price of XLM
  - C) Creates new wallets
- **Sources:** https://stellar.org/blog/foundation-news/chainlink-is-now-live-on-stellar-unleashing-a-new-wave-of-defi-innovation · https://en.cryptonomist.ch/2026/10/14/chainlink-stellar-network

### 12. Meridian 2026 in Lisbon
- **When:** October 28–29, 2026 (HackMeridian October 25–26), Lisbon, Portugal
- **What happened:** SDF's yearly conference had nearly 80 sessions, 188 speakers and 338 HackMeridian builders from 36 countries. SDF previewed Project Thruput, an experimental engine that ran about 7 million test payments per second on eight machines inside one validator; it lives on the FutureNet test network, not mainnet. Curve, a major stablecoin exchange, launched on Stellar (its first home outside Ethereum-style chains), and SDF's Freighter wallet was renamed Varial.
- **Why it matters:** Meridian is where the ecosystem shows its next steps, and in 2026 that meant speed research, new trading venues and friendlier wallets.
- **Quiz:** Where was Meridian 2026 held?
  - A) Rio de Janeiro
  - B) ✅ Lisbon
  - C) Singapore
- **Sources:** https://stellar.org/blog/foundation-news/q3-2026-the-rail-put-to-work · https://stellar.org/blog/foundation-news/introducing-stellar-project-thruput · https://stellar.org/press/curve-brings-onchain-liquidity-infrastructure-to-the-stellar-network-in-its-first-native-non-evm-integration · https://stellar.org/blog/foundation-news/freighter-is-now-varial

### 13. MetaMask turns Stellar on
- **When:** October 29, 2026
- **What happened:** MetaMask, the most popular self-custody crypto wallet, made Stellar a default network in its mobile app and browser extension. Every MetaMask account got a Stellar address from the recovery phrase the user already has, so people can hold, send and swap XLM and Stellar tokens. SDF says this gave each of MetaMask's 30 million accounts a Stellar address.
- **Why it matters:** Millions of people can now use Stellar without installing anything new. (Tip for the game: a new Stellar address needs at least 1 XLM before it exists on the ledger.)
- **Quiz:** What did MetaMask do on October 29, 2026?
  - A) ✅ Made Stellar a default network for every account
  - B) Bought the Stellar Development Foundation
  - C) Launched a new blockchain
- **Sources:** https://stellar.org/press/metamask-makes-stellar-a-default-network-bringing-global-payments-into-the-open-money-platform · https://support.metamask.io/configure/networks/stellar/

### 14. Real-world assets pass $5 billion
- **When:** January ($1B) → April ($2B) → June ($3B) → end of September ($4.1B) → early November 2026 ($5B)
- **What happened:** "Real-world assets" are things like government bonds, money-market funds and gold turned into tokens. Their value on Stellar (not counting stablecoins) grew from $1 billion in January to more than $5 billion in November. SDF says Stellar holds 42% of all tokenized non-U.S. government debt, and Spiko's euro T-bill fund (with Amundi) is above $1.6 billion on Stellar. Franklin Templeton's BENJI fund, on Stellar since 2021, marked five years.
- **Why it matters:** Big asset managers are using Stellar as a home for real, regulated investments, not only for crypto.
- **Quiz:** Roughly how much real-world asset value was on Stellar by November 2026?
  - A) $50 million
  - B) ✅ About $5 billion
  - C) $500 billion
- **Sources:** https://stellar.org/blog/foundation-news/q3-2026-the-rail-put-to-work · https://stellar.org/blog/ecosystem/the-worlds-government-debt-is-coming-onchain-its-choosing-stellar

### Bonus facts (verified, for tooltips or loading screens)
- **Stablecoin volume:** Stablecoin transfers on Stellar reached $25.1B in Q3 2026, up 121% from Q2 (SDF). https://stellar.org/blog/foundation-news/q3-2026-the-rail-put-to-work
- **Payments last year:** Stellar processed $55.6B in payment volume in 2025, up 52% (SDF, quoted in the MetaMask release). https://stellar.org/press/metamask-makes-stellar-a-default-network-bringing-global-payments-into-the-open-money-platform
- **Developers:** 3,922 monthly active developers on September 30, 2026, second only to Ethereum per Electric Capital (as cited by SDF). https://stellar.org/blog/foundation-news/q3-2026-the-rail-put-to-work
- **Grants:** Stellar Community Fund rounds 42 and 43 put $5.5M behind 55 companies (SDF Q2 report). https://stellar.org/blog/foundation-news/q2-2026-what-stellar-was-built-for-has-arrived
- **New validators:** MoneyGram, Figure Markets and Range joined as Tier 1 validators (announced July 16, 2026), making ten Tier 1 organizations. https://stellar.org/blog/foundation-news/q3-2026-the-rail-put-to-work
- **Figure YLDS:** An SEC-registered, yield-bearing dollar product launched on Stellar (announced May 5, 2026). https://lumenloop.com/news/figure-announces-launch-ylds-stellar-network
- **Twelve years:** Stellar has run as a public payments network since 2014, with uptime above 99.99%. https://stellar.org/blog/foundation-news/q3-2026-the-rail-put-to-work
- **Late-2025 setup:** PayPal's PYUSD went live on Stellar on September 18, 2025, and Protocol 23 "Whisk" (parallel smart-contract execution) went live on September 3, 2025. https://stellar.org/press/paypal-pyusd-is-now-available-on-stellar · https://stellar.org/protocol-upgrades
- **This hackathon:** Stellar Hacks: Full Orbit (DoraHacks) is the last Stellar Hacks of 2026: $10K in XLM, no fixed theme, deadline December 29, 2026, 20:00 UTC. https://dorahacks.io/hackathon/stellar-hacks-full-orbit

---

## Stellar basics fact sheet (10)

1. **A new ledger about every 5 seconds.** Stellar adds a new page ("ledger") to its shared record about every 5 seconds, and a payment is final once its ledger closes. The target is a network setting, so a single ledger can take a bit longer. https://github.com/stellar/stellar-docs/pull/2931
2. **Agreement without mining.** Validators reach agreement with the Stellar Consensus Protocol (SCP): each one picks organizations it trusts, and no energy-hungry mining is involved. https://developers.stellar.org/docs/learn/fundamentals/stellar-consensus-protocol
3. **Tiny fees.** The minimum fee is 100 stroops per operation, which is 0.00001 XLM (a stroop is the smallest piece of a lumen). Fees rise only when the network is busy ("surge pricing"). https://developers.stellar.org/docs/learn/fundamentals/fees-resource-limits-metering
4. **1 XLM to exist.** Every account must keep at least 2 base reserves, which is 1 XLM. Each extra item, such as a trustline or an offer, locks another 0.5 XLM. https://developers.stellar.org/docs/learn/fundamentals/lumens
5. **Friendbot gives free test money.** On Testnet, Friendbot funds a new account with 10,000 play XLM, so anyone can practise without spending real money. https://developers.stellar.org/docs/learn/fundamentals/networks
6. **Issuers and trustlines.** Anyone can issue a token on Stellar (a dollar, a bond, a game coin), but you only hold a token after you add a "trustline" saying you trust that issuer. https://developers.stellar.org/docs/learn/fundamentals/stellar-data-structures/assets
7. **A built-in exchange.** Stellar has a decentralized exchange (SDEX) and liquidity pools built into the protocol itself. https://developers.stellar.org/docs/learn/fundamentals/liquidity-on-stellar-sdex-liquidity-pools
8. **Path payments convert on the way.** A "path payment" lets you send one asset while the receiver gets a different one (for example, send euros and the receiver gets pesos), converted through the exchange in the same transaction. https://developers.stellar.org/docs/learn/fundamentals/transactions/list-of-operations
9. **Claimable balances: send now, claim later.** You can park funds in a "claimable balance" that only chosen people can collect, for example someone who has not set up a trustline yet. https://developers.stellar.org/docs/learn/fundamentals/transactions/list-of-operations
10. **Soroban smart contracts, plus anchors and SEPs for real money.** Soroban is Stellar's smart-contract platform (contracts are usually written in Rust and compiled to WebAssembly). Anchors are banks and fintechs that turn cash into tokens and back, and they follow shared standards called SEPs, for example SEP-24 for deposits and withdrawals and SEP-31 for cross-border payments. https://developers.stellar.org/docs/build/smart-contracts/overview · https://developers.stellar.org/docs/learn/fundamentals/anchors

---

## Unconfirmed / could not verify

- **"253% growth" (Meridian 2026):** A Lumen Loop article (Turkish, citing an x.com post) says *monthly active developers* grew 253% year-to-date in 2026. The article names no dataset. SDF's own reports say "up 125% year over year" (2,968 at June 30) and 3,922 at Sept 30. Do not use 253% unless SDF's own slide is found. https://lumenloop.com/news/meridian-2026-stellar-da-253-buyume-1-000-ambassador-ve
- **"1,000+ ambassadors":** This appears only in that article's headline; the body gives no number.
- **"About $5 billion RWA" quoted from Denelle Dixon at Meridian:** Reported secondhand by a Lumen Loop recap. It is consistent with SDF's "passed $5B in early November," but the quote itself is not verified.
- **Did Adapter (P28) itself cut ledger time from ~5.7s to 5s?** Some news sites say so (Blockonomi, Finwire). The verified facts are only that ledgers closed every 5s by October 20, 2026 and that the docs changed in November; the target is a network setting that validators vote on separately.
- **Exact x402 launch day:** March 10, 2026 comes from the Lumen Loop index of the SDF post. The stellar.org page shows no date, and one news site says March 11.
- **x402 Foundation launch date (July 14, 2026) and SDF "Premier member":** Seen in a Linux Foundation press URL and an @StellarOrg post in search results; the page could not be fetched. SDF's Q2 report confirms "joined the x402 Foundation with a board seat."
- **Wirex USDC/EURC Visa settlement on Stellar:** The stellar.org press page has no date, and it may be from 2025. Left out of the cards.
- **Securitize adding Stellar (Oct 28):** Announced as a plan, not a live launch.
- **Curve pool size (~$1.27–1.43B) on launch day:** These numbers likely describe Curve overall, not Stellar. Not used.
- **Stellar Community Fund #46 ($3.2M to 36 projects, Dec 18):** Only a single secondary source; not verified.
- **Swiss franc stablecoin CHFD (live testing Sept 8) and Mastercard's BVNK integrating Stellar:** Mentioned once in SDF's Q3 report with no partner release checked. Usable as tooltips only with "SDF reports" wording.
- **Bermuda digital dollar launch date:** Announced as a plan; no launch date found.
- **Stellar Raven MCP:** An experimental SDF-community MCP server (github.com/stellar-experimental/stellar-raven) that serves Stellar docs, Lumen Loop news and playbooks to AI agents. No official launch announcement or date was found, so it is not used as a milestone.
- **Not researched or not found for 2026:** Launchtube, Reflector, OpenZeppelin contract releases, Stellar CLI version milestones, total account count at year end (SDF said "active accounts passed 10.7 million" in Q2, with the definition not stated), DeFi TVL (sources range from $183M to $259M).
