/** A sea written by `record.ts`, as the steep wall's follower reads one: the drawn water's nodes and the cells that are white. */
import { openSync, closeSync, readFileSync, readSync } from 'node:fs';
import type { SteepSea } from '../../../../src/wave/SteepFaceTracker';

export class RecordedSea implements SteepSea {
  readonly head: any;
  readonly nodeZ: number;
  readonly count: number;
  time = 0;
  /** The lanes the game's own wall had at this step. */
  readonly lanes: Float32Array;
  private readonly fd: number;
  private readonly bytes: Buffer;
  private readonly height: Int16Array;
  readonly white: Uint8Array;

  constructor(readonly path: string) {
    this.head = JSON.parse(readFileSync(`${path}.json`, 'utf8'));
    const { w, d, cols, rowZ, z0, bytes, lanesAt } = this.head;
    this.nodeZ = z0;
    this.count = this.head.times.length;
    this.fd = openSync(`${path}.bin`, 'r');
    this.bytes = Buffer.alloc(bytes);
    this.height = new Int16Array(this.bytes.buffer, this.bytes.byteOffset, w * d);
    this.white = new Uint8Array(this.bytes.buffer, this.bytes.byteOffset + w * d * 2, cols * rowZ.length);
    this.lanes = new Float32Array(this.bytes.buffer, this.bytes.byteOffset + lanesAt, (bytes - lanesAt) / 4);
  }

  load(step: number): void { readSync(this.fd, this.bytes, 0, this.bytes.length, step * this.bytes.length); this.time = this.head.times[step]; }
  close(): void { closeSync(this.fd); }

  at(i: number, k: number): number {
    const { w, d } = this.head;
    return this.height[Math.min(d - 1, Math.max(0, k)) * w + Math.min(w - 1, Math.max(0, i))] * 1e-4;
  }
  /** The drawn water on the column of nodes at x (whole metres), the cubic through them. */
  on(x: number, z: number): number {
    const i = x - this.head.x0, g = z - this.head.z0, k = Math.floor(g), t = g - k, a = this.at(i, k - 1), b = this.at(i, k), c = this.at(i, k + 1), e = this.at(i, k + 2);
    return b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - e + t * (3 * (b - c) + e - a)));
  }
  column(x: number, z: number, into: Float64Array): void {
    const s = x - this.head.x0, i = Math.floor(s), t = s - i, k = Math.round(z - this.head.z0);
    for (let n = 0; n < into.length; n += 1) into[n] = t === 0 ? this.at(i, k + n) : this.at(i, k + n) * (1 - t) + this.at(i + 1, k + n) * t;
  }
  stillDepthAt(x: number, z: number): number {
    const { x0, z0, w, d, still } = this.head;
    const gx = Math.min(w - 1.001, Math.max(0, x - x0)), gz = Math.min(d - 1.001, Math.max(0, z - z0)), i = Math.floor(gx), k = Math.floor(gz), tx = gx - i, tz = gz - k;
    return (still[k * w + i] * (1 - tx) + still[k * w + i + 1] * tx) * (1 - tz) + (still[(k + 1) * w + i] * (1 - tx) + still[(k + 1) * w + i + 1] * tx) * tz;
  }
  /** Whether the water at (x, z) breaks. */
  whiteAt(x: number, z: number): boolean {
    const { cols, rowZ, cx0, dx } = this.head, c = Math.round((x - cx0) / dx);
    if (c < 0 || c >= cols) return false;
    let r = 0, end = rowZ.length - 1;
    while (r < end) { const m = (r + end) >> 1; if (rowZ[m] < z) r = m + 1; else end = m; }
    return this.white[r * cols + c] > 37.5;
  }
  whites(visit: (x: number, z: number) => void, from = -Infinity, to = Infinity): void {
    const { cols, rowZ, cx0, dx } = this.head;
    for (let c = 0; c < cols; c += 1) {
      const x = cx0 + c * dx;
      if (x < from || x > to) continue;
      let last = -Infinity;
      for (let r = 0; r < rowZ.length; r += 1) {
        if (!(rowZ[r] <= -48)) break;
        if (!(this.white[r * cols + c] > 37.5) || !(this.stillDepthAt(x, rowZ[r]) > 0.5)) continue;
        if (rowZ[r] - last >= 8) visit(x, rowZ[r]);
        last = rowZ[r];
      }
    }
  }
}
