import {
  Color, DynamicDrawUsage, InstancedMesh, MeshBasicMaterial, Object3D, OctahedronGeometry, Vector3,
} from 'three';
import { Masonry, turn } from './stone';

const colours = ['#fff3b0', '#efb555', '#ec6f66', '#93d4c2', '#fffdf4', '#e8a0b8'];

// A burst of small gems from a point: one instanced draw call.
export function burst(kind: 'star' | 'chapter', at: Vector3, unit: number) {
  const count = kind === 'chapter' ? 72 : 30;
  const mesh = new InstancedMesh(new OctahedronGeometry(1).scale(1,1.6,1),
    new MeshBasicMaterial({ fog:false, transparent:true }), count);
  mesh.instanceMatrix.setUsage(DynamicDrawUsage);
  mesh.frustumCulled = false;
  const seeds = Array.from({length:count}, (_,i) => {
    const a = i*2.399 + Math.sin(i*7.1);
    const lift = (kind === 'chapter' ? 3.4 : 2.4) * (.6 + .4*Math.abs(Math.sin(i*3.7)));
    const spread = (kind === 'chapter' ? 2.6 : 1.6) * (.4 + .6*Math.abs(Math.cos(i*1.3)));
    mesh.setColorAt(i, new Color(colours[i % colours.length]));
    return { dir: new Vector3(Math.cos(a)*spread, lift, Math.sin(a)*spread), spin: a, size: .06 + .05*((i*5)%3)/2 };
  });
  const dummy = new Object3D();
  const life = kind === 'chapter' ? 1.8 : 1.3;
  // Returns false once the burst has faded.
  function step(age: number, still: boolean) {
    const k = Math.min(1, age/life);
    const s = still ? .55 : k;
    for (const [i,{dir,spin,size}] of seeds.entries()) {
      dummy.position.copy(at).addScaledVector(dir, s*unit*.5);
      if (!still) dummy.position.y -= 2.2*s*s*unit*.5;
      dummy.position.y += dir.y*s*unit*.25;
      dummy.rotation.set(0, spin + k*turn, 0);
      dummy.scale.setScalar(size*unit*(1-k*.85));
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
    mesh.material.opacity = 1 - k*k;
    return k < 1;
  }
  return { mesh, step };
}

// The gift landing's parcel: a ribboned box under a small cloth canopy.
export function parcel() {
  const b = new Masonry();
  b.block('#f2c58a', 0, 0, 0, .34, .28);
  b.block('#ed6a66', 0, 0, 0, .35, .285, .06);
  b.block('#ed6a66', 0, 0, 0, .06, .285, .35);
  b.ring('#ed6a66', -.05, .33, 0, .05, .018, 0, turn/8);
  b.ring('#ed6a66', .05, .33, 0, .05, .018, 0, -turn/8);
  const box = b.finish();
  const c = new Masonry();
  c.drum('#fffaf1', 0, .95, 0, .42, .26, .05, 10);
  c.drum('#93d4c2', 0, .93, 0, .43, .03, .43, 10);
  for (const [x,z] of [[.3,.3],[-.3,.3],[.3,-.3],[-.3,-.3]]) c.block('#c99a8f', x*.6, .3, z*.6, .01, .64);
  const canopy = c.finish();
  return { box, canopy };
}
