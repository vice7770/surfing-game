import { describe, expect, it } from 'vitest';
import { surfZoneConfigFor } from '../../game/PhysicalMode';
import { physicalSettingsFor } from '../../game/SurfConditions';
import { PhysicalSurfWater } from '../../physics/PhysicalSurfWater';
import { createWaterSample } from '../../physics/SurfWater';
import { SurfZoneSimulation } from '../SurfZoneSimulation';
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
      wave.sampleAt(0, 0, z, out, t);
      if (out.breaking > 0.5) bore = Math.max(bore, out.surfaceY);
      const dz = 1e-6;
      const slope = (wave.surfaceAt(0, z + dz, t) - wave.surfaceAt(0, z - dz, t)) / (2 * dz);
      expect(out.slopeZ).toBeCloseTo(slope, 5);
    }
    expect(bore).toBeGreaterThan(-0.15);
  });

  it('conserves discharge through the full water column as the face steepens', () => {
    const wave = new PoolWave(origin, height);
    const out = { ...createWaterSample(), bedY: -3 };
    // Two-point Gauss quadrature integrates the vertical cubic exactly.
    for (const age of [-1, -0.5, 0, 0.8, 1.5]) {
      const t = 25 + lag + age;
      for (let dz = -5; dz <= 10; dz++) {
        const z = origin.z + 5 * (lag + age) + dz;
        const surface = wave.surfaceAt(0, z, t);
        const depth = surface - out.bedY;
        let discharge = 0;
        for (const sign of [-1, 1]) {
          const y = out.bedY + depth * 0.5 * (1 + sign / Math.sqrt(3));
          wave.sampleAt(0, y, z, out, t);
          discharge += 0.5 * depth * (out.flowZ - 0.18 * out.flowX);
        }
        expect(discharge).toBeCloseTo(5 * surface, 8);
        wave.sampleAt(0, out.bedY, z, out, t);
        expect(out.flowY).toBeCloseTo(0, 8);
      }
    }
  });

  it('returns to still water with no velocity jump between pulses', () => {
    const wave = new PoolWave(origin, height);
    const out = { ...createWaterSample(), bedY: -3 };
    for (let frame = 0; frame < 600; frame += 3) {
      const t = 20 + frame * dt;
      for (const x of [-127, -54, 0, 12, 21]) {
        const seam = origin.z + x * 0.18 + (t - 20) * 5;
        for (const d of [-0.001, 0, 0.001]) {
          wave.sampleAt(x, 0, seam + d, out, t);
          expect(Math.abs(out.surfaceY) + Math.hypot(out.flowX, out.flowY, out.flowZ)).toBeLessThan(1e-8);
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
    const grid = { xMin: hit.x, zMin: hit.z - 5, nx: 3, nz: 61, spacing: 0.1 };
    const displayed = new Float32Array(2 * grid.nx * grid.nz);
    wave.writeSurface(displayed, grid);
    for (let iz = 0; iz < grid.nz; iz++) {
      const z = grid.zMin + iz * grid.spacing;
      water.sampleAt(hit.x, 0, z, out);
      expect(out.surfaceY).toBeCloseTo(displayed[2 * iz * grid.nx], 5);
      expect(out.surfaceY).toBeCloseTo(sim.heightAt(hit.x, z), 8);
      expect(Math.hypot(out.normalX, out.normalY, out.normalZ)).toBeCloseTo(1, 9);
      expect(Number.isFinite(out.flowY)).toBe(true);
    }
    water.setSampleTime(-dt / 2);
    expect(water.surfaceAt(hit.x, hit.z - 3)).toBeCloseTo(wave.surfaceAt(hit.x, hit.z - 3, wave.time - dt / 2), 8);
  });
});
