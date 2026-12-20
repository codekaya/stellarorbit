export type PlanetId = 'birth' | 'fuel' | 'trust' | 'bridge' | 'gift';
export interface TxResult { hash: string; explorerUrl: string }
export interface AssetOption { id: string; code: string; issuer: string; homeDomain: string; label: string; isReal: boolean }
export interface PathQuote { from: string; to: string; sendAmount: string; destAmount: string; path: string[] } // asset codes, path = intermediate hops
export interface Balance { code: string; amount: string }
export interface Score { player: string; ms: number }
export type ChainErrorKind = 'network' | 'friendbot' | 'insufficient' | 'no_path' | 'gift_invalid' | 'gift_claimed' | 'contract';
export class ChainError extends Error { constructor(public kind: ChainErrorKind, message: string) { super(message); } }
export interface Chain {
  publicKey(): string | null;
  ensureAccount(): Promise<{ publicKey: string; created: boolean }>; // keypair in localStorage key 'so.secret'
  fundWithFriendbot(): Promise<TxResult>;
  trustOptions(): Promise<AssetOption[]>;          // 1 real + 3 decoy issuers, same code 'USDC'
  addTrustline(option: AssetOption): Promise<TxResult>;
  islands(): string[];                              // e.g. ['TRY','XLM','USDC','BRL']
  quotePaths(from: string, to: string, amount: string): Promise<PathQuote[]>;
  pathPay(quote: PathQuote): Promise<TxResult>;
  createGift(amount: string): Promise<{ link: string; tx: TxResult }>; // link carries secret in URL fragment '#gift=S...'
  claimGift(fragment: string): Promise<TxResult>;
  submitScore(planet: PlanetId, ms: number): Promise<TxResult>;
  topScores(planet: PlanetId): Promise<Score[]>;
  balances(): Promise<Balance[]>;
}
