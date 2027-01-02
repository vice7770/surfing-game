import { beforeAll, describe, expect, it } from 'vitest';
import { BoussinesqSolver } from './BoussinesqSolver';
import { FOAM_SECTION_FIELD as F, FOAM_SECTION_STRIDE as stride } from './foamEngine/foamSections';
import { deviceStepRefusal } from './gpu/GpuBoussinesq';
import { readbackFields, stepKernels } from './gpu/wgslTestSupport';
import { poolRunDepth, poolRunHeld, poolRunLineZ, poolRunOn, poolRunPlan, poolRunShape } from './poolRun';
import { WALL } from './ShallowWaterSolver';
import {
  alongShoreOf, rideLineupAlong, rideLineupHeading, rideLineupOffset, spillingCurlOn, spillingFrontOn, SurfZoneSimulation,
  surfZoneSea, sweptBarrelOn, takeOffPoint, tankLayout, wholeSeaOn, type SurfZoneConfig,
} from './SurfZoneSimulation';

const training: SurfZoneConfig = {
  spot: 'pool', significantHeight: 1.8 * Math.SQRT2, peakPeriod: 10, seed: 1, directionDegrees: 0, spreading: 0, tide: 0,
};
const config: SurfZoneConfig = { ...training, significantHeight: 1.9 * Math.SQRT2, poolRun: 'on', foamEngine: 'on', foamLayer: 'steady', rollerToe: 'stage' };
const shape = poolRunShape(1.9);

function layout(c: SurfZoneConfig) {
  return [tankLayout(c), takeOffPoint(c), rideLineupOffset(c), rideLineupAlong(c), alongShoreOf(c)];
}

it('opts in only on the stage 2 training floor', () => {
  expect(poolRunOn(config)).toBe(true);
  expect(poolRunOn({ ...config, stage: 2, poolWaves: 'training' })).toBe(true);
  expect(poolRunOn({ ...config, stage: 1 })).toBe(false);
  expect(poolRunOn({ ...config, spot: 'canyon' })).toBe(false);
  expect(wholeSeaOn(config)).toBe(false);
  expect(sweptBarrelOn(config)).toBe(false);
  expect(spillingFrontOn(config) && spillingCurlOn(config)).toBe(true);
  expect(rideLineupOffset({ ...config, startOut: 7 })).toBe(7);
  expect(alongShoreOf({ ...config, alongShore: 256 })).toBe(256);
});

it('locks the readout and machine to one crest even with an explicit lead', () => {
  const sea = surfZoneSea(config);
  const { plan, whole } = poolRunPlan(shape, sea, 20, 7);
  expect(plan.setPeakSeaTime - plan.handOverSeaTime).toBeCloseTo(7);
  expect(sea.elevation(0, shape.edge, plan.setPeakSeaTime)).toBeCloseTo(0.95, 8);
  const cycles = (plan.setPeakSeaTime - whole.waves[0].at) / whole.cycle;
  expect(cycles).toBeCloseTo(Math.round(cycles), 8);
});

it('keeps the original training layout without the switch', () => {
  expect(poolRunOn(training)).toBe(false);
  expect(spillingFrontOn(training)).toBe(false);
  expect(rideLineupHeading(training)).toBe(0);
  expect(layout(training)).toEqual([
    { offshore: -479.9681440827902, zoneInner: -325.5, blendEnd: -315.5, fineFrom: -267, shore: 30, edgeDepth: 9 },
    { x: 27, z: -258.5 }, 11, 0, 280,
  ]);
});

it.each([{ poolWaves: 'barrel' }, { peelingPool: true }] as const)('leaves %o alone', (options) => {
  const other = { ...config, ...options };
  expect(poolRunOn(other)).toBe(false);
  expect(spillingFrontOn(other)).toBe(false);
  expect(layout(other)).toEqual(layout({ ...training, significantHeight: config.significantHeight, ...options }));
});

const bytes = (a: Float64Array) => new Uint8Array(a.buffer, a.byteOffset, a.byteLength);
const rate = 20;
describe('40 seconds on the 1.9 m long reef', () => {
  let sim: SurfZoneSimulation, solver: BoussinesqSolver, saved: ReturnType<SurfZoneSimulation['exportState']>;
  let bedError = 0, wrongMask = 0, heldBreak = 0, mostSeaward = -Infinity, seconds = 0;
  const reach = [0, 0], live = [0, 0], drawn = [0, 0], trace: number[] = [];

  beforeAll(() => {
    sim = new SurfZoneSimulation(config);
    if (!(sim.solver instanceof BoussinesqSolver)) throw new Error('missing stage 2 solver');
    solver = sim.solver;
    const { nx, nz, xCenters, zCenters, bed, breakingStrength } = solver;
    const held: number[] = [];
    for (let i = 0; i < nx * nz; i++) {
      const x = xCenters[i % nx], z = zCenters[Math.floor(i / nx)];
      bedError = Math.max(bedError, Math.abs(bed[i] + poolRunDepth(x, z, shape)));
      const expected = poolRunHeld(x, z, shape);
      if (solver.breakIsHeld(i) !== expected) wrongMask++;
      if (expected) held.push(i);
    }

    const place = sim.breakPoint(), wait = place.z - rideLineupOffset(config);
    const sections = sim.foamEngine!.sections;
    sections.logs = true;
    const table = new Float32Array(sim.foamSectionCapacity * stride);
    const front = sim.spilling!;
    // Read the field passed to FoamField after the curl has held back its young white.
    const picture = sim['drawnWhitewater']!;
    trace.push(sim.heightAt(place.x, wait));
    for (let step = 1; step <= 40 * rate; step++) {
      const start = performance.now();
      sim.step(1 / rate);
      seconds += (performance.now() - start) / 1000;
      trace.push(sim.heightAt(place.x, wait));
      if (step === 39 * rate) saved = sim.exportState();
      for (let j = 0; j < held.length; j++) heldBreak = Math.max(heldBreak, breakingStrength[held[j]]);
      for (const wave of front.waves) {
        const arm = wave.group - 1;
        if (arm < 0 || arm > 1 || Math.abs(wave.startX) > 10) continue;
        reach[arm] = Math.max(reach[arm], wave.direction * wave.frontX);
        for (let col = 0; col < nx; col++) {
          if (!(wave.reached[col] <= solver.time) || !Number.isFinite(wave.crest[col])) continue;
          const row = solver.rowBelow(wave.crest[col]);
          if (picture[row * nx + col] > 0 && wave.direction * xCenters[col] > 0) drawn[arm]++;
        }
      }
      const n = sim.writeFoamSections(table);
      for (let i = 0; i < n * stride; i += stride) live[table[i + F.x] < 0 ? 0 : 1]++;
      for (const e of sections.events) {
        if (e.kind === 'formation' || e.kind === 'found' || e.kind === 'split' || e.kind === 'joined') {
          mostSeaward = Math.max(mostSeaward, poolRunLineZ(e.x, shape) - e.z);
        }
      }
      sections.events.length = 0;
    }
  });

  it('uses the entire bed between walls and seats the rider off the right arm', () => {
    expect(bedError).toBeLessThan(1e-10);
    expect(solver.deviceLayout().xBoundary).toBe(WALL);
    expect(solver.deviceLayout().sharpCrests).toBe(true);
    expect(solver.nx * solver.dx).toBe(228);
    expect(sim.breakPoint().x).toBe(19);
    expect(sim.breakPoint().z).toBeCloseTo(-211.133234518, 6);
    expect(rideLineupOffset(config)).toBe(17);
    expect(rideLineupAlong(config)).toBe(0);
    expect(rideLineupHeading(config)).toBeCloseTo((25 * Math.PI) / 180, 9);
    expect(sim.breakerDepth()).toBeCloseTo(2.1375);
    expect(solver.deviceLayout().breaking?.onset).toBeCloseTo(0.35);
    expect(solver.xCenters.every((x, col) => sim.peel.measures(col) === (x >= 0 && x <= 90))).toBe(true);
    expect(sim.lipLaunches).toBe(0);
    expect(sim.curl?.options.nonlinearity).toBeCloseTo(1 / 1.59375);
    expect(sim.sea.depth).toBeCloseTo(3.028125);
    expect(sim.sea.elevation(0, sim.tank.zoneInner, sim.plan.setPeakSeaTime)).toBeCloseTo(0.95, 8);
  });

  it('keeps the surface symmetric to a millimetre everywhere', () => {
    const { nx, nz } = solver;
    let difference = 0;
    for (let row = 0; row < nz; row++) {
      for (let col = 0; col < nx / 2; col++) {
        const a = solver.surfaceAt(row * nx + col), b = solver.surfaceAt((row + 1) * nx - 1 - col);
        difference = Math.max(difference, Math.abs(a - b));
      }
    }
    expect(difference).toBeLessThan(0.001);
  });

  it('holds every protected cell and carries a single wave from the tip past 60 m each way', () => {
    expect(wrongMask).toBe(0);
    expect(heldBreak).toBe(0);
    expect(Math.min(...reach)).toBeGreaterThan(60);
  });

  it('delivers the first crest to the lineup after 9 s and repeats every 10 s', () => {
    const crests = [];
    for (let i = 1; i < trace.length - 1; i++) {
      if (trace[i] > 0.75 && trace[i] > trace[i - 1] && trace[i] >= trace[i + 1]) {
        const low = Math.min(...trace.slice(Math.max(0, i - 5 * rate), i));
        crests.push({ time: i / rate, height: trace[i] - low });
      }
    }
    console.info('Pool CPU seconds per simulated second', seconds / 40, 'lineup crests', crests);
    expect(crests).toHaveLength(4);
    expect(Math.abs(crests[0].time - 9)).toBeLessThanOrEqual(1.5);
    expect(crests[0].height).toBeGreaterThanOrEqual(1.5);
    for (let i = 1; i < crests.length; i++) expect(Math.abs(crests[i].time - crests[i - 1].time - 10)).toBeLessThanOrEqual(0.3);
  });

  it('draws both groups and live foam, never starts group zero or a section too far out', () => {
    expect(sim.spilling!.started).toBe(0);
    expect(sim.spilling!.options.groups?.map(g => [g.direction, g.sameBreak, g.maxPeelSpeed])).toEqual([
      [-1, true, undefined], [1, true, undefined],
    ]);
    expect(sim.spilling!.holdsNext).toBe(true);
    expect(Math.min(...drawn)).toBeGreaterThan(0);
    expect(Math.min(...live)).toBeGreaterThan(0);
    expect(Number.isFinite(mostSeaward)).toBe(true);
    expect(mostSeaward).toBeLessThanOrEqual(3);
  });

  it('resumes the last second with identical water bits', () => {
    const copy = new SurfZoneSimulation(config, 'warm');
    const other = copy.solver as BoussinesqSolver;
    other.holdBreak(0, false);
    copy.importState(saved);
    expect(other.breakIsHeld(0)).toBe(true);
    for (let i = 0; i < rate; i++) copy.step(1 / rate);
    for (const field of ['h', 'qx', 'qz'] as const) {
      const b = bytes(other[field]);
      expect(bytes(solver[field]).findIndex((value, i) => value !== b[i]), field).toBe(-1);
    }
  });

  // The page steps the sea on the graphics card. Node has none: the shader's own text runs here translated (`wgslTestSupport`), on the sea as it stands after 40 s.
  it('steps on the card as on the processor: the walls, the held cells, their end and the machine', () => {
    expect(deviceStepRefusal(solver)).toBeUndefined();
    const breaking = solver.breakingStrength.reduce((count, b) => count + (b > 0.15 ? 1 : 0), 0);
    expect(breaking).toBeGreaterThan(100);
    const dt = 0.5 * solver.maxStableStep(), device = stepKernels(solver, dt);
    solver.step(dt);
    const own = readbackFields(solver);
    for (const [field, values] of device) {
      const cpu = own.get(field)!;
      let worst = 0, scale = 1;
      for (let i = 0; i < values.length; i++) { worst = Math.max(worst, Math.abs(values[i] - cpu[i])); scale = Math.max(scale, Math.abs(cpu[i])); }
      expect(worst / scale, `field ${field}`).toBeLessThan(1e-12);
    }
  });
});
