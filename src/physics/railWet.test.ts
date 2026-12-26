import '../../scripts/stability-location';
import { readFileSync } from 'node:fs';
import { Quaternion, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { surfZoneConfigFor } from '../game/PhysicalMode';
import { physicalSettingsFor } from '../game/SurfConditions';
import { SurfZoneRunner } from '../wave/SurfZoneRunner';
import type { SurfZoneConfig } from '../wave/SurfZoneSimulation';
import { BoardBody } from './BoardBody';
import { railWetShare } from './hullForces';
import { PlaneWater } from './PlaneWater';
import { RideSession, type RideInput, type RideSessionOptions } from './RideSession';

/**
 * **Water climbs the tilted board** (`?railWet=on`; `docs/research/stability/wet-rail/README.md`, and step 3.8m's `docs/research/stability/rail-wet/README.md` on
 * `claude/rail-wet`, where the board's half was built). What is asserted is the switch and not what it is good for: the share by the board's tilt is the advisor's
 * table; the ride of a standing surfer changes with it; a paddling surfer's, a board without one and a board a surfer fell off keep every number.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const DEG = Math.PI / 180;
const STEP = 1 / 60;
/** The address the round rides, and the surfer's own switches out of it as the game's config carries them. */
const ADDRESS = readFileSync(new URL('../../docs/research/stability/wet-rail/address.txt', import.meta.url), 'utf8').trim();
const HIS = [
  'rider', 'feltFrame', 'riderBody', 'stanceReach', 'cueLater', 'plantFloor', 'flows', 'legTwist', 'deckHollow', 'frontPump', 'reverseDip', 'climbUnder', 'fastRail', 'bothHeld',
  'waterPicture', 'legPace', 'standRise', 'balanceKnees', 'comeUp', 'leanIn', 'railWet',
];

function options(extra = ''): RideSessionOptions {
  (globalThis as Any).location = { search: ADDRESS + extra };
  try {
    const settings = physicalSettingsFor('canyon', { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' });
    const config = surfZoneConfigFor(settings, 1, true) as Any;
    return Object.fromEntries(HIS.filter((key) => config[key] !== undefined).map((key) => [key, config[key]])) as RideSessionOptions;
  } finally {
    (globalThis as Any).location = { search: '' };
  }
}

const state = (session: RideSession): number[] => {
  const { board, rider } = session;
  return [
    ...board.position.toArray(), ...board.orientation.toArray(), ...board.velocity.toArray(), ...board.angularVelocity.toArray(),
    ...rider.position.toArray(), ...rider.velocity.toArray(), rider.bank.angle, rider.bank.rate,
  ];
};
/** On flat water: a surfer standing on a board at 8 m/s who holds Compress from 0.2 s and the stick from 0.5 s, or one who lies on it, paddles and steers. */
function ride(extra: string, phase: 'standing' | 'prone', frames: number, input: (n: number) => Partial<RideInput> = () => ({}), at?: (session: RideSession, n: number) => void): number[][] {
  const water = new PlaneWater({ depth: 3 });
  const session = new RideSession(options(extra));
  session.place({ x: 0, z: 0, heading: 0, speed: phase === 'standing' ? 8 : 1.5, phase }, water);
  return Array.from({ length: frames }, (_, n) => {
    at?.(session, n);
    session.step(STEP, water, {
      paddle: phase === 'prone', popUp: false, steer: n >= 30 ? 0.8 : 0, ...(phase === 'standing' && n >= 12 ? { compress: 1 } : {}), ...input(n),
    });
    return [session.rider.attached ? 1 : 0, ...state(session)];
  });
}

/** A board that carries its load without a surfer, rolled 25° on flat water at `speed`, m/s: every number of its way, and how far its bottom's wetting was lifted in the last second, m. */
function alone(railWet: boolean, speed: number, frames = 30): { rows: number[][]; lift: number } {
  const water = new PlaneWater({ depth: 3 });
  const board = new BoardBody({ payloads: [{ mass: 73, point: { x: 0, y: 0.915, z: -0.3 } }], ...(railWet ? { railWet: 'on' as const } : {}) });
  board.orientation.copy(new Quaternion().setFromAxisAngle(new Vector3(0, 0, 1), 25 * DEG));
  board.centerOfMass.set(0, water.surfaceAt(0, 0) + 0.8, 0);
  board.velocity.set(0, 0, speed);
  (board as Any).syncPosition();
  let lift = 0;
  const rows = Array.from({ length: frames }, (_, n) => {
    board.step(STEP, water);
    if (n >= frames - 60) lift = Math.max(lift, ...(board as Any).wetLift);
    return [...board.position.toArray(), ...board.velocity.toArray(), ...board.angularVelocity.toArray(), ...board.orientation.toArray()];
  });
  return { rows, lift };
}

describe('water climbs the tilted board (`?railWet=on`)', () => {
  it("lifts by the advisor's share: r = 1 − 1/(1 + η_max), η_max linear between Zhao & Faltinsen's rows, 0 by 60°", () => {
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
  });

  it('changes the ride of a standing surfer, and only with `on`', () => {
    const off = ride('', 'standing', 90);
    const on = ride('&railWet=on', 'standing', 90);
    expect(on.at(-1)).not.toEqual(off.at(-1));
    // Level on the board and not steering yet, the bottom has next to nothing to climb: what the switch does begins with the turn.
    const apart = (n: number) => Math.hypot(...[1, 2, 3].map((i) => on[n][i] - off[n][i]));
    expect(apart(29)).toBeLessThan(0.002);
    expect(apart(89)).toBeGreaterThan(0.02);
    for (const value of ['off', 'wet', 'ON', '1']) expect(ride(`&railWet=${value}`, 'standing', 90), value).toEqual(off);
  });

  it('keeps every number of a surfer who lies on the board and paddles', () => {
    expect(ride('&railWet=on', 'prone', 180)).toEqual(ride('', 'prone', 180));
  });

  it('keeps every number of a board without a surfer', () => {
    expect(alone(true, 6).rows).toEqual(alone(false, 6).rows);
  });

  it('is over as a surfer falls off: from then on the board goes on as one without the switch', () => {
    // Standing at walking pace the surfer falls. The second ride has the switch taken off its board on the first step after it.
    const input = (n: number): Partial<RideInput> => ({ steer: n >= 30 ? 1 : 0 });
    let fell = -1;
    const slow = (session: RideSession, n: number) => { if (n === 0) session.board.velocity.setLength(2.5); if (fell < 0 && !session.rider.attached) fell = n; };
    const rows = ride('&railWet=on', 'standing', 480, input, slow);
    expect(fell).toBeGreaterThan(0);
    expect(fell).toBeLessThan(420);
    const taken = ride('&railWet=on', 'standing', 480, input, (session, n) => { slow(session, n); if (n === fell) (session.board as Any).railWet = false; });
    expect(taken).toEqual(rows);
  });

  it("acts on the probes' board without a surfer when they ask, and fades to nothing as that comes to rest", () => {
    BoardBody.railWetRiderless = true;
    try {
      expect(alone(true, 6).rows).not.toEqual(alone(false, 6).rows);
      expect(alone(true, 6, 60).lift).toBeGreaterThan(0.01);
      expect(alone(true, 0, 240).lift).toBeLessThan(2e-4);
    } finally {
      BoardBody.railWetRiderless = false;
    }
  });

  it("reaches the game's own board through the runner, and the stability report's", () => {
    const sea: SurfZoneConfig = {
      spot: 'canyon', seed: 3, significantHeight: 1.4, peakPeriod: 9, directionDegrees: 20, spreading: 24, tide: 0,
      componentCount: 12, alongShore: 40, dx: 1, fineSpacing: 1, coarseSpacing: 4, spinUpPeriods: 1,
    };
    const wet = (config: SurfZoneConfig) => (new SurfZoneRunner(config, { rider: true }, 'warm').session!.board as Any).railWet;
    expect(wet({ ...sea, railWet: 'on' })).toBe(true);
    expect(wet(sea)).toBe(false);
    // The report's rides on the Canyon hand their surfers the switches in RIDER_KEYS; one left out of it would ride without a word.
    const script = readFileSync(new URL('../../scripts/stability-ride.ts', import.meta.url), 'utf8');
    const keys = script.slice(script.indexOf('const RIDER_KEYS = ['));
    expect(keys.slice(0, keys.indexOf('] as const'))).toMatch(/'railWet'/);
  });
});
