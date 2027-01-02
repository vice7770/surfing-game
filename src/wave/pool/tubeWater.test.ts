import { Vector3 } from 'three';
import { expect, it, vi } from 'vitest';
import { PhysicalMode } from '../../game/PhysicalMode';
import { PhysicalSurfWater } from '../../physics/PhysicalSurfWater';
import { createWaterSample } from '../../physics/SurfWater';
import { WaveFrameGauge } from '../../physics/waveFrame';
import { AerationField } from '../AerationField';
import { FoamField } from '../FoamField';
import { ShallowWaterSolver, uniformEdges } from '../ShallowWaterSolver';
import type { LipImpact } from '../SprayCloud';
import { FOAM_DECAY } from '../SurfZoneSimulation';
import { POOL } from '../pool';
import { curlFeed, curlLaunch } from './PoolCurtain';
import { PoolWave } from './PoolWave';
import { TUBE_RUN, TubeProfile, TubeRun, tubeFloor } from './TubeRun';

const focus = { x: 0, z: -200 };
function tank(height = 1.8, focus = { x: 0, z: -200 }) {
  const wave = new PoolWave(focus, height, 'on'), tube = wave.tube!;
  const solver = new ShallowWaterSolver({
    nx: 3, xMin: -1.5, dx: 1, zEdges: uniformEdges(-210, -110, 100), xBoundary: 'open',
  }, () => 1.6);
  const breaking = new Float64Array(solver.h.length), foam = new FoamField(solver, FOAM_DECAY.pool), air = new AerationField(solver);
  function write(time: number) {
    const hits: LipImpact[] = [];
    solver.time = time;
    wave.update(solver, breaking, foam, hits, 1 / 60, air);
    return hits;
  }
  function section(x: number, time: number) {
    return wave['at'](focus.x + x, focus.z + wave.skew * x + wave.speed * (time - 5), time) as TubeProfile;
  }
  return { wave, tube, solver, write, section };
}
/** The first lane from the focus on, among those the lip is thrown in (every 0.24 m), where `is` holds. */
function laneWhere(is: (lane: number) => boolean): number {
  for (let n = 0; n * 0.24 < -TUBE_RUN.banks[0]; n++) if (is(-n * 24 / 100)) return -n * 24 / 100;
  throw new Error('no such lane');
}
/** So far towards the shore that at any break some lanes die on the beach. */
const near = { x: 0, z: -140 };

it('supplies the changing volume ahead in the grid, riding layer and substep mean', () => {
  const { wave, tube, solver, write, section } = tank();
  const out = createWaterSample();
  out.bedY = -1.6;
  const c = wave.speed / (1 + wave.skew ** 2);
  for (const age of [-2, -1, 0.95, 1.55, 2.4]) {
    const time = 5 + wave.release(0) + age;
    write(time);
    for (const dt of [0, 1 / 120]) {
      const t = time + dt, x = dt ? 0.13 : 0;
      const { crest } = section(x, t);
      const i = solver.cellIndex(x, crest + 2), z = solver.zCenters[Math.floor(i / solver.nx)], d = z - crest;
      const area = (lane: number, when: number) => {
        const p = section(lane, when);
        let sum = 0;
        for (let r = d + 0.0025; r < tube.lead; r += 0.005) sum += p.level(r) * 0.005;
        return sum;
      };
      const e = 0.0001;
      const change = (area(x, t + e) - area(x, t - e) - wave.skew * c * (area(x + e, t) - area(x - e, t))) / (2 * e);
      const p = section(x, t), eta = p.level(d);
      const launch = p.age - p.flight;
      const landing = launch > 0 && launch < tube.stop && d < p.landing
        ? tube.flux(section(x, t - p.flight).lip) * curlFeed((tube.stop - launch) / tube.tau) : 0;
      const extra = change - landing, mean = (c * eta + extra) / (1.6 + eta);
      if (!dt) expect(solver.qz[i]).toBeCloseTo(c * eta + extra, 3);
      wave.sampleSurface(x, eta, z, out, t);
      expect(out.flowZ).toBeCloseTo(mean + c * p.over(d, p.face(d)), 3);
      const top = out.flowZ, across = out.flowX;
      let sum = 0;
      for (let j = 0; j < 100; j++) {
        out.flowZ = top;
        out.flowX = across;
        wave.sampleCurrent(out, (j + 0.5) / 100, 0, 0, 1, 1, [], []);
        sum += out.flowZ / 100;
      }
      expect(sum).toBeCloseTo(mean, 3);
    }
  }
});

it.each([0, 0.4, 0.2])('returns the launch flux and draws down only the airborne volume, in the focus and where the beach has left that much of the wave: %s', part => {
  const { wave, tube, write, section } = tank(1.8, near);
  const x = part && laneWhere((lane) => section(lane, 5 + wave.release(lane)).beach < part);
  const start = 5 + wave.release(x);
  let emitted = 0, landed = 0, error = 0;
  for (let j = 0; j < 120; j++) {
    const time = start + (j + 0.5) / 60;
    const p = section(x, time);
    if (p.age < tube.stop) emitted += tube.flux(p.lip) * curlFeed((tube.stop - p.age) / tube.tau) / 60;
    // What the water behind the crest lacks beyond the wave itself is in the air.
    let air = 0;
    for (let d = 0.005 - tube.end; d < tube.lead; d += 0.01) air -= p.level(d) * 0.01;
    const hit = write(time).find(h => Math.abs(h.x - x) < 1e-6);
    landed += (hit?.volume ?? 0) / 0.24;
    if (j === 60) error = Math.abs(air - (emitted - landed));
  }
  expect(landed).toBeCloseTo(emitted, 2);
  expect(error).toBeLessThan(0.01);
});

const step = (t: number) => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);

it('leaves the water the broken wave loses where it was lost, and lets it go into the long trough slowly', () => {
  for (const height of [1.5, 1.8, 2]) {
    const { wave, tube, section } = tank(height), m = height / 2, { shoulder, end } = tube;
    for (const lane of [20, 0, -30, -60]) for (const since of [-3, -0.5, 0, 0.01, 0.2, 0.6, 1, 2, 4, 6, 9]) {
      const p = section(lane, 5 + wave.release(lane) + tube.flight(lane) + since * Math.sqrt(m));
      const left = 1 - (p.height && p.lip / p.height) * (1 - tube.left(since * Math.sqrt(m) / tube.tau)), whole = p.height / left * tube.width / 2, lost = whole * (1 - left);
      const passed = step(since * Math.sqrt(m) / (8 * tube.tau)), room = shoulder - 8 * m;
      const reach = room * (1 - Math.exp(-wave.speed * Math.max(0, since) * Math.sqrt(m) / room));
      const trough = (whole + p.airborne - passed * lost) / ((end + shoulder - 15.2 * m) / 2);
      const stays = since > 0 ? ((1 - passed) * lost - p.bore * (tube.rise + tube.fall) / 2) / reach : 0;
      for (let r = 0; r < end + 1; r += 0.7) {
        const q = -r - p.boreCenter;
        const y = p.height * (1 - step(r / p.back)) - trough * step(r / (15.2 * m)) * (1 - step((r - shoulder) / (end - shoulder)))
          + stays * (step(r / (8 * m)) - step((r - reach) / (8 * m))) + p.bore * (1 - step(Math.abs(q) / (q < 0 ? tube.rise : tube.fall)));
        expect(Math.abs(p.level(-r) - y), `${height} m, lane ${lane}, ${since} s, ${r} m behind`).toBeLessThan(1e-9);
      }
    }
  }
});

it('feels ahead of its crest nothing of how the water lies behind it', () => {
  const { onset, shed, slow } = TUBE_RUN, one = tank(2);
  Object.assign(TUBE_RUN, { onset: 11, shed: 9, slow: 5 });
  const two = tank(2);
  Object.assign(TUBE_RUN, { onset, shed, slow });
  const read = (t: typeof one, lane: number, time: number, d: number) => {
    const out = createWaterSample();
    out.bedY = -1.8;
    const rise = t.wave.sampleSurface(lane, 0, t.section(lane, time).crest + d, out, time), top = [rise, out.surfaceY, out.slopeX, out.slopeZ, out.flowX, out.flowY, out.flowZ];
    t.wave.sampleCurrent(out, 0.5, 0, 0, 1, 1, [], []);
    return [...top, out.flowX, out.flowY, out.flowZ];
  };
  let behind = 0;
  for (const lane of [20, 0, -30, -60, -75, -100]) for (const age of [-4, -1, 0, 0.5, 1, 1.5, 2.5, 4, 7]) {
    const time = 5 + one.wave.release(lane) + age;
    for (const d of [0.001, 0.3, 1, 2, 3.5, 5, 8, 12, 15]) expect(read(two, lane, time, d), `lane ${lane}, ${age} s, ${d} m`).toEqual(read(one, lane, time, d));
    behind = Math.max(behind, Math.abs(read(two, lane, time, -12)[1] - read(one, lane, time, -12)[1]));
  }
  expect(behind).toBeGreaterThan(0.02);
});

it('sends the water behind the crest seaward at 3.6 m/s at most, until the beach lets the wave down', () => {
  // Where the page has it: the beach ends the last lanes.
  const focus = { x: 84.4, z: -213 };
  for (const height of [1.5, 1.8, 2]) {
    const { wave, tube, section } = tank(height, focus), floor = tubeFloor(focus, height), c = wave.speed / (1 + wave.skew ** 2);
    // Where the wave is let down on the beach, in the 20 m before the shore, its water goes faster.
    for (const lane of [20, 0, -30, -60, -75, -90, -100, -110, -120]) {
      let most = 0;
      for (let since = -1; since <= 9; since += 0.25) {
        const time = 5 + wave.release(lane) + tube.flight(lane) + since, p = section(lane, time);
        if (p.crest > -tube.spec.beach[0]) break;
        p.prepareFlow();
        for (let d = 0; d > -tube.end; d -= 0.5) {
          const level = p.level(d), mean = (c * level + p.extraFlow(d)) / (floor(focus.x + lane, p.crest + d) + level);
          expect(mean, `${height} m, lane ${lane}, ${since} s after the landing, ${-d} m behind`).toBeGreaterThan(p.beach === 1 ? -3.6 : -6.7);
          most = Math.min(most, mean);
        }
      }
      if (lane > -60) expect(most).toBeLessThan(-2);
    }
  }
});

it('leaves no breaking, rollers or impacts where the wave died before release', () => {
  const { wave, write, section } = tank(1.8, near);
  const x = laneWhere((lane) => !section(lane, 5 + wave.release(lane)).height), time = 6 + wave.release(x);
  expect(section(x + 0.24, 5 + wave.release(x + 0.24)).height).toBeGreaterThan(0);
  const p = section(x, time);
  expect(p.height).toBe(0);
  expect(p.white(p.landing)).toBe(0);
  expect(write(time).some(h => h.x === x)).toBe(false);
  expect(wave.rollers.some(r => r.x === x)).toBe(false);
});

it('uses the local bed for the approaching pulse', () => {
  const { wave, section } = tank();
  const t = 5 + wave.release(0) - 10, p = section(0, t);
  const out = createWaterSample();
  out.bedY = -4.5;
  wave.sampleSurface(0, 0, p.crest, out, t);
  const { spec } = wave.tube!, crest = spec.over[spec.until.length - 1].at(-1)!;
  expect(out.flowZ).toBeCloseTo(wave.speed / (1 + wave.skew ** 2) * (p.height / (4.5 + p.height) + crest), 7);
});

it('reads the tube at snapshot time for the camera and the followed crest', () => {
  const { wave, section } = tank();
  const seaTime = 5 + wave.release(0) + 0.8;
  const position = new Vector3(0, 1.12, section(0, seaTime).crest + 0.15);
  const frame = { valid: true, aheadOfCrest: 0.15, directionX: 0, directionZ: 1, faceFraction: 1, faceHeight: 1.8 };
  const host = { snapshot: { status: { seaTime, ride: { wave: frame } } }, heightAt: () => 1 };
  const mode = Object.assign(Object.create(PhysicalMode.prototype), { poolWave: wave, host, follow: { position }, followCrest: new Vector3() });
  mode.followWave(host);
  expect(mode.followCrest.y).toBe(wave.surfaceAt(0, position.z, seaTime));
  expect(mode.cameraBelowSurface(0.1, position)).toBe(true);
});

it('locates pulse boundaries once per lane instead of once per cell', () => {
  const { wave, solver, write } = tank();
  const calls = vi.spyOn(wave, 'ownerAt');
  write(10.5);
  expect(calls.mock.calls.length).toBeGreaterThan(0);
  expect(calls.mock.calls.length).toBeLessThanOrEqual(solver.nx);
});

it('lands with the velocity of the tip as the hollow fills', () => {
  const { wave, write } = tank();
  const hit = write(5 + wave.release(0) + 1.35).find(h => h.x === 0)!;
  const c = wave.curtain;
  const tip = c['points'].findIndex((v, i) => i % 4 === 0 && v === 0) / 4;
  expect(hit.vz).toBeCloseTo(c['forward'][tip], 4);
  expect(hit.vy).toBeCloseTo(c['up'][tip], 4);
});

it('returns water without a strike when the wave dies during flight', () => {
  const { wave, tube, write, section } = tank(1.8, near);
  const x = laneWhere((lane) => !section(lane, 5 + wave.release(lane) + tube.flight(lane)).height), time = 5 + wave.release(x) + 1;
  expect(section(x, time - 1).height).toBeGreaterThan(0);
  expect(section(x, time).height).toBe(0);
  const hit = write(time).find(h => Math.abs(h.x - x) < 1e-6)!;
  expect(hit.volume).toBeGreaterThan(0);
  expect(Math.hypot(hit.vy, hit.vz)).toBe(0);
});

it('keeps the bore in the taper when its wall still has form one', () => {
  const { wave, section } = tank();
  const x = 21, t = 5 + wave.release(x) + 1.6, { crest } = section(x, t);
  const out = createWaterSample();
  out.bedY = -1.6;
  for (const d of [-0.001, 0.001, 1, 3, 5]) {
    const p = section(x, t);
    p.prepareFlow();
    p.gridFlow(d);
    expect(p.gridLevel).toBeCloseTo(p.level(d), 7);
    wave.sampleSurface(x, 0, crest + d, out, t);
    expect(out.surfaceY).toBeCloseTo(p.gridLevel, 7);
  }
});

/** The place ahead of the crest, m, where the face is the share `s` of the crest's height over the water there. */
function up(p: TubeProfile, s: number): number {
  let lo = 0, hi = p.tube.lead;
  for (let i = 0; i < 60; i++) {
    const d = (lo + hi) / 2;
    if (p.level(d) > s * p.height) lo = d; else hi = d;
  }
  return lo;
}

/**
 * What the surface runs faster than the mean of its column, in crest speeds: the advisor's numbers, by s before the release of
 * a 2.0 m wave and by share of the crest's height (docs/research/pool-tube-2027-01-02/over.json), not the code's own table.
 */
const ADVISED: Record<number, Record<number, number>> = {
  6: { 1: 0.166, 0.9: 0.161, 0.75: 0.119, 0.5: 0.033, 0.25: -0.042, 0.1: -0.044 },
  4: { 1: 0.148, 0.9: 0.143, 0.75: 0.104, 0.5: 0.027, 0.25: -0.037, 0.1: -0.036 },
  3: { 1: 0.137, 0.9: 0.136, 0.75: 0.098, 0.5: 0.024, 0.25: -0.036, 0.1: -0.032 },
  2: { 1: 0.144, 0.9: 0.151, 0.75: 0.108, 0.5: 0.029, 0.25: -0.037, 0.1: -0.034 },
  1.5: { 1: 0.169, 0.9: 0.189, 0.75: 0.145, 0.5: 0.048, 0.25: -0.04, 0.1: -0.039 },
  1: { 1: 0.197, 0.9: 0.224, 0.75: 0.18, 0.5: 0.071, 0.25: -0.042, 0.1: -0.044 },
  0.5: { 1: 0.262, 0.9: 0.285, 0.75: 0.234, 0.5: 0.1, 0.25: -0.052, 0.1: -0.049 },
  0.3: { 1: 0.296, 0.9: 0.32, 0.75: 0.276, 0.5: 0.138, 0.25: -0.054, 0.1: -0.055 },
  0: { 1: 0.307, 0.9: 0.351, 0.75: 0.331, 0.5: 0.214, 0.25: -0.044, 0.1: -0.072 },
};

it('runs at the surface as much faster than the mean of its column as the advisor says, and lies still ahead', () => {
  for (const height of [1.8, 2]) {
    const { wave, tube, section } = tank(height), lane = -30;
    const c = wave.speed / (1 + wave.skew ** 2), out = createWaterSample();
    for (const before of [6, 4, 3, 2, 1.5, 1, 0.5, 0.3, 0]) {
      const time = 5 + wave.release(lane) - before * Math.sqrt(height / 2);
      for (const s of [1, 0.9, 0.75, 0.5, 0.25, 0.1]) {
        const p = section(lane, time), d = up(p, s), { crest } = p;
        p.prepareFlow();
        const eta = p.level(d), mean = (c * eta + p.gridFlow(d)) / (1.8 + eta);
        out.bedY = -1.8;
        wave.sampleSurface(lane, eta, crest + d, out, time);
        const said = `${height} m, ${before} s, ${s} up`;
        expect(Math.abs(out.flowZ - mean - c * ADVISED[before][s]), said).toBeLessThan(0.03);
      }
      // Past its own foot, and before the trough of the wave ahead begins.
      const { crest } = section(lane, time), still = (tube.lead + POOL.period * wave.speed - tube.end) / 2;
      wave.sampleSurface(lane, 0, crest + still, out, time);
      expect(Math.abs(out.surfaceY)).toBeLessThan(0.001);
      expect(Math.hypot(out.flowX, out.flowZ)).toBeLessThan(0.005);
    }
  }
});

it('keeps that speed after the release, loses it by 0.3 s after the landing, and has always the same little of it behind the crest', () => {
  const { wave, tube, section } = tank(2), lane = -30, c = wave.speed / (1 + wave.skew ** 2), out = createWaterSample();
  const extra = (age: number, place: number | 'face') => {
    const time = 5 + wave.release(lane) + age, p = section(lane, time), d = place === 'face' ? up(p, 0.75) : place, { crest } = p;
    p.prepareFlow();
    const mean = (c * p.level(d) + p.gridFlow(d)) / (1.8 + p.level(d));
    out.bedY = -1.8;
    wave.sampleSurface(lane, 0, crest + d, out, time);
    return (out.flowZ - mean) / c;
  };
  const face = ADVISED[0][0.75], flight = tube.flight(lane);
  for (const age of [0, 0.2, 0.5, flight]) expect(extra(age, 'face')).toBeCloseTo(face, 2);
  expect(extra(flight + 0.15, 'face')).toBeCloseTo(face / 2, 1);
  for (const age of [0, 0.2, 0.5]) expect(extra(age, 0)).toBeCloseTo(ADVISED[0][1], 2);
  for (const age of [flight + 0.3, flight + 1, flight + 4]) for (const place of ['face', -3] as const) expect(extra(age, place)).toBeCloseTo(0, 6);
  for (const age of [-6, -2, 0, flight - 0.05]) {
    expect(extra(age, -1e-6)).toBeCloseTo(extra(age, 1e-6), 5);
    for (const [d, most] of [[-1, 0.11], [-3, 0.07], [-6, 0.04], [-10, 0], [-12, 0], [-20, 0], [-40, 0]]) expect(extra(age, d), `${age} s, ${d} m`).toBeCloseTo(most, 6);
    let last = extra(age, 0);
    for (let d = -0.1; d >= -11; d -= 0.1) { const now = extra(age, d); expect(now).toBeLessThanOrEqual(last + 1e-9); last = now; }
  }
});

it('keeps the grid\'s mean in the column, whatever its surface does', () => {
  const { wave, solver, write, section } = tank(2), out = createWaterSample();
  let faster = 0;
  for (const age of [-4, -1, 0, 0.5, 1.3]) {
    const time = 5 + wave.release(0) + age;
    write(time);
    const { crest } = section(0, time);
    for (const ahead of [-30, -8, -2, 0.5, 2, 5]) {
      const i = solver.cellIndex(0, crest + ahead), z = solver.zCenters[Math.floor(i / solver.nx)];
      out.bedY = -1.6;
      wave.sampleSurface(0, 0, z, out, time);
      const top = out.flowZ, across = out.flowX, n = 400;
      let sum = 0, side = 0;
      for (let j = 0; j < n; j++) {
        out.flowZ = top;
        out.flowX = across;
        wave.sampleCurrent(out, (j + 0.5) / n, 0, 0, 1, 1, [], []);
        sum += out.flowZ / n;
        side += out.flowX / n;
      }
      const mean = solver.qz[i] / solver.h[i];
      expect(Math.abs(sum - mean), `${age} s, ${ahead} m`).toBeLessThan(0.01);
      expect(Math.abs(side - solver.qx[i] / solver.h[i])).toBeLessThan(0.01);
      faster = Math.max(faster, Math.abs(top - mean));
    }
  }
  expect(faster).toBeGreaterThan(1);
});

it('moves no more water than its level changes, from the end of its trough to the next wave\'s share', () => {
  for (const height of [1.5, 1.8, 2]) {
    const { wave, tube, section } = tank(height), lane = -30, c = wave.speed / (1 + wave.skew ** 2), e = 0.0001;
    const flight = tube.flight(lane), long = 0.25, parts = 25, n = Math.floor((tube.lead + tube.end + 1) / long);
    let moved = 0;
    for (const age of [-6, -3, -1, -0.3, 0.3, 0.6, flight + 0.1, flight + 0.5, flight + 1.5, flight + 3]) {
      const time = 5 + wave.release(lane) + age;
      const areas = ([[0, e], [0, -e], [e, 0], [-e, 0]] as const).map(([x, t]) => {
        const p = section(lane + x, time + t);
        return Float64Array.from({ length: n }, (_, j) => {
          let sum = 0;
          for (let k = 0; k < parts; k++) sum += p.level(tube.lead - (j + (k + 0.5) / parts) * long) * long / parts;
          return sum;
        });
      });
      const [later, sooner, right, left] = areas, p = section(lane, time);
      p.prepareFlow();
      for (let j = 0; j < n; j++) {
        const d = tube.lead - j * long;
        // The sheet leaves the crest and strikes ahead of it: those two strips give and take water of their own.
        if ([0, p.landing].some((line) => d > line - 0.31 && d - long < line + 0.31)) continue;
        const rises = (later[j] - sooner[j] - wave.skew * c * (right[j] - left[j])) / (2 * e);
        const missing = (rises - p.gridFlow(d - long) + p.gridFlow(d)) / long;
        expect(Math.abs(missing), `${height} m, ${age} s, ${d} m`).toBeLessThan(0.01);
        moved = Math.max(moved, Math.abs(rises / long));
      }
      // Nothing runs through its two borders.
      for (const d of [tube.lead, -tube.end, -tube.end - 1]) expect(Math.abs(p.gridFlow(d))).toBeLessThan(0.001);
    }
    expect(moved).toBeGreaterThan(0.1);
  }
});

/** The most a run of values, a tenth of a millisecond apart, leaps, and the most its rate does, per s. */
function leaps(values: number[]): [number, number] {
  let step = 0, rate = 0;
  for (let n = 2; n < values.length; n++) {
    step = Math.max(step, Math.abs(values[n] - values[n - 1]));
    rate = Math.max(rate, 10000 * Math.abs(values[n] - 2 * values[n - 1] + values[n - 2]));
  }
  return [step, rate];
}

it('has no step in its level, its flow or their rates at the release, the landing, the borders and the ends of its trough', () => {
  const { wave, tube, section } = tank(2), lane = -30, out = createWaterSample(), flight = tube.flight(lane);
  const whole = POOL.period * wave.speed;
  const read = (z: number, t: number) => {
    out.bedY = -1.8;
    wave.sampleSurface(lane, 0, z, out, t);
    const top = out.flowZ, level = out.surfaceY;
    wave.sampleCurrent(out, 0.5, 0, 0, 1, 1, [], []);
    return [level, top, out.flowZ];
  };
  const say = (name: string, series: number[][], most: number, rate: number) => [0, 1, 2].forEach((k) => {
    const [step, turn] = leaps(series.map((v) => v[k])), said = `${name}, ${['level', 'surface', 'under it'][k]}`;
    expect(step, said).toBeLessThan(most);
    expect(turn, said).toBeLessThan(rate);
  });
  const run = (f: (t: number) => number[], around: number) => Array.from({ length: 1001 }, (_, n) => f(around + (n - 500) / 10000));
  // Seen from the crest: what the throw and the strike do to one place on the wave. At the release the wall comes to rest with
  // a jerk of 0.8 m/s². At the end of the pour the void begins to fill at once and its flow with it: there only steps count.
  for (const [name, age, jerk] of [['release', 0, 1], ['landing', flight, 1], ['end of the pour', tube.stop, 15], ['last water', tube.stop + flight, 15]] as const) {
    for (const d of [-35, -12, -5, -1, -0.15, 0, 0.15, 1, 2, 3.6, 3.75, 3.9, 5, 8, 14]) {
      const time = 5 + wave.release(lane) + age;
      say(`${name}, ${d} m`, run((t) => read(section(lane, t).crest + d, t), time), 0.005, jerk);
    }
  }
  // Seen from one place in the pool: the wave's own share begins, its trough ends and the next one's begins.
  const time = 5 + wave.release(lane) - 3;
  for (const d of [tube.lead, tube.lead - whole, -tube.end, tube.lead - tube.foot, -tube.shoulder, whole - tube.end]) {
    const { crest } = section(lane, time);
    say(`${d.toFixed(1)} m from the crest`, run((t) => read(crest + d, t), time), 0.001, 0.02);
  }
});

it('has no step along its crest where the lanes that break whole begin and end', () => {
  const { banks, taper } = TUBE_RUN, out = createWaterSample();
  // Far enough out for the last whole lane to break in the pool and not on the beach.
  const focus = { x: 0, z: -300 }, { wave, section } = tank(2, focus);
  for (const lane of [banks[1] - taper[1], banks[0] + taper[0]]) for (const age of [-0.018, -0.011, -0.004]) for (const d of [0.3, 0.6, 1, 2, 3, 4]) {
    const time = 5 + wave.release(lane) + age;
    expect(section(lane, time).beach).toBe(1);
    const read = (x: number) => {
      out.bedY = -1.8;
      wave.sampleSurface(x, 0, focus.z + wave.skew * x + wave.speed * (time - 5) + d, out, time);
      return [out.slopeX, out.flowZ];
    };
    const here = read(lane), a = read(lane - 0.01), b = read(lane + 0.01);
    here.forEach((v, k) => expect(Math.abs(v - (a[k] + b[k]) / 2), `lane ${lane}, ${age} s, ${d} m, ${['slope', 'flow'][k]}`).toBeLessThan(0.01));
  }
});

it('follows its own surface with the water there', () => {
  const { wave, tube, solver, write, section } = tank(2), out = createWaterSample();
  const water = new PhysicalSurfWater(solver, { peakPeriod: POOL.period, poolWave: wave });
  for (const age of [-6, -2, -0.5, 0, 0.5, tube.flight(0) + 0.1, 2.5]) {
    const time = 5 + wave.release(0) + age, { crest } = section(0, time);
    write(time);
    for (const d of [-30, -10, -3, -0.5, 0, 0.5, 1, 2, 3, 6]) {
      const z = crest + d;
      if (z < -208 || z > -112) continue;
      const eta = wave.surfaceAt(0, z, time), e = 1e-4;
      water.sampleAt(0, eta, z, out);
      const along = (wave.surfaceAt(0, z + e, time) - wave.surfaceAt(0, z - e, time)) / (2 * e);
      const across = (wave.surfaceAt(e, z, time) - wave.surfaceAt(-e, z, time)) / (2 * e);
      const rise = (wave.surfaceAt(0, z, time + e) - wave.surfaceAt(0, z, time - e)) / (2 * e);
      expect(Math.abs(out.flowY - rise - out.flowX * across - out.flowZ * along), `${age} s, ${d} m`).toBeLessThan(0.02);
    }
  }
});

it('gives the water to the wave it belongs to, and whoever looks for a wave the nearest', () => {
  const { wave, tube, section } = tank(2), time = 5 + wave.release(0) - 3, { crest, id, depression } = section(0, time);
  const whole = POOL.period * wave.speed;
  // A surfer 30 m ahead of the coming wave lies in the trough of the one before it.
  const there = crest + 30;
  expect(wave.pulseAt(0, there, time)).toBe(id);
  expect(wave.ownerAt(0, there, time)).toBe(id - 1);
  expect(wave['at'](0, there, time).id).toBe(id);
  const before = new PoolWave(focus, 2, 'on')['at'](0, crest + whole, time) as TubeProfile;
  expect(wave.surfaceAt(0, there, time)).toBeCloseTo(before.level(30 - whole), 12);
  expect(wave.surfaceAt(0, there, time)).toBeLessThan(-0.1);
  expect(depression).toBeGreaterThan(0.1);
  for (let d = -40; d < tube.lead; d += 0.5) expect(wave.ownerAt(0, crest + d, time)).toBe(id);
  // The old wave has one answer to both.
  const old = new PoolWave(focus, 1.8);
  for (let z = -300; z < -100; z += 0.7) expect(old.ownerAt(3, z, 26)).toBe(old.pulseAt(3, z, 26));
});

it('lets nobody feel the seam between two waves', () => {
  for (const height of [1.5, 1.8, 2]) {
    const { wave, tube, section } = tank(height), out = createWaterSample(), whole = POOL.period * wave.speed;
    for (const lane of [-110, -60, -30, 0, 20, 27]) for (const age of [-9, -7, -5, -3, -1, 0, 0.5, 1.2, 1.4, 1.6, 2, 2.6, 4, 6]) {
      const time = 5 + wave.release(lane) + age, { crest } = section(lane, time);
      // Its own end ahead, the same seam seen from the wave before, and the end of its trough.
      for (const seam of [tube.lead, tube.lead - whole, -tube.end]) for (const off of [-0.001, 0, 0.001]) {
        const z = crest + seam + off, said = `${height} m, lane ${lane}, ${age} s, ${seam.toFixed(2)} m, ${1000 * off} mm`;
        out.bedY = -1.8;
        const rise = wave.sampleSurface(lane, 0, z, out, time);
        expect(Math.abs(rise), said).toBeLessThan(0.05);
        expect(Math.abs(rise - 1000 * (wave.surfaceAt(lane, z, time + 0.0005) - wave.surfaceAt(lane, z, time - 0.0005))), said).toBeLessThan(0.01);
        expect(Math.abs(out.surfaceY), said).toBeLessThan(1e-5);
        expect(Math.abs(out.slopeX) + Math.abs(out.slopeZ), said).toBeLessThan(0.001);
        expect(Math.hypot(out.flowX, out.flowZ), said).toBeLessThan(0.002);
      }
    }
  }
});

it('has its face measured from the water before its own foot, not from the trough of the wave ahead', () => {
  const solver = new ShallowWaterSolver({ nx: 60, xMin: -60, dx: 1, zEdges: uniformEdges(-300, -60, 240), xBoundary: 'open' }, () => 1.8);
  const breaking = new Float64Array(solver.h.length), foam = new FoamField(solver, FOAM_DECAY.pool), air = new AerationField(solver), still = { x: 0, y: 0, z: 0 };
  const read = (wave: PoolWave, ahead: number, time: number, crest: number) => {
    solver.time = time;
    wave.update(solver, breaking, foam, [], 1 / 60, air);
    const water = new PhysicalSurfWater(solver, { peakPeriod: POOL.period, poolWave: wave });
    return { water, frame: new WaveFrameGauge().update(water, { x: -30, y: 0, z: crest + ahead }, still, 1 / 60, 90) };
  };
  const wave = new PoolWave(focus, 2, 'on');
  for (const age of [-6, -4, -2, -1]) for (const ahead of [15, 12, 8, 4, 2]) {
    const time = 15 + wave.release(-30) + age, p = wave['at'](-30, focus.z - 30 * wave.skew + wave.speed * (time - 15), time), { crest, height } = p;
    const { water, frame } = read(wave, ahead, time, crest);
    expect(water.troughReach).toBe(wave.tube!.lead);
    expect(frame.valid).toBe(true);
    expect(Math.abs(frame.faceHeight - height), `${age} s, ${ahead} m`).toBeLessThan(0.02);
    if (ahead === 15) expect(frame.faceFraction).toBeLessThan(0.02);
  }
  // The old wave has its foot looked for as far as ever.
  const old = new PoolWave(focus, 1.8), time = 26, { crest } = old['at'](-30, -215, time), { water, frame } = read(old, 3, time, crest);
  let low = Infinity;
  for (let d = 0; d < 40; d += 0.1) low = Math.min(low, old.surfaceAt(-30, crest + d, time));
  expect(water.troughReach).toBeUndefined();
  expect(frame.faceHeight).toBeCloseTo(old.surfaceAt(-30, crest, time) - low, 1);
});

it('asks nothing of the throw before the release, and is the same to the last digit as one worked out whole', () => {
  const quick = new TubeRun(2), whole = new TubeRun(2);
  // For this one no moment is early.
  Object.assign(whole, { quiet: -Infinity });
  const a = new TubeProfile(quick), b = new TubeProfile(whole), fly = vi.spyOn(quick, 'fly');
  const c = quick.speed / (1 + quick.spec.skew ** 2);
  for (const origin of [-213, -140]) for (const lane of [0.3, -5.7, -22.1, -48.9, -90.2, -101.3, 7.7]) {
    for (const age of [-9, -4, -2, -1, -0.5, -0.3, quick.quiet - 0.002, quick.quiet - 1e-9, quick.quiet + 1e-9, -0.1, -0.02, 0, 0.3, 1.2, 2.5]) {
      const time = 15 + quick.release(lane) + age;
      const read = (p: TubeProfile) => {
        p.set(lane, time, 1, 2, p.tube.toe, origin);
        p.prepareFlow();
        const row: number[] = [p.crest, p.height, p.lip, p.closure, p.airborne, p.landing, p.lumps];
        for (let d = -45; d < p.tube.lead + 1; d += 0.37) {
          row.push(p.level(d), p.slope(d), p.white(d), c * p.over(d, p.face(d)), p.gridFlow(d), p.gridLevel, p.drawn(d, lane, origin + d));
        }
        return row;
      };
      fly.mockClear();
      const row = read(a);
      if (age < quick.quiet - 0.001) expect(fly, `${lane} m, ${age} s`).not.toHaveBeenCalled();
      expect(row, `${lane} m, ${age} s`).toEqual(read(b));
      expect([a.flight, a.since]).toEqual([b.flight, b.since]);
      expect(a.flight).toBe(quick.flight(lane));
      expect(a.since).toBe((a.age - quick.flight(lane)) / quick.tau);
    }
  }
});

it('draws at every node the height and the white that are there', () => {
  const { wave, write } = tank(2);
  const nx = 40, nz = 190, rows = Float32Array.from({ length: nz }, (_, i) => 1.01 * i);
  for (const time of [41, 44.3, 47.9]) {
    write(time);
    const { lead } = wave.tube!, { crest } = wave['waterAt'](-60, -220, time);
    // The seventh row of the first lane lies where one wave's water ends and the next one's begins, or to either side of it.
    for (const edge of [-1e-9, 0, 1e-9]) {
      const grid = { xMin: -60, zMin: crest + lead + edge - 6, nx, nz, spacing: 1 }, lace = 0.5;
      const plain = new Float32Array(2 * nx * nz).fill(lace), close = new Float32Array(2 * nx * nz);
      wave.writeSurface(plain, grid);
      wave.writeSurface(close, grid, rows);
      for (let iz = 0; iz < nz; iz += 3) for (let ix = 0; ix < nx; ix++) {
        const x = grid.xMin + ix, z = grid.zMin + iz, k = 2 * (iz * nx + ix);
        if (z <= -25) {
          const p = wave['waterAt'](x, z, time) as TubeProfile, core = p.white(z - p.crest);
          expect(plain[k]).toBe(Math.fround(p.level(z - p.crest)));
          expect(plain[k + 1]).toBe(Math.fround(core + (1 - core) * 0.26 * lace));
        }
        const far = grid.zMin + rows[iz];
        if (far <= -25) expect(close[2 * (iz * nx + ix)]).toBe(Math.fround(wave.drawnAt(grid.xMin + rows[ix], far, time)));
      }
    }
  }
});

it('ends its face over the last four metres of its own water', () => {
  // Worked out by hand for the 1.8 m wave 5.81 s before the release: 0.922 of 1.8 m times the advisor's face, 2 / (1 + cosh kd), at half
  // of it 3.10 m ahead (k = 0.56863 per m), and from it the cubic that takes its height and its slope away over the last 4 of 14.733 m.
  const { section } = tank(), p = section(-30, 5 + tank().wave.release(-30) - 5.81);
  for (const [left, mm] of [[6, 45.645], [5, 26.005], [4, 14.777], [3, 7.983], [2, 3.557], [1, 0.918], [0.5, 0.235], [0, 0]]) {
    expect(1000 * p.level(14.7330275 - left), `${left} m before its end`).toBeCloseTo(mm, 2);
  }
});

it('gives up and takes back the sheet\'s water over the sheet\'s own width, in the samples and in the grid', () => {
  const out = createWaterSample();
  for (const height of [1.5, 2]) {
    const { wave, tube, solver, write, section } = tank(height), c = wave.speed / (1 + wave.skew ** 2);
    const read = (x: number, z: number, t: number) => {
      out.bedY = -1.6;
      wave.sampleSurface(x, 0, z, out, t);
      return out.flowZ;
    };
    let most = 0;
    for (const lane of [20, 0, -33, -75, -108]) for (const age of [0.05, 0.4, 0.8, 1, 1.25, 1.6, 1.9]) {
      const time = 5 + wave.release(lane) + age, p = section(lane, time), { crest, flight } = p;
      const strikes = flight * curlLaunch(tube.jet(lane), flight, tube.toe, Math.max(0, Math.min(tube.stop, age - flight)), tube.stop, tube.tau);
      for (const line of [0, strikes]) for (let d = line - 0.5; d < line + 0.5; d += 0.02) {
        most = Math.max(most, Math.abs(read(lane, crest + d + 0.0005, time) - read(lane, crest + d - 0.0005, time)));
      }
    }
    expect(most, `between two places 1 mm apart, ${height} m`).toBeLessThan(0.01);
    // A grid cell's mean holds what the sample of its middle does, in the two strips too.
    for (let n = 0; n < 40; n++) {
      const time = 5 + wave.release(0) + 0.9 + n * 0.01;
      write(time);
      const { crest, flight } = section(0, time);
      for (const d of [0, flight * tube.jet(0)]) {
        const i = solver.cellIndex(0, crest + d), z = solver.zCenters[Math.floor(i / solver.nx)], p = section(0, time);
        p.prepareFlow();
        expect(solver.qz[i]).toBeCloseTo(c * p.level(z - p.crest) + p.gridFlow(z - p.crest), 9);
      }
    }
    // Half of it is gone in the middle of the strip, where it all left before, and all of it on the other side.
    const time = 5 + wave.release(0) + 0.9, q = new TubeProfile(tube);
    q.set(0, time, 0, height, tube.toe, focus.z);
    q.prepareFlow();
    const places = [-0.35, 0, 0.35], launched = q['launched'], whole = places.map((d) => q.gridFlow(d));
    q['launched'] = 0;
    const gone = places.map((d, k) => whole[k] - q.gridFlow(d));
    expect(launched).toBeGreaterThan(0.4);
    [1, 0.5, 0].forEach((part, k) => expect(gone[k]).toBeCloseTo(part * launched, 9));
  }
});

it('feels a board\'s push by its size, however slowly the pile runs under it', () => {
  const { wave, solver, write, section } = tank(2), out = createWaterSample();
  const water = new PhysicalSurfWater(solver, { peakPeriod: POOL.period, poolWave: wave, breaking: solver.h.map(() => 0) });
  const ix = 1, x = solver.xCenters[ix];
  let tried = 0;
  for (const age of [0.9, 1.3, 1.8, 2.5]) {
    const time = 5 + wave.release(x) + age;
    for (let d = 0.5; d < 8; d += 1) {
      wave['reactions'].clear();
      write(time);
      const i = solver.cellIndex(x, section(x, time).crest + d), z = solver.zCenters[Math.floor(i / solver.nx)];
      const surface = wave.surfaceAt(x, z, time), before = solver.qz[i];
      const read = (y: number) => water.sampleAt(x, y, z, out).flowZ;
      water.sampleAt(x, surface, z, out);
      if (out.breaking < 0.3) continue;
      tried++;
      water.addReaction(x, z, 0, 0, 1);
      // The push that leaves the column running so across its way that the roller is just carried ashore, and a hair more.
      const each = solver.qz[i] - before, wanted = Math.abs(solver.qx[i]) / Math.sqrt(3);
      water.addReaction(x, z, 0, 0, (wanted - solver.qz[i]) / each - 0.005);
      const below = [0.05, 0.3, 0.6, 0.9, 1].map((t) => read(-1.6 + t * (surface + 1.6)));
      water.addReaction(x, z, 0, 0, 0.01);
      const above = [0.05, 0.3, 0.6, 0.9, 1].map((t) => read(-1.6 + t * (surface + 1.6)));
      above.forEach((v, k) => expect(Math.abs(v - below[k]), `${age} s, ${d} m`).toBeLessThan(0.0001));
      // And all the push is in the column, no more and no less.
      let sum = 0;
      for (let j = 0; j < 200; j++) sum += read(-1.6 + (j + 0.5) / 200 * (surface + 1.6)) / 200;
      expect(sum, `${age} s, ${d} m`).toBeCloseTo(solver.qz[i] / solver.h[i], 2);
    }
  }
  expect(tried).toBeGreaterThan(10);
});

it('gives the same answer in whatever order it is asked', () => {
  const { wave, tube } = tank(2), p = new TubeProfile(tube);
  const set = (age: number) => p.set(0, 5 + wave.release(0) + age, 0, 2, tube.toe, focus.z);
  set(-3);
  expect(p.stripVolume(0, 0.5)).toBe(0);
  set(0.5);
  expect(p.stripVolume(0, 0.5)).toBeCloseTo(p.poured(0, 0.5), 6);
  set(1.02);
  const rise = p.parcelRise(0.65, tube.jet(0));
  p.nearby(1 / 120);
  expect(p.parcelRise(0.65, tube.jet(0))).toBe(rise);
});
