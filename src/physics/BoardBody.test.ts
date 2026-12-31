import { Quaternion, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { AttachedRider } from './AttachedRider';
import { BoardBody, REEF_FRICTION, type BoardPayload } from './BoardBody';
import { REFERENCE_BOARD, REFERENCE_RIDER } from './boardReference';
import { buildBoardShape } from './boardShape';
import { DetachedSurfer } from './DetachedSurfer';
import { WATER } from './hullForces';
import { PlaneWater } from './PlaneWater';
import type { SurfWater } from './SurfWater';
import { SurfWaterBodyField } from './SurfWaterBodyField';
import { PhysicalSurfWater } from './PhysicalSurfWater';
import { ShallowWaterSolver, uniformEdges } from '../wave/ShallowWaterSolver';

const STEP = 1 / 60;

function run(board: BoardBody, water: SurfWater, seconds: number, dt = STEP): void {
  const steps = Math.round(seconds / dt);
  for (let i = 0; i < steps; i += 1) board.step(dt, water);
}

/** The board's own centre of mass, with its lowest bottom point at `bottomY`. */
function levelBoard(bottomY = 0, payloads: BoardPayload[] = []): BoardBody {
  const board = new BoardBody({ payloads });
  board.place(new Vector3(0, bottomY + board.shape.centerOfMass.y, 0));
  return board;
}

/** Board up axis in world coordinates. */
const up = (board: BoardBody) => new Vector3(0, 1, 0).applyQuaternion(board.orientation);

const SHAPE = buildBoardShape();

/** A payload standing in for the rider, on the deck: by default over the board's centre of mass. */
const deckPayload = (mass: number, z = SHAPE.centerOfMass.z): BoardPayload[] => [
  { mass, point: { x: 0, y: SHAPE.centerOfMass.y + REFERENCE_BOARD.thickness / 2, z } },
];
/** A standing rider's weight sits a little aft of the middle. */
const STANCE = -0.25;

describe('rigid board body', () => {
  it('floats bare at the draft that displaces its own mass, and settles level', () => {
    const board = levelBoard(0.02);
    const water = new PlaneWater();
    run(board, water, 10);
    expect(Math.abs(board.velocity.y)).toBeLessThan(1e-3);
    expect(board.angularVelocity.length()).toBeLessThan(1e-3);
    // Settling on a rockered hull leaves a slow glide: edge-on, a light board meets little resistance.
    expect(Math.hypot(board.velocity.x, board.velocity.z)).toBeLessThan(0.02);
    expect(board.submergedVolume / (REFERENCE_BOARD.mass / WATER.density)).toBeCloseTo(1, 1);
    expect(Math.abs(board.forces.buoyancy.y / (board.mass * WATER.gravity) - 1)).toBeLessThan(0.01);
    const tilt = up(board);
    expect(Math.abs(tilt.x)).toBeLessThan(Math.sin((0.5 * Math.PI) / 180));
    expect(Math.abs(tilt.z)).toBeLessThan(Math.sin((3 * Math.PI) / 180));
  });

  it('floats 20 kg deeper, but cannot float a 75 kg rider at rest', () => {
    const bare = levelBoard();
    const light = levelBoard(0, deckPayload(20));
    const heavy = levelBoard(0, deckPayload(75));
    const water = new PlaneWater();
    for (const board of [bare, light]) run(board, water, 4);
    // Still sinking 2 s in: a submerged plate sinks face-on at about 1 m/s (duck-two-body's plate drag; the planing
    // law's wave radiation held it to 0.6 m/s at any depth), and would reach this water's bed before 4 s.
    run(heavy, water, 2);
    expect(light.position.y).toBeLessThan(bare.position.y - 0.01);
    expect(Math.abs(light.velocity.y)).toBeLessThan(1e-3);
    expect(Math.hypot(light.velocity.x, light.velocity.z)).toBeLessThan(0.02);
    expect(light.submergedVolume).toBeLessThan(REFERENCE_BOARD.volume);
    expect(heavy.position.y).toBeLessThan(-0.3);
    expect(heavy.velocity.y).toBeLessThan(-0.1);
  });

  // 65 % of a standing rider and board must come from planing lift (P4b record). Like a towing tank
  // carriage, the test holds the speed through still water and leaves heave, pitch and roll free.
  it('carries a 75 kg rider when towed at 6 m/s, but not at 0.5 m/s', () => {
    const towed = (speed: number) => {
      const board = levelBoard(0, deckPayload(75, STANCE));
      board.velocity.z = speed;
      const water = new PlaneWater();
      // The rigid load pitches for about 3 s before it settles.
      for (let i = 0; i < 240; i += 1) {
        board.step(STEP, water);
        board.velocity.z = speed;
      }
      return board;
    };
    const fast = towed(6);
    const slow = towed(0.5);
    expect(fast.position.y).toBeGreaterThan(-0.02);
    expect(Math.abs(fast.velocity.y)).toBeLessThan(0.01);
    expect(up(fast).y).toBeGreaterThan(Math.cos((15 * Math.PI) / 180));
    expect(fast.forces.pressure.y).toBeGreaterThan(fast.forces.buoyancy.y);
    expect(slow.position.y).toBeLessThan(-0.2);
  });

  it('lands from a 1 m drop and settles, with its energy ledger closed', () => {
    const board = levelBoard(1);
    const water = new PlaneWater();
    const before = board.kineticEnergy();
    run(board, water, 5);
    expect(Math.abs(board.velocity.y)).toBeLessThan(1e-3);
    expect(board.angularVelocity.length()).toBeLessThan(1e-2);
    // The asymmetric rocker turns under 1 % of the landing momentum into a glide (the same at 4 to 64 substeps).
    expect(Math.hypot(board.velocity.x, board.velocity.z)).toBeLessThan(0.05);
    expect(Number.isFinite(board.position.y)).toBe(true);
    const work = Object.values(board.work).reduce((sum, value) => sum + value, 0);
    const scale = board.mass * WATER.gravity * 1;
    expect(Math.abs(board.kineticEnergy() - before - work) / scale).toBeLessThan(0.01);
    expect(board.work.pressure).toBeLessThan(0);
  });

  // The sea that stopped (2026-12-31): a loose board fed its own spin in the air, by three times the energy in a second at 22 rad/s, until it was no number.
  it.each([[10, 5, 10], [20, 5, 20], [30, 10, 30]])('tumbles through the air with the spin it was thrown with, no more and no less: %d, %d, %d rad/s', (x, y, z) => {
    const board = new BoardBody();
    board.place(new Vector3(0, 60, 0), new Quaternion(), new Vector3(), new Vector3(x, y, z));
    const spinning = () => board.kineticEnergy() - 0.5 * board.mass * board.velocity.lengthSq(), inertia: number[] = [];
    const momentum = () => {
      board.rotateTensor(board.shape.inertia, inertia);
      const { x: a, y: b, z: c } = board.angularVelocity;
      return new Vector3(inertia[0] * a + inertia[1] * b + inertia[2] * c, inertia[3] * a + inertia[4] * b + inertia[5] * c, inertia[6] * a + inertia[7] * b + inertia[8] * c);
    };
    const energy = spinning(), thrown = momentum();
    run(board, new PlaneWater(), 2);
    expect(board.position.y).toBeGreaterThan(30);
    expect(spinning() / energy).toBeCloseTo(1, 6);
    expect(momentum().length() / thrown.length()).toBeCloseTo(1, 4);
    // And about the axis it was thrown about.
    expect((momentum().angleTo(thrown) * 180) / Math.PI).toBeLessThan(12);
  });

  // The dives and the climb back on were tuned with the older rule, which feeds a fast spin: 57 of 104 dives on still water kept the board with it, 41 with the new one.
  it('keeps the older rule for a board in somebody\'s hands, and takes the new one from the step after they let go', () => {
    const thrown = (held: boolean, seconds: number) => {
      const board = new BoardBody();
      board.place(new Vector3(0, 60, 0), new Quaternion(), new Vector3(), new Vector3(9, 4, 9));
      board.held = held;
      run(board, new PlaneWater(), seconds);
      return board;
    };
    const spinning = (board: BoardBody) => board.kineticEnergy() - 0.5 * board.mass * board.velocity.lengthSq();
    const start = spinning(thrown(false, 0));
    expect(spinning(thrown(true, 1)) / start).toBeGreaterThan(1.2);
    expect(spinning(thrown(false, 1)) / start).toBeCloseTo(1, 6);
    const board = thrown(true, 1), left = spinning(board);
    board.held = false;
    run(board, new PlaneWater(), 1);
    expect(spinning(board) / left).toBeCloseTo(1, 6);
  });

  it('leaves a loose board that turns slower than 10 rad/s bit for bit as it was', () => {
    const paths = [false, true].map((held) => {
      const board = new BoardBody();
      board.place(new Vector3(0, 60, 0), new Quaternion(), new Vector3(), new Vector3(4, 2, 4));
      board.held = held;
      return Array.from({ length: 90 }, () => {
        board.step(STEP, new PlaneWater());
        expect(board.angularVelocity.length()).toBeLessThan(10);
        return [...board.orientation.toArray(), ...board.angularVelocity.toArray()];
      });
    });
    expect(paths[0]).toEqual(paths[1]);
  });

  // Plan §1.10: drop speed within tolerance of √(2gΔh). On a 31° face a planing rider loses a little to drag.
  it('drops down a steep face at close to the frictionless speed, with its energy ledger closed', () => {
    const slope = 0.6;
    const angle = Math.atan(slope);
    const board = new BoardBody({ payloads: deckPayload(REFERENCE_RIDER.mass, STANCE) });
    const orientation = new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), angle);
    const along = new Vector3(0, -Math.sin(angle), Math.cos(angle));
    const start = 4;
    board.place(new Vector3(0, board.shape.centerOfMass.y * Math.cos(angle), 0), orientation, along.clone().multiplyScalar(start));
    const water = new PlaneWater({ slopeZ: -slope });
    const before = board.kineticEnergy();
    const top = board.centerOfMass.y;
    let steps = 0;
    while (top - board.centerOfMass.y < 1 && steps < 600) {
      board.step(STEP, water);
      steps += 1;
    }
    const drop = top - board.centerOfMass.y;
    expect(drop).toBeGreaterThanOrEqual(1);
    const ideal = Math.sqrt(start * start + 2 * WATER.gravity * drop);
    const speed = board.velocity.length();
    expect(speed / ideal).toBeGreaterThan(0.85);
    expect(speed / ideal).toBeLessThanOrEqual(1);
    const work = Object.values(board.work).reduce((sum, value) => sum + value, 0);
    expect(Math.abs(board.kineticEnergy() - before - work) / (board.mass * WATER.gravity * drop)).toBeLessThan(0.01);
  });

  // Gliding down a face moves the hull along the surface, not into it, so there is no water entry to refine.
  it('refines its substeps while entering the water, not while gliding down a face', () => {
    const angle = (15 * Math.PI) / 180;
    const board = new BoardBody({ payloads: deckPayload(REFERENCE_RIDER.mass, STANCE) });
    const along = new Vector3(0, -Math.sin(angle), Math.cos(angle));
    board.place(new Vector3(0, board.shape.centerOfMass.y * Math.cos(angle), 0), new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), angle), along.multiplyScalar(6));
    const face = new PlaneWater({ slopeZ: -Math.tan(angle) });
    run(board, face, 1);
    let most = 0;
    for (let i = 0; i < 60; i += 1) {
      board.step(STEP, face);
      most = Math.max(most, board.substepsTaken);
    }
    expect(most).toBe(4);
    const dropped = levelBoard(1);
    const flat = new PlaneWater();
    let entering = 0;
    for (let i = 0; i < 60; i += 1) {
      dropped.step(STEP, flat);
      entering = Math.max(entering, dropped.substepsTaken);
    }
    expect(entering).toBeGreaterThan(4);
  });

  it('drifts up to a current’s speed, handing the water the momentum it takes', () => {
    const board = levelBoard();
    const water = new PlaneWater({ flow: { x: 0.8, y: 0, z: 0 } });
    run(board, water, 1);
    const drift = board.velocity.x;
    run(board, water, 29);
    expect(board.velocity.x).toBeGreaterThan(drift);
    expect(board.velocity.x / 0.8).toBeGreaterThan(0.9);
    expect(board.velocity.x / 0.8).toBeLessThan(1.001);
    expect(water.reaction.x).toBeCloseTo(board.mass * board.velocity.x, 6);
    expect(water.reactions).toBeGreaterThan(0);
  });

  it('samples the water, then hands each patch’s reaction back once per step', () => {
    const calls: string[] = [];
    const water = new PlaneWater({ flow: { x: 0.5, y: 0, z: 0 } });
    const sampleAt = water.sampleAt.bind(water);
    const addReaction = water.addReaction.bind(water);
    water.sampleAt = (x, y, z, out) => {
      calls.push('sample');
      return sampleAt(x, y, z, out);
    };
    water.addReaction = (x, z, jx, jy, jz) => {
      calls.push('react');
      addReaction(x, z, jx, jy, jz);
    };
    const board = levelBoard();
    run(board, water, 0.5);
    calls.length = 0;
    board.step(STEP, water);
    const firstReaction = calls.indexOf('react');
    expect(firstReaction).toBeGreaterThan(0);
    expect(calls.slice(firstReaction).every((call) => call === 'react')).toBe(true);
    expect(calls.length - firstReaction).toBeLessThanOrEqual(board.shape.patches.length);
  });

  it('gives the same motion at 1/60 and 1/120 s steps, and bit-identical repeats', () => {
    const drop = (dt: number) => {
      const board = levelBoard(0.5);
      board.angularVelocity.set(0.4, 0, 0.8);
      run(board, new PlaneWater({ flow: { x: 0.3, y: 0, z: -1 } }), 2, dt);
      return board;
    };
    const coarse = drop(1 / 60);
    const fine = drop(1 / 120);
    expect(coarse.position.distanceTo(fine.position)).toBeLessThan(0.01);
    expect(coarse.orientation.angleTo(fine.orientation)).toBeLessThan((0.5 * Math.PI) / 180);
    const again = drop(1 / 60);
    expect(again.position.toArray()).toEqual(coarse.position.toArray());
    expect(again.orientation.toArray()).toEqual(coarse.orientation.toArray());
  });

  it('rests on dry ground without sinking into it', () => {
    const board = levelBoard(0.2);
    run(board, new PlaneWater({ depth: 0 }), 2);
    const lowest = board.lowestPoint();
    expect(lowest).toBeGreaterThan(-0.005);
    expect(lowest).toBeLessThan(0.005);
    expect(board.velocity.length()).toBeLessThan(1e-2);
  });

  it('feels no water beyond the domain', () => {
    const board = levelBoard(0);
    const water = new PlaneWater({ inside: () => false });
    run(board, water, 1);
    expect(board.outsideDomain).toBe(true);
    expect(board.velocity.y).toBeCloseTo(-WATER.gravity, 6);
    expect(water.reactions).toBe(0);
  });

  it('takes a detached surfer’s strike through the contact seam, conserving momentum', () => {
    const water = new PlaneWater();
    const board = levelBoard();
    run(board, water, 2);
    const surfer = new DetachedSurfer();
    surfer.start({
      center: new Vector3(0, 0.75, -0.1), orientation: new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), -Math.PI / 2),
      velocity: new Vector3(0, -3, 0), angularVelocity: new Vector3(),
    });
    const field = new SurfWaterBodyField(water);
    const momentum = () => surfer.linearMomentum().add(board.velocity.clone().multiplyScalar(board.mass));
    let contacts = 0;
    for (let i = 0; i < 30 && contacts === 0; i += 1) {
      surfer.step(STEP, field);
      const before = momentum();
      contacts = surfer.resolveBoardContact(board);
      if (contacts > 0) expect(momentum().distanceTo(before)).toBeLessThan(1e-9);
      board.step(STEP, water);
    }
    expect(contacts).toBeGreaterThan(0);
    expect(board.velocity.y).toBeLessThan(0);
  });
});

describe('broken water', () => {
  // The riding-the-wave spec: a board in broken water is carried toward the bore's speed.
  it('carries a board in a bore\'s roller', () => {
    const solver = new ShallowWaterSolver({ nx: 60, xMin: -30, dx: 1, zEdges: uniformEdges(-30, 30, 60), xBoundary: 'open' }, () => 3);
    for (let i = 0; i < solver.h.length; i += 1) {
      solver.h[i] = 3.6;
      solver.qz[i] = 3.6;
    }
    const breaking = new Float64Array(solver.h.length).fill(1);
    const water = new PhysicalSurfWater(solver, { peakPeriod: 10, breaking });
    const board = new BoardBody();
    board.place(new Vector3(0, water.surfaceAt(0, 0) + board.shape.centerOfMass.y, 0));
    for (let s = 0; s < 120; s += 1) board.step(1 / 60, water);
    expect(board.velocity.z).toBeGreaterThan(3);
  });
});

describe('fins and rails', () => {
  it('straighten a board sliding sideways into its path', () => {
    const board = new BoardBody();
    board.place(new Vector3(0, board.shape.centerOfMass.y, 0), new Quaternion(), new Vector3(2, 0, 5));
    run(board, new PlaneWater(), 1.5);
    const forward = new Vector3(0, 0, 1).applyQuaternion(board.orientation);
    const slip = Math.atan2(board.velocity.x, board.velocity.z) - Math.atan2(forward.x, forward.z);
    expect(Math.abs(slip)).toBeLessThan((5 * Math.PI) / 180);
    expect(board.work.fins).toBeLessThan(0);
  });

  it('let a finless board slide on', () => {
    const board = new BoardBody({ fins: [] });
    board.place(new Vector3(0, board.shape.centerOfMass.y, 0), new Quaternion(), new Vector3(2, 0, 5));
    run(board, new PlaneWater(), 0.5);
    const forward = new Vector3(0, 0, 1).applyQuaternion(board.orientation);
    const slip = Math.atan2(board.velocity.x, board.velocity.z) - Math.atan2(forward.x, forward.z);
    expect(Math.abs(slip)).toBeGreaterThan((5 * Math.PI) / 180);
  });
});

describe('a standing rider on the board', () => {
  it('carves the same at 1/60 and 1/120 s steps', () => {
    const carve = (step: number) => {
      const angle = (15 * Math.PI) / 180;
      const board = new BoardBody();
      const along = new Vector3(0, -Math.sin(angle), Math.cos(angle));
      board.place(new Vector3(0, board.shape.centerOfMass.y * Math.cos(angle), 0), new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), angle), along.multiplyScalar(6));
      const rider = new AttachedRider(board.shape, { phase: 'standing' });
      board.attach(rider);
      const water = new PlaneWater({ slopeZ: -Math.tan(angle) });
      for (let i = 0; i < Math.round(1 / step); i += 1) board.step(step, water);
      rider.steer = 0.75;
      for (let i = 0; i < Math.round(2 / step); i += 1) board.step(step, water);
      const forward = new Vector3(0, 0, 1).applyQuaternion(board.orientation);
      return { speed: board.velocity.length(), heading: Math.atan2(forward.x, forward.z), attached: rider.attached };
    };
    const coarse = carve(1 / 60);
    const fine = carve(1 / 120);
    expect(coarse.attached && fine.attached).toBe(true);
    expect(Math.abs(coarse.speed - fine.speed) / fine.speed).toBeLessThan(0.02);
    expect(Math.abs(coarse.heading - fine.heading)).toBeLessThan((2 * Math.PI) / 180);
  });
});

describe('the board on a solid reef (Teahupo\'o Reef, Part C)', () => {
  // A board lying along dry ground that rises toward +z at `slope`, nose up the slope, for `seconds`.
  const settle = (slope: number, bedMaterial: 'sand' | 'reef', seconds = 3) => {
    const water = new PlaneWater({ slopeZ: slope, depth: 0, bedMaterial });
    const board = new BoardBody();
    board.place(new Vector3(0, 0.12, 0), new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), -Math.atan(slope)));
    for (let t = 0; t < seconds; t += 1 / 120) board.step(1 / 120, water);
    return board;
  };

  it('slides down sand steeper than its friction, and holds on reef that grips harder: the bed pushes along its own normal', () => {
    // Between the two frictions: tan θ = 0.7, over sand's 0.6 and under reef's REEF_FRICTION.board.
    const slope = (0.6 + REEF_FRICTION.board) / 2;
    const onSand = settle(slope, 'sand');
    const onReef = settle(slope, 'reef');
    expect(onSand.velocity.z).toBeLessThan(-0.5);
    expect(Math.abs(onReef.velocity.z)).toBeLessThan(0.05);
    expect(Number.isFinite(onReef.centerOfMass.y)).toBe(true);
  });

  it('marks a strike on reef, and not a landing on sand', () => {
    const drop = (bedMaterial: 'sand' | 'reef') => {
      const water = new PlaneWater({ depth: 0, bedMaterial });
      const board = new BoardBody();
      board.place(new Vector3(0, 1.2, 0));
      for (let t = 0; t < 1; t += 1 / 120) board.step(1 / 120, water);
      return board.reefStrikeAge;
    };
    expect(drop('reef')).toBeLessThan(1);
    expect(drop('sand')).toBe(Infinity);
  });
});

// duck-two-body (2026-10-31), the two-body plan's step 1: a board under water meets it as a submerged plate.
describe('the board under water (duck-two-body)', () => {
  /** A bare board held level `depth` m under flat water, its centre of mass, then let go moving at `velocity`. */
  const under = (submerged: 'plate' | 'old', depth: number, velocity: Vector3, payloads: BoardPayload[] = []) => {
    const board = new BoardBody({ submerged, payloads });
    board.place(new Vector3(0, -depth, 0), new Quaternion(), velocity);
    return board;
  };

  it('sinks face-on under a weight as a plate does, C_D about 1.2 (the planing law gave it its 0.46 and wave damping)', () => {
    const water = new PlaneWater({ depth: 10 });
    // At the board's own centre of mass, so it sinks level (on the deck it is top-heavy under water and rolls over).
    const weight: BoardPayload[] = [{ mass: 75, point: { ...SHAPE.centerOfMass } }];
    const plate = under('plate', 1, new Vector3(), weight);
    const old = under('old', 1, new Vector3(), weight);
    for (const board of [plate, old]) run(board, water, 2.5);
    // Terminal: the net weight against ½ρ C_D A v², about 1 m/s for the reference planform (0.6 m/s before).
    const net = (plate.mass - REFERENCE_BOARD.volume * WATER.density) * WATER.gravity;
    const terminal = Math.sqrt((2 * net) / (WATER.density * 1.18 * SHAPE.planformArea));
    expect(-plate.velocity.y).toBeGreaterThan(0.8 * terminal);
    expect(-plate.velocity.y).toBeLessThan(1.25 * terminal);
    expect(-old.velocity.y).toBeLessThan(0.75 * terminal);
  });

  it('moves twice the water in heave, only when the whole board is well under', () => {
    const water = new PlaneWater({ depth: 10 });
    const push = (submerged: 'plate' | 'old', depth: number) => {
      const board = under(submerged, depth, new Vector3(0, -1.5, 0));
      board.step(STEP, water);
      return -board.velocity.y;
    };
    // Deep, the water on both its faces moves with it: a step's buoyancy and drag take less of its speed.
    expect(push('plate', 1)).toBeGreaterThan(push('old', 1) + 0.05);
    // Awash (its deck within 15 cm of the surface), the two are the same.
    expect(push('plate', 0.05)).toBeCloseTo(push('old', 0.05), 9);
  });

  it('leaves a board with its rider on it as it was (the rigid rider was calibrated on the hull law)', () => {
    const water = new PlaneWater();
    const trace = (submerged: 'plate' | 'old') => {
      const board = new BoardBody({ submerged });
      board.place(new Vector3(0, SHAPE.centerOfMass.y - 0.03, 0));
      const rider = new AttachedRider(board.shape);
      board.attach(rider);
      for (let i = 0; i < 120; i += 1) board.step(STEP, water);
      rider.duckDive = 1;
      for (let i = 0; i < 90; i += 1) board.step(STEP, water);
      return [...board.position.toArray(), ...board.velocity.toArray()];
    };
    expect(trace('plate')).toEqual(trace('old'));
  });
});
