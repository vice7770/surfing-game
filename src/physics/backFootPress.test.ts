/**
 * The press of the back foot (`?backFoot=press`; `docs/research/stability/water-picture/BRIEF-8.md`, `BRIEF-8b.md` and `BRIEF-8c.md`): the rule of the weight's place, and the rider under it on flat water.
 */
import { describe, expect, it } from 'vitest';
import type { AttachedRiderOptions } from './AttachedRider';
import { BackFootPress } from './backFootPress';
import { PlaneWater } from './PlaneWater';
import { DEFAULT_WEIGHTS } from './predictiveBalance';
import { RideSession, type RideInput } from './RideSession';
import { WaterPictureController } from './waterPicture';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const STEP = 1 / 60;
const deg = (a: number): number => (a * Math.PI) / 180;
const n = (t: number): number => Math.round(t / STEP);

describe('where a press has the weight', () => {
  interface Moment { down?: boolean; able?: boolean; ready?: boolean; steer?: number; lean?: number; trimmed?: number; nose?: number; speed?: number }
  /** The place, cm, and the rest of the press, step by step. */
  const run = (time: number, at: (t: number) => Moment): { place: number; on: boolean; lets: number }[] => {
    const press = new BackFootPress();
    return Array.from({ length: n(time) }, (_, k) => {
      const { down = false, able = true, ready = true, steer = 0, lean = 0, trimmed = 0, nose = 0, speed = 6 } = at(k * STEP + 1e-6);
      press.step(STEP, { down, able, ready, steer, lean: deg(lean), trimmed, nose, speed });
      return { place: press.place * 100, on: press.on, lets: press.lets };
    });
  };
  const held = (from: number, to: number) => (t: number): boolean => t >= from && t < to;

  it('does nothing before he is ready: a button still down starts it then, a tap let go more than 0.4 s before does not', () => {
    const ready = (t: number): boolean => t >= 0.8;
    const still = run(2, (t) => ({ down: held(0.1, 1)(t), ready: ready(t) }));
    for (const r of still.slice(0, n(0.8))) expect(r).toMatchObject({ place: 0, on: false });
    expect(still[n(0.8)]).toMatchObject({ on: true });
    expect(still[n(1.1)].place).toBeLessThan(-10);
    // A tap within 0.4 s of it still makes the move, an older one doesn't.
    expect(run(1.2, (t) => ({ down: held(0.5, 0.52)(t), ready: ready(t) }))[n(1.1)].place).toBeLessThan(-10);
    for (const r of run(2, (t) => ({ down: held(0.3, 0.32)(t), ready: ready(t) }))) expect(r).toMatchObject({ place: 0, on: false });
  });

  it('goes 15 cm back and comes home as a spring without a swing, 9 times a second, and is on all the way', () => {
    const rows = run(2.5, (t) => ({ down: held(0, 0.9)(t) }));
    // The spring's own sum, step by step.
    let [x, v] = [0, 0];
    for (const [k, r] of rows.entries()) {
      v += (81 * ((k * STEP < 0.9 - 1e-6 ? -15 : 0) - x) - 18 * v) / 60;
      x += v / 60;
      expect(r.place, `${k}`).toBeCloseTo(x, 9);
      expect(r.on).toBe(k * STEP < 0.9 - 1e-6 || Math.abs(x) > 0.5);
    }
    expect(rows[n(0.2)].place).toBeLessThan(-8);
    expect(rows[n(0.89)].place).toBeLessThan(-14.9);
    expect(rows[n(1.8)].on).toBe(false);
  });

  it('never goes past 15 cm or past home, whatever the button, the stick and the nose do', () => {
    let seed = 7;
    const next = (): number => { seed = (seed * 48271) % 2147483647; return seed / 2147483647; };
    for (let ride = 0; ride < 60; ride += 1) {
      const every = 2 + Math.floor(next() * 20);
      let now: Moment = {};
      let last = 0;
      const rows = run(6, () => {
        if (next() < 1 / every) now = { down: next() < 0.6, able: next() < 0.95, steer: next() < 0.4 ? 0 : next() * 2 - 1, lean: 60 * next() - 30, nose: 16 * next() - 4, speed: 5 + 6 * next(), trimmed: next() < 0.3 ? 0.12 * next() - 0.06 : 0 };
        return now;
      });
      for (const r of rows) {
        expect(r.place).toBeGreaterThanOrEqual(-15 - 1e-9);
        expect(r.place).toBeLessThanOrEqual(1e-9);
        expect(Math.abs(r.place - last)).toBeLessThan(1);
        last = r.place;
      }
    }
  });

  it('goes all of the way with the nose at 2 degrees or less, half at 5, none from 8 on', () => {
    for (const [nose, cm] of [[-10, 15], [2, 15], [5, 7.5], [8, 0], [20, 0]] as const) {
      const rows = run(0.95, () => ({ down: true, nose }));
      expect(rows[n(0.9)].place, `${nose}`).toBeCloseTo(-cm, 0);
      expect(rows[n(0.9)].lets).toBeCloseTo(cm / 15, 12);
      expect(rows[n(0.9)].on).toBe(true);
    }
  });

  it('goes all of the way up to 7 m/s through the water, half at 8, none from 9 on, and never further than the nose lets it', () => {
    for (const [speed, cm] of [[0, 15], [7, 15], [8, 7.5], [9, 0], [12, 0]] as const) {
      const rows = run(0.95, () => ({ down: true, speed }));
      expect(rows[n(0.9)].place, `${speed}`).toBeCloseTo(-cm, 0);
      expect(rows[n(0.9)].lets).toBeCloseTo(cm / 15, 12);
      expect(rows[n(0.9)].on).toBe(true);
    }
    // The smaller of the two shares.
    expect(run(0.5, () => ({ down: true, speed: 8, nose: 3.5 }))[n(0.4)].lets).toBeCloseTo(0.5, 12);
    expect(run(0.5, () => ({ down: true, speed: 7.5, nose: 5 }))[n(0.4)].lets).toBeCloseTo(0.5, 12);
    // The weight comes home while the board gains speed, and goes back as it slows down.
    const faster = run(0.95, (t) => ({ down: true, speed: t < 0.4 ? 6 : 10 }));
    expect(faster[n(0.39)].place).toBeLessThan(-12);
    expect(faster[n(0.9)].place).toBeGreaterThan(-1);
    expect(faster[n(0.9)].on).toBe(true);
    // Water that gives no number leaves the speed as it was.
    expect(run(0.5, (t) => ({ down: true, speed: t < 0.2 ? 8 : Number.NaN }))[n(0.4)]).toMatchObject({ lets: expect.closeTo(0.5, 12) });
  });

  it('counts a nose on its way up 0.15 s ahead, and reads it afresh with each press', () => {
    // 10 degrees a second from 0: at 0.5 s it stands at 5 and counts as 6.5.
    const rising = run(0.8, (t) => ({ down: true, nose: 10 * t }));
    expect(rising[n(0.5)].lets).toBeCloseTo((8 - 6.5) / 6, 4);
    expect(run(0.8, (t) => ({ down: true, nose: 10 - 10 * t }))[n(0.5)].lets).toBeCloseTo((8 - 3.5) / 6, 4);
    // The first step has no rate yet, also in a second press after the nose has come up by 5 degrees.
    const twice = run(1, (t) => ({ down: held(0, 0.2)(t) || held(0.5, 1)(t), nose: t < 0.5 ? 0 : 5 }));
    expect(twice[0].lets).toBe(1);
    expect(twice[n(0.5)].lets).toBeCloseTo(0.5, 12);
    expect(twice[n(0.5) + 1].lets).toBeCloseTo(0.5, 12);
    // A jump while the button is down is a rate: 5 degrees in a step count 0.3 of it, then less.
    const once = run(1, (t) => ({ down: true, nose: t < 0.5 ? 0 : 5 }));
    expect(once[n(0.5)].lets).toBe(0);
    expect(once[n(0.9)].lets).toBeCloseTo(0.5, 3);
    // Water that gives no number leaves the nose where it was.
    expect(run(0.5, (t) => ({ down: true, nose: t < 0.2 ? 5 : Number.NaN }))[n(0.4)]).toMatchObject({ lets: expect.closeTo(0.5, 12) });
  });

  it('brings the weight home with the stick let go in a turn until he leans under 12 degrees, and back again with the button still down', () => {
    const lean = (t: number): number => (t < 0.6 ? 20 : 11);
    const rows = run(1, (t) => ({ down: true, steer: t < 0.35 ? 1 : 0, lean: lean(t) }));
    const share = 2 / 3;
    expect(rows[n(0.34)].place).toBeLessThan(-8 * share);
    for (let k = n(0.4); k < n(0.6); k += 1) expect(rows[k].place).toBeGreaterThan(rows[k - 1].place);
    for (let k = n(0.65); k < n(0.95); k += 1) expect(rows[k].place).toBeLessThan(rows[k - 1].place);
    expect(rows[n(0.5)].on).toBe(true);
    expect(rows[n(0.95)].place).toBeLessThan(-8 * share);
    // With the stick in the middle from the start, the lean brings nothing home.
    const straight = run(0.9, (t) => ({ down: true, lean: t < 0.3 ? 5 : 20 }));
    for (let k = 1; k < straight.length; k += 1) expect(straight[k].place).toBeLessThan(straight[k - 1].place);
  });

  it('counts for a second, and for one press however long the button is down', () => {
    const rows = run(5, (t) => ({ down: held(0, 3)(t) || held(3.2, 3.7)(t) }));
    expect(rows[n(1) - 1].place).toBeLessThan(-14.9);
    for (const r of rows.slice(n(1.8), n(3.2))) expect(r.on).toBe(false);
    expect(rows[n(3.7) - 1].place).toBeLessThan(-13);
  });

  it('waits for the lean to the stick, 0.4 s at most once it is let go, and goes back for 0.35 s at least', () => {
    const late = run(1.5, (t) => ({ down: held(0, STEP)(t), steer: 1, lean: t < 0.3 ? -10 : 5 }));
    expect(late[n(0.3) - 1].place).toBe(0);
    for (let k = n(0.3); k < n(0.65); k += 1) expect(late[k].place).toBeLessThan(late[k - 1].place);
    expect(late[n(0.65) + 2].place).toBeGreaterThan(late[n(0.65)].place);
    for (const r of run(1.5, (t) => ({ down: held(0, STEP)(t), steer: 1, lean: t < 0.45 ? -10 : 5 }))) expect(r.place).toBe(0);
    // Held longer, it still can. With the stick in the middle, under 12 degrees.
    expect(run(1, (t) => ({ down: true, steer: 1, lean: t < 0.45 ? -10 : 5 }))[n(0.85)].place).toBeLessThan(-12);
    expect(run(0.5, () => ({ down: true, lean: 11 }))[n(0.4)].place).toBeLessThan(-12);
    expect(run(0.5, () => ({ down: true, lean: 13 }))[n(0.4)].place).toBe(0);
  });

  it('goes less far in a deep lean: all of it at 10 degrees, half at 25, none from 40', () => {
    const all = run(0.5, () => ({ down: true, steer: 1, lean: 10 }))[n(0.4)].place;
    for (const [lean, share] of [[25, 0.5], [40, 0], [60, 0]] as const) expect(run(0.5, () => ({ down: true, steer: 1, lean }))[n(0.4)].place).toBeCloseTo(share * all, 9);
  });

  it('adds nothing to a right stick held back, and goes its own way from one held forward', () => {
    const at = (trimmed: number): number => run(0.95, () => ({ down: true, trimmed }))[n(0.9)].place;
    expect(at(-0.063)).toBeCloseTo((at(0) * 8.7) / 15, 9);
    expect(at(0.063)).toBe(at(0));
  });

  it('comes home once the surfer can make no such move, and needs a new press after it', () => {
    const rows = run(3, (t) => ({ down: held(0, 0.9)(t) || held(1.8, 2.5)(t), able: t < 0.4 || t >= 0.5 }));
    expect(rows[n(0.39)].place).toBeLessThan(-12);
    expect(rows[n(1.2)].on).toBe(false);
    expect(rows[n(1.75)].place).toBeCloseTo(0, 2);
    expect(rows[n(2.4)].place).toBeLessThan(-14);
    // Pressed while he can't: nothing, also after.
    for (const r of run(1.5, (t) => ({ down: held(0, 0.9)(t), able: t >= 0.2 }))) expect(r).toMatchObject({ place: 0, on: false });
  });

  it('is gone at once with `clear`, and a button still down is an old press', () => {
    const press = new BackFootPress();
    const step = (down: boolean): void => press.step(STEP, { down, able: true, ready: true, steer: 0, lean: 0, trimmed: 0, nose: 0, speed: 6 });
    for (let k = 0; k < 15; k += 1) step(true);
    expect(press.place).toBeLessThan(-0.05);
    press.clear(true);
    expect([press.place, press.pace, press.on, press.since]).toEqual([0, 0, false, Number.POSITIVE_INFINITY]);
    step(true);
    expect([press.place, press.on]).toEqual([0, false]);
    step(false);
    for (let k = 0; k < 50; k += 1) step(true);
    expect(press.place).toBeLessThan(-0.145);
  });
});

describe('the balance under a press', () => {
  /** Ticks of a ride that leans and turns, with a press on in every second half second, mirrored with `side` −1. */
  const run = (side: number, press = true): number[][] => {
    const c = new WaterPictureController({ ...DEFAULT_WEIGHTS, bias: [], twistLegs: 'braced' } as Any, 'tan', 'face');
    return Array.from({ length: 300 }, (_, k) => {
      const on = press && k % 60 >= 30;
      Object.assign(c, { station: on ? -0.06 : 0, waterTilt: side * deg(10) * Math.sin(k / 40) });
      const s = (f: number, a: number): number => side * deg(a) * Math.sin(k / f);
      return [...c.tick([s(20, 10), 0, s(25, 25), 0, s(30, 20), s(15, 4), 0, 0, 0], 8 + Math.sin(k / 50), 0.15, s(35, 30), 0, { ankle: 0.25, twist: 60 }, 0.1), ...c.predicted];
    });
  };

  it('C3: gives the mirrored command for the mirrored ride, to 1e-9, and another one than without the press', () => {
    const [left, right, without] = [run(1), run(-1), run(1, false)];
    left.forEach((row, k) => row.forEach((v, i) => expect(Math.abs(v + right[k][i]), `${k} ${i}`).toBeLessThan(1e-9)));
    expect(left.slice(0, 30)).toEqual(without.slice(0, 30));
    expect(left[45]).not.toEqual(without[45]);
  });

  it('C6: makes the second set of designs while the rider lies down, and only with the press', () => {
    const made = (c: WaterPictureController): number => Object.keys((c.water as Any).table(0.3).made).length;
    const weights = { ...DEFAULT_WEIGHTS, bias: [], rho: DEFAULT_WEIGHTS.rho * 1.0000001, twistLegs: 'braced' } as Any;
    const without = new WaterPictureController(weights, 'tan', 'face');
    for (let k = 0; k < 1000; k += 1) without.getReady();
    expect(made(without)).toBe(0);
    const c = new WaterPictureController(weights, 'tan', 'face');
    c.presses = true;
    // The earliest stand on the recorded seas comes 410 steps after the surfer is put in the water.
    for (let k = 0; k < 400; k += 1) c.getReady();
    expect(made(c)).toBe(180);
    // No place between 4 and 11 m/s that a press reads is left to make.
    for (let k = 0; k < 400; k += 1) {
      const at = (f: number): number => (k * f) % 1;
      Object.assign(c, { station: -0.1 * at(0.618) });
      c.tick([0, 0, 0.3, 0, 0, 0, 0, 0, 0], 4 + 7 * at(0.414), 0.3 * at(0.732), 0.3, 0, { ankle: 0.25, twist: 60 }, 0.2 * at(0.236));
    }
    expect(made(c)).toBe(180);
  });
});

describe('the rider who presses the back foot (`?backFoot=press`)', () => {
  const HIS = {
    rider: 'new', feltFrame: 'deck', riderBody: 'two', stanceReach: 'keep', plantFloor: '6', flows: 'three', legTwist: 'braced', frontPump: 'legs', reverseDip: 'sink-pace-compress',
    fastRail: 'on', bothHeld: 'deeper', waterPicture: 'face', standRise: 'gentle', balanceKnees: 'off', legPace: 'feet', comeUp: 'quick', backFoot: 'press',
  } as const;
  const ride = (time: number, at: (t: number) => Partial<RideInput>, options: Partial<Record<keyof AttachedRiderOptions, unknown>> = {}, speed = 10) => {
    const session = new RideSession({ ...HIS, ...options } as Any);
    const water = new PlaneWater();
    session.place({ x: 0, z: 0, heading: 0, speed, phase: 'standing' }, water);
    const rider: Any = session.rider;
    const rows: { lean: number; nose: number; place: number; on: boolean; up: boolean; legs: number; body: number[]; state: number[] }[] = [];
    for (let k = 0; k < n(time); k += 1) {
      session.step(STEP, water, { paddle: false, popUp: false, steer: 0, ...at(k * STEP + 1e-6) });
      const { board } = session;
      const q = board.orientation;
      const state = [...board.position.toArray(), ...board.velocity.toArray(), ...rider.position.toArray(), ...rider.velocity.toArray(), rider.bank.angle, rider.twistBody.angle, rider.leg.rest];
      expect(state.every(Number.isFinite), `${k}`).toBe(true);
      rows.push({
        lean: rider.bank.angle / deg(1), nose: Math.atan2(2 * (q.x * q.z + q.w * q.y), 1 - 2 * (q.x * q.x + q.y * q.y)) / deg(1), place: (rider.press?.place ?? 0) * 100, on: rider.press?.on ?? false,
        up: rider.comingUp, legs: -rider.leg.rest, body: [rider.standingBody.goPlace, rider.standingBody.goPace, rider.waterBalance?.station ?? 0], state,
      });
    }
    return { session, rider, rows };
  };
  const between = (t: number, from: number, to: number): boolean => t >= from && t < to;

  it('begins a turn sooner in every stance', () => {
    for (const stance of [{ compress: 1 }, { crouch: 1 }, {}]) {
      const turn = (press: boolean) => ride(2, (t) => ({ steer: t >= 1 ? 1 : 0, ...stance, backFoot: press && between(t, 1, 1.4) })).rows;
      const [alone, pressed] = [turn(false), turn(true)];
      expect(pressed.slice(0, n(1))).toEqual(alone.slice(0, n(1)));
      expect(Math.abs(pressed[n(1.8)].nose)).toBeGreaterThan(Math.abs(alone[n(1.8)].nose) + 1);
    }
  });

  it('has the weight back at 8 m/s and not at 10', () => {
    // The board placed on flat water at 10 m/s does 8 at the press, the one placed at 12 does 10.
    const furthest = (speed: number): number => Math.min(...ride(1.6, (t) => ({ steer: t >= 1 ? 1 : 0, backFoot: between(t, 1, 1.4) }), {}, speed).rows.map((row) => row.place));
    expect(furthest(10)).toBeLessThan(-3);
    expect(furthest(12)).toBeGreaterThan(-0.5);
  });

  it('reads the nose and the speed on every step of a press that waits for the lean with the button already up', () => {
    const session = new RideSession(HIS as Any);
    const water = new PlaneWater();
    session.place({ x: 0, z: 0, heading: 0, speed: 10, phase: 'standing' }, water);
    const rider: Any = session.rider;
    const rule = new BackFootPress();
    const [from, up] = [n(0.5), n(0.6)];
    let began = -1;
    let least = 0;
    for (let k = 0; k < n(2); k += 1) {
      const down = k >= from && k < up;
      const steer = k >= from ? 1 : 0;
      const { nose, speed } = rider.overWater(session.board, water) as { nose: number; speed: number };
      // The right stick stays in the middle.
      rule.step(STEP, { down, able: true, ready: true, steer, lean: rider.bank.angle, trimmed: 0, nose, speed });
      session.step(STEP, water, { paddle: false, popUp: false, steer, backFoot: down });
      expect(Math.abs(rider.press.place - rule.place), `${k}`).toBeLessThan(1e-9);
      if (began < 0 && rider.press.place < 0) {
        began = k;
        // With the nose at 0 a step that isn't read would look the same.
        expect(Math.abs(nose)).toBeGreaterThan(0.5);
      }
      least = Math.min(least, rider.press.place);
    }
    expect(began).toBeGreaterThan(up);
    expect(least).toBeLessThan(-0.01);
    expect(rider.press.on).toBe(false);
  });

  it('is the same to the left and to the right', () => {
    // In Compress the two part after half a second with the press and without it: the rider breaks a tie there.
    for (const [compress, until] of [[0, 2], [1, 1.5]]) {
      const turn = (side: number) => ride(until, (t) => ({ steer: t >= 1 ? side : 0, compress, backFoot: between(t, 1, 1.4) })).rows;
      const [left, right] = [turn(1), turn(-1)];
      for (let k = 0; k < left.length; k += 1) {
        expect(right[k].lean, `${k}`).toBeCloseTo(-left[k].lean, 9);
        expect(right[k].place).toBeCloseTo(left[k].place, 9);
      }
    }
  });

  it('changes no digit while the button is up, nor with it down where the press is not live', () => {
    const drive = (press: boolean) => (t: number) => ({ steer: between(t, 0.5, 1.3) ? 1 : 0, compress: t >= 0.5 && t < 1.4 ? 1 : 0, ...(press ? { backFoot: between(t, 0.6, 1) } : {}) });
    const states = (press: boolean, options: object) => ride(2, drive(press), options).rows.map((r) => r.state);
    expect(states(false, {})).toEqual(states(false, { backFoot: undefined }));
    for (const options of [{ backFoot: undefined }, { backFoot: 'on' }, { comeUp: undefined }, { waterPicture: 'on' }, { rider: undefined, waterPicture: undefined }]) {
      expect(states(true, options), JSON.stringify(options)).toEqual(states(false, options));
    }
  });

  // C8: the second way into the quick way up.
  it('stands him up with Compress held, with the stick let go during the press or 0.5 s after it, not 1.1 s after', () => {
    const at = 0.6;
    const path = (after: number) => {
      // The move of a short press: the weight goes back for 0.35 s and then comes home as a spring, and the press is on until it is half a centimetre from home.
      const first = ride(3, (t) => ({ steer: 1, compress: 1, backFoot: between(t, at, at + 0.2) })).rows;
      const last = first.map((r) => r.on).lastIndexOf(true) * STEP;
      const free = after < 0 ? at + 0.3 : last + after;
      return { free, rows: ride(3, (t) => ({ steer: t < free ? 1 : 0, compress: 1, backFoot: between(t, at, at + 0.2) })).rows };
    };
    for (const [after, comes] of [[-1, true], [0.5, true], [1.1, false]] as const) {
      const { free, rows } = path(after);
      const from = rows.findIndex((_, k) => k * STEP + 1e-6 >= free);
      expect(Math.abs(rows[from].lean), `${after}`).toBeGreaterThan(4);
      expect(rows.slice(0, from).some((r) => r.up)).toBe(false);
      expect(rows.slice(from).some((r) => r.up), `${after}`).toBe(comes);
      if (comes) expect(rows[from].up).toBe(true);
      // The stance stays as it is asked.
      for (const r of rows.slice(from)) expect(r.legs).toBeGreaterThan(0.27);
    }
  });

  it('ends under Snap and for the front pump, and leaves nothing of itself after a fall, the pop-up or a new mount', () => {
    const snapped = ride(2, (t) => ({ backFoot: between(t, 0.5, 1.3), snap: between(t, 0.9, 1.1) ? 1 : 0 }), {}, 9).rows;
    expect(snapped[n(0.88)].on).toBe(true);
    expect(Math.min(...snapped.map((row) => row.place))).toBeLessThan(-4);
    for (const row of snapped.slice(n(1.75))) expect(row.on).toBe(false);
    expect(snapped[199 - 80].place).toBeCloseTo(0, 1);
    const pumped = ride(2, (t) => ({ backFoot: between(t, 0.5, 1.3), frontPump: Math.round(t / STEP) === n(0.9) }), {}, 9).rows;
    expect(pumped[n(1.95)].place).toBeCloseTo(0, 1);
    const { session, rider } = ride(0.5, (t) => ({ backFoot: t >= 0.1, steer: 1 }));
    expect(rider.press.on).toBe(true);
    session.separate();
    expect([rider.press.place, rider.press.on, rider.standingBody.goPlace, rider.standingBody.goPace, rider.waterBalance.station]).toEqual([0, false, 0, 0, 0]);
    // Pressed lying down and held through the pop-up, it is no press.
    const water = new PlaneWater();
    const prone = new RideSession(HIS as Any);
    prone.place({ x: 0, z: 0, heading: 0, speed: 9, phase: 'prone' }, water);
    for (let k = 0; k < n(3); k += 1) {
      prone.step(STEP, water, { paddle: false, popUp: k === n(0.5), steer: 0, backFoot: true });
      expect((prone.rider as Any).press.on).toBe(false);
    }
    expect(prone.phase).toBe('standing');
    // Pressed while he still gets up and held, it starts 0.8 s after the pop-up's landing.
    const early = new RideSession(HIS as Any);
    early.place({ x: 0, z: 0, heading: 0, speed: 9, phase: 'prone' }, water);
    const on: number[] = [];
    let stood = -1;
    for (let k = 0; k < n(3); k += 1) {
      const standing: boolean = early.phase === 'standing';
      if (standing && stood < 0) stood = k;
      early.step(STEP, water, { paddle: false, popUp: k === n(0.5), steer: 0, backFoot: standing && k >= stood + 6 });
      if ((early.rider as Any).press.on) on.push(k - stood);
    }
    expect(on[0]).toBeGreaterThanOrEqual(n(0.8) - 1);
    expect(on[0]).toBeLessThanOrEqual(n(0.8) + 1);
  });
});
