import { BufferAttribute, BufferGeometry, DoubleSide, DynamicDrawUsage, Mesh, MeshStandardMaterial, type Vector3 } from 'three';
import { SNAP_SHEET, SnapSheet, type SnapColumn } from '../wave/snapSheet';

/** The most columns drawn: a step's each, and one at the board as it is drawn now. */
const COLUMNS = Math.ceil(SNAP_SHEET.keeps * 60) + 4, POINTS = SNAP_SHEET.points + 1;

/** The wall of water of a turn (`SnapSheet`), laid anew each picture. Its shape only so far: plain white, closed. */
export class SnapSheetMesh {
  readonly mesh: Mesh<BufferGeometry, MeshStandardMaterial>;
  readonly sheet = new SnapSheet();
  private readonly positions = new Float32Array(COLUMNS * POINTS * 3);
  private readonly normals = new Float32Array(COLUMNS * POINTS * 3);
  private readonly indices = new Uint16Array(COLUMNS * SNAP_SHEET.points * 6);
  /** Whether a column still stands over the water. */
  private readonly stands = new Uint8Array(COLUMNS);

  constructor() {
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new BufferAttribute(this.positions, 3).setUsage(DynamicDrawUsage));
    geometry.setAttribute('normal', new BufferAttribute(this.normals, 3).setUsage(DynamicDrawUsage));
    geometry.setIndex(new BufferAttribute(this.indices, 1).setUsage(DynamicDrawUsage));
    geometry.setDrawRange(0, 0);
    this.mesh = new Mesh(geometry, new MeshStandardMaterial({ color: '#ffffff', roughness: 1, metalness: 0, side: DoubleSide }));
    this.mesh.frustumCulled = false;
  }

  /** `rows`, `count`: the splash's steps (`BoardSplash.pack`); `now`: the sea's time; `offset`: the drawn board over the snapshot's, m; `sea`: the water's height, m; the wind, m/s. */
  update(now: number, rows: ArrayLike<number>, count: number, offset: Readonly<Vector3>, sea: (x: number, z: number) => number, windX = 0, windZ = 0): void {
    const { sheet, positions, indices, stands, mesh: { geometry } } = this;
    sheet.push(rows, count);
    const drawn: SnapColumn[] = sheet.columns.slice(-(COLUMNS - 1)), newest = drawn[drawn.length - 1];
    let n = 0;
    for (const column of drawn) {
      const lowest = SnapSheet.lowest(column, now, sea, windX, windZ), from = n * POINTS * 3;
      stands[n] = lowest < 0 ? 0 : 1;
      if (lowest >= 0) {
        for (let j = 0; j < POINTS; j += 1) SnapSheet.place(column, lowest + ((1 - lowest) * j) / SNAP_SHEET.points, now, positions, from + j * 3, windX, windZ);
        // Where the water falls away under it, the foot goes down with it.
        positions[from + 1] = Math.min(positions[from + 1], sea(positions[from], positions[from + 2]) - SNAP_SHEET.sinks);
      }
      n += 1;
    }
    // The fin as it is drawn now, while water still leaves it.
    if (newest && newest.pace > 0) {
      for (let j = 0; j < POINTS; j += 1) for (let k = 0; k < 3; k += 1) positions[(n * POINTS + j) * 3 + k] = newest.at[k] + offset.getComponent(k) - (k === 1 && j === 0 ? SNAP_SHEET.sinks : 0);
      stands[n] = 1;
      drawn.push(newest);
      n += 1;
    }
    let i = 0;
    for (let c = 1; c < n; c += 1) {
      if (!stands[c] || !stands[c - 1] || drawn[c].strip !== drawn[c - 1].strip) continue;
      for (let j = 0; j < SNAP_SHEET.points; j += 1) {
        const a = (c - 1) * POINTS + j, b = a + POINTS;
        indices[i] = a; indices[i + 1] = b; indices[i + 2] = a + 1; indices[i + 3] = a + 1; indices[i + 4] = b; indices[i + 5] = b + 1;
        i += 6;
      }
    }
    geometry.setDrawRange(0, i);
    this.mesh.visible = i > 0;
    if (!i) return;
    this.light(n, i);
    for (const attribute of [geometry.getAttribute('position'), geometry.getAttribute('normal'), geometry.index!] as BufferAttribute[]) attribute.needsUpdate = true;
  }

  /** Each point's normal from the triangles it stands in. */
  private light(columns: number, count: number): void {
    const { positions: p, normals: n, indices } = this, points = columns * POINTS * 3;
    n.fill(0, 0, points);
    for (let i = 0; i < count; i += 3) {
      const a = indices[i] * 3, b = indices[i + 1] * 3, c = indices[i + 2] * 3;
      const ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2], vx = p[c] - p[a], vy = p[c + 1] - p[a + 1], vz = p[c + 2] - p[a + 2];
      const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx;
      for (const o of [a, b, c]) { n[o] += x; n[o + 1] += y; n[o + 2] += z; }
    }
    for (let o = 0; o < points; o += 3) { const long = Math.hypot(n[o], n[o + 1], n[o + 2]) || 1; n[o] /= long; n[o + 1] /= long; n[o + 2] /= long; }
  }

  dispose(): void { this.mesh.geometry.dispose(); this.mesh.material.dispose(); }
}
