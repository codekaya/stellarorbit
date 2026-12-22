import type { Minigame, MinigameId, MinigameResult } from '../../game/types';
import type { GameContext } from './donen-yol';

export type Mount = (el: HTMLElement, game: Minigame, ctx: GameContext) => Promise<MinigameResult>;

// One line per template. Each module exports `mount`.
export const games: Partial<Record<MinigameId, () => Promise<{ mount: Mount }>>> = {
  'donen-yol': () => import('./donen-yol'),
  'rezerv-butce': () => import('./balloon-game'),
  'kur-koprusu': () => import('./kur-koprusu'),
  'sise-mesaj': () => import('./sise-mesaj'),
  'kontrat-tamiri': () => import('./kontrat-tamiri'),
  'yeter-cogunluk': () => import('./yeter-cogunluk'),
  'gumruk': () => import('./gumruk'),
};
