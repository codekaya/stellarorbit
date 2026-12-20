import { describe, expect, it, vi } from 'vitest';
import { MockChain } from '../chain/mock';
import { ChainError, type PathQuote } from '../chain/types';
import { fresh } from '../game/progress';
import { actions, ensureFunded } from './actions';

// agy Ch1 review, critical 1: every paid step works from a fresh (or forgotten) key,
// and a stale bridge quote is priced again instead of locking c1-dex.
const chain = () => new MockChain({ delay: [0, 0] });
const won = (choice?: unknown) => ({ won: true, score: 1, ms: 1000, choice }) as never;

describe('chain actions from an unfunded key', () => {
  it('ensureFunded creates and funds the account once', async () => {
    const c = chain();
    const fund = vi.spyOn(c, 'fundWithFriendbot');
    expect(await ensureFunded(c)).toContain('XLM');
    await ensureFunded(c);
    expect(fund).toHaveBeenCalledTimes(1);
  });

  it('createGift funds a fresh key before sealing the gift', async () => {
    const p = fresh();
    const tx = await actions.createGift!(chain(), won(), p);
    expect(tx?.hash).toMatch(/^[0-9a-f]{64}$/);
    expect(p.giftLink).toMatch(/#gift=S/);
  });

  it('pathPay funds the key and opens the USDC line when no earlier lesson did', async () => {
    const c = chain();
    const [quote] = await c.quotePaths('XLM', 'USDC', '10');
    const tx = await actions.pathPay!(c, won(quote), fresh());
    expect(tx?.hash).toMatch(/^[0-9a-f]{64}$/);
    expect((await c.balances()).map(b => b.code)).toContain('USDC');
  });

  it('pathPay prices a stale quote again and pays the same route once', async () => {
    const c = chain();
    const [quote] = await c.quotePaths('XLM', 'USDC', '10');
    const pay = vi.spyOn(c, 'pathPay').mockRejectedValueOnce(new ChainError('no_path', 'stale'));
    const requote = vi.spyOn(c, 'quotePaths');
    await actions.pathPay!(c, won(quote), fresh());
    expect(requote).toHaveBeenCalledWith('XLM', 'USDC', '10');
    expect(pay).toHaveBeenCalledTimes(2);
    expect((pay.mock.calls[1][0] as PathQuote).path).toEqual(quote.path);
  });

  it('submitScore with no board time (a direct link) finishes without a transaction', async () => {
    const c = chain();
    const submit = vi.spyOn(c, 'submitScore');
    expect(await actions.submitScore!(c, won(), fresh())).toBeUndefined();
    expect(submit).not.toHaveBeenCalled();
  });

  it('submitScore never sends a time under the plausible minimum', async () => {
    const c = chain();
    const submit = vi.spyOn(c, 'submitScore');
    const p = fresh();
    p.bestMs['c1-keys'] = 40;
    p.bestMs['c1-lumens'] = 2999;
    expect(await actions.submitScore!(c, won(), p)).toBeUndefined();
    expect(submit).not.toHaveBeenCalled();
  });

  it('submitScore from a fresh key funds it, then sends the best board time', async () => {
    const p = fresh();
    p.bestMs['c1-lumens'] = 31000;
    const tx = await actions.submitScore!(chain(), won(), p);
    expect(tx?.hash).toMatch(/^[0-9a-f]{64}$/);
    expect(p.submitted.fuel).toBe(31000);
  });
});
