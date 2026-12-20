import type { PlanetId } from '../chain/types';

export interface Quiz { q: string; options: string[]; answer: number; why: string }

export interface PlanetDef {
  id: PlanetId;
  n: number;
  name: string;
  topic: string;
  npc: string;
  npcName: string;
  look: string;
  /** NPC lines; {domain} is replaced at runtime where relevant */
  lines: string[];
  goal: string;
  skillLabel: string;
  /** time goal for the skill star, if the skill is speed */
  par?: number;
  txPending: string;
  txDone: string;
  card: { title: string; body: string };
  quiz: Quiz;
}

export const PLANET_DEFS: Record<PlanetId, PlanetDef> = {
  birth: {
    id: 'birth', n: 1, name: 'Birth', topic: 'Accounts & keys', npc: '68', npcName: 'BABY NOVA', look: 'birth',
    lines: [
      'Goo goo! Oh, hi! Every Stellar story starts as an egg.',
      'This egg is your ACCOUNT: a key pair made right here, in your browser.',
      'Tap the egg to hatch it! Quick hands earn a star.',
    ],
    goal: 'Tap the egg!',
    skillLabel: 'Hatch in under 6s',
    par: 6000,
    txPending: 'Making your key pair…',
    txDone: 'Key pair born in your browser!',
    card: {
      title: 'You got a Stellar key pair',
      body: 'Your browser made two keys. The PUBLIC key (starts with G) is your address: share it freely. The SECRET key (starts with S) signs your transactions: never share it. This game keeps it in this browser only.',
    },
    quiz: {
      q: 'Which key is safe to share with a friend?',
      options: ['The secret key (S…)', 'The public key (G…)', 'Both, they are the same'],
      answer: 1,
      why: 'Your G… address is public. Whoever has the S… key controls the account.',
    },
  },
  fuel: {
    id: 'fuel', n: 2, name: 'Fuel', topic: 'Friendbot & XLM', npc: '60', npcName: 'SANTA', look: 'fuel',
    lines: [
      'Ho ho ho! An account with no lumens is a rocket with no fuel.',
      'On testnet, Friendbot gives every newcomer 10,000 play XLM. Free!',
      'Catch the falling stars. Dodge the space rocks!',
    ],
    goal: 'Catch 12 stars',
    skillLabel: 'Catch them in under 20s',
    par: 20000,
    txPending: 'Friendbot is filling your tank…',
    txDone: '10,000 test XLM landed!',
    card: {
      title: 'Friendbot funded your account',
      body: 'Friendbot sent 10,000 test lumens (XLM) to your address. That payment put your account on the Stellar testnet ledger. An account must hold at least 1 XLM to exist.',
    },
    quiz: {
      q: 'What is the smallest balance a Stellar account needs to exist?',
      options: ['0 XLM', '1 XLM', '100 XLM'],
      answer: 1,
      why: 'Every account keeps 2 base reserves, which is 1 XLM.',
    },
  },
  trust: {
    id: 'trust', n: 3, name: 'Trust', topic: 'Trustlines & issuers', npc: '52', npcName: 'SIR SHIELD', look: 'trust',
    lines: [
      'Halt, traveler! Out here, ANYONE can make a coin called USDC.',
      'The name means nothing. A real asset is CODE + ISSUER.',
      'Our real issuer lives at {domain}. Inspect each shield closely!',
    ],
    goal: 'Pick the real shield',
    skillLabel: 'Spot the real one first try',
    txPending: 'Forging your trustline…',
    txDone: 'Trustline added!',
    card: {
      title: 'You added a trustline',
      body: 'A trustline is a note on your account: "I accept USDC from THIS issuer." Without it, nobody can send you that token. Scammers copy names, never issuers. Each trustline locks 0.5 XLM.',
    },
    quiz: {
      q: 'Two tokens are both called USDC. What tells them apart?',
      options: ['The logo', 'The issuer account', 'The price'],
      answer: 1,
      why: 'On Stellar an asset is its code plus its issuer. Same code, different issuer = different coin.',
    },
  },
  bridge: {
    id: 'bridge', n: 4, name: 'Bridge', topic: 'Path payments & the DEX', npc: '5', npcName: 'BRIX', look: 'bridge',
    lines: [
      'Yo! I build bridges between currencies.',
      'Stellar has an exchange built in. One payment can hop through other coins.',
      'Lay planks from XLM to USDC. Thicker planks = a better rate!',
    ],
    goal: 'Build a route to USDC',
    skillLabel: 'Pick the best route',
    txPending: 'Crossing the bridge…',
    txDone: 'Path payment settled!',
    card: {
      title: 'You made a path payment',
      body: 'You sent XLM and received USDC in ONE transaction. Stellar\'s built-in exchange converted it along your route. If any hop failed, the whole payment would cancel, so nobody gets stuck halfway.',
    },
    quiz: {
      q: 'What does a path payment do?',
      options: ['Sends one asset, the receiver gets another', 'Mines new coins', 'Works only with XLM'],
      answer: 0,
      why: 'Path payments convert through the exchange on the way, in the same transaction.',
    },
  },
  gift: {
    id: 'gift', n: 5, name: 'Gift', topic: 'Sending value by link', npc: '57', npcName: 'ZAP', look: 'gift',
    lines: [
      'Greetings! Want to send magic to a friend who has no wallet yet?',
      'I seal XLM inside a link. Whoever opens it gets the gift.',
      'Repeat my runes to cast the spell!',
    ],
    goal: 'Repeat the runes',
    skillLabel: 'Cast it in under 15s',
    par: 15000,
    txPending: 'Sealing XLM into a gift…',
    txDone: 'Gift link ready!',
    card: {
      title: 'You created a gift account',
      body: 'A brand-new Stellar account now holds your gift. Its secret key rides in the link after the #, a part of a URL that browsers never send to servers. Your friend\'s game claims it into their own account.',
    },
    quiz: {
      q: 'Why should you treat a gift link like cash?',
      options: ['Anyone holding the link can claim it', 'It expires in one second', 'Only you can open it'],
      answer: 0,
      why: 'The link carries the key. First to open it gets the gift.',
    },
  },
};

export const DOJO = {
  npc: '58',
  npcName: 'SENSEI',
  lines: [
    'Hmm. You crossed all five planets. Your feet are fast.',
    'Here, your best times live on Stellar, inside a Soroban smart contract.',
    'Send them in. See who is fastest in the galaxy!',
  ],
};
