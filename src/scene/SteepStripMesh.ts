import { Box3, BufferGeometry, Float32BufferAttribute, Frustum, Matrix4, Mesh, type Camera, type MeshPhysicalMaterial } from 'three';
import { STEEP_AHEAD, STEEP_BACK, STEEP_FLOATS, STEEP_HEAD, STEEP_LANE_SPACING, STEEP_LANE_STRIDE, STEEP_SLOT_FLOATS, STEEP_SLOTS, SteepMap } from '../wave/steepMap';
import { followMaterial } from './water/deepWater';
import { keepCompiledUniforms } from './water/keptUniforms';
import { STRIP, STRIP_FLAG, STRIP_ROWS, uploadSteep, type SteepUniforms } from './water/steepGlsl';

/**
 * The strip's grid: a station every half metre along shore, rows across it from behind the crest over the face to the flat
 * water ahead, for each wave that can have a steep face. Its positions are (station, row, slot): the water's vertex shader
 * places them (`withSteepWater`), which `onPatch` `STRIP_FLAG` and more tells it to: that and the slot, for its pixels ask whose the water is.
 */
export function createStripGeometry(): BufferGeometry {
  const { stations } = STRIP;
  const positions: number[] = [], patch: number[] = [];
  const indices: number[] = [];
  for (let slot = 0; slot < STEEP_SLOTS; slot += 1) {
    const first = slot * stations * STRIP_ROWS;
    for (let r = 0; r < STRIP_ROWS; r += 1) for (let s = 0; s < stations; s += 1) { positions.push(s, r, slot); patch.push(STRIP_FLAG + slot); }
    // Station by station, so that a short wall is a short run of triangles (`stripRun`).
    for (let s = 0; s < stations - 1; s += 1) {
      for (let r = 0; r < STRIP_ROWS - 1; r += 1) {
        const a = first + r * stations + s, b = a + 1, c = a + stations, d = c + 1;
        indices.push(a, c, b, b, c, d);
      }
    }
  }
  const count = positions.length / 3;
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
  // Up, as the coarse water has it: a mesh without normals gets a program of three's with flat normals, whose far sea is lit a little differently.
  geometry.setAttribute('normal', new Float32BufferAttribute(Float32Array.from({ length: 3 * count }, (_, i) => (i % 3 === 1 ? 1 : 0)), 3));
  geometry.setAttribute('skirt', new Float32BufferAttribute(new Float32Array(count), 1));
  geometry.setAttribute('onPatch', new Float32BufferAttribute(patch, 1));
  geometry.setIndex(indices);
  return geometry;
}

/** Stations from one lane to the next. */
const PER_LANE = STEEP_LANE_SPACING / STRIP.apart;
/** Room round a wall's own places, m: what other waves' lanes may move its water by, and heights beyond any sea's. */
const AROUND = { z: 6, low: -20, high: 30 };
const box = new Box3();
const seen = new Frustum();
const clip = new Matrix4();

/** Where the stations from the slot's lane `lane` to the next can stand (`steepLaneAt` mixes the lane before, these two and the one after). */
export function stripBox(lanes: Float32Array, slot: number, lane: number, into: Box3): Box3 {
  const o = slot * STEEP_SLOT_FLOATS;
  const x = lanes[o] + lane * STEEP_LANE_SPACING;
  let from = Infinity;
  let to = -Infinity;
  for (let k = lane - 1; k <= lane + 2; k += 1) {
    const at = o + STEEP_HEAD + k * STEEP_LANE_STRIDE;
    const [crest, length, step] = [lanes[at], lanes[at + 1], Math.abs(lanes[at + 5])];
    from = Math.min(from, crest - STEEP_BACK - STRIP.lap - step);
    to = Math.max(to, crest + length + STEEP_AHEAD + STRIP.lap + step);
  }
  into.min.set(x - STRIP.apart, AROUND.low, from - AROUND.z);
  into.max.set(x + STEEP_LANE_SPACING + STRIP.apart, AROUND.high, to + AROUND.z);
  return into;
}

/**
 * The run of the strip's triangles from the first wave with a wall to the last station of the last one: the vertex program puts what lies past
 * a wall's end nowhere (`steepLaneAt`). With `view` from the first place in it to the last: a wall behind the eye, as after every ride, cost
 * an M1 1.1 ms a picture.
 */
export function stripRun(lanes: Float32Array, view?: Frustum): { start: number; count: number } {
  const across = 6 * (STRIP_ROWS - 1);
  const cells = STRIP.stations - 1;
  let from = Infinity;
  let to = 0;
  for (let slot = 0; slot < STEEP_SLOTS; slot += 1) {
    const count = lanes[slot * STEEP_SLOT_FLOATS + 1];
    if (count < 3.5) continue;
    // The last station `steepLaneAt` finds, and the cell after it.
    const last = Math.min(cells, Math.floor(((count - 3) * STEEP_LANE_SPACING) / STRIP.apart) + 1);
    let [first, end] = [0, last];
    if (view) {
      const seen = (cell: number) => view.intersectsBox(stripBox(lanes, slot, Math.min(1 + Math.floor(cell / PER_LANE), count - 3), box));
      while (first < end && !seen(first)) first = Math.min(end, first + PER_LANE);
      while (end > first && !seen(end - 1)) end = Math.max(first, Math.floor((end - 1) / PER_LANE) * PER_LANE);
      if (first === end) continue;
    }
    from = Math.min(from, (slot * cells + first) * across);
    to = (slot * cells + end) * across;
  }
  return { start: to ? from : 0, count: to ? to - from : 0 };
}

/** The water's own material with the strip's program: `open` compiles what `original` does, for the strip (`steepFor`). */
export function createStripMaterial(original: MeshPhysicalMaterial, open: <T>(make: () => T) => T): MeshPhysicalMaterial {
  const material = original.clone();
  material.onBeforeCompile = (shader, renderer) => open(() => original.onBeforeCompile(shader, renderer));
  keepCompiledUniforms(material);
  material.customProgramCacheKey = () => open(() => original.customProgramCacheKey());
  return material;
}

/**
 * The Canyon's steep face as drawn (`?canyonFace=steep`): a mesh of its own over the water that `SteepMap` moves, in the
 * water's own look, so its light, its colour and its foam are the sea's. One-metre rows are far too coarse for a face
 * of 80 degrees; and later this mesh can hang over, as a grid of heights cannot.
 */
export class SteepStripMesh {
  readonly mesh: Mesh<BufferGeometry, MeshPhysicalMaterial>;
  readonly lanes = new Float32Array(STEEP_FLOATS);
  readonly map = new SteepMap(this.lanes);

  /** Whether a wave has a wall, in the look that draws it. */
  private live = false;
  /** Whether the water is drawn in the look that has a strip. */
  private wanted = false;
  /** The versions of the water's material it follows, and of its own that has been drawn. */
  private followed = -1;
  private built = -1;

  constructor(private readonly original: MeshPhysicalMaterial, material: MeshPhysicalMaterial, private readonly uniforms: SteepUniforms) {
    this.mesh = new Mesh(createStripGeometry(), material);
    this.mesh.name = 'steep face';
    this.mesh.frustumCulled = false;
    this.mesh.visible = false;
  }

  /** A new picture's lanes; `rich`: whether the water's program is the one that knows the strip. */
  update(write: (into: Float32Array) => void, rich: boolean): void {
    write(this.lanes);
    uploadSteep(this.uniforms, this.lanes);
    this.live = rich && this.map.live;
    this.wanted = rich;
    this.sync();
  }

  /** The water's material as it now stands, before the picture is sorted. No wave: not drawn, but once with no triangle, so that its program is built before the first wall and not in the ride. */
  sync(): void {
    const { material } = this.mesh;
    this.followed = followMaterial(material, this.original, this.followed);
    material.transparent = this.original.transparent;
    material.forceSinglePass = this.original.forceSinglePass;
    this.mesh.visible = this.live || (this.wanted && this.built !== material.version);
    const { start, count } = stripRun(this.lanes);
    this.mesh.geometry.setDrawRange(start, this.live ? count : 0);
  }

  /** Only what `camera` can see of it: before each draw. */
  look(camera: Camera): void {
    if (!this.live) return;
    seen.setFromProjectionMatrix(clip.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse), camera.coordinateSystem, camera.reversedDepth);
    const { start, count } = stripRun(this.lanes, seen);
    this.mesh.geometry.setDrawRange(start, count);
  }

  /** It is being drawn: its program is built. */
  drawn(): void {
    this.built = this.mesh.material.version;
  }

  /** The sea's grids leave their hole only for a camera that draws the strip: never a hole to the seabed where none is drawn. */
  place(camera: Camera, shown: boolean): void {
    this.uniforms.steepShown.value = shown && this.live && this.mesh.layers.test(camera.layers) ? 1 : 0;
  }

  clear(): void {
    this.lanes.fill(0);
    uploadSteep(this.uniforms);
    this.live = false;
    this.wanted = false;
    this.mesh.visible = false;
  }

  dispose(): void {
    this.mesh.geometry.dispose();
    this.mesh.material.dispose();
  }
}
