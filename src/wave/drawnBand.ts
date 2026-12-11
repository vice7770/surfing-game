/**
 * The roller band drawn by crest (`?foamBody=band`, round G11 phase 0c, docs/research/water-look-g11): drawn only.
 *
 * Phase 0b found the band drawn per wave id: an onset in a column its wave has already broken in starts a new wave
 * (`SpillingFront.observeOnset`), so one crest carries several ids, each with its own lens, curl clock and table run.
 * Their runs crowd the table's ROLLER_SLOTS seats, so pieces of a breaking crest are left out (the face shows clear water
 * between square-cut blocks), and a new id on a white crest restarts as a strip at its landing line.
 *
 * This builder draws the band from every live lens instead (`SpillingRoller.lensEntry`, each cut to its curl's white by
 * `SpillingCurl.drawEntry`), in four steps:
 * - **merge**: in each column, pieces whose crests lie within `mergeReach` are one crest: the largest scale, the union of
 *   their spans down the face, and the oldest landed piece's clock and water;
 * - **chain** each column's crests into runs along shore (a crest within `chainJump` of the run's last);
 * - **bridge** a gap of up to `bridgeGap` m between two runs of one crest where the water breaks across the whole gap
 *   (the felt whitewater on the face over `bridgeWhite`), filled between the two ends;
 * - **seat** the runs in the table's slots (a free column between runs in a slot) and ramp each run's ends by
 *   `rampPerMetre` after the landing flash, so a band fades in over about 5 m.
 *
 * It reads the lenses and writes only the drawn copy: the felt table, which the rider meets, is never touched.
 */
import { ROLLER_FIELD, ROLLER_SLOTS, ROLLER_STRIDE } from './SpillingRoller';
import { BAND_LOOK_FIELD, BAND_LOOK_OLD, BAND_LOOK_STRIDE } from './SpillingCurl';

/** The by-crest band's rules (G11 phase 0c; the coordinator's brief from his "Yes, build it", 2026-12-11 18:01 UTC). */
export const DRAWN_BAND = {
  /** Pieces whose crests lie within this of each other in one column are one crest, m (one crest's ids sit within 0.5 m; the next crest is a wavelength off). */
  mergeReach: 1.5,
  /** A column's crest joins the run whose last crest, a column before, lies within this, m (the Canyon's crests turn within about 30°: 0.6 m a metre). */
  chainJump: 2,
  /** Two runs of one crest are bridged across a gap of at most this, m… */
  bridgeGap: 6,
  /** …their facing ends' crests within this, m… */
  bridgeJump: 3,
  /** …where the felt whitewater on the face reaches this in every column of the gap. */
  bridgeWhite: 0.1,
  /** Each run's scale rises from its ends by at most this per metre after the landing flash (`alongCrest`'s shoulder). */
  rampPerMetre: 0.2,
} as const;

/** One piece's look beside its entry. */
export interface BandPieceLook {
  /** Its crest before its curl's cut, z, m: what merges and chains. */
  base: number;
  /** Time since its curl landed, s (`BAND_LOOK_OLD` where unknown), and since its front reached the column (NaN: none). */
  since: number;
  age: number;
  /** Its wave's H, m, and its peel direction. */
  height: number;
  direction: number;
}

/** What one build did, for the probe and the tests. */
export interface DrawnBandCounts {
  pieces: number;
  crests: number;
  runs: number;
  bridged: number;
  bridgedColumns: number;
  /** Runs no slot was left for (none expected: four crests in a column were not measured). */
  dropped: number;
}

/**
 * Builds the by-crest band. Give it each column's pieces (`add`), then `build` writes the drawn table, its look and the
 * fray's ages. Scratch is kept between builds (the worker writes one a snapshot).
 */
export class DrawnBandBuilder {
  readonly counts: DrawnBandCounts = { pieces: 0, crests: 0, runs: 0, bridged: 0, bridgedColumns: 0, dropped: 0 };
  private readonly per: number;
  // Pieces per column (at most `per`), and the merged crests per column.
  private readonly pieceCount: Int32Array;
  private readonly piece: Float32Array;
  private readonly pBase: Float64Array;
  private readonly pSince: Float64Array;
  private readonly pAge: Float64Array;
  private readonly pHeight: Float64Array;
  private readonly pDir: Int8Array;
  private readonly crestCount: Int32Array;
  private readonly crest: Float32Array;
  private readonly cBase: Float64Array;
  private readonly cSince: Float64Array;
  private readonly cAge: Float64Array;
  private readonly cHeight: Float64Array;
  private readonly cDir: Int8Array;
  private readonly cRun: Int32Array;
  // Runs: their columns, first and last crest (index into the crests), the run bridged to next (−1) and from (−1), slot.
  private readonly runStart: Int32Array;
  private readonly runEnd: Int32Array;
  private readonly runFirst: Int32Array;
  private readonly runLast: Int32Array;
  private readonly runNext: Int32Array;
  private readonly runPrev: Int32Array;
  private readonly slotEnd = new Int32Array(ROLLER_SLOTS);
  private readonly order: Int32Array;
  private readonly scratch = new Float32Array(ROLLER_STRIDE);

  constructor(readonly nx: number, readonly dx: number, per = ROLLER_SLOTS) {
    this.per = per;
    const size = nx * per;
    this.pieceCount = new Int32Array(nx);
    this.piece = new Float32Array(size * ROLLER_STRIDE);
    this.pBase = new Float64Array(size);
    this.pSince = new Float64Array(size);
    this.pAge = new Float64Array(size);
    this.pHeight = new Float64Array(size);
    this.pDir = new Int8Array(size);
    this.crestCount = new Int32Array(nx);
    this.crest = new Float32Array(size * ROLLER_STRIDE);
    this.cBase = new Float64Array(size);
    this.cSince = new Float64Array(size);
    this.cAge = new Float64Array(size);
    this.cHeight = new Float64Array(size);
    this.cDir = new Int8Array(size);
    this.cRun = new Int32Array(size);
    this.runStart = new Int32Array(size);
    this.runEnd = new Int32Array(size);
    this.runFirst = new Int32Array(size);
    this.runLast = new Int32Array(size);
    this.runNext = new Int32Array(size);
    this.runPrev = new Int32Array(size);
    this.order = new Int32Array(size);
  }

  /** Forget every column's pieces. */
  clear(): void {
    this.pieceCount.fill(0);
  }

  /** Add a piece in `column`: its drawn entry (`ROLLER_FIELD`, at `o` in `entry`) and its look. False when the column is full. */
  add(column: number, entry: ArrayLike<number>, o: number, look: BandPieceLook): boolean {
    const k = this.pieceCount[column];
    if (k >= this.per) return false;
    const at = column * this.per + k;
    for (let f = 0; f < ROLLER_STRIDE; f += 1) this.piece[at * ROLLER_STRIDE + f] = entry[o + f];
    this.pBase[at] = look.base;
    this.pSince[at] = look.since;
    this.pAge[at] = look.age;
    this.pHeight[at] = look.height;
    this.pDir[at] = look.direction < 0 ? -1 : 1;
    this.pieceCount[column] = k + 1;
    return true;
  }

  /**
   * Write the drawn table (`ROLLER_FIELD`, slot-major, `nx` columns a slot, all of it), and where given its look
   * (`BAND_LOOK_FIELD`) and each entry's age and peel direction for the fray. `whiteOnFace(column, crest, length)`: the
   * felt whitewater's largest value on the face from `crest` down `length` m in that column (the bridge's test).
   */
  build(table: Float32Array, look: Float32Array | undefined, bandAge: Float64Array | undefined, bandDirection: Int8Array | undefined,
    whiteOnFace: (column: number, crest: number, length: number) => number): DrawnBandCounts {
    const { nx, counts } = this;
    counts.pieces = 0;
    counts.crests = 0;
    counts.runs = 0;
    counts.bridged = 0;
    counts.bridgedColumns = 0;
    counts.dropped = 0;
    for (let column = 0; column < nx; column += 1) {
      counts.pieces += this.pieceCount[column];
      this.mergeColumn(column);
      counts.crests += this.crestCount[column];
    }
    const runs = this.chain();
    counts.runs = runs;
    this.bridge(runs, whiteOnFace);
    table.fill(0);
    if (look) {
      for (let l = 0; l < look.length; l += BAND_LOOK_STRIDE) {
        look[l + BAND_LOOK_FIELD.since] = BAND_LOOK_OLD;
        look[l + BAND_LOOK_FIELD.height] = 0;
      }
    }
    bandAge?.fill(Number.NaN);
    bandDirection?.fill(1);
    // Seat the bridged chains from the lowest column on, each in the lowest slot whose last chain ends a column or more before it.
    this.slotEnd.fill(-2);
    let heads = 0;
    for (let run = 0; run < runs; run += 1) if (this.runPrev[run] < 0) this.order[heads++] = run;
    for (let h = 0; h < heads; h += 1) {
      const head = this.order[h];
      let tail = head;
      while (this.runNext[tail] >= 0) tail = this.runNext[tail];
      const start = this.runStart[head];
      const end = this.runEnd[tail];
      let seat = -1;
      for (let slot = 0; slot < ROLLER_SLOTS && seat < 0; slot += 1) if (this.slotEnd[slot] < start - 1) seat = slot;
      if (seat < 0) {
        counts.dropped += 1;
        continue;
      }
      this.slotEnd[seat] = end;
      for (let run = head; run >= 0; run = this.runNext[run]) {
        for (let column = this.runStart[run]; column <= this.runEnd[run]; column += 1) {
          const at = this.crestOf(column, run);
          this.writeEntry(table, look, bandAge, bandDirection, seat, column, this.crest, at * ROLLER_STRIDE, at);
        }
        const next = this.runNext[run];
        if (next < 0) continue;
        // The gap: each field between the two facing ends, linear (as `alongCrest` closes a wave's gap).
        const a = this.runLast[run];
        const b = this.runFirst[next];
        const from = this.runEnd[run];
        const to = this.runStart[next];
        for (let column = from + 1; column < to; column += 1) {
          const t = (column - from) / (to - from);
          for (let f = 0; f < ROLLER_STRIDE; f += 1) this.scratch[f] = this.crest[a * ROLLER_STRIDE + f] * (1 - t) + this.crest[b * ROLLER_STRIDE + f] * t;
          this.writeEntry(table, look, bandAge, bandDirection, seat, column, this.scratch, 0, t < 0.5 ? a : b);
        }
      }
      rampRun(table, seat, nx, start, end, DRAWN_BAND.rampPerMetre * this.dx);
    }
    return counts;
  }

  /** The merged crest index in `column` that run `run` holds. */
  private crestOf(column: number, run: number): number {
    const base = column * this.per;
    for (let k = 0; k < this.crestCount[column]; k += 1) if (this.cRun[base + k] === run) return base + k;
    throw new Error('A band run without its crest');
  }

  private writeEntry(table: Float32Array, look: Float32Array | undefined, bandAge: Float64Array | undefined, bandDirection: Int8Array | undefined,
    slot: number, column: number, source: Float32Array, o: number, at: number): void {
    const lens = slot * this.nx + column;
    const target = lens * ROLLER_STRIDE;
    for (let f = 0; f < ROLLER_STRIDE; f += 1) table[target + f] = source[o + f];
    if (look) {
      const l = lens * BAND_LOOK_STRIDE;
      look[l + BAND_LOOK_FIELD.since] = this.cSince[at];
      look[l + BAND_LOOK_FIELD.height] = this.cHeight[at];
    }
    if (bandAge) bandAge[lens] = this.cAge[at];
    if (bandDirection) bandDirection[lens] = this.cDir[at];
  }

  /**
   * One column's pieces as crests: sorted by their crest before the cut, a piece within `mergeReach` of the one before is
   * the same crest. Each crest drawn: the largest scale; from the highest top to the lowest toe of its drawn pieces; the
   * oldest landed piece's clock, crest line and water (its thickness, flow, trough and roughness). A crest none of whose
   * pieces is drawn (all before landing) is none.
   */
  private mergeColumn(column: number): void {
    const { per, piece } = this;
    const base = column * per;
    const count = this.pieceCount[column];
    let crests = 0;
    // Insertion sort of at most `per` pieces by their crest.
    const idx = this.order;
    for (let k = 0; k < count; k += 1) {
      let j = k;
      while (j > 0 && this.pBase[base + idx[base + j - 1]] > this.pBase[base + k]) {
        idx[base + j] = idx[base + j - 1];
        j -= 1;
      }
      idx[base + j] = k;
    }
    let k = 0;
    while (k < count) {
      let end = k;
      while (end + 1 < count && this.pBase[base + idx[base + end + 1]] - this.pBase[base + idx[base + end]] <= DRAWN_BAND.mergeReach) end += 1;
      let oldest = -1;
      let scale = 0;
      let top = Number.POSITIVE_INFINITY;
      let bottom = Number.NEGATIVE_INFINITY;
      for (let m = k; m <= end; m += 1) {
        const p = base + idx[base + m];
        const o = p * ROLLER_STRIDE;
        const g = piece[o + ROLLER_FIELD.scale];
        if (!(g > 0)) continue;
        scale = Math.max(scale, g);
        top = Math.min(top, piece[o + ROLLER_FIELD.crest]);
        bottom = Math.max(bottom, piece[o + ROLLER_FIELD.crest] + piece[o + ROLLER_FIELD.length]);
        if (oldest < 0 || this.pSince[p] > this.pSince[oldest] || (this.pSince[p] === this.pSince[oldest] && g > piece[oldest * ROLLER_STRIDE + ROLLER_FIELD.scale])) oldest = p;
      }
      k = end + 1;
      if (oldest < 0 || !(bottom - top > 0)) continue;
      const at = base + crests;
      const o = at * ROLLER_STRIDE;
      for (let f = 0; f < ROLLER_STRIDE; f += 1) this.crest[o + f] = piece[oldest * ROLLER_STRIDE + f];
      this.crest[o + ROLLER_FIELD.crest] = top;
      this.crest[o + ROLLER_FIELD.length] = bottom - top;
      this.crest[o + ROLLER_FIELD.scale] = scale;
      this.cBase[at] = this.pBase[oldest];
      this.cSince[at] = this.pSince[oldest];
      this.cAge[at] = this.pAge[oldest];
      this.cHeight[at] = this.pHeight[oldest];
      this.cDir[at] = this.pDir[oldest];
      this.cRun[at] = -1;
      crests += 1;
    }
    this.crestCount[column] = crests;
  }

  /** Each column's crests into runs along shore; returns how many. */
  private chain(): number {
    const { nx, per } = this;
    let runs = 0;
    for (let column = 0; column < nx; column += 1) {
      const base = column * per;
      for (let k = 0; k < this.crestCount[column]; k += 1) {
        const at = base + k;
        let best = -1;
        let bestJump: number = DRAWN_BAND.chainJump;
        if (column > 0) {
          const before = (column - 1) * per;
          for (let m = 0; m < this.crestCount[column - 1]; m += 1) {
            const run = this.cRun[before + m];
            if (run < 0 || this.runEnd[run] !== column - 1) continue;
            const jump = Math.abs(this.cBase[at] - this.cBase[before + m]);
            if (jump <= bestJump) {
              bestJump = jump;
              best = run;
            }
          }
        }
        if (best >= 0) {
          this.cRun[at] = best;
          this.runEnd[best] = column;
          this.runLast[best] = at;
          continue;
        }
        this.cRun[at] = runs;
        this.runStart[runs] = column;
        this.runEnd[runs] = column;
        this.runFirst[runs] = at;
        this.runLast[runs] = at;
        this.runNext[runs] = -1;
        this.runPrev[runs] = -1;
        runs += 1;
      }
    }
    return runs;
  }

  /** Bridge each run's end to the nearest later run of its crest across a breaking gap (the module's comment). */
  private bridge(runs: number, whiteOnFace: (column: number, crest: number, length: number) => number): void {
    const gapColumns = Math.floor(DRAWN_BAND.bridgeGap / this.dx + 1e-9);
    for (let run = 0; run < runs; run += 1) {
      const from = this.runEnd[run];
      const a = this.runLast[run];
      let best = -1;
      let bestScore = Number.POSITIVE_INFINITY;
      for (let other = 0; other < runs; other += 1) {
        if (other === run || this.runPrev[other] >= 0) continue;
        const to = this.runStart[other];
        const gap = to - from - 1;
        if (gap < 1 || gap > gapColumns) continue;
        const b = this.runFirst[other];
        const jump = Math.abs(this.cBase[b] - this.cBase[a]);
        if (jump > DRAWN_BAND.bridgeJump) continue;
        const score = gap + jump;
        if (score < bestScore && this.breaksAcross(a, b, from, to, whiteOnFace)) {
          bestScore = score;
          best = other;
        }
      }
      if (best < 0) continue;
      // A chain never loops back: the run bridged to starts after this one ends.
      this.runNext[run] = best;
      this.runPrev[best] = run;
      this.counts.bridged += 1;
      this.counts.bridgedColumns += this.runStart[best] - from - 1;
    }
  }

  /** Whether the felt whitewater reaches `bridgeWhite` on the face in every gap column, the face between the two ends'. */
  private breaksAcross(a: number, b: number, from: number, to: number, whiteOnFace: (column: number, crest: number, length: number) => number): boolean {
    const oa = a * ROLLER_STRIDE;
    const ob = b * ROLLER_STRIDE;
    for (let column = from + 1; column < to; column += 1) {
      const t = (column - from) / (to - from);
      const crest = this.crest[oa + ROLLER_FIELD.crest] * (1 - t) + this.crest[ob + ROLLER_FIELD.crest] * t;
      const length = this.crest[oa + ROLLER_FIELD.length] * (1 - t) + this.crest[ob + ROLLER_FIELD.length] * t;
      if (!(whiteOnFace(column, crest, length) >= DRAWN_BAND.bridgeWhite)) return false;
    }
    return true;
  }
}

/**
 * A run's scale in `slot` from `start` to `end` (columns), rising from 0 outside it by at most `rise` a column from either
 * end, as `alongCrest`'s shoulder: applied after the landing flash, so the band's ends fade in over 1 / `rise` columns.
 */
export function rampRun(table: Float32Array, slot: number, nx: number, start: number, end: number, rise: number): void {
  const at = (column: number) => (slot * nx + column) * ROLLER_STRIDE + ROLLER_FIELD.scale;
  let previous = 0;
  for (let column = start; column <= end; column += 1) {
    if (table[at(column)] > previous + rise) table[at(column)] = previous + rise;
    previous = table[at(column)];
  }
  previous = 0;
  for (let column = end; column >= start; column -= 1) {
    if (table[at(column)] > previous + rise) table[at(column)] = previous + rise;
    previous = table[at(column)];
  }
}
