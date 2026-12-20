import type { Milestone } from './types';

/** Chapter 2 "2026 on Stellar". Generated from docs/content/stellar-2026.md (verified, sourced). */
export const YEAR_2026: Milestone[] = [
  {
    "id": "y26-01",
    "title": "X-Ray: privacy building blocks",
    "date": "January 22, 2026 (Protocol 25, mainnet vote)",
    "story": "Stellar's first network upgrade of the year added new math tools to its smart-contract system (BN254 curve operations and the Poseidon hash). These are the standard ingredients of \"zero-knowledge proofs\": a way to prove something is true without showing the private data behind it. SDF called it the first big step in its privacy roadmap.",
    "why": "Apps on Stellar can now build privacy features that still satisfy regulators, without making the whole network secret.",
    "quiz": {
      "q": "What did the X-Ray upgrade mainly give developers?",
      "options": [
        "A new coin to replace XLM",
        "Building blocks for zero-knowledge (privacy) proofs",
        "Free transactions forever"
      ],
      "answer": 1
    },
    "sources": [
      "https://stellar.org/blog/developers/announcing-stellar-x-ray-protocol-25",
      "https://stellar.org/protocol-upgrades"
    ]
  },
  {
    "id": "y26-02",
    "title": "AI agents learn to pay",
    "date": "March 10, 2026 (x402 on Stellar); SDF joined the x402 Foundation in July 2026",
    "story": "x402 is a way for a computer program to pay for something inside a normal web request: the website says \"this costs 1 cent,\" the program pays in a stablecoin, and gets the data, with no account or password. In March, Stellar became a settlement network for x402, with payments settling in under 5 seconds and the network fee covered by a \"facilitator.\" Later in the year SDF joined the new x402 Foundation (run under the Linux Foundation) with a board seat.",
    "why": "AI agents that buy data or services by themselves need cheap, fast, tiny payments, which is what Stellar was built for.",
    "quiz": {
      "q": "What is x402 designed for?",
      "options": [
        "Letting software (like AI agents) pay for things on the web automatically",
        "Mining new XLM",
        "Storing photos on the blockchain"
      ],
      "answer": 0
    },
    "sources": [
      "https://stellar.org/blog/foundation-news/x402-on-stellar",
      "https://stellar.org/blog/foundation-news/q2-2026-what-stellar-was-built-for-has-arrived",
      "https://lumenloop.com/news/x402-stellar-unlocking-payments-new-agent-economy"
    ]
  },
  {
    "id": "y26-03",
    "title": "Yardstick adds an emergency brake",
    "date": "May 6, 2026 (Protocol 26, mainnet)",
    "story": "Yardstick gave Stellar's validators (the computers that agree on every ledger) a shared, public way to \"freeze\" specific pieces of data, for example during a hack. It also added safer math for smart contracts (an overflow returns \"nothing\" instead of crashing) and made privacy proofs cheaper. SDF calls the freeze \"identifiable, observable, and reversible.\"",
    "why": "Banks and regulated firms want to know a network can respond to an incident quickly and in the open, not with secret patches.",
    "quiz": {
      "q": "What was Yardstick's headline feature?",
      "options": [
        "A public, validator-approved way to freeze specific ledger data",
        "Doubling the XLM supply",
        "Removing all fees"
      ],
      "answer": 0
    },
    "sources": [
      "https://stellar.org/blog/foundation-news/yardstick-stellar-protocol-26",
      "https://developers.stellar.org/docs/networks/software-versions"
    ]
  },
  {
    "id": "y26-04",
    "title": "A country moves onchain",
    "date": "May 12, 2026",
    "story": "The Government of Bermuda and SDF announced that Bermuda will start moving key payments and financial services onto Stellar. The goal is that residents can get wages, pay shops and pay government fees from Stellar wallets. Shops in Bermuda pay 3–5% per card payment today, and Bermuda wants to become the world's first fully onchain national economy.",
    "why": "It is a whole country, not just a company, choosing Stellar for everyday money.",
    "quiz": {
      "q": "Which country announced plans to run its economy's payments on Stellar?",
      "options": [
        "Iceland",
        "Bermuda",
        "Japan"
      ],
      "answer": 1
    },
    "sources": [
      "https://stellar.org/press/stellar-to-power-bermuda-s-plan-to-become-world-s-first-fully-onchain-economy",
      "https://www.royalgazette.com/international-business/business/article/20260513/watch-bermuda-economy-to-move-on-chain-on-stellar-network/"
    ]
  },
  {
    "id": "y26-05",
    "title": "Wall Street's plumbing picks Stellar",
    "date": "May 27, 2026",
    "story": "DTCC, the company whose subsidiary DTC holds and settles most U.S. stocks and bonds, said its tokenization service will connect to Stellar. Stellar is the first public blockchain in its multi-chain plan. Tokenized assets held at DTC are expected on Stellar in the first half of 2027.",
    "why": "The back office of the U.S. stock market is preparing to put real securities on a public blockchain, and Stellar is first in line.",
    "quiz": {
      "q": "When are DTC-tokenized assets expected to arrive on Stellar?",
      "options": [
        "December 2026",
        "First half of 2027",
        "2030"
      ],
      "answer": 1
    },
    "sources": [
      "https://www.dtcc.com/news/2026/may/27/tokenization-service-to-connect-with-stellar-public-blockchain-as-dtc-advances-multi-chain-strategy",
      "https://www.coindesk.com/business/2026/05/31/how-stellar-became-part-of-dtcc-s-tokenization-push-for-wall-street-securities-onchain"
    ]
  },
  {
    "id": "y26-06",
    "title": "MoneyGram launches its own dollar",
    "date": "June 2, 2026 (after a multi-year partnership extension on April 22, 2026)",
    "story": "In April, MoneyGram and SDF renewed their partnership and brought a digital-dollar balance in the MoneyGram app to El Salvador, after Colombia. In June, MoneyGram launched MGUSD, its own U.S. dollar stablecoin, issued on Stellar (issuer: Bridge, a Stripe company), starting in the U.S. Customers can hold dollars in the app and cash out at MoneyGram shops.",
    "why": "One of the world's biggest money-transfer companies now runs its own digital dollar on Stellar for families sending money home.",
    "quiz": {
      "q": "What is MGUSD?",
      "options": [
        "A video game token",
        "MoneyGram's own U.S. dollar stablecoin, issued on Stellar",
        "A new Stellar validator"
      ],
      "answer": 1
    },
    "sources": [
      "https://www.prnewswire.com/news-releases/moneygram-launches-mgusd-a-stablecoin-to-power-its-own-global-network-302787799.html",
      "https://stellar.org/press/moneygram-and-stellar-extend-partnership-to-scale-real-world-stablecoin-utility-globally"
    ]
  },
  {
    "id": "y26-07",
    "title": "Ready for quantum computers",
    "date": "June 9, 2026 (plan published) → November 23, 2026 (Bell, Protocol 30, live on mainnet)",
    "story": "SDF published a three-stage Quantum Preparedness Plan: build quantum-safe tools in 2026, let every account add a quantum-safe key in 2027, and later retire old signatures. Stage one arrived with the Bell upgrade, which lets smart contracts check ML-DSA signatures, a NIST post-quantum standard. Bell also added a new \"W…\" address type for contracts and millisecond-precise ledger timestamps.",
    "why": "Future quantum computers could break today's signatures, so Stellar started the switch early. SDF is clear that Bell alone does not make the network post-quantum: normal transactions still use Ed25519.",
    "quiz": {
      "q": "What did the Bell upgrade add for smart contracts?",
      "options": [
        "Verification of post-quantum (ML-DSA) signatures",
        "A built-in game engine",
        "Unlimited storage"
      ],
      "answer": 0
    },
    "sources": [
      "https://stellar.org/blog/foundation-news/introducing-the-quantum-preparedness-plan",
      "https://stellar.org/blog/developers/bell-protocol-30-upgrade-guide"
    ]
  },
  {
    "id": "y26-08",
    "title": "Six upgrades in one year",
    "date": "January → November 2026",
    "story": "Stellar shipped six protocol upgrades in 2026: X-Ray (P25, Jan 22), Yardstick (P26, May 6), Zipper (P27, Jul 8: smart accounts can hand off sign-in checks to other accounts), Adapter (P28, Sep 16: validators can start voting before the full block arrives, and many copies of one contract can be upgraded at once), a security-fix release (P29, Oct 1) and Bell (P30, Nov 23). By October 2026, mainnet ledgers were closing about every 5 seconds, and the official docs were updated in November from \"5–7 seconds.\"",
    "why": "SDF set a pace of roughly one major upgrade per quarter, and validators voted each one in without stopping the network.",
    "quiz": {
      "q": "About how often does a new Stellar ledger close in late 2026?",
      "options": [
        "Every 10 minutes",
        "About every 5 seconds",
        "Once a day"
      ],
      "answer": 1
    },
    "sources": [
      "https://developers.stellar.org/docs/networks/software-versions",
      "https://github.com/stellar/stellar-docs/pull/2931",
      "https://stellar.org/blog/developers/introducing-adapter-protocol-28-on-stellar"
    ]
  },
  {
    "id": "y26-09",
    "title": "Tether's dollar arrives (USDT0)",
    "date": "September 2, 2026",
    "story": "USDT0, the cross-chain version of Tether's USDT dollar token, went live on Stellar. It is backed 1:1 by USDT and keeps one shared supply across many blockchains, so it is not a separate \"wrapped\" copy. On day one it was available in apps like Kraken, Lobstr, Freighter, Fireblocks and SushiSwap.",
    "why": "USDT is the world's largest stablecoin (more than $180B), and Stellar now connects to that pool of dollars directly.",
    "quiz": {
      "q": "What is USDT0 on Stellar?",
      "options": [
        "A cross-chain version of Tether's USDT, backed 1:1",
        "A new national currency",
        "A Stellar fee discount"
      ],
      "answer": 0
    },
    "sources": [
      "https://stellar.org/blog/foundation-news/usdt0-is-now-live-on-stellar",
      "https://www.cryptotimes.io/2026/09/02/stellar-integrates-usdt0-connects-to-180b-usdt-liquidity/"
    ]
  },
  {
    "id": "y26-10",
    "title": "A big U.S. bank tests a stablecoin",
    "date": "September 9, 2026",
    "story": "U.S. Bank issued its own test stablecoin, USBDC, on Stellar and used it to settle a real cross-border payment between its North American and European branches. The pilot tested six controls a bank needs: minting, paying, redeeming, freezing, clawing back and approving who may hold the asset. It is an internal pilot, not a product customers can buy.",
    "why": "One of the largest U.S. banks chose a public blockchain for a live money movement, using Stellar's built-in compliance features.",
    "quiz": {
      "q": "What was special about U.S. Bank's USBDC pilot?",
      "options": [
        "It was sold to the public on day one",
        "It settled a real cross-border payment between the bank's own entities on Stellar",
        "It replaced the U.S. dollar"
      ],
      "answer": 1
    },
    "sources": [
      "https://stellar.org/blog/foundation-news/q3-2026-the-rail-put-to-work",
      "https://ir.usbank.com/news-events/news/news-details/2026/U-S--Bank-Launches-USBDC-Stablecoin/default.aspx"
    ]
  },
  {
    "id": "y26-11",
    "title": "Chainlink price feeds go live",
    "date": "October 14, 2026",
    "story": "Chainlink, the most widely used \"oracle\" service, switched on its Data Feeds and Data Streams on Stellar. An oracle brings real-world information, such as the price of gold or of a fund, onto the blockchain so smart contracts can use it. Chainlink's cross-chain messaging (CCIP) was not announced as live.",
    "why": "Lending and trading apps need trustworthy prices before they can safely accept tokenized assets as collateral.",
    "quiz": {
      "q": "What does an oracle like Chainlink do?",
      "options": [
        "Brings real-world data (like prices) onto the blockchain",
        "Predicts the future price of XLM",
        "Creates new wallets"
      ],
      "answer": 0
    },
    "sources": [
      "https://stellar.org/blog/foundation-news/chainlink-is-now-live-on-stellar-unleashing-a-new-wave-of-defi-innovation",
      "https://en.cryptonomist.ch/2026/10/14/chainlink-stellar-network"
    ]
  },
  {
    "id": "y26-12",
    "title": "Meridian 2026 in Lisbon",
    "date": "October 28–29, 2026 (HackMeridian October 25–26), Lisbon, Portugal",
    "story": "SDF's yearly conference had nearly 80 sessions, 188 speakers and 338 HackMeridian builders from 36 countries. SDF previewed Project Thruput, an experimental engine that ran about 7 million test payments per second on eight machines inside one validator; it lives on the FutureNet test network, not mainnet. Curve, a major stablecoin exchange, launched on Stellar (its first home outside Ethereum-style chains), and SDF's Freighter wallet was renamed Varial.",
    "why": "Meridian is where the ecosystem shows its next steps, and in 2026 that meant speed research, new trading venues and friendlier wallets.",
    "quiz": {
      "q": "Where was Meridian 2026 held?",
      "options": [
        "Rio de Janeiro",
        "Lisbon",
        "Singapore"
      ],
      "answer": 1
    },
    "sources": [
      "https://stellar.org/blog/foundation-news/q3-2026-the-rail-put-to-work",
      "https://stellar.org/blog/foundation-news/introducing-stellar-project-thruput",
      "https://stellar.org/press/curve-brings-onchain-liquidity-infrastructure-to-the-stellar-network-in-its-first-native-non-evm-integration",
      "https://stellar.org/blog/foundation-news/freighter-is-now-varial"
    ]
  },
  {
    "id": "y26-13",
    "title": "MetaMask turns Stellar on",
    "date": "October 29, 2026",
    "story": "MetaMask, the most popular self-custody crypto wallet, made Stellar a default network in its mobile app and browser extension. Every MetaMask account got a Stellar address from the recovery phrase the user already has, so people can hold, send and swap XLM and Stellar tokens. SDF says this gave each of MetaMask's 30 million accounts a Stellar address.",
    "why": "Millions of people can now use Stellar without installing anything new. (Tip for the game: a new Stellar address needs at least 1 XLM before it exists on the ledger.)",
    "quiz": {
      "q": "What did MetaMask do on October 29, 2026?",
      "options": [
        "Made Stellar a default network for every account",
        "Bought the Stellar Development Foundation",
        "Launched a new blockchain"
      ],
      "answer": 0
    },
    "sources": [
      "https://stellar.org/press/metamask-makes-stellar-a-default-network-bringing-global-payments-into-the-open-money-platform",
      "https://support.metamask.io/configure/networks/stellar/"
    ]
  },
  {
    "id": "y26-14",
    "title": "Real-world assets pass $5 billion",
    "date": "January ($1B) → April ($2B) → June ($3B) → end of September ($4.1B) → early November 2026 ($5B)",
    "story": "\"Real-world assets\" are things like government bonds, money-market funds and gold turned into tokens. Their value on Stellar (not counting stablecoins) grew from $1 billion in January to more than $5 billion in November. SDF says Stellar holds 42% of all tokenized non-U.S. government debt, and Spiko's euro T-bill fund (with Amundi) is above $1.6 billion on Stellar. Franklin Templeton's BENJI fund, on Stellar since 2021, marked five years.",
    "why": "Big asset managers are using Stellar as a home for real, regulated investments, not only for crypto.",
    "quiz": {
      "q": "Roughly how much real-world asset value was on Stellar by November 2026?",
      "options": [
        "$50 million",
        "About $5 billion",
        "$500 billion"
      ],
      "answer": 1
    },
    "sources": [
      "https://stellar.org/blog/foundation-news/q3-2026-the-rail-put-to-work",
      "https://stellar.org/blog/ecosystem/the-worlds-government-debt-is-coming-onchain-its-choosing-stellar"
    ]
  }
];
