import { readFileSync } from 'node:fs';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { SURF_ZONE_STEP, SurfZoneRunner, type SurfZoneBuffers } from '../wave/SurfZoneRunner';
import { SteepMap } from '../wave/steepMap';
import { surfZoneConfigFor } from './PhysicalMode';
import { physicalSettingsFor } from './SurfConditions';
import type { SurfZoneReply, SurfZoneRequest } from './SurfZoneWorkerCore';
import { WorkerSurfZone, type WorkerPort } from './WorkerSurfZone';

/** The switches the game comes with (`<meta name="breakline-switches">`, index.html). */
const switches = (/<meta\s+name="breakline-switches"\s+content="([^"]*)"/.exec(readFileSync(new URL('../../index.html', import.meta.url), 'utf8'))?.[1] ?? '').trim().split(/\s+/);

/** The kind and size of everything a buffer set holds, by whatever names it has. */
const shape = (buffers: SurfZoneBuffers) => Object.fromEntries(Object.entries(buffers).map(([name, value]) => [
  name, ArrayBuffer.isView(value) ? `${value.constructor.name} of ${(value as Float32Array).length}` : typeof value,
]));

/** The worker's side with the runner itself: it answers when it is told to. */
class RunnerPort implements WorkerPort {
  onmessage: ((event: MessageEvent<SurfZoneReply>) => void) | null = null;
  onerror: ((event: ErrorEvent) => void) | null = null;
  readonly asked: Extract<SurfZoneRequest, { type: 'advance' }>[] = [];

  constructor(readonly runner: SurfZoneRunner) {}

  postMessage(request: SurfZoneRequest): void { if (request.type === 'advance') this.asked.push(request); }
  terminate(): void { /* Nothing runs. */ }
  private send(data: SurfZoneReply): void { this.onmessage?.({ data } as MessageEvent<SurfZoneReply>); }

  ready(): void {
    const buffers = this.runner.createBuffers();
    this.runner.fill(buffers);
    this.send({ type: 'ready', init: {}, snapshot: { ...buffers, status: this.runner.status() } } as SurfZoneReply);
  }

  answer(): void {
    const { steps, buffers, input } = this.asked.shift()!;
    this.runner.advance(steps, input);
    this.runner.fill(buffers);
    this.send({ type: 'snapshot', snapshot: { ...buffers, status: this.runner.status() } });
  }
}

/** Two buffer sets take turns, one from the worker and one the page makes itself: what the second lacks is gone from every second snapshot. */
describe('the two buffer sets of the game as it comes', () => {
  let port: RunnerPort, host: WorkerSurfZone;

  beforeAll(async () => {
    vi.stubGlobal('location', { search: `?${switches.join('&')}` });
    const config = surfZoneConfigFor(physicalSettingsFor('canyon', { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' }), 1, false);
    // The worker's own address has no switches.
    vi.stubGlobal('location', { search: '' });
    port = new RunnerPort(new SurfZoneRunner({ ...config, spinUpPeriods: 0 }, { rider: true }));
    host = new WorkerSurfZone(config, port);
    port.ready();
    await host.ready;
  }, 120_000);
  afterAll(() => { vi.unstubAllGlobals(); });

  it('hold the same arrays, of the same kinds and lengths', () => {
    expect(switches.length).toBeGreaterThan(50);
    const { status: _status, ...first } = host.snapshot;
    host.advance(1);
    const second = port.asked[0].buffers;
    port.answer();
    expect(second).not.toBe(first);
    expect(shape(second)).toEqual(shape(first));
    expect(shape(second)).toEqual(shape(port.runner.createBuffers()));
  });

  it('bring the steep wall with every snapshot, each the wall of its own second', () => {
    const { simulation } = port.runner, walls: number[][] = [], times: number[] = [];
    // Until a wall stands.
    while (!new SteepMap(simulation.steep!.lanes).live && simulation.solver.time < 90) port.runner.advance(30);
    for (let n = 0; n < 4; n += 1) {
      host.advance(1);
      port.answer();
      const wall = new Float32Array(simulation.steep!.lanes.length);
      simulation.writeSteep(wall);
      const { steep } = host.snapshot;
      expect(steep?.length, `the wall's numbers in snapshot ${n + 1}`).toBe(wall.length);
      expect(wall.filter((value, i) => value !== steep![i])).toHaveLength(0);
      expect(new SteepMap(wall).live).toBe(true);
      walls.push([...wall]);
      times.push(host.snapshot.status.seaTime);
    }
    for (let n = 1; n < 4; n += 1) {
      expect(times[n] - times[n - 1]).toBeCloseTo(SURF_ZONE_STEP, 6);
      expect(walls[n].filter((value, i) => value !== walls[n - 1][i]).length).toBeGreaterThan(0);
    }
  });
});
