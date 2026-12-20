// Ledger closes for the quorum bell: live Horizon stream on testnet, synthetic
// 5 s ticks on mock. A live stream that stays quiet for 12 s, or errors, falls
// back to synthetic ticks labelled offline for the rest of the game.
export type FeedMode = 'waiting' | 'live' | 'mock' | 'offline';
export interface Close { seq: number; at: number; real: boolean }

export const TICK_MS = 5000;
export const LIVE_TIMEOUT_MS = 12_000;

export class LedgerFeed {
  mode: FeedMode = 'waiting';
  last?: Close;
  private listeners = new Set<(c: Close) => void>();
  private source?: EventSource;
  private timer = 0;
  private watchdog = 0;

  constructor(mock: boolean, private signal: AbortSignal) {
    signal.addEventListener('abort', () => this.stop(), { once: true });
    if (mock) this.synthetic('mock', 1_200_000 + Math.floor(Math.random() * 400_000));
    else void this.live();
  }

  onClose(cb: (c: Close) => void) {
    this.listeners.add(cb);
    return () => this.listeners.delete(cb);
  }

  private emit(c: Close) {
    if (this.signal.aborted) return;
    this.last = c;
    this.listeners.forEach(cb => cb(c));
  }

  private async live() {
    const { horizonUrl } = await import('../../chain/config');
    if (this.signal.aborted) return;
    const fallback = () => {
      if (this.mode === 'offline' || this.signal.aborted) return;
      this.source?.close();
      this.synthetic('offline', (this.last?.seq ?? 1_500_000) + 1);
    };
    const arm = () => { clearTimeout(this.watchdog); this.watchdog = window.setTimeout(fallback, LIVE_TIMEOUT_MS); };
    try {
      this.source = new EventSource(`${horizonUrl}/ledgers?cursor=now`);
    } catch { return fallback(); }
    arm();
    this.source.onmessage = e => {
      try {
        const seq = Number(JSON.parse(e.data).sequence);
        if (!Number.isSafeInteger(seq)) return;
        this.mode = 'live';
        arm();
        this.emit({ seq, at: performance.now(), real: true });
      } catch { /* Horizon sends a "hello" frame first. */ }
    };
    this.source.onerror = fallback;
  }

  private synthetic(mode: 'mock' | 'offline', seq: number) {
    this.mode = mode;
    clearTimeout(this.watchdog);
    const tick = () => this.emit({ seq: seq++, at: performance.now(), real: false });
    this.timer = window.setInterval(tick, TICK_MS);
  }

  stop() {
    this.source?.close();
    clearInterval(this.timer);
    clearTimeout(this.watchdog);
    this.listeners.clear();
  }
}
