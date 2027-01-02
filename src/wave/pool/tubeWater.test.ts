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
import { curlFeed } from './PoolCurtain';
import { PoolWave } from './PoolWave';
import type { TubeProfile } from './TubeRun';

const focus = { x: 0, z: -200 };
function tank(height = 1.8) {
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
    return wave['at'](x, focus.z + wave.skew * x + wave.speed * (time - 5), time) as TubeProfile;
  }
  return { wave, tube, solver, write, section };
}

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

it.each([0, -75.12, -78])('returns the launch flux and draws down only the airborne volume in lane %s', x => {
  const { wave, tube, write, section } = tank();
  const start = 5 + wave.release(x);
  let emitted = 0, landed = 0, error = 0;
  for (let j = 0; j < 120; j++) {
    const time = start + (j + 0.5) / 60;
    const p = section(x, time);
    if (p.age < tube.stop) emitted += tube.flux(p.lip) * curlFeed((tube.stop - p.age) / tube.tau) / 60;
    const air = p.depression * (tube.end + tube.shoulder - p.back) / 2 - p.height * tube.width / 2;
    const hit = write(time).find(h => Math.abs(h.x - x) < 1e-6);
    landed += (hit?.volume ?? 0) / 0.24;
    if (j === 60) error = Math.abs(air - (emitted - landed));
  }
  expect(landed).toBeCloseTo(emitted, 2);
  expect(error).toBeLessThan(0.01);
});

it('leaves no breaking, rollers or impacts where the wave died before release', () => {
  const { wave, write, section } = tank();
  const x = -85.44, time = 6 + wave.release(x);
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
  const { wave, write, section } = tank();
  const x = -79.2, time = 5 + wave.release(x) + 1;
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

it('runs at the surface as much faster than the mean of its column as the table says, and lies still ahead', () => {
  for (const height of [1.8, 2]) {
    const { wave, tube, section } = tank(height), { share, until, over } = tube.spec, lane = -30;
    const c = wave.speed / (1 + wave.skew ** 2), out = createWaterSample();
    for (const before of [6, 4, 3, 2, 1, 0.3, 0]) {
      const time = 5 + wave.release(lane) - before * Math.sqrt(height / 2);
      for (const s of [1, 0.9, 0.75, 0.5, 0.25, 0.1]) {
        const p = section(lane, time), d = up(p, s), { crest } = p;
        p.prepareFlow();
        const eta = p.level(d), mean = (c * eta + p.gridFlow(d)) / (1.8 + eta);
        out.bedY = -1.8;
        wave.sampleSurface(lane, eta, crest + d, out, time);
        const said = `${height} m, ${before} s, ${s} up`;
        expect(Math.abs(out.flowZ - mean - c * over[until.indexOf(before)][share.indexOf(s)]), said).toBeLessThan(0.03);
      }
      // Past its own foot, and before the trough of the wave ahead begins.
      const { crest } = section(lane, time), still = (tube.lead + POOL.period * wave.speed - tube.end) / 2;
      wave.sampleSurface(lane, 0, crest + still, out, time);
      expect(Math.abs(out.surfaceY)).toBeLessThan(0.001);
      expect(Math.hypot(out.flowX, out.flowZ)).toBeLessThan(0.005);
    }
  }
});

it('keeps that speed after the release, loses it by 0.3 s after the landing, and has little of it behind the crest', () => {
  const { wave, tube, section } = tank(2), lane = -30, c = wave.speed / (1 + wave.skew ** 2), out = createWaterSample();
  const { share, over } = tube.spec;
  const extra = (age: number, place: number | 'face') => {
    const time = 5 + wave.release(lane) + age, p = section(lane, time), d = place === 'face' ? up(p, 0.75) : place, { crest } = p;
    p.prepareFlow();
    const mean = (c * p.level(d) + p.gridFlow(d)) / (1.8 + p.level(d));
    out.bedY = -1.8;
    wave.sampleSurface(lane, 0, crest + d, out, time);
    return (out.flowZ - mean) / c;
  };
  const face = over[0][share.indexOf(0.75)], flight = tube.flight(lane);
  for (const age of [0, 0.2, 0.5, flight]) expect(extra(age, 'face')).toBeCloseTo(face, 2);
  expect(extra(flight + 0.15, 'face')).toBeCloseTo(face / 2, 1);
  for (const age of [flight + 0.3, flight + 1, flight + 4]) for (const place of ['face', -3] as const) expect(extra(age, place)).toBeCloseTo(0, 6);
  for (const age of [-6, -2, 0]) {
    expect(extra(age, -1e-6)).toBeCloseTo(extra(age, 1e-6), 5);
    expect(extra(age, -6)).toBeCloseTo(0.04, 6);
    for (const d of [-12, -20, -40]) expect(extra(age, d)).toBeCloseTo(0, 6);
    let last = extra(age, 0);
    for (let d = -0.5; d >= -13; d -= 0.5) { const now = extra(age, d); expect(now).toBeLessThanOrEqual(last + 1e-9); last = now; }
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
        // The sheet leaves the crest and strikes ahead of it: those two places give and take water of their own.
        if ((d >= 0 && d - long <= 0) || (d >= p.landing && d - long <= p.landing)) continue;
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
    for (const d of [-35, -12, -5, -1, 1, 2, 5, 8, 14]) {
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
