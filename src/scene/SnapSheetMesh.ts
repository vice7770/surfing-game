import { BufferAttribute, BufferGeometry, CustomBlending, DoubleSide, DynamicDrawUsage, Group, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, MeshStandardMaterial, OneFactor, OneMinusSrcAlphaFactor, SrcAlphaFactor, type Texture, Vector2, Vector3, Vector4, type WebGLRenderer, ZeroFactor } from 'three';
import { SNAP_SHEET, SnapSheet, type SnapColumn } from '../wave/snapSheet';
import type { FoamSky } from './foamLive/FoamPieces';
import { kindCells, PIECE_KIND, type PiecesAsset } from './foamLive/piecesAsset';
import { bakeSnapSkin, row, type SnapSkin } from './snapSkin';
import { DROPS, PUFFS, SNAP_LOOK, type SnapPart, snapProgram, WALL } from './snapWallGlsl';
import { onHazeLandChange } from './water/hazeLand';

/** The most columns drawn: a step's each, and one at the board as it is drawn now. */
const COLUMNS = Math.ceil(SNAP_SHEET.keeps * 60) + 4, POINTS = SNAP_SHEET.points + 1, SHEETS = SNAP_SHEET.sheets;
/** Every so many steps' water has a sheet across the wall as well, and the newest: seen from its end the wall is closed, too. */
const ACROSS = 3, RIBS = Math.ceil(COLUMNS / ACROSS) + 1, PLACES = (SHEETS * COLUMNS + SHEETS * RIBS) * POINTS;
/**
 * Splinters (P): so many for a kilo, at most so many a step; of them so many leave from the rim, the rest from where the old wall tears; half as thick, m, most of them the least; how fast they
 * spread, m/s; they go in so many clusters a step, each so wide (share of the top's speed; m/s), and so many alone; and how many there are at most.
 */
const DROP = { kilo: 300, most: 520, rim: 0.78, radius: [0.0025, 0.008] as const, spread: 0.45, clusters: 5, close: [0.05, 0.22] as const, alone: 0.12, room: 40960 } as const;
/**
 * Lumps of the wave's own foam at the wall's outlines (P): so many for a kilo, at most so many a step; so many of them where it comes off the board, so many at its rim, the rest where it comes
 * down to the water; half their side, m, and so many times that at the board; and how many there are at most.
 */
const PUFF = { kilo: 13, most: 24, board: 0.42, rim: 0.12, half: [0.04, 0.095] as const, burst: 1.45, room: 2048 } as const;
/** So far the sheets bulge, m, in lumps so large, m. */
const BULGE = { most: 0.055, wide: 0.21 } as const;
/** The wall goes on so far under the water, m: the board's groove, which `sea` doesn't know, may lie under its foot. */
const DEEP = 0.3;
/** The wall's own metres along the flight are measured at this age, s. */
const DRAWN_OUT = 0.35;

const material = () => new MeshStandardMaterial({ color: '#ffffff', roughness: 1, metalness: 0, side: DoubleSide, transparent: true, depthWrite: false,
  blending: CustomBlending, blendSrc: SrcAlphaFactor, blendDst: OneMinusSrcAlphaFactor, blendSrcAlpha: ZeroFactor, blendDstAlpha: OneFactor });
const NOISE = 64, dice = row(77), TABLE = Float32Array.from({ length: NOISE * NOISE }, () => 2 * dice() - 1);
/** Smooth noise, -1 to 1. */
const noise = (x: number, y: number) => {
  const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b), at = (m: number, n: number) => TABLE[((((n % NOISE) + NOISE) % NOISE) * NOISE) + (((m % NOISE) + NOISE) % NOISE)];
  return (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v;
};
/** Things that fly by themselves: their numbers, which comes next, and until when any fly, s. */
interface Flying { data: Record<string, Float32Array>; mesh: Mesh<InstancedBufferGeometry, MeshStandardMaterial>; room: number; next: number; until: number }
const NEVER = Number.NEGATIVE_INFINITY;

/** The wall of water of a turn (`SnapSheet`), laid anew each picture, the lumps of foam at its outlines and the splinters that part from it (`snapWallGlsl.ts`: their look). Not seen before `prepare` has made its skin. */
export class SnapSheetMesh {
  readonly group = new Group();
  readonly mesh: Mesh<BufferGeometry, MeshStandardMaterial>;
  readonly drops: Mesh<InstancedBufferGeometry, MeshStandardMaterial>;
  puffs?: Mesh<InstancedBufferGeometry, MeshStandardMaterial>;
  readonly sheet = new SnapSheet();
  private readonly positions = new Float32Array(PLACES * 3);
  private readonly normals = new Float32Array(PLACES * 3);
  private readonly places = new Float32Array(PLACES * 4);
  private readonly films = new Float32Array(PLACES * 4);
  private readonly areas = new Float32Array(PLACES);
  private readonly indices = new Uint16Array((SHEETS * COLUMNS + SHEETS * RIBS) * SNAP_SHEET.points * 6);
  /** The strips between two columns of points, which two; how far each is from the eye, and their order. */
  private readonly strips = new Uint16Array((SHEETS * COLUMNS + SHEETS * RIBS) * 2);
  private readonly far = new Float32Array(SHEETS * COLUMNS + SHEETS * RIBS);
  private readonly sorted = new Uint16Array(SHEETS * COLUMNS + SHEETS * RIBS);
  /** Where the last picture was taken from, and which way. */
  private readonly eye = new Vector3();
  private readonly ahead = new Vector3(0, 0, -1);
  /** Whether a sheet's column still stands over the water, and from which share of the top's speed on. */
  private readonly stands = new Uint8Array(COLUMNS);
  private readonly shares = new Float32Array(COLUMNS);
  private readonly inputs = { snapNow: { value: 0 }, snapWind: { value: new Vector2() }, snapDrag: { value: SNAP_SHEET.drag }, snapScreen: { value: new Vector4(0, 0, 1280, 720) } };
  private readonly skins: Record<string, { value: Texture | null }> = { snapSkinA: { value: null }, snapSkinB: { value: null }, snapNet: { value: null }, snapPiecesA: { value: null }, snapPiecesB: { value: null } };
  private skin?: SnapSkin;
  private readonly flying: { drops: Flying; puffs?: Flying };
  /** The last water that has given its splinters and its lumps, s. */
  private given = NEVER;

  /** `water`: the water's own uniforms (its sun, its foam's colour); `sky`: its material, whose sky lights the wall. */
  constructor(private readonly water: Record<string, { value: unknown }> = {}, private readonly sky?: FoamSky) {
    const geometry = new BufferGeometry(), dynamic = (array: Float32Array, size: number) => new BufferAttribute(array, size).setUsage(DynamicDrawUsage);
    geometry.setAttribute('position', dynamic(this.positions, 3));
    geometry.setAttribute('normal', dynamic(this.normals, 3));
    geometry.setAttribute('snapAt', dynamic(this.places, 4));
    geometry.setAttribute('snapFilm', dynamic(this.films, 4));
    geometry.setIndex(new BufferAttribute(this.indices, 1).setUsage(DynamicDrawUsage));
    geometry.setDrawRange(0, 0);
    this.mesh = new Mesh(geometry, snapProgram(material(), 'wall', WALL, { ...water, ...this.skins }));
    this.mesh.onBeforeRender = (_renderer, _scene, camera) => { this.eye.setFromMatrixPosition(camera.matrixWorld); camera.getWorldDirection(this.ahead); };
    this.show(this.mesh);
    this.flying = { drops: this.flies('drops', DROPS, 'drop', [4, 4, 4, 3], DROP.room) };
    this.drops = this.flying.drops.mesh;
  }

  /** Quads that fly by themselves: `name`At, `name`Over, `name`Water, `name`Own. */
  private flies(kind: string, part: SnapPart, name: string, sizes: readonly number[], room: number): Flying {
    const quads = new InstancedBufferGeometry(), data = Object.fromEntries(['At', 'Over', 'Water', 'Own', 'Faces'].slice(0, sizes.length).map((what, n) => [name + what, new Float32Array(room * sizes[n])]));
    quads.setAttribute('position', new BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3));
    quads.setIndex([0, 1, 2, 0, 2, 3]);
    for (const [n, [key, array]] of Object.entries(data).entries()) quads.setAttribute(key, new InstancedBufferAttribute(array, sizes[n]).setUsage(DynamicDrawUsage));
    quads.instanceCount = 0;
    const mesh = new Mesh(quads, snapProgram(material(), kind, part, { ...this.water, ...this.skins, ...this.inputs }));
    mesh.onBeforeRender = (renderer: WebGLRenderer) => { renderer.getCurrentViewport(this.inputs.snapScreen.value); };
    this.show(mesh);
    return { data, mesh, room, next: 0, until: NEVER };
  }

  private show(mesh: Mesh<BufferGeometry, MeshStandardMaterial>): void {
    mesh.frustumCulled = false;
    // After the water, which covers what is under it, as the board's pieces are (`BoardPieces`).
    mesh.renderOrder = 0.5 + 0.001 * this.group.children.length;
    onHazeLandChange(() => { mesh.material.needsUpdate = true; });
    this.group.add(mesh);
  }

  /** Before the first picture: the skin, from the pieces the wave's foam is drawn with. */
  prepare(renderer: WebGLRenderer, asset: PiecesAsset): void {
    if (this.skin) return;
    this.skin = bakeSnapSkin(renderer, asset);
    const { skins } = this, clump = kindCells(asset.info, PIECE_KIND.clump);
    skins.snapSkinA.value = this.skin.a; skins.snapSkinB.value = this.skin.b; skins.snapNet.value = this.skin.net; skins.snapPiecesA.value = asset.a; skins.snapPiecesB.value = asset.b;
    this.flying.puffs = this.flies('puffs', PUFFS(asset.info.cells, clump.count, clump.ages), 'puff', [4, 4, 4, 4, 3], PUFF.room);
    this.puffs = this.flying.puffs.mesh;
  }

  /** `rows`, `count`: the splash's steps (`BoardSplash.pack`); `now`: the sea's time; `offset`: the drawn board over the snapshot's, m; `sea`: the water's height, m; the wind, m/s. */
  update(now: number, rows: ArrayLike<number>, count: number, offset: Readonly<Vector3>, sea: (x: number, z: number) => number, windX = 0, windZ = 0): void {
    const { sheet, positions, places, films, strips, stands, shares, mesh: { geometry } } = this;
    sheet.push(rows, count);
    this.throwPieces();
    this.inputs.snapNow.value = now;
    this.inputs.snapWind.value.set(windX, windZ);
    const { flying: { drops, puffs } } = this;
    for (const of of [drops, puffs]) if (of) {
      if (now < this.given - 1) { of.until = NEVER; of.data[of === drops ? 'dropWater' : 'puffWater'].fill(0); }
      of.mesh.visible = now < of.until;
    }
    if (now < this.given - 1) this.given = NEVER;
    const drawn: SnapColumn[] = sheet.columns.slice(-(COLUMNS - 1)), newest = drawn[drawn.length - 1];
    // The fin as it is drawn now, while water still leaves it.
    const head = newest && newest.pace > 0;
    if (head) drawn.push(newest);
    const n = drawn.length;
    films.fill(0, 0, SHEETS * n * POINTS * 4);
    this.areas.fill(0, 0, SHEETS * n * POINTS);
    let i = 0;
    for (let sheetNo = 0; sheetNo < SHEETS; sheetNo += 1) {
      const first = sheetNo * n;
      for (let c = 0; c < n; c += 1) {
        const column = drawn[c], from = (first + c) * POINTS * 3, { at, over } = column.sheets[sheetNo], fast = Math.hypot(over[0], over[1], over[2]);
        let lowest = 0;
        if (head && c === n - 1) {
          for (let j = 0; j < POINTS; j += 1) for (let k = 0; k < 3; k += 1) positions[from + j * 3 + k] = at[k] + offset.getComponent(k);
          stands[c] = 1;
        } else {
          lowest = SnapSheet.lowest(column, sheetNo, now, sea, windX, windZ);
          stands[c] = lowest < 0 ? 0 : 1;
          if (lowest >= 0) {
            for (let j = 0; j < POINTS; j += 1) SnapSheet.place(column, sheetNo, lowest + ((1 - lowest) * j) / SNAP_SHEET.points, now, positions, from + j * 3, windX, windZ);
          } else lowest = 1;
        }
        shares[c] = lowest;
        const lies = column.run + (head && c === n - 1 ? 0.03 : 0), ends = Math.min(lies - this.begins(drawn, c), this.finishes(drawn, c) - lies);
        for (let j = 0; j < POINTS; j += 1) {
          const share = lowest + ((1 - lowest) * j) / SNAP_SHEET.points, o = (first + c) * POINTS + j;
          // Each sheet has its own streaks and holes, each wall too.
          places[o * 4] = lies + 31.3 * (column.strip % 7); places[o * 4 + 1] = share * fast * DRAWN_OUT; places[o * 4 + 2] = Math.max(0, now - column.born); places[o * 4 + 3] = share;
          if (j > 0) {
            // It bulges across its flight, on the spot of its own water: outward where it comes off the board, and more the farther it has gone.
            const gone = Math.min(share * fast * places[o * 4 + 2], 0.35), level = Math.hypot(over[0], over[2]) / Math.max(1e-6, fast), rise = over[1] / Math.max(1e-6, fast), side = noise(places[o * 4] / BULGE.wide + 17 * sheetNo, places[o * 4 + 1] / BULGE.wide);
            const far = BULGE.most * (side * Math.min(1, gone / 0.2) + 0.5 * (sheetNo - (SHEETS - 1) / 2) * Math.min(1, gone / 0.12) * (1 - gone / 0.35)), flat = Math.max(1e-6, Math.hypot(over[0], over[2]));
            positions[o * 3] += (far * rise * over[0]) / flat; positions[o * 3 + 1] -= far * level; positions[o * 3 + 2] += (far * rise * over[2]) / flat;
          }
          films[o * 4 + 1] = j / SNAP_SHEET.points; films[o * 4 + 2] = head && column.strip === newest.strip ? lies - this.begins(drawn, c) : ends; films[o * 4 + 3] = sheetNo;
        }
        if (c === 0 || !stands[c] || !stands[c - 1] || column.strip !== drawn[c - 1].strip) continue;
        strips[i * 2] = first + c - 1; strips[i * 2 + 1] = first + c;
        i += 1;
      }
    }
    this.mesh.visible = i > 0 && this.skin !== undefined;
    this.takeSky();
    if (!i) return;
    this.light(SHEETS * n, i, drawn);
    // Where the water falls away under it, the foot goes down with it; its light is the wall's over it.
    for (let o = 0; o < SHEETS * n * POINTS; o += POINTS) if (stands[(o / POINTS) % n]) {
      const down = positions[o * 3 + 1] - Math.min(positions[o * 3 + 1], sea(positions[o * 3], positions[o * 3 + 2])) + DEEP;
      positions[o * 3 + 1] -= down; places[o * 4 + 1] -= Math.min(4, (down * DRAWN_OUT) / Math.max(0.05, places[o * 4 + 2]));
      for (let k = 0; k < 3; k += 1) this.normals[o * 3 + k] = this.normals[(o + 1) * 3 + k];
      films[o * 4] = films[(o + 1) * 4];
    }
    this.order(this.across(n, i, drawn));
    for (const name of ['position', 'normal', 'snapAt', 'snapFilm']) (geometry.getAttribute(name) as BufferAttribute).needsUpdate = true;
    geometry.index!.needsUpdate = true;
  }

  /** Where the wall of column `c` begins and ends, m along it. */
  private begins(drawn: readonly SnapColumn[], c: number): number { let k = c; while (k > 0 && drawn[k - 1].strip === drawn[c].strip) k -= 1; return drawn[k].run; }
  private finishes(drawn: readonly SnapColumn[], c: number): number { let k = c; while (k < drawn.length - 1 && drawn[k + 1].strip === drawn[c].strip) k += 1; return drawn[k].run; }

  /** New water gives its splinters, at the rim as soon as the wall stands there and from the rest of it when that is old, and its lumps. */
  private throwPieces(): void {
    const { sheet: { columns }, flying: { drops, puffs } } = this;
    let k = columns.length;
    while (k > 0 && columns[k - 1].born > this.given) k -= 1;
    if (k === columns.length) return;
    let [made, lumps] = [0, 0];
    for (; k < columns.length; k += 1) {
      const column = columns[k], random = row(Math.round(column.born * 6000) + 1), whole = (x: number) => Math.floor(x + random()), any = (a: number, b: number) => a + (b - a) * random(), round = () => random() + random() - 1;
      this.given = column.born;
      const clusters = Array.from({ length: DROP.clusters }, () => { const rim = random() < DROP.rim; return { rim, share: rim ? 0.76 + 0.27 * random() ** 0.7 : any(0.15, 0.85), sheet: rim ? 1 + Math.floor(3 * random()) : Math.floor(SHEETS * random()), own: [round(), round(), round()].map((v) => v * DROP.spread), late: random() }; });
      const count = Math.min(DROP.most, whole(column.kilos * DROP.kilo)), tears = Math.min(0.6, column.film / SNAP_LOOK.whole[1]);
      for (let m = 0; m < count; m += 1) {
        const alone = random() < DROP.alone, of = clusters[Math.floor(random() * DROP.clusters)], share = alone ? any(0.6, 1.08) : of.share + DROP.close[0] * round(), stood = (column.pace < 1 ? 0.04 : 0.17) + 0.12 * of.late + 0.05 * random();
        // Not before the wall stands there: a young wall's edge down to the board has none of its own, only a wall that begins has them at once.
        const leaves = of.rim || alone ? Math.max(stood, tears * (0.45 + 1.1 * of.late) * (1 + 4 * Math.max(0, 0.95 - share))) : SNAP_LOOK.foot[0] + SNAP_LOOK.foot[1] * share + 0.25 * of.late;
        this.give(drops, 'drop', column, alone ? Math.floor(SHEETS * random()) : of.sheet, share, 0, leaves, DROP.radius[0] + (DROP.radius[1] - DROP.radius[0]) * random() ** 3.5, of.own.map((v) => (alone ? DROP.spread : DROP.close[1]) * round() + (alone ? 0 : v)));
        made += 1;
      }
      drops.until = column.born + 2.2;
      if (!puffs) continue;
      const faces = this.faces(column, columns[k - 1]);
      for (let m = Math.min(PUFF.most, whole(column.kilos * PUFF.kilo)); m > 0; m -= 1) {
        const kind = random(), board = kind < PUFF.board, rim = !board && kind < PUFF.board + PUFF.rim, sheet = Math.floor(SHEETS * random()), share = board ? 0.03 + 0.45 * random() ** 1.6 : rim ? any(0.8, 0.98) : any(0.25, 0.85);
        // What comes down to the water is seen only there.
        const falls = Math.min(0.85, (1.9 * column.sheets[sheet].over[1] * share) / 9.81), begins = board ? 0 : rim ? any(0.03, 0.12) : Math.max(0, falls - 0.16), lasts = board ? any(0.16, 0.4) : rim ? any(0.2, 0.36) : falls + 0.1;
        const n = puffs.next * 3;
        for (let q = 0; q < 3; q += 1) puffs.data.puffFaces[n + q] = faces[q];
        this.give(puffs, 'puff', column, sheet, share, any(-0.5, 0.5), lasts, any(...PUFF.half) * (board ? PUFF.burst : 1), [round() * 0.35, round() * 0.25, round() * 0.35, Math.floor(begins * 100) + 0.001 + 0.998 * random()]);
        lumps += 1;
      }
      puffs.until = column.born + 1;
    }
    this.sent(drops, made);
    if (puffs) this.sent(puffs, lumps);
  }

  /** Which way the wall faces there: across its flight and across the way from the column before, as wide as it is when it has stood a while. */
  private faces(column: SnapColumn, before?: SnapColumn): number[] {
    const { at, over } = column.sheets[SHEETS >> 1], was = before?.strip === column.strip ? before.sheets[SHEETS >> 1] : undefined, dt = before ? column.born - before.born : 0;
    const way = was ? at.map((v, q) => v - was.at[q] - before!.water[q] * dt + 0.3 * (over[q] - was.over[q])) : [-over[2], 0, over[0]], n = [over[1] * way[2] - over[2] * way[1], over[2] * way[0] - over[0] * way[2], over[0] * way[1] - over[1] * way[0]], long = Math.hypot(...n);
    return long > 1e-9 ? n.map((v) => v / long) : [0, 1, 0];
  }

  /** One more that flies: from the sheet's foot (`along` of the way to the next sheet's) with this share of its speed. */
  private give(of: Flying, name: string, column: SnapColumn, sheet: number, share: number, along: number, w: number, size: number, own: readonly number[]): void {
    const { data, next: n } = of, { at, over } = column.sheets[sheet], other = column.sheets[Math.min(SHEETS - 1, Math.max(0, sheet + Math.sign(along)))].at, part = Math.abs(along), wide = own.length;
    const [a, o, w_, own_] = [data[`${name}At`], data[`${name}Over`], data[`${name}Water`], data[`${name}Own`]];
    for (let q = 0; q < 3; q += 1) { a[n * 4 + q] = at[q] * (1 - part) + other[q] * part; o[n * 4 + q] = over[q] * share; w_[n * 4 + q] = column.water[q]; }
    a[n * 4 + 3] = column.born; o[n * 4 + 3] = w; w_[n * 4 + 3] = size;
    for (let q = 0; q < wide; q += 1) own_[n * wide + q] = own[q];
    of.next = (n + 1) % of.room;
  }

  /** The last `made` go to the card. */
  private sent(of: Flying, made: number): void {
    if (!made) return;
    const { mesh: { geometry }, room } = of, start = (((of.next - made) % room) + room) % room;
    geometry.instanceCount = Math.min(room, Math.max(geometry.instanceCount, start + made));
    for (const name of Object.keys(of.data)) {
      const attribute = geometry.getAttribute(name) as InstancedBufferAttribute, size = attribute.itemSize;
      attribute.addUpdateRange(start * size, Math.min(made, room - start) * size);
      if (start + made > room) attribute.addUpdateRange(0, (start + made - room) * size);
      attribute.needsUpdate = true;
    }
  }

  /** Each point's normal from the triangles it stands in, and how thick the film is there: a step's kilos over the area they stand on. `rows` columns of points, `count` strips between them. */
  private light(rows: number, count: number, drawn: readonly SnapColumn[]): void {
    const { positions: p, normals: n, strips, films, areas, shares } = this, points = rows * POINTS * 3;
    n.fill(0, 0, points);
    const triangle = (a: number, b: number, c: number, kilos: number) => {
      const ux = p[b * 3] - p[a * 3], uy = p[b * 3 + 1] - p[a * 3 + 1], uz = p[b * 3 + 2] - p[a * 3 + 2], vx = p[c * 3] - p[a * 3], vy = p[c * 3 + 1] - p[a * 3 + 1], vz = p[c * 3 + 2] - p[a * 3 + 2];
      const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, area = Math.hypot(x, y, z) / 2;
      for (let k = 0; k < 3; k += 1) { const o = k === 0 ? a : k === 1 ? b : c; n[o * 3] += x; n[o * 3 + 1] += y; n[o * 3 + 2] += z; films[o * 4] += kilos; areas[o] += area; }
    };
    for (let i = 0; i < count; i += 1) {
      // Twice the thrown kilos, evenly over the speeds from none to the top's; half of a square's in each triangle.
      const older = strips[i * 2], newer = strips[i * 2 + 1], c = newer % drawn.length, kilos = (drawn[c].kilos * (2 - shares[c] - shares[c - 1])) / 2 / SNAP_SHEET.points;
      for (let j = 0; j < SNAP_SHEET.points; j += 1) { const a = older * POINTS + j, b = newer * POINTS + j; triangle(a, b, a + 1, kilos); triangle(a + 1, b, b + 1, kilos); }
    }
    for (let o = 0; o < points; o += 3) {
      const long = Math.hypot(n[o], n[o + 1], n[o + 2]);
      // Where the wall has no width yet (its foot at the fin) it faces up.
      if (!(long > 1e-12)) { n[o] = 0; n[o + 1] = 1; n[o + 2] = 0; films[(o / 3) * 4] = 500; continue; }
      n[o] /= long; n[o + 1] /= long; n[o + 2] /= long;
      films[(o / 3) * 4] = Math.min(500, films[(o / 3) * 4] / Math.max(1e-6, areas[o / 3]));
    }
  }

  /** The sheets across the wall, from the points of those along it, whose light and film they have; after the `count` strips along it. Returns how many strips there are then. */
  private across(n: number, count: number, drawn: readonly SnapColumn[]): number {
    const { positions: p, normals, places, films, strips, stands } = this;
    let row = SHEETS * n, i = count, ribs = 0;
    for (let c = 0; c < n && ribs < RIBS; c += 1) {
      if (!stands[c] || (Math.round(drawn[c].born * 60) % ACROSS !== 0 && c !== n - 2)) continue;
      ribs += 1;
      for (let s = 0; s < SHEETS; s += 1, row += 1) {
        if (s > 0) { strips[i * 2] = row - 1; strips[i * 2 + 1] = row; i += 1; }
        for (let j = 0; j < POINTS; j += 1) {
          const to = row * POINTS + j, from = (s * n + c) * POINTS + j, below = (Math.max(0, s - 1) * n + c) * POINTS + j;
          for (let k = 0; k < 3; k += 1) { p[to * 3 + k] = p[from * 3 + k]; normals[to * 3 + k] = normals[from * 3 + k]; }
          for (let k = 0; k < 4; k += 1) { places[to * 4 + k] = places[from * 4 + k]; films[to * 4 + k] = k < 3 ? films[from * 4 + k] : 7; }
          // Its own metres run across the wall.
          if (s > 0) places[to * 4] = places[(to - POINTS) * 4] + Math.min(0.4, Math.hypot(p[from * 3] - p[below * 3], p[from * 3 + 1] - p[below * 3 + 1], p[from * 3 + 2] - p[below * 3 + 2]));
        }
      }
    }
    return i;
  }

  /** The strips into the picture's order, the farthest first: they are blended, and what is drawn last lies over the rest. */
  private order(count: number): void {
    const { positions: p, strips, far, sorted, indices, eye, ahead, mesh: { geometry } } = this, middle = SNAP_SHEET.points >> 1;
    for (let i = 0; i < count; i += 1) {
      const a = (strips[i * 2] * POINTS + middle) * 3, b = (strips[i * 2 + 1] * POINTS + middle) * 3;
      far[i] = ((p[a] + p[b]) / 2 - eye.x) * ahead.x + ((p[a + 1] + p[b + 1]) / 2 - eye.y) * ahead.y + ((p[a + 2] + p[b + 2]) / 2 - eye.z) * ahead.z;
      sorted[i] = i;
    }
    sorted.subarray(0, count).sort((a, b) => far[b] - far[a]);
    let i = 0;
    for (let k = 0; k < count; k += 1) {
      const older = strips[sorted[k] * 2] * POINTS, newer = strips[sorted[k] * 2 + 1] * POINTS;
      for (let j = 0; j < SNAP_SHEET.points; j += 1) {
        const a = older + j, b = newer + j;
        indices[i] = a; indices[i + 1] = b; indices[i + 2] = a + 1; indices[i + 3] = a + 1; indices[i + 4] = b; indices[i + 5] = b + 1;
        i += 6;
      }
    }
    geometry.setDrawRange(0, i);
  }

  /** The water's sky, as it is now; its kind is part of the program. */
  private takeSky(): void {
    const { sky } = this;
    if (!sky) return;
    for (const { material: m } of this.group.children as Mesh<BufferGeometry, MeshStandardMaterial>[]) { m.envMap = sky.envMap; m.envMapIntensity = sky.envMapIntensity; m.envMapRotation.copy(sky.envMapRotation); }
  }

  dispose(): void { this.skin?.dispose(); for (const { geometry, material: m } of this.group.children as Mesh<BufferGeometry, MeshStandardMaterial>[]) { geometry.dispose(); m.dispose(); } }
}
