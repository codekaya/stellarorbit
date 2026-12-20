import { Box2, Mesh, Vector2, Vector3, type Object3D, type OrthographicCamera } from 'three';
import { Masonry } from './stone';
import type { Palette } from '../game/chapters';

// `short` is a landscape phone: a flatter path and a wider galaxy.
export function locations(galaxy: boolean, count: number, portrait: boolean, short = false) {
  if (galaxy) {
    const x = portrait ? 4.52 : short ? 12.6 : 9.5, y = portrait ? 11.6 : short ? 4.3 : 4.68;
    return [[-x,y], [x,y], [-x,-y], [x,-y], [0,.82]];
  }
  return Array.from({length:count}, (_,i) => {
    const step = i - (count-1)/2;
    if (portrait) return [i%2 ? 3.65 : -3.65, -step * 4.8];
    return [step*5.19, Math.sin(Math.PI*i/2)*(short ? 1.5 : 4.22)];
  });
}

// Work in the camera's right/up plane. The additional depth separates the
// terraces, without changing their projected centres in orthographic view.
export function centre(camera: OrthographicCamera, u: number, v: number) {
  return new Vector3(u,v,-v*.68).applyQuaternion(camera.quaternion);
}

export function projectedBox(root: Object3D, camera: OrthographicCamera) {
  const box = new Box2();
  const point = new Vector3();
  const xy = new Vector2();
  root.updateMatrixWorld(true);
  camera.updateMatrixWorld();
  root.traverse(child => {
    if (!(child instanceof Mesh)) return;
    const pos = child.geometry.getAttribute('position');
    for (let i=0; i<pos.count; i++) {
      point.fromBufferAttribute(pos,i).applyMatrix4(child.matrixWorld)
        .applyMatrix4(camera.matrixWorldInverse);
      box.expandByPoint(xy.set(point.x,point.y));
    }
  });
  return box;
}

export function stairs(points: Vector3[], p: Palette) {
  const b = new Masonry();
  for (let i=1; i<points.length; i++) {
    const a = points[i-1], end = points[i];
    const delta = end.clone().sub(a);
    const length = Math.hypot(delta.x,delta.z);
    const yaw = Math.atan2(delta.x,delta.z);
    const edge = 1.56/Math.max(Math.abs(Math.cos(yaw)),Math.abs(Math.sin(yaw)));
    const path = length - edge*2;
    const count = Math.ceil(path/.29);
    for (let j=0; j<count; j++) {
      const t = (j+.5)/count;
      const pos = a.clone().lerp(end,(edge+t*path)/length);
      const y = a.y + delta.y*t;
      b.block(p.island, pos.x, y-.21, pos.z, .63, .21, path/count*.91, yaw);
      b.block(p.stripes[0], pos.x, y, pos.z, .65, .04, path/count*.94, yaw);
    }
  }
  return b.finish();
}
