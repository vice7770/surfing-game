import { Quaternion, Vector3 } from 'three';
import { afterEach, describe, expect, it } from 'vitest';
import { AttachedRider, type AttachedRiderOptions } from './AttachedRider';
import { BoardBody } from './BoardBody';
import { PlaneWater } from './PlaneWater';
import { WOBBLE, wobbleOff } from './wobbleKnobs';

const STEP = 1 / 60;
/** His address's rider options with the braced legs (`?rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&plantFloor=6&legTwist=braced`). */
const HIS: AttachedRiderOptions = { rider: 'new', feltFrame: 'deck', riderBody: 'two', stanceReach: 'keep', deepen: 'on', plantFloor: '6', legTwist: 'braced' };

/**
 * Standing on flat water at 8.5 m/s, settled 0.3 s, then Compress from 0.2 s and the full stick from 1.0 s for 2.0 s
 * (the long bench's drive). Each frame: the board's pose and motion, the body's centre, velocity and bank, attached, and
 * the water's force on the standing body (`waterForce`, N).
 */
function ride(seconds = 3.5) {
  const board = new BoardBody();
  board.place(new Vector3(0, board.shape.centerOfMass.y, 0), new Quaternion(), new Vector3(0, 0, 8.5));
  const rider = new AttachedRider(board.shape, { phase: 'standing', ...HIS });
  board.attach(rider);
  const water = new PlaneWater();
  for (let i = 0; i < 18; i += 1) board.step(STEP, water);
  const frames: number[][] = [];
  const wet: number[] = [];
  for (let n = 0; n < Math.round(seconds / STEP) && rider.attached; n += 1) {
    const t = n * STEP;
    Object.assign(rider, { steer: t >= 1.0 && t < 3.0 ? 1 : 0, compress: t >= 0.2 ? 1 : 0 });
    board.step(STEP, water);
    frames.push([...board.position.toArray(), ...board.orientation.toArray(), ...board.velocity.toArray(), ...board.angularVelocity.toArray(),
      ...rider.position.toArray(), ...rider.velocity.toArray(), rider.bank.angle, rider.attached ? 1 : 0]);
    wet.push((rider as unknown as { waterForce: Vector3 }).waterForce.length());
  }
  return { frames, wet };
}

describe('step 3.8h: the `bodyWater` diagnostic knob (probes only)', () => {
  afterEach(() => {
    WOBBLE.bodyWater = 1;
  });

  it('is at its identity by default', () => {
    expect(WOBBLE.bodyWater).toBe(1);
    expect(wobbleOff()).toBe(true);
  });

  it('at 0 leaves the standing body dry, and the ride is today\'s until the body first meets the water', () => {
    const today = ride();
    const first = today.wet.findIndex((f) => f > 0);
    // The long Compress turn on flat water leans the low body into the water: the knob has something to remove.
    expect(first).toBeGreaterThan(30);
    WOBBLE.bodyWater = 0;
    expect(wobbleOff()).toBe(false);
    const dry = ride();
    expect(dry.wet.every((f) => f === 0)).toBe(true);
    // Frame for frame the same until the step in which today's body first got wet.
    expect(dry.frames.slice(0, first)).toEqual(today.frames.slice(0, first));
    expect(dry.frames).not.toEqual(today.frames);
  });

  it('any value but 0 is the identity, frame for frame', () => {
    const today = ride(2);
    WOBBLE.bodyWater = 0.5;
    expect(wobbleOff()).toBe(true);
    expect(ride(2).frames).toEqual(today.frames);
  });
});
