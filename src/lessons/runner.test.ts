import { describe, expect, it, vi } from 'vitest';
import { begin, gameOver, runAction } from './runner';
import { fresh } from '../game/progress';
import { keys } from './content/lessons';

const hash = 'b'.repeat(64);
const tx = { hash, explorerUrl: 'https://stellar.expert/explorer/testnet/tx/' + hash };
const won = { won: true, score: 2500, ms: 45_000 };

describe('lesson runner', () => {
  it('starts at dialogue and resumes the same attempt', () => {
    const p = fresh();
    const r = begin(p, keys);
    expect(r.step).toBe('dialogue');
    r.step = 'quiz';
    expect(begin(p, keys)).toBe(r);
    expect(begin(p, keys, true).step).toBe('minigame');
  });

  it('goes to the chain step only after a win', () => {
    const r = begin(fresh(), keys, true);
    gameOver(r, keys, { ...won, won: false });
    expect(r.step).toBe('minigame');
    gameOver(r, keys, won);
    expect(r).toMatchObject({ step: 'chain', result: won });
  });

  it('never re-sends a tx that succeeded in the current attempt', async () => {
    const p = fresh();
    const r = begin(p, keys, true);
    gameOver(r, keys, won);
    const action = vi.fn(async () => tx);
    await runAction(p, r, action, () => {});
    expect(r).toMatchObject({ step: 'proof', tx });
    expect(p.txs['c1-keys']).toEqual(tx);
    r.step = 'chain'; // a reload that lands on the chain step again
    await runAction(p, r, action, () => {});
    expect(action).toHaveBeenCalledTimes(1);
  });

  it('a replay starts a fresh attempt and re-runs the action', async () => {
    const p = fresh();
    p.txs['c1-keys'] = tx;
    p.resume = null;
    const r = begin(p, keys, true);
    gameOver(r, keys, won);
    const action = vi.fn(async () => tx);
    await runAction(p, r, action, () => {});
    expect(action).toHaveBeenCalledTimes(1);
  });

  it('keeps the game result when the chain action fails', async () => {
    const p = fresh();
    const r = begin(p, keys, true);
    gameOver(r, keys, won);
    await expect(runAction(p, r, async () => { throw new Error('offline'); }, () => {})).rejects.toThrow();
    expect(r).toMatchObject({ step: 'chain', result: won });
    expect(r.tx).toBeUndefined();
  });
});
