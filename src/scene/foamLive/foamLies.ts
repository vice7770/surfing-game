import type { SurfaceGrid } from '../WaterSurface';

/** What the rows of the front say of a node in one picture: sums over them, each times how much of its foam is there. */
export interface FrontSums {
  /** How much, 1 and more well inside its edge. */
  readonly near: Float32Array;
  /** Its loose foam, m, and how closed the white is under it, 0 to 1. */
  readonly deep: Float32Array;
  readonly left: Float32Array;
  /** How long ago its crest passed the node, s, 0 ahead of it; and for how long it had carried foam then, s. */
  readonly late: Float32Array;
  readonly had: Float32Array;
}

/** What the water shows of a node: how far inside the foam's edge it lies, 0 to 1, the loose foam on it, m, and how white it is. */
export interface FoamThere { inside: number; loose: number; white: number }

/** The white's law: what a crest that passed `since` s ago has left of what lay under it, after it had carried foam for `carried` s. */
export type FoamLeft = (since: number, inside: number, carried: number, loose: number, closed: number, into: FoamThere) => void;

/**
 * A record: its node, when its crest passed, sea time, s (as long as it lies under the front, the last picture's), and the front's numbers there and then;
 * `INSIDE` how far the foam has come over it, `EDGE` how far the front's edge has.
 */
const NODE = 0, AT = 1, INSIDE = 2, EDGE = 3, CARRIED = 4, LOOSE = 5, CLOSED = 6, RECORD = 7;

/**
 * What the crests leave lying on the water (`?foamWake=lies`), node by node of the sea's grid.
 *
 * A front's direction and pace tremble from step to step, and where the strip behind it is laid straight back anew for each picture its far end
 * swings over metres of water: the net of foam behind a broken wave jumped. Foam that lies on the water does no such thing. So a node takes the
 * front's numbers as long as it lies under it, keeps those its crest passed it with, and from then on goes by its own clock.
 */
export class FoamLies {
  /** How many nodes have something on them. */
  count = 0;
  private kept = new Float64Array(RECORD * 4096);
  /** For each node of the grid the number of its record and one, or 0. */
  private record = new Int32Array(0);
  private grid: SurfaceGrid = { xMin: 0, zMin: 0, spacing: 0, nx: 0, nz: 0 };
  /** The moment of this picture, of the one before it and of the first, sea time, s. */
  private now = Number.NaN;
  private before = Number.NaN;
  private first = Number.NaN;
  private readonly here: FoamThere = { inside: 0, loose: 0, white: 0 };
  private readonly comes: FoamThere = { inside: 0, loose: 0, white: 0 };

  /** `lasts`: after so many s nothing is left. `covers`: from the first foam on a node until it lies under it whole, s at least. */
  constructor(private readonly law: FoamLeft, private readonly lasts: number, private readonly covers: number) {}

  /** Another sea: nothing lies on it. */
  forget(): void {
    for (let k = 0; k < this.count; k += 1) this.record[this.node(k)] = 0;
    this.count = 0;
    this.now = Number.NaN;
  }

  /**
   * A picture of sea time `now` on `grid`. Returns for how long the crests have run on since the last one, s: what they jumped over meanwhile was
   * never under them. Infinity where there was none, and as long as its fronts, which start with no foam, are still filling up: then all that lies
   * behind them is laid at once.
   */
  open(grid: SurfaceGrid, now: number): number {
    // The sea's time has gone back: the same wave again, or another sea.
    if (now < this.now) this.forget();
    if (Number.isNaN(this.now)) this.first = now;
    this.before = this.now;
    this.now = now;
    this.follow(grid);
    return now - this.first < 0.25 ? Number.POSITIVE_INFINITY : now - this.before;
  }

  /** The grid slides along the beach with the surfer, by whole nodes: what lies on the water stays on its own metre of it. */
  private follow(grid: SurfaceGrid): void {
    const { nx, nz, xMin, zMin, spacing } = grid, was = this.grid;
    if (was.nx === nx && was.nz === nz && was.xMin === xMin && was.zMin === zMin && was.spacing === spacing) return;
    this.grid = { xMin, zMin, spacing, nx, nz };
    if (this.record.length === nx * nz) this.record.fill(0); else this.record = new Int32Array(nx * nz);
    const { kept, record } = this, across = (was.xMin - xMin) / spacing, along = (was.zMin - zMin) / spacing;
    const many = was.spacing === spacing && Math.abs(across - Math.round(across)) + Math.abs(along - Math.round(along)) < 1e-3 ? this.count : 0;
    this.count = 0;
    for (let k = 0; k < many; k += 1) {
      const n = this.node(k), i = (n % was.nx) + Math.round(across), j = Math.floor(n / was.nx) + Math.round(along);
      if (i < 0 || j < 0 || i >= nx || j >= nz) continue;
      kept.copyWithin(this.count * RECORD, k * RECORD, (k + 1) * RECORD);
      kept[this.count * RECORD + NODE] = j * nx + i;
      this.count += 1;
      record[j * nx + i] = this.count;
    }
  }

  /** The front of this picture, over the nodes it `touched`; `gap` as `open` said. Then what has opened wholly is forgotten. */
  take(touched: readonly number[], sums: FrontSums, gap: number): void {
    const { record, now, before, here, comes } = this;
    const room = (this.count + touched.length) * RECORD;
    if (this.kept.length < room) {
      const more = new Float64Array(2 * room);
      more.set(this.kept);
      this.kept = more;
    }
    const { kept } = this;
    // Foam comes over a node as fast as fronts run, however far this one has swung.
    const most = gap / this.covers;
    for (const n of touched) {
      const near = sums.near[n], edge = Math.min(1, near), since = sums.late[n] / near, carried = sums.had[n] / near, loose = sums.deep[n] / near, closed = sums.left[n] / near;
      const k = record[n] - 1, o = (k < 0 ? this.count : k) * RECORD;
      let inside: number, at = now - since;
      if (k < 0) {
        // A crest behind which nothing lies has not passed here, unless it was in this picture.
        if (since > gap) continue;
        inside = Math.min(edge, most);
        this.count += 1;
        record[n] = this.count;
        kept[o + NODE] = n;
      } else if (kept[o + AT] >= before) {
        // Under this front in the last picture. What its edge draws back from opens in its own time.
        inside = Math.max(kept[o + INSIDE] - Math.min(1, gap / this.lasts), Math.min(edge, kept[o + INSIDE] + most));
        at = Math.max(at, kept[o + AT]);
      } else if (since > 0 && gap < Number.POSITIVE_INFINITY) {
        // Its crest has passed: that holds. Only a short front's edge still comes in; what a front that began here had no time to cover stays so, a soft end and no line across the water.
        const on = Math.min(most, Math.max(0, edge - kept[o + EDGE]));
        kept[o + INSIDE] += on;
        kept[o + EDGE] += on;
        continue;
      } else {
        // Another wave's front, over what the last one left: where it brings more.
        this.look(k);
        inside = Math.min(edge, here.white + most);
        this.law(since, inside, carried, loose, closed, comes);
        if (comes.white < here.white) continue;
      }
      kept[o + AT] = at;
      kept[o + INSIDE] = inside;
      kept[o + EDGE] = edge;
      kept[o + CARRIED] = carried;
      kept[o + LOOSE] = loose;
      kept[o + CLOSED] = closed;
    }
    for (let k = this.count - 1; k >= 0; k -= 1) {
      if (now - kept[k * RECORD + AT] < this.lasts) continue;
      record[this.node(k)] = 0;
      this.count -= 1;
      if (k === this.count) continue;
      kept.copyWithin(k * RECORD, this.count * RECORD, (this.count + 1) * RECORD);
      record[this.node(k)] = k + 1;
    }
  }

  /** The node of record `k`. */
  node(k: number): number { return this.kept[k * RECORD + NODE]; }

  /** What record `k` shows in this picture. */
  look(k: number): FoamThere {
    const { kept, here } = this, o = k * RECORD;
    this.law(this.now - kept[o + AT], kept[o + INSIDE], kept[o + CARRIED], kept[o + LOOSE], kept[o + CLOSED], here);
    return here;
  }
}
