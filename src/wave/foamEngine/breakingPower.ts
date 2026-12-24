/**
 * How much power each metre of a moving, breaking crest takes out of the wave (the Canyon foam engine, plan Q15:
 * docs/superpowers/handoffs/2026-12-21-canyon-foam-engine.md; the numbers behind the rule: docs/research/foam-engine).
 *
 * It reads the breaking cells the foam's own step listed (`FoamField.breakingCells`) and writes nothing back.
 *
 * **One sample a jump.** A crest breaks over several rows across shore, and every one of them sees the same jump of the
 * water, so adding the rows up counts one loss several times, and twice as often on rows half as wide. Down each column
 * the breaking cells are joined into jumps: cells no more than `gap` metres apart are one. On the Canyon two jumps in a
 * column nearly always lie 12 m or more apart (all but 55 of 92,574 pairs), so a jump is a crest there. A jump's loss is that
 * of a full bore from the water it runs into, as it stands, up to its crest, times the root of its largest breaking strength.
 * The bore is physics; the root is a fit to what the sea's energy flux loses, without a source (docs/research/foam-engine/POWER.md, "The cure").
 *
 * **The lip keeps the old reading** (`lip`: still water up to the highest breaking cell, times the strength) until it has a
 * limit of its own: with the new one the strongest would carry more than a cubic metre of water a metre (LAWS.md).
 *
 * Which wave of the spilling front owns the cells plays no part, so giving a jump another owner, or two, adds nothing.
 */
import { boreDissipation } from '../FoamField';
import type { ShallowWaterSolver } from '../ShallowWaterSolver';

/** Sea water, kg/m³ (the density the air under the foam is held against, `AerationField`). */
export const SEA_WATER_DENSITY = 1025;

export const BREAKING_POWER = {
  /** Breaking cells this close down a column are one jump, m (two jumps were never closer than 4 m; a row there is 1 m). */
  gap: 2,
  /** The crest stands at most this far seaward of a jump's highest breaking cell, m (2 m at most of them there). */
  crest: 6,
  /** The most jumps read in one column (four crests were the most measured there). */
  perColumn: 8,
  /** The water a jump runs into counts as at least this deep, m: over bare sand the bore's loss has no end. */
  shallowest: 0.05,
} as const;

/** The solver's fields the power is read from. */
export type PowerGrid = Pick<ShallowWaterSolver, 'nx' | 'nz' | 'dx' | 'h' | 'bed' | 'restLevel' | 'zCenters'>;

export class BreakingPower {
  /** The jumps of the last `read`, `count` of them: each one's column. */
  count = 0;
  readonly column: Int32Array;
  /** Its crest across shore, and its first and last breaking cell, z, m. */
  readonly z: Float64Array;
  readonly from: Float64Array;
  readonly to: Float64Array;
  /** The power it takes out of the wave for each metre of crest, W/m. */
  readonly power: Float64Array;
  /** What a lip still in the air on it takes up instead, W/m: the old reading. */
  readonly lip: Float64Array;
  /** Its largest breaking strength, and how far its top stands over still water, m. */
  readonly strength: Float64Array;
  readonly rise: Float64Array;
  /** The water it runs into, as it stands, m: the solver's depth as far beyond its foot as its foot lies from its crest. */
  readonly ahead: Float64Array;
  /** How far its crest stands over that water, m: over still water (`rise`) a crest behind a drained trough looks too low. */
  readonly tall: Float64Array;
  private readonly still: Float64Array;
  /** Per column, the jump its last cell joined (−1: none yet), and how many it holds. */
  private readonly open: Int32Array;
  private readonly held: Int32Array;

  constructor(private readonly grid: PowerGrid) {
    const size = grid.nx * BREAKING_POWER.perColumn;
    this.column = new Int32Array(size);
    this.z = new Float64Array(size);
    this.from = new Float64Array(size);
    this.to = new Float64Array(size);
    this.power = new Float64Array(size);
    this.lip = new Float64Array(size);
    this.strength = new Float64Array(size);
    this.rise = new Float64Array(size);
    this.ahead = new Float64Array(size);
    this.tall = new Float64Array(size);
    this.still = new Float64Array(size);
    this.open = new Int32Array(grid.nx);
    this.held = new Int32Array(grid.nx);
  }

  /**
   * Read the jumps from `count` breaking `cells`, in rising order (row by row toward the beach), with the breaking
   * `strength` per cell. Returns how many. A cell past `count` is an old step's and is never read.
   */
  read(cells: ArrayLike<number>, count: number, strength: ArrayLike<number>): number {
    const { nx, h, bed, restLevel, zCenters } = this.grid;
    const { open, held, column, z, from, to, still, rise } = this;
    open.fill(-1);
    held.fill(0);
    let jumps = 0;
    for (let n = 0; n < count; n += 1) {
      const i = cells[n];
      const b = strength[i];
      if (!(b > 0)) continue;
      const ix = i % nx;
      const iz = (i - ix) / nx;
      const at = zCenters[iz];
      const depth = restLevel - bed[i];
      const above = h[i] - depth;
      let jump = open[ix];
      // The rows widen offshore: neighbouring rows are always one jump.
      const spacing = iz > 0 ? at - zCenters[iz - 1] : 0;
      if (jump < 0 || at - to[jump] > Math.max(BREAKING_POWER.gap, spacing) + 1e-6) {
        if (held[ix] >= BREAKING_POWER.perColumn) continue;
        jump = jumps++;
        open[ix] = jump;
        held[ix] += 1;
        column[jump] = ix;
        from[jump] = at;
        rise[jump] = Number.NEGATIVE_INFINITY;
        this.strength[jump] = 0;
      }
      to[jump] = at;
      if (b > this.strength[jump]) this.strength[jump] = b;
      if (above > rise[jump]) {
        rise[jump] = above;
        z[jump] = this.crestBehind(i, iz);
        still[jump] = depth;
      }
    }
    for (let jump = 0; jump < jumps; jump += 1) {
      const before = this.cellAt(this.column[jump], 2 * to[jump] - z[jump]);
      const top = this.cellAt(this.column[jump], z[jump]);
      this.ahead[jump] = h[before];
      this.tall[jump] = Math.max(0, h[top] + bed[top] - h[before] - bed[before]);
      const ahead = Math.max(BREAKING_POWER.shallowest, this.ahead[jump]);
      this.power[jump] = SEA_WATER_DENSITY * Math.sqrt(this.strength[jump]) * boreDissipation(ahead, ahead + this.tall[jump]);
      this.lip[jump] = SEA_WATER_DENSITY * this.strength[jump] * boreDissipation(still[jump], still[jump] + rise[jump]);
    }
    this.count = jumps;
    return jumps;
  }

  /** Where the water stands highest seaward of cell i, climbing from it: the crest its breaking face belongs to, z, m. */
  private crestBehind(i: number, row: number): number {
    const { nx, h, bed, zCenters } = this.grid;
    let top = i;
    let iz = row;
    while (iz > 0 && zCenters[row] - zCenters[iz - 1] <= BREAKING_POWER.crest && h[top - nx] + bed[top - nx] > h[top] + bed[top]) {
      top -= nx;
      iz -= 1;
    }
    return zCenters[iz];
  }

  /** The cell of a column in the first row at or past z. */
  private cellAt(column: number, at: number): number {
    const { nx, nz, zCenters } = this.grid;
    let low = 0;
    let high = nz - 1;
    while (low < high) {
      const middle = (low + high) >> 1;
      if (zCenters[middle] < at) low = middle + 1;
      else high = middle;
    }
    return low * nx + column;
  }

  /** The power of every jump together, W: each one's power per metre over its column's width. */
  total(): number {
    let sum = 0;
    for (let jump = 0; jump < this.count; jump += 1) sum += this.power[jump];
    return sum * this.grid.dx;
  }
}
