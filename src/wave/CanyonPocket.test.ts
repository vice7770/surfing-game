import { describe, it, expect, vi } from 'vitest';
import { DEFAULT_PHYSICAL_SETTINGS, surfZoneConfigFor } from '../game/PhysicalMode';
import { createWaterSample } from '../physics/SurfWater';
import { PhysicalSurfWater } from '../physics/PhysicalSurfWater';
import { sampleCubicSurface } from '../scene/water/cubicSurface';
import { CanyonPocket } from './CanyonPocket';
import { ShallowWaterSolver, uniformEdges } from './ShallowWaterSolver';
import { SpillingFront } from './SpillingFront';
import { SurfZoneSimulation } from './SurfZoneSimulation';
import { encodeSurfZoneState } from './surfZoneState';

const step = 1 / 60;

function fixture(left = false) {
  const xMin = left ? 110 : -190;
  const solver = new ShallowWaterSolver({ nx: 80, xMin, dx: 1, zEdges: uniformEdges(-150, -50, 100) }, () => 4);
  const grid = { xMin, zMin: -150, spacing: 1, nx: 81, nz: 101 };
  const pocket = new CanyonPocket(grid);
  const groups = ([-1, 1, -1, 1] as const).map(direction => ({
    direction, peelAngleDegrees: 20, lifetime: 20, upcoastMargin: Infinity,
  }));
  const front = new SpillingFront(solver, { groups });
  const x = left ? 138 : -138;
  const column = solver.cellIndex(left ? 135 : -136, -105) % solver.nx;
  front.observeOnset(column, 0, -105, left ? 4 : 1);
  front.waves[0].crest[column] = -105;
  const swell = (centre: number) => {
    for (let j = 0; j < solver.nz; j++) {
      const h = 3.75 + 1.6 * Math.exp(-((solver.zCenters[j] - centre) ** 2) / 14);
      solver.h.fill(h, j * solver.nx, (j + 1) * solver.nx);
    }
  };
  swell(-105);
  const tick = () => {
    solver.time += step;
    pocket.update(solver, front, undefined, step);
  };
  const water = new PhysicalSurfWater(solver, { peakPeriod: 12, pocket });
  return { solver, pocket, front, x, grid, tick, swell, water };
}

describe('Canyon B pocket', () => {
  it('slows the actual breaking edge on the two pocket arms only, even when the solver runs ahead', () => {
    const make = (on: boolean) => new SurfZoneSimulation({
      ...surfZoneConfigFor({ ...DEFAULT_PHYSICAL_SETTINGS, spot: 'canyon' }, 1, false),
      canyonBed: 'b', canyonPocket: on ? 'on' : undefined,
    }, 'warm').spilling!;
    const normal = make(false), slower = make(true);
    for (const group of [0, 1, 2, 3, 4]) {
      const speed = slower.speedCap(4.7, group);
      if (group === 1 || group === 4) {
        expect(speed).toBeLessThan(20 / 3.6 * Math.sin(Math.PI / 4));
        expect(speed).toBeGreaterThan(3);
        expect(speed).toBeLessThan(normal.speedCap(4.7, group));
      } else expect(speed).toBe(normal.speedCap(4.7, group));
    }
  });

  it.each([false, true])('holds the middle of a moving face in place as the top tips forward (left %s)', left => {
    const { solver, pocket, tick, swell, x, water } = fixture(left);
    const raw = new PhysicalSurfWater(solver, { peakPeriod: 12 });
    for (let i = 0; i < 140; i++) tick();
    // Sample a full grid-cell crossing on the same cubic surface the board sees.
    const crossing = (surface: PhysicalSurfWater, y: number) => {
      let a = -105, b = -95;
      for (let i = 0; i < 16; i++) {
        const z = (a + b) / 2;
        if (surface.surfaceAt(x, z) > y) a = z;
        else b = z;
      }
      return (a + b) / 2;
    };
    for (let i = 0; i <= 12; i++) {
      swell(-105 + i / 12);
      tick();
      const shift = (fraction: number) => {
        const y = -0.25 + 1.6 * fraction;
        return crossing(water, y) - crossing(raw, y);
      };
      expect(Math.abs(shift(0.5))).toBeLessThan(0.2);
      expect(shift(0.3)).toBeLessThan(-0.15);
      expect(shift(0.8)).toBeGreaterThan(0.35);
      const sample = createWaterSample();
      let steepest = 0;
      for (let q = -105; q < -96; q += 0.01) {
        water.sampleAt(x, 0, q, sample);
        steepest = Math.max(steepest, -sample.slopeZ);
      }
      const degrees = Math.atan(steepest) * 180 / Math.PI;
      expect(degrees).toBeGreaterThan(30);
      expect(degrees).toBeLessThan(55);
      expect(pocket.read(x, -105)?.slope).toBeCloseTo(degrees, 2);
    }
  });

  it('uses the moving cubic surface through the edge of the protected takeoff', () => {
    const { solver, pocket, front, water, tick, swell } = fixture();
    front.waves.length = 0;
    const col = solver.cellIndex(-124, -105) % solver.nx;
    front.observeOnset(col, 0, -105, 1);
    front.waves[0].crest[col] = -105;
    for (let i = 0; i < 140; i++) tick();
    const x = -124.1124, z = -100.65;
    const before = water.surfaceAt(x, z);
    swell(-104.9);
    tick();
    const after = water.surfaceAt(x, z);
    const sample = createWaterSample();
    water.sampleAt(x, after, z, sample);
    expect(pocket.share(x, z)).toBeGreaterThan(0);
    expect(pocket.delta(-123, -101)).toBe(0);
    expect(sample.flowY).toBeCloseTo((after - before) / step, 6);
  });

  it.each([false, true])('leans the existing face, conserving the section and leaving the solver alone (left %s)', left => {
    const { solver, pocket, grid, x, tick, front } = fixture(left);
    const original = solver.h.slice();
    let strength = 0;
    for (let i = 0; i < 140; i++) {
      tick();
      const next = pocket.read(x, -105)?.strength ?? 0;
      expect(Math.abs(next - strength)).toBeLessThanOrEqual(0.02);
      strength = next;
    }
    const row = pocket.read(x, -105, front.waves[0].id)!;
    expect(row.strength).toBe(1);
    expect(row.ahead).toBe(2.5);
    expect(row.crestZ).toBeGreaterThan(-105);
    expect(row.slope).toBeGreaterThan(30);
    expect(pocket.read(left ? 149 : -149, -105)).toBeUndefined();
    let total = 0;
    for (let j = 0; j < grid.nz; j++) total += pocket.delta(x, grid.zMin + j);
    expect(Math.abs(total)).toBeLessThan(1e-8);
    expect(solver.h.every((v, i) => v === original[i])).toBe(true);
    front.waves.length = 0;
    for (let i = 0; i < 100; i++) {
      tick();
      const next = pocket.read(x, -105)?.strength ?? 0;
      expect(Math.abs(next - strength)).toBeLessThanOrEqual(0.02);
      strength = next;
    }
    expect(strength).toBe(0);
    expect(pocket.delta(x, -102)).toBe(0);
  });

  it('looks up the shared track by either id when a second fragment breaks on the same crest', () => {
    const { solver, pocket, front, x, tick } = fixture();
    for (let i = 0; i < 140; i++) tick();
    const column = solver.cellIndex(-136, -105) % solver.nx;
    front.observeOnset(column, solver.time, -105, 1);
    front.waves[1].crest[column] = -105;
    tick();
    const first = pocket.read(x, -105, front.waves[0].id);
    expect(first?.strength).toBe(1);
    expect(pocket.read(x, -105, front.waves[1].id)).toBe(first);
    expect(pocket.read(x, -105, 999)).toBeUndefined();
  });

  it('draws the face the board samples and follows its motion at sub-node positions', () => {
    const { grid, solver, pocket, tick, swell, water } = fixture();
    for (let i = 0; i < 140; i++) tick();
    const x = -137.8, z = -100.65;
    const before = water.surfaceAt(x, z);
    swell(-104.9);
    tick();
    const data = new Float32Array(2 * grid.nx * grid.nz);
    for (let i = 0; i < data.length / 2; i++) {
      data[2 * i] = solver.sampleCentered(solver.h, grid.xMin + i % grid.nx, grid.zMin + Math.floor(i / grid.nx)) - 4;
    }
    pocket.apply(data, grid);
    const sample = createWaterSample();
    for (let j = 0; j < 80; j++) {
      const q = -107.3 + j / 10;
      const drawn = sampleCubicSurface(data, grid, x, q);
      water.sampleAt(x, drawn.height, q, sample);
      expect(Math.abs(drawn.height - sample.surfaceY)).toBeLessThan(0.001);
      expect(drawn.slopeZ).toBeCloseTo(sample.slopeZ, 5);
    }
    const after = water.surfaceAt(x, z);
    water.sampleAt(x, after, z, sample);
    expect(pocket.share(x, z)).toBeCloseTo(1);
    expect(Math.abs((after - before) / step - sample.flowY)).toBeLessThan(0.1);
    pocket.reset();
    expect(pocket.read(x, z)).toBeUndefined();
    expect(pocket.delta(x, z)).toBe(0);
    expect(pocket.rise(x, z, 42)).toBe(42);
  });

  it.each(['canyon', 'pool', 'reef'] as const)('leaves switch-off %s states and visible water byte identical', spot => {
    const build = (search: string) => {
      vi.stubGlobal('location', { search });
      const config = surfZoneConfigFor({ ...DEFAULT_PHYSICAL_SETTINGS, spot }, 1, false,
        { componentCount: 8, alongShore: 40, dx: 2, fineSpacing: 2, coarseSpacing: 4 });
      const sim = new SurfZoneSimulation(config, 'warm');
      expect(sim.pocket).toBeUndefined();
      sim.step(step);
      const grid = sim.renderGrid(1);
      const data = new Float32Array(2 * grid.nx * grid.nz);
      sim.writeUniformSurface(data, grid);
      return [encodeSurfZoneState(sim.exportState()), new Uint8Array(data.buffer)];
    };
    try {
      const a = build('?canyonWaves=true');
      const b = build('?canyonWaves=true&canyonPocket=off');
      for (let i = 0; i < a.length; i++) {
        expect(a[i].length).toBe(b[i].length);
        expect(a[i].every((v, k) => v === b[i][k])).toBe(true);
      }
    } finally { vi.unstubAllGlobals(); }
  });

  it('respects the room override and only enables the experiment for solo Canyon B', () => {
    vi.stubGlobal('location', { search: '?canyonWaves=true&canyonPocket=on' });
    try {
      const settings = { ...DEFAULT_PHYSICAL_SETTINGS, spot: 'canyon' as const };
      expect(surfZoneConfigFor(settings, 1, false)).toMatchObject({ canyonBed: 'b', canyonPocket: 'on' });
      expect(surfZoneConfigFor(settings, 1, false, { canyonPocket: undefined }).canyonPocket).toBeUndefined();
      vi.stubGlobal('location', { search: '?canyonWaves=a&canyonPocket=on' });
      expect(surfZoneConfigFor(settings, 1, false).canyonPocket).toBeUndefined();
      vi.stubGlobal('location', { search: '?canyonWaves=true&canyonPocket=on' });
      for (const spot of ['pool', 'reef'] as const) {
        expect(surfZoneConfigFor({ ...settings, spot }, 1, false).canyonPocket).toBeUndefined();
      }
    } finally { vi.unstubAllGlobals(); }
  });
});
