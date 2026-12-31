/**
 * The Canyon's held break (`SurfZoneConfig.canyonHold`, the `?canyonHold` dev switch; canyon-hold, 2026-12-16): along each
 * outer arm a wave may not start breaking ahead of its own white. The white then runs along the wave at one pace, and the
 * crest ahead of it stands unbroken until the white arrives.
 *
 * Why: with the two outer arms run on to the map's edges (`canyonLine`) the wave is straight, so on some seas the sea's own
 * break runs along the outer arm at 9.6 m/s (4.4 on today's bed; Practice, seed 1), too fast to stay ahead of, and with the
 * steep pocket on, whose foam is held to a surfer's speed, the sea broke 12 to 38 m ahead of the foam in several pieces and
 * the pocket never formed. The water-physics advisor screened the rule (docs/research/canyon-straight-2026-12-15, "The
 * held break"); the pace is the coordinator's reading of the bench's rides (about 5 m/s along the wave).
 *
 * The rule, once every 1 / `pace` s, column by column outward from each arm's tip:
 * - a cell is **free** where white (the solver's breaking strength over `white`) lies within `across` m across shore of
 *   it, in its own column (its own bore running on) or in its neighbour on the peak's side (the white has reached it);
 * - within `tip` m of the tip, and in water shallower than `shallow` m, every cell is free: the peak breaks by the sea's
 *   own rule, and so does the shore break;
 * - a column the white has come to stays free for that crest, `keep` s after its own white was last seen, where the crest
 *   can be by then (a broken crest whose white dips for a moment breaks again by the sea's own rule);
 * - with a `limit`: a crest whose height over the still depth has passed it is free wherever it stands (a wave that steep
 *   breaks whether its white is near or not);
 * - every other cell of the arm is **held** (`BoussinesqSolver.holdBreak`): it breaks neither by itself nor from the side.
 * Read once a tick from the water as it stands, so the white moves one column a tick: `pace` m/s at most, slower where the
 * sea's own break is slower.
 *
 * It rewrites two per-cell fields the solver already reads (its onset and its sideways join), on the processor; a sea on
 * the graphics card takes the changed cells before its next step. Nothing is drawn or felt apart from the sea's own water.
 */
import type { BoussinesqSolver } from './BoussinesqSolver';

export const CANYON_HOLD = {
  /** The white's pace along the wave, m/s: the one number (the coordinator, 2026-12-16: 4.5 to 5.5, measured on the bench's rides). */
  pace: 5,
  /** Either side of a peak's tip the sea breaks by its own rule, m. */
  tip: 6,
  /** White within this of a cell across shore frees it, m: the face ahead of a crest and the crest line's slant from one column to the next. */
  across: 8,
  /** The breaking strength that counts as white. */
  white: 0.15,
  /** Water no deeper than this at rest is never held, m. */
  shallow: 0.5,
  /**
   * A column the white has come to stays free for that crest: for `keep` s after its own white was last seen, over where
   * the crest can be by then (it runs in at `slow` to `run` m/s; `behind` m of slack on its seaward side, `across` on the
   * other). Without it a broken crest whose white dipped under `white` for a moment was held again and could not break
   * again until its neighbour's white freed it: at Big the crest was white 15 to 23 points less of the time in places
   * (seeds 2 and 3). The band moves in with the crest, so the next crest comes inside it only if it follows within
   * `behind` + (`run` − `slow`) × `keep` = 10 m: one pair of crests in a hundred at Big, none at Practice.
   */
  keep: 2,
  slow: 4,
  run: 8,
  behind: 2,
} as const;

/** Crests remembered a column (`CANYON_HOLD.keep`). */
const KEPT = 3;

/** The arm's columns beside the tip whose white may start a crest's foam (`CanyonHold.onWhite`). */
const START_COLUMNS = 3;

/** One arm: its tip along shore and its far end, m (the hold runs from `tip` m off the tip to the end). */
export interface HoldArm {
  tip: number;
  to: number;
}

export class CanyonHold {
  /** Per arm: the free column on the tip's side, its columns outward, and the tip's own free columns on its side. */
  private readonly arms: { free: number; columns: number[]; tip: number[] }[];
  private readonly firstRow: number;
  private readonly band: number;
  private readonly rowsWhite: Uint8Array;
  private readonly rowsBefore: Uint8Array;
  private readonly rowsFree: Uint8Array;
  private tick = Number.NaN;
  /** Per column, up to `KEPT` crests whose white was seen there: where (z) and when (s; −Infinity: none). */
  private readonly keptZ: Float64Array;
  private readonly keptAt: Float64Array;
  /** Cells held after the last tick (for probes and tests). */
  held = 0;
  /**
   * Told at every tick of each stretch of white in each arm column: the arm (its place in the constructor's list), the
   * column, the stretch's most seaward row, z, and whether the column is one of the tip's own on that arm's side or
   * of the arm's first `START_COLUMNS` beside it (where a crest's white starts and first steps onto the arm). The drawn foam's front takes its columns from this, so it
   * follows the same white the hold releases by (the simulation's own onsets need a stronger break, and left the foam
   * short of it, or with no foam at all on a crest whose tip broke weakly).
   */
  onWhite?: (arm: number, column: number, z: number, first: boolean) => void;

  /**
   * @param from the hold starts at this distance across shore, z, m (the fine zone's seaward edge)
   * @param limit a crest's height over its still depth past which it is free; none: no limit
   */
  constructor(private readonly solver: BoussinesqSolver, arms: readonly HoldArm[], readonly pace: number, from: number, private readonly limit?: number) {
    const { nx, nz, xCenters, zCenters, dx } = solver;
    const column = (x: number) => Math.min(nx - 1, Math.max(0, Math.round((x - xCenters[0]) / dx)));
    this.arms = arms.map((arm) => {
      const way = Math.sign(arm.to - arm.tip) || 1;
      const columns: number[] = [];
      for (let c = column(arm.tip + way * CANYON_HOLD.tip); way > 0 ? c <= column(arm.to) : c >= column(arm.to); c += way) columns.push(c);
      const tip: number[] = [];
      for (let c = column(arm.tip + (way > 0 ? 0 : -dx)); way > 0 ? c < columns[0] : c > columns[0]; c += way) tip.push(c);
      return { free: column(arm.tip + way * (CANYON_HOLD.tip - dx)), columns, tip };
    });
    let first = 0;
    while (first < nz - 1 && zCenters[first] < from) first += 1;
    this.firstRow = first;
    this.band = Math.max(1, Math.round(CANYON_HOLD.across / Math.max(1e-6, zCenters[Math.min(nz - 1, first + 1)] - zCenters[first])));
    this.rowsWhite = new Uint8Array(nz);
    this.rowsBefore = new Uint8Array(nz);
    this.rowsFree = new Uint8Array(nz);
    this.keptZ = new Float64Array(nx * KEPT);
    this.keptAt = new Float64Array(nx * KEPT).fill(Number.NEGATIVE_INFINITY);
  }

  /** The sea was taken over or restored: the next tick is the next whole one from `time`. */
  reset(time: number): void {
    this.tick = Math.floor(time * this.pace + 1e-9);
    this.keptAt.fill(Number.NEGATIVE_INFINITY);
  }

  /** After a step of the sea at `time`, s: once every 1 / `pace` s, hold and free the arms' cells. */
  update(time: number): void {
    const tick = Math.floor(time * this.pace + 1e-9);
    if (tick === this.tick) return;
    this.tick = tick;
    const { solver, firstRow, band, rowsWhite: white, rowsBefore: before, rowsFree: free } = this;
    const { nx, nz, bed, restLevel } = solver;
    let held = 0;
    for (let index = 0; index < this.arms.length; index += 1) {
      const arm = this.arms[index];
      // The tip's own columns on this arm's side are never held; their white is where a crest's foam starts.
      if (this.onWhite) for (const column of arm.tip) { this.whiteRows(column, white); this.tell(index, column, white, true); }
      this.whiteRows(arm.free, before);
      for (const column of arm.columns) {
        this.whiteRows(column, white);
        if (this.onWhite) this.tell(index, column, white, Math.abs(column - arm.columns[0]) < START_COLUMNS);
        free.fill(0);
        for (let row = firstRow; row < nz; row += 1) {
          if (!before[row] && !white[row]) continue;
          for (let k = Math.max(firstRow, row - band), to = Math.min(nz - 1, row + band); k <= to; k += 1) free[k] = 1;
        }
        this.keepFree(column, white, free, time);
        if (this.limit !== undefined) this.freeSteep(column, free);
        for (let row = firstRow; row < nz; row += 1) {
          const cell = row * nx + column;
          const hold = !free[row] && restLevel - bed[cell] > CANYON_HOLD.shallow;
          solver.holdBreak(cell, hold);
          if (hold) held += 1;
        }
        before.set(white);
      }
    }
    this.held = held;
  }

  /**
   * A column the white has come to stays free for that crest (`CANYON_HOLD.keep`): each stretch of its own white is
   * remembered by its most seaward row, and for `keep` s after it was last seen the rows where that crest can be by now
   * are free.
   */
  private keepFree(column: number, white: Uint8Array, free: Uint8Array, time: number): void {
    const { firstRow, keptZ, keptAt } = this;
    const { nz, zCenters } = this.solver;
    const base = column * KEPT;
    for (let row = firstRow; row < nz; row += 1) {
      if (!white[row] || (row > firstRow && white[row - 1]) || (row > firstRow + 1 && white[row - 2])) continue;
      const z = zCenters[row];
      // The crest it belongs to: one remembered here that can have run to z since; else the seat last written longest ago.
      let seat = -1, oldest = 0;
      for (let k = 0; k < KEPT; k += 1) {
        const since = time - keptAt[base + k];
        if (since <= CANYON_HOLD.keep && z >= keptZ[base + k] + CANYON_HOLD.slow * since - CANYON_HOLD.across && z <= keptZ[base + k] + CANYON_HOLD.run * since + CANYON_HOLD.across) seat = k;
        if (keptAt[base + k] < keptAt[base + oldest]) oldest = k;
      }
      if (seat < 0) seat = oldest;
      keptZ[base + seat] = z;
      keptAt[base + seat] = time;
    }
    for (let k = 0; k < KEPT; k += 1) {
      const since = time - keptAt[base + k];
      if (!(since > 0 && since <= CANYON_HOLD.keep)) continue;
      const from = keptZ[base + k] + CANYON_HOLD.slow * since - CANYON_HOLD.behind, to = keptZ[base + k] + CANYON_HOLD.run * since + CANYON_HOLD.across;
      for (let row = firstRow; row < nz; row += 1) {
        if (zCenters[row] < from) continue;
        if (zCenters[row] > to) break;
        free[row] = 1;
      }
    }
  }

  /** Each stretch of white in `column` (two rows or more apart), told to `onWhite` by its most seaward row. */
  private tell(arm: number, column: number, white: Uint8Array, first: boolean): void {
    const { firstRow } = this;
    const { nz, zCenters } = this.solver;
    for (let row = firstRow; row < nz; row += 1) {
      if (white[row] && !(row > firstRow && white[row - 1]) && !(row > firstRow + 1 && white[row - 2])) this.onWhite!(arm, column, zCenters[row], first);
    }
  }

  /** Each row of `column`: 1 where the water is white (breaking over `white`, wet, deeper than `shallow` at rest). */
  private whiteRows(column: number, out: Uint8Array): void {
    const { nx, nz, breakingStrength, h, bed, restLevel } = this.solver;
    for (let row = this.firstRow; row < nz; row += 1) {
      const cell = row * nx + column;
      out[row] = breakingStrength[cell] > CANYON_HOLD.white && h[cell] > 0.05 && restLevel - bed[cell] > CANYON_HOLD.shallow ? 1 : 0;
    }
  }

  /** The limit: each crest of `column` whose height (over the trough ahead) passes `limit` of its still depth frees its rows. */
  private freeSteep(column: number, free: Uint8Array): void {
    const { nx, nz, h, bed, restLevel } = this.solver;
    const limit = this.limit!;
    const eta = (row: number) => h[row * nx + column] + bed[row * nx + column] - restLevel;
    for (let row = this.firstRow + 4; row < nz - 4; row += 1) {
      const cell = row * nx + column;
      if (!(h[cell] > 0.05)) break;
      const top = eta(row);
      let crest = true;
      for (let k = -4; k <= 4 && crest; k += 1) if (eta(row + k) > top) crest = false;
      if (!crest) continue;
      let low = top;
      for (let k = row + 1; k < Math.min(nz, row + 45); k += 1) {
        if (!(h[k * nx + column] > 0.05)) break;
        const e = eta(k);
        if (e > top + 0.02) break;
        if (e < low) low = e;
      }
      const depth = restLevel - bed[cell];
      if (!(depth > CANYON_HOLD.shallow) || !((top - low) / depth >= limit)) continue;
      for (let k = Math.max(this.firstRow, row - 3), to = Math.min(nz - 1, row + this.band); k <= to; k += 1) free[k] = 1;
    }
  }
}

/** Where the straight map's waves start and how far their white runs (`CANYON_TERRACE`), m. */
export interface RunPlan {
  /** The start patch, `startHalf` m either side of x `tip`; no wave starts further out than z `startZ`. */
  readonly tip: number;
  readonly startHalf: number;
  readonly startZ: number;
  /** Where the run ends, x. */
  readonly end: number;
  /**
   * The line the white runs along, z at x: no wave breaks seaward of it, any wave may shoreward of it. Without one the
   * white runs by the clock, at the pace asked for.
   */
  readonly line?: (x: number) => number;
  /**
   * With a line: where the white ends on the start's far side, x, for the wave that is at z at `time`, s (at most `fringe` m
   * past the start patch). Without one it ends at the start patch's edge, for every wave and all the way in.
   */
  readonly fray?: (z: number, time: number) => number;
  readonly fringe?: number;
}

/**
 * The straight map's one run of the white (`CanyonRun`; canyon-reef, 2026-12-23), the water-physics advisor's rule. `white`,
 * `across`, `keep`, `slow` and `behind` are `CANYON_HOLD`'s.
 */
export const CANYON_RUN = {
  /**
   * Readings a second on 1 m columns (fewer on wider ones): a gate opens within a twentieth of a second of its time. This,
   * `seaward`, `shore` and `CANYON_HOLD`'s `white` and `shallow` serve both rules; the rest is the clock's.
   */
  ticks: 20,
  /** A column's gate follows the white this far back along the wave, m: further than one column's flicker reaches. */
  lead: 6,
  /** …and opens this much before the pace asks, s: about the time a freed crest takes to turn white. */
  rise: 0.15,
  /**
   * What is taken off the pace asked for, m/s, because a crest already as steep as its onset turns white sooner than
   * `rise`: with 0.55 the white ran at 5.6 to 5.9 m/s where 6 was wanted and at 7.0 to 7.1 where 7 was (Medium and Big, seed 1).
   */
  ahead: 0.45,
  /** A crest runs in no faster than this, m/s. */
  run: 9,
  /** The white is remembered this long, s: more than the longest lag. */
  memory: 1.6,
  /** A gate stays open this long after its time, s. */
  open: 0.35,
  /** A gate never opens sooner after the white it follows than this, s (beside the start patch). */
  soonest: 0.02,
  /** White is looked for from this far seaward of where waves may start, m: nothing breaks further out. */
  seaward: 25,
  /** For the white found at the first reading: a crest's speed, m/s, and how far apart across shore its white lies in columns side by side, m. */
  crest: 5.5, beside: 4,
  /** With a line: how often the white's end behind the start is set anew, times a second. */
  frays: 4,
  /** Beside the run (past its end, and behind its start) only water shallower than this at rest may break, m: the shore break. */
  shore: 1.6,
} as const;

/** Stretches of white remembered a column: `CANYON_RUN.memory` of them at every reading, three waves at once. */
const LOGGED = Math.ceil(CANYON_RUN.memory * CANYON_RUN.ticks) * 3;

/**
 * Where the straight map's waves may break (`CANYON_TERRACE`): on a floor that is the same all along the beach a straight
 * wave would break everywhere at once, so each wave starts in one patch and its white runs along it.
 *
 * **By place** (`RunPlan.line`, the map's own rule; the advisor's, STEEP.md on `claude/canyon-reef`): a line on the map,
 * straight from the start patch to the reef's corner and on along its edge. Seaward of it every cell is held, shoreward free,
 * once and for all. A straight wave comes over the slanted line from one end to the other, so its white runs along it at the
 * wave's own speed over the line's slope, and meets the reef's edge whatever the wave. Beside the run all but the shore break
 * is held; on the start's far side the hold's edge is each wave's own (`RunPlan.fray`), so the white frays out there.
 *
 * **By the clock** (no line; for comparison): one pace for every wave, so a slow wave's white is past the edge and a fast
 * one's short of it. Read `CANYON_RUN.ticks` times a second (on 1 m columns) from the water as it stands:
 * - the start patch is held until the wave is in from `startZ`, so the biggest wave starts where the others do;
 * - a column of the run is held but where the white was `lead` m back along the wave, `lead` / pace s ago (less `rise`),
 *   moved in with the crest since; where its own white is now; and, for `keep` s, where its last white can have run to;
 * - every other column is held but for the shore break: the way out past the run's end, and the start's far side.
 *
 * `CanyonHold`'s white moves one column a tick from the column beside it, so the time a freed crest takes to turn white
 * adds to every metre; here it adds once in `lead` metres, and the pace asked for is the pace that comes out.
 */
export class CanyonRun {
  private readonly line?: (x: number) => number;
  private readonly fray?: (z: number, time: number) => number;
  /** With `fray`: the columns the white's end behind the start may lie in. */
  private readonly fringe: number[] = [];
  private frayed = Number.NaN;
  /** When the white's end behind the start was last set, solver time, s: a copied sea sets it as it was then, not anew (`reset`). */
  frayedAt?: number;
  /** The start patch's columns; the run's, outward from it; and how many columns back each of those looks. */
  private readonly starts: number[] = [];
  private readonly columns: number[] = [];
  private readonly back: number[] = [];
  private readonly rows: { first: number; start: number; seen: number };
  private readonly band: number;
  private readonly spacing: number;
  private readonly white: Uint8Array;
  private readonly free: Uint8Array;
  /** What each cell was last told (1 held), so the solver hears of changes only. */
  private readonly told: Uint8Array;
  /** Per column, the crests whose white was seen there (`CANYON_HOLD.keep`): where, z, and when, s. */
  private readonly keptZ: Float64Array;
  private readonly keptAt: Float64Array;
  /** Per column, the white of the last `memory` s, a ring: when, its most seaward row, z, and how many were ever written. */
  private readonly logAt: Float64Array;
  private readonly logZ: Float64Array;
  private readonly logged: Int32Array;
  private tick = Number.NaN;
  private started = false;
  private readonly rate: number;
  private readonly asked: number;
  /** Cells held after the last reading (for probes and tests). */
  held = 0;
  /** As `CanyonHold.onWhite`: the one arm (0), the column, its white's most seaward row, z, and whether a wave's foam may start there. */
  onWhite?: (arm: number, column: number, z: number, first: boolean) => void;

  /**
   * @param pace how fast the white is to run along the wave by the clock, and about how fast it does by the line, m/s
   * @param from the hold starts at this distance across shore, z, m (the fine zone's seaward edge)
   */
  constructor(private readonly solver: BoussinesqSolver, plan: RunPlan, readonly pace: number, from: number) {
    const { nx, nz, dx, xCenters, zCenters } = solver;
    this.line = plan.line;
    this.fray = plan.line && plan.fray;
    this.rate = CANYON_RUN.ticks / dx;
    this.asked = pace - CANYON_RUN.ahead;
    const way = Math.sign(plan.end - plan.tip) || 1;
    const column = (x: number) => Math.min(nx - 1, Math.max(0, Math.round((x - xCenters[0]) / dx)));
    const tip = column(plan.tip), end = column(plan.end);
    for (let c = tip; c >= 0 && c < nx && way * (plan.tip - xCenters[c]) <= plan.startHalf; c -= way) this.starts.push(c);
    for (let c = tip + way; way * (end - c) >= 0; c += way) {
      this.columns.push(c);
      this.back.push(way * Math.min(Math.abs(c - tip), Math.max(1, Math.round(CANYON_RUN.lead / dx))));
    }
    if (this.fray) for (let c = tip; c >= 0 && c < nx && way * (plan.tip - xCenters[c]) <= plan.startHalf + (plan.fringe ?? 0); c -= way) this.fringe.push(c);
    const rowFrom = (z: number) => { let row = 0; while (row < nz - 1 && zCenters[row] < z) row += 1; return row; };
    this.rows = { first: rowFrom(from), start: rowFrom(plan.startZ), seen: rowFrom(Math.max(from, plan.startZ - CANYON_RUN.seaward)) };
    this.spacing = Math.max(1e-6, zCenters[Math.min(nz - 1, this.rows.first + 1)] - zCenters[this.rows.first]);
    this.band = Math.max(1, Math.round(CANYON_HOLD.across / this.spacing));
    this.white = new Uint8Array(nz);
    this.free = new Uint8Array(nz);
    this.told = new Uint8Array(nx * nz);
    this.keptZ = new Float64Array(nx * KEPT);
    this.keptAt = new Float64Array(nx * KEPT).fill(Number.NEGATIVE_INFINITY);
    this.logAt = new Float64Array(nx * LOGGED).fill(Number.NEGATIVE_INFINITY);
    this.logZ = new Float64Array(nx * LOGGED);
    this.logged = new Int32Array(nx);
  }

  /**
   * The sea was taken over or restored: read at once, the white it finds taken as running. (Left to the next reading, a sea
   * just built and given a whole swell stepped once with nothing held, and its next crest broke along the whole beach.)
   * `frayedAt`: a copied sea's own, so its white's end behind the start stays where it stood until it is due anew.
   */
  reset(time: number, frayedAt = time): void {
    this.keptAt.fill(Number.NEGATIVE_INFINITY);
    this.logAt.fill(Number.NEGATIVE_INFINITY);
    this.started = false;
    this.tick = Number.NaN;
    this.frayed = Number.NaN;
    this.update(time);
    if (!this.fray || frayedAt === time) return;
    this.frayed = Number.NaN;
    this.setFringe(frayedAt, this.fray);
  }

  /** After a step of the sea at `time`, s: a reading when one is due. */
  update(time: number): void {
    const tick = Math.floor(time * this.rate + 1e-9);
    if (tick === this.tick) return;
    this.tick = tick;
    if (!this.started) this.begin(time);
    const { solver, free, white, rows, band, keptZ, keptAt, logAt, logZ } = this;
    const { nx, nz, dx } = solver;
    if (this.fray) this.setFringe(time, this.fray);
    // By the line nothing else changes from here on: the white is only read for the foam.
    if (this.line && !this.onWhite) return;
    for (const column of this.starts) { this.readWhite(column); this.remember(column, time, true); }
    // Past the start patch the white belongs to the wave that frays out there: it starts none of its own.
    for (let k = this.starts.length; k < this.fringe.length; k += 1) { this.readWhite(this.fringe[k]); this.remember(this.fringe[k], time, false); }
    for (let k = 0; k < this.columns.length; k += 1) {
      const column = this.columns[k];
      this.readWhite(column);
      this.remember(column, time, k < START_COLUMNS);
      if (this.line) continue;
      free.fill(0);
      // Its gate: the white `back` columns nearer the start, a lag ago, moved in with the crest.
      const from = column - this.back[k];
      const lag = Math.max(CANYON_RUN.soonest, (Math.abs(this.back[k]) * dx) / this.asked - CANYON_RUN.rise);
      for (let j = from * LOGGED, to = j + Math.min(LOGGED, this.logged[from]); j < to; j += 1) {
        const since = time - logAt[j];
        if (since < lag - 1e-6 || since > lag + CANYON_RUN.open) continue;
        this.clear(logZ[j] - CANYON_HOLD.across, logZ[j] + CANYON_RUN.run * since + CANYON_HOLD.across);
      }
      // Its own white, and where its last crests can be by now.
      for (let row = rows.seen; row < nz; row += 1) if (white[row]) free.fill(1, Math.max(rows.seen, row - band), Math.min(nz, row + band + 1));
      for (let j = column * KEPT; j < column * KEPT + KEPT; j += 1) {
        const since = time - keptAt[j];
        if (since > 0 && since <= CANYON_HOLD.keep) this.clear(keptZ[j] + CANYON_HOLD.slow * since - CANYON_HOLD.behind, keptZ[j] + CANYON_RUN.run * since + CANYON_HOLD.across);
      }
      for (let row = rows.seen; row < nz; row += 1) this.tell(row * nx + column, !free[row], CANYON_HOLD.shallow);
    }
  }

  /** The first reading: the cells that never change, and what white there is already, taken as having run here at the pace. */
  private begin(time: number): void {
    this.started = true;
    const { solver, rows, columns } = this;
    const { nx, nz, zCenters } = solver;
    const runs = new Set(columns), starts = new Set(this.starts);
    for (let row = rows.first; row < nz; row += 1) {
      for (let column = 0; column < nx; column += 1) {
        const cell = row * nx + column;
        if (starts.has(column)) this.tell(cell, row < rows.start, CANYON_HOLD.shallow);
        else if (!runs.has(column)) this.tell(cell, true, CANYON_RUN.shore);
        else if (this.line) this.tell(cell, zCenters[row] < this.line(solver.xCenters[column]), CANYON_HOLD.shallow);
        else if (row < rows.seen) this.tell(cell, true, CANYON_HOLD.shallow);
      }
    }
    if (this.line) return;
    // From the run's far end back: a stretch of white with none beside it further out is a leading end; the ones behind it
    // are where that end was, a column's time earlier each.
    let outer: { z: number; behind: number }[] = [];
    const along = [...columns].reverse().concat(this.starts);
    for (const column of along) {
      this.readWhite(column);
      const here: { z: number; behind: number }[] = [];
      for (let row = rows.seen; row < nz; row += 1) {
        if (!this.startsStretch(row)) continue;
        const z = zCenters[row];
        const next = outer.find((stretch) => Math.abs(stretch.z - z) <= CANYON_RUN.beside);
        const behind = next ? next.behind + solver.dx / this.pace : 0;
        here.push({ z, behind });
        for (let since = Math.min(behind, CANYON_RUN.memory); since > 0; since -= 1 / this.rate) this.log(column, time - since, z - CANYON_RUN.crest * since);
      }
      outer = here;
    }
  }

  /** The white's end behind the start: past each wave's own only the shore break. */
  private setFringe(time: number, fray: (z: number, time: number) => number): void {
    const due = Math.floor(time * CANYON_RUN.frays + 1e-9);
    if (due === this.frayed) return;
    this.frayed = due;
    this.frayedAt = time;
    const { nx, nz, xCenters, zCenters } = this.solver, { fringe } = this;
    const far = Math.sign(xCenters[fringe[fringe.length - 1]] - xCenters[fringe[0]]) || 1;
    for (let row = this.rows.start; row < nz; row += 1) {
      const end = fray(zCenters[row], time);
      for (const column of fringe) this.tell(row * nx + column, far * (xCenters[column] - end) > 0, CANYON_RUN.shore);
    }
  }

  /** Cell `cell` is to be held (or not) where it is deeper than `shallow` at rest. */
  private tell(cell: number, hold: boolean, shallow: number): void {
    const { solver, told } = this;
    const held = hold && solver.restLevel - solver.bed[cell] > shallow ? 1 : 0;
    if (told[cell] === held) return;
    told[cell] = held;
    this.held += held ? 1 : -1;
    solver.holdBreak(cell, held === 1);
  }

  /** The rows from z `from` to `to` are free. */
  private clear(from: number, to: number): void {
    const { rows, spacing, free } = this;
    const { zCenters, nz } = this.solver;
    const row = (z: number) => rows.first + (z - zCenters[rows.first]) / spacing;
    const first = Math.max(rows.seen, Math.ceil(row(from) - 1e-6)), last = Math.min(nz - 1, Math.floor(row(to) + 1e-6));
    if (last >= first) free.fill(1, first, last + 1);
  }

  private readWhite(column: number): void {
    const { nx, nz, breakingStrength, h, bed, restLevel } = this.solver;
    const { white, rows } = this;
    for (let row = rows.seen; row < nz; row += 1) {
      const cell = row * nx + column;
      white[row] = breakingStrength[cell] > CANYON_HOLD.white && h[cell] > 0.05 && restLevel - bed[cell] > CANYON_HOLD.shallow ? 1 : 0;
    }
  }

  /** Whether `row` of the column just read is the most seaward of a stretch of white (two dark rows or more apart). */
  private startsStretch(row: number): boolean {
    const { white } = this;
    const { seen } = this.rows;
    return white[row] === 1 && !(row > seen && white[row - 1]) && !(row > seen + 1 && white[row - 2]);
  }

  private log(column: number, time: number, z: number): void {
    const j = column * LOGGED + (this.logged[column] % LOGGED);
    this.logAt[j] = time;
    this.logZ[j] = z;
    this.logged[column] += 1;
  }

  /** The column just read: each stretch of its white logged for the columns ahead, kept for its own crest, and told to the foam. */
  private remember(column: number, time: number, first: boolean): void {
    const { rows, keptZ, keptAt } = this;
    const { nz, zCenters } = this.solver;
    const base = column * KEPT;
    for (let row = rows.seen; row < nz; row += 1) {
      if (!this.startsStretch(row)) continue;
      const z = zCenters[row];
      this.onWhite?.(0, column, z, first);
      if (this.line) continue;
      this.log(column, time, z);
      // The crest it belongs to: one kept here that can have run to z since; else the seat last written longest ago.
      let seat = -1, oldest = 0;
      for (let k = 0; k < KEPT; k += 1) {
        const since = time - keptAt[base + k];
        if (since <= CANYON_HOLD.keep && z >= keptZ[base + k] + CANYON_HOLD.slow * since - CANYON_HOLD.across && z <= keptZ[base + k] + CANYON_RUN.run * since + CANYON_HOLD.across) seat = k;
        if (keptAt[base + k] < keptAt[base + oldest]) oldest = k;
      }
      if (seat < 0) seat = oldest;
      keptZ[base + seat] = z;
      keptAt[base + seat] = time;
    }
  }
}
