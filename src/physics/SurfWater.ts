import type { BedMaterial } from '../wave/Bathymetry';
import type { TubeState } from '../wave/barrel/sweptContact';
import { settleNumbers } from './settleNumbers';


/**
 * How the flow at a sampled depth was obtained:
 * - `profile`: the linear-theory vertical profile of the depth-averaged flow (§1.10);
 * - `bore`: depth-averaged flow under breaking water, where the linear profile does not hold;
 * - `shallow`: depth-averaged flow where kh is too small to shape a profile;
 * - `dry` or `outside`: no water at the point, or no simulation there.
 */
export type FlowRegime = 'profile' | 'bore' | 'shallow' | 'dry' | 'outside';

/** The water at one world point, in SI units with x along shore, z toward the beach and y up. */
export interface WaterSample {
  surfaceY: number;
  /** Still-water depth over the bed, m (0 on land). */
  stillDepth: number;
  /** Depth of the water column at the point, m. */
  waterDepth: number;
  /** Height of the seabed, m (−∞ outside the domain). */
  bedY: number;
  wet: boolean;
  /** The point lies beyond the simulated water; the values are then only a flat-sea stand-in. */
  outsideDomain: boolean;
  slopeX: number;
  slopeZ: number;
  normalX: number;
  normalY: number;
  normalZ: number;
  /** Water velocity at the sampled depth, m/s. A physical vertical component is a reconstruction, not solver state. */
  flowX: number;
  flowY: number;
  flowZ: number;
  /**
   * The water's own material acceleration at the point, Du/Dt = ∂u/∂t + (u·∇)u, m/s² (C2's ruling 28, decision 8;
   * `flowAccel`). A water that knows it says so; absent, a body that needs it differences its own samples
   * (`BoardBody`'s `WATER_INERTIA`). C2's library zone (step 4) reads it from the case's own frames, weighed into the
   * sea's by the same share as the flow, so it is 0 where the library has no part in the water.
   */
  flowAccelX?: number;
  flowAccelY?: number;
  flowAccelZ?: number;
  regime: FlowRegime;
  /** Breaking strength B in [0, 1]. */
  breaking: number;
  /**
   * The share of the water that is air, 0–1: broken water's whitewater plume
   * (the wipeout spec, Part B). Bodies float and drag in the mixture, ρ(1 − α).
   * Waters without a plume leave it out (0).
   */
  voidFraction?: number;
  /** The turbulent kinetic energy at the point, m²/s² (the wipeout spec, Part B); absent is calm. */
  turbulence?: number;
  /**
   * Inside a roller lens (the Canyon roller lens, S3): the share of the lens's own flow in the flow here, S(ζ)·g, 0–1
   * (the flow is ū + share·(c·n̂ − ū)). Absent outside a lens, and wherever the water has none.
   */
  lensShare?: number;
  /**
   * In a roller lens, how much slower its water rises than `flowY` says, m/s: `flowY` is the rise of the water below, and the lens's, running faster
   * down the surface's slope, goes along the surface. Read by a fallen body with muscles alone (`SurfWaterBodyField`).
   */
  lensRise?: number;
  /**
   * In a roller lens's footprint, at any depth (S3): the lens's own water velocity along the shore and across it,
   * ū + g·(c·n̂ − ū), m/s, and its scale g. Absent outside a lens's footprint, and wherever the water has none.
   */
  lensFlowX?: number;
  lensFlowZ?: number;
  lensScale?: number;
  /**
   * In a roller lens's footprint (bottom-stop, 2026-10-29), what a board's froth drag reads: the lens's thickness there,
   * m, down from the surface (which stands on its top); where the point lies along it, ξ (0 at its crest, 1 at its toe,
   * negative behind); its own water's velocity, c·n̂, m/s; and its grip on the face there, Pa: the weight of its aerated
   * water along the slope, ρ(1 − ᾱ)·g·t·sin θ (Duncan's shear, Martins et al. 2018 eq. 1). Absent outside a footprint,
   * and where the water leaves them out (`?froth=old`).
   */
  lensThickness?: number;
  lensReach?: number;
  lensSpeedX?: number;
  lensSpeedZ?: number;
  lensGrip?: number;
  /** The seabed's unit normal (up on a flat bed), and what it is made of (the Teahupo'o Reef, Part C; absent: sand). */
  bedNormalX: number;
  bedNormalY: number;
  bedNormalZ: number;
  bedMaterial?: BedMaterial;
  /**
   * Where the swept barrel's surface lies over itself (the Padang Padang spec, Part B, PR 4; absent elsewhere). In the
   * curl's water, its underside below the point, m; in the tube's air, its underside and top above the point.
   */
  waterFloorY?: number;
  ceilingY?: number;
  ceilingTopY?: number;
  /**
   * Part D's tube riding (the spec's Coordination section): the curl's water is above the point, before touchdown; the
   * air between the point and the curl's underside, m; and the tube's state where it has thrown.
   */
  covered?: boolean;
  clearance?: number;
  tube?: TubeState;
  /**
   * Ruling 3 at the Wave Pool's straight Barrel (`PhysicalSurfWaterOptions.sweptInertia`; absent elsewhere): the point is in
   * the case's wall water, where a hull takes the water's own acceleration on its added mass (`BoardBody`).
   */
  wallWater?: true;
  /**
   * With `wallWater` (`PhysicalSurfWaterOptions.sweptFollow`; absent elsewhere): the hull takes the water's own material
   * acceleration there, Du/Dt = ∂u/∂t + (u·∇)u, not the flow's change along its path (`BoardBody`, `WATER_INERTIA`).
   */
  wallFollow?: true;
  /**
   * Ruling 3's rank 5 (`PhysicalSurfWaterOptions.sweptBuoy`; absent elsewhere): in the wall water past the slope clamp, the
   * buoyancy acts along the sample's normal at this many times the support (`patchForce`), not along the clamped slope.
   */
  buoyancyNormal?: number;
}

export type { TubeState };

export function createWaterSample(): WaterSample {
  return {
    surfaceY: 0, stillDepth: 0, waterDepth: 0, bedY: -Infinity, wet: false, outsideDomain: false, slopeX: 0, slopeZ: 0,
    normalX: 0, normalY: 1, normalZ: 0, flowX: 0, flowY: 0, flowZ: 0, flowAccelX: undefined, flowAccelY: undefined, flowAccelZ: undefined,
    regime: 'outside', breaking: 0, voidFraction: 0, turbulence: 0,
    bedNormalX: 0, bedNormalY: 1, bedNormalZ: 0, bedMaterial: 'sand', lensShare: undefined, lensRise: undefined, lensFlowX: undefined, lensFlowZ: undefined, lensScale: undefined, lensThickness: undefined, lensReach: undefined, lensSpeedX: undefined, lensSpeedZ: undefined, lensGrip: undefined,
    waterFloorY: undefined, ceilingY: undefined, ceilingTopY: undefined, covered: undefined, clearance: undefined, tube: undefined,
  };
}
// What a sample tells in some waters only is a number there: all samples are known as such from the first (`settleNumbers`).
{
  const first = createWaterSample() as unknown as Record<string, unknown>;
  for (const field of ['flowAccelX', 'flowAccelY', 'flowAccelZ', 'lensShare', 'lensRise', 'lensFlowX', 'lensFlowZ', 'lensScale', 'lensThickness', 'lensReach', 'lensSpeedX', 'lensSpeedZ', 'lensGrip']) first[field] = 0.5;
  settleNumbers(first);
}

/**
 * The one water-sampling interface for the board and the rider (board plan B0,
 * wave plan P4b): the renderer and every body sample the same field through
 * it, in world coordinates. A sample and the force applied from it belong to
 * the same fixed step.
 */
export interface SurfWater {
  /** The water at (x, z), with the flow at height `y` (clamped into the water column). */
  sampleAt(x: number, y: number, z: number, out: WaterSample): WaterSample;
  surfaceAt(x: number, z: number): number;
  /**
   * `sampleAt` as a board's own places ask it, some 1,200 of them a step: the same digits in all a board reads, and what it doesn't is not told. That is the
   * turbulence (0), the bed's tilt and material where the point is more than a metre over it (level sand), and the flow where the point is more than `reach` m
   * over the surface (0; and there `wet` may be told as false).
   */
  feltAt?(x: number, y: number, z: number, out: WaterSample, reach?: number): WaterSample;
  /**
   * Hand the water the reaction to impulse J, N·s, that it exerted on a body at
   * (x, z) this step: the water takes −J. A depth-averaged field can only take
   * the horizontal part; how an adapter treats the vertical part is its own.
   */
  addReaction(x: number, z: number, impulseX: number, impulseY: number, impulseZ: number): void;
  /**
   * The bodies integrate over the step that brought the water to its state. Before each substep the board says when its
   * samples are taken, s, relative to that state (−dt to 0), and 0 after its step. A water whose surface moves through
   * the step (the simulated sea) samples its surface at that time; one without it, or held, ignores it.
   */
  setSampleTime?(offset: number): void;
  /** How far ahead of a crest the foot of its own wave is looked for, m, where the next wave's trough comes sooner than the gauge's own reach (`waveFrame.ts`). */
  readonly troughReach?: number;
  /** Whether there is water at (x, y, z) that breaks at `least` or more: what `sampleAt` says there, for a gauge that asks nothing else. */
  breaksAt?(x: number, y: number, z: number, least: number): boolean;
}
