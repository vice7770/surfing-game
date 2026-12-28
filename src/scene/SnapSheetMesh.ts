import { BufferAttribute, BufferGeometry, CustomBlending, DoubleSide, DynamicDrawUsage, Group, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, MeshStandardMaterial, OneFactor, OneMinusSrcAlphaFactor, SrcAlphaFactor, Vector2, Vector3, Vector4, type WebGLRenderer, ZeroFactor } from 'three';
import { SNAP_SHEET, SnapSheet, type SnapColumn } from '../wave/snapSheet';
import type { FoamSky } from './foamLive/FoamPieces';
import { DROPS, SNAP_LOOK, snapProgram, WALL } from './snapWallGlsl';
import { onHazeLandChange } from './water/hazeLand';

/** The most columns drawn: a step's each, and one at the board as it is drawn now. */
const COLUMNS = Math.ceil(SNAP_SHEET.keeps * 60) + 4, POINTS = SNAP_SHEET.points + 1, SHEETS = SNAP_SHEET.sheets;
/** Every so many steps' water has a sheet across the wall as well, and the newest: seen from its end the wall is closed, too. */
const ACROSS = 3, RIBS = Math.ceil(COLUMNS / ACROSS) + 1, PLACES = (SHEETS * COLUMNS + SHEETS * RIBS) * POINTS;
/** Drops (P): so many for a kilo, at most so many a step; of them so many leave from the rim, the rest from where the old wall tears; radius, m, most of them small; how fast they spread, m/s; and how many there are at most. */
const DROP = { kilo: 90, most: 170, rim: 0.75, radius: [0.0035, 0.019] as const, spread: 0.3, room: 14336 } as const;
/** The wall goes on so far under the water, m: the board's groove, which `sea` doesn't know, may lie under its foot. */
const DEEP = 0.3;
/** The wall's own metres along the flight are measured at this age, s. */
const DRAWN_OUT = 0.35;

const material = () => new MeshStandardMaterial({ color: '#ffffff', roughness: 1, metalness: 0, side: DoubleSide, transparent: true, depthWrite: false,
  blending: CustomBlending, blendSrc: SrcAlphaFactor, blendDst: OneMinusSrcAlphaFactor, blendSrcAlpha: ZeroFactor, blendDstAlpha: OneFactor });
/** The same number for the same drop, 0 to 1. */
const dice = (n: number) => { const x = Math.sin(n * 12.9898) * 43758.5453; return x - Math.floor(x); };

/** The wall of water of a turn (`SnapSheet`), laid anew each picture, and the drops that part from it (`snapWallGlsl.ts`: their look). */
export class SnapSheetMesh {
  readonly group = new Group();
  readonly mesh: Mesh<BufferGeometry, MeshStandardMaterial>;
  readonly drops: Mesh<InstancedBufferGeometry, MeshStandardMaterial>;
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
  private readonly dropData = { dropAt: new Float32Array(DROP.room * 4), dropOver: new Float32Array(DROP.room * 4), dropWater: new Float32Array(DROP.room * 4), dropOwn: new Float32Array(DROP.room * 3) };
  /** Which drop comes next, the last water that has given its drops, and until when any fly, s. */
  private next = 0;
  private given = Number.NEGATIVE_INFINITY;
  private until = Number.NEGATIVE_INFINITY;

  /** `water`: the water's own uniforms (its sun, its foam's colour); `sky`: its material, whose sky lights the wall. */
  constructor(water: Record<string, { value: unknown }> = {}, private readonly sky?: FoamSky) {
    const geometry = new BufferGeometry(), dynamic = (array: Float32Array, size: number) => new BufferAttribute(array, size).setUsage(DynamicDrawUsage);
    geometry.setAttribute('position', dynamic(this.positions, 3));
    geometry.setAttribute('normal', dynamic(this.normals, 3));
    geometry.setAttribute('snapAt', dynamic(this.places, 4));
    geometry.setAttribute('snapFilm', dynamic(this.films, 4));
    geometry.setIndex(new BufferAttribute(this.indices, 1).setUsage(DynamicDrawUsage));
    geometry.setDrawRange(0, 0);
    this.mesh = new Mesh(geometry, snapProgram(material(), 'wall', WALL, water));
    this.mesh.onBeforeRender = (_renderer, _scene, camera) => { this.eye.setFromMatrixPosition(camera.matrixWorld); camera.getWorldDirection(this.ahead); };
    const quads = new InstancedBufferGeometry();
    quads.setAttribute('position', new BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3));
    quads.setIndex([0, 1, 2, 0, 2, 3]);
    for (const [name, array] of Object.entries(this.dropData)) quads.setAttribute(name, new InstancedBufferAttribute(array, name === 'dropOwn' ? 3 : 4).setUsage(DynamicDrawUsage));
    quads.instanceCount = 0;
    this.drops = new Mesh(quads, snapProgram(material(), 'drops', DROPS, { ...water, ...this.inputs }));
    this.drops.onBeforeRender = (renderer: WebGLRenderer) => { renderer.getCurrentViewport(this.inputs.snapScreen.value); };
    for (const mesh of [this.mesh, this.drops]) {
      mesh.frustumCulled = false;
      // After the water, which covers what is under it, as the board's pieces are (`BoardPieces`).
      mesh.renderOrder = 0.5;
      onHazeLandChange(() => { mesh.material.needsUpdate = true; });
      this.group.add(mesh);
    }
  }

  /** `rows`, `count`: the splash's steps (`BoardSplash.pack`); `now`: the sea's time; `offset`: the drawn board over the snapshot's, m; `sea`: the water's height, m; the wind, m/s. */
  update(now: number, rows: ArrayLike<number>, count: number, offset: Readonly<Vector3>, sea: (x: number, z: number) => number, windX = 0, windZ = 0): void {
    const { sheet, positions, places, films, strips, stands, shares, mesh: { geometry } } = this;
    sheet.push(rows, count);
    this.throwDrops();
    this.inputs.snapNow.value = now;
    this.inputs.snapWind.value.set(windX, windZ);
    this.drops.visible = now < this.until;
    if (now < this.given - 1) { this.until = this.given = Number.NEGATIVE_INFINITY; this.dropData.dropWater.fill(0); this.drops.visible = false; }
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
          for (let j = 0; j < POINTS; j += 1) for (let k = 0; k < 3; k += 1) positions[from + j * 3 + k] = at[k] + offset.getComponent(k) - (k === 1 && j === 0 ? DEEP : 0);
          stands[c] = 1;
        } else {
          lowest = SnapSheet.lowest(column, sheetNo, now, sea, windX, windZ);
          stands[c] = lowest < 0 ? 0 : 1;
          if (lowest >= 0) {
            for (let j = 0; j < POINTS; j += 1) SnapSheet.place(column, sheetNo, lowest + ((1 - lowest) * j) / SNAP_SHEET.points, now, positions, from + j * 3, windX, windZ);
            // Where the water falls away under it, the foot goes down with it.
            positions[from + 1] = Math.min(positions[from + 1], sea(positions[from], positions[from + 2]) - DEEP);
          } else lowest = 1;
        }
        shares[c] = lowest;
        const lies = column.run + (head && c === n - 1 ? 0.03 : 0), ends = Math.min(lies - this.begins(drawn, c), this.finishes(drawn, c) - lies);
        for (let j = 0; j < POINTS; j += 1) {
          const share = lowest + ((1 - lowest) * j) / SNAP_SHEET.points, o = (first + c) * POINTS + j;
          // Each sheet has its own streaks and holes, each wall too.
          places[o * 4] = lies + 31.3 * (column.strip % 7); places[o * 4 + 1] = share * fast * DRAWN_OUT; places[o * 4 + 2] = Math.max(0, now - column.born); places[o * 4 + 3] = share;
          films[o * 4 + 1] = j / SNAP_SHEET.points; films[o * 4 + 2] = head && column.strip === newest.strip ? lies - this.begins(drawn, c) : ends; films[o * 4 + 3] = sheetNo;
        }
        if (c === 0 || !stands[c] || !stands[c - 1] || column.strip !== drawn[c - 1].strip) continue;
        strips[i * 2] = first + c - 1; strips[i * 2 + 1] = first + c;
        i += 1;
      }
    }
    this.mesh.visible = i > 0;
    this.takeSky();
    if (!i) return;
    this.light(SHEETS * n, i, drawn);
    this.order(this.across(n, i, drawn));
    for (const name of ['position', 'normal', 'snapAt', 'snapFilm']) (geometry.getAttribute(name) as BufferAttribute).needsUpdate = true;
    geometry.index!.needsUpdate = true;
  }

  /** Where the wall of column `c` begins and ends, m along it. */
  private begins(drawn: readonly SnapColumn[], c: number): number { let k = c; while (k > 0 && drawn[k - 1].strip === drawn[c].strip) k -= 1; return drawn[k].run; }
  private finishes(drawn: readonly SnapColumn[], c: number): number { let k = c; while (k < drawn.length - 1 && drawn[k + 1].strip === drawn[c].strip) k += 1; return drawn[k].run; }

  /** New water gives its drops: at the rim as soon as the film there tears, from the rest of the wall when that is old. */
  private throwDrops(): void {
    const { sheet: { columns }, dropData: d, drops: { geometry } } = this;
    let k = columns.length;
    while (k > 0 && columns[k - 1].born > this.given) k -= 1;
    if (k === columns.length) return;
    const start = this.next;
    let made = 0;
    for (; k < columns.length; k += 1) {
      const column = columns[k], count = Math.min(DROP.most, Math.round(column.kilos * DROP.kilo * 2));
      this.given = column.born;
      for (let m = 0; m < count; m += 1) {
        const n = this.next, own = (q: number) => dice(column.born * 61.7 + m * 7.31 + q * 3.77), { at, over } = column.sheets[Math.floor(own(1) * SHEETS) % SHEETS], rim = own(2) < DROP.rim;
        const share = rim ? 0.74 + 0.31 * own(3) ** 0.7 : 0.15 + 0.75 * own(3), tears = Math.min(0.6, column.film / SNAP_LOOK.whole[1]);
        // Not before the wall stands there: a young wall's edge down to the board has no drops of its own, only a wall that begins has them at once.
        const stood = (column.pace < 1 ? 0.04 : 0.2) + 0.12 * own(4), leaves = rim ? Math.max(stood, tears * (0.45 + 1.1 * own(4)) * (1 + 4 * Math.max(0, 0.95 - share))) : SNAP_LOOK.foot[0] + SNAP_LOOK.foot[1] * share + 0.25 * own(4);
        for (let q = 0; q < 3; q += 1) { d.dropAt[n * 4 + q] = at[q]; d.dropOver[n * 4 + q] = over[q] * share; d.dropWater[n * 4 + q] = column.water[q]; d.dropOwn[n * 3 + q] = DROP.spread * (own(5 + q) + own(8 + q) - 1); }
        d.dropAt[n * 4 + 3] = column.born; d.dropOver[n * 4 + 3] = leaves; d.dropWater[n * 4 + 3] = DROP.radius[0] + (DROP.radius[1] - DROP.radius[0]) * own(11) ** 5;
        this.next = (n + 1) % DROP.room; made += 1;
      }
      this.until = column.born + 2.2;
    }
    if (!made) return;
    geometry.instanceCount = Math.min(DROP.room, Math.max(geometry.instanceCount, start + made));
    for (const name of Object.keys(d)) {
      const attribute = geometry.getAttribute(name) as InstancedBufferAttribute, size = attribute.itemSize;
      attribute.addUpdateRange(start * size, Math.min(made, DROP.room - start) * size);
      if (start + made > DROP.room) attribute.addUpdateRange(0, (start + made - DROP.room) * size);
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
    for (const { material: m } of [this.mesh, this.drops]) { m.envMap = sky.envMap; m.envMapIntensity = sky.envMapIntensity; m.envMapRotation.copy(sky.envMapRotation); }
  }

  dispose(): void { for (const { geometry, material: m } of [this.mesh, this.drops]) { geometry.dispose(); m.dispose(); } }
}
