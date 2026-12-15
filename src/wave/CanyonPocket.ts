import { catmullRomWeights } from '../physics/PhysicalSurfWater';
import type { ShallowWaterSolver } from './ShallowWaterSolver';
import type { SpillingFront } from './SpillingFront';
import type { SpillingRoller } from './SpillingRoller';
import type { RenderGrid } from './SurfZoneSimulation';

const smooth = (t: number) => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
const limit = (v: number, bound: number) => Math.min(bound, Math.max(-bound, v));
const WIDTH = 28;
const BACK = 12;
const RATE = 1.15; // maximum change in local exposure per second

interface Run {
  id: number;
  group: number;
  way: number;
  start: number;
  front: number;
  target: number;
  z: number;
  seen: number;
  lanes: Map<number, number>;
  fragments: Set<number>;
  sections: Map<number, PocketReading>;
}

/** A read-only position on an active arm. World metres, slope in degrees. */
export interface PocketReading {
  wave: number;
  group: number;
  frontX: number;
  pocketX: number;
  ahead: number;
  crestZ: number;
  strength: number;
  slope: number;
}

/**
 * Post-process only the upper part of a breaking swell. Translate a level on
 * both sides of the crest by the same amount, stretching the back as the face
 * shrinks. The solver and its boundary conditions always keep the raw sea.
 * Coordinates here are the one-metre render nodes, shared by board and eye.
 */
export class CanyonPocket {
  private readonly runs: Run[] = [];
  private readonly offset: Float64Array;
  private readonly source: Float64Array;
  private readonly foam: Float32Array;
  private readonly forward: Float64Array;
  private readonly exposure: Float64Array;
  private previous: Float64Array;
  private current: Float64Array;
  private readonly active: number[] = [];
  private readonly raw = new Float64Array(WIDTH);
  private readonly mapped = new Float64Array(WIDTH);
  private readonly moved = new Float64Array(WIDTH);
  private dt = 0;

  constructor(private readonly grid: RenderGrid) {
    const n = grid.nx * grid.nz;
    this.offset = new Float64Array(n);
    this.source = new Float64Array(n);
    this.foam = new Float32Array(n);
    this.forward = new Float64Array(n);
    this.exposure = new Float64Array(n);
    this.previous = new Float64Array(n).fill(NaN);
    this.current = new Float64Array(n).fill(NaN);
  }

  reset(): void {
    this.runs.length = 0;
    this.clear();
    this.previous.fill(NaN);
    this.current.fill(NaN);
  }

  private clear(): void {
    for (const i of this.active) this.offset[i] = this.forward[i] = this.exposure[i] = this.source[i] = 0;
    this.active.length = 0;
    for (const run of this.runs) run.sections.clear();
  }

  update(solver: ShallowWaterSolver, front: SpillingFront, roller: SpillingRoller | undefined, dt: number): void {
    this.clear();
    this.dt = dt;
    const time = solver.time;
    const old = this.previous;
    this.previous = this.current;
    this.current = old;
    this.current.fill(NaN);
    // One run per crest and arm. Adjacent fragments can take over without
    // resetting the clock or dragging the pocket back to an older onset.
    for (const wave of front.waves) {
      if ((wave.group !== 1 && wave.group !== 4) || !Number.isFinite(wave.frontX)) continue;
      const way = wave.direction;
      const ix = solver.cellIndex(wave.frontX, solver.zCenters[0]) % solver.nx;
      let z = NaN;
      for (let j = 0; j < 10 && !Number.isFinite(z); j++) z = wave.crest[ix - way * j];
      if (!(z < -18 && z > -220)) continue;
      let run = this.runs.find(a => a.group === wave.group && Math.abs(a.z - z) < 7 &&
        (a.id === wave.id || Math.abs(a.target - wave.frontX) < 14));
      if (!run) {
        run = { id: wave.id, group: wave.group, way, start: time, seen: time, z,
          front: wave.frontX, target: wave.frontX, lanes: new Map(), fragments: new Set(), sections: new Map() };
        this.runs.push(run);
      }
      run.fragments.add(wave.id);
      if ((wave.frontX - run.target) * way >= -0.5) {
        run.target = wave.frontX;
        run.seen = time;
        run.z += limit(z - run.z, 10 * dt);
      }
    }
    for (let k = this.runs.length - 1; k >= 0; k--) {
      const a = this.runs[k];
      const missed = time - a.seen;
      if (missed > 1.5) { this.runs.splice(k, 1); continue; }
      if (missed > 0) a.z += 5 * dt;
      a.front += limit(a.target - a.front, 8.8 * dt);
      const arm = a.group === 1 ? -112 : 121;
      const ramp = smooth((time - a.start) / 1.4) * smooth(((a.front - arm) * a.way - 4) / 7)
        * smooth((a.z + 220) / 15) * smooth((-a.z - 18) / 18) * (1 - smooth((missed - 0.1) / 1.1));
      for (let x = Math.floor(a.front) - 13; x <= a.front + 13; x++) {
        if (!a.lanes.has(x)) a.lanes.set(x, 0);
      }
      for (const [x, last] of a.lanes) {
        const d = (x - a.front) * a.way;
        const want = ramp * smooth((d + 6) / 7) * (1 - smooth((d - 3) / 9))
          * smooth(((x - arm) * a.way - 11) / 4);
        const strength = last + limit(want - last, RATE * dt);
        if (strength <= 0) { a.lanes.delete(x); continue; }
        a.lanes.set(x, strength);
        this.section(solver, roller, a, x, strength);
      }
    }
  }

  private section(s: ShallowWaterSolver, roller: SpillingRoller | undefined, a: Run, x: number, strength: number): void {
    const { grid, raw, mapped, moved } = this;
    const c = Math.round(x - grid.xMin);
    const start = Math.round(a.z - grid.zMin) - BACK;
    if (c < 1 || c >= grid.nx - 1 || start < 0 || start + WIDTH >= grid.nz) return;
    const z0 = grid.zMin + start;
    const base = start * grid.nx + c;
    let peak = BACK;
    for (let j = 0; j < WIDTH; j++) {
      const z = z0 + j;
      raw[j] = s.sampleCentered(s.h, x, z) + s.sampleCentered(s.bed, x, z);
      if (Math.abs(j - BACK) <= 5 && raw[j] > raw[peak]) peak = j;
    }
    // A metre of forward displacement per metre of elevation subtracts
    // one from the inverse face gradient. Leave room for cubic interpolation.
    let slope = 0;
    for (let j = peak; j < peak + 7; j++) slope = Math.max(slope, raw[j] - raw[j + 1]);
    const lean = strength * Math.max(0, Math.min(3.0, 1 / Math.max(0.1, slope) - 1.06));
    const level = s.restLevel - 0.32;
    const centre = a.z - z0;
    const second = 2 * raw[peak] - raw[peak - 1] - raw[peak + 1];
    const apex = peak + (second > 0 ? limit((raw[peak + 1] - raw[peak - 1]) / (2 * second), 0.5) : 0);
    for (let j = 0; j < WIDTH; j++) {
      const gain = smooth((j - centre + 10) / 5) * smooth((centre + 13 - j) / 6);
      mapped[j] = j + Math.max(0, raw[j] - level) * lean * gain;
    }
    // Limit local compression even if another, steeper pulse enters a tail.
    for (let j = WIDTH - 2; j >= 0; j--) mapped[j] = Math.min(mapped[j], mapped[j + 1] - Math.max(0.24, Math.min(1, raw[j] - raw[j + 1])));
    let area = 0, back = 0;
    for (let j = 0, l = 0; j < WIDTH; j++) {
      while (mapped[l + 1] < j) l++;
      const f = (j - mapped[l]) / (mapped[l + 1] - mapped[l]);
      moved[j] = raw[l] + f * (raw[l + 1] - raw[l]);
      area += moved[j] - raw[j];
      back += this.returnWeight(j - apex);
    }
    // Close the discrete quadrature error on the broad back, away from
    // the tip and the hollow. Never add it to the trough under the board.
    let highest = peak;
    for (let j = 0, l = 0; j < WIDTH; j++) {
      const i = base + j * grid.nx;
      if (Number.isFinite(this.current[i]) && Math.abs(this.offset[i]) > 1e-6) continue;
      while (mapped[l + 1] < j) l++;
      const src = l + (j - mapped[l]) / (mapped[l + 1] - mapped[l]);
      const dz = j - src;
      const rise = roller?.riseAt(x, z0 + src) ?? 0;
      const y = moved[j] - area * this.returnWeight(j - apex) / back + rise;
      if (!Number.isFinite(this.current[i])) this.active.push(i);
      this.offset[i] = y - raw[j] - (roller?.riseAt(x, z0 + j) ?? 0);
      this.forward[i] = mapped[j] - j;
      this.source[i] = dz;
      this.current[i] = y;
      this.exposure[i] = strength * Math.min(1, Math.max(0, dz * 3));
      if (moved[j] > moved[highest]) highest = j;
    }
    let steepest = 0;
    for (let j = highest; j < WIDTH - 1; j++) steepest = Math.max(steepest, moved[j] - moved[j + 1]);
    const ahead = (x - a.target) * a.way;
    a.sections.set(c, { wave: a.id, group: a.group, frontX: a.target, pocketX: a.front + 2 * a.way,
      ahead, crestZ: z0 + highest, strength, slope: Math.atan(steepest) * 180 / Math.PI });
  }

  private returnWeight(d: number): number {
    return smooth((d + 7) / 3) * smooth((-1 - d) / 3);
  }

  /** Nearest one-metre section. Accept any joined SpillingFront id
   * and return the persistent id of its track. Omit it for the nearest crest. */
  read(x: number, z: number, wave?: number): Readonly<PocketReading> | undefined {
    const c = Math.round(x - this.grid.xMin);
    let best: PocketReading | undefined;
    for (const a of this.runs) {
      if (wave !== undefined && !a.fragments.has(wave)) continue;
      const row = a.sections.get(c);
      if (row && (!best || Math.abs(row.crestZ - z) < Math.abs(best.crestZ - z))) best = row;
    }
    return best;
  }

  private field(data: Float64Array, x: number, z: number): number {
    const { nx, nz, xMin, zMin } = this.grid;
    const u = x - xMin, v = z - zMin;
    if (!(u >= 0 && u < nx - 1 && v >= 0 && v < nz - 1)) return 0;
    const ix = Math.floor(u), iz = Math.floor(v), i = iz * nx + ix;
    const fx = u - ix, fz = v - iz;
    return (1 - fz) * ((1 - fx) * data[i] + fx * data[i + 1])
      + fz * ((1 - fx) * data[i + nx] + fx * data[i + nx + 1]);
  }

  delta(x: number, z: number): number { return this.field(this.offset, x, z); }
  shift(x: number, z: number): number { return this.field(this.forward, x, z); }
  sourceZ(x: number, z: number): number { return z - this.field(this.source, x, z); }
  share(x: number, z: number): number { return this.field(this.exposure, x, z); }

  rise(x: number, z: number, fallback: number): number {
    // Differentiate the same interpolant that the board rides. Linear
    // interpolation of nodal velocities misses the moving crest between nodes.
    const { nx, nz, xMin, zMin } = this.grid;
    const u = x - xMin, v = z - zMin;
    const ix = Math.floor(u), iz = Math.floor(v);
    if (this.dt <= 0 || ix < 1 || ix >= nx - 2 || iz < 1 || iz >= nz - 2) return fallback;
    const wx = catmullRomWeights(u - ix), wz = catmullRomWeights(v - iz);
    let change = 0;
    for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) {
      const i = (iz - 1 + j) * nx + ix - 1 + k;
      const weight = wz[j] * wx[k];
      if (weight !== 0) change += weight * (this.current[i] - this.previous[i]);
    }
    return Number.isFinite(change) ? change / this.dt : fallback;
  }

  apply(surface: Float32Array, grid: RenderGrid): void {
    if (grid.spacing !== 1 || grid.nx !== this.grid.nx || grid.nz !== this.grid.nz || grid.xMin !== this.grid.xMin || grid.zMin !== this.grid.zMin) {
      for (let j = 0; j < grid.nz; j++) for (let c = 0; c < grid.nx; c++) {
        surface[2 * (j * grid.nx + c)] += this.delta(grid.xMin + c * grid.spacing, grid.zMin + j * grid.spacing);
      }
      return;
    }
    // Gather before scattering so the displaced foam never samples an
    // already shifted neighbour. The leading roller uses the same map.
    for (const i of this.active) {
      const d = this.source[i], j = Math.floor(d), t = d - j;
      const o = 2 * (i - j * grid.nx) + 1;
      this.foam[i] = surface[o] * (1 - t) + surface[o - 2 * grid.nx] * t;
    }
    for (let k = this.active.length - 1; k >= 0; k--) {
      const i = this.active[k];
      surface[2 * i] += this.offset[i];
      surface[2 * i + 1] = this.foam[i];
    }
  }
}
