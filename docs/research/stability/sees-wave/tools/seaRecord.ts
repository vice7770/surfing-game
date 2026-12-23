/**
 * The recorded sea (recorded-sea/README.md): one wave's water, every step, kept in a file and put back.
 *
 * Why: on the Canyon the sea is almost all of a bench's time (about 750 s for 13 waves; a rider about 10 s), and the riders
 * never push it. So a wave recorded once can be ridden again by any number of riders without stepping the sea.
 *
 * What is kept is what `PhysicalSurfWater` and the probe read, and nothing is rounded (64-bit values):
 *  - in a window that follows the riders: the depth `h` and the discharges `qx`, `qz` (dense); the felt breaking, the plume's
 *    air and depth and the turbulence (only the cells that are not 0);
 *  - over the whole grid: the solver's breaking strength (the probe's climb drive looks 80 m along the crest for it) and the
 *    foam rollers' table (only the values that are not 0);
 *  - the lip's tubes and the solver's clock;
 *  - with the steep wave (`?canyonPocket=on`), its lanes now and one step ago and the step's length (`PocketMap`: where each
 *    piece of water is moved to across shore). Without it nothing more is kept, and the file is the same as before.
 * The bed, the grid and the materials come from the same config. `SeaReplay` writes the values into a sea built the same way
 * but never stepped, so the game's own sampling code runs on them unchanged.
 *
 * A read outside the window would find old water. `SeaReplay.inside` says whether a point and the samples around it are in
 * the window; the probe checks every read and throws a ride out that leaves it.
 */
import { closeSync, mkdirSync, openSync, readFileSync, readSync, readdirSync, rmSync, writeFileSync, writeSync } from 'node:fs';
import type { SurfZoneSimulation } from '../../../../../src/wave/SurfZoneSimulation';
import { TUBE_STRIDE } from '../../../../../src/wave/tubeTable';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;

/** One step: the solver's clock, the window (first column and row, width, rows), the file offset, the sparse counts, the tubes. */
export interface FrameHead { t: number; c0: number; r0: number; w: number; n: number; at: number; k: number[]; tubes: number; pocket?: true }
export interface WaveHead {
  version: 1; seed: number; wave: number; placed: number; startX: number; startZ: number; nx: number; nz: number;
  /** Seconds after the placement at which the recording's riders stood. */
  stand: number; bytes: number; frames: FrameHead[];
}

/** Cells a sample may read beyond its point: the surface's 4 x 4 nodes, the bed's slope, the rise's differences. */
const MARGIN = 4;

const denseOf = (sim: SurfZoneSimulation): Float64Array[] => {
  const s = sim.solver as Any;
  return [s.h, s.qx, s.qz];
};
/** The fields that are mostly 0, and whether the whole array is kept or only the window's cells. */
const sparseOf = (sim: SurfZoneSimulation): { a: Float64Array; whole: boolean }[] => {
  const s = sim as Any;
  const felt = s.feltBreaking as Float64Array;
  const strength = s.breaking.strength as Float64Array;
  return [
    { a: strength, whole: true },
    { a: felt === strength ? new Float64Array(0) : felt, whole: false },
    { a: s.aeration.air, whole: false }, { a: s.aeration.depth, whole: false }, { a: s.aeration.turbulence, whole: false },
    { a: s.roller ? s.roller.table : new Float64Array(0), whole: true },
  ];
};

/** The steep wave's lanes now and one step ago, or none. */
const pocketOf = (sim: SurfZoneSimulation): { lanes: Float32Array; before: Float32Array; dt: number } | undefined => (sim as Any).pocket;

export class SeaRecorder {
  private readonly fd: number;
  private readonly head: WaveHead;
  private buffer = new ArrayBuffer(8 * 1024 * 1024);

  constructor(private readonly sim: SurfZoneSimulation, private readonly dir: string, head: Omit<WaveHead, 'version' | 'nx' | 'nz' | 'stand' | 'bytes' | 'frames'>) {
    mkdirSync(dir, { recursive: true });
    const { nx, nz } = sim.solver;
    this.head = { version: 1, ...head, nx, nz, stand: Number.NaN, bytes: 0, frames: [] };
    this.fd = openSync(`${dir}/w${head.wave}.bin`, 'w');
  }

  get frames(): number {
    return this.head.frames.length;
  }

  /** Keep this step's water, the window covering x from `xLo` to `xHi` and z from `zLo` to `zHi`, m. */
  frame(xLo: number, xHi: number, zLo: number, zHi: number): void {
    const { solver } = this.sim;
    const { nx, nz, dx, xCenters, zCenters } = solver;
    const c0 = Math.max(0, Math.floor((xLo - xCenters[0]) / dx) - MARGIN);
    const c1 = Math.min(nx - 1, Math.ceil((xHi - xCenters[0]) / dx) + MARGIN);
    let r0 = 0;
    while (r0 < nz - 1 && zCenters[r0 + 1] < zLo) r0 += 1;
    let r1 = nz - 1;
    while (r1 > 0 && zCenters[r1 - 1] > zHi) r1 -= 1;
    r0 = Math.max(0, r0 - MARGIN);
    r1 = Math.min(nz - 1, r1 + MARGIN);
    const w = c1 - c0 + 1, n = r1 - r0 + 1;
    if (!(w > 2 * MARGIN && n > 2 * MARGIN)) throw new Error(`an empty window: ${w} x ${n}`);
    const dense = denseOf(this.sim);
    const sparse = sparseOf(this.sim);
    const counts = sparse.map(({ a, whole }) => {
      let count = 0;
      if (whole) { for (let i = 0; i < a.length; i += 1) if (a[i] !== 0) count += 1; } else if (a.length > 0) {
        for (let row = r0; row <= r1; row += 1) for (let i = row * nx + c0; i < row * nx + c0 + w; i += 1) if (a[i] !== 0) count += 1;
      }
      return count;
    });
    const lip = this.sim.lip as Any;
    const tubes = lip.tubeRows as number;
    const pocket = pocketOf(this.sim);
    const bytes = 8 * (3 * w * n + counts.reduce((s, c) => s + c + Math.ceil(c / 2), 0) + tubes * TUBE_STRIDE + (pocket ? pocket.lanes.length + 1 : 0));
    if (this.buffer.byteLength < bytes) this.buffer = new ArrayBuffer(Math.ceil(bytes * 1.5 / 8) * 8);
    let o = 0;
    for (const a of dense) {
      const into = new Float64Array(this.buffer, o, w * n);
      for (let row = 0; row < n; row += 1) into.set(a.subarray((r0 + row) * nx + c0, (r0 + row) * nx + c0 + w), row * w);
      o += 8 * w * n;
    }
    sparse.forEach(({ a, whole }, k) => {
      const count = counts[k];
      const values = new Float64Array(this.buffer, o, count);
      o += 8 * count;
      const cells = new Uint32Array(this.buffer, o, count);
      o += 8 * Math.ceil(count / 2);
      let j = 0;
      if (whole) { for (let i = 0; i < a.length; i += 1) if (a[i] !== 0) { values[j] = a[i]; cells[j] = i; j += 1; } } else if (a.length > 0) {
        for (let row = r0; row <= r1; row += 1) for (let i = row * nx + c0; i < row * nx + c0 + w; i += 1) if (a[i] !== 0) { values[j] = a[i]; cells[j] = i; j += 1; }
      }
    });
    new Float64Array(this.buffer, o, tubes * TUBE_STRIDE).set((lip.tubes as Float64Array).subarray(0, tubes * TUBE_STRIDE));
    o += 8 * tubes * TUBE_STRIDE;
    if (pocket) {
      // Two sets of 32-bit lanes fill as many 64-bit places as one set has lanes; then the step's length.
      const lanes = new Float32Array(this.buffer, o, 2 * pocket.lanes.length);
      lanes.set(pocket.lanes);
      lanes.set(pocket.before, pocket.lanes.length);
      new Float64Array(this.buffer, o + 8 * pocket.lanes.length, 1)[0] = pocket.dt;
    }
    this.head.frames.push({ t: solver.time, c0, r0, w, n, at: this.head.bytes, k: counts, tubes, ...(pocket ? { pocket: true as const } : {}) });
    let left = bytes, from = 0;
    while (left > 0) {
      const wrote = writeSync(this.fd, new Uint8Array(this.buffer, from, left));
      from += wrote;
      left -= wrote;
    }
    this.head.bytes += bytes;
  }

  /** Close the file: kept with its head if a rider stood at `stand` s after the placement, else removed. */
  close(stand: number | undefined): boolean {
    closeSync(this.fd);
    const path = `${this.dir}/w${this.head.wave}`;
    if (stand === undefined) { rmSync(`${path}.bin`); return false; }
    this.head.stand = stand;
    writeFileSync(`${path}.json`, JSON.stringify(this.head));
    return true;
  }
}

/** The recorded waves in a folder, by number. */
export const recordedWaves = (dir: string): number[] => readdirSync(dir).map((f) => /^w(\d+)\.json$/.exec(f)).filter((m) => m !== null).map((m) => Number(m![1])).sort((a, b) => a - b);

export class SeaReplay {
  readonly head: WaveHead;
  private readonly fd: number;
  private buffer = new ArrayBuffer(8 * 1024 * 1024);
  private readonly last: (Uint32Array | undefined)[] = [];
  private xLo = Number.NaN;
  private xHi = Number.NaN;
  private zLo = Number.NaN;
  private zHi = Number.NaN;

  /** `sim` is a sea of the same config, built but never stepped; everything the recording does not hold is set to still water. */
  constructor(private readonly sim: SurfZoneSimulation, dir: string, wave: number) {
    this.head = JSON.parse(readFileSync(`${dir}/w${wave}.json`, 'utf8')) as WaveHead;
    const { solver } = sim;
    if (this.head.nx !== solver.nx || this.head.nz !== solver.nz) throw new Error(`another grid: ${this.head.nx} x ${this.head.nz}, not ${solver.nx} x ${solver.nz}`);
    this.fd = openSync(`${dir}/w${wave}.bin`, 'r');
    const [h, qx, qz] = denseOf(sim);
    for (let i = 0; i < h.length; i += 1) h[i] = Math.max(0, solver.restLevel - solver.bed[i]);
    qx.fill(0);
    qz.fill(0);
    for (const { a } of sparseOf(sim)) a.fill(0);
    (sim.lip as Any).tubeRows = 0;
  }

  /** Put step `i`'s water back. */
  apply(i: number): void {
    const f = this.head.frames[i];
    const { solver } = this.sim;
    const { nx, xCenters, zCenters } = solver;
    const end = i + 1 < this.head.frames.length ? this.head.frames[i + 1].at : this.head.bytes;
    const bytes = end - f.at;
    if (this.buffer.byteLength < bytes) this.buffer = new ArrayBuffer(Math.ceil(bytes * 1.5 / 8) * 8);
    let got = 0;
    while (got < bytes) {
      const read = readSync(this.fd, new Uint8Array(this.buffer, got, bytes - got), 0, bytes - got, f.at + got);
      if (!(read > 0)) throw new Error(`wave ${this.head.wave}, step ${i}: the file ends early`);
      got += read;
    }
    let o = 0;
    for (const a of denseOf(this.sim)) {
      const from = new Float64Array(this.buffer, o, f.w * f.n);
      for (let row = 0; row < f.n; row += 1) a.set(from.subarray(row * f.w, (row + 1) * f.w), (f.r0 + row) * nx + f.c0);
      o += 8 * f.w * f.n;
    }
    sparseOf(this.sim).forEach(({ a }, k) => {
      const old = this.last[k];
      if (old) for (let j = 0; j < old.length; j += 1) a[old[j]] = 0;
      const count = f.k[k];
      const values = new Float64Array(this.buffer, o, count);
      o += 8 * count;
      const cells = new Uint32Array(this.buffer, o, count);
      o += 8 * Math.ceil(count / 2);
      for (let j = 0; j < count; j += 1) a[cells[j]] = values[j];
      this.last[k] = cells.slice();
    });
    const lip = this.sim.lip as Any;
    if ((lip.tubes as Float64Array).length < f.tubes * TUBE_STRIDE) lip.tubes = new Float64Array(f.tubes * TUBE_STRIDE * 2);
    (lip.tubes as Float64Array).set(new Float64Array(this.buffer, o, f.tubes * TUBE_STRIDE));
    lip.tubeRows = f.tubes;
    o += 8 * f.tubes * TUBE_STRIDE;
    const pocket = pocketOf(this.sim);
    if ((pocket !== undefined) !== (f.pocket === true)) throw new Error(`wave ${this.head.wave}: recorded ${f.pocket ? 'with' : 'without'} the steep wave, ridden ${pocket ? 'with' : 'without'} it`);
    if (pocket) {
      const lanes = new Float32Array(this.buffer, o, 2 * pocket.lanes.length);
      pocket.lanes.set(lanes.subarray(0, pocket.lanes.length));
      pocket.before.set(lanes.subarray(pocket.lanes.length));
      pocket.dt = new Float64Array(this.buffer, o + 8 * pocket.lanes.length, 1)[0];
    }
    (solver as Any).time = f.t;
    this.xLo = f.c0 === 0 ? -Infinity : xCenters[f.c0 + MARGIN];
    this.xHi = f.c0 + f.w === nx ? Infinity : xCenters[f.c0 + f.w - 1 - MARGIN];
    this.zLo = f.r0 === 0 ? -Infinity : zCenters[f.r0 + MARGIN];
    this.zHi = f.r0 + f.n === solver.nz ? Infinity : zCenters[f.r0 + f.n - 1 - MARGIN];
  }

  /** Whether everything a sample at (x, z) reads is in this step's window. */
  inside(x: number, z: number): boolean {
    if (!(x >= this.xLo && x <= this.xHi && z >= this.zLo && z <= this.zHi)) return false;
    // The steep wave: the water here is the sea's own from `source` across shore, now and one step ago.
    const pocket = (this.sim as Any).pocket;
    if (!pocket?.live) return true;
    const now = pocket.map.sourceZ(x, z), then = pocket.sourceBefore(x, z);
    return Math.min(now, then) - 1 >= this.zLo && Math.max(now, then) + 1 <= this.zHi;
  }

  close(): void {
    closeSync(this.fd);
  }
}
