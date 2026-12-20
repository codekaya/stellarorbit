import {
  Color, Group, Mesh, Raycaster, Vector2, Vector3, type Object3D, type OrthographicCamera,
} from 'three';
import {
  CHAPTERS, FINAL_PALETTE, HOME_PALETTE, LESSON_META, chapterState, lessonState,
} from '../game/chapters';
import type { ChapterId, LessonId, Progress } from '../game/types';
import type { PickTarget } from './api';
import { WANDERER, figure } from './character';
import { calendar, halo, island } from './islands';
import { label, place, type Label } from './labels';
import { centre, locations, projectedBox, stairs } from './layout';
import { Masonry, turn } from './stone';

function entries(chapter: ChapterId | null, progress: Progress) {
  if (chapter) {
    return CHAPTERS[chapter].lessons.map((id,i) => {
      const {title, seed} = LESSON_META[id];
      const state = lessonState(progress,id);
      const data: Label = {
        target: { kind:'lesson', id }, title, state,
        number:i+1, stars:progress.stars[id] ?? 0,
      };
      return { id, data, model:island(CHAPTERS[chapter].palette,seed,state) };
    });
  }
  const ordered = Object.values(CHAPTERS);
  const active = ordered.find(c => chapterState(progress,c.id)==='open');
  const chapters = ordered.map(({id, title, palette, lessons}) => {
    const state = active?.id === id ? 'current' : chapterState(progress,id);
    const stars = lessons.reduce((n,id) => n+(progress.stars[id] ?? 0), 0);
    const data: Label = { target:{kind:'chapter',id}, title, state, stars, max:lessons.length*3 };
    const model = island(palette, LESSON_META[lessons[0]].seed, state, true);
    return { id: id as string, data, model };
  });
  const state = lessonState(progress,'final');
  const data: Label = { target:{kind:'final'}, title:LESSON_META.final.title, state };
  const festival = island(FINAL_PALETTE,LESSON_META.final.seed,state);
  festival.scale.setScalar(1.2);
  return [...chapters, {id:'final', data, model:festival}];
}

export interface Frame { x: number; y: number; zoom: number }

// Where the wanderer stops, and where the lesson's keeper waits, on the
// open middle of every island style.
// Both are spread across the screen so the two figures never stand in line.
function spots(seed: number) {
  const steps = [2,4,6].includes(seed % 7) && seed < 500;
  return {
    keeper: new Vector3(.05,0,.75),
    arrive: steps ? new Vector3(.2,0,-.15) : new Vector3(.75,0,.05),
    gate: new Vector3(1.32,0,1.3),
  };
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
  const wanderer = figure({...WANDERER, roof:palette.roof});
  wanderer.group.position.set(.76,.04,.79);
  if (current >= 0) items[current].model.add(wanderer.group);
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
  let coords: number[][] = [];
  let w = 0, h = 0, portrait = false, short = false;
  let home: Frame = { x:0, y:0, zoom:1 };
  const view: Frame = { ...home };
  let focused = -1;
  let keeper: ReturnType<typeof figure> | undefined;
  let beacon: Mesh | undefined;
  let walk = { at: 0, ...spots(101) };
  const base = camera.position.clone();
  const up = new Vector3(0,1,0).applyQuaternion(camera.quaternion);
  const right = new Vector3(1,0,0).applyQuaternion(camera.quaternion);
  const xy = new Vector3();

  let sizes: { w: number; h: number }[] = [];

  // Class changes and size reads happen together, only when a label can
  // change size (resize, focus, fonts arriving), never on every move frame.
  function measure() {
    labels.forEach((button,i) => {
      // Only keyboard focus opens a compact label: a tap that grew it would move it
      // out from under the finger before the click lands.
      const expanded = current === i || (button === document.activeElement && button.matches(':focus-visible'));
      button.classList.toggle('compact',!!chapter && (portrait || short) && !expanded);
    });
    sizes = [...labels,...(timeline ? [timeline] : [])]
      .map(button => ({ w: button.offsetWidth, h: button.offsetHeight }));
  }

  function positionLabels(remeasure = false) {
    if (focused >= 0 || !points.length) return;
    if (remeasure || !sizes.length) measure();
    points.forEach((point,i) => {
      xy.copy(point).project(camera);
      let x = w*(1+xy.x)/2;
      let y = h*(1-xy.y)/2;
      const button = labels[i];
      const size = sizes[i];
      if (chapter && portrait) {
        const expanded = !button.classList.contains('compact');
        const dir = x < w/2 ? 1 : -1;
        x += dir * (expanded ? 3.02 * camera.zoom + size.w/2 : 3.96 * camera.zoom);
      } else {
        const festival = !chapter && i===4;
        // Upper islands on the desktop zigzag carry their label above the
        // towers, so it never sits on the stairs leaving the island below.
        // On a landscape phone the path is flat and labels alternate sides.
        const above = chapter && (short ? i%2 === 1 : coords[i][1] > 1);
        if (above) y -= 4.35*camera.zoom + size.h/2;
        else y += (festival ? 3.1 : 2.67)*camera.zoom + size.h/2;
        if (festival && timeline) {
          // Short screens put the Timeline tag beside the festival tag.
          if (short || (portrait && h < 720)) {
            x -= sizes[5].w/2 + 4;
            place(timeline,x+size.w/2+sizes[5].w/2+8,y);
          } else place(timeline,x,y+size.h/2+sizes[5].h/2+6);
        }
      }
      const edge = size.w/2+6;
      // Portrait galaxy: each chapter tag keeps to its own half, so the two in a row never meet.
      if (!chapter && portrait && i < 4) {
        x = x < w/2 ? Math.min(x, w/2 - 4 - size.w/2) : Math.max(x, w/2 + 4 + size.w/2);
      }
      place(button,Math.min(w-edge,Math.max(edge,x)),y);
    });
  }

  const refresh = () => positionLabels(true);
  void document.fonts?.ready.then(() => { if (layer.isConnected) refresh(); });
  layer.addEventListener('focusin',refresh);
  layer.addEventListener('focusout',refresh);

  function apply(frame: Frame) {
    Object.assign(view,frame);
    camera.position.copy(base).addScaledVector(right,frame.x).addScaledVector(up,frame.y);
    camera.zoom = frame.zoom;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    positionLabels();
  }

  // The focused island fills the upper part of the screen, leaving the
  // lower part free for the lesson's dialogue panel.
  function closeUp(i: number): Frame {
    if (!coords.length) return home;
    const size = items[i].model.scale.x;
    const zoom = Math.min(w*(portrait ? .7 : .5)/(4.9*size), h*(portrait ? .42 : .6)/(6.6*size));
    const [u,v] = coords[i];
    // Desktop: the island sits left of centre, the dialogue panel on the right.
    const across = portrait ? 0 : (w/2 - w*.36)/zoom;
    return { x:u + across, y:v + .7*size - (h/2 - h*(portrait ? .38 : .47))/zoom, zoom };
  }

  const target = () => focused >= 0 ? closeUp(focused) : home;

  function resize(width: number, height: number) {
    w=width;
    h=height;
    portrait = h > w || w < 720;
    short = !portrait && h < 520;
    layer.classList.toggle('portrait',portrait);
    coords = locations(!chapter,items.length,portrait,short);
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
    camera.position.copy(base);
    camera.updateMatrixWorld();
    const box = projectedBox(group,camera);
    // Keep the viewport centred while reserving header and label space.
    const halfW = Math.max(-box.min.x,box.max.x) + .28;
    const halfH = Math.max(-box.min.y,box.max.y) + .25;
    const pad = chapter ? (portrait ? 0 : 124) : (portrait ? 32 : 82);
    const free = height - Math.min(height*.28,portrait && chapter ? 177 : 195);
    // Portrait galaxy: the Dojo and Settings buttons sit under the lower labels, so
    // the islands are fitted above a strip kept for them.
    const foot = !chapter && portrait ? 72 : 0;
    let zoom = Math.min((width-pad)/(2*halfW),(free-foot)/(2*halfH));
    let pan = -foot/2/zoom;
    if (chapter && !portrait) {
      // Desktop zigzag: labels sit above the upper row and below the lower
      // row, so fit the content band between the header and the bottom edge.
      const header = short ? 84 : 128, above = short ? 50 : 66, below = short ? 54 : 70, foot = short ? 8 : 16;
      const band = height - header - above - below - foot;
      zoom = Math.min((width-pad)/(2*halfW), band/(box.max.y-box.min.y+.3));
      const middle = header + above + band/2;
      pan = (box.max.y+box.min.y)/2 - (height/2-middle)/zoom;
    }
    home = { x:0, y:pan, zoom };
    camera.left=-width/2;
    camera.right=width/2;
    camera.top=height/2;
    camera.bottom=-height/2;
    measure();
    apply(target());
  }

  // Returns the eased step function of a camera move toward the current target.
  function move(from: Frame) {
    return (k: number) => {
      const to = target();
      apply({
        x: from.x + (to.x-from.x)*k,
        y: from.y + (to.y-from.y)*k,
        zoom: from.zoom * (to.zoom/from.zoom)**k,
      });
    };
  }

  function enter() {
    return move({ ...home, zoom: home.zoom*.96 });
  }

  function focus(id: LessonId | 'final') {
    const i = items.findIndex(item => item.id === id);
    if (i < 0) return move({...view});
    const from = {...view};
    focused = i;
    layer.classList.add('focused');
    light?.removeFromParent();
    const model = items[i].model;
    // The rest of the map sinks into the haze, so the lesson island leads.
    const haze = new Color(palette.fog);
    const tint = new Color();
    group.traverse(node => {
      if (!(node instanceof Mesh) || false) return;
      let owner: Object3D = node;
      while (owner.parent && owner.parent !== group) {
        if (owner === wanderer.group) return;
        owner = owner.parent;
      }
      if (owner === model) return;
      const colours = node.geometry.getAttribute('color');
      if (!colours) return;
      for (let j=0; j<colours.count; j++) {
        tint.fromBufferAttribute(colours,j).lerp(haze,.68);
        colours.setXYZ(j,tint.r,tint.g,tint.b);
      }
      colours.needsUpdate = true;
    });
    const npc = LESSON_META[id].npc;
    keeper?.group.removeFromParent();
    keeper = figure({ ...npc, roof: palette.roof });
    walk = { at: performance.now(), ...spots(LESSON_META[id].seed) };
    keeper.group.position.copy(walk.keeper);
    keeper.group.rotation.y = Math.atan2(walk.arrive.x-walk.keeper.x,walk.arrive.z-walk.keeper.z);
    keeper.group.scale.setScalar(1.35);
    // A slowly turning gem over the keeper: the lesson waits here.
    const sign = new Masonry();
    sign.gem('#ffd46b', 0, 0, 0, .09, .16);
    sign.gem('#fff3b0', 0, 0, 0, .13, .04);
    beacon = sign.finish();
    beacon.position.y = 1.05;
    keeper.group.add(beacon);
    wanderer.group.scale.setScalar(1.35);
    model.add(keeper.group);
    model.add(wanderer.group);
    wanderer.group.position.copy(walk.gate);
    return move(from);
  }

  // Hop-step from the island edge to the keeper, over about a second.
  function stroll(now: number, still: boolean) {
    if (focused < 0) return;
    const k = still ? 1 : Math.min(1,Math.max(0,(now - walk.at - 250)/1100));
    const hop = still || k >= 1 ? 0 : Math.abs(Math.sin(k*turn*2.5))*.07;
    wanderer.group.position.lerpVectors(walk.gate,walk.arrive,k).setY(hop);
    wanderer.group.rotation.y = Math.atan2(walk.keeper.x-walk.arrive.x,walk.keeper.z-walk.arrive.z);
    wanderer.body.rotation.z = still || k >= 1 ? 0 : .08*Math.sin(k*turn*2.5);
  }

  function animate(t: number, now: number) {
    if (!points.length) return;
    if (ring) ring.rotation.y = t*turn/38;
    items.forEach(({model},i) => {
      model.position.y = points[i].y + .08*Math.sin(turn*t/(4.7+.3*i)+i);
    });
    if (light) {
      light.rotation.z = t * turn/7;
      light.scale.setScalar(1 + .035*Math.sin(t*2.7));
      light.material.opacity = .76+.2*Math.sin(t*2.7);
    }
    if (t && focused < 0) wanderer.body.rotation.z = .045*Math.sin(2*t);
    if (keeper) keeper.body.rotation.z = .04*Math.sin(1.7*t+1);
    if (beacon) {
      beacon.rotation.y = t*turn/3;
      beacon.position.y = 1.05 + .06*Math.sin(t*2.4);
    }
    stroll(now,!t);
  }

  function hit(x: number, y: number) {
    if (focused >= 0 || !points.length) return;
    const ray = new Raycaster();
    ray.setFromCamera(new Vector2(2*x/w-1,1-2*y/h),camera);
    const first = ray.intersectObjects(group.children,true)[0];
    if (!first) return;
    let node: Object3D = first.object;
    while(node.parent && node.parent !== group) node = node.parent;
    // Picking the mesh also selects its accessible label on touch screens.
    (node.userData.button as HTMLButtonElement | undefined)?.click();
  }

  // Where a celebration bursts from: the focused or current island.
  function origin() {
    const i = focused >= 0 ? focused : Math.max(0,current);
    return items[i].model.position.clone().add(new Vector3(0,1.2,0));
  }

  return { group, layer, resize, animate, hit, enter, focus, origin, palette, ids: items.map(i => i.id) };
}
