import { ChainError, type Chain, type TxResult } from '../chain/types';
import type { ChainAction, LessonId, MinigameResult, Progress } from '../game/types';
import type { PlanetId } from '../chain/types';
import { BOARD, LESSON_META } from '../game/chapters';
import { MIN_BOARD_MS } from '../game/progress';

type Action = (chain: Chain, result: MinigameResult, p: Progress) => Promise<TxResult | void>;

// One line per chain action. Runs in the runner's `chain` step after a win.
export const actions: Partial<Record<ChainAction, Action>> = {
  ensureAccount: async chain => { await chain.ensureAccount(); },
  fundWithFriendbot: async chain => { await chain.ensureAccount(); return chain.fundWithFriendbot(); },
  pathPay: async (chain, result) => {
    const quote = result.choice;
    if (!quote || !('path' in quote)) throw new ChainError('no_path', 'No route was chosen');
    const held = await ensureFunded(chain);
    // The bridge pays into the player's own USDC line, so open it when an earlier lesson did not.
    if (!held.includes(quote.to)) {
      const real = (await chain.trustOptions()).find(o => o.isReal && o.code === quote.to);
      if (real) await chain.addTrustline(real);
    }
    try {
      return await chain.pathPay(quote);
    } catch (error) {
      if (!(error instanceof ChainError) || error.kind !== 'no_path') throw error;
      // The quote went stale while the player built the bridge: price the same route again, once.
      const fresh = await chain.quotePaths(quote.from, quote.to, quote.sendAmount);
      return chain.pathPay(fresh.find(q => q.path.join() === quote.path.join()) ?? fresh[0]);
    }
  },
  createGift: async (chain, _result, p) => {
    await ensureFunded(chain);
    const { link, tx } = await chain.createGift('5');
    p.giftLink = link;
    return tx;
  },
  submitScore: async (chain, _result, p) => {
    const best = fastestBoard(p);
    // A direct link can arrive before any board time: no score to send, the proof says so.
    if (!best) { await chain.ensureAccount(); return; }
    await ensureFunded(chain);
    const tx = await chain.submitScore(best.planet, best.ms);
    p.submitted[best.planet] = Math.min(p.submitted[best.planet] ?? Infinity, best.ms);
    return tx;
  },
  addTrustline: async (chain, result) => {
    const choice = result.choice;
    if (!choice || !('issuer' in choice)) throw new ChainError('no_path', 'No asset was cleared');
    // A trustline locks 0.5 XLM; a direct link to this lesson may come before funding.
    await ensureFunded(chain);
    return chain.addTrustline(choice);
  },
};

/**
 * Every paid step needs an account on the ledger with lumens for fees and reserves.
 * A direct link, or a key forgotten in Settings, can reach it with neither. Returns the codes held.
 */
export async function ensureFunded(chain: Chain, min = 10): Promise<string[]> {
  await chain.ensureAccount();
  let held = await chain.balances().catch(() => []);
  const xlm = Number(held.find(b => b.code === 'XLM')?.amount ?? 0);
  if (xlm < min) {
    await chain.fundWithFriendbot();
    held = await chain.balances();
  }
  return held.map(b => b.code);
}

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
    if (ms !== undefined && ms >= MIN_BOARD_MS && (!pick || ms < pick.ms)) pick = { lesson: id, title: LESSON_META[id].title, planet, ms };
  }
  return pick;
}
