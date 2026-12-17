/**
 * The press of the back foot (`?backFoot=press`; `docs/research/stability/water-picture/BRIEF-8.md`): the rule of the weight's place, and the rider under it on flat water.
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
  interface Moment { down?: boolean; able?: boolean; steer?: number; lean?: number; trimmed?: number }
  /** The place, cm, and whether the press is on, step by step. */
  const run = (time: number, at: (t: number) => Moment): { place: number; on: boolean }[] => {
    const press = new BackFootPress();
    return Array.from({ length: n(time) }, (_, k) => {
      const { down = false, able = true, steer = 0, lean = 0, trimmed = 0 } = at(k * STEP + 1e-6);
      press.step(STEP, { down, able, steer, lean: deg(lean), trimmed });
      return { place: press.place * 100, on: press.on };
    });
  };
  const held = (from: number, to: number) => (t: number): boolean => t >= from && t < to;

  it('goes 15 cm back in 0.35 s and comes home in 0.6, or in 0.42 in a turn, and is on all the way', () => {
    for (const [steer, lean, home] of [[0, 0, 0.6], [1, 5, 0.42], [-1, -5, 0.42]] as const) {
      const rows = run(2, (t) => ({ down: held(0, 0.5)(t), steer, lean }));
      expect(rows[0]).toEqual({ place: expect.closeTo(0, 9), on: true });
      expect(rows[n(0.35) - 1].place).toBeGreaterThan(-15);
      for (const k of [0.35, 0.4, 0.5]) expect(rows[n(k)].place).toBeCloseTo(-15, 9);
      expect(rows[n(0.5 + home) + 1].place).toBeCloseTo(0, 9);
      expect(rows[n(0.5 + home) - 6].place).toBeLessThan(0);
      expect(rows[n(0.5 + home) + 1].on).toBe(false);
      for (let k = 1; k < rows.length; k += 1) expect(Math.abs(rows[k].place - rows[k - 1].place)).toBeLessThan(1.4);
    }
  });

  it('counts for a second, and for one press however long the button is down', () => {
    const rows = run(4, (t) => ({ down: held(0, 3)(t) || held(3.2, 3.5)(t) }));
    expect(rows[n(1) - 1].place).toBeCloseTo(-15, 9);
    expect(rows[n(1.6)]).toEqual({ place: expect.closeTo(0, 9), on: false });
    for (const r of rows.slice(n(1.6), n(3.2))) expect(r.on).toBe(false);
    expect(rows[n(3.55) - 1].place).toBeLessThan(-14);
  });

  it('waits for the lean to the stick, 0.4 s at most once it is let go, and finishes a move begun', () => {
    // Still leaning to the old side until 0.3 s.
    const late = run(1.5, (t) => ({ down: held(0, STEP)(t), steer: 1, lean: t < 0.3 ? -10 : 5 }));
    expect(late[n(0.3)].place).toBeCloseTo(0, 9);
    expect(late[n(0.65)].place).toBeCloseTo(-15, 1);
    expect(late[n(1.1)].on).toBe(false);
    const never = run(1.5, (t) => ({ down: held(0, STEP)(t), steer: 1, lean: t < 0.45 ? -10 : 5 }));
    for (const r of never) expect(r.place).toBe(0);
    // Held longer, it still can.
    expect(run(1, (t) => ({ down: held(0, 0.9)(t), steer: 1, lean: t < 0.45 ? -10 : 5 }))[n(0.85)].place).toBeCloseTo(-15, 9);
    // With the stick in the middle, under 12 degrees.
    expect(run(0.5, () => ({ down: true, lean: 11 }))[n(0.4)].place).toBeCloseTo((-15 * 29) / 30, 9);
    expect(run(0.5, () => ({ down: true, lean: 13 }))[n(0.4)].place).toBe(0);
  });

  it('goes less far in a deep lean: all of it at 10 degrees, half at 25, none from 40', () => {
    for (const [lean, cm] of [[10, 15], [25, 7.5], [40, 0], [60, 0]] as const) expect(run(0.5, () => ({ down: true, steer: 1, lean }))[n(0.4)].place).toBeCloseTo(-cm, 9);
  });

  it('adds nothing to a right stick held back, and goes its own way from one held forward', () => {
    expect(run(0.5, () => ({ down: true, trimmed: -0.063 }))[n(0.4)].place).toBeCloseTo(-8.7, 9);
    expect(run(0.5, () => ({ down: true, trimmed: 0.063 }))[n(0.4)].place).toBeCloseTo(-15, 9);
  });

  it('comes home once the surfer can make no such move, and needs a new press after it', () => {
    const rows = run(2.5, (t) => ({ down: held(0, 0.9)(t) || held(1.5, 2)(t), able: t < 0.4 || t >= 0.5 }));
    expect(rows[n(0.39)].place).toBeCloseTo(-15, 9);
    expect(rows[n(1.05)]).toEqual({ place: expect.closeTo(0, 9), on: false });
    expect(rows[n(1.45)].place).toBeCloseTo(0, 9);
    expect(rows[n(1.9)].place).toBeCloseTo(-15, 9);
    // Pressed while he can't: nothing, also after.
    for (const r of run(1.5, (t) => ({ down: held(0, 0.9)(t), able: t >= 0.2 }))) expect(r).toEqual({ place: 0, on: false });
  });

  it('is gone at once with `clear`, and a button still down is an old press', () => {
    const press = new BackFootPress();
    const step = (down: boolean): void => press.step(STEP, { down, able: true, steer: 0, lean: 0, trimmed: 0 });
    for (let k = 0; k < 15; k += 1) step(true);
    expect(press.place).toBeLessThan(-0.05);
    press.clear(true);
    expect([press.place, press.pace, press.on, press.since]).toEqual([0, 0, false, Number.POSITIVE_INFINITY]);
    step(true);
    expect([press.place, press.on]).toEqual([0, false]);
    step(false);
    for (let k = 0; k < 30; k += 1) step(true);
    expect(press.place).toBeCloseTo(-0.15, 9);
  });
});

describe('the balance under a press', () => {
  /** Ticks of a ride that leans and turns, with a press on in every second half second, mirrored with `side` −1. */
  const run = (side: number, press = true): number[][] => {
    const c = new WaterPictureController({ ...DEFAULT_WEIGHTS, bias: [], twistLegs: 'braced' } as Any, 'tan', 'face');
    return Array.from({ length: 300 }, (_, k) => {
      const on = press && k % 60 >= 30;
      Object.assign(c, { turnFree: on, station: on ? -0.06 : 0, waterTilt: side * deg(10) * Math.sin(k / 40) });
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
      Object.assign(c, { turnFree: true, station: -0.1 * at(0.618) });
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
  const ride = (time: number, at: (t: number) => Partial<RideInput>, options: Partial<Record<keyof AttachedRiderOptions, unknown>> = {}) => {
    const session = new RideSession({ ...HIS, ...options } as Any);
    const water = new PlaneWater();
    session.place({ x: 0, z: 0, heading: 0, speed: 10, phase: 'standing' }, water);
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
      expect(Math.abs(pressed[n(1.8)].nose)).toBeGreaterThan(Math.abs(alone[n(1.8)].nose) + 2);
    }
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
      // The move of a short press: 0.35 s there, 0.42 s home, on until the weight is half a centimetre from home.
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
    const snapped = ride(2, (t) => ({ backFoot: between(t, 0.5, 1.3), snap: between(t, 0.9, 1.1) ? 1 : 0 })).rows;
    expect(snapped[n(0.88)].place).toBeCloseTo(-15, 6);
    expect(snapped[n(1.55)]).toMatchObject({ place: expect.closeTo(0, 6), on: false });
    const pumped = ride(2, (t) => ({ backFoot: between(t, 0.5, 1.3), frontPump: Math.round(t / STEP) === n(0.9) })).rows;
    expect(pumped[n(1.55)].place).toBeCloseTo(0, 6);
    const { session, rider } = ride(0.5, (t) => ({ backFoot: t >= 0.1, steer: 1 }));
    expect(rider.press.on).toBe(true);
    session.separate();
    expect([rider.press.place, rider.press.on, rider.standingBody.goPlace, rider.standingBody.goPace, rider.waterBalance.station, rider.waterBalance.turnFree]).toEqual([0, false, 0, 0, 0, false]);
    // Pressed lying down and held through the pop-up, it is no press.
    const water = new PlaneWater();
    const prone = new RideSession(HIS as Any);
    prone.place({ x: 0, z: 0, heading: 0, speed: 9, phase: 'prone' }, water);
    for (let k = 0; k < n(3); k += 1) {
      prone.step(STEP, water, { paddle: false, popUp: k === n(0.5), steer: 0, backFoot: true });
      expect((prone.rider as Any).press.on).toBe(false);
    }
    expect(prone.phase).toBe('standing');
  });
});
