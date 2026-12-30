import { describe, expect, it } from 'vitest';
import { letGoSwitch } from '../game/PhysicalMode';
import { PlaneWater } from './PlaneWater';
import { RideSession, type RideInput, type RideSessionOptions } from './RideSession';
import { StickHome } from './stickHome';

/** The surfer's own switches of the owner's address, as `quickHands.test.ts` has them. */
const HIS: RideSessionOptions = {
  rider: 'new', feltFrame: 'deck', riderBody: 'two', stanceReach: 'keep', plantFloor: '6', flows: 'three', legTwist: 'braced', deckHollow: 'dry', frontPump: 'legs', reverseDip: 'sink-pace-compress',
  climbUnder: 'on', fastRail: 'on', bothHeld: 'deeper', waterPicture: 'face', legPace: 'feet', standRise: 'path', balanceKnees: 'off', comeUp: 'quick', leanIn: 'quick', slowBoard: 'square',
};
const LETS: RideSessionOptions = { ...HIS, letGo: 'up' }, STEP = 1 / 60, DEG = 180 / Math.PI;
type Hands = (t: number) => Partial<RideInput>;
const smooth = (t: number, over: number): number => { const x = Math.max(0, Math.min(1, t / over)); return x ** 3 * (10 - 15 * x + 6 * x * x); };
/** The stick out at 0.4 s and on its way back at 1.4 s, home after `over` s. */
const home = (over: number, more: Partial<RideInput> = {}): Hands => (t) => ({ steer: -(smooth(t - 0.4, 0.1) - smooth(t - 1.4, over)), ...more });
function ride(options: RideSessionOptions, hands: Hands, frames = 170) {
  const water = new PlaneWater({ slopeX: -Math.tan(6 / DEG), slopeZ: 0 }), session = new RideSession(options);
  const rider = session.rider as unknown as { attached: boolean; bank: { angle: number }; askedPace: number; quickLeast: number };
  session.place({ x: 0, z: 0, heading: 0, speed: 11, phase: 'standing' }, water);
  return Array.from({ length: frames }, (_, i) => {
    session.step(STEP, water, { paddle: false, popUp: false, steer: 0, ...hands(i * STEP) });
    const { x, y, z } = session.board.position, q = session.board.orientation;
    return { t: i * STEP, lean: Math.abs(rider.bank.angle) * DEG, up: rider.attached, pace: rider.askedPace, row: [x, y, z, q.x, q.y, q.z, q.w, rider.bank.angle, rider.attached ? 1 : 0] };
  });
}
/** Seconds from the let-go until the body leans 12 degrees or less. */
const upright = (rows: ReturnType<typeof ride>): number => (rows.find((r) => r.t > 1.4 && r.up && r.lean <= 12)?.t ?? Infinity) - 1.4;

describe('`letGo: up`', () => {
  it('brings the surfer up sooner once the stick alone is let go, in every stance held', () => {
    for (const more of [{}, { crouch: 1 }, { compress: 1 }]) {
      const today = ride(HIS, home(0.1, more)), lets = ride(LETS, home(0.1, more));
      expect(Math.max(...today.filter((r) => r.t < 1.4).map((r) => r.lean)), JSON.stringify(more)).toBeGreaterThan(20);
      expect(upright(lets), JSON.stringify(more)).toBeLessThan(upright(today) - 0.1);
    }
  });
  it('keeps every number of a ride whose stick is eased home, thrown over, held, or never touched, and of a Snap', () => {
    const thrown: Hands = (t) => ({ steer: -smooth(t - 0.4, 0.1) + 2 * smooth(t - 1.4, 0.1) }), eased: Hands = (t) => ({ steer: -(smooth(t - 0.4, 0.1) - 0.5 * smooth(t - 1.4, 0.3)) });
    const stays: Hands[] = [home(0.6), home(0.6, { crouch: 1 }), thrown, eased, home(9), () => ({}), home(0.1, { snap: 1 })];
    stays.forEach((hands, i) => expect(ride(LETS, hands).map((r) => r.row), `${i}`).toEqual(ride(HIS, hands).map((r) => r.row)));
  });
  it('gives the pace of the lean back once the surfer is upright or the stick goes out again', () => {
    const lets = ride(LETS, home(0.1)), at = lets.findIndex((r) => r.t > 1.4 && r.lean <= 12);
    expect(lets.some((r) => r.pace > 1)).toBe(true);
    expect(lets.slice(at + 1).every((r) => r.pace === 1)).toBe(true);
    const again = ride(LETS, (t) => ({ steer: t < 1.65 ? home(0.1)(t).steer! : -smooth(t - 1.65, 0.1) }));
    expect(again.filter((r) => r.t > 1.7).every((r) => r.pace === 1)).toBe(true);
  });
  it('is nothing without the quick way up of `comeUp`, or without a planned balance', () => {
    for (const than of [{ comeUp: undefined }, { waterPicture: undefined }]) expect(ride({ ...LETS, ...than }, home(0.1)).map((r) => r.row)).toEqual(ride({ ...HIS, ...than }, home(0.1)).map((r) => r.row));
  });
  it('is on for its own word alone', () => {
    expect(letGoSwitch('?comeUp=quick&letGo=up')).toEqual({ letGo: 'up' });
    for (const search of ['', '?letGo', '?letGo=', '?letGo=on', '?letGo=Up', '?comeUp=quick']) expect(letGoSwitch(search), search).toEqual({});
  });
});

describe('StickHome', () => {
  /** The steps on which the surfer comes up, for a stick `out` for half a second that then goes the way of `back`. */
  const comes = (back: (t: number) => number, lean = 0.5, dt = STEP): number => { const it = new StickHome(); let n = 0; for (let t = -0.5; t < 0.5; t += dt) if (it.step(dt, t < 0 ? 1 : back(t), lean, true)) n += 1; return n; };
  it('takes a spring, a key and a quick thumb as let go, and a slow one as eased, at 60 steps a second and at 30', () => {
    for (const dt of [STEP, 2 * STEP]) {
      for (const over of [0.03, 0.1, 0.2]) expect(comes((t) => 1 - smooth(t, over), 0.5, dt), `${over} ${dt}`).toBeGreaterThan(0);
      expect(comes((t) => Math.max(0, 1 - t / 0.2), 0.5, dt), `key ${dt}`).toBeGreaterThan(0);
      for (const over of [0.6, 1]) expect(comes((t) => 1 - smooth(t, over), 0.5, dt), `${over} ${dt}`).toBe(0);
    }
  });
  it('needs a lean to come out of, and a surfer who stands', () => {
    expect(comes(() => 0, 0.3)).toBe(0);
    const it = new StickHome();
    it.step(STEP, 1, 0.6, true);
    expect(Array.from({ length: 5 }, () => it.step(STEP, 0, 0.6, true)).pop()).toBe(true);
    expect(it.step(STEP, 0, 0.6, false)).toBe(false);
    expect(Array.from({ length: 5 }, () => it.step(STEP, 0, 0.6, true)).some(Boolean)).toBe(false);
  });
});
