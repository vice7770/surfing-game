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
 * - a crest that has broken in a column is **followed** there, by its own place in the column (the highest water near
 *   where it was, moving in), and stays free until it has passed the beach, however long its white is gone: a broken
 *   crest whose white dies breaks again by the sea's own rule. The next crest behind it is held from the start;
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
import { GRAVITY } from './dispersion';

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
   * A crest that has broken in a column is followed there and stays free, from `behind` m on its seaward side to
   * `across` m ahead of it, until it has passed the beach (the coordinator's rule, 2026-12-16). Without it a broken crest
   * whose white dipped under `white` was held again and could not break again until its neighbour's white freed it: at
   * Big the crest was white 15 to 23 points less of the time in places (seeds 2 and 3). A rule by time (free for 2 s
   * after the white was last seen, e67c8e589) mended half of it and let the next crest in for one pair in a hundred.
   */
  behind: 2,
  /** It is a crest while no water within `crest` m either side of it is higher. */
  crest: 2,
  /** At each tick it is looked for from where it was to as far as it has run since at √(g × depth), and `reach` m more. */
  reach: 2,
  /** With no crest found there it is carried on at that speed for this many ticks, then let go. */
  lost: 3,
  /** A white stretch's crest is looked for up the face from its seaward edge, this far at most, m. */
  face: 12,
} as const;

/** Crests followed a column at once. */
const FOLLOWED = 8;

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
  private last = Number.NaN;
  /** The fine rows' spacing across shore, m. */
  private readonly rowStep: number;
  /** Per column, up to `FOLLOWED` crests that have broken there: each one's row now (−1: none) and its ticks with no crest found. */
  private readonly crestRows: Int32Array;
  private readonly crestLost: Uint8Array;
  /** Cells held after the last tick, and crests followed (for probes and tests). */
  held = 0;
  followed = 0;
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
    this.rowStep = Math.max(1e-6, zCenters[Math.min(nz - 1, first + 1)] - zCenters[first]);
    this.band = Math.max(1, Math.round(CANYON_HOLD.across / this.rowStep));
    this.rowsWhite = new Uint8Array(nz);
    this.rowsBefore = new Uint8Array(nz);
    this.rowsFree = new Uint8Array(nz);
    this.crestRows = new Int32Array(nx * FOLLOWED).fill(-1);
    this.crestLost = new Uint8Array(nx * FOLLOWED);
  }

  /** The sea was taken over or restored: the next tick is the next whole one from `time`, and no crest is followed. */
  reset(time: number): void {
    this.tick = Math.floor(time * this.pace + 1e-9);
    this.last = time;
    this.crestRows.fill(-1);
  }

  /** After a step of the sea at `time`, s: once every 1 / `pace` s, hold and free the arms' cells. */
  update(time: number): void {
    const tick = Math.floor(time * this.pace + 1e-9);
    if (tick === this.tick) return;
    this.tick = tick;
    const since = time - this.last;
    const dt = since > 0 && since < 5 ? since : 1 / this.pace;
    this.last = time;
    const { solver, firstRow, band, rowsWhite: white, rowsBefore: before, rowsFree: free } = this;
    const { nx, nz, bed, restLevel } = solver;
    let held = 0;
    this.followed = 0;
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
        this.follow(column, white, free, dt);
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
   * The crests that have broken in `column` (`CANYON_HOLD.behind`): each is moved in with the water, to the highest crest
   * from where it was to as far as it can have run in `dt` s (never seaward, so it cannot fall back onto the crest behind);
   * each stretch of white whose crest is not yet followed starts one, at the top of the face its seaward edge lies on;
   * and each one's rows, `behind` m on its seaward side to `across` m ahead, are free. A crest is let go in the shallows,
   * where it runs dry, or after `lost` ticks with no crest to be found.
   */
  private follow(column: number, white: Uint8Array, free: Uint8Array, dt: number): void {
    const { firstRow, band, rowStep, crestRows, crestLost } = this;
    const { nx, nz, h, bed, restLevel } = this.solver;
    const base = column * FOLLOWED;
    const eta = (row: number) => h[row * nx + column] + bed[row * nx + column] - restLevel;
    const span = Math.max(1, Math.round(CANYON_HOLD.crest / rowStep));
    const behind = Math.max(1, Math.round(CANYON_HOLD.behind / rowStep));
    const isCrest = (row: number) => {
      if (row - span < firstRow || row + span >= nz || !(h[row * nx + column] > 0.05)) return false;
      const top = eta(row);
      let over = false;
      for (let k = 1; k <= span; k += 1) {
        const before = eta(row - k), after = eta(row + k);
        if (before > top || after > top) return false;
        if (before < top || after < top) over = true;
      }
      return over;
    };
    // Each followed crest moves in with the water.
    for (let k = 0; k < FOLLOWED; k += 1) {
      const row = crestRows[base + k];
      if (row < 0) continue;
      const run = Math.sqrt(GRAVITY * Math.max(restLevel - bed[row * nx + column], CANYON_HOLD.shallow)) * dt;
      const to = Math.min(nz - 1, row + Math.ceil((run + CANYON_HOLD.reach) / rowStep));
      let best = -1, top = Number.NEGATIVE_INFINITY;
      for (let r = row; r <= to; r += 1) if (isCrest(r) && eta(r) > top) { best = r; top = eta(r); }
      let next = best;
      if (best >= 0) crestLost[base + k] = 0;
      else { next = Math.min(nz - 1, row + Math.round(run / rowStep)); crestLost[base + k] += 1; }
      const cell = next * nx + column;
      const gone = crestLost[base + k] > CANYON_HOLD.lost || next + span >= nz || !(h[cell] > 0.05) || !(restLevel - bed[cell] > CANYON_HOLD.shallow);
      crestRows[base + k] = gone ? -1 : next;
    }
    // Each stretch of white: its crest is followed from now on.
    const face = Math.max(1, Math.round(CANYON_HOLD.face / rowStep));
    for (let row = firstRow; row < nz; row += 1) {
      if (!white[row] || (row > firstRow && white[row - 1]) || (row > firstRow + 1 && white[row - 2])) continue;
      let end = row;
      while (end + 1 < nz && (white[end + 1] || (end + 2 < nz && white[end + 2]))) end += 1;
      // Its crest: up the face from the white's seaward edge, or on into the white where the edge lies behind the top.
      let crest = row;
      while (crest > firstRow && row - crest < face && eta(crest - 1) > eta(crest)) crest -= 1;
      if (crest === row) while (crest < end && eta(crest + 1) > eta(crest)) crest += 1;
      let seat = -1, spare = -1, inmost = 0;
      for (let k = 0; k < FOLLOWED; k += 1) {
        const at = crestRows[base + k];
        if (at < 0) { if (spare < 0) spare = k; continue; }
        if (at >= crest - span - 1 && at <= end + 1) seat = k;
        if (at > crestRows[base + inmost]) inmost = k;
      }
      if (seat >= 0) continue;
      // No seat to spare: the crest nearest the beach gives up its own.
      const k = spare >= 0 ? spare : inmost;
      crestRows[base + k] = crest;
      crestLost[base + k] = 0;
    }
    // Two seats on one crest are one; each crest's own rows are free.
    for (let k = 0; k < FOLLOWED; k += 1) {
      const at = crestRows[base + k];
      if (at < 0) continue;
      for (let j = k + 1; j < FOLLOWED; j += 1) if (crestRows[base + j] >= 0 && Math.abs(crestRows[base + j] - at) <= span) crestRows[base + j] = -1;
      this.followed += 1;
      for (let row = Math.max(firstRow, at - behind), to = Math.min(nz - 1, at + band); row <= to; row += 1) free[row] = 1;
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
