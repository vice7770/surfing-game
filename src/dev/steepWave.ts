/**
 * Dev only: one recorded wave of the Canyon with its steep face, to ride without the sea (canyon-steep, step 3a, 2026-12-23).
 * The files are `docs/research/canyon-steep-2026-12-23/waves/*.wave.gz`, written by `probe/wave.ts` from the game's own solver: the
 * lanes of the steep face, and round the white the sea's own height and mean flow, 10 times a second (a node every 2 m along the shore,
 * every metre across it). Between the frames everything runs on a smooth curve through four of them, so its speeds are smooth too.
 *
 * `new SteepWave(bytes)` with the file unpacked. `seek` a time, or `advance` it; it is then a `SurfWater` to ride on. It takes no push
 * from a body. `later(0.3)` gives the same wave 0.3 s on, whenever it is asked: a surfer with perfect eyes.
 */
import { STEEP_HALF_PACE, SteepPatch, emptyTouch, type SteepTouch, type SteepUnder, type SteepUnderPoint } from '../physics/SteepPatch';
import type { SurfWater, WaterSample } from '../physics/SurfWater';
import { STEEP_FLOATS, STEEP_HEAD, STEEP_LANES, STEEP_LANE_SPACING, STEEP_LANE_STRIDE, STEEP_SLOT_FLOATS, emptyLane, steepFoot } from '../wave/steepMap';

/** The window of nodes that goes with the wave: its size in nodes, metres between two along the shore, how far it reaches past the first lane and how far behind the crest;
 * and what one step of a stored number is worth: 1 mm of height, 10 mm/s of flow. */
export const WAVE = { w: 27, d: 56, dx: 2, side: 4, behind: 20, unit: [1, 10, 10] } as const;
const { w: W, d: D, dx: DX } = WAVE;
const NODES = W * D;

/** `pace`: what the wall's water is reckoned from, as `?steepPace=` has it; without it, the crest's own travel. */
interface Head { pace?: 'half' | 'face'; swell: string; seed: number; frames: number; from: number; every: number; floats: number; bed: { x: number; z: number; w: number; d: number; step: number } }

/** What a file holds, shared by a wave and the ones it gives as its later self. */
interface Tape { head: Head; still: Int16Array; lanes: Float32Array[]; places: Int32Array; fields: Int16Array[] }

function read(bytes: ArrayBuffer): Tape {
  const size = new DataView(bytes).getUint32(0, true);
  const head = JSON.parse(new TextDecoder().decode(new Uint8Array(bytes, 4, size))) as Head;
  if (head.floats !== STEEP_SLOT_FLOATS) throw new Error(`This wave was recorded with ${head.floats} floats a wave; the steep face now has ${STEEP_SLOT_FLOATS}. Write it again with probe/wave.ts.`);
  let at = 4 * Math.ceil((4 + size) / 4);
  const still = new Int16Array(bytes, at, head.bed.w * head.bed.d);
  at += still.byteLength;
  const lanes: Float32Array[] = [];
  for (let n = 0; n < head.frames; n += 1) { lanes.push(new Float32Array(bytes, at, head.floats)); at += 4 * head.floats; }
  const places = new Int32Array(bytes, at, 2 * head.frames);
  at += places.byteLength;
  const fields: Int16Array[] = [];
  // Heights, then flows: each as what the node seaward of it and the frame before don't tell, its low bytes first and its high bytes after all of them.
  const values = 3 * NODES, low = new Uint8Array(bytes, at, head.frames * values), high = new Uint8Array(bytes, at + low.length, low.length);
  let before = new Int16Array(values), k = 0;
  for (let n = 0; n < head.frames; n += 1) {
    const field = new Int16Array(values);
    for (let c = 0; c < 3; c += 1) for (let i = c; i < values; i += 3, k += 1) {
      const up = i >= 3 * W ? field[i - 3 * W] - before[i - 3 * W] : 0;
      field[i] = before[i] + up + (((high[k] << 8) | low[k]) << 16 >> 16);
    }
    fields.push(field);
    before = field;
  }
  return { head, still, lanes, places, fields };
}

/** Catmull-Rom's four weights at t, and their slopes. */
function curve(t: number, weights: Float64Array, slopes: Float64Array): void {
  const t2 = t * t, t3 = t2 * t;
  weights[0] = 0.5 * (2 * t2 - t - t3); weights[1] = 0.5 * (2 - 5 * t2 + 3 * t3); weights[2] = 0.5 * (t + 4 * t2 - 3 * t3); weights[3] = 0.5 * (t3 - t2);
  slopes[0] = 0.5 * (4 * t - 1 - 3 * t2); slopes[1] = 0.5 * (9 * t2 - 10 * t); slopes[2] = 0.5 * (1 + 8 * t - 9 * t2); slopes[3] = 0.5 * (3 * t2 - 2 * t);
}

export class SteepWave implements SurfWater, SteepUnder {
  readonly patch: SteepPatch;
  readonly head: Head;
  time = 0;
  private readonly tape: Tape;
  /** The window at `time`: its first node, and at each node the height, its rate and the flow. */
  private x0 = 0;
  private z0 = 0;
  private readonly eta = new Float64Array(NODES);
  private readonly rate = new Float64Array(NODES);
  private readonly flowU = new Float64Array(NODES);
  private readonly flowW = new Float64Array(NODES);
  private readonly lanes = new Float64Array(STEEP_FLOATS);
  private readonly before = new Float64Array(STEEP_FLOATS);
  private readonly earlier = new Float64Array(STEEP_FLOATS);
  private readonly t = [new Float64Array(4), new Float64Array(4)];
  private readonly wx = [new Float64Array(4), new Float64Array(4)];
  private readonly wz = [new Float64Array(4), new Float64Array(4)];
  private offset = 0;
  private readonly touched: SteepTouch = emptyTouch();
  private readonly own: SteepUnderPoint = { height: 0, slopeX: 0, slopeZ: 0, rate: 0 };
  private readonly mean = { x: 0, z: 0 };
  private readonly lane = emptyLane();
  private next?: SteepWave;

  constructor(from: ArrayBuffer | Tape) {
    this.tape = from instanceof ArrayBuffer ? read(from) : from;
    this.head = this.tape.head;
    this.patch = new SteepPatch(this);
    this.patch.halfPace = this.head.pace !== undefined;
    this.patch.facePace = this.head.pace === 'face';
    this.seek(this.from);
  }

  /** The first and the last moment, s: a frame is kept free at each end. */
  get from(): number { return this.head.from + this.head.every; }
  get to(): number { return this.head.from + (this.head.frames - 2) * this.head.every; }

  advance(dt: number): void { this.seek(this.time + dt); }

  seek(time: number): void {
    this.time = Math.min(this.to, Math.max(this.from, time));
    const { head, places, fields } = this.tape, s = (this.time - head.from) / head.every, n = Math.min(head.frames - 3, Math.max(1, Math.floor(s))), [weights, slopes] = this.t;
    curve(s - n, weights, slopes);
    this.x0 = places[2 * n];
    this.z0 = places[2 * n + 1];
    const { eta, rate, flowU, flowW } = this;
    eta.fill(0); rate.fill(0); flowU.fill(0); flowW.fill(0);
    for (let j = 0; j < 4; j += 1) {
      const f = n - 1 + j, field = fields[f], a = weights[j] / 1000, b = slopes[j] / (1000 * head.every), v = weights[j] / 100;
      const di = (this.x0 - places[2 * f]) / DX, dk = this.z0 - places[2 * f + 1];
      for (let k = 0, o = 0; k < D; k += 1) for (let i = 0; i < W; i += 1, o += 1) {
        const c = 3 * (Math.min(D - 1, Math.max(0, k + dk)) * W + Math.min(W - 1, Math.max(0, i + di)));
        eta[o] += a * field[c]; rate[o] += b * field[c];
        flowU[o] += v * field[c + 1]; flowW[o] += v * field[c + 2];
      }
    }
    this.lanesAt(this.time, this.lanes);
    this.lanesAt(this.time - 1 / 60, this.before);
    const past = Math.min(STEEP_HALF_PACE, this.time - this.from);
    if (this.patch.halfPace && past > 0) this.lanesAt(this.time - past, this.earlier);
    this.patch.set(this.lanes, this.before, 1 / 60, this.earlier, past);
  }

  /** The wave's lanes at a time, in the first slot. */
  private lanesAt(time: number, out: Float64Array): void {
    const { head, lanes } = this.tape, s = Math.max(0, (time - head.from) / head.every), n = Math.min(head.frames - 3, Math.max(1, Math.floor(s))), [weights, slopes] = this.t, now = lanes[n];
    curve(s - n, weights, slopes);
    out.fill(0);
    for (const i of [0, 1, 5, 6]) out[i] = now[i];
    for (let j = 0; j < 4; j += 1) {
      const frame = lanes[n - 1 + j], shift = (now[0] - frame[0]) / STEEP_LANE_SPACING;
      for (const i of [2, 3, 4]) out[i] += weights[j] * frame[i];
      for (let l = 0; l < STEEP_LANES; l += 1) {
        // A lane that this frame hasn't yet, or no longer, has none of the shape: it stands as in the frame that has it.
        const from = l + shift, source = from >= 0 && from < STEEP_LANES ? frame : now, o = STEEP_HEAD + (source === frame ? from : l) * STEEP_LANE_STRIDE;
        for (let i = 0; i < STEEP_LANE_STRIDE; i += 1) out[STEEP_HEAD + l * STEEP_LANE_STRIDE + i] += weights[j] * source[o + i];
      }
    }
    for (let l = 0; l < STEEP_LANES; l += 1) { const o = STEEP_HEAD + l * STEEP_LANE_STRIDE + 6; out[o] = Math.min(1, Math.max(0, out[o])); }
  }

  /** The same wave `seconds` on, at whatever moment it is asked. */
  later(seconds: number): () => SteepWave {
    const other = (this.next ??= new SteepWave(this.tape));
    other.patch.halfPace = this.patch.halfPace;
    other.patch.facePace = this.patch.facePace;
    return () => { if (Math.abs(other.time - Math.min(this.to, this.time + seconds)) > 1e-9) other.seek(this.time + seconds); return other; };
  }

  /** The white's leading end, x, and which way it runs along the shore. */
  get front(): number { return this.lanes[4]; }
  get way(): 1 | -1 { return this.lanes[5] < 0 ? -1 : 1; }
  /** The wave's pace toward the beach beside the white, m/s. */
  get pace(): number { return this.patch.map.laneAt(0, this.front, this.lane) ? this.lane.c : Number.NaN; }
  /** Where the white's leading end will be `seconds` on, x. */
  frontAfter(seconds: number): number { return this.later(seconds)().front; }
  /** Where the wall's crest will be then, beside the white, z. */
  crestAfter(seconds: number): number { const then = this.later(seconds)(); return then.crestAt(then.front); }
  /** Where the wall's crest and its foot stand on the line x, z, m; NaN where the wave has no lane. */
  crestAt(x: number): number { return this.patch.map.laneAt(0, x, this.lane) ? this.lane.zc + this.lane.d : Number.NaN; }
  footAt(x: number): number { return this.patch.map.laneAt(0, x, this.lane) ? this.lane.zc + this.lane.d + steepFoot(this.lane) : Number.NaN; }
  /** The share of the shape on the line x, 0 to 1, and the wall's height, m. */
  shareAt(x: number): number { return this.patch.map.laneAt(0, x, this.lane) ? this.lane.g : 0; }
  highAt(x: number): number { return this.patch.map.laneAt(0, x, this.lane) ? this.lane.top - this.lane.low : Number.NaN; }

  /** The four nodes round a place in both directions; the first node's column and row. */
  private round(x: number, z: number): [number, number] {
    const gx = Math.min(W - 1.001, Math.max(0, (x - this.x0) / DX)), gz = Math.min(D - 1.001, Math.max(0, z - this.z0)), i = Math.floor(gx), k = Math.floor(gz);
    curve(gx - i, this.wx[0], this.wx[1]);
    curve(gz - k, this.wz[0], this.wz[1]);
    return [i - 1, k - 1];
  }

  private blend(field: Float64Array, i0: number, k0: number, a: Float64Array, b: Float64Array): number {
    let v = 0;
    for (let n = 0; n < 4; n += 1) {
      const row = Math.min(D - 1, Math.max(0, k0 + n)) * W;
      for (let m = 0; m < 4; m += 1) v += b[n] * a[m] * field[row + Math.min(W - 1, Math.max(0, i0 + m))];
    }
    return v;
  }

  surface(x: number, z: number, out: SteepUnderPoint): void {
    const [i, k] = this.round(x, z), { eta, rate } = this, [a, da] = this.wx, [b, db] = this.wz;
    let height = 0, slopeX = 0, slopeZ = 0, rise = 0;
    for (let n = 0; n < 4; n += 1) {
      const row = Math.min(D - 1, Math.max(0, k + n)) * W;
      let h = 0, d = 0, r = 0;
      for (let m = 0; m < 4; m += 1) { const o = row + Math.min(W - 1, Math.max(0, i + m)); h += a[m] * eta[o]; d += da[m] * eta[o]; r += a[m] * rate[o]; }
      height += b[n] * h; slopeX += b[n] * d; slopeZ += db[n] * h; rise += b[n] * r;
    }
    out.height = height; out.slopeX = slopeX / DX; out.slopeZ = slopeZ; out.rate = rise;
  }

  flow(x: number, z: number, out: { x: number; z: number }): void {
    const [i, k] = this.round(x, z), { flowU, flowW, wx, wz } = this;
    out.x = this.blend(flowU, i, k, wx[0], wz[0]);
    out.z = this.blend(flowW, i, k, wx[0], wz[0]);
  }

  bed(x: number, z: number): number { return -this.stillDepthAt(x, z); }

  private stillDepthAt(x: number, z: number): number {
    const { bed } = this.head, { still } = this.tape;
    const gx = Math.min(bed.w - 1.001, Math.max(0, (x - bed.x) / bed.step)), gz = Math.min(bed.d - 1.001, Math.max(0, (z - bed.z) / bed.step)), i = Math.floor(gx), k = Math.floor(gz), a = gx - i, b = gz - k, o = k * bed.w + i;
    return ((still[o] * (1 - a) + still[o + 1] * a) * (1 - b) + (still[o + bed.w] * (1 - a) + still[o + bed.w + 1] * a) * b) / 1000;
  }

  setSampleTime(offset: number): void { this.offset = offset; }
  addReaction(): void { /* A recorded wave takes no push. */ }

  surfaceAt(x: number, z: number): number {
    const height = this.patch.heightAt(x, z, this.offset);
    if (Number.isFinite(height)) return height;
    this.surface(x, z, this.own);
    return this.own.height + this.own.rate * this.offset;
  }

  sampleAt(x: number, y: number, z: number, out: WaterSample): WaterSample {
    out.flowAccelX = undefined; out.flowAccelY = undefined; out.flowAccelZ = undefined; out.buoyancyNormal = undefined;
    const { touched, own, mean } = this;
    if (!this.patch.touch(x, y, z, this.offset, touched)) return this.ownSample(x, y, z, z, out);
    this.surface(x, touched.sourceZ, own);
    this.flow(x, touched.sourceZ, mean);
    // The sea's own water there, as deep under its surface as the point is under the wall's.
    this.ownSample(x, y - touched.surfaceY + touched.sourceY, touched.sourceZ, z, out);
    this.patch.apply(touched, out);
    return out;
  }

  /** The sea's own water at a place, over the bed at `bedZ`. */
  private ownSample(x: number, y: number, z: number, bedZ: number, out: WaterSample): WaterSample {
    const { own, mean } = this;
    this.surface(x, z, own);
    this.flow(x, z, mean);
    const still = this.stillDepthAt(x, bedZ), surface = own.height + own.rate * this.offset, size = Math.hypot(own.slopeX, 1, own.slopeZ);
    out.surfaceY = surface;
    out.stillDepth = Math.max(0, still);
    out.bedY = -still;
    out.waterDepth = surface + still;
    out.wet = out.waterDepth > 0.01;
    out.outsideDomain = false;
    out.slopeX = own.slopeX;
    out.slopeZ = own.slopeZ;
    out.normalX = -own.slopeX / size;
    out.normalY = 1 / size;
    out.normalZ = -own.slopeZ / size;
    out.flowX = mean.x;
    out.flowZ = mean.z;
    // The upward flow as the game's sea has it: how fast the surface rises, less toward the bed.
    out.flowY = own.rate * Math.min(1, Math.max(0, (y + still) / Math.max(0.01, out.waterDepth)));
    out.regime = 'profile';
    out.breaking = 0;
    out.voidFraction = 0;
    out.turbulence = 0;
    out.bedNormalX = 0;
    out.bedNormalY = 1;
    out.bedNormalZ = 0;
    out.bedMaterial = 'sand';
    return out;
  }
}
