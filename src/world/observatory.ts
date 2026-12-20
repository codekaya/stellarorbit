import {
  BoxGeometry, CanvasTexture, CylinderGeometry, DoubleSide, Group, Mesh,
  MeshBasicMaterial, PlaneGeometry,
} from 'three';
import { Masonry, turn } from './stone';
import { HOME_PALETTE as home } from '../game/chapters';

const gold = '#edb657', white = '#fff0d6', coral = '#ed7369';
const mint = '#81c7bb', jade = '#469699', peacock = '#316678';
const { roof, accent, island, islandShade, stripes } = home;

function foundation(b: Masonry) {
  let level = 0, width = 6.4;
  function course(c: string, bottom: number, h: number) {
    // The bevel must fall more steeply than the sight line from the camera.
    const stone = new CylinderGeometry(width / Math.SQRT2, bottom / Math.SQRT2, h, 4)
      .rotateY(turn / 8);
    b.add(stone, c, 0, level - h/2, 0);
    level -= h;
    width = bottom;
  }
  course(stripes[0], 6.4, .26);
  course(stripes[1], 6.36, .22);
  course(stripes[2], 6.28, .18);
  course(mint, 6, .5);
  course(jade, 5.86, .22);
  course(gold, 5.7, .19);
  course(coral, 5.27, .44);
  course(peacock, 4.87, .39);
  course(roof, 4.59, .25);
  course(island, 4.17, .34);
  course(islandShade, 3.48, .54);
  course('#b47176', 2.6, .61);
  course('#965d70', 1.65, .71);
  course('#754e69', .08, 1.17);
  for (const [x, z, y, w, h] of [
    [-1.74, 1.71, -3.48, .43, 1.71], [1.35, 1.35, -4.13, .47, 1.6],
    [1.72, -1.74, -3.68, .38, 1.75], [-1.4, -1.4, -4.18, .38, 1.68],
    [.11, 1.59, -3.95, .32, 1.49], [-1.03, -1.49, -3.43, .23, .79],
  ]) {
    b.add(new CylinderGeometry(w,.01,h,4).rotateY(turn/8), islandShade, x,y,z);
  }
}

function spire(b: Masonry, x: number, y: number, z: number, height: number,
               width: number, c: string, yaw: number) {
  const opening = width * .59;
  b.vault(c, x, y, z, width, height, width, opening, height * .54, yaw);
  b.block(roof, x, y, z, opening + .04, height * .83, width * .21, yaw);
  for (const side of [-1, 1]) {
    const shift = side * width * .115;
    const dx = Math.sin(yaw) * shift, dz = Math.cos(yaw) * shift;
    b.block(gold, x+dx, y, z+dz, opening * .48, height * .43, .04, yaw);
    b.block(white, x+dx, y, z+dz, opening * .31, height * .43, .047, yaw);
    const sx = x + side * width * .5 * Math.cos(yaw);
    const sz = z - side * width * .5 * Math.sin(yaw);
    b.block(peacock, sx, y + height * .34, sz, .025, height * .32, .13, yaw);
    b.ball(peacock, sx, y + height * .66, sz, .065);
  }
  const cap = y + height;
  b.block(c, x, cap, z, width * 1.11, .13);
  b.block(white, x, cap + .13, z, width * 1.13, .08);
  for (const a of [-1, 0, 1]) for (const d of [-1, 0, 1]) {
    if (a || d) b.block(c, x + a * width * .46, cap + .21, z + d * width * .46,
                        width * .21, width * .24);
  }
  const h = width * 1.93;
  b.drum(roof, x, cap + .21, z, width * .51, h, .015, 8);
  const tip = cap + .21 + h;
  b.drum(roof, x, tip, z, .016, .52);
  b.gem(roof, x, tip + .56, z, .07, .1);
  return tip + .49;
}

function terrace(b: Masonry) {
  // A pair of raised cloisters with an open staircase between them.
  for (let i=0; i<4; i++) {
    b.vault(island, -2.13, 0, -2.25 + 1.5*i, 1.5, 1.57, 1.66, 1.12, .77, turn/4);
  }
  b.block(white, -2.13, 1.57, 0, 1.74, .15, 6.04);
  b.block(mint, -2.13, 1.72, 0, 1.37, .013, 5.89);
  for (let i = 0; i < 13; i++) {
    const h = (13-i) * 1.72 / 13;
    b.block(island, -1.21 + i * .193, 0, -.12, .193, h, 1.23);
    b.block(white, -1.21 + i * .193, h - .034, -.12, .198, .035, 1.24);
  }
  for (let i=0; i<3; i++) {
    b.vault(mint, -.56 + i * 1.39, 0, -2.14, 1.39, 1.57, 1.56, 1.04, .8);
  }
  b.block(white, .83, 1.57, -2.14, 4.18, .15, 1.65);
  b.block(mint, .83, 1.72, -2.14, 4.18, .013, 1.37);
  // A narrow promenade leading to the wanderer's compass.
  b.block(stripes[1], 1.95, 0, .86, 1.38, .016, 3.65);
  b.block(white, 1.95, .016, .86, 1.15, .012, 3.54);
  b.block(accent, 1.95, .029, 1.92, .8, .01);
  b.block(white, 1.95, .04, 1.92, .65, .01);
  for (const z of [-.3, 1.06, 2.51]) b.block(gold, 2.9, 0, z, .067, .055);
}

function sundial(b: Masonry) {
  const x = 2.08, z = -2.14;
  b.vault(jade, x, 1.73, z, 1.45, 2, 1.36, .92, 1.18, turn/4);
  b.block(mint, x, 3.73, z, 1.54, .12);
  b.block(gold, x, 3.85, z, 1.56, .06);
  b.drum(peacock, x, 3.91, z, .58, .26, .38);
  b.ring(accent, x, 5.09, z, .95, .047, 0, turn/8);
  b.ring(gold, x, 5.09, z, 1.14, .024, turn/4-.18, -turn/8);
  b.gem(gold, x, 5.09, z, .23, .6);
  b.gem(white, x, 5.09, z, .41, .12);
  b.ball(gold, x, 6.04, z, .08);
}
function traveller() {
  const b = new Masonry();
  b.drum('#ed4250', 0, .045, 0, .23, .45, .085);
  b.ball(white, 0, .608, 0, .19);
  b.drum(roof, 0, .738, 0, .26, .04);
  b.drum(roof, 0, .778, 0, .18, .24, .05);
  b.drum(gold, 0, .786, 0, .187, .05, .16);
  b.gem(gold, 0, 1.075, 0, .068, .12);
  b.gem(gold, 0, 1.075, 0, .103, .036);
  b.drum('#ff8746', 0, .417, 0, .15, .082);
  return b.finish();
}

function shadow() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext('2d')!;
  const gradient = ctx.createRadialGradient(32,32,0,32,32,32);
  gradient.addColorStop(0, 'rgba(80, 46, 76, .48)');
  gradient.addColorStop(1, 'rgba(80, 46, 76, 0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0,0,64,64);
  const plane = new Mesh(new PlaneGeometry(.95,.74), new MeshBasicMaterial({
    map: new CanvasTexture(canvas), transparent: true, depthWrite: false,
  }));
  plane.rotation.x = -turn/4;
  return plane;
}

function silk(length: number, width: number, c: string) {
  const geometry = new PlaneGeometry(length, width, 24, 1);
  const pos = geometry.getAttribute('position');
  const mesh = new Mesh(geometry, new MeshBasicMaterial({ color: c, side: DoubleSide }));
  mesh.frustumCulled = false;
  function wave(t: number) {
    for (let i=0; i<pos.count; i++) {
      const u = (i%25)/24;
      const wind = u * Math.sin(9*u - t*2.7);
      pos.setXYZ(i, length*u, (i<25 ? 0 : -width)*(1-.68*u) + width*(.55*wind-.48*u),
        length*(.12*wind-.66*u));
    }
    pos.needsUpdate = true;
  }
  return { mesh, wave };
}

export function observatory() {
  const b = new Masonry();
  foundation(b);
  terrace(b);
  sundial(b);
  const tower = spire(b, -2.13, 1.733, -2.14, 2.91, 1.28, gold, 0);
  const bell = spire(b, -2.13, 1.733, 2.22, 2.17, 1.08, coral, turn/4);
  const flag = silk(1.47, .31, coral);
  flag.mesh.position.set(-2.13, tower, -2.14);
  const pennant = silk(1.1, .235, jade);
  pennant.mesh.position.set(-2.13, bell, 2.22);
  const figure = traveller();
  figure.position.set(1.95, .052, 1.92);
  const scarf = silk(.67, .112, '#ff583e');
  scarf.mesh.position.y = .495;
  figure.add(scarf.mesh);
  const contact = shadow();
  contact.position.set(1.99, .053, 1.92);
  const fragments = new Masonry();
  for (const [x,y,z,s] of [[-1.6,-5.24,.5,.18],[1.27,-5.4,-.79,.15],[-.44,-6,.43,.12],
                           [.91,-5.89,-.06,.08],[.4,-6.42,.51,.07],[-1.21,-5.77,.5,.06]]) {
    fragments.add(new BoxGeometry(s, s*1.25, s).rotateZ(.37), islandShade, x,y,z);
  }
  const shards = fragments.finish();
  const group = new Group();
  group.add(b.finish(), flag.mesh, pennant.mesh, contact, figure, shards);
  function animate(t: number) {
    group.position.y = .08 * Math.sin(t * turn/6);
    figure.rotation.z = .045 * Math.sin(2*t);
    shards.position.y = .15 * Math.sin(t * turn/4);
    for (const cloth of [flag, pennant, scarf]) cloth.wave(t);
  }
  animate(0);
  return { group, animate };
}
