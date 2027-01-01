import { describe, expect, it } from 'vitest';
import { BoussinesqSolver } from './BoussinesqSolver';
import { PoolRunHold } from './PoolRunHold';
import { SeaState } from './SeaState';
import { SeaStateBoundary } from './SeaStateBoundary';
import { stretchedEdges } from './ShallowWaterSolver';
import {
  POOL_RUN, poolRunDepth, poolRunHeld, poolRunLineZ, poolRunMachine, poolRunShape, poolRunTakeOff, poolRunTank,
} from './poolRun';

// From the 1 January pool bench. The water is [z, seconds since the crest at the edge, surface (m), flux (m²/s)].
const bench = [
  {
    height: 1.5, edge: -248, tip: -200.628166221, start: -197.758410480, speed: 5.903518080,
    water: [
      [-248, 0, 1.212500546, 7.140603344], [-248, 5, -0.287499454, -1.714673775],
      [-258, -2, 1.079479102, 6.355308845], [-298, 0, -0.059564966, -0.369058402],
    ],
  },
  {
    height: 1.8, edge: -260, tip: -204.588166221, start: -201.718410480, speed: 6.381738414,
    water: [
      [-260, 0, 1.422593564, 9.048684954], [-260, 5, -0.376709480, -2.433996398],
      [-270, 0, -0.043074851, -0.304827471], [-310, 2, 1.382050684, 8.789950901],
    ],
  },
  {
    height: 2.1, edge: -272, tip: -208.548166221, start: -205.678410480, speed: 6.808761320,
    water: [
      [-272, 0, 1.625080864, 11.017496264], [-272, 5, -0.473182731, -3.269079740],
      [-297, -5, 0.219068286, 1.444292208], [-322, 1, -0.060049126, -0.456151629],
    ],
  },
];

describe('the pool floor', () => {
  it('has the bench depths, including the cut into the return channel and the dry beach', () => {
    const shape = poolRunShape(1.8);
    for (const [x, z, depth] of [
      [0, -280, 3.6], [12, -221.718410480, 2.646666667], [12, -187.718410480, 1.98],
      [12, -184.718410480, 2.23], [12, -161.718410480, 2.38], [96, -60, 2.38],
      [102, -60, 3.164033314], [108, -60, 3.575012072], [113, -60, 3.6], [0, 5, -0.416666667],
    ]) {
      for (const side of [-1, 1]) expect(poolRunDepth(side * x, z, shape)).toBeCloseTo(depth, 6);
    }
    expect(poolRunLineZ(9, shape)).toBeCloseTo(-204.374941022, 6);
    expect(poolRunLineZ(90, shape)).toBeCloseTo(-69.319323068, 6);
  });

  it.each(bench)('meets both break lines exactly and leaves the machine on level ground at $height m', (
    { height, edge, tip, start },
  ) => {
    const shape = poolRunShape(height);
    expect(poolRunShape(height)).toBe(shape);
    expect(POOL_RUN.halfWidth).toBe(114);
    expect(poolRunTank(shape)).toEqual({
      offshore: edge - 50, zoneInner: edge, blendEnd: edge + 6, fineFrom: edge, shore: 14, edgeDepth: 2 * height,
    });
    expect(poolRunLineZ(8, shape)).toBeCloseTo(tip, 6);
    expect(poolRunTakeOff(shape).x).toBe(12);
    expect(poolRunTakeOff(shape).z).toBeCloseTo(start, 6);
    expect(tip - shape.climb - edge).toBeGreaterThanOrEqual(6);
    for (const x of [-90, -35, -12, -8, 0, 8, 12, 35, 90]) {
      const z = poolRunLineZ(x, shape);
      expect(z).toBe(poolRunLineZ(-x, shape));
      expect(poolRunDepth(x, z - shape.climb, shape)).toBeCloseTo(2 * height, 6);
      expect(poolRunDepth(x, z - 0.03, shape)).toBeCloseTo(1.1 * height + 0.001, 6);
      expect(poolRunDepth(x, z, shape)).toBe(shape.top);
      expect(poolRunDepth(x, z + 14, shape)).toBeCloseTo(shape.top, 6);
      expect(poolRunHeld(x, z - 0.001, shape)).toBe(true);
      expect(poolRunHeld(x, z, shape)).toBe(false);
    }
    for (const x of [-91, 91]) {
      expect(poolRunHeld(x, -12.01, shape)).toBe(true);
      expect(poolRunHeld(x, -12, shape)).toBe(false);
    }
  });
});

describe('the pool machine', () => {
  it.each(bench)('sends the bench water across the whole zone at $height m', ({ height, edge, speed, water }) => {
    const machine = poolRunMachine(poolRunShape(height));
    expect(machine.referenceZ).toBe(edge);
    expect(machine.edgeDepth).toBe(2 * height);
    expect(machine.cycle).toBe(10);
    expect(machine.waves).toHaveLength(1);
    const wave = machine.waves[0];
    expect(wave.speed).toBeCloseTo(speed, 6);
    for (const [z, since, surface, flux] of water) {
      const { eta, q } = machine.at(z, wave.at + since, { eta: 0, q: 0 });
      expect(Math.abs(eta - surface)).toBeLessThanOrEqual(0.003);
      expect(Math.abs(q / flux - 1)).toBeLessThanOrEqual(0.03);
    }
  });

  it.each(bench)('has zero mean surface and flux over a period at $height m', ({ height, edge }) => {
    const machine = poolRunMachine(poolRunShape(height));
    const samples = 10000, water = { eta: 0, q: 0 }, waves = machine.between(0, machine.cycle);
    let surface = 0, flux = 0;
    for (let i = 0; i < samples; i += 1) {
      machine.at(edge, i * machine.cycle / samples, water, waves);
      surface += water.eta;
      flux += water.q;
    }
    expect.soft(surface / samples).toBeCloseTo(0, 6);
    expect.soft(flux / samples).toBeCloseTo(0, 6);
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

/** A one-metre strip at x = 12. Only the spacing inside the machine changes between runs. */
function strip(height: number, coarse: number) {
  const shape = poolRunShape(height), tank = poolRunTank(shape), machine = poolRunMachine(shape);
  const { x, z } = poolRunTakeOff(shape), depth = (at: number) => poolRunDepth(x, at, shape);
  const zEdges = stretchedEdges(tank.offshore, tank.shore, tank.fineFrom, 1, coarse);
  const grid = { nx: 1, dx: 1, xMin: x - 0.5, xBoundary: 'periodic' as const, zEdges };
  const solver = new BoussinesqSolver(grid, (_, at) => depth(at), {
    sharpCrests: true,
    breaking: { onset: POOL_RUN.onset, onsetAt: () => POOL_RUN.onset, joinAt: () => POOL_RUN.join },
  });
  const sea = new SeaState([], tank.edgeDepth);
  machine.fill(solver, sea, 0, depth);
  const weights = solver.zoneWeightsAlongZ(tank.zoneInner, tank.offshore);
  solver.addRelaxationZone(new SeaStateBoundary(solver, sea, weights, 0, machine));
  new PoolRunHold(solver, shape).reset(0);

  // The foot is between two fine row centres. Sample the same physical point on both grids.
  const foot = z - shape.climb, row = solver.rowBelow(foot), part = foot - solver.zCenters[row];
  const period = rate * machine.cycle, trace: number[] = [];
  for (let i = 0; i <= (periods + 1) * period; i += 1) {
    trace.push((1 - part) * solver.surfaceAt(row) + part * solver.surfaceAt(row + 1));
    solver.step(1 / rate);
  }
  return Array.from({ length: periods }, (_, i) => measure(trace, i * period, period));
}

describe('the waves at the foot of the climb', () => {
  it('counts a second crest from the intervening trough, including one below still water', () => {
    const trace = [0, -0.5, 0, 0.5, 1.5, 0.5, -0.5, -0.25, -0.5, 0];
    expect(measure(trace, 0, 8)).toEqual({ height: 2, second: 0.25 });
  });

  it.each(bench)('keeps the first five $height m waves whole on both grids', ({ height }) => {
    const game = strip(height, 4), fine = strip(height, 1);
    for (let i = 0; i < periods; i += 1) {
      const label = `wave ${i + 1}, game ${game[i].height.toFixed(5)} m, uniform ${fine[i].height.toFixed(5)} m`;
      expect.soft(Math.abs(game[i].height / height - 1), label).toBeLessThanOrEqual(0.04);
      expect.soft(game[i].second / height, label + ', second crest').toBeLessThanOrEqual(0.04);
      expect.soft(Math.abs(game[i].height / fine[i].height - 1), label + ', grid difference').toBeLessThanOrEqual(0.02);
    }
  });
});
