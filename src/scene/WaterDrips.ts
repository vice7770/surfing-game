import { BufferAttribute, BufferGeometry, DynamicDrawUsage, Points, ShaderMaterial, Vector2, Vector3 } from 'three';
import type { ParticleLevel } from '../wave/particleBudget';
import type { Runoff } from './character/Runoff';
import type { OceanLevel } from './character/SurferWetness';

const CAPACITY = 48;
const LIFETIME = 0.78;
const GRAVITY = 9.81;

const vertexShader = /* glsl */ `
  attribute vec4 motion;
  uniform float pixels;
  varying vec2 direction;
  varying float stretch, opacity;
  void main() {
    vec4 eye = modelViewMatrix * vec4(position, 1.);
    gl_Position = projectionMatrix * eye;
    vec2 speed = (modelViewMatrix * vec4(motion.xyz, 0.)).xy;
    direction = length(speed) < 0.01 ? vec2(0., 1.) : normalize(vec2(speed.x, -speed.y));
    stretch = 1.18 + min(1.7, length(speed) * 0.38);
    float diameter = pixels * motion.w / max(0.1, -eye.z);
    gl_PointSize = clamp(diameter * stretch, 2.4, 36.);
    opacity = smoothstep(0.12, 0.85, diameter);
  }
`;

const fragmentShader = /* glsl */ `
  varying vec2 direction;
  varying float stretch, opacity;
  void main() {
    vec2 p = gl_PointCoord * 2. - 1.;
    vec2 q = vec2(dot(p, vec2(direction.y, -direction.x)) * stretch, dot(p, direction));
    q.x *= 1. - 0.22 * q.y;
    float r = length(q);
    float edge = 1. - smoothstep(0.63, 1., r);
    // A darker refracted rim and a small sky glint keep drops readable against sand and neoprene.
    float glint = 1. - smoothstep(0.06, 0.53, length(q - vec2(-0.2, 0.24)));
    vec3 tint = mix(vec3(0.69, 0.88, 1.), vec3(0.075, 0.18, 0.24), smoothstep(0.4, 0.83, r));
    gl_FragColor = vec4(tint + glint * 1.35, (0.62 + 0.31 * glint) * opacity * edge);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

/** One world-space batch for the active surfer. Never feeds back into the spray or water simulation. */
export class WaterDrips {
  readonly mesh: Points<BufferGeometry, ShaderMaterial>;
  private readonly positions = new BufferAttribute(new Float32Array(CAPACITY * 3), 3).setUsage(DynamicDrawUsage);
  private readonly motion = new BufferAttribute(new Float32Array(CAPACITY * 4), 4).setUsage(DynamicDrawUsage);
  private readonly pool = Array.from({ length: CAPACITY }, () => ({
    point: new Vector3(), velocity: new Vector3(), diameter: 0, age: LIFETIME,
  }));
  private owner?: Runoff;
  private phase = new Float32Array(0);
  private last = 0;
  private next = 0;

  constructor() {
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', this.positions);
    geometry.setAttribute('motion', this.motion);
    const material = new ShaderMaterial({
      vertexShader, fragmentShader, transparent: true, depthWrite: false, uniforms: { pixels: { value: 500 } },
    });
    this.mesh = new Points(geometry, material);
    this.mesh.name = 'water-drips';
    this.mesh.renderOrder = 2;
    this.mesh.frustumCulled = false;
    const size = new Vector2();
    this.mesh.onBeforeRender = (renderer, _scene, camera) => {
      material.uniforms.pixels.value = renderer.getDrawingBufferSize(size).y * camera.projectionMatrix.elements[5] * 0.5;
    };
    this.clear();
  }

  clear() {
    this.owner = undefined;
    this.mesh.visible = false;
    this.mesh.geometry.setDrawRange(0, 0);
    this.next = 0;
    for (const drop of this.pool) drop.age = LIFETIME;
  }

  update(time: number, runoff: Runoff | undefined, level: OceanLevel, ground?: OceanLevel, quality: ParticleLevel = 'high') {
    if (!runoff) {
      if (this.owner) this.clear();
      return;
    }
    const dt = time - this.last;
    if (this.owner !== runoff || dt < 0 || dt > 0.3) {
      this.clear();
      this.owner = runoff;
      this.last = time;
      this.phase = Float32Array.from(runoff.outlets, (_, i) => (0.31 + i * 0.618) % 1);
      return;
    }
    if (!dt) return;
    this.last = time;
    const density = quality === 'high' ? 1 : quality === 'medium' ? 0.68 : 0.4;
    for (let i = 0; i < runoff.outlets.length; i++) {
      const outlet = runoff.outlets[i];
      if (!outlet.flow) continue;
      const rate = outlet.rate * outlet.flow * density;
      this.phase[i] += dt * rate;
      while (this.phase[i] >= 1) {
        this.phase[i]--;
        const drop = this.pool[this.next];
        const angle = this.next * 2.4;
        this.next = (this.next + 1) % CAPACITY;
        // Bridge the 20 Hz pose samples so a moving hand releases at its current position.
        const sinceRelease = this.phase[i] / rate;
        const lead = Math.max(-dt, Math.min(0.05, time - runoff.sampledAt - sinceRelease));
        drop.point.copy(outlet.point).addScaledVector(outlet.velocity, lead);
        drop.velocity.copy(outlet.velocity).multiplyScalar(0.8);
        drop.velocity.x += 0.06 * Math.sin(angle);
        drop.velocity.z += 0.06 * Math.cos(angle);
        drop.velocity.y = Math.min(0.3, drop.velocity.y) - 0.14;
        drop.diameter = 0.008 + 0.002 * Math.sin(angle * 7);
        // Only integrate the part of this frame after release.
        drop.age = sinceRelease - dt;
      }
    }

    let count = 0;
    for (const drop of this.pool) {
      if (drop.age >= LIFETIME) continue;
      const step = dt + Math.min(0, drop.age);
      drop.age += dt;
      const { point: p, velocity: v } = drop;
      p.addScaledVector(v, step);
      p.y -= GRAVITY * step * step * 0.5;
      v.y -= GRAVITY * step;
      if (drop.age >= LIFETIME || p.y <= level(p.x, p.z) || (ground && p.y <= ground(p.x, p.z))) {
        drop.age = LIFETIME;
        continue;
      }
      this.positions.setXYZ(count, p.x, p.y, p.z);
      this.motion.setXYZW(count, v.x, v.y, v.z, drop.diameter);
      count++;
    }
    this.mesh.visible = count > 0;
    this.mesh.geometry.setDrawRange(0, count);
    if (count) this.positions.needsUpdate = this.motion.needsUpdate = true;
  }
}
