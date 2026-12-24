import { describe, expect, it } from 'vitest';
import { CROUCH_DEPTH } from './AttachedRider';
import { PlaneWater } from './PlaneWater';
import { stanceAt } from './predictiveBalance';
import { RideSession, type RideInput, type RideSessionOptions } from './RideSession';

/**
 * **The balance knows how low the body still is after the stand** (`?standDepth=told`; `docs/research/stability/stand-depth/README.md`).
 *
 * What is asserted: without the switch the balance plans for the legs' depth, as ever; with it, for the legs' depth and the height still missing in the rise,
 * never deeper than Compress and never less than the legs, and for the legs' alone once the surfer is up.
 */
const STEP = 1 / 60;
const TODAY: RideSessionOptions = {
  rider: 'new', feltFrame: 'deck', riderBody: 'two', stanceReach: 'keep', plantFloor: '6', flows: 'three', legTwist: 'braced', deckHollow: 'dry', frontPump: 'legs', reverseDip: 'sink-pace-compress',
  climbUnder: 'on', fastRail: 'on', bothHeld: 'deeper', waterPicture: 'face', legPace: 'feet', standRise: 'gentle', balanceKnees: 'off', comeUp: 'quick', leanIn: 'quick', slowBoard: 'square',
};
const TOLD: RideSessionOptions = { ...TODAY, standDepth: 'told' };
interface Tick { since: number; told: number; legs: number; height: number; board: number[] }

/** A pop-up at one second on a plane face, `held` from 0.2 s after the stand and the stick over from 0.5 to 1 s: every tick from the stand on. */
function stand(options: RideSessionOptions, held: Partial<RideInput> = {}): Tick[] {
  const water = new PlaneWater({ slopeZ: -0.25 });
  const session = new RideSession(options);
  session.place({ x: 0, z: 0, heading: 0, speed: 5, phase: 'prone' }, water);
  const ticks: Tick[] = [];
  let stood = -1;
  for (let n = 0; n < 240; n += 1) {
    const up = stood < 0 ? -1 : (n - stood) * STEP;
    session.step(STEP, water, { paddle: n < 60, popUp: n === 60, steer: up >= 0.5 && up < 1 ? 1 : 0, ...(up >= 0.2 ? held : {}) });
    if (session.phase !== 'standing') continue;
    if (stood < 0) stood = n + 1;
    const since = (n + 1 - stood) * STEP;
    const rider = session.rider as unknown as { toldDepth: number; yawDepth: number; legLength: number };
    const { position, orientation, velocity } = session.board;
    ticks.push({ since, told: rider.toldDepth, legs: rider.yawDepth, height: rider.legLength, board: [...position.toArray(), ...orientation.toArray(), ...velocity.toArray()] });
  }
  return ticks;
}
const later = (ticks: Tick[], since: number): Tick => ticks.find((k) => k.since >= since - 1e-9)!;

describe('the height the balance is told after the stand (`?standDepth=told`)', () => {
  it('is the legs\' own depth without the switch', () => {
    for (const held of [{}, { crouch: 1 }, { compress: 1 }]) {
      const ticks = stand(TODAY, held);
      expect(ticks.length).toBeGreaterThan(90);
      for (const k of ticks) expect(k.told).toBe(k.legs);
    }
  });

  it('is the height still missing with nothing held: 28 cm at the stand, none once the surfer is up', () => {
    const ticks = stand(TOLD);
    expect(ticks[1].told).toBeGreaterThan(0.25);
    expect(ticks[1].told).toBeLessThan(0.3);
    expect(later(ticks, 0.4).told).toBeGreaterThan(0.1);
    expect(later(ticks, 1.25).told).toBe(later(ticks, 1.25).legs);
    // It only ever comes down, and without a step in it.
    for (let n = 2; n < ticks.length; n += 1) {
      expect(ticks[n].told, `at ${ticks[n].since}`).toBeLessThan(ticks[n - 1].told + 0.005);
      expect(ticks[n - 1].told - ticks[n].told, `at ${ticks[n].since}`).toBeLessThan(0.02);
    }
  });

  it('is where the body really is: the balance\'s own height for it is the body\'s, within 4 cm through the whole rise', () => {
    for (const held of [{}, { crouch: 1 }, { compress: 1 }]) {
      const off = (ticks: Tick[]): number => Math.max(...ticks.filter((k) => k.since < 0.45).map((k) => Math.abs(stanceAt(k.told, true).height - k.height)));
      expect(off(stand(TOLD, held))).toBeLessThan(0.04);
      expect(off(stand(TODAY, held))).toBeGreaterThan(0.25);
    }
  });

  it('adds up with a held stance, never past Compress and never less than the legs', () => {
    for (const held of [{ crouch: 1 }, { compress: 1 }]) {
      const ticks = stand(TOLD, held);
      for (const k of ticks) {
        expect(k.told).toBeGreaterThanOrEqual(k.legs);
        expect(k.told).toBeLessThanOrEqual(Math.max(CROUCH_DEPTH, k.legs));
      }
      const half = later(ticks, 0.35);
      expect(half.told).toBeGreaterThan(half.legs + 0.03);
      expect(later(ticks, 1.25).told).toBe(later(ticks, 1.25).legs);
    }
  });

  it('changes nothing for the old surfer', () => {
    const [a, b] = [{}, { standDepth: 'told' } as const].map((options) => stand(options).map((k) => k.board));
    expect(b).toEqual(a);
  });
});
