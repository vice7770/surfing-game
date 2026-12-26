import { Box3, Frustum, Matrix4, type BufferAttribute, type BufferGeometry, type Camera, type GeometryGroup, Uint32BufferAttribute, type Vector4 } from 'three';
import { STEEP_LANE_SPACING, STEEP_SLOT_FLOATS, STEEP_SLOTS } from '../../wave/steepMap';
import { ROLLER_SLOTS, ROLLER_STRIDE } from '../../wave/SpillingRoller';
import type { SurfaceGrid } from '../WaterSurface';
import { CUBIC_UNDER } from './deepWater';
import { groovePatchDiscard } from './groovePatch';
import { PATCH_LAP, richPatchDiscard, type PatchRect } from './richPatch';
import { THIN, thinTile, thinTriangles } from './thinTile';

/**
 * The calm water in a program of its own (docs/research/m1-30fps-2026-12-25/MEDIUM.md).
 *
 * One program draws the whole sea, and at every pixel it is ready for foam, for a roller, for a steep wall's hole and for a
 * surfer's leg under the water. The card pays for the size of a program, not only for the lines it comes by: on an M1 the
 * foam and the roller cost 1.7 ms a picture and the see-through parts 1.3 where none of them was in sight. Most of the deep
 * water has none. So the solid deep rows (`deepWater.ts`) are cut into tiles, and a tile where every node says that there is
 * nothing on the water is drawn by the same program told so beforehand: the compiler leaves those lines out, and the sums
 * that are left are the same.
 *
 * Only the Canyon's water with the live foam's lace: its cover is nothing, to the last digit, up to `FOAM_LEAST`
 * (`foamLace.ts`). Everywhere else no tile is calm.
 *
 * Two more programs are told less, for the tiles between: water with somebody under it and nothing on it, and water with foam and
 * nothing else. With a broken wave in view the whole program had two thirds of the picture, most of it for the sake of one of the two.
 *
 * Each tile is held to the camera's view as well, as the coarse rows' bands are (`deepBands.ts`).
 */

/** The programs of the solid water, and their places in its list of materials. */
export const WHOLE = 0;
export const CALM = 1;
/** Nothing on the water, somebody under it. */
export const UNDER = 2;
/** Foam or air, and neither a roller, nor a wall, nor somebody under it, nor another mesh in its place. */
export const FOAMY = 3;
type Told = typeof CALM | typeof UNDER | typeof FOAMY;

/** The lace draws nothing under this share of foam (`foamLaceCover`'s first line). */
export const FOAM_LEAST = 0.004;
/** So much air under 2 m of plume makes the water whiter by a third of one step of 255. */
export const AIR_LEAST = 5e-5;
/** Nodes in a block, along each side: what is known of the water is known block by block. */
export const BLOCK = 4;
/** Runs of tiles a picture draws with each program, at most; the last run of the whole one takes all that is left, with every line. */
export const CALM_PIECES = 14;
/** And with half the lines in some tiles, which cuts the runs up. */
export const THIN_PIECES = 32;
/** So many more runs of each program stand ready than the last picture drew: three draws every run it is given, an empty one too. */
const SPARE_PIECES = 2;
/** Cells in a tile, across and down: 8 m of the dense patch, 32 by 40 m of the coarse water beyond it. */
export const CALM_TILE = { patch: { x: 16, z: 16 }, coarse: { x: 40, z: 32 } } as const;
/** Room round a tile's water, m (the coarse bands'). */
const ROOM = 0.5;

export const NO_FOAM: readonly (readonly [string, string])[] = [
  ['varying float vWaterFoam;', 'const float vWaterFoam = 0.0;'],
  ['varying float vWaterAir;', 'const float vWaterAir = 0.0;'],
  ['varying float vWaterPlumeDepth;', 'const float vWaterPlumeDepth = 0.0;'],
];
export const NO_ROLLER: readonly (readonly [string, string])[] = [
  ['waterRollerAt( vWaterWorld.xz, waterTime );', 'waterRollerCover = 0.0;\nwaterRollerFresh = 1.0;\nwaterRollerPresence = 0.0;\nwaterRollerFlow = vec2( 0.0 );'],
];
/** Lines only some switches put there. */
export const NO_TUBE = ['varying vec4 vTubeShade;', 'const vec4 vTubeShade = vec4( 0.0 );'] as const;
const NOBODY = ['waterSeeThroughMix( waterBody * waterBodyGain, faceDirection, vWaterAir )', 'waterBody * waterBodyGain'] as const;
const HOLE = /if \( steepShown > 0\.5 && true && steepHole\( vSteepOwn \) \) discard;\n?/;
/** The groove's, as `withSteepGroove` and `withSteepPart` leave it in the sea of a wall. */
const GROOVE = groovePatchDiscard.replace('vWaterWorld.xz', 'false ? vSteepOwn : vWaterWorld.xz');
const APART = /if \( false && steepOther\([^;]*\) discard;\n?/;

/** Early ends that stayed, each told once: a program is asked for many times. */
const endsLeft = new Set<string>();

/** The deep water's finished program told what is not there: no roller, no tube, no wall and no other mesh in its place, and, but for what `kind` has, no foam, no air and nobody under it. */
export function withCalmWater(shader: { fragmentShader: string }, kind: Told = CALM): void {
  let text = shader.fragmentShader;
  for (const [line, told] of kind === FOAMY ? NO_ROLLER : [...NO_FOAM, ...NO_ROLLER]) {
    if (text.split(line).length !== 2) throw new Error(`The calm water needs this line of the water's program once: ${line}`);
    text = text.replace(line, () => told);
  }
  for (const [line, told] of kind === UNDER ? [NO_TUBE] : [NO_TUBE, NOBODY]) text = text.replace(line, () => told);
  shader.fragmentShader = text.replace(richPatchDiscard, '').replace(HOLE, '').replace(APART, '').replace(groovePatchDiscard, '').replace(GROOVE, '');
  sayEndsLeft(shader.fragmentShader, 'The calm water');
}

/** A switch's early end whose text has changed stays, and the card works out what a nearer tile hides: the same picture for more work, so it stops no game. */
export function sayEndsLeft(program: string, who: string): void {
  const left = /^.*\bdiscard;/m.exec(program)?.[0].trim();
  if (!left || endsLeft.has(left)) return;
  endsLeft.add(left);
  console.error(`${who} has an early end left: ${left}`);
}

/** How much a block bends is worked out for one snapshot in so many: a wave goes half a metre in that time. */
const BEND_EVERY = 4;
/** What a block holds: nothing, foam or air, or a roller's band or a wall's place besides. */
export const NOTHING = 0;
export const FOAM = 1;
export const MARKED = 2;
/** Not looked at yet since the last snapshot. */
const UNREAD = 3;

/** What a snapshot says of the water: whether anything is on it, block by block and read only where a picture asks, and how low and high each row of nodes lies. */
export class CalmBlocks {
  readonly nx: number;
  readonly nz: number;
  private readonly state: Uint8Array;
  /** What the water itself has in each block, whatever stands in the grids' place there, and where a roller is (`holds`). */
  private readonly water: Uint8Array;
  private readonly rolled: Uint8Array;
  /** How much the water bends in each block, and the snapshot that was looked at (`bend`). */
  private readonly bends: Float32Array;
  private readonly bentAt: Int32Array;
  /** The lowest and highest water a block's cells can have, and the snapshot that was looked at (`heights`). */
  private readonly levels: Float32Array;
  private readonly levelAt: Int32Array;
  private snapshot = 0;
  private surface = new Float32Array(0);
  private air = this.surface;
  private spans = this.surface;
  private rows = 0;

  constructor(private readonly nodes: { nx: number; nz: number }) {
    this.nx = Math.ceil((nodes.nx - 1) / BLOCK);
    this.nz = Math.ceil((nodes.nz - 1) / BLOCK);
    this.state = new Uint8Array(this.nx * this.nz);
    this.water = new Uint8Array(this.state.length);
    this.rolled = new Uint8Array(this.state.length);
    this.bends = new Float32Array(this.state.length);
    this.bentAt = new Int32Array(this.state.length).fill(-BEND_EVERY);
    this.levels = new Float32Array(2 * this.state.length);
    this.levelAt = new Int32Array(this.state.length).fill(-1);
  }

  /**
   * The first `rows` rows of cells of a new surface; past them nothing is known. `surface`: height and foam a node; `air`: air
   * and the plume's depth; `spans`: the lowest and highest water of each row of nodes (`deepCoarseRows`). All are read later.
   */
  read(surface: Float32Array, air: Float32Array, spans: Float32Array, rows: number): void {
    Object.assign(this, { surface, air, spans, rows });
    this.state.fill(UNREAD);
    this.water.fill(UNREAD);
    this.rolled.fill(0);
    this.snapshot += 1;
  }

  /** What is on block (bx, bz): its edge nodes count, for a cell takes its foam from its four corners. */
  on(bx: number, bz: number): number {
    const b = bz * this.nx + bx;
    if (this.state[b] === UNREAD) this.state[b] = bz * BLOCK >= this.rows ? FOAM : this.own(b, bx, bz);
    return this.state[b];
  }

  /** What the water of block (bx, bz) has on it, in thin water too: a wall that stands there draws that same water (`wallTiles.ts`), and is not asked. */
  holds(bx: number, bz: number): number {
    const b = bz * this.nx + bx;
    return this.rolled[b] ? MARKED : this.own(b, bx, bz);
  }

  private own(b: number, bx: number, bz: number): number {
    if (this.water[b] === UNREAD) this.water[b] = this.reads(bx * BLOCK, bz * BLOCK) ? FOAM : NOTHING;
    return this.water[b];
  }

  busy(bx: number, bz: number): boolean {
    return this.on(bx, bz) !== NOTHING;
  }

  private reads(i0: number, j0: number): boolean {
    return this.foams(i0, j0, i0 + BLOCK, j0 + BLOCK);
  }

  /** Whether foam or air is on any of these nodes, i along the shore and j across, the last ones too. */
  foams(i0: number, j0: number, iLast: number, jLast: number): boolean {
    const { nx, nz } = this.nodes;
    const { surface, air } = this;
    const i1 = Math.min(nx - 1, iLast);
    for (let j = j0; j <= Math.min(nz - 1, jLast); j += 1) {
      for (let k = 2 * (j * nx + i0), end = 2 * (j * nx + i1); k <= end; k += 2) if (!(surface[k + 1] <= FOAM_LEAST) || !(air[k] <= AIR_LEAST)) return true;
    }
    return false;
  }

  /**
   * How much the water bends in block (bx, bz), m a cell a cell: the most its second differences (along shore, across, and twice the
   * one over the corner) make together at any node, its edge nodes too. A straight line over n cells lies within n²/8 of that of the surface.
   */
  bend(bx: number, bz: number): number {
    const b = bz * this.nx + bx;
    if (this.snapshot - this.bentAt[b] < BEND_EVERY) return this.bends[b];
    // Not all of them in one picture.
    this.bentAt[b] = this.bentAt[b] < 0 ? this.snapshot - ((bx + bz) % BEND_EVERY) : this.snapshot;
    const { nx, nz } = this.nodes;
    const { surface } = this;
    let most = 0;
    const [i0, j0] = [Math.max(1, bx * BLOCK), Math.max(1, bz * BLOCK)];
    const [i1, j1] = [Math.min(nx - 2, bx * BLOCK + BLOCK), Math.min(nz - 2, bz * BLOCK + BLOCK)];
    for (let j = j0; j <= j1; j += 1) {
      for (let k = 2 * (j * nx + i0), end = 2 * (j * nx + i1), row = 2 * nx; k <= end; k += 2) {
        const y = surface[k];
        const [right, down] = [surface[k + 2], surface[k + row]];
        const off = Math.abs(surface[k - 2] + right - 2 * y) + Math.abs(surface[k - row] + down - 2 * y) + 2 * Math.abs(surface[k + row + 2] - right - down + y);
        if (off > most) most = off;
      }
    }
    return this.bends[b] = most;
  }

  /** Widens `into` to the lowest and highest water that can stand over block (bx, bz): its nodes and the next ones round it, which the smooth surface takes in. */
  heights(bx: number, bz: number, into: { low: number; high: number }): void {
    const b = bz * this.nx + bx;
    if (this.levelAt[b] !== this.snapshot) {
      this.levelAt[b] = this.snapshot;
      const { nx, nz } = this.nodes;
      let low = Infinity;
      let high = -Infinity;
      for (let j = Math.max(0, bz * BLOCK - 1); j <= Math.min(nz - 1, bz * BLOCK + BLOCK + 1); j += 1) {
        for (let k = 2 * (j * nx + Math.max(0, bx * BLOCK - 1)), end = 2 * (j * nx + Math.min(nx - 1, bx * BLOCK + BLOCK + 1)); k <= end; k += 2) {
          const y = this.surface[k];
          if (y < low) low = y;
          if (y > high) high = y;
        }
      }
      const room = 0.05 + CUBIC_UNDER * (high - low);
      this.levels[2 * b] = low - room;
      this.levels[2 * b + 1] = high + room;
    }
    into.low = Math.min(into.low, this.levels[2 * b]);
    into.high = Math.max(into.high, this.levels[2 * b + 1]);
  }

  /** The lowest and highest water of the rows of nodes from j0 to j1, into `box`. */
  span(j0: number, j1: number, into: Box3): void {
    let low = Infinity;
    let high = -Infinity;
    for (let j = j0; j <= j1; j += 1) {
      if (j > this.rows) { low = -Infinity; high = Infinity; break; }
      low = Math.min(low, this.spans[2 * j]);
      high = Math.max(high, this.spans[2 * j + 1]);
    }
    const room = low > -Infinity ? ROOM + CUBIC_UNDER * (high - low) : 0;
    into.min.y = low - room;
    into.max.y = high + room;
  }

  /** Something is on the water between these places, m from the grid's first node, in cells. */
  mark(x0: number, z0: number, x1: number, z1: number, into = this.state): void {
    const b0 = Math.max(0, Math.floor(x0 / BLOCK));
    const b1 = Math.min(this.nx - 1, Math.floor(x1 / BLOCK));
    for (let bz = Math.max(0, Math.floor(z0 / BLOCK)); bz <= Math.min(this.nz - 1, Math.floor(z1 / BLOCK)); bz += 1) {
      for (let bx = b0; bx <= b1; bx += 1) into[bz * this.nx + bx] = MARKED;
    }
  }

  /** The places of the waves' walls (`SteepMap`'s lanes): the grids have a hole there. */
  markSteep(lanes: Float32Array, { xMin, zMin, spacing }: SurfaceGrid): void {
    for (let slot = 0; slot < STEEP_SLOTS; slot += 1) {
      const o = slot * STEEP_SLOT_FLOATS;
      const [x, count, z0, z1] = [lanes[o], lanes[o + 1], lanes[o + 2], lanes[o + 3]];
      if (count < 0.5) continue;
      this.mark((x - xMin) / spacing - 1, (z0 - zMin) / spacing - 1, (x + STEEP_LANE_SPACING * count - xMin) / spacing + 1, (z1 - zMin) / spacing + 1);
    }
  }

  /** The rollers' bands (`waterRollerAt`): `columns` of them from `column0`, `width` m apart. */
  markRoller(table: Float32Array, columns: number, column0: number, width: number, { xMin, zMin, spacing }: SurfaceGrid): void {
    for (let slot = 0; slot < ROLLER_SLOTS; slot += 1) {
      for (let c = 0; c < columns; c += 1) {
        const o = (slot * columns + c) * ROLLER_STRIDE;
        const [z, length, live, rough] = [table[o], table[o + 1], table[o + 2], table[o + 7]];
        if (!(live > 0)) continue;
        // Between two columns the band is a mix of theirs: a metre more on each side of its own.
        const x = (column0 + c * width - xMin) / spacing;
        for (const into of [this.state, this.rolled]) this.mark(x - width / spacing, (z - 0.3 * length - zMin) / spacing - 1, x + width / spacing, (z + length + 6 * rough - zMin) / spacing + 1, into);
      }
    }
  }
}

const view = new Frustum();
const clip = new Matrix4();
const box = new Box3();
const own = new Box3();
const tight = { low: 0, high: 0 };
const KINDS = ['whole', 'calm', 'under', 'foamy'] as const;

/** The view a picture is drawn from, and what stands in it on the calm water's way. */
export interface CalmView {
  camera: Camera;
  /** How many pixels of the picture a metre fills one metre away; absent: no tile is drawn with half its lines. */
  pixels?: number;
  /** The see-through layer's place on the picture (`waterSeeThroughPlace`: its corner, and the whole layer's size, texels), its own size and its view; none: absent. */
  under?: { place: Vector4; width: number; height: number; view: Matrix4 };
  /** The fine patch round the board (x, z, half its longest side), where it is drawn. */
  board?: { x: number; z: number; half: number };
  /** The dense patch over the coarse water, for the coarse water's tiles. */
  patch?: PatchRect;
}

/** One of the water's meshes in tiles: its triangles in the tiles' order, and the runs of them a picture draws. */
export class CalmTiles {
  /** What three draws: runs of the calm program, of the two between and of the whole one. Kept, and changed in place: as many of each as the last picture needed, and `SPARE_PIECES`. */
  readonly pieces: GeometryGroup[] = [];
  readonly across: number;
  /** How many tiles the last picture drew with each program, how many of them with half their lines, and whether the runs ran out: the last one then took the rest. */
  readonly told = { calm: 0, under: 0, foamy: 0, whole: 0, thin: 0, over: false };
  /** Every run there may be, by program, and how many of them `pieces` has. */
  private readonly runs: GeometryGroup[][];
  private readonly offered: number[];
  /** Indices of a thin tile, and where the first one starts; 0: none. */
  private readonly thinCount: number = 0;
  private thinStart = 0;

  /** `columns`: cells in a row of the mesh; `tile`: cells in a tile, across and down; `thin`: whether a tile may be drawn with half its lines (`thinTile.ts`). */
  constructor(readonly columns: number, readonly tile: { x: number; z: number }, readonly thin = false) {
    this.across = Math.ceil(columns / tile.x);
    if (thin) this.thinCount = 3 * thinTriangles(tile.x, tile.z);
    const most = thin ? THIN_PIECES : CALM_PIECES;
    this.runs = [WHOLE, CALM, UNDER, FOAMY].map((materialIndex) => Array.from({ length: most }, () => ({ start: 0, count: 0, materialIndex })));
    this.offered = this.runs.map(() => most);
    this.offer();
  }

  private offer(): void {
    this.pieces.length = 0;
    for (const kind of [CALM, UNDER, FOAMY, WHOLE]) for (let k = 0; k < this.offered[kind]; k += 1) this.pieces.push(this.runs[kind][k]);
  }

  /** The mesh's own triangles (two a cell, row by row, over `rows` rows) in the tiles' order. */
  index(source: BufferGeometry, rows: number): BufferAttribute {
    const from = source.index!.array;
    const { columns, tile } = this;
    this.thinStart = 6 * columns * rows;
    const [tilesX, tilesZ] = [Math.floor(columns / tile.x), Math.floor(rows / tile.z)];
    const into = new Uint32Array(this.thinStart + tilesX * tilesZ * this.thinCount);
    let at = 0;
    for (let z = 0; z < rows; z += this.tile.z) {
      for (let x = 0; x < this.columns; x += this.tile.x) {
        const end = Math.min(this.columns, x + this.tile.x);
        for (let row = z; row < Math.min(rows, z + this.tile.z); row += 1) {
          for (let k = 6 * (row * this.columns + x); k < 6 * (row * this.columns + end); k += 1) into[at++] = from[k];
        }
      }
    }
    if (this.thinCount) {
      // The corner at a column and a row, from the cell it is the first of, or the cell before it.
      const node = (c: number, r: number) => from[6 * (Math.min(r, rows - 1) * columns + Math.min(c, columns - 1)) + (c < columns ? (r < rows ? 0 : 1) : r < rows ? 2 : 4)];
      for (let z = 0; z < tilesZ; z += 1) for (let x = 0; x < tilesX; x += 1) thinTile(node, x * tile.x, z * tile.z, tile.x, tile.z, (corner) => { into[at++] = corner; });
    }
    return new Uint32BufferAttribute(into, 1);
  }

  /** Whole rows of tiles in so many rows of cells. */
  whole(rows: number): number {
    return Math.floor(rows / this.tile.z) * this.tile.z;
  }

  /** The runs for one picture: the first `rows` rows (whole tiles) of the mesh that lies over `rect`. */
  look(blocks: CalmBlocks, grid: SurfaceGrid, rect: PatchRect, meshRows: number, rows: number, seen: CalmView): void {
    const { camera, under, board, patch } = seen;
    view.setFromProjectionMatrix(clip.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse), camera.coordinateSystem, camera.reversedDepth);
    const cellX = (rect.x1 - rect.x0) / this.columns;
    const cellZ = (rect.z1 - rect.z0) / meshRows;
    const { told, runs, offered } = this;
    told.calm = told.under = told.foamy = told.whole = told.thin = 0;
    const used = [0, 0, 0, 0];
    // It takes every tile that is left: the whole program can draw any.
    const last = runs[WHOLE][offered[WHOLE] - 1];
    const { 12: eyeX, 13: eyeY, 14: eyeZ } = camera.matrixWorld.elements;
    // A thin line spans two cells of the mesh: this much of what the water bends (`bend`), m.
    const share = ((2 * Math.max(cellX, cellZ)) / grid.spacing) ** 2 / 8;
    let open: GeometryGroup | undefined;
    let end = -1;
    for (const kind of runs) for (const piece of kind) piece.start = piece.count = 0;
    let start = 0;
    for (let z = 0; z < rows; z += this.tile.z) {
      const z0 = rect.z0 + z * cellZ;
      const z1 = z0 + this.tile.z * cellZ;
      const deep = this.tile.z;
      blocks.span(Math.max(0, Math.floor((z0 - grid.zMin) / grid.spacing + 1e-6)), Math.min(grid.nz - 1, Math.ceil((z1 - grid.zMin) / grid.spacing - 1e-6)), box);
      box.min.z = z0 - ROOM;
      box.max.z = z1 + ROOM;
      for (let x = 0; x < this.columns; x += this.tile.x) {
        const wide = Math.min(this.tile.x, this.columns - x);
        let count = 6 * wide * deep;
        let from = start;
        start += count;
        const x0 = rect.x0 + x * cellX;
        const x1 = x0 + wide * cellX;
        // Under the dense patch the coarse water draws nothing.
        if (patch && x0 > patch.x0 + PATCH_LAP && x1 < patch.x1 - PATCH_LAP && z0 > patch.z0 + PATCH_LAP && z1 < patch.z1 - PATCH_LAP) continue;
        box.min.x = x0 - ROOM;
        box.max.x = x1 + ROOM;
        if (!view.intersectsBox(box)) continue;
        const alone = !(patch && x1 > patch.x0 && x0 < patch.x1 && z1 > patch.z0 && z0 < patch.z1)
          && !(board && x1 > board.x - board.half && x0 < board.x + board.half && z1 > board.z - board.half && z0 < board.z + board.half);
        const on = this.on(blocks, grid, x0, z0, x1, z1);
        let kind = WHOLE;
        if (alone && on !== MARKED) {
          const covered = under !== undefined && this.inLayer(under, blocks, grid, x0, z0, x1, z1);
          if (on === NOTHING) kind = covered ? UNDER : CALM;
          else if (!covered) kind = FOAMY;
        }
        told[KINDS[kind]] += 1;
        // Half its lines, where nobody can tell. Foam keeps every line, and so does the run that takes all that is left.
        const full = from;
        if (this.thinCount && seen.pixels && wide === this.tile.x && open !== last && on === NOTHING) {
          const away = Math.hypot(Math.max(0, x0 - eyeX, eyeX - x1), Math.max(0, box.min.y - eyeY, eyeY - box.max.y), Math.max(0, z0 - eyeZ, eyeZ - z1));
          if (share * this.bend(blocks, grid, x0, z0, x1, z1) <= (THIN.pixels * away) / seen.pixels) {
            count = this.thinCount;
            from = this.thinStart + count * ((z / deep) * Math.floor(this.columns / this.tile.x) + x / this.tile.x);
            told.thin += 1;
          }
        }
        if (open === last) { open.count = from + count - open.start; continue; }
        const goesOn = open && end === from && open.materialIndex === kind;
        if (!goesOn) {
          if (used[kind] >= offered[kind]) kind = WHOLE;
          open = runs[kind][used[kind]++];
          if (from >= this.thinStart && open === last) {
            from = full;
            count = 6 * wide * deep;
            told.thin -= 1;
          }
          open.start = from;
        }
        open!.count = from + count - open!.start;
        end = from + count;
      }
    }
    told.over = open === last;
    // For the next picture: three has taken this one's list by now. A camera that turns keeps a few empty runs for a moment.
    for (let kind = 0; kind < offered.length; kind += 1) offered[kind] = Math.min(runs[kind].length, Math.max(used[kind] + SPARE_PIECES, offered[kind] - 1));
    this.offer();
  }

  /** What is on the water over a tile: the most of what its blocks hold (`CalmBlocks.on`). */
  private on(blocks: CalmBlocks, grid: SurfaceGrid, x0: number, z0: number, x1: number, z1: number): number {
    const [b0, c0, b1, c1] = this.under(blocks, grid, x0, z0, x1, z1);
    let most = NOTHING;
    for (let c = c0; c <= c1 && most < MARKED; c += 1) for (let b = b0; b <= b1; b += 1) most = Math.max(most, blocks.on(b, c));
    return most;
  }

  /** Whether the tile's box (`box`) can lie over the see-through layer on the picture; where it may, with the water's own heights in the tile. */
  private inLayer(layer: NonNullable<CalmView['under']>, blocks: CalmBlocks, grid: SurfaceGrid, x0: number, z0: number, x1: number, z1: number): boolean {
    if (!overLayer(layer, box)) return false;
    const [b0, c0, b1, c1] = this.under(blocks, grid, x0, z0, x1, z1);
    tight.low = Infinity;
    tight.high = -Infinity;
    for (let c = c0; c <= c1; c += 1) for (let b = b0; b <= b1; b += 1) blocks.heights(b, c, tight);
    own.min.set(x0, Math.max(box.min.y, tight.low), z0);
    own.max.set(x1, Math.min(box.max.y, tight.high), z1);
    return overLayer(layer, own);
  }

  /** How much the water bends over a tile, m (`CalmBlocks.bend`). */
  private bend(blocks: CalmBlocks, grid: SurfaceGrid, x0: number, z0: number, x1: number, z1: number): number {
    const [b0, c0, b1, c1] = this.under(blocks, grid, x0, z0, x1, z1);
    let most = 0;
    for (let c = c0; c <= c1; c += 1) for (let b = b0; b <= b1; b += 1) most = Math.max(most, blocks.bend(b, c));
    return most;
  }

  /** The blocks a tile lies over: the first across and down, and the last. */
  private under(blocks: CalmBlocks, { xMin, zMin, spacing }: SurfaceGrid, x0: number, z0: number, x1: number, z1: number): [number, number, number, number] {
    const b0 = Math.max(0, Math.floor((x0 - xMin) / spacing / BLOCK + 1e-6));
    const b1 = Math.min(blocks.nx - 1, Math.ceil((x1 - xMin) / spacing / BLOCK - 1e-6) - 1);
    const c0 = Math.max(0, Math.floor((z0 - zMin) / spacing / BLOCK + 1e-6));
    const c1 = Math.min(blocks.nz - 1, Math.ceil((z1 - zMin) / spacing / BLOCK - 1e-6) - 1);
    return [b0, c0, b1, c1];
  }
}

/** Whether something in `box` can lie over the see-through layer on the picture: some of it before the eye, and inside each of the four planes through the eye and an edge of the layer. */
function overLayer({ place, width, height, view: { elements: m } }: NonNullable<CalmView['under']>, { min, max }: Box3): boolean {
  if (!(place.z > 0)) return false;
  // Two texels of room.
  const left = (2 * (place.x - 2)) / place.z - 1;
  const right = (2 * (place.x + width + 2)) / place.z - 1;
  const low = (2 * (place.y - 2)) / place.w - 1;
  const high = (2 * (place.y + height + 2)) / place.w - 1;
  /** Whether any of the box has row · `by` − w · `at` over 0, `row` a row of the view. */
  const within = (row: number, by: number, at: number): boolean => {
    const a = by * m[row] - at * m[3];
    const b = by * m[row + 4] - at * m[7];
    const c = by * m[row + 8] - at * m[11];
    return a * (a > 0 ? max.x : min.x) + b * (b > 0 ? max.y : min.y) + c * (c > 0 ? max.z : min.z) + by * m[row + 12] - at * m[15] > 0;
  };
  return within(0, 0, -1) && within(0, 1, left) && within(0, -1, -right) && within(1, 1, low) && within(1, -1, -high);
}
