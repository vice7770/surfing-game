/**
 * Keeps a wave of the Canyon's sea with its steep wall, every step and every digit, and gives it back to ride on without the sea (order 24). The recorder of `claude/recorded-sea` (`seaRecord.ts`) with the steep wall's lanes in
 * place of the old pocket's: what `PhysicalSurfWater` reads is kept, nothing is rounded. A step of the Canyon's sea takes about 0.16 s, one from the file a thousandth.
 *  - in a window that goes with the wave: the depth and the two discharges (dense), the felt breaking, the white water's air, depth and turbulence (only what isn't 0);
 *  - over the whole grid: the breaking strength and the foam rollers' table (only what isn't 0); the lip's tubes; the clock;
 *  - the wall's lanes now, one step ago and a fifth of a second ago, and how long ago that is (`SteepFaceTracker`).
 * `KeptSea.apply(i)` writes a step into a sea of the same config that was never stepped, so that the game's own water code runs on it unchanged. `KeptWave` is that water as a wave of the bench (`FaceRide`).
 * A sea that a surfer pushes is kept as the water's step leaves it, BEFORE that tick's push (`before`): the one who rides it then pushes it as in the game, tick by tick, on top of what the first one's earlier pushes left.
 */
import { closeSync, openSync, readFileSync, readSync, writeFileSync, writeSync } from 'node:fs';
import { PhysicalSurfWater, STEEP_CELL } from '../../../../src/physics/PhysicalSurfWater';
import type { RecordedWave } from '../../../../src/dev/recordedWall';
import type { WaterSample } from '../../../../src/physics/SurfWater';
import type { SurfZoneSimulation } from '../../../../src/wave/SurfZoneSimulation';
import { STEEP_FLOATS, STEEP_SLOTS, STEEP_SLOT_FLOATS, emptyLane, steepFoot } from '../../../../src/wave/steepMap';
import { TUBE_STRIDE } from '../../../../src/wave/tubeTable';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
export interface Frame { t: number; c0: number; r0: number; w: number; n: number; at: number; k: number[]; tubes: number; since: number; past: number }
export interface Kept { version: 2; name: string; swell: string; seed: number; nx: number; nz: number; bytes: number; frames: Frame[]; before?: boolean }
/** Cells a sample may read beyond its point. */
const MARGIN = 4;

const dense = (sim: SurfZoneSimulation): Float64Array[] => { const s = sim.solver as Any; return [s.h, s.qx, s.qz]; };
const sparse = (sim: SurfZoneSimulation): { a: Float64Array; whole: boolean }[] => {
  const s = sim as Any, felt = s.feltBreaking as Float64Array, strength = s.breaking.strength as Float64Array;
  return [{ a: strength, whole: true }, { a: felt === strength ? new Float64Array(0) : felt, whole: false }, { a: s.aeration.air, whole: false }, { a: s.aeration.depth, whole: false }, { a: s.aeration.turbulence, whole: false }, { a: s.roller ? s.roller.table : new Float64Array(0), whole: true }];
};

/** Writes one wave's window, step by step. */
export class Keeper {
  private readonly fd: number;
  readonly head: Kept;
  private buffer = new ArrayBuffer(4 * 1024 * 1024);
  constructor(private readonly sim: SurfZoneSimulation, private readonly path: string, name: string, swell: string, seed: number, before = false) {
    const { nx, nz } = sim.solver; this.head = { version: 2, name, swell, seed, nx, nz, bytes: 0, frames: [], ...(before ? { before } : {}) }; this.fd = openSync(`${path}.sea`, 'w');
  }
  frame(xLo: number, xHi: number, zLo: number, zHi: number): void {
    const { solver } = this.sim, { nx, nz, dx, xCenters, zCenters } = solver, steep = this.sim.steep!;
    const c0 = Math.max(0, Math.floor((xLo - xCenters[0]) / dx) - MARGIN), c1 = Math.min(nx - 1, Math.ceil((xHi - xCenters[0]) / dx) + MARGIN);
    let r0 = 0, r1 = nz - 1; while (r0 < nz - 1 && zCenters[r0 + 1] < zLo) r0 += 1; while (r1 > 0 && zCenters[r1 - 1] > zHi) r1 -= 1; r0 = Math.max(0, r0 - MARGIN); r1 = Math.min(nz - 1, r1 + MARGIN);
    const w = c1 - c0 + 1, n = r1 - r0 + 1; if (!(w > 2 * MARGIN && n > 2 * MARGIN)) throw new Error(`an empty window: ${w} x ${n}`);
    const cells = sparse(this.sim), counts = cells.map(({ a, whole }) => { let k = 0; if (whole) { for (let i = 0; i < a.length; i += 1) if (a[i] !== 0) k += 1; } else if (a.length) for (let row = r0; row <= r1; row += 1) for (let i = row * nx + c0; i < row * nx + c0 + w; i += 1) if (a[i] !== 0) k += 1; return k; });
    const lip = this.sim.lip as Any, tubes = lip.tubeRows as number, lanes = 3 * STEEP_FLOATS, bytes = 8 * (3 * w * n + counts.reduce((s, c) => s + c + Math.ceil(c / 2), 0) + tubes * TUBE_STRIDE + Math.ceil(lanes / 2));
    if (this.buffer.byteLength < bytes) this.buffer = new ArrayBuffer(Math.ceil((bytes * 1.5) / 8) * 8);
    let o = 0;
    for (const a of dense(this.sim)) { const into = new Float64Array(this.buffer, o, w * n); for (let row = 0; row < n; row += 1) into.set(a.subarray((r0 + row) * nx + c0, (r0 + row) * nx + c0 + w), row * w); o += 8 * w * n; }
    cells.forEach(({ a, whole }, k) => {
      const count = counts[k], values = new Float64Array(this.buffer, o, count); o += 8 * count; const where = new Uint32Array(this.buffer, o, count); o += 8 * Math.ceil(count / 2); let j = 0;
      const put = (i: number): void => { if (a[i] !== 0) { values[j] = a[i]; where[j] = i; j += 1; } };
      if (whole) { for (let i = 0; i < a.length; i += 1) put(i); } else if (a.length) for (let row = r0; row <= r1; row += 1) for (let i = row * nx + c0; i < row * nx + c0 + w; i += 1) put(i);
    });
    new Float64Array(this.buffer, o, tubes * TUBE_STRIDE).set((lip.tubes as Float64Array).subarray(0, tubes * TUBE_STRIDE)); o += 8 * tubes * TUBE_STRIDE;
    const into = new Float32Array(this.buffer, o, lanes); into.set(steep.lanes); into.set(steep.before, STEEP_FLOATS); into.set(steep.earlier, 2 * STEEP_FLOATS);
    this.head.frames.push({ t: solver.time, c0, r0, w, n, at: this.head.bytes, k: counts, tubes, since: steep.since, past: steep.past });
    let left = bytes, from = 0; while (left > 0) { const wrote = writeSync(this.fd, new Uint8Array(this.buffer, from, left)); from += wrote; left -= wrote; }
    this.head.bytes += bytes;
  }
  close(): void { closeSync(this.fd); writeFileSync(`${this.path}.json`, JSON.stringify(this.head)); }
}

/** The steps of a kept wave, put back into `sim`: a sea of the same config, built but never stepped. */
export class KeptSea {
  readonly head: Kept;
  private readonly fd: number;
  private buffer = new ArrayBuffer(4 * 1024 * 1024);
  private readonly last: (Uint32Array | undefined)[] = [];
  private step = -1;
  /** Somebody pushed the water since this step was put back. */
  touched = false;
  private xLo = NaN; private xHi = NaN; private zLo = NaN; private zHi = NaN;
  constructor(readonly sim: SurfZoneSimulation, path: string) {
    this.head = JSON.parse(readFileSync(`${path}.json`, 'utf8')) as Kept; const { solver } = sim;
    if (this.head.nx !== solver.nx || this.head.nz !== solver.nz) throw new Error(`another grid: ${this.head.nx} x ${this.head.nz}, not ${solver.nx} x ${solver.nz}`);
    if (!sim.steep) throw new Error('a sea without the steep wall');
    this.fd = openSync(`${path}.sea`, 'r'); const [h, qx, qz] = dense(sim); for (let i = 0; i < h.length; i += 1) h[i] = Math.max(0, solver.restLevel - solver.bed[i]); qx.fill(0); qz.fill(0); for (const { a } of sparse(sim)) a.fill(0); (sim.lip as Any).tubeRows = 0; sim.steep.earlier = new Float32Array(STEEP_FLOATS);
  }
  get count(): number { return this.head.frames.length; }
  get at(): number { return this.step; }
  apply(i: number): void {
    if (i === this.step && !this.touched) return; this.step = i; this.touched = false;
    const f = this.head.frames[i], { solver } = this.sim, { nx, xCenters, zCenters } = solver, steep = this.sim.steep!, end = i + 1 < this.head.frames.length ? this.head.frames[i + 1].at : this.head.bytes, bytes = end - f.at;
    if (this.buffer.byteLength < bytes) this.buffer = new ArrayBuffer(Math.ceil((bytes * 1.5) / 8) * 8);
    let got = 0; while (got < bytes) { const read = readSync(this.fd, new Uint8Array(this.buffer, got, bytes - got), 0, bytes - got, f.at + got); if (!(read > 0)) throw new Error(`step ${i}: the file ends early`); got += read; }
    let o = 0;
    for (const a of dense(this.sim)) { const from = new Float64Array(this.buffer, o, f.w * f.n); for (let row = 0; row < f.n; row += 1) a.set(from.subarray(row * f.w, (row + 1) * f.w), (f.r0 + row) * nx + f.c0); o += 8 * f.w * f.n; }
    sparse(this.sim).forEach(({ a }, k) => {
      const old = this.last[k]; if (old) for (let j = 0; j < old.length; j += 1) a[old[j]] = 0;
      const count = f.k[k], values = new Float64Array(this.buffer, o, count); o += 8 * count; const where = new Uint32Array(this.buffer, o, count); o += 8 * Math.ceil(count / 2); for (let j = 0; j < count; j += 1) a[where[j]] = values[j]; this.last[k] = where.slice();
    });
    const lip = this.sim.lip as Any; if ((lip.tubes as Float64Array).length < f.tubes * TUBE_STRIDE) lip.tubes = new Float64Array(f.tubes * TUBE_STRIDE * 2);
    (lip.tubes as Float64Array).set(new Float64Array(this.buffer, o, f.tubes * TUBE_STRIDE)); lip.tubeRows = f.tubes; o += 8 * f.tubes * TUBE_STRIDE;
    const lanes = new Float32Array(this.buffer, o, 3 * STEEP_FLOATS); steep.lanes.set(lanes.subarray(0, STEEP_FLOATS)); steep.before.set(lanes.subarray(STEEP_FLOATS, 2 * STEEP_FLOATS)); steep.earlier.set(lanes.subarray(2 * STEEP_FLOATS)); steep.since = f.since; steep.past = f.past; steep.steps += 1;
    (solver as Any).time = f.t;
    this.xLo = xCenters[f.c0 + MARGIN]; this.xHi = xCenters[f.c0 + f.w - 1 - MARGIN]; this.zLo = zCenters[f.r0 + MARGIN]; this.zHi = zCenters[f.r0 + f.n - 1 - MARGIN];
  }
  /** Whether what a sample at (x, z) reads lies in this step's window, `spare` m across shore left for the wall's map. */
  inside(x: number, z: number, spare = 6): boolean { return x >= this.xLo && x <= this.xHi && z >= this.zLo + spare && z <= this.zHi - spare; }
  close(): void { closeSync(this.fd); }
}

/** A kept wave as the bench asks for one: the game's own water, the wave with the number `id` on it. */
export class KeptWave implements RecordedWave {
  time = 0;
  /** How often something was asked for outside the window. */
  outside = 0;
  private readonly water: PhysicalSurfWater;
  private readonly lane = emptyLane();
  private slot = 0;
  /** `push`: the surfer pushes the water of the tick that is ridden, as in play. `cells`: the wall is worked out once for every 7 cm round the board, as the game's runner has it (`PhysicalSurfWater.steepCell`), not for every place itself. */
  constructor(readonly sea: KeptSea, readonly id: number, private readonly as = { push: sea.head.before === true, cells: sea.head.before === true }) { this.water = PhysicalSurfWater.forSimulation(sea.sim, undefined, 1); this.seek(this.from); }
  get from(): number { return this.sea.head.frames[0].t; }
  get to(): number { return this.sea.head.frames[this.sea.count - 1].t; }
  seek(time: number): void {
    const { frames } = this.sea.head, i = Math.max(0, Math.min(frames.length - 1, Math.round((time - frames[0].t) * 60))); this.time = frames[i].t; this.sea.apply(i);
    const { lanes } = this.sea.sim.steep!; for (let s = 0; s < STEEP_SLOTS; s += 1) if (lanes[s * STEEP_SLOT_FLOATS + 1] > 0 && Math.round(lanes[s * STEEP_SLOT_FLOATS + 6]) === this.id) this.slot = s;
  }
  private get lanes(): Float32Array { return this.sea.sim.steep!.lanes; }
  private laneAt(x: number): boolean { return this.sea.sim.steep!.map.laneAt(this.slot, x, this.lane); }
  get front(): number { return this.lanes[this.slot * STEEP_SLOT_FLOATS + 4]; }
  get way(): 1 | -1 { return this.lanes[this.slot * STEEP_SLOT_FLOATS + 5] < 0 ? -1 : 1; }
  get pace(): number { return this.laneAt(this.front) ? this.lane.c : NaN; }
  crestAt(x: number): number { return this.laneAt(x) ? this.lane.zc + this.lane.d : NaN; }
  /** How fast the crest runs to the beach at a place along the wave, m/s. */
  paceAt(x: number): number { return this.laneAt(x) ? this.lane.c : NaN; }
  footAt(x: number): number { return this.laneAt(x) ? this.lane.zc + this.lane.d + steepFoot(this.lane) : NaN; }
  highAt(x: number): number { return this.laneAt(x) ? this.lane.top - this.lane.low : NaN; }
  shareAt(x: number): number { return this.laneAt(x) ? this.lane.g : 0; }
  setSampleTime(offset: number): void { this.water.setSampleTime(offset); }
  /** Before a tick: how fast the board goes. The cells of the ride before are forgotten, also where the same tick is ridden again. Without a speed: the surfer is being put on the water, every place for itself (`foundRide.ts` does so too). */
  goesWith(velocity?: { x: number; y: number; z: number }): void { if (!this.as.cells) return; this.sea.sim.steep!.steps += 1; this.water.steepCell = velocity ? STEEP_CELL.riding : 0; if (velocity) this.water.steepGoesWith(velocity); }
  addReaction(x: number, z: number, jx: number, jy: number, jz: number): void { if (!this.as.push) return; this.sea.touched = true; this.water.addReaction(x, z, jx, jy, jz); }
  surfaceAt(x: number, z: number): number { return this.water.surfaceAt(x, z); }
  sampleAt(x: number, y: number, z: number, out: WaterSample): WaterSample { if (!this.sea.inside(x, z)) this.outside += 1; return this.water.sampleAt(x, y, z, out); }
}
