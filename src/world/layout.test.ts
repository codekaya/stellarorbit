import { describe, expect, it } from 'vitest';
import { Group, OrthographicCamera, Vector3 } from 'three';
import { CHAPTERS, LESSON_META } from '../game/chapters';
import { pitch } from './framing';
import { centre, locations, projectedBox, stairs } from './layout';
import { island } from './islands';

describe('chapter projections', () => {
  for (const chapter of Object.values(CHAPTERS)) {
    it.each([true,false])(chapter.title+' portrait=%s', portrait => {
      const cam = new OrthographicCamera(-1,1,1,-1,.1,80);
      cam.position.set(1,Math.SQRT2*Math.tan(pitch),1).normalize().multiplyScalar(30);
      cam.lookAt(0,0,0);
      cam.updateMatrixWorld();
      const path = locations(false,chapter.lessons.length,portrait);
      const points = path.map(([u,v]) => centre(cam,u,v));
      const scene = new Group();
      for (const [i,id] of chapter.lessons.entries()) {
        const pos = new Vector3().copy(points[i]).project(cam);
        expect(pos.x).toBeCloseTo(path[i][0]);
        expect(pos.y).toBeCloseTo(path[i][1]);
        const model = island(chapter.palette,LESSON_META[id].seed,i === 2 ? 'current' : 'locked');
        model.position.copy(points[i]);
        scene.add(model);
      }
      const bridge = stairs(points,chapter.palette);
      expect(bridge.geometry.getAttribute('position').count).toBeGreaterThan(0);
      scene.add(bridge);
      const box = projectedBox(scene,cam);
      expect(box.isEmpty()).toBe(false);
      for (const [u,v] of path) {
        expect(box.min.x).toBeLessThan(u-2);
        expect(box.max.x).toBeGreaterThan(u+2);
        expect(box.min.y).toBeLessThan(v-2);
        expect(box.max.y).toBeGreaterThan(v+2);
      }
    });
  }
});
