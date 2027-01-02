import { Box3, Frustum, Matrix4, ShaderChunk, type GeometryGroup } from 'three';
import {
  STEEP_AHEAD, STEEP_BACK, STEEP_LANE_SPACING, STEEP_SLOTS, SteepMap, emptyLane, steepPlace, type SteepPoint,
} from '../../wave/steepMap';
import type { SurfaceGrid } from '../WaterSurface';
import { BLOCK, MARKED, NO_FOAM, NO_ROLLER, NO_TUBE, NOTHING, sayEndsLeft, type CalmBlocks, type CalmView } from './calmWater';
import { DEEP_LEAST } from './deepWater';
import { MOVED_MOST, STRIP, STRIP_ROWS, stripRow, WALL_ENDS } from './steepGlsl';

/**
 * The steep wall in tiles (docs/research/m1-30fps-2026-12-25/RIDING-VIEW.md). Its pixels ran the whole program of the water everywhere, ready for foam, a roller, a
 * surfer's leg, another wave's strip and the board's own piece of water, where the sea round it has long been sorted by what lies on it (`calmWater.ts`). With a
 * surfer on the wave that was half of a picture's price. So the strip is cut too, by the water's own place: foam and air lie on the water, wherever the map puts it.
 *
 * Two programs are for tiles with less on them (`withPlainWall`), and neither ends a pixel early: the card then leaves out by itself what a nearer one hides. What
 * could end one is told tile by tile instead. The wall's underside is left out by the card (their materials have one side), and an eye under the water has the whole program.
 * What is under the water both can show: away from its layer that asks of a pixel no more than where it is, and the layer ends none.
 *
 * Round the board lies a finer piece of water, and a tile that has part of it goes cell by cell: only the cells its rim runs over need the whole program, and those inside it are not drawn.
 *
 * And a wave in thin water is see-through only where its water is thin: tile by tile, as the sea is row by row.
 */

/** The programs of the solid wall, and their places in its list of materials. */
export const WALL_WHOLE = 0;
/** Nothing on the water, and no other mesh in its place. */
export const WALL_CALM = 1;
/** Foam, air or a roller on it, and no other mesh in its place. */
export const WALL_WHITE = 2;
/** Not one of the solid ones: thin water, or all of it out of the picture. */
const OPEN = 3, NONE = 4;
/** Cell by cell, some of them with the whole program (`WallTiles.near`). */
const CUT = 5;

const FACING = '#include <normal_fragment_begin>';
/** Its materials show the side that looks up alone, so that is the side a pixel is of. */
const FACES_UP = ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0', '1.0');

/** The solid wall's finished program told what is not there: no early end, no tube, and for `WALL_CALM` no foam, no air and no roller. */
export function withPlainWall(shader: { fragmentShader: string }, kind: typeof WALL_CALM | typeof WALL_WHITE): void {
  let text = shader.fragmentShader;
  for (const [line, told] of kind === WALL_CALM ? [...NO_FOAM, ...NO_ROLLER] : []) {
    if (text.split(line).length !== 2) throw new Error(`The plain wall needs this line of the water's program once: ${line}`);
    text = text.replace(line, () => told);
  }
  for (const [line, told] of [NO_TUBE, [FACING, FACES_UP]]) text = text.replace(line, () => told);
  for (const end of WALL_ENDS) text = text.replace(end, '');
  shader.fragmentShader = text;
  sayEndsLeft(text, 'The plain wall');
}

/** Stations of a tile: 2 m along the shore, one lane's stretch. */
const ALONG = STEEP_LANE_SPACING / STRIP.apart;
/** The rows the bands of tiles begin at, and the last row: behind the crest, on the face (closer together toward the crest, as its rows are), ahead of the foot. */
const BANDS = [0, STRIP.back / 2, ...[0, 1, 2, 3, 4].map((n) => STRIP.back + (n * STRIP.face) / 4), STRIP_ROWS - 1 - STRIP.ahead / 2, STRIP_ROWS - 1];
const DEEP = BANDS.length - 1;
/** Tiles along a wave, and all of them. */
const wide = (): number => (STRIP.stations - 1) / ALONG;
export const wallTiles = (): number => DEEP * wide();
/** How far ahead of its crest a band's first row is: so many metres, and so much of the face's length. */
const ROW = BANDS.map((row) => { const u = stripRow(row, 0); return [u, stripRow(row, 1) - u] as const; });

/** The same of each row. */
const ROWS = Array.from({ length: STRIP_ROWS }, (_, row) => { const u = stripRow(row, 0); return [u, stripRow(row, 1) - u] as const; });
/** So many tiles can go cell by cell at once (the board's water is some 3 by 8 m); any more are whole. */
const NEAR = 40;

/** The bands that one box holds: each beside the face by itself, and those on it together, for a steep wall is a few metres of the picture deep. */
const PARTS = [[0, 1], [1, 2], [2, DEEP - 2], [DEEP - 2, DEEP - 1], [DEEP - 1, DEEP]] as const, FACE = 2;
const partOf = (band: number): number => (band < FACE ? band : band < DEEP - 2 ? FACE : band - (DEEP - 2) + FACE + 1);

/** Corners in the list of triangles before band `band` of a wave, with the foot's rows first or the back's. */
const before = (band: number, footFirst: boolean): number => 6 * (STRIP.stations - 1) * (footFirst ? STRIP_ROWS - 1 - BANDS[band + 1] : BANDS[band]);
const cornersOf = (band: number): number => 6 * ALONG * (BANDS[band + 1] - BANDS[band]);
/** Corners of a wave. */
const cornersOfWave = (): number => 6 * (STRIP.stations - 1) * (STRIP_ROWS - 1);

/** The strip's triangles, wave by wave, band by band and tile by tile: from behind the crest to the foot, or with `footFirst` from the foot back. The see-through strip has them after its own. */
export function wallTriangles(footFirst = false): number[] {
  const { stations } = STRIP, indices: number[] = [];
  for (let slot = 0; slot < STEEP_SLOTS; slot += 1) for (let k = 0; k < DEEP; k += 1) {
    const band = footFirst ? DEEP - 1 - k : k, [first, end] = [BANDS[band], BANDS[band + 1]];
    for (let tile = 0; tile < wide(); tile += 1) for (let n = 0; n < end - first; n += 1) {
      const from = (slot * STRIP_ROWS + (footFirst ? end - 1 - n : first + n)) * stations;
      for (let s = tile * ALONG; s < (tile + 1) * ALONG; s += 1) {
        const a = from + s, b = a + 1, c = a + stations, d = c + 1;
        indices.push(a, c, b, b, c, d);
      }
    }
  }
  return indices;
}

/** Runs of tiles that stand ready for each program beyond what the last picture drew: a camera that turns needs more in its next. And for the first wall of all, one a band. */
const SPARE = 2, FIRST = BANDS.length - 1;
/** Room round a tile's water, m; and between a wave's place and another's strip, which has its own word between two stations. */
const ROOM = 0.1, APART = 0.5;
/** The board's piece of water ends a pixel's own middle this far inside its rim at the least. */
const INSIDE = 0.15;

/** What a tile is known to hold since the last snapshot. */
const UNREAD = 0, SHARED = 1, PLAIN = 2, WHITE = 3;
const view = new Frustum(), clip = new Matrix4(), box = new Box3(), at: SteepPoint = { z: 0, q: 0, w: 0 };

/** The runs of one program: as many stand in the list three draws as the last picture needed, and `SPARE`. */
class Runs {
  readonly all: GeometryGroup[] = [];
  offered = FIRST;
  used = 0;
  /** How many this picture would have needed, and where the last piece that was asked for ends. */
  private wanted = 0;
  private end = -1;
  constructor(readonly materialIndex: number) { this.fill(); }
  private fill(): void { while (this.all.length < this.offered) this.all.push({ start: 0, count: 0, materialIndex: this.materialIndex }); }
  clear(): void { this.used = this.wanted = 0; this.end = -1; for (const run of this.all) run.start = run.count = 0; }
  /** Draws `count` corners from `start`; false where no run is left for them. */
  add(start: number, count: number): boolean {
    if (this.end !== start) this.wanted += 1;
    this.end = start + count;
    if (this.wanted > this.offered) return false;
    if (this.wanted > this.used) Object.assign(this.all[this.used++], { start, count: 0 });
    this.all[this.used - 1].count += count;
    return true;
  }
  /** For the next picture. A camera that turns keeps a few empty runs for a moment. */
  offer(): void {
    this.offered = Math.max(this.wanted + SPARE, this.offered - 1);
    this.fill();
  }
}

/** The fine piece of water round the board as it is drawn now (`groovePatchFrame`, `groovePatchHalf`): its middle, its heading and half its size. */
export interface FinePiece { x: number; z: number; cos: number; sin: number; across: number; along: number }

export interface WallView extends Pick<CalmView, 'camera'> {
  /** The board's, where it is drawn. */
  fine?: FinePiece;
  /** Whether the eye is over the water that is drawn there (`steepOver`). */
  over: boolean;
  /** Which of the solid programs have been made; the others wait. */
  ready: (program: number) => boolean;
  /** Whether the wave in a slot has been in deep water alone: then nothing of it is thin. */
  deep: (slot: number) => boolean;
  /** Draws the tiles out of the picture too. */
  all?: boolean;
}

/** The wall's tiles: what lies on each, from a snapshot, and the runs of them a picture draws, solid and see-through. */
export class WallTiles {
  /** Tiles along a wave, and all of them: the map's size as this strip was built. */
  private readonly wide = wide();
  private readonly tiles = wallTiles();
  /** What three draws. Kept, and changed in place. */
  readonly solid: GeometryGroup[] = [];
  readonly open: GeometryGroup[] = [];
  /** The tiles at the board, cell by cell: their triangles for this picture, how many corners those have, and the piece of them for each program. */
  readonly near = {
    index: new Uint32Array(NEAR * 6 * ALONG * Math.max(...BANDS.slice(1).map((row, band) => row - BANDS[band]))), corners: 0,
    pieces: [WALL_WHOLE, WALL_CALM, WALL_WHITE].map((materialIndex): GeometryGroup => ({ start: 0, count: 0, materialIndex })),
  };
  /** The first point of each such cell, by program. */
  private readonly cells: number[][] = [[], [], []];
  /** How many tiles the last picture drew with each program, and in how many runs; of the ones at the `board`, cell by cell, so many cells with the whole program (`rim`). */
  readonly told = { whole: 0, calm: 0, white: 0, open: 0, board: 0, rim: 0, shared: 0, runs: 0 };
  private readonly runs = [WALL_WHOLE, WALL_CALM, WALL_WHITE].map((program) => new Runs(program));
  private readonly thin = new Runs(0);
  private readonly holds = new Uint8Array(STEEP_SLOTS * this.tiles);
  /** 0 not asked, 1 deep, 2 thin. */
  private readonly depth = new Uint8Array(STEEP_SLOTS * this.tiles);
  /** The place of each tile's own water, z; and of the water as drawn (x is the same), for the tiles of a part together: z, y; low and high. */
  private readonly own = new Float64Array(2 * STEEP_SLOTS * this.tiles);
  private readonly drawn = new Float64Array(4 * STEEP_SLOTS * PARTS.length * this.wide);
  private readonly kinds = new Uint8Array(STEEP_SLOTS * this.tiles);
  /** Which parts of the wave that is asked now the picture can hold. */
  private readonly inView = new Uint8Array(PARTS.length * this.wide);
  /** Where the foot of the face is drawn at each station, z. */
  private readonly feet = new Float64Array(STEEP_SLOTS * STRIP.stations);
  /** Each wave's lanes at its stations. */
  private readonly lanes = Array.from({ length: STEEP_SLOTS * STRIP.stations }, emptyLane);
  private readonly known = new Uint8Array(STEEP_SLOTS * STRIP.stations);
  private readonly other = emptyLane();
  private readonly heights = { low: 0, high: 0 };
  private readonly over = { b0: 0, c0: 0, b1: 0, c1: 0 };
  private blocks?: CalmBlocks;
  private grid?: SurfaceGrid;
  private bed = new Float32Array(0);

  /** `map`: the waves' lanes, as they stand. */
  constructor(private readonly map: SteepMap) { this.list(); }

  /** A new snapshot: the waves have other lanes, and the sea under them (`blocks` has read it). */
  read(blocks: CalmBlocks, bed: Float32Array, grid: SurfaceGrid): void {
    Object.assign(this, { blocks, bed, grid });
    this.depth.fill(0);
    for (let slot = 0; slot < STEEP_SLOTS; slot += 1) if (this.map.count(slot) > 0) this.lay(slot);
    for (let slot = 0; slot < STEEP_SLOTS; slot += 1) if (this.map.count(slot) > 0) this.part(slot);
  }

  private xOf(slot: number, station: number): number { return this.map.from(slot) + STRIP.apart * station; }

  /** Where the tiles of a wave have their own water: by their stations, where the shader reads it too. */
  private lay(slot: number): void {
    const { lanes, known, own } = this;
    for (let s = 0, k = slot * STRIP.stations; s < STRIP.stations; s += 1, k += 1) {
      known[k] = this.map.laneAt(slot, this.xOf(slot, s), lanes[k]) ? 1 : 0;
      if (known[k]) this.feet[k] = steepPlace(lanes[k], lanes[k].L, at).z;
    }
    this.drawn.fill(Number.NaN, 4 * slot * PARTS.length * this.wide, 4 * (slot + 1) * PARTS.length * this.wide);
    for (let tile = 0, t = slot * this.tiles; tile < this.tiles; tile += 1, t += 1) {
      const band = Math.floor(tile / this.wide), from = slot * STRIP.stations + (tile % this.wide) * ALONG, [near, far] = [ROW[band], ROW[band + 1]];
      let z0 = Infinity, z1 = -Infinity;
      for (let k = from; k <= from + ALONG; k += 1) {
        // Without a lane nothing of it is known.
        if (!known[k]) { z0 = -Infinity; z1 = Infinity; break; }
        const { zc, L } = lanes[k];
        z0 = Math.min(z0, zc + near[0] + near[1] * L);
        z1 = Math.max(z1, zc + far[0] + far[1] * L);
      }
      own[2 * t] = z0 - 0.01;
      own[2 * t + 1] = z1 + 0.01;
    }
  }

  /** Which tiles of a wave another one's strip lies on, or could move. */
  private part(slot: number): void {
    const { own, other } = this;
    for (let tile = 0; tile < this.wide; tile += 1) {
      const span = [Infinity, -Infinity], lie: [number, number][] = [];
      for (let next = 0; next < STEEP_SLOTS; next += 1) if (next !== slot && this.map.count(next) > 0) {
        let low = Infinity, high = -Infinity;
        for (let s = tile * ALONG; s <= (tile + 1) * ALONG; s += 1) {
          if (!this.map.laneAt(next, this.xOf(slot, s), other)) continue;
          low = Math.min(low, other.zc - STEEP_BACK);
          high = Math.max(high, other.zc + other.L + STEEP_AHEAD);
        }
        if (!(low < high)) continue;
        lie.push([low - APART, high + APART]);
        span[0] = Math.min(span[0], low - MOVED_MOST);
        span[1] = Math.max(span[1], high + MOVED_MOST);
      }
      for (let band = 0; band < DEEP; band += 1) {
        const t = slot * this.tiles + band * this.wide + tile, z0 = own[2 * t], z1 = own[2 * t + 1];
        const lost = !Number.isFinite(z0) || lie.some(([low, high]) => z1 > low && z0 < high);
        this.holds[t] = lost ? SHARED : UNREAD;
        // Two shapes one on the other: where it stands is not worked out here.
        if (lost || (z1 > span[0] && z0 < span[1])) this.drawn.set([-Infinity, Infinity, -Infinity, Infinity], 4 * ((slot * PARTS.length + partOf(band)) * this.wide + tile));
      }
    }
  }

  /** What lies on tile t's own water. */
  private on(slot: number, tile: number): number {
    const t = slot * this.tiles + tile;
    if (this.holds[t] === UNREAD) {
      this.lieOver(t, t, this.xOf(slot, (tile % this.wide) * ALONG));
      const { b0, c0, b1, c1 } = this.over, blocks = this.blocks!;
      let on = PLAIN;
      // Off the grid the sea is its mirror.
      if (b0 < 0 || c0 < 0 || b1 >= blocks.nx || c1 >= blocks.nz) on = WHITE;
      else {
        let most = NOTHING;
        for (let c = c0; c <= c1; c += 1) for (let b = b0; b <= b1; b += 1) most = Math.max(most, blocks.holds(b, c));
        // Foam somewhere in a block of 4 m: the tile asks the nodes round its own water. A roller's band is known by the block alone.
        if (most === MARKED || (most !== NOTHING && this.foams(slot, tile))) on = WHITE;
      }
      this.holds[t] = on;
    }
    return this.holds[t];
  }

  /** Whether foam or air is on a node that a tile's own water takes it from: its points mix the four round each. */
  private foams(slot: number, tile: number): boolean {
    const { xMin, zMin, spacing } = this.grid!, t = slot * this.tiles + tile, x = this.xOf(slot, (tile % this.wide) * ALONG) - xMin;
    return this.blocks!.foams(Math.floor(x / spacing + 1e-6), Math.floor((this.own[2 * t] - zMin) / spacing), Math.ceil((x + STEEP_LANE_SPACING) / spacing - 1e-6), Math.ceil((this.own[2 * t + 1] - zMin) / spacing));
  }

  /** The blocks the own water of tile t lies over, or of all the bands down to tile `last`, into `over`. */
  private lieOver(t: number, last: number, x: number): void {
    const { over, own } = this, { xMin, zMin, spacing } = this.grid!, block = spacing * BLOCK;
    over.b0 = Math.floor((x - xMin) / block + 1e-6);
    over.c0 = Math.floor((own[2 * t] - zMin) / block);
    over.b1 = Math.ceil((x + STEEP_LANE_SPACING - xMin) / block - 1e-6) - 1;
    over.c1 = Math.ceil((own[2 * last + 1] - zMin) / block) - 1;
  }

  /**
   * Whether any water of a tile may be so thin that the see-through program shows the sand. That one asks at the place a point is drawn at, metres from where
   * its own water lies on a steep wall: so the lowest water the tile can have there, over the highest sand. Another wave can carry it anywhere.
   */
  private isThin(slot: number, tile: number): boolean {
    const t = slot * this.tiles + tile;
    if (this.depth[t] === 0) {
      this.stands(slot, partOf(Math.floor(tile / this.wide)), tile % this.wide);
      this.depth[t] = this.holds[t] !== SHARED && box.min.y - this.sandUnder(box) > DEEP_LEAST ? 1 : 2;
    }
    return this.depth[t] === 2;
  }

  /** The highest sand under a box; off the grid nothing is known of it. */
  private sandUnder({ min, max }: Box3): number {
    const { nx, nz, xMin, zMin, spacing } = this.grid!, { bed } = this;
    const i0 = Math.floor((min.x - xMin) / spacing), i1 = Math.ceil((max.x - xMin) / spacing), j0 = Math.floor((min.z - zMin) / spacing), j1 = Math.ceil((max.z - zMin) / spacing);
    if (!(i0 >= 0 && j0 >= 0 && i1 < nx && j1 < nz)) return Infinity;
    let most = -Infinity;
    for (let j = j0; j <= j1; j += 1) for (let i = i0; i <= i1; i += 1) most = Math.max(most, bed[j * nx + i]);
    return most;
  }

  /**
   * Where the water of part `n` of a wave is drawn from station to station of a tile, into `box`. The map folds none of a wave: its face lies between the crest's
   * place and the foot's, and beside them the water is moved by no more than they are. Its height is the lane's, the sea's, or between them.
   */
  private stands(slot: number, n: number, tile: number): void {
    const { drawn, heights, lanes, feet, over } = this, k = 4 * ((slot * PARTS.length + n) * this.wide + tile), x = this.xOf(slot, tile * ALONG);
    if (Number.isNaN(drawn[k])) {
      const first = slot * this.tiles + PARTS[n][0] * this.wide + tile, last = slot * this.tiles + (PARTS[n][1] - 1) * this.wide + tile, from = slot * STRIP.stations + tile * ALONG, blocks = this.blocks!;
      let z0 = this.own[2 * first], z1 = this.own[2 * last + 1], down = 0, up = 0;
      this.lieOver(first, last, x);
      heights.low = Infinity;
      heights.high = -Infinity;
      if (over.b0 < 0 || over.c0 < 0 || over.b1 >= blocks.nx || over.c1 >= blocks.nz) { heights.low = -Infinity; heights.high = Infinity; }
      else for (let c = over.c0; c <= over.c1; c += 1) for (let b = over.b0; b <= over.b1; b += 1) blocks.heights(b, c, heights);
      if (n === FACE) { z0 = Infinity; z1 = -Infinity; }
      for (let s = from; s <= from + ALONG; s += 1) {
        const { zc, L, top, low, d, g } = lanes[s], crest = g > 0 ? zc + d : zc, moved = n < FACE ? crest - zc : feet[s] - zc - L;
        // (A lane without a share leaves its water where it is: `feet` knows that, the crest's place does not.)
        if (n === FACE) { z0 = Math.min(z0, zc, crest); z1 = Math.max(z1, feet[s]); }
        else { down = Math.min(down, moved); up = Math.max(up, moved); }
        heights.low = Math.min(heights.low, n < FACE ? top : low);
        heights.high = Math.max(heights.high, n <= FACE ? top : low);
      }
      drawn[k] = z0 + down - ROOM;
      drawn[k + 1] = z1 + up + ROOM;
      drawn[k + 2] = heights.low - ROOM;
      drawn[k + 3] = heights.high + ROOM;
    }
    box.min.set(x - ROOM, drawn[k + 2], drawn[k]);
    box.max.set(x + STEEP_LANE_SPACING + ROOM, drawn[k + 3], drawn[k + 1]);
  }

  /** The runs for one picture. `reach`: where the water of the wave in a slot can be at all. */
  look(seen: WallView, reach: (slot: number) => Box3): void {
    const { camera } = seen, { told, runs, thin, kinds, inView } = this;
    view.setFromProjectionMatrix(clip.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse), camera.coordinateSystem, camera.reversedDepth);
    told.whole = told.calm = told.white = told.open = told.board = told.rim = told.shared = told.runs = 0;
    for (const one of runs) one.clear();
    thin.clear();
    kinds.fill(NONE);
    for (const some of this.cells) some.length = 0;
    let open = false;
    for (let slot = 0; slot < STEEP_SLOTS; slot += 1) {
      if (!(this.map.count(slot) > 0)) continue;
      const all = reach(slot);
      if (!seen.all && !view.intersectsBox(all)) continue;
      inView.fill(1);
      if (!seen.all) for (let part = 0; part < PARTS.length; part += 1) for (let n = 0; n < this.wide; n += 1) {
        this.stands(slot, part, n);
        inView[part * this.wide + n] = view.intersectsBox(box.intersect(all)) ? 1 : 0;
      }
      // Foot first.
      for (let band = DEEP - 1; band >= 0; band -= 1) for (let n = 0; n < this.wide; n += 1) {
        const tile = band * this.wide + n, t = slot * this.tiles + tile;
        if (inView[partOf(band) * this.wide + n] === 0) continue;
        const kind = !seen.deep(slot) && this.isThin(slot, tile) ? OPEN : this.kind(slot, tile, seen);
        if (kind === NONE) continue;
        if (kind === CUT) { kinds[t] = CUT; this.cut(slot, tile, seen); continue; }
        const start = slot * cornersOfWave() + before(band, true) + n * cornersOf(band), count = cornersOf(band);
        // A run too few: the whole program can draw any solid tile, and the see-through one any at all.
        const drawn = kind !== OPEN && runs[kind].add(start, count) ? kind : kind !== OPEN && runs[WALL_WHOLE].add(start, count) ? WALL_WHOLE : OPEN;
        kinds[t] = drawn;
        open ||= drawn === OPEN;
        told[KINDS[drawn as 0 | 1 | 2 | 3]] += 1;
      }
    }
    // From behind the crest on, as see-through water has to be drawn.
    if (open) for (let slot = 0; slot < STEEP_SLOTS; slot += 1) for (let tile = 0; tile < this.tiles; tile += 1) if (kinds[slot * this.tiles + tile] === OPEN) {
      const band = Math.floor(tile / this.wide), start = (STEEP_SLOTS + slot) * cornersOfWave() + before(band, false) + (tile % this.wide) * cornersOf(band), count = cornersOf(band);
      if (thin.add(start, count)) continue;
      // What lies between is drawn twice in one place: the same picture.
      const last = thin.all[thin.used - 1];
      last.count = start + count - last.start;
    }
    this.lie();
    told.runs = runs[0].used + runs[1].used + runs[2].used + thin.used;
    // For the next picture: three has taken this one's list by now.
    for (const one of runs) one.offer();
    thin.offer();
    this.list();
  }

  /** What three draws next: the runs, and a triangle with nothing in it for each program that is not made yet, `tried` the solid ones and `open` the see-through one (`SteepStripMesh.tryOn`). */
  list(tried: readonly GeometryGroup[] = [], open: readonly GeometryGroup[] = []): void {
    this.solid.length = this.open.length = 0;
    for (const one of this.runs) for (let k = 0; k < one.offered; k += 1) this.solid.push(one.all[k]);
    for (let k = 0; k < this.thin.offered; k += 1) this.open.push(this.thin.all[k]);
    this.solid.push(...tried);
    this.open.push(...open);
  }

  private kind(slot: number, tile: number, { over, ready, fine }: WallView): number {
    const { told } = this, x0 = this.xOf(slot, (tile % this.wide) * ALONG), t = slot * this.tiles + tile;
    if (fine) {
      const lies = onFine(fine, x0, this.own[2 * t], x0 + STEEP_LANE_SPACING, this.own[2 * t + 1]);
      // Not a pixel of it is left.
      if (lies === 2) return NONE;
      if (lies === 1 && over && this.holds[t] !== SHARED && told.board < NEAR) { told.board += 1; return CUT; }
      if (lies === 1) return WALL_WHOLE;
    }
    if (!over) return WALL_WHOLE;
    if (this.holds[t] === SHARED) { told.shared += 1; return WALL_WHOLE; }
    return this.plain(slot, tile, ready);
  }

  /** The program of a tile with no other mesh in its place, for an eye over the water. */
  private plain(slot: number, tile: number, ready: WallView['ready']): number {
    const kind = this.on(slot, tile) === PLAIN ? WALL_CALM : WALL_WHITE;
    return ready(kind) ? kind : WALL_WHOLE;
  }

  /** Shares out the cells of a tile that the board's water has part of. */
  private cut(slot: number, tile: number, { fine, ready }: WallView): void {
    const { lanes, cells, told } = this, band = Math.floor(tile / this.wide), from = (tile % this.wide) * ALONG, plain = this.plain(slot, tile, ready);
    for (let row = BANDS[band + 1] - 1; row >= BANDS[band]; row -= 1) {
      const [near, far] = [ROWS[row], ROWS[row + 1]], first = (slot * STRIP_ROWS + row) * STRIP.stations;
      for (let s = from; s < from + ALONG; s += 1) {
        // Between its four corners a cell is flat: its own water is between theirs.
        const a = lanes[slot * STRIP.stations + s], b = lanes[slot * STRIP.stations + s + 1], x = this.xOf(slot, s);
        const lies = onFine(fine!, x, Math.min(a.zc + near[0] + near[1] * a.L, b.zc + near[0] + near[1] * b.L), x + STRIP.apart, Math.max(a.zc + far[0] + far[1] * a.L, b.zc + far[0] + far[1] * b.L));
        if (lies === 2) continue;
        if (lies === 1) told.rim += 1;
        cells[lies === 1 ? WALL_WHOLE : plain].push(first + s);
      }
    }
  }

  /** Lays the cells' triangles down for this picture. */
  private lie(): void {
    const { near } = this, { index } = near;
    let n = 0;
    for (const [program, some] of this.cells.entries()) {
      near.pieces[program].start = n;
      for (const a of some) {
        const b = a + 1, c = a + STRIP.stations;
        index[n++] = a; index[n++] = c; index[n++] = b;
        index[n++] = b; index[n++] = c; index[n++] = c + 1;
      }
      near.pieces[program].count = n - near.pieces[program].start;
    }
    near.corners = n;
  }
}
const KINDS = ['whole', 'calm', 'white', 'open'] as const;

/** Whether the board's piece of water has this water: 0 none of it, 1 some, 2 all. */
export function onFine({ x, z, cos, sin, across, along }: FinePiece, x0: number, z0: number, x1: number, z1: number): number {
  const cx = (x0 + x1) / 2 - x, cz = (z0 + z1) / 2 - z, hx = (x1 - x0) / 2, hz = (z1 - z0) / 2;
  // Two rectangles, one of them turned: apart where one of their four sides says so.
  const c = Math.abs(cos), s = Math.abs(sin), a = Math.abs(cx * cos - cz * sin), b = Math.abs(cx * sin + cz * cos), wide = hx * c + hz * s, long = hx * s + hz * c;
  if (a > wide + across || b > long + along || Math.abs(cx) > hx + across * c + along * s || Math.abs(cz) > hz + across * s + along * c) return 0;
  return a + wide < across - INSIDE && b + long < along - INSIDE ? 2 : 1;
}
