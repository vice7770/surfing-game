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
  spot: 'pool', poolWaves: 'barrel', stage: 2, seed: 3, significantHeight: 1.4, peakPeriod: 16, directionDegrees: 0,
  spreading: 24, tide: 0.5, windSpeed: 0, componentCount: 2, alongShore: 12, dx: 2,
  fineSpacing: 2, coarseSpacing: 8, spinUpPeriods: 0,
};
const options = { rider: true, renderSpacing: 2, barrelCases: [encodeCase(tubeCase(0.3))] };
type Solver = Pick<BoussinesqSolver, 'h' | 'qx' | 'qz' | 'bed' | 'time' | 'surfaceRiseRate' | 'breakingStrength' | 'breakingAge'
  | 'viscosity' | 'predictor' | 'plungeHold' | 'plungeVersion' | 'deviceLayout' | 'adoptDeviceStep' | 'waterHeld' | 'step'>;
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
    this.solver.waterHeld();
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
  it.each([
    ['training waves', { poolWaves: 'training' }], ['A-frame', { poolWaves: 'barrel', poolBarrel: 'aframe' }], ['straight reef, its lip thrown', { poolWaves: 'barrel', sweptBarrel: false }],
  ] as const)('steps a ridden sea on the pool\'s %s exactly as the ordinary device path', async (_name, pool) => {
    const sea: SurfZoneConfig = { ...canyon, spot: 'pool', ...pool, significantHeight: 2, spinUpPeriods: 1, componentCount: 8 };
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

  // `?waterAhead=one` (docs/research/m1-30fps-2026-12-25/WATER-AHEAD.md, 2026-12-28).
  describe('sent ahead of the pushes', () => {
    const opts = { rider: true, renderSpacing: 2 };
    const inputs: RideRequest[] = [idle, { ...idle, paddle: true }, { ...idle, paddle: true, steer: 0.4 }, { ...idle, popUp: true, steer: -0.3 }, { ...idle, steer: 0.5 }, idle, idle];
    /** The rider put on the water of this small sea first. */
    const from = ({ runner: { focus } }: Arm): RideRequest[] => inputs.map((input, n) => (n > 0 ? input : { ...input, place: { x: focus.x, z: focus.z, heading: 0, speed: 2, phase: 'prone' } }));
    /** The same by hand on the ordinary path: a step's pushes come out of the water before it moves, and go into what it has become. */
    function byHand(one: Arm) {
      const solver = one.runner.simulation.solver as BoussinesqSolver;
      const given = { pushes: 0, x: 0, z: 0 }, { beforePush } = solver;
      let log: [cell: number, qx: number, qz: number, dqx: number, dqz: number][] = [];
      solver.beforePush = function (cell, dqx, dqz) { log.push([cell, solver.qx[cell], solver.qz[cell], dqx, dqz]); beforePush.call(solver, cell, dqx, dqz); };
      const step = one.device.step.bind(one.device);
      one.device.step = async (dt) => {
        const pushes = log; log = [];
        for (const [cell, qx, qz] of [...pushes].reverse()) { solver.qx[cell] = qx; solver.qz[cell] = qz; }
        await step(dt);
        for (const [cell, , , dqx, dqz] of pushes) {
          expect(solver.h[cell]).toBeGreaterThan(1e-4);
          solver.qx[cell] += dqx; solver.qz[cell] += dqz;
          given.pushes += 1; given.x += dqx; given.z += dqz;
        }
      };
      return given;
    }

    it('gives each push to the water one step later, whole and once, one step or two at a time', async () => {
      for (const steps of [1, 2]) {
        const ahead = await arm(true, canyon.seed, { ...canyon, waterAhead: 'one' }, opts), late = await arm(false, canyon.seed, canyon, opts);
        const given = byHand(late);
        for (const input of from(ahead)) { await advance(late, input, undefined, steps); await advance(ahead, input, undefined, steps); sameState(ahead, late); }
        expect(given.pushes).toBeGreaterThan(100); expect(Math.hypot(given.x, given.z)).toBeGreaterThan(0);
        // The next water leaves as this one comes in, before the bodies' step.
        expect(ahead.events.slice(-3)).toEqual(['commit', 'prepare', 'snapshot']);
        expect(ahead.device.normalSteps).toBe(1); expect(ahead.device.commits).toBe(steps * inputs.length - 1); expect(ahead.device.discards).toBe(0);
        await ahead.runner.simulation.discardWaterPrefetch(); ahead.device.dispose(); late.device.dispose();
      }
    });

    it('is another sea than today\'s, and leaves the Wave Pool and a sea without the card as they are', async () => {
      const ahead = await arm(true, canyon.seed, { ...canyon, waterAhead: 'one' }, opts), today = await arm(true, canyon.seed, canyon, opts);
      for (const input of from(ahead)) { await advance(ahead, input); await advance(today, input); }
      expect(() => sameState(ahead, today)).toThrow();
      const pool = await arm(true, config.seed, { ...config, waterAhead: 'one' }), before = await arm(true);
      const alone = await arm(false, canyon.seed, { ...canyon, waterAhead: 'one' }, opts), asToday = await arm(false, canyon.seed, canyon, opts);
      for (const one of [pool, before, alone, asToday]) for (const input of from(one)) await advance(one, input);
      sameState(pool, before); sameState(alone, asToday);
      for (const one of [ahead, today, pool, before]) await one.runner.simulation.discardWaterPrefetch();
      for (const { device } of [ahead, today, pool, before, alone, asToday]) device.dispose();
    });

    it('is the same sea whatever goes together for a picture, also when the limit changes in the middle of a ride', async () => {
      const sea: SurfZoneConfig = { ...canyon, waterAhead: 'one' }, mixed = await arm(true, sea.seed, sea, opts), single = await arm(true, sea.seed, sea, opts);
      for (const [n, input] of from(mixed).entries()) {
        await advance(single, input); await advance(single, { ...input, popUp: false, place: undefined });
        if (n % 3 === 2) { await advance(mixed, input); await advance(mixed, { ...input, popUp: false, place: undefined }); } else await advance(mixed, input, undefined, 2, n % 3 === 0);
        const [a, b] = [mixed, single].map((one) => one.runner.simulation.solver as BoussinesqSolver);
        for (const index of DEVICE_READBACK) exact(field(a, index), field(b, index), `field ${index}`);
        const [u, v] = [mixed, single].map(({ runner: { board } }) => [...board!.position.toArray(), ...board!.velocity.toArray(), ...board!.orientation.toArray()]);
        expect(u).toEqual(v);
      }
      for (const one of [mixed, single]) { expect(one.device.discards).toBe(0); await one.runner.simulation.discardWaterPrefetch(); one.device.dispose(); }
    });

    it('loses no push and counts none twice when the water sent ahead is thrown away: a restore, another player, a write that is no push, a lost card', async () => {
      vi.spyOn(console, 'warn').mockImplementation(() => {});
      const reactions = (one: Arm) => Float32Array.of(one.runner.focus.x, one.runner.focus.z, 90, -40);
      for (const why of ['restore', 'remote', 'write', 'card'] as const) {
        const ahead = await arm(true, canyon.seed, { ...canyon, waterAhead: 'one' }, opts), plain = await arm(false, canyon.seed, canyon, { renderSpacing: 2 });
        for (const input of from(ahead)) await advance(ahead, input);
        expect(ahead.runner.simulation.hasWaterPrefetch).toBe(true); expect(ahead.device.discards).toBe(0);
        // The water as it stands holds every push so far: the next step starts from it, on today's path.
        const { solver } = ahead.device as unknown as { solver: BoussinesqSolver };
        if (why === 'write') { solver.h[5] += 0.05; solver.markWater(5); }
        const now = ahead.runner.simulation.exportState();
        if (why === 'restore') await ahead.core.handle({ type: 'restore', sea: encodeSurfZoneState(now) });
        plain.runner.simulation.importState(why === 'restore' ? ahead.runner.simulation.exportState() : now);
        if (why === 'card') { ahead.device.failStep = true; ahead.device.kernels.pop(); plain.runner.simulation.device = undefined; }
        await advance(ahead, idle, why === 'remote' ? reactions(ahead) : undefined);
        // Only the water's own step is compared: the surfer of the one pushes after it.
        await plain.core.handle({ type: 'advance', steps: 1, buffers: plain.buffer, input: idle, ...(why === 'remote' ? { reactions: reactions(ahead) } : {}) });
        const other = plain.runner.simulation.solver as BoussinesqSolver;
        exact(solver.h, other.h, `${why}: the heights`); expect(solver.time).toBe(other.time);
        expect(ahead.device.commits).toBe(inputs.length - 1); expect(ahead.runner.simulation.device === undefined).toBe(why === 'card');
        ahead.device.kernels = [...STEP_KERNELS]; await ahead.runner.simulation.discardWaterPrefetch(); ahead.device.dispose(); plain.device.dispose();
      }
    });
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
