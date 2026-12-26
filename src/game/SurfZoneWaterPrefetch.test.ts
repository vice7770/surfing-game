import { Buffer } from 'node:buffer';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SurfZoneWorkerCore, type SurfZoneReply, type SurfZoneRequest } from './SurfZoneWorkerCore';
import { WorkerSurfZone, type WorkerPort } from './WorkerSurfZone';
import { SurfZoneSimulation, type PreparedWaterStep, type SurfZoneConfig } from '../wave/SurfZoneSimulation';
import { SURF_ZONE_STEP, type RideRequest, type SurfZoneRunner, type SurfZoneBuffers } from '../wave/SurfZoneRunner';
import type { BoussinesqSolver } from '../wave/BoussinesqSolver';
import { DEVICE_READBACK } from '../wave/gpu/GpuBoussinesq';
import { FIELD, STEP_KERNELS } from '../wave/gpu/boussinesqWgsl';
import { encodeCase } from '../wave/barrel/profileFormat';
import { tubeCase } from '../wave/barrel/toyCase';
import { decompress, encodeSurfZoneState } from '../wave/surfZoneState';

const config: SurfZoneConfig = {
  spot: 'padang', stage: 2, seed: 3, significantHeight: 1.4, peakPeriod: 16, directionDegrees: 0,
  spreading: 24, tide: 0.5, windSpeed: 0, componentCount: 2, alongShore: 12, dx: 2,
  fineSpacing: 2, coarseSpacing: 8, spinUpPeriods: 0,
};
const options = { rider: true, renderSpacing: 2, barrelCases: [encodeCase(tubeCase(0.3))] };
type Solver = Pick<BoussinesqSolver, 'h' | 'qx' | 'qz' | 'bed' | 'time' | 'surfaceRiseRate' | 'breakingStrength' | 'breakingAge'
  | 'viscosity' | 'predictor' | 'plungeHold' | 'plungeVersion' | 'deviceLayout' | 'adoptDeviceStep' | 'step'>;
function field(s: Solver, index: number): Float64Array {
  switch (index) {
    case FIELD.H: return s.h; case FIELD.QX: return s.qx; case FIELD.QZ: return s.qz;
    case FIELD.RATEH: return s.surfaceRiseRate; case FIELD.STRENGTH: return s.breakingStrength;
    case FIELD.AGE: return s.breakingAge; case FIELD.NU: return s.viscosity;
    case FIELD.PREDX: return s.predictor!.x; case FIELD.PREDZ: return s.predictor!.z;
    default: throw new Error(`Uncovered field ${index}`);
  }
}
function exact(actual: ArrayLike<number>, expected: ArrayLike<number>, label: string) {
  if (!ArrayBuffer.isView(actual) || !ArrayBuffer.isView(expected)) throw new Error(`${label}: bulk comparison requires actual typed array views`);
  const a = Buffer.from(actual.buffer, actual.byteOffset, actual.byteLength), b = Buffer.from(expected.buffer, expected.byteOffset, expected.byteLength);
  if (actual.constructor === expected.constructor && a.length === b.length && a.equals(b)) return;
  for (let i = 0; i < Math.min(a.length, b.length); i += 1) if (a[i] !== b[i]) throw new Error(`${label}: byte ${i} differs ${a[i]} / ${b[i]}`);
  throw new Error(`${label}: typed array kind/byte range differs ${actual.constructor.name}:${a.length} / ${expected.constructor.name}:${b.length}`);
}
function gate() {
  let release!: () => void;
  const promise = new Promise<void>((resolve) => { release = resolve; });
  return { promise, release };
}

/**
 * CPU transport stand-in: generic and solo paths each use a separate real solver as device memory.
 * It transports all three F32 uploads and nine F32 readbacks, and uses actual adoptDeviceStep/step methods.
 * This verifies ownership/control sequencing; native numerical parity is covered by the archived actual-GPU replay.
 */
class TransportDevice {
  private version = -1;
  private plunge = -1;
  held = false;
  private carriedPacket?: Float32Array[];
  normalSteps = 0; prepares = 0; commits = 0; discards = 0; rebases = 0; disposed = false;
  failPrepare = false; failStep = false;
  wait?: Promise<void>;
  readonly preparedInputs: Float32Array[][] = [];
  readonly packets: Float32Array[][] = [];
  kernels = [...STEP_KERNELS];
  readback = true;
  constructor(readonly solver: Solver, readonly memory: Solver, readonly events: string[]) {}
  private eligible() { return !this.disposed && this.readback && this.kernels.length === STEP_KERNELS.length && this.kernels.every((k, i) => k === STEP_KERNELS[i]); }
  private run(dt: number) {
    const { solver: s, memory: m } = this;
    this.carriedPacket?.forEach((values, k) => exact(field(m, DEVICE_READBACK[k]), Float64Array.from(values), `before continuation F32 carry ${DEVICE_READBACK[k]}`));
    if (s.deviceLayout().version !== this.version) {
      m.bed.set(s.bed);
      for (const index of [FIELD.STRENGTH, FIELD.AGE, FIELD.NU, FIELD.PREDX, FIELD.PREDZ]) field(m, index).set(Float32Array.from(field(s, index)));
      m.plungeHold.set(Float32Array.from(s.plungeHold));
      m.adoptDeviceStep(0); // Actual method restores the CPU stand-in's viscosity bound without time/plunge aging.
      this.version = s.deviceLayout().version; this.rebases += 1;
    } else if (s.plungeVersion !== this.plunge) m.plungeHold.set(Float32Array.from(s.plungeHold));
    this.plunge = s.plungeVersion;
    for (const index of [FIELD.H, FIELD.QX, FIELD.QZ]) field(m, index).set(Float32Array.from(field(s, index)));
    m.time = s.time;
    m.step(dt);
    const packet = DEVICE_READBACK.map((index) => Float32Array.from(field(m, index)));
    // Device storage carries F32 values on both normal continuation and discard/rebase paths.
    // Widen the same packet into this CPU stand-in before any later step can read its carried fields.
    DEVICE_READBACK.forEach((index, k) => field(m, index).set(packet[k]));
    m.adoptDeviceStep(0); // Refresh the actual NU-derived CFL cache after its F32 storage boundary.
    DEVICE_READBACK.forEach((index, k) => exact(field(m, index), Float64Array.from(packet[k]), `memory F32 carry ${index}`));
    this.carriedPacket = packet;
    return packet;
  }
  private install(dt: number, packet: Float32Array[]) {
    DEVICE_READBACK.forEach((index, k) => field(this.solver, index).set(packet[k]));
    this.solver.adoptDeviceStep(dt);
  }
  async step(dt: number) {
    if (this.held) throw new Error('held staging used by normal step');
    if (this.failStep) { this.failStep = false; throw new Error('actual requested device failure'); }
    this.normalSteps += 1; this.events.push('water');
    const packet = this.run(dt);
    if (this.readback) this.install(dt, packet);
    else this.solver.time += dt;
  }
  async prepareStep(dt: number): Promise<PreparedWaterStep | undefined> {
    if (!this.eligible()) return undefined;
    if (this.held) throw new Error('second held staging');
    this.prepares += 1; this.events.push('prepare');
    if (this.failPrepare) { this.failPrepare = false; throw new Error('private preparation failure'); }
    this.held = true;
    const time = this.solver.time, version = this.solver.deviceLayout().version, plunge = this.solver.plungeVersion;
    this.preparedInputs.push([FIELD.H, FIELD.QX, FIELD.QZ].map((i) => Float32Array.from(field(this.solver, i))));
    const packet = this.run(dt); this.packets.push(packet);
    if (this.wait) await this.wait;
    let active = true;
    const discard = () => { if (!active) return; active = false; this.held = false; this.version = this.plunge = -1; this.discards += 1; this.events.push('discard'); };
    return {
      commit: () => {
        if (!active) return false;
        if (!this.eligible() || this.solver.time !== time || this.solver.deviceLayout().version !== version || this.solver.plungeVersion !== plunge) { discard(); return false; }
        active = false; this.held = false; this.commits += 1; this.events.push('commit'); this.install(dt, packet); return true;
      }, discard,
    };
  }
  dispose() { this.disposed = true; this.events.push('dispose'); }
}

type Core = { handle(request: SurfZoneRequest): void | Promise<void> };
async function arm(prefetched: boolean, seed = config.seed, sea: SurfZoneConfig = config, opts: typeof options | { rider?: boolean; renderSpacing: number } = options) {
  const events: string[] = [], replies: SurfZoneReply[] = [], devices: TransportDevice[] = [];
  const create = async (solver: { readonly h: Float64Array }) => {
    const memory = new SurfZoneSimulation({ ...sea, seed }, 'warm').solver;
    const d = new TransportDevice(solver as unknown as Solver, memory as unknown as Solver, events); devices.push(d); return d;
  };
  const post = (reply: SurfZoneReply) => { events.push(reply.type); replies.push(reply); };
  const core = new SurfZoneWorkerCore(post, create) as Core;
  await core.handle({ type: 'start', config: { ...sea, seed }, options: opts, ...(prefetched ? { soloOneStep: true as const } : {}) });
  const runner = (core as unknown as { runner: SurfZoneRunner }).runner;
  const device = devices[0];
  const buffer = runner.createBuffers();
  const sessionCalls = runner.session ? vi.spyOn(runner.session, 'step') : vi.fn();
  return { core, runner, device, devices, replies, events, buffer, sessionCalls };
}
type Arm = Awaited<ReturnType<typeof arm>>;
function sameSea(actual: ReturnType<SurfZoneSimulation['exportState']>, expected: ReturnType<SurfZoneSimulation['exportState']>) {
  const { arrays: a, ...restA } = actual, { arrays: b, ...restB } = expected;
  expect(Object.keys(a).sort()).toEqual(Object.keys(b).sort());
  for (const name of Object.keys(b)) exact(a[name], b[name], `exported ${name}`);
  expect(restA).toEqual(restB); // Plain clock/front/lip/history objects, not bulk field-array matchers.
}
function sameState(a: Arm, b: Arm) {
  const sa = a.runner.simulation.solver as BoussinesqSolver, sb = b.runner.simulation.solver as BoussinesqSolver;
  DEVICE_READBACK.forEach((index) => exact(field(sa, index), field(sb, index), `field ${index}`));
  exact(sa.plungeHold, sb.plungeHold, 'plunge holds'); expect(sa.plungeVersion).toBe(sb.plungeVersion);
  expect(sa.time).toBe(sb.time);
  sameSea(a.runner.simulation.exportState(), b.runner.simulation.exportState()); // Front/lip/foam/aeration/counters/sea phase.
  const x = a.replies.at(-1)!, y = b.replies.at(-1)!;
  if (x.type === 'state' || y.type === 'state') throw new Error('not a snapshot comparison');
  const { status: xs, ...xb } = x.snapshot, { status: ys, ...yb } = y.snapshot;
  for (const key of Object.keys(xb) as (keyof SurfZoneBuffers)[]) {
    const u = xb[key], v = yb[key];
    if (typeof u === 'number' && typeof v === 'number') expect(Object.is(u, v), key).toBe(true);
    else exact(u as ArrayLike<number>, v as ArrayLike<number>, key);
  }
  expect({ ...xs, stepMs: 0, pipelineMs: undefined }).toEqual({ ...ys, stepMs: 0, pipelineMs: undefined });
  expect(a.sessionCalls.mock.calls.map(([dt, _water, input]) => ({ dt, input }))).toEqual(b.sessionCalls.mock.calls.map(([dt, _water, input]) => ({ dt, input })));
}
async function advance(a: Arm, input: RideRequest, reactions?: Float32Array, steps = 1, drawnOnce = false) {
  await a.core.handle({ type: 'advance', steps, buffers: a.buffer, input, ...(reactions ? { reactions } : {}), ...(drawnOnce ? { drawnOnce: true as const } : {}) });
}
const idle: RideRequest = { paddle: false, popUp: false, steer: 0, retry: false };
afterEach(() => vi.restoreAllMocks());

describe('ordinary solo water prefetch lifecycle', () => {
  it('selects the private capability for every default solo host (the M1 readback study), never for rooms, recordings or the CPU', () => {
    const starts = (host = {}, cfg = config, opt = options) => {
      const requests: SurfZoneRequest[] = [];
      const port: WorkerPort = { onmessage: null, onerror: null, postMessage: (r) => requests.push(r), terminate: vi.fn() };
      const worker = new WorkerSurfZone(cfg, port, opt, host); worker.dispose();
      const request = requests[0]; if (request.type !== 'start') throw new Error('start missing'); return request;
    };
    expect(starts().soloOneStep).toBe(true);
    expect(starts({ maxQueuedSteps: 120 }).soloOneStep).toBeUndefined();
    expect(starts({ maxBatchSteps: 1 }).soloOneStep).toBeUndefined();
    expect(starts({ sea: new Uint8Array(1) }).soloOneStep).toBeUndefined();
    expect(starts({}, { ...config, compute: 'cpu' }).soloOneStep).toBeUndefined();
    expect(starts({}, { ...config, spot: 'canyon' }).soloOneStep).toBe(true);
    expect(starts({}, config, { ...options, barrelCases: [] }).soloOneStep).toBe(true);
    expect(starts({}, config, { renderSpacing: 2 } as typeof options).soloOneStep).toBe(true);
  });

  // The M1 readback study (2026-10-17): the prefetch moved from Padang's ridden sea to every default solo sea. Its step
  // reads only committed water, so a sea without a swept barrel, ridden or not, steps exactly as on the ordinary path.
  const canyon: SurfZoneConfig = { ...config, spot: 'canyon', seed: 5, peakPeriod: 11 };
  for (const [label, opts] of [['ridden', { rider: true, renderSpacing: 2 }], ['riderless (the menu)', { renderSpacing: 2 }]] as const) {
    it(`steps a ${label} Canyon sea exactly as the ordinary device path, publishing the future water only on the next step`, async () => {
      const solo = await arm(true, canyon.seed, canyon, opts), generic = await arm(false, canyon.seed, canyon, opts);
      expect(solo.runner.simulation.hasWaterPrefetch).toBe(false);
      // The next water goes off before the foam and the picture are worked out (sea-step-30, 2026-12-26): the same bytes below.
      expect([solo, generic].map((one) => one.runner.simulation.leavesPicture)).toEqual([true, false]);
      const inputs: RideRequest[] = [idle, { ...idle, paddle: true }, { ...idle, paddle: true, steer: 0.4 }, { ...idle, popUp: true }, idle, idle];
      for (const input of inputs) {
        await advance(generic, input); await advance(solo, input); sameState(solo, generic);
        expect(solo.runner.simulation.hasWaterPrefetch).toBe(true);
        expect(solo.events.slice(-2)).toEqual(['prepare', 'snapshot']);
      }
      expect(solo.device.normalSteps).toBe(1); expect(solo.device.commits).toBe(inputs.length - 1);
      expect(generic.device.prepares).toBe(0); expect(generic.device.normalSteps).toBe(inputs.length);
      await solo.runner.simulation.discardWaterPrefetch(); solo.device.dispose(); generic.device.dispose();
    });
  }

  it('reads the hull for the groove and the splash once a step, at that step\'s own time, whether the next water is already on its way or not', async () => {
    const sea: SurfZoneConfig = { ...canyon, boardGroove: 'on', boardSplash: 'engine' }, opts = { rider: true, renderSpacing: 2 };
    const solo = await arm(true, sea.seed, sea, opts), generic = await arm(false, sea.seed, sea, opts), plain = await arm(false, sea.seed, sea, opts);
    type Reads = { splash: { step(time: number): void }; groove: { step(): void } };
    const reads = [solo, generic, plain].map(({ runner }) => {
      const { splash, groove } = runner as unknown as Reads;
      return { splash: vi.spyOn(splash, 'step'), groove: vi.spyOn(groove, 'step') };
    });
    const times: number[] = [], late: boolean[] = [];
    solo.events.length = 0;
    for (let n = 1; n <= 8; n += 1) {
      const input = { ...idle, paddle: n < 4, popUp: n === 4, steer: n > 4 ? 0.4 : 0 };
      reads[0].splash.mockImplementationOnce(function (this: unknown, ...args: [number]) { late.push(solo.runner.simulation.hasWaterPrefetch); (Object.getPrototypeOf(this) as Reads['splash']).step.apply(this, args); });
      await advance(generic, input); await advance(solo, input); sameState(solo, generic);
      plain.runner.advance(1, input);
      times.push(generic.runner.simulation.seaTime);
      for (const { splash, groove } of reads) { expect(splash).toHaveBeenCalledTimes(n); expect(groove).toHaveBeenCalledTimes(n); }
    }
    expect(late).toEqual(new Array(8).fill(true));
    for (const { splash } of reads) splash.mock.calls.forEach(([time], n) => expect(time).toBeCloseTo(times[n], 9));
    expect(times[7] - times[0]).toBeCloseTo(7 * SURF_ZONE_STEP, 9);
    // Several steps in one request: each is read.
    await advance(generic, idle, undefined, 3); plain.runner.advance(3, idle);
    for (const { splash, groove } of reads.slice(1)) { expect(splash).toHaveBeenCalledTimes(11); expect(groove).toHaveBeenCalledTimes(11); }
    await solo.runner.simulation.discardWaterPrefetch(); for (const { device } of [solo, generic, plain]) device.dispose();
  });

  // sea-step-30 (2026-12-26): the thrown lips' spots leave their foam for after the next water too, or keep the old order; the bytes stay.
  it.each(['beach', 'point', 'reef'] as const)('steps a ridden sea at the %s exactly as the ordinary device path', async (spot) => {
    const sea: SurfZoneConfig = { ...canyon, spot, significantHeight: 2, spinUpPeriods: 1, componentCount: 8 };
    const solo = await arm(true, sea.seed, sea, { rider: true, renderSpacing: 2 }), generic = await arm(false, sea.seed, sea, { rider: true, renderSpacing: 2 });
    for (let k = 0; k < 40; k += 1) {
      const input = { ...idle, paddle: k < 20, popUp: k === 20, steer: 0.3 * Math.sin(k) };
      await advance(generic, input); await advance(solo, input);
    }
    sameState(solo, generic);
    await solo.runner.simulation.discardWaterPrefetch(); solo.device.dispose(); generic.device.dispose();
  });

  // `?snapshotPace=picture` (sea-step-30, 2026-12-26): the two steps of a picture in one go, with one snapshot after them.
  it('steps the same sea and rider two at a time, keeping the water sent ahead', async () => {
    const pairs = await arm(true, canyon.seed, canyon, { rider: true, renderSpacing: 2 });
    const single = await arm(true, canyon.seed, canyon, { rider: true, renderSpacing: 2 });
    const inputs: RideRequest[] = [{ ...idle, paddle: true }, { ...idle, paddle: true, steer: 0.4 }, { ...idle, popUp: true, steer: 0.2 }, idle];
    for (const input of inputs) {
      await advance(pairs, input, undefined, 2);
      await advance(single, input); await advance(single, { ...input, popUp: false });
      const [x, y] = [pairs, single].map((one) => one.runner.simulation);
      sameSea(x.exportState(), y.exportState());
      const [u, v] = [pairs, single].map((one) => { const reply = one.replies.at(-1)!; if (reply.type !== 'snapshot') throw new Error('not a snapshot'); return reply.snapshot; });
      for (const key of ['surface', 'flow', 'lip', 'rider', 'board', 'roller', 'spray', 'bubbles', 'roar'] as const) exact(u[key], v[key], key);
      expect({ ...u.status, stepMs: 0, pipelineMs: undefined }).toEqual({ ...v.status, stepMs: 0, pipelineMs: undefined });
    }
    expect(pairs.device.normalSteps).toBe(1); expect(pairs.device.commits).toBe(2 * inputs.length - 1); expect(pairs.device.discards).toBe(0);
    expect(pairs.replies.filter((reply) => reply.type === 'snapshot').length).toBe(inputs.length);
    await pairs.runner.simulation.discardWaterPrefetch(); await single.runner.simulation.discardWaterPrefetch();
    pairs.device.dispose(); single.device.dispose();
  });

  // `?seaOrders=two` (docs/research/sea-orders-2026-12-26): the page sends the next order before the last one is answered.
  it('answers the same whether the next order waits in the mailbox or not, also with an export, a restore and a retry between them', async () => {
    const waiting = await arm(true, canyon.seed, canyon, { rider: true, renderSpacing: 2 });
    const single = await arm(true, canyon.seed, canyon, { rider: true, renderSpacing: 2 });
    const place = { x: single.runner.focus.x, z: single.runner.focus.z, heading: 0, speed: 1, phase: 'prone' as const };
    const other = encodeSurfZoneState((await arm(true, canyon.seed, canyon, { rider: true, renderSpacing: 2 })).runner.simulation.exportState());
    type Sent = { input: RideRequest } | { export: number } | { restore: true };
    const list: Sent[] = [
      { input: { ...idle, paddle: true, place } }, { input: { ...idle, paddle: true, steer: 0.4 } }, { export: 1 }, { input: { ...idle, popUp: true } },
      { input: { ...idle, steer: -0.3 } }, { restore: true }, { input: { ...idle, paddle: true, place } }, { input: { ...idle, retry: true } }, { input: idle }, { export: 2 },
    ];
    const send = (one: Arm, what: Sent): void | Promise<void> => {
      if ('export' in what) return one.core.handle({ type: 'exportState', id: what.export });
      if ('restore' in what) return one.core.handle({ type: 'restore', sea: other.slice() });
      return one.core.handle({ type: 'advance', steps: 2, buffers: one.runner.createBuffers(), input: what.input, drawnOnce: true });
    };
    for (const what of list) await send(single, what);
    // Every message is there before the first water is back.
    const back = gate(); waiting.device.wait = back.promise;
    const all = list.map((what) => send(waiting, what));
    back.release(); waiting.device.wait = undefined;
    await Promise.all(all);
    const [x, y] = [waiting, single].map((one) => one.replies.filter((reply) => reply.type === 'snapshot').map((reply) => (reply as Extract<SurfZoneReply, { type: 'snapshot' }>).snapshot));
    expect(x).toHaveLength(list.filter((what) => 'input' in what).length);
    x.forEach(({ status, ...arrays }, k) => {
      const { status: status_, ...arrays_ } = y[k];
      for (const key of Object.keys(arrays) as (keyof SurfZoneBuffers)[]) {
        const u = arrays[key], v = arrays_[key];
        if (typeof u === 'number') expect(Object.is(u, v), `${key} of ${k}`).toBe(true);
        else exact(u as ArrayLike<number>, v as ArrayLike<number>, `${key} of ${k}`);
      }
      expect({ ...status, stepMs: 0, pipelineMs: undefined }).toEqual({ ...status_, stepMs: 0, pipelineMs: undefined });
    });
    // The exports hold the sea of their own place in the row.
    const kept = await Promise.all([waiting, single].map((one) => Promise.all([1, 2].map((id) => {
      const reply = one.replies.find((each) => each.type === 'state' && each.id === id) as Extract<SurfZoneReply, { type: 'state' }>;
      return decompress(reply.bytes, reply.deflated);
    }))));
    kept[0].forEach((bytes, k) => exact(bytes, kept[1][k], `export ${k + 1}`));
    sameSea(waiting.runner.simulation.exportState(), single.runner.simulation.exportState());

    // A new sea while two orders wait: neither of them is answered, and nothing steps the new one.
    const answered = waiting.replies.length;
    const left = [idle, idle].map((input) => send(waiting, { input }));
    const start = waiting.core.handle({ type: 'start', config: { ...canyon, seed: canyon.seed }, options: { rider: true, renderSpacing: 2 }, soloOneStep: true });
    await Promise.all([...left, start]);
    expect(waiting.replies.slice(answered).map((reply) => reply.type)).toEqual(['ready']);
    const now = (waiting.core as unknown as { runner: SurfZoneRunner }).runner;
    await now.simulation.discardWaterPrefetch(); await single.runner.simulation.discardWaterPrefetch();
    waiting.devices.forEach((device) => device.dispose()); single.device.dispose();
  });

  // `?seaOrders=two`: the page's side and the worker's together, the card's waters let go one by one, the answers read when the test says.
  describe('an order that waits takes the newest input, and each push goes to the ride once', () => {
    type Key = 'popUp' | 'retry' | 'place' | 'frontPump' | 'backFoot';
    const tick = async () => { for (let k = 0; k < 6; k += 1) await new Promise((done) => setImmediate(done)); };
    const open = async () => {
      const waters: ReturnType<typeof gate>[] = [], answers: SurfZoneReply[] = [];
      let device!: TransportDevice, reads = 0;
      const core = new SurfZoneWorkerCore((reply) => answers.push(reply), async (solver) => {
        const memory = new SurfZoneSimulation(canyon, 'warm').solver;
        device = new TransportDevice(solver as unknown as Solver, memory as unknown as Solver, []);
        return device;
      });
      const port: WorkerPort = { onmessage: null, onerror: null, postMessage: (request) => { void core.handle(request); }, terminate: vi.fn() };
      const host = new WorkerSurfZone(canyon, port, { rider: true, renderSpacing: 2 });
      const read = () => port.onmessage!({ data: answers.shift()! } as MessageEvent<SurfZoneReply>);
      while (!answers.length) await tick();
      read();
      await host.ready;
      host.stepTogether(2, true);
      host.orderAhead(true);
      const water = (k: number) => (waters[k] ??= gate());
      // The stand-in reads `wait` twice for each water: is there one, and then the wait itself.
      Object.defineProperty(device, 'wait', { get: () => water(Math.floor(reads++ / 2)).promise });
      const runner = (core as unknown as { runner: SurfZoneRunner }).runner;
      // What each order's bodies get, as the ride's first step sees it.
      const got: RideRequest[] = [];
      const inner = runner as unknown as { stepBodies(step: number, input: RideRequest): void }, step = inner.stepBodies.bind(runner);
      inner.stepBodies = (k, input) => { if (k === 0) got.push(input); step(k, input); };
      const drain = async () => {
        for (let k = 0; k < 40 && (host.outstandingSteps || k < 20); k += 1) {
          water(k).release();
          await tick();
          while (answers.length) read();
          if (got.length < 5) host.advance(2, { ...idle, steer: 0.9 });
        }
        waters.forEach((each) => each.release());
        await runner.simulation.discardWaterPrefetch(); device.dispose(); host.dispose();
      };
      return { host, runner, water, answers, read, got, drain };
    };
    const place = { x: 0, z: -60, heading: 0, speed: 1, phase: 'prone' as const };
    const push = (key: Key): Partial<RideRequest> => (key === 'place' ? { place } : { [key]: true });
    // The card's water 0 belongs to the second step of the first order, 1 and 2 to the second order's, 3 to the third's first.
    const places = {
      'before the order goes': 1, 'while it waits': 1, 'just before its work begins': 1, 'just after its work has begun': 2, 'in its second step': 2,
      'while it waits, its answer never shown': 1,
    };
    const run = async (key: Key, where: keyof typeof places) => {
      const ride = await open(), { host, water, answers, read, got } = ride, pushed = push(key);
      host.advance(2, { ...idle, steer: 0.1 });
      await tick();
      host.advance(2, { ...idle, steer: 0.2, ...(where === 'before the order goes' ? pushed : {}) });
      await tick();
      host.advance(2, { ...idle, steer: 0.3, ...(where.startsWith('while it waits') ? pushed : {}) });
      host.advance(0, { ...idle, steer: 0.4 });
      water(0).release();
      await tick();
      expect([answers.length, got.length]).toEqual([1, 1]); // The first is answered; the second waits for its water.
      if (where === 'just before its work begins') { water(1).release(); host.advance(0, { ...idle, steer: 0.5, ...pushed }); }
      water(1).release();
      await tick();
      expect(got).toHaveLength(2);
      if (where === 'just after its work has begun') host.advance(0, { ...idle, steer: 0.6, ...pushed });
      if (where === 'in its second step') { await tick(); host.advance(0, { ...idle, steer: 0.6, ...pushed }); }
      water(2).release();
      await tick();
      expect(answers).toHaveLength(2);
      read();
      if (where !== 'while it waits, its answer never shown') host.advance(0, { ...idle, steer: 0.7 });
      read();
      host.advance(2, { ...idle, steer: 0.8 });
      await ride.drain();
      return got;
    };
    for (const where of Object.keys(places) as (keyof typeof places)[]) {
      it(where, async () => {
        for (const key of ['popUp', 'retry', 'place', 'frontPump', 'backFoot'] as const) {
          const got = await run(key, where);
          const at = got.flatMap((input, k) => (input[key] ? [k] : []));
          expect(got.length).toBeGreaterThan(4);
          expect(at[0], key).toBe(places[where]);
          // The back foot's button is held: down once more in the message after, as ever, and never pressed a second time.
          expect(at, key).toEqual(at.map((_, k) => at[0] + k));
          expect(at.length, key).toBeLessThanOrEqual(key === 'backFoot' ? 2 : 1);
          expect(got.slice(0, 2).map(({ steer }) => steer)).toEqual([0.1, where === 'just before its work begins' ? 0.5 : 0.4]);
        }
      });
    }

    it('puts the surfer on the restored sea, not on the one before it, when a restart meets an order that waits', async () => {
      const ride = await open(), { host, water, got, runner } = ride;
      const sea = encodeSurfZoneState(runner.simulation.exportState());
      const restored: number[] = [];
      const importState = runner.simulation.importState.bind(runner.simulation);
      runner.simulation.importState = (state) => { restored.push(got.length); importState(state); };
      host.advance(2, idle);
      host.advance(2, idle);
      host.restore(sea);
      host.advance(2, { ...idle, place });
      water(0).release();
      await ride.drain();
      expect(restored).toEqual([2]);
      expect(got.flatMap((input, k) => (input.place ? [k] : []))).toEqual([2]);
    });

    it('steps the same sea and ride as an order that had the newest input from the start', async () => {
      const ride = await open(), { host, water, got, runner } = ride;
      const single = await arm(true, canyon.seed, canyon, { rider: true, renderSpacing: 2 });
      host.advance(2, { ...idle, paddle: true });
      host.advance(2, { ...idle, paddle: true, steer: 0.2 });
      host.advance(0, { ...idle, steer: -0.7, retry: true });
      water(0).release(); await tick(); water(1).release(); await tick(); water(2).release(); await tick();
      for (const input of got) await single.core.handle({ type: 'advance', steps: 2, buffers: single.runner.createBuffers(), input, drawnOnce: true });
      expect(got.map(({ steer, retry }) => [steer, retry])).toEqual([[0, false], [-0.7, true]]);
      sameSea(runner.simulation.exportState(), single.runner.simulation.exportState());
      const [x, y] = [ride.answers.at(-1)!, single.replies.at(-1)!].map((reply) => { if (reply.type !== 'snapshot') throw new Error('no snapshot'); return reply.snapshot; });
      for (const key of ['surface', 'board', 'rider', 'lip'] as const) exact(x[key], y[key], key);
      await ride.drain();
      await single.runner.simulation.discardWaterPrefetch(); single.device.dispose();
    });
  });

  // `?snapshotPace=once` (docs/research/drawn-once-2026-12-26): what only the picture reads, once for the two steps.
  it('works out what is only drawn once for a pair, beside the second water; the water, the air, the ride, the lip and the sounds as ever; no stroke or landing lost', async () => {
    const opts = { rider: true, renderSpacing: 2 }, sea: SurfZoneConfig = { ...canyon, boardSplash: 'engine' };
    const pairs = await arm(true, sea.seed, sea, opts), single = await arm(true, sea.seed, sea, opts);
    // A paddle stroke and a lip's landing in the first step of a pair, and in the second of another.
    const thrown = [pairs, single].map(({ runner }) => {
      const inner = runner as unknown as { stepBodies(...args: unknown[]): void };
      const step = inner.stepBodies.bind(runner);
      const order: string[] = [];
      const seen = { steps: 0, strokes: [] as number[], landings: [] as number[], foam: [] as number[], bubbles: [] as number[], waves: 0 };
      inner.stepBodies = (...args) => {
        step(...args);
        seen.steps += 1;
        order.push('bodies');
        if (seen.steps !== 3 && seen.steps !== 6) return;
        const { x, y, z } = runner.board!.position;
        runner.session!.rider.strokes.push({ x, y, z, jx: 0, jy: 40, jz: -90, speed: 2 + seen.steps });
        runner.simulation.lipImpacts.push({ x, z, volume: seen.steps, vx: 0, vy: -3, vz: 2 });
      };
      const spray = vi.spyOn(runner.spray, 'update').mockImplementation((scene) => {
        order.push('drawn');
        for (const stroke of scene.strokes ?? []) seen.strokes.push(stroke.speed);
        for (const impact of scene.lipImpacts) seen.landings.push(impact.volume);
      });
      const [foam, bubbles] = [vi.spyOn(runner.simulation.foam, 'update'), vi.spyOn(runner.bubbles, 'update')];
      const measured = vi.spyOn(runner as unknown as { measureRide(dt: number): void }, 'measureRide');
      return { seen, done: () => ({ ...seen, order, spray: spray.mock.calls.map(([, dt]) => dt), foam: foam.mock.calls.map(([dt]) => dt), bubbles: bubbles.mock.calls.map(([, dt]) => dt), waves: measured.mock.calls.length }) };
    });
    const inputs: RideRequest[] = [{ ...idle, paddle: true }, { ...idle, paddle: true, steer: 0.4 }, { ...idle, popUp: true, steer: 0.2 }, idle];
    const shown = (one: Arm) => { const reply = one.replies.at(-1)!; if (reply.type !== 'snapshot') throw new Error('not a snapshot'); return reply.snapshot; };
    const felt = (one: Arm) => { const { arrays, ...rest } = one.runner.simulation.exportState(); return { rest, arrays: Object.fromEntries(Object.entries(arrays).filter(([name]) => !name.startsWith('foam.'))) }; };
    for (const input of inputs) {
      await advance(pairs, input, undefined, 2, true);
      const strokes = [new Float32Array(0), new Float32Array(0)];
      await advance(single, input); strokes[0] = shown(single).strokeHits.slice(0, shown(single).strokeHitCount * 3);
      await advance(single, { ...input, popUp: false }); strokes[1] = shown(single).strokeHits.slice(0, shown(single).strokeHitCount * 3);
      const [x, y] = [felt(pairs), felt(single)];
      expect(x.rest).toEqual(y.rest);
      for (const name of Object.keys(y.arrays)) exact(x.arrays[name], y.arrays[name], name);
      exact(pairs.runner.simulation.aeration.turbulence, single.runner.simulation.aeration.turbulence, 'turbulence');
      const [u, v] = [shown(pairs), shown(single)];
      for (const key of ['flow', 'lip', 'rider', 'board', 'roar', 'curl', 'roller', 'sheets'] as const) exact(u[key], v[key], key);
      // The board's splash is born step by step of the ride: a row for each.
      expect(u.splashCount).toBe(v.splashCount); exact(u.splash!, v.splash!, 'splash');
      expect({ wave: pairs.runner.waveFrame, ride: u.status.ride }).toEqual({ wave: single.runner.waveFrame, ride: v.status.ride });
      expect(u.strokeHitCount > 0).toBe(strokes.some((hits) => hits.length > 0));
    }
    expect(shown(pairs).splashCount).toBe(2 * inputs.length);
    const [once, each] = thrown.map(({ done }) => done());
    // The sixth step is the second of its pair: what it threw goes with the next picture's spray.
    expect(once.strokes).toEqual(each.strokes); expect(once.landings).toEqual(each.landings); expect(once.landings).toEqual([3, 6]);
    expect(once.order).toEqual(inputs.flatMap(() => ['bodies', 'drawn', 'bodies'])); expect(each.order).toEqual(inputs.flatMap(() => ['bodies', 'drawn', 'bodies', 'drawn']));
    const long = Array(inputs.length).fill(2 * SURF_ZONE_STEP), short = Array(2 * inputs.length).fill(SURF_ZONE_STEP);
    expect([once.foam, once.bubbles, once.spray]).toEqual([long, long, long]); expect([each.foam, each.bubbles, each.spray]).toEqual([short, short, short]);
    expect([once.waves, each.waves]).toEqual([2 * inputs.length, 2 * inputs.length]);
    expect(pairs.device.commits).toBe(2 * inputs.length - 1); expect(pairs.device.discards).toBe(0);
    // One step alone, or a pair whose water has gone over to the processor, as before.
    await advance(pairs, idle, undefined, 1, true);
    pairs.device.failStep = true; await pairs.runner.simulation.discardWaterPrefetch();
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    await advance(pairs, idle, undefined, 2, true);
    expect(thrown[0].done().foam.slice(inputs.length)).toEqual([SURF_ZONE_STEP, SURF_ZONE_STEP, SURF_ZONE_STEP]);
    await single.runner.simulation.discardWaterPrefetch(); single.device.dispose();
  });

  it('tells of a fall in the first step of a pair drawn once with the speed of that step', async () => {
    const opts = { rider: true, renderSpacing: 2 };
    const pairs = await arm(true, canyon.seed, canyon, opts), single = await arm(true, canyon.seed, canyon, opts);
    for (const { runner } of [pairs, single]) {
      const inner = runner as unknown as { stepBodies(...args: unknown[]): void }, step = inner.stepBodies.bind(runner);
      let steps = 0;
      inner.stepBodies = (...args) => { step(...args); steps += 1; if (steps === 3) runner.session!.separate(); };
    }
    const place = { x: pairs.runner.focus.x, z: pairs.runner.focus.z, heading: 0, speed: 5, phase: 'standing' as const };
    const told = (one: Arm) => { const reply = one.replies.at(-1)!; if (reply.type !== 'snapshot') throw new Error('not a snapshot'); return reply.snapshot.status.ride; };
    for (const input of [{ ...idle, place }, idle, idle]) {
      await advance(pairs, input, undefined, 2, true);
      await advance(single, input); await advance(single, idle);
      expect(told(pairs)).toEqual(told(single));
    }
    expect(told(pairs)!.broke!.speed).toBeGreaterThan(0);
    for (const one of [pairs, single]) { await one.runner.simulation.discardWaterPrefetch(); one.device.dispose(); }
  });

  it('publishes current state with latest controls and invalidates future water for remote, zero, multi and restore requests', async () => {
    const solo = await arm(true), generic = await arm(false);
    const place = { x: solo.runner.focus.x, z: solo.runner.focus.z, heading: 0, speed: 1, phase: 'prone' as const };
    const inputs: RideRequest[] = [{ ...idle, paddle: true, place }, { ...idle, paddle: true, steer: 0.5, trim: 0.1 }, { ...idle, popUp: true, steer: -0.3 }];
    for (const input of inputs) {
      await advance(generic, input); await advance(solo, input); sameState(solo, generic);
      expect(solo.events.slice(-2)).toEqual(['prepare', 'snapshot']);
      [FIELD.H, FIELD.QX, FIELD.QZ].forEach((index, k) => exact(solo.device.preparedInputs.at(-1)![k], Float32Array.from(field(solo.device.solver, index)), `after CPU feedback ${index}`));
    }
    expect(solo.sessionCalls.mock.calls.map(([, , input]) => input)).toEqual(inputs);
    expect(solo.device.normalSteps).toBe(1); expect(solo.device.commits).toBe(2); expect(generic.device.prepares).toBe(0);
    const before = solo.runner.simulation.exportState();
    await solo.core.handle({ type: 'exportState', id: 7 });
    const reply = solo.replies.at(-1)!; if (reply.type !== 'state') throw new Error('state reply missing');
    exact(await decompress(reply.bytes, reply.deflated), encodeSurfZoneState(before), 'held current export');
    sameSea(solo.runner.simulation.exportState(), before);
    expect(solo.device.commits).toBe(2); // Export/pause cannot publish the future packet.
    const reactions = Float32Array.of(place.x, place.z, 90, -40);
    await advance(solo, { ...idle, paddle: true }, reactions); await advance(generic, { ...idle, paddle: true }, reactions); sameState(solo, generic);
    expect(solo.device.discards).toBe(1); expect(solo.device.rebases).toBe(2);
    await advance(solo, idle); await advance(generic, idle); sameState(solo, generic);
    expect(solo.runner.simulation.hasWaterPrefetch).toBe(true);
    const time = solo.device.solver.time;
    await advance(solo, idle, undefined, 0); await advance(generic, idle, undefined, 0); sameState(solo, generic);
    expect(solo.device.solver.time).toBe(time); expect(solo.device.discards).toBe(2);
    await advance(solo, idle); await advance(generic, idle); sameState(solo, generic);
    await advance(solo, { ...idle, popUp: true }, undefined, 2); await advance(generic, { ...idle, popUp: true }, undefined, 2); sameState(solo, generic);
    // Two steps in one go keep the water sent ahead (sea-step-30, 2026-12-26).
    expect(solo.device.discards).toBe(2); expect(solo.runner.simulation.hasWaterPrefetch).toBe(true);
    const pending = gate(); solo.device.wait = pending.promise;
    await advance(solo, idle); await advance(generic, idle); sameState(solo, generic);
    const restored = generic.runner.simulation.exportState(); restored.arrays.h[5] += 0.05;
    const bytes = encodeSurfZoneState(restored), count = solo.replies.filter((r) => r.type === 'snapshot').length;
    const importing = solo.core.handle({ type: 'restore', sea: bytes.slice() });
    const next = advance(solo, { ...idle, paddle: true });
    expect(solo.replies.filter((r) => r.type === 'snapshot')).toHaveLength(count);
    pending.release(); solo.device.wait = undefined; await importing; await next;
    await generic.core.handle({ type: 'restore', sea: bytes.slice() }); await advance(generic, { ...idle, paddle: true }); sameState(solo, generic);
    expect(solo.device.discards).toBe(3);
    await solo.runner.simulation.discardWaterPrefetch(); solo.device.dispose(); generic.device.dispose();
  });

  it('falls back only on the next requested positive step after private preparation fails', async () => {
    const warning = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const solo = await arm(true), generic = await arm(false); solo.device.failPrepare = true;
    await advance(solo, idle); await advance(generic, idle); sameState(solo, generic);
    expect(solo.device.disposed).toBe(false); expect(warning).not.toHaveBeenCalled(); expect(solo.device.solver.time).toBe(SURF_ZONE_STEP);
    await advance(solo, idle, undefined, 0); await advance(generic, idle, undefined, 0); sameState(solo, generic);
    expect(solo.device.disposed).toBe(false); expect(warning).not.toHaveBeenCalled(); expect(solo.device.solver.time).toBe(SURF_ZONE_STEP);
    generic.device.failStep = true;
    await advance(solo, { ...idle, paddle: true }); await advance(generic, { ...idle, paddle: true }); sameState(solo, generic);
    expect(solo.device.disposed).toBe(true); expect(solo.runner.simulation.device).toBeUndefined(); expect(warning).toHaveBeenCalledTimes(2);
  });

  it('retires a pending result across superseding starts without publishing future time or an intermediate sea', async () => {
    const solo = await arm(true), pending = gate(); solo.device.wait = pending.promise;
    await advance(solo, idle); const time = solo.device.solver.time;
    const first = solo.core.handle({ type: 'start', config: { ...config, seed: 7 }, options, soloOneStep: true });
    const second = solo.core.handle({ type: 'start', config: { ...config, seed: 9 }, options, soloOneStep: true });
    expect(solo.replies.filter((r) => r.type === 'ready')).toHaveLength(1);
    pending.release(); await first; await second;
    expect(solo.device.solver.time).toBe(time); expect(solo.device.commits).toBe(0); expect(solo.device.discards).toBe(1);
    expect(solo.device.disposed).toBe(true); expect(solo.device.held).toBe(false);
    expect(solo.replies.filter((r) => r.type === 'ready')).toHaveLength(2);
    const current = (solo.core as unknown as { runner: SurfZoneRunner }).runner;
    expect(current.config.seed).toBe(9); expect(current.simulation.solver.time).toBe(0);
    solo.devices.forEach((d) => d.dispose());
  });
});
