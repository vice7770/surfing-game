import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { SurfZoneRunner, type RideRequest } from '../wave/SurfZoneRunner';
import type { SurfZoneConfig } from '../wave/SurfZoneSimulation';
import { PlaneWater } from './PlaneWater';
import { DEFAULT_WEIGHTS, type DesignWeights } from './predictiveBalance';
import { HAND_QUICK, HAND_SLOW, HandPace, LATE_FALL, QUICK_COST, QUICK_FADES, QUICK_FOR, QUICK_LEAN, QUICK_SPEED, QuickHands, type HandsNow } from './quickHands';
import { RideSession, type RideInput, type RideSessionOptions } from './RideSession';
import { WaterPictureController, plannedLeanLimit } from './waterPicture';

/** **A quick hand gets a quick turn** (`?quickHands=off|on|late`; `docs/research/stability/real-turns/README.md`): how quick a hand is, what it asks for and for how long, and that a slow one changes no digit of a ride. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const STEP = 1 / 60;
const DEG = Math.PI / 180;
/** A thumb goes gently from one place to the other in `time` s (least jerk), begun `phase` of a tick early. */
const thumb = (time: number, from = 0, to = 1, phase = 0) => (t: number): number => { const x = Math.max(0, Math.min(1, (t + phase * STEP) / time)); return from + (to - from) * x ** 3 * (10 - 15 * x + 6 * x * x); };
/** The quickest a hand reads, the axis seen anew on every `every`th tick. */
function quickest(axis: (t: number) => number, every = 1): number {
  const hand = new HandPace(-1);
  let most = 0;
  // Where the axis stands at the start is no move.
  for (let i = 0; i < 90; i += 1) { const pace = Math.abs(hand.read(axis((Math.floor(i / every) * every - 20) * STEP))); if (i > 8) most = Math.max(most, pace); }
  return most;
}

describe('how quick a hand is', () => {
  it('goes by the time it takes: nothing at 0.30 s, all of it at 0.15 s, at 60 pictures a second and at 30', () => {
    for (const phase of [0, 0.25, 0.5, 0.75]) {
      expect(quickest(thumb(0.3, 0, 1, phase)), `slow ${phase}`).toBeLessThan(HAND_SLOW);
      expect(quickest(thumb(0.3, 0, 1, phase), 2), `slow at 30 ${phase}`).toBeLessThan(HAND_SLOW);
      expect(quickest(thumb(0.15, 0, 1, phase)), `quick ${phase}`).toBeGreaterThan(HAND_QUICK * 0.995);
      expect(quickest(thumb(0.1, 0, 1, phase), 2), `quick at 30 ${phase}`).toBeGreaterThan(HAND_QUICK);
    }
    // Between the two it grows evenly.
    const share = (time: number): number => (quickest(thumb(time)) - HAND_SLOW) / (HAND_QUICK - HAND_SLOW);
    expect(share(0.2)).toBeGreaterThan(0.35);
    expect(share(0.2)).toBeLessThan(0.55);
  });
  it('reads a stick thrown over from the other side by its whole way, and half a push as half as quick', () => {
    expect(quickest(thumb(0.3, -1, 1))).toBeLessThan(HAND_SLOW);
    expect(quickest(thumb(0.15, -1, 1))).toBeGreaterThan(HAND_QUICK * 0.995);
    expect(quickest(thumb(0.15, 0, 0.5))).toBeLessThan(HAND_SLOW);
    // A trigger let go has only its own travel to go.
    const trigger = new HandPace(0), out = thumb(0.15, 1, 0);
    let most = 0;
    for (let i = 0; i < 60; i += 1) { const pace = trigger.read(out((i - 20) * STEP)); if (i > 8) most = Math.min(most, pace); }
    expect(most).toBeLessThan(-HAND_QUICK * 0.995);
  });
  // Written down inside the running game's worker on 28 December 2026: the stick of a smooth thumb of 0.30 s, tick by tick, as it reached the surfer from a gamepad, whose dead zone (0.15) is cut off and the rest stretched.
  it('takes the thumb of 0.30 s as slow from a gamepad too, which has less way to go in the same time', () => {
    const out = [0, 0.064, 0.168, 0.305, 0.403, 0.524, 0.661, 0.744, 0.836, 0.919, 0.953, 0.984, 0.999, 1, 1, 1], hand = new HandPace(-1), read = [0, 0, 0, 0, 0, ...out].map((x) => hand.read(x));
    expect(Math.max(...read)).toBeGreaterThan(6.2);
    expect(Math.max(...read)).toBeLessThan(HAND_SLOW);
  });
  it('takes a stick already out at the first reading, or after a new start, as where the hand stands', () => {
    const hand = new HandPace(-1);
    expect([1, 1, 1, 1, 1, 1].map((x) => hand.read(x)).every((x) => x === 0)).toBe(true);
    hand.clear();
    expect([-1, -1, -1, -1, -1].map((x) => hand.read(x)).every((x) => x === 0)).toBe(true);
    // From there it reads as ever: thrown over in 0.1 s.
    expect(Math.max(...Array.from({ length: 20 }, (_, i) => hand.read(thumb(0.1, -1, 1)(i * STEP))))).toBeGreaterThan(HAND_QUICK);
  });
  it("leaves a key's ramp alone", () => {
    expect(quickest((t) => Math.max(0, Math.min(1, t / 0.2)))).toBeLessThan(HAND_SLOW);
    expect(quickest((t) => Math.max(0, Math.min(1, t / 0.2)), 2)).toBeLessThan(HAND_SLOW);
  });
});

const NOW: HandsNow = { steer: 0, out: false, compress: 0, foot: false, able: true, rises: true };
/** `hands` for `seconds`: what holds on each tick. */
function gate(seconds: number, hands: (t: number) => Partial<HandsNow>, quick = new QuickHands()): { t: number; lean: number; legs: number }[] {
  return Array.from({ length: Math.round(seconds / STEP) }, (_, i) => {
    const t = i * STEP, now = { ...NOW, ...hands(t) };
    quick.step(STEP, { ...now, out: Math.abs(now.steer) > 0.05 });
    return { t, lean: quick.lean, legs: quick.legs };
  });
}
/** From when to when a share is over a half, s. */
const over = (rows: { t: number; lean: number; legs: number }[], key: 'lean' | 'legs'): [number, number] => { const on = rows.filter((x) => x[key] > 0.5); return on.length ? [on[0].t, on[on.length - 1].t] : [-1, -1]; };

describe('what a quick hand asks for, and for how long', () => {
  it('the stick: the deep lean for 0.8 s, then back over 0.3 s, however long the stick is held', () => {
    const rows = gate(3, (t) => ({ steer: thumb(0.1)(t - 0.5) })), first = rows.findIndex((x) => x.lean > 0);
    expect(rows[first].t).toBeGreaterThan(0.5);
    expect(rows[first].t).toBeLessThan(0.6);
    expect(Math.max(...rows.map((x) => x.lean))).toBe(1);
    const at = (t: number): number => rows[first + Math.round(t / STEP)].lean;
    expect(at(QUICK_FOR - STEP)).toBe(1);
    expect(at(QUICK_FOR + QUICK_FADES / 2)).toBeCloseTo(0.5, 1);
    expect(at(QUICK_FOR + QUICK_FADES + 2 * STEP)).toBe(0);
    expect(rows[rows.length - 1].lean).toBe(0);
    // Halfway quick, half of it, and as long.
    const half = gate(3, (t) => ({ steer: thumb(0.2)(t - 0.5) }));
    expect(Math.max(...half.map((x) => x.lean))).toBeGreaterThan(0.4);
    expect(Math.max(...half.map((x) => x.lean))).toBeLessThan(0.7);
  });
  it('is over as the stick comes back to the middle, and a stick thrown over is a new move by its own pace', () => {
    const middle = gate(2, (t) => ({ steer: thumb(0.1)(t - 0.2) - thumb(0.1)(t - 0.6) }));
    expect(over(middle, 'lean')[1]).toBeLessThan(0.6 + 0.1 + QUICK_FADES);
    // Back to the middle is no quick push of its own.
    expect(gate(2, (t) => ({ steer: thumb(0.4)(t) - thumb(0.1)(t - 1) })).every((x) => x.lean === 0)).toBe(true);
    const thrown = gate(3, (t) => ({ steer: thumb(0.1)(t - 0.2) - 2 * thumb(0.12)(t - 1.2) }));
    expect(thrown.filter((x) => x.t > 1.35 && x.t < 2).every((x) => x.lean === 1)).toBe(true);
    const slow = gate(3, (t) => ({ steer: thumb(0.1)(t - 0.2) - 2 * thumb(0.4)(t - 0.8) }));
    expect(slow.filter((x) => x.t > 1.35).every((x) => x.lean === 0)).toBe(true);
    // Pushed out again quickly after the first is long over, without ever having been in the middle.
    const again = gate(4, (t) => ({ steer: thumb(0.1)(t - 0.2) - 0.94 * thumb(0.4)(t - 2) + 0.94 * thumb(0.1)(t - 2.6) }));
    expect(Math.max(...again.filter((x) => x.t > 1.6 && x.t < 2.6).map((x) => x.lean))).toBe(0);
    expect(Math.max(...again.filter((x) => x.t > 2.6).map((x) => x.lean))).toBeGreaterThan(0.9);
  });
  it('Compress let go in a turn: the legs are free until they are up, or until it is pressed again; pressing it asks for nothing', () => {
    const up = (t: number): boolean => t < 1;
    const rows = gate(2, (t) => ({ steer: 0.5, compress: thumb(0.1)(t) - thumb(0.1)(t - 0.5), rises: up(t) }));
    expect(rows.filter((x) => x.t < 0.5).every((x) => x.legs === 0)).toBe(true);
    expect(over(rows, 'legs')[0]).toBeLessThan(0.6);
    expect(over(rows, 'legs')[1]).toBeCloseTo(1, 1);
    const pressed = gate(2, (t) => ({ steer: -0.5, compress: 1 - thumb(0.1)(t - 0.5) + thumb(0.1)(t - 0.8) }));
    expect(over(pressed, 'legs')[1]).toBeLessThan(0.85);
    expect(gate(2, (t) => ({ steer: 1, compress: 1 - thumb(0.3)(t - 0.5) })).filter((x) => x.t > 0.4).every((x) => x.legs === 0)).toBe(true);
  });
  it('Compress let go with the stick in the middle asks for nothing: the pump with Compress alone rides as today; the stick let go after it takes nothing back', () => {
    expect(gate(3, (t) => ({ compress: t % 1 < 0.5 ? thumb(0.1)(t % 1) : 1 - thumb(0.1)((t % 1) - 0.5) })).every((x) => x.legs === 0)).toBe(true);
    const goes = gate(2, (t) => ({ steer: 1 - thumb(0.1)(t - 0.65), compress: 1 - thumb(0.1)(t - 0.5), rises: t < 1 }));
    expect(over(goes, 'legs')[1]).toBeCloseTo(1, 1);
  });
  it("the back foot's button makes any hand quick, a key's too, and does nothing by itself", () => {
    const key = (t: number): number => Math.max(0, Math.min(1, (t - 0.2) / 0.2));
    expect(Math.max(...gate(1, (t) => ({ steer: key(t) })).map((x) => x.lean))).toBe(0);
    expect(Math.max(...gate(1, (t) => ({ steer: key(t), foot: true })).map((x) => x.lean))).toBe(1);
    expect(Math.max(...gate(1, () => ({ steer: 0, foot: true })).map((x) => x.lean))).toBe(0);
  });
  it('asks for nothing before the surfer has got up, or in Snap, and starts nothing later for a stick already out', () => {
    const early = gate(2, (t) => ({ steer: thumb(0.1)(t - 0.1), able: t > 0.5 }));
    expect(Math.max(...early.map((x) => x.lean))).toBe(0);
    const snapped = gate(1, (t) => ({ steer: thumb(0.1)(t - 0.1), able: t < 0.4 }));
    expect(snapped[Math.round(0.35 / STEP)].lean).toBe(1);
    expect(snapped[Math.round(0.45 / STEP)].lean).toBe(0);
  });
  it('reads the hands once in a step of the game, however finely it is called', () => {
    const fine = new QuickHands(), coarse = new QuickHands(), axis = thumb(0.2);
    for (let i = 0; i < 60; i += 1) {
      const now = { ...NOW, steer: axis(i * STEP), out: i > 3 };
      coarse.step(STEP, now);
      for (let k = 0; k < 4; k += 1) fine.step(STEP / 4, now);
    }
    expect(fine.lean).toBeCloseTo(coarse.lean, 1);
  });
  it('holds in full up to 10 m/s through the water and not at all from 11.5', () => {
    const quick = new QuickHands();
    quick.lean = 1;
    expect([7, QUICK_SPEED[0], 10.75, QUICK_SPEED[1], 13].map((v) => quick.leanAt(v))).toEqual([1, 1, 0.5, 0, 0]);
  });
  it('the legs come up freely at the same speeds, by the speed now: a board that speeds up in the turn takes it back', () => {
    const quick = new QuickHands();
    quick.legs = 1;
    expect([7, QUICK_SPEED[0], 10.75, QUICK_SPEED[1], 13].map((v) => quick.legsAt(v))).toEqual([1, 1, 0.5, 0, 0]);
    quick.legs = 0.4;
    expect(quick.legsAt(10.75)).toBeCloseTo(0.2, 9);
    quick.legs = 0;
    expect(quick.legsAt(7)).toBe(0);
  });
});

describe('the balance', () => {
  it('goes for up to 50 degrees and pays twice for being late, by the share; with none of it for exactly what it goes for today', () => {
    const c = new WaterPictureController({ ...DEFAULT_WEIGHTS, riderBody: 'two', plantFloor: 6, railRows: 'G12b' } as DesignWeights, 'tan', 'face');
    const planner: Any = (c as Any).planner, decide = vi.spyOn(c.water as Any, 'decide'), cost = planner.quickCost[2];
    const asked = (share: number): number => { c.quickLean = share; c.stanceHeld = true; c.tick([0, 0, 0, 0, 0, 0, 0, 0, 0], 7, 0.3, 60 * DEG, 0, { ankle: 0.25, twist: 40 }, 0.1); return decide.mock.lastCall![1] as number; };
    const today = plannedLeanLimit(7, 0.3);
    expect(asked(0)).toBe(today);
    expect(planner.quickCost[2]).toBe(cost);
    expect(asked(1)).toBeCloseTo(QUICK_LEAN, 12);
    expect(planner.quickCost[2]).toBeCloseTo(cost * QUICK_COST, 12);
    expect(asked(0.5)).toBeCloseTo((today + QUICK_LEAN) / 2, 12);
    asked(0);
    expect(planner.quickCost[2]).toBe(cost);
  });
});

/** The surfer's own switches of the owner's address. */
const HIS: RideSessionOptions = {
  rider: 'new', feltFrame: 'deck', riderBody: 'two', stanceReach: 'keep', plantFloor: '6', flows: 'three', legTwist: 'braced', deckHollow: 'dry', frontPump: 'legs', reverseDip: 'sink-pace-compress',
  climbUnder: 'on', fastRail: 'on', bothHeld: 'deeper', waterPicture: 'face', legPace: 'feet', standRise: 'path', balanceKnees: 'off', comeUp: 'quick', leanIn: 'quick', slowBoard: 'square',
};
type Hands = (t: number) => Partial<RideInput>;
interface Ridden { rows: number[][]; fell: number; lean: number; rise: number }
/** A surfer who stands on a plane of water that falls away to one side, `round` turned about the upright. */
function ride(options: RideSessionOptions, hands: Hands, { speed = 8, slope = 12, frames = 150, turned = 0, said }: { speed?: number; slope?: number; frames?: number; turned?: number; said?: 'off' | 'on' | 'late' } = {}): Ridden {
  const fall = Math.tan(slope * DEG), c = Math.cos(turned), s = Math.sin(turned), water = new PlaneWater({ slopeX: fall * c, slopeZ: -fall * s }), session = new RideSession(options), rider: Any = session.rider;
  if (said) rider.setQuickHands(said);
  session.place({ x: 0, z: 0, heading: turned, speed, phase: 'standing' }, water);
  let [fell, lean, rise, was] = [-1, 0, 0, 0];
  const rows = Array.from({ length: frames }, (_, i) => {
    session.step(STEP, water, { paddle: false, popUp: false, steer: 0, ...hands(i * STEP) });
    const { board } = session, back = (v: { x: number; y: number; z: number }): number[] => [v.x * c - v.z * s, v.y, v.x * s + v.z * c];
    if (fell < 0 && !rider.attached) fell = i * STEP;
    if (rider.attached) { lean = Math.max(lean, Math.abs(rider.bank.angle)); rise = Math.max(rise, (rider.leg.rest - was) / STEP); was = rider.leg.rest; }
    return [rider.attached ? 1 : 0, ...back(board.position), ...back(board.velocity), ...back(rider.position), rider.bank.angle, rider.bank.rate, rider.leg.rest];
  });
  return { rows, fell, lean, rise };
}
/** A low turn as a player makes it: Compress, the stick out, Compress let go. */
const turn = (time: number, side = -1): Hands => (t) => ({ steer: side * thumb(time)(t - 0.4), compress: thumb(time)(t) - thumb(time)(t - 0.9) });

describe('the ride', () => {
  it('keeps every number without the switch, with it off in the settings, and with it on under slow hands or keys', () => {
    for (const hands of [turn(0.3), turn(0.4, 1), (t: number) => ({ steer: -Math.max(0, Math.min(1, (t - 0.4) / 0.2)), compress: Math.max(0, Math.min(1, t / 0.2)) }), () => ({})] as Hands[]) {
      const today = ride(HIS, hands);
      expect(ride({ ...HIS, quickHands: 'on' }, hands).rows).toEqual(today.rows);
      expect(ride({ ...HIS, quickHands: 'off' }, hands).rows).toEqual(today.rows);
    }
    const today = ride(HIS, turn(0.1));
    expect(ride({ ...HIS, quickHands: 'on' }, turn(0.1), { said: 'off' }).rows).toEqual(today.rows);
    expect(ride({ ...HIS, quickHands: 'late' }, turn(0.1), { said: 'off' }).rows).toEqual(today.rows);
    expect(ride({ ...HIS, quickHands: 'off' }, turn(0.1)).rows).toEqual(today.rows);
    expect(ride({ ...HIS, quickHands: 'off' }, turn(0.1), { said: 'on' }).rows).toEqual(ride({ ...HIS, quickHands: 'on' }, turn(0.1)).rows);
    expect(ride({ ...HIS, quickHands: 'yes' as Any }, turn(0.1)).rows).toEqual(today.rows);
  });
  it('lays the surfer over further and brings the legs up quicker after a quick hand', () => {
    const today = ride(HIS, turn(0.1), { frames: 75 }), quick = ride({ ...HIS, quickHands: 'on' }, turn(0.1), { frames: 75 });
    expect(quick.lean / DEG).toBeGreaterThan(today.lean / DEG + 4);
    expect(quick.rise).toBeGreaterThan(1.2 * today.rise);
    // The legs' own strength stays: no quicker than MAX_LEG_SPEED.
    expect(quick.rise).toBeLessThanOrEqual(2.5 + 1e-9);
  });
  it('is no quick hand to be put on the wave standing with the stick or a key already out', () => {
    const held: Hands = () => ({ steer: -1, compress: 1 });
    expect(ride({ ...HIS, quickHands: 'on' }, held, { frames: 60 }).rows).toEqual(ride(HIS, held, { frames: 60 }).rows);
  });
  it('is the same to the left as to the right', () => {
    // On flat water, the feet the other way round: the same surfer in a mirror.
    const level = { slope: 0, frames: 75 }, left = ride({ ...HIS, quickHands: 'on' }, turn(0.1, -1), level), right = ride({ ...HIS, quickHands: 'on', stance: 'goofy' }, turn(0.1, 1), level);
    expect(left.lean / DEG).toBeGreaterThan(40);
    left.rows.forEach((row, i) => [9, 10, 11].forEach((k) => expect(Math.abs(row[k + 1]), `${i} ${k}`).toBeCloseTo(Math.abs(right.rows[i][k + 1]), 6)));
  });
  // To the thousandth of a millimetre, as without the switch.
  it('is the same ride whichever way the wave runs', () => {
    const straight = ride({ ...HIS, quickHands: 'on' }, turn(0.1), { frames: 60 });
    for (const turned of [30, 60, 90]) ride({ ...HIS, quickHands: 'on' }, turn(0.1), { frames: 60, turned: turned * DEG }).rows.forEach((row, i) => row.forEach((x, k) => expect(x, `${turned} ${i} ${k}`).toBeCloseTo(straight.rows[i][k], 4)));
  });
  it('does nothing without a planned balance, or in Snap', () => {
    const older: RideSessionOptions = { ...HIS, waterPicture: undefined, comeUp: undefined, leanIn: undefined, slowBoard: undefined };
    expect(ride({ ...older, quickHands: 'on' }, turn(0.1)).rows).toEqual(ride(older, turn(0.1)).rows);
    const snap: Hands = (t) => ({ ...turn(0.1)(t), snap: 1 });
    expect(ride({ ...HIS, quickHands: 'on' }, snap).rows).toEqual(ride(HIS, snap).rows);
  });
  it('Snap begun in the middle of it takes it back at once', () => {
    const session = new RideSession({ ...HIS, quickHands: 'on' }), rider: Any = session.rider, water = new PlaneWater({ slopeX: Math.tan(12 * DEG) }), hands = turn(0.1);
    session.place({ x: 0, z: 0, heading: 0, speed: 8, phase: 'standing' }, water);
    const seen = Array.from({ length: 48 }, (_, i) => { const t = i * STEP; session.step(STEP, water, { paddle: false, popUp: false, steer: 0, ...hands(t), ...(t >= 0.7 ? { snap: 1 } : {}) }); return [t, rider.quickHands.lean, rider.snap] as const; });
    expect(Math.max(...seen.filter(([t]) => t < 0.7).map(([, lean]) => lean))).toBe(1);
    expect(seen.filter(([, , snap]) => snap > 0).length).toBeGreaterThan(0);
    expect(seen.filter(([t, , snap]) => t > 0.75 && snap > 0).every(([, lean]) => lean === 0)).toBe(true);
    expect([rider.position, rider.velocity, session.board.position].every((v) => [v.x, v.y, v.z].every(Number.isFinite))).toBe(true);
  });
  it('`late` counts a lost balance once it has lasted 0.3 s, and `on` at once', () => {
    const lost = (options: RideSessionOptions, from: number, to: number): number => {
      const water = new PlaneWater(), session = new RideSession(options), rider: Any = session.rider;
      session.place({ x: 0, z: 0, heading: 0, speed: 8, phase: 'standing' }, water);
      let t = 0;
      vi.spyOn(rider.human, 'fallen', 'get').mockImplementation(() => t >= from && t < to);
      for (let i = 0; i < 90; i += 1) { t = i * STEP; session.step(STEP, water, { paddle: false, popUp: false, steer: 0 }); if (!rider.attached) return t; }
      return -1;
    };
    expect(lost({ ...HIS, quickHands: 'on' }, 0.2, 9)).toBeCloseTo(0.2, 1);
    expect(lost({ ...HIS, quickHands: 'late' }, 0.2, 9)).toBeGreaterThan(0.2 + LATE_FALL - 0.02);
    expect(lost({ ...HIS, quickHands: 'late' }, 0.2, 9)).toBeLessThan(0.2 + LATE_FALL + 0.05);
    expect(lost({ ...HIS, quickHands: 'late' }, 0.2, 0.4)).toBe(-1);
  });
  it('`late` counts anew after lying down in the middle of a lost balance', () => {
    const water = new PlaneWater(), session = new RideSession({ ...HIS, quickHands: 'late' }), rider: Any = session.rider;
    session.place({ x: 0, z: 0, heading: 0, speed: 8, phase: 'standing' }, water);
    vi.spyOn(rider.human, 'fallen', 'get').mockReturnValue(true);
    const step = (popUp = false): void => session.step(STEP, water, { paddle: false, popUp, steer: 0 });
    for (let i = 0; i < 12; i += 1) step();
    expect(rider.beyond).toBeGreaterThan(0.15);
    step(true);
    expect(rider.phase).toBe('recover');
    step();
    expect([rider.attached, rider.beyond]).toEqual([true, 0]);
  });
});

describe('the switch in the game', () => {
  const sea: SurfZoneConfig = {
    spot: 'canyon', seed: 3, significantHeight: 1.4, peakPeriod: 9, directionDegrees: 20, spreading: 24, tide: 0,
    componentCount: 12, alongShore: 40, dx: 1, fineSpacing: 1, coarseSpacing: 4, spinUpPeriods: 1, rider: 'new', waterPicture: 'face',
  };
  const said = (r: SurfZoneRunner): unknown => (r.session!.rider as Any).quickSaid;
  it("reaches the game's own surfer through the runner, and the stability report's", () => {
    expect(said(new SurfZoneRunner({ ...sea, quickHands: 'late' }, { rider: true }, 'warm'))).toBe('late');
    expect(said(new SurfZoneRunner(sea, { rider: true }, 'warm'))).toBe('off');
    const script = readFileSync(new URL('../../scripts/stability-ride.ts', import.meta.url), 'utf8'), keys = script.slice(script.indexOf('const RIDER_KEYS = ['));
    expect(keys.slice(0, keys.indexOf('] as const'))).toMatch(/'quickHands'/);
  });
  it('is in the page as a row that is off at first', () => {
    const page = readFileSync(new URL('../../index.html', import.meta.url), 'utf8'), list = page.slice(page.indexOf('name="breakline-switches"'));
    expect(list.slice(0, list.indexOf('/>'))).toMatch(/\squickHands=off\s/);
  });
  it('takes the settings row up while nobody stands, never in the middle of a ride; without the switch the row is nothing', () => {
    const idle = { paddle: false, popUp: false, steer: 0, retry: false } as RideRequest;
    const r = new SurfZoneRunner({ ...sea, quickHands: 'on' }, { rider: true, quickHands: 'off' }, 'warm');
    expect(said(r)).toBe('off');
    // Lying in the water: turned on now, it counts on the wave that comes.
    r.advance(1, { ...idle, quickHands: 'late' });
    expect(said(r)).toBe('late');
    // On a wave it waits for the next ride.
    const { rider } = r.session! as Any;
    rider.phase = 'standing';
    r.advance(1, { ...idle, quickHands: 'off' });
    expect(said(r)).toBe('late');
    rider.phase = 'prone';
    r.advance(1, { ...idle, quickHands: 'off', retry: true });
    expect(said(r)).toBe('off');
    // The settings reset: what the address says.
    r.advance(1, { ...idle, retry: true });
    expect(said(r)).toBe('on');
    // `off` in the address: the row is there, and nothing until it is turned on.
    const offered = new SurfZoneRunner({ ...sea, quickHands: 'off' }, { rider: true }, 'warm');
    expect(said(offered)).toBe('off');
    offered.advance(1, { ...idle, quickHands: 'on', retry: true });
    expect(said(offered)).toBe('on');
    const without = new SurfZoneRunner(sea, { rider: true, quickHands: 'on' }, 'warm');
    without.advance(1, { ...idle, quickHands: 'on', retry: true });
    expect(said(without)).toBe('off');
  });
});
