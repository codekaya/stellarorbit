import {
  CircleGeometry, Color, Group, Mesh, MeshBasicMaterial, Raycaster, Vector2, Vector3,
  type Object3D, type OrthographicCamera,
} from 'three';
import { FINAL_PALETTE } from '../game/chapters';
import type { Progress } from '../game/types';
import type { PickTarget } from './api';
import { contact, figure, WANDERER } from './character';
import { kit, rock } from './islands';
import { label, place } from './labels';
import { centre, projectedBox } from './layout';
import type { Frame } from './maps';
import { Masonry, turn } from './stone';

const p = FINAL_PALETTE;
const cream = '#fff2d6', glow = '#fff3b0';
const MONTHS = ['January','February','March','April','May','June','July','August',
  'September','October','November','December'];
// One colour per quarter, so the year reads as four seasons around the dial.
const SEASONS = ['#3f9c9a', '#ec6f66', '#efb555', '#8a6cc0'];

function islet(month: number, lit: boolean) {
  const b = new Masonry();
  const season = SEASONS[Math.floor((month-1)/3)];
  rock(b, p, [season, '#efb555', '#3f9c9a']);
  b.block(p.accent, 0, 0, 0, 1.5, .02);
  b.block(cream, 0, .02, 0, 1.3, .02);
  b.block(season, 0, .04, 0, .96, 1.5);
  b.vault(p.roof, 0, .04, 0, .5, .9, 1.02, .34, .6);
  b.block(cream, 0, 1.54, 0, 1.14, .14);
  b.block(p.accent, 0, 1.68, 0, 1.06, .07);
  b.drum(p.roof, 0, 1.75, 0, .38, .2, .3, 8);
  if (lit) b.gem(glow, 0, 2.42, 0, .36, .55);
  else b.ball(p.islandShade, 0, 2.1, 0, .16);
  for (const [x,z] of [[-.95,.95],[.95,-.95]]) b.block(season, x, 0, z, .32, .42);
  const mesh = b.finish();
  if (!lit) {
    const haze = new Color(p.fog), tint = new Color();
    const hsl = { h:0, s:0, l:0 };
    const colours = mesh.geometry.getAttribute('color');
    for (let i=0; i<colours.count; i++) {
      tint.fromBufferAttribute(colours,i).getHSL(hsl);
      tint.setHSL(hsl.h,hsl.s*.75,hsl.l).lerp(haze,.32);
      colours.setXYZ(i,tint.r,tint.g,tint.b);
    }
  }
  const group = new Group();
  group.add(mesh);
  group.scale.setScalar(.42);
  return group;
}

// The centre of the dial: an armillary sphere on a round plinth.
function hub() {
  const k = kit(500);
  const b = new Masonry();
  rock(b, p, k);
  b.drum(p.island, 0, 0, 0, 1.25, .16, 1.25, 24);
  b.drum(cream, 0, .16, 0, 1.12, .05, 1.12, 24);
  for (let i=0; i<12; i++) {
    const a = i*turn/12;
    b.block(p.roof, .95*Math.sin(a), .21, .95*Math.cos(a), .07, .02, .2, a);
  }
  b.vault(k[2], 0, .21, 0, .86, 1.15, .86, .44, .7);
  b.vault(k[2], 0, .21, 0, .86, 1.15, .86, .44, .7, turn/4);
  b.block(cream, 0, 1.36, 0, .98, .1);
  b.block(p.accent, 0, 1.46, 0, .92, .06);
  b.drum(p.roof, 0, 1.52, 0, .4, .3, .12, 8);
  b.drum(p.roof, 0, 1.82, 0, .03, .55, .03, 6);
  const sphere = new Masonry();
  sphere.ring(k[1], 0, 0, 0, .78, .045, turn/4 - .4);
  sphere.ring(p.accent, 0, 0, 0, .66, .04, turn/4 + .5, turn/4);
  sphere.ring(k[2], 0, 0, 0, .56, .035, 0);
  sphere.gem(glow, 0, 0, 0, .2, .34);
  const rings = sphere.finish();
  rings.position.y = 2.62;
  const group = new Group();
  group.add(b.finish(), rings);
  return { group, rings };
}

export function timelineView(el: HTMLElement, camera: OrthographicCamera, progress: Progress,
                             pick: (target: PickTarget) => void) {
  const lit = new Set(progress.events.map(id => Number(id.slice(0,2))));
  const group = new Group();
  const layer = document.createElement('div');
  layer.className = 'map-labels timeline-labels';
  const centrepiece = hub();
  group.add(centrepiece.group);
  const wanderer = figure({ ...WANDERER, roof: p.roof });
  wanderer.group.position.set(.95,.21,1.1);
  wanderer.group.rotation.y = .7;
  centrepiece.group.add(wanderer.group);
  const halos: Mesh<CircleGeometry, MeshBasicMaterial>[] = [];
  const disc = new CircleGeometry(.5,32);
  const items = MONTHS.map((name,i) => {
    const month = i+1;
    const on = lit.has(month);
    const model = islet(month,on);
    if (on) {
      const halo = new Mesh(disc, new MeshBasicMaterial({
        color: glow, transparent: true, opacity: .5, depthWrite: false, fog: false,
      }));
      // Behind the gem as seen from the camera, so the glow frames it.
      halo.position.set(0,2.42*.42,0).addScaledVector(new Vector3(0,0,-1).applyQuaternion(camera.quaternion),.9);
      halo.quaternion.copy(camera.quaternion);
      halo.scale.setScalar(1.5);
      model.add(halo);
      halos.push(halo);
      const shadow = contact(.4);
      shadow.position.y = 1.75*.42 + .02;
      model.add(shadow);
    }
    group.add(model);
    const button = label({ target:{kind:'month',month}, title:name.slice(0,3), state: on ? 'lit' : 'dim' }, pick);
    button.setAttribute('aria-label', name + (on ? ', events unlocked' : ', nothing unlocked yet'));
    model.userData.button = button;
    layer.append(button);
    return { model, button, month };
  });
  el.append(layer);
  void document.fonts?.ready.then(() => { if (layer.isConnected) { measure(); positionLabels(); } });
  let stones: Mesh | undefined;
  let points: Vector3[] = [];
  let w = 0, h = 0, portrait = false, short = false;
  let home: Frame = { x:0, y:0, zoom:1 };
  const view: Frame = { ...home };
  const base = camera.position.clone();
  const up = new Vector3(0,1,0).applyQuaternion(camera.quaternion);
  const right = new Vector3(1,0,0).applyQuaternion(camera.quaternion);
  const xy = new Vector3();

  let sizes: { w: number; h: number }[] = [];
  const measure = () => { sizes = items.map(({button}) => ({ w: button.offsetWidth, h: button.offsetHeight })); };

  function positionLabels() {
    if (!points.length) return;
    if (!sizes.length) measure();
    items.forEach(({button},i) => {
      xy.copy(points[i]).project(camera);
      let x = w*(1+xy.x)/2;
      let y = h*(1-xy.y)/2 + 1.02*camera.zoom + sizes[i].h/2;
      const side = Math.sin(items[i].month*turn/12);
      if (short && Math.abs(side) > .7) {
        // Landscape phone: the side months carry their tag outward.
        x += Math.sign(side)*(.85*camera.zoom + sizes[i].w/2);
        y = h*(1-xy.y)/2;
      }
      const edge = sizes[i].w/2+6;
      place(button,Math.min(w-edge,Math.max(edge,x)),y);
    });
  }

  function apply(frame: Frame) {
    Object.assign(view,frame);
    camera.position.copy(base).addScaledVector(right,frame.x).addScaledVector(up,frame.y);
    camera.zoom = frame.zoom;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    positionLabels();
  }

  function resize(width: number, height: number) {
    w = width;
    h = height;
    portrait = h > w || w < 720;
    short = !portrait && h < 520;
    layer.classList.toggle('portrait',portrait);
    // Months sit where the hours sit on a clock face: December at the top.
    const rx = portrait ? 4.5 : short ? 9.6 : 7.4, ry = portrait ? 7.9 : short ? 4.4 : 5.3;
    points = items.map(({month}) => centre(camera, rx*Math.sin(month*turn/12), ry*Math.cos(month*turn/12)));
    items.forEach(({model},i) => model.position.copy(points[i]));
    centrepiece.group.position.copy(centre(camera,0,portrait ? -.4 : -.7));
    if (stones) {
      group.remove(stones);
      stones.geometry.dispose();
    }
    // Floating stepping stones from month to month.
    const b = new Masonry();
    points.forEach((a,i) => {
      const next = points[(i+1)%points.length];
      for (const t of [.3,.5,.7]) {
        const s = a.clone().lerp(next,t);
        b.block(i%2 ? p.stripes[1] : p.stripes[0], s.x, s.y-.35, s.z, .24, .1, .24, turn/8);
        b.block(p.islandShade, s.x, s.y-.45, s.z, .16, .1, .16, turn/8);
      }
    });
    stones = b.finish();
    group.add(stones);
    camera.position.copy(base);
    camera.updateMatrixWorld();
    const box = projectedBox(group,camera);
    const header = portrait ? 112 : short ? 84 : 128, below = short ? 40 : 52, foot = short ? 8 : 16;
    const band = height - header - below - foot;
    const zoom = Math.min((width-(portrait ? 20 : 80))/(box.max.x-box.min.x), band/(box.max.y-box.min.y));
    const middle = header + band/2;
    home = {
      x: (box.max.x+box.min.x)/2,
      y: (box.max.y+box.min.y)/2 - (height/2-middle)/zoom,
      zoom,
    };
    camera.left = -width/2;
    camera.right = width/2;
    camera.top = height/2;
    camera.bottom = -height/2;
    measure();
    apply(home);
  }

  function enter() {
    const from = { ...home, zoom: home.zoom*.96 };
    return (k: number) => apply({ ...home, zoom: from.zoom*(home.zoom/from.zoom)**k });
  }

  function animate(t: number) {
    if (!points.length) return;
    centrepiece.rings.rotation.y = t*turn/24;
    centrepiece.group.position.y = points.length ? centre(camera,0,portrait ? -.4 : -.7).y + .06*Math.sin(t*turn/6) : 0;
    items.forEach(({model},i) => {
      model.position.y = points[i].y + .07*Math.sin(turn*t/(4.2+.25*i)+i);
    });
    for (const [i,halo] of halos.entries()) {
      halo.material.opacity = .42 + .14*Math.sin(t*2.2 + i);
    }
    if (t) wanderer.body.rotation.z = .045*Math.sin(2*t);
  }

  function hit(x: number, y: number) {
    if (!points.length) return;
    const ray = new Raycaster();
    ray.setFromCamera(new Vector2(2*x/w-1,1-2*y/h),camera);
    const first = ray.intersectObjects(items.map(i => i.model),true)[0];
    if (!first) return;
    let node: Object3D = first.object;
    while (node.parent && node.parent !== group) node = node.parent;
    (node.userData.button as HTMLButtonElement | undefined)?.click();
  }

  const origin = () => centrepiece.group.position.clone().add(new Vector3(0,2.6,0));

  return { group, layer, resize, animate, hit, enter, origin, palette: p };
}
