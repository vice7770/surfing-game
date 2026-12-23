import { BufferGeometry, Mesh, type Camera, type MeshPhysicalMaterial } from 'three';
import { keepCompiledUniforms } from './keptUniforms';

/**
 * The ride's deep water drawn whole and first (docs/research/picture-budget-2026-12-23).
 *
 * The ride's water is see-through for the wash's sake, and the wash ends 0.38 m down: deeper than that the water covers
 * the sand under it whole. So the rows of triangles from offshore up to the first that may be shallower are drawn as
 * ordinary, solid water, without the wash in the program and before the sand, and the card drops what they hide. The
 * rest, and the fine patch, stay the see-through mesh. The cut is on whole rows, by ranges of the same index, so
 * nothing is uploaded again and no pixel is asked.
 */

/** The wash's reach (0.38 m) and a little room for a sample just outside its triangle, m. */
export const DEEP_LEAST = 0.4;
/** Rows of cells of the coarse water, from offshore, that are surely deeper than `DEEP_LEAST`. `heights`: two floats a node, the height first. */
export function deepCoarseRows(heights: Float32Array, bed: Float32Array, nx: number, nz: number): number {
  // A row of nodes at a time, the lowest water over the highest bed: the two rows of a cell are held to each other.
  let lowBefore = Infinity;
  let highBefore = -Infinity;
  for (let j = 0; j < nz; j += 1) {
    let low = Infinity;
    let high = -Infinity;
    for (let k = j * nx, end = k + nx; k < end; k += 1) {
      if (heights[2 * k] < low) low = heights[2 * k];
      if (bed[k] > high) high = bed[k];
    }
    if (!(Math.min(low, lowBefore) - Math.max(high, highBefore) > DEEP_LEAST)) return Math.max(0, j - 1);
    lowBefore = low;
    highBefore = high;
  }
  return nz - 1;
}

type Water = Mesh<BufferGeometry, MeshPhysicalMaterial>;

/** The deep rows of one of the water's meshes, and the solid mesh that draws them from the same buffers. */
export class DeepRows {
  readonly mesh: Water;
  private rows = -1;
  private source?: BufferGeometry;

  /** `material`: the solid water; `columns`: the cells in a row; `place`: the water's own work before a draw. */
  constructor(private readonly water: Water, material: MeshPhysicalMaterial, private readonly columns: () => number, place: (camera: Camera) => void) {
    this.mesh = new Mesh(new BufferGeometry(), material);
    this.mesh.name = 'deep-water';
    this.mesh.frustumCulled = false;
    // Solid, and before the sand and everything else solid.
    this.mesh.renderOrder = -1;
    this.mesh.onBeforeRender = (_renderer, _scene, camera) => place(camera);
    water.add(this.mesh);
  }

  /** The first `rows` rows go to the solid mesh, the rest stay with the water; 0 gives the water everything back. */
  set(rows: number): void {
    const source = this.water.geometry;
    if (source === this.source && rows === this.rows) return;
    if (source !== this.source) {
      this.source = source;
      this.mesh.geometry.dispose();
      const view = new BufferGeometry();
      view.attributes = source.attributes;
      view.index = source.index;
      this.mesh.geometry = view;
    }
    this.rows = rows;
    const count = 6 * this.columns() * rows;
    this.mesh.geometry.setDrawRange(0, count);
    source.setDrawRange(count, Infinity);
  }

  get deep(): number {
    return Math.max(0, this.rows);
  }
}

/** The solid water's material: the water's own look and program as `open` compiles it, without the wash. */
export function createDeepMaterial(original: MeshPhysicalMaterial, open: <T>(make: () => T) => T): MeshPhysicalMaterial {
  const material = original.clone();
  // Now, not at its first draw: three sorts solid from see-through before anything is drawn.
  material.transparent = false;
  material.forceSinglePass = false;
  material.onBeforeCompile = (shader, renderer) => open(() => original.onBeforeCompile(shader, renderer));
  keepCompiledUniforms(material);
  material.customProgramCacheKey = () => `${open(() => original.customProgramCacheKey())}-deep`;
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
