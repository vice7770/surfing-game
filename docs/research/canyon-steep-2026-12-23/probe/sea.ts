/** A sea written by `record.ts`, as the tracker reads one: the drawn water's nodes and the cells that are white. */
import { closeSync, openSync, readFileSync, readSync } from 'node:fs';
import type { SteepSea } from '../../../../src/wave/SteepFaceTracker';

export class RecordedSea implements SteepSea {
  readonly head: any;
  readonly nodeZ: number;
  readonly count: number;
  time = 0;
  private readonly fd: number;
  private readonly bytes: Buffer;
  private readonly height: Int16Array;
  private readonly white: Uint8Array;

  constructor(readonly path: string) {
    this.head = JSON.parse(readFileSync(`${path}.json`, 'utf8'));
    const { w, d, cols, rowZ, z0 } = this.head;
    this.nodeZ = z0;
    this.count = this.head.steps.length;
    this.fd = openSync(`${path}.bin`, 'r');
    this.bytes = Buffer.alloc(w * d * 2 + cols * rowZ.length);
    this.height = new Int16Array(this.bytes.buffer, this.bytes.byteOffset, w * d);
    this.white = new Uint8Array(this.bytes.buffer, this.bytes.byteOffset + w * d * 2, cols * rowZ.length);
  }

  load(step: number): void {
    readSync(this.fd, this.bytes, 0, this.bytes.length, step * this.bytes.length);
    this.time = this.head.steps[step][0];
  }

  close(): void { closeSync(this.fd); }

  /** The foam front's waves at the loaded step: id, group, way, its leading end x. */
  fronts(step: number): [number, number, number, number][] { return this.head.steps[step][1]; }

  private at(i: number, k: number): number {
    const { w, d } = this.head;
    return this.height[Math.min(d - 1, Math.max(0, k)) * w + Math.min(w - 1, Math.max(0, i))] * 1e-4;
  }

  column(x: number, z: number, into: Float64Array): void {
    const s = x - this.head.x0, i = Math.floor(s), t = s - i, k = Math.round(z - this.head.z0);
    for (let n = 0; n < into.length; n += 1) into[n] = t === 0 ? this.at(i, k + n) : this.at(i, k + n) * (1 - t) + this.at(i + 1, k + n) * t;
  }

  /** The drawn water at any place: the Catmull-Rom surface over its nodes, as the page's. */
  eta(x: number, z: number): number {
    const gx = x - this.head.x0, gz = z - this.head.z0, i = Math.floor(gx), k = Math.floor(gz);
    const a = cubic(gx - i), b = cubic(gz - k);
    let v = 0;
    for (let n = 0; n < 4; n += 1) for (let m = 0; m < 4; m += 1) v += b[n] * a[m] * this.at(i - 1 + m, k - 1 + n);
    return v;
  }

  stillDepthAt(x: number, z: number): number {
    const { x0, z0, w, d, still } = this.head;
    const gx = Math.min(w - 1.001, Math.max(0, x - x0)), gz = Math.min(d - 1.001, Math.max(0, z - z0)), i = Math.floor(gx), k = Math.floor(gz), tx = gx - i, tz = gz - k;
    return (still[k * w + i] * (1 - tx) + still[k * w + i + 1] * tx) * (1 - tz) + (still[(k + 1) * w + i] * (1 - tx) + still[(k + 1) * w + i + 1] * tx) * tz;
  }

  whites(visit: (x: number, z: number) => void): void {
    const { cols, rowZ, cx0, dx } = this.head;
    for (let c = 0; c < cols; c += 1) {
      const x = cx0 + c * dx;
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

const cubic = (t: number) => { const t2 = t * t, t3 = t2 * t; return [(-t3 + 2 * t2 - t) / 2, (3 * t3 - 5 * t2 + 2) / 2, (-3 * t3 + 4 * t2 + t) / 2, (t3 - t2) / 2]; };
