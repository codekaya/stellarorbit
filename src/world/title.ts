import { DirectionalLight, HemisphereLight, Fog, OrthographicCamera, Scene, WebGLRenderer } from 'three';
import { observatory } from './observatory';
import { HOME_PALETTE as home } from '../game/chapters';
import { turn } from './stone';
import { fitTitle, orbitBounds, pitch } from './framing';
import { sky } from './sky';

export function mountTitle(el: HTMLElement) {
  const renderer = new WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  el.append(renderer.domElement);
  if (import.meta.env.DEV) {
    Object.assign(window, { __soWorldInfo: () => ({ ...renderer.info.render }) });
  }
  const scene = new Scene();
  const camera = new OrthographicCamera(-1,1,1,-1,.1,80);
  const island = observatory();
  const bounds = orbitBounds(island.group);
  const clouds = sky(camera);
  scene.add(camera);
  const sun = new DirectionalLight('#fff0db', 2.4);
  scene.fog = new Fog(home.fog, 26, 53);
  scene.add(island.group, new HemisphereLight('#fff5f1','#efbedd',2.12), sun);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const start = performance.now();

  function render() {
    const t = reduced.matches ? 0 : (performance.now()-start)/1000;
    const angle = turn/8 + t*turn/60;

    camera.position.set(30*Math.sin(angle)*Math.cos(pitch), bounds.centre + 30*Math.sin(pitch),
      30*Math.cos(angle)*Math.cos(pitch));
    camera.lookAt(0,bounds.centre,0);
    sun.position.set(Math.sin(angle-1.23)*6,8,Math.cos(angle-1.23)*6);
    island.animate(t);
    clouds(t);
    renderer.render(scene, camera);
  }

  function resize() {
    const w = el.clientWidth, h = el.clientHeight;
    renderer.setSize(w,h);
    fitTitle(camera, bounds, w, h);
    render();
  }
  new ResizeObserver(resize).observe(el);
  function motion() {
    renderer.setAnimationLoop(reduced.matches ? null : render);
    render();
  }
  reduced.addEventListener('change', motion);
  resize();
  motion();
}
