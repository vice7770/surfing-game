import { Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { surfZoneConfigFor } from '../../game/PhysicalMode';
import { physicalSettingsFor } from '../../game/SurfConditions';
import { PhysicalSurfWater } from '../../physics/PhysicalSurfWater';
import { createWaterSample } from '../../physics/SurfWater';
import { AerationField } from '../AerationField';
import { FoamField } from '../FoamField';
import type { LipImpact } from '../SprayCloud';
import { ShallowWaterSolver, uniformEdges } from '../ShallowWaterSolver';
import { FOAM_DECAY, SurfZoneSimulation } from '../SurfZoneSimulation';
import { curlVolume, POOL_CURL_ROWS } from './PoolCurtain';
import { PoolWave } from './PoolWave';

const origin = { x: 0, z: -200 };
const dt = 1 / 60;

describe.each([1.5, 1.8])('Peeling tube at %s m', (height) => {
  const lag = height === 1.8 ? 1.1 : 1.6;
  it('balances the volume of the pulse, return trough and sheet during launch, flight and landing', () => {
    const wave = new PoolWave(origin, height);
    for (const age of [-1, 0, 0.4, 0.8, 1.25, 1.75, 1.88, 2.2, 2.7, 4]) {
      const t = 25 + lag + age;
      const middle = origin.z + 5 * (age + lag);
      let displaced = 0;
      const dz = 0.01;
      for (let j = 0; j < 5000; j++) displaced += wave.surfaceAt(0, middle - 25 + (j + 0.5) * dz, t) * dz;
      expect(Math.abs(displaced + curlVolume(height, age))).toBeLessThan(0.00001);
    }
  });

  it('keeps the crest pointing down the pool from the unbroken shoulder through the foam', () => {
    const wave = new PoolWave(origin, height);
    // Find the actual wet ridge independently of the profile's phase formula.
    // Sample the whole approach first to avoid locking onto the smaller impact bore.
    function ridge(x: number, time: number) {
      const centre = origin.z + 5 * (time - 25) + 0.18 * x;
      let z = centre;
      let peak = -Infinity;
      for (let d = -6; d <= 6; d += 0.25) {
        const y = wave.surfaceAt(x, centre + d, time);
        if (y > peak) {
          peak = y;
          z = centre + d;
        }
      }
      let lo = z - 0.25, hi = z + 0.25;
      for (let i = 0; i < 16; i++) {
        const third = (hi - lo) / 3;
        if (wave.surfaceAt(x, lo + third, time) < wave.surfaceAt(x, hi - third, time)) lo += third;
        else hi -= third;
      }
      return (lo + hi) / 2;
    }
    let low = Infinity, high = -Infinity, bend = 0;
    for (const elapsed of [-2, 0, 0.5, 1, 2, 3, 5, 10, 15, 19]) {
      const time = 25 + lag + elapsed;
      const lip = -5.5 * elapsed;
      let previous = ridge(lip - 22, time);
      let heading: number | undefined;
      for (let dx = -21.5; dx <= 22; dx += 0.5) {
        const z = ridge(lip + dx, time);
        const slope = (z - previous) / 0.5;
        low = Math.min(low, slope);
        high = Math.max(high, slope);
        if (heading !== undefined) bend = Math.max(bend, Math.abs(slope - heading));
        previous = z;
        heading = slope;
      }
    }
    // A metre along the crest must never fold backwards or jump out in front.
    expect(low).toBeGreaterThan(0.08);
    expect(high).toBeLessThan(0.30);
    expect(bend).toBeLessThan(0.015);
  });

  it('peels steadily along the shoulder without a stalled or reversed closeout', () => {
    const wave = new PoolWave(origin, height);
    let last = Infinity;
    for (let x = -100; x <= 14; x += 0.5) {
      const release = 25 + lag - x / 5.5;
      const z = origin.z + 5 * (release - 25) + 0.18 * x;
      let lo = release, hi = release + 3;
      for (let i = 0; i < 12; i++) {
        const t = (lo + hi) / 2;
        if (wave.closureAt(x, z, t) < 0.5) lo = t;
        else hi = t;
      }
      expect(hi - release).toBeLessThan(1.6);
      expect(hi).toBeLessThan(last);
      last = hi;
    }
  });

  it('raises a smooth bore beyond touchdown and matches its slope on the board', () => {
    const wave = new PoolWave(origin, height);
    const out = { ...createWaterSample(), bedY: -3 };
    const t = 25 + lag + 1.15;
    const middle = origin.z + 5 * (1.15 + lag);
    let bore = -Infinity;
    for (let i = -150; i < 160; i++) {
      const z = middle + i * 0.1;
      wave.sampleSurface(0, 0, z, out, t);
      if (out.breaking > 0.5) bore = Math.max(bore, out.surfaceY);
      const dz = 1e-6;
      const slope = (wave.surfaceAt(0, z + dz, t) - wave.surfaceAt(0, z - dz, t)) / (2 * dz);
      expect(out.slopeZ).toBeCloseTo(slope, 5);
    }
    expect(bore).toBeGreaterThan(-0.15);
  });

  function channel() {
    const solver = new ShallowWaterSolver({
      nx: 9, xMin: -4.5, dx: 1, zEdges: uniformEdges(-230.5, -169.5, 61), xBoundary: 'open',
    }, () => 3);
    const wave = new PoolWave(origin, height);
    const breaking = new Float64Array(solver.h.length);
    const aeration = new AerationField(solver);
    const foam = new FoamField(solver, FOAM_DECAY.pool);
    const options = { peakPeriod: 10, breaking, aeration };
    const water = new PhysicalSurfWater(solver, { ...options, poolWave: wave });
    const impacts: LipImpact[] = [];
    const update = (time: number, step = 0) => {
      solver.time = time;
      impacts.length = 0;
      wave.update(solver, breaking, foam, impacts, step, aeration);
    };
    return { wave, water, solver, update, aeration, impacts, breaking, ocean: new PhysicalSurfWater(solver, options) };
  }

  it('shows a section without changing a bit of the wave', () => {
    const plain = channel();
    const read = channel();
    const sheet = (wave: PoolWave) => {
      const points = new Float32Array(4 * 8192);
      const triangles = new Uint32Array(3 * 16384);
      const count = wave.curtain.writeSheet(points, triangles);
      return [points.subarray(0, 4 * count.points), triangles.subarray(0, 3 * count.triangles)];
    };
    let landings = 0;
    // From before the lip is thrown in the channel until its broken wave has settled.
    for (let n = 0; n <= 300; n++) {
      const time = 25 + lag - 1 + n * dt;
      plain.update(time, n ? dt : 0);
      read.update(time, n ? dt : 0);
      for (const x of [-200, -70, -4, 0, 3.3, 28, 60]) for (const ahead of [0, 1.5, -20]) {
        const section = read.wave.sectionAt(x, time + ahead);
        expect(Number.isFinite(section.height)).toBe(true);
      }
      for (const name of ['h', 'qx', 'qz'] as const) expect(read.solver[name], name).toEqual(plain.solver[name]);
      expect(read.breaking).toEqual(plain.breaking);
      expect(read.impacts).toEqual(plain.impacts);
      expect(read.wave.rollers).toEqual(plain.wave.rollers);
      expect(sheet(read.wave)).toEqual(sheet(plain.wave));
      landings += read.impacts.length;
    }
    expect(landings).toBeGreaterThan(0);
    // It is the pulse whose sheet falls there: its crest is the surface's own height.
    const time = 25 + lag + 0.5;
    const { age, crest, height: high, depression } = read.wave.sectionAt(0, time);
    expect(age).toBeCloseTo(0.5, 9);
    expect(high - depression).toBeCloseTo(read.wave.surfaceAt(0, crest, time), 9);
  });

  it('lands the draining sheet at the vertical speed felt at its rim', () => {
    const { wave, update, impacts } = channel();
    update(25 + lag + 316 * dt, dt);
    let checked = 0;
    for (const hit of impacts) {
      if (hit.x < -22 || hit.x > -19) continue;
      const tip = new Vector3(hit.x, hit.y!, hit.z);
      let matched = false;
      wave.curtain.forEachContactNear(tip, 0.6, parcel => {
        if (parcel.position.distanceTo(tip) > 0.00002) return;
        expect(parcel.velocity.y).toBeCloseTo(hit.vy, 3);
        matched = true;
      });
      expect(matched).toBe(true);
      checked++;
    }
    expect(checked).toBeGreaterThan(2);
  });

  if (height === 1.8) it('keeps the last strip against the closed face as the bore runs ahead', () => {
    const { wave, update } = channel();
    const out = { ...createWaterSample(), bedY: -3 };
    // Fixed point about 5 cm above the wet face at the instant of closure.
    const x = -23.64, y = -0.135, z = -168.13488;
    for (const t of [32 - 2 * dt, 32 - dt, 32]) {
      update(t, dt);
      wave.sampleSurface(x, y, z, out);
      expect(out.surfaceY).toBeLessThan(y);
      if (t >= 32 - dt) expect(wave.closureAt(x, z, t)).toBe(1);
      expect(wave.curtain.covers(x, y, z)).toBe(false);
      expect(out.covered).toBe(false);
    }
  });

  it('ignores a sliver of air between the sealed triangles and the curved face', () => {
    const { wave, update } = channel();
    const [x, z, t] = height === 1.8
      ? [-7.056, -175.628406, 29 + 17 * dt]
      : [-14.472, -167.810588, 31 + 7 * dt];
    update(t, dt);
    const out = { ...createWaterSample(), bedY: -3 };
    expect(wave.closureAt(x, z, t)).toBe(1);
    wave.sampleSurface(x, wave.surfaceAt(x, z) + 0.002, z, out);
    expect(out.covered).toBe(false);
  });

  it('balances the rendered exit sheet against the water missing from the face', () => {
    const { wave, update } = channel();
    const points = new Float32Array(8192 * 4);
    const indices = new Uint32Array(16384 * 3);
    const t = 25 + lag + 4.1;
    update(t);
    const count = wave.curtain.writeSheet(points, indices).points;
    let checked = 0;
    for (let k = 0; k < count; k += POOL_CURL_ROWS) {
      const x = points[4 * k];
      if (x < -18 || x > -14 || !points[4 * k + 3]) continue;
      const tip = 4 * k;
      expect(points[tip + 1]).toBeCloseTo(wave.surfaceAt(x, points[tip + 2]), 4);
      let airborne = 0;
      for (let j = k; j < k + POOL_CURL_ROWS - 1; j++) {
        const i = 4 * j;
        const arc = Math.hypot(points[i + 1] - points[i + 5], points[i + 2] - points[i + 6]);
        airborne += arc * (points[i + 3] + points[i + 7]) / 2;
      }
      // Integrate a full 50 m period, independently of the feed calculation.
      let displaced = 0;
      for (let j = 0; j < 5000; j++) {
        displaced += 0.01 * wave.surfaceAt(x, origin.z + 0.18 * x + 5 * (t - 30) + (j + 0.5) * 0.01);
      }
      expect(airborne).toBeGreaterThan(0);
      expect(Math.abs(displaced + airborne)).toBeLessThan(0.00002);
      checked++;
    }
    expect(checked).toBeGreaterThan(5);
  });

  it('conserves the machine discharge and uses the ocean depth profile on the clean face', () => {
    const { water, ocean, solver, update } = channel();
    const out = createWaterSample();
    for (const age of [-1, -0.5, 0, 0.8, 1.5]) {
      update(25 + lag + age);
      for (let dz = -5; dz <= 10; dz++) {
        const z = Math.round(origin.z + 5 * (lag + age)) + dz;
        const surface = water.surfaceAt(0, z);
        const i = solver.cellIndex(0, z);
        expect(solver.qz[i] - 0.18 * solver.qx[i]).toBeCloseTo(5 * surface, 8);
        water.sampleAt(0, -3, z, out);
        expect(out.flowY).toBeCloseTo(0, 8);
        if (out.regime !== 'profile') continue;
        const ref = ocean.sampleAt(0, -3, z, createWaterSample());
        expect(out.flowZ).toBeCloseTo(ref.flowZ, 9);
        const depth = surface + 3;
        let discharge = 0;
        for (let k = 0; k < 64; k++) {
          water.sampleAt(0, -3 + depth * (k + 0.5) / 64, z, out);
          discharge += depth * (out.flowZ - 0.18 * out.flowX) / 64;
        }
        expect(discharge).toBeCloseTo(5 * surface, 4);
      }
    }
  });

  it('carries the paddler shoreward above the return current on the approaching shoulder', () => {
    const { water, solver, update } = channel();
    update(23);
    const out = createWaterSample();
    const z = origin.z - 10 + 5;
    const i = solver.cellIndex(0, z);
    expect(solver.qz[i]).toBeLessThan(0);
    water.sampleAt(0, water.surfaceAt(0, z), z, out);
    expect(out.flowZ).toBeGreaterThan(0.1);
    expect(out.flowX).toBeCloseTo(-0.18 * out.flowZ, 8);
  });

  it('samples the same partial-depth plume as the ocean, including its clear water below', () => {
    const { water, ocean, update, aeration } = channel();
    update(20);
    aeration.air.fill(0.06);
    aeration.depth.fill(0.5);
    aeration.turbulence.fill(0.3);
    for (const y of [-0.1, -0.75, -3]) {
      const pool = water.sampleAt(0, y, -200, createWaterSample());
      const sea = ocean.sampleAt(0, y, -200, createWaterSample());
      expect(pool.voidFraction).toBeCloseTo(y >= -0.5 ? 0.12 : 0, 9);
      expect(pool.voidFraction).toBe(sea.voidFraction);
      expect(pool.turbulence).toBe(sea.turbulence);
    }
  });

  it('applies a board impulse to the four wet cells once and carries its decay through the next pulse update', () => {
    const { water, solver, update } = channel();
    update(20);
    const x = 0.5, z = -200.5;
    const velocity = () => water.sampleAt(x, 0, z, createWaterSample()).flowX;
    expect(velocity()).toBeCloseTo(0, 9);
    water.addReaction(x, z, 1025, 0, 0);
    const changed = velocity();
    expect(changed).toBeLessThan(0);
    // The wake mixes below the board. Its whole discharge is still there.
    let discharge = 0;
    for (let k = 0; k < 128; k++) {
      const y = -3 + 3 * (k + 0.5) / 128;
      discharge += 3 * water.sampleAt(x, y, z, createWaterSample()).flowX / 128;
    }
    expect(discharge).toBeCloseTo(-0.25, 4);
    for (const across of [0, 1]) for (const along of [-201, -200]) {
      expect(solver.qx[solver.cellIndex(across, along)]).toBeCloseTo(-0.25, 9);
    }
    update(20 + dt, dt);
    expect(velocity()).toBeCloseTo(changed * Math.exp(-dt / 0.65), 9);
    update(20);
    expect(velocity()).toBeCloseTo(0, 9);
  });

  it('keeps phase and normal continuous between machine pulses', () => {
    const wave = new PoolWave(origin, height);
    const out = { ...createWaterSample(), bedY: -3 };
    for (let frame = 0; frame < 600; frame += 3) {
      const t = 20 + frame * dt;
      for (const x of [-127, -54, 0, 12, 21]) {
        const seam = origin.z + x * 0.18 + (t - 20) * 5;
        for (const d of [-0.001, 0, 0.001]) {
          const rise = wave.sampleSurface(x, 0, seam + d, out, t);
          expect(Math.abs(out.surfaceY) + Math.hypot(out.slopeX, rise, out.slopeZ)).toBeLessThan(1e-8);
        }
      }
    }
  });

  it.each([1, 36])('shares one face across the simulation, board and display on step %i', (step) => {
    const settings = physicalSettingsFor('pool', {
      swell: height === 1.8 ? 'big' : 'small', waves: 'peeling', time: 'midday', tide: 'mid', wind: 'calm',
    }, { stage: 2, compute: 'cpu' });
    const sim = new SurfZoneSimulation(surfZoneConfigFor(settings, 1, false));
    const wave = sim.poolWave!;
    expect(wave.height).toBe(height);
    const water = PhysicalSurfWater.forSimulation(sim);
    const out = createWaterSample();
    // Check touchdown and the moving toe of the closing bore at both phases.
    for (let i = 0; i < step; i++) sim.step(dt);
    expect(wave.time).toBe(sim.seaTime);
    expect(sim.lipImpacts.length).toBeGreaterThan(0);
    const points = new Float32Array(8192 * 4);
    const count = wave.curtain.writeSheet(points, new Uint32Array(16384 * 3)).points;
    // The last cross-section of each strip is welded to the face, all
    // the way from the crest to the toe. It must not add another parcel.
    let sealed = 0;
    for (let k = 0; k < count; k += POOL_CURL_ROWS) {
      const root = 4 * (k + POOL_CURL_ROWS - 1);
      const x = points[root], z = points[root + 2];
      if (wave.closureAt(x, z, wave.time) < 1) continue;
      for (let j = k; j < k + POOL_CURL_ROWS; j++) {
        const surface = wave.surfaceAt(x, points[4 * j + 2]);
        expect(points[4 * j + 1]).toBeCloseTo(surface, 4);
        expect(points[4 * j + 3]).toBe(0);
      }
      sealed++;
    }
    expect(sealed).toBeGreaterThan(0);
    for (const impact of sim.lipImpacts) {
      expect(impact.vy).toBeLessThan(0);
      expect(impact.volume).toBeGreaterThan(0);
      expect(impact.y).toBeCloseTo(water.surfaceAt(impact.x, impact.z), 8);
      let tip = 0;
      while (tip < count && Math.abs(points[4 * tip] - impact.x) > 0.001) tip += POOL_CURL_ROWS;
      expect(tip).toBeLessThan(count);
      expect(points[4 * tip + 1]).toBeCloseTo(water.surfaceAt(impact.x, impact.z), 4);
      expect(points[4 * tip + 2]).toBeCloseTo(impact.z, 4);
    }
    const hit = sim.lipImpacts[Math.floor(sim.lipImpacts.length / 2)];
    // The white plume has a finite penetration. Drag and buoyancy sample
    // the same advected bubbles as the renderer, with eddies fading downward.
    const top = water.sampleAt(hit.x, water.surfaceAt(hit.x, hit.z) - 0.001, hit.z, createWaterSample());
    const deep = water.sampleAt(hit.x, top.bedY, hit.z, createWaterSample());
    expect(top.voidFraction).toBeGreaterThan(0);
    // In shallow water the plunge can reach the floor.
    expect(deep.voidFraction).toBeLessThanOrEqual(top.voidFraction!);
    expect(top.turbulence).toBeGreaterThan(deep.turbulence!);
    expect(sim.foam.residual.some(v => v > 0)).toBe(true);
    const grid = { xMin: hit.x, zMin: hit.z - 5, nx: 3, nz: 61, spacing: 0.1 };
    const displayed = new Float32Array(2 * grid.nx * grid.nz);
    sim.writeUniformSurface(displayed, grid);
    const worker = new Float32Array(displayed.length);
    sim.writeUniformSnapshot(worker, new Float32Array(worker.length), new Float32Array(worker.length), grid);
    expect(worker).toEqual(displayed);
    for (let iz = 0; iz < grid.nz; iz++) {
      const z = grid.zMin + iz * grid.spacing;
      water.sampleAt(hit.x, 0, z, out);
      expect(out.surfaceY).toBeCloseTo(displayed[2 * iz * grid.nx], 5);
      const cover = displayed[2 * iz * grid.nx + 1];
      expect(cover).toBeGreaterThanOrEqual(out.breaking - 1e-6);
      expect(cover).toBeLessThanOrEqual(1);
      const atSurface = water.sampleAt(hit.x, out.surfaceY, z, createWaterSample());
      const change = (wave.surfaceAt(hit.x, z, wave.time + 0.002) - wave.surfaceAt(hit.x, z, wave.time - 0.002)) / 0.004;
      expect(atSurface.flowY - atSurface.slopeX * atSurface.flowX - atSurface.slopeZ * atSurface.flowZ).toBeCloseTo(change, 6);
      expect(out.surfaceY).toBeCloseTo(sim.heightAt(hit.x, z), 8);
      expect(Math.hypot(out.normalX, out.normalY, out.normalZ)).toBeCloseTo(1, 9);
      expect(Number.isFinite(out.flowY)).toBe(true);
    }
    water.setSampleTime(-dt / 2);
    expect(water.surfaceAt(hit.x, hit.z - 3)).toBeCloseTo(wave.surfaceAt(hit.x, hit.z - 3, wave.time - dt / 2), 8);
  });
});
