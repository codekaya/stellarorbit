import { describe, expect, it } from 'vitest';
import { MockChain } from './mock';

describe('MockChain', () => {
  it('creates and funds an account with 10000 XLM', async () => {
    const chain = new MockChain({ delay: [0, 0] });
    const acc = await chain.ensureAccount();
    expect(acc.created).toBe(true);
    expect(acc.publicKey).toMatch(/^G[A-Z2-7]{55}$/);
    const tx = await chain.fundWithFriendbot();
    expect(tx.hash).toMatch(/^[0-9a-f]{64}$/);
    expect(tx.explorerUrl).toBe(`https://stellar.expert/explorer/testnet/tx/${tx.hash}`);
    const bal = await chain.balances();
    expect(bal).toContainEqual({ code: 'XLM', amount: '10000' });
  });

  it('offers exactly one real USDC issuer among four look-alikes', async () => {
    const chain = new MockChain({ delay: [0, 0] });
    const opts = await chain.trustOptions();
    expect(opts).toHaveLength(4);
    expect(opts.every((o) => o.code === 'USDC')).toBe(true);
    expect(opts.filter((o) => o.isReal)).toHaveLength(1);
  });

  it('rejects a gift claimed twice', async () => {
    const chain = new MockChain({ delay: [0, 0] });
    await chain.ensureAccount();
    await chain.fundWithFriendbot();
    const { link } = await chain.createGift('10');
    const frag = link.slice(link.indexOf('#'));
    await chain.claimGift(frag);
    await expect(chain.claimGift(frag)).rejects.toMatchObject({ kind: 'gift_claimed' });
  });
});
