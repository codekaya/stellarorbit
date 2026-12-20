import type { World } from './api';

export type MapWorld = Pick<World,'mount'|'showTitle'|'showChapter'|'showGalaxy'|'setMotion'|'setPaused'|'onPick'>;

export async function createWorld(): Promise<MapWorld> {
  const { world } = await import('./renderer');
  return world();
}
