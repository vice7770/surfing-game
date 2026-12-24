import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { SurfZoneRunner } from '../wave/SurfZoneRunner';
import type { SurfZoneConfig } from '../wave/SurfZoneSimulation';
import { AttachedRider, CROUCH_DEPTH, CROUCH_SHARE } from './AttachedRider';
import { BoardBody } from './BoardBody';
import { PlaneWater } from './PlaneWater';
import { RideSession, type RideInput, type RideSessionOptions } from './RideSession';

/**
 * **Legs that take their time while the surfer turns** (`?legPace=turn`; `rise`, only on their way up; and `crouch`, that on a way up that began with Crouch held; `docs/research/stability/turn-legs/BRIEF.md`).
 *
 * `feet` in everything, except that the legs go at half their pace while the stick is out. What is asserted is where it is `feet` to the last bit (the stick in the middle, Snap, the front pump, the
 * reversal's dip and the carve's flex), the pace itself and the push under the feet that it leaves, that nothing jumps as the stick comes or goes, and that the quick way up (`comeUp`) starts where it
 * starts today.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const STEP = 1 / 60;
const EPS = 1e-9;
/** The surfer's own switches of `wet-rail/address.txt`. */
const FEET: RideSessionOptions = {
  rider: 'new', feltFrame: 'deck', riderBody: 'two', stanceReach: 'keep', plantFloor: '6', flows: 'three', legTwist: 'braced', deckHollow: 'dry', frontPump: 'legs', reverseDip: 'sink-pace-compress',
  climbUnder: 'on', fastRail: 'on', bothHeld: 'deeper', waterPicture: 'face', legPace: 'feet', standRise: 'gentle', balanceKnees: 'off', comeUp: 'quick', leanIn: 'quick',
};
const TURN: RideSessionOptions = { ...FEET, legPace: 'turn' };
/** The same only on the way up. */
const RISE: RideSessionOptions = { ...FEET, legPace: 'rise' };
/** And that only when the way up began with Crouch held. */
const HELD: RideSessionOptions = { ...FEET, legPace: 'crouch' };
const CROUCH = CROUCH_SHARE * CROUCH_DEPTH;
/** Between Compress and Crouch, m. */
const WAY = CROUCH_DEPTH - CROUCH;
/** Just past the stick's dead zone: the law is on and the surfer hardly turns, so the push under the feet is the legs' alone. */
const HARDLY = 0.06;
type Keys = Partial<RideInput>;
/** What is held, by the time since the start, s. */
type Hands = (t: number) => Keys;
type Key = 'steer' | 'crouch' | 'compress' | 'snap';
const hold = (key: Key, from: number, until = Number.POSITIVE_INFINITY, much = 1): Hands => (t) => (t >= from - EPS && t < until - EPS ? { [key]: much } : {});
/** The same by a trigger or a key: over 0.2 s, down and up. */
const ramp = (key: Key, from: number, until = Number.POSITIVE_INFINITY): Hands => (t) => {
  const much = Math.max(0, Math.min(1, (t - from + STEP) / 0.2, (until + 0.2 - t) / 0.2));
  return much > 0 ? { [key]: much } : {};
};
const all = (...hands: Hands[]): Hands => (t) => Object.assign({}, ...hands.map((h) => h(t)));

interface Row {
  /** Every number of the ride. */
  all: number[];
  /** How far the legs are folded, m, and the rate of their rest, m/s; the body's height over the feet along the leg, m, and its speed there, m/s; the push under the feet, body weights; the lean, deg. */
  fold: number; rate: number; height: number; speed: number; load: number; lean: number;
  /** The quick way up is on; so is the front pump; so is the reversal's dip. */
  up: boolean; pump: boolean; dip: boolean;
}
interface Ride { rows: Row[]; rider: Any; session: RideSession }

/**
 * Flat water: a surfer at 11 m/s who stands from the start, or `lying`, who pops up first (the time is then from the stand). `rows[n]` is after the step that began at n / 60 s.
 * `set`: called before each substep of the legs, with the time.
 */
function ride(options: RideSessionOptions, hands: Hands, { seconds = 3, lying = false, used, set }: { seconds?: number; lying?: boolean; used?: RideSession; set?: (rider: Any, t: number) => void } = {}): Ride {
  const water = new PlaneWater();
  const session = used ?? new RideSession(options);
  session.place({ x: 0, z: 0, heading: 0, speed: 11, phase: lying ? 'prone' : 'standing' }, water);
  const rider: Any = session.rider;
  const step = (keys: Keys): void => session.step(STEP, water, { paddle: false, steer: 0, popUp: false, ...keys });
  if (lying) {
    step({ popUp: true });
    for (let n = 0; rider.phase !== 'standing' && n < 120; n += 1) step({});
  }
  expect(rider.phase).toBe('standing');
  let now = 0;
  if (set) {
    const prepare = Object.getPrototypeOf(rider).prepareLeg as (...a: unknown[]) => void;
    rider.prepareLeg = (...a: unknown[]): void => { set(rider, now); prepare.apply(rider, a); };
  }
  const rows = Array.from({ length: Math.round(seconds / STEP) }, (_, n): Row => {
    now = n * STEP;
    step(hands(now));
    const { board } = session;
    const f = rider.contact.force;
    return {
      fold: -rider.leg.rest, rate: rider.restRate, height: rider.leg.height + rider.leg.extension, speed: rider.leg.rate + rider.postureRate.y, load: Math.hypot(f.x, f.y, f.z) / (rider.mass * 9.81), lean: (rider.bank.angle * 180) / Math.PI,
      up: rider.comingUp, pump: rider.frontPumpProbe.on === 1, dip: rider.rdClock >= 0,
      all: [
        rider.attached ? 1 : 0, ...board.position.toArray(), ...board.orientation.toArray(), ...board.velocity.toArray(), ...board.angularVelocity.toArray(), ...rider.position.toArray(), ...rider.velocity.toArray(),
        ...rider.parts, rider.leg.rest, rider.restRate, rider.leg.extension, rider.bank.angle, rider.bank.rate,
      ],
    };
  });
  delete rider.prepareLeg;
  return { rows, rider, session };
}
const numbers = (r: Ride): number[][] => r.rows.map((row) => row.all);
const at = (t: number): number => Math.round(t / STEP);
/** The way left after `t` s at `pace`, of a way `x` begun with the way going down at `v`, m/s: critically damped. */
const left = (x: number, v: number, pace: number, t: number): number => (x + (pace * x - v) * t) * Math.exp(-pace * t);
/** The same up to standing, step by step for a second: that way is long enough for the legs' own limit, 15 m/s² (EXTEND_ACCELERATION). */
const rise = (x: number, v: number, pace: number): number[] => {
  const n = 16, h = STEP / n;
  return Array.from({ length: 60 }, () => {
    for (let k = 0; k < n; k += 1) { v += Math.max(-15, Math.min(15, pace * pace * x - 2 * pace * v)) * h; x -= v * h; }
    return x;
  });
};
const extent = (rows: Row[], from: number, until: number): [number, number] => {
  const loads = rows.slice(at(from), at(until)).map((row) => row.load);
  return [Math.min(...loads), Math.max(...loads)];
};
/** Crouch from 0.5 s; Compress on top from 0.5 s to `until`, or from `since` on. */
const letGo = (until: number, steer: Hands): Hands => all(hold('crouch', 0.5), hold('compress', 0.5, until), steer);
const press = (since: number, steer: Hands): Hands => all(hold('crouch', 0.5), hold('compress', since), steer);

describe('the legs in a turn (`?legPace=turn`): where they are `feet`', () => {
  it('with the stick in the middle, in every number: the pump by the trigger and at once, over Crouch and out of standing tall, everything let go, the front pump, Snap, and the rise after the pop-up', () => {
    const pulses = (over: (key: Key, from: number, until: number) => Hands): Hands => all(over('compress', 0.3, 1.2), (t) => (t >= 1.4 ? over('compress', 1.5, 2.2)(t) : {}));
    const cases: [string, Hands][] = [
      ['the pump over Crouch', all(hold('crouch', 0.2), pulses(hold))], ['the same by the trigger', all(hold('crouch', 0.2), (t) => (t < 1.45 ? ramp('compress', 0.3, 1.2)(t) : ramp('compress', 1.5, 2.2)(t)))],
      ['the pump out of standing tall', pulses(hold)], ['Crouch and Compress let go together', all(hold('crouch', 0.2, 1.5), hold('compress', 0.2, 1.5))],
      ['the front pump in Crouch', all(hold('crouch', 0.2), (t) => ({ frontPump: Math.abs(t - 1) < EPS }))], ['Snap', all(hold('crouch', 0.2), hold('snap', 0.8, 1.6))],
      ['the stick inside its dead zone', all(hold('steer', 0.2, 9, 0.04), hold('crouch', 0.2), pulses(hold))],
    ];
    for (const lying of [false, true]) for (const [name, hands] of cases) {
      const feet = numbers(ride(FEET, hands, { lying }));
      for (const options of [TURN, RISE, HELD]) expect(numbers(ride(options, hands, { lying })), `${name}, ${options.legPace}`).toEqual(feet);
    }
    // And with the stick out it is another ride.
    const out = letGo(1.5, hold('steer', 1.4, 2.4));
    const [turn, feet] = [ride(TURN, out), ride(FEET, out)].map(numbers);
    expect(turn.slice(0, at(1.4))).toEqual(feet.slice(0, at(1.4)));
    expect(turn[at(1.8)]).not.toEqual(feet[at(1.8)]);
  });

  it('under Snap with the stick out, in every number until it is let go', () => {
    for (const steer of [1, -1]) {
      const hands = all(hold('crouch', 0.2), hold('snap', 1.5, 2.2), hold('steer', 1.5, 3, steer));
      const feet = ride(FEET, hands);
      for (const options of [TURN, RISE]) {
        const slow = ride(options, hands);
        expect(numbers(slow).slice(0, at(2.2)), `${steer}, ${options.legPace}`).toEqual(numbers(feet).slice(0, at(2.2)));
        // The way back to Crouch is the legs' own again.
        expect(Math.abs(slow.rows[at(2.4)].fold - feet.rows[at(2.4)].fold), `${steer}, ${options.legPace}`).toBeGreaterThan(0.01);
      }
    }
  });

  it('under the front pump with the stick out, in every number until it ends', () => {
    for (const steer of [1, -1]) {
      const hands = all(hold('steer', 0.8, 3, steer), (t) => ({ frontPump: Math.abs(t - 1.2) < EPS }));
      const [turn, rise, feet] = [ride(TURN, hands), ride(RISE, hands), ride(FEET, hands)];
      const end = feet.rows.findIndex((row, n) => n > at(1.3) && !row.pump);
      expect(feet.rows.slice(at(1.3), end).every((row) => row.pump), `${steer}`).toBe(true);
      expect(Math.max(...feet.rows.slice(0, end).map((row) => row.fold)), `${steer}`).toBeGreaterThan(0.03);
      for (const slow of [turn, rise]) expect(numbers(slow).slice(0, end), `${steer}`).toEqual(numbers(feet).slice(0, end));
    }
  });

  it("in the dip as the stick goes over to the other side in Compress, to the leg's own last digits", () => {
    for (const steer of [1, -1]) {
      // Compress has settled long before the stick: what is left of its way, and with it the difference in pace, is nothing.
      const hands = all(hold('compress', 0.5), hold('steer', 3.5, 4.2, steer), hold('steer', 4.2, 6, -steer));
      const [turn, rise, feet] = [TURN, RISE, FEET].map((options) => ride(options, hands, { seconds: 5.2 }).rows);
      const dips = feet.map((row, n) => (row.dip ? n : -1)).filter((n) => n >= 0);
      expect(dips.length, `${steer}`).toBeGreaterThan(at(0.6));
      expect(Math.max(...dips.map((n) => feet[n].fold)), `${steer}`).toBeGreaterThan(CROUCH_DEPTH + 0.04);
      for (const slow of [turn, rise]) for (const n of dips) expect(Math.abs(slow[n].fold - feet[n].fold), `${steer}, ${n}`).toBeLessThan(1e-6);
    }
  });

  it("while the legs yield to the carve's load (`carveFlex`), in every number", () => {
    const hands = hold('steer', 0.8, 2.2);
    // The flex itself comes and goes with the load, and in between the legs are their own; here it stays for as long as the stick is out.
    const set = (rider: Any, t: number): void => { rider.carveFlex = () => (t >= 0.8 - EPS && t < 2.2 - EPS ? 0.5 : 0); };
    const [turn, rise, feet] = [TURN, RISE, FEET].map((options) => ride({ ...options, carveFlex: 'on' }, hands, { set }));
    expect(Math.max(...feet.rows.map((row) => row.fold))).toBeGreaterThan(0.1);
    for (const slow of [turn, rise]) expect(numbers(slow).slice(0, at(2.2))).toEqual(numbers(feet).slice(0, at(2.2)));
  });

  it('for a surfer without the new body, who never reads the switch', () => {
    const old = { phase: 'standing' as const, get legPace(): 'turn' { throw new Error('read'); } };
    const rider: Any = new AttachedRider(new BoardBody().shape, old);
    expect([rider.legsWait, rider.legsSlow, rider.foldsSlow, rider.slowInCrouch]).toEqual([false, false, false, false]);
    const hands = letGo(1.5, hold('steer', 1.4, 2.4));
    for (const legPace of ['turn', 'rise', 'crouch'] as const) expect(numbers(ride({ legPace }, hands)), legPace).toEqual(numbers(ride({}, hands)));
  });
});

describe('the legs in a turn (`?legPace=turn`): the pace', () => {
  it('takes 0.65 s for nine tenths of the way up from Compress to Crouch and as long down, and the push under the feet stays near the weight', () => {
    for (const steer of [HARDLY, -HARDLY]) for (const [name, hands, sign] of [
      ['let go', letGo(2, hold('steer', 1.8, 9, steer)), 1], ['pressed', press(2, hold('steer', 1.8, 9, steer)), -1],
    ] as [string, Hands, number][]) {
      const { rows } = ride(TURN, hands, { seconds: 4 });
      const to = sign > 0 ? CROUCH : CROUCH_DEPTH;
      const way = rows.map((row) => sign * (row.fold - to));
      // Critically damped at 6 rad/s, from rest.
      for (let n = 1; n <= 72; n += 1) expect(Math.abs(way[at(2) + n - 1] - left(WAY, 0, 6, n * STEP)), `${name}, ${n}`).toBeLessThan(0.0015);
      const nine = (way.findIndex((x, n) => n >= at(2) && x <= 0.1 * WAY) - at(2) + 1) * STEP;
      expect(Math.abs(nine - 0.65), name).toBeLessThan(0.03);
      // The push: 0.89 to 1.14 body weights let go, 0.89 to 1.12 pressed.
      const [least, most] = extent(rows, 2, 3.5);
      expect(least, name).toBeGreaterThan(0.87);
      expect(most, name).toBeLessThan(1.16);
      // As the game has it today: half the time, and the feet lighter and heavier: 0.79 to 1.28, and 0.75 to 1.23.
      const today = ride(FEET, hands, { seconds: 4 }).rows;
      expect((today.findIndex((row, n) => n >= at(2) && sign * (row.fold - to) <= 0.1 * WAY) - at(2) + 1) * STEP, name).toBeLessThan(0.4);
      const [light, heavy] = extent(today, 2, 3.5);
      expect(light, name).toBeLessThan(0.81);
      expect(heavy, name).toBeGreaterThan(1.2);
    }
  });

  it('is the old one again as the stick goes back in the middle of the way, from the place and the pace the legs have then, and nothing jumps', () => {
    for (const after of [0.1, 0.2, 0.3, 0.4]) for (const [name, hands, sign] of [
      ['let go', (s: Hands): Hands => letGo(2, s), 1], ['pressed', (s: Hands): Hands => press(2, s), -1],
    ] as [string, (s: Hands) => Hands, number][]) {
      const to = sign > 0 ? CROUCH : CROUCH_DEPTH;
      for (const [way, steer, pace] of [['back', hold('steer', 1.8, 2 + after, HARDLY), 12], ['out', hold('steer', 2 + after, 9, HARDLY), 6]] as [string, Hands, number][]) {
        const { rows } = ride(TURN, hands(steer), { seconds: 4 });
        const what = `${name}, the stick ${way} after ${after}`;
        const from = at(2 + after) - 1;
        const [x, v] = [sign * (rows[from].fold - to), sign * rows[from].rate];
        expect(x, what).toBeGreaterThan(0.004);
        for (let n = 1; n <= 48; n += 1) expect(Math.abs(sign * (rows[from + n].fold - to) - left(x, v, pace, n * STEP)), `${what}, ${n}`).toBeLessThan(0.0015);
        // The legs go at their rate on every step; the body moves and speeds up no faster than its weight could make it.
        for (let n = at(1.8); n < rows.length; n += 1) {
          expect(Math.abs(rows[n].fold - rows[n - 1].fold), `${what}, ${n}`).toBeLessThan((Math.max(Math.abs(rows[n].rate), Math.abs(rows[n - 1].rate)) + 0.02) * STEP);
          expect(Math.abs(rows[n].height - rows[n - 1].height), `${what}, ${n}`).toBeLessThan(STEP);
          expect(Math.abs(rows[n].speed - rows[n - 1].speed) / STEP / 9.81, `${what}, ${n}`).toBeLessThan(0.9);
        }
      }
    }
  });

  it('still waits for the feet: at the edge of their reach the legs start neither down nor up', () => {
    /** The feet's place, in the middle and from 2 s on at the edge, and all of the load on them. */
    const set = (rider: Any, t: number): void => { rider.rawMargin = t < 2 - EPS ? 1 : 0; rider.feetLoad = rider.legLoad; };
    for (const [name, hands] of [['let go', letGo(2, hold('steer', 1.9, 9, HARDLY))], ['pressed', press(2, hold('steer', 1.9, 9, HARDLY))]] as [string, Hands][]) {
      const { rows } = ride(TURN, hands, { seconds: 2.6, set });
      for (const row of rows.slice(at(2))) expect(Math.abs(row.fold - rows[at(2) - 1].fold), name).toBeLessThan(1e-3);
    }
  });
});

describe('the legs in a turn (`?legPace=rise`): slow only on their way up', () => {
  /** With the stick hard over, and hardly, to the other side. */
  const STICKS = [1, -HARDLY];

  it("folds as today's legs do, in every number: Compress pressed before the stick, with it and after it, over Crouch and out of standing tall, at once and by the trigger", () => {
    for (const steer of STICKS) for (const since of [1.8, 2, 2.2]) {
      const out = hold('steer', 2, 9, steer);
      const cases: [string, Hands][] = [['over Crouch', press(since, out)], ['by the trigger', all(hold('crouch', 0.5), ramp('compress', since), out)], ['out of standing tall', all(hold('compress', since), out)], ['Crouch alone', all(hold('crouch', since), out)]];
      for (const [name, hands] of cases) {
        const [rise, turn, feet] = [RISE, TURN, FEET].map((options) => ride(options, hands, { seconds: 2.8 }));
        // As long as the legs go down. (Once they are there the last digits part: what is left of the way up again after a push is the slower pace's.)
        const down = feet.rows.findIndex((row, n) => n > at(since) && row.rate > 0);
        const until = down < 0 ? feet.rows.length : down;
        const what = `${name}, ${since}, ${steer}`;
        expect(feet.rows[until - 1].fold - feet.rows[at(since) - 1].fold, what).toBeGreaterThan(0.09);
        expect(numbers(rise).slice(0, until), what).toEqual(numbers(feet).slice(0, until));
        // `turn`'s go another way. (Pressed 0.2 s before the stick, hardly: the legs are fast by then.)
        expect(Math.max(...turn.rows.map((row, n) => Math.abs(row.fold - feet.rows[n].fold))), what).toBeGreaterThan(since < 2 ? 1e-4 : 0.01);
      }
    }
  });

  it('comes up as `turn` does, in every number, when nothing folds first with the stick out', () => {
    for (const steer of STICKS) for (const [name, hands] of [
      ['Compress let go over Crouch', letGo(2, hold('steer', 2, 9, steer))], ['0.1 s before the stick', letGo(1.9, hold('steer', 2, 9, steer))],
      ['by the trigger', all(hold('crouch', 0.5), ramp('compress', 0.5, 1.95), hold('steer', 2, 9, steer))], ['everything let go', all(hold('crouch', 0.5, 2), hold('compress', 0.5, 2), hold('steer', 2, 9, steer))],
    ] as [string, Hands][]) {
      const [rise, turn, feet] = [RISE, TURN, FEET].map((options) => ride(options, hands));
      expect(numbers(rise), `${name}, ${steer}`).toEqual(numbers(turn));
      expect(Math.max(...rise.rows.map((row, n) => Math.abs(row.fold - feet.rows[n].fold))), `${name}, ${steer}`).toBeGreaterThan(0.004);
    }
  });

  it('turns from the one pace to the other as R2 is let go in the middle of the way down, and pressed again in the middle of the way up, and nothing jumps', () => {
    for (const steer of [HARDLY]) for (const after of [0.1, 0.2, 0.3]) for (const [name, hands, to, sign, pace] of [
      ['let go on the way down', all(hold('crouch', 0.5), hold('compress', 2, 2 + after), hold('steer', 1.8, 9, steer)), CROUCH, 1, 6],
      ['pressed on the way up', all(hold('crouch', 0.5), hold('compress', 0.5, 2), hold('compress', 2 + after), hold('steer', 1.8, 9, steer)), CROUCH_DEPTH, -1, 12],
    ] as [string, Hands, number, number, number][]) {
      const { rows } = ride(RISE, hands, { seconds: 4 });
      const from = at(2 + after) - 1;
      const [x, v] = [sign * (rows[from].fold - to), sign * rows[from].rate];
      const what = `${name}, ${after}, ${steer}`;
      expect(x, what).toBeGreaterThan(0.01);
      expect(v, what).toBeLessThan(-0.05);
      const off = (other: number): number => Math.max(...Array.from({ length: 60 }, (_, n) => Math.abs(sign * (rows[from + n + 1].fold - to) - left(x, v, other, (n + 1) * STEP))));
      // Down again the load that is there sets how fast the legs may start, so they are a few millimetres late.
      expect(off(pace), what).toBeLessThan(sign > 0 ? 0.0015 : 0.008);
      expect(off(18 - pace), what).toBeGreaterThan(0.012);
      for (let n = at(1.8); n < rows.length; n += 1) {
        expect(Math.abs(rows[n].fold - rows[n - 1].fold), `${what}, ${n}`).toBeLessThan((Math.max(Math.abs(rows[n].rate), Math.abs(rows[n - 1].rate)) + 0.02) * STEP);
        expect(Math.abs(rows[n].speed - rows[n - 1].speed) / STEP / 9.81, `${what}, ${n}`).toBeLessThan(0.9);
      }
    }
  });
});

describe('the legs in a turn (`?legPace=crouch`): slow on a way up that began with Crouch held', () => {
  /** Every case with the stick hard over; the first two also with it hardly over, to the other side, and after the pop-up. */
  const WAYS: [number, boolean, number][] = [[1, false, 9], [-HARDLY, false, 2], [-1, true, 2]];
  const apart = (a: Ride, b: Ride): number => Math.max(...a.rows.map((row, n) => Math.abs(row.fold - b.rows[n].fold)));
  const three = (hands: Hands, seconds = 3, lying = false): Ride[] => [HELD, RISE, FEET].map((options) => ride(options, hands, { seconds, lying }));

  it("is today's surfer in every number of a ride without Crouch, whatever Compress does in the turn", () => {
    for (const [steer, lying, first] of WAYS) {
      const out = hold('steer', 1, 2.4, steer);
      const cases: [string, Hands][] = [
        ['let go in the turn', all(hold('compress', 0.3, 1.4), out)], ['with the stick', all(hold('compress', 0.3, 1), out)], ['by the trigger', all(ramp('compress', 0.3, 1.4), out)],
        ['let go half', all((t) => ({ compress: t < 0.3 ? 0 : t < 1.4 ? 1 : 0.4 }), out)], ['pulsed', all(hold('compress', 0.3, 1.2), (t) => (t >= 1.5 ? hold('compress', 1.5, 1.8)(t) : {}), out)],
      ];
      for (const [name, hands] of cases.slice(0, first)) {
        const [held, slow, feet] = three(hands, 2.6, lying);
        const what = `${name}, ${steer}, ${lying ? 'lying' : 'standing'}`;
        for (const { all: row } of held.rows) for (const x of row) expect(Number.isFinite(x), what).toBe(true);
        expect(numbers(held), what).toEqual(numbers(feet));
        // And `rise` is slow there.
        expect(apart(slow, feet), what).toBeGreaterThan(0.004);
      }
    }
  });

  it('is `rise` in every number with Crouch held as Compress is let go: held all along, a little of it, pressed as the stick is out, and let go on the way up, at once or by a key', () => {
    for (const [steer, lying, first] of WAYS) {
      const out = hold('steer', 1, 2.4, steer);
      const cases: [string, Hands, boolean][] = [
        ['held all along', all(hold('crouch', 0.2), hold('compress', 0.3, 1.4), out), true], ['by the trigger', all(hold('crouch', 0.2), ramp('compress', 0.3, 1.4), out), true],
        ['pulsed', all(hold('crouch', 0.2), hold('compress', 0.3, 1.2), (t) => (t >= 1.5 ? hold('compress', 1.5, 1.8)(t) : {}), out), true], ['a little of it', all(hold('crouch', 0.2, 9, 0.1), hold('compress', 0.3, 1.4), out), true],
        ['pressed in the turn', all(hold('crouch', 1.2), hold('compress', 0.3, 1.4), out), true], ['alone', all(hold('crouch', 0.3), out), false],
        ['let go 0.1 s on', all(hold('crouch', 0.2, 1.5), hold('compress', 0.3, 1.4), out), true], ['let go 0.4 s on', all(hold('crouch', 0.2, 1.8), hold('compress', 0.3, 1.4), out), true],
        ['let go by a key', all(ramp('crouch', 0.2, 1.5), hold('compress', 0.3, 1.4), out), true],
      ];
      for (const [name, hands, slower] of cases.slice(0, first)) {
        const [held, slow, feet] = three(hands, 2.6, lying);
        const what = `${name}, ${steer}, ${lying ? 'lying' : 'standing'}`;
        expect(numbers(held), what).toEqual(numbers(slow));
        if (slower) expect(apart(held, feet), what).toBeGreaterThan(0.004);
      }
    }
  });

  it("Crouch pressed and let go within one turn: down and up at today's pace, at once and by a key, where `rise` comes up at half of it", () => {
    for (const steer of [HARDLY, -HARDLY]) for (const [name, key] of [['at once', hold], ['by a key', ramp]] as [string, typeof ramp][]) for (const long of [0.15, 0.4, 0.8]) {
      const hands = all(key('crouch', 1.8, 1.8 + long), hold('steer', 1.5, 9, steer));
      const [held, slow, feet] = three(hands, 4);
      const what = `${name}, ${long}, ${steer}`;
      const from = at(1.8 + long) - 1;
      const [x, v] = [held.rows[from].fold, held.rows[from].rate];
      expect(x, what).toBeGreaterThan(0.02);
      // Down in every number as today, for as long as the legs go down; up as today's from there.
      const down = feet.rows.findIndex((row, n) => n > at(1.8) && row.rate > 0);
      expect(numbers(held).slice(0, Math.min(down, from + 1)), what).toEqual(numbers(feet).slice(0, Math.min(down, from + 1)));
      expect(apart(held, feet), what).toBeLessThan(0.002);
      expect(apart(held, slow), what).toBeGreaterThan(0.01);
      if (key === hold) {
        const off = (r: Ride, pace: number): number => Math.max(...rise(x, v, pace).map((y, n) => Math.abs(r.rows[from + n + 1].fold - y)));
        expect(off(held, 12), what).toBeLessThan(0.0025);
        expect(off(slow, 6), what).toBeLessThan(0.0025);
      }
    }
  });

  it('keeps the pace the way up began with until the legs are there or are pressed down again; the feet are never lighter than today, and nothing jumps', () => {
    const [R2, UP] = [hold('compress', 0.5, 2), 2 - STEP];
    for (const steer of [HARDLY, -HARDLY]) {
      const out = hold('steer', 1.8, 9, steer);
      const pace = (r: Ride, from: number, to: number): string => {
        const [x, v] = [r.rows[at(from)].fold - to, r.rows[at(from)].rate];
        const off = (p: number): number => Math.max(...rise(x, v, p).map((y, n) => Math.abs(r.rows[at(from) + n + 1].fold - to - y)));
        return off(6) < 0.004 && off(12) > 0.008 ? 'half' : off(12) < 0.004 && off(6) > 0.008 ? 'whole' : `neither, ${off(6)}, ${off(12)}`;
      };
      // Crouch let go on the way up: half the pace to the end. Once the legs are there it begins a new way, at today's.
      for (const [after, is] of [[0.1, 'half'], [0.2, 'half'], [0.3, 'half'], [0.5, 'half'], [1, 'whole']] as [number, string][]) {
        const [held, , feet] = three(all(hold('crouch', 0.5, 2 + after), R2, out), 4.2);
        const what = `let go ${after} after, ${steer}`;
        expect(pace(held, UP + after, 0), what).toBe(is);
        expect(extent(held.rows, 1.8, 4.2)[0], what).toBeGreaterThan(extent(feet.rows, 1.8, 4.2)[0] - 0.005);
        if (after <= 0.3) expect(extent(held.rows, 1.8, 4.2)[0], what).toBeGreaterThan(0.65);
        for (let n = at(1.8); n < held.rows.length; n += 1) {
          const [a, b] = [held.rows[n - 1], held.rows[n]];
          expect(Math.abs(b.fold - a.fold), `${what}, ${n}`).toBeLessThan((Math.max(Math.abs(b.rate), Math.abs(a.rate)) + 0.02) * STEP);
          expect(Math.abs(b.speed - a.speed) / STEP / 9.81, `${what}, ${n}`).toBeLessThan(0.9);
        }
      }
      // Crouch pressed on the way up out of Compress alone: today's to the end, in every number.
      const [late, , feet] = three(all(hold('crouch', 2.1), R2, out), 4);
      expect(numbers(late), `pressed on the way, ${steer}`).toEqual(numbers(feet));
      // Pressed down on the way, and let go again without Crouch: a new way, at today's pace.
      const [again, slow, old] = three(all(hold('crouch', 0.5, 2.3), R2, hold('compress', 2.2, 2.8), out), 4).map((r) => r.rows.slice(at(2.8)).map((row) => row.fold));
      const gap = (other: number[]): number => Math.max(...again.map((fold, n) => Math.abs(fold - other[n])));
      expect(gap(old), `${steer}`).toBeLessThan(0.002);
      expect(gap(slow), `${steer}`).toBeGreaterThan(0.01);
      // And let go before the legs are down: what counts is what is held on the way down, not what the way up before began with.
      for (const until of [2.25, 9]) {
        const read: boolean[] = [];
        ride(HELD, all(hold('crouch', 0.5, until), R2, hold('compress', 2.2, 2.35), out), { seconds: 2.6, set: (rider: Any, t: number): void => { read[at(t)] ??= rider.wayInCrouch; } });
        expect([2.15, 2.3, 2.4, 2.5].map((t) => read[at(t)]), `${until}, ${steer}`).toEqual(until < 9 ? [true, false, false, false] : [true, true, true, true]);
      }
    }
  });
});

describe('the legs in a turn (`?legPace=turn`, `rise` and `crouch`): the quick way up keeps its window', () => {
  /** A turn from 1.5 to 2.5 s with Crouch and Compress held since 0.5: whether the surfer comes up the quick way after it, by how long before the stick `what` is let go. */
  const comesUp = (options: RideSessionOptions, before: number, what: 'R2' | 'both' | 'a tap of R2', steer = 1): boolean => {
    const end = 2.5 - before;
    const { rows } = ride(options, all(hold('steer', 1.5, 2.5, steer), hold('crouch', 0.5, what === 'both' ? end : 9), hold('compress', what === 'a tap of R2' ? end - 0.2 : 0.5, end)), { seconds: 3.1 });
    expect(Math.abs(rows[at(2.5) - 1].lean), `${what}, ${before}`).toBeGreaterThan(20);
    return rows.some((row) => row.up);
  };

  it("starts nothing with R2 let go 0.4 s before the stick, and starts as today with 0.2 s, to either side", () => {
    for (const steer of [1, -1]) {
      expect([FEET, TURN, RISE, HELD].map((options) => comesUp(options, 0.4, 'R2', steer)), `${steer}`).toEqual([false, false, false, false]);
      for (const before of [0.2, 0.1, 0]) expect([FEET, TURN, RISE, HELD].map((options) => comesUp(options, before, 'R2', steer)), `${steer}, ${before}`).toEqual([true, true, true, true]);
    }
  });

  it('starts it at the same let-gos as today, two steps at the end of the window aside: R2 over a held Crouch, both together, and a tap of R2 in the turn', () => {
    for (const [what, window] of [['R2', 20], ['both', 37], ['a tap of R2', 18]] as ['R2' | 'both' | 'a tap of R2', number][]) {
      // One window: it starts up to some time before the stick, and not before that. Its end, in steps.
      const [today, turn, rise, held] = [FEET, TURN, RISE, HELD].map((options) => {
        let [starts, not] = [0, 64];
        expect([comesUp(options, 0, what), comesUp(options, not * STEP, what)], what).toEqual([true, false]);
        while (not - starts > 1) { const n = (starts + not) >> 1; if (comesUp(options, n * STEP, what)) starts = n; else not = n; }
        return not;
      });
      expect(Math.abs(today - window), what).toBeLessThanOrEqual(1);
      expect(Math.abs(turn - today), what).toBeLessThanOrEqual(2);
      expect(Math.abs(rise - today), what).toBeLessThanOrEqual(2);
      expect(Math.abs(held - today), what).toBeLessThanOrEqual(2);
    }
  });

  it("reads it off legs at the old pace: they go as today's do, from the place and the rate the real ones have as the stick goes out", () => {
    for (const [name, hands] of [['let go', letGo(2, hold('steer', 2.1, 9, HARDLY))], ['pressed', press(2, hold('steer', 2.1, 9, HARDLY))], ['a tap', all(hold('crouch', 0.5), hold('compress', 2, 2.2), hold('steer', 2.1, 9, HARDLY))]] as [string, Hands][]) {
      const old: number[] = [];
      ride(TURN, hands, { set: (rider: Any, t: number): void => { old[at(t)] ??= rider.oldLegs.on ? -rider.oldLegs.rest : Number.NaN; } });
      const today = ride(FEET, hands).rows;
      expect(old[at(2.1)], name).toBeNaN();
      for (let n = at(2.1) + 1; n < old.length; n += 1) expect(Math.abs(old[n] - today[n - 1].fold), `${name}, ${n}`).toBeLessThan(0.0015);
    }
  });

  it('keeps the fold the legs really have then, not that of legs at the old pace', () => {
    let old = 0;
    const hands = all(hold('crouch', 0.5, 2.1), hold('compress', 0.5, 2.1), hold('steer', 1.5, 2.5));
    const { rows } = ride(TURN, hands, { seconds: 3.2, set: (rider: Any, t: number): void => { if (t < 2.5 - EPS) old = -rider.oldLegs.rest; } });
    const from = rows.findIndex((row) => row.up);
    expect(from).toBe(at(2.5));
    const kept = rows[from - 1].fold;
    // They swing a centimetre past it and come back to it, for as long as he leans.
    const upright = rows.findIndex((row, n) => n > from && Math.abs(row.lean) <= 12);
    expect(upright - from).toBeGreaterThan(30);
    for (const row of rows.slice(from, upright)) expect(Math.abs(row.fold - kept)).toBeLessThan(0.015);
    for (const row of rows.slice(from + 24, upright)) expect(Math.abs(row.fold - kept)).toBeLessThan(0.003);
    expect(kept - old).toBeGreaterThan(0.01);
  });

  it('with `rise` they go along from the first step up, not from the stick on', () => {
    const on: boolean[] = [];
    const seen = (rider: Any, t: number): void => { on[at(t)] ??= rider.oldLegs.on; };
    ride(RISE, press(2, hold('steer', 1.9, 9, HARDLY)), { seconds: 2.3, set: seen });
    expect(on.slice(at(1.9)).some(Boolean)).toBe(false);
    on.length = 0;
    ride(RISE, letGo(2.2, hold('steer', 1.9, 9)), { seconds: 2.5, set: seen });
    expect(on[at(2.2)]).toBe(false);
    expect(on[at(2.2) + 1]).toBe(true);
  });

  it.each([TURN, RISE, HELD])('carries nothing on: the legs at the old pace go with the stick, and a second ride starts clean', (TURN) => {
    const used = new RideSession(TURN);
    const rider: Any = used.rider;
    // Let go in the turn, and the ride ends there.
    ride(TURN, letGo(2.4, hold('steer', 1.5, 2.5)), { seconds: 2.5, used });
    expect(rider.oldLegs.on).toBe(true);
    const hands = letGo(1.4, hold('steer', 1.2, 1.9));
    const [second, fresh] = [ride(TURN, hands, { used, seconds: 2.4 }), ride(TURN, hands, { seconds: 2.4 })];
    // As on a fresh board but for the last digits (the session's own); legs left over from the first ride would be centimetres. (The last digits grow in the turn, to 5e-6, today and with the switch, and the same whatever the first ride was.)
    for (let n = 0; n < fresh.rows.length; n += 1) for (let k = 0; k < fresh.rows[n].all.length; k += 1) expect(Math.abs(second.rows[n].all[k] - fresh.rows[n].all[k]), `step ${n}, number ${k}`).toBeLessThan(2e-5);
    // Back in the middle with nothing let go any more, they are gone.
    expect(rider.oldLegs.on).toBe(false);
    ride(TURN, letGo(2.4, hold('steer', 1.5, 2.5)), { seconds: 2.5, used });
    expect(rider.oldLegs.on).toBe(true);
    used.place({ x: 0, z: 0, heading: 0, speed: 11, phase: 'standing' }, new PlaneWater());
    expect(rider.oldLegs.on).toBe(false);
    // Snap takes them away too.
    ride(TURN, all(letGo(2.4, hold('steer', 1.5, 9)), hold('snap', 2.45)), { seconds: 2.45, used });
    expect(rider.oldLegs.on).toBe(true);
    ride(TURN, all(letGo(2.4, hold('steer', 1.5, 9)), hold('snap', 2.45)), { seconds: 2.5, used });
    expect(rider.oldLegs.on).toBe(false);
  });
});

describe('the legs in a turn (`?legPace=turn`): the way to the game', () => {
  it("reaches the game's own surfer through the runner, and the stability report's", () => {
    const sea: SurfZoneConfig = {
      spot: 'point', seed: 3, significantHeight: 1.4, peakPeriod: 9, directionDegrees: 20, spreading: 24, tide: 0,
      componentCount: 12, alongShore: 40, dx: 1, fineSpacing: 1, coarseSpacing: 4, spinUpPeriods: 1, rider: 'new', waterPicture: 'face',
    };
    const legs = (config: SurfZoneConfig): unknown[] => { const rider = new SurfZoneRunner(config, { rider: true }, 'warm').session!.rider as Any; return [rider.legsWait, rider.legsSlow, rider.foldsSlow, rider.slowInCrouch]; };
    expect(legs({ ...sea, legPace: 'turn' })).toEqual([true, true, true, false]);
    expect(legs({ ...sea, legPace: 'rise' })).toEqual([true, true, false, false]);
    expect(legs({ ...sea, legPace: 'crouch' })).toEqual([true, true, false, true]);
    expect(legs({ ...sea, legPace: 'feet' })).toEqual([true, false, false, false]);
    expect(legs(sea)).toEqual([false, false, false, false]);
    const script = readFileSync(new URL('../../scripts/stability-ride.ts', import.meta.url), 'utf8');
    const keys = script.slice(script.indexOf('const RIDER_KEYS = ['));
    expect(keys.slice(0, keys.indexOf('] as const'))).toMatch(/'legPace'/);
  });
});
