import {
  BufferGeometry, Color, DoubleSide, DynamicDrawUsage, Float32BufferAttribute, Mesh, MeshStandardMaterial, Vector3,
} from 'three';
import { coastalWind } from './coastalWind';

const PANELS = 14;
const SIDES = 12;
const LENGTH = 1.36;

/** Medão faces along the beach. Local +X is onshore and local +Z is world -X.
 * The windsock and the dune blades share a gust. Only the small sleeve needs
 * a geometry update, the instanced grass bends in the vertex shader. */
export function medaoWind(x: number, z: number, grass: MeshStandardMaterial) {
  const flow = new Vector3();
  const breeze = new Vector3();
  grass.onBeforeCompile = shader => {
    shader.uniforms.breeze = { value: breeze };
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>
        attribute float bladeTip;
        uniform vec3 breeze;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        // The clumps are yawed independently. Project the breeze back onto
        // their local axes so they all bend downwind and stay rooted.
        vec2 tuftXZ = instanceMatrix[3].xz;
        float ripple = sin(breeze.z * 3.9 - tuftXZ.x * 1.2 + tuftXZ.y * 0.63);
        vec2 lean = breeze.xy * (1.0 + 0.22 * ripple);
        vec2 axis = normalize(instanceMatrix[0].xz);
        transformed.xz += bladeTip * vec2(dot(lean, axis), dot(lean, vec2(-axis.y, axis.x)));
        transformed.y -= bladeTip * 0.62 * dot(lean, lean);`);
  };

  const shape = new BufferGeometry();
  const positions = new Float32BufferAttribute(new Float32Array(PANELS * SIDES * 6), 3).setUsage(DynamicDrawUsage);
  const colours: number[] = [];
  const indices: number[] = [];
  const cream = new Color('#fff5d9'), rust = new Color('#df542e');
  // Duplicate rings at seams for crisp bands with no extra materials.
  for (let panel = 0; panel < PANELS; panel++) {
    const stripe = Math.floor(panel / 2) % 2 ? cream : rust;
    for (let j = 0; j < SIDES; j++) {
      const first = panel * SIDES * 2;
      const a = first + j, b = first + (j + 1) % SIDES;
      indices.push(a, b, a + SIDES, b, b + SIDES, a + SIDES);
      colours.push(stripe.r, stripe.g, stripe.b, stripe.r, stripe.g, stripe.b);
    }
  }
  shape.setIndex(indices);
  shape.setAttribute('position', positions);
  shape.setAttribute('color', new Float32BufferAttribute(colours, 3));
  const sleeve = new Mesh(shape, new MeshStandardMaterial({ side: DoubleSide, vertexColors: true, roughness: 0.86 }));
  sleeve.name = 'Medão windsock';
  sleeve.position.set(-3.48, 4.77, 1.65);
  sleeve.frustumCulled = false;
  const centre = new Vector3();
  let lastTime: number | undefined, lastWind: number | undefined;

  function updateWind(time: number, speed: number) {
    if (time === lastTime && speed === lastWind) return;
    if (speed === 0 && lastWind === 0) return;
    lastTime = time;
    lastWind = speed;
    coastalWind(flow, speed, time, x - sleeve.position.z, z + sleeve.position.x);
    breeze.set(flow.z * 0.032, -flow.x * 0.032, time);
    const strength = Math.min(1, flow.length() / 7);
    sleeve.rotation.y = speed === 0 ? Math.PI : Math.atan2(flow.x, flow.z);
    centre.set(0.024, 0, 0);
    for (let row = 0; row <= PANELS; row++) {
      const t = row / PANELS;
      const wave = 7.5 * time - 8 * t;
      const dip = (1 - strength) ** 2 * 1.38 + t * (0.32 - 0.14 * strength)
        + strength * t * (0.17 * Math.sin(wave) + 0.075 * Math.sin(wave * 1.67));
      const tilt = dip * Math.min(1, t * 3);
      const c = Math.cos(tilt), s = Math.sin(tilt);
      if (row > 0) {
        centre.x += c * LENGTH / PANELS;
        centre.y -= s * LENGTH / PANELS;
        centre.z += strength * t * 0.031 * Math.cos(wave * 0.73);
      }
      const radius = 0.144 - 0.088 * t;
      for (let j = 0; j < SIDES; j++) {
        const angle = 2 * Math.PI * j / SIDES;
        const fold = 1 + t * (0.18 - 0.1 * strength) * Math.sin(3 * angle + wave * strength);
        const radial = radius * Math.cos(angle) * fold;
        const px = centre.x + s * radial;
        const py = centre.y + c * radial;
        const pz = centre.z + radius * Math.sin(angle) * fold * (1 - 0.48 * t * (1 - strength));
        const first = row * 2 * SIDES + j;
        if (row > 0) positions.setXYZ(first - SIDES, px, py, pz);
        if (row < PANELS) positions.setXYZ(first, px, py, pz);
      }
    }
    positions.needsUpdate = true;
    shape.computeVertexNormals();
  }
  updateWind(0, 0);
  return { sleeve, updateWind };
}
