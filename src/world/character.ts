import {
  BoxGeometry, CanvasTexture, CylinderGeometry, Group, Mesh, MeshBasicMaterial, PlaneGeometry,
} from 'three';
import type { Accessory, HatKind } from '../game/types';
import { Masonry, turn } from './stone';

const cream = '#fff2d6', gold = '#edb657', ink = '#384a5e';

let blob: CanvasTexture | undefined;
// Soft contact shadow, only ever under something standing on an island.
export function contact(size = .5) {
  if (!blob) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 64;
    const ctx = canvas.getContext('2d')!;
    const gradient = ctx.createRadialGradient(32,32,0,32,32,32);
    gradient.addColorStop(0, 'rgba(80, 46, 76, .42)');
    gradient.addColorStop(1, 'rgba(80, 46, 76, 0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0,0,64,64);
    blob = new CanvasTexture(canvas);
  }
  const plane = new Mesh(new PlaneGeometry(size,size*.78), new MeshBasicMaterial({
    map: blob, transparent: true, depthWrite: false,
  }));
  plane.rotation.x = -turn/4;
  plane.position.y = .012;
  return plane;
}

function hat(b: Masonry, kind: HatKind, c: string, roof: string) {
  const y = .5;
  switch (kind) {
    case 'cone':
      b.drum(roof, 0, y+.07, 0, .2, .034);
      b.drum(roof, 0, y+.1, 0, .14, .2, .035, 10);
      b.gem(gold, 0, y+.36, 0, .06, .08);
      break;
    case 'brim':
      b.drum(roof, 0, y+.08, 0, .25, .03, .25, 16);
      b.drum(roof, 0, y+.11, 0, .13, .1, .12, 12);
      b.drum(gold, 0, y+.11, 0, .133, .025, .133, 12);
      break;
    case 'cap':
      b.ball(c, 0, y+.07, 0, .15, .1);
      b.block(roof, .1, y+.06, .1, .16, .025, .1, turn/8);
      break;
    case 'hood':
      b.drum(c, 0, y-.1, 0, .2, .32, .05, 10);
      break;
    case 'crown':
      b.drum(gold, 0, y+.09, 0, .12, .07, .12, 10);
      for (let i=0; i<5; i++) {
        const a = i*turn/5;
        b.gem(gold, .1*Math.sin(a), y+.18, .1*Math.cos(a), .03, .05);
      }
      break;
    case 'none':
      break;
  }
}

// Each accessory is a small prop held on the camera side of the figure.
function prop(b: Masonry, kind: Accessory, c: string, roof: string) {
  const x = .2, z = .08, y = .26;
  switch (kind) {
    case 'key':
      b.ring(gold, x, y+.06, z, .05, .016, 0, turn/8);
      b.block(gold, x, y-.1, z, .025, .12);
      b.block(gold, x+.025, y-.08, z+.025, .04, .02);
      break;
    case 'lantern':
      b.block(roof, x, y-.06, z, .1, .02);
      b.block('#ffe7a0', x, y-.04, z, .08, .1);
      b.drum(roof, x, y+.06, z, .06, .05, .01, 6);
      break;
    case 'bell':
      b.drum(gold, x, y-.06, z, .08, .12, .03, 10);
      b.ball(gold, x, y+.07, z, .025);
      break;
    case 'lens':
      b.ring(roof, x, y+.04, z, .065, .014, 0, turn/8);
      b.block(roof, x, y-.1, z, .02, .08);
      break;
    case 'compass':
      b.drum(gold, x, y-.02, z, .075, .03, .075, 12);
      b.gem('#ed6a66', x, y+.02, z, .02, .06);
      break;
    case 'parcel':
      b.block('#f2c58a', x, y-.1, z, .16, .14);
      b.block('#ed6a66', x, y-.1, z, .165, .145, .03);
      b.block('#ed6a66', x, y-.1, z, .03, .145, .165);
      break;
    case 'scroll':
      b.add(new CylinderGeometry(.03, .03, .2, 8).rotateZ(turn/4).rotateY(turn/8),
        cream, x, y, z);
      break;
    case 'coin':
      b.add(new CylinderGeometry(.07, .07, .025, 14).rotateX(turn/4).rotateY(turn/8),
        gold, x, y, z);
      break;
    case 'anchor':
      b.block(roof, x, y-.12, z, .025, .2);
      b.ring(roof, x, y-.1, z, .06, .014, 0, turn/8);
      break;
    case 'flag':
      b.block(roof, x, y-.25, z, .02, .62);
      b.block(c, x+.08, y+.22, z-.08, .16, .1, .015, turn/8);
      break;
    case 'telescope':
      b.add(new CylinderGeometry(.035, .025, .28, 8).rotateZ(-.7).rotateY(turn/8),
        roof, x, y+.04, z);
      break;
    case 'shield':
      b.add(new BoxGeometry(.15, .18, .025).rotateY(turn/8), c, x+.02, y, z+.02);
      b.add(new BoxGeometry(.05, .1, .03).rotateY(turn/8), gold, x+.02, y, z+.02);
      break;
    case 'none':
      break;
  }
}

export interface Look { colour: string; hat: HatKind; accessory: Accessory; roof?: string }

// The shared figure: cone body, cream sphere head, hat, scarf; no face.
export function figure(look: Look) {
  const roof = look.roof ?? ink;
  const b = new Masonry();
  b.drum(look.colour, 0, .04, 0, .17, .35, .068, 10);
  b.drum('#ff8746', 0, .36, 0, .11, .05, .09, 10);
  b.ball(cream, 0, .49, 0, .148);
  hat(b, look.hat, look.colour, roof);
  prop(b, look.accessory, look.colour, roof);
  const body = b.finish();
  const group = new Group();
  group.add(body, contact());
  return { group, body };
}

export const WANDERER: Look = { colour: '#e9564f', hat: 'cone', accessory: 'none' };
