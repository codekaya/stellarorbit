import type { PickTarget, World } from './api';
import { fallbackWorld } from './fallback';

function webgl() {
  try {
    const canvas = document.createElement('canvas');
    return !!(canvas.getContext('webgl2') ?? canvas.getContext('webgl'));
  } catch {
    return false;
  }
}

type Replay = (w: World) => Promise<void>;

// Delegates to the three.js world and swaps to the DOM fallback when the
// WebGL context is lost and not restored within 2 s, replaying the last screen.
export async function createWorld(): Promise<World> {
  if (!webgl()) return fallbackWorld();
  const { world } = await import('./renderer');
  const gl = world();
  let active: World = gl;
  let root: HTMLElement | undefined;
  let pick: (target: PickTarget) => void = () => {};
  let motion: Parameters<World['setMotion']>[0] = 'system';
  let paused = false;
  let screen: Replay = w => w.showTitle();
  let focus: Replay | undefined;

  gl.onLost(() => {
    gl.destroy();
    const flat = fallbackWorld();
    active = flat;
    if (root) flat.mount(root);
    flat.onPick(pick);
    flat.setMotion(motion);
    flat.setPaused(paused);
    void screen(flat).then(() => focus?.(flat));
  });

  function remember(replay: Replay, lesson = false) {
    if (lesson) focus = replay;
    else {
      screen = replay;
      focus = undefined;
    }
    return replay(active);
  }

  return {
    mount(el) { root = el; active.mount(el); },
    showTitle: () => remember(w => w.showTitle()),
    showGalaxy: p => remember(w => w.showGalaxy(p)),
    showChapter: (id,p) => remember(w => w.showChapter(id,p)),
    focusLesson: id => remember(w => w.focusLesson(id),true),
    showTimeline: p => remember(w => w.showTimeline(p)),
    showGift: () => remember(w => w.showGift()),
    celebrate: kind => active.celebrate(kind),
    setMotion(m) { motion = m; active.setMotion(m); },
    setPaused(p) { paused = p; active.setPaused(p); },
    onPick(cb) { pick = cb; active.onPick(cb); },
  };
}
