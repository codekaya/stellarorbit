import {
  Group, Raycaster, Vector2, Vector3, type OrthographicCamera,
} from 'three';
import {
  CHAPTERS, FINAL_PALETTE, HOME_PALETTE, LESSON_META, chapterState, lessonState,
} from '../game/chapters';
import type { ChapterId, Progress } from '../game/types';
import type { PickTarget } from './api';
import { calendar, halo, island } from './islands';
import { label, place, type Label } from './labels';
import { centre, locations, projectedBox, stairs } from './layout';
import { turn } from './stone';

function entries(chapter: ChapterId | null, progress: Progress) {
  if (chapter) {
    return CHAPTERS[chapter].lessons.map((id,i) => {
      const {title, seed} = LESSON_META[id];
      const state = lessonState(progress,id);
      const data: Label = {
        target: { kind:'lesson', id }, title, state,
        number:i+1, stars:progress.stars[id] ?? 0,
      };
      return { data, model:island(CHAPTERS[chapter].palette,seed,state) };
    });
  }
  const ordered = Object.values(CHAPTERS);
  const active = ordered.find(c => chapterState(progress,c.id)==='open');
  const chapters = ordered.map(({id, title, palette, lessons}) => {
    const state = active?.id === id ? 'current' : chapterState(progress,id);
    const stars = lessons.reduce((n,id) => n+(progress.stars[id] ?? 0), 0);
    const data: Label = { target:{kind:'chapter',id}, title, state, stars, max:lessons.length*3 };
    const model = island(palette, LESSON_META[lessons[0]].seed, state, true);
    return { data, model };
  });
  const state = lessonState(progress,'final');
  const data: Label = { target:{kind:'final'}, title:LESSON_META.final.title, state };
  const festival = island(FINAL_PALETTE,LESSON_META.final.seed,state);
  festival.scale.setScalar(1.2);
  return [...chapters, {data, model:festival}];
}

export function mapView(el: HTMLElement, camera: OrthographicCamera, chapter: ChapterId | null,
                        progress: Progress, pick: (target: PickTarget) => void) {
  const items = entries(chapter,progress);
  const palette = chapter ? CHAPTERS[chapter].palette : HOME_PALETTE;
  const group = new Group();
  const layer = document.createElement('div');
  layer.className = 'map-labels';
  const labels = items.map(({data,model}) => {
    group.add(model);
    const button = label(data,pick);
    layer.append(button);
    model.userData.button = button;
    return button;
  });
  const current = items.findIndex(({data}) => data.state === 'current');
  const light = current >= 0 ? halo() : null;
  if (light) items[current].model.add(light);
  const ring = !chapter ? calendar(FINAL_PALETTE, progress.events.map(id => Number(id.slice(0,2)))) : null;
  const timeline = !chapter ? label({target:{kind:'timeline'},title:'2026 Timeline',state:''},pick) : null;
  if (ring && timeline) {
    ring.userData.button = timeline;
    group.add(ring);
    layer.append(timeline);
  }
  el.append(layer);
  let bridges: ReturnType<typeof stairs> | undefined;
  let points: Vector3[] = [];
  let w = 0, h = 0, portrait = false;
  let zoom = 1;
  const xy = new Vector3();

  function positionLabels() {
    points.forEach((point,i) => {
      xy.copy(point).project(camera);
      let x = w*(1+xy.x)/2;
      let y = h*(1-xy.y)/2;
      const button = labels[i];
      if (!portrait) button.classList.remove('compact');
      if (chapter && portrait) {
        const expanded = current === i || button === document.activeElement;
        button.classList.toggle('compact',!expanded);
        const dir = x < w/2 ? 1 : -1;
        x += dir * (expanded ? 3.02 * camera.zoom + button.offsetWidth/2 : 3.96 * camera.zoom);
      } else {
        const festival = !chapter && i===4;
        y += (festival ? 3.1 : 2.67)*camera.zoom + button.offsetHeight/2;
        if (festival && timeline) place(timeline,w/2,y+button.offsetHeight+6);
      }
      const edge = button.offsetWidth/2+6;
      place(button,Math.min(w-edge,Math.max(edge,x)),y);
    });
  }

  layer.addEventListener('focusin',positionLabels);
  layer.addEventListener('focusout',positionLabels);

  function resize(width: number, height: number) {
    w=width;
    h=height;
    portrait = h > w || w < 720;
    layer.classList.toggle('portrait',portrait);
    const coords = locations(!chapter,items.length,portrait);
    points = coords.map(([x,y]) => centre(camera,x,y));
    items.forEach(({model},i) => model.position.copy(points[i]));
    if (ring) ring.position.copy(points[4]);
    if (bridges) {
      group.remove(bridges);
      bridges.geometry.dispose();
      bridges.material.dispose();
    }
    if (chapter) {
      bridges = stairs(points,palette);
      group.add(bridges);
    }
    const box = projectedBox(group,camera);
    // Keep the viewport centred while reserving header and label space.
    const halfW = Math.max(-box.min.x,box.max.x) + .28;
    const halfH = Math.max(-box.min.y,box.max.y) + .25;
    const pad = chapter ? (portrait ? 0 : 124) : (portrait ? 32 : 82);
    const free = height - Math.min(height*.28,portrait && chapter ? 177 : 195);
    zoom = Math.min((width-pad)/(2*halfW),free/(2*halfH));
    camera.left=-width/2;
    camera.right=width/2;
    camera.top=height/2;
    camera.bottom=-height/2;
    enter(1);
  }

  function enter(fraction: number) {
    camera.zoom = zoom*(.96 + .04*fraction);
    camera.updateProjectionMatrix();
    positionLabels();
  }

  function animate(t: number) {
    if (ring) ring.rotation.y = t*turn/38;
    items.forEach(({model},i) => {
      model.position.y = points[i].y + .08*Math.sin(turn*t/(4.7+.3*i)+i);
    });
    if (light) {
      light.rotation.z = t * turn/7;
      light.scale.setScalar(1 + .035*Math.sin(t*2.7));
      light.material.opacity = .76+.2*Math.sin(t*2.7);
    }
  }

  function hit(x: number, y: number) {
    const ray = new Raycaster();
    ray.setFromCamera(new Vector2(2*x/w-1,1-2*y/h),camera);
    const first = ray.intersectObjects(group.children,true)[0];
    if (!first) return;
    let node = first.object;
    while(node.parent && node.parent !== group) node = node.parent;
    // Picking the mesh also selects its accessible label on touch screens.
    node.userData.button?.click();
  }
  return { group, layer, resize, animate, hit, enter, palette };
}
