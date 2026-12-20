import { ChainError, type Chain, type TxResult } from '../chain/types';
import type { ChainAction, MinigameResult } from '../game/types';

type Action = (chain: Chain, result: MinigameResult) => Promise<TxResult | void>;

// One line per chain action. Runs in the runner's `chain` step after a win.
export const actions: Partial<Record<ChainAction, Action>> = {
  ensureAccount: async chain => { await chain.ensureAccount(); },
  fundWithFriendbot: async chain => { await chain.ensureAccount(); return chain.fundWithFriendbot(); },
  addTrustline: async (chain, result) => {
    const choice = result.choice;
    if (!choice || !('issuer' in choice)) throw new ChainError('no_path', 'No asset was cleared');
    await chain.ensureAccount();
    // A trustline locks 0.5 XLM; a direct link to this lesson may come before funding.
    const xlm = Number((await chain.balances()).find(b => b.code === 'XLM')?.amount ?? 0);
    if (xlm < 2) await chain.fundWithFriendbot();
    return chain.addTrustline(choice);
  },
};

export function chainAction(name: ChainAction): Action {
  const action = actions[name];
  if (!action) throw new ChainError('network', 'Unknown chain action ' + name);
  return action;
}
