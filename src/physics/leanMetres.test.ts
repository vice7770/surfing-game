import { Quaternion, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { leanMetresSwitch } from '../game/PhysicalMode';
import { AttachedRider, type AttachedRiderOptions } from './AttachedRider';
import { BoardBody } from './BoardBody';
import { PlaneWater } from './PlaneWater';
import { DEFAULT_WEIGHTS, PredictiveController } from './predictiveBalance';

const STEP = 1 / 60;
/** His address's rider options with the braced legs (`?rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&plantFloor=6&legTwist=braced`). */
const HIS: AttachedRiderOptions = { rider: 'new', feltFrame: 'deck', riderBody: 'two', stanceReach: 'keep', deepen: 'on', plantFloor: '6', legTwist: 'braced' };

/** 3.8c's flat-water drive: 8.5 m/s, settled 0.3 s, the stance from 0.2 s, the stick from 1.0 s for 1.0 s. */
function ride(options: Partial<AttachedRiderOptions>, stance: 'compress' | 'crouch' | 'none', side = 1, seconds = 3) {
  const board = new BoardBody();
  board.place(new Vector3(0, board.shape.centerOfMass.y, 0), new Quaternion(), new Vector3(0, 0, 8.5));
  const rider = new AttachedRider(board.shape, { phase: 'standing', ...HIS, ...options });
  board.attach(rider);
  const water = new PlaneWater();
  for (let i = 0; i < 18; i += 1) board.step(STEP, water);
  const frames: number[][] = [];
  const ks: number[] = [];
  const sent: number[] = [];
  const times: number[] = [];
  for (let n = 0; n < Math.round(seconds / STEP) && rider.attached; n += 1) {
    const t = n * STEP;
    Object.assign(rider, { steer: t >= 1.0 && t < 2.0 ? side : 0, ...(stance === 'none' ? {} : { [stance]: t >= 0.2 ? 1 : 0 }) });
    board.step(STEP, water);
    frames.push([...board.position.toArray(), ...board.orientation.toArray(), ...board.velocity.toArray(), ...board.angularVelocity.toArray(),
      ...rider.position.toArray(), ...rider.velocity.toArray(), rider.bank.angle, rider.bank.rate, rider.leg.rest, rider.twistBody.angle, rider.twistBody.rate,
      rider.attached ? 1 : 0]);
    ks.push(rider.metresProbe.k);
    sent.push(rider.metresProbe.sent);
    times.push(t);
  }
  return { frames, ks, sent, times, rider };
}

describe('step 3.8d: the lean asked in metres (`leanMetres`) and the dip built in (`turnDip`)', () => {
  it('reads only its four values and `turnDip=on` from the address', () => {
    expect(leanMetresSwitch('?leanMetres=moment')).toEqual({ leanMetres: 'moment' });
    expect(leanMetresSwitch('?leanMetres=Height-Stick&turnDip=on')).toEqual({ leanMetres: 'height-stick', turnDip: 'on' });
    expect(leanMetresSwitch('?leanMetres=1&turnDip=1')).toEqual({});
    expect(leanMetresSwitch('')).toEqual({});
  });

  it('is absent by default: a ride without them is the ride with them undefined, frame for frame', () => {
    const a = ride({}, 'compress');
    const b = ride({ leanMetres: undefined, turnDip: undefined }, 'compress');
    expect(a.frames.length).toBeGreaterThan(60);
    expect(b.frames).toEqual(a.frames);
    expect(a.ks.every((k) => k === 1)).toBe(true);
  });

  it('leaves standing tall as it is, frame for frame, in every arm', () => {
    const off = ride({}, 'none');
    for (const m of ['moment', 'height', 'moment-stick', 'height-stick'] as const) {
      const on = ride({ leanMetres: m, turnDip: 'on' }, 'none');
      expect(on.frames).toEqual(off.frames);
      expect(on.ks.every((k) => k === 1)).toBe(true);
    }
  });

  it('asks the deep stances for more lean while they turn, and changes their ride', () => {
    for (const stance of ['compress', 'crouch'] as const) {
      const off = ride({}, stance);
      const moment = ride({ leanMetres: 'moment' }, stance);
      const height = ride({ leanMetres: 'height' }, stance);
      expect(moment.frames).not.toEqual(off.frames);
      expect(height.frames).not.toEqual(off.frames);
      // Before the stick, nothing is asked and nothing changes (the stance from 0.2 s, the stick from 1.0 s).
      const before = off.times.findIndex((t) => t >= 0.95);
      expect(moment.frames.slice(0, before)).toEqual(off.frames.slice(0, before));
      const inTurn = (r: { ks: number[]; times: number[] }) => r.ks[r.times.findIndex((t) => t >= 1.5)];
      // On flat water the board has slowed to about 5 m/s by then, where the moment ratio is about 1 (README §1); the
      // height ratio is the leg's.
      expect(inTurn(moment)).toBeGreaterThanOrEqual(1);
      expect(inTurn(height)).toBeGreaterThan(1.4);
    }
  });

  it('`…-stick` is its plain arm while the stick is held, and takes the added lean out first after the release', () => {
    const plain = ride({ leanMetres: 'height' }, 'compress');
    const stick = ride({ leanMetres: 'height-stick' }, 'compress');
    const release = plain.times.findIndex((t) => t >= 2.0);
    expect(stick.frames.slice(0, release)).toEqual(plain.frames.slice(0, release));
    // After the release the lean sent to the balance comes down sooner (on this flat-water drive the body is already
    // going over, its ankle at its range, so the frames themselves stay the same to the fall).
    const after = stick.sent.slice(release + 6, Math.min(stick.sent.length, plain.sent.length));
    expect(after.length).toBeGreaterThan(0);
    after.forEach((v, i) => expect(v).toBeLessThan(plain.sent[release + 6 + i]));
  });

  it('`…-body` is its plain arm while the stick holds the lean, and never sends more after the release', () => {
    for (const [plainArm, bodyArm] of [['moment', 'moment-body'], ['height', 'height-body']] as const) {
      const plain = ride({ leanMetres: plainArm }, 'compress');
      const body = ride({ leanMetres: bodyArm }, 'compress');
      const release = plain.times.findIndex((t) => t >= 2.0);
      expect(body.frames.slice(0, release)).toEqual(plain.frames.slice(0, release));
      expect(body.sent[release]).toBeLessThanOrEqual(plain.sent[release]);
    }
    expect(leanMetresSwitch('?leanMetres=height-body')).toEqual({ leanMetres: 'height-body' });
  });

  it('the moment ratio is 1 standing tall and grows with the depth', () => {
    const c = new PredictiveController({ ...DEFAULT_WEIGHTS, plantFloor: 6 });
    expect(c.momentRatio(9.5, 0, 0.35)).toBeCloseTo(1, 12);
    const compress = c.momentRatio(9.5, 0.3, 0.35);
    const tuck = c.momentRatio(9.5, 0.45, 0.35);
    expect(compress).toBeGreaterThan(1.05);
    expect(compress).toBeLessThan(1.25);
    expect(tuck).toBeGreaterThan(compress);
  });

  it('the dip changes Compress only', () => {
    expect(ride({ turnDip: 'on' }, 'crouch').frames).toEqual(ride({}, 'crouch').frames);
    const off = ride({}, 'compress');
    const dip = ride({ turnDip: 'on' }, 'compress');
    expect(dip.frames).not.toEqual(off.frames);
    const before = off.times.findIndex((t) => t >= 1.0);
    expect(dip.frames.slice(0, before)).toEqual(off.frames.slice(0, before));
  });
});
