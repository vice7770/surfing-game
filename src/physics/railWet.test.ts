import '../../scripts/stability-location';
import { createHash } from 'node:crypto';
import { Quaternion, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { railWetSwitches, surfZoneConfigFor } from '../game/PhysicalMode';
import { physicalSettingsFor } from '../game/SurfConditions';
import { BoardBody } from './BoardBody';
import { railWetShare } from './hullForces';
import { PlaneWater } from './PlaneWater';
import { PLANT_SPEEDS, PLANT_SPEEDS_WET, RAIL_PLANT, RAIL_PLANT_WET, plantAt, railPull } from './predictiveBalance';
import { RideSession } from './RideSession';

/**
 * **Step 3.8m: the tilted board's grip** (`?railWet=on`, `?railPlant=wet`; `docs/research/stability/rail-wet/README.md`).
 * What is asserted is the switch, not the finding: the share by roll is the advisor's table; the switch is read only at
 * its value; it acts only while a rider stands and only on a moving board; with it off the ride is the board it was; the
 * re-measured plant is read only under its own switch.
 */
const ADDRESS = '?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&cueLater=on&plantFloor=6&flows=three&legTwist=braced';
const KEYS = ['rider', 'feltFrame', 'riderBody', 'stanceReach', 'deepen', 'cueLater', 'plantFloor', 'flows', 'legTwist', 'deckHollow', 'railWet', 'railPlant'];
type Any = any;
const DEG = Math.PI / 180;

function options(extra = ''): Record<string, unknown> {
  (globalThis as Any).location = { search: ADDRESS + extra };
  const settings = physicalSettingsFor('canyon', { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' });
  const config = surfZoneConfigFor(settings, 1, true) as Any;
  const out: Record<string, unknown> = {};
  for (const key of KEYS) if (config[key] !== undefined) out[key] = config[key];
  (globalThis as Any).location = { search: '' };
  return out;
}

/** His address on flat water from 8 m/s: standing (Compress from 0.2 s, a steer of +0.8 from 0.5 s) or prone, paddling. */
function ride(extra: string, phase: 'standing' | 'prone', frames = 90): string {
  const water = new PlaneWater({ depth: 3 });
  const session = new RideSession(options(extra) as Any);
  session.place({ x: 0, z: 0, heading: 0, speed: phase === 'standing' ? 8 : 1.5, phase }, water);
  const board = session.board;
  const rider = session.rider as Any;
  const hash = createHash('sha256');
  for (let n = 0; n < frames; n += 1) {
    const t = n / 60;
    session.step(1 / 60, water, phase === 'standing'
      ? { paddle: false, popUp: false, steer: t >= 0.5 ? 0.8 : 0, compress: t >= 0.2 ? 1 : 0 }
      : { paddle: true, popUp: false, steer: t >= 0.5 ? 0.8 : 0 });
    if (!rider.attached) break;
    for (const v of [board.position, board.velocity, board.angularVelocity, rider.position, rider.velocity]) hash.update(`${v.x},${v.y},${v.z};`);
    const q = board.orientation;
    hash.update(`${q.x},${q.y},${q.z},${q.w};`);
  }
  return hash.digest('hex');
}

/** A riderless board rolled 25° on flat water at `speed` (m/s), stepped `frames` frames; its digest and its largest wetting lift (m) over the last second. */
function riderless(railWet: boolean, speed: number, frames = 30): { digest: string; lift: number } {
  const water = new PlaneWater({ depth: 3 });
  const board = new BoardBody({ payloads: [{ mass: 73, point: { x: 0, y: 0.915, z: -0.3 } }], ...(railWet ? { railWet: 'on' as const } : {}) });
  board.orientation.copy(new Quaternion().setFromAxisAngle(new Vector3(0, 0, 1), 25 * DEG));
  board.centerOfMass.set(0, water.surfaceAt(0, 0) + 0.8, 0);
  board.velocity.set(0, 0, speed);
  (board as Any).syncPosition();
  const hash = createHash('sha256');
  let lift = 0;
  for (let n = 0; n < frames; n += 1) {
    board.step(1 / 60, water);
    for (const v of [board.position, board.velocity, board.angularVelocity]) hash.update(`${v.x},${v.y},${v.z};`);
    if (n >= frames - 60) lift = Math.max(lift, ...(board as Any).wetLift);
  }
  return { digest: hash.digest('hex'), lift };
}

describe('3.8m railWet: the rolled bottom\'s spray root, sized by roll', () => {
  it("the share is the advisor's r = 1 − 1/(1 + η_max), η_max linear between Zhao & Faltinsen's rows, 0 by 60°", () => {
    const r = (eta: number) => 1 - 1 / (1 + eta);
    expect(railWetShare(0)).toBeCloseTo(r(Math.PI / 2 - 1), 12);
    expect(railWetShare(10 * DEG)).toBeCloseTo(r(0.5556), 12);
    expect(railWetShare(-20 * DEG)).toBeCloseTo(r(0.5087), 12);
    expect(railWetShare(30 * DEG)).toBeCloseTo(r(0.4243), 12);
    expect(railWetShare(40 * DEG)).toBeCloseTo(r(0.2866), 12);
    expect(railWetShare(25 * DEG)).toBeCloseTo(r((0.5087 + 0.4243) / 2), 12);
    expect(railWetShare(50 * DEG)).toBeCloseTo(r(0.2866 / 2), 12);
    expect(railWetShare(60 * DEG)).toBe(0);
    expect(railWetShare(75 * DEG)).toBe(0);
    for (const [deg, want] of [[10, 0.36], [20, 0.34], [30, 0.30], [40, 0.22]] as const) expect(railWetShare(deg * DEG)).toBeCloseTo(want, 2);
  });

  it('the switches are read only at their values', () => {
    expect(railWetSwitches('?railWet=on&railPlant=wet')).toEqual({ railWet: 'on', railPlant: 'wet' });
    expect(railWetSwitches('?railWet=ON&railPlant=Wet')).toEqual({ railWet: 'on', railPlant: 'wet' });
    expect(railWetSwitches('?railWet=1&railPlant=on')).toEqual({});
    expect(railWetSwitches('')).toEqual({});
    expect(options('&railWet=on&railPlant=wet')).toMatchObject({ railWet: 'on', railPlant: 'wet' });
    expect(options()).not.toHaveProperty('railWet');
    expect(options()).not.toHaveProperty('railPlant');
  });

  it('acts while he stands and turns; never while he lies and paddles', () => {
    const off = ride('', 'standing');
    expect(ride('&railWet=on', 'standing')).not.toBe(off);
    expect(ride('&railWet=off', 'standing')).toBe(off);
    expect(ride('&railWet=on', 'prone', 120)).toBe(ride('', 'prone', 120));
  });

  it("never on a riderless board (the game's); on the probes' riderless board, it fades to nothing as the board comes to rest", () => {
    expect(riderless(true, 6).digest).toBe(riderless(false, 6).digest);
    BoardBody.railWetRiderless = true;
    try {
      expect(riderless(true, 6).digest).not.toBe(riderless(false, 6).digest);
      expect(riderless(true, 6, 60).lift).toBeGreaterThan(0.01);
      // Floating, settled for 4 s from rest: the planing share F_d²/(1 + F_d²) has gone to (nearly) zero.
      expect(riderless(true, 0, 240).lift).toBeLessThan(2e-4);
    } finally {
      BoardBody.railWetRiderless = false;
    }
  });

  it('the re-measured plant is read only under railPlant=wet', () => {
    for (const [v, rail] of [[6, 0], [7, 30 * DEG], [9, 20 * DEG]] as const) {
      expect(plantAt(v, 0.3, { rail, body: true, plantFloor: 6, stanceDeep: true })).toEqual(plantAt(v, 0.3, { rail, body: true, plantFloor: 6, stanceDeep: true, railPlant: undefined }));
    }
    expect(railPull(7, 30 * DEG)).toBe(railPull(7, 30 * DEG, RAIL_PLANT));
    expect(railPull(7, 30 * DEG, RAIL_PLANT_WET)).toBe(RAIL_PLANT_WET['7|30'].pull);
    // The wet tables carry every row and cell the shipped ones do.
    expect(Object.keys(PLANT_SPEEDS_WET).sort()).toEqual(Object.keys(PLANT_SPEEDS).sort());
    expect(Object.keys(RAIL_PLANT_WET).sort()).toEqual(Object.keys(RAIL_PLANT).sort());
    expect(plantAt(7, 0.3, { rail: 30 * DEG, railPlant: 'wet' })).not.toEqual(plantAt(7, 0.3, { rail: 30 * DEG }));
  });
});
