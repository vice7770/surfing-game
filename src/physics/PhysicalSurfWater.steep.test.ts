import { describe, expect, it } from 'vitest';
import { allNumbers, longWays, steepState, stray, strays, told, type SteepState, type Stray } from '../dev/steepStates';
import { ShallowWaterSolver, uniformEdges } from '../wave/ShallowWaterSolver';
import type { SteepFaceTracker } from '../wave/SteepFaceTracker';
import { seededRandom } from '../wave/random';
import { STEEP_AHEAD, STEEP_BACK, STEEP_FLOATS, STEEP_HEAD, STEEP_LANES, STEEP_LANE_STRIDE, STEEP_SLOT_FLOATS, emptyLane, steepForward, writeLane } from '../wave/steepMap';
import { PhysicalSurfWater, STEEP_CELL, type PhysicalSurfWaterOptions } from './PhysicalSurfWater';
import { createWaterSample } from './SurfWater';

const H = 2, DEPTH = 2.5, C = 6, CREST = -6;

/** A tank 80 m by 60 m with one even wave in it that runs toward +z, and the steep face's lanes over it at a share `g`; the wave's end at x 0. */
function tank(g: number) {
  const solver = new ShallowWaterSolver({ nx: 80, xMin: -40, dx: 1, zEdges: uniformEdges(-30, 30, 60), xBoundary: 'open' }, () => DEPTH);
  for (let k = 0, i = 0; k < 60; k += 1) for (let n = 0; n < 80; n += 1, i += 1) {
    const eta = H / Math.cosh((solver.zCenters[k] - CREST) / 4.5) ** 2;
    solver.h[i] = DEPTH + eta;
    solver.qz[i] = C * eta;
  }
  const lanes = (moved: number) => {
    const data = new Float32Array(STEEP_FLOATS), x0 = -20;
    data.set([x0, STEEP_LANES, CREST - moved - STEEP_BACK, CREST + 8.5 + STEEP_AHEAD, 0, -1, 7], 0);
    for (let n = 0; n < STEEP_LANES; n += 1) {
      const lane = { ...emptyLane(), zc: CREST - moved, L: 8.5, m: 4, top: H, low: 0.02, c: C, g: n < 3 || n > STEEP_LANES - 4 ? 0 : g };
      lane.d = steepForward(lane, 0.5);
      writeLane(data, STEEP_HEAD + n * STEEP_LANE_STRIDE, lane);
    }
    return data;
  };
  const steep = { live: true, lanes: lanes(0), before: lanes(C / 60), since: 1 / 60, steps: 1 } as unknown as SteepFaceTracker;
  const options = { peakPeriod: 12, breaking: new Float64Array(solver.h.length) };
  return { solver, breaking: options.breaking, plain: new PhysicalSurfWater(solver, options), water: new PhysicalSurfWater(solver, { ...options, steep }) };
}

describe("the steep face in the ride's own water", () => {
  it('is the plain sea, to the last digit, with none of the shape and outside it', () => {
    const none = tank(0), whole = tank(1);
    for (const offset of [0, -0.01]) {
      for (const { plain, water } of [none, whole]) { plain.setSampleTime(offset); water.setSampleTime(offset); }
      for (let x = -38; x < 39; x += 3.7) for (let z = -28; z < 29; z += 2.3) for (const y of [-1, 0.4, 1.5]) {
        expect(none.water.sampleAt(x, y, z, createWaterSample())).toEqual(none.plain.sampleAt(x, y, z, createWaterSample()));
        expect(none.water.surfaceAt(x, z)).toBe(none.plain.surfaceAt(x, z));
        if (x > -18 && x < 22 && z > CREST - STEEP_BACK && z < CREST + 8.5 + STEEP_AHEAD) continue;
        expect(whole.water.sampleAt(x, y, z, createWaterSample()), `${x}, ${z}`).toEqual(whole.plain.sampleAt(x, y, z, createWaterSample()));
      }
    }
  });

  it('gives the wall where the shape is: its surface, its slope, its water and the bed under it', () => {
    const { solver, water, plain } = tank(1), out = createWaterSample();
    let steepest = 1;
    for (let z = CREST; z < CREST + 9; z += 0.01) {
      const y = water.surfaceAt(0, z);
      water.sampleAt(0, y, z, out);
      expect(out.surfaceY).toBeCloseTo(y, 4);
      expect(out.waterDepth).toBeCloseTo(y - solver.sampleCentered(solver.bed, 0, z), 4);
      expect(Math.hypot(out.flowX, out.flowY, out.flowZ)).toBeLessThan(C + 1);
      // The water moves with the surface, square to it: the wave runs in as it is.
      expect(out.flowX * out.normalX + out.flowY * out.normalY + out.flowZ * out.normalZ).toBeCloseTo(C * out.normalZ, 0);
      steepest = Math.min(steepest, out.normalY);
    }
    expect((Math.acos(steepest) * 180) / Math.PI).toBeGreaterThan(77);
    expect(water.surfaceAt(0, CREST + 5)).toBeLessThan(plain.surfaceAt(0, CREST + 5) + 0.1);
    // A sample used again keeps nothing of the wall.
    expect(water.sampleAt(0, 0, 25, out)).toEqual(plain.sampleAt(0, 0, 25, createWaterSample()));
  });

  it('knows where the wall will stand a third of a second on', () => {
    const { water } = tank(1), then = water.later(0.3);
    for (let z = CREST - 8; z < CREST + 16; z += 0.3) expect(then.surfaceAt(0, z + 0.3 * C), `${z}`).toBeCloseTo(water.surfaceAt(0, z), 2);
  });

  // Three of these limits moved on 24 December 2026, when the cells went over from four answers a step (5 cm) to one (7 cm, going with the board): the water's
  // speed from 0.05 to 0.08 m/s in 95 of 100 and from 0.10 to 0.14 in 99 of 100, the tilt from 0.5 to 0.3 degrees in 99 of 100. The limits stand for "no worse
  // than the cells that were accepted before". In the running sea (Big 1, 22 to 23.9 s, the worst place of each step, 9 of 10 steps / most), the old cells
  // against the new: depth 0.78 / 4.46 against 0.48 / 0.80 mm, tilt 0.68 / 3.20 against 0.47 / 0.87 degrees, water 0.05 / 0.22 against 0.08 / 0.11 m/s. So
  // the usual step's water is further off than it was, and the worst step's nearer. What decided is the ride beside the exact wall, after 0.3 s (28 starts,
  // 9 of 10): 7.2 mm and 0.30 degrees off with the old cells, 2.4 mm and 0.17 with the new.
  it('carries an answer to the places near it and through the step: within 1 mm, a fifth of a degree and 0.08 m/s in 95 of 100', () => {
    const { water } = tank(1), exact = createWaterSample(), carried = createWaterSample(), deep: number[] = [], turned: number[] = [], faster: number[] = [];
    for (const offset of [-0.016, -0.004]) for (let z = CREST - 2; z < CREST + 9; z += 0.037) for (const under of [-0.1, 0.02, 0.1, 0.25, 0.5]) {
      water.setSampleTime(offset);
      const x = 0.02 + 0.03 * Math.sin(40 * z), y = water.surfaceAt(x, z) - under;
      water.steepCell = 0; water.sampleAt(x, y, z, exact);
      water.steepCell = STEEP_CELL.riding; water.sampleAt(x, y, z, carried);
      expect(allNumbers(carried) && allNumbers(exact)).toBe(true);
      deep.push(Math.abs((carried.surfaceY - exact.surfaceY) * exact.normalY));
      turned.push(Math.acos(Math.min(1, carried.normalX * exact.normalX + carried.normalY * exact.normalY + carried.normalZ * exact.normalZ)) * (180 / Math.PI));
      faster.push(Math.hypot(carried.flowX - exact.flowX, carried.flowY - exact.flowY, carried.flowZ - exact.flowZ));
    }
    const most = (v: number[], q: number) => v.sort((a, b) => a - b)[Math.floor(q * v.length)];
    expect(most(deep, 0.95)).toBeLessThan(0.001);
    expect(most(turned, 0.95)).toBeLessThan(0.2);
    expect(most(faster, 0.95)).toBeLessThan(0.08);
    expect(most(deep, 0.99)).toBeLessThan(0.003);
    expect(most(turned, 0.99)).toBeLessThan(0.3);
    expect(most(faster, 0.99)).toBeLessThan(0.14);
  });

  it('says whether the crest breaks as the whole sample does', () => {
    const { solver, breaking, water, plain } = tank(1), sample = createWaterSample(), said = [0, 0];
    // White here and there, in the wall too.
    for (let i = 0; i < breaking.length; i += 1) breaking[i] = Math.max(0, Math.sin(0.9 * solver.xCenters[i % solver.nx]) * Math.sin(1.3 * solver.zCenters[Math.floor(i / solver.nx)]));
    for (const each of [water, plain]) for (let x = -30; x < 30; x += 0.37) for (let z = CREST - 14; z < CREST + 24; z += 0.41) for (const least of [0.3, 0.95]) {
      const y = each.surfaceAt(x, z) + 0.1, { wet, outsideDomain, breaking: share } = each.sampleAt(x, y, z, sample), breaks = wet && !outsideDomain && share >= least;
      expect(each.breaksAt(x, y, z, least), `${x}, ${z}, ${least}`).toBe(breaks);
      said[Number(breaks)] += 1;
    }
    expect(Math.min(...said)).toBeGreaterThan(1000);
  });

  it("gives a body's push to the sea's water at the place the wall's comes from", () => {
    const { solver, water } = tank(1), before = solver.qz.slice();
    // On the wall, a metre and a half ahead of the crest: there stands water of about 3 m ahead of it and more.
    water.addReaction(0, CREST + 2.6, 0, 0, 1000);
    let weight = 0, at = 0;
    for (let i = 0; i < before.length; i += 1) {
      const d = before[i] - solver.qz[i];
      if (d === 0) continue;
      weight += d;
      at += d * solver.zCenters[Math.floor(i / solver.nx)];
    }
    expect(weight * 1025).toBeCloseTo(1000, 6);
    expect(at / weight).toBeGreaterThan(CREST + 3.2);
  });
});

/**
 * A wave of 2 m with a face of 8.5 m: where its crest stands at x 0, how that slants, m for each metre along the shore, its share of the steep shape and its height, m (each may change with the
 * time, s from now), its pace at x, m/s, and which lies on top.
 */
interface Wave { zc?: number; slant?: number; share?: number | ((time: number) => number); high?: (time: number) => number; pace?: (x: number) => number; rank?: number }
/** Some of them on 3 m of water, or `depth`, the first at z -90; `swell`: the sea under them has their heights too, and runs in with them. */
function waves(all: Wave[], { cell, halfPace = false, facePace = false, swell = false, depth = 3 }: { cell: number; halfPace?: boolean; facePace?: boolean; swell?: boolean; depth?: number }): PhysicalSurfWater {
  const solver = new ShallowWaterSolver({ nx: 80, xMin: -40, dx: 1, zEdges: uniformEdges(-130, -50, 80), xBoundary: 'open' }, () => depth);
  if (swell) for (let i = 0; i < solver.h.length; i += 1) {
    const x = solver.xCenters[i % 80], z = solver.zCenters[Math.floor(i / 80)], eta = all.reduce((high, { zc = -90, slant = 0 }) => high + 2 / Math.cosh((z - zc - slant * x) / 2.6) ** 2, 0);
    solver.h[i] += eta; solver.qz[i] = 6 * eta;
  }
  const lanes = (time: number): Float32Array => {
    const data = new Float32Array(STEEP_FLOATS);
    all.forEach(({ zc = -90, slant = 0, share = 1, high = () => 2, pace = () => 6, rank = 0 }, n) => {
      const head = n * STEEP_SLOT_FLOATS, wide = 25 * Math.abs(slant);
      data.set([-20, STEEP_LANES, zc - 10 - wide, zc + 20.5 + wide, 0, -1, n + 1, rank], head);
      for (let k = 0; k < STEEP_LANES; k += 1) {
        const x = 2 * k - 20, lane = { ...emptyLane(), zc: zc + slant * x + pace(x) * time, c: pace(x), L: 8.5, m: 4, top: high(time), low: 0, g: k < 3 || k > STEEP_LANES - 4 ? 0 : typeof share === 'number' ? share : share(time) };
        lane.d = steepForward(lane, 1);
        writeLane(data, head + STEEP_HEAD + k * STEEP_LANE_STRIDE, lane);
      }
    });
    return data;
  };
  const steep = { live: true, halfPace, facePace, lanes: lanes(0), before: lanes(-1 / 60), since: 1 / 60, steps: 1 } as unknown as SteepFaceTracker, water = new PhysicalSurfWater(solver, { peakPeriod: 12, steep });
  water.steepCell = cell;
  return water;
}

describe('no answer of the cells and the strip is far from the place worked out for itself', () => {
  /** How far the water's answer there is off, beside the place worked out: right after it, or by a water that was asked nothing before. */
  const off = (water: PhysicalSurfWater, x: number, y: number, z: number, beside = water): Stray => {
    const cell = water.steepCell, cheap = water.feltAt(x, y, z, createWaterSample());
    beside.steepCell = 0;
    const exact = beside.feltAt(x, y, z, createWaterSample());
    water.steepCell = cell;
    return stray(cheap, exact, y);
  };
  const near = ({ deep, tilt, water }: Stray): void => {
    expect(deep, 'm').toBeLessThan(0.005);
    expect(tilt, 'degrees').toBeLessThan(0.5);
    expect(water, 'm/s').toBeLessThan(0.1);
  };

  it('up a wall whose crest slants, under another: the way there grew without end where the wall ran along the shore (31 m, 31 December 2026)', () => {
    for (const z of [-94.2541, -94.2542, -94.2543, -94.23, -94.3]) {
      const water = waves([{ rank: 1, share: 0.08, slant: 0.75 }, { zc: -98.1, slant: 0.35 }], { cell: STEEP_CELL.riding, halfPace: true, swell: true });
      water.steepGoesWith({ x: 0, y: 0, z: 6 });
      water.setSampleTime(-1 / 60);
      water.feltAt(0.01, 1.5001, z, createWaterSample());
      near(off(water, 0.01, 1.5001, z - 0.02));
    }
  });

  it('where the wave has run on since the place that the cell was worked out for, and the point is on the other side of its crest (40 cm and 67 degrees)', () => {
    for (const halfPace of [false, true]) for (const time of [0, -1 / 960, -1 / 480]) {
      const water = waves([{ rank: 1, share: 0.08 }, { zc: -99 }], { cell: STEEP_CELL.fallen, halfPace });
      water.setSampleTime(-1 / 60);
      water.feltAt(0, 1.5, -95.525, createWaterSample());
      water.setSampleTime(time);
      near(off(water, 0, 1.5, -95.585));
    }
  });

  it('after somebody asked 8 m further along the crest, where the wave has another pace (2.4 m/s)', () => {
    const [water, untouched] = [0, 1].map(() => waves([{ pace: (x) => 6 + 0.25 * x }], { cell: STEEP_CELL.fallen, halfPace: true }));
    water.feltAt(0, 1.98, -86.56, createWaterSample());
    water.feltAt(0, 1, -86.2, createWaterSample());
    water.feltAt(8, 1.98, -86.56, createWaterSample());
    near(off(water, 0, 1.11, -86.2, untouched));
  });

  it('after a body has pushed the water at the foot in the middle of the step (0.1 m/s for 100 N s, 0.3 for 300)', () => {
    // (At the top the kept strip says it, 80 cm lower a cell.)
    for (const [impulse, y] of [[100, 1.98], [300, 1.98], [500, 1.2]]) {
      const water = waves([{ pace: () => 6.5 }], { cell: STEEP_CELL.fallen });
      for (let n = 0; n < 2; n += 1) water.feltAt(0.5, y, -86.56, createWaterSample());
      const before = water.feltAt(0.5, y, -86.56, createWaterSample()).flowZ;
      water.addReaction(0.5, -84.2546, 0, 0, impulse);
      const { deep, tilt, water: flow } = off(water, 0.5, y, -86.56);
      expect(deep).toBeLessThan(1e-3); expect(tilt).toBeLessThan(0.1); expect(flow).toBeLessThan(0.02);
      expect(Math.abs(water.feltAt(0.5, y, -86.56, createWaterSample()).flowZ - before), `${impulse}, ${y}`).toBeGreaterThan(0.05);
    }
  });

  it('on a long way as the wave sees it: bodies that go against it or along it, on two waves and on one that fades (up to 18 degrees and 2.3 m/s)', () => {
    // Found by the reviewer in seas of the search below, along other ways than it asked then. Each is asked at the step's beginning, and at its end in the same cell.
    const asks: [number, [number, number, number], [number, number, number], [number, number, number]][] = [
      [1633, [8, 0, -3], [-0.13233, 0.141, -91.861], [0.06467, 0.18662, -91.96175]],
      [2289, [8, 0, -3], [-0.13233, 1.401, -92.281], [0.06525, 1.43367, -92.34954]],
      [263, [8, 0, -3], [-0.13233, 0.141, -92.701], [0.05408, 0.19739, -92.81527]],
      [1176, [0, 0, -8], [0.001, 1.051, -98.84767], [0.06135, 1.11014, -99.04753]],
    ];
    for (const [seed, [x, y, z], first, last] of asks) {
      const { water, exact } = steepState(seed);
      water.steepGoesWith({ x, y, z });
      water.setSampleTime(-1 / 60);
      water.sampleAt(...first, createWaterSample());
      water.setSampleTime(0);
      const its = off(water, ...last, exact);
      expect(its.deep, `state ${seed}, m`).toBeLessThan(0.005);
      expect(its.tilt, `state ${seed}, degrees`).toBeLessThan(1);
      expect(its.water, `state ${seed}, m/s`).toBeLessThan(0.1);
    }
  });

  it('over a ridge of the sea under two waves whose crests slant: the slant is no part of its bends (10 degrees)', () => {
    const { water, exact } = steepState(22552);
    water.setSampleTime(-0.01458);
    water.sampleAt(-2.995, 1.295, -90.04, createWaterSample());
    water.setSampleTime(0);
    const its = off(water, -2.9106, 1.2769, -89.9427, exact);
    expect(its.deep).toBeLessThan(0.005);
    expect(its.tilt).toBeLessThan(1.5);
  });

  it('a metre under the face, where how far the wall holds the body changes within a hand (20 cm)', () => {
    for (const slant of [0, 0.2]) for (const cell of [STEEP_CELL.riding, STEEP_CELL.fallen]) {
      const water = waves([{ zc: -89.94, slant }], { cell });
      water.steepGoesWith({ x: 0, y: 0, z: -6 });
      water.setSampleTime(-1 / 60);
      water.feltAt(0.01, 0.22, -86.71, createWaterSample());
      water.setSampleTime(0);
      near(off(water, 0.01, 0.22, -86.86));
    }
  });

  it('where a wave begins within the step, over another or where there was none (29 mm, from over the water to under it)', () => {
    for (const cell of [STEEP_CELL.riding, STEEP_CELL.fallen]) for (const behind of [[{ zc: -99 }], []]) {
      const water = waves([{ share: (time) => 0.015 * (1 + 60 * time), rank: 1 }, ...behind], { cell });
      water.steepGoesWith({ x: 0, y: 0, z: 6 });
      water.setSampleTime(-1 / 60);
      water.feltAt(0.01, 0.405, -94.605, createWaterSample());
      water.setSampleTime(0);
      near(off(water, 0.01, 0.405, -94.505));
    }
  });

  it('at the top of a wall that grows over a height where its shape has a crease (0.33 m/s)', () => {
    for (const rate of [1, 2, -1]) for (const time of [-1 / 60, 0]) {
      const water = waves([{ high: (t) => 1.8 + rate * (t + 0.006) }], { cell: STEEP_CELL.fallen, halfPace: true });
      water.setSampleTime(time);
      const z = -90 + 6 * time + steepForward({ ...emptyLane(), L: 8.5, m: 4, top: 1.8, g: 1 }, 1) + 0.19, y = water.surfaceAt(0.1, z) - 0.02;
      water.feltAt(0.1, y, z, createWaterSample());
      near(off(water, 0.1, y, z));
    }
  });

  it('with the pace by the face, after a push at the foot: also the place worked out is another then (0.16 m/s)', () => {
    for (const impulse of [100, 300, 500]) {
      const water = waves([{ pace: () => 8 }], { cell: 0, halfPace: true, facePace: true, depth: 2.1 }), before = water.feltAt(0, 1.98, -86.56, createWaterSample());
      water.addReaction(0, -84.2546, 0, 0, impulse);
      // Beside one on the same sea that comes to it after the push.
      const { solver, options } = water as unknown as { solver: ShallowWaterSolver; options: PhysicalSurfWaterOptions }, fresh = new PhysicalSurfWater(solver, options);
      const after = water.feltAt(0, 1.98, -86.56, createWaterSample());
      expect(after).toEqual(fresh.feltAt(0, 1.98, -86.56, createWaterSample()));
      expect(before.flowZ - after.flowZ).toBeGreaterThan(0.03);
    }
  });

  /**
   * The furthest that any answer may be off, whatever the state of the sea and whoever asks, in whatever order. `main`'s cells (72e86d935) on one even wave, whole, that only runs in (`steepState(seed, { slant: 0 })`, 1,500
   * states, 72,000 answers, measured as here): 571 mm, 65 degrees, 5.4 m/s and 7.9 times its weight at the most; one in ten thousand over 197 mm, 30 degrees, 2.9 m/s and 5.1 times. The limits
   * lie under the most of each; the worst here is 31 mm, 5.3 degrees, 0.81 m/s and 5.3 times its weight, that last in one state and for one hand's width beside the foot.
   */
  const MOST: Stray = { deep: 0.04, tilt: 8, water: 1.2, holds: 6 };
  /** What the search calls off at all: then the exact answers a millimetre to each side are asked too, for they have jumps of their own, and the nearer one counts. */
  const OFF: Stray = { deep: 0.01, tilt: 5, water: 0.5, holds: 0.5 };

  /** Asks all the questions of these states: how many, how many answers are off at all, how many are so but for a jump of the exact one beside them; and the worst of each kind, and where. */
  const search = (states: Iterable<SteepState>): { asked: number; over: number; beside: number } => {
    let asked = 0, over = 0, beside = 0;
    const worst = { deep: 0, tilt: 0, water: 0, holds: 0 }, names = { deep: '', tilt: '', water: '', holds: '' }, keys = ['deep', 'tilt', 'water', 'holds'] as const;
    for (const state of states) strays(state, (off, { x, y, z, time }, _cheap, _exact, jump) => {
      asked += 1;
      if (jump) beside += 1;
      // (One that is not a number is the furthest of all: `stray`.)
      if (keys.some((key) => !(off[key] <= OFF[key]))) over += 1;
      for (const key of keys) if (!(off[key] <= worst[key])) { worst[key] = off[key]; names[key] = `${key} at ${x}, ${y}, ${z}, ${time} s in ${told(state)}`; }
    }, OFF);
    for (const key of keys) expect(worst[key], names[key]).toBeLessThan(MOST[key]);
    return { asked, over, beside };
  };
  function* drawn(of: (seed: number) => SteepState, count: number, more: number[] = []): Generator<SteepState> {
    for (let seed = 1; seed <= count; seed += 1) yield of(seed);
    for (const seed of more) yield of(seed);
  }

  it('in 1,500 states drawn at random, of one, two or three waves: the worst answer, not a share of them', () => {
    // (After the first 1,500 some that were found bad by a longer search while this was mended: to look one up, `steepState` and `told`.)
    const { asked, over, beside } = search(drawn(steepState, 1500, [1870, 2738, 3561, 4095, 5573, 7909, 8616, 12794, 15457, 17839, 22895, 4857, 18279, 22090, 22552, 23194, 26795]));
    // (Of `main`'s on its even wave 88 in 10,000 are.)
    expect(over / asked).toBeLessThan(5e-4);
    // The way out beside a jump must stay as rare as the jumps are.
    expect(beside).toBeLessThan(5);
  });

  it('in 1,500 such seas, along the longest ways that a cell can be asked: bodies of 8 to 12 m/s, out against the wave, up over it, along it or any way', () => {
    // (With a carry of up to 35 cm, whatever hung on it, 28 in 10,000 were off, by up to 84 mm, 27 degrees and 1.7 m/s: 31 December 2026.)
    // (The six after the first 1,500: the worst of the first 10,000 as they are now.)
    const { asked, over, beside } = search(drawn(longWays, 1500, [2150, 4246, 5661, 7765, 7855, 8026]));
    expect(over / asked).toBeLessThan(3e-4);
    expect(beside).toBeLessThan(5);
  });

  it('says so where an answer is not a number', () => {
    const { water, exact } = steepState(1), a = water.sampleAt(0, 0, -90, createWaterSample()), b = exact.sampleAt(0, 0, -90, createWaterSample());
    expect(stray(a, b, 0).holds).toBeLessThan(1);
    for (const key of ['surfaceY', 'normalY', 'flowZ', 'flowAccelY', 'buoyancyNormal'] as const) expect(stray({ ...a, [key]: Number.NaN }, b, 0), key).toEqual({ deep: Infinity, tilt: Infinity, water: Infinity, holds: Infinity });
  });

  it('well over the water: no answer draws a place under it, or near it, that is not (up to 3 m, before)', () => {
    const cheap = createWaterSample(), its = createWaterSample();
    let dry = 0;
    for (const seed of [...Array.from({ length: 300 }, (_, n) => n + 1), 954, 2872]) {
      const { water, exact, cell, questions, goes } = steepState(seed), random = seededRandom(seed + 7e6), centre = questions[Math.floor(random() * questions.length)];
      for (let n = 0; n < 12; n += 1) {
        // Up to 2.5 m over it, eight in one cell.
        const x = centre.x + 4 * (random() - 0.5), z = centre.z + 7 * (random() - 0.5), y = exact.surfaceAt(x, z) + 0.15 + 2.35 * random() ** 2;
        for (let k = 0; k < 8; k += 1) {
          const time = -random() / 60, at = [x + goes.x * time + cell * (random() - 0.5), y + goes.y * time + cell * (random() - 0.5), z + goes.z * time + cell * (random() - 0.5)] as const;
          water.setSampleTime(time); exact.setSampleTime(time);
          const over = at[1] - exact.sampleAt(...at, its).surfaceY, says = at[1] - water.sampleAt(...at, cheap).surfaceY;
          expect(allNumbers(cheap)).toBe(true);
          if (!(over > 0.15)) continue;
          dry += 1;
          if (says < 0.15) expect(over - says, `state ${seed}: ${at.join(', ')}, ${time} s`).toBeLessThan(0.02);
        }
        water.setSampleTime(0); exact.setSampleTime(0);
      }
    }
    expect(dry).toBeGreaterThan(20000);
  });
});
