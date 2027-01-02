import { Box3, BufferAttribute, BufferGeometry, DynamicDrawUsage, Float32BufferAttribute, FrontSide, Frustum, Matrix4, Mesh, Sphere, Vector3, type Camera, type GeometryGroup, type MeshPhysicalMaterial } from 'three';
import { STEEP_AHEAD, STEEP_BACK, STEEP_FLOATS, STEEP_HEAD, STEEP_LANE_SPACING, STEEP_LANE_STRIDE, STEEP_SLOTS, STEEP_SLOT_FLOATS, SteepMap, SteepStack } from '../wave/steepMap';
import type { SurfaceGrid } from './WaterSurface';
import { deepRect, followMaterial } from './water/deepWater';
import type { CalmBlocks } from './water/calmWater';
import type { PatchRect } from './water/richPatch';
import { STRIP, STRIP_FLAG, STRIP_ROWS, uploadSteep, type SteepUniforms } from './water/steepGlsl';
import { WallTiles, wallTriangles, type WallView } from './water/wallTiles';

/** A triangle with nothing in it, the last of each list: with it a program is tried (`tryOn`). */
const NOTHING = [0, 0, 0] as const;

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
  // Row by row for a wave drawn whole, and after that tile by tile.
  geometry.setIndex([...stripTriangles(), ...wallTriangles(), ...NOTHING]);
  return geometry;
}

/** The strip's triangles, row by row for each wave, from behind the crest to the foot. */
export function stripTriangles(): number[] {
  const { stations } = STRIP, rows = STRIP_ROWS - 1, indices: number[] = [];
  for (let slot = 0; slot < STEEP_SLOTS; slot += 1) {
    for (let row = 0; row < rows; row += 1) {
      const from = (slot * STRIP_ROWS + row) * stations;
      for (let s = 0; s < stations - 1; s += 1) {
        const a = from + s, b = a + 1, c = a + stations, d = c + 1;
        indices.push(a, c, b, b, c, d);
      }
    }
  }
  return indices;
}

/** The strip as one of the two waters: a mesh whose pieces are the waves it draws, or their tiles, and its materials: `material` for whole waves, and more for tiles (`cut`). */
interface Part { readonly mesh: Mesh<BufferGeometry, MeshPhysicalMaterial[]>; readonly material: MeshPhysicalMaterial; readonly waves: GeometryGroup[]; normals: boolean; version: number }

/** A wave's corners in the list of triangles. */
export const corners = (): number => 6 * (STRIP.stations - 1) * (STRIP_ROWS - 1);
/** The water of a wave's strip is no higher or lower than this, and stands no further outside its reach, m. */
const BOX = { low: -8, high: 12, beside: 3 };
const ALL = new Box3(), THIN = new Box3(), ONE = new Box3(), SPHERE = new Sphere(), VIEW = new Frustum(), CLIP = new Matrix4();

function part(material: MeshPhysicalMaterial, geometry: BufferGeometry): Part {
  const mesh = new Mesh(geometry, [material]);
  geometry.groups = [];
  geometry.boundingSphere = new Sphere();
  return { mesh, material, waves: Array.from({ length: STEEP_SLOTS }, (_, slot) => ({ start: slot * corners(), count: corners(), materialIndex: 0 })), normals: false, version: -1 };
}

/** Before the deep rows (-1): what the wall hides of them is not worked out. */
export const SOLID_ORDER = -2;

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
 *
 * Where the sea is sorted by what lies on it, both are drawn in tiles (`wallTiles.ts`): each solid one with the program that fits, and see-through only the thin ones.
 */
export class SteepStripMesh {
  /** The see-through water's; the solid one hangs on it. */
  readonly mesh: Part['mesh'];
  readonly lanes = new Float32Array(STEEP_FLOATS);
  readonly map = new SteepMap(this.lanes);
  /** By slot: its wave's number, and whether that has been in deep water alone. */
  private readonly waves = Array.from({ length: STEEP_SLOTS }, () => ({ id: Number.NaN, deep: true }));
  private readonly open: Part;
  private readonly eye = new Vector3();
  private readonly stack = new SteepStack();
  private readonly spot = { z: 0, y: 0 };
  private solid?: Part;
  private tiles?: WallTiles;
  /** The solid tiles at the board, cell by cell (`WallTiles.near`), in the solid part's materials: their triangles are new in every picture. */
  private near?: Part;
  /** Whether the tiles are drawn now, and not the waves whole. */
  tiled = false;
  /** For the page that times it: a wave out of the picture sends its triangles too. The same picture, dearer. */
  sendAll = false;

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
    geometry.setIndex([...wallTriangles(true), ...NOTHING]);
    const { mesh } = this.solid = part(material, geometry);
    mesh.name = 'steep face, solid';
    mesh.renderOrder = SOLID_ORDER;
    mesh.onBeforeRender = this.mesh.onBeforeRender;
    this.mesh.add(mesh);
  }

  /** Gives the solid part the programs for tiles with less on them (`WALL_CALM`, `WALL_WHITE`): they show their upper side alone. */
  cut(materials: readonly MeshPhysicalMaterial[]): void {
    for (const material of materials) material.side = FrontSide;
    this.solid!.mesh.material.push(...materials);
    const { near } = this.tiles = new WallTiles(this.map), geometry = new BufferGeometry(), { mesh } = this.solid!;
    geometry.attributes = { ...mesh.geometry.attributes };
    geometry.setIndex(new BufferAttribute(near.index, 1).setUsage(DynamicDrawUsage));
    this.near = part(this.solid!.material, geometry);
    this.near.normals = this.solid!.normals;
    const cells = this.near.mesh;
    geometry.groups = near.pieces;
    cells.material = mesh.material;
    cells.name = 'steep face, solid, at the board';
    cells.renderOrder = SOLID_ORDER;
    cells.visible = false;
    cells.onBeforeRender = mesh.onBeforeRender;
    this.mesh.add(cells);
  }

  /** Whether it can be drawn in tiles (`cut`). */
  get isCut(): boolean { return this.tiles !== undefined; }

  /** A new snapshot for the tiles: after `update`. */
  read(blocks: CalmBlocks, bed: Float32Array, grid: SurfaceGrid): void { this.tiles?.read(blocks, bed, grid); }

  /** Before the first piece of a picture: which tiles it draws with which program. `made`: the materials whose programs are there. */
  look(seen: Pick<WallView, 'camera' | 'fine'>, made: ReadonlySet<object>): void {
    const { material } = this.solid!.mesh;
    this.tiles!.look({ ...seen, over: this.uniforms.steepOver.value > 0.5, all: this.sendAll, ready: (program) => made.has(material[program]), deep: (slot) => this.waves[slot].deep }, (slot) => this.box(slot));
    const { near } = this.tiles!, index = this.near!.mesh.geometry.index!;
    // The whole list, never a range of it: this is in the middle of a picture, and a buffer changed in part there costs 1.5 to 1.9 ms on an M1 (price of 26 December). All 46 KB cost nothing one can measure.
    if (near.corners > 0) index.needsUpdate = true;
  }

  /** How many tiles the last picture drew with each program. */
  get told(): WallTiles['told'] | undefined { return this.tiled ? this.tiles?.told : undefined; }

  /** It draws with the kind of program the water has: the one for a mesh with normals, or the one for a mesh without (`DeepRows.follow`). */
  follow(normals: boolean): void {
    for (const one of [this.open, this.solid, this.near]) {
      if (!one || normals === one.normals) continue;
      one.normals = normals;
      const { attributes } = one.mesh.geometry;
      // The water's shader works its own out, so any floats do.
      if (normals) attributes.normal = attributes.position;
      else delete attributes.normal;
      for (const material of one.mesh.material) material.needsUpdate = true;
    }
  }

  /** Takes on what the water's own material did (the sky's light, whether it is see-through, another program), and its mesh. */
  wear(water: Mesh<BufferGeometry, MeshPhysicalMaterial>): void {
    const { transparent, forceSinglePass } = water.material;
    Object.assign(this.open.material, { transparent, forceSinglePass });
    this.mesh.renderOrder = water.renderOrder;
    for (const one of [this.open, this.solid]) if (one) {
      one.mesh.receiveShadow = water.receiveShadow;
      const { version } = one;
      for (const material of one.mesh.material) one.version = followMaterial(material, water.material, version);
    }
    if (this.near) this.near.mesh.receiveShadow = water.receiveShadow;
  }

  /** After `draw`: a part whose program none of `made` has yet also draws a triangle in one point. That needs no slot without a wall: on a big sea each may have one. */
  tryOn(made: ReadonlySet<object>): void {
    this.mesh.visible = this.map.live;
    const tried = [this.open, this.solid].map((one) => (one?.mesh.material ?? []).slice(0, this.tiled ? undefined : 1).flatMap((material, materialIndex) => {
      if (made.has(material)) return [];
      one!.mesh.frustumCulled = false;
      this.mesh.visible = true;
      return [{ start: one!.mesh.geometry.index!.count - NOTHING.length, count: NOTHING.length, materialIndex }];
    }));
    if (this.tiled) this.tiles!.list(tried[1], tried[0]);
    else for (const [n, one] of [this.open, this.solid].entries()) one?.mesh.geometry.groups.push(...tried[n]);
  }

  /** Shares the waves out: the ones in deep water to the solid part, unless `open` says that all are see-through. With `tiled` their tiles, which `look` shares out for each picture. */
  draw(open = false, tiled = false): void {
    const { solid, tiles } = this;
    this.tiled = !open && tiled && tiles !== undefined;
    if (this.near) this.near.mesh.visible = this.tiled;
    if (this.tiled) {
      tiles!.list();
      ALL.makeEmpty();
      THIN.makeEmpty();
      for (let slot = 0; slot < STEEP_SLOTS; slot += 1) if (this.map.count(slot) > 0) {
        ALL.union(this.box(slot));
        if (!this.waves[slot].deep) THIN.union(ONE);
      }
      for (const [one, pieces] of [[this.open, tiles!.open], [solid!, tiles!.solid], [this.near!, tiles!.near.pieces]] as const) {
        one.mesh.geometry.groups = pieces;
        one.mesh.frustumCulled = !this.sendAll;
        ALL.getBoundingSphere(one.mesh.geometry.boundingSphere!);
      }
      // three.js draws see-through things by how far the middles of their spheres are, and in thin water the wall and the sea lie one on the other, both to be
      // seen: so the middle is the one that the see-through waves alone would have. The sphere still holds all, for a tile of any wave may be drawn so.
      if (!THIN.isEmpty()) {
        const { center } = SPHERE.copy(this.open.mesh.geometry.boundingSphere!);
        const own = THIN.getCenter(this.open.mesh.geometry.boundingSphere!.center);
        this.open.mesh.geometry.boundingSphere!.radius += own.distanceTo(center);
      }
      return;
    }
    const groups: [GeometryGroup[], GeometryGroup[]] = [[], []];
    for (let slot = 0; slot < STEEP_SLOTS; slot += 1) {
      if (!(this.map.count(slot) > 0)) continue;
      const hard = !open && solid && this.waves[slot].deep ? 1 : 0;
      groups[hard].push((hard ? solid! : this.open).waves[slot]);
    }
    for (const [n, one] of [this.open, solid].entries()) if (one) {
      one.mesh.geometry.groups = groups[n];
      one.mesh.frustumCulled = !this.sendAll;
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

  /** Before a wave's piece is drawn for a camera: none of its triangles where it is out of the picture. */
  fit(camera: Camera, piece: GeometryGroup): void {
    if (this.tiled) return;
    const slot = Math.max(this.open.waves.indexOf(piece), this.solid?.waves.indexOf(piece) ?? -1);
    if (slot < 0 || !(this.map.count(slot) > 0)) return;
    piece.count = this.holds(camera, slot) ? corners() : 0;
  }

  /** Whether the camera's picture can hold any water of the strip in `slot`. */
  private holds(camera: Camera, slot: number): boolean {
    if (this.sendAll) return true;
    return VIEW.setFromProjectionMatrix(CLIP.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse), camera.coordinateSystem, camera.reversedDepth).intersectsBox(this.box(slot));
  }

  /** Whether the wave in `slot` is drawn solid now. */
  isSolid(slot: number): boolean { return this.tiled ? this.map.count(slot) > 0 && this.waves[slot].deep : this.solid?.mesh.geometry.groups.includes(this.solid.waves[slot]) ?? false; }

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

  /**
   * The sea's grids leave their hole only for a camera that draws the strip: never a hole to the seabed where none is drawn. `seaAt`: the sea's own height;
   * a camera over the water that is drawn there sees none of the strip's underside. Says whether the camera's picture can hold any of the strips' water.
   */
  place(camera: Camera, shown: boolean, seaAt: (x: number, z: number) => number): boolean {
    const { uniforms, stack, eye } = this, drawn = shown && this.mesh.visible && this.mesh.layers.test(camera.layers);
    uniforms.steepShown.value = drawn ? 1 : 0;
    if (!drawn) return false;
    eye.setFromMatrixPosition(camera.matrixWorld);
    stack.at(this.map, eye.x);
    const own = stack.own(eye.z);
    uniforms.steepOver.value = eye.y <= stack.put(own, seaAt(eye.x, own), this.spot).y ? 0 : 1;
    return this.waves.some((_, slot) => this.map.count(slot) > 0 && this.holds(camera, slot));
  }

  clear(): void {
    this.lanes.fill(0);
    uploadSteep(this.uniforms);
    this.mesh.visible = false;
  }

  dispose(): void {
    for (const one of [this.open, this.solid, this.near]) {
      one?.mesh.geometry.dispose();
      for (const material of one?.mesh.material ?? []) material.dispose();
    }
  }
}
