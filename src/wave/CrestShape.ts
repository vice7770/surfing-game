import { CREST_TABLE, CREST_TABLE_D, CREST_TABLE_HD, CREST_TABLE_POINTS, CREST_TABLE_STEP, CREST_TABLE_T } from './crestShapeTable';

/**
 * W5 (claude/wave-top; the owner, 2026-12-14: "Yes, build and test"), the `?crestShape=ref|half` dev switch, off by
 * default: each unbroken crest's top drawn and felt as a real wave's of its depth and height, in place of the solver's
 * round one. The water-physics advisor found the game's top round (3.0° at 0–1 m and 10.8° at 1–2 m ahead of the crest,
 * a 7.7 m crest radius) where a real wave of its size (stream function, H/d about 0.7) is steepest at about 23° some
 * 1.2–1.5 m ahead with a crest radius of about 1.5 m (docs/research/water-physics/notes/w5-top-of-wave).
 *
 * After each step's water and lenses, `update` finds every column's crests (a column is fixed x; the waves travel +z)
 * and, for each, the stream-function front for its still depth d and height H/d (`crestShapeTable`, phase B), at the
 * sea's peak period. `shape` then remaps a wet node's height toward that front around the crest, keeping the crest's
 * height and place, fading where the face breaks strongly or a roller lens covers the top, and gives the water the
 * narrower top no longer holds back to the water around it (a lift outside the shaped windows), so the shape adds or
 * removes none. The solver's water, current and breaking are untouched: only the one surface that is drawn and felt
 * moves, at the same nodes on both sides (`PhysicalSurfWater.nodeHeight`, `SurfZoneSimulation`'s surface writers).
 */
export type CrestShapeArm = 'ref' | 'half';

/** What the shape reads of the solver: its cells, its water and its bed. */
export interface CrestShapeGrid {
  readonly nx: number;
  readonly nz: number;
  readonly dx: number;
  readonly xCenters: Float64Array;
  readonly zCenters: Float64Array;
  readonly dz: Float64Array;
  readonly h: Float64Array;
  readonly bed: Float64Array;
  readonly restLevel: number;
}

/** A roller's lenses' reach across shore at x (`SpillingRoller.reachAt`). */
export interface CrestLensReach {
  reachAt(x: number, out: { low: number; high: number }): { low: number; high: number };
}

/** One surface remap: a wet node's height at (x, z) given its plain height and depth (`CrestShape.shape`). */
export interface CrestSurface {
  shape(x: number, z: number, height: number, depth: number): number;
}

const WET = 0.01;
/** Crests kept a column (the most a Canyon column holds is about three). */
const MAX_CRESTS = 6;
/** How far each way the troughs are looked for, m (the wave frame's TROUGH_SPAN). */
const TROUGH_SPAN = 40;
/** The least face (crest over the trough ahead) that is a crest, m; the back must hold max(BACK_MIN, BACK_SHARE·face). */
const MIN_FACE = 0.3;
const BACK_MIN = 0.1;
const BACK_SHARE = 0.25;
/** The shaped window's reach each side, m along the travel direction, at most; full weight out to INNER of it. */
const WINDOW_MAX = 12;
const INNER = 0.6;
/** The lift's reach beyond each window, m, its last LIFT_FADE fading; a crest's lift at most LIFT_CAP, m. */
const LIFT_REACH = 40;
const LIFT_FADE = 10;
const LIFT_CAP = 0.3;
/** A lift needs at least this much water to go into, m (its weights' sum along the column). */
const LIFT_ROOM = 0.5;
/** Crests of neighbouring columns this close in z, m, are the same crest. */
const MATCH = 3;
/** The shape's weight by H/d: none below HD_LOW, all from HD_HIGH (the table's first row). */
const HD_LOW = 0.35;
const HD_HIGH = 0.45;
/** Breaking strength over which the shape fades out, and the cells read: from BREAK_BEHIND behind the crest to BREAK_AHEAD ahead, m. */
const BREAK_FROM = 0.2;
const BREAK_TO = 0.6;
const BREAK_BEHIND = 1;
const BREAK_AHEAD = 3;
/** A roller lens reaching from LENS_BEHIND behind the crest to LENS_AHEAD ahead of it, m, turns the shape off. */
const LENS_BEHIND = 2;
const LENS_AHEAD = 4;
/** The crest line's slope is held within this (|dz/dx|). */
const MAX_TAN = 2;

/** A crest's fields. */
const Z = 0;
const TOP = 1;
const HF = 2;
const HB = 3;
const SF = 4;
const SB = 5;
const W = 6;
const COS = 7;
const LIFT = 8;
const NEXT = 9;
const PREV = 10;
const DEPTH = 11;
const RATIO = 12;
const STRIDE = 13;
const POINTS = CREST_TABLE_POINTS;
const LAST_S = (POINTS - 1) * CREST_TABLE_STEP;

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/** The window's weight at |s| within a side of reach `reach`. */
function windowWeight(s: number, reach: number): number {
  return s <= INNER * reach ? 1 : 1 - smoothstep(INNER * reach, reach, s);
}

/** The lift's weight at |s| on a side whose window reaches `reach`. */
function liftWeight(s: number, reach: number): number {
  return 1 - smoothstep(reach + LIFT_REACH - LIFT_FADE, reach + LIFT_REACH, s);
}

/** The crest's lift statistics of the last update. */
export interface CrestShapeStats {
  crests: number;
  shaped: number;
  capped: number;
  liftMax: number;
}

export class CrestShape implements CrestSurface {
  readonly dose: number;
  /** Per column, how many crests it holds. */
  readonly counts: Int32Array;
  /** Per column, MAX_CRESTS crests of STRIDE fields. */
  readonly crests: Float64Array;
  /** Per crest, D(s) = 1 − F(s) from the crest to LAST_S every CREST_TABLE_STEP. */
  readonly drops: Float64Array;
  /** Per column, the z span the crests' windows and lifts reach (empty: +∞, −∞). */
  private readonly spanLow: Float64Array;
  private readonly spanHigh: Float64Array;
  /** The table at the sea's period: d-major, then H/d, then s. */
  private readonly table: Float64Array;
  private readonly lens = { low: 0, high: 0 };
  /** Per row of one column, the most window weight of its crests (the lift's pass). */
  private readonly rowWeight: Float64Array;
  readonly stats: CrestShapeStats = { crests: 0, shaped: 0, capped: 0, liftMax: 0 };

  constructor(private readonly grid: CrestShapeGrid, period: number, arm: CrestShapeArm) {
    this.dose = arm === 'half' ? 0.5 : 1;
    const { nx, nz } = grid;
    this.counts = new Int32Array(nx);
    this.crests = new Float64Array(nx * MAX_CRESTS * STRIDE);
    this.drops = new Float64Array(nx * MAX_CRESTS * POINTS);
    this.spanLow = new Float64Array(nx).fill(Number.POSITIVE_INFINITY);
    this.spanHigh = new Float64Array(nx).fill(Number.NEGATIVE_INFINITY);
    this.rowWeight = new Float64Array(nz);
    // The period, once: linear between the table's periods, held at its ends.
    const periods = CREST_TABLE_T;
    const p = Math.min(periods[periods.length - 1], Math.max(periods[0], period));
    let k = 0;
    while (k < periods.length - 2 && periods[k + 1] < p) k += 1;
    const tp = (p - periods[k]) / (periods[k + 1] - periods[k]);
    const nd = CREST_TABLE_D.length;
    const nh = CREST_TABLE_HD.length;
    const nt = periods.length;
    this.table = new Float64Array(nd * nh * POINTS);
    for (let a = 0; a < nd; a += 1) {
      for (let b = 0; b < nh; b += 1) {
        const lo = ((a * nh + b) * nt + k) * POINTS;
        const hi = lo + POINTS;
        const out = (a * nh + b) * POINTS;
        for (let s = 0; s < POINTS; s += 1) this.table[out + s] = 1 - (CREST_TABLE[lo + s] * (1 - tp) + CREST_TABLE[hi + s] * tp);
      }
    }
  }

  /**
   * Find every column's crests on the water as it now stands, after the step's water and lenses: `strength` is the
   * breaking strength per cell, `lenses` the roller whose lenses turn the shape off where they reach a top.
   */
  update(strength: ArrayLike<number>, lenses?: CrestLensReach): void {
    const { grid, counts, crests, stats } = this;
    const { nx, nz, h, bed, zCenters, restLevel } = grid;
    stats.crests = 0;
    stats.shaped = 0;
    stats.capped = 0;
    stats.liftMax = 0;
    for (let ix = 0; ix < nx; ix += 1) {
      let count = 0;
      const reach = lenses ? lenses.reachAt(grid.xCenters[ix], this.lens) : undefined;
      for (let iz = 1; iz < nz - 1 && count < MAX_CRESTS; iz += 1) {
        const i = iz * nx + ix;
        if (!(h[i] > WET)) continue;
        const e = h[i] + bed[i];
        const behind = h[i - nx] > WET ? h[i - nx] + bed[i - nx] : Number.NEGATIVE_INFINITY;
        const ahead = h[i + nx] > WET ? h[i + nx] + bed[i + nx] : Number.NEGATIVE_INFINITY;
        if (!(e >= behind && e > ahead)) continue;
        const z0 = zCenters[iz];
        // The troughs: the least water within TROUGH_SPAN each way, up to any higher water or the dry.
        let lowAhead = e;
        let zAhead = z0;
        for (let k = iz + 1; k < nz && zCenters[k] - z0 <= TROUGH_SPAN; k += 1) {
          const j = k * nx + ix;
          if (!(h[j] > WET)) break;
          const y = h[j] + bed[j];
          if (y > e) break;
          if (y < lowAhead) {
            lowAhead = y;
            zAhead = zCenters[k];
          }
        }
        let lowBehind = e;
        let zBehind = z0;
        for (let k = iz - 1; k >= 0 && z0 - zCenters[k] <= TROUGH_SPAN; k -= 1) {
          const j = k * nx + ix;
          if (!(h[j] > WET)) break;
          const y = h[j] + bed[j];
          if (y > e) break;
          if (y < lowBehind) {
            lowBehind = y;
            zBehind = zCenters[k];
          }
        }
        const faceGuess = e - lowAhead;
        if (!(faceGuess >= MIN_FACE) || !(e - lowBehind >= Math.max(BACK_MIN, BACK_SHARE * faceGuess))) continue;
        // The crest between cells: the parabola through this cell and its two neighbours (the rows may be stretched).
        let zc = z0;
        let top = e;
        if (behind > Number.NEGATIVE_INFINITY && ahead > Number.NEGATIVE_INFINITY) {
          const h1 = z0 - zCenters[iz - 1];
          const h2 = zCenters[iz + 1] - z0;
          const a = (h1 * (ahead - e) + h2 * (behind - e)) / (h1 * h2 * (h1 + h2));
          if (a < 0) {
            const b = (ahead - e - a * h2 * h2) / h2;
            const shift = Math.min(h2 / 2, Math.max(-h1 / 2, -b / (2 * a)));
            zc = z0 + shift;
            top = e + b * shift + a * shift * shift;
          }
        }
        const depth = restLevel - bed[i];
        if (!(depth > 0.5)) continue;
        const face = top - lowAhead;
        const ratio = face / depth;
        const tall = smoothstep(HD_LOW, HD_HIGH, ratio);
        if (!(tall > 0)) continue;
        let breaking = 0;
        for (let k = Math.max(0, iz - 3); k < nz && zCenters[k] <= zc + BREAK_AHEAD; k += 1) {
          if (zCenters[k] >= zc - BREAK_BEHIND) breaking = Math.max(breaking, strength[k * nx + ix]);
        }
        const covered = reach !== undefined && reach.low <= zc + LENS_AHEAD && reach.high >= zc - LENS_BEHIND;
        const o = (ix * MAX_CRESTS + count) * STRIDE;
        crests[o + Z] = zc;
        crests[o + TOP] = top;
        crests[o + HF] = face;
        crests[o + HB] = top - lowBehind;
        crests[o + SF] = zAhead - zc;
        crests[o + SB] = zc - zBehind;
        crests[o + W] = covered ? 0 : this.dose * tall * (1 - smoothstep(BREAK_FROM, BREAK_TO, breaking));
        crests[o + COS] = 1;
        crests[o + LIFT] = 0;
        crests[o + NEXT] = -1;
        crests[o + PREV] = -1;
        crests[o + DEPTH] = depth;
        crests[o + RATIO] = ratio;
        this.dropsInto((ix * MAX_CRESTS + count) * POINTS, depth, ratio);
        count += 1;
      }
      counts[ix] = count;
      stats.crests += count;
    }
    this.link();
    this.lift();
  }

  /** D(s) for still depth d and H/d, bilinear in the table (held at its edges), into `drops` at `at`. */
  private dropsInto(at: number, depth: number, ratio: number): void {
    const ds = CREST_TABLE_D;
    const hs = CREST_TABLE_HD;
    const d = Math.min(ds[ds.length - 1], Math.max(ds[0], depth));
    const r = Math.min(hs[hs.length - 1], Math.max(hs[0], ratio));
    let a = 0;
    while (a < ds.length - 2 && ds[a + 1] < d) a += 1;
    let b = 0;
    while (b < hs.length - 2 && hs[b + 1] < r) b += 1;
    const ta = (d - ds[a]) / (ds[a + 1] - ds[a]);
    const tb = (r - hs[b]) / (hs[b + 1] - hs[b]);
    const nh = hs.length;
    const o00 = (a * nh + b) * POINTS;
    const o01 = (a * nh + b + 1) * POINTS;
    const o10 = ((a + 1) * nh + b) * POINTS;
    const o11 = ((a + 1) * nh + b + 1) * POINTS;
    const { table, drops } = this;
    for (let s = 0; s < POINTS; s += 1) {
      drops[at + s] = (table[o00 + s] * (1 - tb) + table[o01 + s] * tb) * (1 - ta) + (table[o10 + s] * (1 - tb) + table[o11 + s] * tb) * ta;
    }
  }

  /** Each crest's partner in the next column (mutual nearest within MATCH), the crest line's direction and the windows. */
  private link(): void {
    const { grid, counts, crests } = this;
    const { nx, dx } = grid;
    for (let ix = 0; ix + 1 < nx; ix += 1) {
      for (let k = 0; k < counts[ix]; k += 1) {
        const o = (ix * MAX_CRESTS + k) * STRIDE;
        const n = this.nearest(ix + 1, crests[o + Z]);
        if (n >= 0 && this.nearest(ix, crests[((ix + 1) * MAX_CRESTS + n) * STRIDE + Z]) === k) {
          crests[o + NEXT] = n;
          crests[((ix + 1) * MAX_CRESTS + n) * STRIDE + PREV] = k;
        }
      }
    }
    for (let ix = 0; ix < nx; ix += 1) {
      let low = Number.POSITIVE_INFINITY;
      let high = Number.NEGATIVE_INFINITY;
      for (let k = 0; k < counts[ix]; k += 1) {
        const o = (ix * MAX_CRESTS + k) * STRIDE;
        const next = crests[o + NEXT];
        const prev = crests[o + PREV];
        const zNext = next >= 0 ? crests[((ix + 1) * MAX_CRESTS + next) * STRIDE + Z] : Number.NaN;
        const zPrev = prev >= 0 ? crests[((ix - 1) * MAX_CRESTS + prev) * STRIDE + Z] : Number.NaN;
        const z = crests[o + Z];
        let slope = 0;
        if (next >= 0 && prev >= 0) slope = (zNext - zPrev) / (2 * dx);
        else if (next >= 0) slope = (zNext - z) / dx;
        else if (prev >= 0) slope = (z - zPrev) / dx;
        slope = Math.min(MAX_TAN, Math.max(-MAX_TAN, slope));
        const cos = 1 / Math.sqrt(1 + slope * slope);
        crests[o + COS] = cos;
        crests[o + SF] = Math.min(WINDOW_MAX, crests[o + SF] * cos);
        crests[o + SB] = Math.min(WINDOW_MAX, crests[o + SB] * cos);
        low = Math.min(low, z - (crests[o + SB] + LIFT_REACH) / cos);
        high = Math.max(high, z + (crests[o + SF] + LIFT_REACH) / cos);
      }
      this.spanLow[ix] = low;
      this.spanHigh[ix] = high;
    }
  }

  private nearest(ix: number, z: number): number {
    let best = -1;
    let gap = MATCH;
    for (let k = 0; k < this.counts[ix]; k += 1) {
      const d = Math.abs(this.crests[(ix * MAX_CRESTS + k) * STRIDE + Z] - z);
      if (d < gap) {
        gap = d;
        best = k;
      }
    }
    return best;
  }

  /** Per crest, the lift that gives back along its column the water its shape takes, over the rows its lift reaches. */
  private lift(): void {
    const { grid, counts, crests, drops, rowWeight, stats } = this;
    const { nx, nz, h, bed, zCenters, dz } = grid;
    for (let ix = 0; ix < nx; ix += 1) {
      const count = counts[ix];
      if (count === 0) continue;
      const from = this.rowAtOrAbove(this.spanLow[ix]);
      rowWeight.fill(0, from, nz);
      for (let iz = from; iz < nz && zCenters[iz] <= this.spanHigh[ix]; iz += 1) {
        const i = iz * nx + ix;
        if (!(h[i] > WET)) continue;
        for (let k = 0; k < count; k += 1) {
          const o = (ix * MAX_CRESTS + k) * STRIDE;
          const s = (zCenters[iz] - crests[o + Z]) * crests[o + COS];
          const reach = s >= 0 ? crests[o + SF] : crests[o + SB];
          if (Math.abs(s) < reach) rowWeight[iz] = Math.max(rowWeight[iz], crests[o + W] * windowWeight(Math.abs(s), reach));
        }
      }
      for (let k = 0; k < count; k += 1) {
        const o = (ix * MAX_CRESTS + k) * STRIDE;
        const w = crests[o + W];
        if (!(w > 0)) continue;
        stats.shaped += 1;
        const zc = crests[o + Z];
        const cos = crests[o + COS];
        const at = (ix * MAX_CRESTS + k) * POINTS;
        let taken = 0;
        let room = 0;
        for (let iz = this.rowAtOrAbove(zc - (crests[o + SB] + LIFT_REACH) / cos); iz < nz; iz += 1) {
          const s = (zCenters[iz] - zc) * cos;
          const reach = s >= 0 ? crests[o + SF] : crests[o + SB];
          if (Math.abs(s) >= reach + LIFT_REACH) {
            if (s > 0) break;
            continue;
          }
          const i = iz * nx + ix;
          if (!(h[i] > WET)) continue;
          const y = h[i] + bed[i];
          if (Math.abs(s) < reach) {
            const target = crests[o + TOP] - (s >= 0 ? crests[o + HF] : crests[o + HB]) * dropAt(drops, at, Math.abs(s));
            taken += w * windowWeight(Math.abs(s), reach) * (target - y) * dz[iz];
          }
          room += (1 - rowWeight[iz]) * liftWeight(Math.abs(s), reach) * smoothstep(0.3, 1, h[i]) * dz[iz];
        }
        let c = room > LIFT_ROOM ? -taken / room : 0;
        if (Math.abs(c) > LIFT_CAP) {
          c = Math.sign(c) * LIFT_CAP;
          stats.capped += 1;
        }
        crests[o + LIFT] = c;
        stats.liftMax = Math.max(stats.liftMax, Math.abs(c));
      }
    }
  }

  private rowAtOrAbove(z: number): number {
    const { zCenters, nz } = this.grid;
    let low = 0;
    let high = nz;
    while (low < high) {
      const middle = (low + high) >> 1;
      if (zCenters[middle] < z) low = middle + 1;
      else high = middle;
    }
    return low;
  }

  /**
   * A wet node's height with the crests' shape: (1 − Σ w·W)·height + Σ w·W·target, plus the lifts outside the windows.
   * Each crest's fields are taken between the node's two columns (as `sampleCentered` takes them), matched by crest.
   */
  shape(x: number, z: number, height: number, depth: number): number {
    const { grid, counts, crests, drops } = this;
    const { nx } = grid;
    if (nx < 2) return height;
    const gx = Math.min(nx - 1, Math.max(0, (x - grid.xCenters[0]) / grid.dx));
    const i0 = Math.min(nx - 2, Math.floor(gx));
    const t = gx - i0;
    const i1 = i0 + 1;
    if (!(z >= Math.min(this.spanLow[i0], this.spanLow[i1]) && z <= Math.max(this.spanHigh[i0], this.spanHigh[i1]))) return height;
    let pull = 0;
    let most = 0;
    let lift = 0;
    // This column's crests, each with its partner or alone (fading toward the next column), then the next's unpartnered.
    for (let pass = 0; pass < 2; pass += 1) {
      const ix = pass === 0 ? i0 : i1;
      for (let k = 0; k < counts[ix]; k += 1) {
        const o = (ix * MAX_CRESTS + k) * STRIDE;
        const partner = pass === 0 ? crests[o + NEXT] : -1;
        if (pass === 1 && crests[o + PREV] >= 0) continue;
        const at = (ix * MAX_CRESTS + k) * POINTS;
        let zc: number, top: number, hf: number, hb: number, sf: number, sb: number, w: number, cos: number, c: number;
        let atPartner = -1;
        const own = pass === 0 ? 1 - t : t;
        if (partner >= 0) {
          const p = (i1 * MAX_CRESTS + partner) * STRIDE;
          atPartner = (i1 * MAX_CRESTS + partner) * POINTS;
          zc = crests[o + Z] * (1 - t) + crests[p + Z] * t;
          top = crests[o + TOP] * (1 - t) + crests[p + TOP] * t;
          hf = crests[o + HF] * (1 - t) + crests[p + HF] * t;
          hb = crests[o + HB] * (1 - t) + crests[p + HB] * t;
          sf = crests[o + SF] * (1 - t) + crests[p + SF] * t;
          sb = crests[o + SB] * (1 - t) + crests[p + SB] * t;
          w = crests[o + W] * (1 - t) + crests[p + W] * t;
          cos = crests[o + COS] * (1 - t) + crests[p + COS] * t;
          c = crests[o + LIFT] * (1 - t) + crests[p + LIFT] * t;
        } else {
          zc = crests[o + Z];
          top = crests[o + TOP];
          hf = crests[o + HF];
          hb = crests[o + HB];
          sf = crests[o + SF];
          sb = crests[o + SB];
          w = crests[o + W] * own;
          cos = crests[o + COS];
          c = crests[o + LIFT] * own;
        }
        const s = (z - zc) * cos;
        const along = Math.abs(s);
        const reach = s >= 0 ? sf : sb;
        if (along < reach && w > 0) {
          const drop = atPartner >= 0 ? dropAt(drops, at, along) * (1 - t) + dropAt(drops, atPartner, along) * t : dropAt(drops, at, along);
          const weight = w * windowWeight(along, reach);
          pull += weight * (top - (s >= 0 ? hf : hb) * drop - height);
          most = Math.max(most, weight);
        }
        if (c !== 0 && along < reach + LIFT_REACH) lift += c * liftWeight(along, reach);
      }
    }
    return height + pull + (lift === 0 ? 0 : (1 - most) * smoothstep(0.3, 1, depth) * lift);
  }
}

/** D at |s| from a crest's drops (linear between the table's points, held past its end). */
function dropAt(drops: Float64Array, at: number, s: number): number {
  if (s >= LAST_S) return drops[at + POINTS - 1];
  const k = s / CREST_TABLE_STEP;
  const i = Math.floor(k);
  const f = k - i;
  return drops[at + i] * (1 - f) + drops[at + i + 1] * f;
}
