import type { GeometryGroup } from 'three';
import { devParam } from '../../devTools';
import { BAND_ROWS } from './deepBands';

/**
 * The ride's far water with fewer lines (docs/research/picture-budget-2026-12-23).
 *
 * The coarse water has a corner every metre of the solver's grid, out to its offshore edge. Far away many of its
 * triangles are smaller than a pixel, and most say nothing: the sea between two waves is nearly flat. So the solid deep
 * rows (`deepWater.ts`) are taken in bands of `FAR_BAND` rows, and a band draws every second or fourth line where that
 * moves no point of its surface by more than `FAR_LINES.pixels` of a pixel. Not a distance decides, but what would be
 * seen: a crest keeps its lines much farther out than the trough before it, and a low camera more than a high one.
 *
 * Off by default (`?farLines=on`): the picture is not the same. Looking out over the waves the far crests stand against
 * the sky, and there a quarter of a pixel still changes a line of pixels along the horizon.
 *
 * No crack can open: the rim of every sparser band keeps all its corners, so it meets its neighbour, the see-through rest
 * and the edge band corner on corner. The lists are made once a grid and drawn in ranges, so nothing is uploaded again.
 */

/** Rows of cells in a band. */
export const FAR_BAND = BAND_ROWS;
/** Lines left out: every second one kept, every fourth one kept. */
export const FAR_STEPS = [2, 4] as const;
export const FAR_LINES = {
  /** The most a point of the surface may move, pixels of the picture. */
  pixels: 0.25,
  /** The most foam and air there may be: where the sea is white it keeps every line. */
  foam: 0.004,
  /** The most the bed under the water may change, as a share of its depth. */
  bed: 0.02,
};
/**
 * A band is looked at again every so many pictures, a share of them in each: a wave travels less than a metre in four.
 * At once where the camera has come nearer than the choice was made for.
 */
export const FAR_EVERY = 4;
/** The most pieces a picture draws the deep rows in; what is left then draws every line. */
export const FAR_PIECES = 12;

/** `?farLines=on`; anything else: off. */
export const farLinesOn = (search?: string): boolean => devParam('farLines', search)?.trim().toLowerCase() === 'on';

type Corner = readonly [number, number];

/** One triangle, wound as given, its sides `ab` and `bc` cut at every corner where asked. */
function cutTriangle(out: number[], at: (corner: Corner) => number, a: Corner, b: Corner, c: Corner, ab: boolean, bc: boolean, step: number): void {
  const along = (from: Corner, to: Corner, cut: boolean) => {
    const n = cut ? step : 1;
    return Array.from({ length: n + 1 }, (_, k) => at([from[0] + ((to[0] - from[0]) * k) / n, from[1] + ((to[1] - from[1]) * k) / n]));
  };
  // From b outward both ways: the strip between the two sides, closed by the third.
  const left = along(b, a, ab);
  const right = along(b, c, bc);
  let l = 1;
  let r = 1;
  out.push(left[1], left[0], right[1]);
  while (l < left.length - 1 || r < right.length - 1) {
    if (l < left.length - 1) {
      out.push(left[l + 1], left[l], right[r]);
      l += 1;
    }
    if (r < right.length - 1) {
      out.push(left[l], right[r], right[r + 1]);
      r += 1;
    }
  }
}

/** A band's list at `step`: its first row of cells is `first`; all four of its sides keep every corner. */
export function farBandIndex(nx: number, first: number, step: number, out: number[]): void {
  const at = ([i, j]: Corner) => j * nx + i;
  const whole = step * Math.floor((nx - 1) / step);
  for (let j = first; j < first + FAR_BAND; j += step) {
    const top = j === first;
    const bottom = j + step === first + FAR_BAND;
    for (let i = 0; i < whole; i += step) {
      // The grid's own cell: (0,0) (0,1) (1,0), then (0,1) (1,1) (1,0).
      cutTriangle(out, at, [i + step, j], [i, j], [i, j + step], top, i === 0, step);
      cutTriangle(out, at, [i, j + step], [i + step, j + step], [i + step, j], bottom, i + step === whole, step);
    }
    // The columns that make no whole step keep every line.
    for (let y = j; y < j + step; y += 1) {
      for (let i = whole; i < nx - 1; i += 1) out.push(at([i, y]), at([i, y + 1]), at([i + 1, y]), at([i, y + 1]), at([i + 1, y + 1]), at([i + 1, y]));
    }
  }
}

/** How far leaving lines out moves the bed's nodes at most, over a band: the distance from the triangle over each. */
export function farBandError(data: Float32Array, nx: number, first: number, step: number): number {
  const whole = step * Math.floor((nx - 1) / step);
  let worst = 0;
  for (let j = first; j < first + FAR_BAND; j += step) {
    for (let k = j * nx, end = k + whole; k < end; k += step) {
      const a = data[k];
      const b = data[k + step * nx];
      const c = data[k + step];
      const d = data[k + step * nx + step];
      for (let v = 0; v < step; v += 1) {
        for (let u = 0; u < step; u += 1) {
          const flat = u + v <= step ? a + ((c - a) * u + (b - a) * v) / step : d + ((b - d) * (step - u) + (c - d) * (step - v)) / step;
          worst = Math.max(worst, Math.abs(data[k + v * nx + u] - flat));
        }
      }
    }
  }
  return worst;
}

/**
 * Whether a band may be drawn at `step`: no node of the surface farther than `most` from the triangle that would stand
 * over it, and no foam and no air over `FAR_LINES.foam`. `surface`: height and foam a node; `air`: the air first of two.
 * Both surfaces are flat between their own corners and share their diagonals, so a node is where they differ most.
 */
export function farBandFits(surface: Float32Array, air: Float32Array, nx: number, first: number, step: number, most: number): boolean {
  const whole = step * Math.floor((nx - 1) / step);
  const row = 2 * nx;
  const { foam } = FAR_LINES;
  const part = 1 / step;
  for (let j = first; j < first + FAR_BAND; j += step) {
    for (let k = j * row, end = k + 2 * whole; k < end; k += 2 * step) {
      const a = surface[k];
      const b = surface[k + step * row];
      const c = surface[k + 2 * step];
      const d = surface[k + step * row + 2 * step];
      const [cx, bz] = [(c - a) * part, (b - a) * part];
      const [dx, dz] = [(d - b) * part, (d - c) * part];
      for (let v = 0; v < step; v += 1) {
        const at = k + v * row;
        for (let u = 0; u < step; u += 1) {
          const n = at + 2 * u;
          const off = surface[n] - (u + v <= step ? a + cx * u + bz * v : d - dx * (step - u) - dz * (step - v));
          if (off > most || off < -most || surface[n + 1] > foam || air[n] > foam) return false;
        }
      }
    }
  }
  return true;
}

export class FarLines {
  /** The grid's own list first, then every band at each step. */
  readonly index: Uint32Array;
  readonly pieces: GeometryGroup[] = Array.from({ length: FAR_PIECES }, () => ({ start: 0, count: 0, materialIndex: 0 }));
  /** The step each band draws with (1: every line). */
  readonly steps: Uint8Array;
  /** Whether the camera sees anything of a band: the others are not drawn. */
  readonly seen: Uint8Array;
  /** How far a point might move when each band was looked at last, m. */
  private readonly chosenFor: Float32Array;
  private turn = 0;
  private readonly bands: number;
  /** For each step, where its first band starts in the list, and how long a band is. */
  private readonly lists: { start: number; count: number }[];
  private readonly bedErrors: Float32Array[];

  constructor(own: ArrayLike<number>, readonly nx: number, readonly nz: number) {
    this.bands = Math.floor((nz - 1) / FAR_BAND);
    this.steps = new Uint8Array(this.bands).fill(1);
    this.chosenFor = new Float32Array(this.bands);
    this.seen = new Uint8Array(this.bands).fill(1);
    const more: number[] = [];
    this.lists = FAR_STEPS.map((step) => {
      const start = own.length + more.length;
      for (let band = 0; band < this.bands; band += 1) farBandIndex(nx, band * FAR_BAND, step, more);
      return { start, count: this.bands ? (own.length + more.length - start) / this.bands : 0 };
    });
    this.index = new Uint32Array(own.length + more.length);
    this.index.set(own);
    this.index.set(more, own.length);
    this.bedErrors = FAR_STEPS.map(() => new Float32Array(this.bands));
  }

  /** The bed's share of the choice: worked out when the bed changes. */
  setBed(bed: Float32Array): void {
    for (let band = 0; band < this.bands; band += 1) {
      let shallow = Infinity;
      for (let k = band * FAR_BAND * this.nx, end = k + (FAR_BAND + 1) * this.nx; k < end; k += 1) if (-bed[k] < shallow) shallow = -bed[k];
      FAR_STEPS.forEach((step, s) => {
        this.bedErrors[s][band] = farBandError(bed, this.nx, band * FAR_BAND, step) / Math.max(0.1, shallow);
      });
    }
  }

  /** One piece: the first `rows` rows with every line, for a picture no choice is made for. */
  all(rows: number): void {
    this.pieces.forEach((piece, k) => {
      piece.start = 0;
      piece.count = k ? 0 : 6 * (this.nx - 1) * rows;
    });
  }

  /**
   * The pieces the first `rows` rows are drawn in. `most(band)`: how far a point of that band may move up or down, m.
   * `sees(band)`: whether any of it can be in the picture. `surface`: the height and the foam of each node; `air`: the air under it, two floats a node.
   */
  choose(surface: Float32Array, air: Float32Array, rows: number, most: (band: number) => number, sees: (band: number) => boolean = () => true): void {
    const { nx, steps, seen } = this;
    const deep = Math.min(this.bands, Math.floor(rows / FAR_BAND));
    this.turn = (this.turn + 1) % FAR_EVERY;
    for (let band = 0; band < this.bands; band += 1) {
      if (band >= deep) {
        steps[band] = 1;
        this.chosenFor[band] = 0;
        continue;
      }
      seen[band] = sees(band) ? 1 : 0;
      if (!seen[band]) {
        // Looked at anew when it comes into view.
        this.chosenFor[band] = 0;
        continue;
      }
      const height = most(band);
      const kept = steps[band] === 1 ? this.chosenFor[band] > 0 : this.chosenFor[band] > 0 && height > 0.95 * this.chosenFor[band];
      if (kept && band % FAR_EVERY !== this.turn) continue;
      steps[band] = 1;
      this.chosenFor[band] = height;
      for (let s = FAR_STEPS.length - 1; s >= 0 && steps[band] === 1; s -= 1) {
        const step = FAR_STEPS[s];
        if (this.bedErrors[s][band] <= FAR_LINES.bed && farBandFits(surface, air, nx, band * FAR_BAND, step, height)) steps[band] = step;
      }
    }
    const cells = 6 * (nx - 1);
    let piece = 0;
    let from = 0;
    while (from < rows && piece < FAR_PIECES) {
      const band = from / FAR_BAND;
      let to = rows;
      const at = (k: number) => (seen[k] ? steps[k] : 0);
      const step = band < deep ? at(band) : 1;
      // The last piece takes all that is left, and draws every line of it.
      const last = piece === FAR_PIECES - 1;
      if (!last && band < deep) {
        let end = band + 1;
        while (end < deep && at(end) === step) end += 1;
        to = end === deep && step === 1 ? rows : end * FAR_BAND;
      }
      if (!last && step === 0) {
        from = to;
        continue;
      }
      const s = last ? -1 : FAR_STEPS.indexOf(step as 2 | 4);
      const list = this.lists[s];
      const here = this.pieces[piece];
      here.start = list ? list.start + band * list.count : cells * from;
      here.count = list ? ((to - from) / FAR_BAND) * list.count : cells * (to - from);
      from = to;
      piece += 1;
    }
    for (; piece < FAR_PIECES; piece += 1) this.pieces[piece].count = 0;
  }
}
