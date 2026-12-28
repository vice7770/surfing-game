import { BufferAttribute, BufferGeometry, DoubleSide, DynamicDrawUsage, Mesh, MeshStandardMaterial, type Vector3 } from 'three';
import { SNAP_SHEET, SnapSheet, type SnapRow } from '../wave/snapSheet';

/** The most rows drawn: a step's each, and one at the board as it is drawn now. */
const ROWS = Math.ceil(SNAP_SHEET.keeps * 60) + 4, POINTS = SNAP_SHEET.columns + 1;

/** The joined sheet of a sharp turn (`SnapSheet`), laid anew each picture. Its shape only so far: plain white, closed. */
export class SnapSheetMesh {
  readonly mesh: Mesh<BufferGeometry, MeshStandardMaterial>;
  readonly sheet = new SnapSheet();
  private readonly positions = new Float32Array(ROWS * POINTS * 3);
  private readonly normals = new Float32Array(ROWS * POINTS * 3);
  private readonly indices = new Uint16Array(ROWS * SNAP_SHEET.columns * 6);

  constructor() {
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new BufferAttribute(this.positions, 3).setUsage(DynamicDrawUsage));
    geometry.setAttribute('normal', new BufferAttribute(this.normals, 3).setUsage(DynamicDrawUsage));
    geometry.setIndex(new BufferAttribute(this.indices, 1).setUsage(DynamicDrawUsage));
    geometry.setDrawRange(0, 0);
    this.mesh = new Mesh(geometry, new MeshStandardMaterial({ color: '#ffffff', roughness: 1, metalness: 0, side: DoubleSide }));
    this.mesh.frustumCulled = false;
  }

  /** `rows`, `count`: the splash's steps (`BoardSplash.pack`); `now`: the sea's time; `offset`: the drawn board over the snapshot's, m; the wind, m/s. */
  update(now: number, rows: ArrayLike<number>, count: number, offset: Readonly<Vector3>, windX = 0, windZ = 0): void {
    const { sheet, positions, indices, mesh: { geometry } } = this;
    sheet.push(rows, count);
    const drawn: SnapRow[] = sheet.rows.slice(-(ROWS - 1)), newest = drawn[drawn.length - 1];
    let n = 0;
    for (const row of drawn) { for (let j = 0; j < POINTS; j += 1) SnapSheet.place(row, j, now, positions, (n * POINTS + j) * 3, windX, windZ); n += 1; }
    // The edge as it is drawn now, while water still leaves it.
    if (newest && newest.pace > 0) {
      for (let j = 0; j < POINTS; j += 1) { const to = (n * POINTS + j) * 3; for (let k = 0; k < 3; k += 1) positions[to + k] = newest.at[j * 3 + k] + offset.getComponent(k); }
      drawn.push(newest);
      n += 1;
    }
    let i = 0;
    for (let r = 1; r < n; r += 1) {
      if (drawn[r].strip !== drawn[r - 1].strip) continue;
      for (let j = 0; j < SNAP_SHEET.columns; j += 1) {
        const a = (r - 1) * POINTS + j, b = a + POINTS;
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
  private light(rows: number, count: number): void {
    const { positions: p, normals: n, indices } = this, points = rows * POINTS * 3;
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
