/**
 * The recorded sea of `seaRecord.ts` made small, for one surfer a file, and with the steep wall (`canyonFace=steep`): 32-bit numbers, and of the breaking strength
 * only what lies within the window, of the foam front's table the columns about it. So that nothing is lost by the 32 bits, the sea itself is rounded to them before anybody reads it in a step (`roundSea`): the surfers
 * who are recorded and those who go through the falls again then read the same water, to the bit.
 */
import { closeSync, openSync, readFileSync, readSync, writeFileSync, writeSync } from 'node:fs';
import { ROLLER_STRIDE } from '../../../../src/wave/rollerTable';
import { TUBE_STRIDE } from '../../../../src/wave/tubeTable';

type Any = any;
const MARGIN = 4;
/** The foam front's table is kept for the window's columns and this many beside them. */
const BESIDE = 12;
const dense = (sim: Any): Float64Array[] => [sim.solver.h, sim.solver.qx, sim.solver.qz];
const sparse = (sim: Any): { a: Float64Array; whole: boolean }[] => {
  const none = new Float64Array(0), strength = sim.breaking.strength;
  return [{ a: strength, whole: false }, { a: sim.feltBreaking === strength ? none : sim.feltBreaking, whole: false }, { a: sim.aeration.air, whole: false }, { a: sim.aeration.depth, whole: false }, { a: sim.aeration.turbulence, whole: false }, { a: sim.roller ? sim.roller.table : none, whole: true }];
};
export function roundSea(sim: Any): void { for (const a of [...dense(sim), ...sparse(sim).map((s) => s.a)]) for (let i = 0; i < a.length; i += 1) a[i] = Math.fround(a[i]); }

export interface Frame { t: number; c0: number; r0: number; w: number; n: number; at: number; k: number[]; tubes: number; steep?: [since: number, past: number] }
export interface Head { nx: number; nz: number; bytes: number; frames: Frame[] }

export class SeaWriter {
  readonly head: Head;
  private readonly fd: number;
  private buffer = new ArrayBuffer(1 << 20);
  constructor(private readonly sim: Any, readonly path: string, from?: Head) {
    this.fd = openSync(`${path}.bin`, from ? 'a' : 'w');
    this.head = { nx: sim.solver.nx, nz: sim.solver.nz, bytes: from?.bytes ?? 0, frames: from ? from.frames.slice() : [] };
  }
  frame(xLo: number, xHi: number, zLo: number, zHi: number): void {
    const { solver } = this.sim, { nx, nz, dx, xCenters, zCenters } = solver;
    const c0 = Math.max(0, Math.floor((xLo - xCenters[0]) / dx) - MARGIN), c1 = Math.min(nx - 1, Math.ceil((xHi - xCenters[0]) / dx) + MARGIN);
    let r0 = 0, r1 = nz - 1;
    while (r0 < nz - 1 && zCenters[r0 + 1] < zLo) r0 += 1;
    while (r1 > 0 && zCenters[r1 - 1] > zHi) r1 -= 1;
    r0 = Math.max(0, r0 - MARGIN); r1 = Math.min(nz - 1, r1 + MARGIN);
    const w = c1 - c0 + 1, n = r1 - r0 + 1, cells: number[][] = [];
    if (!(w > 2 * MARGIN && n > 2 * MARGIN)) throw new Error(`an empty window: ${w} x ${n}`);
    for (const { a, whole } of sparse(this.sim)) {
      const at: number[] = [];
      if (whole) { for (let i = 0; i < a.length; i += 1) if (a[i] !== 0) { const c = Math.floor(i / ROLLER_STRIDE) % nx; if (c >= c0 - BESIDE && c < c0 + w + BESIDE) at.push(i); } } else if (a.length > 0) for (let row = r0; row <= r1; row += 1) for (let i = row * nx + c0; i < row * nx + c0 + w; i += 1) if (a[i] !== 0) at.push(i);
      cells.push(at);
    }
    const { lip, steep } = this.sim, tubes = lip.tubeRows as number, wall = Boolean(steep && (steep.lanes.some((v: number) => v !== 0) || steep.before.some((v: number) => v !== 0) || steep.earlier.some((v: number) => v !== 0)));
    const bytes = 8 * tubes * TUBE_STRIDE + 4 * (3 * w * n + 2 * cells.reduce((s, c) => s + c.length, 0) + (wall ? 3 * steep.lanes.length : 0));
    if (this.buffer.byteLength < bytes) this.buffer = new ArrayBuffer(bytes * 2);
    new Float64Array(this.buffer, 0, tubes * TUBE_STRIDE).set((lip.tubes as Float64Array).subarray(0, tubes * TUBE_STRIDE));
    let o = 8 * tubes * TUBE_STRIDE;
    for (const a of dense(this.sim)) { const into = new Float32Array(this.buffer, o, w * n); for (let row = 0; row < n; row += 1) into.set(a.subarray((r0 + row) * nx + c0, (r0 + row) * nx + c0 + w), row * w); o += 4 * w * n; }
    sparse(this.sim).forEach(({ a }, k) => { const at = cells[k], values = new Float32Array(this.buffer, o, at.length), where = new Uint32Array(this.buffer, o + 4 * at.length, at.length); at.forEach((i, j) => { values[j] = a[i]; where[j] = i; }); o += 8 * at.length; });
    if (wall) for (const lanes of [steep.lanes, steep.before, steep.earlier]) { new Float32Array(this.buffer, o, lanes.length).set(lanes); o += 4 * lanes.length; }
    this.head.frames.push({ t: solver.time, c0, r0, w, n, at: this.head.bytes, k: cells.map((c) => c.length), tubes, ...(wall ? { steep: [steep.since, steep.past] as [number, number] } : {}) });
    for (let from = 0; from < bytes; ) from += writeSync(this.fd, new Uint8Array(this.buffer, from, bytes - from));
    this.head.bytes += bytes;
  }
  close(keep: boolean): void { closeSync(this.fd); if (keep) writeFileSync(`${this.path}.json`, JSON.stringify(this.head)); }
}

export class SeaReader {
  readonly head: Head;
  private readonly fd: number;
  private readonly last: (Uint32Array | undefined)[] = [];
  private box = [Number.NaN, Number.NaN, Number.NaN, Number.NaN];
  constructor(private readonly sim: Any, path: string) {
    this.head = JSON.parse(readFileSync(`${path}.json`, 'utf8')); this.fd = openSync(`${path}.bin`, 'r');
    const { solver } = sim, [h, qx, qz] = dense(sim);
    if (this.head.nx !== solver.nx || this.head.nz !== solver.nz) throw new Error('another grid');
    for (let i = 0; i < h.length; i += 1) h[i] = Math.max(0, solver.restLevel - solver.bed[i]);
    qx.fill(0); qz.fill(0); for (const { a } of sparse(sim)) a.fill(0);
    sim.lip.tubeRows = 0;
  }
  apply(i: number): void {
    const f = this.head.frames[i], { sim } = this, { solver, lip, steep } = sim, { nx, xCenters, zCenters } = solver, end = i + 1 < this.head.frames.length ? this.head.frames[i + 1].at : this.head.bytes;
    const buffer = new ArrayBuffer(end - f.at);
    for (let got = 0; got < buffer.byteLength; ) { const n = readSync(this.fd, new Uint8Array(buffer, got), 0, buffer.byteLength - got, f.at + got); if (!(n > 0)) throw new Error('the file ends early'); got += n; }
    if (lip.tubes.length < f.tubes * TUBE_STRIDE) lip.tubes = new Float64Array(f.tubes * TUBE_STRIDE * 2);
    lip.tubes.set(new Float64Array(buffer, 0, f.tubes * TUBE_STRIDE)); lip.tubeRows = f.tubes;
    let o = 8 * f.tubes * TUBE_STRIDE;
    for (const a of dense(sim)) { const from = new Float32Array(buffer, o, f.w * f.n); for (let row = 0; row < f.n; row += 1) a.set(from.subarray(row * f.w, (row + 1) * f.w), (f.r0 + row) * nx + f.c0); o += 4 * f.w * f.n; }
    sparse(sim).forEach(({ a }, k) => { const old = this.last[k]; if (old) for (const j of old) a[j] = 0; const values = new Float32Array(buffer, o, f.k[k]), where = new Uint32Array(buffer, o + 4 * f.k[k], f.k[k]); where.forEach((c, j) => { a[c] = values[j]; }); this.last[k] = where; o += 8 * f.k[k]; });
    if (steep) {
      if (steep.earlier === steep.before || !steep.ownEarlier) steep.earlier = steep.ownEarlier = new Float32Array(steep.lanes.length);
      for (const lanes of [steep.lanes, steep.before, steep.earlier]) { if (f.steep) { lanes.set(new Float32Array(buffer, o, lanes.length)); o += 4 * lanes.length; } else lanes.fill(0); }
      [steep.since, steep.past] = f.steep ?? [0, 0]; steep.steps += 1;
    }
    solver.time = f.t;
    this.box = [f.c0 === 0 ? -Infinity : xCenters[f.c0 + MARGIN], f.c0 + f.w === nx ? Infinity : xCenters[f.c0 + f.w - 1 - MARGIN], f.r0 === 0 ? -Infinity : zCenters[f.r0 + MARGIN], f.r0 + f.n === solver.nz ? Infinity : zCenters[f.r0 + f.n - 1 - MARGIN]];
  }
  inside(x: number, z: number): boolean { const [a, b, c, d] = this.box; return x >= a && x <= b && z >= c && z <= d; }
  close(): void { closeSync(this.fd); }
}
