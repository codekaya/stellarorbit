import {
  BoxGeometry, BufferAttribute, BufferGeometry, Color, CylinderGeometry, ExtrudeGeometry,
  Mesh, MeshLambertMaterial, OctahedronGeometry, Shape, SphereGeometry, TorusGeometry,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const turn = Math.PI * 2;

// Coordinates refer to the bottom of each storey, so adjacent courses share a face.
export class Masonry {
  private parts: BufferGeometry[] = [];

  add(shape: BufferGeometry, colour: string, x: number, y: number, z: number, yaw = 0) {
    const g = shape.index ? shape.toNonIndexed() : shape;
    if (yaw) g.rotateY(yaw);
    g.translate(x, y, z);
    const tint = new Color(colour);
    const count = g.getAttribute('position').count;
    const colours = new BufferAttribute(new Float32Array(count * 3), 3);
    for (let i = 0; i < count; i++) colours.setXYZ(i, tint.r, tint.g, tint.b);
    g.setAttribute('color', colours);
    g.deleteAttribute('uv');
    this.parts.push(g);
  }

  block(c: string, x: number, y: number, z: number, w: number, h: number, d = w, yaw = 0) {
    this.add(new BoxGeometry(w, h, d), c, x, y + h / 2, z, yaw);
  }

  drum(c: string, x: number, y: number, z: number, r: number, h: number, top = r, sides = 24) {
    this.add(new CylinderGeometry(top, r, h, sides), c, x, y + h / 2, z);
  }

  gem(c: string, x: number, y: number, z: number, r: number, height = r) {
    this.add(new OctahedronGeometry(r).scale(1, height / r, 1), c, x, y, z);
  }

  ball(c: string, x: number, y: number, z: number, r: number, height = r) {
    this.add(new SphereGeometry(r, 12, 8).scale(1, height / r, 1), c, x, y, z);
  }

  ring(c: string, x: number, y: number, z: number, r: number, wire: number, tilt = 0, yaw = 0) {
    this.add(new TorusGeometry(r, wire, 6, 48).rotateX(tilt), c, x, y, z, yaw);
  }

  // A continuous arch cut right through the wall, including the soffit.
  vault(c: string, x: number, y: number, z: number, w: number, h: number, d: number,
        span: number, spring: number, yaw = 0) {
    const s = new Shape();
    const r = span / 2;
    s.moveTo(-w/2, 0);
    s.lineTo(-r, 0);
    s.lineTo(-r, spring);
    s.absarc(0, spring, r, Math.PI, 0, true);
    s.lineTo(r, 0);
    s.lineTo(w/2, 0);
    s.lineTo(w/2, h);
    s.lineTo(-w/2, h);
    this.add(new ExtrudeGeometry(s, { depth: d, bevelEnabled: false }).translate(0, 0, -d/2),
      c, x, y, z, yaw);
  }

  finish() {
    const geometry = mergeGeometries(this.parts);
    this.parts = [];
    return new Mesh(geometry, new MeshLambertMaterial({ vertexColors: true, flatShading: true }));
  }
}
