import { describe, expect, it, vi } from 'vitest';
import type { SurfZoneConfig } from '../wave/SurfZoneSimulation';
import { LIP_HIT_STRIDE, LIP_STRIDE, STROKE_HIT_STRIDE, SURF_ZONE_STEP, type SurfZoneRunner } from '../wave/SurfZoneRunner';
import { SPRAY_STRIDE } from '../wave/SprayCloud';
import { FRONT_STRIDE } from '../wave/barrel/frontRecords';
import { TUBE_STRIDE } from '../wave/tubeTable';
import { CURL_STRIDE } from '../wave/SpillingCurl';
import { decompress, encodeSurfZoneState } from '../wave/surfZoneState';
import { LocalSurfZone, type SurfZoneSnapshot } from './SurfZoneHost';
import { SurfZoneWorkerCore, type SurfZoneRequest, type SurfZoneReply } from './SurfZoneWorkerCore';
import { MAX_QUEUED_STEPS, WorkerSurfZone, type WorkerPort } from './WorkerSurfZone';

const config: SurfZoneConfig = {
  spot: 'point', seed: 4, significantHeight: 1.4, peakPeriod: 9, directionDegrees: 20, spreading: 24, tide: 0,
  componentCount: 8, alongShore: 40, dx: 2, fineSpacing: 2, coarseSpacing: 4, spinUpPeriods: 1,
};

/** Everything a snapshot shows, less the wall-clock step time. */
const shown = (snapshot: SurfZoneSnapshot) => ({
  surface: Array.from(snapshot.surface),
  flow: Array.from(snapshot.flow),
  lip: Array.from(snapshot.lip.subarray(0, snapshot.lipCount * 3)),
  bubbles: Array.from(snapshot.bubbles.subarray(0, snapshot.bubbleCount * 3)),
  board: Array.from(snapshot.board),
  rider: Array.from(snapshot.rider),
  status: { ...snapshot.status, stepMs: 0, pipelineMs: undefined },
});

/** A worker stand-in: the real core behind asynchronous message delivery. */
class FakePort implements WorkerPort {
  onmessage: ((event: MessageEvent<SurfZoneReply>) => void) | null = null;
  onerror: ((event: ErrorEvent) => void) | null = null;
  readonly requests: SurfZoneRequest[] = [];
  terminated = false;
  private readonly core = new SurfZoneWorkerCore((reply) => queueMicrotask(() => this.onmessage?.({ data: reply } as MessageEvent<SurfZoneReply>)));

  postMessage(request: SurfZoneRequest): void {
    this.requests.push(request);
    queueMicrotask(() => this.core.handle(request));
  }

  terminate(): void {
    this.terminated = true;
  }
}

/** Executes the real synchronous core only when a test completes an advance. */
class ControlledPort implements WorkerPort {
  onmessage: ((event: MessageEvent<SurfZoneReply>) => void) | null = null;
  onerror: ((event: ErrorEvent) => void) | null = null;
  readonly requests: SurfZoneRequest[] = [];
  terminated = false;
  private readonly queued: Extract<SurfZoneRequest, { type: 'advance' | 'input' }>[] = [];
  /** Whether a second advance may lie here (`orderAhead`). */
  waiting = false;
  private readonly replies: SurfZoneReply[] = [];
  /** What a test changes in the snapshots, counted from the first after the start. */
  change?: (snapshot: SurfZoneSnapshot, k: number) => void;
  private answers = 0;
  private readonly core = new SurfZoneWorkerCore((reply) => {
    if (reply.type === 'snapshot') this.change?.(reply.snapshot, this.answers++);
    this.replies.push(reply);
  });

  postMessage(request: SurfZoneRequest): void {
    this.requests.push(request);
    if (request.type === 'advance' || request.type === 'input') this.queued.push(request);
    else this.core.handle(request);
  }

  deliverReady(): void {
    this.deliver();
  }

  completeAdvance(): void {
    let request = this.queued.shift();
    for (; request?.type === 'input'; request = this.queued.shift()) this.core.handle(request);
    if (!request) throw new Error('No advance in flight');
    expect(this.queued.filter(({ type }) => type === 'advance').length).toBeLessThanOrEqual(this.waiting ? 1 : 0);
    this.core.handle(request);
    this.deliver();
  }

  terminate(): void {
    this.terminated = true;
  }

  private deliver(): void {
    const reply = this.replies.shift();
    if (!reply) throw new Error('No reply ready');
    this.onmessage?.({ data: reply } as MessageEvent<SurfZoneReply>);
  }
}

const settle = () => new Promise((resolve) => setTimeout(resolve, 0));

describe('the groove the board cuts (`?boardGroove=on`)', () => {
  const ride = async (extra: Partial<SurfZoneConfig>) => {
    const replies: { data: SurfZoneReply; keys: string[]; arrays: number }[] = [];
    const core = new SurfZoneWorkerCore((reply, transfer) => {
      if ('snapshot' in reply) replies.push({ data: reply, keys: Object.keys(reply.snapshot).sort(), arrays: transfer?.length ?? 0 });
    });
    core.handle({ type: 'start', config: { ...config, ...extra }, options: { rider: true } });
    const first = replies[0].data as Extract<SurfZoneReply, { type: 'ready' }>;
    core.handle({ type: 'advance', steps: 5, buffers: first.snapshot, input: { paddle: true, popUp: false, steer: 0, retry: false } });
    return replies;
  };

  it('is in the messages only with the switch on, and changes nothing else in them', async () => {
    const off = await ride({});
    const on = await ride({ boardGroove: 'on' });
    expect(off).toHaveLength(2);
    off.forEach((reply, i) => {
      expect(reply.keys.filter((key) => key.startsWith('groove'))).toEqual([]);
      expect(on[i].keys.filter((key) => !key.startsWith('groove'))).toEqual(reply.keys);
      expect(on[i].arrays).toBe(reply.arrays + 1);
      expect(shown((on[i].data as { snapshot: SurfZoneSnapshot }).snapshot)).toEqual(shown((reply.data as { snapshot: SurfZoneSnapshot }).snapshot));
    });
  });
});

describe('SurfZoneWorkerCore', () => {
  it('replies with the same start data and snapshots as the in-page surf zone, transferring the buffers', () => {
    const replies: { reply: SurfZoneReply; transfer: Transferable[] }[] = [];
    const core = new SurfZoneWorkerCore((reply, transfer) => replies.push({ reply, transfer }));
    const local = new LocalSurfZone(config, { rider: true });
    core.handle({ type: 'start', config, options: { rider: true } });
    const ready = replies[0].reply;
    if (ready.type !== 'ready') throw new Error('expected ready');
    expect(ready.init.grid).toEqual(local.init.grid);
    expect(Array.from(ready.init.bed)).toEqual(Array.from(local.init.bed));
    expect(ready.init.focus).toEqual(local.init.focus);
    expect(shown(ready.snapshot)).toEqual(shown(local.snapshot));
    const { status: _status, ...buffers } = ready.snapshot;
    const input = { paddle: true, popUp: false, steer: 0.5, retry: false };
    core.handle({ type: 'advance', steps: 45, buffers, input });
    local.advance(45, input);
    const snapshot = replies[1].reply;
    if (snapshot.type !== 'snapshot') throw new Error('expected snapshot');
    expect(shown(snapshot.snapshot)).toEqual(shown(local.snapshot));
    expect(snapshot.snapshot.board[7]).toBe(1);
    expect(snapshot.snapshot.rider[23]).toBe(1);
    expect(replies[1].transfer).toEqual([
      buffers.surface.buffer, buffers.flow.buffer, buffers.lip.buffer, buffers.bubbles.buffer, buffers.spray.buffer, buffers.board.buffer, buffers.rider.buffer,
      buffers.lipHits.buffer, buffers.strokeHits.buffer, buffers.roar.buffer, buffers.tubes.buffer, buffers.reaction.buffer, buffers.aeration.buffer,
      buffers.front.buffer, buffers.roller.buffer, buffers.rollerLook.buffer, buffers.curl.buffer, buffers.sheets.buffer, buffers.zone.buffer,
      // The steep pocket's lanes travel with every snapshot (empty at a sea without it).
      buffers.pocket.buffer,
    ]);
    // S1: the paddler's strokes reach the snapshot for sound, as the in-page surf zone reports them.
    expect(snapshot.snapshot.strokeHitCount).toBe(local.snapshot.strokeHitCount);
  });

  it('spins the sea up on its device before it reports ready', async () => {
    const replies: SurfZoneReply[] = [];
    let deviceSteps = 0;
    let stepsAtReady = -1;
    const worker = new SurfZoneWorkerCore((reply) => {
      if (reply.type === 'ready') stepsAtReady = deviceSteps;
      replies.push(reply);
    }, async (solver) => ({
      // A stand-in device that takes the CPU solver's own step.
      step: async (dt: number) => {
        deviceSteps += 1;
        solver.step(dt);
      },
      dispose() {},
    }));
    await worker.handle({ type: 'start', config, options: { rider: true } });
    expect(stepsAtReady).toBeGreaterThan(20);
    const ready = replies[0];
    if (ready.type !== 'ready') throw new Error('expected ready');
    const local = new LocalSurfZone(config, { rider: true });
    expect(shown(ready.snapshot)).toEqual({ ...shown(local.snapshot), status: { ...shown(local.snapshot).status, compute: 'gpu' } });
  });

  it('steps the water on a device when given one, replying once it is done', async () => {
    // A stand-in device that takes the CPU solver's own step, asynchronously.
    const created: string[] = [];
    const core = (compute?: 'auto' | 'cpu') => {
      const replies: SurfZoneReply[] = [];
      const worker = new SurfZoneWorkerCore((reply) => replies.push(reply), async (solver) => {
        created.push(compute ?? 'auto');
        return { step: async (dt: number) => solver.step(dt), dispose() {} };
      });
      return { worker, replies };
    };
    const { worker, replies } = core();
    const local = new LocalSurfZone(config, { rider: true });
    await worker.handle({ type: 'start', config, options: { rider: true } });
    const ready = replies[0];
    if (ready.type !== 'ready') throw new Error('expected ready');
    expect(ready.snapshot.status.compute).toBe('gpu');
    const { status: _status, ...buffers } = ready.snapshot;
    const input = { paddle: true, popUp: false, steer: 0.5, retry: false };
    const pending = worker.handle({ type: 'advance', steps: 30, buffers, input });
    expect(replies).toHaveLength(1);
    await pending;
    local.advance(30, input);
    const snapshot = replies[1];
    if (snapshot.type !== 'snapshot') throw new Error('expected snapshot');
    expect(shown(snapshot.snapshot)).toEqual({ ...shown(local.snapshot), status: { ...shown(local.snapshot).status, compute: 'gpu' } });
    const cpu = core('cpu');
    await cpu.worker.handle({ type: 'start', config: { ...config, compute: 'cpu' }, options: { rider: true } });
    expect(created).toEqual(['auto']);
    expect(cpu.replies[0].type === 'ready' && cpu.replies[0].snapshot.status.compute).toBe('cpu');
  });

  it.each(['cpu', 'device'] as const)('keeps two %s fixed steps equivalent to two single advances, retaining both steps\' events', async (backend) => {
    const make = async () => {
      const replies: SurfZoneReply[] = [];
      const core = new SurfZoneWorkerCore((reply) => replies.push(reply), backend === 'device'
        ? async (solver) => ({ step: async (dt: number) => solver.step(dt), dispose() {} }) : undefined);
      await core.handle({ type: 'start', config, options: { rider: true } });
      const ready = replies[0];
      if (ready.type !== 'ready') throw new Error('expected ready');
      const runner = (core as unknown as { runner: SurfZoneRunner }).runner;
      const fixedSteps: number[] = [];
      const record = (dt: number) => {
        fixedSteps.push(dt);
        const n = fixedSteps.length;
        // A deterministic landing each step exercises the real sound queue and visual particle paths.
        runner.simulation.lipImpacts.push({ x: n, z: -50, volume: n * 0.25, vx: n, vy: -5, vz: 3 });
      };
      if (backend === 'device') {
        const step = runner.simulation.stepAsync.bind(runner.simulation);
        vi.spyOn(runner.simulation, 'stepAsync').mockImplementation(async (dt) => { await step(dt); record(dt); });
      } else {
        const step = runner.simulation.step.bind(runner.simulation);
        vi.spyOn(runner.simulation, 'step').mockImplementation((dt) => { step(dt); record(dt); });
      }
      const sessionSteps = vi.spyOn(runner.session!, 'step');
      const { status: _status, ...buffers } = ready.snapshot;
      return { core, runner, replies, buffers, fixedSteps, sessionSteps };
    };
    const batch = await make(), single = await make();
    const place = { x: 1, z: -50, heading: 0, speed: 1, phase: 'prone' as const };
    const input = { paddle: true, popUp: true, steer: 0.2, retry: true, place };
    await batch.core.handle({ type: 'advance', steps: 2, buffers: batch.buffers, input });
    await single.core.handle({ type: 'advance', steps: 1, buffers: single.buffers, input });
    const first = single.replies[1];
    if (first.type !== 'snapshot') throw new Error('expected snapshot');
    const firstLip = Array.from(first.snapshot.lipHits.subarray(0, first.snapshot.lipHitCount * LIP_HIT_STRIDE));
    const firstStroke = Array.from(first.snapshot.strokeHits.subarray(0, first.snapshot.strokeHitCount * STROKE_HIT_STRIDE));
    const firstKnock = first.snapshot.status.ride?.knock ?? 0;
    await single.core.handle({ type: 'advance', steps: 1, buffers: single.buffers,
      input: { ...input, popUp: false, retry: false, place: undefined } });
    const a = batch.replies[1], b = single.replies[2];
    if (a.type !== 'snapshot' || b.type !== 'snapshot') throw new Error('expected snapshots');
    expect(batch.replies).toHaveLength(2); // Ready, then one latest-state publication for two steps.
    expect(batch.fixedSteps).toEqual([SURF_ZONE_STEP, SURF_ZONE_STEP]);
    expect(single.fixedSteps).toEqual(batch.fixedSteps);
    expect(batch.sessionSteps.mock.calls.map(([dt, _water, request]) => ({ dt, request })))
      .toEqual(single.sessionSteps.mock.calls.map(([dt, _water, request]) => ({ dt, request })));
    expect(batch.sessionSteps.mock.calls[0][2]).toMatchObject({ paddle: true, popUp: true, retry: true, place });
    expect(batch.sessionSteps.mock.calls[1][2]).toMatchObject({ paddle: true, popUp: false, retry: false, place: undefined });
    expect(batch.runner.simulation.exportState()).toEqual(single.runner.simulation.exportState());
    const active = (snapshot: SurfZoneSnapshot) => ({
      ...shown(snapshot),
      lip: Array.from(snapshot.lip.subarray(0, snapshot.lipCount * LIP_STRIDE)),
      tubes: Array.from(snapshot.tubes.subarray(0, snapshot.tubeCount * TUBE_STRIDE)),
      spray: Array.from(snapshot.spray.subarray(0, snapshot.sprayCount * SPRAY_STRIDE)),
      aeration: Array.from(snapshot.aeration),
      front: Array.from(snapshot.front.subarray(0, snapshot.frontCount * FRONT_STRIDE)),
      roller: Array.from(snapshot.roller),
      curl: Array.from(snapshot.curl.subarray(0, snapshot.curlCount * CURL_STRIDE)),
      roar: Array.from(snapshot.roar),
    });
    const finalSingle = active(b.snapshot);
    if (finalSingle.status.ride) finalSingle.status.ride.knock = Math.max(firstKnock, finalSingle.status.ride.knock);
    expect(active(a.snapshot)).toEqual(finalSingle);
    expect(a.snapshot.lipHitCount).toBe(2);
    expect(Array.from(a.snapshot.lipHits.subarray(0, a.snapshot.lipHitCount * LIP_HIT_STRIDE)))
      .toEqual([...firstLip, ...b.snapshot.lipHits.subarray(0, b.snapshot.lipHitCount * LIP_HIT_STRIDE)]);
    expect(Array.from(a.snapshot.strokeHits.subarray(0, a.snapshot.strokeHitCount * STROKE_HIT_STRIDE)))
      .toEqual([...firstStroke, ...b.snapshot.strokeHits.subarray(0, b.snapshot.strokeHitCount * STROKE_HIT_STRIDE)]);
    expect(a.snapshot.status.ride?.resets).toBe(2);
  });
});

describe('SurfZoneWorkerCore restore (L2)', () => {
  it('restores after the step under way, so the next advance starts from the restored sea', async () => {
    let release: (() => void) | undefined;
    // The device spins the sea up freely; once it is ready, each step waits to be released.
    let held = false;
    const replies: SurfZoneReply[] = [];
    const worker = new SurfZoneWorkerCore((reply) => replies.push(reply), async (solver) => ({
      step: (dt: number) => {
        if (!held) {
          solver.step(dt);
          return Promise.resolve();
        }
        return new Promise<void>((resolve) => { release = () => { solver.step(dt); resolve(); }; });
      },
      dispose() {},
    }));
    await worker.handle({ type: 'start', config, options: {} });
    held = true;
    const ready = replies[0];
    if (ready.type !== 'ready') throw new Error('expected ready');
    const local = new LocalSurfZone(config);
    const recorded = encodeSurfZoneState(local.runner.simulation.exportState());
    const { status: _status, ...buffers } = ready.snapshot;
    const stepping = worker.handle({ type: 'advance', steps: 1, buffers });
    const restoring = worker.handle({ type: 'restore', sea: recorded.slice() });
    // The restore waits for the step under way.
    await Promise.resolve();
    release!();
    await stepping;
    await restoring;
    const { status: _s, ...next } = (replies[1] as Extract<SurfZoneReply, { type: 'snapshot' }>).snapshot;
    const after = worker.handle({ type: 'advance', steps: 1, buffers: next });
    release!();
    await after;
    local.restore(recorded.slice());
    local.advance(1);
    const shownAfter = (replies[2] as Extract<SurfZoneReply, { type: 'snapshot' }>).snapshot;
    expect(Array.from(shownAfter.surface)).toEqual(Array.from(local.snapshot.surface));
  });
});

describe('WorkerSurfZone', () => {
  it('explicit two-step batching drains a lone step then a held backlog without replaying presses or reactions', async () => {
    const port = new ControlledPort();
    const host = new WorkerSurfZone(config, port, { rider: true }, { maxBatchSteps: 2 });
    port.deliverReady();
    await host.ready;
    const place = { x: 1, z: -50, heading: 0, speed: 1, phase: 'prone' as const };
    host.advance(1, { paddle: false, popUp: false, steer: 0, retry: false }, Float32Array.of(1, 2, 3, 4));
    host.advance(3, { paddle: false, popUp: true, steer: 0.1, retry: true, place }, Float32Array.of(5, 6, 7, 8));
    // A newer held input changes the controls, while pending presses and placement survive until dispatched.
    host.advance(0, { paddle: true, popUp: false, steer: 0.4, retry: false }, Float32Array.of(9, 10, 11, 12));
    const advances = () => port.requests.filter((request) => request.type === 'advance');
    expect(advances().map((request) => request.steps)).toEqual([1]);
    expect(host.outstandingSteps).toBe(4);
    expect(Array.from(advances()[0].reactions!)).toEqual([1, 2, 3, 4]);
    port.completeAdvance();
    expect(advances().map((request) => request.steps)).toEqual([1, 2]);
    expect(host.outstandingSteps).toBe(3);
    expect(advances()[1].input).toEqual({ paddle: true, popUp: true, steer: 0.4, retry: true, place });
    expect(Array.from(advances()[1].reactions!)).toEqual([5, 6, 7, 8, 9, 10, 11, 12]);
    port.completeAdvance();
    expect(advances().map((request) => request.steps)).toEqual([1, 2, 1]);
    expect(host.outstandingSteps).toBe(1);
    expect(advances()[2].input).toEqual({ paddle: true, popUp: false, steer: 0.4, retry: false, place: undefined });
    expect(advances()[2].reactions).toBeUndefined();
    port.completeAdvance();
    expect(host.outstandingSteps).toBe(0);
    host.dispose();
  });

  // `?snapshotPace=picture` (sea-step-30, 2026-12-26).
  it('sends the waiting steps of a picture together once asked to, in the solo sea and not in a room', async () => {
    for (const [options, sent] of [[{}, [1, 2, 1]], [{ maxBatchSteps: 1 }, [1, 1, 1, 1]]] as const) {
      const port = new ControlledPort();
      const host = new WorkerSurfZone(config, port, {}, options);
      port.deliverReady();
      await host.ready;
      host.stepTogether(2);
      host.advance(1);
      host.advance(3);
      for (let k = 0; k < sent.length; k += 1) port.completeAdvance();
      expect(port.requests.flatMap((request) => request.type === 'advance' ? [request.steps] : [])).toEqual(sent);
      host.dispose();
    }
  });

  // `?snapshotPace=once` (2026-12-26).
  it('says that a pair is drawn once, and never of a single step', async () => {
    const port = new ControlledPort();
    const host = new WorkerSurfZone(config, port, {}, {});
    port.deliverReady();
    await host.ready;
    host.stepTogether(2, true);
    host.advance(1);
    host.advance(2);
    port.completeAdvance();
    host.stepTogether(2);
    host.advance(2);
    port.completeAdvance();
    expect(port.requests.flatMap((request) => (request.type === 'advance' ? [[request.steps, request.drawnOnce]] : []))).toEqual([[1, undefined], [2, true], [2, undefined]]);
    host.dispose();
  });

  // `?seaOrders=two` (2026-12-26).
  describe('the next order already in the mailbox (`orderAhead`)', () => {
    type Advance = Extract<SurfZoneRequest, { type: 'advance' }>;
    const sent = (port: ControlledPort) => port.requests.filter((request): request is Advance => request.type === 'advance');
    const idle = { paddle: false, popUp: false, steer: 0, retry: false };
    const open = async (options: ConstructorParameters<typeof WorkerSurfZone>[3] = {}, ahead = true) => {
      const port = new ControlledPort();
      port.waiting = ahead;
      const host = new WorkerSurfZone(config, port, {}, options);
      if (ahead) host.orderAhead(true);
      port.deliverReady();
      await host.ready;
      host.stepTogether(2, true);
      return { port, host };
    };

    it('sends a second full order as the page asks, never a third, and never splits a pair for it', async () => {
      const { port, host } = await open();
      const steps = () => sent(port).map((request) => request.steps);
      host.advance(2);
      host.advance(1);
      expect(steps()).toEqual([2]); // A single step waits for its other half.
      host.advance(1);
      expect(steps()).toEqual([2, 2]);
      host.advance(4);
      expect(steps()).toEqual([2, 2]);
      expect(host.outstandingSteps).toBe(8);
      // An answer alone sends nothing while another order lies there: its input would grow old in the mailbox.
      port.completeAdvance();
      expect([steps(), host.outstandingSteps]).toEqual([[2, 2], 6]);
      host.advance(1);
      expect(steps()).toEqual([2, 2, 2]);
      port.completeAdvance();
      port.completeAdvance();
      expect(steps()).toEqual([2, 2, 2, 2]);
      port.completeAdvance();
      // Nothing under way: the single step left over goes as ever.
      expect([steps(), host.outstandingSteps]).toEqual([[2, 2, 2, 2, 1], 1]);
      port.completeAdvance();
      host.dispose();
    });

    it('renews the input at each picture while an order waits, with no buffers, and not when none waits', async () => {
      const { port, host } = await open();
      const messages = () => port.requests.slice(1).map((request) => (request.type === 'advance' || request.type === 'input' ? [request.type, request.input!.steer] : [request.type]));
      host.advance(2, { ...idle, steer: 0.1 });
      host.advance(1, { ...idle, steer: 0.2 }); // One under way, half a pair here: nothing waits there.
      host.advance(1, { ...idle, steer: 0.3 });
      host.advance(0, { ...idle, steer: 0.4 });
      host.advance(2, { ...idle, steer: 0.5 });
      host.advance(2); // Nobody steers: nothing to renew.
      expect(messages()).toEqual([['advance', 0.1], ['advance', 0.3], ['input', 0.4], ['input', 0.5]]);
      expect(port.requests.filter(({ type }) => type === 'input').map((request) => Object.keys(request))).toEqual([['type', 'input'], ['type', 'input']]);
      while (host.outstandingSteps) port.completeAdvance();
      host.dispose();
    });

    it('goes back to one order at a time when the pictures\' limit goes from 30 to 60, and loses no push', async () => {
      const { port, host } = await open();
      const messages = () => port.requests.slice(1).map((request) => (request.type === 'advance' || request.type === 'input' ? [request.type, request.input!.steer, request.input!.popUp] : [request.type]));
      host.advance(2, { ...idle, steer: 0.1 });
      host.advance(2, { ...idle, steer: 0.2 });
      host.stepTogether(1, true);
      host.orderAhead(false);
      host.advance(1, { ...idle, steer: 0.3, popUp: true }); // The one that waits already still takes it.
      port.completeAdvance();
      host.advance(1, { ...idle, steer: 0.4 });
      port.completeAdvance();
      host.advance(1, { ...idle, steer: 0.5 });
      expect(messages()).toEqual([['advance', 0.1, false], ['advance', 0.2, false], ['input', 0.3, true], ['advance', 0.4, false]]);
      while (host.outstandingSteps) port.completeAdvance();
      expect(messages().slice(4).every(([type]) => type === 'advance')).toBe(true);
      host.dispose();
    });

    it('lends no buffers twice, answers in order and carries each press once, in the order they were made', async () => {
      const { port, host } = await open();
      const lent = new Set<ArrayBufferLike>();
      const times: number[] = [];
      let taken = 0, most = 0;
      const lend = () => {
        for (const request of sent(port).slice(taken)) {
          taken += 1;
          expect(lent.has(request.buffers.surface.buffer)).toBe(false);
          expect(request.buffers.surface.buffer).not.toBe(host.snapshot.surface.buffer);
          lent.add(request.buffers.surface.buffer);
        }
        most = Math.max(most, lent.size);
      };
      const answer = () => { port.completeAdvance(); lent.delete(host.snapshot.surface.buffer); times.push(host.snapshot.status.seaTime); lend(); };
      const place = { x: 1, z: -40, heading: 0, speed: 5, phase: 'prone' as const };
      const presses = [{ popUp: true }, { retry: true }, { place }, { frontPump: true }, { backFoot: true }, {}, { popUp: true }, {}, {}, {}, {}, {}];
      presses.forEach((press, k) => {
        host.advance(2, { ...idle, steer: k / 100, ...press });
        lend();
        if (k % 3 !== 0) answer();
      });
      while (host.outstandingSteps) answer();
      expect(most).toBe(2);
      expect(times).toEqual([...times].sort((a, b) => a - b));
      expect(new Set(times).size).toBe(times.length);
      // In an order or in a renewal: each is one message.
      const made = port.requests.flatMap((request) => (request.type === 'advance' || request.type === 'input' ? [request.input!] : []));
      expect(port.requests.some(({ type }) => type === 'input')).toBe(true);
      const with_ = (key: keyof (typeof made)[number]) => made.flatMap((input, k) => (input[key] ? [k] : []));
      expect(with_('popUp')).toHaveLength(2);
      for (const key of ['retry', 'place', 'frontPump'] as const) expect(with_(key), key).toHaveLength(1);
      // Held, as ever: down in the message it was down for, and once more after it.
      expect(with_('backFoot')).toEqual([with_('backFoot')[0], with_('backFoot')[0] + 1]);
      const order = [with_('popUp')[0], with_('retry')[0], with_('place')[0], with_('frontPump')[0], with_('backFoot')[0], with_('popUp')[1]];
      expect(order).toEqual([...order].sort((a, b) => a - b));
      host.dispose();
    });

    it('tells in the next snapshot what one that no picture saw told only once, and tells nothing twice', async () => {
      const heard = async (ahead: boolean) => {
        const { port, host } = await open({}, ahead);
        port.waiting = true;
        const knocks = [40, 25, 0, 12], told: { lip: number[][]; strokes: number[][]; knock?: number }[] = [];
        port.change = (snapshot, k) => {
          snapshot.lipHits.set([k, -40, 0.5, 6, 0.1]); snapshot.lipHitCount = 1;
          snapshot.strokeHits.set([k, -50, 20 + k, 0]); snapshot.strokeHitCount = k % 2;
          snapshot.status.ride = { knock: knocks[k] } as SurfZoneSnapshot['status']['ride'];
        };
        // As a picture does: it reads the snapshot, then asks for steps.
        const picture = (steps: number) => {
          const { lipHits, lipHitCount, strokeHits, strokeHitCount, status } = host.snapshot;
          const list = (data: Float32Array, count: number, stride: number) => Array.from({ length: count }, (_, n) => [data[n * stride], data[n * stride + 2]]);
          told.push({ lip: list(lipHits, lipHitCount, LIP_HIT_STRIDE), strokes: list(strokeHits, strokeHitCount, STROKE_HIT_STRIDE), knock: status.ride?.knock });
          host.advance(steps, idle);
        };
        host.advance(4, idle);
        // Both answers are read between two pictures.
        port.completeAdvance();
        port.completeAdvance();
        picture(2);
        port.completeAdvance();
        picture(2);
        port.completeAdvance();
        picture(0);
        host.dispose();
        return told;
      };
      expect(await heard(true)).toEqual([
        { lip: [[0, 0.5], [1, 0.5]], strokes: [[1, 21]], knock: 40 }, { lip: [[2, 0.5]], strokes: [], knock: 0 }, { lip: [[3, 0.5]], strokes: [[3, 23]], knock: 12 },
      ]);
      // As today: what the first of the two told is gone (a fault left as it is without the switch).
      expect((await heard(false))[0]).toEqual({ lip: [[1, 0.5]], strokes: [[1, 21]], knock: 25 });
    });

    it('sends without it, and in a room with it, what it always sent', async () => {
      const play = async (options: ConstructorParameters<typeof WorkerSurfZone>[3], ahead: boolean) => {
        const { port, host } = await open(options, ahead);
        port.waiting = false;
        [2, 1, 3, 2, 0, 5, 1].forEach((steps, k) => { host.advance(steps, { ...idle, steer: k / 10, popUp: k === 2 }); if (k % 2) port.completeAdvance(); });
        while (host.outstandingSteps) port.completeAdvance();
        expect(port.requests.some(({ type }) => type === 'input')).toBe(false);
        const list = sent(port).map(({ steps, input, drawnOnce }) => [steps, input!.steer, input!.popUp, drawnOnce ?? false]);
        host.dispose();
        return list;
      };
      // Recorded from the file before `orderAhead` (0e41fbdaa).
      expect(await play({}, false)).toEqual([
        [2, 0, false, true], [1, 0.1, false, false], [2, 0.3, true, true], [2, 0.5, false, true], [2, 0.6, false, true], [2, 0.6, false, true], [1, 0.6, false, false],
      ]);
      const room = { maxQueuedSteps: 6, maxBatchSteps: 2 };
      expect(await play(room, true)).toEqual(await play(room, false));
    });
  });

  it.each([1, 2])('retains exactly six queued steps in addition to %i in flight, then drains every retained step', async (firstSteps) => {
    const port = new ControlledPort();
    const host = new WorkerSurfZone(config, port, {}, { maxBatchSteps: 2 });
    port.deliverReady();
    await host.ready;
    host.advance(firstSteps);
    host.advance(20);
    host.advance(20);
    expect(host.outstandingSteps).toBe(firstSteps + MAX_QUEUED_STEPS);
    port.completeAdvance();
    expect(host.outstandingSteps).toBe(MAX_QUEUED_STEPS);
    for (const left of [4, 2, 0]) {
      port.completeAdvance();
      expect(host.outstandingSteps).toBe(left);
    }
    const advances = port.requests.filter((request) => request.type === 'advance');
    expect(advances.map((request) => request.steps)).toEqual([firstSteps, 2, 2, 2]);
    expect(advances.reduce((sum, request) => sum + request.steps, 0)).toBe(firstSteps + MAX_QUEUED_STEPS);
    host.dispose();
  });

  it.each([
    { options: { maxBatchSteps: 1 }, requests: [1, 1, 1, 1, 1] },
    { options: { maxBatchSteps: 3 }, requests: [3, 2] },
    { options: { maxQueuedSteps: 90 }, requests: [5] },
    { options: { maxQueuedSteps: 90, maxBatchSteps: 1 }, requests: [1, 1, 1, 1, 1] },
  ])('preserves explicit host batching $options', async ({ options, requests }) => {
    const port = new ControlledPort();
    const host = new WorkerSurfZone(config, port, {}, options);
    port.deliverReady();
    await host.ready;
    host.advance(5);
    while (host.outstandingSteps) port.completeAdvance();
    expect(port.requests.filter((request) => request.type === 'advance').map((request) => request.steps)).toEqual(requests);
    host.dispose();
  });

  it('starts in the worker, keeps one advance in flight and shows the latest snapshot', async () => {
    const port = new FakePort();
    const host = new WorkerSurfZone(config, port);
    await host.ready;
    const local = new LocalSurfZone(config);
    expect(host.init.grid).toEqual(local.init.grid);
    expect(shown(host.snapshot)).toEqual(shown(local.snapshot));
    host.advance(3);
    host.advance(2);
    expect(port.requests.map((request) => (request.type === 'advance' ? request.steps : request.type))).toEqual(['start', 1]);
    await settle();
    expect(port.requests.map((request) => (request.type === 'advance' ? request.steps : request.type))).toEqual(['start', 1, 1, 1, 1, 1]);
    await settle();
    local.advance(5);
    expect(shown(host.snapshot)).toEqual(shown(local.snapshot));
    expect(host.heightAt(0, -60)).toBe(local.heightAt(0, -60));
    host.dispose();
    expect(port.terminated).toBe(true);
  });

  it('tells the worker’s spray the water look, before or after the sea is ready (G9: Classic keeps its spray)', async () => {
    const port = new FakePort();
    const host = new WorkerSurfZone(config, port);
    host.setSprayLook('classic');
    await host.ready;
    const runner = () => (port as unknown as { core: { runner: { spray: { look: string } } } }).core.runner;
    expect(runner().spray.look).toBe('classic');
    host.setSprayLook('rich');
    await settle();
    expect(runner().spray.look).toBe('rich');
    // The in-page host does the same.
    const local = new LocalSurfZone(config);
    local.setSprayLook('classic');
    expect(local.runner.spray.look).toBe('classic');
    host.dispose();
  });

  it('tells the worker’s spray and bubbles the Particles level, before or after the sea is ready', async () => {
    const port = new FakePort();
    const host = new WorkerSurfZone(config, port);
    host.setParticleLevel('low');
    await host.ready;
    const runner = () => (port as unknown as { core: { runner: { spray: { level: string }; bubbles: { level: string } } } }).core.runner;
    expect([runner().spray.level, runner().bubbles.level]).toEqual(['low', 'low']);
    host.setParticleLevel('medium');
    await settle();
    expect([runner().spray.level, runner().bubbles.level]).toEqual(['medium', 'medium']);
    // The in-page host does the same.
    const local = new LocalSurfZone(config);
    local.setParticleLevel('low');
    expect([local.runner.spray.level, local.runner.bubbles.level]).toEqual(['low', 'low']);
    host.dispose();
  });

  // The particles are visual only: the water, the lip and the rider step the same at any level (online, every player's sea agrees).
  it('steps the same sea, lip and rider at every Particles level; only the particles differ', () => {
    const high = new LocalSurfZone(config, { rider: true });
    const low = new LocalSurfZone(config, { rider: true });
    low.setParticleLevel('low');
    const input = { paddle: true, popUp: false, steer: 0.3, retry: false };
    high.advance(90, input);
    low.advance(90, input);
    const { spray: _high, ...highStatus } = high.snapshot.status;
    const { spray: _low, ...lowStatus } = low.snapshot.status;
    expect({ ...shown(low.snapshot), bubbles: [], status: { ...lowStatus, stepMs: 0, pipelineMs: undefined } })
      .toEqual({ ...shown(high.snapshot), bubbles: [], status: { ...highStatus, stepMs: 0, pipelineMs: undefined } });
    expect(Array.from(low.snapshot.lip.subarray(0, low.snapshot.lipCount * 9))).toEqual(Array.from(high.snapshot.lip.subarray(0, high.snapshot.lipCount * 9)));
    expect(Array.from(low.snapshot.aeration)).toEqual(Array.from(high.snapshot.aeration));
    expect(Array.from(low.snapshot.tubes)).toEqual(Array.from(high.snapshot.tubes));
    expect(low.runner.simulation.exportState()).toEqual(high.runner.simulation.exportState());
  });

  // L2: a lesson's placement asked for with no steps rides in the next advance, and only that one.
  it('carries a placement into the next advance once', async () => {
    const port = new FakePort();
    const host = new WorkerSurfZone(config, port, { rider: true });
    await host.ready;
    const place = { x: 1, z: -50, heading: 0, speed: 2, phase: 'standing' as const };
    host.advance(0, { paddle: false, popUp: false, steer: 0, retry: false, place });
    host.advance(1, { paddle: false, popUp: false, steer: 0, retry: false });
    await settle();
    host.advance(1, { paddle: false, popUp: false, steer: 0, retry: false });
    await settle();
    const places = port.requests.filter((request) => request.type === 'advance').map((request) => request.type === 'advance' && request.input?.place);
    expect(places).toEqual([place, undefined]);
    host.dispose();
  });

  // Like the page's own step accumulator: a worker that falls behind drops time instead of lagging ever further.
  it('caps the steps it queues while the worker is busy', async () => {
    const port = new FakePort();
    const host = new WorkerSurfZone(config, port);
    await host.ready;
    host.advance(1);
    host.advance(20);
    await settle();
    expect(port.requests.map((request) => (request.type === 'advance' ? request.steps : request.type))).toEqual(['start', ...Array(MAX_QUEUED_STEPS + 1).fill(1)]);
    host.dispose();
  });

  it('counts the steps asked for but not yet shown, and passes remote pushes on (spec N1)', async () => {
    const port = new FakePort();
    const host = new WorkerSurfZone(config, port);
    await host.ready;
    expect(host.outstandingSteps).toBe(0);
    host.advance(3, undefined, Float32Array.of(1, 2, 3, 4));
    host.advance(2, undefined, Float32Array.of(5, 6, 7, 8));
    expect(host.outstandingSteps).toBe(5);
    const advances = () => port.requests.filter((request) => request.type === 'advance');
    expect(Array.from(advances()[0].reactions ?? [])).toEqual([1, 2, 3, 4]);
    await settle();
    expect(advances()).toHaveLength(5);
    expect(Array.from(advances()[1].reactions ?? [])).toEqual([5, 6, 7, 8]);
    await settle();
    expect(host.outstandingSteps).toBe(0);
    // Each push went out once.
    expect(advances()).toHaveLength(5);
    host.dispose();
  });

  it('queues as many steps as its options allow', async () => {
    const port = new FakePort();
    const host = new WorkerSurfZone(config, port, {}, { maxQueuedSteps: 90 });
    await host.ready;
    host.advance(1);
    host.advance(60);
    host.advance(60);
    await settle();
    expect(port.requests.map((request) => (request.type === 'advance' ? request.steps : request.type))).toEqual(['start', 1, 90]);
    host.dispose();
  });

  it('hands its sea over, and a surf zone started from it shows the same water (spec N1)', async () => {
    const donor = new WorkerSurfZone(config, new FakePort());
    await donor.ready;
    donor.advance(6);
    await settle();
    await settle();
    const sea = await donor.exportState();
    expect(sea.bytes.byteLength).toBeGreaterThan(1000);
    const joiner = new WorkerSurfZone(config, new FakePort(), {}, { sea: await decompress(sea.bytes, sea.deflated) });
    await joiner.ready;
    expect(joiner.snapshot.status.seaTime).toBe(donor.snapshot.status.seaTime);
    let largest = 0;
    donor.snapshot.surface.forEach((value, i) => { largest = Math.max(largest, Math.abs(value - joiner.snapshot.surface[i])); });
    expect(largest).toBeLessThan(1e-4);
    const local = new LocalSurfZone(config, {}, await decompress(sea.bytes, sea.deflated));
    expect(local.snapshot.status.seaTime).toBe(donor.snapshot.status.seaTime);
    expect((await local.exportState()).bytes.byteLength).toBeGreaterThan(1000);
  });

  it('fails its start when the worker reports an error', async () => {
    const port = new FakePort();
    const host = new WorkerSurfZone(config, port);
    port.onerror?.({ message: 'boom' } as ErrorEvent);
    await expect(host.ready).rejects.toThrow('boom');
  });
});

describe('step 3.9o: the front pump\'s press on its way to the ride', () => {
  const idle = { paddle: false, popUp: false, steer: 0, retry: false };

  it('the worker host keeps a press until an advance carries it, once', async () => {
    const port = new ControlledPort();
    const host = new WorkerSurfZone(config, port, { rider: true }, { maxBatchSteps: 2 });
    port.deliverReady();
    await host.ready;
    const advances = () => port.requests.filter((request) => request.type === 'advance');
    host.advance(1, idle);
    host.advance(1, { ...idle, frontPump: true });
    // A newer held input without the press keeps it waiting.
    host.advance(0, { ...idle, steer: 0.4 });
    expect(advances()[0].input?.frontPump).toBeUndefined();
    port.completeAdvance();
    expect(advances()[1].input).toMatchObject({ steer: 0.4, frontPump: true });
    port.completeAdvance();
    host.advance(1, idle);
    expect(advances()[2].input?.frontPump).toBeUndefined();
    port.completeAdvance();
    host.dispose();
  });

  it('the local host keeps a press across an advance of no steps', async () => {
    const host = new LocalSurfZone(config, { rider: true });
    await host.ready;
    const runs = vi.spyOn(host.runner, 'advance');
    host.advance(0, { ...idle, frontPump: true });
    host.advance(1, idle);
    host.advance(1, idle);
    expect(runs.mock.calls[0][1]).toMatchObject({ frontPump: true });
    expect(runs.mock.calls[1][1]?.frontPump).toBeUndefined();
  });

  // `?backFoot=press`: the button is held, so a press that begins and ends between two steps has to wait for one; a longer one goes with the button.
  it('keeps a press of the back foot until a step carries it, and no longer', async () => {
    const port = new ControlledPort();
    const host = new WorkerSurfZone(config, port, { rider: true }, { maxBatchSteps: 2 });
    port.deliverReady();
    await host.ready;
    const advances = () => port.requests.filter((request) => request.type === 'advance');
    host.advance(1, idle);
    host.advance(1, { ...idle, backFoot: true });
    host.advance(0, { ...idle, steer: 0.4 });
    port.completeAdvance();
    expect(advances()[1].input).toMatchObject({ steer: 0.4, backFoot: true });
    port.completeAdvance();
    host.advance(1, idle);
    expect(advances()[2].input?.backFoot).toBeFalsy();
    port.completeAdvance();
    for (let k = 0; k < 3; k += 1) {
      host.advance(1, { ...idle, backFoot: true });
      port.completeAdvance();
    }
    expect(advances().slice(3).map((request) => request.input?.backFoot)).toEqual([true, true, true]);
    host.dispose();
    const local = new LocalSurfZone(config, { rider: true });
    await local.ready;
    const runs = vi.spyOn(local.runner, 'advance');
    local.advance(0, { ...idle, backFoot: true });
    local.advance(1, idle);
    local.advance(1, idle);
    expect(runs.mock.calls.map(([, input]) => input?.backFoot ?? false)).toEqual([true, false]);
  });

  it('a batch holds the back foot down on every one of its steps', async () => {
    const replies: SurfZoneReply[] = [];
    const core = new SurfZoneWorkerCore((reply) => replies.push(reply));
    await core.handle({ type: 'start', config, options: { rider: true } });
    const ready = replies[0];
    if (ready.type !== 'ready') throw new Error('expected ready');
    const runner = (core as unknown as { runner: SurfZoneRunner }).runner;
    const steps = vi.spyOn(runner.session!, 'step');
    const { status: _status, ...buffers } = ready.snapshot;
    await core.handle({ type: 'advance', steps: 3, buffers, input: { ...idle, backFoot: true } });
    expect(steps.mock.calls.map(([, , request]) => request.backFoot)).toEqual([true, true, true]);
    steps.mockClear();
    await core.handle({ type: 'advance', steps: 2, buffers, input: idle });
    expect(steps.mock.calls.map(([, , request]) => 'backFoot' in request)).toEqual([false, false]);
  });

  it('a batch carries the press to the ride on its first step only, as the pop-up', async () => {
    const replies: SurfZoneReply[] = [];
    const core = new SurfZoneWorkerCore((reply) => replies.push(reply));
    await core.handle({ type: 'start', config, options: { rider: true } });
    const ready = replies[0];
    if (ready.type !== 'ready') throw new Error('expected ready');
    const runner = (core as unknown as { runner: SurfZoneRunner }).runner;
    const steps = vi.spyOn(runner.session!, 'step');
    const { status: _status, ...buffers } = ready.snapshot;
    await core.handle({ type: 'advance', steps: 3, buffers, input: { ...idle, frontPump: true } });
    expect(steps.mock.calls.map(([, , request]) => request.frontPump)).toEqual([true, false, false]);
    // Without a press the later steps' requests carry no front-pump field, as before the switch.
    steps.mockClear();
    await core.handle({ type: 'advance', steps: 2, buffers, input: idle });
    expect(steps.mock.calls.map(([, , request]) => 'frontPump' in request)).toEqual([false, false]);
  });
});
