import { Box3, BufferGeometry, Float32BufferAttribute, Frustum, Matrix4, Mesh, Sphere, Vector3, type Camera, type GeometryGroup, type MeshPhysicalMaterial } from 'three';
import { STEEP_AHEAD, STEEP_BACK, STEEP_FLOATS, STEEP_HEAD, STEEP_LANE_SPACING, STEEP_LANE_STRIDE, STEEP_SLOTS, STEEP_SLOT_FLOATS, SteepMap } from '../wave/steepMap';
import type { SurfaceGrid } from './WaterSurface';
import { deepRect, followMaterial } from './water/deepWater';
import type { PatchRect } from './water/richPatch';
import { STRIP, STRIP_FLAG, STRIP_ROWS, uploadSteep, type SteepUniforms } from './water/steepGlsl';

/**
 * The strip's grid: a station every half metre along shore, rows across it from behind the crest over the face to the flat
 * water ahead, for each wave that can have a steep face. Its positions are (station, row, slot): the water's vertex shader
 * places them (`withSteepWater`), which `onPatch` `STRIP_FLAG` and more tells it to: that and the slot, for its pixels ask whose the water is.
 */
export function createStripGeometry(): BufferGeometry {
  const { stations } = STRIP;
  const positions: number[] = [], patch: number[] = [];
  for (let slot = 0; slot < STEEP_SLOTS; slot += 1) {
    for (let r = 0; r < STRIP_ROWS; r += 1) for (let s = 0; s < stations; s += 1) { positions.push(s, r, slot); patch.push(STRIP_FLAG + slot); }
  }
  const count = positions.length / 3;
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
  geometry.setAttribute('skirt', new Float32BufferAttribute(new Float32Array(count), 1));
  geometry.setAttribute('onPatch', new Float32BufferAttribute(patch, 1));
  geometry.setIndex(triangles(false));
  return geometry;
}

/** Every `by`-th of `count` lines; the two at each end always, for there the strip crosses the sea's grid (`STRIP.cross`). */
const lines = (count: number, by: number): number[] => Array.from({ length: count }, (_, n) => n).filter((n) => n < 2 || n > count - 3 || n % by === 0);

/** The strip's triangles, row by row for each wave: from behind the crest to the foot, or with `footFirst` from the foot back. `by`: of every so manieth station and row. */
export function stripTriangles(footFirst = false, by = 1): number[] {
  const along = lines(STRIP.stations, by), rows = lines(STRIP_ROWS, by), indices: number[] = [];
  for (let slot = 0; slot < STEEP_SLOTS; slot += 1) {
    for (let n = 0; n < rows.length - 1; n += 1) {
      const row = footFirst ? rows.length - 2 - n : n, [upper, lower] = [rows[row], rows[row + 1]].map((r) => (slot * STRIP_ROWS + r) * STRIP.stations);
      for (let s = 0; s < along.length - 1; s += 1) {
        const a = upper + along[s], b = upper + along[s + 1], c = lower + along[s], d = lower + along[s + 1];
        indices.push(a, c, b, b, c, d);
      }
    }
  }
  return indices;
}

/** The strip as one of the two waters: a mesh whose pieces are the waves it draws, a list for its one material (three draws a mesh in pieces only then). */
interface Part { readonly mesh: Mesh<BufferGeometry, MeshPhysicalMaterial[]>; readonly material: MeshPhysicalMaterial; readonly waves: GeometryGroup[]; normals: boolean; version: number }

/** A wave's triangles from near and from afar, one after the other in the list: all waves' first, then all waves' again with every second station and row. */
const AFAR = 2;
export const INDICES = 6 * (STRIP.stations - 1) * (STRIP_ROWS - 1);
export const FEW = 6 * (lines(STRIP.stations, AFAR).length - 1) * (lines(STRIP_ROWS, AFAR).length - 1);
const triangles = (footFirst: boolean): number[] => [...stripTriangles(footFirst), ...stripTriangles(footFirst, AFAR)];
/** The water of a wave's strip is no higher or lower than this, and stands no further outside its reach, m. */
const BOX = { low: -8, high: 12, beside: 3 };
/** From this many metres on, times how much the lens enlarges (2.1 for the ride's 50 degrees), a wave is drawn from few triangles. */
export const FAR = 20;
const ALL = new Box3(), ONE = new Box3(), VIEW = new Frustum(), CLIP = new Matrix4(), EYE = new Vector3();

function part(material: MeshPhysicalMaterial, geometry: BufferGeometry): Part {
  const mesh = new Mesh(geometry, [material]);
  geometry.groups = [];
  geometry.boundingSphere = new Sphere();
  return { mesh, material, waves: Array.from({ length: STEEP_SLOTS }, (_, slot) => ({ start: slot * INDICES, count: INDICES, materialIndex: 0 })), normals: false, version: -1 };
}

/** Before the deep rows (-1): what the wall hides of them is not worked out. */
const SOLID_ORDER = -2;

/**
 * The Canyon's steep face as drawn (`?canyonFace=steep`): a mesh of its own over the water that `SteepMap` moves, in the
 * water's own look (its program is the water's with only the wall in it, `withSteepPart`), so its light, its colour and its
 * foam are the sea's. One-metre rows are far too coarse for a face of 80 degrees; and later this mesh can hang over, as a
 * grid of heights cannot.
 *
 * The ride's water is see-through for the wash's sake, and a see-through wall drawn from its back to its foot had all the
 * water behind it, its own too, worked out for nothing. A wave whose strip lies in water deeper than the wash reaches is
 * drawn as the ride's deep water is (`deepWater.ts`): solid, before all the rest, and its foot first, which for an eye in
 * front of the wave is the nearest. Once it has come into thinner water it is see-through until it is gone, whatever the
 * other waves are: so it changes over once at most.
 */
export class SteepStripMesh {
  /** The see-through water's; the solid one hangs on it. */
  readonly mesh: Part['mesh'];
  readonly lanes = new Float32Array(STEEP_FLOATS);
  readonly map = new SteepMap(this.lanes);
  /** By slot: its wave's number, and whether that has been in deep water alone. */
  private readonly waves = Array.from({ length: STEEP_SLOTS }, () => ({ id: Number.NaN, deep: true }));
  private readonly open: Part;
  private solid?: Part;
  /** For the page that times and compares them: few triangles always, or (false) all of them always, out of the picture too; else by how far away a wave is. */
  far?: boolean;

  /** `material`: the see-through water's, in the wall's own program (`createOwnMaterial`). */
  constructor(material: MeshPhysicalMaterial, private readonly uniforms: SteepUniforms) {
    this.open = part(material, createStripGeometry());
    this.mesh = this.open.mesh;
    this.mesh.name = 'steep face';
    this.mesh.visible = false;
  }

  /** Whether it has the solid water's part (`harden`). */
  get hard(): boolean { return this.solid !== undefined; }

  /** Takes the solid water's material (`createDeepMaterial`): the same corners, the foot's triangles first. */
  harden(material: MeshPhysicalMaterial): void {
    const geometry = new BufferGeometry();
    geometry.attributes = { ...this.mesh.geometry.attributes };
    geometry.setIndex(triangles(true));
    const { mesh } = this.solid = part(material, geometry);
    mesh.name = 'steep face, solid';
    mesh.renderOrder = SOLID_ORDER;
    mesh.onBeforeRender = this.mesh.onBeforeRender;
    this.mesh.add(mesh);
  }

  /** It draws with the kind of program the water has: the one for a mesh with normals, or the one for a mesh without (`DeepRows.follow`). */
  follow(normals: boolean): void {
    for (const one of [this.open, this.solid]) {
      if (!one || normals === one.normals) continue;
      one.normals = normals;
      const { attributes } = one.mesh.geometry;
      // The water's shader works its own out, so any floats do.
      if (normals) attributes.normal = attributes.position;
      else delete attributes.normal;
      one.material.needsUpdate = true;
    }
  }

  /** Takes on what the water's own material did (the sky's light, whether it is see-through, another program), and its mesh. */
  wear(water: Mesh<BufferGeometry, MeshPhysicalMaterial>): void {
    const { transparent, forceSinglePass } = water.material;
    Object.assign(this.open.material, { transparent, forceSinglePass });
    this.mesh.renderOrder = water.renderOrder;
    for (const one of [this.open, this.solid]) if (one) {
      one.mesh.receiveShadow = water.receiveShadow;
      one.version = followMaterial(one.material, water.material, one.version);
    }
  }

  /** A part whose program none of `made` has yet, with no wall on the sea: one picture of a wave that is not there, all its corners in one place. */
  tryOn(made: ReadonlySet<object>): boolean {
    this.mesh.visible = false;
    for (const one of [this.open, this.solid]) if (one) {
      const still = !made.has(one.material);
      one.mesh.frustumCulled = false;
      one.mesh.geometry.groups = still ? [one.waves[0]] : [];
      this.mesh.visible ||= still;
    }
    return this.mesh.visible;
  }

  /** Shares the waves out: the ones in deep water to the solid part, unless `open` says that all are see-through. */
  draw(open = false): void {
    const { solid } = this, groups: [GeometryGroup[], GeometryGroup[]] = [[], []];
    for (let slot = 0; slot < STEEP_SLOTS; slot += 1) {
      if (!(this.map.count(slot) > 0)) continue;
      const hard = !open && solid && this.waves[slot].deep ? 1 : 0;
      groups[hard].push((hard ? solid! : this.open).waves[slot]);
    }
    for (const [n, one] of [this.open, solid].entries()) if (one) {
      one.mesh.geometry.groups = groups[n];
      one.mesh.frustumCulled = this.far !== false;
      ALL.makeEmpty();
      for (const wave of groups[n]) ALL.union(this.box(one.waves.indexOf(wave)));
      ALL.getBoundingSphere(one.mesh.geometry.boundingSphere!);
    }
  }

  /** Where the water of the strip in `slot` can be. */
  private box(slot: number): Box3 {
    const reach = this.reach(slot);
    if (!reach) return ONE.makeEmpty();
    ONE.min.set(reach.x0 - BOX.beside, BOX.low, reach.z0 - BOX.beside);
    ONE.max.set(reach.x1 + BOX.beside, BOX.high, reach.z1 + BOX.beside);
    return ONE;
  }

  /** Before a wave's piece is drawn for a camera: none of its triangles where it is out of the picture, and few of them from afar. */
  fit(camera: Camera, piece: GeometryGroup): void {
    const slot = Math.max(this.open.waves.indexOf(piece), this.solid?.waves.indexOf(piece) ?? -1);
    if (slot < 0 || !(this.map.count(slot) > 0)) return;
    const box = this.box(slot), seen = VIEW.setFromProjectionMatrix(CLIP.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse), camera.coordinateSystem, camera.reversedDepth).intersectsBox(box);
    const few = this.far === true || (this.far === undefined && box.distanceToPoint(EYE.setFromMatrixPosition(camera.matrixWorld)) > FAR * camera.projectionMatrix.elements[5]);
    piece.start = few ? STEEP_SLOTS * INDICES + slot * FEW : slot * INDICES;
    piece.count = !seen && this.far !== false ? 0 : few ? FEW : INDICES;
  }

  /** Whether the wave in `slot` was last given few triangles. */
  few(slot: number): boolean { return (this.isSolid(slot) ? this.solid! : this.open).waves[slot].start >= STEEP_SLOTS * INDICES; }

  /** Whether the wave in `slot` is drawn solid now. */
  isSolid(slot: number): boolean { return this.solid?.mesh.geometry.groups.includes(this.solid.waves[slot]) ?? false; }

  /** All the water that the strip of the wave in `slot` lies on. */
  reach(slot: number): PatchRect | undefined {
    const { lanes } = this, head = slot * STEEP_SLOT_FLOATS, count = lanes[head + 1], x0 = lanes[head] + STEEP_LANE_SPACING;
    if (!(count > 0.5)) return undefined;
    // From every lane, those without a share too (the head's own reach leaves them out): the strip lies there as well, on the water as it is.
    let z0 = Infinity, z1 = -Infinity;
    for (let n = 0; n < count; n += 1) {
      const lane = head + STEEP_HEAD + n * STEEP_LANE_STRIDE, crest = lanes[lane];
      z0 = Math.min(z0, crest - STEEP_BACK - STRIP.lap);
      z1 = Math.max(z1, crest + lanes[lane + 1] + STEEP_AHEAD + STRIP.lap);
    }
    return { x0, x1: x0 + (STRIP.stations - 1) * STRIP.apart, z0, z1 };
  }

  /** Which waves' strips lie in deep water alone. `heights`, `bed`: the sea's own on `grid`. */
  sound(heights: Float32Array, bed: Float32Array, grid: SurfaceGrid): void {
    this.waves.forEach((wave, slot) => {
      const reach = this.reach(slot), id = reach ? this.lanes[slot * STEEP_SLOT_FLOATS + 6] : Number.NaN;
      if (wave.id !== id) { wave.id = id; wave.deep = true; }
      if (reach && wave.deep) wave.deep = deepRect(heights, bed, grid, reach);
    });
  }

  /** Whether a wall stands on this sea now. */
  get live(): boolean { return this.map.live; }

  /** A new picture's lanes; `rich`: whether the water's program is the one that knows the strip. */
  update(write: (into: Float32Array) => void, rich: boolean): void {
    write(this.lanes);
    uploadSteep(this.uniforms, this.lanes);
    this.mesh.visible = rich && this.map.live;
  }

  /** The sea's grids leave their hole only for a camera that draws the strip: never a hole to the seabed where none is drawn. */
  place(camera: Camera, shown: boolean): void {
    this.uniforms.steepShown.value = shown && this.mesh.visible && this.mesh.layers.test(camera.layers) ? 1 : 0;
  }

  clear(): void {
    this.lanes.fill(0);
    uploadSteep(this.uniforms);
    this.mesh.visible = false;
  }

  dispose(): void {
    for (const one of [this.open, this.solid]) {
      one?.mesh.geometry.dispose();
      one?.material.dispose();
    }
  }
}
