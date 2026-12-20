# Stellar in 2026: a month-by-month timeline

Research date: 2026-12-20. This file extends `stellar-2026.md` (the 14 milestone cards) and keeps all of its facts. Each event has a date, a short title, two plain sentences for someone who knows nothing about crypto, a category tag and its sources.

**How to read the sources.** "stellar.org", "developers.stellar.org" and partner press releases are primary sources. Events marked *(secondary)* are backed only by a news site or a Lumen Loop digest; use "reportedly" wording in the game. Figures come from whoever published them, usually the Stellar Development Foundation (SDF), so cite them that way ("SDF says…").

**Category tags:** protocol · stablecoin · payments · institutions · rwa · defi · wallets · dev · funding · network · event · agents

**Glossary for the game:** *RWA* (real-world asset) = a bond, fund share or similar asset turned into a token. *Stablecoin* = a token meant to always be worth one dollar (or euro, etc.). *Validator* = one of the computers that agree on every new page of Stellar's shared record. *Oracle* = a service that brings outside data, such as prices, onto the blockchain.

---

## 1. Timeline

### January

**Jan (month): Real-world assets pass $1 billion** · [rwa]
Tokenized bonds and funds on Stellar passed $1 billion in value for the first time in January. By the end of 2025 they had been worth $785 million.
Sources: https://stellar.org/blog/foundation-news/q2-2026-what-stellar-was-built-for-has-arrived · https://stellar.org/blog/foundation-news/q1-2026-execution-at-network-scale

**Jan 19: Korean bank partner for tokenized bonds** · [rwa]
Etherfuse, which turns government bonds into tokens ("stablebonds"), teamed up with Shinhan Securities to offer tokenized government debt across South Korea and Asia. Stellar is one of the three blockchains it uses.
Source: https://etherfuse.com/blogs/etherfuse-and-shinhan-securities-partner-to-advance-tokenized-sovereign-debt-access-across-asia

**Jan 22: X-Ray upgrade adds privacy tools** · [protocol]
Protocol 25, called "X-Ray", gave smart contracts the math tools used for zero-knowledge proofs (BN254 curve operations and the Poseidon hash). These proofs let an app show that something is true without revealing the private data behind it.
Sources: https://stellar.org/blog/developers/announcing-stellar-x-ray-protocol-25 · https://developers.stellar.org/docs/networks/software-versions

### February

**Feb 13: SDF publishes its 2025 report card** · [network]
SDF's year-end report said a typical operation cost about $0.0007 and Stellar had 632,000 monthly active addresses at the end of 2025. It also recorded that PayPal's PYUSD launched on Stellar in 2025 and that the Marshall Islands started paying citizens on Stellar.
Source: https://stellar.org/blog/foundation-news/2025-year-in-review

**Feb 22: $10M lending-pool attack, mostly frozen** · [defi]
An attacker pushed up the price of a rarely traded token, used it as fake collateral in a YieldBlox lending pool on Blend, and borrowed about $10.2 million in XLM and USDC. Stellar's top validators then refused transactions from the attacker's addresses, which locked about 48 million XLM (around $7.3 million) in place; Blend's other pools were not affected.
Sources: https://blockaid.io/blog/73-quarantined-how-blockaid-and-stellar-validators-contained-a-10m-price-manipulation-attack · https://rekt.news/yieldblox-rekt *(secondary)*

### March

**Mar 4: RedStone price feeds arrive** · [defi]
RedStone, an oracle company, started delivering price data on Stellar for lending apps, exchanges and tokenized funds. By June it served nine assets through Stellar's shared oracle standard (SEP-40), including USDC, EURC and XLM.
Sources: https://blog.redstone.finance/2026/06/04/reliability-at-scale-redstone-and-the-data-standard-for-stellars-rwa-moment/ · https://thedefiant.io/news/defi/redstone-oracle-infa-live-on-stellar *(secondary)*

**Mar 10: AI agents can pay (x402)** · [agents]
x402 lets a program pay for something inside a normal web request: the site names a price, the program pays in a stablecoin and gets the data, with no account. Stellar became a settlement network for x402, and SDF also shipped an SDK for MPP, a second agent-payment protocol, in Q1.
Sources: https://stellar.org/blog/foundation-news/x402-on-stellar · https://stellar.org/blog/foundation-news/q1-2026-execution-at-network-scale

**Mar 19: Amundi launches a $100M tokenized fund** · [rwa]
Amundi, Europe's largest asset manager, and the Paris startup Spiko launched a fund (SAFO) whose share register lives on Ethereum and Stellar. It started with $100 million committed and can be bought in euros, dollars or pounds.
Source: https://www.theblock.co/post/394348/europes-largest-asset-manager-amundi-debuts-100-million-tokenized-fund-on-ethereum-stellar *(secondary; Amundi is also listed in SDF's Q1 report)*

**Mar 30 – Apr 13: Stellar Hacks: Agents hackathon** · [event]
Developers built services where AI agents find a web service and pay for each request with x402 or MPP. With 591 hackers and 288 submissions, SDF calls it the largest hackathon in Stellar's history.
Sources: https://stellar.org/blog/foundation-news/q1-2026-execution-at-network-scale · https://lumenloop.com/news/stellar-hacks-agents-hackathon *(secondary)*

**Q1 (date not given): Malaysia's first tokenized money funds** · [rwa]
Kenanga launched Malaysia's first tokenized money market funds, on Stellar. A money market fund is a very low-risk fund that holds short-term loans to governments and banks.
Source: https://stellar.org/blog/foundation-news/q1-2026-execution-at-network-scale

### April

**Apr 2: LOBSTR makers and Wirex build payments** · [payments]
Wirex (a payments company with more than 7 million users) and Ultra Stellar (maker of the LOBSTR wallet) launched a payment system built on Stellar smart contracts. It offers virtual bank accounts, Visa cards usable at more than 80 million shops, and payouts over bank networks, for both people and AI agents.
Source: https://www.prnewswire.com/news-releases/wirex-and-ultra-stellar-launch-native-stellar-payment-infrastructure-to-power-millions-of-users-and-ai-agents-302732712.html

**Apr (early): Real-world assets pass $2 billion** · [rwa]
Tokenized assets on Stellar crossed $2 billion shortly after the end of March. That is about 2.5 times the value at the start of the year.
Source: https://stellar.org/blog/foundation-news/q1-2026-execution-at-network-scale

**Apr 13: EURAU euro stablecoin launches** · [stablecoin]
AllUnity, a company owned by DWS (Deutsche Bank's asset manager), Flow Traders and Galaxy, brought its euro stablecoin EURAU to Stellar. It follows Europe's MiCA rules and can always be redeemed for one euro.
Source: https://stellar.org/press/eurau-launches-on-the-stellar-network

**Apr 16: Alchemy adds Stellar support** · [dev]
Alchemy, a large provider of blockchain servers for developers, started offering Stellar access. App builders can now connect to Stellar without running their own servers.
Source: https://www.alchemy.com/blog/stellar-support-is-live-on-alchemy

**Apr 22: MoneyGram renews its Stellar partnership** · [payments]
MoneyGram and SDF extended their partnership for several more years. MoneyGram also brought a digital-dollar balance in its app to El Salvador, after Colombia.
Source: https://stellar.org/press/moneygram-and-stellar-extend-partnership-to-scale-real-world-stablecoin-utility-globally

**Apr 30: BENJI fund turns five** · [rwa]
Franklin Templeton's BENJI was the first U.S.-registered fund to record who owns its shares on a public blockchain, and it has lived on Stellar since 2021. In April 2026 it held more than $650 million on Stellar.
Source: https://stellar.org/press/franklin-templeton-stellar-development-foundation-mark-five-years-of-benji-the-first-u-s-registered-tokenized-money-market-fund

### May

**May 4: SDF invests $1M in Ascend** · [funding]
SDF put $1 million into Ascend, a platform that lets tokenized bonds and funds be used as collateral for loans. Ascend enforces who may hold each asset at the token level.
Source: https://stellar.org/press/stellar-development-foundation-makes-strategic-investment-in-ascend-to-accelerate-compliant-rwa-infrastructure-development

**May 5: Figure's YLDS, a dollar that pays interest** · [stablecoin]
Figure launched YLDS on Stellar, a dollar token registered with the U.S. SEC that earns interest. Most stablecoins pay holders nothing, so this was a first of its kind on Stellar.
Source: https://lumenloop.com/news/figure-announces-launch-ylds-stellar-network *(secondary digest of Figure's announcement)*

**May 6: Yardstick adds an emergency brake** · [protocol]
Protocol 26, "Yardstick", gave validators a public, voted way to freeze specific pieces of ledger data during an incident (CAP-77). It also made smart-contract math safer and zero-knowledge proofs cheaper.
Sources: https://stellar.org/blog/foundation-news/yardstick-stellar-protocol-26 · https://developers.stellar.org/docs/networks/software-versions

**May 6: EU-regulated exchange 21X goes live** · [institutions]
21X, a Frankfurt exchange licensed under the EU's DLT Pilot Regime, opened trading and settlement on Stellar. Buyers and sellers swap tokenized securities for regulated stablecoins in one step.
Source: https://21x.eu/21x-achieves-multi-chain-milestone-as-trading-and-settlement-system-goes-live-on-stellar/

**May 8: SDF opens six regional teams** · [institutions]
SDF placed senior leaders in six regions (Latin America, Brazil, Europe, Africa, the Middle East and Asia-Pacific). Banks decide under local rules and local payment systems, such as Brazil's PIX or Europe's SEPA, so SDF wants people on the ground.
Source: https://stellar.org/blog/foundation-news/bringing-stellar-to-the-regions-that-matter

**May 12: Bermuda plans an onchain economy** · [institutions]
Bermuda's government and SDF announced a plan to move key payments and financial services onto Stellar. The goal is that residents can get wages, pay shops and pay government fees from Stellar wallets.
Source: https://stellar.org/press/stellar-to-power-bermuda-s-plan-to-become-world-s-first-fully-onchain-economy

**May 19: Circle's CCTP moves real USDC across chains** · [stablecoin]
Circle's Cross-Chain Transfer Protocol went live on Stellar, so USDC can move between Stellar and more than 20 other blockchains. It burns coins on one chain and mints them on the other, with no "wrapped" copies or third-party bridges.
Source: https://stellar.org/blog/foundation-news/circle-cctp-is-live-on-stellar

**May 26: SCF grants reach $7.7M this year** · [funding]
At the May demo day, SDF said Stellar Community Fund rounds 41–43 had awarded more than $7.7 million to about 75 projects. Fifty SCF-funded projects had launched on mainnet in 2026 so far.
Sources: https://www.youtube.com/watch?v=LVlTj76CwQg (SDF) · https://stellar.org/blog/foundation-news/q2-2026-what-stellar-was-built-for-has-arrived

**May 27: DTCC picks Stellar for tokenization** · [institutions]
DTCC, whose subsidiary DTC holds and settles most U.S. stocks and bonds, said its tokenization service will connect to Stellar first among public blockchains. Tokenized assets held at DTC are expected on Stellar in the first half of 2027.
Source: https://www.dtcc.com/news/2026/may/27/tokenization-service-to-connect-with-stellar-public-blockchain-as-dtc-advances-multi-chain-strategy

### June

**Jun 2: MoneyGram launches MGUSD** · [stablecoin]
MoneyGram launched MGUSD, its own U.S. dollar stablecoin on Stellar, issued by Bridge (a Stripe company). Customers can hold dollars in the app and cash out at MoneyGram shops.
Source: https://www.prnewswire.com/news-releases/moneygram-launches-mgusd-a-stablecoin-to-power-its-own-global-network-302787799.html

**Jun 9: A plan for quantum computers** · [protocol]
SDF published a three-stage plan: quantum-safe tools in 2026, quantum-safe keys for every account in 2027, then retiring old signatures. Future quantum computers could break today's digital signatures, so the work started early.
Source: https://stellar.org/blog/foundation-news/introducing-the-quantum-preparedness-plan

**Jun 15–29: Stellar Hacks: Real-World ZK** · [event]
This online hackathon asked builders to make privacy apps such as private payments, confidential tokens and identity checks. The prize pool was $10,000 in XLM.
Source: https://x.com/i/spaces/1AGRnnLddNyGl (SDF event page) *(secondary)*

**Jun 29: Private token balances in testing** · [dev]
OpenZeppelin and SDF released "confidential tokens" on testnet, which hide how much money each account holds and sends while still showing who is involved. Banks want this for things like payroll, where salaries should not be public.
Source: https://www.youtube.com/watch?v=FxOz4jo3QIE (SDF developer preview)

### July

**Jul 6: UNDP partnership extended to 2027** · [institutions]
The UN Development Programme and SDF extended their digital-payments partnership through 2027. It builds on pilots in five countries, for example paying aid digitally.
Source: https://lumenloop.com/news/undp-stellar-development-foundation-extend-partnership *(secondary digest)*

**Jul 8: Zipper upgrade: accounts can delegate** · [protocol]
Protocol 27, "Zipper", let a smart account hand its sign-in check to another account (CAP-71). It also stops an old signature from being replayed.
Source: https://developers.stellar.org/docs/networks/software-versions

**Jul (mid): SDF joins the x402 Foundation** · [agents]
SDF joined the new x402 Foundation, which looks after the agent-payment standard, and took a board seat. The foundation is run under the Linux Foundation.
Source: https://stellar.org/blog/foundation-news/q2-2026-what-stellar-was-built-for-has-arrived

**Jul 15: Tradable brings $1B private credit** · [rwa]
Tradable agreed to bring up to $1 billion of institutional private loans onto Stellar as tokens. Private credit means loans made to companies by investors rather than by banks.
Source: https://stellar.org/press/tradable-agrees-to-bring-up-to-usd1-billion-in-tokenized-private-credit-assets-to-stellar

**Jul 16: MoneyGram, Figure, Range become validators** · [network]
Three companies joined the "Tier 1" group of validators that run the most trusted Stellar nodes. That brought the group to ten organizations.
Sources: https://stellar.org/blog/foundation-news/q3-2026-the-rail-put-to-work · https://lumenloop.com/news/moneygram-figure-markets-range-help-secure-stellar-network

### August

**Aug 3: Q2 report: $3B in real-world assets** · [network]
SDF reported $3 billion in tokenized assets by June and $11.4 billion of stablecoin transfers in Q2. Monthly active developers reached 2,968 on June 30.
Source: https://stellar.org/blog/foundation-news/q2-2026-what-stellar-was-built-for-has-arrived

**Aug 5: Barça Mobile adds a Stellar wallet** · [wallets]
Barça Mobile, FC Barcelona's official phone service, announced a digital wallet inside its app, built with Wirex, Crossmint and SDF. Stellar is the network underneath for cheap, fast payments.
Source: https://barcamobile.com/blog/barca-mobile-extends-telecom-services-with-an-in-app-digital-wallet-on-stellar-wirex-and-crossmint

**Aug 5: Ondo's USDY becomes usable collateral** · [defi]
RedStone added a price feed for Ondo's USDY, a dollar token backed by U.S. government bonds. With a trusted price, lending apps on Stellar such as Blend can accept it as collateral.
Source: https://blog.redstone.finance/2026/08/05/redstone-brings-ondos-usdy-to-stellar-defi-with-sep-40-integration/

**Aug 13: BNY funds coming via Marketnode** · [rwa]
Singapore's Marketnode, BNY Investments and SDF announced plans to issue tokens for selected BNY funds on Stellar. They are aimed at institutional investors in Asia-Pacific.
Source: https://marketnode.com/media-centre/marketnode-to-offer-bny-investments-funds-on-stellar-network

**Aug 25: Comet pool bug drains $717K** · [defi]
An attacker used a bug in Comet, the pool behind Blend's insurance ("backstop"), to take about 717,500 USDC. Volunteer white-hat hackers secured about 190,000 USDC, and Blend V2 will be wound down as a result.
Source: https://x.com/i/article/2093131771210547200 (Script3, Blend's developer)

### September

**Sep 2: Tether's USDT0 goes live** · [stablecoin]
USDT0, the cross-chain version of Tether's USDT (the world's biggest stablecoin), arrived on Stellar. It is backed 1:1 and keeps one shared supply across many chains instead of a wrapped copy.
Source: https://stellar.org/blog/foundation-news/usdt0-is-now-live-on-stellar

**Sep 8: Swiss banks test a franc stablecoin** · [stablecoin]
A group of Swiss banks began live tests of CHFD, a Swiss franc stablecoin, on Stellar. SDF reports it; no bank press release was checked.
Source: https://stellar.org/blog/foundation-news/q3-2026-the-rail-put-to-work

**Sep 9: U.S. Bank tests its own stablecoin** · [institutions]
U.S. Bank issued a test stablecoin, USBDC, and used it to settle a real payment between its North American and European branches. It used Stellar's built-in controls to freeze and claw back funds.
Sources: https://ir.usbank.com/news-events/news/news-details/2026/U-S--Bank-Launches-USBDC-Stablecoin/default.aspx · https://stellar.org/blog/foundation-news/q3-2026-the-rail-put-to-work

**Sep 16: Adapter upgrade speeds up voting** · [protocol]
Protocol 28, "Adapter", let validators drop a stuck set of transactions and move on (CAP-83). It also lets many copies of one contract be upgraded at once (CAP-85).
Sources: https://stellar.org/blog/developers/introducing-adapter-protocol-28-on-stellar · https://developers.stellar.org/docs/networks/software-versions

**Sep 23: SCF #45 awards $4M** · [funding]
The Stellar Community Fund gave about $4.04 million in XLM to 40 projects. Winners ranged from private-payment tools to payment corridors in Latin America and Africa.
Source: https://medium.com/stellar-community/scf-45-round-recap-1ecf281821ab

**Sep 29: State Street and Galaxy fund goes live** · [rwa]
State Street, one of the world's oldest banks, and Galaxy launched their SWEEP liquidity fund on Stellar. Qualified investors can buy and redeem shares with stablecoins at any hour.
Source: https://stellar.org/press/state-street-galaxy-onchain-liquidity-sweep-fund-goes-live-on-stellar

**Sep (late): Mastercard's BVNK adds Stellar** · [payments]
BVNK, a stablecoin payments company owned by Mastercard, added Stellar next to Ethereum and Solana. At Meridian, Airtm and BVNK then announced wallet payments that settle on Stellar.
Sources: https://stellar.org/press/airtm-and-bvnk-partner-to-expand-wallet-native-payments-to-emerging-markets · https://stellar.org/blog/foundation-news/q3-2026-the-rail-put-to-work

### October

**Oct 1: Protocol 29 security fixes** · [protocol]
Validators voted in a release that only fixed security problems in Stellar's core software. It added no new features.
Source: https://developers.stellar.org/docs/networks/software-versions

**Oct 7: PwC cuts payouts from 30 days to one** · [institutions]
PwC Germany, SDF, Tokenforge and AllUnity built a system for EOS Group that pays bond investors automatically with smart contracts. Monthly payouts that took 30 days or more now settle in one day in a euro stablecoin.
Source: https://www.pwc.de/de/pressemitteilungen/2026/von-30-tagen-auf-einen-tag-pwc-stellt-neue-loesung-fuer-automatisiertes-settlement-in-verbriefungen-vor.html

**Oct 14: Chainlink price feeds go live** · [defi]
Chainlink, the most widely used oracle, switched on its Data Feeds and Data Streams on Stellar. Lending apps need trustworthy prices before they can safely accept tokenized assets.
Source: https://stellar.org/blog/foundation-news/chainlink-is-now-live-on-stellar-unleashing-a-new-wave-of-defi-innovation

**Oct 16–19: First institutional repo on Stellar** · [rwa]
Ascend and M1X Global did a "repo", a short loan backed by a bond, using the Marshall Islands' USDM1 bond token as collateral. Smart contracts rolled the loan over every hour, 72 times in three days, then returned the collateral.
Source: https://stellar.org/press/ascend-and-m1x-global-complete-first-institutional-repo-on-stellar-using-usdm1-secured-sovereign-bond

**Oct 22: OpenZeppelin ships confidential tokens** · [dev]
OpenZeppelin released contracts (v0.8.0) that hide balances and amounts while auditors can still see them when allowed. Issuers can still freeze accounts and claw back funds.
Source: https://www.openzeppelin.com/news/openzeppelin-brings-confidential-balances-and-transfers-to-stellar

**Oct 25–29: Meridian 2026 in Lisbon** · [event]
SDF's yearly conference had 188 speakers, and the HackMeridian hackathon before it had 338 builders from 36 countries. SDF previewed Project Thruput, a test engine that ran about 7 million payments per second on eight machines inside one validator (on the FutureNet test network, not mainnet).
Sources: https://stellar.org/blog/foundation-news/q3-2026-the-rail-put-to-work · https://stellar.org/blog/foundation-news/introducing-stellar-project-thruput

**Oct 28: Archax brings euro government bills** · [rwa]
Archax launched €GOVY, one token that holds short-term euro-area government bills and renews them automatically. It joins Archax's dollar and pound versions on Stellar.
Source: https://stellar.org/press/archax-announces-eurgovy-on-the-stellar-network-bringing-its-perpetual-tokenised-government-bill-product-to-the-eurozone

**Oct 28: Privacy stack for banks** · [dev]
Arcane and Predicate launched a privacy setup for banks and fintechs: Predicate checks addresses against sanctions lists, and Arcane hides balances and amounts. Records can be opened to investigators through an approval process, and every access is logged.
Source: https://stellar.org/press/arcane-and-predicate-introduce-enterprise-privacy-stack-on-the-stellar-network

**Oct 28: Securitize plans to add Stellar** · [rwa]
Securitize, which manages about $5 billion of tokenized securities, said it will integrate Stellar. This is a plan, not a live launch.
Source: https://stellar.org/press/securitize-to-integrate-with-stellar-network

**Oct 29: Curve launches on Stellar** · [defi]
Curve, a major exchange for swapping stablecoins, launched on Stellar. It is Curve's first native home outside Ethereum-style chains.
Source: https://stellar.org/press/curve-brings-onchain-liquidity-infrastructure-to-the-stellar-network-in-its-first-native-non-evm-integration

**Oct 29: Freighter wallet becomes Varial** · [wallets]
SDF renamed its Freighter wallet to Varial and shifted it from developers to everyday users. It adds price charts, built-in swaps and access to Blend savings pools.
Sources: https://stellar.org/blog/foundation-news/freighter-is-now-varial · https://www.youtube.com/watch?v=ElmybMtA-YI

**Oct 29: MetaMask turns Stellar on** · [wallets]
MetaMask, the most popular self-custody crypto wallet, made Stellar a default network. Every MetaMask account got a Stellar address from the recovery phrase the user already has.
Source: https://stellar.org/press/metamask-makes-stellar-a-default-network-bringing-global-payments-into-the-open-money-platform

**Oct 29: WalletConnect Pay comes to Bermuda** · [payments]
WalletConnect, which links hundreds of wallets to apps, expanded Stellar support and started merchant payments in Bermuda. LOBSTR is the first wallet live, and a Bermuda ticket seller lets fans pay event organizers directly.
Source: https://stellar.org/press/walletconnect-expands-stellar-network-support-and-partnership-with-penrose-partners-to-bring-walletconnect-pay-to-bermuda-in-support-of-the-government-s-onchain-economy-vision

### November

**Nov (early): Real-world assets pass $5 billion** · [rwa]
Tokenized assets on Stellar passed $5 billion, up from $4.1 billion at the end of September. SDF says Stellar holds 42% of all tokenized non-U.S. government debt.
Sources: https://stellar.org/blog/foundation-news/q3-2026-the-rail-put-to-work · https://stellar.org/blog/ecosystem/the-worlds-government-debt-is-coming-onchain-its-choosing-stellar

**Nov 9: Templar opens separate lending markets** · [defi]
Templar launched Precept, where each lending market sets its own collateral and risk rules. If one market has bad loans, the others are not affected.
Source: https://templarfi.org/blog/precept

**Nov 9: Tokenized stocks on Soroswap** · [defi]
Soroswap, a Stellar swap app, added 46 tokenized Robinhood stocks through SODAX. Users pick a stock in the same screen they use for XLM and USDC.
Source: https://x.com/i/article/2119792988423352321 (SODAX) *(secondary)*

**Nov 16: Q3 report: $33B moved** · [network]
SDF reported $33.2 billion of total volume in Q3 (up 71%) and $25.1 billion of stablecoin transfers (up 121% from Q2). The Tier 1 validator group grew to ten organizations.
Source: https://stellar.org/blog/foundation-news/q3-2026-the-rail-put-to-work

**Nov 19: Ethena's USDe arrives** · [stablecoin]
Ethena's synthetic dollar USDe and its interest-earning version sUSDe arrived on Stellar through the Stargate bridge. *(secondary)*
Source: https://blog.telluscoop.com/p/stellar-en-espanol-2026-11-25

**Nov 23: Bell upgrade: quantum-safe signatures** · [protocol]
Protocol 30, "Bell", lets smart contracts check ML-DSA signatures, a post-quantum standard, and records ledger times to the millisecond. Normal transactions still use today's signatures, so Bell alone does not make Stellar quantum-proof.
Sources: https://stellar.org/blog/developers/bell-protocol-30-upgrade-guide · https://developers.stellar.org/docs/networks/software-versions

### December

**Dec 1: First SEC-registered onchain government bond** · [rwa]
The Marshall Islands says its USDM1 bond, backed by U.S. Treasury bills, is the first blockchain government bond registered in the U.S. The country also uses USDM1 on Stellar to send money to its citizens.
Source: https://ffnews.com/news/i-usdm1-becomes-the-first-onchain-sovereign-bond-registered-with-t-a6a292ee *(secondary news)*

**Dec 6: Small Aquarius pool exploit** · [defi]
Bugs in Ultra Token and Aquarius let an attacker drain about $119,600 from six pools. Ultra Stellar covered the whole loss, about half was frozen, and both bugs were fixed the same day. *(secondary)*
Source: https://lumenloop.com/news/stellar-weekly-roundup-week-dec-11-2026

**Dec 10–29: Stellar Hacks: Full Orbit** · [event]
The last Stellar Hacks of 2026 is an online hackathon with $10,000 in XLM and no fixed theme. Submissions close December 29 at 20:00 UTC.
Source: https://dorahacks.io/hackathon/stellar-hacks-full-orbit

**Dec 15: WisdomTree funds via Stable Sea** · [rwa]
Stable Sea's Terminal now lets institutions swap USDC into three WisdomTree money funds directly on Stellar. Stable Sea pays the network fees, so clients do not need to hold XLM.
Source: https://stablesea.com/blog/stable-sea-terminal-adds-native-stellar-support-letting-institutions-move-from-usdc-to-tokenized-money-market-funds-onchain

**Dec 15: Stellar House Accra: African cash-outs** · [payments]
At Stellar House Accra in Ghana, SDF named Chipper its partner for converting between Ghanaian cedis and Stellar. Onafriq connected its network so wallets can pay USDC out to mobile money and bank accounts, with first transfers expected in early 2027.
Source: https://startupnews.africa/2026/12/15/stellar-onafriq-chipper-cash-ramps/ *(secondary)*

**Dec 17: MoneyGram signs with a quantum-safe key** · [wallets]
MoneyGram signed a real Stellar transaction with a post-quantum key through a Crossmint wallet. Existing Crossmint wallets can switch to quantum-safe signers without moving their funds.
Source: https://x.com/i/broadcasts/2MEggvLMgnOgPK (Stellar livestream) *(secondary)*

**Dec 17: Instawards fund 22 Philippine projects** · [funding]
SDF's small, fast "Instawards" grants approved $110,000 for 22 projects in the Philippines in December. That brought Philippine Instawards to $270,000 since October.
Source: https://risein.com/blog/stellar-instawards-december-2026-22-philippine-projects-approved-for-110k *(secondary)*

**Dec 18: SCF #46 closes the year** · [funding]
The Stellar Community Fund's last round of 2026 gave about $3.2 million in XLM: 10 new builds and 26 projects bringing existing products to Stellar. The community vote helped pick the winners.
Source: https://medium.com/stellar-community/scf-46-build-award-results-c5d6d5c42880

---

## 2. Year in numbers

| Metric | Value | Date | Source |
|---|---|---|---|
| Tokenized RWAs | $785M | end of 2025 | SDF Q1 report |
| Tokenized RWAs | $1B → $2B → $3B | Jan → Apr → Jun 2026 | SDF Q2 report |
| Tokenized RWAs | $4.1B | Sep 30, 2026 | SDF Q3 report |
| Tokenized RWAs | > $5B | early Nov 2026 | SDF Q3 report |
| Stellar's share of tokenized non-U.S. government debt | 42% | Sep 30, 2026 | SDF / Allium report |
| Spiko euro T-bill fund on Stellar | > $1.6B | Nov 2026 | SDF Q3 report |
| BENJI on Stellar | > $650M | Apr 2026 | Franklin Templeton/SDF press |
| Stablecoin payment volume | $5.5B (+72% YoY, record) | Q1 2026 | SDF Q1 report |
| Stablecoin transfer volume | $11.4B | Q2 2026 | SDF Q2 report |
| Stablecoin transfer volume | $25.1B (+121% vs Q2) | Q3 2026 | SDF Q3 report |
| Total network volume | $33.2B (+71%) | Q3 2026 | SDF Q3 report |
| Payment volume, full year 2025 | $55.6B (+52%) | 2025 | SDF in MetaMask release |
| Developers (Electric Capital) | 4,400+ (+86% YoY) | Q1 2026 | SDF Q1 report |
| Monthly active developers | 2,968 | Jun 30, 2026 | SDF Q2 report |
| Monthly active developers | 3,922 (2nd after Ethereum) | Sep 30, 2026 | SDF Q3 report |
| Unique addresses | 10.6M | Q1 2026 | SDF Q1 report |
| Operations processed (all time) | 22.5B | Q1 2026 | SDF Q1 report |
| Monthly active addresses | 632,000 | end of 2025 | SDF 2025 report |
| Average fee | ≈ $0.0007 per operation (about 1/100 of a cent) | 2025 / Q1 2026 | SDF reports |
| Uptime | 99.99% | 2026 | SDF Q1/Q3 reports |
| Ledger close time | about 5 seconds | Oct–Nov 2026 | developers.stellar.org (docs PR #2931) |
| Tier 1 validator organizations | 10 | after Jul 16, 2026 | SDF Q3 report |
| Protocol upgrades in 2026 | 6 (P25–P30) | Jan–Nov 2026 | developers.stellar.org |
| SCF awards, rounds 41–43 | > $7.7M, ~75 projects | by May 2026 | SDF demo day |
| SCF awards, round 45 | $4.04M, 40 projects | Sep 2026 | SCF blog |
| SCF awards, round 46 | ≈ $3.2M, 36 projects | Dec 2026 | SCF blog |
| Largest Stellar hackathon | 591 hackers, 288 submissions (Agents) | Mar–Apr 2026 | SDF Q1 report |
| Project Thruput test | ≈ 7 million payments/second (FutureNet) | Oct 2026 | SDF blog |

Sources: https://stellar.org/blog/foundation-news/q1-2026-execution-at-network-scale · https://stellar.org/blog/foundation-news/q2-2026-what-stellar-was-built-for-has-arrived · https://stellar.org/blog/foundation-news/q3-2026-the-rail-put-to-work · https://stellar.org/blog/foundation-news/2025-year-in-review

---

## 3. Unconfirmed / not used as facts

- **RWAs "about $6 billion" in December:** One Lumen Loop weekly digest (Dec 19) says SDF reported $6B, and Crypto Briefing says "approaching $6B" with no date. No SDF primary source was found. Use "more than $5 billion" in the game.
- **Zipper date:** The developer docs say July 8, 2026; one Lumen Loop digest says it activated July 9. Use July 8.
- **Alchemy as a Tier 1 validator:** Alchemy's own July 8 post says it is setting up validators on a "path to Tier 1". One digest says it joined Tier 1 that day; not confirmed.
- **Tomer Weller (SDF Chief Product Officer) stepping down at the end of 2026:** Seen only in a Lumen Loop digest (Dec 11). Not used.
- **State Street/Galaxy in April:** An April recap mentions the fund, but the live date in SDF's press release is September 29. The September date is used.
- **x402 launch day (Mar 10) and x402 Foundation date (~Jul 14):** Exact days come from secondary indexes; SDF confirms both happened.
- **STBL's USST stablecoin (Jul 1, about 3M minted on day one):** Only a Lumen Loop article with no original link.
- **Janus Henderson / Centrifuge JQQQ (Nasdaq-100 fund on Stellar):** Seen in a Meridian recap and a Centrifuge video (Dec 2); no press release checked, and the launch date is unclear.
- **December market sell-off:** WhaleHub says Blend's 18 liquidation auctions on Dec 4 all filled within 40 minutes, and that USDC on Stellar grew from $400.2M (Oct 1) to $419.9M (Dec 11). This is one analytics blog; not used.
- **Kredete stablecoin Visa card:** Launched in May 2025 (not 2026); its April 2026 expansion to the Gulf is a plan. Not used.
- **Tokenized funds rank:** "Stellar rose from 8th to 2nd in Token Terminal's tokenized-fund ranking ($4.5B)" appears only in a digest.
- **Société Générale EURCV becoming a native Stellar asset:** Said on stage at Meridian; no follow-up confirmation.
- **Etherfuse Kazakh and Philippine T-bill tokens, Zenex perpetual futures and DFNS CCTP support (October):** Seen only in digests.
- **DeFi TVL:** Sources range from about $183M to $259M (Token Relations: $219.8M before Meridian). Don't quote one number as fact.
- **Earlier unconfirmed items in `stellar-2026.md` still apply** ("253% growth", "1,000+ ambassadors", Adapter's effect on ledger time, Bermuda launch date). The earlier "SCF #46" doubt is now resolved by the SCF blog post.
- **Not found for 2026:** a dated Launchtube or passkey milestone from SDF, a Stellar CLI major-release milestone, and a Lobstr-specific launch other than the Wirex stack and WalletConnect Pay. Latch (a passkey wallet, Dec 19 article) is testnet-only.
