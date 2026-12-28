import type { SeaFields } from './kernels/SeaFields';
import { GRAVITY } from './dispersion';

export type DepthFunction = (x: number, z: number) => number;

/** Along-shore edges: reflecting walls, wrap-around, or zero-gradient open edges. */
export type AlongShoreBoundary = 'wall' | 'periodic' | 'open';

export interface SolverGrid {
  nx: number;
  xMin: number;
  dx: number;
  /** nz + 1 increasing cell-edge positions along z (shoreward), m; spacing may vary. */
  zEdges: ArrayLike<number>;
  xBoundary?: AlongShoreBoundary;
}

export interface SolverOptions {
  gravity?: number;
  /** Manning bottom roughness n, s/m^(1/3). */
  manning?: number;
  /** Depth at or below which a cell carries no momentum, m. */
  dryDepth?: number;
  courant?: number;
  /** Still-water level above datum (tide), m. */
  waterLevel?: number;
  /**
   * Across shore the water's faces are read to third order (`thirdOrder`) in place of the second-order limited slopes, and
   * unlimited where the wave is smooth (where the dispersive terms run, `predictorMask`): the second-order limiter cut the
   * top off a sharp crest a little each step, so a Medium wave held unbroken from 200 m out was 1.10 m high at 100 m out on
   * 1 m cells and 1.73 m on half-metre ones; with this 1.48 m on 1 m cells (canyon-reef, 2026-12-23: a strip 48 m wide,
   * seed 1). Off by default; the straight Canyon map (`?canyonLine=reef`) alone turns it on.
   */
  sharpCrests?: boolean;
  /** The memory the water and the fields carried on it are kept in, for the kernels (`SeaFields`); none: ordinary arrays. */
  fields?: SeaFields;
}

export interface WaterTarget {
  eta: number;
  qx: number;
  qz: number;
}

export interface RelaxationZone {
  /** Per-step blend weight for each cell (index iz * nx + ix): 0 leaves it free, 1 prescribes it. */
  weights: Float64Array;
  target(x: number, z: number, t: number, out: WaterTarget, index: number): void;
  /** Called after the window slides along shore, once the arrays (weights included) have moved. */
  afterShift?(): void;
}

/** Jacobsen et al. (2012) ramp: 0 at the zone's inner edge, 1 at its outer boundary. */
export function relaxationRamp(s: number): number {
  const clamped = Math.min(1, Math.max(0, s));
  return (Math.exp(Math.pow(clamped, 3.5)) - 1) / (Math.E - 1);
}

export function uniformEdges(start: number, end: number, count: number): Float64Array {
  const edges = new Float64Array(count + 1);
  for (let i = 0; i <= count; i += 1) edges[i] = start + ((end - start) * i) / count;
  return edges;
}

/**
 * Cross-shore edges from `offshore` to `shore`: uniform cells of about `fine`
 * shoreward of `fineFrom`, growing by at most `growth` per cell to `coarse`
 * toward `offshore`. The offshore cells are scaled together to fit exactly.
 */
export function stretchedEdges(offshore: number, shore: number, fineFrom: number, fine: number, coarse: number, growth = 1.08): Float64Array {
  const fineCount = Math.max(1, Math.round((shore - fineFrom) / fine));
  const fineSpacing = (shore - fineFrom) / fineCount;
  const span = fineFrom - offshore;
  const spacings: number[] = [];
  let covered = 0;
  let spacing = fineSpacing;
  while (covered < span) {
    spacing = Math.min(coarse, spacing * growth);
    spacings.push(spacing);
    covered += spacing;
  }
  const scale = spacings.length > 0 ? span / covered : 1;
  const edges = new Float64Array(spacings.length + fineCount + 1);
  edges[0] = offshore;
  let z = offshore;
  for (let k = spacings.length - 1; k >= 0; k -= 1) {
    z += spacings[k] * scale;
    edges[spacings.length - k] = z;
  }
  edges[spacings.length] = fineFrom;
  for (let k = 1; k <= fineCount; k += 1) edges[spacings.length + k] = fineFrom + k * fineSpacing;
  edges[edges.length - 1] = shore;
  return edges;
}

/** Along-shore boundary codes. */
export const WALL = 0;
export const PERIODIC = 1;
export const OPEN = 2;

/** How many columns the solver stencils reach across an open along-shore edge. */
export const OPEN_EDGE_REACH = 2;
/** Metres over which an open edge eases the bed to uniform along shore (`levelOpenEdges`), in a window eight times as wide. */
export const OPEN_EDGE_RAMP = 20;

/** A stable step this short, s (about a thousandth of the surf zone's usual), means the water has diverged. */
const COLLAPSED_STEP = 1e-5;
/** Most cells the solver lists one by one between device steps (`waterChangedCells`); past it only their span is kept. */
export const WATER_LIST = 8192;
const EMPTY_CELLS = new Int32Array(0);

/**
 * Equal substeps for `dt` at the CFL limit `stable`, on the CPU or the GPU.
 * Diverged water asks for trillions of them: say so instead of stepping without end.
 */
export function cflSubsteps(dt: number, stable: number): number {
  if (stable < COLLAPSED_STEP) throw new Error(`The water blew up: its stable step is ${stable.toExponential(1)} s`);
  return Math.max(1, Math.ceil(dt / stable));
}

interface Flux {
  mass: number;
  normal: number;
  tangent: number;
  leftCorrection: number;
  rightCorrection: number;
}

/** Monotonized-central limited slope from backward and forward differences. */
function limited(back: number, forward: number): number {
  if (back * forward <= 0) return 0;
  const magnitude = Math.min(Math.abs(0.5 * (back + forward)), 2 * Math.abs(back), 2 * Math.abs(forward));
  return back > 0 ? magnitude : -magnitude;
}

/**
 * Half the third-order (κ = 1/3) slope toward the face on `near`'s side, from the differences to the far and the near
 * neighbour; limited (Koren 1993) unless `free`.
 */
function thirdOrder(far: number, near: number, free: boolean): number {
  const slope = (far + 2 * near) / 3;
  if (free) return 0.5 * slope;
  if (far * near <= 0) return 0;
  const magnitude = 0.5 * Math.min(2 * Math.abs(far), 2 * Math.abs(near), Math.abs(slope));
  return near > 0 ? magnitude : -magnitude;
}

/**
 * HLL flux with the hydrostatic reconstruction of Audusse et al. (2004): both
 * sides are lowered onto the higher bed, and the pressure lost in doing so is
 * returned to each cell as a correction. This keeps a lake at rest exactly at
 * rest over any bed, and dry cells positive.
 */
function interfaceFlux(
  hL: number, etaL: number, uL: number, vL: number,
  hR: number, etaR: number, uR: number, vR: number,
  g: number, out: Flux,
): void {
  const bedStar = Math.max(etaL - hL, etaR - hR);
  const hLs = Math.max(0, etaL - bedStar);
  const hRs = Math.max(0, etaR - bedStar);
  out.leftCorrection = 0.5 * g * (hL * hL - hLs * hLs);
  out.rightCorrection = 0.5 * g * (hR * hR - hRs * hRs);
  if (hLs <= 0 && hRs <= 0) {
    out.mass = 0; out.normal = 0; out.tangent = 0;
    return;
  }
  const cL = Math.sqrt(g * hLs);
  const cR = Math.sqrt(g * hRs);
  let sL: number;
  let sR: number;
  if (hLs <= 0) { sL = uR - 2 * cR; sR = uR + cR; }
  else if (hRs <= 0) { sL = uL - cL; sR = uL + 2 * cL; }
  else { sL = Math.min(uL - cL, uR - cR); sR = Math.max(uL + cL, uR + cR); }
  const massL = hLs * uL;
  const massR = hRs * uR;
  const normalL = massL * uL + 0.5 * g * hLs * hLs;
  const normalR = massR * uR + 0.5 * g * hRs * hRs;
  const tangentL = massL * vL;
  const tangentR = massR * vR;
  if (sL >= 0) { out.mass = massL; out.normal = normalL; out.tangent = tangentL; return; }
  if (sR <= 0) { out.mass = massR; out.normal = normalR; out.tangent = tangentR; return; }
  const inverse = 1 / (sR - sL);
  out.mass = (sR * massL - sL * massR + sL * sR * (hRs - hLs)) * inverse;
  out.normal = (sR * normalL - sL * normalR + sL * sR * (massR - massL)) * inverse;
  out.tangent = (sR * tangentL - sL * tangentR + sL * sR * (hRs * vR - hLs * vL)) * inverse;
}

interface ZoneEntry {
  zone: RelaxationZone;
  firstRow: number;
  lastRow: number;
}

/**
 * Stage 1 surf-zone solver: nonlinear shallow-water equations on a grid that is
 * uniform along shore (x) and may stretch across shore (z). Breaking waves
 * become shock-captured bores; there is no dispersion (see plan §1.7).
 */
export class ShallowWaterSolver {
  readonly nx: number;
  readonly nz: number;
  readonly dx: number;
  readonly xCenters: Float64Array;
  readonly zCenters: Float64Array;
  readonly dz: Float64Array;
  /** Bed elevation b = −depth, m. */
  readonly bed: Float64Array;
  /** `SolverOptions.fields`: the water, and what is carried on it, side by side in one memory for the kernels. */
  readonly fields?: SeaFields;
  /** Total water depth, m. */
  readonly h: Float64Array;
  /** Depth-integrated flow along x and z, m²/s. */
  readonly qx: Float64Array;
  readonly qz: Float64Array;
  time = 0;
  protected readonly gravity: number;
  protected readonly dryDepth: number;
  readonly restLevel: number;
  protected readonly depthAt: DepthFunction;
  protected readonly manning: number;
  protected readonly courant: number;
  /** The water's faces across shore to third order (`SolverOptions.sharpCrests`). */
  readonly sharpCrests: boolean;
  protected readonly xBoundary: number;
  protected readonly zEdges: Float64Array;
  protected readonly zGaps: Float64Array;
  protected readonly u: Float64Array;
  protected readonly w: Float64Array;
  protected readonly eta: Float64Array;
  protected readonly rateH: Float64Array;
  protected readonly rateQx: Float64Array;
  protected readonly rateQz: Float64Array;
  private readonly flux: Flux = { mass: 0, normal: 0, tangent: 0, leftCorrection: 0, rightCorrection: 0 };
  /** MUSCL face states per cell: x faces (west/east) and z faces (south/north). */
  protected readonly xhW: Float64Array;
  protected readonly xhE: Float64Array;
  protected readonly xetaW: Float64Array;
  protected readonly xetaE: Float64Array;
  protected readonly xuW: Float64Array;
  protected readonly xuE: Float64Array;
  protected readonly xwW: Float64Array;
  protected readonly xwE: Float64Array;
  protected readonly zhS: Float64Array;
  protected readonly zhN: Float64Array;
  protected readonly zetaS: Float64Array;
  protected readonly zetaN: Float64Array;
  protected readonly zwS: Float64Array;
  protected readonly zwN: Float64Array;
  protected readonly zuS: Float64Array;
  protected readonly zuN: Float64Array;
  private readonly zones: ZoneEntry[] = [];
  /**
   * Accelerations of qx and qz beyond the shallow-water terms (a dispersive
   * solver's), added to the Hancock predictor's half step of the cells
   * `predictorMask` has on this step; absent in stage 1.
   */
  protected predictorX?: Float64Array;
  protected predictorZ?: Float64Array;
  protected predictorMask?: Float64Array;
  private readonly target: WaterTarget = { eta: 0, qx: 0, qz: 0 };
  /**
   * Which cells' water (h, qx, qz) the CPU has changed since a device last held it (canyon-perf, 2026-10-29): a device
   * step then sends only those (`waterChangedFrom` … `waterChangedTo`, cell indices, none when from > to), or all of the
   * water while `waterChangedAll`. Whatever writes h, qx or qz between device steps says so (`markWater`, or
   * `markAllWater`): a board's push, a lip's launch or landing, an import; the CPU's own step and a window shift mark all.
   */
  waterChangedAll = true;
  waterChangedFrom = Number.POSITIVE_INFINITY;
  waterChangedTo = -1;
  /**
   * The same cells one by one (barrel-gpu, 2026-11-06): each cell marked since a device last held the water, once,
   * in the order first marked (`waterChangedCells`), while `waterChangedAll` is not set. A device sends their runs rather
   * than the span from the first to the last: a jet landing at either end of the window and a board's push between them
   * span thousands of cells. Past WATER_LIST cells, `waterChangedOverflow`: only the span is known.
   */
  waterChangedCount = 0;
  waterChangedOverflow = false;
  private waterList?: Int32Array;
  private waterListed?: Uint8Array;

  constructor(grid: SolverGrid, depthAt: DepthFunction, options: SolverOptions = {}) {
    this.nx = grid.nx;
    this.nz = grid.zEdges.length - 1;
    this.dx = grid.dx;
    this.xBoundary = grid.xBoundary === 'periodic' ? PERIODIC : grid.xBoundary === 'open' ? OPEN : WALL;
    this.depthAt = depthAt;
    this.gravity = options.gravity ?? GRAVITY;
    this.manning = options.manning ?? 0.02;
    this.dryDepth = options.dryDepth ?? 1e-4;
    this.courant = options.courant ?? 0.45;
    this.sharpCrests = options.sharpCrests ?? false;
    this.restLevel = options.waterLevel ?? 0;
    this.zEdges = Float64Array.from(grid.zEdges);
    this.fields = options.fields;
    const row = (length: number) => this.fields?.f64(length) ?? new Float64Array(length);
    this.xCenters = row(this.nx);
    for (let ix = 0; ix < this.nx; ix += 1) this.xCenters[ix] = grid.xMin + (ix + 0.5) * grid.dx;
    this.zCenters = row(this.nz);
    this.dz = row(this.nz);
    for (let iz = 0; iz < this.nz; iz += 1) {
      this.zCenters[iz] = 0.5 * (this.zEdges[iz] + this.zEdges[iz + 1]);
      this.dz[iz] = this.zEdges[iz + 1] - this.zEdges[iz];
    }
    this.zGaps = new Float64Array(this.nz);
    for (let iz = 0; iz < this.nz; iz += 1) {
      this.zGaps[iz] = iz < this.nz - 1 ? this.zCenters[iz + 1] - this.zCenters[iz] : this.dz[iz];
    }
    const size = this.nx * this.nz;
    const make = () => new Float64Array(size);
    this.bed = row(size); this.h = row(size); this.qx = row(size); this.qz = row(size);
    this.u = make(); this.w = make(); this.eta = make();
    this.rateH = make(); this.rateQx = make(); this.rateQz = make();
    this.xhW = make(); this.xhE = make(); this.xetaW = make(); this.xetaE = make();
    this.xuW = make(); this.xuE = make(); this.xwW = make(); this.xwE = make();
    this.zhS = make(); this.zhN = make(); this.zetaS = make(); this.zetaN = make();
    this.zwS = make(); this.zwN = make(); this.zuS = make(); this.zuN = make();
    for (let iz = 0; iz < this.nz; iz += 1) {
      for (let ix = 0; ix < this.nx; ix += 1) {
        const i = iz * this.nx + ix;
        this.bed[i] = -depthAt(this.xCenters[ix], this.zCenters[iz]);
        this.h[i] = Math.max(0, this.restLevel - this.bed[i]);
      }
    }
    this.levelOpenEdges(true);
  }

  surfaceAt(index: number): number {
    return this.h[index] + this.bed[index];
  }

  /** Index of the cell containing (x, z), clamped to the grid. */
  cellIndex(x: number, z: number): number {
    const ix = Math.min(this.nx - 1, Math.max(0, Math.floor((x - this.xCenters[0]) / this.dx + 0.5)));
    let low = 0;
    let high = this.nz;
    while (high - low > 1) {
      const middle = (low + high) >> 1;
      if (this.zEdges[middle] <= z) low = middle;
      else high = middle;
    }
    return low * this.nx + ix;
  }

  /** Bilinear sample of a cell-centred field at (x, z), clamped to the outermost centres. */
  sampleCentered(values: Float64Array, x: number, z: number): number {
    const gx = Math.min(this.nx - 1, Math.max(0, (x - this.xCenters[0]) / this.dx));
    const ix = Math.min(this.nx - 2, Math.floor(gx));
    const tx = gx - ix;
    const iz = this.rowBelow(z);
    const tz = Math.min(1, Math.max(0, (z - this.zCenters[iz]) / (this.zCenters[iz + 1] - this.zCenters[iz])));
    const i = iz * this.nx + ix;
    return (values[i] * (1 - tx) + values[i + 1] * tx) * (1 - tz)
      + (values[i + this.nx] * (1 - tx) + values[i + this.nx + 1] * tx) * tz;
  }

  /** Largest row whose centre is at or below z, clamped to [0, nz − 2]. */
  rowBelow(z: number): number {
    // Who asks mostly asks beside the last place: its row, the one after it or the one before.
    const { zCenters } = this, kept = this.rowKept;
    if (z >= zCenters[kept]) {
      if (z < zCenters[kept + 1]) return kept;
      if (kept < this.nz - 2 && z < zCenters[kept + 2]) return (this.rowKept = kept + 1);
    } else if (kept > 0 && z >= zCenters[kept - 1]) return (this.rowKept = kept - 1);
    let low = 0;
    let high = this.nz - 1;
    while (high - low > 1) {
      const middle = (low + high) >> 1;
      if (this.zCenters[middle] <= z) low = middle;
      else high = middle;
    }
    return (this.rowKept = Math.min(low, this.nz - 2));
  }
  /** The row `rowBelow` last answered. */
  rowKept = 0;

  /** Largest time step the CFL condition allows for the current state, s. */
  maxStableStep(): number {
    let rate = 0;
    const { fields } = this;
    if (fields && this.nx > 1 && fields.hold(this.h, this.qx, this.qz, this.dz)) {
      rate = fields.kernels.max_rate(this.nx, this.nz, this.h.byteOffset, this.qx.byteOffset, this.qz.byteOffset, this.dz.byteOffset, this.dx, this.gravity, this.dryDepth);
      fields.ran.water += 1;
      return rate > 0 ? this.courant / rate : Infinity;
    }
    for (let iz = 0; iz < this.nz; iz += 1) {
      const inverseDz = 1 / this.dz[iz];
      for (let ix = 0; ix < this.nx; ix += 1) {
        const i = iz * this.nx + ix;
        const depth = this.h[i];
        if (depth <= this.dryDepth) continue;
        const c = Math.sqrt(this.gravity * depth);
        rate = Math.max(rate, (Math.abs(this.qx[i] / depth) + c) / this.dx, (Math.abs(this.qz[i] / depth) + c) * inverseDz);
      }
    }
    return rate > 0 ? this.courant / rate : Infinity;
  }

  /** The currents the bodies' pushes replaced since `keepCurrents`, push by push (`beforePush`); undefined: nobody keeps them. */
  private replaced?: { cells: number[]; qx: number[]; qz: number[] };

  /** From here on each push notes the current it replaces, for `withKeptCurrents`. */
  keepCurrents(): void {
    const kept = (this.replaced ??= { cells: [], qx: [], qz: [] });
    kept.cells.length = kept.qx.length = kept.qz.length = 0;
  }

  /**
   * `?waterAhead=one`: the bodies' pushes since the next water set out for the card without them, push by push. This water holds them already; the
   * next has them added when it comes in (`addLatePushes`). `marks`: the cells marked changed meanwhile, one for each push if nothing else wrote.
   */
  private late?: { cells: number[]; qx: number[]; qz: number[]; marks: number };

  /** The next water sets out now: from here on each push is noted for it. */
  notePushes(): void {
    const late = (this.late ??= { cells: [], qx: [], qz: [], marks: 0 });
    late.cells.length = late.qx.length = late.qz.length = late.marks = 0;
  }

  /** Whether the pushes noted are all that changed this water since `notePushes`: then the next water lacks nothing else. */
  get onlyPushed(): boolean {
    return this.late !== undefined && !this.waterChangedAll && this.late.marks === this.late.cells.length;
  }

  /**
   * The water that set out before the pushes is in: it gets them now, each whole and once, so the card has them for the step after. What a body
   * pushed in a cell that has run dry meanwhile stays with the sand, as the solver itself drops a dry cell's current.
   */
  addLatePushes(): void {
    const { late, h, qx, qz, dryDepth } = this;
    this.late = undefined;
    if (!late) return;
    for (let n = 0; n < late.cells.length; n += 1) {
      const cell = late.cells[n];
      if (!(h[cell] > dryDepth)) continue;
      qx[cell] += late.qx[n];
      qz[cell] += late.qz[n];
      this.markWater(cell);
    }
  }

  /** The next step starts from this water itself, which holds the pushes: none is owed any more. */
  forgetLatePushes(): void {
    this.late = undefined;
  }

  /** A body is about to push cell `cell`'s water, changing its current by (dqx, dqz): both are noted while somebody keeps them. */
  beforePush(cell: number, dqx: number, dqz: number): void {
    const { late } = this;
    if (late) {
      late.cells.push(cell);
      late.qx.push(dqx);
      late.qz.push(dqz);
    }
    const kept = this.replaced;
    if (!kept) return;
    kept.cells.push(cell);
    kept.qx.push(this.qx[cell]);
    kept.qz.push(this.qz[cell]);
  }

  /** Runs `read` on the currents as they stood at `keepCurrents`, then puts the pushed ones back, bit for bit, and keeps no more. */
  withKeptCurrents(read: () => void): void {
    const kept = this.replaced;
    this.replaced = undefined;
    if (!kept) {
      read();
      return;
    }
    const { cells, qx, qz } = kept;
    const swap = (n: number) => {
      const i = cells[n];
      const x = this.qx[i];
      const z = this.qz[i];
      this.qx[i] = qx[n];
      this.qz[i] = qz[n];
      qx[n] = x;
      qz[n] = z;
    };
    for (let n = cells.length - 1; n >= 0; n -= 1) swap(n);
    try {
      read();
    } finally {
      for (let n = 0; n < cells.length; n += 1) swap(n);
    }
  }

  /** Cell `cell`'s water (h, qx or qz) was changed on the CPU (`waterChangedAll`). */
  markWater(cell: number): void {
    if (this.late) this.late.marks += 1;
    if (cell < this.waterChangedFrom) this.waterChangedFrom = cell;
    if (cell > this.waterChangedTo) this.waterChangedTo = cell;
    // While all of it is marked a device sends it all: the cells need no list.
    if (this.waterChangedAll || this.waterChangedOverflow) return;
    const listed = (this.waterListed ??= new Uint8Array(this.nx * this.nz));
    if (listed[cell]) return;
    listed[cell] = 1;
    if (this.waterChangedCount < WATER_LIST) (this.waterList ??= new Int32Array(WATER_LIST))[this.waterChangedCount++] = cell;
    else this.waterChangedOverflow = true;
  }

  /** The cells marked one by one since a device last held the water (`waterChangedCount` of them; a view, not a copy). */
  get waterChangedCells(): Int32Array {
    return (this.waterList ?? EMPTY_CELLS).subarray(0, this.waterChangedCount);
  }

  /** The CPU changed water anywhere (`waterChangedAll`). */
  markAllWater(): void {
    this.waterChangedAll = true;
  }

  /** A device now holds exactly this water, every cell (`waterChangedAll`). */
  waterHeld(): void {
    this.waterChangedAll = false;
    this.waterChangedFrom = Number.POSITIVE_INFINITY;
    this.waterChangedTo = -1;
    const listed = this.waterListed;
    if (listed) {
      if (this.waterChangedOverflow) listed.fill(0);
      else for (let k = 0; k < this.waterChangedCount; k += 1) listed[this.waterList![k]] = 0;
    }
    this.waterChangedCount = 0;
    this.waterChangedOverflow = false;
  }

  /** Advance by dt seconds, sub-stepping as the CFL condition requires. */
  step(dt: number): void {
    if (!(dt > 0) || !Number.isFinite(dt)) return;
    this.markAllWater();
    const substeps = cflSubsteps(dt, this.maxStableStep());
    const sub = dt / substeps;
    for (let s = 0; s < substeps; s += 1) {
      this.advance(sub);
      this.time += sub;
      this.relax();
    }
  }

  totalVolume(): number {
    let volume = 0;
    for (let iz = 0; iz < this.nz; iz += 1) {
      for (let ix = 0; ix < this.nx; ix += 1) volume += this.h[iz * this.nx + ix] * this.dx * this.dz[iz];
    }
    return volume;
  }

  /** Kinetic plus potential energy relative to datum, per unit density, m⁵/s². */
  totalEnergy(): number {
    let energy = 0;
    for (let iz = 0; iz < this.nz; iz += 1) {
      for (let ix = 0; ix < this.nx; ix += 1) {
        const i = iz * this.nx + ix;
        const depth = this.h[i];
        const surface = depth + this.bed[i];
        const kinetic = depth > this.dryDepth ? (0.5 * (this.qx[i] ** 2 + this.qz[i] ** 2)) / depth : 0;
        energy += (kinetic + 0.5 * this.gravity * (surface * surface - this.bed[i] * this.bed[i])) * this.dx * this.dz[iz];
      }
    }
    return energy;
  }

  /** How fast the surface rises in each cell over the latest step, η_t = −∇·q, m/s. */
  get surfaceRiseRate(): Float64Array {
    return this.rateH;
  }

  /** Whether the along-shore edges wrap onto each other. */
  get periodicAlongShore(): boolean {
    return this.xBoundary === PERIODIC;
  }

  /** Whether the along-shore edges are open: water leaves the window through them. */
  get openAlongShore(): boolean {
    return this.xBoundary === OPEN;
  }

  /**
   * Whether along-shore position x lies past an open edge: what comes down there has left the window, and nothing
   * of it belongs in the edge column the grid's lookups clamp it to.
   */
  beyondOpenEdge(x: number): boolean {
    return this.openAlongShore && (x < this.xCenters[0] - this.dx / 2 || x > this.xCenters[this.nx - 1] + this.dx / 2);
  }

  /** The relaxation zones, in the order they blend. */
  get relaxationZones(): readonly RelaxationZone[] {
    return this.zones.map((entry) => entry.zone);
  }

  addRelaxationZone(zone: RelaxationZone): void {
    let firstRow = this.nz;
    let lastRow = -1;
    for (let iz = 0; iz < this.nz; iz += 1) {
      for (let ix = 0; ix < this.nx; ix += 1) {
        if (zone.weights[iz * this.nx + ix] <= 0) continue;
        firstRow = Math.min(firstRow, iz);
        lastRow = Math.max(lastRow, iz);
      }
    }
    this.zones.push({ zone, firstRow, lastRow });
  }

  /** Weights for a zone spanning z from `inner` (weight 0) to `outer` (weight 1). */
  zoneWeightsAlongZ(inner: number, outer: number): Float64Array {
    const weights = new Float64Array(this.nx * this.nz);
    for (let iz = 0; iz < this.nz; iz += 1) {
      const s = (this.zCenters[iz] - inner) / (outer - inner);
      if (s <= 0) continue;
      weights.fill(relaxationRamp(s), iz * this.nx, (iz + 1) * this.nx);
    }
    return weights;
  }

  /**
   * Move the window `columns` cells along shore (+x when positive) over the
   * fixed spot seabed. Overlapping water is kept exactly. New columns sample the
   * seabed and extend the old edge's surface and velocity, or rest at the still
   * level where the edge was dry. Relaxation weights move with their cells.
   */
  shiftAlongShore(columns: number): void {
    const shift = Math.trunc(columns);
    if (shift === 0) return;
    this.markAllWater();
    const { nx, nz } = this;
    if (Math.abs(shift) >= nx) throw new RangeError(`Cannot shift ${shift} columns in a ${nx}-column window`);
    // The edges move: their columns get the spot's seabed back before they slide inside.
    this.levelOpenEdges(false);
    for (let ix = 0; ix < nx; ix += 1) this.xCenters[ix] += shift * this.dx;
    const arrays = [this.bed, this.h, this.qx, this.qz, ...this.zones.map((entry) => entry.zone.weights)];
    for (let iz = 0; iz < nz; iz += 1) {
      const row = iz * nx;
      const oldEdge = shift > 0 ? row + nx - 1 : row;
      const edgeWet = this.h[oldEdge] > this.dryDepth;
      const edgeSurface = edgeWet ? this.h[oldEdge] + this.bed[oldEdge] : this.restLevel;
      const edgeU = edgeWet ? this.qx[oldEdge] / this.h[oldEdge] : 0;
      const edgeW = edgeWet ? this.qz[oldEdge] / this.h[oldEdge] : 0;
      for (const values of arrays) {
        if (shift > 0) values.copyWithin(row, row + shift, row + nx);
        else values.copyWithin(row - shift, row, row + nx + shift);
      }
      const keptEdge = shift > 0 ? row + nx - 1 - shift : row - shift;
      const start = shift > 0 ? nx - shift : 0;
      const end = shift > 0 ? nx : -shift;
      for (let ix = start; ix < end; ix += 1) {
        const i = row + ix;
        this.bed[i] = -this.depthAt(this.xCenters[ix], this.zCenters[iz]);
        const depth = Math.max(0, edgeSurface - this.bed[i]);
        const wet = depth > this.dryDepth;
        this.h[i] = depth;
        this.qx[i] = wet ? depth * edgeU : 0;
        this.qz[i] = wet ? depth * edgeW : 0;
        for (const entry of this.zones) entry.zone.weights[i] = entry.zone.weights[keptEdge];
      }
    }
    this.levelOpenEdges(true);
    // After the levelling, so the side feed's strips see the bed the solver steps.
    for (const entry of this.zones) entry.zone.afterShift?.();
  }

  /**
   * An open edge copies its neighbours, so over a bed sloping across it the copy stands on the wrong bed: the
   * Reef's Big swell ran away where the window's edge cut its ledge (Part B), as the Canyon's once did across
   * its wall. Levelling only the columns the stencils reach left a kink where the slope resumed, and the Reef's
   * biggest seas drained that corner until a thin cell ran away there. So in a window wide enough (the game's) the
   * bed eases over `OPEN_EDGE_RAMP` metres (smootherstep, continuous in slope and curvature) from the spot's own to
   * its profile that far in, uniform along shore where the stencils copy the edge (`level`); a smaller window levels
   * just the copied columns. Not `level`, it takes the spot's again. The surface stays where it was, at the still
   * level where dry.
   */
  private levelOpenEdges(level: boolean): void {
    const { nx, nz, bed, h, qx, qz } = this;
    if (this.xBoundary !== OPEN || nx <= 2 * OPEN_EDGE_REACH) return;
    // A ramp squeezed into a small window bends the bed harder than the kink: there the copied columns level as before.
    const columns = Math.round(OPEN_EDGE_RAMP / this.dx);
    const ramp = columns > OPEN_EDGE_REACH && 8 * columns <= nx ? columns : OPEN_EDGE_REACH;
    for (let iz = 0; iz < nz; iz += 1) {
      const row = iz * nx;
      const z = this.zCenters[iz];
      for (let k = 0; k < ramp; k += 1) {
        const s = ramp > OPEN_EDGE_REACH ? Math.min(1, Math.max(0, (k - OPEN_EDGE_REACH) / (ramp - OPEN_EDGE_REACH))) : 0;
        const own = s * s * s * (s * (6 * s - 15) + 10);
        for (const [ix, inner] of [[k, ramp], [nx - 1 - k, nx - 1 - ramp]]) {
          const i = row + ix;
          const wet = h[i] > this.dryDepth;
          const surface = wet ? h[i] + bed[i] : this.restLevel;
          const spot = -this.depthAt(this.xCenters[ix], z);
          bed[i] = level ? own * spot + (1 - own) * -this.depthAt(this.xCenters[inner], z) : spot;
          const depth = Math.max(0, surface - bed[i]);
          const scale = wet ? depth / h[i] : 0;
          h[i] = depth;
          qx[i] *= scale;
          qz[i] *= scale;
        }
      }
    }
  }

  /** Blend relaxation zones toward their prescribed water after each sub-step. */
  private relax(): void {
    for (const { zone, firstRow, lastRow } of this.zones) {
      for (let iz = firstRow; iz <= lastRow; iz += 1) {
        for (let ix = 0; ix < this.nx; ix += 1) {
          const i = iz * this.nx + ix;
          const weight = zone.weights[i];
          if (weight <= 0) continue;
          zone.target(this.xCenters[ix], this.zCenters[iz], this.time, this.target, i);
          const targetDepth = Math.max(0, this.target.eta - this.bed[i]);
          this.h[i] += weight * (targetDepth - this.h[i]);
          const wet = this.h[i] > this.dryDepth;
          this.qx[i] = wet ? this.qx[i] + weight * (this.target.qx - this.qx[i]) : 0;
          this.qz[i] = wet ? this.qz[i] + weight * (this.target.qz - this.qz[i]) : 0;
        }
      }
    }
  }

  /**
   * MUSCL-Hancock step: reconstruct faces once, advance them half a step with
   * each cell's own face fluxes (the Hancock predictor), then take one full
   * conservative step with Riemann fluxes of the predicted faces. One flux
   * evaluation per step instead of SSP-RK2's two.
   */
  protected advance(dt: number): void {
    const { h, qx, qz, rateH, rateQx, rateQz } = this;
    this.computeRates(dt);
    for (let i = 0; i < h.length; i += 1) {
      h[i] = Math.max(0, h[i] + dt * rateH[i]);
      const wet = h[i] > this.dryDepth;
      qx[i] = wet ? qx[i] + dt * rateQx[i] : 0;
      qz[i] = wet ? qz[i] + dt * rateQz[i] : 0;
    }
    this.applyFriction(dt);
  }

  /** The Hancock predictor's faces, then the conservative rates of h, qx and qz over a step of `dt`. */
  protected computeRates(dt: number): void {
    this.predictFaces(0.5 * dt);
    this.rateH.fill(0);
    this.rateQx.fill(0);
    this.rateQz.fill(0);
    this.fluxAlongX();
    this.fluxAlongZ();
  }

  /** Semi-implicit Manning bottom friction over `dt`. */
  protected applyFriction(dt: number): void {
    const { h, qx, qz } = this;
    if (this.manning > 0) {
      const factor = dt * this.gravity * this.manning * this.manning;
      for (let i = 0; i < h.length; i += 1) {
        const depth = h[i];
        if (depth <= this.dryDepth) continue;
        const speed = Math.sqrt(qx[i] * qx[i] + qz[i] * qz[i]) / depth;
        // Semi-implicit Manning friction; depth^(4/3) = depth · ∛depth.
        const damping = 1 + (factor * speed) / (depth * Math.cbrt(depth));
        qx[i] /= damping;
        qz[i] /= damping;
      }
    }
  }

  /**
   * MC-limited faces of every cell along x and z (walls mirror, open edges extend
   * the cell; across shore to third order with `sharpCrests`), advanced half a step by the Hancock predictor in the same pass:
   * each cell's own face fluxes and the corrector's bed-slope source, so a lake
   * at rest predicts no change.
   */
  protected predictFaces(half: number): void {
    const { nx, nz, h, qx, qz, bed, u, w, eta, dz, zGaps, dryDepth, gravity: g, predictorX, predictorZ, predictorMask } = this;
    const { xhW, xhE, xetaW, xetaE, xuW, xuE, xwW, xwE, zhS, zhN, zetaS, zetaN, zwS, zwN, zuS, zuN } = this;
    for (let i = 0; i < h.length; i += 1) {
      const wet = h[i] > dryDepth;
      u[i] = wet ? qx[i] / h[i] : 0;
      w[i] = wet ? qz[i] / h[i] : 0;
      eta[i] = h[i] + bed[i];
    }
    const periodic = this.xBoundary === PERIODIC;
    const wallX = this.xBoundary === WALL;
    const invDx = 1 / this.dx;
    const { sharpCrests } = this;
    for (let iz = 0; iz < nz; iz += 1) {
      const row = iz * nx;
      const hasBelow = iz > 0;
      const hasAbove = iz < nz - 1;
      const backScale = hasBelow ? dz[iz] / zGaps[iz - 1] : 1;
      const forwardScale = hasAbove ? dz[iz] / zGaps[iz] : 1;
      const invDz = 1 / dz[iz];
      for (let ix = 0; ix < nx; ix += 1) {
        const i = row + ix;
        const hasLeft = ix > 0 || periodic;
        const hasRight = ix < nx - 1 || periodic;
        const left = ix > 0 ? i - 1 : row + nx - 1;
        const right = ix < nx - 1 ? i + 1 : row;
        const below = i - nx;
        const above = i + nx;
        const hi = h[i];
        const hL = hasLeft ? h[left] : hi;
        const hR = hasRight ? h[right] : hi;
        const hB = hasBelow ? h[below] : hi;
        const hA = hasAbove ? h[above] : hi;
        const ei = eta[i];
        if (hi <= 0 && hL <= 0 && hR <= 0 && hB <= 0 && hA <= 0) {
          xhW[i] = 0; xhE[i] = 0; xetaW[i] = ei; xetaE[i] = ei; xuW[i] = 0; xuE[i] = 0; xwW[i] = 0; xwE[i] = 0;
          zhS[i] = 0; zhN[i] = 0; zetaS[i] = ei; zetaN[i] = ei; zwS[i] = 0; zwN[i] = 0; zuS[i] = 0; zuN[i] = 0;
          continue;
        }
        const ui = u[i];
        const wi = w[i];
        // Along x: normal velocity u, tangential w.
        const shx = 0.5 * limited(hi - hL, hR - hi);
        const sex = 0.5 * limited(ei - (hasLeft ? eta[left] : ei), (hasRight ? eta[right] : ei) - ei);
        const sux = 0.5 * limited(ui - (hasLeft ? u[left] : wallX ? -ui : ui), (hasRight ? u[right] : wallX ? -ui : ui) - ui);
        const swx = 0.5 * limited(wi - (hasLeft ? w[left] : wi), (hasRight ? w[right] : wi) - wi);
        // Along z: normal velocity w, tangential u; walls at both ends.
        const shz = 0.5 * limited((hi - hB) * backScale, (hA - hi) * forwardScale);
        const sez = 0.5 * limited((ei - (hasBelow ? eta[below] : ei)) * backScale, ((hasAbove ? eta[above] : ei) - ei) * forwardScale);
        const swz = 0.5 * limited((wi - (hasBelow ? w[below] : -wi)) * backScale, ((hasAbove ? w[above] : -wi) - wi) * forwardScale);
        const suz = 0.5 * limited((ui - (hasBelow ? u[below] : ui)) * backScale, ((hasAbove ? u[above] : ui) - ui) * forwardScale);
        // Across shore, the half slopes toward the south and the north face: one limited slope for both, or each its own (`sharpCrests`).
        let shS = shz; let shN = shz; let seS = sez; let seN = sez; let swS = swz; let swN = swz;
        if (sharpCrests) {
          const free = predictorMask !== undefined && predictorMask[i] > 0;
          const hBack = (hi - hB) * backScale; const hForward = (hA - hi) * forwardScale;
          const eBack = (ei - (hasBelow ? eta[below] : ei)) * backScale; const eForward = ((hasAbove ? eta[above] : ei) - ei) * forwardScale;
          const wBack = (wi - (hasBelow ? w[below] : -wi)) * backScale; const wForward = ((hasAbove ? w[above] : -wi) - wi) * forwardScale;
          shS = thirdOrder(hForward, hBack, free); shN = thirdOrder(hBack, hForward, free);
          seS = thirdOrder(eForward, eBack, free); seN = thirdOrder(eBack, eForward, free);
          swS = thirdOrder(wForward, wBack, free); swN = thirdOrder(wBack, wForward, free);
        }
        const westRaw = hi - shx;
        const eastRaw = hi + shx;
        const southRaw = hi - shS;
        const northRaw = hi + shN;
        const hW = westRaw > 0 ? westRaw : 0;
        const hE = eastRaw > 0 ? eastRaw : 0;
        const hS = southRaw > 0 ? southRaw : 0;
        const hN = northRaw > 0 ? northRaw : 0;
        const uW = ui - sux; const uE = ui + sux; const vW = wi - swx; const vE = wi + swx;
        const wS = wi - swS; const wN = wi + swN; const tS = ui - suz; const tN = ui + suz;
        const etaW = ei - sex; const etaE = ei + sex; const etaS = ei - seS; const etaN = ei + seN;
        // Hancock predictor.
        const massX = hE * uE - hW * uW;
        const massZ = hN * wN - hS * wS;
        const pressureX = hE * uE * uE + 0.5 * g * hE * hE - hW * uW * uW - 0.5 * g * hW * hW
          - g * 0.5 * (hW + hE) * ((etaW - hW) - (etaE - hE));
        const pressureZ = hN * wN * wN + 0.5 * g * hN * hN - hS * wS * wS - 0.5 * g * hS * hS
          - g * 0.5 * (hS + hN) * ((etaS - hS) - (etaN - hN));
        const shearX = hE * uE * vE - hW * uW * vW;
        const shearZ = hN * wN * tN - hS * wS * tS;
        const dH = -half * (massX * invDx + massZ * invDz);
        let dQx = -half * (pressureX * invDx + shearZ * invDz);
        let dQz = -half * (shearX * invDx + pressureZ * invDz);
        // The step before's acceleration, only where the cell still disperses: one just switched to shallow water keeps none.
        if (predictorX && predictorZ && predictorMask && predictorMask[i] > 0) {
          dQx += half * predictorX[i];
          dQz += half * predictorZ[i];
        }
        let depth = hW + dH;
        if (depth > dryDepth) { const inverse = 1 / depth; xuW[i] = (hW * uW + dQx) * inverse; xwW[i] = (hW * vW + dQz) * inverse; }
        else { depth = depth > 0 ? depth : 0; xuW[i] = 0; xwW[i] = 0; }
        xetaW[i] = etaW + depth - hW; xhW[i] = depth;
        depth = hE + dH;
        if (depth > dryDepth) { const inverse = 1 / depth; xuE[i] = (hE * uE + dQx) * inverse; xwE[i] = (hE * vE + dQz) * inverse; }
        else { depth = depth > 0 ? depth : 0; xuE[i] = 0; xwE[i] = 0; }
        xetaE[i] = etaE + depth - hE; xhE[i] = depth;
        depth = hS + dH;
        if (depth > dryDepth) { const inverse = 1 / depth; zwS[i] = (hS * wS + dQz) * inverse; zuS[i] = (hS * tS + dQx) * inverse; }
        else { depth = depth > 0 ? depth : 0; zwS[i] = 0; zuS[i] = 0; }
        zetaS[i] = etaS + depth - hS; zhS[i] = depth;
        depth = hN + dH;
        if (depth > dryDepth) { const inverse = 1 / depth; zwN[i] = (hN * wN + dQz) * inverse; zuN[i] = (hN * tN + dQx) * inverse; }
        else { depth = depth > 0 ? depth : 0; zwN[i] = 0; zuN[i] = 0; }
        zetaN[i] = etaN + depth - hN; zhN[i] = depth;
      }
    }
  }

  /** Riemann fluxes and well-balanced sources across x faces, row by row. */
  protected fluxAlongX(): void {
    const { nx, nz, rateH, rateQx, rateQz, flux, gravity: g } = this;
    const { xhW, xhE, xetaW, xetaE, xuW, xuE, xwW, xwE } = this;
    const periodic = this.xBoundary === PERIODIC;
    const wall = this.xBoundary === WALL;
    const invDx = 1 / this.dx;
    const interfaces = periodic ? nx : nx - 1;
    for (let iz = 0; iz < nz; iz += 1) {
      const row = iz * nx;
      for (let ix = 0; ix < interfaces; ix += 1) {
        const left = row + ix;
        const right = ix + 1 < nx ? left + 1 : row;
        if (xhE[left] <= 0 && xhW[right] <= 0) continue;
        interfaceFlux(xhE[left], xetaE[left], xuE[left], xwE[left], xhW[right], xetaW[right], xuW[right], xwW[right], g, flux);
        rateH[left] -= flux.mass * invDx;
        rateQx[left] -= (flux.normal + flux.leftCorrection) * invDx;
        rateQz[left] -= flux.tangent * invDx;
        rateH[right] += flux.mass * invDx;
        rateQx[right] += (flux.normal + flux.rightCorrection) * invDx;
        rateQz[right] += flux.tangent * invDx;
      }
      if (!periodic) {
        const first = row;
        if (xhW[first] > 0) {
          interfaceFlux(xhW[first], xetaW[first], wall ? -xuW[first] : xuW[first], xwW[first],
            xhW[first], xetaW[first], xuW[first], xwW[first], g, flux);
          rateH[first] += flux.mass * invDx;
          rateQx[first] += (flux.normal + flux.rightCorrection) * invDx;
          rateQz[first] += flux.tangent * invDx;
        }
        const last = row + nx - 1;
        if (xhE[last] > 0) {
          interfaceFlux(xhE[last], xetaE[last], xuE[last], xwE[last],
            xhE[last], xetaE[last], wall ? -xuE[last] : xuE[last], xwE[last], g, flux);
          rateH[last] -= flux.mass * invDx;
          rateQx[last] -= (flux.normal + flux.leftCorrection) * invDx;
          rateQz[last] -= flux.tangent * invDx;
        }
      }
      for (let ix = 0; ix < nx; ix += 1) {
        const i = row + ix;
        const depthSum = xhW[i] + xhE[i];
        if (depthSum <= 0) continue;
        rateQx[i] += g * 0.5 * depthSum * ((xetaW[i] - xhW[i]) - (xetaE[i] - xhE[i])) * invDx;
      }
    }
  }

  /** Riemann fluxes and well-balanced sources across z faces, with walls at both cross-shore ends. */
  protected fluxAlongZ(): void {
    const { nx, nz, dz, rateH, rateQx, rateQz, flux, gravity: g } = this;
    const { zhS, zhN, zetaS, zetaN, zwS, zwN, zuS, zuN } = this;
    for (let iz = 0; iz < nz - 1; iz += 1) {
      const invLower = 1 / dz[iz];
      const invUpper = 1 / dz[iz + 1];
      const row = iz * nx;
      for (let ix = 0; ix < nx; ix += 1) {
        const lower = row + ix;
        const upper = lower + nx;
        if (zhN[lower] <= 0 && zhS[upper] <= 0) continue;
        interfaceFlux(zhN[lower], zetaN[lower], zwN[lower], zuN[lower], zhS[upper], zetaS[upper], zwS[upper], zuS[upper], g, flux);
        rateH[lower] -= flux.mass * invLower;
        rateQz[lower] -= (flux.normal + flux.leftCorrection) * invLower;
        rateQx[lower] -= flux.tangent * invLower;
        rateH[upper] += flux.mass * invUpper;
        rateQz[upper] += (flux.normal + flux.rightCorrection) * invUpper;
        rateQx[upper] += flux.tangent * invUpper;
      }
    }
    const invFirst = 1 / dz[0];
    const invLast = 1 / dz[nz - 1];
    const lastRow = (nz - 1) * nx;
    for (let ix = 0; ix < nx; ix += 1) {
      const south = ix;
      if (zhS[south] > 0) {
        interfaceFlux(zhS[south], zetaS[south], -zwS[south], zuS[south], zhS[south], zetaS[south], zwS[south], zuS[south], g, flux);
        rateH[south] += flux.mass * invFirst;
        rateQz[south] += (flux.normal + flux.rightCorrection) * invFirst;
        rateQx[south] += flux.tangent * invFirst;
      }
      const north = lastRow + ix;
      if (zhN[north] > 0) {
        interfaceFlux(zhN[north], zetaN[north], zwN[north], zuN[north], zhN[north], zetaN[north], -zwN[north], zuN[north], g, flux);
        rateH[north] -= flux.mass * invLast;
        rateQz[north] -= (flux.normal + flux.leftCorrection) * invLast;
        rateQx[north] -= flux.tangent * invLast;
      }
    }
    for (let iz = 0; iz < nz; iz += 1) {
      const inverse = 1 / dz[iz];
      const row = iz * nx;
      for (let ix = 0; ix < nx; ix += 1) {
        const i = row + ix;
        const depthSum = zhS[i] + zhN[i];
        if (depthSum <= 0) continue;
        rateQz[i] += g * 0.5 * depthSum * ((zetaS[i] - zhS[i]) - (zetaN[i] - zhN[i])) * inverse;
      }
    }
  }
}
