/** Packs one wave's frames into the file that `src/dev/steepWave.ts` reads (`wave.ts` writes them). */
import { gzipSync } from 'node:zlib';
import { STEEP_HEAD, STEEP_LANES, STEEP_LANE_STRIDE, STEEP_SLOT_FLOATS } from '../../../../src/wave/steepMap';
import { WAVE } from '../../../../src/dev/steepWave';

/** One moment: its lanes, the window's first node, and at each node the height, mm, and the mean flow, mm/s, along the shore and toward it. */
export interface Frame { time: number; lanes: Float32Array; x: number; z: number; field: Int16Array }
export interface Bed { x: number; z: number; w: number; d: number; step: number }

export function pack(name: { swell: string; seed: number; every: number; reef?: 'gentle' }, all: Frame[], bed: Bed, still: number[]): Buffer {
  // From a second before a third of the shape stands to a second after the last of it.
  const share = (f: Frame): number => { let most = 0; for (let n = 0; n < STEEP_LANES; n += 1) most = Math.max(most, f.lanes[STEEP_HEAD + n * STEEP_LANE_STRIDE + 6]); return most; };
  const on = all.map((f) => share(f) > 0.33), from = Math.max(0, on.indexOf(true) - 10), run = all.slice(from, Math.min(all.length, on.lastIndexOf(true) + 11));
  const { w: W, d: D } = WAVE, values = 3 * W * D, unit = WAVE.unit;
  const low = new Uint8Array(run.length * values), high = new Uint8Array(run.length * values);
  let before = new Int16Array(values), at = 0;
  for (const f of run) {
    const now = f.field.map((v, i) => Math.round(v / unit[i % 3]));
    // Each number as what its neighbour seaward and the frame before don't tell.
    for (let c = 0; c < 3; c += 1) for (let i = c; i < values; i += 3, at += 1) {
      const up = i >= 3 * W ? now[i - 3 * W] - before[i - 3 * W] : 0, d = (now[i] - before[i] - up) & 0xffff;
      low[at] = d & 255; high[at] = d >> 8;
    }
    before = now;
  }
  const head = Buffer.from(JSON.stringify({ ...name, frames: run.length, from: run[0].time, floats: STEEP_SLOT_FLOATS, bed })), size = Buffer.alloc(4);
  size.writeUInt32LE(head.length);
  const bytes = (a: Int16Array | Int32Array | Float32Array) => Buffer.from(a.buffer, a.byteOffset, a.byteLength);
  return gzipSync(Buffer.concat([size, head, Buffer.alloc((4 - ((4 + head.length) % 4)) % 4), bytes(Int16Array.from(still)), ...run.map((f) => bytes(f.lanes)), ...run.map((f) => bytes(Int32Array.from([f.x, f.z]))), low, high]), { level: 9 });
}
