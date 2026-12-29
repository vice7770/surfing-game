import { Quaternion, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { AttachedRider, type AttachedRiderOptions } from './AttachedRider';
import { BoardBody } from './BoardBody';
import { PlaneWater } from './PlaneWater';
import { REAR_FOOT_TODAY, RearFoot } from './rearFoot';
import { RIDER_PARTS, riderPose, stanceFeet } from './riderPosture';

const STEP = 1 / 60;
const NEW: AttachedRiderOptions = { rider: 'new', feltFrame: 'deck', riderBody: 'two', stanceReach: 'keep', deepen: 'on', plantFloor: '6', flows: 'three', legTwist: 'braced' };

/** Standing on flat water at 10 m/s, settled 0.3 s, the stick to one side from 0.5 s for half a second. */
function ride(foot?: RearFoot, turn = true, seconds = 2) {
  const board = new BoardBody();
  board.place(new Vector3(0, board.shape.centerOfMass.y, 0), new Quaternion(), new Vector3(0, 0, 10));
  const rider = new AttachedRider(board.shape, { phase: 'standing', ...NEW });
  board.attach(rider);
  rider.rearFoot = foot;
  const water = new PlaneWater();
  const frames: number[][] = [];
  const press: number[] = [];
  for (let n = 0; n < Math.round(seconds / STEP) && rider.attached; n += 1) {
    const t = n * STEP - 0.3;
    Object.assign(rider, { steer: turn && t >= 0.5 && t < 1 ? 1 : 0, compress: t >= 0.2 ? 1 : 0 });
    board.step(STEP, water);
    frames.push([...board.position.toArray(), ...board.orientation.toArray(), ...board.velocity.toArray(), ...board.angularVelocity.toArray(), ...rider.position.toArray(), ...rider.velocity.toArray(), rider.bank.angle]);
    press.push(rider.contact.centreOfPressure.z + board.shape.length / 2);
  }
  return { frames, press, rider };
}

describe('the rear foot further back (a bench’s option, `RearFoot`)', () => {
  it('the posture: 0 is today’s exactly; `back` moves the rear foot alone, and the middle by half', () => {
    const { shape } = new BoardBody();
    const today = stanceFeet(shape);
    expect(today.rear + shape.length / 2).toBeCloseTo(REAR_FOOT_TODAY, 12);
    for (const phase of ['standing', 'landing', 'push', 'prone'] as const) expect(riderPose(shape, phase, 'regular', 0, 0)).toEqual(riderPose(shape, phase, 'regular'));
    for (const back of [0.08, 0.15, 0.21]) {
      const feet = stanceFeet(shape, 0, back);
      expect(feet.front).toBe(today.front);
      expect(feet.rear).toBeCloseTo(today.rear - back, 12);
      const a = riderPose(shape, 'standing', 'regular'), b = riderPose(shape, 'standing', 'regular', 0, back);
      expect(b.base.z - a.base.z).toBeCloseTo(-back / 2, 12);
      expect(b.support.zMin - a.support.zMin).toBeCloseTo(-back, 12);
      expect(b.support.zMax).toBe(a.support.zMax);
      expect(b.parts.length).toBe(RIDER_PARTS.length * 3);
    }
  });

  it('at today’s place it rides as without it, to the last digit', () => {
    expect(ride(new RearFoot(REAR_FOOT_TODAY)).frames).toEqual(ride().frames);
  });

  it('really moves the foot on a surfer who was put on the board standing, and only from its time on', () => {
    const off = ride(undefined, false), on = ride(new RearFoot(0.15, 0.8), false);
    const from = Math.round(0.8 / STEP);
    expect(on.frames.slice(0, from - 1)).toEqual(off.frames.slice(0, from - 1));
    const feet = (on.rider as unknown as { feet: { rear: number; front: number }; shape: { length: number } });
    expect(feet.feet.rear + feet.shape.length / 2).toBeCloseTo(0.15, 6);
    // Half and half, so the push goes back by about half of the 0.15 m.
    expect(off.press.at(-1)! - on.press.at(-1)!).toBeGreaterThan(0.05);
    expect(off.press.at(-1)! - on.press.at(-1)!).toBeLessThan(0.1);
  });

  it('presses only as far across as there is deck: all of the sole by the front foot, 2 cm in from the outline by the rear', () => {
    const { shape } = new BoardBody();
    const foot = new RearFoot(0.09), feet = stanceFeet(shape, 0, 0.21);
    expect(foot.reach(shape, feet, feet.front)).toBeCloseTo(0.13, 12);
    expect(foot.reach(shape, feet, feet.rear)).toBeCloseTo(0.12, 2);
    expect(foot.reach(shape, feet, feet.rear - 0.06)).toBe(foot.reach(shape, feet, feet.rear));
    expect(new RearFoot(0.22).reach(shape, stanceFeet(shape, 0, 0.08), feet.rear)).toBeCloseTo(0.13, 12);
  });
});
