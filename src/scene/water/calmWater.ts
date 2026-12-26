import { Box3, Frustum, Matrix4, type BufferAttribute, type BufferGeometry, type Camera, type GeometryGroup, Uint32BufferAttribute, type Vector4 } from 'three';
import { STEEP_LANE_SPACING, STEEP_SLOT_FLOATS, STEEP_SLOTS } from '../../wave/steepMap';
import { ROLLER_SLOTS, ROLLER_STRIDE } from '../../wave/SpillingRoller';
import type { SurfaceGrid } from '../WaterSurface';
import { CUBIC_UNDER } from './deepWater';
import { groovePatchDiscard } from './groovePatch';
import { richPatchDiscard, type PatchRect } from './richPatch';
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
 * Each tile is held to the camera's view as well, as the coarse rows' bands are (`deepBands.ts`).
 */

/** The lace draws nothing under this share of foam (`foamLaceCover`'s first line). */
export const FOAM_LEAST = 0.004;
/** So much air under 2 m of plume makes the water whiter by a third of one step of 255. */
export const AIR_LEAST = 5e-5;
/** Nodes in a block, along each side: what is known of the water is known block by block. */
export const BLOCK = 4;
/** Runs of tiles a picture draws with each of the two programs; the last run of the whole one takes all that is left, with every line. */
export const CALM_PIECES = 14;
/** And with half the lines in some tiles, which cuts the runs up. */
export const THIN_PIECES = 32;
/** Cells in a tile, across and down: 8 m of the dense patch, 32 by 40 m of the coarse water beyond it. */
export const CALM_TILE = { patch: { x: 16, z: 16 }, coarse: { x: 40, z: 32 } } as const;
/** Room round a tile's water, m (the coarse bands'). */
const ROOM = 0.5;

const TOLD: readonly (readonly [string, string])[] = [
  ['varying float vWaterFoam;', 'const float vWaterFoam = 0.0;'],
  ['varying float vWaterAir;', 'const float vWaterAir = 0.0;'],
  ['varying float vWaterPlumeDepth;', 'const float vWaterPlumeDepth = 0.0;'],
  ['waterRollerAt( vWaterWorld.xz, waterTime );', 'waterRollerCover = 0.0;\nwaterRollerFresh = 1.0;\nwaterRollerPresence = 0.0;\nwaterRollerFlow = vec2( 0.0 );'],
];
/** Lines only some switches put there. */
const TOLD_IF: readonly (readonly [string, string])[] = [
  ['varying vec4 vTubeShade;', 'const vec4 vTubeShade = vec4( 0.0 );'],
  ['waterSeeThroughMix( waterBody * waterBodyGain, faceDirection, vWaterAir )', 'waterBody * waterBodyGain'],
];
const HOLE = /if \( steepShown > 0\.5 && true && steepHole\( vSteepOwn \) \) discard;\n?/;
const APART = /if \( false && steepOther\([^;]*\) discard;\n?/;

/** The deep water's finished program told that there is nothing on the water: no foam, no air, no roller, no tube, no wall, nobody under it, and no other mesh in its place. */
export function withCalmWater(shader: { fragmentShader: string }): void {
  let text = shader.fragmentShader;
  for (const [line, told] of TOLD) {
    if (text.split(line).length !== 2) throw new Error(`The calm water needs this line of the water's program once: ${line}`);
    text = text.replace(line, () => told);
  }
  for (const [line, told] of TOLD_IF) text = text.replace(line, () => told);
  text = text.replace(richPatchDiscard, '').replace(HOLE, '').replace(APART, '');
  shader.fragmentShader = text.replace(groovePatchDiscard, '').replace(groovePatchDiscard.replace('if ( ', 'if ( true && '), '');
}

/** How much a block bends is worked out for one snapshot in so many: a wave goes half a metre in that time. */
const BEND_EVERY = 4;
const CALM = 0;
const BUSY = 1;
/** Not looked at yet since the last snapshot. */
const UNREAD = 2;

/** What a snapshot says of the water: whether anything is on it, block by block and read only where a picture asks, and how low and high each row of nodes lies. */
export class CalmBlocks {
  readonly nx: number;
  readonly nz: number;
  private readonly state: Uint8Array;
  /** How much the water bends in each block, and the snapshot that was looked at (`bend`). */
  private readonly bends: Float32Array;
  private readonly bentAt: Int32Array;
  private snapshot = 0;
  private surface = new Float32Array(0);
  private air = this.surface;
  private spans = this.surface;
  private rows = 0;

  constructor(private readonly nodes: { nx: number; nz: number }) {
    this.nx = Math.ceil((nodes.nx - 1) / BLOCK);
    this.nz = Math.ceil((nodes.nz - 1) / BLOCK);
    this.state = new Uint8Array(this.nx * this.nz);
    this.bends = new Float32Array(this.state.length);
    this.bentAt = new Int32Array(this.state.length).fill(-BEND_EVERY);
  }

  /**
   * The first `rows` rows of cells of a new surface; past them nothing is known. `surface`: height and foam a node; `air`: air
   * and the plume's depth; `spans`: the lowest and highest water of each row of nodes (`deepCoarseRows`). All are read later.
   */
  read(surface: Float32Array, air: Float32Array, spans: Float32Array, rows: number): void {
    Object.assign(this, { surface, air, spans, rows });
    this.state.fill(UNREAD);
    this.snapshot += 1;
  }

  /** Whether anything is on block (bx, bz): its edge nodes count, for a cell takes its foam from its four corners. */
  busy(bx: number, bz: number): boolean {
    const b = bz * this.nx + bx;
    if (this.state[b] === UNREAD) this.state[b] = this.reads(bx * BLOCK, bz * BLOCK) ? BUSY : CALM;
    return this.state[b] === BUSY;
  }

  private reads(i0: number, j0: number): boolean {
    const { nx, nz } = this.nodes;
    const { surface, air } = this;
    if (j0 >= this.rows) return true;
    const i1 = Math.min(nx - 1, i0 + BLOCK);
    for (let j = j0; j <= Math.min(nz - 1, j0 + BLOCK); j += 1) {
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
  mark(x0: number, z0: number, x1: number, z1: number): void {
    const b0 = Math.max(0, Math.floor(x0 / BLOCK));
    const b1 = Math.min(this.nx - 1, Math.floor(x1 / BLOCK));
    for (let bz = Math.max(0, Math.floor(z0 / BLOCK)); bz <= Math.min(this.nz - 1, Math.floor(z1 / BLOCK)); bz += 1) {
      for (let bx = b0; bx <= b1; bx += 1) this.state[bz * this.nx + bx] = BUSY;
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
        this.mark(x - width / spacing, (z - 0.3 * length - zMin) / spacing - 1, x + width / spacing, (z + length + 6 * rough - zMin) / spacing + 1);
      }
    }
  }
}

const view = new Frustum();
const clip = new Matrix4();
const box = new Box3();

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
  /** What three draws: first the calm program's runs (`materialIndex` 1), then the whole one's. Kept, and changed in place. */
  readonly pieces: GeometryGroup[];
  readonly across: number;
  /** How many tiles the last picture drew with each program. */
  readonly told = { calm: 0, whole: 0, thin: 0 };
  /** Runs with each program. */
  private readonly most: number;
  /** Indices of a thin tile, and where the first one starts; 0: none. */
  private readonly thinCount: number = 0;
  private thinStart = 0;

  /** `columns`: cells in a row of the mesh; `tile`: cells in a tile, across and down; `thin`: whether a tile may be drawn with half its lines (`thinTile.ts`). */
  constructor(readonly columns: number, readonly tile: { x: number; z: number }, readonly thin = false) {
    this.across = Math.ceil(columns / tile.x);
    if (thin) this.thinCount = 3 * thinTriangles(tile.x, tile.z);
    const most = this.most = thin ? THIN_PIECES : CALM_PIECES;
    this.pieces = Array.from({ length: 2 * most }, (_, k) => ({ start: 0, count: 0, materialIndex: k < most ? 1 : 0 }));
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
    this.told.calm = this.told.whole = this.told.thin = 0;
    let calm = 0;
    let whole = this.most;
    const { 12: eyeX, 13: eyeY, 14: eyeZ } = camera.matrixWorld.elements;
    // A thin line spans two cells of the mesh: this much of what the water bends (`bend`), m.
    const share = ((2 * Math.max(cellX, cellZ)) / grid.spacing) ** 2 / 8;
    let open: GeometryGroup | undefined;
    let end = -1;
    for (const piece of this.pieces) piece.start = piece.count = 0;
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
        if (patch && x0 > patch.x0 + 0.5 && x1 < patch.x1 - 0.5 && z0 > patch.z0 + 0.5 && z1 < patch.z1 - 0.5) continue;
        box.min.x = x0 - ROOM;
        box.max.x = x1 + ROOM;
        if (!view.intersectsBox(box)) continue;
        const free = !(patch && x1 > patch.x0 && x0 < patch.x1 && z1 > patch.z0 && z0 < patch.z1)
          && !(board && x1 > board.x - board.half && x0 < board.x + board.half && z1 > board.z - board.half && z0 < board.z + board.half)
          && !(under && inLayer(under))
          && !this.busy(blocks, grid, x0, z0, x1, z1);
        if (free) this.told.calm += 1; else this.told.whole += 1;
        // Half its lines, where nobody can tell. Foam keeps every line, and so does the run that takes all that is left.
        const full = from;
        if (this.thinCount && seen.pixels && wide === this.tile.x && open !== this.pieces[2 * this.most - 1] && (free || !this.busy(blocks, grid, x0, z0, x1, z1))) {
          const away = Math.hypot(Math.max(0, x0 - eyeX, eyeX - x1), Math.max(0, box.min.y - eyeY, eyeY - box.max.y), Math.max(0, z0 - eyeZ, eyeZ - z1));
          if (share * this.bend(blocks, grid, x0, z0, x1, z1) <= (THIN.pixels * away) / seen.pixels) {
            count = this.thinCount;
            from = this.thinStart + count * ((z / deep) * Math.floor(this.columns / this.tile.x) + x / this.tile.x);
            this.told.thin += 1;
          }
        }
        // The last run of the whole program takes every tile that is left: it can draw any.
        if (open === this.pieces[2 * this.most - 1]) { open.count = from + count - open.start; continue; }
        const goesOn = open && end === from && (open.materialIndex === 1) === free;
        if (!goesOn) {
          open = this.pieces[free && calm < this.most ? calm++ : whole++];
          if (from >= this.thinStart && open === this.pieces[2 * this.most - 1]) {
            from = full;
            count = 6 * wide * deep;
            this.told.thin -= 1;
          }
          open.start = from;
        }
        open!.count = from + count - open!.start;
        end = from + count;
      }
    }
  }

  /** Whether anything is on the water over a tile. */
  private busy(blocks: CalmBlocks, grid: SurfaceGrid, x0: number, z0: number, x1: number, z1: number): boolean {
    const [b0, c0, b1, c1] = this.under(blocks, grid, x0, z0, x1, z1);
    for (let c = c0; c <= c1; c += 1) for (let b = b0; b <= b1; b += 1) if (blocks.busy(b, c)) return true;
    return false;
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

/** Whether the tile's box (`box`) can lie over the see-through layer on the picture. */
function inLayer({ place, width, height, view: { elements: m } }: NonNullable<CalmView['under']>): boolean {
  if (!(place.z > 0)) return false;
  let left = Infinity;
  let right = -Infinity;
  let low = Infinity;
  let high = -Infinity;
  for (let k = 0; k < 8; k += 1) {
    const x = k & 1 ? box.max.x : box.min.x;
    const y = k & 2 ? box.max.y : box.min.y;
    const z = k & 4 ? box.max.z : box.min.z;
    const w = m[3] * x + m[7] * y + m[11] * z + m[15];
    // Beside the eye or behind it a corner has no place on the picture.
    if (w < 0.1) return true;
    const px = ((m[0] * x + m[4] * y + m[8] * z + m[12]) / w * 0.5 + 0.5) * place.z;
    const py = ((m[1] * x + m[5] * y + m[9] * z + m[13]) / w * 0.5 + 0.5) * place.w;
    left = Math.min(left, px);
    right = Math.max(right, px);
    low = Math.min(low, py);
    high = Math.max(high, py);
  }
  return right > place.x - 2 && left < place.x + width + 2 && high > place.y - 2 && low < place.y + height + 2;
}
