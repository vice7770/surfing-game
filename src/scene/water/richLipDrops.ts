import { BufferAttribute, BufferGeometry, DynamicDrawUsage, Points, PointsMaterial } from 'three';
import { smoothstep } from '../../wave/Bathymetry';
import { GRAVITY } from '../../wave/dispersion';
import { POOL_CURL_ROWS } from '../../wave/pool/PoolCurtain';
import { seededRandom } from '../../wave/random';
import { tubeNoise } from '../../wave/pool/tubeLumps';
import { foamAlbedoColour } from './foamAlbedo';
import { hazeMaterial } from './hazeLand';
import { CHURN_WIDTH, IMPACT_DEPTH } from './richLipEdge';
import { rippleTexture } from './rippleTexture';
import { LIP_VEIL, lipFinger, lipPuff } from './thinLip';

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
  /** Only its fine drops, none of its round clouds: the live foam (`PoolTubeFoam`) makes the sheet's white of pieces. */
  fine = false;
  /** The new tube's: they come off the lip's fingers (`lipFinger`) and off patches of its crest. Even in every strip they stood in straight rows of dots. */
  get torn(): boolean { return !!this.run; }
  private run?: { height: number; speed: number };
  /** The new tube whose lip it is (`tubeRun=on`), or none. */
  setRun(run?: { height: number; speed: number }): void {
    if (!!run !== !!this.run) this.mesh.material.needsUpdate = true;
    this.run = run;
  }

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
          vDrop.x = drop.y * smoothstep(0.0, 0.75, gl_PointSize) * smoothstep(0.06, 0.47, -mvPosition.z);
          vDrop.y = smoothstep(0.018, 0.056, drop.x);
          vDrop.z = drop.z;
          // Fine spray stays pin-sharp near the camera. Only billowing
          // foam and diffuse mist are allowed a larger footprint.
          gl_PointSize = clamp(gl_PointSize, 1.0, mix(3.0, ${this.run ? '220.0' : '32.0'}, vDrop.y));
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
          diffuseColor.rgb *= mix(1.35, light, vDrop.y);
          diffuseColor.a *= vDrop.x * mix(1.0 - smoothstep(0.03, 1.0, r2), cloud, vDrop.y);
          #include <opaque_fragment>`);
    };
    const hazed = hazeMaterial(material), key = hazed.customProgramCacheKey.bind(hazed);
    hazed.customProgramCacheKey = () => `${key()}${this.run ? '-run' : ''}`;
    this.mesh = new Points(geometry, hazed);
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
    const allowance = Math.floor(CAPACITY / spans);
    const flecks = Math.min(32, Math.floor(allowance / 3));
    const groups = Math.min(10, Math.floor((allowance - flecks) / (2 * GROUP_SIZE)));
    let count = 0;
    const edge = geometry.getAttribute('lipEdge');
    const closure = geometry.getAttribute('foam');
    const emission = (tip: number, body: boolean) => {
      const c = closure.getX(tip);
      const live = smoothstep(0.05, 0.55, edge.getX(tip + rows - 1)) * (1 - smoothstep(0.8, 0.995, c));
      return body ? live * smoothstep(0.06, 0.64, c) : live;
    };
    for (const body of this.fine ? [false] : [false, true]) {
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
          const u = this.torn ? rand() : (offset + 0.61803398875 * j) % 1;
          const weight = (left + u * (right - left)) * (this.torn ? lipFinger(position.getX(first) + u * (position.getX(second) - position.getX(first))) ** 3 : 1);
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
            const core = i < 2 && !this.fine;
            const t = age * (core ? 0.02 + 0.07 * rand() : 0.08 + 0.09 * rand());
            const spread = span * (0.6 + rand() * 0.65);
            const size = core ? radius * (0.81 + 0.76 * rand()) * (body ? 1.35 : 1) : 0.007 + 0.011 * rand();
            this.position.setXYZ(count,
              x + dx * u + spread * nx + across * t,
              h + spread * ny + (lift - 0.5 * GRAVITY * t) * t,
              z + dz * u + spread * nz + (speed + 0.67 * (rand() - 0.5)) * t);
            this.drop.setXYZ(count++, size, fade * (core ? 0.32 + 0.20 * churn : 0.72), u + 0.23 * i);
          }
        }
      }
    }
    // The highest point moves from the free rim onto the roof as the
    // sheet pitches. Follow the actual curve rather than the wet seam.
    const crown = (tip: number) => {
      let i = tip + rows - 1;
      while (i > tip && position.getY(i - 1) > position.getY(i)) i--;
      return i;
    };
    for (let k = 0; k < indices.count; k += strip) {
      const first = indices.getX(k), second = indices.getX(k + 1);
      const left = position.getY(first + rows - 1) - position.getY(first);
      const right = position.getY(second + rows - 1) - position.getY(second);
      // The glassy shoulder stays clear. Feather only a pitching lip, then
      // blend into the existing impact spray as its cavity fills.
      const strength = smoothstep(0.26, 0.92, (left + right) * 0.5)
        * (1 - smoothstep(0.12, 0.82, (closure.getX(first) + closure.getX(second)) * 0.5));
      if (!strength) continue;
      const a = crown(first), b = crown(second);
      const x = position.getX(a), y = position.getY(a), z = position.getZ(a);
      const dx = position.getX(b) - x, dy = position.getY(b) - y, dz = position.getZ(b) - z;
      // Seed each station so consecutive frames share the same trajectories.
      // In the moving frame +X trails the peeling point into broken water.
      const rand = seededRandom(Math.round(x * 100), 947);
      const offset = rand();
      const sheds = this.torn ? 1.6 * smoothstep(0.42, 0.8, tubeNoise(x / 0.55, 113)) : 1;
      for (let j = 0; j < flecks; j++) {
        const u = this.torn ? rand() : (offset + 0.61803398875 * j) % 1;
        const lift = this.torn ? 0.3 + 2.6 * rand() ** 2 : 0.82 + 1.48 * rand();
        const life = 2 * lift / GRAVITY;
        const age = (time / life + rand()) % 1;
        const t = age * life;
        const fade = Math.min(1, strength * sheds) * 4 * age * (1 - age);
        const mist = j % 4 === 0 && !this.fine;
        this.position.setXYZ(count,
          x + u * dx + (0.25 + 0.85 * rand()) * t,
          y + u * dy + (lift - 0.5 * GRAVITY * t) * t,
          z + u * dz + (0.15 + 1.25 * rand()) * t);
        this.drop.setXYZ(count++, mist ? 0.058 + 0.062 * rand() : 0.009 + 0.006 * rand(),
          fade * (mist ? 0.34 : 0.87), u);
      }
    }
    const { run } = this;
    if (run) for (let k = 0; k < indices.count && count + LIP_VEIL.many <= CAPACITY; k += strip) {
      const first = indices.getX(k), crest = first + rows - 1;
      const strength = smoothstep(LIP_VEIL.comes[0], LIP_VEIL.comes[1], edge.getX(crest)) * (1 - smoothstep(LIP_VEIL.goes[0], LIP_VEIL.goes[1], closure.getX(crest)));
      if (!strength) continue;
      const x = position.getX(crest), rand = seededRandom(Math.round(x * 100), 971);
      // In gusts along the crest, not even.
      const gust = 0.6 + 0.8 * smoothstep(0.3, 0.75, tubeNoise(x / 0.9, 149));
      for (let j = 0; j < LIP_VEIL.many; j++) {
        const puff = lipPuff((time / LIP_VEIL.lives + rand()) % 1, rand() * Math.min(1, gust), run.height, run.speed);
        this.position.setXYZ(count, x + 0.6 * (rand() - 0.5), position.getY(crest) + puff.up, position.getZ(crest) - puff.back);
        this.drop.setXYZ(count++, puff.wide * (0.75 + 0.5 * rand()), strength * puff.covers * Math.min(1.2, gust), rand());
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
