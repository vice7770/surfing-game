import { MathUtils } from 'three';
import { SPRAY_STRIDE } from '../wave/SprayCloud';
import type { ParticleLevel } from '../wave/particleBudget';
import { SprayPoints } from './SprayPoints';
import { sampleSurfaceFoam, type WaterSurface } from './WaterSurface';

type Shore = Pick<WaterSurface, 'grid' | 'surfaceData' | 'flowData' | 'beachDepthAt' | 'contactHeightAt'>;
const LIFE = 3;
const HZ = 10;
const LANES = 11;
const CAPACITY = LANES * (LIFE * HZ + 1);

/**
 * The last line of breaking water can be well beyond walking depth. Carry
 * a few fine wisps from its foam towards the beach. Each one leaves from a
 * fixed world position and lives on sea time, even if the walker turns away.
 * No contact is inferred from proximity to the beach.
 */
export class ShoreMist {
  readonly spray = new SprayPoints(CAPACITY);
  private readonly draw = { particles: new Float32Array(CAPACITY * SPRAY_STRIDE), count: 0 };
  private readonly wisps = Array.from({ length: CAPACITY }, () => ({
    born: -Infinity, x: 0, y: 0, z: 0, speed: 0, drift: 0, lift: 0, density: 0,
  }));
  private next = 0;
  private tick?: number;

  constructor() {
    this.spray.mesh.name = 'shore-mist';
    this.spray.mesh.visible = false;
  }

  clear(): void {
    this.spray.mesh.visible = false;
    this.tick = undefined;
    this.next = 0;
    for (const w of this.wisps) w.born = -Infinity;
  }

  update(water: Shore, position: { x: number; z: number }, time: number, wind: number, detail: ParticleLevel) {
    const tick = Math.floor(time * HZ);
    if (this.tick !== undefined && (tick < this.tick || tick - this.tick > HZ)) this.clear();
    // Fixed emission cadence, independent of the display frame rate.
    for (let t = (this.tick ?? tick - 1) + 1; t <= tick; t++) {
      const centre = Math.round(position.x / 1.5);
      const half = detail === 'high' ? 5 : detail === 'medium' ? 3 : 2;
      for (let lane = centre - half; lane <= centre + half; lane++) {
        this.emit(water, lane, Math.floor(position.z), t, wind);
      }
    }
    this.tick = tick;
    this.draw.count = 0;
    const p = this.draw.particles;
    for (const w of this.wisps) {
      const age = time - w.born;
      if (age <= 0 || age >= LIFE) continue;
      const i = this.draw.count++ * SPRAY_STRIDE;
      p[i] = w.x + w.drift * age;
      p[i + 1] = w.y + w.lift * (1 - Math.exp(-2.1 * age)) - 0.26 * age;
      p[i + 2] = w.z + age * w.speed;
      p[i + 3] = 0.46 + 0.42 * age;
      p[i + 4] = w.density * MathUtils.smoothstep(age, 0, 0.28) * (1 - MathUtils.smoothstep(age, 1.35, LIFE));
      p[i + 5] = 1;
    }
    this.spray.mesh.visible = this.draw.count > 0;
    if (this.draw.count) this.spray.update(this.draw);
  }

  private emit(water: Shore, lane: number, shore: number, tick: number, wind: number) {
    const phase = lane * 93.7 + tick * 2.4;
    const x = lane * 1.5 + 0.72 * Math.sin(phase);
    // Look past the fading foam of an earlier wave. Start at the most
    // aerated shallow band, preferring the nearest if two are equally strong.
    let strength = 0, speed = 0, source = shore;
    for (let z = shore; z >= shore - 18; --z) {
      const foam = sampleSurfaceFoam(water.surfaceData, water.grid, x, z);
      if (foam < 0.09) continue;
      const depth = water.beachDepthAt(x, z);
      if (depth < 0.05 || depth > 1.5) continue;
      // The second channel of the flow texture is shoreward velocity.
      const surge = sampleSurfaceFoam(water.flowData, water.grid, x, z);
      const drift = 0.83 * wind + MathUtils.clamp(surge, 0, 3);
      const lift = MathUtils.smoothstep(foam, 0.09, 0.26) * MathUtils.smoothstep(drift, 0.8, 4.5)
        * MathUtils.smoothstep(depth, 0.06, 0.28);
      if (lift <= strength) continue;
      strength = lift;
      speed = drift;
      source = z;
      if (strength >= 1) break;
    }
    if (strength < 0.04) return;
    const y = water.contactHeightAt(x, source);
    if (!Number.isFinite(y)) return;
    const w = this.wisps[this.next];
    this.next = (this.next + 1) % CAPACITY;
    w.born = tick / HZ;
    w.x = x;
    w.y = y + 0.08;
    w.z = source;
    w.speed = speed * (0.95 + 0.13 * Math.cos(phase * 2.37));
    w.drift = 0.39 * Math.sin(phase * 1.73);
    w.lift = (1.96 + 1.05 * Math.cos(phase * 3.13)) * (0.55 + 0.45 * strength);
    w.density = 0.14 * strength;
  }
}
