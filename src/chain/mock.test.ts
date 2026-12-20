import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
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

describe('MockChain browser storage', () => {
  const reload = () => new MockChain({ delay: [0, 0] });

  beforeEach(() => {
    const data = new Map<string, string>();
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => data.get(key) ?? null,
      setItem: (key: string, value: string) => data.set(key, value),
      removeItem: (key: string) => data.delete(key),
    });
  });

  afterEach(() => vi.unstubAllGlobals());

  it('restores funding, trustlines, payments and gift spending under the same key', async () => {
    const chain = reload();
    const { publicKey } = await chain.ensureAccount();
    const funding = await chain.fundWithFriendbot();
    expect(await reload().fundWithFriendbot()).toEqual(funding);
    const real = (await chain.trustOptions()).find(o => o.isReal)!;
    await chain.addTrustline(real);
    const next = reload();
    expect(await next.ensureAccount()).toEqual({ publicKey, created: false });
    const [quote] = await next.quotePaths('XLM', 'USDC', '10');
    await next.pathPay(quote);
    expect(await reload().balances()).toEqual([
      { code: 'XLM', amount: '9990' }, { code: 'USDC', amount: quote.destAmount },
    ]);
    await next.createGift('25');
    expect(await reload().balances()).toContainEqual({ code: 'XLM', amount: '9965' });
    expect(await reload().fundWithFriendbot()).toEqual(funding);
    expect(JSON.parse(localStorage.getItem('so.mock.state')!).owner).toBe(publicKey);
  });

  it('keeps a gift claimed across reloads without crediting it twice', async () => {
    const chain = reload();
    await chain.ensureAccount();
    const gift = 'S' + 'A'.repeat(55);
    await chain.claimGift(gift);
    const next = reload();
    await expect(next.claimGift('#gift=' + gift)).rejects.toMatchObject({ kind: 'gift_claimed' });
    expect(await next.balances()).toEqual([{ code: 'XLM', amount: '25' }]);
  });

  it('ignores another owner’s balance, funding, trustlines and claims', async () => {
    const chain = reload();
    await chain.ensureAccount();
    const tx = await chain.fundWithFriendbot();
    await chain.addTrustline((await chain.trustOptions()).find(o => o.isReal)!);
    const gift = 'S' + 'B'.repeat(55);
    await chain.claimGift(gift);
    localStorage.setItem('so.secret', 'S' + 'C'.repeat(55));
    const other = reload();
    expect(await other.balances()).toEqual([]);
    expect(await other.fundWithFriendbot()).not.toEqual(tx);
    const [quote] = await other.quotePaths('XLM', 'USDC', '10');
    await expect(other.pathPay(quote)).rejects.toMatchObject({ kind: 'no_path' });
    await other.claimGift(gift);
  });

  it('resets balances and claims when only the mock state is removed', async () => {
    const chain = reload();
    await chain.ensureAccount();
    const gift = 'S' + 'D'.repeat(55);
    await chain.claimGift(gift);
    localStorage.removeItem('so.mock.state');
    const next = reload();
    expect(next.publicKey()).toBe(chain.publicKey());
    expect(await next.balances()).toEqual([]);
    await next.claimGift(gift);
  });

  it('clears the live ledger on reset and never writes old balances or claims back', async () => {
    const chain = reload();
    const account = await chain.ensureAccount();
    const funding = await chain.fundWithFriendbot();
    await chain.addTrustline((await chain.trustOptions()).find(o => o.isReal)!);
    const gift = 'S' + 'E'.repeat(55);
    await chain.claimGift(gift);

    localStorage.removeItem('so.mock.state');
    await expect(chain.createGift('5')).rejects.toMatchObject({ kind: 'insufficient' });
    expect(await chain.balances()).toEqual([]);
    expect(chain.publicKey()).toBe(account.publicKey);
    expect(localStorage.getItem('so.mock.state')).toBeNull();
    expect(await chain.fundWithFriendbot()).not.toEqual(funding);
    const [quote] = await chain.quotePaths('XLM', 'USDC', '10');
    await expect(chain.pathPay(quote)).rejects.toMatchObject({ kind: 'no_path' });
    await chain.claimGift(gift);
    expect(await reload().balances()).toEqual([{ code: 'XLM', amount: '10025' }]);
  });

  it('forgets a removed key immediately and starts the next account empty', async () => {
    const chain = reload();
    const account = await chain.ensureAccount();
    await chain.fundWithFriendbot();
    localStorage.removeItem('so.secret');
    localStorage.removeItem('so.mock.state');
    expect(chain.publicKey()).toBeNull();
    await expect(chain.balances()).rejects.toMatchObject({ kind: 'network' });
    expect(localStorage.getItem('so.mock.state')).toBeNull();
    const next = await chain.ensureAccount();
    expect(next.created).toBe(true);
    expect(next.publicKey).not.toBe(account.publicKey);
    expect(await chain.balances()).toEqual([]);
  });

  it('adopts keys set after construction without overwriting them or carrying balances over', async () => {
    const chain = reload();
    localStorage.setItem('so.secret', 'S' + 'F'.repeat(55));
    expect(await chain.ensureAccount()).toEqual({ publicKey: 'G' + 'F'.repeat(55), created: false });
    await chain.fundWithFriendbot();
    localStorage.setItem('so.secret', 'S' + 'G'.repeat(55));
    expect(chain.publicKey()).toBe('G'.repeat(56));
    expect(await chain.balances()).toEqual([]);
  });

  it('cancels pending funding and claims if progress is reset during mock latency', async () => {
    const chain = reload();
    await chain.ensureAccount();
    const pending = [chain.fundWithFriendbot(), chain.claimGift('S' + 'H'.repeat(55))];
    localStorage.removeItem('so.mock.state');
    await Promise.all(pending.map(call => expect(call).rejects.toMatchObject({ kind: 'network' })));
    expect(await chain.balances()).toEqual([]);
    expect(localStorage.getItem('so.mock.state')).toBeNull();
  });

  it('starts fresh when the saved state is corrupt', async () => {
    const chain = reload();
    await chain.ensureAccount();
    for (const raw of ['{', JSON.stringify({ owner: chain.publicKey(), bal: { XLM: 42 } })]) {
      localStorage.setItem('so.mock.state', raw);
      expect(await reload().balances()).toEqual([]);
    }
  });
});
