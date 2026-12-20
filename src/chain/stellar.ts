import {
  Account, Asset, Contract, Horizon, Keypair, NotFoundError, Operation, StrKey,
  TransactionBuilder, TransactionFailedError, type Transaction, nativeToScVal, rpc, scValToNative, type xdr,
} from '@stellar/stellar-sdk';
import { contractId, horizonUrl, issuers, networkPassphrase, rpcUrl } from './config';
import {
  ChainError, type AssetOption, type Balance, type Chain, type ChainErrorKind,
  type PathQuote, type PlanetId, type Score, type TxResult,
} from './types';

const secretKey = 'so.secret';
const codes = ['XLM', 'TRY', 'BRL', 'USDC'];
const issuer = issuers[0].issuer;
const horizon = new Horizon.Server(horizonUrl);
horizon.httpClient.defaults.timeout = 30000;
const soroban = new rpc.Server(rpcUrl, { timeout: 30000 });
const board = new Contract(contractId);
const options = { networkPassphrase, fee: '1000' };
const result = (hash: string): TxResult => ({ hash, explorerUrl: 'https://stellar.expert/explorer/testnet/tx/' + hash });

const messages: Record<ChainErrorKind, string> = {
  network: 'Could not reach Stellar testnet. Please retry.',
  friendbot: 'Friendbot is busy. Try again in a moment.',
  insufficient: 'Not enough balance for that action.',
  no_path: 'No matching route. Refresh the bridge quotes.',
  gift_invalid: 'This gift link is invalid.',
  gift_claimed: 'This gift has already been opened.',
  contract: 'The leaderboard could not process that request.',
};
const fail = (kind: ChainErrorKind) => new ChainError(kind, messages[kind]);

export function chainError(error: unknown, fallback: ChainErrorKind = 'network'): ChainError {
  if (error instanceof ChainError) return error;
  const e = error as {
    response?: { status?: number; data?: { extras?: { result_codes?: { transaction?: string; operations?: string[] } } } };
    message?: string; name?: string; code?: string;
  };
  const failed = e?.response?.data?.extras?.result_codes;
  const details = [failed?.transaction, ...(failed?.operations ?? []), e?.message, e?.name, e?.code].join(' ');
  if (/tx_insufficient_balance|op_underfunded|op_low_reserve|txInsufficientBalance/.test(details)) {
    return fail('insufficient');
  }
  if (/op_too_few_offers|op_under_dest_min|op_no_trust|op_no_issuer|op_line_full/.test(details)) return fail('no_path');
  if (e?.response?.status || /network|fetch|timeout|timed out|abort|ECONN|ENOTFOUND/i.test(details)) return fail('network');
  return fail(fallback);
}

async function guarded<T>(work: () => Promise<T>, fallback?: ChainErrorKind): Promise<T> {
  try {
    return await work();
  } catch (error) {
    throw chainError(error, fallback);
  }
}

// Stellar amounts are signed int64 values in 10^-7 units. Never round a quote through a float.
function units(value: string): bigint {
  if (!/^\d{1,12}(?:\.\d{1,7})?$/.test(value)) throw fail('no_path');
  const [whole, fraction = ''] = value.split('.');
  const n = BigInt(whole + fraction.padEnd(7, '0'));
  if (n <= 0n || n > 9223372036854775807n) throw fail('no_path');
  return n;
}

export function formatAmount(n: bigint): string {
  const decimals = (n % 10000000n).toString().padStart(7, '0').replace(/0+$/, '');
  return String(n / 10000000n) + (decimals ? '.' + decimals : '');
}

export function destinationMinimum(amount: string): string {
  return formatAmount((units(amount) * 98n + 99n) / 100n);
}

function asset(code: string): Asset {
  if (!codes.includes(code)) throw fail('no_path');
  return code === 'XLM' ? Asset.native() : new Asset(code, issuer);
}

type PathRecord = Pick<Horizon.ServerApi.PaymentPathRecord, 'path' | 'source_amount' | 'destination_amount'>;
export function mapQuotes(from: string, to: string, records: PathRecord[]): PathQuote[] {
  return records.filter(r => r.path.every(p => p.asset_type === 'native' ||
    (p.asset_issuer === issuer && p.asset_code !== 'XLM' && codes.includes(p.asset_code))))
    .map(r => ({
      from, to, sendAmount: formatAmount(units(r.source_amount)), destAmount: formatAmount(units(r.destination_amount)),
      path: r.path.map(p => p.asset_type === 'native' ? 'XLM' : p.asset_code),
    })).sort((a, b) => Number(units(b.destAmount) - units(a.destAmount)));
}

export function parseGift(fragment: string): Keypair {
  const m = /^(?:(?:https?:\/\/[^#]+)?#?gift=)?(S[A-Z2-7]{55})$/.exec(fragment.trim());
  if (!m || !StrKey.isValidEd25519SecretSeed(m[1])) throw fail('gift_invalid');
  return Keypair.fromSecret(m[1]);
}

async function lookup(address: string) {
  try {
    return await horizon.loadAccount(address);
  } catch (error) {
    if (error instanceof NotFoundError) return null;
    throw error;
  }
}

async function submit(source: Horizon.AccountResponse, signers: Keypair[], ...ops: xdr.Operation[]) {
  const builder = new TransactionBuilder(source, options);
  for (const op of ops) builder.addOperation(op);
  const tx = builder.setTimeout(90).build();
  tx.sign(...signers);
  const sent = await horizon.submitTransaction(tx, { skipMemoRequiredCheck: true });
  return result(sent.hash);
}

async function routes(from: string, to: string, amount: string) {
  const paths = await horizon.strictSendPaths(asset(from), amount, [asset(to)]).call();
  return mapQuotes(from, to, paths.records);
}

function savedPlayer(): Keypair | null {
  const saved = localStorage.getItem(secretKey);
  return saved && StrKey.isValidEd25519SecretSeed(saved) ? Keypair.fromSecret(saved) : null;
}

async function sendSoroban(tx: Transaction, key: Keypair) {
  // require_auth() uses source-account credentials. The envelope signature authorizes both.
  tx.sign(key);
  const sent = await soroban.sendTransaction(tx);
  if (sent.status === 'TRY_AGAIN_LATER') throw fail('network');
  if (sent.status === 'ERROR') throw new Error(sent.errorResult?.result.type);
  const done = await soroban.pollTransaction(sent.hash, { attempts: 30, sleepStrategy: () => 1000 });
  if (done.status === 'NOT_FOUND') throw fail('network');
  if (done.status !== 'SUCCESS') throw new Error(done.resultXdr.result.type);
  return result(sent.hash);
}

export class StellarChain implements Chain {
  private key: Keypair | null = null;

  constructor() {
    try {
      this.key = savedPlayer();
    } catch {
      // Storage may be disabled. Report that during onboarding.
    }
  }

  private player(): Keypair {
    if (!this.key) throw new ChainError('network', 'Create your browser key first.');
    return this.key;
  }

  publicKey() { return this.key?.publicKey() ?? null; }

  async ensureAccount() {
    if (this.key) return { publicKey: this.key.publicKey(), created: false };
    try {
      const saved = savedPlayer();
      const key = saved ?? Keypair.random();
      if (!saved) localStorage.setItem(secretKey, key.secret());
      this.key = key;
      return { publicKey: key.publicKey(), created: !saved };
    } catch {
      throw new ChainError('network', 'Check your saved browser key and site storage.');
    }
  }

  fundWithFriendbot() {
    return guarded(async () => {
      const address = this.player().publicKey();
      if (!await lookup(address)) {
        const response = await fetch('https://friendbot.stellar.org/?addr=' + address, { signal: AbortSignal.timeout(60000) });
        if (response.status === 429 || response.status >= 500) throw fail('friendbot');
        if (response.ok) {
          const body = await response.json().catch(() => null);
          if (typeof body?.hash === 'string' && /^[a-f0-9]{64}$/i.test(body.hash)) return result(body.hash);
        } else if (!await lookup(address)) {
          // A concurrent tab may already have funded this account.
          throw fail('friendbot');
        }
      }
      const { records } = await horizon.operations().forAccount(address).order('asc').limit(1).call();
      if (!records[0]) throw fail('network');
      return result(records[0].transaction_hash);
    });
  }

  async trustOptions(): Promise<AssetOption[]> {
    const choices = issuers.map((entry, i) => ({
      ...entry, id: i ? 'decoy-' + i : 'real', isReal: i === 0, code: 'USDC', label: 'Orbit Dollar',
    }));
    for (let i = choices.length - 1; i > 0; --i) {
      const j = Math.floor(Math.random() * (i + 1));
      [choices[i], choices[j]] = [choices[j], choices[i]];
    }
    return choices;
  }

  private classic(op: xdr.Operation) {
    const key = this.player();
    return horizon.loadAccount(key.publicKey()).then(account => submit(account, [key], op));
  }

  addTrustline(option: AssetOption) {
    return guarded(async () => {
      if (option.code !== 'USDC' || !issuers.some(i => i.issuer === option.issuer)) throw fail('no_path');
      return this.classic(Operation.changeTrust({ asset: new Asset(option.code, option.issuer) }));
    });
  }

  islands() { return [...codes]; }

  quotePaths(from: string, to: string, amount: string) {
    return guarded(async () => {
      if (from === to) throw fail('no_path');
      const sendAmount = formatAmount(units(amount));
      const quotes = await routes(from, to, sendAmount);
      // Horizon sometimes prunes this slower path. Requote the two direct legs consecutively.
      if (from === 'TRY' && to === 'USDC' && !quotes.some(q => q.path.join() === 'XLM')) {
        const via = (await routes(from, 'XLM', sendAmount)).find(q => !q.path.length);
        if (via) {
          const last = (await routes('XLM', to, via.destAmount)).find(q => !q.path.length);
          if (last) quotes.push({ from, to, path: ['XLM'], sendAmount, destAmount: last.destAmount });
        }
      }
      if (!quotes.length) throw fail('no_path');
      return quotes.sort((a, b) => Number(units(b.destAmount) - units(a.destAmount)));
    });
  }

  pathPay(quote: PathQuote) {
    return guarded(async () => this.classic(Operation.pathPaymentStrictSend({
      sendAsset: asset(quote.from), sendAmount: formatAmount(units(quote.sendAmount)),
      destination: this.player().publicKey(), destAsset: asset(quote.to),
      destMin: destinationMinimum(quote.destAmount), path: quote.path.map(asset),
    })));
  }

  createGift(amount: string) {
    return guarded(async () => {
      if (!Number.isFinite(Number(amount)) || Number(amount) < 1) throw fail('insufficient');
      const gift = Keypair.random();
      const base = location.origin + location.pathname;
      const tx = await this.classic(Operation.createAccount({
        destination: gift.publicKey(), startingBalance: formatAmount(units(amount)),
      }));
      return { link: base + '#gift=' + gift.secret(), tx };
    });
  }

  claimGift(fragment: string) {
    return guarded(async () => {
      const gift = parseGift(fragment);
      const source = gift.publicKey();
      const player = this.player();
      const destination = player.publicKey();
      if (source === destination) throw fail('gift_invalid');
      const account = await lookup(source);
      if (!account) {
        try {
          const history = await horizon.operations().forAccount(source).order('desc').limit(1).call();
          throw fail(history.records[0]?.type === 'account_merge' ? 'gift_claimed' : 'gift_invalid');
        } catch (error) {
          if (error instanceof NotFoundError) throw fail('gift_invalid');
          throw error;
        }
      }
      const merge = Operation.accountMerge({ source, destination });
      let recipient = await lookup(destination);
      if (!recipient) {
        // Creating the player from the gift would permanently forfeit their Friendbot funding.
        // Leave the gift unspent on failure so the player can retry.
        await this.fundWithFriendbot();
        recipient = await horizon.loadAccount(destination);
      }
      try {
        return await submit(recipient, [player, gift], merge);
      } catch (error) {
        // Another recipient may have merged it between the initial lookup and submission.
        if (error instanceof TransactionFailedError && !await lookup(source)) throw fail('gift_claimed');
        throw error;
      }
    });
  }

  balances(): Promise<Balance[]> {
    return guarded(async () => {
      const account = await lookup(this.player().publicKey());
      const balances: Balance[] = [];
      for (const b of account?.balances ?? []) {
        if (b.asset_type === 'native') balances.push({ code: 'XLM', amount: b.balance });
        else if ('asset_issuer' in b && b.asset_issuer === issuer) balances.push({ code: b.asset_code, amount: b.balance });
      }
      return balances;
    });
  }

  submitScore(planet: PlanetId, ms: number) {
    return guarded(async () => {
      if (!Number.isFinite(ms) || ms < 0 || Math.round(ms) > 0xffffffff) throw fail('contract');
      const key = this.player();
      const op = board.call('submit', nativeToScVal(key.publicKey(), { type: 'address' }),
        nativeToScVal(planet, { type: 'symbol' }), nativeToScVal(Math.round(ms), { type: 'u32' }));
      const build = async () => new TransactionBuilder(await soroban.getAccount(key.publicKey()), options)
        .addOperation(op).setTimeout(90).build();

      let raw = await build();
      let simulation = await soroban.simulateTransaction(raw);
      if (rpc.Api.isSimulationRestore(simulation)) {
        // Restore has its own fee and sequence number. Simulate it, confirm it, then
        // rebuild the score submission with a fresh sequence and footprint.
        const restore = new TransactionBuilder(await soroban.getAccount(key.publicKey()), options)
          .setSorobanData(simulation.restorePreamble.transactionData.build())
          .addOperation(Operation.restoreFootprint({})).setTimeout(90).build();
        await sendSoroban(await soroban.prepareTransaction(restore), key);
        raw = await build();
        simulation = await soroban.simulateTransaction(raw);
      }
      if (!rpc.Api.isSimulationSuccess(simulation) || rpc.Api.isSimulationRestore(simulation)) throw fail('contract');
      return sendSoroban(rpc.assembleTransaction(raw, simulation).build(), key);
    }, 'contract');
  }

  topScores(planet: PlanetId): Promise<Score[]> {
    return guarded(async () => {
      // Simulation requires no player, signatures, or sequence number from the network.
      const tx = new TransactionBuilder(new Account(issuer, '0'), options)
        .addOperation(board.call('top', nativeToScVal(planet, { type: 'symbol' }))).setTimeout(90).build();
      const sim = await soroban.simulateTransaction(tx);
      if (!rpc.Api.isSimulationSuccess(sim) || !sim.result) throw fail('contract');
      const rows: [string, number][] = scValToNative(sim.result.retval);
      return rows.map(([player, ms]) => ({ player, ms }));
    }, 'contract');
  }
}
