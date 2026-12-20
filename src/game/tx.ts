import { ChainError, type ChainErrorKind } from '../chain/types';

export type TxState = 'idle' | 'pending' | 'done' | 'error';

export function toChainError(e: unknown): ChainError {
  if (e instanceof ChainError) return e;
  const msg = e instanceof Error ? e.message : String(e);
  return new ChainError('network', msg);
}

export const ERROR_TEXT: Record<ChainErrorKind, { title: string; body: string }> = {
  network: { title: 'Space static!', body: 'The signal to the Stellar testnet got lost. Your progress is safe.' },
  friendbot: { title: 'Friendbot is napping', body: 'The testnet faucet is busy right now. Give it a moment and try again.' },
  insufficient: { title: 'Tank is low', body: 'Not enough XLM for this. Retry and we\'ll ask Friendbot for a top-up first.' },
  no_path: { title: 'No bridge there', body: 'No route could reach that coin right now. Retry and we\'ll check your trustline first.' },
  gift_invalid: { title: 'Fizzled spell', body: 'This gift link looks broken or incomplete.' },
  gift_claimed: { title: 'Already opened', body: 'Someone already opened this gift. Gifts work once, like real cash.' },
  contract: { title: 'Contract hiccup', body: 'The leaderboard contract did not answer. Try again in a moment.' },
};

/**
 * Runs a chain call; on failure waits for the player to retry (via retry()),
 * optionally runs a recovery step, and tries again. Never throws.
 */
export class TxRunner {
  state: TxState = 'idle';
  error: ChainError | null = null;
  label = '';
  private listeners = new Set<() => void>();
  private retryResolve: (() => void) | null = null;
  private dead = false;

  constructor(private recover: (e: ChainError) => Promise<void> = async () => {}) {}

  on(fn: () => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  private set(s: TxState): void {
    this.state = s;
    for (const fn of this.listeners) fn();
  }

  async run<T>(fn: () => Promise<T>): Promise<T> {
    for (;;) {
      if (this.dead) return new Promise<T>(() => {});
      this.error = null;
      this.set('pending');
      try {
        const r = await fn();
        this.set('done');
        return r;
      } catch (e) {
        this.error = toChainError(e);
        this.set('error');
        await new Promise<void>((r) => (this.retryResolve = r));
        this.set('pending');
        try {
          await this.recover(this.error);
        } catch {
          /* recovery failed: the next attempt will surface the error */
        }
      }
    }
  }

  retry(): void {
    const r = this.retryResolve;
    this.retryResolve = null;
    r?.();
  }

  dispose(): void {
    this.dead = true;
    this.listeners.clear();
  }
}
