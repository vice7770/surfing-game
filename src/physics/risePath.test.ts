import { readFileSync } from 'node:fs';
import { Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { RIDER_SNAPSHOT, SurfZoneRunner, writeRiderSnapshot } from '../wave/SurfZoneRunner';
import type { SurfZoneConfig } from '../wave/SurfZoneSimulation';
import { AttachedRider, CROUCH_DEPTH, CROUCH_SHARE, SETTLE_TIME_SLOW, standRiseGentle, standRiseTime, type AttachedRiderOptions } from './AttachedRider';
import { BoardBody } from './BoardBody';
import { PlaneWater } from './PlaneWater';
import { RISE_PATH } from './risePath';
import { RideSession, type RideInput, type RideSessionOptions } from './RideSession';

/**
 * **The rise after the stand as one path** (`?standRise=path`; `docs/research/stability/one-rise/README.md`).
 *
 * `gentle` until Crouch (L2) is held during the rise after the pop-up, with the legs not folded yet. From then on the middle of the body goes one way to the height of the stance held, whichever it
 * is, pose and legs together, and the push under the feet stays between 0.80 and 1.25 of the weight. What is asserted: where it is not (nothing held, Compress or Snap alone or pressed first, the
 * older rider, after the rise's own time), the push for every kind of hands, that neither the pose nor the fold jumps, that the path goes on until the stance held changes after the rise's own
 * time, how far it lets the body go up on a board that sinks away, and that a pump after the end is today's.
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
/** Flat water: a surfer pops up at 10 m/s, and from the stand on holds what `hands` say. The board slows down by itself; `kept`: it is pulled along its nose by up to 3 m/s^2 to get back to 10 m/s, as a wave does. */
function ride(options: RideSessionOptions, hands: Hands, { seconds = 1.6, kept, used, early, watch, drawn }: { seconds?: number; kept?: boolean; used?: RideSession; early?: (rider: Any) => void; watch?: (rider: Any) => void; drawn?: boolean } = {}): Ride {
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
    const { board } = session;
    if (kept) {
      const nose = new Vector3(0, 0, 1).applyQuaternion(board.orientation).setY(0).normalize();
      const by = Math.max(0, Math.min(3 * STEP, 10 - board.velocity.dot(nose)));
      board.velocity.addScaledVector(nose, by);
      rider.velocity.addScaledVector(nose, by);
    }
    step(hands(n * STEP));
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
/** The first moment to look at, s: as REGISTRATION.md has it 0.2 s after the stand, or the path's first step if that is later. */
const begins = (rows: Row[]): number => Math.max(0.2, rows.find((row) => row.live)!.t);
/** The end of the last step on which the path carried the body, s. */
const ended = (rows: Row[]): number => rows.filter((row) => row.live).at(-1)!.t;
/** The riding stance's height, m, as the surfer stands there. */
const TALL = ((): number => ride(HIS, () => ({}), { seconds: 1.3 }).rider.leg.height as number)();
/** Line 2 of REGISTRATION.md: every kind of hands with Crouch held during the rise before the legs fold, but Snap and the front pump. */
const KINDS: [string, Hands][] = [];
for (const at of [0, 0.2, 0.5]) for (const by of at ? [0, 0.2] : [0]) KINDS.push([`L2 at ${at} over ${by}`, held('crouch', at, by)]);
for (const at of [0.2, 0.3, 0.6]) for (const by of [0, 0.2]) KINDS.push([`L2, R2 at ${at} over ${by}`, together(crouch, held('compress', at, by))]);
for (const at of [0.2, 0.3]) KINDS.push([`L2, R2 from ${at} to 0.5`, together(crouch, held('compress', at, 0, 0.5))]);
KINDS.push(['L2 to 0.4', held('crouch', 0, 0, 0.4)], ['L2 to 0.4, R2 at 0.2', together(held('crouch', 0, 0, 0.4), held('compress', 0.2))], ['R2 at 0.2, L2 at 0.25', together(held('compress', 0.2), held('crouch', 0.25))]);
KINDS.push(['L2 and R2 at 0.5', together(held('crouch', 0.5), held('compress', 0.5))]);
/** Crouch only tapped at the stand: with nothing else, with Compress and with the pump from 0.3 s on. */
const TAPS: [string, Hands][] = [];
for (const until of [0.2, 0.3]) TAPS.push([`L2 to ${until}`, held('crouch', 0, 0, until)], [`L2 to ${until}, R2 at 0.3`, together(held('crouch', 0, 0, until), held('compress', 0.3))], [`L2 to ${until}, the pump from 0.3`, together(held('crouch', 0, 0, until), pump(0.3))]);
KINDS.push(...TAPS);
for (const at of [0.3, 0.6]) KINDS.push([`L2, the pump from ${at}`, together(crouch, pump(at))]);
/** The same with Snap: from the stand and on top of Crouch. */
const SNAPS: [string, Hands][] = [['L2 and Snap', together(crouch, held('snap'))], ['L2, Snap at 0.3', together(crouch, held('snap', 0.3))]];
/** And the hands that leave the stand today's: without Crouch, or with it once the legs have folded for something else, also if they have come back up by then. */
const ALONE: [string, Hands][] = [];
for (const at of [0.1, 0.2, 0.3, 0.5]) for (const by of [0, 0.2]) ALONE.push([`R2 at ${at} over ${by}`, held('compress', at, by)]);
for (const at of [0.3, 0.6]) ALONE.push([`the pump from ${at}`, pump(at)]);
for (const at of [0, 0.3]) ALONE.push([`Snap at ${at}`, held('snap', at)]);
for (const at of [0.3, 0.4, 0.6]) ALONE.push([`R2 at 0.2, L2 at ${at}`, together(held('compress', 0.2), held('crouch', at))]);
ALONE.push(['R2 from 0.1 to 0.2, L2 at 0.8', together(held('compress', 0.1, 0, 0.2), held('crouch', 0.8))], ['the front pump at 0.2, L2 at 0.8', together(tap(0.2), held('crouch', 0.8))]);

describe('one path (`?standRise=path`): where it is `gentle`', () => {
  it('takes the same time and is drawn by the same law', () => {
    expect([standRiseTime('path'), standRiseGentle('path'), standRiseGentle('gentle'), standRiseGentle('slow'), standRiseGentle()]).toEqual([SETTLE_TIME_SLOW, true, true, false, false]);
    const rider = new AttachedRider(new BoardBody().shape, { phase: 'standing', ...(PATH as AttachedRiderOptions) });
    expect([rider.riseTime, rider.riseGentle, rider.risesByPath]).toEqual([SETTLE_TIME_SLOW, true, true]);
    expect(new AttachedRider(new BoardBody().shape, { phase: 'standing', ...(HIS as AttachedRiderOptions) }).risesByPath).toBe(false);
  });

  it('is `gentle` in every number without Crouch: with nothing held, the stick, the front pump and the back foot, with Compress or Snap alone, and with a stance pressed once the rise is over', () => {
    const cases: [string, Hands][] = [['nothing', () => ({})], ['the stick', (t) => ({ steer: t > 0.2 ? 1 : 0 })], ['the front pump', tap(0.3)], ['the back foot', (t) => ({ backFoot: t > 0.6 && t < 1.4 })], ...ALONE];
    for (const key of ['crouch', 'compress', 'snap'] as const) cases.push([`${key} at 1.25`, held(key, 1.25)]);
    for (const [name, hands] of cases) {
      const now = ride(PATH, hands, { seconds: 2 });
      expect(now.rows.some((row) => row.live), name).toBe(false);
      expect(numbers(now), name).toEqual(numbers(ride(HIS, hands, { seconds: 2 })));
    }
  });

  it('is `gentle` until Crouch is held, lightly or all the way, alone or with Snap, and on the step it is pressed the pose stands where it stood', () => {
    // 0.05 of the trigger is the least that `Controls` lets through (TRIGGER_REST).
    for (const [name, keys] of [['L2', { crouch: 1 }], ['a light touch', { crouch: 0.05 }], ['L2 and Snap', { crouch: 1, snap: 1 }], ['a light touch and R2', { crouch: 0.05, compress: 1 }]] as [string, Keys][]) {
      const [now, today] = [PATH, HIS].map((options) => ride(options, (t) => (t >= 0.4 - EPS ? keys : {})));
      expect(numbers(now).slice(0, 24), name).toEqual(numbers(today).slice(0, 24));
      expect(now.rows.findIndex((row) => row.live), name).toBe(24);
      expect(numbers(now)[25], name).not.toEqual(numbers(today)[25]);
      expect(Math.abs(now.rows[24].pose - today.rows[24].pose), name).toBeLessThan(0.01);
    }
  });

  it('is `gentle` to the end of the stand once Compress has folded the legs a centimetre: Crouch pressed later begins a path only before that', () => {
    let [began, stayed] = [0, 0];
    for (let n = 1; n <= 12; n += 1) {
      const hands = together(held('compress', 0.2), held('crouch', 0.2 + n * STEP));
      const [now, today] = [PATH, HIS].map((options) => ride(options, hands));
      const folded = -today.rows[Math.round(0.2 / STEP) + n - 1].fold >= RISE_PATH.folded;
      expect(now.rows.some((row) => row.live), `${n} steps later`).toBe(!folded);
      if (folded) { stayed += 1; expect(numbers(now), `${n} steps later`).toEqual(numbers(today)); } else began += 1;
    }
    expect(began).toBeGreaterThan(1);
    expect(stayed).toBeGreaterThan(1);
  });

  it('is `gentle` for a surfer without the free body', () => {
    const older: RideSessionOptions = { legPace: 'feet' };
    expect(numbers(ride({ ...older, standRise: 'path' }, held('crouch', 0.2)))).toEqual(numbers(ride({ ...older, standRise: 'gentle' }, held('crouch', 0.2))));
  });

  it('is one field, read as the surfer rises: given to a surfer one step after the pop-up it is the switch', () => {
    for (const hands of [crouch, together(held('crouch', 0.2), held('compress', 0.3))]) {
      expect(numbers(ride(HIS, hands, { early: (rider) => { rider.risesByPath = true; } }))).toEqual(numbers(ride(PATH, hands)));
      expect(numbers(ride(PATH, hands, { early: (rider) => { rider.risesByPath = false; } }))).toEqual(numbers(ride(HIS, hands)));
    }
  });
});

describe('one path (`?standRise=path`): the way', () => {
  it('keeps the push under the feet between 0.80 and 1.25 of the weight from 0.2 s to 2 s or until it ends, whatever is held, and the body within a centimetre of the riding stance at the highest', () => {
    for (const [name, hands] of KINDS) {
      const { rows } = ride(PATH, hands, { seconds: 2 });
      const [least, most] = over(rows, begins(rows), ended(rows), (row) => row.push);
      expect(least, name).toBeGreaterThan(0.78);
      expect(most, name).toBeLessThan(1.27);
      expect(over(rows, 0, ended(rows), (row) => row.y)[1], name).toBeLessThan(TALL + 0.01);
    }
    // As the game has it today, the same hands take the feet from under half the weight to one and a half.
    const today = KINDS.map(([, hands]) => over(ride(HIS, hands).rows, 0.2, 1.2, (row) => row.push));
    expect(Math.min(...today.map(([least]) => least))).toBeLessThan(0.5);
    expect(Math.max(...today.map(([, most]) => most))).toBeGreaterThan(1.45);
  });

  it('keeps it with Snap too, held with Crouch from the stand and pressed on top of it', () => {
    for (const [name, hands] of SNAPS) {
      // To the end of the rise. Snap's deep stance slows the board down so much that it sinks away from 1.4 s on.
      const { rows } = ride(PATH, hands);
      const [least, most] = over(rows, begins(rows), 1.2, (row) => row.push);
      expect(least, name).toBeGreaterThan(0.78);
      expect(most, name).toBeLessThan(1.27);
    }
  });

  it('goes on by the stance held when Crouch is let go: to Compress under it as if Crouch were still there, and back up without one', () => {
    const [kept, letGo] = [undefined, 0.4].map((until) => ride(PATH, together(held('crouch', 0, 0, until), held('compress', 0.2)), { seconds: 1.8 }).rows);
    expect([kept, letGo].map((rows) => rows.at(-1)!.live)).toEqual([true, true]);
    for (let n = 0; n < kept.length; n += 1) expect(Math.abs(letGo[n].y - kept[n].y), `step ${n}`).toBeLessThan(0.01);
    expect(ride(PATH, held('crouch', 0, 0, 0.4), { seconds: 1.8 }).rows.at(-1)!.live).toBe(true);
  });

  it('pushes with what the leg carries and the way\'s own acceleration, whether the pose makes it or the waiting legs, but for the tenth of a second over which that load is averaged', () => {
    let [waited, made] = [0, 0];
    for (const hands of [crouch, together(held('crouch', 0.5), held('compress', 0.5)), together(crouch, held('compress', 0.6))]) {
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
    for (const [hands, height] of [[crouch, TALL - CROUCH_SHARE * CROUCH_DEPTH], [together(crouch, held('compress', 0.2)), TALL - CROUCH_DEPTH], [together(held('crouch', 0, 0, 0.4), held('compress', 0.2)), TALL - CROUCH_DEPTH], [held('crouch', 0, 0, 0.4), TALL]] as [Hands, number][]) expect(ride(PATH, hands, { seconds: 1.8 }).rows.at(-1)!.y).toBeCloseTo(height, 1);
  });
});

describe('one path (`?standRise=path`): no jump', () => {
  it('nor in the body\'s height or its vertical speed when Crouch is only tapped: from one step of the solver to the next the speed changes by what a quarter of the weight makes of it, today by up to three times that', () => {
    /** The most the body's vertical speed changes in one of the solver's own steps from 0.2 s to the path's end, as a share of what the weight makes of it in that time. */
    const jolt = (options: RideSessionOptions, hands: Hands, until: number): number => {
      let [speed, most, steps] = [Number.NaN, 0, 0];
      ride(options, hands, { watch: (r) => {
        const h = r.substep as number;
        steps += h;
        if (steps > 0.2 && steps <= until) most = Math.max(most, Math.abs(r.velocity.y - speed) / (G * h));
        speed = r.velocity.y;
      } });
      return most;
    };
    let today = 0;
    for (const [name, hands] of TAPS) {
      const end = ended(ride(PATH, hands).rows);
      expect(jolt(PATH, hands, end), name).toBeLessThan(0.27);
      today = Math.max(today, jolt(HIS, hands, end));
    }
    expect(today).toBeGreaterThan(0.75);
  });

  it('neither in the pose nor in the fold: the pose never goes back down nor faster than the legs fold, and the fold no faster than they do but for what the spring needs for a change of the push', () => {
    const cases: [string, Hands][] = [...KINDS, ...SNAPS, ['L2 and the front pump', together(crouch, tap(0.3))]];
    for (const at of [0.8, 1, 1.15]) cases.push([`L2 at ${at}`, held('crouch', at)], [`L2 and R2 at ${at}`, together(held('crouch', at), held('compress', at))]);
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
      // 2.35 in the four steps after the path's limit has begun to brake (Snap from the stand, at 1.6 s), else under 2.2.
      expect(folds, name).toBeLessThan(2.5);
      expect(back, name).toBeLessThan(1e-9);
      expect(rider.attached, name).toBe(true);
    }
  });
});

describe('one path (`?standRise=path`): the end', () => {
  it('has none of its own: with the stance held on unchanged it still carries the surfer at 4 s, on a board that is kept at speed', () => {
    for (const [name, hands] of [['L2', crouch], ['L2 at 0.2', held('crouch', 0.2)], ['L2 and R2', together(crouch, held('compress', 0.2))], ['both late', together(held('crouch', 0.5), held('compress', 0.5))], ['L2 to 0.4', held('crouch', 0, 0, 0.4)]] as [string, Hands][]) {
      const { rows, rider } = ride(PATH, hands, { seconds: 4, kept: true });
      expect(rider.attached, name).toBe(true);
      expect(rows.findIndex((row) => row.live) + rows.filter((row) => row.live).length, name).toBe(rows.length);
      // The clock of the rise is the one it has without the path.
      expect(rider.phaseDuration, name).toBe(0);
    }
  });

  it('comes with the first change of the stance after the rise\'s own time, not with one before it, nor with the trembling of a trigger', () => {
    const trembling: Hands = (t) => ({ crouch: 1, compress: t < 0.5 - EPS ? 0 : 1 - 0.01 * (Math.round(t / STEP) % 2) });
    for (const [name, hands, end] of [
      ['R2 at 1.15', together(crouch, held('compress', 1.15)), 3], ['R2 let go at 1.15', together(crouch, held('compress', 0.5, 0, 1.15)), 3], ['L2 let go at 1.15', held('crouch', 0, 0, 1.15), 3], ['trembling', trembling, 3],
      ['R2 at 1.25', together(crouch, held('compress', 1.25)), 1.25], ['R2 let go at 1.25', together(crouch, held('compress', 0.5, 0, 1.25)), 1.25], ['L2 let go at 1.25', held('crouch', 0, 0, 1.25), 1.25], ['R2 at 2.5', together(crouch, held('compress', 2.5)), 2.5],
    ] as [string, Hands, number][]) expect(ended(ride(PATH, hands, { seconds: 3, kept: true }).rows), name).toBeCloseTo(end, 6);
  });

  it('leaves nothing but the pose\'s last way: no other path begins, and once the pose is up it is the riding stance\'s to the bit', () => {
    for (const [name, hands] of [['L2', together(crouch, held('compress', 1.3))], ['L2 and R2', together(crouch, held('compress', 0.2, 0, 1.3))], ['both late', together(held('crouch', 0.5), held('compress', 0.5, 0, 1.3))]] as [string, Hands][]) {
      const { rows, rider } = ride(PATH, hands, { seconds: 2.4, kept: true });
      expect(ended(rows), name).toBeCloseTo(1.3, 6);
      expect(rider.risePath.arrived, name).toBe(true);
      expect(rider.postureRate.y, name).toBe(0);
      expect(rider.leg.height, name).toBe(TALL);
    }
  });

  it('leaves the game\'s own law and nothing else: with the switch taken away after it, the rest of the ride is the same in every number', () => {
    for (const [name, hands] of KINDS) {
      // R2 the other way round from 1.4 to 1.7 s ends the path, and a second time from 2.6 to 2.9 s is a pump after it.
      const pumps: Hands = (t) => { const keys = hands(t); return (t >= 1.4 - EPS && t < 1.7 - EPS) || (t >= 2.6 - EPS && t < 2.9 - EPS) ? { ...keys, compress: keys.compress ? 0 : 1 } : keys; };
      const whole = ride(PATH, pumps, { seconds: 3.2, kept: true });
      expect(ended(whole.rows), name).toBeLessThan(1.45);
      expect(whole.rider.attached, name).toBe(true);
      let taken = 0;
      const without = ride(PATH, (t) => { taken = t; return pumps(t); }, { seconds: 3.2, kept: true, watch: (rider) => { if (rider.risePath.arrived && rider.risesByPath) { expect(taken, name).toBeLessThan(2.6); rider.risesByPath = false; } } });
      expect(without.rider.risesByPath, name).toBe(false);
      expect(numbers(without), name).toEqual(numbers(whole));
    }
  });

  it('isn\'t missed on a board that slows down and sinks away: the body doesn\'t go on up to the riding stance, and the surfer stays up as long as with today\'s rise', () => {
    for (const [name, hands, depth] of [['L2', crouch, CROUCH_SHARE * CROUCH_DEPTH], ['L2 at 0.2', held('crouch', 0.2), CROUCH_SHARE * CROUCH_DEPTH], ['L2 and R2', together(crouch, held('compress', 0.3)), CROUCH_DEPTH]] as [string, Hands, number][]) {
      const [now, today] = [PATH, HIS].map((options) => ride(options, hands, { seconds: 4 }).rows.filter((row) => row.all[0] === 1));
      expect(now.length, name).toBeLessThan(4 / STEP);
      expect(now.at(-1)!.live, name).toBe(true);
      // Until 2.5 s the board still carries some of the weight. After that it is gone from under the feet, with today's rise too.
      expect(over(now, 1.2, 2.5, (row) => row.y)[1] - TALL + depth, name).toBeLessThan(0.08);
      expect(now.at(-1)!.t, name).toBeGreaterThan(today.at(-1)!.t - 0.15);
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
    const cases: [string, Hands][] = [['nothing', () => ({})], ...KINDS, ...SNAPS, ...ALONE, ['L2 and the front pump', together(crouch, tap(0.3))]];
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
    // Nor does a stand that stayed today's keep the next one from its path.
    const folded = ride(PATH, held('compress', 0.2), { seconds: 0.6, used });
    expect([folded.rider.risePath.passed, folded.rider.risePath.begun]).toEqual([true, false]);
    expect(ride(PATH, crouch, { seconds: 0.4, used }).rider.risePath.live).toBe(true);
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
      spot: 'canyon', seed: 3, significantHeight: 1.4, peakPeriod: 9, directionDegrees: 20, spreading: 24, tide: 0,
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
