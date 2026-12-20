import {
  CylinderGeometry, Group, Mesh, MeshBasicMaterial, Shape, ShapeGeometry, type OrthographicCamera,
} from 'three';
import { Masonry, turn } from './stone';

// Four thin banks of haze. Keep them on the horizon as the camera circles,
// with more movement in the nearer layers.
function cloud() {
  const shape = new Shape();
  shape.moveTo(-.5, 0);
  shape.bezierCurveTo(-.46, .018, -.31, .008, -.3, .025);
  shape.bezierCurveTo(-.29, .046, -.22, .029, -.2, .052);
  shape.bezierCurveTo(-.16, .11, -.07, .107, -.035, .078);
  shape.bezierCurveTo(.065, .087, .055, .04, .13, .045);
  shape.bezierCurveTo(.24, .052, .20, .018, .31, .019);
  shape.bezierCurveTo(.4, .016, .45, .012, .5, .006);
  shape.bezierCurveTo(.32, -.008, -.31, -.015, -.5, 0);
  return new ShapeGeometry(shape);
}

function sparkle() {
  const star = new Shape();
  star.moveTo(0, 1);
  star.quadraticCurveTo(.09, .09, .72, 0);
  star.quadraticCurveTo(.09, -.09, 0, -1);
  star.quadraticCurveTo(-.09, -.09, -.72, 0);
  star.quadraticCurveTo(-.09, .09, 0, 1);
  return new ShapeGeometry(star, 4);
}

// Silhouettes of distant aqueducts. The camera's fog softens them at their
// actual depth, so the far one is almost lost in the peach sky.
function ruin(arches: number) {
  const b = new Masonry();
  const c = '#b67c88';
  const w = 1.3 * arches;
  b.add(new CylinderGeometry(w/Math.SQRT2, .08, w*.87, 4).rotateY(turn/8),
    c, 0, -w*.435, 0);
  for (let i=0; i<arches; i++) {
    b.vault(c, -w/2 + .65 + i*1.3, 0, -w/2+.63, 1.3, 1.52, 1.17, .87, .86);
  }
  b.block(c, -w/2 + .63, 1.52, -w/2+.63, 1.05, 1.16);
  b.drum(c, -w/2 + .63, 2.68, -w/2+.63, .63, 1.92, .02, 6);
  if (arches === 3) b.vault(c, -1.32, 0, 1.34, 1.18, 2.14, 1.2, .66, 1.11, turn/4);
  const mesh = b.finish();
  mesh.rotation.set(.55, -turn/8, 0);
  return mesh;
}

export function sky(camera: OrthographicCamera, title: boolean) {
  const group = new Group();
  camera.add(group);
  const bank = cloud();
  const banks = [
    [.12, .37, .54, 38], [.93, .27, .43, 41],
    [.11, .71, .59, 36], [.90, .57, .51, 35],
    [.019, .95, .88, 18], [1.01, .89, .95, 16],
  ].map(([x, y, size, depth], i) => {
    const mesh = new Mesh(bank, new MeshBasicMaterial({
      color: '#fffaf1', transparent: true, opacity: depth < 30 ? .31 : .56, depthWrite: false,
    }));
    group.add(mesh);
    return { mesh, x, y, size, depth, i };
  });

  const ruins = title ? [
    [.169, .608, 3, 45], [.842, .46, 2, 44],
  ].map(([x, y, arches, depth]) => {
    const mesh = ruin(arches);
    group.add(mesh);
    return { mesh, x, y, depth };
  }) : [];
  const star = sparkle();
  const white = new MeshBasicMaterial({ color: '#fffdee', fog: false });
  const lights = [
    [.25,.24,8], [.205,.55,4], [.32,.67,7], [.33,.655,2],
    [.12,.65,6], [.72,.39,9], [.755,.385,3], [.85,.50,5],
    [.66,.78,6], [.16,.19,4], [.8,.84,3], [.38,.31,4],
  ].map(([x, y, size]) => {
    const mesh = new Mesh(star, white);
    group.add(mesh);
    return { mesh, x, y, size };
  });

  return (t: number) => {
    const w = camera.right-camera.left, h = camera.top-camera.bottom;
    const unit = Math.min(w, h);
    const yaw = t*turn/60;
    const scale = 1/camera.zoom;
    for (const {mesh, x, y, depth} of ruins) {
      const narrow = w < h;
      const dx = (x-.5) * (narrow ? 1.29 : 1);
      const dy = narrow ? (x < .5 ? .768 : .238) : y;
      const parallax = .019*unit*Math.sin(yaw+x*turn);
      mesh.position.set((dx*w+parallax)*scale,(camera.top-dy*h)*scale,-depth);
      mesh.scale.setScalar(unit*.021*scale);
    }
    for (const {mesh, x, y, size, depth, i} of banks) {
      const wind = (.045 + .012*i) * Math.sin(yaw + 1.7*i);
      mesh.position.set(((x-.5)*w + wind*unit)*scale, (camera.top-y*h)*scale, -depth);
      mesh.scale.setScalar(size*Math.max(unit, w*.78)*scale);
      if (depth < 30) mesh.scale.y *= 2.08;
      if (i%2) mesh.scale.x *= -1;
    }
    for (const {mesh, x, y, size} of lights) {
      mesh.position.set((x-.5)*w*scale, (camera.top-y*h)*scale, -42);
      mesh.scale.setScalar(size * (.87 + .2*Math.sin(x*125 + t*1.6)) * scale);
    }
  };
}
