import {
  DirectionalLight, HemisphereLight, Fog, Group, Mesh, OrthographicCamera, Scene, Vector3, WebGLRenderer,
  type Object3D,
} from 'three';
import type { ChapterId, LessonId, Progress } from '../game/types';
import { CHAPTERS, HOME_PALETTE, LESSON_META, type Palette } from '../game/chapters';
import type { PickTarget, World } from './api';
import { observatory } from './observatory';
import { turn } from './stone';
import { fitTitle, orbitBounds, pitch } from './framing';
import { sky } from './sky';
import { mapView } from './maps';
import { timelineView } from './timeline';
import { burst, parcel } from './effects';
import './maps.css';

function dispose(root: Object3D) {
  root.traverse(child => {
    if (!(child instanceof Mesh)) return;
    child.geometry.dispose();
    for (const m of [child.material].flat()) {
      m.map?.dispose();
      m.dispose();
    }
  });
}

interface View {
  group: Group;
  layer?: HTMLElement;
  palette: Palette;
  resize(w: number, h: number): void;
  animate(t: number, now: number): void;
  hit?(x: number, y: number): void;
  enter?(): (k: number) => void;
  focus?(id: LessonId): (k: number) => void;
  origin(): Vector3;
  ids?: string[];
}

type Kind = 'title' | 'gift' | 'galaxy' | 'chapter' | 'timeline';

// A progress where every lesson before `id` is done, for a lesson opened
// directly (a reload on #/lesson/<id>) before any map was shown.
export function progressFor(id: LessonId): Progress {
  const stars: Progress['stars'] = {};
  const chapter = LESSON_META[id].chapter;
  for (const c of Object.values(CHAPTERS)) {
    for (const lesson of c.lessons) {
      if (chapter === 'final' || (c.id === 'ch1' && chapter !== 'ch1')) stars[lesson] = 1;
      else if (c.id === chapter && c.lessons.indexOf(lesson) < c.lessons.indexOf(id)) stars[lesson] = 1;
    }
  }
  return {
    v:2, stars, bestMs:{}, submitted:{}, txs:{}, events:[], read:[], resume:null,
    view:{screen:'lesson',id}, muted:false, motion:'system',
  };
}

export interface GlWorld extends World { onLost(cb: () => void): void; destroy(): void }

export function world(): GlWorld {
  const renderer = new WebGLRenderer({ antialias:true, alpha:true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio,2));
  const system = matchMedia('(prefers-reduced-motion: reduce)');
  let mode: Progress['motion'] = 'system';
  let paused = false;
  let el: HTMLElement;
  let onPick: (target: PickTarget) => void = () => {};
  let lost: () => void = () => {};
  let scene: Scene | undefined;
  let camera: OrthographicCamera | undefined;
  let view: View | undefined;
  let kind: Kind | undefined;
  let chapter: ChapterId | null = null;
  let progress: Progress | undefined;
  let clouds: (t: number) => void = () => {};
  let start = 0;
  let size = { w:0, h:0 };
  let stale = false;
  let move: { apply: (k: number) => void; at: number; ms: number; done: () => void } | undefined;
  const effects: { step: (age: number, still: boolean) => boolean; mesh: Mesh; at: number }[] = [];
  let builds = 0;
  if (import.meta.env.DEV) {
    Object.assign(window,{ __soWorldInfo: () => ({
      ...renderer.info.render, view: kind, scene: el?.dataset.scene, focus: el?.dataset.focus, builds,
    }) });
  }

  const reduced = () => mode === 'reduce' || (mode === 'system' && system.matches);
  const idle = () => paused || document.hidden;

  function settle() {
    const done = move;
    move = undefined;
    if (done) {
      done.apply(1);
      done.done();
    }
  }

  function draw() {
    if (!scene || !camera || !view || idle()) return;
    if (stale) resize();
    const now = performance.now();
    if (move) {
      const k = Math.min(1,(now-move.at)/move.ms);
      if (k >= 1) settle();
      else move.apply(k < .5 ? 4*k**3 : 1-4*(1-k)**3);
    }
    const still = reduced();
    const t = still ? 0 : (now-start)/1000;
    view.animate(t,now);
    clouds(t);
    for (let i=effects.length-1; i>=0; i--) {
      const fx = effects[i];
      if (!fx.step((now-fx.at)/1000,still)) {
        scene.remove(fx.mesh);
        dispose(fx.mesh);
        effects.splice(i,1);
      }
    }
    renderer.render(scene,camera);
    if (!move && !effects.length && still) renderer.setAnimationLoop(null);
  }

  function schedule() {
    if (move && (idle() || reduced())) {
      // Finish the move on screen too, so a paused world never keeps a
      // half-way frame while its labels already sit at the end.
      settle();
      if (scene && camera && !document.hidden) renderer.render(scene,camera);
    }
    const running = !idle() && (!reduced() || effects.length > 0);
    renderer.setAnimationLoop(running ? draw : null);
    draw();
  }

  // While paused the last frame stays on screen: a resize would clear the
  // drawing buffer, so it waits until the world draws again.
  function resize() {
    if (!view || !el) return;
    const w=el.clientWidth, h=el.clientHeight;
    if (!w || !h) return;
    if (idle()) {
      stale = w !== size.w || h !== size.h || stale;
      return;
    }
    stale = false;
    if (w === size.w && h === size.h && renderer.domElement.width) return;
    size = { w, h };
    renderer.setSize(w,h);
    view.resize(w,h);
  }

  function animateTo(apply: (k: number) => void, ms = 1000) {
    settle();
    return new Promise<void>(resolve => {
      if (idle() || reduced()) {
        apply(1);
        resolve();
        draw();
        return;
      }
      move = { apply, at: performance.now(), ms, done: resolve };
      setTimeout(() => { if (move?.done === resolve) { settle(); draw(); } }, ms + 400);
      schedule();
    });
  }

  function hero(gift: boolean, cam: OrthographicCamera, sun: DirectionalLight): View {
    const model = observatory();
    const bounds = orbitBounds(model.group);
    const drop = gift ? parcel() : undefined;
    const landing = new Vector3(2.5,.05,1.45);
    if (drop) {
      drop.box.scale.setScalar(1.7);
      drop.box.position.copy(landing);
      drop.canopy.position.copy(landing);
      model.group.add(drop.box,drop.canopy);
    }
    function aim(angle: number) {
      cam.position.set(30*Math.sin(angle)*Math.cos(pitch), bounds.centre+30*Math.sin(pitch),
        30*Math.cos(angle)*Math.cos(pitch));
      cam.lookAt(0,bounds.centre,0);
      sun.position.set(Math.sin(angle-1.23)*6,8,Math.cos(angle-1.23)*6);
    }
    aim(turn/8);
    function place(k: number) {
      if (!drop) return;
      const y = 4.2*(1-k);
      drop.box.position.set(landing.x + .25*Math.sin(k*turn*1.5)*(1-k), landing.y + y, landing.z);
      drop.canopy.position.copy(drop.box.position);
      drop.canopy.scale.setScalar(1.7*Math.max(.001,1-Math.max(0,k-.85)/.15));
    }
    place(gift ? 0 : 1);
    return {
      group: model.group,
      palette: HOME_PALETTE,
      resize: (w,h) => fitTitle(cam,bounds,w,h),
      animate(t) {
        // The gift scene holds the wanderer facing the camera.
        aim(turn/8 + (gift ? .12*Math.sin(t*turn/40) : t*turn/60));
        model.animate(t);
      },
      enter: drop ? () => place : undefined,
      origin: () => landing.clone().add(new Vector3(0,.8,0)),
    };
  }

  function build(next: Kind, id: ChapterId | null, data?: Progress) {
    builds++;
    settle();
    for (const fx of effects.splice(0)) dispose(fx.mesh);
    if (scene) dispose(scene);
    view?.layer?.remove();
    kind = next;
    chapter = id;
    if (data) progress = data;
    el.dataset.view = next === 'title' || next === 'gift' ? 'title' : 'map';
    el.dataset.scene = next === 'timeline' ? 'final' : id ?? 'home';
    delete el.dataset.focus;
    const stage = new Scene();
    const cam = new OrthographicCamera(-1,1,1,-1,.1,80);
    clouds = sky(cam,next === 'title' || next === 'gift');
    const sun = new DirectionalLight('#fff0db',2.4);
    stage.add(cam,sun,new HemisphereLight('#fff5f1','#efbedd',2.12));
    cam.position.set(30*Math.sin(turn/8)*Math.cos(pitch), 30*Math.sin(pitch), 30*Math.cos(turn/8)*Math.cos(pitch));
    cam.lookAt(0,0,0);
    sun.position.set(Math.sin(turn/8-1.23)*6,8,Math.cos(turn/8-1.23)*6);
    cam.updateMatrixWorld();
    const pick = (target: PickTarget) => onPick(target);
    if (next === 'title' || next === 'gift') view = hero(next === 'gift',cam,sun);
    else if (next === 'timeline') view = timelineView(el,cam,data!,pick);
    else view = mapView(el,cam,id,data!,pick);
    const map = next === 'galaxy' || next === 'chapter' || next === 'timeline';
    stage.fog = new Fog(view.palette.fog, map ? 39 : 26, map ? 61 : 53);
    stage.add(view.group);
    scene = stage;
    camera = cam;
    start = performance.now();
    size = { w:0, h:0 };
    stale = true;
    if (!idle()) resize();
    view.enter?.()(0);
  }

  function show(next: Kind, id: ChapterId | null, data?: Progress) {
    build(next,id,data);
    const enter = view!.enter?.();
    if (!enter) {
      schedule();
      return Promise.resolve();
    }
    const done = animateTo(enter, next === 'gift' ? 1150 : 1000);
    schedule();
    return done;
  }

  return {
    mount(root) {
      el = root;
      el.append(renderer.domElement);
      renderer.domElement.addEventListener('click', event => {
        view?.hit?.(event.offsetX,event.offsetY);
      });
      let timer: ReturnType<typeof setTimeout> | undefined;
      renderer.domElement.addEventListener('webglcontextlost', event => {
        event.preventDefault();
        timer = setTimeout(() => lost(),2000);
      });
      renderer.domElement.addEventListener('webglcontextrestored', () => {
        clearTimeout(timer);
        size = { w:0, h:0 };
        stale = true;
        schedule();
      });
      system.addEventListener('change',schedule);
      document.addEventListener('visibilitychange',schedule);
      new ResizeObserver(() => { resize(); draw(); }).observe(el);
    },
    showTitle: () => show('title',null),
    showGift: () => show('gift',null),
    showGalaxy: data => show('galaxy',null,data),
    showChapter: (id,data) => show('chapter',id,data),
    showTimeline: data => show('timeline',null,data),
    focusLesson(id) {
      const meta = LESSON_META[id];
      const owner = meta.chapter === 'final' ? null : meta.chapter;
      // A scene already focused on another lesson has the others fogged: build it again.
      const ready = !el.dataset.focus && (owner ? kind === 'chapter' && chapter === owner : kind === 'galaxy');
      if (!ready || !view?.ids?.includes(id)) {
        const known = progress;
        build(owner ? 'chapter' : 'galaxy',owner,known ?? progressFor(id));
        progress = known;   // the stand-in progress is only for this scene, never kept
      }
      el.dataset.focus = id;
      const step = view!.focus!(id);
      const done = animateTo(step,1100);
      schedule();
      return done;
    },
    celebrate(type) {
      if (!scene || !view || !camera) return;
      const fx = burst(type,view.origin(),Math.max(.6,140/camera.zoom));
      scene.add(fx.mesh);
      effects.push({ ...fx, at: performance.now() });
      schedule();
    },
    setMotion(value) { mode=value; schedule(); },
    setPaused(value) { paused=value; schedule(); },
    onPick(callback) { onPick=callback; },
    onLost(callback) { lost=callback; },
    destroy() {
      settle();
      renderer.setAnimationLoop(null);
      view?.layer?.remove();
      if (scene) dispose(scene);
      renderer.domElement.remove();
      renderer.dispose();
      scene = undefined;
    },
  };
}
