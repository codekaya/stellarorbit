import {
  ChainError,
  type AssetOption,
  type Balance,
  type Chain,
  type ChainErrorKind,
  type PathQuote,
  type PlanetId,
  type Score,
  type TxResult,
} from './types';

const B32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
const SECRET_KEY = 'so.secret';
const STATE_KEY = 'so.mock.state';

/** Value of one unit in USDC. Fixed table so quotes are stable and testable. */
const RATE_USDC: Record<string, number> = { USDC: 1, XLM: 0.11, TRY: 0.024, BRL: 0.18 };
const HOP_FEE = 0.003; // 0.3% spread per hop

const randomFrom = (alphabet: string, n: number) =>
  Array.from({ length: n }, () => alphabet[Math.floor(Math.random() * alphabet.length)]).join('');
const fakeHash = () => randomFrom('0123456789abcdef', 64);
const fakeAccountId = () => 'G' + randomFrom(B32, 55);
const fakeSecret = () => 'S' + randomFrom(B32, 55);
const fmt = (n: number) => n.toFixed(7).replace(/\.?0+$/, '') || '0';

function storage(): Storage | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
}

function baseUrl(): string {
  if (typeof location === 'undefined') return 'http://localhost:5173/stellarorbit/';
  return location.origin + location.pathname;
}

/** Without browser storage, the page session still acts as the mock gift ledger. */
const sessionClaims = new Set<string>();

interface MockState {
  owner: string;
  bal: Record<string, number>;
  trusted: string[];
  fundTx: TxResult | null;
  claimedGifts: string[];
}

export interface MockOptions {
  /** [min, max] artificial latency in ms. Default [600, 1800]. Use [0, 0] in tests. */
  delay?: [number, number];
}

export class MockChain implements Chain {
  private secret: string | null = null;
  private pub: string | null = null;
  // Track successful storage reads/writes separately from in-memory fallback data.
  private storedSecret: string | null = null;
  private storedState: string | null = null;
  private storageRevision = 0;
  private fundTx: TxResult | null = null;
  private bal = new Map<string, number>();
  private trusted = new Set<string>(['XLM']);
  private claimedGifts = new Set<string>();
  private scores = new Map<PlanetId, Score[]>();
  private failQueue: ChainErrorKind[] = [];
  private delayRange: [number, number];

  constructor(opts: MockOptions = {}) {
    this.delayRange = opts.delay ?? [600, 1800];
    if (!storage()) this.claimedGifts = sessionClaims;
    else this.sync();
    const seed: [string, number][] = [
      ['GBRAVEPIXELKNIGHT', 14200],
      ['GCOSMICBABYHATCH', 18800],
      ['GSANTASTARCATCHER', 23100],
    ];
    for (const p of ['birth', 'fuel', 'trust', 'bridge', 'gift'] as PlanetId[]) {
      this.scores.set(p, seed.map(([id, ms]) => ({ player: id + randomFrom(B32, 39), ms })));
    }
  }

  private sync(): void {
    const store = storage();
    if (!store) return;
    try {
      const secret = store.getItem(SECRET_KEY);
      const raw = secret ? store.getItem(STATE_KEY) : null;
      if (secret === this.storedSecret && raw === this.storedState) return;

      // Settings may reset progress or forget the account without reloading.
      this.storageRevision++;
      this.storedSecret = secret;
      this.storedState = raw;
      this.secret = secret;
      this.pub = secret ? 'G' + secret.slice(1) : null;
      this.bal.clear();
      this.trusted = new Set(['XLM']);
      this.fundTx = null;
      this.claimedGifts = new Set();
      if (!raw) return;
      const state: MockState = JSON.parse(raw);
      if (state?.owner !== this.pub) return;
      const { bal, trusted, fundTx, claimedGifts } = state;
      if (!bal || typeof bal !== 'object' || Array.isArray(bal) || !Object.values(bal).every(Number.isFinite)
        || !Array.isArray(trusted) || !trusted.includes('XLM') || !trusted.every(code => typeof code === 'string')
        || !Array.isArray(claimedGifts) || !claimedGifts.every(gift => typeof gift === 'string')
        || (fundTx !== null && (typeof fundTx?.hash !== 'string' || typeof fundTx.explorerUrl !== 'string'))) return;
      this.bal = new Map(Object.entries(bal));
      this.trusted = new Set(trusted);
      this.fundTx = fundTx;
      this.claimedGifts = new Set(claimedGifts);
    } catch {
      // An unreadable snapshot leaves the account with an empty ledger.
    }
  }

  private save(): void {
    const store = storage();
    if (!store || !this.pub || !this.secret) return;
    try {
      // A stale tab must not overwrite a new account's snapshot.
      if (store.getItem(SECRET_KEY) !== this.secret) return;
      const state: MockState = {
        owner: this.pub, bal: Object.fromEntries(this.bal), trusted: [...this.trusted],
        fundTx: this.fundTx, claimedGifts: [...this.claimedGifts],
      };
      const raw = JSON.stringify(state);
      store.setItem(STATE_KEY, raw);
      this.storedState = raw;
    } catch {
      // Keep playing in memory if storage is disabled or full.
    }
  }

  /** Test/dev hook: make the next chain call fail with this kind. */
  failNext(kind: ChainErrorKind): void {
    this.failQueue.push(kind);
  }

  private async wait(): Promise<void> {
    const [min, max] = this.delayRange;
    const ms = min + Math.random() * (max - min);
    if (ms > 0) await new Promise((r) => setTimeout(r, ms));
    const kind = this.failQueue.shift();
    if (kind) throw new ChainError(kind, `Mock failure: ${kind}`);
  }

  private tx(): TxResult {
    const hash = fakeHash();
    return { hash, explorerUrl: `https://stellar.expert/explorer/testnet/tx/${hash}` };
  }

  private async waitForAccount(): Promise<void> {
    this.sync();
    if (!this.pub) throw new ChainError('network', 'No account yet. Call ensureAccount first.');
    const revision = this.storageRevision;
    await this.wait();
    this.sync();
    // A pending operation belongs to the account and ledger it started on.
    if (revision !== this.storageRevision) throw new ChainError('network', 'Account state changed. Please retry.');
  }

  private requireFunds(code: string, amount: number): void {
    if ((this.bal.get(code) ?? 0) < amount) throw new ChainError('insufficient', `Not enough ${code}.`);
  }

  private add(code: string, amount: number): void {
    this.bal.set(code, (this.bal.get(code) ?? 0) + amount);
  }

  publicKey(): string | null {
    this.sync();
    return this.pub;
  }

  async ensureAccount(): Promise<{ publicKey: string; created: boolean }> {
    await this.wait();
    this.sync();
    if (this.pub) return { publicKey: this.pub, created: false };
    this.secret = fakeSecret();
    this.pub = 'G' + this.secret.slice(1);
    try {
      const store = storage();
      if (store) {
        store.setItem(SECRET_KEY, this.secret);
        this.storedSecret = this.secret;
      }
    } catch {
      // As with an unavailable localStorage, the key lives in memory only.
    }
    this.save();
    return { publicKey: this.pub, created: true };
  }

  async fundWithFriendbot(): Promise<TxResult> {
    await this.waitForAccount();
    // Idempotent: an already-funded account gets its original funding tx back.
    if (this.fundTx) return this.fundTx;
    this.fundTx = this.tx();
    this.add('XLM', 10000);
    this.save();
    return this.fundTx;
  }

  async trustOptions(): Promise<AssetOption[]> {
    await this.wait();
    const opts: AssetOption[] = [
      { id: 'real', code: 'USDC', issuer: fakeAccountId(), homeDomain: 'stellarorbit.github.io', label: 'Orbit Dollar', isReal: true },
      { id: 'decoy-1', code: 'USDC', issuer: fakeAccountId(), homeDomain: 'stellarorbit-github.io', label: 'Orbit Dollar', isReal: false },
      { id: 'decoy-2', code: 'USDC', issuer: fakeAccountId(), homeDomain: 'stellar0rbit.github.io', label: 'Orbit Dollar', isReal: false },
      { id: 'decoy-3', code: 'USDC', issuer: fakeAccountId(), homeDomain: 'free-usdc-airdrop.xyz', label: 'Orbit Dollar', isReal: false },
    ];
    return opts.sort(() => Math.random() - 0.5);
  }

  async addTrustline(option: AssetOption): Promise<TxResult> {
    await this.waitForAccount();
    this.requireFunds('XLM', 0.5);
    this.trusted.add(option.code);
    if (!this.bal.has(option.code)) this.bal.set(option.code, 0);
    this.save();
    return this.tx();
  }

  islands(): string[] {
    return ['XLM', 'TRY', 'BRL', 'USDC'];
  }

  async quotePaths(from: string, to: string, amount: string): Promise<PathQuote[]> {
    await this.wait();
    const send = Number(amount);
    if (!(from in RATE_USDC) || !(to in RATE_USDC) || from === to || !(send > 0)) {
      throw new ChainError('no_path', `No route from ${from} to ${to}.`);
    }
    const routes: string[][] = [[]];
    for (const hop of this.islands()) {
      if (hop !== from && hop !== to) routes.push([hop]);
    }
    const quotes = routes.map((path) => {
      const hops = path.length + 1;
      const dest = ((send * RATE_USDC[from]) / RATE_USDC[to]) * Math.pow(1 - HOP_FEE, hops) *
        // make some multi-hop routes better than direct, like a real order book
        (path.length === 1 && path[0] === 'XLM' ? 1.012 : 1);
      return { from, to, sendAmount: fmt(send), destAmount: fmt(dest), path };
    });
    return quotes.sort((a, b) => Number(b.destAmount) - Number(a.destAmount));
  }

  async pathPay(quote: PathQuote): Promise<TxResult> {
    await this.waitForAccount();
    if (!this.trusted.has(quote.to)) throw new ChainError('no_path', `Add a ${quote.to} trustline first.`);
    const send = Number(quote.sendAmount);
    this.requireFunds(quote.from, send);
    this.add(quote.from, -send);
    this.add(quote.to, Number(quote.destAmount));
    this.save();
    return this.tx();
  }

  async createGift(amount: string): Promise<{ link: string; tx: TxResult }> {
    await this.waitForAccount();
    const n = Number(amount);
    if (!(n > 0)) throw new ChainError('insufficient', 'Gift amount must be positive.');
    this.requireFunds('XLM', n + 1);
    this.add('XLM', -n);
    this.save();
    return { link: `${baseUrl()}#gift=${fakeSecret()}`, tx: this.tx() };
  }

  async claimGift(fragment: string): Promise<TxResult> {
    await this.waitForAccount();
    const m = /(?:^|[#&])?gift=(S[A-Z2-7]{55})$/.exec(fragment.trim()) ?? /^(S[A-Z2-7]{55})$/.exec(fragment.trim());
    if (!m) throw new ChainError('gift_invalid', 'This gift link looks broken.');
    if (this.claimedGifts.has(m[1])) throw new ChainError('gift_claimed', 'This gift was already opened.');
    this.claimedGifts.add(m[1]);
    this.add('XLM', 25);
    this.save();
    return this.tx();
  }

  async submitScore(planet: PlanetId, ms: number): Promise<TxResult> {
    await this.waitForAccount();
    const pub = this.pub as string;
    const list = this.scores.get(planet) ?? [];
    const mine = list.find((s) => s.player === pub);
    if (mine) mine.ms = Math.min(mine.ms, ms);
    else list.push({ player: pub, ms });
    list.sort((a, b) => a.ms - b.ms);
    this.scores.set(planet, list.slice(0, 10));
    return this.tx();
  }

  async topScores(planet: PlanetId): Promise<Score[]> {
    await this.wait();
    return (this.scores.get(planet) ?? []).map((s) => ({ ...s }));
  }

  async balances(): Promise<Balance[]> {
    await this.waitForAccount();
    return [...this.bal.entries()].map(([code, amount]) => ({ code, amount: fmt(amount) }));
  }
}
