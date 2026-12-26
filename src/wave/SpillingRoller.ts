/**
 * The roller lens (the Canyon roller lens, S3: docs/superpowers/plans/2026-10-06-canyon-roller-s3.md §2, after the
 * advisor's build recipe, docs/research/water-physics/notes/round3-whitewater-build/roller-build.md, "R3"): at a
 * spilling spot each wave's broken face carries a light lens of aerated water from its crest to its toe. The rider
 * meets it through the water sample (its top, its air and its flow) and both looks draw it.
 *
 * It reads the solver's surface and breaking and the spilling front, and never writes either (R3 §3.4): the water
 * never feels it. Per column it keeps up to ROLLER_SLOTS lenses, one per wave whose crest has broken there:
 * - a lens is seeded where its wave first breaks in the column (`SpillingFront.crestAt`), reached by the front or
 *   not, in any free slot, then follows its own crest, so it outlives the front's band; a live lens keeps its slot
 *   until it sheds, and only a full column makes an older wave's lens yield;
 * - each step a section along the column gives the crest, the trough, the toe, H and the bore's Froude number;
 * - its life follows the solver: born where B ≥ 0.3 and Fr₁ ≥ 1.45, grown over 6.5 breaker depths of travel, shed
 *   once Fr₁ < 1.3, B < 0.1 or a lost crest has held 0.2 s, and cut to the water in the swash;
 * - the front's mask decides where it is drawn and felt (Q1): behind the visible front, grown from S2's line.
 *
 * Its decision paths (thresholds, states and geometry) use only + − × ÷, √, floor, min and max (R3 §3.4), so every
 * client keeps the same lenses. Its table (`ROLLER_FIELD`) is what is drawn and felt, per slot and column: there each
 * wave's run of lenses along its crest lies in one slot, whatever slots its lenses are kept in (with `steady`, each
 * crest's run, whatever its wave numbers: `SteadyFoam`).
 */
import { AERATION } from './AerationField';
import { GRAVITY } from './dispersion';
import { OPEN_EDGE_REACH } from './ShallowWaterSolver';
import type { SpillingFront } from './SpillingFront';
import { ROLLER_FIELD, ROLLER_SLOTS, ROLLER_STRIDE } from './rollerTable';
import { SteadyFoam } from './steadyFoam';

export { ROLLER_FIELD, ROLLER_SLOTS, ROLLER_STRIDE };

/**
 * What a roller needs of a front to be born on it: its waves, and each one's crest per column (NaN where it has none).
 * A spilling front is one; so are a swept barrel's touchdowns (`TouchdownSeeds`, after-tube 2026-11-11), with the
 * 'solver' mask alone (the 'front' mask reads the spilling front's reach).
 */
export interface RollerSeeds {
  readonly waves: readonly { readonly id: number }[];
  crestAt(wave: number, column: number): number;
}

/** The solver fields the roller reads: its cell centres (row-major, iz * nx + ix; z toward the beach), depth and bed. */
export interface RollerGrid {
  readonly nx: number;
  readonly nz: number;
  readonly dx: number;
  readonly xCenters: ArrayLike<number>;
  readonly zCenters: ArrayLike<number>;
  readonly h: ArrayLike<number>;
  readonly bed: ArrayLike<number>;
  readonly restLevel: number;
}

export interface RollerOptions {
  /** Born where the solver's breaking on the face reaches this, B (R3 §1.4: the game's shared breaking line). */
  birthStrength: number;
  /** Shed where it falls below this: the solver has stopped dissipating (R3 §1.4). */
  shedStrength: number;
  /** Born from F = Fr₁² ≥ this: Fr₁ 1.45 (Tissier et al. 2012, after Chanson 2008). */
  birthFroude2: number;
  /** Shed below this: Fr₁ 1.3 (Tissier et al. 2012). */
  shedFroude2: number;
  /** A shedding condition must hold this long, s (R3 §1.4). */
  shedHold: number;
  /** It grows over this many breaker depths of travel (5–8, Svendsen 1984; 6.5 is P). */
  growthDepths: number;
  /** The stage's face slope: tan 25° at birth, tan 18.5° developed (Martins et al. 2018: 25° → 18–19°; the ramp is P). */
  tanBirth: number;
  tanDeveloped: number;
  /** Its water, K·H² (Martins et al. 2018: 0.33–0.36; the middle is P). */
  area: number;
  /** Its mean void fraction ᾱ (the owner, 2026-09-29; R3 §2.1). */
  voidMean: number;
  /** Behind the crest it tapers over this share of its length (Duncan's wake; P). */
  rearTaper: number;
  /** Its speed and length relax over this, s (R3 §1.1). */
  relax: number;
  /** Gaps under this between a wave's runs along the crest are closed, and runs under it dropped, m (R3 §1.6). */
  gap: number;
  /** Its scale changes by at most this per metre along the crest (R3 §1.6: 0.1 per 0.5 m slice). */
  shoulderSlope: number;
  /**
   * One crest: neighbouring columns' crests further apart than this, m, are not one crest's, so a normal's fit and a gap's
   * fill stop there (P: about a lens length, as the front's `crestReach`; the next crest lies a wavelength away).
   */
  crestJump: number;
  /** A tracked crest is the nearest maximum within this of where it should have moved, m (P). */
  trackWindow: number;
  /** The swash: a trough shallower than this, m, or a dry toe (P, R3 §1.4). */
  swashDepth: number;
  /** In the swash it sheds once its crest is slower than this, m/s (P, R3 §1.4). */
  stallSpeed: number;
  /** Shedding thins it with an e-folding time t_c / w_b: w_b, the bubbles' rise speed (`AERATION.riseSpeed`). */
  riseSpeed: number;
  /** A shedding lens is gone below this scale (P). */
  minG: number;
  /** No lens in this many columns at each open along-shore edge (`OPEN_EDGE_REACH`, the solver's stencils). */
  edgeColumns: number;
  /** Where it is drawn and felt: behind the visible front ('front', the advisor's Q1), or wherever the solver breaks. */
  mask: 'front' | 'solver';
  /**
   * What decides a birth at a seed: the solver's breaking and the bore's Froude number there ('solver', R3 §1.4–1.5), or
   * the seed alone ('seed': after a plunge the slice's own clock decides, R3 §1.4; ruling 11, after-tube 2026-11-11).
   */
  birthBy: 'solver' | 'seed';
  /**
   * Its scale at birth, 0–1: a spilling lens grows from nothing (0); a plunge hands its energy to the roller at once
   * (Svendsen 1984 §5), so the lens after one starts part-grown (ruling 11: 0.5, provisional).
   */
  birthScale: number;
  /** It does not start to shed sooner than this after its birth, s, but for a stall (ruling 11: one splash cycle after a plunge). */
  shedAfter: number;
  /**
   * How a section's Froude number is read: from the water's depths at its crest and its trough ('depths', R3 §1.1, the
   * Canyon's), or from its height over its trough's depth, r = 1 + H / h_trough ('height': the same on a level bed; on a
   * bed that falls away under the bore the trough's water is deeper by the bed's drop, which 'depths' reads as a weaker
   * bore; ruling 12, after-tube 2026-11-11).
   */
  froudeBy: 'depths' | 'height';
  /**
   * The table laid along each crest whatever its wave numbers, and kept from step to step (`?foamLayer=steady`,
   * `SteadyFoam`), in place of each number's own runs made afresh. Absent: as before.
   */
  steady?: boolean;
  /**
   * 'stage' (`?rollerToe=stage`): the lens drawn and felt is never longer than the stage's own length, H / tan θ_s: 2.1 H at
   * birth, 3 H developed (Martins et al. 2018: L_r tan θ ≈ H; Haller & Catalán 2009: 2.9 H). The section's toe is where the
   * water's face levels out, and on the metre grid a broken face is long and gentle: 5.8 H in the middle, twice a roller's.
   * It keeps its water, K·H², so it is as much thicker as it is shorter. Its life goes on by the section's length: its scale,
   * its shedding and its wave are the same. Absent: the section's length, as before.
   */
  toe?: 'stage';
}

/** The Canyon's roller: the plan's §2 with the advisor's rulings (§9). */
export const ROLLER_DEFAULTS: RollerOptions = {
  birthStrength: 0.3,
  shedStrength: 0.1,
  birthFroude2: 1.45 * 1.45,
  shedFroude2: 1.3 * 1.3,
  shedHold: 0.2,
  growthDepths: 6.5,
  tanBirth: 0.4663,
  tanDeveloped: 0.3346,
  area: 0.345,
  voidMean: 0.25,
  rearTaper: 0.3,
  relax: 0.3,
  gap: 4,
  shoulderSlope: 0.2,
  crestJump: 10,
  trackWindow: 2,
  swashDepth: 0.1,
  stallSpeed: 0.5,
  riseSpeed: AERATION.riseSpeed,
  minG: 0.01,
  edgeColumns: OPEN_EDGE_REACH,
  mask: 'front',
  birthBy: 'solver',
  birthScale: 0,
  shedAfter: 0,
  froudeBy: 'depths',
};

/** One wave's lens in a column as it stands, for the look (`SpillingCurl`, the Canyon spilling lip): read only. */
export interface RollerLensView {
  /** Its crest across shore, z_c (m), and its section's latest H (m). */
  crest: number;
  height: number;
  /** Its length L_r along its normal, m (NaN while unset): the section's, to the foot of the water's face. */
  length: number;
  /** The length it is drawn and felt by, m: L_r, or with `toe: 'stage'` at most the stage's. */
  layer: number;
  /** Its crest's normal n̂ (toward the beach) and its speed along it, m/s. */
  normalX: number;
  normalZ: number;
  speed: number;
}

export function createLensView(): RollerLensView {
  return { crest: Number.NaN, height: Number.NaN, length: Number.NaN, layer: Number.NaN, normalX: 0, normalZ: 1, speed: 0 };
}

/** The lens at a point: what the rider's water reads (`PhysicalSurfWater`). */
export interface LensPoint {
  /** Its thickness there, t, m: the top stands ᾱ·t over the solver's surface, the underside (1 − ᾱ)·t under it. */
  thickness: number;
  /** ᾱ·t, m. */
  rise: number;
  /** Its scale there, g_eff. */
  g: number;
  /** Its water's velocity, c·n̂, m/s. */
  flowX: number;
  flowZ: number;
  /** Where the point lies along it, ξ: 0 at its crest, 1 at its toe, negative behind the crest (bottom-stop, 2026-10-29). */
  xi?: number;
}

export function createLensPoint(): LensPoint {
  return { thickness: 0, rise: 0, g: 0, flowX: 0, flowZ: 0, xi: 0 };
}

/** What the rider's water reads from a roller (`PhysicalSurfWater`'s `roller` option). */
export interface RollerLens {
  readonly options: Pick<RollerOptions, 'voidMean'>;
  /** The drawn-and-felt lens at (x, z), the thickest of the slots; false where there is none. */
  lensAt(x: number, z: number, out: LensPoint): boolean;
  /** ᾱ·t there: how far its top stands over the solver's surface, m. */
  riseAt(x: number, z: number): number;
}

/** One lens's state, for tests and reports. */
export interface RollerLensState {
  state: 'active' | 'shedding';
  /** Its front wave's id. */
  wave: number;
  /** When it was born, s, and how far its crest has travelled since, along its normal, m. */
  birth: number;
  travel: number;
  /** How long a shedding condition has held, s. */
  hold: number;
  /** Its scale g, speed c (m/s, along its normal), length L_r (m) and crest z_c. */
  g: number;
  c: number;
  length: number;
  crest: number;
  /** Its section's latest H (m), trough depth h₁ (m) and F = Fr₁². */
  height: number;
  troughDepth: number;
  froude2: number;
}

/**
 * The roller as data (the plan's §5: the sea handover): its live lenses, each with its place and everything its next
 * step reads (its last section's H, h₁ and F too: they set its tracking window and its shedding while its crest is lost);
 * L_r null while unset. Its normals, sections and table are made afresh by its next step.
 */
export interface SpillingRollerState {
  columns: number;
  lenses: (Omit<RollerLensState, 'length'> & { column: number; slot: number; length: number | null })[];
}

/** A lens starting to shed (the advisor's Q3: Fr₁ and B are reported at every shedding). */
export interface RollerShed {
  time: number;
  column: number;
  slot: number;
  wave: number;
  froude2: number;
  /** B_front, NaN with the crest lost. */
  strength: number;
  reason: 'froude' | 'strength' | 'lost' | 'stall';
}

/** Sections are sampled every SAMPLE m along the column, linear between rows (R3 §1.1's "lite" analysis). */
const SAMPLE = 0.5;
/** A section reaches max(SECTION_REACH, 4 H) behind the crest and max(SECTION_REACH, 6 H) ahead, m (R3 §1.1). */
const SECTION_REACH = 10;
const BACK_HEIGHTS = 4;
const AHEAD_HEIGHTS = 6;
/** The toe: where −∂η/∂z has fallen to this share of its peak past the steepest point (Martins et al. 2018). */
const TOE_SHARE = 0.2;
/** A roller measured shorter than 4 Δx = 4 m is under-resolved: its length blends toward the stage's (R3 §1.3). */
const RESOLVED_LENGTH = 4;
/** Water shallower than this is dry, m: the renderer's convention (`PhysicalSurfWater`). */
const DRY = 0.01;
/** A hold within this of shedHold has held, s: a sum of steps' dt rounds just below it. */
const HOLD_SLACK = 1e-9;
/** The crest's normal fits the crests of up to this many columns each side. */
const NORMAL_REACH = 2;
/** The table's slot for a run too short to be drawn (`writeTable`); −1 is a run no slot was left for. */
const SHORT = -2;
/**
 * The toe's roughness d′max over h₁ (the look's, §4): 0.155 at Fr₁ 1.5 and 0.35 at 1.9, linear between, held within
 * 0.13–0.4 (Wang, Leng & Chanson 2017's mid-ranges; the owner ruled mid-range).
 */
const ROUGHNESS = { froudeLow: 1.5, low: 0.155, froudeHigh: 1.9, high: 0.35, min: 0.13, max: 0.4 } as const;

const NONE = 0;
const ACTIVE = 1;
const SHEDDING = 2;

/** The table's offsets, as plain numbers for the per-point reads. */
const CREST = ROLLER_FIELD.crest;
const LENGTH = ROLLER_FIELD.length;
const SCALE = ROLLER_FIELD.scale;
const THICKNESS = ROLLER_FIELD.thickness;
const FLOW_X = ROLLER_FIELD.flowX;
const FLOW_Z = ROLLER_FIELD.flowZ;

/** The lens's development φ: its travel over growthDepths breaker depths, at most 1 (Svendsen 1984). */
export function development(travel: number, breakerDepth: number, options: Pick<RollerOptions, 'growthDepths'>): number {
  const span = options.growthDepths * breakerDepth;
  if (!(span > 0)) return 1;
  return Math.min(1, Math.max(0, travel / span));
}

/** The stage's face slope tan θ_s: from tanBirth to tanDeveloped, linear in φ. */
export function stageSlope(phi: number, options: Pick<RollerOptions, 'tanBirth' | 'tanDeveloped'>): number {
  return options.tanBirth + (options.tanDeveloped - options.tanBirth) * phi;
}

/**
 * The roller's length L_r: the measured length L_m, blended toward the stage relation H / tan θ_s with weight
 * w = min(1, L_m / 4 m), Bacigaluppi's guard for under-resolved bores (R3 §1.3).
 */
export function rollerLength(measured: number, height: number, phi: number, options: Pick<RollerOptions, 'tanBirth' | 'tanDeveloped'>): number {
  const w = Math.min(1, Math.max(0, measured / RESOLVED_LENGTH));
  return w * measured + (1 - w) * (height / stageSlope(phi, options));
}

/** The longest a lens is drawn and felt with `toe: 'stage'`: the stage relation, H / tan θ_s. */
export function stageLength(height: number, phi: number, options: Pick<RollerOptions, 'tanBirth' | 'tanDeveloped'>): number {
  return height / stageSlope(phi, options);
}

/** The crest thickness t_c = 4K·H² / [π(1 − ᾱ)·L_r]: the quarter ellipse then holds K·H² of water (R3 §2.1). */
export function crestThickness(height: number, length: number, options: Pick<RollerOptions, 'area' | 'voidMean'>): number {
  if (!(height > 0 && length > 0)) return 0;
  return (4 * options.area * height * height) / (Math.PI * (1 - options.voidMean) * length);
}

/**
 * The thickness at ξ (0 at the crest, 1 at the toe): g·t_c·√(1 − ξ²), a quarter ellipse, thickest at the crest
 * (provisional in R3 §2.1; the advisor's Q2 ruling); behind the crest g·t_c·(1 − (ξ/ξ_b)²) (Duncan's wake; P).
 */
export function lensThickness(xi: number, crest: number, g: number, rearTaper: number): number {
  if (xi >= 0) return xi < 1 ? g * crest * Math.sqrt(1 - xi * xi) : 0;
  if (!(xi > -rearTaper)) return 0;
  const r = xi / rearTaper;
  return g * crest * (1 - r * r);
}

/** The toe's roughness d′max, m, for F = Fr₁² and trough depth h₁. */
export function toeRoughness(froude2: number, troughDepth: number): number {
  const froude = Math.sqrt(froude2 > 0 ? froude2 : 0);
  const share = ROUGHNESS.low + ((ROUGHNESS.high - ROUGHNESS.low) * (froude - ROUGHNESS.froudeLow)) / (ROUGHNESS.froudeHigh - ROUGHNESS.froudeLow);
  return Math.min(ROUGHNESS.max, Math.max(ROUGHNESS.min, share)) * (troughDepth > 0 ? troughDepth : 0);
}

/** A section of the solver's surface along one column (R3 §1.1). */
export interface RollerSection {
  /** The crest, the steepest point, the toe and the trough across shore, z, m. */
  crest: number;
  steepest: number;
  toe: number;
  trough: number;
  /** η at the crest and at the trough, m, and H, their difference. */
  crestLevel: number;
  troughLevel: number;
  height: number;
  /** The depth at the crest (h₂) and at the trough (h₁), m, and F = r(r + 1)/2 = Fr₁² with r = h₂/h₁. */
  crestDepth: number;
  troughDepth: number;
  froude2: number;
  /** B_front: the solver's largest breaking from the crest to the toe, ungated. */
  strength: number;
  /** Whether the toe lies in water shallower than the renderer's dry depth. */
  dryToe: boolean;
}

export function createSection(): RollerSection {
  return {
    crest: Number.NaN, steepest: Number.NaN, toe: Number.NaN, trough: Number.NaN, crestLevel: Number.NaN, troughLevel: Number.NaN,
    height: Number.NaN, crestDepth: Number.NaN, troughDepth: Number.NaN, froude2: Number.NaN, strength: 0, dryToe: false,
  };
}

/** Largest row whose centre is at or below z, clamped to [0, nz − 2] (the solver's `rowBelow`). */
function rowBelow(zCenters: ArrayLike<number>, nz: number, z: number): number {
  let low = 0;
  let high = nz - 1;
  while (high - low > 1) {
    const middle = (low + high) >> 1;
    if (zCenters[middle] <= z) low = middle;
    else high = middle;
  }
  return Math.min(low, nz - 2);
}

/** A cell field along one column at z, linear between rows. */
function columnValue(grid: RollerGrid, field: ArrayLike<number>, column: number, z: number): number {
  const { nx, nz, zCenters } = grid;
  const r = rowBelow(zCenters, nz, z);
  const t = Math.min(1, Math.max(0, (z - zCenters[r]) / (zCenters[r + 1] - zCenters[r])));
  return field[r * nx + column] * (1 - t) + field[(r + 1) * nx + column] * t;
}

/**
 * Reads sections of the solver's surface along a column (R3 §1.1, "lite"): η and h every 0.5 m, linear between rows;
 * the crest and the trough are the nearest extremes behind and ahead of the steepest point (Tissier et al. 2012), each
 * refined by a parabola through its three rows; the toe is where −∂η/∂z falls to 0.2 of its peak (Martins et al. 2018).
 */
export class SectionReader {
  /** How the Froude number is read (`RollerOptions.froudeBy`). */
  froudeBy: 'depths' | 'height' = 'depths';
  private eta = new Float64Array(0);
  private slope = new Float64Array(0);
  /** Every sample of the tank, z = (sampled + n)·SAMPLE: the row at or below it, and how far it lies on to the next one, 0 to 1. */
  private row = new Int32Array(0);
  private weight = new Float64Array(0);
  private sampled = 0;
  private sampledOn?: ArrayLike<number>;
  /** The most three rows in a line lie apart, m: a refined crest is no further from its sample. */
  private widest = 0;
  private first = 0;
  private refinedZ = 0;
  private refinedLevel = 0;

  /**
   * The section of `column` from `from − back` to `from + ahead`. A 'seed' starts from a breaking cell on the face:
   * the steepest point in reach, the crest behind it. A 'track' starts from where a crest should be: the nearest
   * maximum within `window` of it, the steepest point ahead of that. False when there is no crest or no face.
   */
  read(grid: RollerGrid, column: number, from: number, mode: 'seed' | 'track', back: number, ahead: number, window: number,
    strength: ArrayLike<number>, out: RollerSection): boolean {
    const { nx, nz, zCenters, h, bed } = grid;
    if (nz < 4 || !(from === from)) return false;
    const lo = Math.max(zCenters[0], from - back);
    const hi = Math.min(zCenters[nz - 1], from + ahead);
    const first = -Math.floor(-lo / SAMPLE);
    const count = Math.floor(hi / SAMPLE) - first + 1;
    if (count < 5) return false;
    this.reserve(count);
    this.first = first;
    this.sampleRows(zCenters, nz);
    const { eta, slope, row, weight } = this;
    const at = first - this.sampled;
    // A tracked crest lies within `window` of `from`, so nothing further behind it is asked for.
    const begin = mode === 'track' ? Math.max(0, Math.floor((from - window - this.widest) / SAMPLE) - first - 2) : 0;
    for (let k = begin; k < count; k += 1) {
      const t = weight[at + k];
      const i = row[at + k] * nx + column;
      const j = i + nx;
      eta[k] = (h[i] + bed[i]) * (1 - t) + (h[j] + bed[j]) * t;
    }
    // −∂η/∂z: positive down a face toward the beach; from `k` on.
    const slopes = (k: number) => {
      for (; k < count - 1; k += 1) slope[k] = (eta[k - 1] - eta[k + 1]) / (2 * SAMPLE);
      slope[count - 1] = (eta[count - 2] - eta[count - 1]) / SAMPLE;
    };
    let crestAt = -1;
    if (mode === 'track') {
      let nearest = Number.POSITIVE_INFINITY;
      for (let k = begin + 1; k < count - 1; k += 1) {
        if (!(eta[k] > eta[k - 1] && eta[k] >= eta[k + 1])) continue;
        const away = (first + k) * SAMPLE - from;
        if ((away < 0 ? -away : away) > window + this.widest) continue;
        this.refine(grid, column, k, true);
        const offset = this.refinedZ - from;
        const distance = offset < 0 ? -offset : offset;
        if (distance <= window && distance < nearest) {
          nearest = distance;
          crestAt = k;
          out.crest = this.refinedZ;
          out.crestLevel = this.refinedLevel;
        }
      }
      if (crestAt >= 0 && crestAt < count - 2) slopes(crestAt + 1);
    } else {
      slopes(1);
      let steepest = 1;
      for (let k = 2; k < count - 1; k += 1) if (slope[k] > slope[steepest]) steepest = k;
      if (!(slope[steepest] > 0)) return false;
      for (let k = steepest - 1; k >= 1 && crestAt < 0; k -= 1) if (eta[k] > eta[k - 1] && eta[k] >= eta[k + 1]) crestAt = k;
      if (crestAt >= 0) {
        this.refine(grid, column, crestAt, true);
        out.crest = this.refinedZ;
        out.crestLevel = this.refinedLevel;
      }
    }
    if (crestAt < 0 || crestAt >= count - 2) return false;
    // The face: its steepest point ahead of the crest, the nearest trough ahead of that, the toe between them.
    let steepest = crestAt + 1;
    for (let k = crestAt + 2; k < count; k += 1) if (slope[k] > slope[steepest]) steepest = k;
    const peak = slope[steepest];
    if (!(peak > 0)) return false;
    let troughAt = count - 1;
    for (let k = steepest + 1; k < count - 1; k += 1) {
      if (eta[k] < eta[k - 1] && eta[k] <= eta[k + 1]) {
        troughAt = k;
        break;
      }
    }
    if (troughAt < count - 1) {
      this.refine(grid, column, troughAt, false);
      out.trough = this.refinedZ;
      out.troughLevel = this.refinedLevel;
    } else {
      out.trough = (first + troughAt) * SAMPLE;
      out.troughLevel = eta[troughAt];
    }
    const threshold = TOE_SHARE * peak;
    let toe = out.trough;
    for (let k = steepest + 1; k <= troughAt; k += 1) {
      if (slope[k] <= threshold) {
        toe = (first + k - 1) * SAMPLE + (SAMPLE * (slope[k - 1] - threshold)) / (slope[k - 1] - slope[k]);
        break;
      }
    }
    if (toe > out.trough) toe = out.trough;
    out.steepest = (first + steepest) * SAMPLE;
    out.toe = toe;
    out.height = out.crestLevel - out.troughLevel;
    out.crestDepth = columnValue(grid, h, column, out.crest);
    out.troughDepth = columnValue(grid, h, column, out.trough);
    const ratio = !(out.troughDepth > 0) ? Number.POSITIVE_INFINITY : this.froudeBy === 'height' ? 1 + out.height / out.troughDepth : out.crestDepth / out.troughDepth;
    out.froude2 = (ratio * (ratio + 1)) / 2;
    // B_front: the solver's largest breaking from the crest's row to the toe's (ungated).
    let b = 0;
    for (let rr = rowBelow(zCenters, nz, out.crest); rr < nz; rr += 1) {
      const value = strength[rr * nx + column];
      if (value > b) b = value;
      if (zCenters[rr] >= toe) break;
    }
    out.strength = b;
    out.dryToe = !(columnValue(grid, h, column, toe) > DRY);
    return out.height > 0;
  }

  /** Grow the sample buffers to hold `count` samples. */
  private reserve(count: number): void {
    if (this.eta.length >= count) return;
    const size = Math.max(count, 2 * this.eta.length);
    this.eta = new Float64Array(size);
    this.slope = new Float64Array(size);
  }

  /** The tank's samples between its rows, worked out once: only the water changes from one section to the next. */
  private sampleRows(zCenters: ArrayLike<number>, nz: number): void {
    if (this.sampledOn === zCenters) return;
    this.sampledOn = zCenters;
    this.sampled = -Math.floor(-(zCenters[0] / SAMPLE));
    const count = Math.floor(zCenters[nz - 1] / SAMPLE) - this.sampled + 1;
    this.row = new Int32Array(count);
    this.weight = new Float64Array(count);
    let r = 0;
    for (let n = 0; n < count; n += 1) {
      const z = (this.sampled + n) * SAMPLE;
      while (r < nz - 2 && zCenters[r + 1] <= z) r += 1;
      this.row[n] = r;
      this.weight[n] = Math.min(1, Math.max(0, (z - zCenters[r]) / (zCenters[r + 1] - zCenters[r])));
    }
    this.widest = 0;
    for (let iz = 3; iz < nz; iz += 1) this.widest = Math.max(this.widest, zCenters[iz] - zCenters[iz - 3]);
  }

  /** The extreme near sample k: the vertex of the parabola through the nearest row and its neighbours, where they bracket one. */
  private refine(grid: RollerGrid, column: number, k: number, isMax: boolean): void {
    const { nx, nz, zCenters, h, bed } = grid;
    const level = (r: number) => h[r * nx + column] + bed[r * nx + column];
    this.refinedZ = (this.first + k) * SAMPLE;
    this.refinedLevel = this.eta[k];
    let r = this.row[this.first - this.sampled + k];
    if (this.weight[this.first - this.sampled + k] > 0 && (isMax ? level(r + 1) > level(r) : level(r + 1) < level(r))) r += 1;
    if (r < 1 || r > nz - 2) return;
    const za = zCenters[r - 1];
    const zb = zCenters[r];
    const zc = zCenters[r + 1];
    const ya = level(r - 1);
    const yb = level(r);
    const yc = level(r + 1);
    if (isMax ? !(yb >= ya && yb >= yc) : !(yb <= ya && yb <= yc)) return;
    const da = zb - za;
    const dc = zb - zc;
    const denominator = da * (yb - yc) - dc * (yb - ya);
    if (denominator === 0) {
      this.refinedZ = zb;
      this.refinedLevel = yb;
      return;
    }
    let z = zb - (0.5 * (da * da * (yb - yc) - dc * dc * (yb - ya))) / denominator;
    if (z < za) z = za;
    if (z > zc) z = zc;
    this.refinedZ = z;
    this.refinedLevel = (ya * (z - zb) * (z - zc)) / ((za - zb) * (za - zc)) + (yb * (z - za) * (z - zc)) / ((zb - za) * (zb - zc))
      + (yc * (z - za) * (z - zb)) / ((zc - za) * (zc - zb));
  }
}

/**
 * Along the crest, one slot's entries from `offset` in `table`, with each column's wave (−1: empty), in place (R3 §1.6):
 * - two waves' lenses never touch: at a seam the older wave's column is emptied, so nothing between columns mixes them;
 * - gaps under `gap` between runs of one wave are closed from the runs' ends where their crests lie within crestJump,
 *   and runs under `gap` are dropped;
 * - the scale changes by at most shoulderSlope per metre, from 0 outside the runs, so every run fades in at its ends.
 */
export function alongCrest(table: Float64Array, offset: number, waves: Int32Array, nx: number, dx: number,
  options: Pick<RollerOptions, 'gap' | 'shoulderSlope' | 'crestJump'>): void {
  const stride = ROLLER_STRIDE;
  const clear = (column: number) => {
    waves[column] = -1;
    table.fill(0, offset + column * stride, offset + (column + 1) * stride);
  };
  for (let column = 0; column + 1 < nx; column += 1) {
    const a = waves[column];
    const b = waves[column + 1];
    if (a < 0 || b < 0 || a === b) continue;
    clear(a < b ? column : column + 1);
  }
  let end = -1;
  for (let column = 0; column < nx; column += 1) {
    if (waves[column] < 0) continue;
    const jump = end >= 0 ? table[offset + column * stride + ROLLER_FIELD.crest] - table[offset + end * stride + ROLLER_FIELD.crest] : 0;
    if (end >= 0 && column - end > 1 && waves[column] === waves[end] && (column - end - 1) * dx < options.gap
      && jump <= options.crestJump && -jump <= options.crestJump) {
      for (let m = end + 1; m < column; m += 1) {
        const t = (m - end) / (column - end);
        for (let f = 0; f < stride; f += 1) {
          table[offset + m * stride + f] = table[offset + end * stride + f] * (1 - t) + table[offset + column * stride + f] * t;
        }
        waves[m] = waves[column];
      }
    }
    end = column;
  }
  for (let column = 0; column < nx;) {
    if (waves[column] < 0) {
      column += 1;
      continue;
    }
    let last = column;
    while (last + 1 < nx && waves[last + 1] === waves[column]) last += 1;
    if ((last - column + 1) * dx < options.gap) for (let m = column; m <= last; m += 1) clear(m);
    column = last + 1;
  }
  const rise = options.shoulderSlope * dx;
  const at = (column: number) => offset + column * stride + ROLLER_FIELD.scale;
  let previous = 0;
  for (let column = 0; column < nx; column += 1) {
    if (waves[column] < 0) {
      previous = 0;
      continue;
    }
    if (table[at(column)] > previous + rise) table[at(column)] = previous + rise;
    previous = table[at(column)];
  }
  previous = 0;
  for (let column = nx - 1; column >= 0; column -= 1) {
    if (waves[column] < 0) {
      previous = 0;
      continue;
    }
    if (table[at(column)] > previous + rise) table[at(column)] = previous + rise;
    previous = table[at(column)];
  }
}

/** The roller lenses of a spilling spot's waves (see the module's comment). */
export class SpillingRoller implements RollerLens {
  readonly options: RollerOptions;
  /** What is drawn and felt: ROLLER_SLOTS × nx entries of ROLLER_STRIDE values (`ROLLER_FIELD`), slot-major. */
  readonly table: Float64Array;
  /**
   * Since the start: lenses born, lenses starting to shed, lenses that yielded their slot in a full column to a newer
   * wave's, lens-steps the front's mask held back, sections where the solver's breaking and the bore's Froude number
   * disagree on breaking (R3 §1.5; outside the swash), and lens-steps the table had no slot for (a wave's run along its
   * crest overlapping ROLLER_SLOTS others').
   */
  readonly counts = { born: 0, shed: 0, overflow: 0, masked: 0, disagree: 0, crowded: 0 };
  /** Called as each lens starts to shed (the advisor's Q3). */
  onShed?: (event: RollerShed) => void;

  // Each lens's state, by slot * nx + column.
  private readonly state: Uint8Array;
  private readonly wave: Int32Array;
  private readonly birth: Float64Array;
  private readonly travel: Float64Array;
  private readonly hold: Float64Array;
  private readonly scale: Float64Array;
  private readonly speed: Float64Array;
  private readonly length: Float64Array;
  private readonly crest: Float64Array;
  private readonly height: Float64Array;
  private readonly troughDepth: Float64Array;
  private readonly froude2: Float64Array;
  // This step's sections and normals.
  private readonly found: Uint8Array;
  private readonly fresh: Uint8Array;
  private readonly nextCrest: Float64Array;
  private readonly toe: Float64Array;
  private readonly strength: Float64Array;
  private readonly dryToe: Uint8Array;
  private readonly normalX: Float64Array;
  private readonly normalZ: Float64Array;
  /** The table's wave per slot and column (−1: empty). */
  private readonly tableWaves: Int32Array;
  // This step's table: each lens's drawn scale and length (scale −1: not drawn), and its run along its wave's crest;
  // each run's columns and table slot, in the order they start; the waves with a run, and their latest.
  private readonly drawnScale: Float64Array;
  private readonly drawnLength: Float64Array;
  /** The length each lens is drawn and felt by, m: `length` itself, or with `toe: 'stage'` that and at most the stage's. */
  private readonly layerLength: Float64Array;
  private readonly lensRun: Int32Array;
  private readonly runStart: Int32Array;
  private readonly runEnd: Int32Array;
  private readonly runSlot: Int32Array;
  private readonly openWaves: Int32Array;
  private readonly openRuns: Int32Array;
  /** Wave `id`'s lenses in the columns about one, for its normal (`normal`). */
  private readonly nearby = new Int32Array(2 * NORMAL_REACH + 1);
  /** The last column each table slot holds this step. */
  private readonly slotEnd = new Int32Array(ROLLER_SLOTS);
  private readonly reader = new SectionReader();
  private readonly section = createSection();
  /** With `steady`: the layer kept along the crests. */
  private readonly layer?: SteadyFoam;
  /** The lens `thicknessAt` picked: its scale and its water's velocity. */
  private pickG = 0;
  /** The picked lens's ξ at the point (`LensPoint.xi`). */
  private pickXi = 0;
  private pickFlowX = 0;
  private pickFlowZ = 0;

  constructor(private readonly grid: RollerGrid, options: Partial<RollerOptions> = {}) {
    this.options = { ...ROLLER_DEFAULTS, ...options };
    this.reader.froudeBy = this.options.froudeBy;
    const size = ROLLER_SLOTS * grid.nx;
    this.table = new Float64Array(size * ROLLER_STRIDE);
    this.state = new Uint8Array(size);
    this.wave = new Int32Array(size).fill(-1);
    this.birth = new Float64Array(size);
    this.travel = new Float64Array(size);
    this.hold = new Float64Array(size);
    this.scale = new Float64Array(size);
    this.speed = new Float64Array(size);
    this.length = new Float64Array(size);
    this.crest = new Float64Array(size);
    this.height = new Float64Array(size);
    this.troughDepth = new Float64Array(size);
    this.froude2 = new Float64Array(size);
    this.found = new Uint8Array(size);
    this.fresh = new Uint8Array(size);
    this.nextCrest = new Float64Array(size);
    this.toe = new Float64Array(size);
    this.strength = new Float64Array(size);
    this.dryToe = new Uint8Array(size);
    this.normalX = new Float64Array(size);
    this.normalZ = new Float64Array(size).fill(1);
    this.tableWaves = new Int32Array(size).fill(-1);
    this.drawnScale = new Float64Array(size);
    this.drawnLength = new Float64Array(size);
    this.layerLength = this.options.toe === 'stage' ? new Float64Array(size) : this.length;
    this.lensRun = new Int32Array(size);
    this.runStart = new Int32Array(size);
    this.runEnd = new Int32Array(size);
    this.runSlot = new Int32Array(size);
    this.openWaves = new Int32Array(size);
    this.openRuns = new Int32Array(size);
    if (this.options.steady) this.layer = new SteadyFoam(grid.nx, grid.dx, this.options);
  }

  /**
   * One step, after the front's (`SpillingFront.update`, whose waves, crests and reach it reads): each lens follows its
   * crest, each wave seeds lenses where it breaks, then each lens's speed, life and shape, and the table.
   * `strength` is the solver's breaking (ungated); `breakerDepth` is h_b, m.
   */
  update(time: number, dt: number, front: SpillingFront | RollerSeeds, strength: ArrayLike<number>, breakerDepth: number): void {
    const { grid, options, section, reader } = this;
    const { nx } = grid;
    const first = Math.min(nx, Math.max(0, options.edgeColumns));
    const last = nx - first;
    const step = dt > 0 ? dt : 0;
    this.found.fill(0);
    this.fresh.fill(0);
    // Each lens follows its own crest: the nearest maximum within trackWindow of where it should have moved.
    for (let slot = 0; slot < ROLLER_SLOTS; slot += 1) {
      for (let column = first; column < last; column += 1) {
        const lens = slot * nx + column;
        if (this.state[lens] === NONE) continue;
        const height = this.height[lens] > 0 ? this.height[lens] : 0;
        const back = Math.max(SECTION_REACH, BACK_HEIGHTS * height) + options.trackWindow;
        const ahead = Math.max(SECTION_REACH, AHEAD_HEIGHTS * height) + options.trackWindow;
        const from = this.crest[lens] + this.speed[lens] * step;
        if (reader.read(grid, column, from, 'track', back, ahead, options.trackWindow, strength, section)) this.take(lens);
      }
    }
    // Each of the front's waves seeds a lens where it breaks in a column it has none in: born where the solver's
    // breaking and the bore's Froude number both say the bore breaks (R3 §1.4–1.5), in a free slot (`room`).
    const reach = SECTION_REACH + options.trackWindow;
    for (let k = 0; k < front.waves.length; k += 1) {
      const id = front.waves[k].id;
      for (let column = first; column < last; column += 1) {
        const seed = front.crestAt(k, column);
        if (!(seed === seed)) continue;
        if (this.has(column, id)) continue;
        const lens = this.room(column, id);
        if (lens < 0) continue;
        if (!reader.read(grid, column, seed, 'seed', reach, reach, options.trackWindow, strength, section)) continue;
        const swash = section.troughDepth < options.swashDepth || section.dryToe;
        const kennedy = section.strength >= options.birthStrength;
        const froude = swash || section.froude2 >= options.birthFroude2;
        if (!swash && kennedy !== froude) this.counts.disagree += 1;
        if (options.birthBy === 'solver' && !(kennedy && froude)) continue;
        if (this.state[lens] !== NONE) {
          this.counts.overflow += 1;
          this.clearLens(lens);
        }
        this.state[lens] = ACTIVE;
        this.wave[lens] = id;
        this.birth[lens] = time;
        this.travel[lens] = options.birthScale > 0 ? options.birthScale * options.growthDepths * (breakerDepth > 0 ? breakerDepth : 0) : 0;
        this.hold[lens] = 0;
        this.scale[lens] = options.birthScale > 0 ? options.birthScale : 0;
        this.speed[lens] = Math.sqrt(GRAVITY * (breakerDepth > 0 ? breakerDepth : 0));
        this.length[lens] = Number.NaN;
        this.crest[lens] = section.crest;
        this.take(lens);
        this.fresh[lens] = 1;
        this.counts.born += 1;
      }
    }
    // A lost crest coasts at its speed.
    for (let lens = 0; lens < this.state.length; lens += 1) {
      if (this.state[lens] !== NONE && this.found[lens] === 0) this.nextCrest[lens] = this.crest[lens] + this.speed[lens] * step;
    }
    // Every normal from this step's crests first, so no lens's fate this step turns its neighbours'.
    for (let slot = 0; slot < ROLLER_SLOTS; slot += 1) {
      for (let column = first; column < last; column += 1) if (this.state[slot * nx + column] !== NONE) this.normal(slot * nx + column, column, first, last);
    }
    for (let slot = 0; slot < ROLLER_SLOTS; slot += 1) {
      for (let column = first; column < last; column += 1) {
        const lens = slot * nx + column;
        if (this.state[lens] === NONE) continue;
        if (!this.advance(lens, column, slot, time, step, breakerDepth)) continue;
        this.shape(lens, step, breakerDepth);
        this.limit(lens, breakerDepth);
      }
    }
    this.writeTable(time, front, first, last, step, breakerDepth);
  }

  /**
   * No lenses and an empty table: a sea taken over without the roller's state starts it afresh (the plan's §5: a donor
   * without it leaves no lenses; they come back with the next onsets). The counts run on.
   */
  reset(): void {
    for (let lens = 0; lens < this.state.length; lens += 1) this.clearLens(lens);
    this.table.fill(0);
    this.tableWaves.fill(-1);
    this.layer?.reset();
  }

  /** The live lenses as data, exact (see `SpillingRollerState`). */
  exportState(): SpillingRollerState {
    const { nx } = this.grid;
    const lenses: SpillingRollerState['lenses'] = [];
    for (let slot = 0; slot < ROLLER_SLOTS; slot += 1) {
      for (let column = 0; column < nx; column += 1) {
        const lens = this.lens(column, slot);
        if (lens) lenses.push({ ...lens, column, slot, length: lens.length === lens.length ? lens.length : null });
      }
    }
    return { columns: nx, lenses };
  }

  /**
   * Takes over another roller's lenses (`exportState`), on the same grid with the same options: its next step goes on
   * as the donor's does. Until then its table is empty.
   */
  importState(state: SpillingRollerState): void {
    const { nx } = this.grid;
    if (state.columns !== nx) throw new Error(`A roller from another tank (${state.columns} columns, not ${nx})`);
    this.reset();
    for (const lens of state.lenses) {
      if (!(lens.column >= 0 && lens.column < nx && lens.slot >= 0 && lens.slot < ROLLER_SLOTS)) throw new Error('A roller lens off the grid');
      const i = lens.slot * nx + lens.column;
      this.state[i] = lens.state === 'active' ? ACTIVE : SHEDDING;
      this.wave[i] = lens.wave;
      this.birth[i] = lens.birth;
      this.travel[i] = lens.travel;
      this.hold[i] = lens.hold;
      this.scale[i] = lens.g;
      this.speed[i] = lens.c;
      this.length[i] = lens.length ?? Number.NaN;
      this.crest[i] = lens.crest;
      this.height[i] = lens.height;
      this.troughDepth[i] = lens.troughDepth;
      this.froude2[i] = lens.froude2;
    }
  }

  /** The drawn-and-felt lens at (x, z): the thickest of the slots, cut to half the water's depth (the swash's rule). */
  lensAt(x: number, z: number, out: LensPoint): boolean {
    const thickness = this.thicknessAt(x, z, true);
    if (!(thickness > 0)) {
      out.thickness = 0;
      out.rise = 0;
      out.g = 0;
      out.flowX = 0;
      out.flowZ = 0;
      return false;
    }
    out.thickness = thickness;
    out.rise = this.options.voidMean * thickness;
    out.g = this.pickG;
    out.xi = this.pickXi;
    out.flowX = this.pickFlowX;
    out.flowZ = this.pickFlowZ;
    return true;
  }

  riseAt(x: number, z: number): number {
    const thickness = this.thicknessAt(x, z, false);
    return thickness > 0 ? this.options.voidMean * thickness : 0;
  }

  /** The lens in `column`'s `slot`, or none. */
  lens(column: number, slot: number): RollerLensState | undefined {
    if (!(column >= 0 && column < this.grid.nx && slot >= 0 && slot < ROLLER_SLOTS)) return undefined;
    const lens = slot * this.grid.nx + column;
    if (this.state[lens] === NONE) return undefined;
    return {
      state: this.state[lens] === ACTIVE ? 'active' : 'shedding', wave: this.wave[lens], birth: this.birth[lens],
      travel: this.travel[lens], hold: this.hold[lens], g: this.scale[lens], c: this.speed[lens], length: this.length[lens],
      crest: this.crest[lens], height: this.height[lens], troughDepth: this.troughDepth[lens], froude2: this.froude2[lens],
    };
  }

  /**
   * The table's lenses' reach across shore, z from `low` to `high` (empty: low +∞, high −∞): no lens lies outside it,
   * between columns or at them, so a pass over many points (the render nodes) can skip the rows beyond it.
   */
  extentZ(out: { low: number; high: number }): { low: number; high: number } {
    const { table, options } = this;
    out.low = Number.POSITIVE_INFINITY;
    out.high = Number.NEGATIVE_INFINITY;
    for (let o = 0; o < table.length; o += ROLLER_STRIDE) {
      if (!(table[o + ROLLER_FIELD.scale] > 0)) continue;
      const crest = table[o + ROLLER_FIELD.crest];
      const length = table[o + ROLLER_FIELD.length];
      out.low = Math.min(out.low, crest - options.rearTaper * length);
      out.high = Math.max(out.high, crest + length);
    }
    return out;
  }

  /**
   * The across-shore span at `x` outside which `riseAt(x, z)` and `lensAt(x, z)` find no lens, for every z (empty:
   * low +∞, high −∞): a pass over a row of points at fixed x (the render nodes' columns) asks only between. It spans
   * every live slot's lens in the two columns `thicknessAt` reads at x, crest − taper·length to crest + length, which
   * holds each slot's blend of them, widened far past rounding (the M1 CPU study, 2026-10-19).
   */
  reachAt(x: number, out: { low: number; high: number }): { low: number; high: number } {
    const { grid, table } = this;
    const { nx, dx } = grid;
    out.low = Number.POSITIVE_INFINITY;
    out.high = Number.NEGATIVE_INFINITY;
    // As `thicknessAt` finds its columns.
    const gx = (x - grid.xCenters[0]) / dx;
    if (!(gx >= 0 && gx <= nx - 1) || nx < 2) return out;
    const i0 = Math.min(nx - 2, Math.floor(gx));
    let crestLow = Number.POSITIVE_INFINITY;
    let crestHigh = Number.NEGATIVE_INFINITY;
    let longest = 0;
    for (let slot = 0; slot < ROLLER_SLOTS; slot += 1) {
      for (let o = (slot * nx + i0) * ROLLER_STRIDE, end = o + 2 * ROLLER_STRIDE; o < end; o += ROLLER_STRIDE) {
        // An empty entry adds nothing to a blend (its weight is 0), and a crest that is not finite never places a lens.
        if (!(table[o + SCALE] > 0)) continue;
        const crest = table[o + CREST];
        if (!Number.isFinite(crest)) continue;
        crestLow = Math.min(crestLow, crest);
        crestHigh = Math.max(crestHigh, crest);
        // A blend's length is at most its longest; one that is not positive places no lens.
        if (table[o + LENGTH] > longest) longest = table[o + LENGTH];
      }
    }
    if (!(longest > 0) || !(crestLow <= crestHigh)) return out;
    const taper = Math.max(0, this.options.rearTaper);
    const pad = 1e-3 + 1e-9 * (2 * Math.max(crestHigh, -crestHigh, crestLow, -crestLow) + longest);
    out.low = crestLow - taper * longest - pad;
    out.high = crestHigh + longest + pad;
    return out;
  }

  /**
   * `riseAt` over a whole grid of points, `nodes` columns from `x0` and `lines` rows from `z0`, both `spacing` apart: `visit(line, node, rise)`
   * for each point where it is above 0, column by column, with the same bits. What a column's lenses are at its x is worked out once for all
   * its rows, and only the rows its lenses reach are asked (sea-step-30 and sea-kernels, 2026-12-26).
   */
  eachRise(x0: number, z0: number, spacing: number, nodes: number, lines: number, visit: (line: number, node: number, rise: number) => void): void {
    const { grid, table, options } = this;
    const { nx, nz, dx, xCenters, zCenters, h } = grid;
    if (nx < 2) return;
    const reach = this.extentZ({ low: 0, high: 0 });
    if (!(reach.low <= reach.high)) return;
    const taper = options.rearTaper;
    const span = { low: 0, high: 0 };
    // The lines within a stretch of z, and one to spare at either end: each still asks its own z.
    const from = (low: number) => Math.max(0, Math.floor((low - z0) / spacing) - 1);
    const to = (high: number) => Math.min(lines - 1, Math.floor((high - z0) / spacing) + 2);
    const first = from(reach.low);
    const last = to(reach.high);
    // The water's row at each of those lines and how far on from it the line lies, for all the columns.
    const rows = new Int32Array(Math.max(0, last - first + 1));
    const shares = new Float64Array(rows.length);
    for (let line = first; line <= last; line += 1) {
      const z = z0 + line * spacing;
      const iz = rowBelow(zCenters, nz, z);
      rows[line - first] = iz;
      shares[line - first] = Math.min(1, Math.max(0, (z - zCenters[iz]) / (zCenters[iz + 1] - zCenters[iz])));
    }
    // The column's lenses, three numbers each.
    const lenses = new Float64Array(ROLLER_SLOTS * 3);
    for (let node = 0; node < nodes; node += 1) {
      const x = x0 + node * spacing;
      this.reachAt(x, span);
      if (!(span.low <= span.high)) continue;
      const gx = (x - xCenters[0]) / dx;
      const i0 = Math.min(nx - 2, Math.floor(gx));
      const tx = gx - i0;
      let end = 0;
      for (let slot = 0; slot < ROLLER_SLOTS; slot += 1) {
        const o0 = (slot * nx + i0) * ROLLER_STRIDE;
        const o1 = o0 + ROLLER_STRIDE;
        const g0 = table[o0 + SCALE];
        const g1 = table[o1 + SCALE];
        const live0 = g0 > 0;
        const live1 = g1 > 0;
        if (!live0 && !live1) continue;
        // As `thicknessAt` blends them.
        const w0 = live0 ? (live1 ? 1 - tx : 1) : 0;
        const w1 = 1 - w0;
        const length = w0 * table[o0 + LENGTH] + w1 * table[o1 + LENGTH];
        if (!(length > 0)) continue;
        const g = (1 - tx) * (live0 ? g0 : 0) + tx * (live1 ? g1 : 0);
        lenses[end] = w0 * table[o0 + CREST] + w1 * table[o1 + CREST];
        lenses[end + 1] = length;
        lenses[end + 2] = g * (w0 * table[o0 + THICKNESS] + w1 * table[o1 + THICKNESS]);
        end += 3;
      }
      if (end === 0) continue;
      for (let lens = 0; lens < end; lens += 3) for (let line = Math.max(first, from(Math.max(span.low, lenses[lens] - taper * lenses[lens + 1]))),
        until = Math.min(last, to(Math.min(span.high, lenses[lens] + lenses[lens + 1]))); line <= until; line += 1) {
        const z = z0 + line * spacing;
        if (!(z >= reach.low && z <= reach.high && z >= span.low && z <= span.high)) continue;
        const own = (z - lenses[lens]) / lenses[lens + 1];
        if (!(own > -taper && own < 1)) continue;
        let best = 0;
        for (let k = 0; k < end; k += 3) {
          const xi = (z - lenses[k]) / lenses[k + 1];
          if (!(xi > -taper && xi < 1)) continue;
          if (k < lens) {
            // An earlier lens reaches this point too, and has given it the best of them all.
            best = 0;
            break;
          }
          let thickness: number;
          if (xi >= 0) thickness = lenses[k + 2] * Math.sqrt(1 - xi * xi);
          else {
            const r = xi / taper;
            thickness = lenses[k + 2] * (1 - r * r);
          }
          if (thickness > best) best = thickness;
        }
        if (!(best > 0)) continue;
        const tz = shares[line - first];
        const i = rows[line - first] * nx + i0;
        const half = 0.5 * ((h[i] * (1 - tx) + h[i + 1] * tx) * (1 - tz) + (h[i + nx] * (1 - tx) + h[i + nx + 1] * tx) * tz);
        if (best > half) best = half > 0 ? half : 0;
        if (best > 0) visit(line, node, options.voidMean * best);
      }
    }
  }

  /**
   * Wave `id`'s lens in `column`, in whatever slot it is kept, as its last step left it (the Canyon spilling lip's look,
   * `SpillingCurl`, reads it and never writes): false where the wave has none there.
   */
  lensOf(column: number, id: number, out: RollerLensView): boolean {
    if (!(column >= 0 && column < this.grid.nx)) return false;
    const lens = this.find(column, id);
    if (lens < 0) return false;
    out.crest = this.crest[lens];
    out.height = this.height[lens];
    out.length = this.length[lens];
    out.layer = this.layerLength[lens];
    out.normalX = this.normalX[lens];
    out.normalZ = this.normalZ[lens];
    out.speed = this.speed[lens];
    return true;
  }

  /**
   * The entry the table would hold for the lens in `column`'s lens `slot` at the last step, seated or not (`ROLLER_FIELD`,
   * written at `offset` in `into` as `writeTable` writes a seated one), and its wave; −1, and nothing written, where the
   * lens is not drawn (none, masked by the front, or no length). Reads only: the drawn band by crest
   * (`?foamBody=band`, `drawnBand.ts`) seats every live lens, not only those the table had room for.
   */
  lensEntry(column: number, slot: number, into: Float32Array, offset: number): number {
    if (!(column >= 0 && column < this.grid.nx && slot >= 0 && slot < ROLLER_SLOTS)) return -1;
    const lens = slot * this.grid.nx + column;
    if (this.state[lens] === NONE || !(this.drawnScale[lens] >= 0) || !(this.layerLength[lens] > 0)) return -1;
    const { options } = this;
    const speed = this.speed[lens];
    into[offset + ROLLER_FIELD.crest] = this.crest[lens];
    into[offset + ROLLER_FIELD.length] = this.drawnLength[lens] / this.normalZ[lens];
    into[offset + ROLLER_FIELD.scale] = this.drawnScale[lens];
    into[offset + ROLLER_FIELD.thickness] = crestThickness(this.height[lens], this.layerLength[lens], options);
    into[offset + ROLLER_FIELD.flowX] = speed * this.normalX[lens];
    into[offset + ROLLER_FIELD.flowZ] = speed * this.normalZ[lens];
    into[offset + ROLLER_FIELD.troughDepth] = this.troughDepth[lens];
    into[offset + ROLLER_FIELD.roughness] = toeRoughness(this.froude2[lens], this.troughDepth[lens]);
    return this.wave[lens];
  }

  /** The wave whose lens the table holds in `column`'s `slot`, or −1. */
  tableWave(column: number, slot: number): number {
    if (!(column >= 0 && column < this.grid.nx && slot >= 0 && slot < ROLLER_SLOTS)) return -1;
    return this.tableWaves[slot * this.grid.nx + column];
  }

  /** Whether wave `id` has a lens in `column`, in any slot. */
  private has(column: number, id: number): boolean {
    return this.find(column, id) >= 0;
  }

  /** Wave `id`'s lens in `column` (its index), or −1. */
  private find(column: number, id: number): number {
    for (let slot = 0; slot < ROLLER_SLOTS; slot += 1) {
      const lens = slot * this.grid.nx + column;
      if (this.state[lens] !== NONE && this.wave[lens] === id) return lens;
    }
    return -1;
  }

  /**
   * Where wave `id` seeds a lens in `column` (its index), or −1. A free slot, from its own (id mod ROLLER_SLOTS) on: a
   * live lens is never taken while its column has room, so a lens carrying a rider stays until it sheds. In a full
   * column only a wave newer than all its lenses makes one yield (an overflow), a shedding one before an active one,
   * then the oldest; so a wave that lost its place never takes another's back.
   */
  private room(column: number, id: number): number {
    const { nx } = this.grid;
    const own = id % ROLLER_SLOTS;
    for (let k = 0; k < ROLLER_SLOTS; k += 1) {
      const lens = ((own + k) % ROLLER_SLOTS) * nx + column;
      if (this.state[lens] === NONE) return lens;
    }
    let yields = -1;
    for (let slot = 0; slot < ROLLER_SLOTS; slot += 1) {
      const lens = slot * nx + column;
      if (!(this.wave[lens] < id)) return -1;
      if (yields < 0) {
        yields = lens;
        continue;
      }
      const shedding = this.state[lens] === SHEDDING;
      const before = this.state[yields] === SHEDDING;
      if (shedding !== before ? shedding : this.wave[lens] < this.wave[yields]) yields = lens;
    }
    return yields;
  }

  /** This step's section, for `lens`. */
  private take(lens: number): void {
    const { section } = this;
    this.found[lens] = 1;
    this.nextCrest[lens] = section.crest;
    this.toe[lens] = section.toe;
    this.strength[lens] = section.strength;
    this.dryToe[lens] = section.dryToe ? 1 : 0;
    this.height[lens] = section.height;
    this.troughDepth[lens] = section.troughDepth;
    this.froude2[lens] = section.froude2;
  }

  private clearLens(lens: number): void {
    this.state[lens] = NONE;
    this.wave[lens] = -1;
    this.birth[lens] = 0;
    this.travel[lens] = 0;
    this.hold[lens] = 0;
    this.scale[lens] = 0;
    this.speed[lens] = 0;
    this.length[lens] = 0;
    this.crest[lens] = 0;
    this.height[lens] = 0;
    this.troughDepth[lens] = 0;
    this.froude2[lens] = 0;
  }

  /**
   * The crest's normal n̂ (toward the beach) at `lens`, in `column`, from this step's crests of the same wave in up to
   * NORMAL_REACH columns each side (in whatever slots), as far as they run on without a jump over crestJump: the
   * least-squares slope of z_c along x, so one column's crest error barely turns it.
   */
  private normal(lens: number, column: number, first: number, last: number): void {
    const { dx } = this.grid;
    const { nearby } = this;
    const id = this.wave[lens];
    const crestJump = this.options.crestJump;
    // Whether wave id's lens `outer`, one column further out than its lens `inner`, is on the same crest.
    const joins = (inner: number, outer: number) => {
      if (outer < 0) return false;
      const jump = this.nextCrest[outer] - this.nextCrest[inner];
      return jump <= crestJump && -jump <= crestJump;
    };
    nearby[NORMAL_REACH] = lens;
    let from = column;
    let to = column;
    while (from > first && column - from < NORMAL_REACH) {
      const outer = this.find(from - 1, id);
      if (!joins(nearby[from - column + NORMAL_REACH], outer)) break;
      from -= 1;
      nearby[from - column + NORMAL_REACH] = outer;
    }
    while (to < last - 1 && to - column < NORMAL_REACH) {
      const outer = this.find(to + 1, id);
      if (!joins(nearby[to - column + NORMAL_REACH], outer)) break;
      to += 1;
      nearby[to - column + NORMAL_REACH] = outer;
    }
    let slope = 0;
    if (to > from) {
      const count = to - from + 1;
      let meanX = 0;
      let meanZ = 0;
      for (let c = from; c <= to; c += 1) {
        meanX += c * dx;
        meanZ += this.nextCrest[nearby[c - column + NORMAL_REACH]];
      }
      meanX /= count;
      meanZ /= count;
      let across = 0;
      let spread = 0;
      for (let c = from; c <= to; c += 1) {
        const x = c * dx - meanX;
        across += x * (this.nextCrest[nearby[c - column + NORMAL_REACH]] - meanZ);
        spread += x * x;
      }
      slope = across / spread;
    }
    const nz = 1 / Math.sqrt(1 + slope * slope);
    this.normalZ[lens] = nz;
    this.normalX[lens] = -slope * nz;
  }

  /** The lens's speed and life this step (R3 §1.4); false once it is gone. */
  private advance(lens: number, column: number, slot: number, time: number, step: number, breakerDepth: number): boolean {
    const { options } = this;
    const found = this.found[lens] === 1;
    const fresh = this.fresh[lens] === 1;
    const nz = this.normalZ[lens];
    if (!fresh && found && step > 0) {
      const measured = ((this.nextCrest[lens] - this.crest[lens]) / step) * nz;
      this.speed[lens] += ((measured - this.speed[lens]) * step) / (options.relax + step);
    }
    this.crest[lens] = this.nextCrest[lens];
    if (fresh) return true;
    const swash = this.troughDepth[lens] < options.swashDepth || (found && this.dryToe[lens] === 1);
    const froude2 = this.froude2[lens];
    const strength = this.strength[lens];
    if (found && !swash && (strength >= options.birthStrength) !== (froude2 >= options.birthFroude2)) this.counts.disagree += 1;
    const stall = swash && this.speed[lens] < options.stallSpeed;
    const reason: RollerShed['reason'] | undefined = stall ? 'stall' : !found ? 'lost'
      : !swash && froude2 < options.shedFroude2 ? 'froude' : strength < options.shedStrength ? 'strength' : undefined;
    if (this.state[lens] === ACTIVE) {
      if (stall) {
        this.startShedding(lens, column, slot, time, 'stall');
      } else if (reason) {
        this.hold[lens] += step;
        if (this.hold[lens] >= options.shedHold - HOLD_SLACK && !(time - this.birth[lens] < options.shedAfter)) this.startShedding(lens, column, slot, time, reason);
      } else {
        this.hold[lens] = 0;
      }
    } else if (found && !stall && strength >= options.birthStrength && (swash || froude2 >= options.birthFroude2)) {
      // Breaking again (R3 §1.4): it grows on from the scale it kept.
      this.state[lens] = ACTIVE;
      this.hold[lens] = 0;
      this.travel[lens] = this.scale[lens] * options.growthDepths * breakerDepth;
    }
    this.travel[lens] += this.speed[lens] * step;
    if (this.state[lens] === ACTIVE) {
      this.scale[lens] = development(this.travel[lens], breakerDepth, options);
      return true;
    }
    const thickness = crestThickness(this.height[lens], this.length[lens], options);
    const keep = thickness > 0 ? 1 - (step * options.riseSpeed) / thickness : 0;
    this.scale[lens] *= keep > 0 ? keep : 0;
    if (this.scale[lens] < options.minG) {
      this.clearLens(lens);
      return false;
    }
    return true;
  }

  private startShedding(lens: number, column: number, slot: number, time: number, reason: RollerShed['reason']): void {
    this.state[lens] = SHEDDING;
    this.hold[lens] = 0;
    this.counts.shed += 1;
    this.onShed?.({
      time, column, slot, wave: this.wave[lens], froude2: this.froude2[lens], strength: this.found[lens] === 1 ? this.strength[lens] : Number.NaN, reason,
    });
  }

  /** Its length L_r from this step's section, relaxed over `relax` (R3 §1.1, §1.3). */
  private shape(lens: number, step: number, breakerDepth: number): void {
    if (this.found[lens] !== 1) return;
    const { options } = this;
    const measured = (this.toe[lens] - this.crest[lens]) * this.normalZ[lens];
    const phi = development(this.travel[lens], breakerDepth, options);
    const target = rollerLength(measured > 0 ? measured : 0, this.height[lens], phi, options);
    const length = this.length[lens];
    this.length[lens] = this.fresh[lens] === 1 || !(length > 0) ? target : length + ((target - length) * step) / (options.relax + step);
  }

  /** With `toe: 'stage'`: the length it is drawn and felt by this step, from the L_r it has. */
  private limit(lens: number, breakerDepth: number): void {
    const { options, layerLength, length } = this;
    if (layerLength === length) return;
    layerLength[lens] = Math.min(length[lens], stageLength(this.height[lens], development(this.travel[lens], breakerDepth, options), options));
  }

  /**
   * The table: each lens behind its front (or anywhere, with the solver's mask), smoothed along the crest. A wave's
   * lenses lie in whatever slots their columns had free, so the table seats them afresh each step: each wave's lenses
   * make runs along its crest (columns in a row, or across a gap `alongCrest` closes), and each run takes one slot,
   * so `alongCrest` and the readers' interpolation between columns see the whole run. The runs are seated from the
   * lowest column on (interval colouring), each in the lowest slot whose last run ends a column or more before it, so
   * two waves never meet in a slot; else in one whose last run ends just before it (they meet at a seam, where
   * `alongCrest` empties the older wave's column); else nowhere, undrawn and unfelt (`counts.crowded`).
   */
  private writeTable(time: number, front: SpillingFront | RollerSeeds, first: number, last: number, step: number, breakerDepth: number): void {
    const { grid, options, table, drawnScale, drawnLength, lensRun, runStart, runEnd, runSlot, openWaves, openRuns, slotEnd } = this;
    const { nx, dx } = grid;
    for (let slot = 0; slot < ROLLER_SLOTS; slot += 1) {
      for (let column = first; column < last; column += 1) {
        const lens = slot * nx + column;
        drawnScale[lens] = -1;
        if (this.state[lens] === NONE || !(this.layerLength[lens] > 0)) continue;
        let g = this.scale[lens];
        let length = this.layerLength[lens];
        if (options.mask === 'front' && 'options' in front) {
          // The lens's wave: a dropped one counts as reached, long ago.
          let wave = -1;
          for (let k = 0; k < front.waves.length; k += 1) if (front.waves[k].id === this.wave[lens]) wave = k;
          if (wave >= 0) {
            const { reached: reachedAt, joinedAt } = front.waves[wave];
            const reached = reachedAt[column];
            if (!(reached === reached)) {
              this.counts.masked += 1;
              continue;
            }
            const joined = joinedAt[column];
            const age = time - (joined === joined ? Math.max(reached, joined) : reached);
            const { rampSeconds, lineWidth, growth, lineShare } = front.options;
            if (age < rampSeconds) {
              // S2's ramp: the band grows down the face from its thin crest line, with the foam.
              const a = age > 0 ? age : 0;
              length = Math.min(length, lineWidth + growth * a);
              g *= lineShare + ((1 - lineShare) * a) / rampSeconds;
            }
          }
        }
        drawnScale[lens] = g;
        drawnLength[lens] = length;
      }
    }
    if (this.layer) {
      this.writeSteady(this.layer, first, last, step, breakerDepth);
      return;
    }
    // Each wave's runs, from the lowest column on: a lens joins its wave's latest run in the next column, or across a
    // gap alongCrest closes (under `gap`, its crest within crestJump of the run's last); else it starts a run.
    let runs = 0;
    let open = 0;
    for (let column = first; column < last; column += 1) {
      for (let slot = 0; slot < ROLLER_SLOTS; slot += 1) {
        const lens = slot * nx + column;
        if (!(drawnScale[lens] >= 0)) continue;
        const id = this.wave[lens];
        let k = 0;
        while (k < open && openWaves[k] !== id) k += 1;
        if (k < open) {
          const run = openRuns[k];
          const gap = column - runEnd[run] - 1;
          const jump = gap > 0 ? this.crest[lens] - this.crest[this.find(runEnd[run], id)] : 0;
          if (gap === 0 || (gap * dx < options.gap && jump <= options.crestJump && -jump <= options.crestJump)) {
            runEnd[run] = column;
            lensRun[lens] = run;
            continue;
          }
        } else {
          openWaves[open] = id;
          open += 1;
        }
        openRuns[k] = runs;
        runStart[runs] = column;
        runEnd[runs] = column;
        lensRun[lens] = runs;
        runs += 1;
      }
    }
    // Each run in a slot, in the order they start (interval colouring: four slots seat any four runs a column overlaps).
    // A run shorter than `gap` takes none: alongCrest drops it, and seated it could only cut a column off a neighbour.
    slotEnd.fill(-2);
    for (let run = 0; run < runs; run += 1) {
      if ((runEnd[run] - runStart[run] + 1) * dx < options.gap) {
        runSlot[run] = SHORT;
        continue;
      }
      let seat = -1;
      for (let slot = 0; slot < ROLLER_SLOTS && seat < 0; slot += 1) if (slotEnd[slot] < runStart[run] - 1) seat = slot;
      for (let slot = 0; slot < ROLLER_SLOTS && seat < 0; slot += 1) if (slotEnd[slot] < runStart[run]) seat = slot;
      runSlot[run] = seat;
      if (seat >= 0) slotEnd[seat] = runEnd[run];
    }
    table.fill(0);
    this.tableWaves.fill(-1);
    for (let slot = 0; slot < ROLLER_SLOTS; slot += 1) {
      for (let column = first; column < last; column += 1) {
        const lens = slot * nx + column;
        if (!(drawnScale[lens] >= 0)) continue;
        const seat = runSlot[lensRun[lens]];
        if (seat < 0) {
          if (seat !== SHORT) this.counts.crowded += 1;
          continue;
        }
        const at = seat * nx + column;
        const o = at * ROLLER_STRIDE;
        const speed = this.speed[lens];
        table[o + ROLLER_FIELD.crest] = this.crest[lens];
        table[o + ROLLER_FIELD.length] = drawnLength[lens] / this.normalZ[lens];
        table[o + ROLLER_FIELD.scale] = drawnScale[lens];
        table[o + ROLLER_FIELD.thickness] = crestThickness(this.height[lens], this.layerLength[lens], options);
        table[o + ROLLER_FIELD.flowX] = speed * this.normalX[lens];
        table[o + ROLLER_FIELD.flowZ] = speed * this.normalZ[lens];
        table[o + ROLLER_FIELD.troughDepth] = this.troughDepth[lens];
        table[o + ROLLER_FIELD.roughness] = toeRoughness(this.froude2[lens], this.troughDepth[lens]);
        this.tableWaves[at] = this.wave[lens];
      }
    }
    for (let slot = 0; slot < ROLLER_SLOTS; slot += 1) {
      alongCrest(table, slot * nx * ROLLER_STRIDE, this.tableWaves.subarray(slot * nx, (slot + 1) * nx), nx, grid.dx, options);
    }
  }

  /** `?foamLayer=steady`: the table from the layer kept along the crests (`SteadyFoam`), given this step's drawn lenses. */
  private writeSteady(layer: SteadyFoam, first: number, last: number, step: number, breakerDepth: number): void {
    const { options, drawnScale, drawnLength } = this;
    const { nx } = this.grid;
    layer.clear();
    for (let column = first; column < last; column += 1) {
      for (let slot = 0; slot < ROLLER_SLOTS; slot += 1) {
        const lens = slot * nx + column;
        if (!(drawnScale[lens] >= 0)) continue;
        const speed = this.speed[lens];
        const nz = this.normalZ[lens];
        layer.add(column, this.wave[lens], this.crest[lens], drawnLength[lens] / nz, drawnScale[lens], crestThickness(this.height[lens], this.layerLength[lens], options),
          speed * this.normalX[lens], speed * nz, this.troughDepth[lens], toeRoughness(this.froude2[lens], this.troughDepth[lens]), speed / nz);
      }
    }
    layer.write(step, Math.sqrt(GRAVITY * (breakerDepth > 0 ? breakerDepth : 0)), this.table, this.tableWaves);
    this.counts.crowded += layer.crowded;
  }

  /**
   * The thickest slot's lens at (x, z), cut to half the depth; its scale in pickG and, with `flow`, its water's velocity
   * in pickFlow. A point outside a lens's crest-to-toe span leaves after reading its crest and length.
   */
  private thicknessAt(x: number, z: number, flow: boolean): number {
    const { grid, table } = this;
    const { nx, dx } = grid;
    const gx = (x - grid.xCenters[0]) / dx;
    if (!(gx >= 0 && gx <= nx - 1) || nx < 2) return 0;
    const i0 = Math.min(nx - 2, Math.floor(gx));
    const tx = gx - i0;
    const taper = this.options.rearTaper;
    let best = 0;
    let picked = -1;
    let pickedW0 = 0;
    for (let slot = 0; slot < ROLLER_SLOTS; slot += 1) {
      const o0 = (slot * nx + i0) * ROLLER_STRIDE;
      const o1 = o0 + ROLLER_STRIDE;
      const g0 = table[o0 + SCALE];
      const g1 = table[o1 + SCALE];
      const live0 = g0 > 0;
      const live1 = g1 > 0;
      if (!live0 && !live1) continue;
      // An empty neighbour gives no scale and the live column's geometry.
      const w0 = live0 ? (live1 ? 1 - tx : 1) : 0;
      const w1 = 1 - w0;
      const length = w0 * table[o0 + LENGTH] + w1 * table[o1 + LENGTH];
      if (!(length > 0)) continue;
      const xi = (z - (w0 * table[o0 + CREST] + w1 * table[o1 + CREST])) / length;
      if (!(xi > -taper && xi < 1)) continue;
      const g = (1 - tx) * (live0 ? g0 : 0) + tx * (live1 ? g1 : 0);
      const thickness = lensThickness(xi, w0 * table[o0 + THICKNESS] + w1 * table[o1 + THICKNESS], g, taper);
      if (thickness > best) {
        best = thickness;
        picked = o0;
        pickedW0 = w0;
        this.pickG = g;
        this.pickXi = xi;
      }
    }
    if (!(best > 0)) return 0;
    if (flow) {
      const o1 = picked + ROLLER_STRIDE;
      this.pickFlowX = pickedW0 * table[picked + FLOW_X] + (1 - pickedW0) * table[o1 + FLOW_X];
      this.pickFlowZ = pickedW0 * table[picked + FLOW_Z] + (1 - pickedW0) * table[o1 + FLOW_Z];
    }
    const half = 0.5 * this.depthAt(x, z);
    return best > half ? (half > 0 ? half : 0) : best;
  }

  /** The water's depth at (x, z): the solver's depth, bilinear between cell centres. */
  private depthAt(x: number, z: number): number {
    const { nx, nz, dx, xCenters, zCenters, h } = this.grid;
    const gx = Math.min(nx - 1, Math.max(0, (x - xCenters[0]) / dx));
    const ix = Math.min(nx - 2, Math.floor(gx));
    const tx = gx - ix;
    const iz = rowBelow(zCenters, nz, z);
    const tz = Math.min(1, Math.max(0, (z - zCenters[iz]) / (zCenters[iz + 1] - zCenters[iz])));
    const i = iz * nx + ix;
    return (h[i] * (1 - tx) + h[i + 1] * tx) * (1 - tz) + (h[i + nx] * (1 - tx) + h[i + nx + 1] * tx) * tz;
  }
}
