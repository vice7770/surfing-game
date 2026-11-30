import { Quaternion, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { legTwistSwitch } from '../game/PhysicalMode';
import { AttachedRider, type AttachedRiderOptions } from './AttachedRider';
import { BoardBody } from './BoardBody';
import { PlaneWater } from './PlaneWater';
import { kneeStrength } from './standingBody';
import { WOBBLE, wobbleOff } from './wobbleKnobs';

const STEP = 1 / 60;
/** His address's rider options (`?rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&plantFloor=6`). */
const HIS: AttachedRiderOptions = { rider: 'new', feltFrame: 'deck', riderBody: 'two', stanceReach: 'keep', deepen: 'on', plantFloor: '6' };

/**
 * Standing on flat water at 8.5 m/s, settled 0.3 s, then the stance from 0.2 s and the stick from 1.0 s for 1.0 s (the
 * bench's drive). Each frame: the board's pose and motion, the body's centre, velocity, bank, leg, twist and attached.
 */
function ride(options: Partial<AttachedRiderOptions>, stance: 'compress' | 'crouch' | 'none', side = 1, seconds = 3) {
  const board = new BoardBody();
  board.place(new Vector3(0, board.shape.centerOfMass.y, 0), new Quaternion(), new Vector3(0, 0, 8.5));
  const rider = new AttachedRider(board.shape, { phase: 'standing', ...HIS, ...options });
  board.attach(rider);
  const water = new PlaneWater();
  for (let i = 0; i < 18; i += 1) board.step(STEP, water);
  const frames: number[][] = [];
  const chain: number[] = [];
  for (let n = 0; n < Math.round(seconds / STEP) && rider.attached; n += 1) {
    const t = n * STEP;
    Object.assign(rider, { steer: t >= 1.0 && t < 2.0 ? side : 0, ...(stance === 'none' ? {} : { [stance]: t >= 0.2 ? 1 : 0 }) });
    board.step(STEP, water);
    frames.push([...board.position.toArray(), ...board.orientation.toArray(), ...board.velocity.toArray(), ...board.angularVelocity.toArray(),
      ...rider.position.toArray(), ...rider.velocity.toArray(), rider.bank.angle, rider.bank.rate, rider.leg.rest, rider.twistBody.angle, rider.twistBody.rate,
      rider.attached ? 1 : 0]);
    chain.push(rider.chainTwist);
  }
  return { frames, chain, rider };
}

describe('step 3.8a: the planted legs resist the hips\' twist (`legTwist: chain`)', () => {
  it('reads only `chain` from the address', () => {
    expect(legTwistSwitch('?legTwist=chain')).toEqual({ legTwist: 'chain' });
    expect(legTwistSwitch('?legTwist=CHAIN')).toEqual({ legTwist: 'chain' });
    expect(legTwistSwitch('?legTwist=braced')).toEqual({ legTwist: 'braced' });
    expect(legTwistSwitch('?legTwist=on')).toEqual({});
    expect(legTwistSwitch('')).toEqual({});
  });

  it('is absent by default: a ride without it is the ride with it undefined, frame for frame', () => {
    const a = ride({}, 'compress');
    const b = ride({ legTwist: undefined }, 'compress');
    expect(a.frames.length).toBeGreaterThan(60);
    expect(b.frames).toEqual(a.frames);
    expect(a.chain.every((c) => c === 0)).toBe(true);
  });

  it('adds the ankles\' impedance through (0.085 / D)², growing as the legs bend, and changes the ride', () => {
    const off = ride({}, 'crouch');
    const on = ride({ legTwist: 'chain' }, 'crouch');
    expect(on.frames).not.toEqual(off.frames);
    // Standing tall before the stance (tS < 0.2 s) the leg is about 0.705 m from hip to ankle (the knees' 3.0 body
    // weights), so 800 × (0.085 / 0.705)² ≈ 11.6 N·m/rad; in the tuck (0.255 m) about 89.
    expect(kneeStrength(0.705) / (73 * 9.81)).toBeCloseTo(3.0, 1);
    expect(on.chain[3]).toBeGreaterThan(9);
    expect(on.chain[3]).toBeLessThan(14);
    const deep = Math.max(...on.chain.slice(0, 120));
    expect(deep).toBeGreaterThan(70);
    expect(deep).toBeLessThan(110);
  });

  it('keeps every diagnostic knob at its identity by default', () => {
    expect(wobbleOff()).toBe(true);
    expect(WOBBLE.depthCap).toBe(-1);
    expect(WOBBLE.kneeAt).toBe(-1);
    expect(WOBBLE.travelTo).toBe(-1);
    expect(WOBBLE.twistDamp).toBe(1);
    expect(WOBBLE.ankleDamp).toBe(1);
  });
});
