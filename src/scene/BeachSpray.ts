import { MathUtils } from 'three';
import { SPRAY_STRIDE } from '../wave/SprayCloud';
import type { ParticleLevel } from '../wave/particleBudget';
import { SprayPoints } from './SprayPoints';
import type { WaterSurface } from './WaterSurface';

const CAPACITY = 96;

/** A short fan of spray from the edges of the sole. Reuse the game's drop
 * renderer, and the same contact times as the waves. No emitter while idle. */
export class BeachSpray {
  private readonly spray = new SprayPoints(CAPACITY);
  private readonly drops = { particles: new Float32Array(CAPACITY * SPRAY_STRIDE), count: 0 };
  readonly mesh = this.spray.mesh;

  constructor() {
    this.mesh.name = 'beach-foot-spray';
    this.mesh.visible = false;
  }

  update(water: Pick<WaterSurface, 'beachRipples' | 'beachDepthAt'>, heightAt: (x: number, z: number) => number,
    level: ParticleLevel) {
    const { beachStepCount, beachSteps, beachSoles } = water.beachRipples.uniforms;
    const { particles } = this.drops;
    this.drops.count = 0;
    const budget = level === 'high' ? 42 : level === 'medium' ? 24 : 12;
    for (let i = 0; i < beachStepCount.value; ++i) {
      const { x, y: z, z: t, w: strength } = beachSteps.value[i];
      if (t > 0.46) break;
      const depth = water.beachRipples.impactDepth[i];
      if (depth < 0.006 || strength < 0.16 || water.beachDepthAt(x, z) < 0.006) continue;
      const sole = beachSoles.value[i];
      const surface = heightAt(x, z) + depth;
      const kick = strength * MathUtils.smoothstep(depth, 0.006, 0.035);
      const n = Math.round(budget * Math.sqrt(kick));
      // World-locked phase and fixed sample order keep the same drops at
      // different frame rates, including when a second foot lands.
      for (let j = 0; j < n && this.drops.count < CAPACITY; ++j) {
        const a = 2.4 * j + x * 7.3 + z * 4.1;
        const outward = Math.sin(a), along = Math.cos(a);
        const u = 0.5 + 0.5 * Math.sin(17.7 * j + 2.8 * z);
        const v = 0.5 + 0.5 * Math.sin(11.9 * j - 1.7 * x);
        const age = t - 0.058 * v;
        const rise = age * ((0.4 + 1.8 * kick) * (0.32 + 0.68 * u) - 4.905 * age);
        if (age <= 0 || rise <= 0) continue;
        const spread = age * (0.32 + kick) * (0.35 + v);
        const side = outward * (0.058 + spread);
        const fore = along * (sole.w + 0.035 + spread) + 0.2 * age;
        const k = this.drops.count++ * SPRAY_STRIDE;
        particles[k] = x + fore * sole.x + side * sole.y;
        particles[k + 1] = surface + rise;
        particles[k + 2] = z + fore * sole.y - side * sole.x;
        particles[k + 3] = 0.012 + 0.024 * (1 - u);
        particles[k + 4] = MathUtils.smoothstep(rise, 0, 0.012) * (0.46 + 0.42 * v);
        particles[k + 5] = 0;
      }
    }
    this.mesh.visible = this.drops.count > 0;
    if (this.mesh.visible) this.spray.update(this.drops);
  }
}
