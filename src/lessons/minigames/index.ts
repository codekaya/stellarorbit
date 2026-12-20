import type { Minigame, MinigameId, MinigameResult } from '../../game/types';
import type { GameContext } from './donen-yol';

export type Mount = (el: HTMLElement, game: Minigame, ctx: GameContext) => Promise<MinigameResult>;

// One line per template. Each module exports `mount`.
export const games: Partial<Record<MinigameId, () => Promise<{ mount: Mount }>>> = {
  'donen-yol': () => import('./donen-yol'),
  'rezerv-butce': () => import('./rezerv-butce'),
  'yeter-cogunluk': () => import('./yeter-cogunluk'),
  'gumruk': () => import('./gumruk'),
};
