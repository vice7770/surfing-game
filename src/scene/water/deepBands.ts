import { Box3, Frustum, Matrix4, type Camera, type GeometryGroup } from 'three';
import type { SurfaceGrid } from '../WaterSurface';

/**
 * Only the deep rows the camera can see (docs/research/picture-budget-2026-12-23).
 *
 * The coarse water has a corner every metre of the solver's grid, 400 by 510 of them, and it is one mesh: the card works
 * out every corner, also of the water behind the camera, and then throws those triangles away. So the solid deep rows
 * (`deepWater.ts`) are taken in bands of `BAND_ROWS`, and a band wholly outside the camera's view is not drawn.
 *
 * The picture is the same to the bit. A band's box holds all of its corners: the program puts a corner of this mesh at its
 * own node's height (the cubic surface goes through its nodes), and nothing else moves it, as the chop and the lenses are
 * in the pixels and the skirt is the patch's. The heights are read from the array the card gets, each time it gets one: the
 * card mixes no two of them, so `BAND_ROOM` has only roundings to cover. A box outside one plane of the view
 * has every triangle outside it, and such a triangle draws nothing.
 *
 * Chosen before each draw from the camera that draws, so a band is there in the picture it comes into view in.
 */

/** Rows of cells in a band. */
export const BAND_ROWS = 16;
/** Room round a band's lowest and highest water, and its sides, m. */
export const BAND_ROOM = 0.5;
/** The most pieces a picture draws the deep rows in (what a camera sees is one run of bands); the last takes all that is left. */
export const BAND_PIECES = 4;

const view = new Frustum();
const clip = new Matrix4();
const box = new Box3();

export class DeepBands {
  /** What three draws, kept and changed in place: it has taken the list before the camera is known here. */
  readonly pieces: GeometryGroup[] = Array.from({ length: BAND_PIECES }, () => ({ start: 0, count: 0, materialIndex: 0 }));
  /** The lowest and highest water of each row of nodes, as `deepCoarseRows` walks them. */
  readonly spans: Float32Array;
  /** The lowest and highest water of each band. */
  readonly low: Float32Array;
  readonly high: Float32Array;
  private rows = 0;
  /** Whether the camera that looked last may see a band. */
  sees: (band: number) => boolean = () => true;

  constructor(readonly nx: number, readonly nz: number) {
    this.spans = new Float32Array(2 * nz);
    this.low = new Float32Array(Math.ceil((nz - 1) / BAND_ROWS));
    this.high = new Float32Array(this.low.length);
  }

  /** A new surface, its first `rows` rows deep and `spans` walked over it: all of them, until a camera looks. */
  set(rows: number): void {
    this.rows = rows;
    for (let band = 0; band * BAND_ROWS < rows; band += 1) {
      // A band's last row of nodes is the next one's first.
      const to = Math.min(rows, (band + 1) * BAND_ROWS);
      let low = Infinity;
      let high = -Infinity;
      for (let j = band * BAND_ROWS; j <= to; j += 1) {
        if (this.spans[2 * j] < low) low = this.spans[2 * j];
        if (this.spans[2 * j + 1] > high) high = this.spans[2 * j + 1];
      }
      this.low[band] = low;
      this.high[band] = high;
    }
    this.draw(() => true);
  }

  /** The bands `camera` may see. */
  look(camera: Camera, grid: SurfaceGrid): void {
    view.setFromProjectionMatrix(clip.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse), camera.coordinateSystem, camera.reversedDepth);
    const { xMin, zMin, spacing } = grid;
    this.sees = (band) => {
      const to = Math.min(this.rows, (band + 1) * BAND_ROWS);
      box.min.set(xMin - BAND_ROOM, this.low[band] - BAND_ROOM, zMin + band * BAND_ROWS * spacing - BAND_ROOM);
      box.max.set(xMin + (this.nx - 1) * spacing + BAND_ROOM, this.high[band] + BAND_ROOM, zMin + to * spacing + BAND_ROOM);
      return view.intersectsBox(box);
    };
    this.draw(this.sees);
  }

  private draw(sees: (band: number) => boolean): void {
    const cells = 6 * (this.nx - 1);
    let piece = -1;
    let end = -1;
    for (let from = 0; from < this.rows; from += BAND_ROWS) {
      if (!sees(from / BAND_ROWS)) continue;
      const to = Math.min(this.rows, from + BAND_ROWS);
      if (from !== end && piece < BAND_PIECES - 1) {
        piece += 1;
        this.pieces[piece].start = cells * from;
      }
      end = to;
      this.pieces[piece].count = cells * to - this.pieces[piece].start;
    }
    for (piece += 1; piece < BAND_PIECES; piece += 1) {
      this.pieces[piece].start = 0;
      this.pieces[piece].count = 0;
    }
  }
}
