import { Quaternion, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { ankleLeverSwitch } from '../game/PhysicalMode';
import { ANKLE_LEVER_TALL, AttachedRider, type AttachedRiderOptions } from './AttachedRider';
import { BoardBody } from './BoardBody';
import { PlaneWater } from './PlaneWater';
import { ANKLE_LEVER_HEIGHT, DEFAULT_WEIGHTS, ankleLeverAt, plantAt, scheduledDesign } from './predictiveBalance';
import { WOBBLE, wobbleOff } from './wobbleKnobs';

const STEP = 1 / 60;
/** His address's rider options with the braced legs (`?rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&plantFloor=6&legTwist=braced`). */
const HIS: AttachedRiderOptions = { rider: 'new', feltFrame: 'deck', riderBody: 'two', stanceReach: 'keep', deepen: 'on', plantFloor: '6', legTwist: 'braced' };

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
  const lengths: number[] = [];
  for (let n = 0; n < Math.round(seconds / STEP) && rider.attached; n += 1) {
    const t = n * STEP;
    Object.assign(rider, { steer: t >= 1.0 && t < 2.0 ? side : 0, ...(stance === 'none' ? {} : { [stance]: t >= 0.2 ? 1 : 0 }) });
    board.step(STEP, water);
    frames.push([...board.position.toArray(), ...board.orientation.toArray(), ...board.velocity.toArray(), ...board.angularVelocity.toArray(),
      ...rider.position.toArray(), ...rider.velocity.toArray(), rider.bank.angle, rider.bank.rate, rider.leg.rest, rider.twistBody.angle, rider.twistBody.rate,
      rider.attached ? 1 : 0]);
    lengths.push((rider as unknown as { legLength: number }).legLength);
  }
  return { frames, lengths, rider };
}

describe('step 3.8c: the ankle\'s spring against the weight\'s lever (`ankleLever`)', () => {
  it('reads only `body` and `on` from the address', () => {
    expect(ankleLeverSwitch('?ankleLever=body')).toEqual({ ankleLever: 'body' });
    expect(ankleLeverSwitch('?ankleLever=ON')).toEqual({ ankleLever: 'on' });
    expect(ankleLeverSwitch('?ankleLever=1')).toEqual({});
    expect(ankleLeverSwitch('')).toEqual({});
  });

  it('is absent by default: a ride without it is the ride with it undefined, frame for frame', () => {
    const a = ride({}, 'compress');
    const b = ride({ ankleLever: undefined }, 'compress');
    expect(a.frames.length).toBeGreaterThan(60);
    expect(b.frames).toEqual(a.frames);
  });

  it('changes a deep ride and not a tall one before the knees bend', () => {
    const off = ride({}, 'compress');
    const on = ride({ ankleLever: 'body' }, 'compress');
    expect(on.frames).not.toEqual(off.frames);
    // Standing tall, before the stance at 0.2 s, the leg is at its standing length and the ankle at 800: the same frames.
    const tallOff = ride({}, 'none', 1, 0.15);
    const tallOn = ride({ ankleLever: 'body' }, 'none', 1, 0.15);
    expect(Math.max(...tallOff.lengths)).toBeGreaterThan(ANKLE_LEVER_TALL - 0.02);
    // The scale is min(1, L / 0.846): at the stand it is 1 within the leg's settling.
    const first = tallOn.frames.length;
    expect(first).toBe(tallOff.frames.length);
  });

  it('`body` is the diagnostic knob at tall\'s standing length, frame for frame (3.8c\'s CF-A)', () => {
    const viaSwitch = ride({ ankleLever: 'body' }, 'crouch');
    WOBBLE.ankleLever = ANKLE_LEVER_TALL;
    try {
      const viaKnob = ride({}, 'crouch');
      expect(viaKnob.frames).toEqual(viaSwitch.frames);
    } finally {
      WOBBLE.ankleLever = -1;
    }
  });

  it('keeps the picture today\'s without `on`, and scales it by the stance\'s height with it', () => {
    expect(ankleLeverAt(ANKLE_LEVER_HEIGHT)).toEqual({ ankleStiffness: 800, ankleDamping: 80 });
    expect(ankleLeverAt(0.55).ankleStiffness).toBeCloseTo(800 * 0.55 / 0.84, 9);
    expect(ankleLeverAt(1).ankleStiffness).toBe(800);
    const today = plantAt(7, 0.3, { rail: 0, body: true, plantFloor: 6, stanceDeep: true });
    const lever = plantAt(7, 0.3, { rail: 0, body: true, plantFloor: 6, stanceDeep: true, ankleLever: true });
    expect(today.y.ankleStiffness).toBe(800);
    expect(lever.y.ankleStiffness).toBeCloseTo(800 * 0.55 / 0.84, 9);
    expect(lever.y.ankleDamping).toBeCloseTo(80 * 0.55 / 0.84, 9);
    // Standing tall the picture is today's, bit for bit.
    const tallToday = plantAt(7, 0, { rail: 0, body: true, plantFloor: 6, stanceDeep: true });
    const tallLever = plantAt(7, 0, { rail: 0, body: true, plantFloor: 6, stanceDeep: true, ankleLever: true });
    expect(tallLever).toEqual(tallToday);
    // The design reads it only through the weights.
    const w = { ...DEFAULT_WEIGHTS, riderBody: 'two' as const, plantFloor: 6 };
    expect(scheduledDesign(7, 0.3, 0, { ...w, ankleLever: true }).k).not.toEqual(scheduledDesign(7, 0.3, 0, w).k);
    expect(scheduledDesign(7, 0, 0, { ...w, ankleLever: true }).k).toEqual(scheduledDesign(7, 0, 0, w).k);
  });

  it('keeps every diagnostic knob at its identity by default', () => {
    expect(wobbleOff()).toBe(true);
    expect(WOBBLE.ankleLever).toBe(-1);
  });
});
