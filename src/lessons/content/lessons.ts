import { LESSON_META } from '../../game/chapters';
import type { Lesson, LessonId } from '../../game/types';

export const keys: Lesson = {
  id: 'c1-keys',
  ...LESSON_META['c1-keys'],
  dialogue: [
    'Two keys for one door? Almost. On Stellar, one tells people where to find you.',
    'Your public key starts with G. Put it on the signpost so I can send you a parcel.',
    'Your secret key starts with S. It signs payments. Keep it locked away, even from me.',
    'Turn the rings to reach the gate. Watch what the courier asks for along the way.',
  ],
  minigame: {
    id: 'donen-yol', variant: 'base', rounds: 3, goodScore: 3100, params: {},
    prompt: 'Turn the rings to make a path to the gate.',
  },
  chainAction: 'ensureAccount',
  proof: 'Your public key is your address. A new account is not on the ledger until it holds 1 XLM.',
  quiz: {
    q: 'What does a new Stellar account need before it exists on the ledger?',
    options: ['A username and password', 'At least 1 XLM', "A bank’s approval"],
    answer: 1,
    why: 'Two base reserves add up to 1 XLM. Making a key pair alone only gives you an address.',
  },
  sources: ['https://developers.stellar.org/docs/learn/fundamentals/lumens'],
  timelineEventIds: [],
};

export const lumens: Lesson = {
  id: 'c1-lumens',
  ...LESSON_META['c1-lumens'],
  dialogue: [
    'Lumens are fuel. Every action pays a fee, and the minimum is tiny: 100 stroops, or 0.00001 XLM.',
    'SDF says a typical operation cost about $0.0007 in 2025. Cheap, but never quite nothing.',
    'Your account must keep 1 XLM. Each trustline, offer or data entry locks another 0.5 XLM.',
    'My lantern shows it: the line is your minimum. Build the plan, and never let your balance sink below it.',
  ],
  minigame: {
    id: 'rezerv-butce', variant: 'base', rounds: 3, goodScore: 3600, params: {},
    prompt: 'Build each plan without your balance sinking below the minimum.',
  },
  chainAction: 'fundWithFriendbot',
  proof: 'Friendbot funded your testnet account with 10,000 play XLM, so you can practise without real money.',
  quiz: {
    q: 'How much is the minimum fee for one operation?',
    options: ['1 XLM', '0.00001 XLM (100 stroops)', 'Nothing, ever'],
    answer: 1,
    why: 'The minimum fee is 100 stroops per operation. It rises only when the network is busy (surge pricing).',
  },
  sources: [
    'https://developers.stellar.org/docs/learn/fundamentals/lumens',
    'https://developers.stellar.org/docs/learn/fundamentals/fees-resource-limits-metering',
    'https://developers.stellar.org/docs/learn/fundamentals/networks',
    'https://stellar.org/blog/foundation-news/2025-year-in-review',
  ],
  timelineEventIds: ['02-13-sdf-2025-report'],
};

export const ledgers: Lesson = {
  id: 'c1-ledgers',
  ...LESSON_META['c1-ledgers'],
  dialogue: [
    'Stellar writes a new page, a ledger, about every 5 seconds. A payment is final once its page closes.',
    'There is no mining. Each validator picks the organizations it trusts, and they agree page by page.',
    'A tower accepts a page when two thirds of the towers it trusts accept it. Itself included.',
    'If two groups can agree without each other, the record splits in two. Bridges fix that.',
    'On July 16 MoneyGram, Figure and Range joined Tier 1, making ten organizations. Ring my bell on each close!',
  ],
  minigame: {
    id: 'yeter-cogunluk', variant: 'base', rounds: 3, goodScore: 2900, params: {},
    prompt: 'Build trust bridges until the whole network agrees on one ledger.',
  },
  proof: 'A new ledger closes about every 5 seconds. Each one is a page of the shared record that the validators agreed on.',
  quiz: {
    q: 'About how often does a new Stellar ledger close in late 2026?',
    options: ['Every 10 minutes', 'About every 5 seconds', 'Once a day'],
    answer: 1,
    why: 'Mainnet ledgers were closing about every 5 seconds by October 2026, and the docs were updated in November.',
  },
  sources: [
    'https://github.com/stellar/stellar-docs/pull/2931',
    'https://developers.stellar.org/docs/learn/fundamentals/stellar-consensus-protocol',
    'https://stellar.org/blog/foundation-news/q3-2026-the-rail-put-to-work',
  ],
  timelineEventIds: ['07-16-tier1-validators'],
};

export const assets: Lesson = {
  id: 'c1-assets',
  ...LESSON_META['c1-assets'],
  dialogue: [
    'Anyone can issue a token on Stellar: a dollar, a bond, a game coin. Even one called USDC.',
    'So a token is two things: its code and its issuer. The issuer is the account that created it.',
    'You only hold a token after you add a trustline, a line that says: I trust this issuer.',
    'Real USDC matters. Since May 19, Circle\'s CCTP moves it between Stellar and 20+ other chains.',
    'Today ships bring "USDC" to my port. Check each issuer against the board. Let only the real one in.',
  ],
  minigame: {
    id: 'gumruk', variant: 'base', rounds: 3, goodScore: 2500, params: {},
    prompt: 'Let in only the real Orbit Dollar. Check issuer, domain and stellar.toml.',
  },
  chainAction: 'addTrustline',
  proof: 'You added a trustline to the issuer you checked. Your account can now hold that token, and no look-alike.',
  quiz: {
    q: 'Two tokens are both called USDC. What tells them apart?',
    options: ['Their colour', 'Their issuer', 'Their price'],
    answer: 1,
    why: 'An asset is a code plus an issuer. Same code, different issuer: a different token.',
  },
  sources: [
    'https://developers.stellar.org/docs/learn/fundamentals/stellar-data-structures/assets',
    'https://stellar.org/blog/foundation-news/circle-cctp-is-live-on-stellar',
  ],
  timelineEventIds: ['05-19-cctp'],
};

export const lessons: Partial<Record<LessonId, Lesson>> = {
  [keys.id]: keys,
  [lumens.id]: lumens,
  [ledgers.id]: ledgers,
  [assets.id]: assets,
};
