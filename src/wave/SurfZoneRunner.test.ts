import { Vector3 } from 'three';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { REFERENCE_BOARD } from '../physics/boardReference';
import { WATER } from '../physics/hullForces';
import { AttachedRider } from '../physics/AttachedRider';
import type { RideSession } from '../physics/RideSession';
import { createWaterSample } from '../physics/SurfWater';
import { CUE_LATER_SPEED } from '../physics/takeOffCue';
import { sampleCubicSurface } from '../scene/water/cubicSurface';
import type { SpotName } from './Bathymetry';
import { readBarrelCases } from './barrel/nodeBarrelCases';
import { BubbleCloud } from './BubbleCloud';
import { POOL_STRAIGHT_EDGE_HEIGHT } from './pool';
import {
  LEASH_BITS, LIP_HIT_STRIDE, LIP_STRIDE, RIDER_PHASES, RIDER_SNAPSHOT, SWIM_BITS, ROAR_SECTORS, SOUND_EVENT_CAPACITY, STROKE_HIT_STRIDE, SURF_ZONE_STEP, SurfZoneRunner, surfZoneSea,
} from './SurfZoneRunner';
import { RIDE_LINEUP_OFFSET, SurfZoneSimulation, type SurfZoneConfig } from './SurfZoneSimulation';
import { BOARD_SPRAY_CAPACITY, FOAM_BALL_VOLUME, SPRAY_CAPACITY, SPRAY_PER_AIR, SPRAY_STRIDE, WHITEWATER_CAPACITY } from './SprayCloud';

const config: SurfZoneConfig = {
  spot: 'pool', seed: 3, significantHeight: 1.4, peakPeriod: 9, directionDegrees: 20, spreading: 24, tide: 0,
  componentCount: 12, alongShore: 40, dx: 1, fineSpacing: 1, coarseSpacing: 4, spinUpPeriods: 1,
};

describe('SurfZoneRunner', () => {
  it('forwards optional device stage diagnostics and reports zero for a CPU host', () => {
    const runner = new SurfZoneRunner(config, {}, 'warm');
    expect(runner.status().pipelineMs).toMatchObject({ deviceSubsteps: 0, devicePack: 0, deviceCfl: 0, deviceEncode: 0, deviceMap: 0, deviceUnpack: 0 });
    runner.simulation.device = { step: async () => {}, dispose: () => {}, diagnostics: { substeps: 3, pack: 1, cfl: 2, encode: 4, map: 5, unpack: 6 } };
    expect(runner.status().pipelineMs).toMatchObject({ deviceSubsteps: 3, devicePack: 1, deviceCfl: 2, deviceEncode: 4, deviceMap: 5, deviceUnpack: 6 });
  });

  it('steps on the CPU when the GPU device never arrives, instead of waiting forever (wave sizes)', async () => {
    const runner = new SurfZoneRunner(config, {}, 'warm');
    const started = Date.now();
    expect(await runner.useDevice(() => new Promise(() => {}), 50)).toBe(false);
    expect(runner.simulation.device).toBeUndefined();
    expect(Date.now() - started).toBeLessThan(5000);
  });

  it('reports the measured surf, measuring until waves have broken (wave sizes)', () => {
    const runner = new SurfZoneRunner({ ...config, spot: 'canyon' });
    expect(runner.status()).toHaveProperty('surf', undefined);
  });

  it('steps the surf zone exactly like the simulation it wraps, at a fixed 1/60 s', () => {
    const runner = new SurfZoneRunner(config);
    const direct = new SurfZoneSimulation(config);
    runner.advance(90);
    for (let step = 0; step < 90; step += 1) direct.step(SURF_ZONE_STEP);
    expect(Array.from(runner.simulation.solver.h)).toEqual(Array.from(direct.solver.h));
    expect(Array.from(runner.simulation.foam.dense)).toEqual(Array.from(direct.foam.dense));
    expect(runner.simulation.seaTime).toBe(direct.seaTime);
  });

  it('builds warm and spins up later, seating the board and rider on the spun-up sea', async () => {
    const eager = new SurfZoneRunner(config, { rider: true });
    const warm = new SurfZoneRunner(config, { rider: true }, 'warm');
    await warm.spinUp();
    const input = { paddle: true, popUp: false, steer: 0.3, retry: false };
    eager.advance(30, input);
    warm.advance(30, input);
    const [a, b] = [eager.createBuffers(), warm.createBuffers()];
    eager.fill(a);
    warm.fill(b);
    expect(Array.from(b.surface)).toEqual(Array.from(a.surface));
    expect(Array.from(b.board)).toEqual(Array.from(a.board));
    expect(Array.from(b.rider)).toEqual(Array.from(a.rider));
    expect({ ...warm.status(), stepMs: 0, pipelineMs: undefined }).toEqual({ ...eager.status(), stepMs: 0, pipelineMs: undefined });
  });

  it('reports how many breaks threw a jet and how many spilled', () => {
    const runner = new SurfZoneRunner(config);
    runner.simulation.lipJets = 3;
    runner.simulation.lipRollers = 5;
    expect(runner.status().lipJets).toBe(3);
    expect(runner.status().lipRollers).toBe(5);
  });

  it('renders on a finer grid when asked, for close shots, leaving the physics as it is', () => {
    const fine = new SurfZoneRunner(config, { renderSpacing: 0.5 });
    const coarse = new SurfZoneRunner(config);
    expect(fine.grid.spacing).toBe(0.5);
    expect(fine.grid.nx).toBe(2 * (coarse.grid.nx - 1) + 1);
    expect(fine.createBuffers().surface.length).toBe(fine.grid.nx * fine.grid.nz * 2);
  });

  it('samples body contact on the same render nodes at either coarse or fine render spacing', () => {
    for (const renderSpacing of [0.5, 2]) {
      const runner = new SurfZoneRunner(config, { renderSpacing }, 'warm');
      const { solver } = runner.simulation;
      // Cell-scale variation makes sampling the old 1 m grid observably different.
      for (let r = 0; r < solver.nz; r += 1) {
        for (let c = 0; c < solver.nx; c += 1) {
          const i = r * solver.nx + c;
          solver.h[i] = Math.max(0, -solver.bed[i] + 0.3 * Math.sin(c * 1.1) * Math.cos(r * 0.8));
        }
      }
      const buffers = runner.createBuffers();
      runner.fill(buffers);
      const out = createWaterSample();
      for (const [u, v] of [[0.2, 0.3], [0.5, 0.4], [0.7, 0.5]]) {
        const c = Math.floor((runner.grid.nx - 1) * u) + 0.2;
        const r = Math.floor((runner.grid.nz - 1) * v) + 0.7;
        const x = runner.grid.xMin + c * renderSpacing;
        const z = runner.grid.zMin + r * renderSpacing;
        const drawn = sampleCubicSurface(buffers.surface, runner.grid, x, z);
        runner.water.sampleAt(x, 0, z, out);
        expect(out.surfaceY).toBeCloseTo(drawn.height, 5);
        expect(out.slopeX).toBeCloseTo(drawn.slopeX, 5);
        expect(out.slopeZ).toBeCloseTo(drawn.slopeZ, 5);
      }
    }
  });

  it('carries the air breaking drives into the water: a landing lip aerates where it falls, and the snapshot holds it per node', () => {
    const runner = new SurfZoneRunner(config);
    runner.advance(120);
    const crest = runner.simulation.solver.cellIndex(0, -60);
    runner.simulation.lip.launch(crest, { x: 0, z: 4 }, runner.simulation.solver.surfaceAt(crest) + 1, 0.3);
    runner.advance(60);
    let air = 0;
    for (const value of runner.simulation.aeration.air) air += value;
    expect(air).toBeGreaterThan(0);
    const buffers = runner.createBuffers();
    runner.fill(buffers);
    const expected = new Float32Array(buffers.aeration.length);
    runner.simulation.writeUniformAeration(expected, runner.grid);
    expect(Array.from(buffers.aeration)).toEqual(Array.from(expected));
    expect(Math.max(...Array.from(buffers.aeration))).toBeGreaterThan(0);
  });

  it('fills a snapshot with the render surface, the current, the lip and the bubbles', () => {
    const runner = new SurfZoneRunner(config);
    runner.advance(120);
    const crest = runner.simulation.solver.cellIndex(0, -60);
    runner.simulation.lip.launch(crest, { x: 0, z: 4 }, runner.simulation.solver.surfaceAt(crest) + 1, 0.3);
    runner.simulation.foam.source[crest] = 40;
    runner.simulation.foam.reindexSources();
    runner.bubbles.update(runner.simulation, SURF_ZONE_STEP);
    const buffers = runner.createBuffers();
    runner.fill(buffers);
    const surface = new Float32Array(buffers.surface.length);
    const flow = new Float32Array(buffers.flow.length);
    // Raw heights: the page carves them with the snapshot's tubes (G9).
    runner.simulation.writeUniformSurface(surface, runner.grid, false);
    runner.simulation.writeUniformFlow(flow, runner.grid);
    expect(Array.from(buffers.surface)).toEqual(Array.from(surface));
    expect(Array.from(buffers.flow)).toEqual(Array.from(flow));
    const parcels: number[] = [];
    runner.simulation.lip.forEachActive((x, y, z) => parcels.push(x, y, z));
    expect(buffers.lipCount).toBe(parcels.length / 3);
    const drawn: number[] = [];
    for (let k = 0; k < buffers.lipCount; k += 1) drawn.push(...buffers.lip.subarray(k * LIP_STRIDE, k * LIP_STRIDE + 3));
    expect(drawn).toEqual(Array.from(Float32Array.from(parcels)));
    expect(buffers.bubbleCount).toBe(runner.bubbles.count);
    expect(buffers.bubbleCount).toBeGreaterThan(0);
    expect(Array.from(buffers.bubbles.subarray(0, buffers.bubbleCount * 3))).toEqual(Array.from(runner.bubbles.positions.subarray(0, buffers.bubbleCount * 3)));
    const bed = new Float32Array(runner.bed.length);
    runner.simulation.writeUniformBed(bed, runner.grid);
    expect(Array.from(runner.bed)).toEqual(Array.from(bed));
  });

  it('reports the readout values the simulation would give', () => {
    const runner = new SurfZoneRunner(config);
    runner.advance(60);
    const { simulation } = runner;
    const status = runner.status();
    expect(status.seaTime).toBe(simulation.seaTime);
    expect(status.timeToSet).toBe(simulation.timeToSet);
    expect(status.cells).toBe(simulation.solver.nx * simulation.solver.nz);
    expect(status.breakPoint).toEqual(simulation.breakPoint());
    expect(status.breakDepth).toBe(simulation.spot.depthAt(status.breakPoint.x, status.breakPoint.z) + config.tide);
    expect(status.breaker).toEqual(simulation.iribarren());
    expect(status.breakingFraction).toBe(simulation.breakingFraction());
    expect(status.peel).toEqual(simulation.peelEstimate());
    expect(status.lipLaunches).toBe(simulation.lipLaunches);
    expect(status.lipAirborne).toBe(simulation.lip.airborneVolume());
    expect(status.onsetScale).toBe(simulation.breaking.onsetScale);
    expect(runner.focus).toEqual(simulation.breakPoint());
  });

  it('builds the same sea on either side of the worker boundary', () => {
    const simulation = new SurfZoneSimulation(config);
    expect(surfZoneSea(config).components).toEqual(simulation.sea.components);
  });

  it('splashes spray where lip water lands, and hands it over in the snapshot', () => {
    const runner = new SurfZoneRunner(config);
    runner.advance(60);
    const crest = runner.simulation.solver.cellIndex(0, -60);
    runner.simulation.lip.launch(crest, { x: 0, z: 4 }, runner.simulation.solver.surfaceAt(crest) + 1.5, 0.4);
    let splashed = 0;
    for (let step = 0; step < 60; step += 1) {
      runner.advance(1);
      splashed = Math.max(splashed, runner.spray.count);
    }
    expect(splashed).toBeGreaterThan(20);
    const buffers = runner.createBuffers();
    runner.fill(buffers);
    expect(buffers.sprayCount).toBe(runner.spray.count);
    expect(Array.from(buffers.spray.subarray(0, buffers.sprayCount * SPRAY_STRIDE))).toEqual(Array.from(runner.spray.particles.subarray(0, runner.spray.count * SPRAY_STRIDE)));
  });

  it('breaks a closing tube’s air into the aeration field, and blows its spits, eruptions and foam balls into the spray (G9)', () => {
    const twin = new SurfZoneRunner(config);
    const runner = new SurfZoneRunner(config);
    twin.advance(60);
    runner.advance(60);
    const { lip, aeration, solver } = runner.simulation;
    const total = () => aeration.air.reduce((sum, value) => sum + value, 0);
    const before = total();
    lip.onAir!(0, -60, 0.5, 0.8);
    expect(total()).toBeGreaterThan(before);
    // This step's lip blows out 1 m³ of air each way: SPRAY_PER_AIR particles apiece.
    const surface = solver.surfaceAt(solver.cellIndex(0, -60));
    const step = lip.step.bind(lip);
    lip.step = (dt: number) => {
      step(dt);
      lip.spits.push({ x: 0, y: surface + 1, z: -60, dirX: 1, dirZ: 0, speed: 5, airRate: 1 / SURF_ZONE_STEP });
      lip.eruptions.push({ x: 2, y: surface + 1, z: -60, airRate: 1 / SURF_ZONE_STEP, speed: 3 });
      lip.rollers.push({ id: 99, x: 4, y: surface, z: -60, dirX: 0, dirZ: 1, speed: 4, area: 1.5, width: 1 });
    };
    twin.advance(1);
    runner.advance(1);
    expect(runner.spray.count - twin.spray.count).toBeGreaterThanOrEqual(2 * SPRAY_PER_AIR - 10);
    // The pool's own tubes are already rolling foam balls: count the extra roller's against the twin's.
    const foamBalls = (of: SurfZoneRunner) => {
      let balls = 0;
      for (let k = 0; k < of.spray.count; k += 1) if (of.spray.particles[k * SPRAY_STRIDE + 5] === 2) balls += 1;
      return balls;
    };
    expect(foamBalls(runner) - foamBalls(twin)).toBe(Math.round(1.5 / FOAM_BALL_VOLUME));
    // The snapshot carries the spray's pool and the tube's whitewater's beside it, and the boards' own since board-spray
    // (#170, 32b4afb9: the sea's spray filled its pool on busy Reef steps).
    const buffers = runner.createBuffers();
    expect(buffers.spray.length).toBe((SPRAY_CAPACITY + WHITEWATER_CAPACITY + BOARD_SPRAY_CAPACITY) * SPRAY_STRIDE);
    expect(runner.spray.capacity).toBe(SPRAY_CAPACITY);
    expect(runner.spray.whitewaterCapacity).toBe(WHITEWATER_CAPACITY);
    expect(runner.spray.boardCapacity).toBe(BOARD_SPRAY_CAPACITY);
  });

  it('hands the spray each landing’s whole water and kind, and the look it is drawn in', () => {
    const runner = new SurfZoneRunner(config);
    const { simulation } = runner;
    simulation.lipImpacts.length = 0;
    const flight = { launch: { x: 1, y: 2, z: -52 }, y: 0.4, age: 0.5, crestSpeed: 3, kind: 0, volume: 0.3, waveHeight: 1.5 };
    simulation.lip.onLand!(1, -50, 0.21, 0, -4, 6, flight);
    expect(simulation.lipImpacts[0]).toMatchObject({ volume: 0.21, whole: 0.3, kind: 0 });
    expect(runner.spray.look).toBe('rich');
    runner.setSprayLook('classic');
    expect(runner.spray.look).toBe('classic');
  });

  it('carries a bubble cloud in the runner, not in the renderer', () => {
    expect(new SurfZoneRunner(config).bubbles).toBeInstanceOf(BubbleCloud);
  });
});

describe('SurfZoneRunner with a board', () => {
  const calm = (spot: SpotName): SurfZoneConfig => ({ ...config, spot, significantHeight: 0.02, peakPeriod: 10 });

  it('floats a riderless board in the lineup on every spot’s calm water, at its draft', () => {
    for (const spot of ['canyon', 'pool'] as const) {
      const runner = new SurfZoneRunner(calm(spot), { board: true });
      const board = runner.board!;
      expect(board.position.z).toBeCloseTo(runner.focus.z - 25, 6);
      runner.advance(240);
      expect(board.outsideDomain, spot).toBe(false);
      expect(board.submergedVolume / (REFERENCE_BOARD.mass / WATER.density), spot).toBeCloseTo(1, 1);
      expect(Math.abs(board.velocity.y), spot).toBeLessThan(0.02);
      expect(runner.status().board?.resets).toBe(0);
    }
  }, 60_000);

  it('lets passing waves move the board in the pool, and keeps it finite', () => {
    const runner = new SurfZoneRunner({ ...config, significantHeight: 1.2, peakPeriod: 10 }, { board: true });
    const board = runner.board!;
    const start = board.position.clone();
    let lowest = Infinity;
    let highest = -Infinity;
    for (let step = 0; step < 900; step += 1) {
      runner.advance(1);
      lowest = Math.min(lowest, board.position.y);
      highest = Math.max(highest, board.position.y);
      expect(Number.isFinite(board.position.x + board.position.y + board.position.z + board.orientation.w)).toBe(true);
    }
    expect(highest - lowest).toBeGreaterThan(0.2);
    expect(board.position.distanceTo(start)).toBeGreaterThan(0.5);
  });

  it('puts a board that left the window back in the lineup, counting it', () => {
    const runner = new SurfZoneRunner(calm('pool'), { board: true });
    const board = runner.board!;
    const spawn = board.position.clone();
    board.place(spawn.clone().setX(runner.windowXMin - 5));
    runner.advance(1);
    expect(board.position.distanceTo(spawn)).toBeLessThan(0.05);
    expect(runner.status().board?.resets).toBe(1);
  });

  it('snapshots the board’s pose as stepped, and nothing without one', () => {
    const runner = new SurfZoneRunner(calm('canyon'), { board: true });
    runner.advance(30);
    const buffers = runner.createBuffers();
    runner.fill(buffers);
    const { position, orientation } = runner.board!;
    expect(Array.from(buffers.board)).toEqual([...position.toArray(), ...orientation.toArray(), 1]);
    const bare = new SurfZoneRunner(calm('canyon'));
    const empty = bare.createBuffers();
    bare.fill(empty);
    expect(bare.board).toBeUndefined();
    expect(empty.board[7]).toBe(0);
  });
});

describe('SurfZoneRunner with a rider', () => {
  const calm: SurfZoneConfig = { ...config, spot: 'canyon', significantHeight: 0.02, peakPeriod: 10 };
  const idle = { paddle: false, popUp: false, steer: 0, retry: false };

  // The take-off plan: the cue also lights when the wave has caught the paddler high on the face (the take-off
  // window), in the status the HUD reads and in the snapshot; standing, it stays dark.
  it('cues the pop-up in the take-off window, lying down only', () => {
    const runner = new SurfZoneRunner(calm, { rider: true });
    runner.advance(1, idle);
    expect(runner.status().ride!.cue).toBe(false);
    const caught = {
      valid: true, directionX: 0, directionZ: 1, aheadOfCrest: 2.7, crestSpeed: 6.5, faceHeight: 1.8, faceFraction: 0.8, crestBreaking: 0,
      curlDistance: Infinity, curlSide: 0, speedOverGround: 5.2, speedShoreward: 5.2, speedAlongCrest: 0, requiredSpeed: Infinity,
    };
    (runner as unknown as { wave: typeof caught }).wave = caught;
    expect(runner.status().ride!.cue).toBe(true);
    const buffers = runner.createBuffers();
    runner.fill(buffers);
    expect(buffers.rider[RIDER_SNAPSHOT.cue]).toBe(1);
    runner.session!.rider.phase = 'standing';
    expect(runner.status().ride!.cue).toBe(false);
  });

  // `?lying=body`: what the page draws the way up from crosses from the worker as a copy, in the status alone; without the switch there is none.
  it('sends the way up of a surfer with a body of their own to the page, and nothing without one', () => {
    for (const lying of ['body', undefined] as const) {
      const runner = new SurfZoneRunner({ ...calm, rider: 'new', waterPicture: 'face', legPace: 'feet', standRise: 'path', ...(lying ? { lying } : {}) } as SurfZoneConfig, { rider: true });
      runner.advance(30, idle);
      expect(structuredClone(runner.status()).ride!.ownRise).toBeUndefined();
      runner.advance(1, { ...idle, popUp: true });
      runner.advance(12, idle);
      const { ride, seaTime } = structuredClone({ ride: runner.status().ride!, seaTime: runner.simulation.seaTime });
      expect(ride.phase).toBe('push');
      if (!lying) { expect(ride.ownRise).toBeUndefined(); continue; }
      expect(ride.ownRise!.began).toBeGreaterThan(seaTime - 0.25);
      expect(ride.ownRise!.began).toBeLessThan(seaTime);
      expect(ride.ownRise!.left).toBeNaN();
      expect([...ride.ownRise!.leftFoot, ...ride.ownRise!.rightFoot, ride.ownRise!.hands].every(Number.isFinite)).toBe(true);
    }
  });

  // Step 3.5u (`?cueLater=on`): the status's cue (the HUD's) waits until the board moves CUE_LATER_SPEED through the
  // water; the snapshot's cue bit (the drawn body's) stays on the shipped rule.
  it('holds the status\'s cue back until the board can carry a stand with `cueLater`, and leaves the snapshot\'s bit', () => {
    const runner = new SurfZoneRunner({ ...calm, cueLater: 'on' }, { rider: true });
    runner.advance(1, idle);
    const caught = {
      valid: true, directionX: 0, directionZ: 1, aheadOfCrest: 2.7, crestSpeed: 6.5, faceHeight: 1.8, faceFraction: 0.8, crestBreaking: 0,
      curlDistance: Infinity, curlSide: 0, speedOverGround: 5.2, speedShoreward: 5.2, speedAlongCrest: 0, requiredSpeed: Infinity,
    };
    (runner as unknown as { wave: typeof caught }).wave = caught;
    const board = runner.session!.board;
    board.velocity.set(0, 0, 2);
    expect(runner.cue).toBe(true);
    expect(runner.status().ride!.cue).toBe(false);
    const buffers = runner.createBuffers();
    runner.fill(buffers);
    expect(buffers.rider[RIDER_SNAPSHOT.cue]).toBe(1);
    board.velocity.set(0, 0, CUE_LATER_SPEED + 0.5);
    expect(runner.status().ride!.cue).toBe(true);
    runner.session!.rider.phase = 'standing';
    expect(runner.status().ride!.cue).toBe(false);
  });

  // The pool's prompt (since the take-off was restored, 2026-12-14): the paddler keeps up with the crest and lies high on the face. The board's own
  // planing cue isn't enough: it can light while still slower than the wave machine, or down on the flat.
  it.each(['small', 'big'] as const)('prompts on the peeling %s face once the board keeps up with the crest, high on the face', size => {
    const runner = new SurfZoneRunner({
      ...config, spot: 'pool', poolWaves: 'barrel', peelingPool: true, alongShore: 280,
      significantHeight: Math.SQRT2 * POOL_STRAIGHT_EDGE_HEIGHT[size],
    }, { rider: true });
    const pace = runner.simulation.poolWave!.takeOffSpeed;
    const caught = {
      valid: true, directionX: 0, directionZ: 1, aheadOfCrest: 2.7, crestSpeed: pace, faceHeight: 1.8, faceFraction: 0.8, crestBreaking: 0,
      curlDistance: Infinity, curlSide: 0, speedOverGround: pace, speedShoreward: pace, speedAlongCrest: 0, requiredSpeed: Infinity,
    };
    const buffers = runner.createBuffers();
    const check = (frame: Partial<typeof caught>, ready: boolean) => {
      (runner as unknown as { wave: typeof caught }).wave = { ...caught, ...frame };
      expect(runner.status().ride!.cue).toBe(ready);
      runner.fill(buffers);
      expect(buffers.rider[RIDER_SNAPSHOT.cue]).toBe(Number(ready));
    };
    runner.session!.rider.popUpCue = true;
    check({ speedShoreward: 0.97 * pace }, false); // In the take-off window, still slower than the crest.
    check({}, true);
    check({ faceFraction: 0.3 }, false); // Run down onto the flat.
    runner.session!.rider.popUpCue = false;
    check({}, true);
  });

  // The stances spec, Review Focus 4: Regular or Goofy from the session's start; a change takes effect on the next
  // ride (a retry or a Surf School restart), never mid-ride.
  it('rides the stance it starts with, changing it only for the next ride', () => {
    expect(new SurfZoneRunner(calm, { rider: true }).session!.rider.stance).toBe('regular');
    const runner = new SurfZoneRunner(calm, { rider: true, stance: 'goofy' });
    expect(runner.session!.rider.stance).toBe('goofy');
    runner.advance(1, { ...idle, stance: 'regular' });
    expect(runner.session!.rider.stance).toBe('goofy');
    runner.advance(1, { ...idle, stance: 'regular', retry: true });
    expect(runner.session!.rider.stance).toBe('regular');
    runner.advance(1, { ...idle, stance: 'goofy', place: { x: runner.session!.board.position.x, z: runner.session!.board.position.z, heading: 0, speed: 0, phase: 'prone' } });
    expect(runner.session!.rider.stance).toBe('goofy');
    // The final review: in free surf a fallen rider climbs back on without a retry; off the board it takes the change.
    runner.session!.separate();
    runner.advance(1, { ...idle, stance: 'regular' });
    expect(runner.session!.rider.stance).toBe('regular');
  });

  /**
   * The Logbook's fall readout: `broke` already carried the limit that let go and the speed there; it now also
   * carries **the steer the ride was asking for on the last step the rider was on the board**, because a turn asked
   * for is sometimes the whole fall. A batch applies one input to all of its steps, so this is the falling step's own
   * input; once the rider is off, later steps must not overwrite it.
   */
  it('latches the steer being asked for with the limit that let go', () => {
    const runner = new SurfZoneRunner(calm, { rider: true });
    runner.advance(2, { ...idle, steer: -1 });
    expect(runner.status().ride!.broke).toBeUndefined();
    runner.session!.separate();
    const broke = runner.status().ride!.broke!;
    expect(broke.steer).toBe(-1);
    expect(typeof broke.limit).toBe('string');
    // Off the board the latch holds, whatever the stick does next.
    runner.advance(2, { ...idle, steer: 1 });
    expect(runner.status().ride!.broke!.steer).toBe(-1);
  });

  it('lies a rider prone on the board in the lineup, and snapshots its render points and phase', () => {
    const runner = new SurfZoneRunner(calm, { rider: true });
    runner.advance(60, idle);
    const buffers = runner.createBuffers();
    runner.fill(buffers);
    const session = runner.session!;
    expect(session.rider.attached).toBe(true);
    expect(buffers.rider[RIDER_SNAPSHOT.present]).toBe(1);
    expect(buffers.rider[RIDER_SNAPSHOT.phase]).toBe(RIDER_PHASES.indexOf('prone'));
    for (let i = 0; i < 7; i += 1) {
      const point = new Vector3(buffers.rider[i * 3], buffers.rider[i * 3 + 1], buffers.rider[i * 3 + 2]);
      expect(point.distanceTo(session.board.position)).toBeLessThan(1.6);
    }
    expect(runner.status().ride?.phase).toBe('prone');
  });

  // Read for the drawing only (`?bodyMoves=clips`): a ride whose status is read every step goes as one whose status never is.
  it('tells a lying surfer of white water on its way without touching the ride', () => {
    const ride = (reads: boolean) => {
      const runner = new SurfZoneRunner({ ...config, spot: 'canyon' }, { rider: true }, 'warm');
      const white = [];
      for (let n = 0; n < 240; n += 1) {
        runner.advance(1, { ...idle, paddle: n > 60, ...(reads ? { seesWhite: true } : {}) });
        if (reads) white.push(runner.status().ride!.white);
      }
      const { position, orientation, velocity } = runner.session!.board;
      return { white, end: [...position.toArray(), ...orientation.toArray(), ...velocity.toArray()] };
    };
    const [read, unread] = [ride(true), ride(false)];
    expect(read.white.every((w) => w !== undefined && w.time >= 0)).toBe(true);
    expect(read.end).toEqual(unread.end);
  });
  it('looks for white water only while the drawing asks for it', () => {
    const runner = new SurfZoneRunner({ ...config, spot: 'canyon' }, { rider: true }, 'warm');
    let reads = 0;
    const { sampleAt } = runner.water;
    const count = () => {
      reads = 0;
      runner.water.sampleAt = (...of) => {
        reads += 1;
        return sampleAt.apply(runner.water, of);
      };
      const { ride } = runner.status();
      runner.water.sampleAt = sampleAt;
      return { reads, asked: ride!.white !== undefined };
    };
    runner.advance(1, idle);
    const today = count();
    expect(today.asked).toBe(false);
    runner.advance(1, { ...idle, seesWhite: true });
    const seen = count();
    expect(seen.asked).toBe(true);
    expect(seen.reads).toBeGreaterThan(today.reads);
    runner.advance(1, idle);
    expect(count()).toEqual(today);
  });

  // The wipeout spec: the leash, the duck-dive and the swimmer, for the HUD, hints, rig, sound and others online.
  it('snapshots the leash, the duck-dive and the swimmer', () => {
    const runner = new SurfZoneRunner(calm, { rider: true });
    runner.advance(15, { ...idle, duckDive: 1 });
    let buffers = runner.createBuffers();
    runner.fill(buffers);
    expect(buffers.rider[RIDER_SNAPSHOT.duck]).toBeGreaterThan(0.5);
    expect(runner.status().ride?.duck).toBeGreaterThan(0.5);
    const session = runner.session!;
    // Since the two-body duck-dive (#176, ede9aefe) the dive is the swimmer's own body, and only its own exits end it: a
    // fall forced mid-dive, as this test made before, leaves it pressing. Let go, and fall once it is back on the board.
    for (let step = 0; step < 600 && session.ducking; step += 1) runner.advance(1, idle);
    expect(session.ducking).toBe(false);
    expect(session.phase).toBe('prone');
    session.separate('balance');
    runner.advance(30, { ...idle, paddle: true });
    buffers = runner.createBuffers();
    runner.fill(buffers);
    expect(buffers.rider[RIDER_SNAPSHOT.duck]).toBe(0);
    const bits = buffers.rider[RIDER_SNAPSHOT.leash];
    expect(bits & LEASH_BITS.worn).toBe(LEASH_BITS.worn);
    expect(bits & LEASH_BITS.snapped).toBe(0);
    const plug = new Vector3(buffers.rider[RIDER_SNAPSHOT.plug], buffers.rider[RIDER_SNAPSHOT.plug + 1], buffers.rider[RIDER_SNAPSHOT.plug + 2]);
    expect(session.board.toLocal(plug, new Vector3()).z).toBeLessThan(-session.board.shape.length / 2 + 0.1);
    const status = runner.status().ride!;
    expect(status.leash).toMatchObject({ snapped: false, reeling: false });
    expect(typeof status.boardInReach).toBe('boolean');
    expect(status.knock).toBeGreaterThanOrEqual(0);
    session.leash.snapped = true;
    runner.advance(1, idle);
    runner.fill(buffers);
    expect(buffers.rider[RIDER_SNAPSHOT.leash] & LEASH_BITS.snapped).toBe(LEASH_BITS.snapped);
    expect(runner.status().ride?.leash.snapped).toBe(true);
    runner.advance(120, { ...idle, duckDive: 1 });
    runner.fill(buffers);
    expect(buffers.rider[RIDER_SNAPSHOT.swim] & SWIM_BITS.diving).toBe(SWIM_BITS.diving);
  });

  // The wipeout spec, Part B: held down too long, the rider is rescued to the lineup.
  it('rescues a fallen rider whose breath runs out, back to the lineup with a full breath', () => {
    const runner = new SurfZoneRunner(calm, { rider: true });
    runner.advance(5, idle);
    const session = runner.session!;
    session.separate('balance');
    runner.advance(5, idle);
    expect(runner.status().ride?.phase).toBe('fallen');
    session.breath.level = -1;
    runner.advance(1, idle);
    const ride = runner.status().ride!;
    expect(ride.rescues).toBe(1);
    expect(ride.phase).toBe('prone');
    expect(ride.breath).toBe(1);
    const buffers = runner.createBuffers();
    runner.fill(buffers);
    expect(buffers.rider[RIDER_SNAPSHOT.breath]).toBe(1);
  });

  // The sea that stopped (2026-12-31): the loose board of a fallen surfer had a place that was no number, the water's own question tripped over it,
  // and the sea ended before the rescue for a lost board had its turn.
  describe('when a number of the ride is lost', () => {
    const idle = { paddle: false, popUp: false, steer: 0, retry: false };
    const every = (...values: ArrayLike<number>[]) => values.every((of) => Array.prototype.every.call(of, Number.isFinite));
    afterEach(() => { vi.restoreAllMocks(); });

    it.each([
      ['fallen', "the board's place", ({ board }) => { board.position.z = Number.NaN; }],
      ['fallen', "the board's height", ({ board }) => { board.position.y = Number.NaN; }],
      ['fallen', "the board's speed", ({ board }) => { board.velocity.x = Number.NaN; }],
      ['fallen', "the board's turning", ({ board }) => { board.angularVelocity.y = Number.NaN; }],
      ['fallen', "the surfer's body", ({ surfer }) => { surfer.nodes[1].position.y = Number.NaN; }],
      ['standing', "the board's speed", ({ board }) => { board.velocity.z = Number.NaN; }],
      ['standing', "the surfer's place", ({ rider }) => { rider.position.y = Number.NaN; }],
      ['standing', "the surfer's upper body", ({ rider }) => { rider.trunk.angle = Number.NaN; }],
    ] as [string, string, (ride: RideSession) => void][])('begins a new ride at once and the sea goes on: %s, %s', (phase, _what, lose) => {
      const said = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
      const runner = new SurfZoneRunner({ ...config, spot: 'canyon' }, { rider: true, stance: 'goofy' }), { solver } = runner.simulation, buffers = runner.createBuffers();
      runner.advance(2, phase === 'standing' ? { ...idle, place: { x: runner.focus.x + 3, z: runner.focus.z - 2, heading: 0.3, speed: 3, phase } } : idle);
      const were = runner.session!;
      if (phase === 'fallen') were.separate('balance');
      runner.advance(phase === 'fallen' ? 5 : 1, idle);
      expect(were.phase).toBe(phase);
      const rides = runner.status().ride!.resets;
      lose(were);
      runner.advance(1, idle);
      expect(runner.status().ride!.resets).toBe(rides + 1);
      expect(said).toHaveBeenCalledTimes(1);
      // A new surfer on a new board, with the foot in front that the player chose, and nothing in the picture that a camera could not follow.
      const session = runner.session!, { board, rider, surfer } = session;
      const sound = () => every(board.position.toArray(), board.velocity.toArray(), rider.velocity.toArray(), solver.h, solver.qx, solver.qz);
      expect(session).not.toBe(were);
      expect(runner.board).toBe(board);
      expect(session.phase).toBe('prone');
      expect(rider.stance).toBe('goofy');
      runner.fill(buffers);
      expect(sound() && every(buffers.board, buffers.rider.slice(RIDER_SNAPSHOT.points, RIDER_SNAPSHOT.points + 21))).toBe(true);
      // The next ride and its fall are as sound as any.
      runner.advance(20, idle);
      session.separate('balance');
      runner.advance(20, idle);
      expect(session.phase).toBe('fallen');
      expect(runner.status().ride!.resets).toBe(rides + 1);
      expect(sound() && surfer.nodes.every(({ position, velocity }) => every(position.toArray(), velocity.toArray()))).toBe(true);
    });

    it('keeps a body that has lost one from the lip, whose drops would take it over', () => {
      vi.spyOn(console, 'warn').mockImplementation(() => undefined);
      const runner = new SurfZoneRunner({ ...config, spot: 'canyon' }, { rider: true }), were = runner.session!, strikes = vi.spyOn(were, 'strike');
      were.separate('balance');
      runner.advance(2, idle);
      expect(strikes).toHaveBeenCalledTimes(2);
      were.board.angularVelocity.x = Number.NaN;
      runner.advance(1, idle);
      expect(strikes).toHaveBeenCalledTimes(2);
    });

    it('sets the new surfer as the page has last said, also when it says nothing in that step', () => {
      vi.spyOn(console, 'warn').mockImplementation(() => undefined);
      const slow = vi.spyOn(AttachedRider.prototype, 'setSlowBoard'), quick = vi.spyOn(AttachedRider.prototype, 'setQuickHands');
      const runner = new SurfZoneRunner({ ...config, spot: 'canyon' }, { rider: true, stance: 'regular', slowBoard: true, quickHands: 'off' }), were = runner.session!;
      runner.advance(1, { ...idle, place: { x: runner.focus.x + 3, z: runner.focus.z - 2, heading: 0.3, speed: 3, phase: 'standing' } });
      // Said in the middle of a ride: it holds from the next one on.
      runner.advance(1, { ...idle, stance: 'goofy', slowBoard: false, quickHands: 'late' });
      expect(were.rider.stance).toBe('regular');
      were.board.velocity.x = Number.NaN;
      runner.advance(1, { ...idle, quickHands: 'late' });
      const { rider } = runner.session!, last = (spy: typeof slow | typeof quick) => spy.mock.calls.filter((_, n) => spy.mock.contexts[n] === rider).at(-1)?.[0];
      expect(rider).not.toBe(were.rider);
      expect([rider.stance, last(slow), last(quick)]).toEqual(['goofy', false, 'late']);
    });

    it('goes on with the same surfer and board as long as their numbers are sound', () => {
      const runner = new SurfZoneRunner({ ...config, spot: 'canyon' }, { rider: true }), session = runner.session!;
      runner.advance(2, idle);
      runner.advance(1, { ...idle, retry: true });
      session.separate('balance');
      runner.advance(5, idle);
      // Off the simulated water: lost, but its place is one.
      session.board.position.x += 1000;
      runner.advance(1, idle);
      expect(runner.status().ride!.resets).toBe(2);
      expect(runner.session).toBe(session);
      expect(session.phase).toBe('prone');
    });
  });

  // 11 m out since the owner's playtest of 2026-10-11 (#112, ca4820d1): 6 m sat on top of the breaking at the Canyon.
  it('starts the rider just outside the break line, where catches happen', () => {
    const runner = new SurfZoneRunner({ ...calm, spot: 'pool' }, { rider: true });
    const board = runner.session!.board.position;
    expect(runner.focus.z - board.z).toBeCloseTo(RIDE_LINEUP_OFFSET, 6);
    expect(board.x).toBeCloseTo(runner.focus.x, 6);
  });

  it('paddles toward the beach when asked', () => {
    const runner = new SurfZoneRunner(calm, { rider: true });
    // In calm water the break line is almost at the shore; paddle from deep water instead.
    runner.session!.reset(new Vector3(runner.focus.x, 0, runner.focus.z - 25), 0, runner.water);
    const start = runner.session!.board.position.clone();
    runner.advance(360, { ...idle, paddle: true });
    const board = runner.session!.board;
    expect(board.position.z - start.z).toBeGreaterThan(3);
    expect(runner.status().ride!.speed).toBeGreaterThan(1);
    const { balance } = runner.status().ride!;
    expect(balance).toBeGreaterThanOrEqual(0);
    expect(balance).toBeLessThanOrEqual(1);
  });

  it('puts board and rider back in the lineup on retry, without restarting the wave', () => {
    const runner = new SurfZoneRunner(calm, { rider: true });
    const start = runner.session!.board.position.clone();
    runner.advance(120, { ...idle, paddle: true });
    const seaTime = runner.simulation.seaTime;
    runner.advance(1, { ...idle, retry: true });
    expect(runner.session!.board.position.distanceTo(start)).toBeLessThan(0.2);
    expect(runner.session!.rider.phase).toBe('prone');
    expect(runner.simulation.seaTime).toBeGreaterThan(seaTime);
    expect(runner.status().ride!.resets).toBe(1);
  });

  // L2: a lesson attempt places the rider; it counts as a restart.
  it('places the rider where a lesson asks, standing, as a restart', () => {
    const runner = new SurfZoneRunner(calm, { rider: true });
    const place = { x: runner.focus.x + 3, z: runner.focus.z - 2, heading: 0.3, speed: 3, phase: 'standing' as const };
    runner.advance(1, { ...idle, place });
    const ride = runner.status().ride!;
    expect(ride.phase).toBe('standing');
    expect(ride.resets).toBe(1);
    expect(Math.hypot(runner.session!.board.position.x - place.x, runner.session!.board.position.z - place.z)).toBeLessThan(0.5);
  });

  it('spawns the rider where asked, relative to the take-off (spec N1)', () => {
    const runner = new SurfZoneRunner({ ...calm, spot: 'pool' }, { rider: true, spawnAlong: 12, spawnOut: 20 });
    const board = runner.session!.board.position;
    expect(board.x).toBeCloseTo(runner.focus.x + 12, 6);
    expect(runner.focus.z - board.z).toBeCloseTo(20, 6);
  });

  it('respawns at a given spot on retry, and there again on the next', () => {
    const runner = new SurfZoneRunner(calm, { rider: true });
    const spot = { x: runner.focus.x - 9, z: runner.focus.z - 15 };
    runner.advance(1, { ...idle, retry: true, spawnAt: spot });
    expect(runner.session!.board.position.x).toBeCloseTo(spot.x, 1);
    expect(runner.session!.board.position.z).toBeCloseTo(spot.z, 1);
    runner.advance(30, { ...idle, paddle: true });
    runner.advance(1, { ...idle, retry: true });
    expect(runner.session!.board.position.x).toBeCloseTo(spot.x, 1);
  });

  it('reports the board\'s push on the water in each snapshot, once', () => {
    const runner = new SurfZoneRunner(calm, { rider: true });
    runner.session!.reset(new Vector3(runner.focus.x, 0, runner.focus.z - 25), 0, runner.water);
    runner.advance(60, { ...idle, paddle: true });
    const buffers = runner.createBuffers();
    runner.fill(buffers);
    expect(Math.hypot(buffers.reaction[2], buffers.reaction[3])).toBeGreaterThan(0);
    expect(Math.abs(buffers.reaction[1] - runner.session!.board.position.z)).toBeLessThan(3);
    runner.fill(buffers);
    expect([...buffers.reaction]).toEqual([0, 0, 0, 0]);
  });

  it('applies remote boards\' pushes before its next step, without reporting them as its own', () => {
    const runner = new SurfZoneRunner(calm, { rider: true });
    const { solver } = runner.simulation;
    const before = solver.qx.slice();
    const x = runner.focus.x + 5;
    const z = runner.focus.z - 30;
    runner.advance(1, idle, Float32Array.of(x, z, 400, 0));
    const column = solver.xCenters.findIndex((center) => Math.abs(center - x) <= solver.dx / 2);
    let changed = false;
    for (let row = 0; row < solver.nz; row += 1) {
      if (Math.abs(solver.zCenters[row] - z) > 3) continue;
      if (Math.abs(solver.qx[row * solver.nx + column] - before[row * solver.nx + column]) > 1e-3) changed = true;
    }
    expect(changed).toBe(true);
    const buffers = runner.createBuffers();
    runner.fill(buffers);
    expect(Math.abs(buffers.reaction[2])).toBeLessThan(50);
  });

  it('waits for a pop-up when placed prone and reports a standing placement only once', () => {
    // In the shallows every ride ends on the step after it starts, even if the rider stays up.
    const runner = new SurfZoneRunner({ ...calm, spot: 'pool' }, { rider: true, spawnOut: -4 });
    const { board, rider } = runner.session!;
    const { x, z } = board.position;
    const place = { x, z, heading: 0, speed: 0 };
    runner.advance(3, { ...idle, place: { ...place, phase: 'prone' } });
    expect(runner.status().ride!.report).toBeUndefined();
    for (const phase of ['landing', 'standing'] as const) {
      rider.phase = phase;
      board.attach(rider);
      runner.advance(1);
    }
    runner.advance(1);
    expect(runner.status().ride!.report).toMatchObject({ id: 1, end: 'wave died' });

    runner.advance(2, { ...idle, place: { ...place, phase: 'standing' } });
    expect(runner.status().ride!.report).toMatchObject({ id: 2, end: 'wave died' });
    runner.advance(4);
    expect(runner.status().ride!.phase).toBe('standing');
    expect(runner.status().ride!.report!.id).toBe(2);
  });

  it('reads each ride from its trace, and reports the finished ride as plain data', () => {
    // Just inside the break line of a flat sea lie the shallows: the wave dies under a ride there at once.
    const runner = new SurfZoneRunner({ ...calm, spot: 'pool' }, { rider: true, spawnOut: -4 });
    runner.advance(1);
    expect(runner.status().ride!.report).toBeUndefined();
    const { rider, board } = runner.session!;
    const { x, y, z } = board.position;
    expect(runner.water.sampleAt(x, y, z, createWaterSample()).stillDepth).toBeLessThan(0.5);
    const stand = () => {
      // A pop-up's last two phases, as the analyzer reads them: landing, then standing.
      for (const phase of ['landing', 'standing'] as const) {
        rider.phase = phase;
        board.attach(rider);
        runner.advance(1);
      }
      runner.advance(1);
    };
    stand();
    const status = runner.status();
    expect(status.ride!.report).toMatchObject({ id: 1, end: 'wave died', maneuvers: [] });
    expect(structuredClone(status)).toEqual(status);
    stand();
    expect(runner.status().ride!.report!.id).toBe(2);
  });
});

describe('SurfZoneRunner rider in waves', () => {
  it('measures the rider against the wave it rides, and reports its speed over ground', () => {
    const runner = new SurfZoneRunner(config, { rider: true });
    runner.advance(15 * 60, { paddle: true, popUp: false, steer: 0, retry: false });
    const ride = runner.status().ride!;
    const { velocity } = runner.session!.board;
    expect(ride.speed).toBeCloseTo(Math.hypot(velocity.x, velocity.z), 9);
    expect(ride.boardSpeed).toBeCloseTo(velocity.length(), 9);
    // The required speed is infinite for a close-out, and the curl's distance with no breaking crest in reach.
    const { requiredSpeed, curlDistance, ...rest } = ride.wave;
    for (const [name, value] of Object.entries(rest)) if (typeof value === 'number') expect(Number.isFinite(value), name).toBe(true);
    expect(requiredSpeed).toBeGreaterThan(0);
    expect(curlDistance).toBeGreaterThanOrEqual(0);
    expect(Math.hypot(ride.wave.directionX, ride.wave.directionZ)).toBeCloseTo(1, 9);
  });

  // Without fins (P4e) the prone board wanders off its heading, so this only asks that the rider holds on.
  it('holds on lying down while paddling through passing waves', () => {
    const runner = new SurfZoneRunner({ ...config, significantHeight: 1.2, peakPeriod: 10, directionDegrees: 0 }, { rider: true });
    for (let i = 0; i < 12 * 60; i += 1) {
      runner.advance(1, { paddle: true, popUp: false, steer: 0, retry: false });
      expect(runner.session!.phase).toBe('prone');
    }
  });
});

// S1: what makes sound, reported with each snapshot.
describe('SurfZoneRunner sound events', () => {
  const still: SurfZoneConfig = { ...config, significantHeight: 0.02, peakPeriod: 10 };
  const sectorPowers = (roar: Float32Array) => Array.from({ length: ROAR_SECTORS }, (_, i) => roar[i * 3]);

  it('reports no roar on a calm sea, and roar where breaking water moves', () => {
    const calm = new SurfZoneRunner(still);
    calm.advance(30);
    const quiet = calm.createBuffers();
    calm.fill(quiet);
    expect(sectorPowers(quiet.roar).every((power) => power === 0)).toBe(true);

    const runner = new SurfZoneRunner(still);
    runner.advance(30);
    const { solver, breaking } = runner.simulation;
    breaking.strength.fill(0);
    const cell = solver.cellIndex(5, -40);
    breaking.strength[cell] = 1;
    solver.qx[cell] = 0;
    solver.qz[cell] = 2;
    const loud = runner.createBuffers();
    runner.fill(loud);
    const sector = sectorPowers(loud.roar).findIndex((power) => power > 0);
    expect(sector).toBeGreaterThanOrEqual(0);
    expect(sectorPowers(loud.roar).filter((power) => power > 0)).toHaveLength(1);
    expect(loud.roar[sector * 3 + 1]).toBeCloseTo(solver.xCenters[cell % solver.nx], 6);
    expect(loud.roar[sector * 3 + 2]).toBeCloseTo(solver.zCenters[Math.floor(cell / solver.nx)], 6);
  });

  it('reports each lip landing once, and merges a burst beyond its capacity without losing water', () => {
    const runner = new SurfZoneRunner(still);
    const step = runner.simulation.step.bind(runner.simulation);
    let landings = 1;
    runner.simulation.step = (dt: number) => {
      step(dt);
      for (let i = 0; i < landings; i += 1) runner.simulation.lipImpacts.push({ x: 1 + i * 0.1, z: -50, volume: 0.4, vx: 0, vy: -5, vz: 3 });
    };
    runner.advance(1);
    const buffers = runner.createBuffers();
    runner.fill(buffers);
    expect(buffers.lipHitCount).toBe(1);
    expect(buffers.lipHits[2]).toBeCloseTo(0.4, 6);
    expect(buffers.lipHits[3]).toBeCloseTo(Math.hypot(5, 3), 5);
    landings = 0;
    runner.advance(1);
    runner.fill(buffers);
    expect(buffers.lipHitCount).toBe(0);
    landings = 100;
    runner.advance(1);
    runner.fill(buffers);
    expect(buffers.lipHitCount).toBe(SOUND_EVENT_CAPACITY);
    let volume = 0;
    for (let i = 0; i < buffers.lipHitCount; i += 1) volume += buffers.lipHits[i * LIP_HIT_STRIDE + 2];
    expect(volume).toBeCloseTo(40, 3);
  });

  it('reports a paddler’s strokes with the work each hand did', () => {
    const runner = new SurfZoneRunner(still, { rider: true });
    runner.advance(60, { paddle: true, popUp: false, steer: 0, retry: false });
    const buffers = runner.createBuffers();
    runner.fill(buffers);
    expect(buffers.strokeHitCount).toBeGreaterThan(0);
    for (let i = 0; i < buffers.strokeHitCount; i += 1) expect(buffers.strokeHits[i * STROKE_HIT_STRIDE + 2]).toBeGreaterThan(0);
  });
});

// The swept barrel's contact (the Padang Padang spec, Part B, PR 4), on a small sea of the Wave Pool's straight reef.
describe('the swept contact in the surf zone', () => {
  const swept: SurfZoneConfig = {
    spot: 'pool', poolWaves: 'barrel', seed: 3, significantHeight: 1.4, peakPeriod: 9, directionDegrees: 10, spreading: 12, tide: 0,
    componentCount: 12, alongShore: 40, dx: 2, fineSpacing: 2, coarseSpacing: 4, spinUpPeriods: 1,
  };

  it('rides the swept surface at the straight reef with the cases, and the lip parcels strike no one', () => {
    const runner = new SurfZoneRunner(swept, { rider: true, barrelCases: readBarrelCases() });
    expect(runner.contact).toBeDefined();
    const strike = vi.spyOn(runner.session!, 'strike');
    runner.advance(30);
    expect(strike).not.toHaveBeenCalled();
    expect(runner.contact!.last).toBeDefined();
    expect(runner.contactMs).toBeGreaterThanOrEqual(0);
  }, 600_000);

  it('runs the crash with the cases at the straight reef, with or without a rider, and hears only the barrel’s landings (PR 5)', () => {
    const runner = new SurfZoneRunner(swept, { barrelCases: readBarrelCases('pool') });
    expect(runner.simulation.crash).toBeDefined();
    expect(runner.contact).toBeUndefined();
    expect(new SurfZoneRunner(swept).simulation.crash).toBeUndefined();
    const ridden = new SurfZoneRunner(swept, { rider: true, barrelCases: readBarrelCases('pool') });
    expect(ridden.simulation.crash).toBeDefined();
    expect(ridden.contact).toBeDefined();
    const buffers = runner.createBuffers();
    for (let batch = 0; batch < 30; batch += 1) {
      runner.advance(2);
      const crashes = runner.simulation.crash!.counts.crashes;
      runner.fill(buffers);
      // A landing heard before the barrel's first crash would be Kennedy's lip's, which no longer throws here.
      if (crashes === 0) expect(buffers.lipHitCount).toBe(0);
    }
  }, 600_000);

  it('rides the carved water, struck by parcels, without the cases or away from a swept spot', () => {
    const plain = new SurfZoneRunner(swept, { rider: true });
    expect(plain.contact).toBeUndefined();
    const strike = vi.spyOn(plain.session!, 'strike');
    plain.advance(2);
    expect(strike).toHaveBeenCalled();
    expect(new SurfZoneRunner({ ...swept, poolWaves: 'training' }, { rider: true, barrelCases: readBarrelCases() }).contact).toBeUndefined();
  }, 600_000);
});
