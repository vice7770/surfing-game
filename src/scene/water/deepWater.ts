import { Box3, type BufferAttribute, BufferGeometry, Frustum, Matrix4, Mesh, type Camera, type GeometryGroup, type MeshPhysicalMaterial, type WebGLRenderer } from 'three';
import type { SurfaceGrid } from '../WaterSurface';
import type { CalmTiles } from './calmWater';
import { keepCompiledUniforms } from './keptUniforms';
import type { PatchRect } from './richPatch';

/**
 * The ride's deep water drawn whole and first (docs/research/picture-budget-2026-12-23).
 *
 * The ride's water is see-through for the wash's sake, and the wash ends 0.38 m down: deeper than that the water covers
 * the sand under it whole. So the rows of triangles from offshore up to the first that may be shallower are drawn as
 * ordinary, solid water, without the wash in the program and before the sand, and the card drops what they hide. The
 * rest, and the patch's skirt, stay the see-through mesh. The cut is on whole rows, by ranges of the same index, so
 * nothing is uploaded again and no pixel is asked.
 */

/** The wash's reach (0.38 m) and a little room for a sample just outside its triangle, m. */
export const DEEP_LEAST = 0.4;
/** How far a Catmull-Rom surface can lie under its 4 × 4 nodes, as a share of their spread: 2 · 1.125 · 0.125. */
export const CUBIC_UNDER = 0.28125;

/**
 * Rows of cells of the coarse water, from offshore, that are surely deeper than `DEEP_LEAST`. `heights`: two floats a
 * node, the height first. `spans` takes the lowest and highest water of each row of nodes that was walked (all of the
 * deep rows' are), for the bands' boxes (`deepBands.ts`): the same walk serves both.
 */
export function deepCoarseRows(heights: Float32Array, bed: Float32Array, nx: number, nz: number, spans?: Float32Array): number {
  // A row of nodes at a time, the lowest water over the highest bed: the two rows of a cell are held to each other.
  let lowBefore = Infinity;
  let highBefore = -Infinity;
  for (let j = 0; j < nz; j += 1) {
    let low = Infinity;
    let top = -Infinity;
    let high = -Infinity;
    for (let k = j * nx, end = k + nx; k < end; k += 1) {
      const y = heights[2 * k];
      if (y < low) low = y;
      if (y > top) top = y;
      if (bed[k] > high) high = bed[k];
    }
    if (spans) {
      spans[2 * j] = low;
      spans[2 * j + 1] = top;
    }
    if (!(Math.min(low, lowBefore) - Math.max(high, highBefore) > DEEP_LEAST)) return Math.max(0, j - 1);
    lowBefore = low;
    highBefore = high;
  }
  return nz - 1;
}

/** Rows of the fine patch (`rows` over `rect`), from offshore, that are surely deeper than `DEEP_LEAST`. */
export function deepPatchRows(heights: Float32Array, bed: Float32Array, grid: SurfaceGrid, rect: PatchRect, rows: number): number {
  const { nx, nz, spacing } = grid;
  const i0 = Math.max(0, Math.floor((rect.x0 - grid.xMin) / spacing));
  const i1 = Math.min(nx - 1, Math.ceil((rect.x1 - grid.xMin) / spacing));
  // The cells a row of the patch lies in: one, but two where a narrowed patch's rows straddle a line of nodes.
  const cell = (row: number, room: number) => Math.min(nz - 2, Math.max(0, Math.floor((rect.z0 + (row * (rect.z1 - rect.z0)) / rows - grid.zMin) / spacing + room)));
  const deep = (j: number): boolean => {
    for (let i = i0; i < i1; i += 1) {
      let low = Infinity;
      let high = -Infinity;
      for (let v = -1; v <= 2; v += 1) {
        const line = Math.min(nz - 1, Math.max(0, j + v)) * nx;
        for (let u = -1; u <= 2; u += 1) {
          const y = heights[2 * (line + Math.min(nx - 1, Math.max(0, i + u)))];
          if (y < low) low = y;
          if (y > high) high = y;
        }
      }
      const k = j * nx + i;
      const top = Math.max(bed[k], bed[k + 1], bed[k + nx], bed[k + nx + 1]);
      if (!(low - CUBIC_UNDER * (high - low) - top > DEEP_LEAST)) return false;
    }
    return true;
  };
  let checked = -1;
  for (let row = 0; row < rows; row += 1) {
    for (let j = Math.max(checked + 1, cell(row, 1e-6)); j <= cell(row + 1, -1e-6); j += 1) {
      if (!deep(j)) return row;
      checked = j;
    }
  }
  return rows;
}

/**
 * Whether all the water over `rect` (x0, z0, x1, z1) is surely deeper than `least`, m. A rectangle that leaves the grid is
 * not: the water drawn past it is the grid's own, turned round at the edge.
 */
export function deepEverywhere(heights: Float32Array, bed: Float32Array, grid: SurfaceGrid, rect: PatchRect, least: number): boolean {
  const { nx, nz, spacing } = grid;
  const i0 = Math.floor((rect.x0 - grid.xMin) / spacing);
  const i1 = Math.ceil((rect.x1 - grid.xMin) / spacing);
  const j0 = Math.floor((rect.z0 - grid.zMin) / spacing);
  const j1 = Math.ceil((rect.z1 - grid.zMin) / spacing);
  // The cubic surface takes one node more on each side.
  if (i0 < 1 || j0 < 1 || i1 > nx - 2 || j1 > nz - 2) return false;
  // From the shore's side, where the shallow water is.
  for (let j = j1 - 1; j >= j0; j -= 1) {
    for (let i = i0; i < i1; i += 1) {
      let low = Infinity;
      let high = -Infinity;
      for (let v = -1; v <= 2; v += 1) {
        for (let k = (j + v) * nx + i - 1, end = k + 4; k < end; k += 1) {
          const y = heights[2 * k];
          if (y < low) low = y;
          if (y > high) high = y;
        }
      }
      const k = j * nx + i;
      if (!(low - CUBIC_UNDER * (high - low) - Math.max(bed[k], bed[k + 1], bed[k + nx], bed[k + nx + 1]) > least)) return false;
    }
  }
  return true;
}

const view = new Frustum();
const clip = new Matrix4();
const box = new Box3();
/** Room round the rows left to the water's own mesh, m. */
const REST_ROOM = 2;

type Water = Mesh<BufferGeometry, MeshPhysicalMaterial>;
/** One entry: three draws a mesh in pieces only where its material is a list. */
type Solid = Mesh<BufferGeometry, MeshPhysicalMaterial[]>;

const withNormals = new WeakMap<object, boolean>();

/**
 * Whether the program `material` draws with now was made for a mesh with normals. The coarse water has them and the
 * patch has none; three makes a program for each, and both draw with whichever the material was last given. The two
 * differ a little (where the water looks up its shadow, and the flat normal), so the deep rows need the same one.
 */
export function drawnWithNormals(renderer: WebGLRenderer, material: MeshPhysicalMaterial): boolean {
  const program = (renderer.properties.get(material) as { currentProgram?: { vertexShader: WebGLShader } }).currentProgram;
  if (!program) return true;
  let known = withNormals.get(program);
  if (known === undefined) {
    known = !!renderer.getContext().getShaderSource(program.vertexShader)?.includes('#define HAS_NORMAL');
    withNormals.set(program, known);
  }
  return known;
}

/** The deep rows of one of the water's meshes, and the solid mesh that draws them from the same buffers. */
export class DeepRows {
  readonly mesh: Solid;
  private rows = -1;
  private source?: BufferGeometry;
  private normals = true;
  private readonly whole = { start: 0, count: 0, materialIndex: 0 };
  /** The rows in tiles, and the calm ones' own program (`calmWater.ts`); without, row by row. */
  tiles?: CalmTiles;
  private calm: readonly MeshPhysicalMaterial[] = [];
  private tiled?: { source: BufferGeometry; tiles: CalmTiles; index: BufferAttribute };

  /** `material`: the solid water; `columns`, `meshRows`: the cells in a row, and the rows; `place`: the water's own work before a draw. */
  constructor(private readonly water: Water, readonly material: MeshPhysicalMaterial, private readonly columns: () => number, private readonly meshRows: () => number, place: (camera: Camera, renderer: WebGLRenderer) => void) {
    this.mesh = new Mesh(new BufferGeometry(), [material]);
    this.mesh.name = 'deep-water';
    this.mesh.frustumCulled = false;
    // Solid, and before the sand and everything else solid.
    this.mesh.renderOrder = -1;
    this.mesh.onBeforeRender = (renderer, _scene, camera) => {
      place(camera, renderer);
      this.follow(drawnWithNormals(renderer, this.water.material));
    };
    water.add(this.mesh);
  }

  /** Draws its rows tile by tile, those with less on them with `calm`'s programs (`calmWater.ts`: `CALM`, `UNDER`, `FOAMY`); without `tiles` row by row, all with the one program. */
  tile(tiles?: CalmTiles, calm: readonly MeshPhysicalMaterial[] = []): void {
    if (tiles === this.tiles) return;
    this.tiles = tiles;
    this.calm = calm;
    this.mesh.material = tiles ? [this.material, ...calm] : [this.material];
    // At once, not in the next draw: three has taken the geometry by then.
    const rows = this.rows;
    if (!this.source) return;
    this.source = undefined;
    this.set(rows);
  }

  /** The first `rows` rows go to the solid mesh, the rest stay with the water; 0 gives the water everything back. */
  set(rows: number): void {
    const source = this.water.geometry;
    if (this.tiles) rows = this.tiles.whole(rows);
    if (source === this.source && rows === this.rows) return;
    if (source !== this.source) {
      this.source = source;
      this.mesh.geometry.dispose();
      const view = new BufferGeometry();
      view.attributes = { ...source.attributes };
      view.index = this.tiles ? this.inTiles(source, this.tiles) : source.index;
      view.groups = this.tiles?.pieces ?? [this.whole];
      this.mesh.geometry = view;
      this.dress();
    }
    this.rows = rows;
    const count = 6 * this.columns() * rows;
    this.whole.count = count;
    source.setDrawRange(count, Infinity);
  }

  /**
   * The rows left to the water's own mesh, over `grid`: none of them where they lie outside `camera`'s view, as when it looks out to sea
   * from the wave. Before each draw of that mesh.
   */
  lookAtRest(camera: Camera, { xMin, zMin, nx, nz, spacing }: SurfaceGrid): void {
    if (!(this.rows > 0)) return;
    view.setFromProjectionMatrix(clip.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse), camera.coordinateSystem, camera.reversedDepth);
    // Higher and lower than any sea's water.
    box.min.set(xMin - REST_ROOM, -50, zMin + this.rows * spacing - REST_ROOM);
    box.max.set(xMin + (nx - 1) * spacing + REST_ROOM, 50, zMin + (nz - 1) * spacing + REST_ROOM);
    this.water.geometry.setDrawRange(6 * this.columns() * this.rows, view.intersectsBox(box) ? Infinity : 0);
  }

  /** The water's triangles in the tiles' order, made once for a geometry and these tiles: others may have more in their list (`thinTile.ts`). */
  private inTiles(source: BufferGeometry, tiles: CalmTiles): BufferAttribute {
    if (this.tiled?.source !== source || this.tiled.tiles !== tiles) this.tiled = { source, tiles, index: tiles.index(source, this.meshRows()) };
    return this.tiled.index;
  }

  /** Draws in `pieces` (kept and changed by their owner); without, all its rows in one. */
  draw(pieces?: GeometryGroup[]): void {
    this.mesh.geometry.groups = pieces ?? [this.whole];
  }

  /** Draws with the program the water has: the one for a mesh with normals, or the one for a mesh without. */
  follow(normals: boolean): void {
    if (normals === this.normals) return;
    this.normals = normals;
    this.dress();
    this.material.needsUpdate = true;
    for (const calm of this.calm) calm.needsUpdate = true;
  }

  /** three picks the program by whether the mesh has normals. The water's shader works its own out, so any floats do. */
  private dress(): void {
    const { attributes } = this.mesh.geometry;
    if (this.normals) attributes.normal = this.source?.attributes.normal ?? attributes.position;
    else delete attributes.normal;
  }

  get deep(): number {
    return Math.max(0, this.rows);
  }
}

/**
 * The solid water's material: the water's own look and program as `open` compiles it, without the wash. `solid` leaves
 * out the pixels' early ends as well (the patch's deep rows have none to make: no skirt, and nothing drawn over them).
 * `told`: what the finished program is told besides, and its name in the key.
 */
export function createDeepMaterial(original: MeshPhysicalMaterial, open: <T>(make: () => T) => T, without?: string, told?: { key: string; tell: (shader: { fragmentShader: string }) => void }): MeshPhysicalMaterial {
  const material = original.clone();
  // Now, not at its first draw: three sorts solid from see-through before anything is drawn.
  material.transparent = false;
  material.forceSinglePass = false;
  material.onBeforeCompile = (shader, renderer) => {
    open(() => original.onBeforeCompile(shader, renderer));
    if (without !== undefined) {
      if (!shader.fragmentShader.includes(without)) throw new Error('deepWater: the patch\'s early end is not in the program');
      shader.fragmentShader = shader.fragmentShader.replace(without, '');
    }
    told?.tell(shader);
  };
  keepCompiledUniforms(material);
  material.customProgramCacheKey = () => `${open(() => original.customProgramCacheKey())}-deep${without === undefined ? '' : '-whole'}${told ? `-${told.key}` : ''}`;
  return material;
}

/** What the water's material takes on after it was made (the sky's light, the look's gloss), carried to the solid one. */
export function followMaterial(material: MeshPhysicalMaterial, original: MeshPhysicalMaterial, version: number): number {
  material.roughness = original.roughness;
  material.envMapIntensity = original.envMapIntensity;
  material.envMapRotation.copy(original.envMapRotation);
  if (material.envMap !== original.envMap) {
    material.envMap = original.envMap;
    material.needsUpdate = true;
  }
  if (version !== original.version) material.needsUpdate = true;
  return original.version;
}
