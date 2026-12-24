import { describe, expect, it, vi } from 'vitest';
import { surfZoneConfigFor } from '../game/PhysicalMode';
import { physicalSettingsFor } from '../game/SurfConditions';
import { TEST_WAVE_REEF_STARTS, TEST_WAVE_STARTS, testWaveOverrides } from '../game/testWave';
import { PhysicalSurfWater } from '../physics/PhysicalSurfWater';
import { createWaterSample } from '../physics/SurfWater';
import { SURF_ZONE_STEP, SurfZoneRunner, type RideRequest, type SurfZoneStatus } from './SurfZoneRunner';
import type { SurfZoneState } from './surfZoneState';
import { TEST_WAVE } from './testWave';
import { CANYON_B, CANYON_TERRACE } from './Bathymetry';

/** Every array of two sea states, bit for bit. */
function sameSea(a: SurfZoneState, b: SurfZoneState): boolean {
  if (a.solverTime !== b.solverTime || a.seaTimeOffset !== b.seaTimeOffset) return false;
  return Object.keys(a.arrays).every((name) => {
    const x = a.arrays[name];
    const y = b.arrays[name];
    return x.length === y.length && Buffer.from(x.buffer, x.byteOffset, x.byteLength).equals(Buffer.from(y.buffer, y.byteOffset, y.byteLength));
  });
}

/** The arm the test wave's white runs along: where it starts, which way it runs, and how far behind the start it may begin, m. */
interface Arm { tip: number; way: 1 | -1; back: number }
/**
 * How far the white is behind a board along the arm, m: its leading edge is the last column, from the arm's start to 25 m past
 * the board, whose felt breaking (what the gauge and the hold-down read) is at least 0.3 within 20 m seaward to 10 m shoreward of it.
 */
function whiteBehind(runner: SurfZoneRunner, at: { x: number; z: number }, arm: Arm): number {
  const { solver } = runner.simulation;
  const breaking = runner.simulation.feltBreaking;
  const along = (x: number) => arm.way * (x - arm.tip);
  let edge = -Infinity;
  for (let iz = 0; iz < solver.nz; iz += 1) {
    const z = solver.zCenters[iz];
    if (z < at.z - 20 || z > at.z + 10) continue;
    for (let ix = 0; ix < solver.nx; ix += 1) {
      const s = along(solver.xCenters[ix]);
      if (s >= -arm.back && s <= along(at.x) + 25 && breaking[iz * solver.nx + ix] >= 0.3) edge = Math.max(edge, s);
    }
  }
  return along(at.x) - edge;
}

/** Standing on the open face as `ride` starts: part way up it, ahead of the crest, no white there; and a second on the white about 10 m behind along the arm. */
function expectOnTheFace(placed: NonNullable<SurfZoneStatus['ride']>, gap: number): void {
  expect(placed.phase).toBe('standing');
  expect(placed.wave.valid).toBe(true);
  expect(placed.wave.faceFraction).toBeGreaterThan(0.3);
  expect(placed.wave.faceFraction).toBeLessThan(0.75);
  expect(placed.wave.aheadOfCrest).toBeGreaterThan(0);
  expect(placed.wave.crestBreaking).toBeLessThan(0.1);
  expect(gap).toBeGreaterThan(7);
  expect(gap).toBeLessThan(16);
}

const settings = () => ({ ...physicalSettingsFor('canyon', { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' }), tide: 0, windSpeed: 0 });

/**
 * The test wave (`?testWave=ride`, 2026-11-20) on the in-page solver, through the game's own config path: built twice (two
 * page loads), its start is the same sea bit for bit; restarted twice from that start (the game's restart: the recorded
 * sea, then the rider placed), the water and the board run the same steps bit for bit; and the placement stands the rider
 * on the open face, part way up it, with the white along the crest on the side it peels from.
 */
describe('the test wave', () => {
  it('is the same wave at the same time and place every run, and `ride` stands the surfer on its face ahead of the white', () => {
    const config = surfZoneConfigFor(settings(), TEST_WAVE.seed, false, testWaveOverrides('ride'));
    const one = new SurfZoneRunner(config, { rider: true });
    const two = new SurfZoneRunner(config, { rider: true });
    // Two builds: the same start, at the same sea time.
    const start = one.simulation.exportState();
    expect(one.simulation.seaTime).toBeCloseTo(TEST_WAVE_STARTS.ride.seaTime, 9);
    expect(sameSea(start, two.simulation.exportState())).toBe(true);
    // Two restarts on one build and one on the other: place, then a second with no input.
    const { placement } = TEST_WAVE_STARTS.ride;
    const ride = (runner: SurfZoneRunner) => {
      runner.simulation.importState(start);
      runner.invalidateTubeApproach();
      const boards: number[] = [];
      let placed: ReturnType<SurfZoneRunner['status']>['ride'];
      let gap = Number.NaN;
      for (let step = 0; step < Math.round(1 / SURF_ZONE_STEP); step += 1) {
        const request: RideRequest = { paddle: false, popUp: false, steer: 0, retry: false, ...(step === 0 ? { place: placement } : {}) };
        runner.advance(1, request);
        const { board } = runner.session!;
        boards.push(board.position.x, board.position.y, board.position.z, board.velocity.x, board.velocity.y, board.velocity.z);
        if (step === 0) placed = runner.status().ride;
        // The young break's felt white grows behind its onsets: read where it stands after the first second.
        if (step === Math.round(1 / SURF_ZONE_STEP) - 1) gap = whiteBehind(runner, board.position, { tip: CANYON_B.takeOffX, way: 1, back: 5 });
      }
      return { boards, sea: runner.simulation.exportState(), placed: placed!, gap };
    };
    const first = ride(one);
    const again = ride(one);
    const other = ride(two);
    expect(again.boards).toEqual(first.boards);
    expect(other.boards).toEqual(first.boards);
    expect(sameSea(again.sea, first.sea)).toBe(true);
    expect(sameSea(other.sea, first.sea)).toBe(true);
    // Standing on the open face, the white along the crest toward −x (where it peels from) and about 10 m behind a second on, still standing.
    expectOnTheFace(first.placed, first.gap);
    expect(one.status().ride?.phase).toBe('standing');
    // The foam is drawn only: the water the board feels carries no lens and no plume air, where the white is too.
    const felt = PhysicalSurfWater.forSimulation(one.simulation);
    const sample = createWaterSample();
    let white = 0;
    const { solver } = one.simulation;
    for (let iz = 0; iz < solver.nz; iz += 1) {
      for (let ix = 0; ix < solver.nx; ix += 1) {
        const cell = iz * solver.nx + ix;
        if (!(one.simulation.aeration.voidFraction(cell) > 0.05)) continue;
        const x = solver.xCenters[ix];
        const z = solver.zCenters[iz];
        felt.sampleAt(x, felt.surfaceAt(x, z) - 0.1, z, sample);
        expect(sample.voidFraction).toBe(0);
        expect(sample.lensShare).toBeUndefined();
        white += 1;
      }
    }
    expect(white).toBeGreaterThan(100);
  }, 1_500_000);

  it('starts `ride` at the same place on the wave of the straight map with the slanted reef (`?canyonLine=reef`), whose white runs along the reef toward −x, and starts it again the same', () => {
    vi.stubGlobal('location', { search: '?canyonLine=reef' });
    const config = (() => {
      try {
        return surfZoneConfigFor(settings(), TEST_WAVE.seed, false, testWaveOverrides('ride'));
      } finally {
        vi.unstubAllGlobals();
      }
    })();
    expect(config.canyonLine).toBe('reef');
    const runner = new SurfZoneRunner(config, { rider: true });
    const { placement, seaTime } = TEST_WAVE_REEF_STARTS.ride;
    expect(runner.simulation.seaTime).toBeCloseTo(seaTime, 9);
    const start = runner.simulation.exportState();
    const ride = () => {
      runner.simulation.importState(start);
      runner.invalidateTubeApproach();
      runner.advance(1, { paddle: false, popUp: false, steer: 0, retry: false, place: placement });
      const placed = runner.status().ride!;
      for (let step = 1; step < Math.round(1 / SURF_ZONE_STEP); step += 1) runner.advance(1, { paddle: false, popUp: false, steer: 0, retry: false });
      const { position, velocity } = runner.session!.board;
      const gap = whiteBehind(runner, position, { tip: CANYON_TERRACE.reefFrom, way: -1, back: 9 });
      return { placed, gap, board: [position.x, position.y, position.z, velocity.x, velocity.y, velocity.z], sea: runner.simulation.exportState() };
    };
    const first = ride();
    expectOnTheFace(first.placed, first.gap);
    expect(runner.status().ride?.phase).toBe('standing');
    // The restart, on this map too: the same wave and the same ride, bit for bit.
    const again = ride();
    expect(again.board).toEqual(first.board);
    expect(sameSea(again.sea, first.sea)).toBe(true);
  }, 1_500_000);
});
