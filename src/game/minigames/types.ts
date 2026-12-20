import type { App } from '../app';
import type { GameCanvas } from '../canvas';
import type { PlanetDef } from '../planets';
import type { TxRunner } from '../tx';

export interface MiniCtx {
  app: App;
  stage: HTMLElement;
  gc: GameCanvas;
  tx: TxRunner;
  def: PlanetDef;
  reduced: boolean;
  e2e: boolean;
  setGoal(text: string): void;
  /** starts the visible timer (at GO) */
  startClock(): void;
  /** stops the timer, returns elapsed ms (player's time) */
  stopClock(): number;
  setTxHash(hash: string | null): void;
}

export interface MiniResult {
  ms: number;
  skill: boolean;
  txUrl: string | null;
  giftLink?: string;
}

export interface MiniGame {
  done: Promise<MiniResult>;
  destroy(): void;
}

export type MiniFactory = (ctx: MiniCtx) => MiniGame;

declare global {
  interface Window { __soWin?: () => void }
}
