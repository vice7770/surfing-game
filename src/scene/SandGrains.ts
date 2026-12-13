import { BufferGeometry, Color, DynamicDrawUsage, Float32BufferAttribute, MathUtils, Points, PointsMaterial, Vector3 } from 'three';
import type { ParticleLevel } from '../wave/particleBudget';
import type { BeachFootContact } from './BeachWalker';
import { coastalWind } from './coastalWind';

const CAPACITY = 80;
const GRAVITY = 9.81;

/** Small fans of displaced sand beside a landing foot. Retain the local slope
 * at launch so each grain stops at the beach, even on the dry extension. */
export class SandGrains {
  private readonly position = new Float32BufferAttribute(new Float32Array(CAPACITY * 3), 3).setUsage(DynamicDrawUsage);
  private readonly tint = new Float32BufferAttribute(new Float32Array(CAPACITY * 3), 3).setUsage(DynamicDrawUsage);
  private readonly drops = Array.from({ length: CAPACITY }, () => ({
    origin: new Vector3(), velocity: new Vector3(), normal: new Vector3(), drift: new Vector3(), time: -1, light: 1,
  }));
  private readonly wind = new Vector3();
  private readonly sand = new Color('#dfc491');
  private next = 0;
  private budget = 0;
  private speed = 0;
  private clock = 0;
  readonly mesh: Points<BufferGeometry, PointsMaterial>;

  constructor() {
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', this.position);
    geometry.setAttribute('color', this.tint);
    const material = new PointsMaterial({ size: 0.025, vertexColors: true, transparent: true, opacity: 0.88, depthWrite: false });
    material.onBeforeCompile = shader => {
      shader.fragmentShader = shader.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
        vec2 p = gl_PointCoord * 2.0 - 1.0;
        diffuseColor.a *= 1.0 - smoothstep(0.42, 1.0, dot(p, p));
      `);
    };
    this.mesh = new Points(geometry, material);
    this.mesh.name = 'beach-sand-grains';
    this.mesh.frustumCulled = false;
    this.clear();
  }

  clear() {
    this.next = 0;
    for (const grain of this.drops) grain.time = -1;
    this.mesh.visible = false;
    this.mesh.geometry.setDrawRange(0, 0);
  }

  environment(time: number, wind: number, quality: ParticleLevel) {
    this.clock = time;
    this.speed = wind;
    if (quality === 'low' && this.budget) this.clear();
    this.budget = quality === 'high' ? 34 : quality === 'medium' ? 16 : 0;
  }

  emit(contact: BeachFootContact, origin: Vector3, normal: Vector3, damp: number, pace: number) {
    const power = MathUtils.clamp(0.35 + pace * 0.32, 0.35, 1.4);
    const count = Math.round(this.budget * (1 - damp) ** 2 * Math.min(power, 1));
    if (!count) return;
    const { heading, x, z, length } = contact;
    const forwardX = Math.sin(heading), forwardZ = Math.cos(heading);
    coastalWind(this.wind, this.speed, this.clock, x, z);
    for (let i = 0; i < count; i++) {
      const grain = this.drops[this.next];
      this.next = (this.next + 1) % CAPACITY;
      const seed = i * 2.4 + x * 2.73 + z * 4.13;
      const side = i % 2 ? 1 : -1;
      const t = 0.5 + 0.5 * Math.sin(seed * 4.13);
      const u = 0.5 + 0.5 * Math.cos(seed * 6.7);
      const across = length * (0.13 + 0.06 * u) * side;
      const along = length * Math.sin(seed) * 0.31;
      const dx = across * forwardZ + along * forwardX;
      const dz = -across * forwardX + along * forwardZ;
      grain.origin.set(origin.x + dx, origin.y - (dx * normal.x + dz * normal.z) / normal.y, origin.z + dz);
      grain.normal.copy(normal);
      const out = side * power * (0.26 + 0.61 * u);
      const back = power * (0.16 + 0.36 * Math.sin(seed * 3.2));
      grain.velocity.set(out * forwardZ - back * forwardX, (0.38 + t * 1.06) * power,
        -out * forwardX - back * forwardZ);
      grain.drift.copy(this.wind).multiplyScalar(0.24 * u);
      grain.light = (0.24 + 1.18 * u) * (1 - 0.42 * damp);
      grain.time = -0.035 * t;
    }
  }

  update(dt: number, waterDepthAt: (x: number, z: number) => number) {
    if (!this.budget) return;
    let count = 0;
    for (const grain of this.drops) {
      if (grain.time === -1) continue;
      grain.time += dt;
      const t = grain.time;
      if (t <= 0) continue;
      const { velocity, normal, origin, drift, light } = grain;
      const dx = t * (velocity.x + drift.x * t);
      const dy = t * (velocity.y - 0.5 * GRAVITY * t);
      const dz = t * (velocity.z + drift.z * t);
      const height = dy + (dx * normal.x + dz * normal.z) / normal.y;
      if (height <= 0 || waterDepthAt(origin.x + dx, origin.z + dz) > height) {
        grain.time = -1;
        continue;
      }
      this.position.setXYZ(count, origin.x + dx, origin.y + dy, origin.z + dz);
      this.tint.setXYZ(count, this.sand.r * light, this.sand.g * light, this.sand.b * light);
      count++;
    }
    this.mesh.geometry.setDrawRange(0, count);
    this.mesh.visible = count > 0;
    if (count) this.position.needsUpdate = this.tint.needsUpdate = true;
  }

  dispose() {
    this.mesh.geometry.dispose();
    this.mesh.material.dispose();
  }
}
