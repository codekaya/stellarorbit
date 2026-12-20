import { Mesh, Vector3, type Object3D, type OrthographicCamera } from 'three';

export const pitch = .58;

// Project the full circle swept by every vertex into the orthographic
// camera. A constant envelope prevents zoom pumping at the diagonals.
export function orbitBounds(root: Object3D) {
  let radius = 0, low = Infinity, high = -Infinity;
  root.updateMatrixWorld(true);
  const point = new Vector3();
  root.traverse(child => {
    if (!(child instanceof Mesh)) return;
    const points = child.geometry.getAttribute('position');
    for (let i=0; i<points.count; i++) {
      point.fromBufferAttribute(points, i).applyMatrix4(child.matrixWorld);
      const r = Math.hypot(point.x, point.z);
      const y = point.y*Math.cos(pitch);
      radius = Math.max(radius, r);
      high = Math.max(high, y + r*Math.sin(pitch));
      low = Math.min(low, y - r*Math.sin(pitch));
    }
  });
  return {
    height: high - low + .2,
    width: radius * 2,
    centre: (high + low) / (2 * Math.cos(pitch)),
  };
}

export function fitTitle(camera: OrthographicCamera, bounds: ReturnType<typeof orbitBounds>, w: number, h: number) {
  camera.left = -w/2;
  camera.right = w/2;
  const zoom = Math.min(w*.88/bounds.width, h*.665/bounds.height);
  camera.top = h/2 + h*.025/zoom;
  camera.bottom = -h/2 + h*.025/zoom;
  camera.zoom = zoom;
  camera.updateProjectionMatrix();
}
