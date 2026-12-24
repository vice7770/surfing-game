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
 * Phase 0d (the notch): the felt lens table keeps ROLLER_SLOTS lenses a column and gives an old wave's lens up to a newer
 * one in a full column, so on a crest that keeps restarting a stretch can be left holding only new ids whose curls have
 * not landed: the band there shrank to a strip at the landing line (a 3 m notch from 70 m, his sea at 654.58 s). So the
 * builder remembers, per column, each crest it drew white, when that white landed and how white it was (`clock`, kept by
 * `build` with its `time`): a piece on a remembered crest is cut by the older clock (`SpillingCurl.drawEntry`'s `older`)
 * and drawn at least as white and as far down the face (a new lens's felt scale and length start small and grow with its
 * travel). Only a piece younger than the white it joins takes them, so a crest that stops breaking still fades. A memory is carried at
 * its crest's speed and forgotten `memoryHold` s after it was last drawn.
 *
 * Round G14 (docs/research/foam-edge-g14, the band on dry sand): the memory's reach is each piece's own below its own
 * crest line (measured below the oldest piece's, a piece that took the clock gave back more than it took, and the reach
 * grew every build, to a band 262 m long), and `clipToWater` ends every drawn entry at the water's edge (a remembered
 * reach does not shrink with a bore running up the beach, whose felt lens does).
 *
 * The strips on the wash (docs/research/shallow-foam-2026-12-24; the straight map): where a crest's oldest lens was gone
 * and only newer ones were left, nothing corrected the remembered reach, so those columns were drawn 5 to 13 m past the
 * roller's own toe, up to the edge of the water, beside columns that ended at it. With a piece's `foot` given, the
 * remembered reach goes down to what the crest's section measures now.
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
  /**
   * A remembered crest is forgotten this long after it was last drawn, s: longer than a build's gap (a snapshot, 1/60 to
   * 1/4 s) and far shorter than the next crest's arrival (a wave period, 11–18 s at the Canyon).
   */
  memoryHold: 0.5,
  /**
   * A drawn entry ends at the water's edge: its toe is cut at the first cell from its crest shoreward whose water is
   * shallower than this, m (round G14: the remembered reach drew the band up the dry beach). The comb scan's edge.
   */
  dryDepth: 0.02,
  /** Such a reach goes over to the section's within about this, s (`BandPieceLook.foot`). */
  reachRelax: 0.3,
} as const;

/**
 * A crest's white, as the band remembers it: since its curl landed and since its front reached the column, s, and how
 * white it was drawn (its merged scale, before the ends' ramp) and how far down the face, m below its crest line.
 */
export interface BandClock {
  since: number;
  age: number;
  scale: number;
  reach: number;
}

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
  /** Whether it took a remembered crest's clock this build (`applyClock`): its reach is then the memory's, not its own. */
  inherited?: boolean;
  /**
   * How far below its crest its lens's section reaches now, m across shore (without a young lens's ramp). Given, a crest
   * left with nothing but newer pieces lets a longer remembered reach go down to it (`reachRelax`); absent, it carries
   * the old reach on, as before.
   */
  foot?: number;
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
  /** Pieces this build that took an older clock from the memory, and crests the memory holds after it. */
  inherited: number;
  remembered: number;
  /** Entries `clipToWater` cut at the water's edge after the build (G14; set by its caller, 0 until then). */
  clipped: number;
}

/**
 * Builds the by-crest band. Give it each column's pieces (`add`), then `build` writes the drawn table, its look and the
 * fray's ages. Scratch is kept between builds (the worker writes one a snapshot).
 */
export class DrawnBandBuilder {
  readonly counts: DrawnBandCounts = { pieces: 0, crests: 0, runs: 0, bridged: 0, bridgedColumns: 0, dropped: 0, inherited: 0, remembered: 0, clipped: 0 };
  private readonly per: number;
  // Pieces per column (at most `per`), and the merged crests per column.
  private readonly pieceCount: Int32Array;
  private readonly piece: Float32Array;
  private readonly pBase: Float64Array;
  private readonly pSince: Float64Array;
  private readonly pAge: Float64Array;
  private readonly pHeight: Float64Array;
  private readonly pDir: Int8Array;
  private readonly pInherited: Uint8Array;
  private readonly pFoot: Float64Array;
  private readonly crestCount: Int32Array;
  private readonly crest: Float32Array;
  private readonly cBase: Float64Array;
  private readonly cSince: Float64Array;
  private readonly cAge: Float64Array;
  private readonly cHeight: Float64Array;
  private readonly cDir: Int8Array;
  /** Each crest's reach for the memory: the farthest any of its drawn pieces reaches below its own crest line, m. */
  private readonly cReach: Float64Array;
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
  // The memory, `per` crests a column: each crest's line and speed across shore when last drawn, that time, and when its
  // white landed and its front reached the column (sim time, s); and the next build's, swapped in after it.
  private memCount: Int32Array;
  private memBase: Float64Array;
  private memSpeed: Float64Array;
  private memSeen: Float64Array;
  private memLanded: Float64Array;
  private memReached: Float64Array;
  private memScale: Float64Array;
  private memReach: Float64Array;
  private nextCount: Int32Array;
  private nextBase: Float64Array;
  private nextSpeed: Float64Array;
  private nextSeen: Float64Array;
  private nextLanded: Float64Array;
  private nextReached: Float64Array;
  private nextScale: Float64Array;
  private nextReach: Float64Array;
  private lastTime = Number.NEGATIVE_INFINITY;
  private pendingInherited = 0;
  /** The share of a reach past the section's kept this build (`reachRelax`). */
  private keep = 1;

  /**
   * `ownReach` (G14's `?bandReach=lens`): a crest's remembered reach is the farthest its pieces that did not take the
   * clock reach, while any is drawn; only a crest of nothing but newer ids carries the old reach on. Without it, the
   * reach of every piece, the inheriting ones' too, so a reach is held while the crest is drawn.
   */
  constructor(readonly nx: number, readonly dx: number, per = ROLLER_SLOTS, readonly ownReach = false) {
    this.per = per;
    const size = nx * per;
    this.pieceCount = new Int32Array(nx);
    this.piece = new Float32Array(size * ROLLER_STRIDE);
    this.pBase = new Float64Array(size);
    this.pSince = new Float64Array(size);
    this.pAge = new Float64Array(size);
    this.pHeight = new Float64Array(size);
    this.pDir = new Int8Array(size);
    this.pInherited = new Uint8Array(size);
    this.pFoot = new Float64Array(size);
    this.crestCount = new Int32Array(nx);
    this.crest = new Float32Array(size * ROLLER_STRIDE);
    this.cBase = new Float64Array(size);
    this.cSince = new Float64Array(size);
    this.cAge = new Float64Array(size);
    this.cHeight = new Float64Array(size);
    this.cDir = new Int8Array(size);
    this.cReach = new Float64Array(size);
    this.cRun = new Int32Array(size);
    this.runStart = new Int32Array(size);
    this.runEnd = new Int32Array(size);
    this.runFirst = new Int32Array(size);
    this.runLast = new Int32Array(size);
    this.runNext = new Int32Array(size);
    this.runPrev = new Int32Array(size);
    this.order = new Int32Array(size);
    this.memCount = new Int32Array(nx);
    this.memBase = new Float64Array(size);
    this.memSpeed = new Float64Array(size);
    this.memSeen = new Float64Array(size);
    this.memLanded = new Float64Array(size);
    this.memReached = new Float64Array(size);
    this.memScale = new Float64Array(size);
    this.memReach = new Float64Array(size);
    this.nextCount = new Int32Array(nx);
    this.nextBase = new Float64Array(size);
    this.nextSpeed = new Float64Array(size);
    this.nextSeen = new Float64Array(size);
    this.nextLanded = new Float64Array(size);
    this.nextReached = new Float64Array(size);
    this.nextScale = new Float64Array(size);
    this.nextReach = new Float64Array(size);
  }

  /**
   * The oldest white the band remembers on a crest at `base` (z, m) in `column` at `time`: each remembered crest carried
   * from where it was last drawn at its speed, within `mergeReach` of `base`. False where none is (`out` untouched).
   */
  clock(column: number, base: number, time: number, out: BandClock): boolean {
    if (time < this.lastTime) return false;
    const from = column * this.per;
    let found = false;
    for (let k = 0; k < this.memCount[column]; k += 1) {
      const m = from + k;
      const dt = time - this.memSeen[m];
      if (!(dt <= DRAWN_BAND.memoryHold)) continue;
      if (!(Math.abs(this.memBase[m] + this.memSpeed[m] * dt - base) <= DRAWN_BAND.mergeReach)) continue;
      const since = time - this.memLanded[m];
      if (found && since <= out.since) continue;
      out.since = since;
      out.age = time - this.memReached[m];
      out.scale = this.memScale[m];
      out.reach = this.memReach[m];
      found = true;
    }
    return found;
  }

  /** Forget everything remembered (a sea restored or restarted). */
  forget(): void {
    this.memCount.fill(0);
    this.lastTime = Number.NEGATIVE_INFINITY;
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
    this.pInherited[at] = look.inherited ? 1 : 0;
    this.pFoot[at] = look.foot ?? Number.NaN;
    this.pieceCount[column] = k + 1;
    return true;
  }

  /**
   * Write the drawn table (`ROLLER_FIELD`, slot-major, `nx` columns a slot, all of it), and where given its look
   * (`BAND_LOOK_FIELD`) and each entry's age and peel direction for the fray. `whiteOnFace(column, crest, length)`: the
   * felt whitewater's largest value on the face from `crest` down `length` m in that column (the bridge's test). With
   * `time` (sim time, s), the crests drawn white are remembered for `clock`; time going back forgets all first.
   */
  build(table: Float32Array, look: Float32Array | undefined, bandAge: Float64Array | undefined, bandDirection: Int8Array | undefined,
    whiteOnFace: (column: number, crest: number, length: number) => number, time?: number): DrawnBandCounts {
    const { nx, counts } = this;
    counts.pieces = 0;
    counts.crests = 0;
    counts.runs = 0;
    counts.bridged = 0;
    counts.bridgedColumns = 0;
    counts.dropped = 0;
    counts.inherited = 0;
    counts.remembered = 0;
    counts.clipped = 0;
    const dt = time !== undefined && time > this.lastTime ? Math.min(DRAWN_BAND.memoryHold, time - this.lastTime) : 0;
    this.keep = DRAWN_BAND.reachRelax / (DRAWN_BAND.reachRelax + dt);
    for (let column = 0; column < nx; column += 1) {
      counts.pieces += this.pieceCount[column];
      this.mergeColumn(column);
      counts.crests += this.crestCount[column];
    }
    if (time !== undefined) this.remember(time);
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
      let reach = Number.NEGATIVE_INFINITY;
      let own = Number.NEGATIVE_INFINITY;
      let foot = Number.NEGATIVE_INFINITY;
      for (let m = k; m <= end; m += 1) {
        const p = base + idx[base + m];
        const o = p * ROLLER_STRIDE;
        const g = piece[o + ROLLER_FIELD.scale];
        if (!(g > 0)) continue;
        scale = Math.max(scale, g);
        top = Math.min(top, piece[o + ROLLER_FIELD.crest]);
        bottom = Math.max(bottom, piece[o + ROLLER_FIELD.crest] + piece[o + ROLLER_FIELD.length]);
        reach = Math.max(reach, piece[o + ROLLER_FIELD.crest] + piece[o + ROLLER_FIELD.length] - this.pBase[p]);
        if (this.pFoot[p] > foot) foot = this.pFoot[p];
        if (!this.pInherited[p]) own = Math.max(own, piece[o + ROLLER_FIELD.crest] + piece[o + ROLLER_FIELD.length] - this.pBase[p]);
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
      // `ownReach`: the crest's own lens, while one is drawn, sets the reach remembered (G14, the bowl's comb).
      this.cReach[at] = this.ownReach && own > Number.NEGATIVE_INFINITY ? own
        : foot > Number.NEGATIVE_INFINITY && reach > foot ? foot + (reach - foot) * this.keep : reach;
      this.cRun[at] = -1;
      crests += 1;
    }
    this.crestCount[column] = crests;
  }

  /**
   * This build's crests drawn white (landed: `since` ≥ 0) become the memory, each with its line, speed and clocks; a
   * crest remembered before and not drawn again stays while younger than `memoryHold`, unless a drawn crest now stands
   * where it would be. At most `per` a column, the drawn first.
   */
  private remember(time: number): void {
    const { nx, per } = this;
    if (time < this.lastTime) this.memCount.fill(0);
    let remembered = 0;
    for (let column = 0; column < nx; column += 1) {
      const from = column * per;
      let n = 0;
      for (let k = 0; k < this.crestCount[column] && n < per; k += 1) {
        const at = from + k;
        const since = this.cSince[at];
        if (!(since >= 0)) continue;
        const m = from + n;
        this.nextBase[m] = this.cBase[at];
        this.nextSpeed[m] = this.crest[at * ROLLER_STRIDE + ROLLER_FIELD.flowZ];
        this.nextSeen[m] = time;
        this.nextLanded[m] = time - since;
        const age = this.cAge[at];
        this.nextReached[m] = age === age ? time - Math.max(age, since) : time - since;
        this.nextScale[m] = this.crest[at * ROLLER_STRIDE + ROLLER_FIELD.scale];
        // Each piece's reach below its own crest line (G14): measured below the oldest piece's instead, a piece that took
        // the clock gave back the reach plus the gap between the two crest lines, so the reach grew every build.
        this.nextReach[m] = this.cReach[at];
        n += 1;
      }
      const drawn = n;
      if (time >= this.lastTime) {
        for (let k = 0; k < this.memCount[column] && n < per; k += 1) {
          const old = from + k;
          const dt = time - this.memSeen[old];
          if (!(dt <= DRAWN_BAND.memoryHold)) continue;
          const now = this.memBase[old] + this.memSpeed[old] * dt;
          let taken = false;
          for (let j = 0; j < drawn && !taken; j += 1) if (Math.abs(this.nextBase[from + j] - now) <= DRAWN_BAND.mergeReach) taken = true;
          if (taken) continue;
          const m = from + n;
          this.nextBase[m] = this.memBase[old];
          this.nextSpeed[m] = this.memSpeed[old];
          this.nextSeen[m] = this.memSeen[old];
          this.nextLanded[m] = this.memLanded[old];
          this.nextReached[m] = this.memReached[old];
          this.nextScale[m] = this.memScale[old];
          this.nextReach[m] = this.memReach[old];
          n += 1;
        }
      }
      this.nextCount[column] = n;
      remembered += n;
    }
    [this.memCount, this.nextCount] = [this.nextCount, this.memCount];
    [this.memBase, this.nextBase] = [this.nextBase, this.memBase];
    [this.memSpeed, this.nextSpeed] = [this.nextSpeed, this.memSpeed];
    [this.memSeen, this.nextSeen] = [this.nextSeen, this.memSeen];
    [this.memLanded, this.nextLanded] = [this.nextLanded, this.memLanded];
    [this.memReached, this.nextReached] = [this.nextReached, this.memReached];
    [this.memScale, this.nextScale] = [this.nextScale, this.memScale];
    [this.memReach, this.nextReach] = [this.nextReach, this.memReach];
    this.lastTime = time;
    this.counts.remembered = remembered;
    this.counts.inherited = this.pendingInherited;
    this.pendingInherited = 0;
  }

  /** Count a piece that took an older clock from the memory this build (`counts.inherited`). */
  noteInherited(): void {
    this.pendingInherited += 1;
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

/**
 * The Canyon's steep pocket (checkpoint 2, the foam's wall): in each slot of the drawn `table`, from column `from` to `to`,
 * the foam's lower edge (an entry's crest line plus its reach down the face) steps by at most `step` m from one column to
 * the next, and a run's own end counts as the crest line itself, so a piece of foam ends in a slope and not in a wall.
 *
 * Each column's foam slides down the face on its own clock from the moment its lip lands. Where foam is held to a surfer's
 * speed along the wave, a new piece that broke a second or two ago stands next to the column the old foam has only just
 * reached, and the lower edge between them stepped by 4 m. Only the reach is cut, never lengthened, and no other field is
 * touched; a column just outside `from`…`to` is read as it stands and left alone. Drawn only, as all of this table.
 */
export function easeToe(table: Float32Array, nx: number, from: number, to: number, step: number): void {
  const first = Math.max(0, from), last = Math.min(nx - 1, to);
  for (let slot = 0; slot < ROLLER_SLOTS; slot += 1) {
    const at = (column: number) => (slot * nx + column) * ROLLER_STRIDE;
    /** A column's lower edge, or NaN where it carries no foam (or lies off the table). */
    const toe = (column: number) => (column >= 0 && column < nx && table[at(column) + ROLLER_FIELD.scale] > 0
      ? table[at(column) + ROLLER_FIELD.crest] + table[at(column) + ROLLER_FIELD.length] : Number.NaN);
    for (const way of [1, -1]) {
      for (let column = way > 0 ? first : last; column >= first && column <= last; column += way) {
        const o = at(column);
        if (!(table[o + ROLLER_FIELD.scale] > 0)) continue;
        const crest = table[o + ROLLER_FIELD.crest];
        // The neighbour it has just passed: its lower edge, or, where it carries no foam, this column's own crest line.
        const before = toe(column - way);
        const most = (before === before ? before : crest) + step;
        if (crest + table[o + ROLLER_FIELD.length] > most) table[o + ROLLER_FIELD.length] = Math.max(0, most - crest);
      }
    }
  }
}

/**
 * A piece that took a remembered crest's clock (`DrawnBandBuilder.clock`), drawn at least as white and as far down the
 * face as that crest was: its entry at `o`, whose crest line before the cut was `base`. A piece the cut left undrawn
 * stays undrawn.
 */
export function applyClock(entry: Float32Array, o: number, base: number, clock: BandClock): void {
  if (!(entry[o + ROLLER_FIELD.scale] > 0)) return;
  if (entry[o + ROLLER_FIELD.scale] < clock.scale) entry[o + ROLLER_FIELD.scale] = clock.scale;
  const bottom = base + clock.reach;
  if (entry[o + ROLLER_FIELD.crest] + entry[o + ROLLER_FIELD.length] < bottom) entry[o + ROLLER_FIELD.length] = bottom - entry[o + ROLLER_FIELD.crest];
}

/**
 * Round G14: each drawn entry in `table` (`ROLLER_FIELD`, slot-major, `nx` columns a slot) cut at the water's edge.
 * `edge(column, crest, toe)` is where the water first runs out from `crest` shoreward to `toe` in that column (`toe`
 * where it does not). An entry whose toe lies past it ends there; one whose crest is already dry, or that keeps under
 * 5 cm (the curl's cut's least), is not drawn. Every entry the water reaches to its toe is left as it was. Returns how
 * many entries were cut.
 */
export function clipToWater(table: Float32Array, nx: number, edge: (column: number, crest: number, toe: number) => number): number {
  let cut = 0;
  for (let slot = 0; slot < ROLLER_SLOTS; slot += 1) {
    for (let column = 0; column < nx; column += 1) {
      const o = (slot * nx + column) * ROLLER_STRIDE;
      if (!(table[o + ROLLER_FIELD.scale] > 0)) continue;
      const crest = table[o + ROLLER_FIELD.crest];
      const toe = crest + table[o + ROLLER_FIELD.length];
      const at = edge(column, crest, toe);
      if (!(at < toe)) continue;
      cut += 1;
      if (!(at - crest > 0.05)) {
        table[o + ROLLER_FIELD.scale] = 0;
        continue;
      }
      table[o + ROLLER_FIELD.length] = at - crest;
    }
  }
  return cut;
}
