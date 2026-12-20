import {
  Account, Asset, Horizon, Keypair, NotFoundError, Operation, SorobanDataBuilder,
  TransactionBuilder, rpc, scValToNative, xdr,
} from '@stellar/stellar-sdk';
import { afterEach, expect, it, vi } from 'vitest';
import { env } from 'node:process';
import { horizonUrl, issuers, networkPassphrase } from './config';
import { StellarChain, chainError, destinationMinimum, formatAmount, mapQuotes, parseGift } from './stellar';
import type { TxResult } from './types';

function browser() {
  const values = new Map<string, string>();
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => values.set(key, value),
  });
  vi.stubGlobal('location', { origin: 'https://example.org', pathname: '/stellarorbit/' });
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

it.each([429, 503])('recognizes Friendbot HTTP %i without replacing the browser key', async status => {
  browser();
  const chain = new StellarChain();
  const { publicKey } = await chain.ensureAccount();
  vi.spyOn(Horizon.Server.prototype, 'loadAccount').mockRejectedValue(new NotFoundError('missing', {}));
  vi.stubGlobal('fetch', async () => new Response(null, { status }));
  await expect(chain.fundWithFriendbot()).rejects.toMatchObject({ kind: 'friendbot' });
  expect(chain.publicKey()).toBe(publicKey);
});

it('uses the Friendbot response hash even before Horizon has the funding operation', async () => {
  browser();
  const chain = new StellarChain();
  await chain.ensureAccount();
  vi.spyOn(Horizon.Server.prototype, 'loadAccount').mockRejectedValue(new NotFoundError('missing', {}));
  const history = vi.spyOn(Horizon.Server.prototype, 'operations');
  const hash = 'a'.repeat(64);
  vi.stubGlobal('fetch', async () => Response.json({ hash }));
  expect(await chain.fundWithFriendbot()).toEqual({ hash, explorerUrl: 'https://stellar.expert/explorer/testnet/tx/' + hash });
  expect(history).not.toHaveBeenCalled();
});

it('replaces an invalid mock seed once and resumes the generated testnet account', async () => {
  browser();
  localStorage.setItem('so.secret', 'S' + 'A'.repeat(55));
  const chain = new StellarChain();
  expect(chain.publicKey()).toBeNull();
  const { publicKey, created } = await chain.ensureAccount();
  expect(created).toBe(true);
  expect(await new StellarChain().ensureAccount()).toEqual({ publicKey, created: false });
});

it('keeps a first-visit gift unspent until Friendbot has funded the player', async () => {
  browser();
  const chain = new StellarChain();
  const { publicKey } = await chain.ensureAccount();
  const gift = Keypair.random();
  const account = (address: string, balance: string) => new Horizon.AccountResponse({
    account_id: address, sequence: '1', balances: [{ asset_type: 'native', balance }],
  } as Horizon.ServerApi.AccountRecord);
  let funded = false;
  vi.spyOn(Horizon.Server.prototype, 'loadAccount').mockImplementation(async address => {
    if (address === gift.publicKey()) return account(address, '25');
    if (!funded) throw new NotFoundError('missing', {});
    return account(publicKey, '10000');
  });
  const funding = vi.spyOn(chain, 'fundWithFriendbot')
    .mockRejectedValueOnce(chainError(new Error(), 'friendbot'))
    .mockImplementationOnce(async () => {
      funded = true;
      return { hash: 'fund', explorerUrl: '' };
    });
  const send = vi.spyOn(Horizon.Server.prototype, 'submitTransaction')
    .mockResolvedValue({ hash: 'merge' } as Horizon.HorizonApi.SubmitTransactionResponse);
  await expect(chain.claimGift(gift.secret())).rejects.toMatchObject({ kind: 'friendbot' });
  expect(send).not.toHaveBeenCalled();
  expect((await chain.claimGift(gift.secret())).hash).toBe('merge');
  expect(funding).toHaveBeenCalledTimes(2);
  const tx = send.mock.calls[0][0];
  expect(tx).toMatchObject({ source: publicKey });
  expect(tx.operations.map(op => op.type)).toEqual(['accountMerge']);
});

it('resumes the browser key without allocating a new account', async () => {
  browser();
  const chain = new StellarChain();
  expect(chain.publicKey()).toBeNull();
  const { publicKey, created } = await chain.ensureAccount();
  expect(created).toBe(true);
  expect(await chain.ensureAccount()).toEqual({ publicKey, created: false });
  const resumed = new StellarChain();
  expect(resumed.publicKey()).toBe(publicKey);
  expect(await resumed.ensureAccount()).toEqual({ publicKey, created: false });
});

it('offers one real issuer and three distinct look-alikes', async () => {
  const chain = new StellarChain();
  const choices = await chain.trustOptions();
  expect(choices.filter(o => o.isReal).map(o => o.issuer)).toEqual([issuers[0].issuer]);
  expect(choices.every(o => o.code === 'USDC')).toBe(true);
  expect(new Set(choices.map(o => o.issuer)).size).toBe(4);
  expect(chain.islands()).toEqual(['XLM', 'TRY', 'BRL', 'USDC']);
});

it('keeps seven significant decimal places and rounds the slippage floor up', () => {
  expect(formatAmount(0n)).toBe('0');
  expect(formatAmount(100000000n)).toBe('10');
  expect(formatAmount(12340000n)).toBe('1.234');
  expect(formatAmount(9223372036854775807n)).toBe('922337203685.4775807');
  expect(destinationMinimum('1.0000001')).toBe('0.9800001');
  expect(destinationMinimum('0.0000001')).toBe('0.0000001');
  for (const bad of ['0', '-1', 'NaN', '1e6', '1.00000001', '922337203685.4775808']) {
    expect(() => destinationMinimum(bad)).toThrow();
  }
});

it('filters foreign issuers and sorts real quotes by destination amount', () => {
  const record = { source_amount: '10.0000000', destination_amount: '1.0000000', path: [] };
  const hop = { asset_type: 'credit_alphanum4', asset_code: 'TRY', asset_issuer: issuers[0].issuer };
  expect(mapQuotes('XLM', 'USDC', [
    record, { ...record, path: [hop], destination_amount: '1.01' },
    { ...record, path: [{ ...hop, asset_issuer: issuers[1].issuer }] },
  ])).toEqual([
    { from: 'XLM', to: 'USDC', sendAmount: '10', destAmount: '1.01', path: ['TRY'] },
    { from: 'XLM', to: 'USDC', sendAmount: '10', destAmount: '1', path: [] },
  ]);
});

it('validates gift checksums and accepts a fragment, link or raw key', () => {
  const gift = Keypair.random();
  for (const prefix of ['', 'gift=', '#gift=', 'https://example.org/stellarorbit/#gift=']) {
    expect(parseGift(prefix + gift.secret()).publicKey()).toBe(gift.publicKey());
  }
  for (const invalid of ['#gift=', 'notgift=', '#gift=S' + 'A'.repeat(55)]) {
    expect(() => parseGift(invalid)).toThrow(expect.objectContaining({ kind: 'gift_invalid' }));
  }
});

it('maps transaction codes, transport failures and contract errors without leaking raw details', () => {
  const tx = (transaction: string, ...operations: string[]) =>
    chainError({ response: { data: { extras: { result_codes: { transaction, operations } } } } });
  expect(tx('tx_insufficient_balance').kind).toBe('insufficient');
  expect(tx('tx_failed', 'op_underfunded').kind).toBe('insufficient');
  expect(tx('tx_failed', 'op_too_few_offers').kind).toBe('no_path');
  expect(tx('tx_failed', 'op_under_dest_min').kind).toBe('no_path');
  expect(chainError(new Error('fetch failed'), 'contract').kind).toBe('network');
  expect(chainError(new Error('timeout'), 'contract').kind).toBe('network');
  const error = chainError(new Error('diagnostics'), 'contract');
  expect(error.kind).toBe('contract');
  expect(error.message).not.toContain('diagnostics');
  expect(chainError(error)).toBe(error);
});

function mockSoroban(publicKey: string) {
  const server = rpc.Server.prototype;
  const simulation: rpc.Api.SimulateTransactionSuccessResponse = {
    _parsed: true, id: '1', events: [], latestLedger: 100, minResourceFee: '100',
    transactionData: new SorobanDataBuilder().setResourceFee(100),
    result: { auth: [], retval: xdr.ScVal.scvVoid() },
  };
  let sequence = 10;
  vi.spyOn(server, 'getAccount').mockImplementation(async () => new Account(publicKey, String(sequence)));
  const simulate = vi.spyOn(server, 'simulateTransaction').mockResolvedValue(simulation);
  const send = vi.spyOn(server, 'sendTransaction').mockImplementation(async () => ({
    status: 'PENDING' as const, hash: String(sequence + 1), latestLedger: 100, latestLedgerCloseTime: 1,
  }));
  vi.spyOn(server, 'pollTransaction').mockImplementation(async () => {
    sequence++;
    return { status: rpc.Api.GetTransactionStatus.SUCCESS } as rpc.Api.GetSuccessfulTransactionResponse;
  });
  return { send, simulate, simulation };
}

it('rounds fractional milliseconds before encoding the score and rejects invalid times', async () => {
  browser();
  const chain = new StellarChain();
  const { publicKey } = await chain.ensureAccount();
  const { send } = mockSoroban(publicKey);
  for (const ms of [NaN, Infinity, -0.1, 0x100000000]) {
    await expect(chain.submitScore('bridge', ms)).rejects.toMatchObject({ kind: 'contract' });
  }
  expect(send).not.toHaveBeenCalled();
  await chain.submitScore('bridge', 42.6);
  const op = send.mock.calls[0][0].operations[0];
  if (op.type !== 'invokeHostFunction' || op.func.type !== 'hostFunctionTypeInvokeContract') throw new Error('Bad call');
  expect(scValToNative(op.func.invokeContract.args[2])).toBe(43);
});

it('confirms the restore, then re-simulates and submits the score with the next sequence', async () => {
  browser();
  const chain = new StellarChain();
  const { publicKey } = await chain.ensureAccount();
  const { simulate, simulation, send } = mockSoroban(publicKey);
  const restorePreamble = { transactionData: new SorobanDataBuilder().setResourceFee(200), minResourceFee: '200' };
  simulate.mockResolvedValueOnce({ ...simulation, restorePreamble });
  expect((await chain.submitScore('bridge', 50)).hash).toBe('12');
  expect(simulate.mock.calls.map(([tx]) => tx.operations[0].type)).toEqual([
    'invokeHostFunction', 'restoreFootprint', 'invokeHostFunction',
  ]);
  expect(send.mock.calls.map(([tx]) => [tx.operations[0].type, 'sequence' in tx && tx.sequence, tx.signatures.length])).toEqual([
    ['restoreFootprint', '11', 1], ['invokeHostFunction', '12', 1],
  ]);
});

it.skipIf(env.LIVE !== '1')('plays every planet on Stellar testnet', async () => {
  browser();
  const log = (label: string, tx: TxResult) => console.log(label, tx.explorerUrl);
  const chain = new StellarChain();
  const { publicKey } = await chain.ensureAccount();
  const funding = await chain.fundWithFriendbot();
  log('fund', funding);
  expect(await chain.fundWithFriendbot()).toEqual(funding);
  const real = (await chain.trustOptions()).find(o => o.isReal)!;
  log('trust', await chain.addTrustline(real));
  const quotes = await chain.quotePaths('XLM', 'USDC', '10');
  expect(quotes.map(q => q.path.join()).sort()).toEqual(['', 'BRL', 'TRY']);
  expect(Number(quotes[0].destAmount)).toBeGreaterThan(Number(quotes.find(q => !q.path.length)!.destAmount));
  log('bridge', await chain.pathPay(quotes[0]));
  const balance = (await chain.balances()).find(b => b.code === 'USDC')!;
  expect(Number(balance.amount)).toBeCloseTo(Number(quotes[0].destAmount), 6);
  const gift = await chain.createGift('25');
  log('gift', gift.tx);
  const fragment = new URL(gift.link).hash;
  log('claim', await chain.claimGift(fragment));
  await expect(chain.claimGift(fragment)).rejects.toMatchObject({ kind: 'gift_claimed' });
  await expect(chain.claimGift(Keypair.random().secret())).rejects.toMatchObject({ kind: 'gift_invalid' });
  log('submit', await chain.submitScore('bridge', 21374.6));
  const scores = await chain.topScores('bridge');
  expect(scores.length).toBeGreaterThan(0);
  expect(scores.length).toBeLessThanOrEqual(10);
  if (scores.length < 10 || scores.at(-1)!.ms > 21375) expect(scores).toContainEqual({ player: publicKey, ms: 21375 });

  // Exercise the alternate path even though regular players only need a USDC trustline.
  const horizon = new Horizon.Server(horizonUrl);
  const tx = new TransactionBuilder(await horizon.loadAccount(publicKey), { fee: '1000', networkPassphrase })
    .addOperation(Operation.changeTrust({ asset: new Asset('TRY', issuers[0].issuer) })).setTimeout(90).build();
  tx.sign(Keypair.fromSecret(localStorage.getItem('so.secret')!));
  await horizon.submitTransaction(tx);
  await chain.pathPay((await chain.quotePaths('XLM', 'TRY', '10'))[0]);
  const via = (await chain.quotePaths('TRY', 'USDC', '10')).find(q => q.path.join() === 'XLM')!;
  log('TRY/XLM/USDC', await chain.pathPay(via));

  const unopened = await chain.createGift('25');
  browser();
  const friend = new StellarChain();
  await friend.ensureAccount();
  log('first visit', await friend.claimGift(new URL(unopened.link).hash));
  const received = (await friend.balances()).find(b => b.code === 'XLM');
  expect(Number(received?.amount)).toBeCloseTo(10025, 3);
  const fuel = await friend.fundWithFriendbot();
  log('first visit funding', fuel);
  expect(Number((await friend.balances()).find(b => b.code === 'XLM')?.amount)).toBeCloseTo(10025, 3);
  await expect(chain.claimGift(unopened.link)).rejects.toMatchObject({ kind: 'gift_claimed' });
}, 240000);
