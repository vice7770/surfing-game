import { describe, expect, it } from 'vitest';
import { BoussinesqSolver } from './BoussinesqSolver';
import { PoolRunHold, poolRunBreaking } from './PoolRunHold';
import { SeaState } from './SeaState';
import { SeaStateBoundary } from './SeaStateBoundary';
import { stretchedEdges } from './ShallowWaterSolver';
import {
  POOL_RUN, poolRunDepth, poolRunHeld, poolRunLineZ, poolRunMachine, poolRunShape, poolRunTakeOff, poolRunTank,
} from './poolRun';
import { bench } from './poolRunBench';

describe('the pool floor', () => {
  it.each(bench)('matches the long reef and hold on both arms at $height m', ({ height, floor, edge, depth, line, held }) => {
    const shape = poolRunShape(height);
    expect(poolRunTank(shape)).toEqual({
      offshore: edge - 50, zoneInner: edge, blendEnd: edge + 6, fineFrom: edge, shore: 14, edgeDepth: expect.closeTo(floor, 9),
    });
    expect(shape.tipZ - shape.climb - edge).toBeGreaterThanOrEqual(6);
    for (const sign of [-1, 1]) {
      for (const [x, z] of line) expect(poolRunLineZ(sign * x, shape)).toBeCloseTo(z, 6);
      for (const [x, z, d] of depth) expect(poolRunDepth(sign * x, z, shape)).toBeCloseTo(d, 6);
      for (const [x, z, hold] of held) expect(poolRunHeld(sign * x, z, shape)).toBe(Boolean(hold));
    }
    const { x, z } = poolRunTakeOff(shape);
    expect(x).toBe(19);
    expect(z).toBeCloseTo(line.find(([at]) => at === x)![1], 6);
    expect(poolRunHeld(x, z - 0.001, shape)).toBe(true);
    expect(poolRunHeld(x, z, shape)).toBe(false);
  });
});

const at = 8; // Seconds on the strip's clock. The crests come to the line 9 to 10 s later, in the second half of each 10 s read below.

describe('the pool machine', () => {
  it.each(bench)('sends the bench water across the whole zone at $height m', ({ height, floor, edge, speed, water }) => {
    const machine = poolRunMachine(poolRunShape(height), at);
    expect(machine.referenceZ).toBe(edge);
    expect(machine.edgeDepth).toBeCloseTo(floor, 8);
    expect(machine.cycle).toBe(10);
    expect(machine.waves).toHaveLength(1);
    const wave = machine.waves[0];
    expect(wave.at).toBe(at);
    expect(wave.speed).toBeCloseTo(speed, 6);
    for (const [z, since, surface, flux] of water) {
      const { eta, q } = machine.at(z, wave.at + since, { eta: 0, q: 0 });
      expect(Math.abs(eta - surface)).toBeLessThanOrEqual(0.003);
      expect(Math.abs(q / flux - 1)).toBeLessThanOrEqual(0.03);
    }
  });

  it.each(bench)('returns all the water with the bench’s small mean surface over a period at $height m', ({ height, edge }) => {
    const machine = poolRunMachine(poolRunShape(height), at);
    const samples = 10000, water = { eta: 0, q: 0 }, waves = machine.between(0, machine.cycle);
    let surface = 0, flux = 0;
    for (let i = 0; i < samples; i += 1) {
      machine.at(edge, i * machine.cycle / samples, water, waves);
      surface += water.eta;
      flux += water.q;
    }
    // The bench computes the return with full depth, then the speed with lowered depth.
    // Its mean surface is a few mm above still water even with zero net flux.
    expect(Math.abs(surface / samples)).toBeLessThanOrEqual(0.01);
    expect(Math.abs(flux / samples)).toBeLessThanOrEqual(1e-6);
  });
});

const rate = 20, periods = 5;

/** Height over the preceding trough, and the largest rise to another peak in the next half period. */
function measure(trace: number[], start: number, period: number) {
  const high = Math.max(...trace.slice(start, start + period));
  const crest = trace.indexOf(high, start), half = period / 2;
  if (crest < half || crest + half + 1 >= trace.length) throw new Error('incomplete half period around crest');
  const low = Math.min(...trace.slice(crest - half, crest));
  let trough = high, second = 0;
  for (let i = crest + 1; i <= crest + half; i += 1) {
    trough = Math.min(trough, trace[i]);
    if (trace[i] >= trace[i - 1] && trace[i] > trace[i + 1]) second = Math.max(second, trace[i] - trough);
  }
  return { height: high - low, second };
}

/** A one-metre strip where the surfer waits, on the game's rows or on finer ones. */
function strip(height: number, rows: number = POOL_RUN.rows) {
  const shape = poolRunShape(height), tank = poolRunTank(shape), machine = poolRunMachine(shape, at);
  const { x, z } = poolRunTakeOff(shape), depth = (at: number) => poolRunDepth(x, at, shape);
  const zEdges = stretchedEdges(tank.offshore, tank.shore, tank.fineFrom, rows, rows);
  const grid = { nx: 1, dx: 1, xMin: x - 0.5, xBoundary: 'periodic' as const, zEdges };
  const solver = new BoussinesqSolver(grid, (_, at) => depth(at), {
    sharpCrests: true,
    breaking: poolRunBreaking(shape),
  });
  const sea = new SeaState([], tank.edgeDepth);
  machine.fill(solver, sea, 0, depth, POOL_RUN.settle);
  const weights = solver.zoneWeightsAlongZ(tank.zoneInner, tank.offshore);
  solver.addRelaxationZone(new SeaStateBoundary(solver, sea, weights, 0, machine));
  new PoolRunHold(solver, shape).reset(0);

  // Read both gauges at the same physical z on both grids.
  const gauge = (where: number) => {
    const row = solver.rowBelow(where), part = where - solver.zCenters[row];
    return () => (1 - part) * solver.surfaceAt(row) + part * solver.surfaceAt(row + 1);
  };
  const line = gauge(z - 2), wait = gauge(z - 17);
  const period = rate * machine.cycle, trace: number[] = [], waiting: number[] = [];
  for (let i = 0; i <= (periods + 1) * period; i += 1) {
    trace.push(line());
    waiting.push(wait());
    solver.step(1 / rate);
  }
  const waves = Array.from({ length: periods }, (_, i) => measure(trace, i * period, period));
  const peak = Math.max(...waiting.slice(period, 2 * period));
  return { waves, way: machine.waves[0].way, travel: waiting.indexOf(peak, period) / rate - at };
}

describe('the waves two metres before the line', () => {
  it('counts a second crest from the intervening trough, including one below still water', () => {
    const trace = [0, -0.5, 0, 0.5, 1.5, 0.5, -0.5, -0.25, -0.5, 0];
    expect(measure(trace, 0, 8)).toEqual({ height: 2, second: 0.25 });
  });

  it.each(bench)('keeps the first five $height m waves whole, and as high as on rows half as long', ({ height }) => {
    const game = strip(height), fine = strip(height, POOL_RUN.rows / 2);
    const heights = (run: typeof game) => run.waves.map((wave) => wave.height), mean = (list: number[]) => list.reduce((sum, v) => sum + v, 0) / list.length;
    console.info('Pool strip', height, 'm, the game\'s rows and half as long', heights(game), heights(fine), 'second', game.waves.map((wave) => wave.second));
    // `speedOf` leaves out the return current: the way takes 0.5 to 0.7 s longer. The first wave is promised within 1.5 s (`poolRunSea.test.ts`).
    expect.soft(Math.abs(game.travel - game.way)).toBeLessThan(1);
    const steady = heights(game).slice(1);
    expect.soft(Math.max(...steady) / Math.min(...steady)).toBeLessThanOrEqual(1.1);
    game.waves.forEach((wave, i) => expect.soft(wave.second / height, `the second crest behind wave ${i + 1}`).toBeLessThanOrEqual(0.08));
    // 1.3, 4.0 and 1.1 per cent lower on the game's rows at 1.6, 1.9 and 2.2 m; on rows of 2 m it would be 21, 11 and 12.
    expect.soft(Math.abs(mean(heights(game)) / mean(heights(fine)) - 1)).toBeLessThanOrEqual(0.05);
  });
});
