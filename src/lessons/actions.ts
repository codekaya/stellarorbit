import { ChainError, type Chain, type TxResult } from '../chain/types';
import type { ChainAction, LessonId, MinigameResult, Progress } from '../game/types';
import type { PlanetId } from '../chain/types';
import { BOARD, LESSON_META } from '../game/chapters';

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
  submitScore: async (chain, _result, p) => {
    const best = fastestBoard(p);
    if (!best) throw new ChainError('contract', 'No board time yet');
    await chain.ensureAccount();
    const tx = await chain.submitScore(best.planet, best.ms);
    p.submitted[best.planet] = Math.min(p.submitted[best.planet] ?? Infinity, best.ms);
    return tx;
  },
};

export function chainAction(name: ChainAction): Action {
  const action = actions[name];
  if (!action) throw new ChainError('network', 'Unknown chain action ' + name);
  return action;
}

/** c1-contracts submits the player's fastest time among the Chapter 1 board lessons. */
export function fastestBoard(p: Progress): { lesson: LessonId; title: string; planet: PlanetId; ms: number } | null {
  let pick: { lesson: LessonId; title: string; planet: PlanetId; ms: number } | null = null;
  for (const [id, planet] of Object.entries(BOARD) as [LessonId, PlanetId][]) {
    const ms = p.bestMs[id];
    if (ms !== undefined && (!pick || ms < pick.ms)) pick = { lesson: id, title: LESSON_META[id].title, planet, ms };
  }
  return pick;
}
