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
