import { describe, expect, it } from 'vitest';
import { Group, Mesh, OrthographicCamera, Vector3 } from 'three';
import { orbitBounds, pitch, fitTitle } from './framing';
import { Masonry, turn } from './stone';

describe('title scene', () => {
  const b = new Masonry();
  b.block('#fde9dc', 0, -.3, 0, 6.4, .3);
  b.vault('#f7d9c4', -2, 0, -2, 1.4, 3, 1.4, .8, 1.8);
  b.drum('#384a5e', -2, 3, -2, .8, 3, 0, 8);
  b.gem('#e5b75e', 0, -4, 0, 1, 2);
  const scene = new Group();
  const island = b.finish();
  scene.add(island);

  it('merges different colours and shapes into one flat shaded draw', () => {
    expect(island).toBeInstanceOf(Mesh);
    expect(island.material.vertexColors).toBe(true);
    expect(island.material.flatShading).toBe(true);
    const { color, position } = island.geometry.attributes;
    expect(color.count).toBe(position.count);
    expect(new Set(color.array).size).toBeGreaterThan(3);
  });

  it.each([[390,844],[1440,900],[844,390]])('fits a complete orbit in %i by %i', (w,h) => {
    const bounds = orbitBounds(scene);
    const cam = new OrthographicCamera(-1,1,1,-1,.1,80);
    fitTitle(cam, bounds, w, h);
    const point = new Vector3();
    const vertices = island.geometry.attributes.position;
    for (let i=0; i<36; i++) {
      const yaw = i*turn/36;
      cam.position.set(30*Math.sin(yaw)*Math.cos(pitch), bounds.centre+30*Math.sin(pitch),
        30*Math.cos(yaw)*Math.cos(pitch));
      cam.lookAt(0, bounds.centre, 0);
      cam.updateMatrixWorld();
      let left = Infinity, right = -Infinity, bottom = Infinity, top = -Infinity;
      for (let j=0; j<vertices.count; j++) {
        point.fromBufferAttribute(vertices,j);
        point.y += .08*Math.sin(i);
        point.project(cam);
        left = Math.min(left,point.x);
        right = Math.max(right,point.x);
        top = Math.max(top,point.y);
        bottom = Math.min(bottom,point.y);
      }
      expect(left).toBeGreaterThan(-.9);
      expect(right).toBeLessThan(.9);
      expect(top).toBeLessThan(.63);
      expect(bottom).toBeGreaterThan(-.73);
    }
  });
});
