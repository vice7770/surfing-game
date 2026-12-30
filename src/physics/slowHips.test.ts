import { describe, expect, it } from 'vitest';
import { AttachedRider, type AttachedRiderOptions } from './AttachedRider';
import { BoardBody } from './BoardBody';
import { BALANCE_DELAY, HIP_SHARE, HumanBalance, SLOW_REACH } from './humanBalance';
import { PlaneWater } from './PlaneWater';
import { RideSession, type RideInput, type RideSessionOptions } from './RideSession';

/**
 * **On a slow board the hips begin where the feet stop reaching** (`?slowHips=on`; `docs/research/stability/slow-top/README.md`): what the hips answer, how strongly, and where not: from 6 m/s through the water up, in Snap,
 * and without the switch.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const STEP = 1 / 60;
const DEG = Math.PI / 180;
/** The surfer's own switches of `address-2026-12-30-evening.txt` that shape the balance. */
const HIS: RideSessionOptions = {
  rider: 'new', feltFrame: 'deck', riderBody: 'two', stanceReach: 'keep', plantFloor: '6', flows: 'three', legTwist: 'braced', deckHollow: 'dry', fastRail: 'on', waterPicture: 'face', balanceKnees: 'off', comeUp: 'quick',
  leanIn: 'quick', slowBoard: 'square',
};
const ON: RideSessionOptions = { ...HIS, slowHips: 'on' };
const UP = { x: 0, y: 9.81, z: 0 };
const STILL = { x: 0, y: 0, z: 0 };

/** A surfer standing at `speed`, m/s, on water that falls away to one side by `slope`, deg: every number of the ride, the slowest speed, and the most of the hips' own trigger. */
function ride(options: RideSessionOptions, speed: number, slope: number, input: Partial<RideInput> = {}, frames = 90): { rows: number[][]; slowest: number; past: number; swing: number } {
  const water = new PlaneWater({ slopeX: Math.tan(slope * DEG) });
  const session = new RideSession(options);
  session.place({ x: 0, z: 0, heading: 0, speed, phase: 'standing' }, water);
  const rider: Any = session.rider;
  let [slowest, past, swing] = [Number.POSITIVE_INFINITY, 0, 0];
  const rows = Array.from({ length: frames }, () => {
    session.step(STEP, water, { paddle: false, popUp: false, steer: 0, ...input });
    const { board } = session;
    slowest = Math.min(slowest, board.velocity.length());
    past = Math.max(past, Math.abs(rider.human.state.hipPast));
    swing = Math.max(swing, Math.abs(rider.swing.angle));
    return [rider.attached ? 1 : 0, ...board.position.toArray(), ...board.orientation.toArray(), ...board.velocity.toArray(), ...board.angularVelocity.toArray(), ...rider.position.toArray(), rider.bank.angle, rider.bank.rate, rider.swing.angle];
  });
  return { rows, slowest, past, swing };
}

describe('the hips on a slow board (`?slowHips=on`)', () => {
  it('begin at the part of the feet that a slow board lets them reach, and never further out than without', () => {
    const at = (reach: number | undefined, own: number | undefined, x: number): number => {
      const balance = new HumanBalance();
      if (reach !== undefined) balance.hipReach = reach;
      if (own !== undefined) balance.hipOwn = own;
      return balance.capture({ x, y: 0.8, z: 0 }, STILL, UP, 0.13, 0.375, 0.375, 0.2, 0.2).hipPast;
    };
    // Without the switch: past 0.8 of the half-width, as ever.
    expect(at(undefined, undefined, 0.12)).toBe(0.12 - HIP_SHARE * 0.13);
    expect(at(undefined, undefined, 0.1)).toBe(0);
    // At 3 m/s the feet reach 3 cm: past 2.4 cm the hips are asked, to either side alike, and by their share.
    const reach = 3 * SLOW_REACH;
    expect(at(reach, 1, 0.02)).toBe(0);
    expect(at(reach, 1, 0.05)).toBeCloseTo(0.05 - HIP_SHARE * reach, 12);
    expect(at(reach, 1, -0.05)).toBeCloseTo(-(0.05 - HIP_SHARE * reach), 12);
    expect(at(reach, 0.5, 0.05)).toBeCloseTo(0.5 * (0.05 - HIP_SHARE * reach), 12);
    expect(at(reach, 0, 0.12)).toBe(0);
    // A reach wider than the soles is the soles.
    expect(at(1, 1, 0.12)).toBe(0.12 - HIP_SHARE * 0.13);
  });

  it('feel it as late as everything else', () => {
    const balance = new HumanBalance();
    balance.hipReach = 0.03;
    const h = 0.001;
    const run = (x: number, seconds: number): void => { for (let i = 0; i < Math.round(seconds / h); i += 1) { balance.capture({ x, y: 0.8, z: 0 }, STILL, UP, 0.13, 0.375, 0.375, 0.2, 0.2, 1, h); balance.sense(h, 0); } };
    run(0, 0.3);
    run(0.06, BALANCE_DELAY - 0.01);
    expect(balance.sensedCaptureHip).toBe(0);
    run(0.06, 0.03);
    expect(balance.sensedCaptureHip).toBeCloseTo(0.06 - HIP_SHARE * 0.03, 9);
  });

  it('push back with twice the weight for each metre, on the new rider alone and only with the one value', () => {
    const shape = new BoardBody().shape;
    const gain = (o: AttachedRiderOptions): number => { const rider: Any = new AttachedRider(shape, { phase: 'standing', ...(HIS as AttachedRiderOptions), ...o }); return rider.hipCapture / (rider.mass * 9.81); };
    expect(gain({ slowHips: 'on' })).toBeCloseTo(2, 3);
    for (const o of [{}, { slowHips: undefined }, { slowHips: 'off' as Any }]) expect(gain(o), JSON.stringify(o)).toBe(0);
  });

  it('move on a slow board on a side slope, and every number of a ride over 6 m/s and of one in Snap stays', () => {
    const on = ride(ON, 4, 6);
    const off = ride(HIS, 4, 6);
    expect(on.past).toBeGreaterThan(0);
    expect(on.rows).not.toEqual(off.rows);
    const fast = ride(HIS, 12, 6);
    expect(fast.slowest).toBeGreaterThan(6);
    expect(ride(ON, 12, 6).rows).toEqual(fast.rows);
    expect(ride(ON, 4, 6, { snap: 1 }).rows).toEqual(ride(HIS, 4, 6, { snap: 1 }).rows);
  });
});
