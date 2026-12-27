/** The falling lip's pieces near a surfer, kept step by step beside the recorded water (`seaRecord.ts`), and offered again as the lip offers them (`PlungingLip.forEachContactNear`). */
import { closeSync, openSync, readFileSync, writeSync } from 'node:fs';
import { Vector3 } from 'three';
import type { LipContactParcel, LipParcelSource } from '../../../../src/physics/DetachedSurfer';

type Any = any;
/** Numbers a piece: the ids of its two parcels (the second 0: a lone one), both volumes, both places, places a step ago and velocities. */
const ROW = 22;

/** The pieces with an end within `reach` m of one of `near` now. */
export function lipNear(lip: Any, near: readonly Vector3[], reach: number): number[] {
  const rows: number[] = [], linked = new Set<number>();
  const close = (k: number) => near.some((p) => Math.hypot(lip.x[k] - p.x, lip.y[k] - p.y, lip.z[k] - p.z) < reach);
  const at = (k: number, x: Any, y: Any, z: Any) => [x[k], y[k], z[k]];
  const put = (a: number, b: number, ids: [number, number]) => rows.push(...ids, lip.volume[a], lip.volume[b], ...at(a, lip.x, lip.y, lip.z), ...at(b, lip.x, lip.y, lip.z), ...at(a, lip.px, lip.py, lip.pz), ...at(b, lip.px, lip.py, lip.pz), ...at(a, lip.vx, lip.vy, lip.vz), ...at(b, lip.vx, lip.vy, lip.vz));
  lip.forEachLink((a: number, b: number) => { if (lip.kind[a] === 1) return; linked.add(a); linked.add(b); if (close(a) || close(b)) put(a, b, [lip.id[a], lip.id[b]]); });
  for (let k = 0; k < lip.capacity; k += 1) if (lip.state[k] === 1 && !linked.has(k) && lip.kind[k] !== 1 && close(k)) put(k, k, [lip.id[k], -1]);
  return rows;
}

/** Offers a step's pieces; a body's push on them is thrown away. */
export class LipPieces implements LipParcelSource {
  rows: ArrayLike<number> = [];
  constructor(private readonly width: number) {}
  forEachContactNear(center: Vector3, reach: number, visit: (parcel: LipContactParcel) => void): void {
    const r = this.rows, a = new Vector3(), along = new Vector3(), pa = new Vector3(), pb = new Vector3();
    for (let o = 0; o + ROW <= r.length; o += ROW) {
      const c: Any = { position: new Vector3(), previousPosition: new Vector3(), velocity: new Vector3() };
      if (r[o + 1] === -1) {
        c.position.set(r[o + 4], r[o + 5], r[o + 6]);
        if (c.position.distanceTo(center) > reach) continue;
        c.id = r[o]; c.volume = r[o + 2]; c.radius = Math.cbrt((3 * c.volume) / (4 * Math.PI));
        c.previousPosition.set(r[o + 10], r[o + 11], r[o + 12]); c.velocity.set(r[o + 16], r[o + 17], r[o + 18]);
      } else {
        a.set(r[o + 4], r[o + 5], r[o + 6]); along.set(r[o + 7], r[o + 8], r[o + 9]).sub(a);
        const length = along.length(), t = length > 1e-9 ? Math.min(1, Math.max(0, pa.subVectors(center, a).dot(along) / (length * length))) : 0;
        c.position.copy(a).addScaledVector(along, t);
        if (c.position.distanceTo(center) > reach) continue;
        c.previousPosition.copy(pa.set(r[o + 10], r[o + 11], r[o + 12])).lerp(pb.set(r[o + 13], r[o + 14], r[o + 15]), t);
        c.velocity.set(r[o + 16] + (r[o + 19] - r[o + 16]) * t, r[o + 17] + (r[o + 20] - r[o + 17]) * t, r[o + 18] + (r[o + 21] - r[o + 18]) * t);
        c.volume = r[o + 2] * (1 - t) + r[o + 3] * t; c.radius = Math.max(0.05, c.volume / (2 * Math.max(0.05, length) * this.width));
        c.id = -(r[o] * 4194304 + r[o + 1]);
      }
      visit(c);
    }
  }
}

export class LipFile {
  private readonly fd: number;
  /** `on`: the file is there already and goes on. */
  constructor(path: string, on = false) { this.fd = openSync(path, on ? 'a' : 'w'); }
  frame(rows: number[]): void { writeSync(this.fd, new Uint8Array(new Float64Array([rows.length, ...rows]).buffer)); }
  close(): void { closeSync(this.fd); }
}
export const readLip = (path: string): Float64Array[] => {
  const b = readFileSync(path), all = new Float64Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)), frames: Float64Array[] = [];
  for (let o = 0; o < all.length; ) { const n = all[o]; frames.push(all.subarray(o + 1, o + 1 + n)); o += 1 + n; }
  return frames;
};
