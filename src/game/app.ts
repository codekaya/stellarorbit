import type { Chain, PlanetId } from '../chain/types';
import type { Sfx } from '../audio/sfx';
import type { Progress } from './progress';
import type { Starfield } from '../ui/starfield';

export type Route =
  | { name: 'title' }
  | { name: 'avatar'; next?: Route }
  | { name: 'map'; chapter?: 1 | 2 }
  | { name: 'planet'; id: PlanetId }
  | { name: 'dojo' }
  | { name: 'year' }
  | { name: 'milestone'; id: string }
  | { name: 'gift'; fragment: string };

export interface App {
  chain: Chain;
  chainName: 'mock' | 'testnet';
  sfx: Sfx;
  sky: Starfield;
  progress: Progress;
  save(): void;
  go(route: Route): void;
  toast(msg: string): void;
  /** top-right controls (mute, settings) for screens' top bars */
  controls(): HTMLElement;
}

/** A screen mounts into a root element and returns a cleanup. */
export type Screen<P = Record<string, never>> = (app: App, root: HTMLElement, params: P) => (() => void) | void;
