import { ChainError, type Chain, type TxResult } from '../chain/types';
import type { ChainAction, MinigameResult, Progress } from '../game/types';

type Action = (chain: Chain, result: MinigameResult, p: Progress) => Promise<TxResult | void>;

// One line per chain action. Runs in the runner's `chain` step after a win.
export const actions: Partial<Record<ChainAction, Action>> = {
  ensureAccount: async chain => { await chain.ensureAccount(); },
  fundWithFriendbot: async chain => { await chain.ensureAccount(); return chain.fundWithFriendbot(); },
  pathPay: async (chain, result) => {
    const quote = result.choice;
    if (!quote || !('path' in quote)) throw new ChainError('no_path', 'No route was chosen');
    return chain.pathPay(quote);
  },
  createGift: async (chain, _result, p) => {
    await chain.ensureAccount();
    const { link, tx } = await chain.createGift('5');
    p.giftLink = link;
    return tx;
  },
};

export function chainAction(name: ChainAction): Action {
  const action = actions[name];
  if (!action) throw new ChainError('network', 'Unknown chain action ' + name);
  return action;
}
