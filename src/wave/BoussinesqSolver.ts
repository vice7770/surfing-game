import { GRAVITY } from './dispersion';
import { inheritedAge } from './breakingAge';
import { OPEN, PERIODIC, ShallowWaterSolver, WALL, WATER_LIST, cflSubsteps, type DepthFunction, type RelaxationZone, type SolverGrid, type SolverOptions } from './ShallowWaterSolver';

/** Madsen & Sørensen (1992) dispersion coefficient: the [2,2] Padé fit to Airy. */
export const MADSEN_SORENSEN_B = 1 / 15;
const ALPHA = MADSEN_SORENSEN_B + 1 / 3;
/** A cell disperses only where it and its neighbours hold at least this much water, over this much still depth, m. */
const DISPERSIVE_DEPTH = 0.05;
/** Tonelli & Petti (2009), FUNWAVE-TVD's default: shallow water where the surface stands this high over the still depth (or a trough this deep below it). */
const SWITCH_RATIO = 0.8;
/**
 * …or where the water runs faster than this many long-wave speeds √(g h): strongly supercritical flow (a bore's, a
 * draining ledge's backwash, an edge's inflow into a trough) is not the weakly nonlinear wave the terms assume. At 1,
 * or 1.5, it caught the water under plunging crests too, and the reef edge's tubes came out too thin. On the Reef's
 * Big swell at high tide, by the open −x edge, a dispersive cell beside a shallow-water bore had its flux held up by
 * the bore's through the implicit recovery while the bore's outflow drained it (19 m/s at Froude 4, then NaN), and
 * a trough drawn down to 1.5 m over the ledge where the window cuts it drew the edge's inflow from 20 to 40 m/s.
 */
const SWITCH_FROUDE = 2;
/**
 * The plunge zone: where a jet lands, the water is an impact, a plume and a splash-up, not the weakly nonlinear
 * wave the dispersive terms assume (on the Teahupo'o Reef a landing piled 0.4 m of water to 1.5 m, and the terms
 * drained it at 23.5 m/s). A landing holds shallow water over the young roller, about 2 H long (L tan θ ≈ H,
 * Martins et al. 2018): from `behind` of the breaking wave's height H behind where it lands (the jet's thickness
 * and the splash thrown back) to `ahead` of H beyond (the impact's rise, to about 2.5 depths: Chanson, Aoki &
 * Maruyama 2002), one cell either side of its travel, for Kennedy's T* = `hold` √(d/g) after it lands. It never
 * reaches back past where the jet left the crest: the void's face keeps its dispersion, since it breaks only when
 * the void collapses. A fixed impact zone ends on a time cap; a zone following a bore would end where its Froude
 * number falls below 1.3 (Tissier et al. 2012). Advice from the water-physics advisor (the wave-shape-advisor note).
 */
const PLUNGE = { behind: 0.5, ahead: 1.5, hold: 5 } as const;
const NO_CELLS = new Int32Array(0);
/**
 * FUNWAVE-TVD's Froude cap (`capFroude`): the largest Froude number a wet cell keeps, the depth under which it is
 * left alone (FUNWAVE's wet depth, MinDepth), and the depth above which a capped cell counts as water, m.
 */
export const FROUDE_CAP = { froude: 10, wetDepth: 0.01, countDepth: 0.05 } as const;

/** Phase speed ω/k the Madsen–Sørensen equations give at depth d: ω² = g d k² (1 + B(kd)²)/(1 + α(kd)²). */
export function madsenSorensenCelerity(omega: number, depth: number, g = GRAVITY): number {
  const B = MADSEN_SORENSEN_B;
  let k = omega / Math.sqrt(g * depth);
  for (let i = 0; i < 60; i += 1) {
    const s = (k * depth) ** 2;
    const ratio = (1 + B * s) / (1 + ALPHA * s);
    const f = g * depth * k * k * ratio - omega * omega;
    const dRatio = ((B - ALPHA) * 2 * k * depth * depth) / (1 + ALPHA * s) ** 2;
    const df = g * depth * (2 * k * ratio + k * k * dRatio);
    const next = k - f / df;
    if (Math.abs(next - k) < 1e-14 * k) return omega / next;
    k = next;
  }
  return omega / k;
}

/** The wave number ω/c the Madsen–Sørensen equations give at depth d, 1/m (a deep tank's boundary sea, the wave-sizes spec). */
export function madsenSorensenWaveNumber(omega: number, depth: number, g = GRAVITY): number {
  return omega / madsenSorensenCelerity(omega, depth, g);
}

/**
 * Kennedy et al. (2000) breaking: a cell breaks when its surface rises faster
 * than η_t*, which ramps from `onset` to `end` (fractions of √(gh), h the still
 * depth) over `transition` · √(h/g) after breaking starts, and the breaking
 * water mixes momentum with eddy viscosity ν = B δ² (h + η) η_t.
 */
export interface KennedyOptions {
  onset: number;
  end?: number;
  transition?: number;
  delta?: number;
  /**
   * A diagonal parent behind the face passes its breaking age only where the cell's own surface rises at least this × √(g h)
   * (`inheritedAge`'s `diagonals`); 0, the default: always (rule A). The Canyon's `CANYON.ageJoin` (canyon-wave-r2).
   */
  diagonalJoin?: number;
  /**
   * The onset where it varies over the bed (the Canyon's beach peaks, canyon-beach-break): its fraction of √(g h) at
   * (x, z), in place of `onset` there. Each cell takes it at its centre, again after a window shift; a cell where it
   * equals `onset` breaks exactly as without it. Absent: `onset` everywhere.
   */
  onsetAt?: (x: number, z: number) => number;
  /**
   * The diagonal join where it varies along the bed (the Canyon's beach peaks, canyon-beach-break): its value at (x, z), in
   * place of `diagonalJoin` there, taken at each cell's centre as `onsetAt`. Absent: `diagonalJoin` everywhere.
   */
  joinAt?: (x: number, z: number) => number;
  /**
   * The end where it varies over the bed (Canyon B's bars on Vincent & Briggs' pair, canyon-bar-break W1, `?barBreak=vb`):
   * its fraction of √(g h) at (x, z), in place of `end` there, taken at each cell's centre as `onsetAt`. Absent: `end`
   * everywhere, read exactly as before.
   */
  endAt?: (x: number, z: number) => number;
}

export interface BoussinesqOptions extends SolverOptions {
  /** Madsen–Sørensen dispersive terms (default on); off, with no breaking, the solver is stage 1 exactly. */
  dispersion?: boolean;
  /** Eddy-viscosity breaking; false (the default) leaves it out. */
  breaking?: KennedyOptions | false;
  /** `SurfZoneConfig.waterSteps` 'one' (`BoussinesqSolver.stepParts`). */
  frictionByCell?: boolean;
}

/** What a device port of the step reads from the solver (plan P6). */
export interface BoussinesqDeviceLayout {
  gravity: number;
  dryDepth: number;
  manning: number;
  /** WALL, PERIODIC or OPEN. */
  xBoundary: number;
  dispersive: boolean;
  /** The water's faces across shore to third order (`SolverOptions.sharpCrests`). */
  sharpCrests: boolean;
  /** Kennedy breaking with the onset already scaled by the wind; absent when waves do not break. */
  breaking?: {
    onset: number; end: number; transition: number; mixing: number; diagonalJoin?: number;
    /** Each cell's onset over `onset` (`KennedyOptions.onsetAt`): exactly 1 where the two agree; absent, 1 everywhere. */
    onsetFactor?: Float64Array;
    /** Each cell's diagonal join (`KennedyOptions.joinAt`); absent, `diagonalJoin` everywhere. */
    joinField?: Float64Array;
    /** Each cell's end (`KennedyOptions.endAt`), as a fraction of √(g h); absent, `end` everywhere. */
    endField?: Float64Array;
  };
  /** Still depth and its slopes along x and z. */
  still: Float64Array;
  slopeX: Float64Array;
  slopeZ: Float64Array;
  /** Distance to the neighbour centre below and above each row, and to the next row's centre, m. */
  below: Float64Array;
  above: Float64Array;
  gaps: Float64Array;
  /** Changes whenever the window shifted: the bed, still depth and carried state moved with it. */
  version: number;
  zones: readonly RelaxationZone[];
}

/** Kennedy et al.'s (2000) end threshold, as a fraction of √(g h): the solver's default `KennedyOptions.end`. */
export const KENNEDY_END = 0.15;

/** Thinner water does not break, m. */
const BREAKING_DEPTH = 0.05;
/**
 * A held cell's break (`BoussinesqSolver.holdBreak`): its onset this many times its own (and no less than the solver's),
 * which no rising surface reaches, and a diagonal join no rise passes, so no breaking age comes into it from the side.
 */
export const HELD_ONSET = 20;
export const HELD_JOIN = 100;
/** The eddy viscosity never exceeds this share of H √(gH): a mixing length of the depth at the long-wave speed. */
const MAX_EDDY = 0.3;
/** The most the eddy viscosity may do in one explicit step, whatever the water: its friction number, viscosity × step / (finest cell)². */
const FRICTION_LIMIT = 0.2;
/**
 * With `frictionByCell`, a cell's Courant number along x + that along z + 2 × its friction number may be this much, if that lets it do more than `FRICTION_LIMIT`. A step multiplies the shortest ripple by
 * 1 − 2 (Courant x + Courant z) − 4 × friction, so it grows where the sum passes 1: 0.96 to 1.01 measured with this solver on small patches without the dispersive terms, and where they are on the
 * friction may do some ten times as much (docs/research/m1-30fps-2026-12-25/ONE-WATER.md). In fast water `FRICTION_LIMIT` lets a sum of 0.85 through too.
 */
const RIPPLE_SUM = 0.85;
/**
 * `frictionStep`: the share of the bends (`bend`) of flow and surface, the surface's times the wave's speed, that the step's own flux may add to what the flow brings together now. In 186,000 cells of
 * violent water in which a step in one part went past `RIPPLE_SUM`, the flow's alone gave up to 0.67 of themselves and the surface's alone up to 0.67 (docs/research/m1-30fps-2026-12-25/ONE-WATER.md).
 */
const BEND = 0.75;
/**
 * `frictionStep`: where its bends are looked for, the flow past a wall counts as this share of the edge's own. The solver has it run back there, but the first two rows' flux feels only a sixth of the
 * edge's flow of that (`thirdOrder` without its limiter), and a flow of 3/4 gives a little more. Counted as running back, it left 80 of 473 steps of a Big wave in two parts for nothing.
 */
const AT_WALL = 0.75;

/** The largest second difference of five values in a row, of the three there are: none where they change evenly. */
function bend(a: number, b: number, c: number, d: number, e: number): number {
  return Math.max(Math.abs(a - 2 * b + c), Math.abs(b - 2 * c + d), Math.abs(c - 2 * d + e));
}

/** Solve a tridiagonal system in place (Thomas): lower a, diagonal b, upper c, right side r → solution in r. */
function thomas(a: Float64Array, b: Float64Array, c: Float64Array, r: Float64Array, scratch: Float64Array, n: number): void {
  let denominator = b[0];
  scratch[0] = c[0] / denominator;
  r[0] /= denominator;
  for (let i = 1; i < n; i += 1) {
    denominator = b[i] - a[i] * scratch[i - 1];
    scratch[i] = c[i] / denominator;
    r[i] = (r[i] - a[i] * r[i - 1]) / denominator;
  }
  for (let i = n - 2; i >= 0; i -= 1) r[i] -= scratch[i] * r[i + 1];
}

/**
 * Stage 2 surf-zone solver (plan §1.8): the shallow-water fluxes of stage 1 plus
 * the Madsen & Sørensen (1992) dispersive terms in modified-flux form,
 *
 *   P̄ = P − α d²(P_xx + Q_xy) − d d_x(P_x/3 + Q_y/6) − d d_y Q_x/6,
 *   P̄_t + (shallow-water terms) = B g d³(η_xxx + η_xyy) + B g d² d_x(2η_xx + η_yy) + B g d² d_y η_xy,
 *
 * and the same along y (here z) with x and y exchanged: d is the still depth
 * and α = B + 1/3. A step advances P̄ and Q̄ with the Hancock step's rates and
 * the dispersive sources at the half step, then recovers P by one tridiagonal
 * solve per row and Q by one per column; the cross terms use the latest other
 * flux (the hybrid FV/FD structure of Celeris and FUNWAVE-TVD). Where the
 * water is thin or the surface stands above 0.8 of the still depth (Tonelli
 * and Petti 2009), or a jet has just landed (`holdPlunge`), a cell reverts to
 * shallow water, so bores stay shock-captured.
 */
export class BoussinesqSolver extends ShallowWaterSolver {
  readonly dispersive: boolean;
  /** Breaking strength B in [0, 1], seconds since the bore over each cell began breaking, surface rise rate η_t (m/s) and eddy viscosity (m²/s). */
  readonly breakingStrength: Float64Array;
  readonly breakingAge: Float64Array;
  readonly riseRate: Float64Array;
  readonly viscosity: Float64Array;
  /** Multiplies the breaking onset; the local wind shifts it (plan Q23). */
  onsetScale = 1;
  /** A step's parts are counted by what each cell's friction and flow leave of the ripple's own limit, not by the largest friction alone (`stepParts`). */
  readonly frictionByCell: boolean;
  private readonly kennedy?: Required<Omit<KennedyOptions, 'onsetAt' | 'joinAt' | 'endAt'>> & Pick<KennedyOptions, 'onsetAt' | 'joinAt' | 'endAt'>;

  /** Whether waves break inside the step (Kennedy eddy viscosity). */
  get breaks(): boolean {
    return this.kennedy !== undefined;
  }
  private readonly nextStrength: Float64Array;
  private readonly nextAge: Float64Array;
  private readonly viscousX: Float64Array;
  private readonly viscousZ: Float64Array;
  /** The largest eddy viscosity of the last part, m²/s: with the water and its breaking, all that the coming step's parts hang on (`stepParts`), so a copied sea takes it over. */
  viscosityPeak = 0;
  /** The still depth and its slopes follow the bed; recomputed when the window shifts. */
  private depthDirty = true;
  /** Each cell's onset over `kennedy.onset` where it varies over the bed (`KennedyOptions.onsetAt`). */
  private readonly onsetFactor?: Float64Array;
  /** Each cell's diagonal join where it varies along the bed (`KennedyOptions.joinAt`). */
  private readonly joinField?: Float64Array;
  /** Each cell's end where it varies over the bed (`KennedyOptions.endAt`). */
  private readonly endField?: Float64Array;
  private layoutVersion = 0;
  /**
   * The held break (`holdBreak`; canyon-hold, 2026-12-16): changes whenever a cell's break is held or freed, so a device
   * sends those cells' onset and join again. The cells changed since a device last took them (`breakHoldTaken`), once
   * each; past WATER_LIST of them, `breakChangedOverflow`: it sends the two fields whole.
   */
  breakHoldVersion = 0;
  breakChangedCount = 0;
  breakChangedOverflow = false;
  private breakList?: Int32Array;
  private breakListed?: Uint8Array;
  /** 1 where a cell's break is held, and the two fields as they stand with nothing held. */
  private breakHeld?: Uint8Array;
  private freeOnset?: Float64Array;
  private freeJoin?: Float64Array;
  /** Column solves, all columns at once row by row: the eliminated upper band and right side. */
  private readonly columnUpper: Float64Array;
  private readonly columnRight: Float64Array;
  private readonly finest: number;
  /** Still depth, m, and whether each cell disperses this step (1) or is shallow water (0). */
  readonly still: Float64Array;
  readonly mask: Float64Array;
  /** Seconds each cell stays shallow water because a jet landed on it (`holdPlunge`); 0 elsewhere. */
  readonly plungeHold: Float64Array;
  /** Changes whenever a cell enters or leaves the plunge zone: a device uploads the zone again. */
  plungeVersion = 0;
  /**
   * The cells that entered or left the plunge zone since a device last took it (`plungeHeld`), once each
   * (barrel-gpu, 2026-11-06): a device sends only those. Past WATER_LIST cells, `plungeChangedOverflow`: it sends
   * the zone whole.
   */
  plungeChangedCount = 0;
  plungeChangedOverflow = false;
  private plungeList?: Int32Array;
  private plungeListed?: Uint8Array;
  /** Cells the Froude cap has slowed so far, and those among them deeper than 5 cm (a health metric). */
  froudeCaps = 0;
  froudeCapsInWater = 0;
  private readonly pBar: Float64Array;
  private readonly qBar: Float64Array;
  private readonly sourceX: Float64Array;
  private readonly sourceZ: Float64Array;
  private readonly halfEta: Float64Array;
  private readonly dX: Float64Array;
  private readonly dZ: Float64Array;
  /** Derivative scratch. */
  private readonly f1: Float64Array;
  private readonly f2: Float64Array;
  private readonly f3: Float64Array;
  private readonly f4: Float64Array;
  private readonly f5: Float64Array;
  private readonly f6: Float64Array;
  /** Distance to the neighbour centre below and above each row (ghosts beyond the walls), m. */
  private readonly below: Float64Array;
  private readonly above: Float64Array;
  private readonly lowerBand: Float64Array;
  private readonly diagonal: Float64Array;
  private readonly upperBand: Float64Array;
  private readonly right: Float64Array;
  private readonly scratch: Float64Array;
  private readonly spare: Float64Array;
  /** P and Q as the step began, to measure the acceleration beyond shallow water for the next predictor. */
  private readonly startP: Float64Array;
  private readonly startQ: Float64Array;

  constructor(grid: SolverGrid, depthAt: DepthFunction, options: BoussinesqOptions = {}) {
    super(grid, depthAt, options);
    this.dispersive = options.dispersion ?? true;
    this.frictionByCell = options.frictionByCell ?? false;
    if (options.breaking) this.kennedy = { end: KENNEDY_END, transition: 5, delta: 1.2, diagonalJoin: 0, ...options.breaking };
    const size = this.nx * this.nz;
    const make = () => new Float64Array(size);
    /** A field `listPositive` is asked for: beside the water in the kernels' memory, or the list is never the kernels'. */
    const listed = () => this.fields?.f64(size) ?? make();
    if (options.breaking && options.breaking.onsetAt) this.onsetFactor = make();
    if (options.breaking && options.breaking.joinAt) this.joinField = make();
    if (options.breaking && options.breaking.endAt) this.endField = make();
    this.breakingStrength = make(); this.breakingAge = make(); this.riseRate = make(); this.viscosity = listed();
    this.nextStrength = make(); this.nextAge = make(); this.viscousX = make(); this.viscousZ = make();
    this.columnUpper = make(); this.columnRight = make();
    this.finest = Math.min(this.dx, ...this.dz);
    this.still = make(); this.mask = make(); this.plungeHold = listed();
    this.pBar = make(); this.qBar = make(); this.sourceX = make(); this.sourceZ = make(); this.halfEta = make();
    this.dX = make(); this.dZ = make();
    this.f1 = make(); this.f2 = make(); this.f3 = make(); this.f4 = make(); this.f5 = make(); this.f6 = make();
    this.below = new Float64Array(this.nz);
    this.above = new Float64Array(this.nz);
    for (let iz = 0; iz < this.nz; iz += 1) {
      this.below[iz] = iz > 0 ? this.zGaps[iz - 1] : this.dz[0];
      this.above[iz] = iz < this.nz - 1 ? this.zGaps[iz] : this.dz[this.nz - 1];
    }
    const longest = Math.max(this.nx, this.nz);
    this.lowerBand = new Float64Array(longest);
    this.diagonal = new Float64Array(longest);
    this.upperBand = new Float64Array(longest);
    this.right = new Float64Array(longest);
    this.scratch = new Float64Array(longest);
    this.spare = new Float64Array(longest);
    this.startP = make();
    this.startQ = make();
    if (this.dispersive) {
      this.predictorX = make();
      this.predictorZ = make();
      // `advance` updates the mask before the predictor reads it.
      this.predictorMask = this.mask;
    }
  }

  /** Advance by `dt` seconds; the plunge zone ages once the water has moved (a device step ages it in `adoptDeviceStep`). */
  override step(dt: number): void {
    super.step(dt);
    this.agePlunge(dt);
  }

  /**
   * A jet from a breaking wave `height` m high landed at (x, z), travelling along (dirX, dirZ), `flown` m on from
   * where it left the crest: hold its impact zone in shallow water (`PLUNGE`). A cell already held keeps the longer
   * of its two holds.
   */
  holdPlunge(x: number, z: number, dirX: number, dirZ: number, height: number, flown = Infinity): void {
    const { nx, nz, dx, xCenters, zCenters, still, plungeHold, gravity: g } = this;
    this.refreshStillDepth();
    const travel = Math.hypot(dirX, dirZ);
    const ux = travel > 0 ? dirX / travel : 0;
    const uz = travel > 0 ? dirZ / travel : 0;
    const drop = Math.max(0, height);
    const behind = Math.min(PLUNGE.behind * drop, Math.max(0, flown));
    const ahead = PLUNGE.ahead * drop;
    const reach = Math.max(behind, ahead) + dx;
    const first = Math.max(0, Math.ceil((x - reach - xCenters[0]) / dx));
    const last = Math.min(nx - 1, Math.floor((x + reach - xCenters[0]) / dx));
    for (let iz = 0; iz < nz; iz += 1) {
      const across = zCenters[iz] - z;
      if (Math.abs(across) > reach) continue;
      for (let ix = first; ix <= last; ix += 1) {
        const along = xCenters[ix] - x;
        // The nearest point of its travel, from `behind` back to `ahead` on.
        const s = Math.min(ahead, Math.max(-behind, along * ux + across * uz));
        if (Math.hypot(along - s * ux, across - s * uz) > dx + 1e-9) continue;
        const i = iz * nx + ix;
        const hold = PLUNGE.hold * Math.sqrt(Math.max(DISPERSIVE_DEPTH, still[i]) / g);
        if (!(plungeHold[i] > 0)) this.plungeChanged(i);
        if (hold > plungeHold[i]) plungeHold[i] = hold;
      }
    }
  }

  /** The kernels' list of a field's cells above 0 (`listPositive`). */
  private positiveCells?: Uint32Array;

  /** Lists `field`'s cells above 0, in order, into `positiveCells`; how many, or undefined where the kernels can't: then every cell is asked. */
  private listPositive(field: Float64Array): number | undefined {
    const { fields } = this;
    if (!fields) return undefined;
    const cells = (this.positiveCells ??= fields.u32(field.length));
    return fields.hold(field, cells) ? fields.kernels.positive(field.byteOffset, field.length, cells.byteOffset) : undefined;
  }

  /** The plunge zone `dt` seconds on: cells whose hold has run out disperse again. */
  private agePlunge(dt: number): void {
    if (!(dt > 0)) return;
    const { plungeHold } = this;
    const listed = this.listPositive(plungeHold);
    for (let n = 0, count = listed ?? plungeHold.length; n < count; n += 1) {
      const i = listed === undefined ? n : this.positiveCells![n];
      if (!(plungeHold[i] > 0)) continue;
      plungeHold[i] = Math.max(0, plungeHold[i] - dt);
      if (plungeHold[i] === 0) this.plungeChanged(i);
    }
  }

  /** Cell `cell` entered or left the plunge zone (`plungeVersion`, `plungeChangedCells`). */
  private plungeChanged(cell: number): void {
    this.plungeVersion += 1;
    if (this.plungeChangedOverflow) return;
    const listed = (this.plungeListed ??= new Uint8Array(this.nx * this.nz));
    if (listed[cell]) return;
    listed[cell] = 1;
    if (this.plungeChangedCount < WATER_LIST) (this.plungeList ??= new Int32Array(WATER_LIST))[this.plungeChangedCount++] = cell;
    else this.plungeChangedOverflow = true;
  }

  /**
   * Hold cell `cell`'s break, or free it (canyon-hold: a wave ahead of its own foam waits for it). A held cell's onset is
   * out of reach (`HELD_ONSET` times its own, at least the solver's) and no breaking age passes into it through its
   * diagonals (`HELD_JOIN`), so it breaks neither by itself nor from the side; a break already running through it from
   * behind runs on. Freed, it has its own onset and join back. Only a sea whose onset and join vary over the bed has the
   * two fields (`KennedyOptions.onsetAt`, `joinAt`); without them, nothing.
   */
  holdBreak(cell: number, held: boolean): void {
    const factor = this.onsetFactor;
    const joins = this.joinField;
    if (!factor || !joins) return;
    this.refreshStillDepth();
    const mask = (this.breakHeld ??= new Uint8Array(factor.length));
    if ((mask[cell] === 1) === held) return;
    if (!this.freeOnset || !this.freeJoin) {
      this.freeOnset = Float64Array.from(factor);
      this.freeJoin = Float64Array.from(joins);
    }
    mask[cell] = held ? 1 : 0;
    factor[cell] = held ? HELD_ONSET * Math.max(1, this.freeOnset[cell]) : this.freeOnset[cell];
    joins[cell] = held ? HELD_JOIN : this.freeJoin[cell];
    this.breakHoldVersion += 1;
    if (this.breakChangedOverflow) return;
    const listed = (this.breakListed ??= new Uint8Array(this.nx * this.nz));
    if (listed[cell]) return;
    listed[cell] = 1;
    if (this.breakChangedCount < WATER_LIST) (this.breakList ??= new Int32Array(WATER_LIST))[this.breakChangedCount++] = cell;
    else this.breakChangedOverflow = true;
  }

  /** Whether cell `cell`'s break is held (`holdBreak`). */
  breakIsHeld(cell: number): boolean {
    return this.breakHeld?.[cell] === 1;
  }

  /** The cells whose break was held or freed since a device last took them (a view, not a copy). */
  get breakChangedCells(): Int32Array {
    return (this.breakList ?? NO_CELLS).subarray(0, this.breakChangedCount);
  }

  /** A device now holds the held cells' onset and join: whole, or the cells changed since. */
  breakHoldTaken(): void {
    const listed = this.breakListed;
    if (listed) {
      if (this.breakChangedOverflow) listed.fill(0);
      else for (let k = 0; k < this.breakChangedCount; k += 1) listed[this.breakList![k]] = 0;
    }
    this.breakChangedCount = 0;
    this.breakChangedOverflow = false;
  }

  /** The cells that entered or left the plunge zone since a device last took it (a view, not a copy). */
  get plungeChangedCells(): Int32Array {
    return (this.plungeList ?? NO_CELLS).subarray(0, this.plungeChangedCount);
  }

  /** A device now holds the plunge zone: whole, or the cells that entered or left it since. */
  plungeHeld(): void {
    const listed = this.plungeListed;
    if (listed) {
      if (this.plungeChangedOverflow) listed.fill(0);
      else for (let k = 0; k < this.plungeChangedCount; k += 1) listed[this.plungeList![k]] = 0;
    }
    this.plungeChangedCount = 0;
    this.plungeChangedOverflow = false;
  }

  protected override advance(dt: number): void {
    if (!this.dispersive && !this.kennedy) {
      super.advance(dt);
      return;
    }
    const { h, qx, qz, rateH, rateQx, rateQz, pBar, qBar, sourceX, sourceZ, dryDepth } = this;
    this.startP.set(qx);
    this.startQ.set(qz);
    this.updateMask();
    this.modifiedFluxes();
    this.computeRates(dt);
    this.halfStepSurface();
    this.dispersiveSources();
    this.breakingTerms(dt);
    const { viscousX, viscousZ } = this;
    for (let i = 0; i < h.length; i += 1) {
      h[i] = Math.max(0, h[i] + dt * rateH[i]);
      const wet = h[i] > dryDepth;
      pBar[i] = wet ? pBar[i] + dt * (rateQx[i] + sourceX[i] + viscousX[i]) : 0;
      qBar[i] = wet ? qBar[i] + dt * (rateQz[i] + sourceZ[i] + viscousZ[i]) : 0;
    }
    this.recoverRows();
    this.recoverColumns();
    const { startP, startQ, predictorX, predictorZ } = this;
    for (let i = 0; i < h.length; i += 1) {
      if (h[i] > dryDepth) {
        // What the dispersive terms added to the acceleration this step: the next predictor's estimate.
        if (predictorX && predictorZ) {
          predictorX[i] = (qx[i] - startP[i]) / dt - rateQx[i];
          predictorZ[i] = (qz[i] - startQ[i]) / dt - rateQz[i];
        }
        continue;
      }
      qx[i] = 0;
      qz[i] = 0;
      if (predictorX && predictorZ) {
        predictorX[i] = 0;
        predictorZ[i] = 0;
      }
    }
    this.applyFriction(dt);
    this.capFroude();
  }

  /**
   * FUNWAVE-TVD's Froude cap (FroudeCap, 5–10; Shi et al. 2011, CACR-11-04): a wet cell's speed stays under ten
   * times its shallow-water wave speed. The P/Q recovery can pin a thin dispersing cell's flux to its held
   * neighbours', and u = P/h then runs away (the Reef's biggest seas). `SWITCH_FROUDE` takes such water out of the
   * dispersion first; this is the net under it, counted so a report shows if it ever holds real water. Water under
   * FUNWAVE's 1 cm wet depth is left to friction. A capped cell's predictor is dropped: its step was not the
   * dispersive terms'.
   */
  private capFroude(): void {
    const { h, qx, qz, predictorX, predictorZ, gravity: g } = this;
    for (let i = 0; i < h.length; i += 1) {
      const depth = h[i];
      if (!(depth >= FROUDE_CAP.wetDepth)) continue;
      const speed = Math.hypot(qx[i], qz[i]) / depth;
      const limit = FROUDE_CAP.froude * Math.sqrt(g * depth);
      if (!(speed > limit)) continue;
      const scale = limit / speed;
      qx[i] *= scale;
      qz[i] *= scale;
      if (predictorX && predictorZ) {
        predictorX[i] = 0;
        predictorZ[i] = 0;
      }
      this.froudeCaps += 1;
      if (depth > FROUDE_CAP.countDepth) this.froudeCapsInWater += 1;
    }
  }

  /** The dispersive acceleration the next Hancock predictor adds, per cell; absent without dispersion. */
  get predictor(): { x: Float64Array; z: Float64Array } | undefined {
    return this.predictorX && this.predictorZ ? { x: this.predictorX, z: this.predictorZ } : undefined;
  }

  /** The constants, still depth and zones a device step needs (refreshed first). */
  deviceLayout(): BoussinesqDeviceLayout {
    this.refreshStillDepth();
    const kennedy = this.kennedy;
    return {
      gravity: this.gravity,
      dryDepth: this.dryDepth,
      manning: this.manning,
      xBoundary: this.xBoundary,
      dispersive: this.dispersive,
      sharpCrests: this.sharpCrests,
      breaking: kennedy && {
        onset: kennedy.onset * this.onsetScale, end: kennedy.end, transition: kennedy.transition, mixing: kennedy.delta * kennedy.delta,
        diagonalJoin: kennedy.diagonalJoin, ...(this.onsetFactor ? { onsetFactor: this.onsetFactor } : {}),
        ...(this.joinField ? { joinField: this.joinField } : {}), ...(this.endField ? { endField: this.endField } : {}),
      },
      still: this.still,
      slopeX: this.dX,
      slopeZ: this.dZ,
      below: this.below,
      above: this.above,
      gaps: this.zGaps,
      version: this.layoutVersion,
      zones: this.relaxationZones,
    };
  }

  /**
   * Book a step of `elapsed` seconds that a device took and wrote back into h,
   * qx, qz and the breaking and predictor fields: the clock, the eddy
   * viscosity's step limit from the viscosity it read back, and the plunge zone.
   */
  adoptDeviceStep(elapsed: number): void {
    this.time += elapsed;
    const { viscosity } = this;
    let peak = 0;
    const listed = this.listPositive(viscosity);
    for (let n = 0, count = listed ?? viscosity.length; n < count; n += 1) {
      const value = viscosity[listed === undefined ? n : this.positiveCells![n]];
      if (value > peak) peak = value;
    }
    this.viscosityPeak = peak;
    this.agePlunge(elapsed);
  }

  /**
   * No less than the eddy viscosity of the last part, m²/s, for a sea copied before `viscosityPeak` was (the lessons' stored seas): what the depth of its white water allows, at twice that depth, since a
   * boundary's zone may have drawn a column down after its friction was worked out (`relax`; not by half).
   */
  mostViscosity(): number {
    const { h, breakingStrength: strength, gravity } = this;
    let deepest = 0;
    for (let i = 0; i < h.length; i += 1) if (strength[i] > 0 && 2 * h[i] > deepest) deepest = 2 * h[i];
    return MAX_EDDY * deepest * Math.sqrt(gravity * deepest);
  }

  /** The CFL step, and for breaking water the explicit eddy viscosity's limit. */
  override maxStableStep(): number {
    return this.withFriction(super.maxStableStep(), this.viscosityPeak);
  }

  /** The CFL step `step`, or the explicit step's limit (`FRICTION_LIMIT`) for an eddy viscosity of `viscosity`, m²/s, where that is shorter. */
  private withFriction(step: number, viscosity: number): number {
    return viscosity > 0 ? Math.min(step, (FRICTION_LIMIT * this.finest * this.finest) / viscosity) : step;
  }

  /**
   * With `frictionByCell` (`?waterSteps=one`, 2026-12-27) each white cell's own water says how much friction it bears (`RIPPLE_SUM`), so a step in two parts today may stay in one; none gets more parts
   * than today, and one that needs none keeps its digits. In Big waves white water over 5.5 m deep passes the old limit, and so does the row beside the tank's seaward wall while a trough's water
   * streams away from it: either had the whole sea worked out twice, though the water there is slow against the step.
   */
  override stepParts(dt: number): number {
    const flow = super.maxStableStep(), parts = cflSubsteps(dt, this.withFriction(flow, this.viscosityPeak));
    return parts > 1 && this.frictionByCell ? Math.min(parts, cflSubsteps(dt, Math.min(flow, this.frictionStep(dt)))) : parts;
  }

  /**
   * The longest step up to `dt` that every cell bears with its own flow, s, whatever its friction comes to inside it. A step works out its viscosity afresh, from its own rise, and where a front
   * runs in, that goes from nothing to the most there is within the one step. So a cell that is white, or lies beside a white one whose breaking age it may take over, counts with that most
   * (`MAX_EDDY`), which its depth alone sets, not with what it had (step-cure, 2026-12-31). (Counted by its present rise too, even half as fast again, white water let 57 of 129,600 steps of bores pass
   * that this holds.)
   *
   * Any other cell counts with what its own onset gives it at the most its surface can rise within the step. Where flow and surface change evenly from cell to cell, that is what the flow brings
   * together now. Where they bend, the step's own flux adds to it, up to `BEND` of the bends: a row 1.2 m lower than those beside it fills at 5.7 m/s though its water runs apart at 5.6 (Codex,
   * 2026-12-31).
   */
  private frictionStep(dt: number): number {
    const { h, qx, qz, bed, breakingStrength: strength, still, onsetFactor, kennedy, nx, nz, dx, dz, below, above, gravity } = this, unit = this.finest * this.finest;
    if (!kennedy) return dt;
    this.refreshStillDepth();
    // Down to this depth the most there is stays within the old limit.
    const shallow = Math.cbrt(((FRICTION_LIMIT * unit) / (MAX_EDDY * dt)) ** 2 / gravity), onset = kennedy.onset * this.onsetScale, mixing = kennedy.delta * kennedy.delta;
    const wraps = this.xBoundary === PERIODIC, walls = this.xBoundary === WALL, side = walls ? AT_WALL : 1;
    const bears = (i: number, iz: number, viscosity = Infinity): number => {
      const depth = h[i], c = Math.sqrt(gravity * depth), most = Math.min(viscosity, MAX_EDDY * depth * c);
      const rate = (Math.abs(qx[i]) / depth + c) / dx + (Math.abs(qz[i]) / depth + c) / dz[iz] + (2 * most) / unit;
      return Math.max((FRICTION_LIMIT * unit) / most, RIPPLE_SUM / rate);
    };
    let step = dt;
    for (let iz = 0, i = 0; iz < nz; iz += 1) {
      for (let ix = 0; ix < nx; ix += 1, i += 1) {
        if (strength[i] > 0) {
          for (let j = Math.max(0, iz - 1); j <= Math.min(nz - 1, iz + 1); j += 1) for (let k = Math.max(0, ix - 1); k <= Math.min(nx - 1, ix + 1); k += 1) if (h[j * nx + k] > shallow) step = Math.min(step, bears(j * nx + k, j));
          continue;
        }
        if (!(h[i] > shallow) || bears(i, iz) >= dt) continue;
        // The two cells before it and the two after along each axis; past an edge the edge's own, or along shore the other end's, where they wrap.
        const w1 = ix > 0 ? i - 1 : wraps ? i + nx - 1 : i, w2 = ix > 1 ? i - 2 : wraps ? i + nx - 2 : i - ix, e1 = ix < nx - 1 ? i + 1 : wraps ? i - nx + 1 : i, e2 = ix < nx - 2 ? i + 2 : wraps ? i - nx + 2 : i - ix + nx - 1;
        const s1 = iz > 0 ? i - nx : i, s2 = iz > 1 ? s1 - nx : s1, n1 = iz < nz - 1 ? i + nx : i, n2 = iz < nz - 2 ? n1 + nx : n1;
        const west = w1 === i && walls ? -qx[i] : qx[w1], east = e1 === i && walls ? -qx[i] : qx[e1], south = s1 === i ? -qz[i] : qz[s1], north = n1 === i ? -qz[i] : qz[n1];
        const flowX = bend(ix > 1 || wraps ? qx[w2] : side * qx[w2], ix > 0 || wraps ? qx[w1] : side * qx[w1], qx[i], ix < nx - 1 || wraps ? qx[e1] : side * qx[e1], ix < nx - 2 || wraps ? qx[e2] : side * qx[e2]);
        const flowZ = bend(iz > 1 ? qz[s2] : AT_WALL * qz[s2], iz > 0 ? qz[s1] : AT_WALL * qz[s1], qz[i], iz < nz - 1 ? qz[n1] : AT_WALL * qz[n1], iz < nz - 2 ? qz[n2] : AT_WALL * qz[n2]);
        const here = h[i] + bed[i], surfaceX = bend(h[w2] + bed[w2], h[w1] + bed[w1], here, h[e1] + bed[e1], h[e2] + bed[e2]), surfaceZ = bend(h[s2] + bed[s2], h[s1] + bed[s1], here, h[n1] + bed[n1], h[n2] + bed[n2]);
        const c = Math.sqrt(gravity * h[i]), rise = (west - east) / (2 * dx) + (south - north) / (below[iz] + above[iz]) + BEND * ((flowX + c * surfaceX) / dx + (flowZ + c * surfaceZ) / dz[iz]);
        const threshold = (onsetFactor ? onset * onsetFactor[i] : onset) * Math.sqrt(gravity * still[i]);
        if (rise > threshold) step = Math.min(step, bears(i, iz, mixing * h[i] * rise * (rise / threshold - 1)));
      }
    }
    return step;
  }

  /**
   * Kennedy breaking from this step's surface rise rate (the continuity rate),
   * and the eddy-viscosity terms R_x = ∂x(ν P_x) + ½∂y(ν(P_y + Q_x)),
   * R_y = ½∂x(ν(P_y + Q_x)) + ∂y(ν Q_y).
   */
  private breakingTerms(dt: number): void {
    const { viscousX, viscousZ } = this;
    const kennedy = this.kennedy;
    if (!kennedy) {
      viscousX.fill(0);
      viscousZ.fill(0);
      return;
    }
    const { nx, nz, h, rateH, breakingStrength: strength, breakingAge: age, nextStrength, nextAge, riseRate, viscosity: nu, gravity: g } = this;
    const onset = kennedy.onset * this.onsetScale;
    const mixing = kennedy.delta * kennedy.delta;
    const join = kennedy.diagonalJoin;
    const factor = this.onsetFactor;
    const joins = this.joinField;
    const ends = this.endField;
    // The front faces' slopes, from the half-step surface the dispersive terms use (the device's HALF field): a breaking
    // event's age comes only from behind its face (`inheritedAge`).
    const { halfEta, f1: slopeX, f2: slopeZ } = this;
    this.derivativeX(halfEta, slopeX, false);
    this.derivativeZ(halfEta, slopeZ, false);
    let peak = 0;
    for (let iz = 0; iz < nz; iz += 1) {
      for (let ix = 0; ix < nx; ix += 1) {
        const i = iz * nx + ix;
        const depth = h[i];
        const rise = rateH[i];
        riseRate[i] = rise;
        if (depth <= BREAKING_DEPTH) {
          nextStrength[i] = 0;
          nextAge[i] = 0;
          nu[i] = 0;
          continue;
        }
        // Thresholds scale with the still depth (Kennedy et al. 2000); the mixing acts over the whole column.
        const still = Math.max(BREAKING_DEPTH, this.still[i]);
        const joinHere = joins ? joins[i] : join;
        const diagonals = !(joinHere > 0) || rise >= joinHere * Math.sqrt(g * still);
        const inherited = inheritedAge(i, ix, iz, nx, nz, slopeX[i], slopeZ[i], strength, age, diagonals);
        const ramp = Math.min(1, inherited / (kennedy.transition * Math.sqrt(still / g)));
        const onsetHere = factor ? onset * factor[i] : onset;
        const endHere = ends ? ends[i] : kennedy.end;
        const threshold = Math.sqrt(g * still) * (onsetHere + (endHere - onsetHere) * ramp);
        const breaking = Math.min(1, Math.max(0, rise / threshold - 1));
        nextStrength[i] = breaking;
        nextAge[i] = breaking > 0 ? inherited + dt : 0;
        nu[i] = breaking > 0 ? Math.min(MAX_EDDY * depth * Math.sqrt(g * depth), breaking * mixing * depth * rise) : 0;
        if (nu[i] > peak) peak = nu[i];
      }
    }
    strength.set(nextStrength);
    age.set(nextAge);
    this.viscosityPeak = peak;
    if (!(peak > 0)) {
      viscousX.fill(0);
      viscousZ.fill(0);
      return;
    }
    const { qx: P, qz: Q, below, above, f1, f2, f3 } = this;
    const periodic = this.xBoundary === PERIODIC;
    const pEdge = this.xBoundary === WALL ? -1 : 1;
    const inverse = 1 / (this.dx * this.dx);
    for (let iz = 0; iz < nz; iz += 1) {
      const minus = below[iz];
      const plus = above[iz];
      const across = 2 / (minus + plus);
      const row = iz * nx;
      for (let ix = 0; ix < nx; ix += 1) {
        const i = row + ix;
        const left = ix > 0 ? i - 1 : periodic ? row + nx - 1 : -1;
        const right = ix < nx - 1 ? i + 1 : periodic ? row : -1;
        const nuL = left >= 0 ? 0.5 * (nu[i] + nu[left]) : nu[i];
        const nuR = right >= 0 ? 0.5 * (nu[i] + nu[right]) : nu[i];
        const pL = left >= 0 ? P[left] : pEdge * P[i];
        const pR = right >= 0 ? P[right] : pEdge * P[i];
        viscousX[i] = (nuR * (pR - P[i]) - nuL * (P[i] - pL)) * inverse;
        const down = iz > 0 ? i - nx : -1;
        const up = iz < nz - 1 ? i + nx : -1;
        const nuD = down >= 0 ? 0.5 * (nu[i] + nu[down]) : nu[i];
        const nuU = up >= 0 ? 0.5 * (nu[i] + nu[up]) : nu[i];
        const qD = down >= 0 ? Q[down] : -Q[i];
        const qU = up >= 0 ? Q[up] : -Q[i];
        viscousZ[i] = (nuU * (qU - Q[i]) / plus - nuD * (Q[i] - qD) / minus) * across;
      }
    }
    // The shear: S = ν(P_y + Q_x), odd across walls of either kind.
    this.derivativeZ(P, f1, false);
    this.derivativeX(Q, f2, false);
    for (let i = 0; i < f1.length; i += 1) f3[i] = nu[i] * (f1[i] + f2[i]);
    this.derivativeZ(f3, f1, true);
    this.derivativeX(f3, f2, true);
    for (let i = 0; i < f1.length; i += 1) {
      viscousX[i] += 0.5 * f1[i];
      viscousZ[i] += 0.5 * f2[i];
    }
  }

  /**
   * Still depth and the dispersive mask. A cell disperses when every cell its
   * stencils reach (two along each axis, one diagonally) holds water over still
   * depth, and its surface stands within the Tonelli–Petti ratio of still water:
   * no higher at a crest, and no deeper in a trough, and its water runs no
   * faster than `SWITCH_FROUDE` long-wave speeds. The weakly nonlinear terms
   * fail as badly in a trough that has drained a reef ledge as at a breaking
   * crest (the Teahupo'o Reef's backwash ran away at 0.07 m over 4 m). Nor does
   * a cell disperse inside a jet's plunge zone (`holdPlunge`).
   */
  private updateMask(): void {
    const { h, qx, qz, still, mask, plungeHold, gravity, f1: wet, f2: alongX, f3: box, f4: work } = this;
    this.refreshStillDepth();
    for (let i = 0; i < h.length; i += 1) wet[i] = h[i] > DISPERSIVE_DEPTH && still[i] > DISPERSIVE_DEPTH ? 1 : 0;
    // Erode the wet cells by the stencils' reach: two along each axis, and the 3 × 3 box for the diagonals.
    this.erodeX(wet, alongX, 2);
    this.erodeX(wet, work, 1);
    this.erodeZ(work, box, 1);
    this.erodeZ(wet, work, 2);
    const on = this.dispersive ? 1 : 0;
    for (let i = 0; i < h.length; i += 1) {
      const flux = qx[i] * qx[i] + qz[i] * qz[i];
      const weak = !(plungeHold[i] > 0) && Math.abs(h[i] - still[i]) <= SWITCH_RATIO * still[i]
        && flux <= SWITCH_FROUDE * SWITCH_FROUDE * gravity * h[i] * h[i] * h[i];
      mask[i] = wet[i] > 0 && alongX[i] > 0 && work[i] > 0 && box[i] > 0 && weak ? on : 0;
    }
  }

  private refreshStillDepth(): void {
    if (!this.depthDirty) return;
    const { bed, restLevel, still } = this;
    for (let i = 0; i < still.length; i += 1) still[i] = Math.max(0, restLevel - bed[i]);
    // Each cell's onset over the solver's (`KennedyOptions.onsetAt`), at its centre where the window now stands.
    const joinField = this.joinField;
    const joinAt = this.kennedy?.joinAt;
    if (joinField && joinAt) {
      const { nx, nz, xCenters, zCenters } = this;
      for (let iz = 0; iz < nz; iz += 1) for (let ix = 0; ix < nx; ix += 1) joinField[iz * nx + ix] = joinAt(xCenters[ix], zCenters[iz]);
    }
    // …and its end (`KennedyOptions.endAt`), likewise.
    const endField = this.endField;
    const endAt = this.kennedy?.endAt;
    if (endField && endAt) {
      const { nx, nz, xCenters, zCenters } = this;
      for (let iz = 0; iz < nz; iz += 1) for (let ix = 0; ix < nx; ix += 1) endField[iz * nx + ix] = endAt(xCenters[ix], zCenters[iz]);
    }
    const factor = this.onsetFactor;
    const onsetAt = this.kennedy?.onsetAt;
    if (factor && onsetAt) {
      const { nx, nz, xCenters, zCenters } = this;
      const onset = this.kennedy!.onset;
      for (let iz = 0; iz < nz; iz += 1) {
        for (let ix = 0; ix < nx; ix += 1) {
          const here = onsetAt(xCenters[ix], zCenters[iz]);
          factor[iz * nx + ix] = here === onset ? 1 : here / onset;
        }
      }
    }
    // The held break: the two fields were written afresh, so the held cells take their hold again (a device sends both whole).
    const held = this.breakHeld;
    if (held && factor && joinField && this.freeOnset && this.freeJoin) {
      this.freeOnset.set(factor);
      this.freeJoin.set(joinField);
      for (let i = 0; i < held.length; i += 1) {
        if (!held[i]) continue;
        factor[i] = HELD_ONSET * Math.max(1, this.freeOnset[i]);
        joinField[i] = HELD_JOIN;
      }
      this.breakHoldVersion += 1;
      this.breakChangedOverflow = true;
    }
    this.derivativeX(still, this.dX, false);
    this.derivativeZ(still, this.dZ, false);
    this.depthDirty = false;
  }

  /** The smallest of `f` within `reach` cells along x (clamped at edges, wrapped when periodic). */
  private erodeX(f: Float64Array, out: Float64Array, reach: number): void {
    const { nx, nz } = this;
    const periodic = this.xBoundary === PERIODIC;
    for (let iz = 0; iz < nz; iz += 1) {
      const row = iz * nx;
      for (let ix = 0; ix < nx; ix += 1) {
        let least = f[row + ix];
        for (let k = -reach; k <= reach && least > 0; k += 1) {
          let j = ix + k;
          if (j < 0) j = periodic ? j + nx : 0;
          else if (j >= nx) j = periodic ? j - nx : nx - 1;
          least = Math.min(least, f[row + j]);
        }
        out[row + ix] = least;
      }
    }
  }

  /** The smallest of `f` within `reach` rows along z (clamped at the ends). */
  private erodeZ(f: Float64Array, out: Float64Array, reach: number): void {
    const { nx, nz } = this;
    for (let iz = 0; iz < nz; iz += 1) {
      const low = Math.max(0, iz - reach);
      const high = Math.min(nz - 1, iz + reach);
      for (let ix = 0; ix < nx; ix += 1) {
        let least = f[iz * nx + ix];
        for (let k = low; k <= high && least > 0; k += 1) least = Math.min(least, f[k * nx + ix]);
        out[iz * nx + ix] = least;
      }
    }
  }

  /**
   * The carried breaking and predictor state changed outside a step (a sea taken
   * over, or restored for a lesson, spec L2): a device uploads it again before
   * its next step, as after a window shift.
   */
  invalidateDeviceLayout(): void {
    this.layoutVersion += 1;
  }

  override shiftAlongShore(columns: number): void {
    super.shiftAlongShore(columns);
    this.depthDirty = true;
    this.layoutVersion += 1;
    // The held break belongs to the bed's columns, not the water's: whoever holds it holds it again over the new window.
    this.breakHeld?.fill(0);
    // The breaking bores, the plunge zone and the predictor's memory move with the water; new columns start quiet.
    const shift = Math.trunc(columns);
    if (shift === 0) return;
    const { nx, nz } = this;
    const carried = [
      this.breakingStrength, this.breakingAge, this.viscosity, this.plungeHold,
      ...(this.predictorX && this.predictorZ ? [this.predictorX, this.predictorZ] : []),
    ];
    for (let iz = 0; iz < nz; iz += 1) {
      const row = iz * nx;
      for (const values of carried) {
        if (shift > 0) {
          values.copyWithin(row, row + shift, row + nx);
          values.fill(0, row + nx - shift, row + nx);
        } else {
          values.copyWithin(row - shift, row, row + nx + shift);
          values.fill(0, row, row - shift);
        }
      }
    }
  }

  /** P̄ and Q̄ from P and Q. */
  private modifiedFluxes(): void {
    const { qx: P, qz: Q, pBar, qBar, still: d, dX, dZ, mask, f1, f2, f3, f4, f5, f6 } = this;
    // P_xx, P_x, Q_y, then Q_xy = ∂x(Q_y), and Q_x.
    this.secondX(P, f1, true);
    this.derivativeX(P, f2, true);
    this.derivativeZ(Q, f3, true);
    this.derivativeX(f3, f4, false);
    this.derivativeX(Q, f5, false);
    for (let i = 0; i < P.length; i += 1) {
      pBar[i] = mask[i] > 0
        ? P[i] - ALPHA * d[i] * d[i] * (f1[i] + f4[i]) - d[i] * dX[i] * (f2[i] / 3 + f3[i] / 6) - (d[i] * dZ[i] * f5[i]) / 6
        : P[i];
    }
    // Q_yy, Q_y (in f3), P_xy = ∂y(P_x), P_x (in f2), and P_y.
    this.secondZ(Q, f1, true);
    this.derivativeZ(f2, f4, false);
    this.derivativeZ(P, f6, false);
    for (let i = 0; i < Q.length; i += 1) {
      qBar[i] = mask[i] > 0
        ? Q[i] - ALPHA * d[i] * d[i] * (f1[i] + f4[i]) - d[i] * dZ[i] * (f3[i] / 3 + f2[i] / 6) - (d[i] * dX[i] * f6[i]) / 6
        : Q[i];
    }
  }

  /** The surface at the half step, from the Hancock predictor's four faces of each cell. */
  private halfStepSurface(): void {
    const { halfEta, xetaW, xetaE, zetaS, zetaN } = this;
    for (let i = 0; i < halfEta.length; i += 1) halfEta[i] = 0.25 * (xetaW[i] + xetaE[i] + zetaS[i] + zetaN[i]);
  }

  /** Bg d³(η_xxx + η_xyy) + Bg d² d_x(2η_xx + η_yy) + Bg d² d_y η_xy, and its y twin. */
  private dispersiveSources(): void {
    const { halfEta: eta, still: d, dX, dZ, mask, sourceX, sourceZ, f1, f2, f3, f4, f5, f6, gravity: g } = this;
    this.secondX(eta, f1, false);
    this.carryCurvatureAcrossOpenEdges(f1);
    this.secondZ(eta, f2, false);
    this.derivativeZ(eta, f5, false);
    this.derivativeX(f5, f3, false);
    this.derivativeX(f1, f4, false);
    this.derivativeX(f2, f5, false);
    for (let i = 0; i < eta.length; i += 1) {
      if (!(mask[i] > 0)) {
        sourceX[i] = 0;
        continue;
      }
      const scale = MADSEN_SORENSEN_B * g * d[i] * d[i];
      sourceX[i] = scale * (d[i] * (f4[i] + f5[i]) + dX[i] * (2 * f1[i] + f2[i]) + dZ[i] * f3[i]);
    }
    this.derivativeZ(f2, f4, false);
    this.derivativeZ(f1, f6, false);
    for (let i = 0; i < eta.length; i += 1) {
      if (!(mask[i] > 0)) {
        sourceZ[i] = 0;
        continue;
      }
      const scale = MADSEN_SORENSEN_B * g * d[i] * d[i];
      sourceZ[i] = scale * (d[i] * (f4[i] + f6[i]) + dZ[i] * (2 * f2[i] + f1[i]) + dX[i] * f3[i]);
    }
  }

  /**
   * η_xx at each open edge column from its inner neighbour: the curvature
   * carries across the edge, as if η were extrapolated quadratically. The
   * extended ghost that serves the shallow-water fluxes would give −η_x/dx
   * there instead, not a curvature at all, and B g d³ η_xxx a surface-slope
   * force (B d²/2dx²) times the hydrostatic one: 2.7 times in 9 m of water on
   * a 1 m grid. Over a bed sloping across the edge, where any along-shore
   * outflow draws the surface down toward the shallower side, that force
   * pushes on the drawdown and runs away.
   */
  private carryCurvatureAcrossOpenEdges(curvature: Float64Array): void {
    const { nx, nz } = this;
    if (this.xBoundary !== OPEN || nx < 2) return;
    for (let iz = 0; iz < nz; iz += 1) {
      const row = iz * nx;
      const west = curvature[row + 1];
      const east = curvature[row + nx - 2];
      curvature[row] = west;
      curvature[row + nx - 1] = east;
    }
  }

  /**
   * P from P̄, row by row: P − α d² P_xx − (d d_x/3) P_x = P̄ + α d² Q_xy + d d_x Q_y/6 + d d_y Q_x/6,
   * the cross terms from the current Q.
   */
  private recoverRows(): void {
    const { nx, nz, qx: P, qz: Q, pBar, still: d, dX, dZ, mask, f3, f4, f5 } = this;
    const { lowerBand: a, diagonal: b, upperBand: c, right: r, scratch } = this;
    this.derivativeZ(Q, f3, true);
    this.derivativeX(f3, f4, false);
    this.derivativeX(Q, f5, false);
    const periodic = this.xBoundary === PERIODIC;
    const edge = this.xBoundary === WALL ? -1 : 1;
    const inverse = 1 / (this.dx * this.dx);
    const half = 1 / (2 * this.dx);
    for (let iz = 0; iz < nz; iz += 1) {
      const row = iz * nx;
      let any = false;
      for (let ix = 0; ix < nx; ix += 1) {
        const i = row + ix;
        if (mask[i] > 0) {
          any = true;
          const A = ALPHA * d[i] * d[i] * inverse;
          const E = ((d[i] * dX[i]) / 3) * half;
          a[ix] = -(A - E);
          b[ix] = 1 + 2 * A;
          c[ix] = -(A + E);
          r[ix] = pBar[i] + ALPHA * d[i] * d[i] * f4[i] + (d[i] * dX[i] * f3[i]) / 6 + (d[i] * dZ[i] * f5[i]) / 6;
        } else {
          a[ix] = 0;
          b[ix] = 1;
          c[ix] = 0;
          r[ix] = pBar[i];
        }
      }
      if (!any) {
        for (let ix = 0; ix < nx; ix += 1) P[row + ix] = pBar[row + ix];
        continue;
      }
      if (periodic) {
        this.cyclic(nx);
      } else {
        b[0] += edge * a[0];
        a[0] = 0;
        b[nx - 1] += edge * c[nx - 1];
        c[nx - 1] = 0;
        thomas(a, b, c, r, scratch, nx);
      }
      for (let ix = 0; ix < nx; ix += 1) P[row + ix] = r[ix];
    }
  }

  /**
   * Q from Q̄, column by column: Q − α d² Q_yy − (d d_y/3) Q_y = Q̄ + α d² P_xy + d d_y P_x/6 + d d_x P_y/6,
   * with walls (Q odd) at both cross-shore ends.
   */
  private recoverColumns(): void {
    const { nx, nz, qx: P, qz: Q, qBar, still: d, dX, dZ, mask, below, above, f2, f4, f6, columnUpper: upper, columnRight: right } = this;
    this.derivativeX(P, f2, true);
    this.derivativeZ(f2, f4, false);
    this.derivativeZ(P, f6, false);
    // Thomas elimination down every column at once, one row at a time, so memory is read in order.
    for (let iz = 0; iz < nz; iz += 1) {
      const minus = below[iz];
      const plus = above[iz];
      const sum = minus + plus;
      const secondLow = 2 / (minus * sum);
      const secondHigh = 2 / (plus * sum);
      const secondMid = -2 / (minus * plus);
      const firstLow = -plus / (minus * sum);
      const firstHigh = minus / (plus * sum);
      const firstMid = (plus - minus) / (plus * minus);
      const row = iz * nx;
      for (let ix = 0; ix < nx; ix += 1) {
        const i = row + ix;
        let a = 0;
        let b = 1;
        let c = 0;
        let r = qBar[i];
        if (mask[i] > 0) {
          const A = ALPHA * d[i] * d[i];
          const E = (d[i] * dZ[i]) / 3;
          a = -(A * secondLow + E * firstLow);
          b = 1 - (A * secondMid + E * firstMid);
          c = -(A * secondHigh + E * firstHigh);
          r += A * f4[i] + (d[i] * dZ[i] * f2[i]) / 6 + (d[i] * dX[i] * f6[i]) / 6;
          // Walls at both ends: the ghost carries −Q.
          if (iz === 0) {
            b -= a;
            a = 0;
          }
          if (iz === nz - 1) {
            b -= c;
            c = 0;
          }
        }
        if (iz === 0) {
          upper[i] = c / b;
          right[i] = r / b;
        } else {
          const denominator = b - a * upper[i - nx];
          upper[i] = c / denominator;
          right[i] = (r - a * right[i - nx]) / denominator;
        }
      }
    }
    const last = (nz - 1) * nx;
    for (let ix = 0; ix < nx; ix += 1) Q[last + ix] = right[last + ix];
    for (let iz = nz - 2; iz >= 0; iz -= 1) {
      const row = iz * nx;
      for (let ix = 0; ix < nx; ix += 1) Q[row + ix] = right[row + ix] - upper[row + ix] * Q[row + ix + nx];
    }
  }

  /**
   * Cyclic tridiagonal solve (Sherman–Morrison) of the bands in place: row 0's
   * lower coefficient and the last row's upper one wrap around.
   */
  private cyclic(n: number): void {
    const { lowerBand: a, diagonal: b, upperBand: c, right: r, scratch, spare: u } = this;
    const beta = a[0];
    const alpha = c[n - 1];
    const gamma = -b[0];
    b[0] -= gamma;
    b[n - 1] -= (alpha * beta) / gamma;
    a[0] = 0;
    c[n - 1] = 0;
    u.fill(0, 0, n);
    u[0] = gamma;
    u[n - 1] = alpha;
    // Two solves with the same bands (`thomas` leaves them untouched).
    thomas(a, b, c, r, scratch, n);
    thomas(a, b, c, u, scratch, n);
    const factor = (r[0] + (beta * r[n - 1]) / gamma) / (1 + u[0] + (beta * u[n - 1]) / gamma);
    for (let i = 0; i < n; i += 1) r[i] -= factor * u[i];
  }

  /** ∂x of a cell field: central differences; ghosts mirror at walls (negated when `odd`), extend at open edges, wrap when periodic. */
  private derivativeX(f: Float64Array, out: Float64Array, odd: boolean): void {
    const { nx, nz } = this;
    const periodic = this.xBoundary === PERIODIC;
    const sign = this.xBoundary === WALL && odd ? -1 : 1;
    const half = 1 / (2 * this.dx);
    for (let iz = 0; iz < nz; iz += 1) {
      const row = iz * nx;
      for (let ix = 0; ix < nx; ix += 1) {
        const i = row + ix;
        const left = ix > 0 ? f[i - 1] : periodic ? f[row + nx - 1] : sign * f[i];
        const right = ix < nx - 1 ? f[i + 1] : periodic ? f[row] : sign * f[i];
        out[i] = (right - left) * half;
      }
    }
  }

  private secondX(f: Float64Array, out: Float64Array, odd: boolean): void {
    const { nx, nz } = this;
    const periodic = this.xBoundary === PERIODIC;
    const sign = this.xBoundary === WALL && odd ? -1 : 1;
    const inverse = 1 / (this.dx * this.dx);
    for (let iz = 0; iz < nz; iz += 1) {
      const row = iz * nx;
      for (let ix = 0; ix < nx; ix += 1) {
        const i = row + ix;
        const left = ix > 0 ? f[i - 1] : periodic ? f[row + nx - 1] : sign * f[i];
        const right = ix < nx - 1 ? f[i + 1] : periodic ? f[row] : sign * f[i];
        out[i] = (right - 2 * f[i] + left) * inverse;
      }
    }
  }

  /** ∂z on the stretched rows (second order); walls at both ends mirror, negated when `odd`. */
  private derivativeZ(f: Float64Array, out: Float64Array, odd: boolean): void {
    const { nx, nz, below, above } = this;
    const sign = odd ? -1 : 1;
    for (let iz = 0; iz < nz; iz += 1) {
      const minus = below[iz];
      const plus = above[iz];
      const sum = minus + plus;
      const wPlus = minus / (plus * sum);
      const wMinus = -plus / (minus * sum);
      const wCentre = (plus - minus) / (plus * minus);
      const row = iz * nx;
      for (let ix = 0; ix < nx; ix += 1) {
        const i = row + ix;
        const down = iz > 0 ? f[i - nx] : sign * f[i];
        const up = iz < nz - 1 ? f[i + nx] : sign * f[i];
        out[i] = wPlus * up + wMinus * down + wCentre * f[i];
      }
    }
  }

  private secondZ(f: Float64Array, out: Float64Array, odd: boolean): void {
    const { nx, nz, below, above } = this;
    const sign = odd ? -1 : 1;
    for (let iz = 0; iz < nz; iz += 1) {
      const minus = below[iz];
      const plus = above[iz];
      const sum = minus + plus;
      const wPlus = 2 / (plus * sum);
      const wMinus = 2 / (minus * sum);
      const row = iz * nx;
      for (let ix = 0; ix < nx; ix += 1) {
        const i = row + ix;
        const down = iz > 0 ? f[i - nx] : sign * f[i];
        const up = iz < nz - 1 ? f[i + nx] : sign * f[i];
        out[i] = wPlus * up + wMinus * down - (wPlus + wMinus) * f[i];
      }
    }
  }
}
