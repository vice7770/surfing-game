import { describe, expect, it } from 'vitest';
import { crestShapeSwitch } from '../game/PhysicalMode';
import { PhysicalSurfWater } from '../physics/PhysicalSurfWater';
import { CrestShape, type CrestShapeGrid } from './CrestShape';
import { CREST_TABLE, CREST_TABLE_D, CREST_TABLE_HD, CREST_TABLE_POINTS, CREST_TABLE_T } from './crestShapeTable';
import type { SolverDevice } from './SurfZoneSimulation';
import { SurfZoneRunner } from './SurfZoneRunner';
import { SurfZoneSimulation, type SurfZoneConfig } from './SurfZoneSimulation';
import { emptyTransfer } from './gpu/GpuBoussinesq';

/** One crest on flat water 3 m deep: a bell 2.2 m high at z = 40 (H/d 0.73), three columns, 1 m cells. */
function bell(): CrestShapeGrid {
  const nx = 3;
  const nz = 100;
  const zCenters = new Float64Array(nz).map((_, k) => k);
  const h = new Float64Array(nx * nz);
  const bed = new Float64Array(nx * nz).fill(-3);
  for (let k = 0; k < nz; k += 1) for (let i = 0; i < nx; i += 1) h[k * nx + i] = 3 + 2.2 * Math.exp(-(((k - 40) / 5) ** 2));
  return { nx, nz, dx: 1, xCenters: new Float64Array([0, 1, 2]), zCenters, dz: new Float64Array(nz).fill(1), h, bed, restLevel: 0 };
}

/** F at s m ahead from the table itself, for d 3, the H/d given and T 14 (independent of the module's indexing). */
function tableF(ratio: number, s: number): number {
  const a = CREST_TABLE_D.indexOf(3);
  const t = CREST_TABLE_T.indexOf(14);
  let b = 0;
  while (CREST_TABLE_HD[b + 1] < ratio) b += 1;
  const tb = (ratio - CREST_TABLE_HD[b]) / (CREST_TABLE_HD[b + 1] - CREST_TABLE_HD[b]);
  const at = (hd: number) => ((a * CREST_TABLE_HD.length + hd) * CREST_TABLE_T.length + t) * CREST_TABLE_POINTS + s / 0.25;
  return CREST_TABLE[at(b)] * (1 - tb) + CREST_TABLE[at(b + 1)] * tb;
}

const canyon: SurfZoneConfig = {
  spot: 'canyon', seed: 3, significantHeight: 2.4, peakPeriod: 14, directionDegrees: 0, spreading: 24, tide: 0,
  componentCount: 8, alongShore: 40, dx: 1, fineSpacing: 1, coarseSpacing: 4, spinUpPeriods: 1,
};

describe('CrestShape (W5, ?crestShape)', () => {
  it('reads the switch: ref and half, nothing else', () => {
    expect(crestShapeSwitch('?crestShape=ref')).toEqual({ crestShape: 'ref' });
    expect(crestShapeSwitch('?crestShape=HALF')).toEqual({ crestShape: 'half' });
    expect(crestShapeSwitch('?crestShape=on')).toEqual({});
    expect(crestShapeSwitch('')).toEqual({});
  });

  it('draws the stream-function top for the crest\'s depth and height, keeping its height, place and water', () => {
    const grid = bell();
    const shape = new CrestShape(grid, 14, 'ref');
    shape.update(new Float64Array(grid.h.length));
    expect(shape.counts[1]).toBe(1);
    const x = 1;
    const plain = (z: number) => grid.h[z * 3 + 1] + grid.bed[z * 3 + 1];
    const top = plain(40);
    const ratio = top / 3;
    expect(shape.shape(x, 40, top, 3 + top)).toBeCloseTo(top, 9);
    // Within the window's full weight the node is the reference itself: crest − H·(1 − F(s)), ahead and behind.
    for (const s of [1, 2, 3]) {
      const expected = top - (top - plain(80)) * (1 - tableF(Math.min(0.75, (top - plain(80)) / 3), s));
      expect(shape.shape(x, 40 + s, plain(40 + s), 3 + plain(40 + s))).toBeCloseTo(expected, 6);
    }
    expect(ratio).toBeGreaterThan(0.7);
    // The 0–1 m and 1–2 m chords go from the bell's round top to the reference's.
    const chord = (a: number, b: number) => (Math.atan(Math.abs(shape.shape(x, 40 + a, plain(40 + a), 3) - shape.shape(x, 40 + b, plain(40 + b), 3)) / (b - a)) * 180) / Math.PI;
    expect(chord(0, 1)).toBeGreaterThan(14);
    expect(chord(1, 2)).toBeGreaterThan(20);
    // The water: what the shape takes along the column it gives back (at the column's cells, where the lift is solved).
    let moved = 0;
    let taken = 0;
    for (let z = 0; z < grid.nz; z += 1) {
      const d = shape.shape(x, z, plain(z), grid.h[z * 3 + 1]) - plain(z);
      moved += d;
      taken += Math.min(0, d);
    }
    expect(taken).toBeLessThan(-2);
    expect(Math.abs(moved)).toBeLessThan(1e-9 * Math.abs(taken) + 1e-9);
    expect(shape.stats).toMatchObject({ crests: 3, shaped: 3, capped: 0 });
  });

  it('goes half way with half, and fades out where the face breaks strongly', () => {
    const grid = bell();
    const ref = new CrestShape(grid, 14, 'ref');
    const half = new CrestShape(grid, 14, 'half');
    const calm = new Float64Array(grid.h.length);
    ref.update(calm);
    half.update(calm);
    const plain = grid.h[42 * 3 + 1] + grid.bed[42 * 3 + 1];
    const full = ref.shape(1, 42, plain, 4) - plain;
    const halfway = half.shape(1, 42, plain, 4) - plain;
    expect(full).toBeLessThan(-0.1);
    // Half the pull, plus half the crest's own (smaller) lift, which the half window lets in.
    expect(halfway).toBeLessThan(0);
    expect(halfway).toBeGreaterThan(full);
    expect(halfway).toBeCloseTo(full / 2, 1);
    const broken = new Float64Array(grid.h.length).fill(0.7);
    ref.update(broken);
    expect(ref.shape(1, 42, plain, 4)).toBe(plain);
  });

  it('leaves the sea without the switch, and shapes the Canyon\'s felt and drawn surface alike at 1 and 2 m', () => {
    expect(new SurfZoneSimulation(canyon, 'warm').crestShape).toBeUndefined();
    const simulation = new SurfZoneSimulation({ ...canyon, crestShape: 'ref' }, 'warm');
    for (let k = 0; k < 3; k += 1) simulation.step(simulation.solver.maxStableStep());
    const shape = simulation.crestShape!;
    expect(shape.stats.shaped).toBeGreaterThan(0);
    for (const spacing of [1, 2]) {
      const water = PhysicalSurfWater.forSimulation(simulation, undefined, spacing);
      const grid = simulation.renderGrid(spacing);
      const drawn = new Float32Array(grid.nx * grid.nz * 2);
      simulation.writeUniformSurface(drawn, grid);
      let moved = 0;
      let worst = 0;
      for (let r = 0; r < grid.nz; r += 1) {
        const z = grid.zMin + r * spacing;
        for (let c = 0; c < grid.nx; c += 1) {
          const x = grid.xMin + c * spacing;
          const felt = water.surfaceAt(x, z);
          worst = Math.max(worst, Math.abs(felt - drawn[(r * grid.nx + c) * 2]));
          const depth = simulation.solver.sampleCentered(simulation.solver.h, x, z);
          if (depth > 0.01 && Math.abs(shape.shape(x, z, depth + simulation.bedAt(x, z), depth) - depth - simulation.bedAt(x, z)) > 0.05) moved += 1;
        }
      }
      // Float32 nodes: within 1e-6 m of 10 m heights is the drawn copy's own rounding.
      expect(worst).toBeLessThan(1e-5);
      expect(moved).toBeGreaterThan(20);
    }
    // The worker's snapshot writes the same shaped heights as the separate writer.
    const grid = simulation.renderGrid(1);
    const n = grid.nx * grid.nz * 2;
    const alone = new Float32Array(n);
    const together = [new Float32Array(n), new Float32Array(n), new Float32Array(n)] as const;
    simulation.writeUniformSurface(alone, grid, false);
    simulation.writeUniformSnapshot(together[0], together[1], together[2], grid);
    expect(together[0]).toEqual(alone);
  }, 60_000);

  it('shapes the device tier\'s water as the CPU tier\'s, byte for byte (the shape runs after the water on both)', async () => {
    const config = { ...canyon, crestShape: 'ref' as const };
    const cpu = SurfZoneRunner.forWorker(config, {}, 'warm');
    const gpu = SurfZoneRunner.forWorker(config, {}, 'warm');
    const device: SolverDevice = {
      async step(dt) {
        gpu.simulation.solver.step(dt);
      },
      dispose() {},
      transfer: emptyTransfer(),
      configure: () => {},
    };
    expect(await gpu.useDevice(async () => device)).toBe(true);
    for (let k = 0; k < 4; k += 1) {
      await cpu.advanceAsync(1);
      await gpu.advanceAsync(1);
    }
    expect(gpu.simulation.crestShape!.stats.shaped).toBeGreaterThan(0);
    const grid = cpu.simulation.renderGrid(1);
    const n = grid.nx * grid.nz * 2;
    const a = [new Float32Array(n), new Float32Array(n), new Float32Array(n)] as const;
    const b = [new Float32Array(n), new Float32Array(n), new Float32Array(n)] as const;
    cpu.simulation.writeUniformSnapshot(a[0], a[1], a[2], grid);
    gpu.simulation.writeUniformSnapshot(b[0], b[1], b[2], grid);
    expect(Buffer.from(b[0].buffer).equals(Buffer.from(a[0].buffer))).toBe(true);
    const feltA = PhysicalSurfWater.forSimulation(cpu.simulation, undefined, 1);
    const feltB = PhysicalSurfWater.forSimulation(gpu.simulation, undefined, 1);
    for (let z = grid.zMin; z < grid.zMin + grid.nz; z += 3.7) for (let x = grid.xMin; x < grid.xMin + grid.nx; x += 2.3) {
      expect(feltB.surfaceAt(x, z)).toBe(feltA.surfaceAt(x, z));
    }
  }, 60_000);
});
