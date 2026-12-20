import {
  DirectionalLight, HemisphereLight, Fog, Mesh, OrthographicCamera, Scene, WebGLRenderer,
} from 'three';
import type { ChapterId, Progress } from '../game/types';
import { HOME_PALETTE } from '../game/chapters';
import type { PickTarget } from './api';
import type { MapWorld } from './index';
import { observatory } from './observatory';
import { turn } from './stone';
import { fitTitle, orbitBounds, pitch } from './framing';
import { sky } from './sky';
import { mapView } from './maps';
import './maps.css';

function dispose(scene: Scene) {
  scene.traverse(child => {
    if (!(child instanceof Mesh)) return;
    child.geometry.dispose();
    child.material.map?.dispose();
    child.material.dispose();
  });
}

export function world(): MapWorld {
  const renderer = new WebGLRenderer({ antialias:true, alpha:true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio,2));
  if (import.meta.env.DEV) {
    Object.assign(window,{ __soWorldInfo: () => ({...renderer.info.render}) });
  }
  const system = matchMedia('(prefers-reduced-motion: reduce)');
  let mode: Progress['motion'] = 'system';
  let paused = false;
  let el: HTMLElement;
  let onPick: (target: PickTarget) => void = () => {};
  let scene: Scene | undefined;
  let map: ReturnType<typeof mapView> | undefined;
  let frame: (t: number, amount: number) => void;
  let fit: (w: number,h: number) => void;
  let start = 0;
  let finish: (() => void) | undefined;

  const reduced = () => mode === 'reduce' || (mode === 'system' && system.matches);

  function draw() {
    if (!scene || paused || document.hidden) return;
    const t = (performance.now()-start)/1000;
    const k = finish ? Math.min(1,t) : 1;
    frame(reduced() ? 0 : t, k < .5 ? 4*k**3 : 1-4*(1-k)**3);
  }

  function settle() {
    finish?.();
    finish = undefined;
  }

  function schedule() {
    const idle = paused || document.hidden || reduced();
    if (idle && finish) {
      settle();
      map?.enter(1);
    }
    renderer.setAnimationLoop(idle ? null : draw);
    draw();
  }

  function resize() {
    if (!scene) return;
    const w=el.clientWidth, h=el.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w,h);
    fit(w,h);
    draw();
  }

  function show(chapter: ChapterId | null, progress?: Progress) {
    settle();
    if (scene) dispose(scene);
    map?.layer.remove();
    el.dataset.view = progress ? 'map' : 'title';
    el.dataset.scene = chapter ?? 'home';
    const stage = new Scene();
    scene = stage;
    const camera = new OrthographicCamera(-1,1,1,-1,.1,80);
    const clouds = sky(camera,!progress);
    const sun = new DirectionalLight('#fff0db',2.4);
    stage.add(camera,sun,new HemisphereLight('#fff5f1','#efbedd',2.12));
    function aim(angle: number, y: number) {
      camera.position.set(30*Math.sin(angle)*Math.cos(pitch), y+30*Math.sin(pitch),
        30*Math.cos(angle)*Math.cos(pitch));
      camera.lookAt(0,y,0);
      sun.position.set(Math.sin(angle-1.23)*6,8,Math.cos(angle-1.23)*6);
    }
    aim(turn/8,0);
    map = progress ? mapView(el,camera,chapter,progress,target => onPick(target)) : undefined;
    const hero = map ? undefined : observatory();
    const bounds = hero && orbitBounds(hero.group);
    stage.fog = new Fog(map?.palette.fog ?? HOME_PALETTE.fog, map ? 39 : 26, map ? 61 : 53);
    if (hero) stage.add(hero.group);
    if (map) stage.add(map.group);
    fit = (w,h) => {
      if (bounds) fitTitle(camera,bounds,w,h);
      else map?.resize(w,h);
    };
    frame = (t,k) => {
      if (bounds && hero) {
        aim(turn/8 + t*turn/60,bounds.centre);
        hero.animate(t);
      }
      if (finish) map?.enter(k);
      map?.animate(t);
      clouds(t);
      renderer.render(stage,camera);
    };
    start = performance.now();
    const transition = new Promise<void>(resolve => {
      if (map && !paused && !reduced() && !document.hidden) {
        const timer = setTimeout(() => { settle(); map?.enter(1); draw(); },1000);
        finish = () => { clearTimeout(timer); resolve(); };
      } else resolve();
    });
    resize();
    schedule();
    return transition;
  }

  return {
    mount(root) {
      el = root;
      el.append(renderer.domElement);
      renderer.domElement.addEventListener('click', event => {
        map?.hit(event.offsetX,event.offsetY);
      });
      system.addEventListener('change',schedule);
      document.addEventListener('visibilitychange',schedule);
      new ResizeObserver(resize).observe(el);
    },
    showTitle: () => show(null),
    showGalaxy: progress => show(null,progress),
    showChapter: (id,progress) => show(id,progress),
    setMotion(value) { mode=value; schedule(); },
    setPaused(value) { paused=value; schedule(); },
    onPick(callback) { onPick=callback; },
  };
}
