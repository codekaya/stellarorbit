import { Networks } from '@stellar/stellar-sdk';

export const networkPassphrase = Networks.TESTNET;
export const horizonUrl = 'https://horizon-testnet.stellar.org';
export const rpcUrl = 'https://soroban-testnet.stellar.org';
export const contractId = 'CCZ36GXBG5HVVZ7ZWAP55MAQJDVQQW5PVCDXLSUPI5NDBWCLG7H4ANKT';

// First entry is the game's issuer. All four issue distinct testnet assets named USDC.
export const issuers = [
  { issuer: 'GBLMAGZTKIMMQBXUWJZSQO2WOCGVA2QHHPEOPYHCI4SODE37EPXLGPND', homeDomain: 'stellarorbit.github.io' },
  { issuer: 'GCT4S73GXO7P6NEK7IVXON5NYD24JFF23ACHTAGKFK6J7ONQAX554BEW', homeDomain: 'stellarorbit-github.io' },
  { issuer: 'GD7GZE76HKTDMTMMHVNSVBISK4JSVLTIOIEVAOWCMODQUJYEGEPTFG35', homeDomain: 'stellar0rbit.github.io' },
  { issuer: 'GCKTCA5PP26XXPLDSYCNGO6HLU5ZCN4XDSJJBLVRPLXYJYAV5MP7YMWW', homeDomain: 'free-usdc-airdrop.xyz' },
];
