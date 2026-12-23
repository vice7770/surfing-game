import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { SurfZoneRunner } from '../wave/SurfZoneRunner';
import type { SurfZoneConfig } from '../wave/SurfZoneSimulation';
import { AttachedRider, CROUCH_DEPTH, CROUCH_SHARE, SETTLE_TIME_SLOW, standRiseGentle, standRiseTime, type AttachedRiderOptions } from './AttachedRider';
import { BoardBody } from './BoardBody';
import { PlaneWater } from './PlaneWater';
import { RideSession, type RideInput, type RideSessionOptions } from './RideSession';
import { postureCenter, riderPose } from './riderPosture';

/**
 * **The surfer who holds Crouch lands low and stays low** (`?standRise=low`; `docs/research/stability/low-landing/BRIEF.md`).
 *
 * `gentle` in everything until Crouch is held during the rise after the pop-up. From then on the body goes from where it is straight to Crouch, and the pose is set so that the leg
 * carries it there. The path knows Crouch only: what Compress or Snap folds beyond it goes through the leg's own spring. What is asserted is that law, where it is not (standing tall, Compress and
 * Snap alone, the older rider), and that the body and the push under the feet stay calm.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const STEP = 1 / 60;
const EPS = 1e-9;
/** The surfer's own switches of `wet-rail/address.txt`. */
const HIS: RideSessionOptions = {
  rider: 'new', feltFrame: 'deck', riderBody: 'two', stanceReach: 'keep', plantFloor: '6', flows: 'three', legTwist: 'braced', deckHollow: 'dry', frontPump: 'legs', reverseDip: 'sink-pace-compress',
  climbUnder: 'on', fastRail: 'on', bothHeld: 'deeper', waterPicture: 'face', legPace: 'feet', standRise: 'gentle', balanceKnees: 'off', comeUp: 'quick', leanIn: 'quick',
};
const LOW: RideSessionOptions = { ...HIS, standRise: 'low' };
type Keys = Partial<RideInput>;
/** What is held, by the time since the stand, s. */
type Hands = (t: number) => Keys;
const from = (key: 'crouch' | 'compress' | 'snap', at: number, until = Number.POSITIVE_INFINITY): Hands => (t) => (t >= at - EPS && t < until - EPS ? { [key]: 1 } : {});
const both = (...hands: Hands[]): Hands => (t) => Object.assign({}, ...hands.map((h) => h(t)));
/** A key's way to a full stance: over 0.2 s (`AxisRamp`). */
const ramp = (key: 'crouch' | 'compress' | 'snap', at: number): Hands => (t) => (t >= at - EPS ? { [key]: Math.min(1, (t - at + STEP) / 0.2) } : {});

interface Row {
  /** Since the stand, s, at the end of the step. */
  t: number;
  /** Every number of the ride. */
  all: number[];
  /** The body's middle over the feet along the leg, m, and its speed there, m/s; and the push under the feet, body weights. */
  height: number; speed: number; load: number;
}
/** One update of the rising surfer's pose: the clock and what it went on by, s, where the pose has the body's middle, m, and its rate, m/s. */
interface Place { t: number; h: number; y: number; rate: number }
interface Ride { rows: Row[]; places: Place[]; rider: Any; session: RideSession }

/** Flat water: a surfer pops up at 10 m/s, and from the stand on holds what `hands` say. */
function ride(options: RideSessionOptions, hands: Hands, { seconds = 1.5, used, watch }: { seconds?: number; used?: RideSession; watch?: (rider: Any) => void } = {}): Ride {
  const water = new PlaneWater();
  const session = used ?? new RideSession(options);
  session.place({ x: 0, z: 0, heading: 0, speed: 10, phase: 'prone' }, water);
  const rider: Any = session.rider;
  const step = (keys: Keys, popUp = false): void => session.step(STEP, water, { paddle: false, steer: 0, popUp, ...keys });
  step({}, true);
  for (let n = 0; rider.phase !== 'standing' && n < 120; n += 1) step({});
  expect(rider.phase).toBe('standing');
  const places: Place[] = [];
  const update = Object.getPrototypeOf(rider).updatePosture as () => void;
  rider.updatePosture = (): void => {
    update.call(rider);
    if (rider.phase !== 'standing' || !(rider.phaseDuration > 0)) return;
    places.push({ t: rider.phaseTime, h: rider.phaseStep, y: rider.localCenter.y, rate: rider.postureRate.y });
    watch?.(rider);
  };
  const rows = Array.from({ length: Math.round(seconds / STEP) }, (_, n) => {
    step(hands(n * STEP));
    const { board } = session;
    const f = rider.contact.force;
    return {
      t: (n + 1) * STEP, height: rider.leg.height + rider.leg.extension, speed: rider.leg.rate + rider.postureRate.y, load: Math.hypot(f.x, f.y, f.z) / (rider.mass * 9.81),
      all: [
        rider.attached ? 1 : 0, ...board.position.toArray(), ...board.orientation.toArray(), ...board.velocity.toArray(), ...board.angularVelocity.toArray(), ...rider.position.toArray(), ...rider.velocity.toArray(),
        ...rider.parts, rider.leg.rest, rider.leg.extension, rider.bank.angle, rider.bank.rate,
      ],
    };
  });
  delete rider.updatePosture;
  return { rows, places, rider, session };
}
const numbers = (r: Ride): number[][] => r.rows.map((row) => row.all);
const over = (rows: Row[], since: number, value: (row: Row) => number): [number, number] => {
  const all = rows.filter((row) => row.t >= since - EPS).map(value);
  return [Math.min(...all), Math.max(...all)];
};
/** The riding stance's height and Crouch's, m, as the surfer stands there. */
const TALL = ((): number => { const { rider } = ride(HIS, () => ({}), { seconds: 1.3 }); return rider.leg.height as number; })();
const CROUCH = TALL - CROUCH_SHARE * CROUCH_DEPTH;

describe('landing low (`?standRise=low`): where it is `gentle`', () => {
  it('takes the same time and is drawn by the same law', () => {
    expect([standRiseTime('low'), standRiseGentle('low'), standRiseGentle('gentle'), standRiseGentle('slow'), standRiseGentle()]).toEqual([SETTLE_TIME_SLOW, true, true, false, false]);
    const rider = new AttachedRider(new BoardBody().shape, { phase: 'standing', ...(LOW as AttachedRiderOptions) });
    expect([rider.riseTime, rider.riseGentle]).toEqual([SETTLE_TIME_SLOW, true]);
  });

  it('is `gentle` in every number with no stance held, with Compress alone and with Snap alone, pressed at once or over a key\'s 0.2 s, early or late', () => {
    const cases: [string, Hands][] = [['nothing', () => ({})], ['Compress half pulled', () => ({ compress: 0.5 })], ['Snap, 0.2', from('snap', 0.2)], ['Snap, a key', ramp('snap', 0.2)]];
    for (const at of [0, 0.2, 0.5]) cases.push([`Compress, ${at}`, from('compress', at)], [`Compress, a key, ${at}`, ramp('compress', at)]);
    cases.push(['Compress let go', from('compress', 0.1, 0.5)]);
    for (const [name, hands] of cases) expect(numbers(ride(LOW, hands)), name).toEqual(numbers(ride(HIS, hands)));
  });

  it('is `gentle` until Crouch is pressed, and on the step it is pressed the pose stands where it stood', () => {
    const [low, gentle] = [LOW, HIS].map((options) => ride(options, from('crouch', 0.4)));
    const until = low.rows.findIndex((row) => row.t > 0.4 + EPS);
    expect(until).toBe(24);
    expect(numbers(low).slice(0, until)).toEqual(numbers(gentle).slice(0, until));
    expect(numbers(low)[until + 2]).not.toEqual(numbers(gentle)[until + 2]);
    // The first update with Crouch held starts from the pose and the rate that `gentle` has then.
    const first = low.places.findIndex((place, n) => place.y !== gentle.places[n].y || place.rate !== gentle.places[n].rate);
    expect(low.places[first].t).toBeGreaterThan(0.4);
    expect(Math.abs(low.places[first].y - gentle.places[first].y)).toBeLessThan(0.002);
  });

  it('is `gentle` for a surfer without the free body', () => {
    const older: RideSessionOptions = { legPace: 'feet' };
    expect(numbers(ride({ ...older, standRise: 'low' }, from('crouch', 0.2)))).toEqual(numbers(ride({ ...older, standRise: 'gentle' }, from('crouch', 0.2))));
  });
});

describe('landing low (`?standRise=low`): the way to Crouch', () => {
  it('never takes the body more than 3 cm over Crouch, and from 0.3 s on the push under the feet stays within a fifth of the weight', () => {
    for (const at of [0, 0.2]) {
      const { rows } = ride(LOW, from('crouch', at));
      expect(over(rows, 0, (row) => row.height)[1], `${at}`).toBeLessThan(CROUCH + 0.03);
      const [least, most] = over(rows, 0.3, (row) => row.load);
      expect(least, `${at}`).toBeGreaterThan(0.8);
      expect(most, `${at}`).toBeLessThan(1.2);
      expect(rows[rows.length - 1].height, `${at}`).toBeCloseTo(CROUCH, 2);
    }
    // As the game has it today, Crouch held from the stand swings the push by most of the weight.
    const [least, most] = over(ride(HIS, from('crouch', 0)).rows, 0.3, (row) => row.load);
    expect(least).toBeLessThan(0.65);
    expect(most).toBeGreaterThan(1.4);
  });

  it("is the bench's law in every digit, with the stance let go and with Compress and Snap on top included", () => {
    for (const hands of [from('crouch', 0), from('crouch', 0.2), from('crouch', 0.6), from('crouch', 0.2, 0.7), both(from('crouch', 0), from('compress', 0.2, 0.8)), both(from('crouch', 0.1), from('snap', 0.5))]) {
      let [y, v, p, r, steps] = [Number.NaN, 0, 0, 0, 0];
      ride(LOW, hands, {
        watch: (rider) => {
          if (Number.isNaN(rider.lowY)) return;
          const { leg, phaseTime, phaseStep: h, mass } = rider;
          const start = postureCenter(rider.fromParts, rider.partMasses).y;
          const rise = postureCenter(riderPose(rider.shape, 'standing', rider.stance, rider.stanceForward).parts, rider.partMasses).y - start;
          if (Number.isNaN(y)) [y, v, p, r] = [rider.lowY, rider.lowV, rider.lowP, rider.lowR];
          else {
            // The bench's own words (`AttachedRider.keepLow` on `claude/snap-try`, with `pace` 3), Crouch's height at the least and the legs' fold down to Crouch's.
            const held = Math.min(CROUCH_SHARE, Math.max(rider.crouchShareAsked, Math.max(0, Math.min(1, rider.compressAsked)), rider.snapping));
            const a = 3 * 3 * (rise - held * CROUCH_DEPTH - y) - 2 * 3 * v;
            v += a * h;
            y += v * h;
            r = v + (rider.legStiffness * (y - Math.max(leg.rest, -CROUCH_SHARE * CROUCH_DEPTH) - p) + mass * a) / Math.max(1, rider.legDamping);
            p += r * h;
            steps += 1;
          }
          expect([rider.lowY, rider.lowV, rider.lowP, rider.lowR]).toEqual([y, v, p, r]);
          const u = Math.max(0, Math.min(1, (phaseTime / SETTLE_TIME_SLOW - 0.75) / 0.25));
          const e = u * u * (3 - 2 * u);
          expect(rider.localCenter.y - start).toBeCloseTo(p + (rise - p) * e, 9);
          expect(rider.postureRate.y).toBeCloseTo(r * (1 - e) + ((rise - p) * 6 * u * (1 - u)) / (0.25 * SETTLE_TIME_SLOW), 9);
        },
      });
      expect(steps).toBeGreaterThan(100);
    }
  });

  it('has the same path with Compress or Snap on top as without: what they fold beyond Crouch goes through the leg', () => {
    /** The path's height and the pose's, m, on every update since it began. */
    const path = (hands: Hands): { t: number[]; y: number[]; p: number[]; rows: Row[] } => {
      const [t, y, p]: number[][] = [[], [], []];
      const { rows } = ride(LOW, hands, { watch: (rider) => { if (!Number.isNaN(rider.lowY)) { t.push(rider.phaseTime); y.push(rider.lowY); p.push(rider.lowP); } } });
      return { t, y, p, rows };
    };
    const alone = path(from('crouch', 0));
    // Compress held on when Crouch is let go keeps the path at Crouch too.
    const cases: [string, Hands][] = [['Crouch let go under Compress', both(from('crouch', 0, 0.7), from('compress', 0.3))], ['a pump by keys', both(from('crouch', 0), ramp('compress', 0.2))], ['Snap', both(from('crouch', 0), from('snap', 0.6))]];
    for (const at of [0.2, 0.3, 0.6]) cases.push([`Compress from ${at}`, both(from('crouch', 0), from('compress', at))], [`a pump from ${at}`, both(from('crouch', 0), from('compress', at, at + 0.2))]);
    for (const [name, hands] of cases) {
      const { t, y, p, rows } = path(hands);
      expect(y, name).toEqual(alone.y);
      // The legs are at Crouch's depth sooner with Compress, so the pose is ahead by up to 3 cm on the way, and back before the rise's last quarter: nothing of Compress is left for that.
      for (let n = 0; n < t.length; n += 1) expect(Math.abs(p[n] - alone.p[n]), `${name}, ${t[n]}`).toBeLessThan(t[n] < 0.75 * SETTLE_TIME_SLOW ? 0.03 : 0.001);
      // The legs do fold: the body goes below Crouch.
      if (name !== 'Snap') expect(over(rows, 0.3, (row) => row.height)[0], name).toBeLessThan(CROUCH - (name.startsWith('a pump from') ? 0.03 : 0.05));
    }
  });

  it('leaves no jump in the pose, in the height or in the speed when Crouch is pressed late, let go, or changed to Compress or Snap in the middle', () => {
    const cases: [string, Hands][] = [];
    for (const at of [0.2, 0.4, 0.6, 0.9, 1.1]) cases.push([`pressed at ${at}`, from('crouch', at)]);
    for (const at of [0.1, 0.3, 0.6, 1]) cases.push([`let go at ${at}`, from('crouch', 0, at)]);
    for (const at of [0.1, 0.2, 0.3, 0.6, 1]) cases.push([`Compress on top at ${at}`, both(from('crouch', 0), from('compress', at))]);
    cases.push(['Compress on top at 0.2, both by keys', both(ramp('crouch', 0), ramp('compress', 0.2))], ['Compress in its place at 0.3', both(from('crouch', 0, 0.3), from('compress', 0.3))]);
    for (const at of [0.3, 0.7]) cases.push([`Compress let go at ${at}`, both(from('crouch', 0), from('compress', 0, at))], [`the pump, let go at ${at}`, both(from('crouch', 0), from('compress', 0.1, at))]);
    for (const at of [0.2, 0.6]) cases.push([`Snap on top at ${at}`, both(from('crouch', 0), from('snap', at))]);
    // Crouch let go while Compress stays, and both let go at once, in the middle of the rise.
    for (const at of [0.4, 0.6, 0.9, 1.1]) cases.push([`Crouch let go at ${at} under Compress`, both(from('crouch', 0, at), from('compress', 0.2))], [`both let go at ${at}`, both(from('crouch', 0, at), from('compress', 0.2, at))]);
    for (const [name, hands] of cases) {
      const { rows, places } = ride(LOW, hands);
      expect(rows.every((row) => row.all[0] === 1), name).toBe(true);
      // The pose goes at its rate on every update, no faster than the legs fold.
      for (let n = 1; n < places.length; n += 1) {
        const { t, h, y, rate } = places[n];
        if (h <= 0 || t === places[n - 1].t) continue;
        expect(Math.abs(rate), `${name}, ${t}`).toBeLessThan(1.3);
        // Within a third of a millimetre, but for the update on which a press in the rise's last quarter begins the path: there a part of what is left of it comes in at once.
        const jump = Math.abs(y - places[n - 1].y - rate * h);
        expect(jump, `${name}, ${t}`).toBeLessThan(name.startsWith('pressed at') && Number(name.slice(11)) >= 0.9 ? 0.002 : 0.0003);
      }
      // The body's speed changes by no more than its weight could make of it: nothing kicks it up or pulls it down, and the feet stay on the board.
      for (let n = 1; n < rows.length; n += 1) {
        expect(Math.abs(rows[n].height - rows[n - 1].height), `${name}, ${rows[n].t}`).toBeLessThan(1 * STEP);
      }
      const quickest = (all: Row[]): number => Math.max(...all.slice(1).map((row, n) => Math.abs(row.speed - all[n].speed) / STEP / 9.81));
      const most = quickest(rows);
      // Standing up out of both stances at once takes more, today too.
      if (most >= 0.9) {
        expect(name).toMatch(/^both let go/);
        expect(most, name).toBeLessThan(1.05 * quickest(ride(HIS, hands).rows));
        expect(over(rows, 0.1, (row) => row.load)[1], name).toBeLessThan(over(ride(HIS, hands).rows, 0.1, (row) => row.load)[1]);
      }
      // Half the weight at least, but where today's own way, until Crouch is held alone, takes more off.
      const least = over(rows, 0.1, (row) => row.load)[0];
      if (least < 0.5) expect(least, name).toBeGreaterThan(over(ride(HIS, hands).rows, 0.1, (row) => row.load)[0] - 1e-6);
    }
  });

  it('begins as Compress is let go with Crouch still held, from the height and the speed the body has then', () => {
    for (const at of [0.2, 0.3, 0.5, 0.8]) {
      const hands = both(from('crouch', 0), from('compress', 0, at));
      let began = -1;
      let [was, body] = [0, 0];
      const low = ride(LOW, hands, {
        watch: (rider) => {
          if (began < 0 && !Number.isNaN(rider.lowY)) {
            began = rider.phaseTime;
            // The path's own height and speed on its first update, beside the body's on the leg and under the pose as they were; what Compress has folded beyond Crouch isn't the path's.
            const start = postureCenter(rider.fromParts, rider.partMasses).y;
            const beyond = Math.max(0, -CROUCH_SHARE * CROUCH_DEPTH - rider.leg.rest);
            if (at >= 0.5) expect(beyond, `${at}`).toBeGreaterThan(0.05);
            expect(rider.lowY + start, `${at}`).toBeCloseTo(rider.localCenter.y + rider.leg.extension + beyond, 9);
            expect(Math.abs(rider.lowV - (was + rider.leg.rate)), `${at}`).toBeLessThan(0.02);
          }
          was = rider.postureRate.y;
          body = rider.lowY;
        },
      });
      expect(body).not.toBeNaN();
      expect(began, `${at}`).toBeGreaterThan(at - EPS);
      expect(began, `${at}`).toBeLessThan(at + STEP + EPS);
      // `gentle` to the bit until then.
      const steps = Math.round(at / STEP);
      expect(numbers(low).slice(0, steps), `${at}`).toEqual(numbers(ride(HIS, hands)).slice(0, steps));
      expect(low.rows[low.rows.length - 1].height, `${at}`).toBeCloseTo(CROUCH, 1);
    }
  });

  it('ends where the rise ends as ever: the riding stance\'s pose at 1.2 s, at rest, and in the middle of it for a surfer who lets go', () => {
    for (const hands of [from('crouch', 0), from('crouch', 0, 0.5), both(from('crouch', 0), from('compress', 0.5))]) {
      const { places, rider } = ride(LOW, hands);
      const last = places[places.length - 1];
      expect(last.t).toBeGreaterThan(SETTLE_TIME_SLOW - 0.01);
      expect(Math.abs(last.y - rider.localCenter.y)).toBeLessThan(0.001);
      expect(Math.abs(last.rate)).toBeLessThan(0.02);
    }
    expect(over(ride(LOW, from('crouch', 0, 0.5)).rows, 1.4, (row) => row.height)[0]).toBeCloseTo(TALL, 1);
  });

  it('starts clean on a second ride and on a second stand', () => {
    const used = new RideSession(LOW);
    const first = ride(LOW, from('crouch', 0), { seconds: 0.5, used });
    expect(first.rider.lowY).not.toBeNaN();
    // Standing tall the second time, as on a fresh board but for the last digits (the session's own); a rise left over from the first would be centimetres.
    const [second, fresh] = [ride(LOW, () => ({}), { used }), ride(HIS, () => ({}))].map(numbers);
    for (let n = 0; n < fresh.length; n += 1) for (let k = 0; k < fresh[n].length; k += 1) expect(Math.abs(second[n][k] - fresh[n][k]), `step ${n}, number ${k}`).toBeLessThan(1e-9);
    expect(first.rider.lowY).toBeNaN();
    // And with any new move of the body, as standing up again after lying down.
    const again = ride(LOW, from('crouch', 0), { seconds: 0.5 }).rider;
    expect(again.lowY).not.toBeNaN();
    again.beginTransition('standing', SETTLE_TIME_SLOW);
    expect(again.lowY).toBeNaN();
    // A stand that has nothing to rise is left as it is.
    const { session, rider } = ride(LOW, () => ({}), { seconds: 1.3 });
    rider.beginTransition('standing', SETTLE_TIME_SLOW);
    for (let n = 0; n < 20; n += 1) session.step(STEP, new PlaneWater(), { paddle: false, steer: 0, popUp: false, crouch: 1 });
    expect(rider.localCenter.y).not.toBeNaN();
    expect(rider.attached).toBe(true);
  });

  it("reaches the game's own surfer through the runner, and the stability report's", () => {
    const sea: SurfZoneConfig = {
      spot: 'point', seed: 3, significantHeight: 1.4, peakPeriod: 9, directionDegrees: 20, spreading: 24, tide: 0,
      componentCount: 12, alongShore: 40, dx: 1, fineSpacing: 1, coarseSpacing: 4, spinUpPeriods: 1, rider: 'new', waterPicture: 'face',
    };
    const lands = (config: SurfZoneConfig): unknown => (new SurfZoneRunner(config, { rider: true }, 'warm').session!.rider as Any).landsLow;
    expect(lands({ ...sea, standRise: 'low' })).toBe(true);
    expect(lands({ ...sea, standRise: 'gentle' })).toBe(false);
    const script = readFileSync(new URL('../../scripts/stability-ride.ts', import.meta.url), 'utf8');
    const keys = script.slice(script.indexOf('const RIDER_KEYS = ['));
    expect(keys.slice(0, keys.indexOf('] as const'))).toMatch(/'standRise'/);
  });
});
