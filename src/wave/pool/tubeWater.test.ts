import { Vector3 } from 'three';
import { expect, it, vi } from 'vitest';
import { PhysicalMode } from '../../game/PhysicalMode';
import { createWaterSample } from '../../physics/SurfWater';
import { AerationField } from '../AerationField';
import { FoamField } from '../FoamField';
import { ShallowWaterSolver, uniformEdges } from '../ShallowWaterSolver';
import type { LipImpact } from '../SprayCloud';
import { FOAM_DECAY } from '../SurfZoneSimulation';
import { curlFeed } from './PoolCurtain';
import { PoolWave } from './PoolWave';
import type { TubeProfile } from './TubeRun';

const focus = { x: 0, z: -200 };
function tank() {
  const wave = new PoolWave(focus, 1.8, 'on'), tube = wave.tube!;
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
        for (let r = d + 0.0025; r < tube.end; r += 0.005) sum += p.level(r) * 0.005;
        return sum;
      };
      const e = 0.0001;
      const change = (area(x, t + e) - area(x, t - e) - wave.skew * c * (area(x + e, t) - area(x - e, t))) / (2 * e);
      const p = section(x, t), eta = p.level(d), lift = eta + p.depression;
      const launch = p.age - p.flight;
      const landing = launch > 0 && launch < tube.stop && d < p.landing
        ? tube.flux(section(x, t - p.flight).lip) * curlFeed((tube.stop - launch) / tube.tau) : 0;
      const extra = change - landing, mean = (c * eta + extra) / (1.6 + eta);
      if (!dt) expect(solver.qz[i]).toBeCloseTo(c * eta + extra, 3);
      wave.sampleSurface(x, eta, z, out, t);
      const mixed = age < 0 ? 0 : 0.22;
      expect(out.flowZ).toBeCloseTo((1 - mixed) * c * lift / (1.6 + lift) + mixed * c * eta / out.waterDepth + extra / out.waterDepth, 3);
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
    const air = p.depression * (tube.end + tube.shoulder) - p.height * tube.width / 2;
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
  expect(out.flowZ).toBeCloseTo(wave.speed * p.height / ((4.5 + p.height) * (1 + wave.skew ** 2)), 7);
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
  const calls = vi.spyOn(wave, 'pulseAt');
  write(10.5);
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
