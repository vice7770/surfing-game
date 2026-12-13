import { MathUtils, Vector3, type Bone } from 'three';
import type { SprayPoints } from '../SprayPoints';
import type { OceanLevel } from './SurferWetness';

interface Cloud {
  x: number;
  y: number;
  z: number;
  inverseRadiusSq: number;
  dose: number;
  mist: boolean;
}

/**
 * Local airborne water for one wetness sample. Read just the live particles
 * drawn near the posed hips, so a distant break costs no per-vertex work.
 * Reuse the list across both body and hair, never retain a worker snapshot.
 */
export class SprayExposure {
  private readonly origin = new Vector3();
  private readonly clouds: Cloud[] = [];
  private count = 0;
  private elapsed = 0;
  private level!: OceanLevel;

  constructor(private readonly hips: Bone) {}

  read(sources: readonly SprayPoints[], level: OceanLevel, dt: number): boolean {
    this.origin.setFromMatrixPosition(this.hips.matrixWorld);
    this.count = 0;
    this.level = level;
    // A resumed frame cannot apply all of a time gap's spray in one hit.
    this.elapsed = Math.min(dt, 0.1);
    for (const spray of sources) spray.forEachAirborne(this.collect);
    return this.count > 0;
  }

  private readonly collect = (x: number, y: number, z: number, width: number, opacity: number, mist: boolean) => {
    // Drop clusters travel between samples. Include a small fringe around
    // them. Mist already spans a broad, soft disc in the spray shader.
    const radius = width * 0.5 + (mist ? 0 : 0.055);
    const reach = 1.65 + radius;
    const c = this.origin;
    if (Math.abs(x - c.x) > reach || Math.abs(z - c.z) > reach || Math.abs(y - c.y) > reach) return;
    const above = y - this.level(x, z);
    if (above <= -0.1) return;
    const cloud = this.clouds[this.count] ??= { x, y, z, inverseRadiusSq: 0, dose: 0, mist };
    this.count++;
    cloud.x = x;
    cloud.y = y;
    cloud.z = z;
    cloud.mist = mist;
    cloud.inverseRadiusSq = 1 / (radius * radius);
    // Dense drops leave spots immediately. Airborne mist builds up over
    // repeated passes. Near the surface the Rich spray is partly submerged.
    cloud.dose = (mist ? 2 : 18) * opacity * this.elapsed * MathUtils.smoothstep(above, -0.1, 0.35);
  };

  /** Fraction of the remaining dry material wetted at a world-space point. */
  at(p: Vector3): number {
    let dose = 0;
    for (let i = 0; i < this.count; i++) {
      const c = this.clouds[i];
      const r2 = ((p.x - c.x) ** 2 + (p.y - c.y) ** 2 + (p.z - c.z) ** 2) * c.inverseRadiusSq;
      if (r2 >= 1) continue;
      dose += c.dose * (c.mist ? (1 - Math.sqrt(r2)) ** 2 : 1 - r2);
    }
    return dose > 0 ? 1 - Math.exp(-dose) : 0;
  }
}
