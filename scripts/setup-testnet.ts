import { chmodSync, mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { parseEnv } from 'node:util';
import { Asset, Config, Horizon, Keypair, Networks, NotFoundError, Operation, TransactionBuilder } from '@stellar/stellar-sdk';

Config.setTimeout(30000);
const horizon = new Horizon.Server('https://horizon-testnet.stellar.org');
const roles = ['ISSUER', 'DECOY1', 'DECOY2', 'DECOY3', 'MAKER', 'DEPLOYER'];
const domains = ['stellarorbit.github.io', 'stellarorbit-github.io', 'stellar0rbit.github.io', 'free-usdc-airdrop.xyz'];

function loadKeys() {
  const dir = join(homedir(), '.config/stellarorbit');
  const file = join(dir, '.env');
  mkdirSync(dir, { recursive: true, mode: 0o700 });
  if (!existsSync(file)) {
    const lines = roles.map(role => role + '=' + Keypair.random().secret());
    writeFileSync(file, lines.join('\n') + '\n', { mode: 0o600, flag: 'wx' });
  }
  chmodSync(file, 0o600);
  const values = parseEnv(readFileSync(file, 'utf8'));
  return roles.map(role => Keypair.fromSecret(values[role] ?? ''));
}

async function fund(key: Keypair) {
  const address = key.publicKey();
  try {
    return await horizon.loadAccount(address);
  } catch (error) {
    if (!(error instanceof NotFoundError)) throw error;
  }
  const res = await fetch('https://friendbot.stellar.org/?addr=' + address, { signal: AbortSignal.timeout(60000) });
  if (!res.ok) throw new Error('Friendbot ' + res.status);
  await res.text();
  return horizon.loadAccount(address);
}

async function setup() {
  const keys = loadKeys();
  const accounts: Horizon.AccountResponse[] = [];
  for (const [i, key] of keys.entries()) {
    console.log(roles[i], key.publicKey());
    accounts.push(await fund(key));
  }
  const maker = accounts[4];
  const destination = maker.accountId();
  const tx = new TransactionBuilder(maker, { fee: '1000', networkPassphrase: Networks.TESTNET });
  const signers = new Set([keys[4]]);
  const issuers = domains.map((homeDomain, i) => {
    const issuer = keys[i].publicKey();
    if (accounts[i].home_domain !== homeDomain) {
      tx.addOperation(Operation.setOptions({ source: issuer, homeDomain }));
      signers.add(keys[i]);
    }
    return { issuer, homeDomain };
  });
  const usdc = new Asset('USDC', issuers[0].issuer);
  const lira = new Asset('TRY', issuers[0].issuer);
  const brl = new Asset('BRL', issuers[0].issuer);
  const xlm = Asset.native();
  for (const asset of [lira, brl, usdc, ...issuers.slice(1).map(d => new Asset('USDC', d.issuer))]) {
    const source = asset.getIssuer();
    const line = maker.balances.find(b => 'asset_code' in b && b.asset_code === asset.code && b.asset_issuer === source);
    if (!line) tx.addOperation(Operation.changeTrust({ asset }));
    const target = source === usdc.issuer ? 10_000_000 : 100;
    const missing = target - Math.floor(Number(line?.balance ?? 0));
    if (missing > 0) {
      tx.addOperation(Operation.payment({ source, destination, asset, amount: String(missing) }));
      signers.add(keys[issuers.findIndex(x => x.issuer === source)]);
    }
  }

  // Price = units bought per unit sold. Leave a spread on TRY/XLM to avoid self-crossing.
  const book: [Asset, Asset, string, string][] = [
    [usdc, xlm, '9.5', '1000000'], [lira, xlm, '0.22', '5000000'],
    [usdc, lira, '41', '1000000'], [brl, xlm, '1.65', '1000000'],
    [usdc, brl, '5.65', '1000000'], [xlm, lira, '4.65', '8000'],
  ];
  const { records } = await horizon.offers().forAccount(destination).limit(200).call();
  const matches = (entry: Horizon.ServerApi.OfferRecord['selling'], asset: Asset) =>
    asset.isNative() ? entry.asset_type === 'native' : entry.asset_code === asset.code && entry.asset_issuer === asset.issuer;
  for (const [selling, buying, price, amount] of book) {
    const existing = records.find(o => matches(o.selling, selling) && matches(o.buying, buying));
    if (existing && Number(existing.price) === Number(price) && Number(existing.amount) === Number(amount)) continue;
    tx.addOperation(Operation.manageSellOffer({ selling, buying, price, amount, offerId: String(existing?.id ?? 0) }));
  }
  if (tx.operations.length) {
    const signed = tx.setTimeout(120).build();
    signed.sign(...signers);
    console.log('Setup tx', (await horizon.submitTransaction(signed)).hash);
  }
  console.log('export const issuers =', JSON.stringify(issuers, null, 2));
  for (const source of [xlm, lira, brl]) {
    // Pathfinding may lag the ledger that accepted the offers.
    for (let attempt = 0; ; attempt++) {
      const paths = await horizon.strictSendPaths(source, '10', [usdc]).call();
      const routes = new Map(paths.records
        .filter(r => r.path.every(p => p.asset_type === 'native' || p.asset_issuer === usdc.issuer))
        .map(r => [r.path.map(p => p.asset_code ?? 'XLM').join('/'), Number(r.destination_amount)]));
      // Horizon can prune a slower route. Check both direct legs at the actual amounts.
      if (source === lira && !routes.has('XLM')) {
        const first = await horizon.strictSendPaths(lira, '10', [xlm]).call();
        const via = first.records.find(r => !r.path.length);
        if (via) {
          const second = await horizon.strictSendPaths(xlm, via.destination_amount, [usdc]).call();
          const direct = second.records.find(r => !r.path.length);
          if (direct) routes.set('XLM', Number(direct.destination_amount));
        }
      }
      if (routes.has('') && (source !== lira || routes.has('XLM')) && (source !== xlm ||
        (routes.has('TRY') && routes.has('BRL') && routes.get('TRY')! > routes.get('')!))) {
        console.log(source.code, '→ USDC', routes);
        break;
      }
      if (attempt === 5) throw new Error('Missing routes');
      await sleep(2000);
    }
  }
}

setup().catch(error => {
  // Never dump SDK request objects, key material or environment values.
  const codes = error?.response?.data?.extras?.result_codes;
  console.error('Testnet setup failed', codes ?? error?.name, error?.response?.status ?? '',
    /^(Friendbot \d+|Missing routes)$/.test(error?.message) ? error.message : '');
  process.exitCode = 1;
});
