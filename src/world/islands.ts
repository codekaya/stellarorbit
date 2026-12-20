import { BoxGeometry, Color, CylinderGeometry, Group, Mesh, MeshBasicMaterial, RingGeometry } from 'three';
import type { LessonState } from '../game/types';
import type { Palette } from '../game/chapters';
import { Masonry, turn } from './stone';

const cream = '#fff2d6';
// Bold accents per chapter (body, warm, cool, floor inlay), like the title
// island: the palette keeps the chapter's mood, these keep it from reading as
// one flat tone.
const kits: Record<number, [string, string, string, string]> = {
  1: ['#ec6f66', '#efb555', '#3f9c9a', '#93d4c2'],
  2: ['#2f9486', '#efb555', '#ec7d6a', '#f6c7a8'],
  3: ['#8a6cc0', '#e8b955', '#e47d94', '#a6dccf'],
  4: ['#5b7cc6', '#f1b867', '#e88ba0', '#a3d8d2'],
  5: ['#e8695f', '#efb555', '#3f9c9a', '#93d4c2'],
};

export function kit(seed: number) {
  return kits[Math.floor(seed/100)] ?? kits[1];
}

export function rock(b: Masonry, p: Palette, k: readonly string[]) {
  let width = 3.2, y = 0;
  function layer(c: string, bottom: number, height: number) {
    b.add(new CylinderGeometry(width/Math.SQRT2, bottom/Math.SQRT2, height, 4)
      .rotateY(turn/8), c, 0, y-height/2, 0);
    width = bottom;
    y -= height;
  }
  layer(p.stripes[0], 3.2, .19);
  layer(k[1], 3.17, .11);
  layer(p.stripes[1], 3.12, .15);
  layer(k[2], 3.04, .17);
  layer(p.roof, 2.95, .08);
  layer(p.stripes[2], 2.8, .19);
  layer(k[0], 2.58, .2);
  layer(p.islandShade, 1.53, .59);
  layer(p.roof, .06, 1.04);
}

function tower(b: Masonry, p: Palette, c: string, x: number, z: number,
               h: number, dome: boolean, lit: boolean) {
  b.vault(c, x, 0, z, .94, h, .94, .55, h*.49);
  b.block(p.roof, x, 0, z, .56, h*.75, .24);
  if (lit) b.block(cream, x, 0, z, .4, h*.49, .27);
  b.block(p.roof, x+.47, h*.3, z, .02, h*.36, .12);
  b.block(p.stripes[0], x, h, z, 1.04, .11);
  b.block(p.accent, x, h+.11, z, 1.05, .06);
  if (dome) {
    b.drum(p.roof, x, h+.17, z, .49, .28, .46, 12);
    b.drum(p.roof, x, h+.45, z, .46, .22, .31, 12);
    b.drum(p.roof, x, h+.67, z, .31, .12, .04, 12);
  } else {
    b.drum(p.roof, x, h+.17, z, .53, 1.41, .02, 8);
  }
  const tip = h + (dome ? .79 : 1.58);
  b.drum(p.roof, x, tip, z, .017, .37, .017, 6);
  b.gem(p.roof, x, tip+.37, z, .052, .08);
  if (!dome) {
    for (const i of [-1,1]) for (const j of [-1,1]) {
      b.block(c, x+i*.43, h+.17, z+j*.43, .18, .19);
    }
    const silk = new BoxGeometry(.67,.14,.026).rotateZ(-.15).rotateY(turn/8);
    b.add(silk,'#ed6a66',x+.236,tip+.2,z-.236);
  }
}

function gateway(b: Masonry, c: string, x: number, z: number, h: number, yaw: number) {
  b.vault(c, x, 0, z, 1.15, h, .72, .73, h-.51, yaw);
  b.block(cream, x, h, z, 1.22, .1, .81, yaw);
  b.block(c, x, h+.1, z, 1.16, .055, .75, yaw);
}

function marker(b: Masonry, p: Palette, state: LessonState) {
  b.block(p.accent, .76, .005, .79, .85, .018);
  b.block(cream, .76, .023, .79, .72, .017);
  // The wanderer on the current island is a separate figure (character.ts).
  if (state === 'done') {
    b.gem(p.accent, .76, .44, .79, .188, .36);
  }
}

// The lesson seed picks a silhouette, tower height and architectural detail.
// Each chapter keeps the same stone courses and roof colour.
export function island(p: Palette, seed: number, state: LessonState, cluster = false) {
  const b = new Masonry();
  const chapter = Math.floor(seed/100);
  const k = kit(seed);
  const c = k[seed % 2 ? 0 : 2];
  const alt = k[seed % 2 ? 2 : 1];
  const lit = state !== 'locked';
  const festive = chapter === 5;
  rock(b, p, k);
  // Floor inlay on the open middle of the terrace.
  b.block(k[3], .05, 0, .05, 1.25, .012);
  b.block(cream, .05, .012, .05, 1.05, .008);
  const style = seed % 7;
  const h = 1.36 + ((seed * 11) % 8) * .093;
  if (festive) {
    tower(b, p, p.island, -.8, -.81, h+.53, false, lit);
    for (const sign of [-1,1]) {
      const x = .87*sign, z = -.87*sign;
      gateway(b, sign === 1 ? c : p.accent, x, z, h*.86, sign === 1 ? 0 : turn/4);
      b.drum(p.roof,x,h*.86+.16,z,.38,.32,.16,10);
      b.gem(p.accent,x,h*.86+.56,z,.095,.2);
    }
    b.ring(p.accent, -.8, h+1.04, -.81, .92, .045, turn/4-.44, -turn/8);
  } else if (style === 0 || style === 5) {
    gateway(b, alt, -.82, .79, h*.8, turn/4);
    gateway(b, c, .76, -.8, h, 0);
    tower(b, p, k[1], -.8, -.81, h+.37, !festive, lit);
  } else if (style === 1 || style === 3) {
    tower(b, p, c, -.87, .8, h, style === 1, lit);
    tower(b, p, alt, .86, -.82, h*.77, style === 3, lit);
    for (let i=0; i<4; i++) {
      b.block(p.stripes[1], -.86, 0, -.38-i*.27, 1.07, (i+1)*.14,.27);
    }
    b.ring(p.accent,-.86,1.19,-1.19,.52,.042,0,turn/8);
  } else {
    tower(b, p, c, -.85, -.85, h, style === 6, lit);
    gateway(b, alt, -.85, .86, h*.68, turn/4);
    for (let i=0; i<6; i++) b.block(p.island, .8, 0, .28-i*.27, .96, .18*(i+1), .27);
    if (style === 4) b.ring(p.accent, .8, 1.62, -1.08, .55, .058, 0, turn/8);
    else b.gem(p.accent, .8, 1.51, -1.08, .21, .46);
  }
  marker(b, p, state);
  const group = new Group();
  group.add(b.finish());

  if (cluster) {
    for (const sign of [-1, 1]) {
      const satellite = new Masonry();
      rock(satellite, p, k);
      if (sign === 1) gateway(satellite, alt, 0, 0, 2, turn/4);
      else tower(satellite, p, c, 0, 0, h, true, lit);
      const moon = satellite.finish();
      moon.scale.setScalar(sign > 0 ? .31 : .38);
      moon.position.set(sign*2.28, sign*.58, -sign*2.28);
      group.add(moon);
    }
  }

  if (!lit) {
    // Locked islands are desaturated and lifted toward the haze, but keep
    // their stripes and roofs readable.
    const haze = new Color(p.fog);
    const hsl = { h:0, s:0, l:0 };
    for (const child of group.children) {
      if (!(child instanceof Mesh)) continue;
      const colours = child.geometry.getAttribute('color');
      const tint = new Color();
      for (let i=0; i<colours.count; i++) {
        tint.fromBufferAttribute(colours,i).getHSL(hsl);
        tint.setHSL(hsl.h, hsl.s*.9, hsl.l).lerp(haze,festive ? .2 : .3);
        colours.setXYZ(i,tint.r,tint.g,tint.b);
      }
    }
  }
  return group;
}

export function halo() {
  const g = new Mesh(new RingGeometry(2.48,2.55,64),
    new MeshBasicMaterial({ color: '#fffbea', transparent: true, opacity: .8, depthWrite: false }));
  const spark = new Masonry();
  spark.gem('#fff9dc',2.52,0,0,.19,.3);
  spark.ball('#ffe5a0',2.47,-.42,0,.084);
  spark.ball('#ffcf68',2.36,-.79,0,.052);
  g.add(spark.finish());
  g.rotation.x = -turn/4;
  return g;
}

export function calendar(p: Palette, months: number[]) {
  const b = new Masonry();
  b.ring(cream, 0, 0, 0, 3.22, .032, turn/4);
  for (let i=0; i<12; i++) {
    const x = 3.22*Math.sin(i*turn/12), z = 3.22*Math.cos(i*turn/12);
    b.drum(p.accent, x, -.13, z, .15, .26, .15, 8);
    b.drum(cream, x, .13, z, .16, .08, .16, 8);
    if (months.includes(i+1)) b.gem('#fff9dc', x, .37, z, .115, .19);
  }
  return b.finish();
}
