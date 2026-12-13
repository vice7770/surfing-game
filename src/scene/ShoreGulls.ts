import { BufferGeometry, Color, DoubleSide, Float32BufferAttribute, Group, MathUtils, Mesh, MeshStandardMaterial } from 'three';
import type { ConcretePreset } from '../game/Settings';

/** A coastal gull in a glide, neck forward (+Z), with swept, dark primaries.
 * The two wing poses share the same shoulder and fold at the wrist. */
function gullGeometry() {
  const shape = new BufferGeometry();
  const xyz: number[] = [], up: number[] = [], down: number[] = [], colours: number[] = [], indices: number[] = [];
  const white = new Color('#faf6e9'), grey = new Color('#a6b0bd'), black = new Color('#242732'), bill = new Color('#df9933');
  function vertex(x: number, y: number, z: number, colour: Color, wing = false) {
    xyz.push(x, y, z);
    colours.push(colour.r, colour.g, colour.b);
    const reach = wing ? Math.abs(x) - 0.045 : 0;
    const outer = Math.max(0, reach - 0.31);
    up.push(x - Math.sign(x) * 0.31 * reach, y + 0.81 * reach - 0.44 * outer, z - outer * 0.18);
    down.push(x - Math.sign(x) * 0.25 * reach, y - 0.75 * reach - 0.14 * outer, z + outer * 0.08);
  }
  // Body sections from the fanned tail to the beak.
  const body = [
    [-0.31, 0.008, 0.11, 0.006], [-0.14, 0, 0.043, 0.038], [-0.01, 0, 0.077, 0.065],
    [0.105, 0.022, 0.065, 0.066], [0.175, 0.07, 0.041, 0.043], [0.211, 0.068, 0.031, 0.033],
    [0.224, 0.066, 0.018, 0.017], [0.287, 0.058, 0.002, 0.005],
  ];
  for (const [i, [z, y, width, height]] of body.entries()) {
    for (let k = 0; k < 8; k++) {
      const angle = k * Math.PI / 4;
      vertex(width * Math.cos(angle), y + height * Math.sin(angle), z, i >= 6 ? bill : white);
      if (!i) continue;
      const a = i * 8 + k, b = i * 8 + (k + 1) % 8;
      indices.push(a - 8, b - 8, a, b - 8, b, a);
    }
  }
  // Cambered sections from the shoulder to the wing tip.
  const stations = [
    [0.045, 0.026, 0.088, -0.13], [0.2, 0.06, 0.069, -0.142], [0.37, 0.134, 0.105, -0.093],
    [0.49, 0.098, 0.046, -0.115], [0.57, 0.077, 0.001, -0.14], [0.71, 0.085, -0.157, -0.167],
  ];
  for (const sign of [-1, 1]) {
    for (const [i, [x, y, front, back]] of stations.entries()) {
      const a = xyz.length / 3;
      const colour = i >= 4 ? black : grey;
      vertex(sign * x, y, front, colour, true);
      vertex(sign * x, y + 0.017, 0.52 * front + 0.48 * back, colour, true);
      vertex(sign * x, y - 0.01, back, i >= 4 ? black : white, true);
      if (i) {
        for (const k of [a, a + 1]) indices.push(k - 3, k, k - 2, k, k + 1, k - 2);
      }
    }
  }
  shape.setAttribute('position', new Float32BufferAttribute(xyz, 3));
  shape.setAttribute('color', new Float32BufferAttribute(colours, 3));
  shape.morphAttributes.position = [up, down].map(p => new Float32BufferAttribute(p, 3));
  shape.setIndex(indices);
  shape.computeVertexNormals();
  return shape;
}

/** One small, loose formation over the foreshore. Absolute sea time keeps
 * the flight and staggered wing beats still when the game is paused. */
export function shoreGulls() {
  const group = new Group();
  group.name = 'Medão shore gulls';
  const geometry = gullGeometry();
  const material = new MeshStandardMaterial({ side: DoubleSide, vertexColors: true, roughness: 0.86 });
  const birds = [1, 0.93, 1.04].map(scale => {
    const bird = new Mesh(geometry, material);
    bird.scale.setScalar(scale);
    group.add(bird);
    return bird;
  });
  function setDetail(detail: ConcretePreset) {
    group.visible = detail !== 'low';
    birds[2].visible = detail !== 'medium';
  }
  function update(time: number, wind: number) {
    if (!group.visible) return;
    for (let i = 0; i < birds.length; i++) {
      const bird = birds[i];
      if (!bird.visible) continue;
      const phase = time * 0.21 + 0.29 - 0.095 * i;
      const beat = Math.sin(time * 17 + 3.2 * i) * MathUtils.smoothstep(Math.sin(2.07 * time + i), 0.16, 0.8);
      const radius = 21 + 2.8 * Math.sin(4 * i + time * 0.4);
      const dx = -radius * Math.sin(phase), dz = -40 * Math.cos(phase);
      bird.position.set(-37 + radius * Math.cos(phase) + wind * 0.22, 3.35 + Math.sin(phase * 2 + i * 1.9)
        - 0.048 * beat, 18 - 40 * Math.sin(phase));
      bird.rotation.set(-0.04 * Math.cos(phase * 2 + i * 1.9), Math.atan2(dx, dz),
        -0.12 - 0.21 * Math.sin(phase) ** 2, 'YXZ');
      bird.morphTargetInfluences![0] = Math.max(0, beat);
      bird.morphTargetInfluences![1] = Math.max(0, -beat);
    }
  }
  function dispose() {
    group.removeFromParent();
    geometry.dispose();
    material.dispose();
  }
  return { group, update, setDetail, dispose };
}
