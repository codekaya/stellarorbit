import { ChainError, type Chain, type TxResult } from '../chain/types';
import type { ChainAction, MinigameResult } from '../game/types';

type Action = (chain: Chain, result: MinigameResult) => Promise<TxResult | void>;

// One line per chain action. Runs in the runner's `chain` step after a win.
export const actions: Partial<Record<ChainAction, Action>> = {
  ensureAccount: async chain => { await chain.ensureAccount(); },
  fundWithFriendbot: async chain => { await chain.ensureAccount(); return chain.fundWithFriendbot(); },
};

export function chainAction(name: ChainAction): Action {
  const action = actions[name];
  if (!action) throw new ChainError('network', 'Unknown chain action ' + name);
  return action;
}
