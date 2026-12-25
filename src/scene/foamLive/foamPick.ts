import { FOAM_FRONT_FIELD as R, FOAM_FRONT_STRIDE } from '../../wave/foamEngine/foamBirths';

/** Entries of the table: many more than the fronts near the eye. */
export const FOAM_PICKS = 2048;

/**
 * Which front an empty place of the ring looks at. Picked evenly, one place in five hundred would look at the metre before the
 * eye, where a hundred times more pieces are needed than far away, as they are smaller there: the births could not keep up.
 * So each front is picked by the pieces it needs, its foam over the cube of its smallest piece.
 *
 * `into` gets two numbers an entry: a front's row, and how likely that row is picked by one look at an even entry. `shift`, 0
 * to 1 and another each step, moves the entries over the fronts, so one that needs less than an entry has its turn too.
 * Returns whether there is any front with foam.
 */
export function pickFronts(front: ArrayLike<number>, rows: number, eye: { x: number; y: number; z: number }, grain: (far: number) => number, into: Float32Array, shift = 0.5): boolean {
  const needs = (n: number): number => {
    const o = n * FOAM_FRONT_STRIDE;
    const foam = front[o + R.foam] * front[o + R.width];
    return foam > 0 && front[o + R.length] > 0 ? foam / grain(Math.hypot(front[o + R.x] - eye.x, eye.y, front[o + R.z] - eye.z)) ** 3 : 0;
  };
  let all = 0;
  for (let n = 0; n < rows; n += 1) all += needs(n);
  into.fill(0);
  if (!(all > 0)) return false;
  const entries = into.length / 2;
  let entry = 0;
  let before = 0;
  for (let n = 0; n < rows && entry < entries; n += 1) {
    const own = needs(n);
    before += own;
    while (entry < entries && ((entry + shift) / entries) * all < before) { into[2 * entry] = n; into[2 * entry + 1] = own / all; entry += 1; }
  }
  return true;
}

/**
 * How many of the smallest pieces the fronts' foam would make: with it goes how many places the ring needs. Fronts further than
 * `reach` m from `middle` along either axis are left out: the pieces without a past stand for them.
 */
export function frontsNeed(front: ArrayLike<number>, rows: number, eye: { x: number; y: number; z: number }, grain: (far: number) => number, middle: { x: number; z: number } = eye, reach = Infinity): number {
  let all = 0;
  for (let n = 0; n < rows; n += 1) {
    const o = n * FOAM_FRONT_STRIDE, foam = front[o + R.foam] * front[o + R.width];
    if (Math.max(Math.abs(front[o + R.x] - middle.x), Math.abs(front[o + R.z] - middle.z)) > reach) continue;
    if (foam > 0 && front[o + R.length] > 0) all += foam / grain(Math.hypot(front[o + R.x] - eye.x, eye.y, front[o + R.z] - eye.z)) ** 3;
  }
  return all;
}

/** Seconds within which a closed row of the ring is empty: the motion lets its pieces age that fast. */
export const FOAM_CLOSING = 4;

/** Rows of a strip. */
export const FOAM_STRIP = 16;

/**
 * Which rows of the ring are in use, in strips of sixteen. Births go only into rows below `open`, which follows what the fronts need: up at
 * once, down by a strip five times a second, so that the foam thins evenly. `filled`: no row from there on holds a piece, so nobody needs to look at it.
 */
export class FoamRows {
  open: number;
  filled: number;
  /** The most that was open since `since` seconds. */
  private peak: number;
  private since = 0;
  private lower = 0;

  constructor(private readonly first: number, private readonly last: number, private readonly width: number, private readonly least: number) {
    this.open = this.filled = this.peak = first;
  }

  /** `needs`: places the fronts would fill now; 0 closes all. */
  take(needs: number, seconds: number): void {
    const wants = needs > 0 ? Math.min(this.last, this.first + FOAM_STRIP * Math.ceil((this.least + needs) / (FOAM_STRIP * this.width))) : this.first;
    this.lower += seconds;
    if (wants >= this.open) { this.open = wants; this.lower = 0; } else if (this.lower >= 0.2) { this.open = Math.max(wants, this.open - FOAM_STRIP); this.lower = 0; }
    this.peak = Math.max(this.peak, this.open);
    this.since += seconds;
    if (this.open >= this.filled) { this.filled = this.peak = this.open; this.since = 0; return; }
    // Two steps more than the closing takes: the ring is two pictures, and both have to be empty there.
    if (this.since < FOAM_CLOSING + 0.1) return;
    this.filled = this.peak;
    this.peak = this.open;
    this.since = 0;
  }

  clear(): void { this.open = this.filled = this.peak = this.first; this.since = this.lower = 0; }
}

/** The metres of sea along x that the table of the far fronts tells apart, and how many fronts behind each other in each. */
export const FOAM_FAR_CELLS = 1024;
export const FOAM_FAR_BEHIND = 2;

/**
 * Which front stands in each metre along x, for the pieces beyond the counting grid: `into` gets its row + 1, or 0, first the
 * front with the smaller z. A piece keeps its metre of the sea, so it keeps its look while the front runs on. Of more than two
 * fronts behind each other the two with most foam count. Fronts nearer than `from` m along both axes are left out, and those that run along x.
 */
export function pickFar(front: ArrayLike<number>, rows: number, eye: { x: number; z: number }, from: number, into: Float32Array): number {
  into.fill(0);
  let held = 0;
  const put = (at: number, n: number): void => { if (into[at] === 0) held += 1; into[at] = n + 1; };
  for (let n = 0; n < rows; n += 1) {
    const o = n * FOAM_FRONT_STRIDE, x = front[o + R.x], z = front[o + R.z], foam = front[o + R.foam];
    if (!(foam > 0) || !(front[o + R.length] > 0) || Math.abs(front[o + R.normalZ]) < Math.abs(front[o + R.normalX])) continue;
    if (Math.max(Math.abs(x - eye.x), Math.abs(z - eye.z)) < from) continue;
    const half = Math.max(0.5, 0.5 * front[o + R.width]);
    for (let metre = Math.ceil(x - half - 0.5); metre + 0.5 <= x + half; metre += 1) {
      const a = ((metre % FOAM_FAR_CELLS) + FOAM_FAR_CELLS) % FOAM_FAR_CELLS, b = a + FOAM_FAR_CELLS;
      const one = into[a] - 1, two = into[b] - 1;
      if (one < 0) { put(a, n); continue; }
      const at = (m: number) => front[m * FOAM_FRONT_STRIDE + R.z], holds = (m: number) => front[m * FOAM_FRONT_STRIDE + R.foam];
      // Two rows of the same front share a metre: the one with more foam stays.
      const same = Math.abs(at(one) - z) < 8 ? a : two >= 0 && Math.abs(at(two) - z) < 8 ? b : -1;
      if (same >= 0) { if (foam > holds(into[same] - 1)) put(same, n); continue; }
      if (two < 0) { if (z < at(one)) { put(b, one); put(a, n); } else put(b, n); continue; }
      const least = holds(one) < holds(two) ? a : b;
      if (foam <= holds(into[least] - 1)) continue;
      const other = least === a ? two : one;
      put(a, z < at(other) ? n : other);
      put(b, z < at(other) ? other : n);
    }
  }
  return held;
}
