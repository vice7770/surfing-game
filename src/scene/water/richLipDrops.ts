import { BufferAttribute, BufferGeometry, DynamicDrawUsage, Points, PointsMaterial } from 'three';
import { smoothstep } from '../../wave/Bathymetry';
import { GRAVITY } from '../../wave/dispersion';
import { POOL_CURL_ROWS } from '../../wave/pool/PoolCurtain';
import { seededRandom } from '../../wave/random';
import { foamAlbedoColour } from './foamAlbedo';
import { hazeMaterial } from './hazeLand';
import { CHURN_WIDTH, IMPACT_DEPTH } from './richLipEdge';
import { rippleTexture } from './rippleTexture';

/** Each group has a rolling core of entrained air and finer drops that separate
 * from it. The tip and the collapsing sheet share a bounded spray budget.
 * Water, impacts and the rider all use the unchanged PoolCurtain triangles.
 */
const CAPACITY = 8192;
const GROUP_SIZE = 4;
export class LipDrops {
  private readonly position = new BufferAttribute(new Float32Array(CAPACITY * 3), 3).setUsage(DynamicDrawUsage);
  private readonly drop = new BufferAttribute(new Float32Array(CAPACITY * 3), 3).setUsage(DynamicDrawUsage);
  readonly mesh: Points<BufferGeometry, PointsMaterial>;

  constructor() {
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', this.position);
    geometry.setAttribute('drop', this.drop);
    geometry.setDrawRange(0, 0);
    const material = new PointsMaterial({ transparent: true, depthWrite: false });
    // The projected diameters are in metres, with opacity fading below
    // one pixel and very near the lens to avoid flashes while ducking.
    material.onBeforeCompile = (shader) => {
      shader.uniforms.lipSprayMap = { value: rippleTexture() };
      shader.vertexShader = 'attribute vec3 drop;\nvarying vec3 vDrop;\n' + shader.vertexShader
        .replace('#include <logdepthbuf_vertex>', `
          gl_PointSize *= drop.x * projectionMatrix[1][1];
          vDrop.x = drop.y * smoothstep(0.0, 1.1, gl_PointSize) * smoothstep(0.06, 0.47, -mvPosition.z);
          vDrop.y = smoothstep(0.018, 0.056, drop.x);
          vDrop.z = drop.z;
          gl_PointSize = clamp(gl_PointSize, 1.0, 56.0);
          #include <logdepthbuf_vertex>`);
      shader.fragmentShader = 'uniform sampler2D lipSprayMap;\nvarying vec3 vDrop;\n' + shader.fragmentShader
        .replace('#include <opaque_fragment>', `
          vec2 d = gl_PointCoord * 2.0 - 1.0;
          float r2 = dot(d, d);
          // Break up the silhouette and density of each billow. Keep the
          // texture locked to its moving group and let fine droplets resolve
          // to bright points. The outer fade hides the edges of the sprite.
          vec2 swirl = texture(lipSprayMap, 0.15 * d + vDrop.z).xy;
          vec2 fine = texture(lipSprayMap, 0.46 * d + 0.53 * swirl + vDrop.z).xy;
          vec2 q = d + 0.95 * swirl + 0.54 * fine;
          float cloud = (1.0 - smoothstep(0.02, 0.92, dot(q, q))) * (1.0 - smoothstep(0.65, 1.0, r2));
          cloud *= clamp(0.82 + 2.2 * swirl.y + 2.0 * fine.x, 0.08, 1.0);
          float light = clamp(0.72 - 0.15 * d.y - 0.13 * r2 + 0.76 * fine.y, 0.34, 1.0);
          diffuseColor.rgb *= mix(1.0, light, vDrop.y);
          diffuseColor.a *= vDrop.x * mix(1.0 - smoothstep(0.03, 1.0, r2), cloud, vDrop.y);
          #include <opaque_fragment>`);
    };
    this.mesh = new Points(geometry, hazeMaterial(material));
    this.mesh.frustumCulled = false;
    this.mesh.name = 'lip-droplets';
    this.mesh.visible = false;
  }

  update(geometry: BufferGeometry, time: number): void {
    const position = geometry.getAttribute('position');
    const normal = geometry.getAttribute('normal');
    const thickness = geometry.getAttribute('thickness');
    const indices = geometry.getIndex()!;
    const rows = POOL_CURL_ROWS;
    const strip = 6 * (rows - 1);
    const spans = Math.max(1, Math.ceil(indices.count / strip));
    const groups = Math.min(10, Math.floor(CAPACITY / (2 * GROUP_SIZE * spans)));
    let count = 0;
    const edge = geometry.getAttribute('lipEdge');
    const closure = geometry.getAttribute('foam');
    const emission = (tip: number, body: boolean) => {
      const c = closure.getX(tip);
      const live = smoothstep(0.05, 0.55, edge.getX(tip + rows - 1)) * (1 - smoothstep(0.8, 0.995, c));
      return body ? live * smoothstep(0.06, 0.64, c) : live;
    };
    for (const body of [false, true]) {
      for (let k = 0; k < indices.count; k += strip) {
        // The stations of interleaved waves need not be adjacent in the buffer.
        const first = indices.getX(k), second = indices.getX(k + 1);
        const left = emission(first, body), right = emission(second, body);
        if (!left && !right) continue;
        const rand = seededRandom(Math.round(position.getX(first) * 100), body ? 927 : 903);
        const offset = rand();
        for (let j = 0; j < groups; j++) {
          // A low-discrepancy sequence keeps the first groups in the same place
          // when a wave enters the tank and the per-strip allowance changes.
          const u = (offset + 0.61803398875 * j) % 1;
          const weight = left + u * (right - left);
          // Keep the crest attached. Shed foam across interior rows as they
          // fall with the sheet, never in a line along its trailing boundary.
          const row = body ? 1 + Math.floor(rand() * (rows - 2)) : 0;
          const a = first + row, b = second + row;
          const x = position.getX(a), y = position.getY(a), z = position.getZ(a);
          const dx = position.getX(b) - x, dy = position.getY(b) - y, dz = position.getZ(b) - z;
          const age = (time * (3.2 + 1.7 * rand()) + rand()) % 1;
          const fade = weight * 4 * age * (1 - age) * (body ? 0.48 : 1);
          const h = y + dy * u;
          const impact = smoothstep(0, IMPACT_DEPTH, -h);
          // A rising rim sheds fine spray. As the jet turns downward its
          // normal points shoreward and the falling water entrains more air.
          const nx = (1 - u) * normal.getX(a) + u * normal.getX(b);
          const ny = (1 - u) * normal.getY(a) + u * normal.getY(b);
          const nz = (1 - u) * normal.getZ(a) + u * normal.getZ(b);
          const churn = body ? 0.78 + 0.22 * impact : impact;
          const width = Math.max(body ? CHURN_WIDTH : 0, (1 - u) * thickness.getX(a) + u * thickness.getX(b));
          const radius = Math.min(0.12, width * (0.17 + 0.44 * churn + 0.29 * impact));
          const span = (rand() * 2 - 1) * radius;
          const across = (rand() - 0.5) * (1.3 + impact);
          const speed = 0.3 + rand() * 0.85;
          const lift = churn * (1.2 + 1.65 * rand());
          for (let i = 0; i < GROUP_SIZE; i++) {
            // Spread cores on either side of the sheet along the local normal.
            // Fine spray has a longer free flight in the rim's moving frame.
            const core = i < 2;
            const t = age * (core ? 0.02 + 0.07 * rand() : 0.08 + 0.09 * rand());
            const spread = span * (0.6 + rand() * 0.65);
            const size = core ? radius * (0.94 + 1.12 * rand()) * (body ? 1.35 : 1) : 0.009 + 0.028 * rand();
            this.position.setXYZ(count,
              x + dx * u + spread * nx + across * t,
              h + spread * ny + (lift - 0.5 * GRAVITY * t) * t,
              z + dz * u + spread * nz + (speed + 0.67 * (rand() - 0.5)) * t);
            this.drop.setXYZ(count++, size, fade * (core ? 0.42 + 0.29 * churn : 0.72), u + 0.23 * i);
          }
        }
      }
    }
    this.position.needsUpdate = this.drop.needsUpdate = true;
    this.mesh.material.color.copy(foamAlbedoColour()).multiplyScalar(1.7);
    this.mesh.geometry.setDrawRange(0, count);
    this.mesh.visible = count > 0;
  }

  dispose(): void {
    this.mesh.geometry.dispose();
    this.mesh.material.dispose();
  }
}
