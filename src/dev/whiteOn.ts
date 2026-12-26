/**
 * Dev only (step 3): the game's own white water on the broken part of the test strip or of a recorded wave, which carry none. It is the Canyon's roller lens (`SpillingRoller`: its length, thickness, air and speed) as
 * `PhysicalSurfWater` gives it to a board: from the crest down the front, thickest at the crest, gone at its toe. It begins at the foam's line and grows by `grow` a metre behind it, as the game lets it grow along a crest.
 * There is still no falling lip, and the wave doesn't lose height.
 */
import { applyLens } from '../physics/PhysicalSurfWater';
import type { SurfWater, WaterSample } from '../physics/SurfWater';
import { ROLLER_DEFAULTS, createLensPoint, crestThickness, lensThickness, rollerLength } from '../wave/SpillingRoller';

/** What it asks of the wave: where its crest and foam are now, its height and how fast it runs to the beach, m/s. */
export interface Broken { time: number; readonly height: number; readonly speed: number; crestAt(time: number, x?: number): number; along(x: number, time: number): number; highAt?(x: number): number }
export interface WhiteOptions { grow?: number; steady?: boolean }

export class WhiteOn implements SurfWater {
  private offset = 0;
  private readonly lens = createLensPoint();
  constructor(readonly base: SurfWater, readonly wave: Broken, readonly own: WhiteOptions = {}) {}
  setSampleTime(offset: number): void { this.offset = offset; this.base.setSampleTime?.(offset); }
  addReaction(x: number, z: number, impulseX: number, impulseY: number, impulseZ: number): void { this.base.addReaction?.(x, z, impulseX, impulseY, impulseZ); }
  /** The lens at a place now; none beside the foam, behind its rear end and past its toe. */
  private at(x: number, z: number): number {
    const { wave, lens, own } = this, t = wave.time + this.offset, s = wave.along(x, t);
    lens.thickness = 0; if (s >= 0) return 0;
    const high = wave.highAt?.(x), H = high !== undefined && Number.isFinite(high) ? high : wave.height;
    // As far behind the foam's line as the wave ran since it broke there: from its birth's length to its full one over `growthDepths`, taken as the same way as the growth here.
    const g = Math.min(1, -s * (own.grow ?? ROLLER_DEFAULTS.shoulderSlope)), length = rollerLength(0, H, g, ROLLER_DEFAULTS), xi = (z - wave.crestAt(t, x)) / length;
    lens.thickness = lensThickness(xi, crestThickness(H, length, ROLLER_DEFAULTS), g, ROLLER_DEFAULTS.rearTaper);
    lens.rise = ROLLER_DEFAULTS.voidMean * lens.thickness; lens.g = g; lens.xi = xi; lens.flowX = 0; lens.flowZ = wave.speed;
    return lens.thickness;
  }
  surfaceAt(x: number, z: number): number { return this.base.surfaceAt(x, z) + (this.at(x, z) > 0 ? this.lens.rise : 0); }
  sampleAt(x: number, y: number, z: number, out: WaterSample): WaterSample {
    this.base.sampleAt(x, y, z, out);
    out.lensShare = out.lensFlowX = out.lensFlowZ = out.lensScale = out.lensThickness = out.lensReach = out.lensSpeedX = out.lensSpeedZ = out.lensGrip = undefined;
    if (this.at(x, z) <= 0) return out;
    out.surfaceY += this.lens.rise; out.waterDepth += this.lens.rise; out.breaking = 1;
    applyLens(out, y, this.lens, ROLLER_DEFAULTS.voidMean, out.flowX, out.flowZ, true, this.own.steady ?? true);
    return out;
  }
}
