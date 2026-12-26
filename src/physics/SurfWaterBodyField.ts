import { Vector3 } from 'three';
import { eddyVelocity } from './eddies';
import type { BodyWaterField, BodyWaterSample } from './DetachedSurfer';
import { createWaterSample, type SurfWater } from './SurfWater';

/**
 * The detached surfer's water contract answered through the one `SurfWater`
 * seam, so the surfer and the board sample the same water (surfer plan S0).
 * With a clock, the turbulence's eddies join the flow (the wipeout spec, Part
 * B): each of the swimmer's seven points feels its own, where a board and a
 * rider, spanning several, would average them out.
 */
export class SurfWaterBodyField implements BodyWaterField {
  private readonly sample = createWaterSample();
  private readonly eddy = new Vector3();
  /** How far the water has carried the eddies since the fall began (`carry`), m: none as it ships, where they stand still in the world and the body is swept through them. */
  private readonly carried = new Vector3();
  /** Whether this fall's body is one with muscles (`carry`): only then does the foam's fast layer go along the surface. */
  private follows = false;

  constructor(private readonly water: SurfWater, private readonly clock?: () => number) {}

  /** With `?fallBody=muscles`: the eddies go with the water about the body, `flow` m/s for `dt` s. */
  carry(dt: number, flow: Readonly<Vector3>): void {
    this.carried.addScaledVector(flow, dt);
    this.follows = true;
  }

  /** The eddies back where they stand still: a fall begins, or a dive. */
  still(): void {
    this.carried.set(0, 0, 0);
    this.follows = false;
  }

  sampleAt(position: Readonly<Vector3>, out: BodyWaterSample): void {
    const sample = this.water.sampleAt(position.x, position.y, position.z, this.sample);
    out.surfaceY = sample.surfaceY;
    out.bedY = sample.bedY;
    out.flow.set(sample.flowX, sample.flowY, sample.flowZ);
    // The foam's fast layer goes along the surface, it does not blow up through it (`lensRise`): else it holds a body up on it.
    if (this.follows) out.flow.y += sample.lensRise ?? 0;
    const k = sample.turbulence ?? 0;
    if (this.clock && k > 0 && sample.wet && !sample.outsideDomain) {
      out.flow.add(eddyVelocity(position.x - this.carried.x, position.y - this.carried.y, position.z - this.carried.z, this.clock(), k, this.eddy));
    }
    out.wet = sample.wet;
    out.outsideDomain = sample.outsideDomain;
    out.breaking = sample.breaking;
    out.voidFraction = sample.voidFraction ?? 0;
    out.flowModel = sample.outsideDomain ? 'outside' : sample.wet ? 'reconstructed' : 'dry';
    out.bedNormal = (out.bedNormal ?? new Vector3()).set(sample.bedNormalX, sample.bedNormalY, sample.bedNormalZ);
    out.bedMaterial = sample.bedMaterial ?? 'sand';
  }
}
