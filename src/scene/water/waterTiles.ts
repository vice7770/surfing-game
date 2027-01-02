import { DoubleSide, Frustum, Matrix4, type BufferGeometry, type Camera, type Material, type Mesh, type WebGLRenderer } from 'three';

/**
 * Only the water the camera can see, tile by tile (`?poolSea`, the Wave Pool's Peeling tube).
 *
 * The pool's water is two meshes of 261,000 corners together, and the card works out every one of them in every picture,
 * also those behind the camera: under the big-wave light that is about 2 ms before a point is coloured. So each mesh's
 * triangles are put in order by tiles, in the index alone, and a tile wholly outside the camera's view is not drawn. What
 * a camera sees of a row of tiles is one run of the index; the first run is three's own draw, and the others follow it
 * with the program and the buffers three has just bound (`rest`).
 *
 * The picture is the same to the bit: the water is solid here, so the order of its triangles tells nothing, and a tile's
 * box holds all of its corners. The program moves a corner up and down only, never past `TILE_REACH`. A box outside one
 * plane of the view has every triangle outside it, and such a triangle draws nothing.
 */

/** Metres above and below the still water that no corner of the pool's water leaves: its Big crest stands 1.4 m over it, and the patch's skirt hangs 0.3 m down. */
export const TILE_REACH = 9;
/**
 * So many squares wide are the strips a tile of the new tube's water is drawn in. The card keeps the last few corners it worked out: along a whole
 * row of a tile (16 to 64 squares) each was forgotten before the next row asked for it, and worked out twice. On an M1 this is 5 ms a picture
 * of 1440 x 810 (2 to 7 wide are alike, 8 gain nothing), and not a pixel is another.
 */
export const TILE_STRIP = 4;
/** Room round a tile's sides, m, for roundings. */
const ROOM = 0.25;

const frustum = new Frustum();
const clip = new Matrix4();
type Range = { start: number; count: number };

export class WaterTiles {
  /** The runs to draw, in the index: `runs` of them. */
  readonly starts: Int32Array;
  readonly counts: Int32Array;
  runs = 0;
  /** Off draws every tile: the same picture, dearer (to hold one against the other). */
  on = true;
  private readonly ends: Int32Array;
  /** Lowest and highest x, then z, of each tile. */
  private readonly boxes: Float32Array;

  private readonly across: number;

  /**
   * Puts `geometry`'s index in the order of tiles `size` metres wide, in place.
   *
   * `strip`, the new tube's: within a tile in strips so many squares wide, and the rows of tiles are drawn from the camera on. They came far to near
   * in the view from the beach, and the water behind the wave was coloured in full before the wave was drawn over it: 4 ms of a picture of 1440 x 810 on an M1.
   */
  constructor(readonly geometry: BufferGeometry, size: number, private readonly strip?: number) {
    const index = geometry.index!;
    const { array } = index;
    const { x0, z0, across, down } = spanOf(geometry, size);
    const tiles = across * down;
    this.across = across;
    const place = geometry.attributes.position.array;
    const triangles = index.count / 3;
    const tileOf = new Uint32Array(triangles);
    const next = new Uint32Array(tiles + 1);
    const every = Float32Array.from({ length: 4 * tiles }, (_, k) => (k % 2 ? -Infinity : Infinity));
    for (let t = 0; t < triangles; t += 1) {
      const a = 3 * array[3 * t], b = 3 * array[3 * t + 1], c = 3 * array[3 * t + 2];
      const left = Math.min(place[a], place[b], place[c]), right = Math.max(place[a], place[b], place[c]);
      const near = Math.min(place[a + 2], place[b + 2], place[c + 2]), far = Math.max(place[a + 2], place[b + 2], place[c + 2]);
      const tile = Math.min(across - 1, Math.floor((left - x0) / size)) + across * Math.min(down - 1, Math.floor((near - z0) / size));
      tileOf[t] = tile;
      next[tile + 1] += 1;
      if (left < every[4 * tile]) every[4 * tile] = left;
      if (right > every[4 * tile + 1]) every[4 * tile + 1] = right;
      if (near < every[4 * tile + 2]) every[4 * tile + 2] = near;
      if (far > every[4 * tile + 3]) every[4 * tile + 3] = far;
    }
    for (let tile = 0; tile < tiles; tile += 1) next[tile + 1] += next[tile];
    this.ends = Int32Array.from(next.subarray(1), (n) => 3 * n);
    this.boxes = every;
    const was = array.slice();
    for (let t = 0; t < triangles; t += 1) {
      const to = 3 * next[tileOf[t]]++;
      array[to] = was[3 * t];
      array[to + 1] = was[3 * t + 1];
      array[to + 2] = was[3 * t + 2];
    }
    if (strip) this.inStrips(strip);
    index.needsUpdate = true;
    // Two runs of a row never touch, so there are at most half as many as there are tiles in it.
    this.starts = new Int32Array(Math.ceil(across / 2) * down);
    this.counts = new Int32Array(this.starts.length);
  }

  /** Each tile's triangles strip by strip, in a strip as they came: row after row. */
  private inStrips(strip: number): void {
    const { array } = this.geometry.index!, place = this.geometry.attributes.position.array;
    const columns = new Map<number, number>();
    for (let v = 0; v < place.length; v += 3) columns.set(place[v], 0);
    [...columns.keys()].sort((a, b) => a - b).forEach((x, column) => columns.set(x, Math.floor(column / strip)));
    const stripOf = (t: number) => columns.get(Math.min(place[3 * array[t]], place[3 * array[t + 1]], place[3 * array[t + 2]]))!;
    let from = 0;
    for (const end of this.ends) {
      const was = array.slice(from, end), strips = Array.from({ length: was.length / 3 }, (_, k) => stripOf(from + 3 * k));
      const order = strips.map((_, k) => k).sort((a, b) => strips[a] - strips[b] || a - b);
      order.forEach((k, to) => { for (let c = 0; c < 3; c += 1) array[from + 3 * to + c] = was[3 * k + c]; });
      from = end;
    }
  }

  /** Before `mesh` is drawn from `camera`: which runs, and the first of them for three to draw. */
  look(mesh: Mesh<BufferGeometry, Material>, camera: Camera): void {
    const { material } = mesh;
    // See-through and drawn twice, back and front, the second half would lack the other runs (never so in the pool).
    const twice = material.transparent && material.side === DoubleSide && !material.forceSinglePass;
    if (!this.on || twice || mesh.geometry !== this.geometry) { this.runs = 0; return; }
    this.see(clip.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse).multiply(mesh.matrixWorld), camera);
    if (this.runs > 0) this.geometry.setDrawRange(this.starts[0], this.counts[0]);
    else this.geometry.setDrawRange(0, 0);
  }

  /** After three has drawn the first run: the others, as that one, and the whole index again for whoever does not ask. */
  rest(renderer: WebGLRenderer): void {
    this.geometry.setDrawRange(0, Infinity);
    const more = this.runs - 1;
    if (more < 1) return;
    const gl = renderer.getContext() as WebGL2RenderingContext;
    const wide = this.geometry.index!.array instanceof Uint32Array;
    const type = wide ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT;
    for (let run = 1; run <= more; run += 1) {
      gl.drawElements(gl.TRIANGLES, this.counts[run], type, this.starts[run] * (wide ? 4 : 2));
      renderer.info.update(this.counts[run], gl.TRIANGLES, 1);
    }
  }

  /** Where the runs begin and end, for a view from the mesh's own metres to the picture. */
  private see(view: Matrix4, camera: Pick<Camera, 'coordinateSystem' | 'reversedDepth' | 'matrixWorld'>): void {
    const { planes } = frustum.setFromProjectionMatrix(view, camera.coordinateSystem, camera.reversedDepth);
    const { boxes, ends, starts, counts } = this;
    let runs = 0;
    let end = -1;
    // The camera looks along its own -z: toward the pool's -z the nearest row is the last.
    const turned = this.strip !== undefined && camera.matrixWorld.elements[10] > 0, rows = ends.length / this.across;
    for (let k = 0; k < ends.length; k += 1) {
      const row = Math.floor(k / this.across), tile = turned ? (rows - 1 - 2 * row) * this.across + k : k;
      const from = tile ? ends[tile - 1] : 0;
      if (ends[tile] === from) continue;
      let seen = true;
      for (let p = 0; seen && p < 6; p += 1) {
        const { normal: { x, y, z }, constant } = planes[p];
        seen = x * (x > 0 ? boxes[4 * tile + 1] + ROOM : boxes[4 * tile] - ROOM) + Math.abs(y) * TILE_REACH
          + z * (z > 0 ? boxes[4 * tile + 3] + ROOM : boxes[4 * tile + 2] - ROOM) + constant >= 0;
      }
      if (!seen) continue;
      if (from === end) counts[runs - 1] += ends[tile] - from;
      else {
        starts[runs] = from;
        counts[runs] = ends[tile] - from;
        runs += 1;
      }
      end = ends[tile];
    }
    this.runs = runs;
  }

  /** The runs as a list (tests and the measuring page). */
  get list(): Range[] {
    return Array.from({ length: this.runs }, (_, run) => ({ start: this.starts[run], count: this.counts[run] }));
  }
}

function spanOf(geometry: BufferGeometry, size: number) {
  const { array, count } = geometry.attributes.position;
  let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
  for (let v = 0; v < count; v += 1) {
    const x = array[3 * v], z = array[3 * v + 2];
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (z < z0) z0 = z;
    if (z > z1) z1 = z;
  }
  return { x0, z0, across: Math.max(1, Math.ceil((x1 - x0) / size)), down: Math.max(1, Math.ceil((z1 - z0) / size)) };
}
