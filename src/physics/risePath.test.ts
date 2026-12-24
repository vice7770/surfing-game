import { readFileSync } from 'node:fs';
import { Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { RIDER_SNAPSHOT, SurfZoneRunner, writeRiderSnapshot } from '../wave/SurfZoneRunner';
import type { SurfZoneConfig } from '../wave/SurfZoneSimulation';
import { AttachedRider, CROUCH_DEPTH, CROUCH_SHARE, SETTLE_TIME_SLOW, standRiseGentle, standRiseTime, type AttachedRiderOptions } from './AttachedRider';
import { BoardBody } from './BoardBody';
import { PlaneWater } from './PlaneWater';
import { RideSession, type RideInput, type RideSessionOptions } from './RideSession';

/**
 * **The rise after the stand as one path** (`?standRise=path`; `docs/research/stability/one-rise/README.md`).
 *
 * `gentle` until a stance is held during the rise after the pop-up. From then on the middle of the body goes one way to that stance's height, pose and legs together, and the push under the feet
 * stays between 0.80 and 1.25 of the weight. What is asserted: where it is not (nothing held, the older rider, after the rise's own time), the push for every kind of hands, that neither the
 * pose nor the fold jumps, the end, and that a pump after the end is today's.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const STEP = 1 / 60;
const EPS = 1e-9;
const G = 9.81;
/** The surfer's own switches of the owner's address. */
const HIS: RideSessionOptions = {
  rider: 'new', feltFrame: 'deck', riderBody: 'two', stanceReach: 'keep', plantFloor: '6', flows: 'three', legTwist: 'braced', deckHollow: 'dry', frontPump: 'legs', reverseDip: 'sink-pace-compress',
  climbUnder: 'on', fastRail: 'on', bothHeld: 'deeper', waterPicture: 'face', legPace: 'feet', standRise: 'gentle', balanceKnees: 'off', comeUp: 'quick', leanIn: 'quick', slowBoard: 'square', backFoot: 'press',
};
const PATH: RideSessionOptions = { ...HIS, standRise: 'path' };
type Keys = Partial<RideInput>;
/** What is held, by the time since the stand, s. */
type Hands = (t: number) => Keys;
type Key = 'crouch' | 'compress' | 'snap';
/** A stance held from `at` on, pressed over `over` s, until `until`. */
const held = (key: Key, at = 0, over = 0, until = Number.POSITIVE_INFINITY): Hands => (t) => (t >= at - EPS && t < until - EPS ? { [key]: over > 0 ? Math.min(1, (t - at + STEP) / over) : 1 } : {});
const together = (...hands: Hands[]): Hands => (t) => Object.assign({}, ...hands.map((h) => h(t)));
const crouch = held('crouch');
/** The owner's pump: Compress from `at` to 1.2 s, then 1 s of every 1.3 from 1.5 s on. */
const pump = (at: number): Hands => (t) => ((t >= at - EPS && t < 1.2 - EPS) || (t >= 1.5 - EPS && (t - 1.5 + EPS) % 1.3 < 1) ? { compress: 1 } : {});
const tap = (at: number): Hands => (t) => (Math.abs(t - at) < STEP / 2 ? { frontPump: true } : {});

interface Row {
  /** Since the stand, s, at the end of the step. */
  t: number;
  /** Every number of the ride. */
  all: number[];
  /** The body's middle over the feet along the leg, m; the pose's height and the legs' fold, m, and their rates, m/s; the push under the feet, body weights. */
  y: number; pose: number; rate: number; fold: number; foldRate: number; push: number;
  live: boolean;
}
interface Ride { rows: Row[]; rider: Any; session: RideSession }
/** Flat water: a surfer pops up at 10 m/s, and from the stand on holds what `hands` say. */
function ride(options: RideSessionOptions, hands: Hands, { seconds = 1.6, used, early, watch, drawn }: { seconds?: number; used?: RideSession; early?: (rider: Any) => void; watch?: (rider: Any) => void; drawn?: boolean } = {}): Ride {
  const water = new PlaneWater();
  const session = used ?? new RideSession(options);
  session.place({ x: 0, z: 0, heading: 0, speed: 10, phase: 'prone' }, water);
  const rider: Any = session.rider;
  const step = (keys: Keys, popUp = false): void => {
    session.step(STEP, water, { paddle: false, steer: 0, popUp, ...keys });
    // As the game's own loop after every step, for the picture.
    if (drawn) writeRiderSnapshot(session, rider.popUpCue, new Float64Array(RIDER_SNAPSHOT.length), new Vector3());
  };
  step({}, true);
  early?.(rider);
  for (let n = 0; rider.phase !== 'standing' && n < 120; n += 1) step({});
  expect(rider.phase).toBe('standing');
  const finish = AttachedRider.prototype.finish;
  if (watch) rider.finish = function (this: Any, dt: number, board: BoardBody): void { finish.call(this, dt, board); watch(this); };
  const rows = Array.from({ length: Math.round(seconds / STEP) }, (_, n) => {
    step(hands(n * STEP));
    const { board } = session;
    const f = rider.contact.force;
    return {
      t: (n + 1) * STEP, y: rider.leg.height + rider.leg.extension, pose: rider.leg.height, rate: rider.postureRate.y, fold: rider.leg.rest, foldRate: rider.restRate, push: Math.hypot(f.x, f.y, f.z) / (rider.mass * G),
      live: rider.risePath.live as boolean,
      all: [
        rider.attached ? 1 : 0, ...board.position.toArray(), ...board.orientation.toArray(), ...board.velocity.toArray(), ...board.angularVelocity.toArray(), ...rider.position.toArray(), ...rider.velocity.toArray(),
        ...rider.parts, rider.leg.rest, rider.leg.extension, rider.bank.angle, rider.bank.rate,
      ],
    };
  });
  delete rider.finish;
  return { rows, rider, session };
}
const numbers = (r: Ride): number[][] => r.rows.map((row) => row.all);
const over = (rows: Row[], since: number, until: number, value: (row: Row) => number): [number, number] => {
  const all = rows.filter((row) => row.t >= since - EPS && row.t <= until + EPS).map(value);
  return [Math.min(...all), Math.max(...all)];
};
/** The end of the last step on which the path carried the body, s. */
const ended = (rows: Row[]): number => rows.filter((row) => row.live).at(-1)!.t;
/** The riding stance's height, m, as the surfer stands there. */
const TALL = ((): number => ride(HIS, () => ({}), { seconds: 1.3 }).rider.leg.height as number)();
/** Line 2 of REGISTRATION.md: every kind of hands with a stance held during the rise, but Snap and the two presses. */
const KINDS: [string, Hands][] = [];
for (const at of [0, 0.2, 0.5]) for (const by of at ? [0, 0.2] : [0]) KINDS.push([`L2 at ${at} over ${by}`, held('crouch', at, by)]);
for (const at of [0.1, 0.2, 0.3, 0.5]) for (const by of [0, 0.2]) KINDS.push([`R2 at ${at} over ${by}`, held('compress', at, by)]);
for (const at of [0.2, 0.3, 0.6]) for (const by of [0, 0.2]) KINDS.push([`L2, R2 at ${at} over ${by}`, together(crouch, held('compress', at, by))]);
for (const at of [0.2, 0.3]) KINDS.push([`L2, R2 from ${at} to 0.5`, together(crouch, held('compress', at, 0, 0.5))]);
KINDS.push(['L2 to 0.4', held('crouch', 0, 0, 0.4)]);
for (const at of [0.3, 0.6]) KINDS.push([`the pump from ${at}`, pump(at)], [`L2, the pump from ${at}`, together(crouch, pump(at))]);

describe('one path (`?standRise=path`): where it is `gentle`', () => {
  it('takes the same time and is drawn by the same law', () => {
    expect([standRiseTime('path'), standRiseGentle('path'), standRiseGentle('gentle'), standRiseGentle('slow'), standRiseGentle()]).toEqual([SETTLE_TIME_SLOW, true, true, false, false]);
    const rider = new AttachedRider(new BoardBody().shape, { phase: 'standing', ...(PATH as AttachedRiderOptions) });
    expect([rider.riseTime, rider.riseGentle, rider.risesByPath]).toEqual([SETTLE_TIME_SLOW, true, true]);
    expect(new AttachedRider(new BoardBody().shape, { phase: 'standing', ...(HIS as AttachedRiderOptions) }).risesByPath).toBe(false);
  });

  it('is `gentle` in every number with nothing held to the end of the rise: also with the stick, the front pump and the back foot, and with a stance pressed once the rise is over', () => {
    const cases: [string, Hands][] = [['nothing', () => ({})], ['the stick', (t) => ({ steer: t > 0.2 ? 1 : 0 })], ['the front pump', tap(0.3)], ['the back foot', (t) => ({ backFoot: t > 0.6 && t < 1.4 })]];
    for (const key of ['crouch', 'compress', 'snap'] as const) cases.push([`${key} at 1.25`, held(key, 1.25)]);
    for (const [name, hands] of cases) expect(numbers(ride(PATH, hands)), name).toEqual(numbers(ride(HIS, hands)));
  });

  it('is `gentle` until a stance is held, and on the step it is pressed the pose stands where it stood', () => {
    for (const key of ['crouch', 'compress', 'snap'] as const) {
      const [now, today] = [PATH, HIS].map((options) => ride(options, held(key, 0.4)));
      expect(numbers(now).slice(0, 24), key).toEqual(numbers(today).slice(0, 24));
      expect(now.rows.findIndex((row) => row.live), key).toBe(24);
      expect(numbers(now)[25], key).not.toEqual(numbers(today)[25]);
      expect(Math.abs(now.rows[24].pose - today.rows[24].pose), key).toBeLessThan(0.01);
    }
  });

  it('is `gentle` for a surfer without the free body', () => {
    const older: RideSessionOptions = { legPace: 'feet' };
    expect(numbers(ride({ ...older, standRise: 'path' }, held('crouch', 0.2)))).toEqual(numbers(ride({ ...older, standRise: 'gentle' }, held('crouch', 0.2))));
  });

  it('is one field, read as the surfer rises: given to a surfer one step after the pop-up it is the switch', () => {
    for (const hands of [crouch, held('compress', 0.2)]) {
      expect(numbers(ride(HIS, hands, { early: (rider) => { rider.risesByPath = true; } }))).toEqual(numbers(ride(PATH, hands)));
      expect(numbers(ride(PATH, hands, { early: (rider) => { rider.risesByPath = false; } }))).toEqual(numbers(ride(HIS, hands)));
    }
  });
});

describe('one path (`?standRise=path`): the way', () => {
  it('keeps the push under the feet between 0.80 and 1.25 of the weight from 0.2 s until it ends, whatever is held, and the body within a centimetre of the riding stance at the highest', () => {
    for (const [name, hands] of KINDS) {
      const { rows } = ride(PATH, hands, { seconds: 2 });
      const [least, most] = over(rows, 0.2, ended(rows), (row) => row.push);
      expect(least, name).toBeGreaterThan(0.78);
      expect(most, name).toBeLessThan(1.27);
      expect(over(rows, 0, ended(rows), (row) => row.y)[1], name).toBeLessThan(TALL + 0.01);
    }
    // As the game has it today, the same hands take the feet from under half the weight to one and a half.
    const today = KINDS.map(([, hands]) => over(ride(HIS, hands).rows, 0.2, 1.2, (row) => row.push));
    expect(Math.min(...today.map(([least]) => least))).toBeLessThan(0.5);
    expect(Math.max(...today.map(([, most]) => most))).toBeGreaterThan(1.45);
  });

  it('keeps it with Snap too, from the stand and on top of Crouch', () => {
    for (const hands of [held('snap', 0.3), together(crouch, held('snap', 0.3))]) {
      const { rows } = ride(PATH, hands);
      const [least, most] = over(rows, 0.2, ended(rows), (row) => row.push);
      expect(least).toBeGreaterThan(0.78);
      expect(most).toBeLessThan(1.27);
    }
  });

  it('pushes with what the leg carries and the way\'s own acceleration, whether the pose makes it or the waiting legs, but for the tenth of a second over which that load is averaged', () => {
    let [waited, made] = [0, 0];
    for (const hands of [crouch, held('compress', 0.5), together(crouch, held('compress', 0.6))]) {
      const off: number[] = [];
      ride(PATH, hands, {
        watch: (rider) => {
          const path = rider.risePath;
          if (!path.live) return;
          if (path.waits) waited += 1; else made += 1;
          off.push(Math.abs(rider.captureLoad - (rider.legLoad / rider.mass + path.a) / G));
        },
      });
      expect(off.reduce((sum, v) => sum + v, 0) / off.length).toBeLessThan(0.02);
      expect(Math.max(...off)).toBeLessThan(0.1);
    }
    expect(waited).toBeGreaterThan(100);
    expect(made).toBeGreaterThan(100);
  });

  it('comes to the stance held, and to the riding stance when it is let go', () => {
    for (const [hands, height] of [[crouch, TALL - CROUCH_SHARE * CROUCH_DEPTH], [held('compress', 0.2), TALL - CROUCH_DEPTH], [held('crouch', 0, 0, 0.4), TALL]] as [Hands, number][]) expect(ride(PATH, hands, { seconds: 1.8 }).rows.at(-1)!.y).toBeCloseTo(height, 1);
  });
});

describe('one path (`?standRise=path`): no jump', () => {
  it('neither in the pose nor in the fold: the pose never goes back down nor faster than the legs fold, and the fold no faster than they do but for what the spring needs for a change of the push', () => {
    const cases: [string, Hands][] = [...KINDS, ['Snap', held('snap', 0.3)], ['L2 and Snap', together(crouch, held('snap', 0.3))], ['L2 and the front pump', together(crouch, tap(0.3))]];
    for (const at of [0.8, 1, 1.15]) cases.push([`L2 at ${at}`, held('crouch', at)], [`R2 at ${at}`, held('compress', at)]);
    for (const [name, hands] of cases) {
      let [pose, fold, push, quick, folds, back] = [Number.NaN, Number.NaN, 0, 0, 0, 0];
      const { rows, rider } = ride(PATH, hands, {
        watch: (r) => {
          const [p, f] = [r.leg.height as number, r.leg.rest as number];
          const h = r.substep as number;
          if (!Number.isNaN(pose)) {
            quick = Math.max(quick, Math.abs(p - pose) / h);
            const spring = r.risePath.live ? (r.mass * Math.abs(r.risePath.a - push)) / r.legStiffness : 0;
            folds = Math.max(folds, (Math.abs(f - fold) - spring) / h);
            if (r.risePath.live) back = Math.max(back, pose - p);
          }
          [pose, fold, push] = [p, f, r.risePath.live ? r.risePath.a : 0];
        },
      });
      expect(rows.every((row) => row.all[0] === 1), name).toBe(true);
      expect(quick, name).toBeLessThan(1.5);
      expect(folds, name).toBeLessThan(2.2);
      expect(back, name).toBeLessThan(1e-9);
      expect(rider.attached, name).toBe(true);
    }
  });
});

describe('one path (`?standRise=path`): the end', () => {
  it('comes by itself, and leaves nothing but the pose\'s last way: no other path begins, and once the pose is up it is the riding stance\'s to the bit', () => {
    for (const [name, hands] of [['L2', crouch], ['R2', held('compress', 0.2)], ['R2 late', held('compress', 0.5)]] as [string, Hands][]) {
      const { rows, rider } = ride(PATH, hands, { seconds: 2.2 });
      const end = ended(rows);
      expect(end, name).toBeGreaterThan(0.4);
      expect(end, name).toBeLessThan(1.7);
      expect(rows.filter((row) => row.t > end + EPS).some((row) => row.live), name).toBe(false);
      expect(rider.risePath.arrived, name).toBe(true);
      expect(rider.postureRate.y, name).toBe(0);
      expect(rider.leg.height, name).toBe(TALL);
      // The clock of the rise is the one it has without the path.
      expect(rider.phaseDuration).toBe(0);
    }
  });

  it('comes with the first change of the stance after the rise\'s own time, and not with the trembling of a trigger', () => {
    // Held late, the way is still long at 1.2 s.
    const late = held('compress', 0.5);
    const alone = ride(PATH, late, { seconds: 2 });
    expect(ended(alone.rows)).toBeGreaterThan(1.3);
    const trembling = ride(PATH, (t) => ({ compress: t < 0.5 - EPS ? 0 : 1 - 0.01 * (Math.round(t / STEP) % 2) }), { seconds: 2 });
    expect(Math.abs(ended(trembling.rows) - ended(alone.rows))).toBeLessThan(0.1);
    const letGo = ride(PATH, held('compress', 0.5, 0, 1.25), { seconds: 2 });
    expect(ended(letGo.rows)).toBeCloseTo(1.25, 6);
  });

  it('leaves the game\'s own law and nothing else: with the switch taken away after it, the rest of the ride is the same in every number', () => {
    for (const [name, hands] of KINDS) {
      const pumps = together(hands, held('compress', 1.9, 0, 2.2));
      const whole = ride(PATH, pumps, { seconds: 2.3 });
      const end = ended(whole.rows);
      let taken = 0;
      const without = ride(PATH, (t) => { if (t > end + 2 * STEP) taken += 1; return pumps(t); }, { seconds: 2.3, watch: (rider) => { if (taken > 0 && rider.risePath.arrived) rider.risesByPath = false; } });
      expect(without.rider.risesByPath, name).toBe(false);
      expect(numbers(without), name).toEqual(numbers(whole));
    }
  });

  it('leaves a pump that is today\'s after a rise that is calm today too: the push within 0.06 of the weight, the body as far down and up within a centimetre', () => {
    for (const at of [1.6, 1.8]) {
      const [now, today] = [PATH, HIS].map((options) => ride(options, together(held('crouch', 0.2), held('compress', at, 0, at + 0.4)), { seconds: 2.4 }).rows.slice(Math.round(at / STEP)));
      for (let n = 0; n < now.length; n += 1) expect(Math.abs(now[n].push - today[n].push), `${at}, ${n}`).toBeLessThan(0.06);
      const goes = (rows: Row[]): number => { const [least, most] = over(rows, 0, 9, (row) => row.y); return most - least; };
      expect(goes(today)).toBeGreaterThan(0.08);
      expect(Math.abs(goes(now) - goes(today))).toBeLessThan(0.01);
    }
  });
});

describe('one path (`?standRise=path`): with the rest', () => {
  it('rides the same in every number whether the surfer is drawn or not, as today\'s rise does', () => {
    // Between two steps the drawing reaches the arms out with the rider's own scratch vectors (`renderPoint`).
    const cases: [string, Hands][] = [['nothing', () => ({})], ...KINDS, ['Snap', held('snap', 0.3)], ['L2 and the front pump', together(crouch, tap(0.3))]];
    for (const options of [PATH, HIS]) for (const [name, hands] of cases) {
      expect(numbers(ride(options, hands, { drawn: true })), `${options.standRise}, ${name}`).toEqual(numbers(ride(options, hands)));
    }
  });

  it('leaves a dip that is asked for in the middle of it: the front pump takes the body down as far as after the rise', () => {
    /** How far the front pump at `at` takes the body below where it is without it, m. */
    const dips = (options: RideSessionOptions, at: number): number => {
      const [plain, pumped] = [crouch, together(crouch, tap(at))].map((hands) => ride(options, hands, { seconds: at + 0.7 }).rows);
      return Math.max(...plain.map((row, n) => row.y - pumped[n].y));
    };
    const later = dips(HIS, 1.4);
    expect(later).toBeGreaterThan(0.025);
    for (const at of [0.2, 0.3]) expect(Math.abs(dips(PATH, at) - later), `${at}`).toBeLessThan(0.02);
  });

  it('starts clean on a second ride and on a second stand', () => {
    const used = new RideSession(PATH);
    const first = ride(PATH, crouch, { seconds: 0.4, used });
    expect(first.rider.risePath.live).toBe(true);
    // Standing tall the second time, as on a fresh board but for the last digits (the session's own); a rise left over from the first would be centimetres.
    const [second, fresh] = [ride(PATH, () => ({}), { used }), ride(HIS, () => ({}))].map(numbers);
    for (let n = 0; n < fresh.length; n += 1) for (let k = 0; k < fresh[n].length; k += 1) expect(Math.abs(second[n][k] - fresh[n][k]), `step ${n}, number ${k}`).toBeLessThan(1e-9);
    expect([first.rider.risePath.live, first.rider.risePath.begun]).toEqual([false, false]);
    // And with any new move of the body, as standing up again after lying down.
    const again = ride(PATH, crouch, { seconds: 0.4 }).rider;
    again.beginTransition('standing', SETTLE_TIME_SLOW);
    expect([again.risePath.live, again.risePath.begun, again.risePath.height]).toEqual([false, false, 0]);
    // A stand that has nothing to rise is left as it is.
    const { session, rider } = ride(PATH, () => ({}), { seconds: 1.3 });
    rider.beginTransition('standing', SETTLE_TIME_SLOW);
    for (let n = 0; n < 20; n += 1) session.step(STEP, new PlaneWater(), { paddle: false, steer: 0, popUp: false, crouch: 1 });
    expect(rider.risePath.begun).toBe(false);
    expect(rider.localCenter.y).not.toBeNaN();
    expect(rider.attached).toBe(true);
  });

  it("reaches the game's own surfer through the runner, and the stability report's", () => {
    const sea: SurfZoneConfig = {
      spot: 'point', seed: 3, significantHeight: 1.4, peakPeriod: 9, directionDegrees: 20, spreading: 24, tide: 0,
      componentCount: 12, alongShore: 40, dx: 1, fineSpacing: 1, coarseSpacing: 4, spinUpPeriods: 1, rider: 'new', waterPicture: 'face',
    };
    const rises = (config: SurfZoneConfig): unknown => (new SurfZoneRunner(config, { rider: true }, 'warm').session!.rider as Any).risesByPath;
    expect(rises({ ...sea, standRise: 'path' })).toBe(true);
    expect(rises({ ...sea, standRise: 'gentle' })).toBe(false);
    const script = readFileSync(new URL('../../scripts/stability-ride.ts', import.meta.url), 'utf8');
    const keys = script.slice(script.indexOf('const RIDER_KEYS = ['));
    expect(keys.slice(0, keys.indexOf('] as const'))).toMatch(/'standRise'/);
  });
});
