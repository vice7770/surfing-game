import type { SpotName } from '../Bathymetry';
import { BARREL_SPOTS } from './barrelSpots';
import { FRONT_CAPACITY, FRONT_FIELD, FRONT_STRIDE } from './frontRecords';
import { CrestRayPlan, minimumCrestRaySpacing } from './crestRays';
import { cutJet, releaseStart } from '../thrownLip/rootCut';
import { arcPlaces, arcRespace, lipShare, type ArcPlaces } from './arcMesh';
import { FACE_ANCHOR, FaceAnchor, smoothShifts, type TubeFace } from './faceAnchor';
import { LANDMARK, PROFILE_POINTS, type FrameBlend, type ProfileLibrary, type ProfileQuery } from './ProfileLibrary';
import { seamB, seamBand, seamCourseWeight, seamHeightWeight } from './tubeSeam';
import { REST_DUG, dugAlong, dugCap, dugCrestRamp, dugPlace, dugShare } from './wallFoot';
import { SHEET, THROAT, sheetTablesLookup, throatViews, type SheetLookup } from './lipSheet';

export { SHEET, THROAT, arcView, sheetAcross, throatViews, tubeSkyView } from './lipSheet';

/**
 * The swept loft's constants (the Padang Padang spec, Part B, PR 3; docs/research/water-physics/swept-barrel-build.md,
 * "Lofting" and "The seam"; the advisor's rulings, 2026-09-30):
 * - `spacing`, `fine`, m: slices every half metre along the front, a quarter where neighbouring clocks differ by more
 *   than `frames` library frames (the advisor: 2–4, so neighbours stay within a stage), and halved again where they
 *   still do, up to `levels` times (0.25, 0.125, 0.0625 m: the advisor's fifth ruling, 2026-10-22, a slow peel's clock
 *   steps 4–8 times that between half-metre slices at the Canyon); within the budget the most levels that fit;
 * - `budget`, vertices: past it the spacing widens and neighbouring clocks are clamped to T_open/4 (the advisor);
 * - `pinned`: samples at each end of a profile blended onto the water, never reaching the lip or throat [inferred];
 * - `extension`, `extensionSamples`: the surface runs on over the water this far past each end, m, in this many
 *   samples, so the seam's band always has both surfaces [inferred];
 * - `band`, m: the dithered overlap at the mask's edge [inferred];
 * - `endBlend`, m: a front's ends, and the ends a cut leaves (`sealRuns`), blend into the water over this length: where a
 *   run meets water that isn't on its front, and nowhere else (the advisor, 2026-10-22: the same as `band`; it was 2.5 m,
 *   which drew short close-out sections as pointed shards, T2). A run's leading end needs no taper of its own: its
 *   slices draw their own clocks' frames, the steepening face before the throw and the lip growing after it [inferred].
 * (After touchdown a slice fades into the water over its tube's own collapse, `ProfileLookup.collapseSeconds`, and a
 * faded slice is dropped.)
 */
export const LOFT = {
  spacing: 0.5, fine: 0.25, levels: 3, frames: 3, budget: 40_000, pinned: 6, extension: 1.5, extensionSamples: 3, band: 1, endBlend: 1,
} as const;
/** Vertices per slice: the profile and its extensions over the water at each end. */
export const LOFT_SAMPLES = PROFILE_POINTS + 2 * LOFT.extensionSamples;
/**
 * Where the profile stands off the solver's water (the advisor's rulings, 2026-10-01; the spec's item 13.4): the library
 * is the authority only where the solver can't overturn, from just behind the crest to the toe. Its back slope and the
 * flat ahead are one Basilisk wave's still water, so they rest on the game's sea, its height and its foam. In H, the
 * slice's crest over the lower of the water at its toe and at its front end: fully lifted from `behind` behind the
 * crest to the toe, and eased down (smoothstep) to the water over `ramp` beyond each [provisional].
 *
 * Ahead of the toe the rest adapts (the forward rest): the solver's depth-averaged breaking smooths its front broad, so
 * its water can stand far above the library's trough there, the true shape near the break, and a plain ramp from the
 * toe dug a trench that hid the tube. The drawn trough holds at the profile's own front level until the solver's
 * water along the ray comes down to within `near` H of it, read every `step` m from the toe, then eases onto it over
 * `ramp` as behind; within `ahead` H of the toe and the profile's own samples (its front end and extension, less the
 * mask's band), easing over what is left where the water hasn't come down by then [provisional].
 */
export const REST = { behind: 0.1, ramp: 0.5, near: 0.1, ahead: 3, step: 0.5 } as const;

/** H for `REST`, m: the crest's height over the lower of the water at the toe and at the profile's front end. */
function restHeight(crestY: number, toeY: number, frontY: number): number {
  return Math.max(1e-6, crestY - (toeY < frontY ? toeY : frontY));
}

/**
 * How long a front's end blends into the water, m (the advisor, 2026-10-22): `LOFT.endBlend` where its end slice has
 * thrown (a close-out's ends, a cut end with a lip), so short sections draw blunt, not as shards; and at a young end,
 * whose end slice has not thrown (τ < 0, no lip inside the blend), at least the slice's drawn height H. The library's
 * earliest frames already stand 0.8–1.0 of the held height on a 14–28° face, about 0.37 H over the solver's own
 * unbroken crest beside them (Padang Medium), and over 1 H that seam is no steeper than about 20°, the face's own slope
 * [inferred]. `profile` is scratch.
 */
export function endBlendLength(
  library: ProfileLibrary, slope: number, footHeight: number, footDepth: number, tau: number, profile: Float32Array,
  thrownEnds = false,
): number {
  // A thrown end under the face ruling carries a 0.8–1.0 m wall: it blends over at least its height too (`TubeFace`).
  if (!(tau < 0) && !thrownEnds) return LOFT.endBlend;
  library.profileAt({ slope, footHeight, footDepth, seconds: tau }, profile);
  const height = restHeight(profile[2 * LANDMARK.crest + 1], profile[2 * LANDMARK.toe + 1], profile[2 * LAST + 1]);
  return Math.max(LOFT.endBlend, height);
}

/** A profile's arc from the crest to the lip's tip, in its own units. */
export function crestToTip(profile: Float32Array): number {
  let length = 0;
  for (let i = LANDMARK.crest; i < LANDMARK.lip; i += 1) {
    const dx = profile[2 * i + 2] - profile[2 * i];
    const dy = profile[2 * i + 3] - profile[2 * i + 1];
    length += Math.sqrt(dx * dx + dy * dy);
  }
  return length;
}

/** A front's end weight at σ: a smoothstep over each end's blend (`endBlendLength`), the lower of the two; 0 past an end. */
export function endWeight(sigma: number, first: number, last: number, blendFirst: number, blendLast: number): number {
  const a = sigma - first;
  const b = last - sigma;
  if (a <= 0 || b <= 0) return 0;
  const u = Math.min(1, a / blendFirst, b / blendLast);
  return u * u * (3 - 2 * u);
}
/**
 * The library's runs' slope along the wave's path, per spot with a barrel transect (`BARREL_SPOTS`; the owner's 1:19 at
 * Padang Padang).
 */
export const BARREL_SLOPE: Partial<Record<SpotName, number>> = Object.fromEntries(
  Object.entries(BARREL_SPOTS).flatMap(([spot, barrel]) => (barrel ? [[spot, barrel.slope]] : [])),
);

export interface LoftResult {
  /** Present only on the C stored-column path; RAW result keys/arithmetic are unchanged. */
  cSampling?: {
    policy: 'fixed-origin-stored-F32-X-and-raw-knots/v1'; mandatoryRawKnots: number; plannedStations: number;
    omittedPrecisionStations: number; collapsedShoulders: number; budgetTruncated: boolean;
    firstOmittedPlannedX: number | null; omittedFronts: number; minimumStoredDeltaX: number; minimumStoredDeltaSigma: number;
    retirement: { policy: 'one-adjacent-intrinsic-dead-water-row/v1'; plannedSupports: number; retainedSupports: number;
      omittedDeadStations: number; budgetOmittedSupports: number; budgetClampedDeadStations: number; detachedSupports: number };
  };
  /** xyz per vertex, and its normal. */
  positions: Float32Array;
  normals: Float32Array;
  /** 0–1 per vertex: the seam mask's value there, and how far the vertex is lifted off the water (the curl's weight). */
  mask: Float32Array;
  lift: Float32Array;
  /**
   * Per vertex, the lip's thickness there, m (the distance across to its other side), and how far the vertex is shaded
   * as that thin sheet, 0–1: ramped in from the crest and the throat, × its lift, 0 before the underside forms and on
   * the extensions (`SHEET`). Drawn lofts only; zero in contact mode.
   */
  sheet: Float32Array;
  sheetWeight: Float32Array;
  /**
   * Per vertex of the sheet, how much of the sky its far side sees through the tube's opening, 0–1 (`sheetAcross`): the
   * light behind the lip is that much sky and the rest the cavity's wall (the advisor, 2026-10-01).
   */
  sheetBack: Float32Array;
  /**
   * Per vertex, 4 floats, the tube's inside as its inner face sees it (`throatViews`; the Rich look's dark throat, the
   * advisor's rulings, 2026-10-01): the sky through the opening, the lip's underside (from the face), the lip's mean
   * thickness, m, and how far the vertex is the inner face, 0–1 (points 64–112 of a slice whose underside has formed,
   * × its lift). The open sky, no lip, 0 and 0 elsewhere. Drawn lofts only.
   */
  throat: Float32Array;
  indices: Uint32Array;
  vertexCount: number;
  indexCount: number;
  sliceCount: number;
  /** Per slice: its front, σ (m), τ (s) and phase (0 before vertical, 1 open, 2 after touchdown). */
  sliceFront: Int32Array;
  sliceSigma: Float32Array;
  sliceTau: Float32Array;
  slicePhase: Uint8Array;
  /** Per slice, τ over its touchdown time once thrown, with or without a throw point (NaN before): where in its tube's life it is. */
  sliceLife: Float32Array;
  /**
   * Per slice, its tube's collapse time after touchdown, s (√(2W/g)), and how much of it is left, 1 before touchdown to 0
   * when the slice goes: the fade the drawing and the contact share (the advisor, 2026-09-30).
   */
  sliceCollapse: Float32Array;
  sliceFade: Float32Array;
  /**
   * Contact mode: per slice, how far its held lip tip stands from the drawn one, m, and the most this build: about a
   * frame's travel between a case's held frame and touchdown (the advisor, 2026-09-30); 0 in the drawing.
   */
  sliceTipGap: Float32Array;
  tipGap: number;
  /**
   * Per slice, its forward rest (`REST`), m past the drawn toe: where the drawn trough stops holding at the profile's
   * front level and starts easing onto the solver's water, and where it rests on it; and the solver's water over that
   * level where the ease starts and at the toe (where the plain rest would start), m (NaN on a slice with no weight).
   * The same in both modes. And the water heights the forward rests read this build.
   */
  sliceRestHold: Float32Array;
  sliceRestEnd: Float32Array;
  sliceRestClimb: Float32Array;
  sliceToeClimb: Float32Array;
  restSamples: number;
  /** Neighbouring slices' τ clamped to T_open/4 because the budget was reached; lookups outside the library's cases. */
  clamps: number;
  clampedLookups: number;
  /** Per slice, 1 when it is triangulated to the next (the same run of live slices, not dropped for an overlap). */
  sliceJoined: Uint8Array;
  /**
   * Strips dropped because an earlier front's overlaps them (first front wins); of them those that held an open tube
   * with any weight, which would show as a hole in a barrel (the advisor, 2026-09-30: report them), and their most weight.
   */
  overlaps: number;
  overlapsOpen: number;
  overlapOpenWeight: number;
  /**
   * Of `overlapsOpen`, those at weight ≥ 0.5 (the advisor's 2026-11-05 bar 8: none), and each open drop's strips this build
   * as pairs (the dropped strip's first slice, the kept one's): diagnostics.
   */
  overlapsOpenHeavy: number;
  openDrops: number[];
  /** Under `TubeFace.merge`: overlapping strips both kept, both open at weight ≥ 0.5 (a fold the contact's first front answers). */
  overlapsKept: number;
  /** The clock refinement's depth this build (`LOFT.levels` unless the budget clamped it; 0: none). */
  refineLevels: number;
  /** Ray stabilization: slices corrected, largest shared blend, minimum stored row advance, and invalid input pairs. */
  rayCorrections: number;
  rayMaxBlend: number;
  rayMinAdvance: number;
  /** Ruling 22: how many vertices' dig the cap (`dugCap`) eased or the bed rule held in this build (a contact's: so far). */
  dugCapped: number;
  rayInvalidIntervals: number;
  /** Per slice, its ray (the front's shoreward normal, x and z), its weight on the water, and 1 if its profile overhangs. */
  sliceRayX: Float32Array;
  sliceRayZ: Float32Array;
  sliceWeight: Float32Array;
  sliceOverturned: Uint8Array;
  /**
   * Per slice, the lip tip's velocity along the ray and up, m/s, and the anchor's own (x, z), m/s: in contact mode a
   * thrown slice's crest point's, K̇ = Ṡ − ċ n (`crestPointVelocity`); 0 before the throw, and in the drawing.
   */
  sliceTipAlong: Float32Array;
  sliceTipUp: Float32Array;
  /**
   * Contact mode: the lip landmark's geometric transport along the ray and up, m/s. Before sustained overturn this
   * landmark moves along the steep face and is not a material jet; after the contact holds, its geometric motion
   * stops while the measured material flow above can continue. These values describe movement of the contact shape.
   */
  sliceTipTransportAlong: Float32Array;
  sliceTipTransportUp: Float32Array;
  sliceAnchorVX: Float32Array;
  sliceAnchorVZ: Float32Array;
  /**
   * Per slice, how far its underside has formed (0–1, `sheetAcross`), its drawn tip in the world, and how far along the
   * front its tube's mouth is, m: the nearest slice of its run without an underside, or the run's end (0 without one).
   * Drawn lofts only.
   */
  sliceFormed: Float32Array;
  sliceTipX: Float32Array;
  sliceTipY: Float32Array;
  sliceTipZ: Float32Array;
  sliceMouth: Float32Array;
  /**
   * Per slice, how far its lip's outer surface has stretched since its face went vertical, as L(0) / L(τ), L the profile's
   * arc from the crest to the lip's tip (`LANDMARK.crest`–`LANDMARK.lip`), at most 1; 1 before the throw (T3, the
   * water-physics advisor, 2026-11-01: the crest's foam, carried onto the lip, thins as its surface stretches). Drawn lofts
   * only (1 in contact mode).
   */
  sliceStretch: Float32Array;
  /** Per slice, s since its lip touched down (τ less its touchdown time; ≤ 0 before). */
  sliceAfter: Float32Array;
  /**
   * Per slice, its shift (the face anchor, `LoftOptions.face`): where its drawn crest stands along its ray from its
   * point, m (0 with the crest anchor, and where the face anchor found no crossing); and the slices that fell back.
   */
  sliceShift: Float32Array;
  shiftMisses: number;
  /**
   * A diagnostic (a probe's): per record, its smoothed shift as this build placed its case, m (NaN: the crest anchor;
   * Infinity: a record the face anchor did not read this build).
   */
  recordShift?: Float32Array;
  /**
   * Step 7's wall water (`TubeFace.wallFlow`, the contact's loft only; absent otherwise): per slice, the anchor's height (the
   * case's crossing at 0.3 of its height over its trough, m in the world), its crest landmark's height, m, its drawn crest's
   * speed along its ray C (m/s) and B = U/C at the crest (0.85 before the throw, 1 from it; Derakhti et al. 2020); per
   * vertex, the case's surface's own velocity along its ray and up, m/s (its frames at its clock's rate, carried by its
   * anchor), from which the water there takes its normal component (the kinematic condition).
   */
  wall?: WallWater;
}

/** Step 7's wall water's per-slice and per-vertex fields (`LoftResult.wall`). */
export interface WallWater {
  low: Float32Array;
  top: Float32Array;
  speed: Float32Array;
  b: Float32Array;
  along: Float32Array;
  up: Float32Array;
  /**
   * Ruling 5's seam blend (`TubeFace.seam`; absent without it), per vertex: the case's share α = α_h · α_τ there, 0 where
   * its surface is the solver's; the wall water's flow is weighed by it (`ContactHit.seam`).
   */
  seam?: Float32Array;
  /**
   * Ruling 21's dug foot (`TubeFace.dug`; absent without it), per vertex: the case's share α at a floor vertex past the
   * crest, where the surface is the case's also under the solver's sea; 0 elsewhere. A body's water there is the
   * contact's surface, not the sea over it (`ContactHit.dug`).
   */
  dug?: Float32Array;
}

/**
 * Step 7's wall water (`LoftResult.wall`; the advisor's 2026-11-04 ruling §1.4.3): B = U/C, the crest water's speed over
 * the crest's, as the face goes vertical (`before`, 0.85) and from the throw (`thrown`, 1): Derakhti, Kirby, Banner, Grilli
 * & Thomson 2020, §4 (LES and BEM).
 */
export const WALL_FLOW = { before: 0.85, thrown: 1 } as const;

export interface LoftOptions {
  /** Build for the contact (Part B, PR 4): see `SweptLoft`. */
  contact?: boolean;
  /** Measure the lip as a sheet (`sheetAcross`), which only the drawing shades: on by default, off in contact mode. */
  sheet?: boolean;
  /** Hold each drawn case at its last clear profile, with the existing touchdown/collapse clock. Off by default; ignored in contact mode. */
  holdClearDrawing?: boolean;
  /**
   * The step 3 ruling's tube (`TubeFace`; the pool's straight Barrel): the face anchor, the floor never under the
   * solver's surface, and thrown ends blended over their height. None: as before. Raw Basilisk cases only.
   */
  face?: TubeFace;
}

const MAX_SLICES = Math.floor(LOFT.budget / LOFT_SAMPLES);
// Explicit supported C survey domain; unsupported imported spans fail before scratch allocation.
const MAX_C_SURVEY_STATIONS = 65_536;
// Local cap-curve refinement only: retain original lattice/clock midpoints, add at most eighth stations.
const C_CAP_REFINEMENT = { levels: 3, minimumSpan: 0.0625, maximumSagitta: 0.015 } as const;
const E = LOFT.extensionSamples;
const EXTENSION_STEP = LOFT.extension / E;
const LAST = PROFILE_POINTS - 1;
/** Ruling 3's surface normal speed (`SweptLoft.normalSpeed`): its next frame is searched within this many segments. */
const NORMAL_REACH = 6;
/** Ruling 3's surface normal speed: the most a case's surface moves along its normal, m per second of its clock (inferred: the
 * crest's own speed plus a falling jet's, about 5 + 5 m/s at 1.5–1.8 m). */
const NORMAL_SPEED = 10;
/** Ruling 3's case crest's own motion for the wall water's carry (`TubeFace.track`): over ±this many frames. */
const CREST_SPAN = 4;
const PHASE = { pre: 0, open: 1, post: 2 } as const;

/**
 * A slice's fade after touchdown: 1 until then, falling to 0 over its tube's collapse, √(2W/g) (the advisor,
 * 2026-09-30: neither the drawing nor the contact may outlast the pocket); a tube without a void goes at touchdown.
 */
export function collapseFade(tau: number, touchdown: number, collapse: number): number {
  if (tau <= touchdown) return 1;
  return collapse > 0 ? Math.max(0, 1 - (tau - touchdown) / collapse) : 0;
}

interface Front {
  /** C-only stored shoulder endpoints; raw sigma remains a separate parameter. */
  fromX?: number;
  toX?: number;
  id: number;
  /** Its records [start, end). */
  start: number;
  end: number;
  first: number;
  last: number;
}

/** A front's crest and its point's values at σ: linear between points, running on along the end segments past them. */
interface Sample {
  x: number;
  z: number;
  tau: number;
  footHeight: number;
  footDepth: number;
  /** Its point's pace along its column while it runs on it, m per second of its clock (NaN: none; a point with none takes its neighbour's). */
  pace: number;
}

/**
 * Ruling 18's build 1 (`TubeFace.anchorLine`): a per-record value at σ between records k and k + 1 on a C1 curve through
 * the records, a cubic Hermite piece whose slope at each record is the parabola's through it and its two neighbours
 * (Catmull-Rom on uneven spacing; an end record, or one whose neighbour has no value, takes its one segment's slope).
 * `sigmaOf(j)`, `value(j)`: record j's σ and value, NaN outside the front or with none. `monotone`: each record's slope is
 * limited (Fritsch and Carlson 1980: none where its two segments' slopes disagree in sign, at most three times the
 * smaller), so the curve never turns back between two records. Straight where the segment has no length.
 */
export function recordCurve(sigmaOf: (j: number) => number, value: (j: number) => number, k: number, sigma: number, monotone: boolean): number {
  const s0 = sigmaOf(k);
  const s1 = sigmaOf(k + 1);
  const v0 = value(k);
  const v1 = value(k + 1);
  const h = s1 - s0;
  if (!(h > 1e-12)) return v0;
  const d = (v1 - v0) / h;
  const slopeAt = (j: number, own: number): number => {
    // The neighbouring segment's slope on record j's other side: j − 1..j for record k, j..j + 1 for record k + 1.
    const o = j === k ? j - 1 : j + 1;
    const span = Math.abs(sigmaOf(o) - sigmaOf(j));
    const other = (value(o) - value(j)) / (sigmaOf(o) - sigmaOf(j));
    if (!(span > 1e-12) || !(other === other)) return own;
    let m = (other * h + own * span) / (h + span);
    if (monotone) {
      if (other * own <= 0) return 0;
      const limit = 3 * Math.min(Math.abs(other), Math.abs(own));
      if (Math.abs(m) > limit) m = Math.sign(m) * limit;
    }
    return m;
  };
  const m0 = slopeAt(k, d);
  const m1 = slopeAt(k + 1, d);
  const t = (sigma - s0) / h;
  const t2 = t * t;
  const t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * v0 + (t3 - 2 * t2 + t) * h * m0 + (-2 * t3 + 3 * t2) * v1 + (t3 - t2) * h * m1;
}

/**
 * The swept barrel's loft (the Padang Padang spec, Part B, PR 3): each breaking front's profiles, looked up by its
 * points' foot crests and clocks, stood along its shoreward normal and sewn into the water.
 * - **Anchor** (the advisor's ruling 2; 2026-10-03, u = 1 from the throw): the profile's crest landmark sits on its
 *   point's crest, the anchor on the crest point K = S − c n, before the throw and from it alike, with or without a
 *   throw point. From its throw the point runs on its pace (`SweptCrash`) from where its crest crossed its throw depth,
 *   so the drawn crest leaves from there and runs on at the crest's measured speed.
 * - **After touchdown** (the advisor, 2026-09-30): the drawing keeps the touchdown frame, the visual event; the slice
 *   fades into the water over its tube's collapse, √(2W/g), and is dropped once faded.
 * - **Seam** (ruling 3): a profile's first and last `pinned` samples blend onto the water, the extensions lie on it,
 *   and each vertex carries the mask's value: 1 over the profile, 0 a `band` past it.
 * - **Resampling** (ruling 4): `spacing`, refined to `fine` where neighbouring clocks differ by more than `frames`
 *   frames, within `budget` vertices.
 * - **Overlapping fronts** (the advisor, 2026-09-30): the first front wins; a later front's strip over an earlier
 *   front's is dropped, and counted, so the drawing and the contact show one surface.
 * - **Contact mode** (PR 4, the advisor's ruling 2): each blended case is held at its own last clear frame
 *   (`heldFrame`: the jet off the face, the void open) through touchdown and the collapse (the clock and phase run on),
 *   so it never self-crosses yet follows the drawing until then; each slice's held tip's distance from the drawn one is
 *   kept. Its weights are the drawing's: the lerp toward the same water by the same weight keeps a vertical line's
 *   crossings in order, so a partly weighted lip shrinks as drawn (the advisor, 2026-09-30).
 * A vertex resting on the water asks its height; one lifted fully off it is still level plus the profile.
 * Only + − × ÷ and √, for online determinism: PR 4's contact runs the same code in the worker.
 */
export class SweptLoft {
  private readonly result: LoftResult;
  private normalDemand = false;
  /** Exact double initial recipes; only the private ordinary query backend defers Y. */
  private initialX = new Float64Array(0);
  private initialZ = new Float64Array(0);
  private targetY = new Float64Array(0);
  private initialBlend = new Float64Array(0);
  private sharedSheetRows = new Uint8Array(MAX_SLICES);
  private sharedSheetX = new Float64Array(21);
  private sharedSheetZ = new Float64Array(21);
  private sharedSheetWater = new Float64Array(21);
  private sealBlend = new Float64Array(0);
  private sealApplies = new Uint8Array(0);
  private heightReady = new Uint8Array(0);
  private rowHeightAt?: (x: number, z: number) => number;
  /** Ruling 22's bed read (`build`'s `bedAt`), for the cap's bed rule; absent, the rule is skipped. */
  private rowBedAt?: (x: number, z: number) => number;
  private normalReady = new Uint8Array(0);
  /** Per vertex, 1 where the face ruling's floor holds it on the solver's surface (`TubeFace.union`), for `prepareRow`. */
  private floorRows = new Uint8Array(0);
  /** Ruling 21 (`TubeFace.dug`), per vertex, for `prepareRow`: its crest ramp (`dugCrestRamp`) and its rest's ease 1 − pin. */
  private dugRows = new Float64Array(0);
  private dugEase = new Float64Array(0);
  private readonly dugAt = new Float64Array(2);
  private normalFirst = new Int32Array(0);
  private normalLast = new Int32Array(0);
  private readonly profile = new Float32Array(2 * PROFILE_POINTS);
  /** A front's ends' profiles, for their blends (`endBlendLength`). */
  private readonly endProfile = new Float32Array(2 * PROFILE_POINTS);
  /** Per slice, the drawn height H (`restHeight`), m: the seal's young cut ends blend over it (`endBlendLength`). */
  private readonly sliceHeight = new Float64Array(MAX_SLICES + 1);
  /** Ruling 5's seam blend (`TubeFace.seam`), per slice: its clock's share α_τ and its height band b, m (`seamBand`). */
  private readonly seamTauRow = new Float64Array(MAX_SLICES + 1);
  private readonly seamBandRow = new Float64Array(MAX_SLICES + 1);
  /** Ruling 22 (`dugCap`), per slice: the drawn height H the cap is measured in. */
  private readonly dugHeightRow = new Float64Array(MAX_SLICES + 1);
  /** Per slice, its library's frame time, s (the refinement's unit; read by probes). */
  private readonly sliceFrame = new Float64Array(MAX_SLICES + 1);
  private readonly sliceTouchdown = new Float64Array(MAX_SLICES + 1);
  /** Per front, its slices' σ, before and after refinement. */
  private base = new Float64Array(2 * MAX_SLICES + 8);
  private sigmas = new Float64Array(2 * MAX_SLICES + 8);
  private cBaseX = new Float64Array(2 * MAX_SLICES + 8);
  private cBaseKind = new Uint8Array(2 * MAX_SLICES + 8);
  private cX = new Float64Array(2 * MAX_SLICES + 8);
  private cKind = new Uint8Array(2 * MAX_SLICES + 8);
  /** Three (world Z, metric Y) cap probes per bounded subdivision level. C rays are exactly [0,1]. */
  private readonly cCapPoints = new Float64Array(6 * C_CAP_REFINEMENT.levels);
  /**
   * One front's cap probes by x, while `cRefinements` plans it: neighbouring segments share their ends and each level
   * re-probes its parent's, about a third of the probes (the M1 CPU study, 2026-10-19). Its slot in `capProbes`.
   */
  private readonly capProbed = new Map<number, number>();
  /** Per probe: eligible (1) or not (0), then world Z and metric Y. */
  private capProbes = new Float64Array(3 * 64);
  private readonly sample: Sample = { x: 0, z: 0, tau: 0, footHeight: 0, footDepth: 0, pace: 0 };
  private readonly probe: Sample = { x: 0, z: 0, tau: 0, footHeight: 0, footDepth: 0, pace: 0 };
  private readonly query: ProfileQuery;
  private readonly point = new Float64Array(2);
  private readonly velocity = new Float64Array(2);
  /** A slice's forward rest (`forwardRest`): its hold and end, m past the toe, and the climbs where it eases and at the toe. */
  private readonly rest = new Float64Array(4);
  /** Scratch: a slice's profile at τ = 0, for its stretch (`stretchOf`). */
  private readonly stretchProfile = new Float32Array(2 * PROFILE_POINTS);
  /** Per slice, its anchor (x, z) and its drawn profile's reach along its ray past its extensions, m: its footprint. */
  private readonly anchorX = new Float64Array(MAX_SLICES + 1);
  private readonly anchorZ = new Float64Array(MAX_SLICES + 1);
  private readonly reachBack = new Float64Array(MAX_SLICES + 1);
  private readonly reachFront = new Float64Array(MAX_SLICES + 1);
  /** Reusable planned sigma samples: x, z, tau, foot height, foot depth, pace (double precision). */
  private planned = new Float64Array(0);
  /** Planned C states: 0 omitted, 1 live, 2 intrinsically retired ordinary-water support. RAW uses 0/1. */
  private plannedLive = new Uint8Array(0);
  private readonly retirementRow = new Uint8Array(MAX_SLICES + 1);
  private plannedRayX = new Float64Array(0);
  private plannedRayZ = new Float64Array(0);
  private readonly rayPlan: CrestRayPlan;
  private readonly plannedRay = new Float64Array(2);
  /** Per strip, its footprint's corners (x, z × 4: its slices' back and front reach) and box (x0, x1, z0, z1). */
  private readonly corners = new Float64Array(8 * (MAX_SLICES + 1));
  private readonly boxes = new Float64Array(4 * (MAX_SLICES + 1));

  private readonly contact: boolean;
  /** The step 3 ruling's (`LoftOptions.face`); the face anchor's arithmetic, and each front's records' smoothed shifts. */
  private readonly face?: TubeFace;
  private readonly faceAnchor?: FaceAnchor;
  private recordRaw = new Float64Array(0);
  private recordShift = new Float64Array(0);
  /** Per record, its case's lower-face crossing's speed along its ray, m per clock second (`FaceAnchor.caseFace`). */
  private recordSpeed = new Float64Array(0);
  private readonly recordSigma: number[] = [];
  private readonly faceScratch = new Float64Array(3);
  /** Step 7's wall water: a slice's profile a frame on (`LoftResult.wall`). */
  private readonly wallProfile = new Float32Array(2 * PROFILE_POINTS);
  /** Ruling 18's build 2 (`TubeFace.arcMesh`): the slice's profile at its throw, the crest-to-toe arc's lengths, the vertices' places on the curve, and a vertex's wall water (along, up). */
  private readonly arcProfile = new Float32Array(2 * PROFILE_POINTS);
  private readonly arcLengths = new Float64Array(LANDMARK.toe - LANDMARK.crest + 1);
  private readonly arcSlots = arcPlaces();
  private readonly arcWall = new Float64Array(2);
  /** Ruling 3's crest motion over ±`CREST_SPAN` frames (`TubeFace.track`): scratch. */
  private readonly crestProfile = new Float32Array(2 * PROFILE_POINTS);
  /** `normalSpeed`'s unit normal (along the ray, up), and its frame step, s. */
  private readonly normalScratch = new Float64Array(2);
  private wallStep = 0;
  private readonly measureSheet: boolean;
  private readonly holdClearDrawing: boolean;
  /** A slice's lip thickness per profile point, m, and its far side's view of the sky (`sheetAcross`). */
  private readonly sheets: SheetLookup = { across: new Float32Array(PROFILE_POINTS), back: new Float32Array(PROFILE_POINTS) };
  /** A slice's throat views per profile point (`throatViews`). */
  private readonly inside = new Float32Array(4 * PROFILE_POINTS);
  /** How the drawing's profile blends its cases' frames, for the sheet's tables (`ProfileLibrary.frameBlend`). */
  private readonly blend = {
    weight: 0, scale: 0, lowerFrame: 0, lowerNext: 0, lowerShare: 0, upperFrame: 0, upperNext: 0, upperShare: 0,
  } as FrameBlend;


  constructor(private readonly library: ProfileLibrary, private readonly slope: number, options: LoftOptions = {}) {
    this.contact = options.contact ?? false;
    if (options.face && library.options.geometry !== 'bounded-C') {
      this.face = options.face;
      if (options.face.anchor) this.faceAnchor = new FaceAnchor(library, slope, options.face.continuity);
    }
    this.measureSheet = options.sheet ?? !this.contact;
    this.holdClearDrawing = !this.contact && (options.holdClearDrawing ?? false);
    this.rayPlan = new CrestRayPlan(library, slope, LOFT.extension, minimumCrestRaySpacing(LOFT.extension, LOFT.spacing));
    this.query = { slope, footHeight: 0, footDepth: 0, seconds: 0 };
    const vertices = (MAX_SLICES + 1) * LOFT_SAMPLES;
    const slices = MAX_SLICES + 1;
    this.result = {
      positions: new Float32Array(3 * vertices), normals: new Float32Array(3 * vertices), mask: new Float32Array(vertices), lift: new Float32Array(vertices),
      sheet: new Float32Array(vertices), sheetWeight: new Float32Array(vertices), sheetBack: new Float32Array(vertices), throat: new Float32Array(4 * vertices),
      indices: new Uint32Array(6 * (LOFT_SAMPLES - 1) * slices), vertexCount: 0, indexCount: 0, sliceCount: 0,
      sliceFront: new Int32Array(slices), sliceSigma: new Float32Array(slices), sliceTau: new Float32Array(slices),
      slicePhase: new Uint8Array(slices), sliceLife: new Float32Array(slices),
      sliceCollapse: new Float32Array(slices), sliceFade: new Float32Array(slices), sliceTipGap: new Float32Array(slices), tipGap: 0,
      sliceRestHold: new Float32Array(slices), sliceRestEnd: new Float32Array(slices), sliceRestClimb: new Float32Array(slices),
      sliceToeClimb: new Float32Array(slices), restSamples: 0,
      clamps: 0, clampedLookups: 0, overlaps: 0, overlapsOpen: 0, overlapOpenWeight: 0, overlapsOpenHeavy: 0, openDrops: [], overlapsKept: 0, refineLevels: 0,
      rayCorrections: 0, rayMaxBlend: 0, rayMinAdvance: 0, rayInvalidIntervals: 0, dugCapped: 0,
      sliceJoined: new Uint8Array(slices), sliceRayX: new Float32Array(slices), sliceRayZ: new Float32Array(slices),
      sliceWeight: new Float32Array(slices), sliceOverturned: new Uint8Array(slices), sliceTipAlong: new Float32Array(slices),
      sliceTipUp: new Float32Array(slices), sliceAnchorVX: new Float32Array(slices), sliceAnchorVZ: new Float32Array(slices),
      sliceTipTransportAlong: new Float32Array(slices), sliceTipTransportUp: new Float32Array(slices),
      sliceFormed: new Float32Array(slices), sliceTipX: new Float32Array(slices), sliceTipY: new Float32Array(slices), sliceTipZ: new Float32Array(slices),
      sliceMouth: new Float32Array(slices), sliceStretch: new Float32Array(slices), sliceAfter: new Float32Array(slices),
      sliceShift: new Float32Array(slices), shiftMisses: 0, recordShift: new Float32Array(FRONT_CAPACITY),
      ...(this.contact && options.face?.wallFlow === true && library.options.geometry !== 'bounded-C' ? { wall: {
        low: new Float32Array(slices), top: new Float32Array(slices), speed: new Float32Array(slices), b: new Float32Array(slices),
        along: new Float32Array(vertices), up: new Float32Array(vertices),
        ...(options.face.seam ? { seam: new Float32Array(vertices) } : {}),
        ...(options.face.seam && options.face.dug ? { dug: new Float32Array(vertices) } : {}),
      } } : {}),
    };
  }

  /**
   * Internal query backend only: no mutable LoftResult escapes the worker owner. `face`: the pool's straight Barrel's tube
   * (`TubeFace`), its rows' heights and normals found on demand too, its floor rule kept per vertex (pool-barrel-perf).
   */
  static forContactQueries(library: ProfileLibrary, slope: number, face?: TubeFace): {
    build: SweptLoft['build']; prepareRow(row: number): void; prepareNormal(vertex: number): void;
  } {
    const loft = new SweptLoft(library, slope, { contact: true, ...(face ? { face } : {}) });
    loft.normalDemand = true;
    const vertices = loft.result.positions.length / 3;
    loft.initialX = new Float64Array(vertices);
    loft.initialZ = new Float64Array(vertices);
    loft.targetY = new Float64Array(vertices);
    loft.initialBlend = new Float64Array(vertices);
    loft.sealBlend = new Float64Array(MAX_SLICES + 1);
    loft.sealApplies = new Uint8Array(vertices);
    loft.heightReady = new Uint8Array(MAX_SLICES + 1);
    loft.normalReady = new Uint8Array(loft.result.positions.length / 3);
    loft.floorRows = new Uint8Array(loft.result.positions.length / 3);
    if (face?.seam && face.dug) {
      loft.dugRows = new Float64Array(vertices);
      loft.dugEase = new Float64Array(vertices);
    }
    loft.normalFirst = new Int32Array(MAX_SLICES + 1);
    loft.normalLast = new Int32Array(MAX_SLICES + 1);
    return {
      build: loft.build.bind(loft),
      prepareRow: loft.prepareRow.bind(loft),
      prepareNormal: loft.prepareNormal.bind(loft),
    };
  }

  /**
   * A slice's stretch (`LoftResult.sliceStretch`): its drawn profile's crest-to-tip arc against the same slice's at τ = 0
   * (the query as it stands, its clock set to 0), at most 1.
   */
  private stretchOf(profile: Float32Array): number {
    const query = this.query;
    const seconds = query.seconds;
    query.seconds = 0;
    this.library.profileAt(query, this.stretchProfile);
    query.seconds = seconds;
    const now = crestToTip(profile);
    return now > 0 ? Math.min(1, crestToTip(this.stretchProfile) / now) : 1;
  }

  /**
   * Loft the records' fronts over the water (`heightAt`). `bedAt` is the bed under it (m, the same datum), read only
   * under ruling 21's dug foot for ruling 22's bed rule (`dugCap`); without it that rule is skipped.
   */
  build(records: Float32Array, count: number, stillLevel: number, heightAt: (x: number, z: number) => number,
    bedAt?: (x: number, z: number) => number): LoftResult {
    const r = this.result;
    this.rowBedAt = bedAt;
    r.dugCapped = 0;
    if (this.normalDemand) {
      this.heightReady.fill(0);
      this.sealBlend.fill(1);
      this.sealApplies.fill(0);
      this.rowHeightAt = count > 0 ? heightAt : undefined;
      this.normalReady.fill(0);
      this.normalFirst.fill(-1);
      this.normalLast.fill(-1);
    }
    r.vertexCount = 0;
    r.indexCount = 0;
    r.sliceCount = 0;
    r.clamps = 0;
    r.clampedLookups = 0;
    r.tipGap = 0;
    r.overlaps = 0;
    r.overlapsOpen = 0;
    r.overlapOpenWeight = 0;
    r.overlapsOpenHeavy = 0;
    r.openDrops.length = 0;
    r.overlapsKept = 0;
    r.restSamples = 0;
    r.rayCorrections = 0;
    r.rayMaxBlend = 0;
    r.rayMinAdvance = 0;
    r.rayInvalidIntervals = 0;
    r.shiftMisses = 0;
    // The diagnostic's records not read this build stay Infinity (NaN: read, on the crest anchor).
    r.recordShift?.fill(Infinity, 0, Math.min(count, r.recordShift.length));
    const boundedC = this.library.options.geometry === 'bounded-C';
    if (boundedC) this.retirementRow.fill(0);
    if (boundedC) r.cSampling = { policy: 'fixed-origin-stored-F32-X-and-raw-knots/v1', mandatoryRawKnots: 0, plannedStations: 0,
      omittedPrecisionStations: 0, collapsedShoulders: 0, budgetTruncated: false, firstOmittedPlannedX: null,
      omittedFronts: 0, minimumStoredDeltaX: Infinity, minimumStoredDeltaSigma: Infinity,
      retirement: { policy: 'one-adjacent-intrinsic-dead-water-row/v1', plannedSupports: 0, retainedSupports: 0,
        omittedDeadStations: 0, budgetOmittedSupports: 0, budgetClampedDeadStations: 0, detachedSupports: 0 } };
    const fronts = this.fronts(records, count);
    if (r.cSampling) r.cSampling.mandatoryRawKnots = fronts.reduce((n, f) => n + f.end - f.start, 0);
    // The output budget limits retained slices, not the length surveyed before dead stations are removed. A 320 m front
    // already needs more survey samples than the original fixed scratch buffer; grow these reusable arrays before
    // writing them, including space for refinement, so its live end is not silently truncated or read as NaN.
    let samples = 0;
    for (const f of fronts) samples = Math.max(samples, boundedC ? this.cStationBound(f, LOFT.spacing)
      : Math.ceil((f.last - f.first + 2 * LOFT.extension) / LOFT.spacing) + 1);
    if (boundedC) this.cScratch(samples);
    if (this.base.length < samples) this.base = new Float64Array(Math.max(samples, 2 * this.base.length));
    const refined = 2 ** LOFT.levels * samples;
    if (this.sigmas.length < refined) this.sigmas = new Float64Array(Math.max(refined, 2 * this.sigmas.length));
    // The spacing that fits the budget, and whether refining would overrun it: faded slices are dropped, so only the
    // live ones count in this legacy spacing decision; C closures also count against the final hard prefix cap.
    let live = 0;
    const extra = this.extraByLevel.fill(0);
    for (const f of fronts) live += this.survey(records, f, extra);
    let spacing: number = LOFT.spacing;
    // The most refinement levels that fit the budget (none: the base spacing alone); fewer than `LOFT.levels` is a clamp.
    let levels = boundedC ? 1 : LOFT.levels;
    while (levels > 0 && live + extra[levels - 1] > MAX_SLICES) levels -= 1;
    r.refineLevels = levels;
    let budgeted = levels === 0;
    if (live > MAX_SLICES) spacing = (LOFT.spacing * live) / Math.max(1, MAX_SLICES - 2 * fronts.length);
    for (let frontIndex = 0; frontIndex < fronts.length; frontIndex += 1) {
      const f = fronts[frontIndex];
      if (r.sliceCount >= MAX_SLICES) {
        if (r.cSampling) { r.cSampling.budgetTruncated = true; r.cSampling.omittedFronts = fronts.length - frontIndex; }
        break;
      }
      const n = boundedC ? this.cRefinements(records, f, spacing, !budgeted)
        : budgeted ? this.baseSlices(f, spacing, this.sigmas) : this.refinements(records, f, spacing, levels);
      if (r.cSampling) r.cSampling.plannedStations += n;
      this.loftFront(records, f, n, budgeted, stillLevel, heightAt);
      // C truncation owns the ordered prefix even when a dangling support rollback leaves capacity.
      if (boundedC && r.cSampling!.budgetTruncated) {
        r.cSampling!.omittedFronts = fronts.length - frontIndex - 1;
        break;
      }
    }
    this.measureRayAdvance();
    this.dropOverlaps();
    this.sealRuns(heightAt);
    this.triangulate();
    if (r.cSampling) {
      for (let s = 0; s < r.sliceCount; s += 1) if (this.retirementRow[s] === 1
        && r.sliceJoined[s] !== 1 && !(s > 0 && r.sliceJoined[s - 1] === 1)) r.cSampling.retirement.detachedSupports += 1;
      if (r.cSampling.minimumStoredDeltaX === Infinity) r.cSampling.minimumStoredDeltaX = 0;
      if (r.cSampling.minimumStoredDeltaSigma === Infinity) r.cSampling.minimumStoredDeltaSigma = 0;
    }
    return r;
  }

  /** The records' fronts, in order; one of fewer than two points, or all at one σ, has no tangent and is left out. */
  private fronts(records: Float32Array, count: number): Front[] {
    const fronts: Front[] = [];
    const boundedC = this.library.options.geometry === 'bounded-C';
    if (boundedC && (!Number.isSafeInteger(count) || count < 0 || count > MAX_C_SURVEY_STATIONS || count * FRONT_STRIDE > records.length)) throw new RangeError('Unsupported C packet count');
    let start = 0;
    while (start < count) {
      const id = records[start * FRONT_STRIDE + FRONT_FIELD.front];
      let end = start + 1;
      while (end < count && records[end * FRONT_STRIDE + FRONT_FIELD.front] === id) end += 1;
      const first = records[start * FRONT_STRIDE + FRONT_FIELD.sigma];
      const last = records[(end - 1) * FRONT_STRIDE + FRONT_FIELD.sigma];
      if (boundedC) {
        if (!Number.isFinite(id)) throw new RangeError('Non-finite C front identity');
        for (let k = start; k < end; k += 1) {
          const o = k * FRONT_STRIDE;
          for (const key of ['x', 'z', 'sigma', 'tau', 'footHeight', 'footDepth'] as const) if (!Number.isFinite(records[o + FRONT_FIELD[key]])) throw new RangeError('Non-finite C packet control: ' + key);
          if (!(records[o + FRONT_FIELD.footHeight] > 0 && records[o + FRONT_FIELD.footDepth] > 0)) throw new RangeError('Non-positive C packet scale');
          const pace = records[o + FRONT_FIELD.pace];
          if (!Number.isFinite(pace) && !Number.isNaN(pace)) throw new RangeError('Unsupported C packet pace');
          if (k > start && (!(records[o + FRONT_FIELD.x] > records[o - FRONT_STRIDE + FRONT_FIELD.x]) || !(records[o + FRONT_FIELD.sigma] > records[o - FRONT_STRIDE + FRONT_FIELD.sigma]))) throw new RangeError('C packet X/sigma must be strictly increasing stored words');
        }
        if (end - start >= 2) {
          const a = start * FRONT_STRIDE, b = (end - 1) * FRONT_STRIDE;
          const dx0 = records[a + FRONT_STRIDE + FRONT_FIELD.x] - records[a + FRONT_FIELD.x], dz0 = records[a + FRONT_STRIDE + FRONT_FIELD.z] - records[a + FRONT_FIELD.z];
          const dx1 = records[b + FRONT_FIELD.x] - records[b - FRONT_STRIDE + FRONT_FIELD.x], dz1 = records[b + FRONT_FIELD.z] - records[b - FRONT_STRIDE + FRONT_FIELD.z];
          const x0 = records[a + FRONT_FIELD.x], x1 = records[b + FRONT_FIELD.x];
          const fromX = Math.fround(x0 - LOFT.extension * dx0 / Math.hypot(dx0, dz0)), toX = Math.fround(x1 + LOFT.extension * dx1 / Math.hypot(dx1, dz1));
          if (![fromX, toX].every(Number.isFinite)) throw new RangeError('Unsupported C shoulder coordinates');
          if (this.result.cSampling) this.result.cSampling.collapsedShoulders += Number(fromX === x0) + Number(toX === x1);
          fronts.push({ id, start, end, first, last, fromX, toX });
        }
      } else if (end - start >= 2 && last - first > 1e-6) fronts.push({ id, start, end, first, last });
      start = end;
    }
    return fronts;
  }

  /** Upper bound before allocation: zero-origin integer lattice plus EVERY raw knot and both shoulders. */
  private cStationBound(f: Front, spacing: number): number {
    const low = Math.ceil(f.fromX! / spacing), high = Math.floor(f.toX! / spacing);
    const lattice = Math.max(0, high - low + 1), count = lattice + f.end - f.start + 2;
    if (!(spacing > 0) || !Number.isFinite(spacing) || !Number.isSafeInteger(low) || !Number.isSafeInteger(high)
      || !Number.isSafeInteger(count) || count > MAX_C_SURVEY_STATIONS) throw new RangeError('Unsupported C stored-X lattice/survey domain');
    return count;
  }

  private cScratch(count: number): void {
    if (this.cBaseX.length < count) {
      const n = Math.max(count, 2 * this.cBaseX.length);
      this.cBaseX = new Float64Array(n); this.cBaseKind = new Uint8Array(n);
    }
    if (this.cX.length < 8 * count) {
      const n = Math.max(8 * count, 2 * this.cX.length);
      this.cX = new Float64Array(n); this.cKind = new Uint8Array(n);
      if (this.sigmas.length < n) this.sigmas = new Float64Array(n);
    }
  }

  /** Direct X parameter sampling. Raw knots copy exact packet words; sigma never locates the sample. */
  private atX(records: Float32Array, f: Front, x: number, into: Sample): number {
    const field = (k: number, key: keyof typeof FRONT_FIELD) => records[k * FRONT_STRIDE + FRONT_FIELD[key]];
    const copy = (k: number) => { into.x = x; into.z = field(k, 'z'); into.tau = field(k, 'tau');
      into.footHeight = field(k, 'footHeight'); into.footDepth = field(k, 'footDepth'); into.pace = field(k, 'pace'); };
    const firstX = field(f.start, 'x'), lastX = field(f.end - 1, 'x');
    if (x <= firstX || x >= lastX) {
      const k = x <= firstX ? f.start : f.end - 1, other = k === f.start ? k + 1 : k - 1;
      copy(k); if (x === field(k, 'x')) return field(k, 'sigma');
      const dx = field(k, 'x') - field(other, 'x'), dz = field(k, 'z') - field(other, 'z'), length = Math.hypot(dx, dz);
      if (x === f.fromX || x === f.toX) {
        const beyond = k === f.start ? -LOFT.extension : LOFT.extension;
        into.z += Math.abs(beyond) * dz / length;
        return field(k, 'sigma') + beyond;
      }
      const share = (x - field(k, 'x')) / dx;
      into.z += share * dz;
      return field(k, 'sigma') + (k === f.start ? -1 : 1) * share * length;
    }
    let low = f.start + 1, high = f.end - 1;
    while (low < high) { const mid = (low + high) >>> 1; if (field(mid, 'x') < x) low = mid + 1; else high = mid; }
    if (x === field(low, 'x')) { copy(low); return field(low, 'sigma'); }
    const k = low - 1, t = (x - field(k, 'x')) / (field(low, 'x') - field(k, 'x'));
    const lerp = (key: keyof typeof FRONT_FIELD) => field(k, key) + t * (field(low, key) - field(k, key));
    into.x = x; into.z = lerp('z'); into.tau = lerp('tau'); into.footHeight = lerp('footHeight'); into.footDepth = lerp('footDepth');
    const a = field(k, 'pace'), b = field(low, 'pace'); into.pace = a === a ? b === b ? a + t * (b - a) : a : b;
    return lerp('sigma');
  }

  /** Merge priority raw=2, shoulder=1, regular/refinement=0; no epsilon merges a distinct raw knot. */
  private cAppend(records: Float32Array, f: Front, x: number, kind: number, xs: Float64Array, sigmas: Float64Array, kinds: Uint8Array, count: number): number {
    const sigma = this.atX(records, f, x, this.probe), stored = Math.fround(sigma);
    if (!Number.isFinite(x) || x !== Math.fround(x) || !Number.isFinite(stored)) throw new RangeError('Unsupported C stored station precision');
    while (count > 0) {
      const previousX = xs[count - 1], previousSigma = Math.fround(sigmas[count - 1]);
      if (x > previousX && stored > previousSigma) break;
      if (x < previousX || stored < previousSigma) throw new RangeError('C stored station order reversed');
      if (kind === 2 && kinds[count - 1] === 2) throw new RangeError('Distinct C raw knot collapsed in stored X/sigma');
      if (this.result.cSampling) this.result.cSampling.omittedPrecisionStations += 1;
      if (kind <= kinds[count - 1]) return count;
      count -= 1;
    }
    xs[count] = x; sigmas[count] = sigma; kinds[count] = kind; return count + 1;
  }

  private cBaseSlices(records: Float32Array, f: Front, spacing: number): number {
    this.cScratch(this.cStationBound(f, spacing));
    // base stores independently interpolated sigma alongside baseX; neither span nor a dead upstream arc rephases X.
    let out = this.cAppend(records, f, f.fromX!, 1, this.cBaseX, this.base, this.cBaseKind, 0);
    let raw = f.start, j = Math.ceil(f.fromX! / spacing); const high = Math.floor(f.toX! / spacing);
    while (raw < f.end || j <= high) {
      const rawX = raw < f.end ? records[raw * FRONT_STRIDE + FRONT_FIELD.x] : Infinity;
      const regularX = j <= high ? Math.fround(j * spacing) : Infinity;
      const x = Math.min(rawX, regularX), kind = rawX <= regularX ? 2 : 0;
      if (rawX === x) raw += 1;
      if (regularX === x) j += 1;
      if (x >= f.fromX! && x <= f.toX!) out = this.cAppend(records, f, x, kind, this.cBaseX, this.base, this.cBaseKind, out);
    }
    return this.cAppend(records, f, f.toX!, 1, this.cBaseX, this.base, this.cBaseKind, out);
  }

  private cRefinements(records: Float32Array, f: Front, spacing: number, refine: boolean): number {
    // Probes hold for this front's records only.
    this.capProbed.clear();
    const n = this.cBaseSlices(records, f, spacing); let out = 0, previousTau = 0, previousFrame = 0;
    for (let k = 0; k < n; k += 1) {
      this.atX(records, f, this.cBaseX[k], this.sample);
      const tau = this.sample.tau, frame = this.library.profileTimes({ slope: this.slope, footHeight: this.sample.footHeight, footDepth: this.sample.footDepth }).frameSeconds;
      if (refine && k > 0) {
        const clockMidpoint = Math.abs(tau - previousTau) > LOFT.frames * Math.min(frame, previousFrame);
        out = this.cRefineCap(records, f, this.cBaseX[k - 1], this.cBaseX[k], clockMidpoint, 0, out);
      }
      out = this.cAppend(records, f, this.cBaseX[k], this.cBaseKind[k], this.cX, this.sigmas, this.cKind, out);
      previousTau = tau; previousFrame = frame;
    }
    return out;
  }

  /**
   * Actual fully formed pre-impact cap, before world-water/end projection. Artificial seams keep their old plan. A cap
   * probed before for this front (`capProbed`) is read back: the probe is a function of the front's records and x.
   */
  private cCapAt(records: Float32Array, f: Front, x: number, offset: number): boolean {
    // ±0 and NaN would share a key; they are probed afresh.
    const keyed = x === x && x !== 0;
    const slot = keyed ? this.capProbed.get(x) : undefined;
    if (slot !== undefined) {
      const probes = this.capProbes;
      if (probes[slot] === 0) return false;
      this.cCapPoints[offset] = probes[slot + 1];
      this.cCapPoints[offset + 1] = probes[slot + 2];
      return true;
    }
    const eligible = this.probeCap(records, f, x, offset);
    if (keyed) {
      const at = 3 * this.capProbed.size;
      if (at + 3 > this.capProbes.length) {
        const grown = new Float64Array(2 * this.capProbes.length);
        grown.set(this.capProbes);
        this.capProbes = grown;
      }
      this.capProbes[at] = eligible ? 1 : 0;
      this.capProbes[at + 1] = eligible ? this.cCapPoints[offset] : 0;
      this.capProbes[at + 2] = eligible ? this.cCapPoints[offset + 1] : 0;
      this.capProbed.set(x, at);
    }
    return eligible;
  }

  private probeCap(records: Float32Array, f: Front, x: number, offset: number): boolean {
    const s = this.probe, sigma = this.atX(records, f, x, s);
    if (Math.min(sigma - f.first, f.last - sigma) < LOFT.endBlend) return false;
    const query = this.query;
    query.footHeight = s.footHeight; query.footDepth = s.footDepth; query.seconds = s.tau; query.hold = 'drawing';
    const times = this.library.profileTimes(query);
    if (s.tau < times.clearSeconds || s.tau > times.touchdownSeconds) return false;
    this.library.pointAt(query, LANDMARK.lip, this.point);
    const along = this.point[0], y = this.point[1];
    this.library.pointAt(query, LANDMARK.crest, this.point);
    // Same arithmetic order as loftFront's az + along, including its eventual F32 storage.
    this.cCapPoints[offset] = Math.fround(s.z - this.point[0] + along);
    this.cCapPoints[offset + 1] = y;
    return true;
  }

  /** Bounded local additions; raw knots and every original clock midpoint retain cAppend's existing priority. */
  private cRefineCap(records: Float32Array, f: Front, left: number, right: number, clockMidpoint: boolean, level: number, out: number): number {
    if (level >= C_CAP_REFINEMENT.levels) return out;
    const middle = Math.fround((left + right) / 2);
    if (!(middle > left && middle < right)) {
      if (clockMidpoint && this.result.cSampling) this.result.cSampling.omittedPrecisionStations += 1;
      return out;
    }
    const o = 6 * level;
    let bent = false;
    if (right - left > C_CAP_REFINEMENT.minimumSpan
      && this.cCapAt(records, f, left, o) && this.cCapAt(records, f, right, o + 2)) {
      // A changing-curvature segment can cross its chord at the midpoint. Keep the endpoint words and reuse the
      // third probe slot at all three interior positions; every probe must be eligible before adding stations.
      const cap = this.cCapPoints;
      for (let quarter = 1; quarter <= 3; quarter++) {
        const x = quarter === 2 ? middle : Math.fround(left + (right - left) * quarter / 4);
        if (!this.cCapAt(records, f, x, o + 4)) { bent = false; break; }
        const share = (x - left) / (right - left);
        const dz = cap[o + 4] - (cap[o] + share * (cap[o + 2] - cap[o]));
        const dy = cap[o + 5] - (cap[o + 1] + share * (cap[o + 3] - cap[o + 1]));
        if (Math.hypot(dz, dy) > C_CAP_REFINEMENT.maximumSagitta) bent = true;
      }
    }
    if (!clockMidpoint && !bent) return out;
    const leftSigma = Math.fround(this.atX(records, f, left, this.probe));
    const rightSigma = Math.fround(this.atX(records, f, right, this.probe));
    const middleSigma = Math.fround(this.atX(records, f, middle, this.probe));
    if (!(middleSigma > leftSigma && middleSigma < rightSigma)) {
      // Added points must never win a stored sigma tie against an original lattice/clock point. Preserve the old
      // clock midpoint's exact merge behavior, but do not place new subdivision points next to a collapsed word.
      if (clockMidpoint) return this.cAppend(records, f, middle, 0, this.cX, this.sigmas, this.cKind, out);
      if (this.result.cSampling) this.result.cSampling.omittedPrecisionStations += 1;
      return out;
    }
    out = this.cRefineCap(records, f, left, middle, false, level + 1, out);
    out = this.cAppend(records, f, middle, 0, this.cX, this.sigmas, this.cKind, out);
    return this.cRefineCap(records, f, middle, right, false, level + 1, out);
  }

  /** A front's slices every `spacing` or less, evenly from one extension's end to the other's, into `out`; how many. */
  private baseSlices(f: Front, spacing: number, out: Float64Array): number {
    const from = f.first - LOFT.extension;
    const span = f.last - f.first + 2 * LOFT.extension;
    const n = Math.ceil(span / spacing) + 1;
    const step = span / (n - 1);
    for (let k = 0; k < n; k += 1) out[k] = from + k * step;
    return n;
  }

  /**
   * A front's base slices at `spacing` that have not faded after touchdown (the rest are dropped), how many; and, added
   * into `extra` per refinement depth (`extra[L − 1]` with L levels), the slices the live ones' refinement would add:
   * where neighbouring clocks differ by more than `frames` frames, a midpoint, and halving again while they still would
   * (the clock taken as linear between them).
   */
  private survey(records: Float32Array, f: Front, extra: Float64Array): number {
    const boundedC = this.library.options.geometry === 'bounded-C';
    const n = boundedC ? this.cBaseSlices(records, f, LOFT.spacing) : this.baseSlices(f, LOFT.spacing, this.base);
    let live = 0;
    let previous = Number.NaN;
    let previousFrame = 0;
    for (let k = 0; k < n; k += 1) {
      const s = boundedC ? (this.atX(records, f, this.cBaseX[k], this.probe), this.probe) : this.at(records, f, this.base[k], this.probe);
      const times = this.library.profileTimes({ slope: this.slope, footHeight: s.footHeight, footDepth: s.footDepth });
      if (collapseFade(s.tau, times.touchdownSeconds, times.collapseSeconds) === 0) {
        previous = Number.NaN;
        continue;
      }
      live += 1;
      // Past touchdown the drawing holds its frame, so the clocks compared are the drawn ones (the C's as they were).
      const drawn = boundedC ? s.tau : Math.min(s.tau, times.touchdownSeconds);
      // A gap of g frames-thresholds needs ⌈log2 g⌉ halvings; L levels add 2^min(L, that) − 1 slices (only ÷ and ×).
      let gap = Math.abs(drawn - previous) / (LOFT.frames * Math.min(times.frameSeconds, previousFrame));
      let added = 0;
      for (let level = 0; level < LOFT.levels; level += 1) {
        if (gap > 1) {
          added = 2 * added + 1;
          gap /= 2;
        }
        extra[level] += added;
      }
      previous = drawn;
      previousFrame = times.frameSeconds;
    }
    return live;
  }

  /** Per refinement depth, the slices a build's refinement would add (`survey`). */
  private readonly extraByLevel = new Float64Array(LOFT.levels);

  /**
   * A front's base slices, with midpoints where neighbouring drawn clocks (held at touchdown, as the drawing holds its
   * frame) differ by more than `frames` frames, halved again up to `levels` deep while they still do, into `sigmas`;
   * how many.
   */
  private refinements(records: Float32Array, f: Front, spacing: number, levels: number): number {
    const n = this.baseSlices(f, spacing, this.base);
    let out = 0;
    let previousTau = 0;
    let previousFrame = 0;
    for (let k = 0; k < n; k += 1) {
      const s = this.at(records, f, this.base[k], this.probe);
      const times = this.library.profileTimes({ slope: this.slope, footHeight: s.footHeight, footDepth: s.footDepth });
      const tau = Math.min(s.tau, times.touchdownSeconds);
      const frame = times.frameSeconds;
      if (k > 0) out = this.refine(records, f, this.base[k - 1], previousTau, previousFrame, this.base[k], tau, frame, levels, out);
      this.sigmas[out++] = this.base[k];
      previousTau = tau;
      previousFrame = frame;
    }
    return out;
  }

  /** The slices strictly between σ a and b (drawn clocks and frames given), in order, into `sigmas` from `out`; the new end. */
  private refine(
    records: Float32Array, f: Front, a: number, tauA: number, frameA: number, b: number, tauB: number, frameB: number, levels: number, out: number,
  ): number {
    if (levels <= 0 || !(Math.abs(tauB - tauA) > LOFT.frames * Math.min(frameA, frameB))) return out;
    const middle = (a + b) / 2;
    const s = this.at(records, f, middle, this.probe);
    const times = this.library.profileTimes({ slope: this.slope, footHeight: s.footHeight, footDepth: s.footDepth });
    const tau = Math.min(s.tau, times.touchdownSeconds);
    const frame = times.frameSeconds;
    out = this.refine(records, f, a, tauA, frameA, middle, tau, frame, levels - 1, out);
    this.sigmas[out++] = middle;
    return this.refine(records, f, middle, tau, frame, b, tauB, frameB, levels - 1, out);
  }

  /** Front f's values at σ (see `Sample`), into `into`. */
  private at(records: Float32Array, f: Front, sigma: number, into: Sample): Sample {
    const field = (k: number, name: keyof typeof FRONT_FIELD) => records[k * FRONT_STRIDE + FRONT_FIELD[name]];
    const copy = (k: number) => {
      into.x = field(k, 'x');
      into.z = field(k, 'z');
      into.tau = field(k, 'tau');
      into.footHeight = field(k, 'footHeight');
      into.footDepth = field(k, 'footDepth');
      into.pace = field(k, 'pace');
    };
    const runOn = (from: number, to: number, beyond: number) => {
      // Past an end, the crest runs on along its end segment; the rest keeps the end's values.
      const dx = field(to, 'x') - field(from, 'x');
      const dz = field(to, 'z') - field(from, 'z');
      const length = Math.sqrt(dx * dx + dz * dz);
      if (length > 1e-9) {
        into.x += (beyond * dx) / length;
        into.z += (beyond * dz) / length;
      }
    };
    if (sigma <= f.first) {
      copy(f.start);
      runOn(f.start + 1, f.start, f.first - sigma);
      return into;
    }
    if (sigma >= f.last) {
      copy(f.end - 1);
      runOn(f.end - 2, f.end - 1, sigma - f.last);
      return into;
    }
    // Front records are sorted by sigma. Keep the first record at an equal sigma on the right, exactly as the old
    // strict '< sigma' scan did, including repeated sigma values; only the bracket search changes.
    let low = f.start + 1;
    let high = f.end - 1;
    while (low < high) {
      const middle = (low + high) >>> 1;
      if (field(middle, 'sigma') < sigma) low = middle + 1;
      else high = middle;
    }
    const k = low - 1;
    const s0 = field(k, 'sigma');
    const s1 = field(k + 1, 'sigma');
    const t = s1 - s0 > 1e-12 ? (sigma - s0) / (s1 - s0) : 0;
    const lerp = (name: keyof typeof FRONT_FIELD) => field(k, name) + t * (field(k + 1, name) - field(k, name));
    into.x = lerp('x');
    into.z = lerp('z');
    if (this.face?.anchorLine) {
      // Ruling 18's build 1 (`TubeFace.anchorLine`): the clock and the foot height on a C1 curve through the records
      // (`recordCurve`), the clock kept monotone between two records, in place of straight lines with a corner at each.
      const value = (name: 'tau' | 'footHeight') => (j: number) => (j >= f.start && j < f.end ? field(j, name) : Number.NaN);
      const sigmaOf = (j: number) => (j >= f.start && j < f.end ? field(j, 'sigma') : Number.NaN);
      into.tau = recordCurve(sigmaOf, value('tau'), k, sigma, true);
      into.footHeight = recordCurve(sigmaOf, value('footHeight'), k, sigma, false);
    } else {
      into.tau = lerp('tau');
      into.footHeight = lerp('footHeight');
    }
    into.footDepth = lerp('footDepth');
    const pace0 = field(k, 'pace');
    const pace1 = field(k + 1, 'pace');
    into.pace = pace0 === pace0 ? (pace1 === pace1 ? pace0 + t * (pace1 - pace0) : pace0) : pace1;
    return into;
  }

  /** Sample the planned crest/ray/scale once, preserving the original live-run and budget-clock decisions. */
  /** C-only closure rows: keep intrinsic clocks; a dead sample never participates in budget clock lowering. */
  private planCColumns(records: Float32Array, f: Front, n: number, budgeted: boolean): number {
    const r = this.result, diagnostics = r.cSampling!.retirement;
    let inRun = false, previousTau = 0;
    for (let k = 0; k < n; k += 1) {
      const s = this.sample, sigma = this.sigmas[k];
      this.atX(records, f, this.cX[k], s);
      const times = this.library.profileTimes({ slope: this.slope, footHeight: s.footHeight, footDepth: s.footDepth });
      let tau = s.tau;
      const intrinsicDead = collapseFade(tau, times.touchdownSeconds, times.collapseSeconds) === 0;
      if (intrinsicDead) inRun = false;
      else if (budgeted && inRun) {
        const bound = times.touchdownSeconds / 4;
        const clamped = Math.min(previousTau + bound, Math.max(previousTau - bound, tau));
        if (clamped !== tau) r.clamps += 1;
        tau = clamped;
      }
      const live = !intrinsicDead && collapseFade(tau, times.touchdownSeconds, times.collapseSeconds) > 0;
      this.plannedLive[k] = intrinsicDead ? 2 : live ? 1 : 0;
      if (!intrinsicDead && !live) diagnostics.budgetClampedDeadStations += 1;
      inRun = live;
      if (live) previousTau = tau;
      const plan = 6 * k;
      this.planned[plan] = s.x; this.planned[plan + 1] = s.z; this.planned[plan + 2] = tau;
      this.planned[plan + 3] = s.footHeight; this.planned[plan + 4] = s.footDepth; this.planned[plan + 5] = s.pace;
      this.rayPlan.rayAt(sigma, this.plannedRay);
      this.plannedRayX[k] = this.plannedRay[0]; this.plannedRayZ[k] = this.plannedRay[1];
    }
    // An immediate planned neighbor cannot cross or omit an intervening mandatory raw parameter knot.
    for (let k = 0; k < n; k += 1) if (this.plannedLive[k] === 2) {
      if ((k > 0 && this.plannedLive[k - 1] === 1) || (k + 1 < n && this.plannedLive[k + 1] === 1)) diagnostics.plannedSupports += 1;
      else { this.plannedLive[k] = 0; diagnostics.omittedDeadStations += 1; }
    }
    let retained = 0, limit = n, lastSelected = -1;
    for (let k = 0; k < n; k += 1) {
      if (this.plannedLive[k] === 0) continue;
      if (r.sliceCount + retained >= MAX_SLICES) {
        r.cSampling!.budgetTruncated = true;
        limit = k;
        // A left support without room for its first live row owns no run or footprint.
        if (lastSelected >= 0 && this.plannedLive[lastSelected] === 2
          && !(lastSelected > 0 && this.plannedLive[lastSelected - 1] === 1)) {
          limit = lastSelected;
        }
        r.cSampling!.firstOmittedPlannedX ??= this.cX[limit];
        break;
      }
      retained += 1; lastSelected = k;
    }
    for (let k = 0; k < n; k += 1) if (this.plannedLive[k] === 2) {
      if (k < limit) diagnostics.retainedSupports += 1;
      else diagnostics.budgetOmittedSupports += 1;
    }
    if (this.rayPlan.diagnostics.blend > 0) for (let k = 0; k < limit; k += 1) if (this.plannedLive[k] !== 0) r.rayCorrections += 1;
    return limit;
  }

  private planRays(records: Float32Array, f: Front, n: number, budgeted: boolean): number {
    if (this.plannedLive.length < n) {
      const capacity = Math.max(n, 2 * this.plannedLive.length);
      this.planned = new Float64Array(6 * capacity);
      this.plannedLive = new Uint8Array(capacity);
      this.plannedRayX = new Float64Array(capacity);
      this.plannedRayZ = new Float64Array(capacity);
    }
    this.plannedLive.fill(0, 0, n);
    const boundedC = this.library.options.geometry === 'bounded-C';
    if (boundedC) this.rayPlan.prepareStoredColumns(records, f.start, f.end, this.cX, this.sigmas, n);
    else this.rayPlan.prepareRecords(records, f.start, f.end);
    if (boundedC && this.rayPlan.diagnostics.invalidIntervals) throw new RangeError('Unsupported C actual stored column proof');
    if (this.result.cSampling) {
      this.result.cSampling.minimumStoredDeltaX = Math.min(this.result.cSampling.minimumStoredDeltaX, this.rayPlan.diagnostics.minimumStoredDeltaX!);
      this.result.cSampling.minimumStoredDeltaSigma = Math.min(this.result.cSampling.minimumStoredDeltaSigma, this.rayPlan.diagnostics.minimumStoredDeltaSigma!);
    }
    const r = this.result;
    r.rayMaxBlend = Math.max(r.rayMaxBlend, this.rayPlan.diagnostics.blend);
    r.rayInvalidIntervals += this.rayPlan.diagnostics.invalidIntervals;
    if (boundedC) return this.planCColumns(records, f, n, budgeted);
    let live = 0;
    let inRun = false;
    let previousTau = 0;
    let limit = n;
    for (let k = 0; k < n; k += 1) {
      const sigma = this.sigmas[k];
      const s = boundedC ? (this.atX(records, f, this.cX[k], this.sample), this.sample) : this.at(records, f, sigma, this.sample);
      const times = this.library.profileTimes({ slope: this.slope, footHeight: s.footHeight, footDepth: s.footDepth });
      let tau = s.tau;
      if (budgeted && inRun) {
        const bound = times.touchdownSeconds / 4;
        const clamped = Math.min(previousTau + bound, Math.max(previousTau - bound, tau));
        if (clamped !== tau) r.clamps += 1;
        tau = clamped;
      }
      if (collapseFade(tau, times.touchdownSeconds, times.collapseSeconds) === 0) { inRun = false; continue; }
      if (r.sliceCount + live >= MAX_SLICES) {
        if (r.cSampling) { r.cSampling.budgetTruncated = true; r.cSampling.firstOmittedPlannedX ??= this.cX[k]; }
        limit = k; break;
      }
      this.plannedLive[k] = 1;
      inRun = true;
      previousTau = tau;
      live += 1;
      const plan = 6 * k;
      this.planned[plan] = s.x;
      this.planned[plan + 1] = s.z;
      this.planned[plan + 2] = tau;
      this.planned[plan + 3] = s.footHeight;
      this.planned[plan + 4] = s.footDepth;
      this.planned[plan + 5] = s.pace;
      this.rayPlan.rayAt(sigma, this.plannedRay);
      this.plannedRayX[k] = this.plannedRay[0];
      this.plannedRayZ[k] = this.plannedRay[1];
      if (this.rayPlan.diagnostics.blend > 0) r.rayCorrections += 1;
    }
    return limit;
  }

  private loftFront(
    records: Float32Array, f: Front, n: number, budgeted: boolean, stillLevel: number, heightAt: (x: number, z: number) => number,
  ): void {
    const r = this.result;
    const { profile } = this;
    // Runs of selected slices: omitted dead stations break the run; C can close it with one flat dead neighbor.
    let runStart = -1;
    const closeRun = () => {
      if (runStart >= 0) this.joinRun(runStart, r.sliceCount - 1);
      runStart = -1;
    };
    const plannedCount = this.planRays(records, f, n, budgeted);
    if (this.faceAnchor) this.recordShifts(records, f, heightAt);
    // Each end's blend: 1 m where its end point has thrown, at least its height H at a young end (`endBlendLength`); under
    // the face ruling, at least H at a thrown end too.
    const end = (k: number) => {
      const o = k * FRONT_STRIDE;
      return endBlendLength(this.library, this.slope, records[o + FRONT_FIELD.footHeight], records[o + FRONT_FIELD.footDepth],
        records[o + FRONT_FIELD.tau], this.endProfile, this.face?.thrownEnds);
    };
    const blendFirst = end(f.start);
    const blendLast = end(f.end - 1);
    for (let k = 0; k < plannedCount; k += 1) {
      if (this.plannedLive[k] === 0) { closeRun(); continue; }
      const retirementSupport = this.library.options.geometry === 'bounded-C' && this.plannedLive[k] === 2;
      // Two neighboring flat supports close separate live islands; no dead-to-dead triangle or air run.
      if (retirementSupport && k > 0 && this.plannedLive[k - 1] === 2) closeRun();
      const sigma = this.sigmas[k];
      const s = this.sample;
      const plan = 6 * k;
      s.x = this.planned[plan];
      s.z = this.planned[plan + 1];
      s.tau = this.planned[plan + 2];
      s.footHeight = this.planned[plan + 3];
      s.footDepth = this.planned[plan + 4];
      s.pace = this.planned[plan + 5];
      const nx = this.plannedRayX[k];
      const nz = this.plannedRayZ[k];
      const tau = s.tau;
      // The drawing keeps the touchdown frame, the visual event; the contact also holds each blended case at its own
      // last clear frame, never self-crossing (the advisor, 2026-09-30). The clear-profile drawing option uses that hold;
      // both clocks run on.
      const query = this.query;
      query.footHeight = s.footHeight;
      query.footDepth = s.footDepth;
      query.seconds = tau;
      query.hold = this.contact || this.holdClearDrawing ? 'contact' : 'drawing';
      // Ruling 18's build 2 (`TubeFace.arcMesh`): before the throw, the share of the crest-to-toe arc the lip mark holds
      // at this slice's throw (clock 0), read first so the slice's own lookup stands after it.
      let throwShare = Number.NaN;
      if (this.face?.arcMesh && tau < 0) {
        query.seconds = 0;
        if (!this.library.profileAt(query, this.arcProfile).analytic) throwShare = lipShare(this.arcProfile);
        query.seconds = tau;
      }
      const lookup = this.library.profileAt(query, profile);
      // The thrown lip (`TubeFace.thrown`): from the slice's first row's release, its jet is the thrown sheet's; the loft
      // keeps the root and the face (`cutJet`), drawn and felt alike; under `?thrownSheet=smooth` its top corner rounded.
      const roundRoot = this.face?.thrownSheet === 'smooth';
      const cut = this.face?.thrown === true && tau >= releaseStart(lookup.scale) && cutJet(profile, roundRoot);
      // The vertices' places on this profile's own curve under it; undefined: the library's own points.
      const arc: ArcPlaces | undefined = throwShare === throwShare && !lookup.analytic && arcRespace(profile, throwShare, this.arcLengths, this.arcSlots) ? this.arcSlots : undefined;
      const touchdown = lookup.touchdownSeconds;
      const wFade = collapseFade(tau, touchdown, lookup.collapseSeconds);
      // Step 7's wall water: the same shape a frame on, at the same hold, for its surface's own motion.
      const wall = this.result.wall;
      let wallEpsilon = 0;
      let wallRate = 1;
      let wallCrest = 0;
      let wallCarry = 0;
      if (wall && wFade !== 0) {
        wallEpsilon = Math.max(1e-3, lookup.frameSeconds);
        this.wallStep = wallEpsilon;
        query.seconds = tau + wallEpsilon;
        this.library.profileAt(query, this.wallProfile);
        if (cut) cutJet(this.wallProfile, roundRoot);
        query.seconds = tau;
        const rate = this.recordLerp(records, f, sigma, (k) => records[k * FRONT_STRIDE + FRONT_FIELD.tauRate]);
        wallRate = rate === rate ? rate : 1;
        wallCrest = (this.wallProfile[2 * LANDMARK.crest] - profile[2 * LANDMARK.crest]) / wallEpsilon;
        if (this.face?.track) {
          // Ruling 3 (`TubeFace.track`; *built so*): the case's crest's own motion over ±`CREST_SPAN` frames, as the
          // drawing's landmarks' (`landmarkVelocity`): its landmark slides along a flat top from frame to frame, and over one
          // frame it moved over 12 m/s on 5 % of the wall's slices (pool 1.5 m, measured), carrying every vertex of the
          // slice's wall water with it through the anchor's carry below.
          query.seconds = tau + CREST_SPAN * wallEpsilon;
          this.library.profileAt(query, this.crestProfile);
          const ahead = this.crestProfile[2 * LANDMARK.crest];
          query.seconds = tau - CREST_SPAN * wallEpsilon;
          this.library.profileAt(query, this.crestProfile);
          wallCrest = (ahead - this.crestProfile[2 * LANDMARK.crest]) / (2 * CREST_SPAN * wallEpsilon);
          query.seconds = tau;
        }
        // The anchor carries the shape: its drawn crest's speed less the case's crest's own (lab-frame) motion.
        const speed = this.recordLerp(records, f, sigma, (k) => records[k * FRONT_STRIDE + FRONT_FIELD.crestSpeed]);
        wallCarry = speed === speed ? speed - wallCrest * wallRate : 0;
      }
      // Before the C contour forms, the ordinary surface keeps drawing and contact ownership.
      const wFormation = lookup.analytic?.formation ?? 1;
      if (retirementSupport && wFade !== 0) throw new Error('C retirement closure clocks disagree with its profile lookup');
      if (wFade === 0 && !retirementSupport) {
        closeRun();
        continue;
      }
      // The drawn slice's lifted span along its ray, m, the same in both modes (overlapping fronts are judged on it:
      // where both rest on the water there is nothing to conflict; the advisor, 2026-10-01); and how far the contact's
      // held tip stands from the drawn one, m (the advisor: the touchdown's own approach).
      let tipGap = 0;
      let drawnCrestX = profile[2 * LANDMARK.crest];
      let crestY = profile[2 * LANDMARK.crest + 1];
      let drawnToeX = profile[2 * LANDMARK.toe];
      let toeY = profile[2 * LANDMARK.toe + 1];
      let frontY = profile[2 * LAST + 1];
      let drawnFrontX = profile[2 * LAST];
      if (this.contact) {
        query.hold = 'drawing';
        this.library.pointAt(query, LANDMARK.lip, this.point);
        const dx = this.point[0] - profile[2 * LANDMARK.lip];
        const dy = this.point[1] - profile[2 * LANDMARK.lip + 1];
        tipGap = Math.sqrt(dx * dx + dy * dy);
        this.library.pointAt(query, LANDMARK.crest, this.point);
        [drawnCrestX, crestY] = [this.point[0], this.point[1]];
        this.library.pointAt(query, LANDMARK.toe, this.point);
        [drawnToeX, toeY] = [this.point[0], this.point[1]];
        this.library.pointAt(query, LANDMARK.front, this.point);
        [drawnFrontX, frontY] = [this.point[0], this.point[1]];
      }
      const drawnHeight = restHeight(crestY, toeY, frontY);
      const reachBack = drawnCrestX - (REST.behind + REST.ramp) * drawnHeight;
      // The weights: into the water at the front's ends, and after touchdown.
      const d = Math.min(sigma - f.first, f.last - sigma);
      const wEnd = endWeight(sigma, f.first, f.last, blendFirst, blendLast);
      // The contact follows the drawing's weight: the lerp toward the same water by the same weight keeps a vertical
      // line's crossings in order, so a partly weighted lip shrinks as drawn (the advisor, 2026-09-30).
      // Under the face ruling a lagged join's slice fades in as it forms and out as it retires unbroken (`FRONT_FIELD.fade`).
      const w = wEnd * wFade * wFormation * (this.face ? 1 - this.recordLerp(records, f, sigma, (k) => records[k * FRONT_STRIDE + FRONT_FIELD.fade]) : 1);
      let overturned = 0;
      for (let i = LOFT.pinned; i < LAST - LOFT.pinned; i += 1) {
        if (profile[2 * (i + 1)] < profile[2 * i]) {
          overturned = 1;
          break;
        }
      }
      if (r.sliceCount >= MAX_SLICES) break;
      if (runStart < 0) runStart = r.sliceCount;
      if (lookup.clamped) r.clampedLookups += 1;
      // The anchor, the profile's x origin in the world: the crest point K = S − c n, so the profile's crest landmark
      // sits on the point's crest, before the throw and from it alike (the advisor, 2026-10-03: u = 1 from the throw).
      // Under the face ruling the crest stands at the point's shift along its ray instead, K = S + (δ − c) n: where its
      // case's lower face sits on the solver's (`FaceAnchor`); with no crossing, on the crest as before.
      const crest = profile[2 * LANDMARK.crest];
      const shift = this.faceAnchor ? this.shiftAt(records, f, sigma, nx, nz) : 0;
      if (this.faceAnchor && !(shift === shift)) r.shiftMisses += 1;
      const along0 = shift === shift ? shift - crest : -crest;
      const ax = s.x + along0 * nx;
      const az = s.z + along0 * nz;
      let life = Number.NaN;
      let anchorVX = 0;
      let anchorVZ = 0;
      if (tau >= 0) {
        life = tau / touchdown;
        if (this.contact) {
          // Its motion, per second of the clock (the advisor, 2026-09-30 and 2026-10-03): K̇ = Ṡ − ċ n. Under the face
          // ruling the case's lower-face crossing moves the anchor where its crest did: K̇ = Ṡ − ẋ_c n.
          const follow = this.faceAnchor && shift === shift
            ? this.facePointVelocity(s, this.recordLerp(records, f, sigma, (k) => this.recordSpeed[k - f.start]), nx, nz)
            : this.crestPointVelocity(s, tau, lookup.frameSeconds, nx, nz);
          anchorVX = follow[0];
          anchorVZ = follow[1];
        }
      }
      const maskBand = Math.min(1, Math.max(0, 1 + d / LOFT.band));
      const maskSlice = this.library.options.geometry === 'bounded-C' ? wFade * maskBand * wFormation : wFade > 0 ? maskBand : 0;
      // The forward rest, from the drawn slice in both modes, so the contact and the overlaps follow the drawing.
      const forward = this.rest;
      // Ruling 21 (`TubeFace.dug`): the rest's lengths in wave heights, on forward vertices respaced to reach them.
      const dug = this.face?.seam !== undefined && this.face.dug === true;
      if (w > 0) {
        if (dug) this.forwardRest(ax, az, nx, nz, drawnToeX, stillLevel + frontY, drawnHeight, REST_DUG.ahead * drawnHeight, heightAt, REST_DUG);
        else this.forwardRest(ax, az, nx, nz, drawnToeX, stillLevel + frontY, drawnHeight, drawnFrontX + LOFT.extension - LOFT.band - drawnToeX, heightAt);
      } else {
        forward[0] = 0;
        forward[1] = REST.ramp * drawnHeight;
        forward[2] = Number.NaN;
        forward[3] = Number.NaN;
      }
      const [restHold, restEnd] = [forward[0], forward[1]];
      const reachFront = drawnToeX + restEnd;
      // The lip as a thin sheet and the tube's inside, for the drawing only, blended from the library's tables as the
      // profile is from its frames: how far across the lip each point is, what its far side sees, what the inner face
      // sees, once its underside has formed; and the lip's mean thickness.
      let formed = 0;
      let lipThickness = 0;
      if (this.measureSheet && w > 0 && !cut) {
        query.hold = this.holdClearDrawing ? 'contact' : 'drawing';
        formed = sheetTablesLookup(this.library.frameBlend(query, this.blend), this.sheets);
        if (formed > 0) {
          throatViews(profile, this.inside);
          for (let i = THROAT.thicknessFrom; i <= THROAT.thicknessTo; i += 1) lipThickness += this.sheets.across[i];
          lipThickness /= THROAT.thicknessTo - THROAT.thicknessFrom + 1;
        }
      }
      const slice = r.sliceCount;
      if (this.library.options.geometry === 'bounded-C') this.retirementRow[slice] = retirementSupport ? 1 : 0;
      r.sliceFormed[slice] = formed;
      r.sliceFront[slice] = f.id;
      r.sliceSigma[slice] = sigma;
      r.sliceTau[slice] = tau;
      r.slicePhase[slice] = tau > touchdown ? PHASE.post : PHASE[lookup.phase];
      r.sliceLife[slice] = life;
      r.sliceCollapse[slice] = lookup.collapseSeconds;
      r.sliceFade[slice] = wFade;
      r.sliceAfter[slice] = tau - touchdown;
      r.sliceShift[slice] = shift === shift ? shift : 0;
      r.sliceStretch[slice] = this.measureSheet && w > 0 && tau > 0 ? this.stretchOf(profile) : 1;
      r.sliceTipGap[slice] = tipGap;
      if (tipGap > r.tipGap) r.tipGap = tipGap;
      r.sliceRestHold[slice] = restHold;
      r.sliceRestEnd[slice] = restEnd;
      r.sliceRestClimb[slice] = forward[2];
      r.sliceToeClimb[slice] = forward[3];
      this.anchorX[slice] = ax;
      this.anchorZ[slice] = az;
      this.reachBack[slice] = reachBack;
      this.reachFront[slice] = reachFront;
      r.sliceJoined[slice] = 0;
      r.sliceRayX[slice] = nx;
      r.sliceRayZ[slice] = nz;
      r.sliceWeight[slice] = w;
      this.sliceHeight[slice] = drawnHeight;
      this.sliceFrame[slice] = lookup.frameSeconds;
      this.sliceTouchdown[slice] = lookup.touchdownSeconds;
      r.sliceOverturned[slice] = overturned;
      // Boundary transport and water flow differ once the analytic cap rests on its floor.
      const fluidScale = lookup.analytic ? lookup.analytic.lengthScale / lookup.analytic.timeScale : 1;
      r.sliceTipAlong[slice] = lookup.analytic ? lookup.analytic.fluidAlong * fluidScale : lookup.tipAlong;
      r.sliceTipUp[slice] = lookup.analytic ? lookup.analytic.fluidUp * fluidScale : lookup.tipUp;
      if (this.contact) {
        if (lookup.analytic) {
          r.sliceTipTransportAlong[slice] = lookup.tipAlong;
          r.sliceTipTransportUp[slice] = lookup.tipUp;
        } else {
          const transport = this.landmarkVelocity(s, tau, lookup.frameSeconds, LANDMARK.lip);
          r.sliceTipTransportAlong[slice] = transport[0];
          r.sliceTipTransportUp[slice] = transport[1];
        }
      } else {
        r.sliceTipTransportAlong[slice] = 0;
        r.sliceTipTransportUp[slice] = 0;
      }
      r.sliceAnchorVX[slice] = anchorVX;
      r.sliceAnchorVZ[slice] = anchorVZ;
      if (wall) {
        // The anchor's height (the case's crossing at 0.3 of its height over its trough) and its crest's, in the world; its
        // drawn crest's speed; B at the crest (Derakhti et al. 2020: 0.85 as the face goes vertical, 1 soon after).
        let trough = Infinity;
        for (let i = LANDMARK.crest; i <= LAST; i += 1) if (profile[2 * i + 1] < trough) trough = profile[2 * i + 1];
        const top = profile[2 * LANDMARK.crest + 1];
        wall.low[slice] = stillLevel + trough + FACE_ANCHOR.fraction * (top - trough);
        wall.top[slice] = stillLevel + top;
        wall.speed[slice] = wallEpsilon > 0 ? wallCarry + wallCrest * wallRate : Number.NaN;
        // Ruling 5 (`TubeFace.seam`): 0.85 to the throw, then to 1 over 0.2 s, no step (`seamB`).
        wall.b[slice] = this.face?.seam ? seamB(tau, WALL_FLOW.before, WALL_FLOW.thrown) : tau < 0 ? WALL_FLOW.before : WALL_FLOW.thrown;
      }
      const seam = this.face?.seam;
      const seamTau = seam ? seamCourseWeight(tau, seam, s.footDepth) : 1;
      const seamReach = seam ? seamBand(seam.band, s.footHeight) : 0;
      if (seam) {
        this.seamTauRow[slice] = seamTau;
        this.seamBandRow[slice] = seamReach;
        this.dugHeightRow[slice] = drawnHeight;
      }
      // How far each point stands off the water: from just behind the crest to the toe, eased onto it either side, and
      // ahead of the toe held as the forward rest says first.
      const profileCrestX = profile[2 * LANDMARK.crest];
      const toeX = profile[2 * LANDMARK.toe];
      const height = restHeight(profile[2 * LANDMARK.crest + 1], profile[2 * LANDMARK.toe + 1], profile[2 * LAST + 1]);
      const rampLength = REST.ramp * height;
      const restSpan = restEnd - restHold;
      const sharedSheet = lookup.analytic?.sharedSheet !== undefined;
      this.sharedSheetRows[slice] = sharedSheet ? 1 : 0;
      for (let j = 0; j < LOFT_SAMPLES; j += 1) {
        let along: number;
        let above = 0;
        let pin = 1;
        let maskAlong = 0;
        let sheet = 0;
        let sheetShare = 0;
        let sheetBack = 0;
        let sky = 1;
        let underLip = 0;
        let inner = 0;
        let place = -1;
        let placeShare = 0;
        if (dug && j > E + LANDMARK.toe) {
          // Ruling 21: the vertices past the toe stand evenly out to 5 H and the mask's band, on the profile's own line
          // (its front level past its end), and rest as the forward rest says.
          along = dugAlong(j - E - LANDMARK.toe, LOFT_SAMPLES - 1 - E - LANDMARK.toe, toeX, drawnHeight, LOFT.band);
          dugPlace(profile, LANDMARK.toe, LAST, along, this.dugAt);
          place = this.dugAt[0];
          placeShare = this.dugAt[1];
          above = profile[2 * place + 1] + placeShare * (profile[2 * place + 3] - profile[2 * place + 1]);
          const past = along - toeX;
          const u = past > restHold ? Math.min(1, (past - restHold) / restSpan) : 0;
          pin = u * u * (3 - 2 * u);
          maskAlong = Math.min(1, Math.max(0, 1 - (past - restEnd) / LOFT.band));
          if (formed > 0 && along < profile[2 * LAST]) {
            const i = placeShare < 0.5 ? place : place + 1;
            sky = this.inside[4 * i];
            underLip = this.inside[4 * i + 1];
            inner = formed * this.inside[4 * i + 2];
          }
        } else if (j < E) {
          along = profile[0] - (E - j) * EXTENSION_STEP;
        } else if (j < E + PROFILE_POINTS) {
          const i = j - E;
          if (arc && i > LANDMARK.crest && i < LANDMARK.toe) {
            // The same curve, the vertex at its fixed share of the crest-to-toe arc (`arcMesh.ts`).
            const m = arc.from[i];
            const t = arc.share[i];
            along = profile[2 * m] + t * (profile[2 * m + 2] - profile[2 * m]);
            above = profile[2 * m + 1] + t * (profile[2 * m + 3] - profile[2 * m + 1]);
          } else {
            along = profile[2 * i];
            above = profile[2 * i + 1];
          }
          // Past the ramps the profile rests on the water; the mask lets the water draw itself a band beyond them.
          if (i < LANDMARK.crest) {
            const past = profileCrestX - along - REST.behind * height;
            const u = past > 0 ? Math.min(1, past / rampLength) : 0;
            pin = Math.max(u * u * (3 - 2 * u), i < LOFT.pinned ? (LOFT.pinned - i) / LOFT.pinned : 0);
            maskAlong = Math.min(1, Math.max(0, 1 - (past - rampLength) / LOFT.band));
          } else if (i > LANDMARK.toe) {
            // Ahead, the forward rest alone: it ends within the profile's samples, so its end needs no pin.
            const past = along - toeX;
            const u = past > restHold ? Math.min(1, (past - restHold) / restSpan) : 0;
            pin = u * u * (3 - 2 * u);
            maskAlong = Math.min(1, Math.max(0, 1 - (past - restEnd) / LOFT.band));
          } else {
            pin = 0;
            maskAlong = 1;
          }
          if (formed > 0 && i > LANDMARK.crest && i < LANDMARK.throat) {
            sheet = this.sheets.across[i];
            sheetBack = this.sheets.back[i];
            sheetShare = formed * Math.min(1, Math.min(i - LANDMARK.crest, LANDMARK.throat - i) / (SHEET.ramp + 1));
          }
          if (formed > 0) {
            sky = this.inside[4 * i];
            underLip = this.inside[4 * i + 1];
            inner = formed * this.inside[4 * i + 2];
          }
        } else {
          along = profile[2 * LAST] + (j - E - LAST) * EXTENSION_STEP;
          // Held as far as the forward rest reaches, at the profile's front level.
          above = profile[2 * LAST + 1];
          const past = along - toeX;
          const u = past > restHold ? Math.min(1, (past - restHold) / restSpan) : 0;
          pin = u * u * (3 - 2 * u);
          maskAlong = Math.min(1, Math.max(0, 1 - (past - restEnd) / LOFT.band));
        }
        // Give the cap and flat floor plateau the same water/end projection. Separate projections can reverse a
        // small positive air gap just before impact. Resampling104 on its existing straight103..105 segment keeps
        // the floor's height and the provider's clearance, including the shared edge at impact.
        if (lookup.analytic?.sheetExists && j === E + 104
          && profile[2 * 103 + 1] === profile[2 * 104 + 1] && profile[2 * 104 + 1] === profile[2 * 105 + 1]
          && profile[2 * LANDMARK.lip] >= profile[2 * 103] && profile[2 * LANDMARK.lip] <= profile[2 * 105]) {
          along = profile[2 * LANDMARK.lip];
        }
        const v = slice * LOFT_SAMPLES + j;
        const profileIndex = j - E;
        if (wall && wallEpsilon > 0) {
          // The case's surface's velocity there: its frames' motion at the clock's rate, carried by its anchor.
          const i = Math.min(LAST, Math.max(0, profileIndex));
          if (place >= 0) {
            // Ruling 21's respaced vertex: the same field on the profile's own line, read at the vertex's place on it.
            this.wallAt(profile, place, wallEpsilon, wallRate, wallCarry);
            const [along0, up0] = [this.arcWall[0], this.arcWall[1]];
            this.wallAt(profile, place + 1, wallEpsilon, wallRate, wallCarry);
            wall.along[v] = along0 + placeShare * (this.arcWall[0] - along0);
            wall.up[v] = up0 + placeShare * (this.arcWall[1] - up0);
          } else if (arc && i > LANDMARK.crest && i < LANDMARK.toe) {
            // The arc mesh: the same field on the same curve, read at the vertex's own place on it.
            const m = arc.from[i];
            const t = arc.share[i];
            this.wallAt(profile, m, wallEpsilon, wallRate, wallCarry);
            const [along0, up0] = [this.arcWall[0], this.arcWall[1]];
            this.wallAt(profile, m + 1, wallEpsilon, wallRate, wallCarry);
            wall.along[v] = along0 + t * (this.arcWall[0] - along0);
            wall.up[v] = up0 + t * (this.arcWall[1] - up0);
          } else if (this.face?.track) {
            // Ruling 3 (`TubeFace.track`): the surface's own normal speed, its displacement along its normal to the next
            // frame (`normalSpeed`), not its point's: the profile's points slide along it from frame to frame. Where it has
            // none (an end, or no crossing in reach), the anchor's carry alone.
            const normal = this.normalSpeed(profile, i);
            wall.along[v] = normal === normal ? wallCarry + normal * this.normalScratch[0] * wallRate : wallCarry;
            wall.up[v] = normal === normal ? normal * this.normalScratch[1] * wallRate : 0;
          } else {
            wall.along[v] = wallCarry + ((this.wallProfile[2 * i] - profile[2 * i]) / wallEpsilon) * wallRate;
            wall.up[v] = ((this.wallProfile[2 * i + 1] - profile[2 * i + 1]) / wallEpsilon) * wallRate;
          }
        }
        const sharedTop = sharedSheet && profileIndex >= 38 && profileIndex <= 58 ? profileIndex - 38 : -1;
        const sharedUnder = sharedSheet && profileIndex >= 68 && profileIndex <= 88 ? 88 - profileIndex : -1;
        const px = sharedUnder >= 0 ? this.sharedSheetX[sharedUnder] : ax + along * nx;
        const pz = sharedUnder >= 0 ? this.sharedSheetZ[sharedUnder] : az + along * nz;
        if (sharedTop >= 0) {
          this.sharedSheetX[sharedTop] = px;
          this.sharedSheetZ[sharedTop] = pz;
        }
        const e = w * (1 - pin);
        r.positions[3 * v] = px;
        // Under the face ruling a floor vertex never lies under the solver's surface: the back slope, the face from the
        // throat on and the extensions, and the whole profile before it overturns; the lip's are left as they are.
        const floor = this.face?.union === true && (overturned === 0 || profileIndex <= LANDMARK.crest || profileIndex >= LANDMARK.throat);
        const dugRamp = dug ? dugCrestRamp(profileIndex, LANDMARK.crest) : -1;
        if (this.normalDemand) {
          this.initialX[v] = px;
          this.initialZ[v] = pz;
          this.targetY[v] = stillLevel + above;
          this.initialBlend[v] = e;
          this.floorRows[v] = floor ? 1 : 0;
          if (dug) {
            this.dugRows[v] = dugRamp;
            this.dugEase[v] = 1 - pin;
          }
        } else if (seam) {
          // Ruling 5's seam blend (`TubeFace.seam`, `seamY`), in place of the clamp below.
          const h = sharedUnder >= 0 ? this.sharedSheetWater[sharedUnder] : heightAt(px, pz);
          if (sharedTop >= 0) this.sharedSheetWater[sharedTop] = h;
          r.positions[3 * v + 1] = this.seamY(v, h, stillLevel + above, e, floor, seamTau, seamReach, dugRamp, 1 - pin, drawnHeight, px, pz);
        } else if (e === 1) {
          r.positions[3 * v + 1] = floor ? Math.max(stillLevel + above, heightAt(px, pz)) : stillLevel + above;
        } else {
          const h = sharedUnder >= 0 ? this.sharedSheetWater[sharedUnder] : heightAt(px, pz);
          if (sharedTop >= 0) this.sharedSheetWater[sharedTop] = h;
          const y = e === 0 ? h : h + e * (stillLevel + above - h);
          r.positions[3 * v + 1] = floor && y < h ? h : y;
        }
        r.positions[3 * v + 2] = pz;
        r.mask[v] = maskSlice * maskAlong;
        r.lift[v] = e;
        r.sheet[v] = sheet;
        r.sheetWeight[v] = sheetShare * e;
        r.sheetBack[v] = sheetBack;
        r.throat[4 * v] = sky;
        r.throat[4 * v + 1] = underLip;
        r.throat[4 * v + 2] = lipThickness;
        r.throat[4 * v + 3] = inner * e;
      }
      const tip = 3 * (slice * LOFT_SAMPLES + E + LANDMARK.lip);
      r.sliceTipX[slice] = r.positions[tip];
      r.sliceTipY[slice] = this.normalDemand ? Number.NaN : r.positions[tip + 1];
      r.sliceTipZ[slice] = r.positions[tip + 2];
      r.sliceCount += 1;
    }
    closeRun();
    r.vertexCount = r.sliceCount * LOFT_SAMPLES;
  }

  /** Verify the float32 geometry using the exact rays the contact reads. */
  private measureRayAdvance(): void {
    const r = this.result;
    // Verify the stored float32 geometry, using the exact rays the contact reads. Profile folds along a ray are
    // authored overhang; a negative advance across a front is a different defect, reported independently.
    let minimum = Infinity;
    for (let s = 0; s + 1 < r.sliceCount; s += 1) {
      if (r.sliceJoined[s] !== 1) continue;
      for (let j = 0; j < LOFT_SAMPLES; j += 1) {
        const a = 3 * (s * LOFT_SAMPLES + j);
        const b = a + 3 * LOFT_SAMPLES;
        const dx = r.positions[b] - r.positions[a];
        const dz = r.positions[b + 2] - r.positions[a + 2];
        minimum = Math.min(minimum, dx * r.sliceRayZ[s] - dz * r.sliceRayX[s],
          dx * r.sliceRayZ[s + 1] - dz * r.sliceRayX[s + 1]);
      }
    }
    r.rayMinAdvance = minimum === Infinity ? 0 : minimum;
  }

  /**
   * A slice's forward rest (`REST`; the advisor's ruling, 2026-10-01) into `this.rest`: its hold and end, m past the toe
   * `toeX` (m along the ray from the anchor (ax, az)), and the solver's water over the drawn level `level` where the
   * ease starts and at the toe, m. The water is read along the ray every `REST.step` m from the toe; the hold ends where
   * it first comes within `REST.near` H of the level (between two readings, where the line between them does), and the
   * ease runs `REST.ramp` H from there, all within `REST.ahead` H and `room`, m past the toe. Only + − × ÷.
   * Under ruling 21 (`TubeFace.dug`) `lengths` are `REST_DUG`'s; otherwise `REST`'s own.
   */
  private forwardRest(
    ax: number, az: number, nx: number, nz: number, toeX: number, level: number, height: number, room: number,
    heightAt: (x: number, z: number) => number, lengths: { ramp: number; near: number; ahead: number } = REST,
  ): void {
    const out = this.rest;
    const ramp = lengths.ramp * height;
    const near = lengths.near * height;
    const cap = Math.max(0, Math.min(lengths.ahead * height, room));
    // The latest the ease may start and still end within the cap.
    const latest = Math.max(0, cap - ramp);
    let hold = latest;
    let climb = Number.NaN;
    let previous = 0;
    let previousGap = 0;
    for (let k = 0; ; k += 1) {
      const at = Math.min(k * REST.step, latest);
      const gap = heightAt(ax + (toeX + at) * nx, az + (toeX + at) * nz) - level;
      this.result.restSamples += 1;
      if (k === 0) out[3] = gap;
      if (gap <= near) {
        hold = k === 0 ? 0 : previous + ((at - previous) * (previousGap - near)) / (previousGap - gap);
        climb = k === 0 ? gap : near;
        break;
      }
      if (at >= latest) {
        climb = gap;
        break;
      }
      previous = at;
      previousGap = gap;
    }
    out[0] = hold;
    out[1] = hold + Math.max(Math.min(ramp, cap - hold), 1e-3);
    out[2] = climb;
  }

  /** A run of consecutive slices: its normals, and its strips joined. */
  private finishRun(firstSlice: number, lastSlice: number): void {
    const r = this.result;
    if (this.normalDemand) {
      this.normalFirst.fill(firstSlice, firstSlice, lastSlice + 1);
      this.normalLast.fill(lastSlice, firstSlice, lastSlice + 1);
    } else this.normals(firstSlice, lastSlice);
    // Each slice's tube's mouth: the nearest slice of the run without an underside on either side, or the run's end.
    let open = r.sliceSigma[firstSlice];
    for (let s = firstSlice; s <= lastSlice; s += 1) {
      if (!(r.sliceFormed[s] > 0)) open = r.sliceSigma[s];
      r.sliceMouth[s] = r.sliceFormed[s] > 0 ? r.sliceSigma[s] - open : 0;
    }
    open = r.sliceSigma[lastSlice];
    for (let s = lastSlice; s >= firstSlice; s -= 1) {
      if (!(r.sliceFormed[s] > 0)) open = r.sliceSigma[s];
      if (r.sliceFormed[s] > 0) r.sliceMouth[s] = Math.min(r.sliceMouth[s], open - r.sliceSigma[s]);
    }
    this.joinRun(firstSlice, lastSlice);
  }

  /** Join before overlap decisions; normals and mouth are calculated once on the final surviving runs. */
  private joinRun(firstSlice: number, lastSlice: number): void {
    for (let s = firstSlice; s < lastSlice; s += 1) this.result.sliceJoined[s] = 1;
  }

  /**
   * A cut creates a new end, just as the records' ends do. Overlap removal, a faded gap or the vertex budget can leave
   * a surviving strip with a fully raised edge; taper that new end onto the water before making its triangles. Retire
   * the mask inside the surviving mesh's support, so filtering its edge cannot cut water beyond the replacement.
   * Drawing and contact use these same final runs and weights.
   */
  private sealRuns(heightAt: (x: number, z: number) => number): void {
    const r = this.result;
    let first = 0;
    while (first + 1 < r.sliceCount) {
      if (r.sliceJoined[first] !== 1) {
        first += 1;
        continue;
      }
      let last = first + 1;
      while (last + 1 < r.sliceCount && r.sliceJoined[last] === 1) last += 1;
      const cutFirst = r.sliceWeight[first] > 0;
      const cutLast = r.sliceWeight[last] > 0;
      if (cutFirst || cutLast) {
        for (let s = first; s <= last; s += 1) {
          // A young cut end (its slice not thrown) blends over at least its height, as a front's own young end does; under the
          // step 7 follow-up's merge (`TubeFace.merge`) a thrown one too, as a front's own thrown end does (`thrownEnds`).
          const blend = (end: number) => (r.sliceTau[end] < 0 || this.face?.merge ? Math.max(LOFT.endBlend, this.sliceHeight[end]) : LOFT.endBlend);
          const u = Math.min(1, Math.max(0, Math.min(
            cutFirst ? (r.sliceSigma[s] - r.sliceSigma[first]) / blend(first) : Infinity,
            cutLast ? (r.sliceSigma[last] - r.sliceSigma[s]) / blend(last) : Infinity,
          )));
          const distance = Math.min(
            cutFirst ? r.sliceSigma[s] - r.sliceSigma[first] : Infinity,
            cutLast ? r.sliceSigma[last] - r.sliceSigma[s] : Infinity,
          );
          const weight = u * u * (3 - 2 * u);
          const mask = Math.min(1, Math.max(0, distance / LOFT.band));
          r.sliceWeight[s] *= weight;
          if (this.normalDemand) this.sealBlend[s] = weight;
          for (let j = 0; j < LOFT_SAMPLES; j += 1) {
            const v = s * LOFT_SAMPLES + j;
            if (weight < 1 && r.lift[v] > 0) {
              if (this.normalDemand) this.sealApplies[v] = 1;
              else {
                const water = heightAt(r.positions[3 * v], r.positions[3 * v + 2]);
                r.positions[3 * v + 1] = water + weight * (r.positions[3 * v + 1] - water);
              }
              r.lift[v] *= weight;
              r.sheetWeight[v] *= weight;
              r.throat[4 * v + 3] *= weight;
            }
            r.mask[v] *= mask;
          }
          if (!this.normalDemand) r.sliceTipY[s] = r.positions[3 * (s * LOFT_SAMPLES + E + LANDMARK.lip) + 1];
        }
      }
      this.finishRun(first, last);
      first = last + 1;
    }
  }

  /**
   * Front f's records' shifts under the face ruling (`FaceAnchor.shift`), each along its own ray at its own clock, smoothed
   * along σ (`smoothShifts`), for `shiftAt`. The rays are the front's planned ones (`planRays` has prepared them).
   */
  private recordShifts(records: Float32Array, f: Front, heightAt: (x: number, z: number) => number): void {
    const anchor = this.faceAnchor!;
    const n = f.end - f.start;
    if (this.recordRaw.length < n) {
      this.recordRaw = new Float64Array(2 * n);
      this.recordShift = new Float64Array(2 * n);
      this.recordSpeed = new Float64Array(2 * n);
    }
    const sigmas = this.recordSigma;
    sigmas.length = n;
    const hold = this.contact || this.holdClearDrawing ? 'contact' : 'drawing';
    if (this.face!.continuity) {
      // Step 7: the shift the simulation kept for each point (`continueAnchor`, the records' `anchor`), under the contact's
      // hold; a drawing without the clear-roof hold moves it by its case's crest-over-crossing at its own hold.
      for (let k = 0; k < n; k += 1) {
        const o = (f.start + k) * FRONT_STRIDE;
        sigmas[k] = records[o + FRONT_FIELD.sigma];
        const fh = records[o + FRONT_FIELD.footHeight];
        const fd = records[o + FRONT_FIELD.footDepth];
        const tau = records[o + FRONT_FIELD.tau];
        const kept = records[o + FRONT_FIELD.anchor];
        anchor.caseFace(fh, fd, tau, hold, this.faceScratch);
        this.recordSpeed[k] = this.faceScratch[2];
        let shift = kept;
        if (hold === 'drawing' && kept === kept) {
          const drawing = this.faceScratch[1] - this.faceScratch[0];
          anchor.caseFace(fh, fd, tau, 'contact', this.faceScratch);
          const contact = this.faceScratch[1] - this.faceScratch[0];
          if (drawing === drawing && contact === contact) shift = kept - contact + drawing;
        }
        this.recordShift[k] = shift;
        if (this.result.recordShift) this.result.recordShift[f.start + k] = shift;
      }
      return;
    }
    for (let k = 0; k < n; k += 1) {
      const o = (f.start + k) * FRONT_STRIDE;
      const sigma = records[o + FRONT_FIELD.sigma];
      sigmas[k] = sigma;
      this.rayPlan.rayAt(sigma, this.plannedRay);
      this.recordRaw[k] = anchor.shift(records[o + FRONT_FIELD.footHeight], records[o + FRONT_FIELD.footDepth], records[o + FRONT_FIELD.tau],
        hold, records[o + FRONT_FIELD.x], records[o + FRONT_FIELD.z], this.plannedRay[0], this.plannedRay[1], heightAt, this.faceScratch);
      this.recordSpeed[k] = this.faceScratch[2];
    }
    smoothShifts(sigmas, this.recordRaw, n, this.recordShift);
    if (this.result.recordShift) for (let k = 0; k < n; k += 1) this.result.recordShift[f.start + k] = this.recordShift[k];
  }

  /**
   * Front f's smoothed shift at σ (`recordShifts`), linear between its records, its ends' past them; NaN with none there.
   * Ruling 18's build 1 (`TubeFace.anchorLine`): between two records with a shift, the place the shift puts the case's
   * crest along the slice's ray (rayX, rayZ) runs on a C1 curve through its records' places (`recordCurve`) rather than on
   * straight lines: a record's place is (S_j − S_k)·n + δ_j, as `smoothPlaces` reads a neighbour's, so a record's step
   * along its column (its own shift moves by the step, its case's crest does not) stays out of the curve.
   */
  private shiftAt(records: Float32Array, f: Front, sigma: number, rayX: number, rayZ: number): number {
    const linear = this.recordLerp(records, f, sigma, (k) => this.recordShift[k - f.start]);
    if (!this.face?.anchorLine) return linear;
    const sigmaAt = (j: number) => records[j * FRONT_STRIDE + FRONT_FIELD.sigma];
    if (!(sigma > sigmaAt(f.start)) || !(sigma < sigmaAt(f.end - 1))) return linear;
    let low = f.start + 1;
    let high = f.end - 1;
    while (low < high) {
      const middle = (low + high) >>> 1;
      if (sigmaAt(middle) < sigma) low = middle + 1;
      else high = middle;
    }
    const k = low - 1;
    const a = this.recordShift[k - f.start];
    const b = this.recordShift[k + 1 - f.start];
    if (!(a === a) || !(b === b)) return linear;
    const x0 = records[k * FRONT_STRIDE + FRONT_FIELD.x];
    const z0 = records[k * FRONT_STRIDE + FRONT_FIELD.z];
    const sigmaOf = (j: number) => (j >= f.start && j < f.end ? sigmaAt(j) : Number.NaN);
    const place = (j: number) => (j >= f.start && j < f.end
      ? (records[j * FRONT_STRIDE + FRONT_FIELD.x] - x0) * rayX + (records[j * FRONT_STRIDE + FRONT_FIELD.z] - z0) * rayZ + this.recordShift[j - f.start]
      : Number.NaN);
    const s0 = sigmaAt(k);
    const s1 = sigmaAt(k + 1);
    const t = s1 - s0 > 1e-12 ? (sigma - s0) / (s1 - s0) : 0;
    const p0 = place(k);
    const straight = p0 + t * (place(k + 1) - p0);
    return linear + recordCurve(sigmaOf, place, k, sigma, false) - straight;
  }

  /**
   * A per-record value of front f (`value(k)`, k its record) at σ: linear between its records, its ends' past them; across
   * a NaN, the other's.
   */
  private recordLerp(records: Float32Array, f: Front, sigma: number, value: (k: number) => number): number {
    const sigmaOf = (k: number) => records[k * FRONT_STRIDE + FRONT_FIELD.sigma];
    if (sigma <= sigmaOf(f.start)) return value(f.start);
    if (sigma >= sigmaOf(f.end - 1)) return value(f.end - 1);
    let low = f.start + 1;
    let high = f.end - 1;
    while (low < high) {
      const middle = (low + high) >>> 1;
      if (sigmaOf(middle) < sigma) low = middle + 1;
      else high = middle;
    }
    const k = low - 1;
    const s0 = sigmaOf(k);
    const s1 = sigmaOf(k + 1);
    const t = s1 - s0 > 1e-12 ? (sigma - s0) / (s1 - s0) : 0;
    const a = value(k);
    const b = value(k + 1);
    return a === a ? (b === b ? a + t * (b - a) : a) : b;
  }

  /**
   * Under the face ruling, a thrown slice's anchor's velocity, m per second of its clock (x, z): its point's, Ṡ, less its
   * case's lower-face crossing's along the ray, ẋ_c n (`speed`: its records' `FaceAnchor.caseFace`, interpolated; 0 for a
   * held shape, its mean speed once extrapolated), as the crest's was (`crestPointVelocity`).
   */
  private facePointVelocity(s: Sample, speed: number, nx: number, nz: number): Float64Array {
    const pace = s.pace === s.pace ? s.pace : 0;
    const out = this.velocity;
    out[0] = -speed * nx;
    out[1] = pace - speed * nz;
    return out;
  }

  /**
   * A thrown slice's crest point's velocity, m per second of its clock (x, z): its point's, Ṡ, less the profile's crest's
   * along the ray, ċ n (the advisor, 2026-09-30 and 2026-10-03). Ṡ = (0, its pace): from its throw its point runs along
   * its column at the pace `SweptCrash` set then, already held near the long-wave speed at its crest, with or without a
   * throw point (without the crash no point carries a pace, and Ṡ is 0). ċ is the contact profile's crest landmark's
   * motion over ±4 frames, as the tip's.
   */
  private crestPointVelocity(s: Sample, tau: number, frameSeconds: number, nx: number, nz: number): Float64Array {
    const pace = s.pace === s.pace ? s.pace : 0;
    const out = this.landmarkVelocity(s, tau, frameSeconds, LANDMARK.crest);
    const crestPace = out[0];
    out[0] = -crestPace * nx;
    out[1] = pace - crestPace * nz;
    return out;
  }

  /** Geometric motion of a held profile landmark, averaged over the same four-frame window as its anchor. */
  private landmarkVelocity(s: Sample, tau: number, frameSeconds: number, landmark: number): Float64Array {
    const out = this.velocity;
    const query = this.query;
    query.footHeight = s.footHeight;
    query.footDepth = s.footDepth;
    query.hold = 'contact';
    const window = 4 * frameSeconds;
    query.seconds = tau + window;
    this.library.pointAt(query, landmark, this.point);
    const ahead = this.point[0];
    const above = this.point[1];
    query.seconds = tau - window;
    this.library.pointAt(query, landmark, this.point);
    out[0] = (ahead - this.point[0]) / (2 * window);
    out[1] = (above - this.point[1]) / (2 * window);
    return out;
  }

  /** Two triangles per quad of every joined strip. */
  private triangulate(): void {
    const r = this.result;
    for (let s = 0; s + 1 < r.sliceCount; s += 1) {
      if (r.sliceJoined[s] !== 1) continue;
      const analytic = this.library.options.geometry === 'bounded-C';
      for (let j = 0; j < LOFT_SAMPLES - 1; j += 1) {
        const v00 = s * LOFT_SAMPLES + j;
        const v10 = v00 + LOFT_SAMPLES;
        const i = r.indexCount;
        // Use one physical diagonal direction for the analytic sheet, independent of contour winding. Its inner
        // return runs backward along the ray while roof/floor run forward; the same index diagonal would therefore
        // join opposite corners and can invert a thin sheet between differently weighted/aged rows. No vertex moves.
        const a = 3 * v00, b = 3 * v10, p = r.positions;
        const reverse = analytic && ((p[a + 3] - p[a]) * r.sliceRayX[s] + (p[a + 5] - p[a + 2]) * r.sliceRayZ[s]
          + (p[b + 3] - p[b]) * r.sliceRayX[s + 1] + (p[b + 5] - p[b + 2]) * r.sliceRayZ[s + 1]) < 0;
        r.indices[i] = v00;
        r.indices[i + 1] = v10;
        r.indices[i + 2] = reverse ? v10 + 1 : v00 + 1;
        r.indices[i + 3] = reverse ? v00 : v00 + 1;
        r.indices[i + 4] = reverse ? v10 + 1 : v10;
        r.indices[i + 5] = reverse ? v00 + 1 : v10 + 1;
        r.indexCount += 6;
      }
    }
  }

  /** Ruling 18's build 2: the wall water at profile point `i` (the loft's own two rules), into `arcWall` (along, up). */
  private wallAt(profile: Float32Array, i: number, wallEpsilon: number, wallRate: number, wallCarry: number): void {
    if (this.face?.track) {
      const normal = this.normalSpeed(profile, i);
      this.arcWall[0] = normal === normal ? wallCarry + normal * this.normalScratch[0] * wallRate : wallCarry;
      this.arcWall[1] = normal === normal ? normal * this.normalScratch[1] * wallRate : 0;
    } else {
      this.arcWall[0] = wallCarry + ((this.wallProfile[2 * i] - profile[2 * i]) / wallEpsilon) * wallRate;
      this.arcWall[1] = ((this.wallProfile[2 * i + 1] - profile[2 * i + 1]) / wallEpsilon) * wallRate;
    }
  }

  /**
   * Ruling 3 (`TubeFace.track`; the water-physics advisor's advisor-ruling-3.md §1): the case's surface's own speed along its
   * normal at profile point i (m per second of its clock), its unit normal (along the ray, up) left in `normalScratch`; NaN
   * where its next frame (`wallProfile`) does not cross the normal within `NORMAL_REACH` segments and `NORMAL_SPEED` of it
   * (*tried*: a reach of 12 segments found other parts of the folded lip, 35 m/s off), or it has no normal. *(Built so)* A profile
   * point is not a material point: from frame to frame the points slide along the surface, fastest about the lip, so the
   * difference at one index carried a tangential part that the barycentric blend of three vertices turned into normal speed
   * (measured in the probe's largest wall-water steps: the surface's speed up 20–26 m/s either way between neighbouring
   * steps at life 0.55–0.6). The kinematic condition needs only the normal speed, so it is the displacement of the surface
   * along the normal to the next frame, over the frame step. Only + − × ÷ and √.
   */
  private normalSpeed(profile: Float32Array, i: number): number {
    const next = this.wallProfile;
    const px = profile[2 * i];
    const py = profile[2 * i + 1];
    // The tangent from the nearest points apart from it each way: before the lip forms, the profile's lip-to-throat points
    // (64–88) all lie at one place, whose index differences moved up to 31 m/s from frame to frame (measured).
    let a = i;
    let b = i;
    while (a > 0 && profile[2 * a - 2] === px && profile[2 * a - 1] === py) a -= 1;
    while (b < LAST && profile[2 * b + 2] === px && profile[2 * b + 3] === py) b += 1;
    a = Math.max(0, a - 1);
    b = Math.min(LAST, b + 1);
    const tx = profile[2 * b] - profile[2 * a];
    const ty = profile[2 * b + 1] - profile[2 * a + 1];
    const length = Math.sqrt(tx * tx + ty * ty);
    if (!(length > 1e-9)) return Number.NaN;
    // The normal, square to the tangent (either way: the displacement along it is signed alike).
    const nx = -ty / length;
    const ny = tx / length;
    let best = Number.NaN;
    // The next frame's segments about it, `NORMAL_REACH` of length each way past its own run of points at one place.
    let from = a;
    for (let count = 0; from > 0 && count < NORMAL_REACH; from -= 1) if (next[2 * from - 2] !== next[2 * from] || next[2 * from - 1] !== next[2 * from + 1]) count += 1;
    let to = b;
    for (let count = 0; to < LAST && count < NORMAL_REACH; to += 1) if (next[2 * to + 2] !== next[2 * to] || next[2 * to + 3] !== next[2 * to + 1]) count += 1;
    for (let k = from; k < to; k += 1) {
      const ax = next[2 * k];
      const ay = next[2 * k + 1];
      const bx = next[2 * k + 2] - ax;
      const by = next[2 * k + 3] - ay;
      // p + s n = a + u b: s and u by Cramer's rule.
      const det = bx * ny - by * nx;
      if (det === 0) continue;
      const qx = ax - px;
      const qy = ay - py;
      const u = (nx * qy - ny * qx) / det;
      if (u < 0 || u > 1) continue;
      const sDist = (bx * qy - qx * by) / det;
      // A crossing further than the surface moves in a frame is another part of a folded profile, not this one's next place.
      if (Math.abs(sDist) > NORMAL_SPEED * this.wallStep) continue;
      if (!(best === best) || Math.abs(sDist) < Math.abs(best)) best = sDist;
    }
    this.normalScratch[0] = nx;
    this.normalScratch[1] = ny;
    return best === best ? best / this.wallStep : Number.NaN;
  }

  /**
   * Overlapping fronts (the advisor, 2026-09-30): the first front wins. A later front's strip whose footprint overlaps
   * an earlier front's kept strip is dropped, from the drawing, its mask and the contact alike, and counted. A footprint
   * is the convex hull of its two slices' lifted spans as drawn (from the start of the rest ramp behind the crest to
   * its end past the toe; the same in both modes, so both drop the same strips), so where two fronts only rest on the
   * water there is nothing to conflict (the advisor, 2026-10-01). A strip resting wholly on the water (no weight) is
   * the water: it gives way to any strip over it, and a lifted strip over it keeps its place; those drops are not
   * counted. A front's order is the records'. Only + − × ÷.
   */
  private dropOverlaps(): void {
    const r = this.result;
    const { corners, boxes } = this;
    // Each joined strip's corners and box, and each front's run of slices [start, end) with its box.
    const starts: number[] = [];
    const resting = (s: number) => !(r.sliceWeight[s] > 0) && !(r.sliceWeight[s + 1] > 0);
    for (let s = 0; s < r.sliceCount; s += 1) {
      if (s === 0 || r.sliceFront[s] !== r.sliceFront[s - 1]) starts.push(s);
      if (r.sliceJoined[s] !== 1) continue;
      for (let k = 0; k < 2; k += 1) {
        const slice = s + k;
        for (const [m, reach] of [[0, this.reachBack[slice]], [1, this.reachFront[slice]]] as const) {
          corners[8 * s + 4 * k + 2 * m] = this.anchorX[slice] + reach * r.sliceRayX[slice];
          corners[8 * s + 4 * k + 2 * m + 1] = this.anchorZ[slice] + reach * r.sliceRayZ[slice];
        }
      }
      boxes[4 * s] = Infinity;
      boxes[4 * s + 1] = -Infinity;
      boxes[4 * s + 2] = Infinity;
      boxes[4 * s + 3] = -Infinity;
      for (let c = 0; c < 4; c += 1) {
        boxes[4 * s] = Math.min(boxes[4 * s], corners[8 * s + 2 * c]);
        boxes[4 * s + 1] = Math.max(boxes[4 * s + 1], corners[8 * s + 2 * c]);
        boxes[4 * s + 2] = Math.min(boxes[4 * s + 2], corners[8 * s + 2 * c + 1]);
        boxes[4 * s + 3] = Math.max(boxes[4 * s + 3], corners[8 * s + 2 * c + 1]);
      }
    }
    if (starts.length < 2) return;
    starts.push(r.sliceCount);
    const frontBox = (f: number) => {
      const box = [Infinity, -Infinity, Infinity, -Infinity];
      for (let s = starts[f]; s < starts[f + 1]; s += 1) {
        if (r.sliceJoined[s] !== 1) continue;
        box[0] = Math.min(box[0], boxes[4 * s]);
        box[1] = Math.max(box[1], boxes[4 * s + 1]);
        box[2] = Math.min(box[2], boxes[4 * s + 2]);
        box[3] = Math.max(box[3], boxes[4 * s + 3]);
      }
      return box;
    };
    const apart = (a: ArrayLike<number>, i: number, b: ArrayLike<number>, j: number) =>
      a[i + 1] < b[j] || b[j + 1] < a[i] || a[i + 3] < b[j + 2] || b[j + 3] < a[i + 2];
    for (let later = 1; later + 1 < starts.length; later += 1) {
      for (let earlier = 0; earlier < later; earlier += 1) {
        // Fronts apart are skipped whole; the earlier front's box shrinks as its own strips are dropped, so it is taken now.
        if (apart(frontBox(later), 0, frontBox(earlier), 0)) continue;
        for (let s = starts[later]; s < starts[later + 1]; s += 1) {
          if (r.sliceJoined[s] !== 1) continue;
          for (let t = starts[earlier]; t < starts[earlier + 1]; t += 1) {
            if (r.sliceJoined[t] !== 1 || apart(boxes, 4 * s, boxes, 4 * t) || !this.hullsOverlap(8 * s, 8 * t)) continue;
            // A resting strip is the water: a lifted one over an earlier resting one keeps its place, and the water goes.
            if (!resting(s) && resting(t)) {
              r.sliceJoined[t] = 0;
              continue;
            }
            // Under the face ruling a lagged join's piece not yet thrown gives way to a thrown one, and else a weaker earlier
            // strip gives way too: where the retire guard splits a front (a point left unbroken leaves a gap), its leading
            // piece never cuts a hole in the tube beside it. It is counted as dropped.
            const unthrown = (k: number) => r.slicePhase[k] === 0 && r.slicePhase[k + 1] === 0;
            if (this.face?.merge) {
              // The step 7 follow-up (the advisor's 2026-11-05 ruling §5.2): an open strip at weight ≥ 0.5 is never dropped
              // (two of them both stay: a fold, which the contact's first front answers), and a thrown cut end blends over
              // max(1 m, H) (`sealRuns`). *(Built so)* Between two thrown strips the lighter still gives way, as before: keeping
              // the earlier-thrown instead raised the holes 9× at a38 1.5 m in 12 periods (0.009 → 0.083 a build), the earlier
              // piece being mostly the short one already faded (weight 0.00–0.02) beside a live one.
              const openAt = (k: number) => (r.slicePhase[k] === 1 && r.sliceOverturned[k] === 1) || (r.slicePhase[k + 1] === 1 && r.sliceOverturned[k + 1] === 1);
              const heavy = (k: number) => openAt(k) && Math.max(r.sliceWeight[k], r.sliceWeight[k + 1]) >= 0.5;
              const hs = heavy(s);
              const ht = heavy(t);
              if (hs && ht) {
                r.overlapsKept += 1;
                continue;
              }
              const dropEarlier: boolean | undefined = hs !== ht ? hs : undefined;
              if (dropEarlier !== undefined) {
                const gone = dropEarlier ? t : s;
                r.sliceJoined[gone] = 0;
                r.overlaps += 1;
                const weight = Math.max(r.sliceWeight[gone], r.sliceWeight[gone + 1]);
                if (openAt(gone) && weight > 0) {
                  r.overlapsOpen += 1;
                  r.overlapOpenWeight = Math.max(r.overlapOpenWeight, weight);
                  if (weight >= 0.5) r.overlapsOpenHeavy += 1;
                  r.openDrops.push(gone, dropEarlier ? s : t);
                }
                if (dropEarlier) continue;
                break;
              }
            }
            if (this.face?.drop) {
              // Ruling 3 (`TubeFace.drop`; the advisor's advisor-ruling-3.md §5): every hole the probe logged was a strip that
              // had faded (weight 0.00–0.22) dropped over a lighter one kept; a continuously breaking crest has one surface,
              // and where two descriptions overlap the more developed one is the water (inferred). So the lighter gives way,
              // whatever its phase or front; on a tie the first front's stays. (Two open strips at 0.5 or more both stay,
              // under `merge`, above.)
              const ws = Math.max(r.sliceWeight[s], r.sliceWeight[s + 1]);
              const wt = Math.max(r.sliceWeight[t], r.sliceWeight[t + 1]);
              const gone = wt < ws ? t : s;
              r.sliceJoined[gone] = 0;
              if (gone === s && resting(s)) break;
              r.overlaps += 1;
              const weight = gone === t ? wt : ws;
              const open = (r.slicePhase[gone] === 1 && r.sliceOverturned[gone] === 1) || (r.slicePhase[gone + 1] === 1 && r.sliceOverturned[gone + 1] === 1);
              if (open && weight > 0) {
                r.overlapsOpen += 1;
                r.overlapOpenWeight = Math.max(r.overlapOpenWeight, weight);
                if (weight >= 0.5) r.overlapsOpenHeavy += 1;
                r.openDrops.push(gone, gone === t ? s : t);
              }
              if (gone === t) continue;
              break;
            }
            if (this.face && !unthrown(t) && unthrown(s)) {
              r.sliceJoined[s] = 0;
              r.overlaps += 1;
              break;
            }
            if (this.face && (unthrown(t) && !unthrown(s)
              || Math.max(r.sliceWeight[t], r.sliceWeight[t + 1]) < Math.max(r.sliceWeight[s], r.sliceWeight[s + 1]))) {
              r.sliceJoined[t] = 0;
              r.overlaps += 1;
              const open = (r.slicePhase[t] === 1 && r.sliceOverturned[t] === 1) || (r.slicePhase[t + 1] === 1 && r.sliceOverturned[t + 1] === 1);
              if (open && Math.max(r.sliceWeight[t], r.sliceWeight[t + 1]) > 0) {
                r.overlapsOpen += 1;
                r.overlapOpenWeight = Math.max(r.overlapOpenWeight, r.sliceWeight[t], r.sliceWeight[t + 1]);
                if (Math.max(r.sliceWeight[t], r.sliceWeight[t + 1]) >= 0.5) r.overlapsOpenHeavy += 1;
                r.openDrops.push(t, s);
              }
              continue;
            }
            r.sliceJoined[s] = 0;
            if (resting(s)) break;
            r.overlaps += 1;
            // A dropped strip that held an open tube would show as a hole in a barrel (the advisor: report it), as
            // high as its weight lifts it.
            const weight = Math.max(r.sliceWeight[s], r.sliceWeight[s + 1]);
            const open = (r.slicePhase[s] === 1 && r.sliceOverturned[s] === 1) || (r.slicePhase[s + 1] === 1 && r.sliceOverturned[s + 1] === 1);
            if (open && weight > 0) {
              r.overlapsOpen += 1;
              r.overlapOpenWeight = Math.max(r.overlapOpenWeight, weight);
              if (weight >= 0.5) r.overlapsOpenHeavy += 1;
              r.openDrops.push(s, t);
            }
            break;
          }
        }
      }
    }
  }

  /**
   * Whether two strips' footprints overlap: the convex hulls of their four corners each (at `a` and `b` in `corners`),
   * by separating axes; every pair of a hull's corners gives an axis, the hull's edges among them.
   */
  private hullsOverlap(a: number, b: number): boolean {
    const c = this.corners;
    for (let hull = 0; hull < 2; hull += 1) {
      const base = hull === 0 ? a : b;
      for (let i = 0; i < 4; i += 1) {
        for (let j = i + 1; j < 4; j += 1) {
          // The axis across corners i and j.
          const ax = c[base + 2 * i + 1] - c[base + 2 * j + 1];
          const az = c[base + 2 * j] - c[base + 2 * i];
          if (ax === 0 && az === 0) continue;
          let minA = Infinity;
          let maxA = -Infinity;
          let minB = Infinity;
          let maxB = -Infinity;
          for (let k = 0; k < 4; k += 1) {
            const pa = c[a + 2 * k] * ax + c[a + 2 * k + 1] * az;
            const pb = c[b + 2 * k] * ax + c[b + 2 * k + 1] * az;
            minA = Math.min(minA, pa);
            maxA = Math.max(maxA, pa);
            minB = Math.min(minB, pb);
            maxB = Math.max(maxB, pb);
          }
          // Touching is apart: half-open strips share no point along an edge.
          if (maxA <= minB || maxB <= minA) return false;
        }
      }
    }
    return true;
  }

  /**
   * Ruling 5's seam blend (`TubeFace.seam`) at vertex `v`: its height over the solver's surface `h`, from the case's
   * `target` at the slice's weight `e`, and its share α into `WallWater.seam`. A floor vertex (`TubeFace.union`'s) stands
   * α_τ · S(δ / b) of its height δ over the solver's surface, and on it where it lies under it: δ S(δ / b) leaves the
   * solver's surface with its own height and slope, so the back slope and the foot need no case of their own. A lip vertex
   * (crest to throat of an overturned slice: air under it) keeps its place, by α_τ alone (whole from the throw).
   */
  private seamY(v: number, h: number, target: number, e: number, floor: boolean, tau: number, band: number, dug = -1, ease = 1,
    height = 0, x = 0, z = 0): number {
    const share = this.result.wall?.seam;
    const marks = this.result.wall?.dug;
    const delta = e * (target - h);
    if (dug >= 0) {
      // Ruling 21 (`TubeFace.dug`): past the crest the case's share is the clock's alone, its height signed, so the
      // front is the case's also under the sea; today's height share eases out over the crest's ramp (`dugShare`).
      // Its flow's share fades with the rest's ease, so it is the sea's where the surface is.
      const alpha = dugShare(tau, floor && dug < 1 ? seamHeightWeight(delta, band) : 1, dug);
      if (share) share[v] = alpha * ease;
      if (marks) marks[v] = floor ? alpha : 0;
      const y = alpha === 1 ? (e === 1 ? target : h + delta) : h + alpha * delta;
      // Ruling 22 (`dugCap`): a floor vertex's dig under the sea is capped in the slice's height `height` and, with a
      // bed read, in the sea's own depth at (`x`, `z`); a dig the cap leaves alone keeps its number.
      if (!floor || !(y < h)) return y;
      const dig = h - y;
      const capped = dugCap(dig, height, this.rowBedAt ? h - this.rowBedAt(x, z) : Infinity);
      if (!(capped < dig)) return y;
      this.result.dugCapped += 1;
      return h - capped;
    }
    if (marks) marks[v] = 0;
    if (!floor) {
      if (share) share[v] = tau;
      return tau === 1 ? (e === 1 ? target : h + delta) : h + tau * delta;
    }
    const alpha = tau * seamHeightWeight(delta, band);
    if (share) share[v] = alpha;
    return alpha === 1 ? (e === 1 ? target : h + delta) : h + alpha * delta;
  }

  /** Materialize the original initial F32 Y store, then its separate cut-seal F32 store, once for this row. */
  private prepareRow(row: number): void {
    if (this.heightReady[row] === 1) return;
    const r = this.result;
    const heightAt = this.rowHeightAt;
    if (!(row >= 0 && row < r.sliceCount) || !heightAt) throw new Error('Contact height row is outside its captured generation');
    const weight = this.sealBlend[row];
    const sharedSheet = this.sharedSheetRows[row] === 1;
    for (let j = 0; j < LOFT_SAMPLES; j += 1) {
      const v = row * LOFT_SAMPLES + j;
      const o = 3 * v;
      const e = this.initialBlend[v];
      // The face ruling's floor (`TubeFace.union`) as `loftFront` holds it: never under the solver's surface.
      const floor = this.floorRows[v] === 1;
      if (this.face?.seam) {
        // Ruling 5's seam blend (`TubeFace.seam`, `seamY`), as `loftFront` holds it.
        const profileIndex = j - E;
        const sharedTop = sharedSheet && profileIndex >= 38 && profileIndex <= 58 ? profileIndex - 38 : -1;
        const sharedUnder = sharedSheet && profileIndex >= 68 && profileIndex <= 88 ? 88 - profileIndex : -1;
        const h = sharedUnder >= 0 ? this.sharedSheetWater[sharedUnder] : heightAt(this.initialX[v], this.initialZ[v]);
        if (sharedTop >= 0) this.sharedSheetWater[sharedTop] = h;
        const dug = this.face.dug ? this.dugRows[v] : -1;
        r.positions[o + 1] = this.seamY(v, h, this.targetY[v], e, floor, this.seamTauRow[row], this.seamBandRow[row], dug, dug >= 0 ? this.dugEase[v] : 1,
          this.dugHeightRow[row], this.initialX[v], this.initialZ[v]);
      } else if (e === 1) r.positions[o + 1] = floor ? Math.max(this.targetY[v], heightAt(this.initialX[v], this.initialZ[v])) : this.targetY[v];
      else {
        const profileIndex = j - E;
        const sharedTop = sharedSheet && profileIndex >= 38 && profileIndex <= 58 ? profileIndex - 38 : -1;
        const sharedUnder = sharedSheet && profileIndex >= 68 && profileIndex <= 88 ? 88 - profileIndex : -1;
        const h = sharedUnder >= 0 ? this.sharedSheetWater[sharedUnder] : heightAt(this.initialX[v], this.initialZ[v]);
        if (sharedTop >= 0) this.sharedSheetWater[sharedTop] = h;
        const y = e === 0 ? h : h + e * (this.targetY[v] - h);
        r.positions[o + 1] = floor && y < h ? h : y;
      }
      if (this.sealApplies[v] === 1) {
        const water = heightAt(r.positions[o], r.positions[o + 2]);
        r.positions[o + 1] = water + weight * (r.positions[o + 1] - water);
      }
    }
    r.sliceTipY[row] = r.positions[3 * (row * LOFT_SAMPLES + E + LANDMARK.lip) + 1];
    this.heightReady[row] = 1;
  }

  /** Each vertex's normal: across the profile × along the front, by central differences (one-sided at the edges). */
  private prepareNormal(vertex: number): void {
    if (this.normalReady[vertex] === 1) return;
    const s = Math.floor(vertex / LOFT_SAMPLES);
    const j = vertex % LOFT_SAMPLES;
    const firstSlice = this.normalFirst[s];
    const lastSlice = this.normalLast[s];
    if (!(vertex >= 0 && vertex < this.result.vertexCount && firstSlice >= 0 && lastSlice >= firstSlice)) {
      throw new Error('A selected contact normal is outside its captured final run');
    }
    const { positions: p, normals } = this.result;
    const sBack = Math.max(firstSlice, s - 1);
    const sAhead = Math.min(lastSlice, s + 1);
    this.prepareRow(s);
    this.prepareRow(sBack);
    this.prepareRow(sAhead);
    const jBack = Math.max(0, j - 1);
    const jAhead = Math.min(LOFT_SAMPLES - 1, j + 1);
    const a0 = 3 * (s * LOFT_SAMPLES + jBack);
    const a1 = 3 * (s * LOFT_SAMPLES + jAhead);
    const b0 = 3 * (sBack * LOFT_SAMPLES + j);
    const b1 = 3 * (sAhead * LOFT_SAMPLES + j);
    const ax = p[a1] - p[a0];
    const ay = p[a1 + 1] - p[a0 + 1];
    const az = p[a1 + 2] - p[a0 + 2];
    const bx = p[b1] - p[b0];
    const by = p[b1 + 1] - p[b0 + 1];
    const bz = p[b1 + 2] - p[b0 + 2];
    let cx = ay * bz - az * by;
    let cy = az * bx - ax * bz;
    let cz = ax * by - ay * bx;
    const length = Math.sqrt(cx * cx + cy * cy + cz * cz);
    if (length > 1e-12) {
      cx /= length;
      cy /= length;
      cz /= length;
    } else {
      cx = 0;
      cy = 1;
      cz = 0;
    }
    const o = 3 * vertex;
    normals[o] = cx;
    normals[o + 1] = cy;
    normals[o + 2] = cz;
    this.normalReady[vertex] = 1;
  }

  private normals(firstSlice: number, lastSlice: number): void {
    const { positions: p, normals } = this.result;
    for (let s = firstSlice; s <= lastSlice; s += 1) {
      const sBack = Math.max(firstSlice, s - 1);
      const sAhead = Math.min(lastSlice, s + 1);
      for (let j = 0; j < LOFT_SAMPLES; j += 1) {
        const jBack = Math.max(0, j - 1);
        const jAhead = Math.min(LOFT_SAMPLES - 1, j + 1);
        const a0 = 3 * (s * LOFT_SAMPLES + jBack);
        const a1 = 3 * (s * LOFT_SAMPLES + jAhead);
        const b0 = 3 * (sBack * LOFT_SAMPLES + j);
        const b1 = 3 * (sAhead * LOFT_SAMPLES + j);
        const ax = p[a1] - p[a0];
        const ay = p[a1 + 1] - p[a0 + 1];
        const az = p[a1 + 2] - p[a0 + 2];
        const bx = p[b1] - p[b0];
        const by = p[b1 + 1] - p[b0 + 1];
        const bz = p[b1 + 2] - p[b0 + 2];
        let cx = ay * bz - az * by;
        let cy = az * bx - ax * bz;
        let cz = ax * by - ay * bx;
        const length = Math.sqrt(cx * cx + cy * cy + cz * cz);
        if (length > 1e-12) {
          cx /= length;
          cy /= length;
          cz /= length;
        } else {
          cx = 0;
          cy = 1;
          cz = 0;
        }
        const o = 3 * (s * LOFT_SAMPLES + j);
        normals[o] = cx;
        normals[o + 1] = cy;
        normals[o + 2] = cz;
      }
    }
  }
}

