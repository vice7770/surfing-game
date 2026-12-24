import { BoussinesqSolver } from './BoussinesqSolver';
import { inheritedAge } from './breakingAge';
import { GRAVITY } from './dispersion';
import type { ShallowWaterSolver } from './ShallowWaterSolver';
import { BREAKER_INDEX } from './SwellReadout';

export interface BreakingOptions {
  /** Onset threshold on the surface rise rate, as a fraction of √(gh) (Kennedy et al. 2000: 0.35–0.65). */
  onset: number;
  /** Threshold once breaking is established, as a fraction of √(gh). */
  end?: number;
  /** Onset-to-end transition time T* in units of √(h/g). */
  transition?: number;
  /** The breaking age's diagonal join (`KennedyOptions.diagonalJoin`; 0 or absent: rule A, always), on the stage 1 indicator. */
  diagonalJoin?: number;
  /** The onset where it varies over the bed (`KennedyOptions.onsetAt`), on the stage 1 indicator; absent, `onset` everywhere. */
  onsetAt?: (x: number, z: number) => number;
  /** The diagonal join where it varies (`KennedyOptions.joinAt`), on the stage 1 indicator; absent, `diagonalJoin` everywhere. */
  joinAt?: (x: number, z: number) => number;
  /** The end where it varies (`KennedyOptions.endAt`), on the stage 1 indicator; absent, `end` everywhere. */
  endAt?: (x: number, z: number) => number;
}

const MIN_DEPTH = 0.05;

function ramp(value: number, from: number, to: number): number {
  return Math.min(1, Math.max(0, (value - from) / (to - from)));
}

/**
 * Stage 1 bore criterion. The shallow-water solver smears a bore over 2–3 cells,
 * so the Kennedy rise rate depends on resolution: the peak measured on the reef
 * was 0.33 √(gh) with 2 m cells and 0.70 √(gh) with 1 m cells, against a 0.65
 * onset. A rising front counts as breaking when it is both steep (slope 0.10 →
 * 0.25) and depth-limited (η/h 0.15 → 0.30, scaled by the wind). The second
 * condition keeps the solver's non-dispersive steepening offshore from reading as
 * surf.
 */
export function boreStrength(slope: number, relativeHeight: number, scale = 1): number {
  return ramp(slope, 0.1, 0.25) * ramp(relativeHeight, 0.15 * scale, 0.3 * scale);
}

/**
 * Breaking indicator on the stage 1 solver (plan §1.8, Q27): the larger of the
 * Kennedy et al. (2000) rise-rate test and the stage 1 bore criterion
 * (`boreStrength`). A cell breaks when its surface rises faster than η_t*; η_t* starts at
 * the onset fraction of √(gh) and ramps to the end fraction over T* = 5√(h/g).
 * A cell inherits the breaking age from behind its front face (`inheritedAge`),
 * so a travelling bore keeps its age. In stage 1 this is an indicator for rendering, readouts
 * and the lip only; the shock-capturing solver already dissipates the bore.
 */
export class BreakingModel {
  /** Breaking strength B in [0, 1] per cell. */
  readonly strength: Float64Array;
  /** Seconds since breaking began for the bore that covers each cell. */
  readonly age: Float64Array;
  private scale = 1;
  private readonly previousSurface: Float64Array;
  private readonly nextStrength: Float64Array;
  private readonly nextAge: Float64Array;
  private primed = false;
  /** Each cell's onset (`BreakingOptions.onsetAt`), and the window's first column centre it was taken at. */
  private onsets?: Float64Array;
  private onsetsAt = Number.NaN;
  /** Each cell's diagonal join (`BreakingOptions.joinAt`), and the window's first column centre it was taken at. */
  private joins?: Float64Array;
  private joinsAt = Number.NaN;
  /** Each cell's end (`BreakingOptions.endAt`), and the window's first column centre it was taken at. */
  private ends?: Float64Array;
  private endsAt = Number.NaN;

  /**
   * On the stage 2 solver breaking is part of the step (Kennedy eddy
   * viscosity): the model only mirrors the solver's strength and age, so lip,
   * foam, readouts and the board read the same signal in both stages.
   */
  private readonly source?: BoussinesqSolver;

  constructor(private readonly solver: ShallowWaterSolver, readonly options: BreakingOptions) {
    if (solver instanceof BoussinesqSolver && solver.breaks) this.source = solver;
    const size = solver.nx * solver.nz;
    this.strength = solver.fields?.f64(size) ?? new Float64Array(size);
    this.age = new Float64Array(size);
    this.previousSurface = new Float64Array(size);
    this.nextStrength = new Float64Array(size);
    this.nextAge = new Float64Array(size);
  }

  /** Multiplies the onset threshold; the local wind shifts it (plan Q23). */
  get onsetScale(): number {
    return this.source ? this.source.onsetScale : this.scale;
  }

  set onsetScale(value: number) {
    this.scale = value;
    if (this.source) this.source.onsetScale = value;
  }

  update(dt: number): void {
    if (this.source) {
      this.strength.set(this.source.breakingStrength);
      this.age.set(this.source.breakingAge);
      return;
    }
    const { nx, nz, h, bed, dx, zCenters, restLevel } = this.solver;
    if (!this.primed || !(dt > 0)) {
      for (let i = 0; i < h.length; i += 1) this.previousSurface[i] = h[i] + bed[i];
      this.primed = true;
      return;
    }
    const periodic = this.solver.periodicAlongShore;
    const onset = this.options.onset * this.onsetScale;
    const end = this.options.end ?? 0.15;
    const transition = this.options.transition ?? 5;
    // Where the onset varies over the bed: each cell's, taken again after a window shift.
    const onsetAt = this.options.onsetAt;
    if (onsetAt && this.onsetsAt !== this.solver.xCenters[0]) {
      const onsets = (this.onsets ??= new Float64Array(nx * nz));
      for (let iz = 0; iz < nz; iz += 1) for (let ix = 0; ix < nx; ix += 1) onsets[iz * nx + ix] = onsetAt(this.solver.xCenters[ix], zCenters[iz]);
      this.onsetsAt = this.solver.xCenters[0];
    }
    const onsets = onsetAt ? this.onsets : undefined;
    const joinAt = this.options.joinAt;
    if (joinAt && this.joinsAt !== this.solver.xCenters[0]) {
      const joins = (this.joins ??= new Float64Array(nx * nz));
      for (let iz = 0; iz < nz; iz += 1) for (let ix = 0; ix < nx; ix += 1) joins[iz * nx + ix] = joinAt(this.solver.xCenters[ix], zCenters[iz]);
      this.joinsAt = this.solver.xCenters[0];
    }
    const joins = joinAt ? this.joins : undefined;
    const endAt = this.options.endAt;
    if (endAt && this.endsAt !== this.solver.xCenters[0]) {
      const ends = (this.ends ??= new Float64Array(nx * nz));
      for (let iz = 0; iz < nz; iz += 1) for (let ix = 0; ix < nx; ix += 1) ends[iz * nx + ix] = endAt(this.solver.xCenters[ix], zCenters[iz]);
      this.endsAt = this.solver.xCenters[0];
    }
    const ends = endAt ? this.ends : undefined;
    for (let iz = 0; iz < nz; iz += 1) {
      for (let ix = 0; ix < nx; ix += 1) {
        const i = iz * nx + ix;
        const surface = h[i] + bed[i];
        const rise = (surface - this.previousSurface[i]) / dt;
        this.previousSurface[i] = surface;
        const depth = h[i];
        if (depth <= MIN_DEPTH) {
          this.nextStrength[i] = 0;
          this.nextAge[i] = 0;
          continue;
        }
        // The surface's slope: the front face the breaking age comes from behind, and (interior cells) the bore test's
        // steepness. Across the window's edges it wraps when periodic, else it is one-sided.
        const interior = ix > 0 && ix < nx - 1 && iz > 0 && iz < nz - 1;
        const row = iz * nx;
        const left = ix > 0 ? i - 1 : periodic ? row + nx - 1 : i;
        const right = ix < nx - 1 ? i + 1 : periodic ? row : i;
        const down = iz > 0 ? i - nx : i;
        const up = iz < nz - 1 ? i + nx : i;
        const spanX = (right === i || left === i ? 1 : 2) * dx;
        const spanZ = zCenters[up === i ? iz : iz + 1] - zCenters[down === i ? iz : iz - 1];
        const slopeX = right === left ? 0 : (h[right] + bed[right] - h[left] - bed[left]) / spanX;
        const slopeZ = up === down ? 0 : (h[up] + bed[up] - h[down] - bed[down]) / spanZ;
        const join = joins ? joins[i] : this.options.diagonalJoin ?? 0;
        const diagonals = !(join > 0) || rise >= join * Math.sqrt(GRAVITY * depth);
        const inherited = inheritedAge(i, ix, iz, nx, nz, slopeX, slopeZ, this.strength, this.age, diagonals);
        const ramp = Math.min(1, inherited / (transition * Math.sqrt(depth / GRAVITY)));
        const onsetHere = onsets ? onsets[i] * this.onsetScale : onset;
        const endHere = ends ? ends[i] : end;
        const threshold = Math.sqrt(GRAVITY * depth) * (onsetHere + (endHere - onsetHere) * ramp);
        let breaking = Math.min(1, Math.max(0, rise / threshold - 1));
        const stillDepth = restLevel - bed[i];
        if (rise > 0 && stillDepth > 0.1 && interior) {
          breaking = Math.max(breaking, boreStrength(Math.hypot(slopeX, slopeZ), (surface - restLevel) / stillDepth, this.onsetScale));
        }
        this.nextStrength[i] = breaking;
        this.nextAge[i] = breaking > 0 ? inherited + dt : 0;
      }
    }
    this.strength.set(this.nextStrength);
    this.age.set(this.nextAge);
  }
}

/** Depth where Green's-law shoaling from the tank depth first reaches H = γh: h_b = (Hs·D^¼/γ)^⅘, m. */
export function breakerDepthFor(significantHeight: number, tankDepth: number, gamma = BREAKER_INDEX): number {
  return Math.pow((significantHeight * Math.pow(tankDepth, 0.25)) / gamma, 0.8);
}

export interface PeelEstimate {
  /** Peel angle α between the whitewater trail and the unbroken crest, degrees; 0 is a close-out. */
  angleDegrees: number;
  /** +1 when the break peels toward +x, −1 toward −x, 0 when it closes out. */
  direction: number;
  /** Speed of the break point along its fitted break line, m/s. */
  peelSpeed: number;
  /** The fitted break line's dz/dx: 0 when it runs along the shore. */
  lineSlope: number;
  columns: number;
  /** r² of the onset-time fit; low values mean several peaks at once. */
  fit: number;
  /**
   * A peak peeling both ways (the Canyon's beach peaks, canyon-beach-break): each arm's own peel angle, degrees, the left
   * (toward +x, as a surfer riding shoreward sees it) and the right (toward −x). The estimate's angle and speed are then
   * the steeper arm's, its direction the arm on the asker's side of the peak.
   */
  peak?: { left: number; right: number };
  /**
   * The peak's +x arm runs into a reef bowl (the Canyon's version B, canyon-b): the bowl's breaker type, so the readout
   * says "spilling peak into a plunging reef bowl".
   */
  bowl?: 'spilling' | 'plunging' | 'surging' | 'none';
  /**
   * A straight bank peeling one way into the reef bowl (the Canyon's version C, canyon-c): the readout says "spilling bank
   * into a plunging reef bowl, right …°", the estimate's own angle and direction.
   */
  bank?: boolean;
}

export type PeelSkill = 'beginner' | 'intermediate' | 'advanced' | 'professional' | 'closeout';

/**
 * Minimum makeable peel angles by skill (Hutt, Black & Mead 2001, from secondary
 * copies): 60° beginner, 40° intermediate, 29° top amateur, 27° professional.
 */
export const PEEL_SKILL_MINIMUM = { beginner: 60, intermediate: 40, advanced: 29, professional: 27 } as const;

export function skillForPeel(angleDegrees: number): PeelSkill {
  if (angleDegrees >= PEEL_SKILL_MINIMUM.beginner) return 'beginner';
  if (angleDegrees >= PEEL_SKILL_MINIMUM.intermediate) return 'intermediate';
  if (angleDegrees >= PEEL_SKILL_MINIMUM.advanced) return 'advanced';
  if (angleDegrees >= PEEL_SKILL_MINIMUM.professional) return 'professional';
  return 'closeout';
}

/** Below this r² the onset-time fit reads several peaks breaking at once, not one peel. */
export const MIXED_PEAK_FIT = 0.3;

/**
 * A peak's peel from its two arms' trackers (the Canyon's beach peaks, canyon-beach-break): its left arm peels toward +x,
 * its right toward −x. When both read cleanly (a fit of MIXED_PEAK_FIT or better, the arm's own way, not a close-out), a
 * peak: the steeper arm's angle and speed, both arms' angles in `peak`, and `side` (the asker's side of the tip) for its
 * direction. Else the one arm that reads cleanly; else the asker's side's own (a close-out, or mixed peaks), or the other's.
 */
export function aFrameEstimate(left: PeelEstimate | undefined, right: PeelEstimate | undefined, side: 1 | -1): PeelEstimate | undefined {
  const clean = (estimate: PeelEstimate | undefined, direction: number): estimate is PeelEstimate => estimate !== undefined
    && estimate.fit >= MIXED_PEAK_FIT && estimate.direction === direction && skillForPeel(estimate.angleDegrees) !== 'closeout';
  const leftClean = clean(left, 1);
  const rightClean = clean(right, -1);
  if (leftClean && rightClean) {
    const steeper = left.angleDegrees <= right.angleDegrees ? left : right;
    return { ...steeper, direction: side, peak: { left: left.angleDegrees, right: right.angleDegrees } };
  }
  if (leftClean) return left;
  if (rightClean) return right;
  return side > 0 ? left ?? right : right ?? left;
}

/**
 * Measures peel from when and where each along-shore column starts breaking.
 * The onsets' times and cross-shore positions are fitted against x; the break
 * point runs along the fitted break line at V = √(1 + (dz/dx)²) / |dt_onset/dx|,
 * and sin α = c_b / V (Walker 1974; Hutt et al. 2001), so a close-out that
 * breaks everywhere at once gives α ≈ 0. A break line along the shore reads
 * V = 1 / |dt/dx|; an oblique one (a reef ledge) is measured along itself.
 */
export class PeelTracker {
  private readonly lastBreaking: Float64Array;
  private readonly onset: Float64Array;
  private readonly onsetZ: Float64Array;

  constructor(
    private readonly xs: ArrayLike<number>, private readonly window: number, private readonly quiet = 0.8,
    private readonly include: (column: number) => boolean = () => true,
  ) {
    this.lastBreaking = new Float64Array(xs.length).fill(-Infinity);
    this.onset = new Float64Array(xs.length).fill(Number.NaN);
    this.onsetZ = new Float64Array(xs.length);
  }

  /** Note which columns are breaking at `time`; a column restarting after `quiet` seconds starts a new onset at `zOf(column)`. */
  record(time: number, isBreaking: (column: number) => boolean, zOf?: (column: number) => number): void {
    for (let column = 0; column < this.xs.length; column += 1) {
      if (!isBreaking(column)) continue;
      if (time - this.lastBreaking[column] > this.quiet) this.markOnset(column, time, zOf?.(column) ?? 0);
      this.lastBreaking[column] = time;
    }
  }

  /** Record that a new wave started breaking in `column` at `time`, `z` across shore (on the break line). */
  markOnset(column: number, time: number, z = 0): void {
    this.onset[column] = time;
    this.onsetZ[column] = z;
  }

  /** Whether this column's breaks count toward the peel (a spot may measure only where its wave is ridden). */
  measures(column: number): boolean {
    return this.include(column);
  }

  /**
   * The recent wave's front: the longest run of neighbouring measured columns whose onsets
   * follow each other within a tenth of the window. A long peel takes about a period, so the
   * window can also hold the next wave starting at the peak; a gap in time splits the two.
   */
  private front(time: number, first: number, last: number): { start: number; end: number } | undefined {
    const recent = (column: number) => this.include(column) && this.onset[column] >= time - this.window && this.onset[column] <= time;
    const gap = 0.1 * this.window;
    let best: { start: number; end: number } | undefined;
    let start = -1;
    for (let column = first; column <= last; column += 1) {
      const joins = column < last && recent(column)
        && (start >= 0 ? Math.abs(this.onset[column] - this.onset[column - 1]) <= gap : true);
      if (joins && start < 0) start = column;
      if (joins) continue;
      if (start >= 0 && (!best || column - start > best.end - best.start)) best = { start, end: column };
      start = column < last && recent(column) ? column : -1;
    }
    return best;
  }

  /** Fit onset time and position against x over the recent wave's front, leaving out `margin` of the columns at each open edge. */
  estimate(time: number, celerity: number, margin = 0.1): PeelEstimate | undefined {
    const edge = Math.floor(this.xs.length * margin);
    const front = this.front(time, edge, this.xs.length - edge);
    if (!front) return undefined;
    const first = front.start;
    const last = front.end;
    let count = 0;
    let sumX = 0;
    let sumT = 0;
    let sumZ = 0;
    for (let column = first; column < last; column += 1) {
      const onset = this.onset[column];
      if (!(onset >= time - this.window && onset <= time)) continue;
      count += 1;
      sumX += this.xs[column];
      sumT += onset;
      sumZ += this.onsetZ[column];
    }
    if (count < 8) return undefined;
    const meanX = sumX / count;
    const meanT = sumT / count;
    const meanZ = sumZ / count;
    let sxx = 0;
    let sxt = 0;
    let stt = 0;
    let sxz = 0;
    for (let column = first; column < last; column += 1) {
      const onset = this.onset[column];
      if (!(onset >= time - this.window && onset <= time)) continue;
      const dx = this.xs[column] - meanX;
      const dt = onset - meanT;
      sxx += dx * dx;
      sxt += dx * dt;
      stt += dt * dt;
      sxz += dx * (this.onsetZ[column] - meanZ);
    }
    const slope = sxx > 0 ? sxt / sxx : 0;
    const lineSlope = sxx > 0 ? sxz / sxx : 0;
    const stretch = Math.hypot(1, lineSlope);
    const sine = Math.min(1, (celerity * Math.abs(slope)) / stretch);
    return {
      angleDegrees: (Math.asin(sine) * 180) / Math.PI,
      direction: slope > 1e-9 ? 1 : slope < -1e-9 ? -1 : 0,
      peelSpeed: Math.abs(slope) > 0 ? stretch / Math.abs(slope) : Infinity,
      lineSlope,
      columns: count,
      fit: sxx > 0 && stt > 0 ? (sxt * sxt) / (sxx * stt) : 0,
    };
  }
}
