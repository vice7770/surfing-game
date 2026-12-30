/**
 * **The balance that knows the water** (`?waterPicture=on|quick|tall|plan|face`; `docs/research/stability/water-picture/BRIEF-2.md` to `BRIEF-6.md`).
 *
 * - C0: without the switch the rider's balance is the plain controller; with it, standing tall, the ride is today's in every digit.
 * - The law: its weights are the fit's, and at any speed and depth its weights, terms, sum and slope are the bench's (`recorded-sea/curved.ts`).
 * - The lean's two limits, by the depth and by the speed.
 * - The picture averaged over the speeds near the board's is the bench's.
 * - The gains: `flatGains` is `dlqr`, digit for digit.
 * - The port: the pair of balances sends what the bench's pair (`recorded-sea/policy.ts`) sends, digit for digit.
 * - The share: at depths 0, 0.05, 0.12, 0.19 and 0.30 m, and only while a stance is held or the body is on its way up from one.
 * - Snap and riding straight: how each takes the share down and gives it back, and the first tick, and a reset in the middle.
 * - `tall`: its own share in a turn that the stick began, the wait, the speed gate and its keep, and a reset in the middle.
 * - `plan`: the port again, with his feet; the word and the command that was sent; what is felt at once and what late; the plan from its start to its
 *   end, also with no share; how his feet slow it; and a reset in the middle.
 * - `face`: the port again, on a tilting face; the push and its slope; the tilt carried on; the aim, whose lean stays `plan`'s; the word; and `plan` to the digit on level water.
 * - The switches beside it: the knees let go with Compress (`?kneeEnd=release`), the knees the balance leaves alone (`?balanceKnees=off`) and the
 *   slower rises (`?standRise=slow|gentle`), on the rider; the legs that wait for the feet (`?legPace=feet`);
 *   the quicker lean into a turn (`?leanIn=quick`) and the surfer who stands up as the stick and the stance are let go (`?comeUp=quick`).
 * - C3: the mirrored state gives the mirrored command. C4: a finite, bounded aim everywhere the rider can be.
 */
import { readFileSync } from 'node:fs';
import { Quaternion, Vector3 } from 'three';
import { describe, expect, it, vi } from 'vitest';
import { lawAt, missing, slope, smoothed, terms, type Curved } from '../../docs/research/stability/recorded-sea/curved';
import { attachPolicy, type Policy } from '../../docs/research/stability/recorded-sea/policy';
import { AttachedRider, SETTLE_TIME, SETTLE_TIME_SLOW, gentleRise, gentleRiseRate, standRiseTime, type AttachedRiderOptions } from './AttachedRider';
import { BoardBody } from './BoardBody';
import { PlaneWater } from './PlaneWater';
import { RideSession, type RideInput, type RideSessionOptions } from './RideSession';
import { CONTROL_STEP, DEFAULT_WEIGHTS, PredictiveController, SCHEDULE_DEPTHS_DEEP, SCHEDULE_RAILS, dlqr, scheduledDesign, type DesignWeights } from './predictiveBalance';
import { flatGains } from './flatGains';
import { LAW_STATES, LAW_WEIGHTS, PLATE_LAWS, lawTerms, waterLawAt, waterMiss, waterSlope } from './waterLaw';
import { WATER_LAWS } from './waterLawData';
import { riderPose } from './riderPosture';
import { WaterPictureController, facePush, facePushSlope, plannedLeanLimit, waterLeanLimit, waterShare } from './waterPicture';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const STEP = 1 / 60;
const deg = (a: number): number => (a * Math.PI) / 180;
/** The owner's address's rider options of 2026-12-15. */
const HIS: AttachedRiderOptions = {
  rider: 'new', feltFrame: 'deck', riderBody: 'two', stanceReach: 'keep', plantFloor: '6', flows: 'three', legTwist: 'braced',
  frontPump: 'legs', reverseDip: 'sink-pace-compress', fastRail: 'on', bothHeld: 'deeper',
};
const WEIGHTS = { ...DEFAULT_WEIGHTS, riderBody: 'two', plantFloor: 6, railRows: 'G12b' } as DesignWeights;
const LIMITS = { ankle: 0.25, twist: 40 };
/** The bench's own two settings. */
const ARMS = JSON.parse(readFileSync('docs/research/stability/recorded-sea/pause/final.json', 'utf8')) as Record<'B0ta' | 'B0kta', Policy & { curved: Curved }>;
const ORDER4 = JSON.parse(readFileSync('docs/research/stability/recorded-sea/pause/order4.json', 'utf8')) as { N35h: Policy & { curved: Curved } };
const ORDER5 = JSON.parse(readFileSync('docs/research/stability/recorded-sea/measured/arms-now.json', 'utf8')) as Record<'R2p1g' | 'lgi', Policy & { curved: Curved }>;
// The bench's `plan` and `face` without their knees and the gentle rise, which need a whole rider.
const ARM = { on: ARMS.B0ta, quick: ARMS.B0kta, tall: ORDER4.N35h, plan: { ...ORDER5.R2p1g, ownDrop: undefined, kneeFree: undefined }, face: { ...ORDER5.lgi, ownDrop: undefined, kneeFree: undefined, rise: undefined } };
const VALUES = ['on', 'quick', 'tall', 'plan', 'face'] as const;

/** Numbers from a fixed seed, 0–1. */
function numbers(seed: number): () => number {
  let s = seed;
  return () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; };
}
/** A state as the rides have them and past them, and a speed. */
function anyState(next: () => number): { x: number[]; v: number } {
  const most = [1.3, 4.5, 1.3, 3, 3, 0.45, 1, 3, 0.3, 45];
  return { x: most.map((m) => m * (2 * next() - 1)), v: 3 + 13 * next() };
}
const digits = (a: ArrayLike<number>): number[] => Array.from(a, (v) => v + 0);

describe('the law of what the water does to a rolled board', () => {
  it("has the fit's own weights", () => {
    const fit = JSON.parse(readFileSync('docs/research/stability/recorded-sea/pause/laws.json', 'utf8')) as { depths: { at: number; law: number[][]; slow: number[][] }[] };
    const own = fit.depths.map(({ at, law, slow }) => ({ at, law, slow }));
    expect(WATER_LAWS).toEqual(own);
    for (const v of VALUES) expect(ARM[v].curved.depths).toEqual(own);
  });

  it('has weights of its own for the hull that carries at steep angles what plates carry, read only where a bench asks for them', () => {
    const w = new Float64Array(LAW_WEIGHTS), plates = new Float64Array(LAW_WEIGHTS);
    for (const depth of [0, 0.1, 0.195, 0.25, 0.3]) for (const v of [5, 7.5, 9, 12]) {
      waterLawAt(v, depth, w);
      waterLawAt(v, depth, plates, PLATE_LAWS);
      expect(plates.every(Number.isFinite)).toBe(true);
      expect(digits(plates)).not.toEqual(digits(w));
    }
    // No address reads them, the repaired hull's neither: the refit was not good enough (`docs/research/stability/plate-picture/README.md`). A bench asks for them.
    for (const wallGlide of [undefined, 'on', 'cross-column-square']) {
      const { waterBalance } = new RideSession({ ...HIS, waterPicture: 'face', ...(wallGlide ? { wallGlide } : {}) } as Any).rider as Any;
      expect(waterBalance.water.laws, `${wallGlide}`).toBeUndefined();
      waterBalance.onPlates();
      expect(waterBalance.water.laws).toBe(PLATE_LAWS);
    }
  });

  it("gives the bench's weights, terms, sum and slope in every digit at any stance and speed, and turns over with the side", () => {
    const next = numbers(1);
    const w = new Float64Array(LAW_WEIGHTS);
    const f = new Float64Array(26);
    const m = new Float64Array(4);
    const back = new Float64Array(4);
    const s = new Float64Array(40);
    for (const depth of [-0.01, 0, 0.1, 0.195, 0.25, 0.3, 0.45]) for (const v of [5, 6, 7.5, 9, 12]) {
      const law = lawAt(ARM.on.curved, v, depth);
      waterLawAt(v, depth, w);
      expect(digits(w), `${depth} m, ${v} m/s`).toEqual(digits(law.law!.flat()));
      for (let n = 0; n < 20; n += 1) {
        const { x } = anyState(next);
        lawTerms(x, v, f);
        expect(digits(f)).toEqual(digits(terms(x, v).slice(0, 26)));
        const bench = missing(law, x, v, 1);
        waterMiss(w, x, v, m);
        expect(digits(m)).toEqual(LAW_STATES.map((i) => bench[i] + 0));
        waterMiss(w, x.map((a) => -a), v, back);
        expect(digits(back)).toEqual(digits(m).map((a) => -a + 0));
        waterSlope(w, x, v, s, back);
        expect(digits(back)).toEqual(digits(m));
        const own = slope(law, x, v, 1);
        expect(digits(s)).toEqual(LAW_STATES.flatMap((i) => digits(own[i])));
      }
    }
  });
});

describe('what the water\'s balance is asked and reads', () => {
  it('is at most 40 degrees in Crouch and 45 in Compress, and 35 to 45 by the speed, the smaller of the two', () => {
    const most = (speed: number, depth: number): number => waterLeanLimit(speed, depth) / deg(1);
    for (const [depth, limit] of [[0, 40], [0.1, 40], [0.195, 40], [0.2475, 42.5], [0.3, 45], [0.45, 45]]) expect(most(12, depth)).toBeCloseTo(limit, 9);
    for (const [speed, limit] of [[3, 35], [8.5, 35], [9, 37.5], [9.5, 40], [10.5, 45], [16, 45]]) expect(most(speed, 0.3)).toBeCloseTo(limit, 9);
    expect(most(8.5, 0.195)).toBeCloseTo(35, 9);
    expect(most(9.5, 0.2475)).toBeCloseTo(40, 9);
    expect(most(10, 0.195)).toBeCloseTo(40, 9);
  });

  it('is at most 35 degrees standing tall with `tall`, up to 40 in Crouch, and the same from there', () => {
    for (const [depth, limit] of [[-0.01, 35], [0, 35], [0.0975, 37.5], [0.195, 40], [0.2475, 42.5], [0.3, 45], [0.45, 45]]) expect(waterLeanLimit(12, depth, true) / deg(1)).toBeCloseTo(limit, 9);
    for (const speed of [5, 9.1, 12]) for (const depth of [0.195, 0.25, 0.4]) expect(waterLeanLimit(speed, depth, true)).toBe(waterLeanLimit(speed, depth));
  });

  it('is with `plan` as `tall` by the depth, and 38 to 45 degrees by the speed', () => {
    for (const depth of [-0.01, 0, 0.0975, 0.195, 0.25, 0.3, 0.45]) expect(plannedLeanLimit(12, depth)).toBe(waterLeanLimit(12, depth, true));
    for (const [speed, limit] of [[3, 38], [8.5, 38], [9.5, 41.5], [10.5, 45], [16, 45]]) expect(plannedLeanLimit(speed, 0.3) / deg(1)).toBeCloseTo(limit, 9);
    expect(plannedLeanLimit(8.5, 0) / deg(1)).toBeCloseTo(35, 9);
  });

  it("is the picture averaged over the speeds near the board's, the bench's in every digit", () => {
    for (const v of VALUES) {
      const weights = { ...WEIGHTS, ...ARM[v].weights } as DesignWeights;
      const bench: Any = new PredictiveController(weights);
      const own: Any = new WaterPictureController(WEIGHTS, 'tan', v).water;
      expect(own.weights).toEqual(weights);
      for (const [speed, depth, rail] of [[3, 0.3, 12], [5.8, 0.3, 12], [7.3, 0.195, 5], [9, 0.25, 0], [10.2, 0.12, 12], [11.7, 0, 3], [15, 0.45, 12], [8.1234, 0.2711, 7.77]]) {
        const d = smoothed((s) => bench.blend(s, depth, deg(rail)), speed);
        const name = `${v} ${speed} ${depth} ${rail}`;
        const out = new Float64Array(190);
        own.smoothed(speed, depth, deg(rail), out);
        expect(digits(out), name).toEqual(digits([d.phi, d.gamma, d.l].flat(2)));
        const gains = new Float64Array(20);
        own.smoothed(speed, depth, deg(rail), gains, true);
        expect(digits(gains), name).toEqual(digits(d.k.flat()));
        // The estimate's matrices are the model's again: the filter's step is worked out from that.
        expect(d.phiE).toEqual(d.phi);
        expect(d.gammaE).toEqual(d.gamma);
        expect(d.bias).toBe(false);
      }
    }
  });
});

describe('the gains, quick', () => {
  const q = [...WEIGHTS.stateScale.map((s) => CONTROL_STEP / (s * s)), 0, 0];
  const r = WEIGHTS.commandScale.map((s) => (WEIGHTS.rho * CONTROL_STEP) / s ** 2);
  it("are `dlqr`'s in every digit", () => {
    const next = numbers(2);
    const bent = new Float64Array(40);
    const out = new Float64Array(20);
    const w = new Float64Array(LAW_WEIGHTS);
    for (const speed of [4, 7.5, 10, 12]) for (const depth of SCHEDULE_DEPTHS_DEEP) for (const rail of [SCHEDULE_RAILS[0], SCHEDULE_RAILS[2]]) {
      const d = scheduledDesign(speed, depth, rail, WEIGHTS);
      waterLawAt(speed, depth, w);
      waterSlope(w, anyState(next).x.map((v) => 0.6 * v), speed, bent, new Float64Array(4));
      const phi = d.phi.map((row) => row.slice());
      LAW_STATES.forEach((i, k) => { for (let j = 0; j < 10; j += 1) phi[i][j] += bent[k * 10 + j]; });
      const k = dlqr(phi, d.gamma, q.map((v, i) => q.map((_, j) => (i === j ? v : 0))), [[r[0], 0], [0, r[1]]]);
      expect(flatGains(Float64Array.from(phi.flat()), Float64Array.from(d.gamma.flat()), q, r, out)).toBe(true);
      expect(digits(out)).toEqual(digits(k.flat()));
    }
  });

  it('says so, and writes nothing, where the rule has no finite answer', () => {
    const out = new Float64Array(20).fill(7);
    expect(flatGains(new Float64Array(100).fill(Number.NaN), new Float64Array(20).fill(1), q, r, out)).toBe(false);
    expect(digits(out)).toEqual(new Array(20).fill(7));
  });
});

/** A tick's inputs: a rider that leans, turns and settles, the same for every balance it is given to. */
interface Tick { sense: number[]; speed: number; depth: number; bank: number; twist: number; rail: number; held: boolean; snap?: number; place?: number; push?: number; tilt?: number; up?: boolean }
/** The water's tilt across a board that points along +z, from the water's normal, as the rider and the bench read it. */
const upOf = (tilt: number): { x: number; y: number; z: number } => ({ x: -Math.sin(tilt), y: Math.cos(tilt), z: 0 });
const tiltOf = (up: { x: number; y: number }): number => -Math.atan2(up.x, up.y);
function ticks(count: number, side = 1, depthAt: (n: number) => number = () => 0.3): Tick[] {
  const out: Tick[] = [];
  for (let n = 0; n < count; n += 1) {
    const t = n * STEP;
    const lean = 0.7 * Math.sin(2.1 * t);
    const roll = 0.55 * Math.sin(2.1 * t - 0.2);
    const turn = 1.4 * Math.sin(2.1 * t - 0.5);
    const twist = 0.3 * Math.sin(3 * t);
    out.push({
      sense: [lean, 1.47 * Math.cos(2.1 * t), turn + 0.9 * Math.cos(3 * t), twist, 0.9 * Math.cos(3 * t), lean - roll, 1.47 * Math.cos(2.1 * t) - 1.15 * Math.cos(2.1 * t - 0.2), 0, 0].map((v) => side * v),
      speed: 10 + 2.5 * Math.sin(0.7 * t), depth: depthAt(n), bank: side * 0.85 * Math.sin(2.1 * t + 0.3), twist: side * 0.1 * Math.sin(t), rail: deg(12) * Math.min(1, Math.abs(3 * Math.sin(2.1 * t + 0.3))), held: true,
    });
  }
  return out;
}
function run(c: PredictiveController, list: Tick[]): { sent: number[]; raw: number[]; predicted: number[] }[] {
  return list.map((k) => {
    if ('stanceHeld' in c) Object.assign(c, { stanceHeld: k.held, snapping: k.snap ?? 0, pressPlace: k.place ?? 0, pressPush: k.push ?? 1, waterTilt: tiltOf(upOf(k.tilt ?? 0)), quickLeast: k.up ? 1 : 0 });
    c.tick(k.sense, k.speed, k.depth, k.bank, k.twist, LIMITS, k.rail);
    return { sent: digits(c.sent), raw: digits(c.raw), predicted: digits(c.predicted) };
  });
}

describe('the two balances side by side', () => {
  it("send the bench's commands, forecast and raw commands in every digit, through a press and a let-go", () => {
    // Down from tall to Compress, held, let go, up again: the knees pass every depth while a stance is held and after.
    const depthAt = (n: number): number => 0.3 * Math.max(0, Math.min(1, (n - 20) / 15, (200 - n) / 25));
    const depthAt2 = (n: number): number => 0.3 * Math.max(0, Math.min(1, (n - 10) / 15, (520 - n) / 25));
    const press: Tick[] = ticks(260, 1, depthAt).map((k, n) => ({ ...k, held: n >= 20 && n < 175 }));
    // The same, slower and at less and less lean, upright from 3 s on, with Snap in and out: every part of the share moves.
    const calm = ticks(520, 1, depthAt2).map((k, n) => {
      const less = n < 180 ? 1 - n / 180 : n > 430 ? 0.6 : 0;
      return { ...k, sense: k.sense.map((v) => less * v), bank: less * k.bank, speed: 8.6 + 1.4 * Math.cos(n / 60), held: n >= 10 && n < 500, snap: n >= 60 && n < 75 ? 1 : n >= 250 && n < 290 ? 0.6 : 0 };
    });
    // Standing tall: a turn, the stick let go, the board slow in the middle of it, straight, a body that leans without the stick, Snap, another turn.
    const tall = ticks(700, -1, () => 0.02).map((k, n) => {
      const less = n < 100 || n > 560 ? 1 : n > 400 && n < 450 ? 0.5 : 0.03;
      return { ...k, sense: k.sense.map((v) => less * v), bank: n < 80 || n > 560 ? k.bank : 0, speed: 8 - 2.2 * Math.sin(n / 70), held: false, snap: n >= 600 && n < 620 ? 0.7 : 0 };
    });
    // The same with his weight going from side to side past the soles' edge, and light now and then: read by `plan` alone.
    const feet = (list: Tick[]): Tick[] => list.map((k, n) => ({ ...k, place: 0.14 * Math.sin(n / 9), push: n % 70 < 5 ? 0.2 : 1 }));
    // The same on a face that leans from side to side past 20 degrees, jumps now and then, and is level for a while: read by `face` alone. (Standing tall on light feet
    // a plan runs past 70 degrees on the steep one; the port drops it there and the bench doesn't.)
    const face = (list: Tick[], most = 22): Tick[] => list.map((k, n) => ({ ...k, tilt: n > 150 && n < 190 ? 0 : deg(most) * Math.sin(n / 31) + (n % 90 < 12 ? deg(0.7 * most) : 0) }));
    for (const name of VALUES) for (const list of [press, calm, tall, feet(press), feet(tall), ...(name === 'face' ? [face(press), face(calm), face(tall), face(feet(press)), face(feet(tall), 12)] : [])]) {
      const rider: Any = { predictor: new PredictiveController(WEIGHTS), heldDepth: 0, snapping: 0, heading: { x: 0, y: 0, z: 0, w: 1 }, waterUp: upOf(0) };
      attachPolicy(rider, ARM[name]);
      const bench = list.map((k: Tick) => {
        if (rider.learner) { rider.learner.press = k.place ?? 0; rider.learner.push = k.push ?? 1; }
        rider.snapping = k.snap ?? 0;
        rider.heldDepth = k.held ? 0.3 : 0;
        rider.waterUp = upOf(k.tilt ?? 0);
        rider.predictor.tick(k.sense, k.speed, k.depth, k.bank, k.twist, LIMITS, k.rail);
        return { sent: digits(rider.predictor.sent), raw: digits(rider.predictor.raw), predicted: digits(rider.predictor.predicted) };
      });
      expect(run(new WaterPictureController(WEIGHTS, 'tan', name), list), name).toEqual(bench);
    }
  });

  it("`plan` and `face`: keep the quick gains all the way up while the surfer comes up, the bench's in every digit, and only then", () => {
    // A turn each way, the lean asked gone in the middle of it, and the surfer coming up for the first part of the way back.
    const back = (up: boolean): Tick[] => ticks(400).map((k, n) => ({ ...k, bank: n % 200 < 90 ? (n < 200 ? 0.7 : -0.7) : 0, held: n % 200 < 120, up: up && n % 200 >= 90 && n % 200 < 150, tilt: deg(12) * Math.sin(n / 31) }));
    for (const name of ['plan', 'face'] as const) {
      const rider: Any = { predictor: new PredictiveController(WEIGHTS), heldDepth: 0, snapping: 0, steer: 0, comingUp: false, heading: { x: 0, y: 0, z: 0, w: 1 }, waterUp: upOf(0) };
      const arm: Any = ARM[name];
      attachPolicy(rider, { ...arm, let: true, curved: { ...arm.curved, plan: { ...arm.curved.plan, out: 'free' } } });
      const bench = back(true).map((k) => {
        rider.learner.press = 0;
        rider.learner.push = 1;
        rider.heldDepth = k.held ? 0.3 : 0;
        rider.comingUp = k.up;
        rider.waterUp = upOf(k.tilt ?? 0);
        rider.predictor.tick(k.sense, k.speed, k.depth, k.bank, k.twist, LIMITS, k.rail);
        return { sent: digits(rider.predictor.sent), raw: digits(rider.predictor.raw), predicted: digits(rider.predictor.predicted) };
      });
      const own = run(new WaterPictureController(WEIGHTS, 'tan', name), back(true));
      expect(own, name).toEqual(bench);
      const without = run(new WaterPictureController(WEIGHTS, 'tan', name), back(false));
      expect(own.slice(0, 90), name).toEqual(without.slice(0, 90));
      expect(own.slice(90, 150), name).not.toEqual(without.slice(90, 150));
    }
  });

  it("mix today's command and the water's by the body's depth, and tell both what was sent", () => {
    for (const [depth, share] of [[0, 0], [0.05, 0], [0.12, 0.5], [0.19, 1], [0.3, 1]]) {
      expect(waterShare(depth)).toBeCloseTo(share, 12);
      const c = new WaterPictureController(WEIGHTS, 'tan', 'on');
      run(c, ticks(40, 1, () => depth));
      // The next tick, by each balance alone: today's from the same state, the water's as the pair left it.
      const last = ticks(41, 1, () => depth)[40];
      const alone: Any = new PredictiveController(WEIGHTS);
      for (const k of ['senses', 'commands', 'estimate']) alone[k] = (c as Any)[k].map((v: Any) => (Array.isArray(v) ? v.slice() : v));
      const own = run(alone, [last])[0];
      const [got] = run(c, [last]);
      expect(c.share).toBeCloseTo(share, 12);
      if (share === 0) { expect(got).toEqual(own); continue; }
      for (let q = 0; q < 2; q += 1) {
        expect(got.sent[q]).toBeCloseTo(own.sent[q] + share * (c.water.sent[q] - own.sent[q]), 12);
        expect(got.raw[q]).toBeCloseTo(own.raw[q] + share * (c.water.raw[q] - own.raw[q]), 12);
      }
      expect((c as Any).commands.at(-1)).toEqual([c.sent[0], c.sent[1]]);
      expect((c.water as Any).commands).toEqual((c as Any).commands);
    }
  });

  it('give the water its share only while a stance is held, and on the way up from one', () => {
    const c = new WaterPictureController(WEIGHTS, 'tan', 'on');
    const shares = (list: [number, boolean][]): number[] => list.map(([depth, held], n) => { run(c, [{ ...ticks(n + 1)[n], depth, held }]); return c.share; });
    // The knees give under load standing tall: nothing. Held: all of it. Let go: less and less, and nothing from 0.05 m on, whatever the knees do after.
    const s = shares([[0.12, false], [0.3, false], [0.12, true], [0.3, true], [0.12, false], [0.049, false], [0.12, false]]);
    expect(s[0]).toBe(0);
    expect(s[1]).toBe(0);
    expect(s[2]).toBeCloseTo(0.5, 12);
    expect(s[3]).toBe(1);
    expect(s[4]).toBeCloseTo(0.5, 12);
    expect(s.slice(5)).toEqual([0, 0]);
  });

  /** A tick in Compress at a speed, m/s, a lean asked, deg, and Snap's share; the senses upright unless given. The share of the water's balance after it. */
  const share = (c: WaterPictureController, speed: number, lean: number, snap = 0): number => {
    run(c, [{ sense: new Array(9).fill(0), speed, depth: 0.3, bank: deg(lean), twist: 0, rail: 0, held: true, snap }]);
    return c.share;
  };
  const times = <T>(count: number, what: (n: number) => T): T[] => Array.from({ length: count }, (_, n) => what(n));

  it("leave Snap to today's balance at once, and give the water's back over half a second", () => {
    const c = new WaterPictureController(WEIGHTS, 'tan', 'on');
    expect(times(5, () => share(c, 11, 20))).toEqual([1, 1, 1, 1, 1]);
    expect(times(3, () => share(c, 11, 20, 1))).toEqual([0, 0, 0]);
    const back = times(31, () => share(c, 11, 20));
    back.slice(0, 30).forEach((w, n) => expect(w, `${n}`).toBeCloseTo((n + 1) / 30, 9));
    expect(back[30]).toBe(1);
    // Half of Snap leaves half; while it is on its way out, the larger of the two counts.
    expect(share(c, 11, 20, 0.5)).toBeCloseTo(0.5, 12);
    expect(share(c, 11, 20, 1)).toBe(0);
    expect(share(c, 11, 20, 0.5)).toBeCloseTo(1 / 30, 12);
  });

  it("send today's command untouched while Snap is held", () => {
    const c = new WaterPictureController(WEIGHTS, 'tan', 'on');
    const list = ticks(120).map((k) => ({ ...k, snap: 1 }));
    expect(run(c, list)).toEqual(run(new PredictiveController(WEIGHTS), list));
  });

  it('wait a second without any turning, then leave a slow board that rides straight to today\'s over half a second', () => {
    for (const [speed, least] of [[6, 0], [8, 0], [9, 0.5], [10, 1], [13, 1]]) {
      const c = new WaterPictureController(WEIGHTS, 'tan', 'on');
      // The stand itself counts as a turn: the whole share from the first tick, at any speed.
      const all = times(100, () => share(c, speed, 0));
      const from = all.findIndex((w) => w < 1);
      expect(from, `${speed} m/s`).toBe(least === 1 ? -1 : 59 + (all[59] === 1 ? 1 : 0));
      if (least < 1) all.slice(from, from + 30).forEach((w, n) => expect(w).toBeCloseTo(1 - ((n + 1) / 30) * (1 - least), 9));
      expect(all[99]).toBeCloseTo(least, 12);
    }
  });

  it('count a lean over 4 degrees as turning, wholly from 12: no more of it than there is', () => {
    for (const [lean, least] of [[3, 0], [4, 0], [8, 0.5], [12, 1], [20, 1], [-8, 0.5]]) {
      const c = new WaterPictureController(WEIGHTS, 'tan', 'on');
      times(120, () => share(c, 6, 0));
      expect(c.share).toBe(0);
      // From riding straight, a lean brings the water's balance in on that tick, as far as it goes.
      expect(share(c, 6, lean), `${lean} deg`).toBeCloseTo(least, 9);
      // Held, it stays there.
      const held = times(90, () => share(c, 6, lean));
      if (lean !== 3 && lean !== 4) for (const w of held) expect(w).toBeGreaterThanOrEqual(least - 1e-9);
    }
  });

  it("follow the speed by a fifteenth of the difference a tick, from the first tick's own", () => {
    const c = new WaterPictureController(WEIGHTS, 'tan', 'on');
    times(120, () => share(c, 8, 0));
    let pace = 8;
    for (const w of times(20, () => share(c, 10, 0))) { pace += (10 - pace) / 15; expect(w).toBeCloseTo((pace - 8) / 2, 9); }
    expect(share(new WaterPictureController(WEIGHTS, 'tan', 'on'), 8, 0)).toBe(1);
  });

  /** The same standing tall, with no stance held: the lean asked, deg, and the body's own lean as the senses have it. */
  const upright = (c: WaterPictureController, speed: number, lean: number, snap = 0, body = 0): number => {
    run(c, [{ sense: [0, 0, 0, 0, 0, deg(body), 0, 0, 0], speed, depth: 0, bank: deg(lean), twist: 0, rail: 0, held: false, snap }]);
    return c.share;
  };

  it('`tall`: take a turn standing tall as the stick begins it, as far as the lean asked goes, and only with `tall`', () => {
    for (const [lean, share] of [[0, 0], [4, 0], [8, 0.5], [-8, 0.5], [12, 1], [30, 1]]) {
      expect(upright(new WaterPictureController(WEIGHTS, 'tan', 'tall'), 11, lean), `${lean} deg`).toBeCloseTo(share, 9);
      for (const value of ['on', 'quick'] as const) expect(upright(new WaterPictureController(WEIGHTS, 'tan', value), 11, lean)).toBe(0);
    }
    // It grows with the lean asked and doesn't come back while that stays over 4 degrees.
    const c = new WaterPictureController(WEIGHTS, 'tan', 'tall');
    expect([5, 8, 10, 6].map((lean) => upright(c, 11, lean))).toEqual([expect.closeTo(0.125, 9), expect.closeTo(0.5, 9), expect.closeTo(0.75, 9), expect.closeTo(0.75, 9)]);
  });

  it("`tall`: leave a body that leans without the stick to today's balance, and count his lean once the stick has begun a turn", () => {
    const leaning = (c: WaterPictureController): number => { (c as Any).predicted[2] = deg(20); return upright(c, 11, 0); };
    const c = new WaterPictureController(WEIGHTS, 'tan', 'tall');
    upright(c, 11, 0);
    expect(times(90, () => leaning(c))).toEqual(new Array(90).fill(0));
    expect(upright(c, 11, 20)).toBe(1);
    expect(times(90, () => leaning(c))).toEqual(new Array(90).fill(1));
  });

  it("`tall`: wait a second after the turn, then give the command back over half a second", () => {
    const c: Any = new WaterPictureController(WEIGHTS, 'tan', 'tall');
    upright(c, 11, 20);
    const after = times(95, () => { c.predicted.fill(0); return upright(c, 11, 0); });
    const from = after.findIndex((w) => w < 1);
    expect(from).toBeGreaterThanOrEqual(59);
    expect(from).toBeLessThanOrEqual(60);
    after.slice(from, from + 30).forEach((w, n) => expect(w).toBeCloseTo(1 - (n + 1) / 30, 9));
    expect(after[94]).toBe(0);
  });

  it('`tall`: come in from 6.5 m/s, all of it from 8, and stay until the turn is over however slow the board gets', () => {
    for (const [speed, share] of [[5, 0], [6.5, 0], [7.25, 0.5], [8, 1], [12, 1]]) expect(upright(new WaterPictureController(WEIGHTS, 'tan', 'tall'), speed, 20), `${speed} m/s`).toBeCloseTo(share, 9);
    const c: Any = new WaterPictureController(WEIGHTS, 'tan', 'tall');
    expect(upright(c, 8, 20)).toBe(1);
    expect(times(120, () => upright(c, 4, 20))).toEqual(new Array(120).fill(1));
    // The turn over, the next one begins at the speed the board has then.
    times(100, () => { c.predicted.fill(0); return upright(c, 4, 0); });
    expect(c.share).toBe(0);
    expect(upright(c, 4, 20)).toBe(0);
  });

  it("`tall`: leave Snap to today's balance standing tall too, and forget the turn at a reset", () => {
    const c: Any = new WaterPictureController(WEIGHTS, 'tan', 'tall');
    expect(upright(c, 11, 20)).toBe(1);
    expect(upright(c, 11, 20, 1)).toBe(0);
    expect(upright(c, 11, 20)).toBeCloseTo(1 / 30, 9);
    c.reset();
    c.predicted.fill(0);
    expect([c.round, c.quiet, c.inside]).toEqual([0, 0, 0]);
    expect(upright(c, 11, 3)).toBe(0);
    const turn = ticks(200, 1, () => 0).map((k) => ({ ...k, held: false }));
    const first = run(new WaterPictureController(WEIGHTS, 'tan', 'tall'), turn);
    for (const until of [30, 90, 200]) {
      const again = new WaterPictureController(WEIGHTS, 'tan', 'tall');
      run(again, turn.slice(0, until));
      again.reset();
      expect(run(again, turn)).toEqual(first);
    }
  });

  it('forget everything at a reset, in the middle of a turn, of Snap, of its way back, of the wait and of riding straight', () => {
    const list = ticks(90);
    const first = run(new WaterPictureController(WEIGHTS, 'tan', 'on'), list);
    const calm = ticks(130).map((k) => ({ ...k, sense: k.sense.map(() => 0), bank: 0, speed: 6 }));
    const calmFirst = run(new WaterPictureController(WEIGHTS, 'tan', 'on'), calm);
    const before: Tick[][] = [list, [...list, { ...list[60], snap: 1 }], [...list, { ...list[60], snap: 1 }, ...list.slice(0, 8)], calm.slice(0, 40), calm];
    for (const b of before) for (const [then, want] of [[list, first], [calm, calmFirst]] as const) {
      const c = new WaterPictureController(WEIGHTS, 'tan', 'on');
      run(c, b);
      c.reset();
      expect(run(c, then)).toEqual(want);
    }
  });

  /** The water's balance of `plan`, with what it keeps. */
  const planned = (): { c: WaterPictureController; own: Any } => { const c = new WaterPictureController(WEIGHTS, 'tan', 'plan'); return { c, own: c.water as Any }; };
  /** A tick upright at 11 m/s, with a lean asked, deg, and his feet. */
  const still = (c: WaterPictureController, lean: number, more: Partial<Tick> = {}): void => { run(c, [{ sense: new Array(9).fill(0), speed: 11, depth: 0.3, bank: deg(lean), twist: 0, rail: 0, held: true, ...more }]); };

  it("`plan`: make the word for the next tick with the command that was sent, at a share of a half", () => {
    const { c, own } = planned();
    // Standing tall with 8 degrees asked: half of the turn's share.
    const list = ticks(41, 1, () => 0).map((k) => ({ ...k, sense: k.sense.map((z) => 0.15 * z), bank: deg(8), held: false }));
    run(c, list);
    expect(c.share).toBeCloseTo(0.5, 9);
    expect([...c.sent]).not.toEqual([...own.sent]);
    const k = list[40];
    const v = list[34].speed;
    const bench: Any = new PredictiveController({ ...WEIGHTS, ...ARM.plan.weights } as DesignWeights);
    const d = smoothed((s) => bench.blend(s, k.depth, k.rail), v);
    const s = k.sense;
    const x = [s[0] - s[5], s[1] - s[6], s[0], s[1], s[2] - s[4], own.estimate[5], s[3], s[2], own.estimate[8], own.estimate[9]];
    const left = missing(lawAt(ARM.plan.curved, v, k.depth), x, v, 1);
    const word = (u: ArrayLike<number>): number[] => x.map((_, i) => d.gamma[i][0] * u[0] + d.gamma[i][1] * u[1] + left[i] + x.reduce((sum, z, j) => sum + d.phi[i][j] * z, 0));
    word(c.sent).forEach((z, i) => expect(own.word[i], `${i}`).toBeCloseTo(z, 12));
    expect(Math.abs(word(own.sent)[8] - own.word[8])).toBeGreaterThan(1e-6);
  });

  it('`plan`: feel a surprise inside its margin at once, and one past it six ticks later', () => {
    // Upright and nothing asked, the picture's word is upright; then his lean is there, whatever it says.
    const lean = (by: number): number[] => {
      const { c, own } = planned();
      times(10, () => still(c, 0));
      return times(8, () => { own.word.fill(0); still(c, 0, { sense: [deg(by), 0, 0, 0, 0, deg(by), 0, 0, 0] }); return own.estimate[2] / deg(1); });
    };
    for (const felt of lean(0.09)) expect(felt).toBeCloseTo(0.09, 12);
    // One tick's miss of 2 degrees: 0.1 of it at once, the rest with the seventh tick after it is so.
    const { c, own } = planned();
    times(10, () => still(c, 0));
    const before = own.word.slice();
    still(c, 0, { sense: [deg(2), 0, 0, 0, 0, deg(2), 0, 0, 0] });
    expect(before[2]).toBeCloseTo(0, 12);
    expect(own.estimate[2] / deg(1)).toBeCloseTo(0.1, 9);
    const seen = times(7, () => {
      // From here on he does what the picture says.
      const w = own.word as Float64Array;
      still(c, 0, { sense: [w[2], w[3], w[7], w[6], w[7] - w[4], w[2] - w[0], w[3] - w[1], 0, 0] });
      return { lean: own.now[0] as number, known: own.estimate[2] as number };
    });
    seen.slice(0, 5).forEach((z, n) => expect(Math.abs(z.lean - z.known), `${n}`).toBeGreaterThan(deg(1)));
    for (const z of seen.slice(5)) expect(z.known).toBeCloseTo(z.lean, 12);
  });

  it('`plan`: start the plan upright when a lean is first asked, run it on with no share, and end it upright', () => {
    const { c, own } = planned();
    still(c, 0);
    expect(own.at).toBeUndefined();
    still(c, 20);
    // What the first tick was held to is the plan's start.
    expect([...own.held.x]).toEqual(new Array(10).fill(0));
    expect(own.at[2]).not.toBe(0);
    times(40, () => still(c, 20));
    expect(own.at[2] / deg(1)).toBeGreaterThan(10);
    // Snap takes the share; the plan goes on toward the aim.
    const then = own.at[2];
    times(20, () => still(c, 20, { snap: 1 }));
    expect(c.share).toBe(0);
    expect(own.at[2]).toBeGreaterThan(then);
    let n = 0;
    while (own.at && n < 600) { still(c, 0); n += 1; }
    expect(n).toBeGreaterThan(20);
    expect(n).toBeLessThan(600);
    expect(Math.abs(own.held.x[2])).toBeLessThan(deg(1));
    // Standing tall on a slow board, where the water's balance has no share, a lean asked starts one too.
    const slow = planned();
    still(slow.c, 20, { speed: 5, depth: 0, held: false });
    expect(slow.c.share).toBe(0);
    expect(slow.own.at).toBeDefined();
    // So does one asked in Snap.
    const carving = planned();
    still(carving.c, 20, { snap: 1 });
    expect(carving.c.share).toBe(0);
    expect(carving.own.at[2]).not.toBe(0);
  });

  it('`plan`: go into the lean as far as his feet can press, on both sides, and come out of it freely', () => {
    for (const side of [1, -1]) for (const [place, push, go] of [[0, 1, 1], [0.1, 1, 1], [0.1125, 1, 0.5], [0.125, 1, 0], [0.14, 1, 0], [-0.14, 1, 1], [0, 0.29, 0], [0, 0.31, 1]]) {
      const name = `${side} ${place} m, ${push}`;
      const free = planned();
      const { c, own } = planned();
      // He leans to the rider's -x with a lean of the balance's own positive sign.
      times(20, () => { still(free.c, side * 25); still(c, side * 25, { place: -side * place, push }); });
      expect(own.go, name).toBeCloseTo(go, 9);
      const was = own.at.slice();
      still(c, side * 25, { place: -side * place, push });
      if (go === 1) expect([...own.at], name).toEqual([...((): Float64Array => { still(free.c, side * 25); return free.own.at; })()]);
      if (go === 0) expect([...own.at], name).toEqual([...was]);
      if (go === 0) expect([own.held.x[1], own.held.x[3]].map(Math.abs), name).toEqual([0, 0]);
      // Asked for less, the way out is never slowed.
      times(60, () => still(free.c, side * 25));
      const out = free.own.at[2];
      times(9, () => still(free.c, side * 2, { place: -side * place, push }));
      expect(Math.abs(free.own.at[2]), name).toBeLessThan(Math.abs(out));
    }
  });

  it('`plan`: hear of his feet from the first tick on, and six ticks late', () => {
    const { c, own } = planned();
    const gone = times(12, (n) => { still(c, 20, n === 0 ? {} : { place: -0.13 }); return own.go; });
    expect(gone).toEqual([1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0]);
    // The first tick's own word is the oldest there is, so it counts until seven are there.
    const first = planned();
    expect(times(9, (n) => { still(first.c, 20, n === 0 ? { place: -0.13 } : {}); return first.own.go; })).toEqual([0, 0, 0, 0, 0, 0, 0, 1, 1]);
  });

  it('`plan`: forget everything at a reset, in the middle of a plan', () => {
    const list = ticks(150).map((k, n) => ({ ...k, place: 0.13 * Math.sin(n / 7) }));
    const first = run(planned().c, list);
    for (const until of [1, 40, 90, 150]) {
      const { c, own } = planned();
      run(c, list.slice(0, until));
      expect(own.at).toBeDefined();
      c.reset();
      expect(own.at).toBeUndefined();
      expect([own.hits.length, own.feet.length, own.lags, own.spoken, (c as Any).speeds.length]).toEqual([0, 0, [0, 0], false, 0]);
      expect(run(c, list)).toEqual(first);
    }
  });

  describe('`face`: the push of the face', () => {
    const faced = (): { c: WaterPictureController; own: Any } => { const c = new WaterPictureController(WEIGHTS, 'tan', 'face'); return { c, own: c.water as Any }; };

    it('is large with the board on the low side of the face, half that with it flat on the water, small on the high rail, and turns over with the side', () => {
      const tilt = deg(15);
      const level = (-6.4 * tilt) / 60;
      expect(facePush(tilt, tilt)).toBeCloseTo(level, 15);
      // The low side: the board's roll past the water's tilt, the same way down.
      expect(facePush(tilt + deg(30), tilt) / level).toBeGreaterThan(1.95);
      expect(facePush(tilt + deg(10), tilt) / level).toBeGreaterThan(1.85);
      expect(facePush(tilt - deg(30), tilt) / level).toBeLessThan(0.05);
      // Half way over to a side at 3 degrees.
      expect(facePush(tilt + deg(3), tilt) / level).toBeCloseTo(1.5, 1);
      expect(facePush(tilt - deg(3), tilt) / level).toBeCloseTo(0.5, 1);
      const next = numbers(5);
      for (let n = 0; n < 200; n += 1) {
        const [r, t] = [1.2 * (2 * next() - 1), 0.5 * (2 * next() - 1)];
        expect(facePush(-r, -t)).toBe(-facePush(r, t));
        expect(facePush(r, 0) + 0).toBe(0);
        // Its slope: over a hundredth of a radian either way, so a little flatter than the push's own in the middle of the ease.
        const fine = (facePush(r + 1e-6, t) - facePush(r - 1e-6, t)) / 2e-6;
        expect(Math.abs(facePushSlope(r, t) - fine)).toBeLessThan(0.008 * Math.abs(facePushSlope(t, t)) + 1e-9);
      }
    });

    it('goes by the tilt of 0.1 s ago, carried on to now by its rate, by 8 degrees at most', () => {
      const { own } = faced();
      own.sloped(0.1);
      expect(own.tilts).toEqual(new Array(12).fill(0.1));
      expect(own.tilt).toBe(0.1);
      // A steady ramp of 20 deg/s: what he goes by is the tilt of now.
      for (let n = 1; n < 90; n += 1) { own.sloped(0.1 + (deg(20) * n) / 60); expect(own.tilts.length).toBe(12); }
      expect(own.tilt).toBeCloseTo(0.1 + (deg(20) * 89) / 60, 9);
      // A jump of 20 degrees: nothing for six ticks, then never more than 8 past it.
      own.reset();
      expect([own.tilts.length, own.tiltRate, own.tilt]).toEqual([0, 0, 0]);
      for (let n = 0; n < 10; n += 1) own.sloped(0);
      const after = Array.from({ length: 40 }, () => { own.sloped(deg(20)); return own.tilt / deg(1); });
      expect(after.slice(0, 6)).toEqual(new Array(6).fill(0));
      expect(Math.max(...after)).toBeCloseTo(28, 9);
      expect(after[39]).toBeCloseTo(20, 2);
      // A tilt that isn't a number counts as none.
      own.reset();
      own.sloped(Number.NaN);
      expect(own.tilts).toEqual(new Array(12).fill(0));
    });

    it("is `plan` in every digit while the water is level, also after a rider has lain on a face", () => {
      const list = ticks(200).map((k, n) => ({ ...k, place: 0.13 * Math.sin(n / 7) }));
      const plan = run(planned().c, list);
      const { c } = faced();
      expect(run(c, list)).toEqual(plan);
      expect(run(c, list.map((k) => ({ ...k, tilt: deg(12) })))).not.toEqual(plan);
      c.reset();
      expect(run(c, list)).toEqual(plan);
      // `plan` itself is never told the tilt.
      expect(run(planned().c, list.map((k) => ({ ...k, tilt: deg(12) })))).toEqual(plan);
    });

    it('is forgotten at a reset in the middle of a turn', () => {
      const list = ticks(150).map((k, n) => ({ ...k, tilt: deg(18) * Math.cos(n / 25) }));
      const first = run(faced().c, list);
      for (const until of [1, 40, 90, 150]) {
        const { c, own } = faced();
        run(c, list.slice(0, until));
        expect(own.tilt).not.toBe(0);
        c.reset();
        expect(run(c, list)).toEqual(first);
      }
    });

    it('is in the aim and in the word, so a surfer who lies still on a face is no surprise', () => {
      for (const [lean, tilt] of [[25, 10], [-25, -10], [-30, -8], [35, 15]]) {
        const { c, own } = faced();
        times(30, () => still(c, lean, { tilt: deg(tilt) }));
        const { x, u } = own.aim;
        const name = `${lean} ${tilt}`;
        expect(x[2] / deg(1), name).toBeCloseTo(lean, 9);
        // One tick on from the steady turn, with its own command, he is where he was: the push is in the picture's word.
        const word = new Float64Array(10);
        own.onward(x, u[0], u[1], own.speed, word);
        word.forEach((v: number, i: number) => expect(v, `${name} ${i}`).toBeCloseTo(x[i], 2));
        const push = facePush(x[0], own.tilt);
        own.tilt = 0;
        own.onward(x, u[0], u[1], own.speed, word);
        expect(word[3] + push, name).toBeCloseTo(0, 2);
        expect(Math.abs(push), name).toBeGreaterThan(0.02);
      }
    });

    it('reads the weights of the board that carries like plates with the lean the body has, on a board up to 10.5 m/s, and is the same to the last digit elsewhere', () => {
      const [today, on] = [faced().own, faced()];
      on.c.onPlates();
      const aim = (own: Any, lean: number, speed: number, depth: number): number[] => {
        own.reset();
        own.feel([deg(lean), 0, 0, 0, 0, deg(lean) * 0.1, 0, 0, 0], speed, depth, 0.1);
        own.decide(speed, deg(lean), 0, LIMITS, [0, 0], [Number.NaN, Number.NaN]);
        return digits([...own.aim.x, ...own.aim.u]);
      };
      for (const depth of [0, 0.195, 0.3]) {
        for (const side of [-1, 1]) {
          for (const [lean, speed] of [[0, 7], [12, 5], [19.9, 7], [35, 10.5], [40, 12.5]]) expect(aim(on.own, side * lean, speed, depth), `${lean} ${speed}`).toEqual(aim(today, side * lean, speed, depth));
          for (const [lean, speed] of [[25, 7], [35, 6], [35, 9], [40, 10]]) expect(aim(on.own, side * lean, speed, depth), `${lean} ${speed}`).not.toEqual(aim(today, side * lean, speed, depth));
        }
        // The one side is the other's mirror.
        aim(on.own, 35, 7.5, depth).forEach((v, i) => expect(v).toBeCloseTo(-aim(on.own, -35, 7.5, depth)[i], 9));
      }
    });

    it("leaves the lean aimed at `plan`'s, at 3,000 states drawn at random", () => {
      const next = numbers(6);
      const [plan, face] = [planned(), faced()];
      let [moved, most] = [0, 0];
      for (let n = 0; n < 3000; n += 1) {
        const speed = 3.5 + 9 * next();
        const depth = 0.45 * next();
        const lean = deg(45) * (2 * next() - 1);
        const twist = deg(45) * (2 * next() - 1);
        const tilt = deg(25) * (2 * next() - 1);
        for (const b of [plan.own, face.own]) {
          b.reset();
          if (b === face.own) b.sloped(tilt);
          b.feel(new Array(9).fill(0), speed, depth, 0.2 * next());
        }
        // The same picture for both.
        plan.own.read(speed, depth, 0.1);
        plan.own.decide(speed, lean, twist, LIMITS, [0, 0], [Number.NaN, Number.NaN]);
        const flat = [...plan.own.aim.x];
        face.own.read(speed, depth, 0.1);
        face.own.decide(speed, lean, twist, LIMITS, [0, 0], [Number.NaN, Number.NaN]);
        const { x, u } = face.own.aim;
        expect(x[2], `${n}`).toBe(flat[2]);
        expect([...x, ...u].every(Number.isFinite), `${n}`).toBe(true);
        expect(Math.abs(x[5])).toBeLessThan(deg(12));
        moved += Math.abs(x[0] - flat[0]) > deg(0.1) ? 1 : 0;
        most = Math.max(most, Math.abs(x[0]));
      }
      expect(moved).toBeGreaterThan(900);
      expect(most).toBeLessThan(deg(70));
    });

    it('reads the picture of a slower board when it is told to (`aimTop`), and steers by the gains of the lean the surfer has', () => {
      const tick = (speed: number, depth: number, lean: number, top?: number, has = 0.12): { x: number[]; sent: number; estimate: number[]; word: number[] } => {
        const { own } = faced();
        own.reset();
        own.sloped(deg(5));
        if (top !== undefined) own.aimTop = top;
        own.feel([has, 0.05, has, 0, 0, 0, 0, 0, 0], speed, depth, deg(12));
        own.decide(speed, lean, 0, LIMITS, [0, 0], [Number.NaN, Number.NaN]);
        const sent = own.raw[0];
        own.told(0.05, 0);
        return { x: [...own.aim.x], sent, estimate: [...own.estimate], word: [...own.word] };
      };
      // Standing tall at 12 m/s the picture has no steady turn past 30 degrees; that of 10.5 has the one asked.
      expect(Math.abs(tick(12, 0, deg(45)).x[2])).toBeLessThan(deg(32));
      const deep = tick(12, 0, deg(45), 10.5);
      expect(Math.abs(deep.x[2])).toBeCloseTo(deg(45), 6);
      // One picture for all of it: the aim, the estimate and the word for the next tick are those of a board at that speed.
      const slower = tick(10.5, 0, deg(45), 10.5);
      expect(deep.x).toEqual(slower.x);
      expect(deep.estimate).toEqual(slower.estimate);
      expect(deep.word).toEqual(slower.word);
      // The gains are not: a hand's width of lean more moves the ankles less while the surfer is still on the way in than the gains of the lean asked would. Once they are there it is the same.
      const answer = (speed: number, has: number): number => Math.abs(tick(speed, 0, deg(48), 10.5, has + 0.01).sent - tick(speed, 0, deg(48), 10.5, has).sent);
      expect(answer(12, deg(48))).toBeCloseTo(answer(10.5, deg(48)), 6);
      expect(answer(12, deg(25))).not.toBeCloseTo(answer(10.5, deg(25)), 3);
      // No faster than that: digit for digit without it.
      for (const depth of [0, 0.195, 0.3]) for (const lean of [0, 40]) expect(tick(10, depth, deg(lean), 10.5)).toEqual(tick(10, depth, deg(lean)));
    });

    it('goes over no faster than the feet can stop the body again, on a board faster than `aimTop`', () => {
      // The surfer follows the plan exactly: how fast the plan goes over on the way to 48 degrees, degrees a second, but for the few ticks on which it goes on from the ride's own place.
      const fastest = (speed: number, depth: number): number => {
        const { own } = faced();
        own.reset();
        own.aimTop = 10.5;
        own.railNow = deg(12);
        const steps: number[] = [];
        let was = 0;
        for (let k = 0; k < 40; k += 1) {
          const at = own.at ?? new Float64Array(10);
          own.feel([at[2], at[3], at[7], at[6], at[7] - at[4], at[2] - at[0], at[3] - at[1], 0, 0], speed, depth, deg(12));
          own.decide(speed, deg(48), 0, LIMITS, [0, 0], [Number.NaN, Number.NaN]);
          own.told(own.sent[0], own.sent[1]);
          if (!own.at) break;
          steps.push((own.at[2] - was) * 60);
          was = own.at[2];
        }
        return (steps.sort((a, b) => b - a)[8] * 180) / Math.PI;
      };
      // What 0.13 m under a body 0.84, 0.65 and 0.55 m high catches: 30, 44 and 56 degrees a second.
      for (const [depth, most] of [[0, 30.1], [0.195, 43.9], [0.3, 56.2]]) expect(fastest(12, depth)).toBeLessThan(most + 0.2);
      expect(fastest(12, 0)).toBeGreaterThan(29);
      // Not on a slower board.
      expect(fastest(10, 0)).toBeGreaterThan(50);
    });
  });

  it('are refused with a part of the balance the law was not fitted with', () => {
    for (const w of [{ heaveSense: true }, { faceTrim: 'on' }, { holdLine: 'ref' }, { waterHeel: 'both' }, { feetReach: 0.13 }]) {
      expect(() => new WaterPictureController({ ...WEIGHTS, ...w } as DesignWeights, 'tan', 'on')).toThrow(/waterPicture/);
    }
    const board = new BoardBody();
    for (const o of [{ turnGains: 'firm' }, { turnFirst: 'on' }, { slipAim: 'loose' }, { slipShare: 'third' }, { turnAim: 'on' }] as AttachedRiderOptions[]) {
      expect(() => new AttachedRider(board.shape, { phase: 'standing', ...HIS, waterPicture: 'on', ...o }), JSON.stringify(o)).toThrow(/waterPicture/);
    }
  });

  it('C3: give the mirrored command for the mirrored ride, to 1e-9', () => {
    for (const value of ['on', 'tall', 'plan', 'face'] as const) for (const depth of [0, 0.12, 0.195, 0.3, 0.45]) {
      const onFace = (side: number): Tick[] => ticks(240, side, () => depth).map((k, n) => ({ ...k, tilt: side * deg(20) * Math.sin(n / 40 + 1), up: n % 80 >= 40 }));
      const left = run(new WaterPictureController(WEIGHTS, 'tan', value), onFace(1));
      const right = run(new WaterPictureController(WEIGHTS, 'tan', value), onFace(-1));
      let far = 0;
      left.forEach((a, n) => { for (const k of ['sent', 'raw', 'predicted'] as const) a[k].forEach((v, i) => { far = Math.max(far, Math.abs(v + right[n][k][i])); }); });
      expect(far).toBeLessThan(1e-9);
    }
  });

  it('C4: aim at a finite, bounded turn at any lean to 50°, any speed from 3 to 16 m/s and any depth to 0.45 m', () => {
    for (const value of VALUES) {
      const c = new WaterPictureController(WEIGHTS, 'tan', value);
      c.stanceHeld = true;
      let roll = 0;
      for (let speed = 3; speed <= 16; speed += 1) for (const depth of [...(value === 'tall' || value === 'plan' || value === 'face' ? [0] : []), 0.06, 0.12, 0.195, 0.3, 0.45]) for (let lean = -50; lean <= 50; lean += 5) for (const twist of [-0.5, 0, 0.5]) {
        const name = `${value} ${speed} ${depth} ${lean} ${twist}`;
        c.reset();
        c.waterTilt = deg(25) * Math.sin(7 * speed + lean);
        const u = c.tick([deg(lean), 0, 0, 0, 0, 0, 0, 0, 0], speed, depth, deg(lean), twist, LIMITS, Math.min(deg(12), Math.abs(deg(lean))));
        const sound = (most: number): void => {
          const { x, u: hold } = c.water.aim;
          expect([...x, ...hold, ...c.water.raw, ...c.water.sent, ...c.water.predicted].every(Number.isFinite), name).toBe(true);
          // The lean asked, or the deepest under it that has a steady turn: never over it, never to the other side.
          expect(x[2] * Math.sign(lean), name).toBeGreaterThanOrEqual(0);
          expect(Math.abs(x[2]), name).toBeLessThanOrEqual(Math.min(most, Math.abs(deg(lean))) + 1e-12);
          roll = Math.max(roll, Math.abs(x[0]));
        };
        expect([...u, ...c.raw, ...c.predicted].every(Number.isFinite), name).toBe(true);
        if (c.share > 0) sound(value === 'plan' || value === 'face' ? plannedLeanLimit(speed, depth) : waterLeanLimit(speed, depth, value === 'tall'));
        // The aim by itself, past its limit.
        c.water.decide(speed, deg(lean), twist, LIMITS, [0, 0], [Number.NaN, Number.NaN]);
        sound(deg(50));
      }
      if (process.env.WATER_PRINT) console.log(value, roll);
      expect(roll).toBeLessThan(deg(60));
    }
  });

  it('can be made ready while the rider lies on the board, each kind by itself, and that changes no number', async () => {
    const list = ticks(90);
    // A page of its own: what is ready is ready for the whole page.
    vi.resetModules();
    const page = await import('./waterPicture');
    const plans = vi.spyOn(page.PlannedWaterBalance.prototype as Any, 'reference');
    const lets = vi.spyOn(page.WaterBalance.prototype as Any, 'letIn');
    for (const value of ['on', 'plan', 'face'] as const) {
      const first = run(new WaterPictureController(WEIGHTS, 'tan', value), list);
      const c = new page.WaterPictureController(WEIGHTS, 'tan', value);
      for (let n = 0; n < 700; n += 1) c.getReady();
      expect((c.water as Any).ahead(1)).toBe(true);
      // The planned balance has rehearsed too, after the other had, and again with the face.
      expect(plans).toHaveBeenCalledTimes(value === 'on' ? 0 : 400);
      // But on the first ticks, whose tilt is none yet.
      expect(lets.mock.calls.length > 380).toBe(value === 'face');
      expect(run(c as Any, list)).toEqual(first);
      plans.mockClear();
      lets.mockClear();
    }
    plans.mockRestore();
    lets.mockRestore();
  });

  it('`plan`: a tick whose senses aren\'t numbers costs it that tick alone, and nothing of it reaches today\'s balance', () => {
    const bad = new Array<number>(9).fill(Number.NaN);
    for (const depth of [0, 0.3]) for (const asked of [0, 30]) {
      const name = `${depth} ${asked}`;
      const c: Any = new WaterPictureController(WEIGHTS, 'tan', 'plan');
      const today = new PredictiveController(WEIGHTS, 'tan');
      c.stanceHeld = depth > 0;
      const { water } = c;
      const feel = water.feel.bind(water);
      let now = -1;
      // To the water's balance alone: today's has no such net of its own (a follow-up, and not this switch's).
      water.feel = (sense: readonly number[], ...rest: [number, number, number]): void => feel(now === 40 ? bad : sense, ...rest);
      for (now = 0; now < 161; now += 1) {
        const lean = deg(asked) * Math.min(1, now / 30);
        const sense = [0.8 * lean, 0, 0.3 * lean, 0, 0, 0, 0, 0, 0];
        const sent = c.tick(sense, 10, depth, lean, 0, LIMITS);
        expect([...sent, ...c.raw, ...c.predicted, ...water.sent, ...water.estimate, ...water.lags, ...c.commands.flat(), c.share].every(Number.isFinite), `${name} ${now}`).toBe(true);
        if (now === 40) expect([[...water.sent], water.at, water.hits, water.spoken], name).toEqual([[0, 0], undefined, [], false]);
        // With no share the command is today's to the digit.
        const own = today.tick(sense, 10, depth, lean, 0, LIMITS);
        if (asked === 0 && depth === 0) expect([c.share, ...sent], `${name} ${now}`).toEqual([0, ...own]);
      }
      expect(c.share > 0, name).toBe(asked > 0 || depth > 0);
      expect(water.at !== undefined, name).toBe(asked > 0);
    }
  });

  it('`plan`: a plan that runs off on a slow board is dropped, and the next one starts upright', () => {
    // Standing tall at 3 m/s, the stick thrown over every 1.25 s.
    const c: Any = new WaterPictureController(WEIGHTS, 'tan', 'plan');
    let [bank, most, dropped] = [0, 0, 0];
    for (let n = 0; n < 1200; n += 1) {
      const want = deg(45) * (Math.floor(n / 75) % 2 ? -1 : 1);
      bank += Math.max(-1.4 * STEP, Math.min(1.4 * STEP, want - bank));
      const x = 0.8 * bank;
      const had = c.water.at !== undefined;
      c.tick([x, 0, 0.3 * x, 0.1 * x, 0, 0, 0, 0, 0], 3, 0, bank, 0, LIMITS, Math.min(0.2094, Math.abs(bank) * 1.2));
      if (had && !c.water.at) dropped += 1;
      if (c.water.at) most = Math.max(most, Math.abs(c.water.at[2]));
    }
    expect(dropped).toBeGreaterThan(0);
    expect(most).toBeLessThanOrEqual(deg(70));
  });
});

/** A ride on flat water at 11 m/s: the stick full over for 1 s from 0.5 s, the stance given, every frame's whole state. */
function ride(options: AttachedRiderOptions, stance: (t: number) => { crouch?: number; compress?: number; snap?: number }): { frames: number[][]; rider: AttachedRider } {
  const board = new BoardBody();
  board.place(new Vector3(0, board.shape.centerOfMass.y, 0), new Quaternion(), new Vector3(0, 0, 11));
  const rider = new AttachedRider(board.shape, { phase: 'standing', ...options });
  board.attach(rider);
  const water = new PlaneWater();
  const frames: number[][] = [];
  for (let n = 0; n < 150 && rider.attached; n += 1) {
    const t = n * STEP;
    Object.assign(rider, { steer: t >= 0.5 && t < 1.5 ? 1 : 0, crouch: 0, compress: 0, snap: 0, ...stance(t) });
    board.step(STEP, water);
    frames.push([...board.position.toArray(), ...board.orientation.toArray(), ...board.velocity.toArray(), ...rider.position.toArray(), ...rider.velocity.toArray(), rider.bank.angle]);
  }
  return { frames, rider };
}

/** Compress held or let go by the frame on flat water, with the pump's knees or without: the quick way back, and the knees, at the end of each frame. */
function pump(options: AttachedRiderOptions, stance: (n: number) => { compress?: number; snap?: number }, frames: number): { left: number; knees: number }[] {
  const board = new BoardBody();
  board.place(new Vector3(0, board.shape.centerOfMass.y, 0), new Quaternion(), new Vector3(0, 0, 11));
  const rider: Any = new AttachedRider(board.shape, { phase: 'standing', ...HIS, ...options });
  board.attach(rider);
  const water = new PlaneWater();
  return Array.from({ length: frames }, (_, n) => {
    Object.assign(rider, { compress: 0, snap: 0, ...stance(n) });
    board.step(STEP, water);
    return { left: rider.kneeRelease?.left ?? 0, knees: rider.human.knees };
  });
}

describe('the knees let go with Compress (`?kneeEnd=release`)', () => {
  it('starts when Compress is let go and ends when it is pressed again', () => {
    const rows = pump({ kneeEnd: 'release' }, (n) => ({ compress: (n >= 5 && n < 40) || n >= 60 ? 1 : 0 }), 80);
    expect(rows.slice(0, 40).every((r) => r.left === 0)).toBe(true);
    expect(rows[40].left).toBeCloseTo(0.6 - STEP, 9);
    expect(rows[59].left).toBeGreaterThan(0);
    expect(rows.slice(60).every((r) => r.left <= 0)).toBe(true);
  });

  it('does not take Snap pressed while Compress is held as letting go', () => {
    const rows = pump({ kneeEnd: 'release' }, (n) => ({ compress: n >= 5 ? 1 : 0, snap: n >= 30 && n < 50 ? 1 : 0 }), 80);
    expect(rows.every((r) => r.left === 0)).toBe(true);
  });

  it('changes nothing before the first release, and nothing without the switch', () => {
    const stance = (t: number): object => ({ compress: t >= 0.2 && t < 1.2 ? 1 : 0 });
    const off = ride(HIS, stance).frames;
    expect(ride({ ...HIS, kneeEnd: 'other' as Any }, stance).frames).toEqual(off);
    expect(ride({ ...HIS, kneeEnd: 'release' }, stance).frames.slice(0, 72)).toEqual(off.slice(0, 72));
  });
});

describe('the knees the balance leaves alone (`?balanceKnees=off`)', () => {
  it('never bend by themselves, and the arms still go out', () => {
    const hard = (balanceKnees?: 'off'): { knees: number; arms: number } => {
      const { rider } = ride({ ...HIS, ...(balanceKnees ? { balanceKnees } : {}) }, () => ({}));
      const human = (rider as Any).human;
      const most = { knees: 0, arms: 0 };
      // A hip at the end of its range asks for both.
      const strategies = human.strategies.bind(human);
      human.strategies = (h: number, _hip: number, room: Any, back: number): void => { strategies(h, 9, room, back); most.knees = Math.max(most.knees, human.knees); most.arms = Math.max(most.arms, human.arms); };
      const board = new BoardBody();
      board.place(new Vector3(0, board.shape.centerOfMass.y, 0), new Quaternion(), new Vector3(0, 0, 11));
      board.attach(rider);
      for (let n = 0; n < 20; n += 1) board.step(STEP, new PlaneWater());
      return most;
    };
    expect(hard().knees).toBeGreaterThan(0.3);
    expect(hard('off').knees).toBe(0);
    expect(hard('off').arms).toBeGreaterThan(0.3);
  });

  it("have their way back in Snap, as far as Snap has the command, and none in the other stances", () => {
    // Crouch, Compress, half a second of Snap, Compress again: the knees' way at the end of each frame.
    const ways = (options: AttachedRiderOptions): number[] => {
      const board = new BoardBody();
      board.place(new Vector3(0, board.shape.centerOfMass.y, 0), new Quaternion(), new Vector3(0, 0, 11));
      const rider: Any = new AttachedRider(board.shape, { phase: 'standing', ...HIS, ...options });
      board.attach(rider);
      const strategies = rider.human.strategies.bind(rider.human);
      let way = Number.NaN;
      rider.human.strategies = (h: number, hip: number, room: Any, back: number): void => { way = room.kneeTravel; strategies(h, hip, room, back); };
      return Array.from({ length: 130 }, (_, n) => {
        Object.assign(rider, { crouch: n < 20 ? 1 : 0, compress: n >= 20 && (n < 40 || n >= 70) ? 1 : 0, snap: n >= 40 && n < 70 ? 1 : 0 });
        board.step(STEP, new PlaneWater());
        expect(rider.attached).toBe(true);
        return way;
      });
    };
    for (const waterPicture of ['plan', 'on', undefined] as const) {
      const its = { ...(waterPicture ? { waterPicture } : {}) };
      const full = ways(its);
      const off = ways({ ...its, balanceKnees: 'off' });
      const left = off.map((w, n) => { expect(full[n]).toBeGreaterThan(0.01); return w / full[n]; });
      const name = waterPicture ?? 'today alone';
      expect(left.slice(0, 40), name).toEqual(new Array(40).fill(0));
      // The frame Snap goes in or comes out may still have the last tick's.
      expect(left.slice(41, 70), name).toEqual(new Array(29).fill(1));
      if (waterPicture) {
        expect(left[84], name).toBeGreaterThan(0.4);
        expect(left[84], name).toBeLessThan(0.6);
        for (let n = 71; n < 102; n += 1) expect(left[n], name).toBeLessThanOrEqual(left[n - 1]);
        expect(left.slice(102), name).toEqual(new Array(28).fill(0));
      } else expect(left.slice(71), name).toEqual(new Array(59).fill(0));
    }
  });

  it('are as they ship with any other value', () => {
    const stance = (t: number): object => ({ compress: t >= 0.2 && t < 1.2 ? 1 : 0 });
    expect(ride({ ...HIS, balanceKnees: 'on' as Any }, stance).frames).toEqual(ride(HIS, stance).frames);
  });
});

describe('the legs that wait for the feet (`?legPace=feet`)', () => {
  /** A rider on flat water whose feet are set before each substep of the legs: how near their edge they press (1 the middle, 0 the edge), and their load over the legs'. The fold at the end of each frame, m. */
  const legs = (options: AttachedRiderOptions, stance: (n: number) => { crouch?: number; compress?: number }, feet: (n: number) => { margin: number; load: number } | undefined, frames = 60): { rider: Any; fold: number[]; rate: number[][] } => {
    const board = new BoardBody();
    board.place(new Vector3(0, board.shape.centerOfMass.y, 0), new Quaternion(), new Vector3(0, 0, 11));
    const rider: Any = new AttachedRider(board.shape, { phase: 'standing', ...HIS, ...options });
    board.attach(rider);
    const prepare = rider.prepareLeg.bind(rider);
    const rate: number[][] = [];
    let n = 0;
    rider.prepareLeg = (h: number, ...rest: unknown[]): void => {
      const set = feet(n);
      if (set) { rider.rawMargin = set.margin; rider.feetLoad = set.load * Math.max(1, rider.legLoad); }
      const was = rider.restRate;
      prepare(h, ...rest);
      rate.push([was, rider.restRate, h]);
    };
    const fold: number[] = [];
    for (; n < frames; n += 1) {
      Object.assign(rider, { crouch: 0, compress: 0, ...stance(n) });
      board.step(STEP, new PlaneWater());
      fold.push(-rider.leg.rest);
    }
    return { rider, fold, rate };
  };
  const press = (n: number): object => ({ compress: n >= 5 && n < 35 ? 1 : 0 });

  it("fold and come up as today's with the feet's place in the middle and the load at the body's weight", () => {
    // From 0.6 s on: until then the load the legs feel is still on its way to the body's weight.
    const from = 36;
    const held = (n: number, a: number, b: number): number => (n >= from + a && n < from + b ? 1 : 0);
    for (const stance of [(n: number): object => ({ compress: held(n, 0, 30) }), (n: number): object => ({ crouch: held(n, 0, 30) }), (n: number): object => ({ crouch: held(n, 0, 60), compress: held(n, 20, 35) })]) {
      const middle = (): { margin: number; load: number } => ({ margin: 1, load: 1 });
      const today = legs({}, stance, middle, 110);
      expect(Math.max(...today.fold)).toBeGreaterThan(0.18);
      expect(legs({ legPace: 'feet' }, stance, middle, 110).fold).toEqual(today.fold);
    }
  });

  it('start no fold with the place at 85 % of the way to the edge, and a slower one before it', () => {
    const deep = (margin: number): number => Math.max(...legs({ legPace: 'feet' }, press, () => ({ margin, load: 1 }), 12).fold);
    expect(deep(0.15)).toBeLessThan(1e-9);
    expect(deep(0)).toBeLessThan(1e-9);
    expect(deep(0.4)).toBeGreaterThan(0.005);
    expect(deep(0.4)).toBeLessThan(0.8 * deep(1));
    // Without the switch the feet make no difference.
    expect(legs({}, press, () => ({ margin: 0, load: 1 }), 12).fold).toEqual(legs({}, press, () => ({ margin: 1, load: 1 }), 12).fold);
  });

  it('start no rise while the feet need all of the load, and brake one under way at 1 m/s²', () => {
    const held = legs({ legPace: 'feet' }, press, (n) => (n < 35 ? { margin: 1, load: 1 } : { margin: 0, load: 1 }), 50);
    expect(held.fold[34]).toBeGreaterThan(0.25);
    for (const f of held.fold.slice(36)) expect(Math.abs(f - held.fold[35])).toBeLessThan(1e-3);
    expect(legs({}, press, () => ({ margin: 0, load: 1 }), 50).fold[49]).toBeLessThan(0.2);
    // Let go, and the feet at the edge from the fifth frame of the rise on.
    const under = legs({ legPace: 'feet' }, press, (n) => (n < 40 ? { margin: 1, load: 1 } : { margin: 0, load: 1 }), 50);
    const substeps = under.rate.length / 50;
    const braked = under.rate.slice(40 * substeps, 50 * substeps).filter(([was]) => was > 0.05);
    expect(braked.length).toBeGreaterThan(20);
    for (const [was, now, h] of braked) expect((now - was) / h).toBeCloseTo(-1, 6);
  });

  it('are as they ship in Snap, in a dip and with any other value, and an old surfer never reads the switch', () => {
    const snap = (t: number): object => ({ snap: t >= 0.2 && t < 1 ? 1 : 0 });
    const frames = (o: AttachedRiderOptions, s: (t: number) => object): number[][] => ride({ ...HIS, ...o }, s).frames;
    expect(frames({ legPace: 'feet' }, snap).slice(0, 60)).toEqual(frames({}, snap).slice(0, 60));
    const deep = (t: number): object => ({ compress: t >= 0.2 && t < 1.2 ? 1 : 0 });
    expect(frames({ legPace: 'on' as Any }, deep)).toEqual(frames({}, deep));
    expect(frames({ legPace: 'feet' }, deep)).not.toEqual(frames({}, deep));
    const old = { phase: 'standing' as const, get legPace(): 'feet' { throw new Error('read'); } };
    const rider: Any = new AttachedRider(new BoardBody().shape, old);
    expect(rider.legsWait).toBe(false);
  });
});

describe('the quicker lean into a turn (`?leanIn=quick`)', () => {
  const quick = { leanIn: 'quick' } as const;
  const bent = [{ compress: 1 }, { crouch: 1 }];
  const stances = [...bent, {}];
  /** How many times the old pace the lean goes out at, by the fold of the legs: none up to 0.1 m, twice from 0.29 m on. */
  const times = (rest: number) => 1 + Math.max(0, Math.min(1, (-rest - 0.1) / 0.19));
  const turn = (options: RideSessionOptions, stance: Partial<RideInput>, frames: number, input: (n: number) => Partial<RideInput>, popUp = false) => {
    const session = new RideSession({ ...HIS, waterPicture: 'plan', standRise: 'gentle', balanceKnees: 'off', legPace: 'feet', ...options });
    const water = new PlaneWater();
    session.place({ x: 0, z: 0, heading: 0, speed: 11, phase: popUp ? 'prone' : 'standing' }, water);
    const { board, rider } = session;
    const step = (asks: Partial<RideInput>) => session.step(STEP, water, { paddle: false, popUp: false, steer: 0, ...asks });
    if (popUp) {
      for (let n = 0; n < 120 && session.phase !== 'standing'; n += 1) step({ popUp: n === 5 });
    } else {
      for (let n = 0; n < 60; n += 1) step(stance);
    }
    expect(session.phase).toBe('standing');
    return Array.from({ length: frames }, (_, n) => {
      step({ ...stance, ...input(n) });
      return {
        ...rider.leanProbe, rest: rider.leg.rest, pump: rider.frontPumpProbe.on,
        state: [...board.position.toArray(), ...board.orientation.toArray(), ...board.velocity.toArray(), ...board.angularVelocity.toArray(),
          ...rider.position.toArray(), ...rider.velocity.toArray(), ...rider.parts, rider.bank.angle],
      };
    });
  };

  it('goes out twice as fast in Compress and one and a half times in Crouch, to either side, until the lean eases into the ask', () => {
    for (const waterPicture of ['plan', 'face'] as const) for (const stance of bent) {
      const full = (steer: number, options: RideSessionOptions) => turn({ waterPicture, ...options }, stance, 24, () => ({ steer }));
      const usual = full(1, {});
      const left = full(1, quick);
      const right = full(-1, quick);
      const pace = 'compress' in stance ? 2 : 1.5;
      expect(times(left[0].rest)).toBeCloseTo(pace, 3);
      for (let n = 0; n < left.length; n += 1) {
        expect(left[n].ask).toBeCloseTo(-right[n].ask, 12);
        const delta = left[n].ask - (left[n - 1]?.ask ?? 0);
        const quicker = pace * (usual[n].ask - (usual[n - 1]?.ask ?? 0));
        // Inside 0.05 s of travel at 2.8 rad/s the easing can ask for less than the pace allows.
        if (Math.min(left[n].want, left[n].cap) - left[n].ask > 0.05 * 2.8) expect(delta).toBeCloseTo(quicker, 4);
      }
      expect(left[0].ask).toBeCloseTo(pace * 1.4 * STEP, 4);
    }
  });

  it('keeps every row while he gets up for 0.8 s after the pop-up', () => {
    for (const stance of bent) for (const steer of [-1, 1]) {
      // The landing ends partway through a frame. The next 47 whole frames are still inside the rise.
      const rise = (options: RideSessionOptions) => turn(options, stance, 49, n => ({ steer: n >= 39 ? steer : 0 }), true);
      const rows = rise(quick);
      expect(rows.slice(0, 47)).toEqual(rise({}).slice(0, 47));
      expect(steer * (rows[48].ask - rows[47].ask)).toBeCloseTo(times(rows[48].rest) * 1.4 * STEP, 5);
      expect(times(rows[48].rest)).toBeGreaterThan(1.45);
    }
  });

  it('keeps the old pace while the legs fold and goes quicker when they settle', () => {
    // Crouch held, Compress and the stick together. The fold crosses 0.15 m/s partway through frames 2 and 18.
    for (const steer of [-1, 1]) {
      const fold = (options: RideSessionOptions) => turn(options, { crouch: 1 }, 23, () => ({ steer, compress: 1 }));
      const usual = fold({});
      const rows = fold(quick);
      expect(rows[0].ask).toBeCloseTo(1.5 * usual[0].ask, 4);
      for (let n = 1; n < rows.length; n += 1) {
        const speed = (rows[n - 1].rest - rows[n].rest) / STEP;
        const change = rows[n].ask - rows[n - 1].ask;
        const before = usual[n].ask - usual[n - 1].ask;
        if (n === 1 || n === 17) {
          expect(steer * change).toBeGreaterThan(steer * before);
          expect(steer * change).toBeLessThan(2 * steer * before);
        } else if (n < 17) {
          expect(speed).toBeGreaterThan(0.15);
          expect(change).toBeCloseTo(before, 12);
        } else {
          expect(speed).toBeLessThan(0.15);
          expect(change).toBeCloseTo(times(rows[n].rest) * before, 3);
          expect(times(rows[n].rest)).toBeGreaterThan(1.9);
        }
      }
    }
  });

  it('comes back at the old pace with the stick let go or eased, and crosses to the other side quickly', () => {
    for (const stance of bent) for (const steer of [-1, 1]) {
      // The other side asks less than the lean he already has. Leave the separate reversal aid off.
      const rows = turn({ ...quick, reverseDip: undefined }, stance, 11, n => ({
        steer: steer * (n < 8 ? 1 : n === 8 ? 0 : n === 9 ? 0.1 : -0.1),
      }));
      const change = (n: number) => steer * (rows[n].ask - rows[n - 1].ask) / STEP;
      expect(change(8)).toBeCloseTo(-1.4, 12);
      expect(change(9)).toBeCloseTo(-1.4, 12);
      expect(change(10)).toBeCloseTo(-1.4 * times(rows[10].rest), 4);
    }
  });

  it('keeps every row standing tall, and gives as much of the pace as the legs are folded', () => {
    const asks = (options: RideSessionOptions, stance: Partial<RideInput>) => turn(options, stance, 24, n => ({ steer: n < 14 ? 1 : -1 }));
    expect(asks(quick, {})).toEqual(asks({}, {}));
    // A light Crouch folds the legs less than 0.1 m and keeps the old pace as well.
    expect(asks(quick, { crouch: 0.4 }).map(row => row.ask)).toEqual(asks({}, { crouch: 0.4 }).map(row => row.ask));
    for (const [crouch, least, most] of [[0.75, 1.1, 1.4], [1, 1.45, 1.55]]) {
      const rows = asks(quick, { crouch });
      expect(times(rows[0].rest)).toBeGreaterThan(least);
      expect(times(rows[0].rest)).toBeLessThan(most);
      expect(rows[0].ask).toBeCloseTo(times(rows[0].rest) * 1.4 * STEP, 5);
    }
  });

  it('keeps every row under Snap', () => {
    for (const stance of stances) for (const steer of [-1, 1]) {
      const snap = (options: RideSessionOptions) => turn(options, stance, 18, () => ({ steer, snap: 1 }));
      expect(snap(quick)).toEqual(snap({}));
    }
  });

  it('keeps every row during a front pump', () => {
    for (const stance of stances) for (const steer of [-1, 1]) {
      const pump = (options: RideSessionOptions) => turn(options, stance, 36, n => ({ steer, frontPump: n === 0 }));
      const rows = pump(quick);
      expect(rows.every(r => r.pump === 1)).toBe(true);
      expect(rows).toEqual(pump({}));
    }
  });

  it('keeps the faster pace of a back foot press', () => {
    const press = (options: RideSessionOptions) => turn({ comeUp: 'quick', backFoot: 'press', ...options }, {}, 8, () => ({ steer: 1, backFoot: true }));
    const rows = press(quick);
    expect(rows[0].ask).toBeCloseTo(3 * 1.4 * STEP, 12);
    expect(rows).toEqual(press({}));
  });

  it.each(stances)('keeps every row with the switch off or without a planned balance in %j', stance => {
    const rows = (options: RideSessionOptions) => turn(options, stance, 30, n => ({ steer: n < 15 ? 1 : -1 }));
    const off = rows({});
    expect(off[0].ask).toBeCloseTo(1.4 * STEP, 12);
    expect(rows({ leanIn: undefined })).toEqual(off);
    expect(rows({ leanIn: 'on' as Any })).toEqual(off);
    for (const options of [{ waterPicture: 'on' }, { waterPicture: 'quick' }, { waterPicture: 'tall' }, { waterPicture: undefined }, { rider: undefined }] as const) {
      expect(rows({ ...options, ...quick })).toEqual(rows(options));
    }
  });
});

describe('the stick and the stance let go (`?comeUp=quick`)', () => {
  const UP = { waterPicture: 'plan', standRise: 'gentle', balanceKnees: 'off', legPace: 'feet', comeUp: 'quick' } as const;
  interface Moment { lean: number; fold: number; steer?: number; compress?: number; crouch?: number; snap?: number }
  /** A standing rider whose lean, deg, and legs' fold, m, are set before each step's beginning: whether he is coming up then, and how deep the stance kept for him is, m (0: none). */
  const told = (options: AttachedRiderOptions = {}): { rider: Any; at: (m: Moment) => [boolean, number] } => {
    const board = new BoardBody();
    const rider: Any = new AttachedRider(board.shape, { phase: 'standing', ...HIS, ...UP, ...options });
    board.place(new Vector3(0, board.shape.centerOfMass.y, 0), new Quaternion(), new Vector3(0, 0, 11));
    board.attach(rider);
    rider.mount(board);
    return { rider, at: ({ lean, fold, ...asks }) => {
      Object.assign(rider, { steer: 0, compress: 0, crouch: 0, snap: 0, ...asks });
      if (rider.compress > 0) rider.fromCompress = true;
      else if (rider.crouch > 0) rider.fromCompress = false;
      rider.bank.angle = deg(lean);
      rider.leg.rest = -fold;
      rider.beginStep();
      return [rider.comingUp, rider.comeHeld * (rider.comeBy === 'compress' ? 0.3 : 0.195)];
    } };
  };
  const DOWN = { fold: 0.3, steer: 1, compress: 1 };

  it('starts nothing while a stance is held, however the board shakes the legs, nor with the stick alone let go', () => {
    const next = numbers(7);
    for (const asks of [{ compress: 1 }, { crouch: 1 }, { compress: 0.6 }, { crouch: 1, compress: 1 }]) {
      const { at } = told();
      for (let n = 0; n < 400; n += 1) expect(at({ ...asks, steer: n < 60 ? 1 : 0, lean: 40, fold: 0.45 * next() })).toEqual([false, 0]);
    }
  });

  it('starts as a stance is let go at 25 degrees, not at 15, and keeps the legs folded until 12', () => {
    const low = told();
    low.at({ ...DOWN, lean: 15 });
    for (let n = 0; n < 40; n += 1) expect(low.at({ lean: 15, fold: 0.3 - n * 0.0075 })).toEqual([false, 0]);
    // The legs are up: the stance was left long ago.
    expect(low.at({ lean: 35, fold: 0 })).toEqual([false, 0]);
    for (const lean of [25, -25]) {
      const { rider, at } = told();
      at({ ...DOWN, lean });
      expect(at({ lean, fold: 0.28 })).toEqual([true, expect.closeTo(0.28, 12)]);
      expect([rider.compress, rider.crouch]).toEqual([0, 0]);
      expect(rider.compressAsked).toBeCloseTo(0.28 / 0.3, 12);
      // As deep as it was, whatever the legs do meanwhile.
      expect(at({ lean: (lean / 25) * 12.1, fold: 0.26 })).toEqual([true, expect.closeTo(0.28, 12)]);
      expect(at({ lean: (lean / 25) * 11.9, fold: 0.28 })).toEqual([true, 0]);
      expect(rider.compressAsked).toBe(0);
      // The legs are free from then on, also when he leans again.
      expect(at({ lean, fold: 0.2 })).toEqual([true, 0]);
    }
    const crouched = told();
    crouched.at({ lean: 30, fold: 0.195, steer: 1, crouch: 1 });
    expect(crouched.at({ lean: 30, fold: 0.18 })).toEqual([true, expect.closeTo(0.18, 12)]);
    expect([crouched.rider.crouch, crouched.rider.compressAsked]).toEqual([0, 0]);
    expect(crouched.rider.crouchAsked).toBeCloseTo(0.18 / 0.195, 12);
  });

  it('ends on the step that a stance is pressed again, the stick steers or Snap is pressed', () => {
    for (const asks of [{ compress: 0.2 }, { crouch: 0.2 }, { steer: 0.06 }, { steer: -1 }, { snap: 1 }]) {
      const { at } = told();
      at({ ...DOWN, lean: 30 });
      expect(at({ lean: 30, fold: 0.3 })[0]).toBe(true);
      expect(at({ lean: 30, fold: 0.3, ...asks }), JSON.stringify(asks)).toEqual([false, 0]);
    }
    // A trigger still on its way up doesn't; one let go to a held Crouch starts it, with Compress's depth kept.
    const { at } = told();
    at({ ...DOWN, lean: 30 });
    for (const compress of [0.9, 0.8]) at({ lean: 30, fold: 0.3, compress });
    for (const compress of [0.5, 0.3, 0.303, 0]) expect(at({ lean: 30, fold: 0.29, compress })[0]).toBe(true);
    const held = told();
    held.at({ ...DOWN, lean: 30, crouch: 1 });
    expect(held.at({ lean: 30, fold: 0.3, crouch: 1 })[0]).toBe(true);
  });

  it('is cleared lying down, at a fall and at a new mount, and nobody else has it', () => {
    const start = (options: AttachedRiderOptions = {}): { rider: Any; at: (m: Moment) => [boolean, number] } => {
      const t = told(options);
      t.at({ ...DOWN, lean: 30 });
      t.at({ lean: 30, fold: 0.3 });
      return t;
    };
    const lying = start();
    expect(lying.rider.comingUp).toBe(true);
    lying.rider.phase = 'prone';
    expect(lying.at({ lean: 30, fold: 0.3 })).toEqual([false, 0]);
    expect(lying.rider.comeTop).toBe(0);
    const fallen = start();
    fallen.rider.separate('balance');
    expect([fallen.rider.comingUp, fallen.rider.comeFold, fallen.rider.comeHeld, fallen.rider.compressAsked]).toEqual([false, 0, 0, 0]);
    const again = start();
    again.rider.mount(again.rider.board ?? new BoardBody());
    expect([again.rider.comingUp, again.rider.comeTop, again.rider.comeFold, again.rider.comeHeld, again.rider.comeAsked]).toEqual([false, 0, 0, 0, 0]);
    expect(start({ waterPicture: 'face' }).rider.comingUp).toBe(true);
    for (const options of [{ comeUp: undefined }, { comeUp: 'on' as Any }, { waterPicture: 'on' }, { waterPicture: undefined }, { rider: undefined, waterPicture: undefined }, { rider: undefined }] as AttachedRiderOptions[]) {
      expect(start(options).rider.comingUp, JSON.stringify(options)).toBe(false);
    }
  });

  /** A turn on flat water: full stick and the stances from 0.5 s on, let go as asked. */
  const turn = (options: AttachedRiderOptions, until: { steer: number; compress?: number; crouch?: number }): { session: RideSession; rows: { up: boolean; fold: number; lean: number; state: number[] }[] } => {
    const session = new RideSession({ ...HIS, ...UP, ...options } as Any);
    const water = new PlaneWater();
    session.place({ x: 0, z: 0, heading: 0, speed: 11, phase: 'standing' }, water);
    const rows = [];
    for (let n = 0; n < 150; n += 1) {
      const t = n * STEP;
      const input = { paddle: false, popUp: false, steer: t >= 0.5 && t < until.steer ? 1 : 0, compress: t >= 0.5 && t < (until.compress ?? 0) ? 1 : 0, crouch: t >= 0.5 && t < (until.crouch ?? 0) ? 1 : 0 };
      session.step(STEP, water, input);
      const rider: Any = session.rider;
      // Nobody outside sees the stance that is kept for him.
      expect([rider.compress, rider.crouch], `${n}`).toEqual([input.compress, input.crouch]);
      const { board } = session;
      rows.push({ up: rider.comingUp as boolean, fold: -rider.leg.rest, lean: rider.bank.angle / deg(1), state: [...board.position.toArray(), ...board.orientation.toArray(), ...board.velocity.toArray(), ...rider.position.toArray(), ...rider.velocity.toArray(), ...rider.parts, rider.bank.angle] });
    }
    return { session, rows };
  };

  it('stands him up sooner, the lean first and the legs after, and changes nothing before', () => {
    const at = Math.round(1.3 / STEP);
    for (const stance of [{ compress: 1.3 }, { crouch: 1.3 }]) {
      const today = turn({ comeUp: undefined }, { steer: 1.3, ...stance }).rows;
      const { rows } = turn({}, { steer: 1.3, ...stance });
      expect(Math.abs(rows[at - 1].lean)).toBeGreaterThan(20);
      expect(rows.slice(0, at)).toEqual(today.slice(0, at));
      expect(rows[at].up).toBe(true);
      const upright = (list: typeof rows): number => list.findIndex((r, n) => n > at && Math.abs(r.lean) <= 10);
      expect(upright(rows)).toBeGreaterThan(at);
      expect(upright(rows)).toBeLessThan(upright(today) < 0 ? Infinity : upright(today));
      for (const r of rows.slice(at, rows.findIndex((r, n) => n > at && Math.abs(r.lean) <= 12))) expect(Math.abs(r.fold - rows[at - 1].fold)).toBeLessThan(0.02);
      expect(rows[149].fold).toBeLessThan(0.05);
    }
  });

  it('changes no digit with the stance held, or with the stick alone let go', () => {
    for (const until of [{ steer: 9, compress: 9 }, { steer: 1.3, compress: 9 }, { steer: 1.3, crouch: 9 }, { steer: 1.3 }]) {
      expect(turn({}, until).rows, JSON.stringify(until)).toEqual(turn({ comeUp: undefined }, until).rows);
    }
  });

  it("with both triggers, with `bothHeld` and without, goes by the legs' own depth: R2 let go with L2 held starts nothing while they are no deeper than Crouch", () => {
    const at = Math.round(1.3 / STEP);
    for (const bothHeld of ['deeper', undefined] as const) {
      const { at: step } = told({ bothHeld });
      step({ lean: 30, fold: 0.195, steer: 1, crouch: 1, compress: 1 });
      expect(step({ lean: 30, fold: 0.195, crouch: 1 })).toEqual([false, 0]);
      expect(step({ lean: 30, fold: 0.195 })).toEqual([true, expect.closeTo(0.195, 12)]);
      const shallow = told({ bothHeld });
      shallow.at({ lean: 30, fold: 0.195, steer: 1, crouch: 1, compress: 1 });
      expect(shallow.at({ lean: 30, fold: 0.195 })).toEqual([true, expect.closeTo(0.195, 12)]);
      // In a ride the legs go to Compress's depth with both held, so there R2 let go starts it, and L2 takes the legs from 12 degrees on.
      const { rows } = turn({ bothHeld }, { steer: 1.3, compress: 1.3, crouch: 9 });
      expect(rows[at - 1].fold).toBeGreaterThan(0.29);
      expect([rows[at - 1].up, rows[at].up]).toEqual([false, true]);
      expect(rows[149].fold).toBeCloseTo(0.195, 2);
    }
  });

  it('gives the same bits on another machine with the same stick and triggers', () => {
    const until = { steer: 1.3, compress: 1.2 };
    const once = turn({}, until);
    expect(once.rows.some((r) => r.up)).toBe(true);
    expect(turn({}, until).rows).toEqual(once.rows);
  });
});

describe('the rise after the pop-up (`?standRise=slow|gentle`)', () => {
  /** From the landing's end on, the parts' places on each step while the body rises, in the body's own frame. */
  const rise = (standRise?: 'slow' | 'gentle'): { time: number; parts: number[][] } => {
    const board = new BoardBody();
    board.place(new Vector3(0, board.shape.centerOfMass.y, 0), new Quaternion(), new Vector3(0, 0, 9));
    const rider: Any = new AttachedRider(board.shape, { phase: 'prone', ...HIS, ...(standRise ? { standRise } : {}) });
    board.attach(rider);
    const water = new PlaneWater();
    const parts: number[][] = [];
    for (let n = 0; n < 240; n += 1) {
      if (n === 5) rider.popUp();
      board.step(STEP, water);
      if (rider.phase === 'standing' && rider.phaseDuration > 0) parts.push(Array.from(rider.parts as Float64Array));
    }
    return { time: rider.riseTime, parts };
  };

  it('takes 0.8 s without the switch and 1.2 s with it, along the same path', () => {
    const [usual, slow] = [rise(), rise('slow')];
    expect([usual.time, slow.time]).toEqual([SETTLE_TIME, SETTLE_TIME_SLOW]);
    expect([standRiseTime(), standRiseTime('slow')]).toEqual([0.8, 1.2]);
    expect(Math.abs(usual.parts.length * STEP - 0.8)).toBeLessThanOrEqual(STEP + 1e-9);
    expect(Math.abs(slow.parts.length * STEP - 1.2)).toBeLessThanOrEqual(STEP + 1e-9);
    // Halfway in time the body is halfway up in both.
    const up = ({ parts }: { parts: number[][] }, at: number): number => parts[Math.round(at * parts.length)][1];
    for (const at of [0.25, 0.5, 0.75]) expect(Math.abs(up(usual, at) - up(slow, at))).toBeLessThan(0.02);
    expect(up(slow, 0.75)).toBeGreaterThan(up(slow, 0.25) + 0.1);
  });

  it('`gentle`: goes over to the game\'s own law as a stance folds the legs, but as far as Compress is held during the push', () => {
    // The stance by the time since the stand, and how much of `gentleRise` it keeps at the end of the push.
    const late = (t: number): object => ({ compress: t >= 0.38 ? 1 : 0 });
    for (const [stance, keeps] of [[() => ({}), 0], [() => ({ crouch: 1 }), 0], [() => ({ compress: 0.65 }), 0], [late, 0], [(t: number) => ({ compress: t < 0.2 ? 1 : 0, crouch: 1 }), 0],
      [(t: number) => ({ compress: t < 0.5 ? 1 : 0, crouch: 1 }), 1], [() => ({ compress: 0.825 }), 0.5], [() => ({ compress: 1 }), 1], [() => ({ compress: 1, crouch: 1 }), 1]] as [(t: number) => { crouch?: number; compress?: number }, number][]) {
      const board = new BoardBody();
      board.place(new Vector3(0, board.shape.centerOfMass.y, 0), new Quaternion(), new Vector3(0, 0, 10));
      const rider: Any = new AttachedRider(board.shape, { phase: 'prone', ...HIS, waterPicture: 'plan', standRise: 'gentle', balanceKnees: 'off' });
      board.attach(rider);
      const water = new PlaneWater();
      rider.popUp();
      let [seen, folded, apart] = [0, 0, 0];
      const update = rider.updatePosture.bind(rider);
      // Where the body's middle is on the way up, 0 to 1, at each update, beside the two laws.
      let [from, to] = [0, 0];
      rider.updatePosture = (): void => {
        update();
        if (rider.phase !== 'standing' || !(rider.phaseDuration > 0)) return;
        const u = Math.min(1, rider.phaseTime / rider.phaseDuration);
        const own = Math.min(1, rider.phaseTime / SETTLE_TIME);
        const jerk = own ** 3 * (10 - 15 * own + 6 * own * own);
        from = rider.fromParts[1];
        to = riderPose(board.shape, 'standing', rider.stance, rider.stanceForward).parts[1];
        const up = (rider.parts[1] - rider.balance.y - from) / (to - from);
        const fold = Math.min(1, Math.max(0, -rider.leg.rest) / 0.15);
        const w = fold * fold * (3 - 2 * fold) * (1 - rider.riseDeep);
        expect(up, `${JSON.stringify(stance(0))} ${u}`).toBeCloseTo((1 - w) * gentleRise(u) + w * jerk, 5);
        if (u >= 0.3) expect(rider.riseDeep).toBeCloseTo(keeps, 9);
        if (u === 0) expect(rider.riseDeep).toBe(0);
        seen += 1;
        folded = Math.max(folded, fold);
        apart = Math.max(apart, Math.abs(up - gentleRise(u)));
      };
      for (let n = 0; n < 140 && rider.attached; n += 1) {
        Object.assign(rider, { crouch: 0, compress: 0 }, rider.phase === 'standing' ? stance(rider.phaseDuration > 0 ? rider.phaseTime : 9) : {});
        board.step(STEP, water);
      }
      expect(seen).toBeGreaterThan(60);
      const held = Object.keys(stance(9)).length > 0;
      expect(folded > 0.5).toBe(held);
      if (held && keeps < 1) expect(apart).toBeGreaterThan(0.05);
      else if (!held) expect(apart).toBeLessThan(1e-6);
      else expect(apart).toBeLessThan(0.05);
    }
  });

  it('`gentle`: its rate is the rate of its place, with Compress pressed, let go and pressed half way during the push', () => {
    for (const stance of [(t: number) => (t < 0.05 ? 0 : 1), (t: number) => (t < 0.2 ? 1 : 0), (t: number) => (t < 0.15 ? 0 : 0.8)]) {
      const rider: Any = new AttachedRider(new BoardBody().shape, { phase: 'standing', ...HIS, standRise: 'gentle' });
      rider.beginTransition('standing', SETTLE_TIME_SLOW);
      rider.fromParts.forEach((_: number, k: number) => { if (k % 3 === 1) rider.fromParts[k] -= 0.3; });
      const h = STEP / 64;
      let place = Number.NaN;
      for (let t = h; t < 1.1; t += h) {
        // The legs fold at a steady pace from 0.1 s to 0.4 s.
        const fold = Math.min(0.14, Math.max(0, 0.5 * (t - 0.1)));
        Object.assign(rider, { compress: stance(t), restRate: fold > 0 && fold < 0.14 ? -0.5 : 0, phaseTime: t, phaseStep: h });
        rider.leg.rest = -fold;
        rider.updatePosture();
        const now = rider.localCenter.y as number;
        if (!Number.isNaN(place)) expect((now - place) / h, `${t}`).toBeCloseTo(rider.postureRate.y, 1);
        place = now;
      }
    }
  });

  it('`gentle`: what Compress kept of one rise is gone with the next, after a fall, lying down and at a new mount', () => {
    const water = new PlaneWater();
    const session = new RideSession({ ...HIS, waterPicture: 'plan', standRise: 'gentle', balanceKnees: 'off' });
    const rider: Any = session.rider;
    const go = (n: number, asks: { popUp?: boolean; compress?: number }): void => { for (let k = 0; k < n; k += 1) session.step(STEP, water, { paddle: false, steer: 0, popUp: k === 0 && (asks.popUp ?? false), compress: rider.phase === 'standing' ? asks.compress ?? 0 : 0 }); };
    const stand = (asks: { compress?: number }): void => { go(1, { popUp: true, ...asks }); let n = 0; while (rider.phase !== 'standing' && n < 120) { go(1, asks); n += 1; } expect(rider.phase).toBe('standing'); };
    for (const end of ['fall', 'mount'] as const) {
      session.place({ x: 0, z: 0, heading: 0, speed: 10, phase: 'prone' }, water);
      stand({ compress: 1 });
      go(15, { compress: 1 });
      expect(rider.riseDeep).toBe(1);
      if (end === 'fall') { rider.separate('balance'); go(20, {}); }
      session.place({ x: 0, z: 0, heading: 0, speed: 10, phase: 'prone' }, water);
      expect(rider.riseDeep).toBe(0);
      stand({});
      expect(rider.riseDeep).toBe(0);
      go(40, {});
      expect(rider.riseDeep).toBe(0);
    }
    rider.riseDeep = 1;
    rider.beginTransition('standing', SETTLE_TIME_SLOW);
    expect(rider.riseDeep).toBe(0);
  });

  it('`gentle`: pushes up over the first 0.3 of the same time and eases into the stance over the rest', () => {
    expect([0, 1].map(gentleRise)).toEqual([0, 1]);
    expect(gentleRise(0.3)).toBeCloseTo(0.3, 12);
    expect([0, 0.3, 1].map(gentleRiseRate)).toEqual([0, 2, expect.closeTo(0, 12)]);
    for (let u = 0.01; u < 1; u += 0.01) expect((gentleRise(u + 1e-6) - gentleRise(u - 1e-6)) / 2e-6, `${u}`).toBeCloseTo(gentleRiseRate(u), 6);
    const [slow, gentle] = [rise('slow'), rise('gentle')];
    expect([gentle.time, standRiseTime('gentle')]).toEqual([SETTLE_TIME_SLOW, SETTLE_TIME_SLOW]);
    expect(gentle.parts.length).toBe(slow.parts.length);
    // The same way from the same crouch to the same stance, by the two laws.
    const first = slow.parts[0][1];
    const last = slow.parts.at(-1)![1];
    const jerk = (u: number): number => u * u * u * (10 - 15 * u + 6 * u * u);
    for (let n = 6; n < 66; n += 6) {
      const u = n / 72;
      expect((gentle.parts[n][1] - first) / (last - first), `${u}`).toBeCloseTo(gentleRise(u), 1);
      expect((slow.parts[n][1] - first) / (last - first), `${u}`).toBeCloseTo(jerk(u), 1);
    }
    expect(gentle.parts[20][1]).toBeGreaterThan(slow.parts[20][1] + 0.02);
  });
});

describe('the rider with the switch', () => {
  it("C0: has today's plain balance without it, and the pair only with one of its values on the new rider", () => {
    const shape = new BoardBody().shape;
    const balance = (o: AttachedRiderOptions): PredictiveController => new AttachedRider(shape, { phase: 'standing', ...HIS, ...o }).predictor;
    expect(balance({}).constructor).toBe(PredictiveController);
    for (const v of ['off', 'deep']) expect(balance({ waterPicture: v as Any }).constructor).toBe(PredictiveController);
    const on: Any = balance({ waterPicture: 'on' });
    expect(on).toBeInstanceOf(WaterPictureController);
    expect(on.weights).toEqual((balance({}) as Any).weights);
    expect(on.water.weights).toEqual({ ...(balance({ twistPicture: 'on' }) as Any).weights, bias: [] });
    expect((balance({ waterPicture: 'quick' }) as Any).water.weights).toEqual({ ...on.water.weights, commandScale: [0.09, 45] });
    for (const waterPicture of ['plan', 'face'] as const) expect((balance({ waterPicture }) as Any).water.weights).toEqual(on.water.weights);
    expect(new AttachedRider(shape, { phase: 'standing', waterPicture: 'on', rider: undefined }).predictor.constructor).toBe(PredictiveController);
  });

  it("rides today's turn standing tall, in every digit, and another one in Compress", () => {
    const tall = (): object => ({});
    const deep = (t: number): object => ({ compress: t >= 0.2 ? 1 : 0 });
    const off = ride(HIS, tall);
    expect(off.frames.length).toBeGreaterThan(60);
    for (const waterPicture of VALUES) {
      if (waterPicture !== 'on' && waterPicture !== 'quick') expect(ride({ ...HIS, waterPicture }, tall).frames).not.toEqual(off.frames);
      else expect(ride({ ...HIS, waterPicture }, tall).frames).toEqual(off.frames);
      expect(ride({ ...HIS, waterPicture }, deep).frames).not.toEqual(ride(HIS, deep).frames);
    }
  });

  it("`face`: rides `plan`'s ride on level water in every digit, and reads the water's tilt across the board on the tick itself", () => {
    const deep = (t: number): object => ({ compress: t >= 0.2 ? 1 : 0 });
    expect(ride({ ...HIS, waterPicture: 'face' }, deep).frames).toEqual(ride({ ...HIS, waterPicture: 'plan' }, deep).frames);
    // A face that falls away by 12 degrees to the board's right, the world's -x while it points along +z, and one to its left.
    for (const right of [12, -12]) {
      const board = new BoardBody();
      board.place(new Vector3(0, board.shape.centerOfMass.y, 0), new Quaternion(), new Vector3(0, 0, 11));
      const rider: Any = new AttachedRider(board.shape, { phase: 'standing', ...HIS, waterPicture: 'face' });
      board.attach(rider);
      const tick = rider.predictor.tick.bind(rider.predictor);
      const seen: [number, number][] = [];
      rider.predictor.tick = (...args: unknown[]): unknown => {
        const { heading: q, waterUp: up } = rider;
        const y = 2 * Math.atan2(q.y, q.w);
        seen.push([rider.predictor.waterTilt, -Math.atan2(up.x * Math.cos(y) - up.z * Math.sin(y), up.y)]);
        return tick(...args);
      };
      for (let n = 0; n < 5; n += 1) board.step(STEP, new PlaneWater({ slopeX: Math.tan(deg(right)) }));
      expect(seen.length).toBeGreaterThan(3);
      for (const [given, now] of seen) expect(given).toBe(now);
      // From the first tick on: the normal is this substep's, not the last step's.
      expect(seen[0][0] / deg(1)).toBeCloseTo(right, 1);
    }
  });

  it("rides Snap with today's balance, in every digit, and gives the water's back after it", () => {
    const snap = (t: number): object => ({ snap: t >= 0.5 && t < 1.2 ? 1 : 0 });
    const off = ride(HIS, snap);
    expect(off.frames.length).toBeGreaterThan(60);
    for (const waterPicture of VALUES) expect(ride({ ...HIS, waterPicture }, snap).frames.slice(0, 72)).toEqual(off.frames.slice(0, 72));
    // Snap in the middle of Compress: the share goes to nothing on that tick and comes back in half a second.
    const shares: number[] = [];
    const board = new BoardBody();
    board.place(new Vector3(0, board.shape.centerOfMass.y, 0), new Quaternion(), new Vector3(0, 0, 11));
    const rider = new AttachedRider(board.shape, { phase: 'standing', ...HIS, waterPicture: 'on' });
    board.attach(rider);
    const water = new PlaneWater();
    for (let n = 0; n < 75 && rider.attached; n += 1) {
      Object.assign(rider, { compress: n >= 5 ? 1 : 0, snap: n >= 30 && n < 36 ? 1 : 0 });
      board.step(STEP, water);
      shares.push((rider as Any).predictor.share);
    }
    expect(shares[29]).toBeGreaterThan(0.5);
    expect(shares.slice(30, 36)).toEqual(new Array(6).fill(0));
    expect(shares[36]).toBeGreaterThan(0);
    expect(shares[36]).toBeLessThan(0.1);
    // All of it but what riding straight under 10 m/s has taken by then.
    expect(shares[64]).toBeGreaterThan(0.85);
  });

  it('`plan` and `gentle`: a ride after a fall in the middle of the rise is a new session\'s ride, every number', () => {
    const water = new PlaneWater();
    const options = { ...HIS, waterPicture: 'plan', standRise: 'gentle', balanceKnees: 'off' } as const;
    const place = (session: RideSession): void => session.place({ x: 0, z: 0, heading: 0, speed: 10, phase: 'prone' }, water);
    const step = (session: RideSession, n: number): void => {
      const stands = session.phase === 'standing';
      session.step(STEP, water, { paddle: false, popUp: n === 5, steer: stands ? 0.6 : 0, compress: stands ? 1 : 0 });
    };
    const state = (session: RideSession): unknown => {
      const rider: Any = session.rider;
      const { predictor, contact, leg } = rider;
      const { water: own } = predictor;
      return [session.phase, rider.attached, session.board.position.toArray(), session.board.orientation.toArray(), session.board.velocity.toArray(), session.board.angularVelocity.toArray(),
        rider.position.toArray(), rider.velocity.toArray(), rider.bank.angle, [...rider.parts], rider.phaseTime, rider.phaseDuration, rider.postureRate.toArray(), leg.rest, leg.extension, leg.rate,
        contact.centreOfPressure.toArray(), contact.force.toArray(), contact.load,
        predictor.ticks > 0 ? [[...predictor.sent], [...predictor.predicted], [...own.word], own.at ? [...own.at] : null, own.go, own.hits, own.feet, [...own.sent]] : null];
    };
    const used = new RideSession(options);
    place(used);
    let risen = 0;
    for (let n = 0; risen < 18; n += 1) { step(used, n); if (used.phase === 'standing') risen += 1; }
    const rider: Any = used.rider;
    expect([rider.phaseTime, rider.phaseDuration]).toEqual([expect.closeTo(0.3, 2), SETTLE_TIME_SLOW]);
    expect(rider.predictor.water.at).toBeDefined();
    rider.separate('balance');
    for (let n = 0; n < 30; n += 1) step(used, -1);
    expect(rider.attached).toBe(false);
    const fresh = new RideSession(options);
    place(used);
    place(fresh);
    // The two clocks of the body's delays run on from ride to ride, in today's game too: only how a time is rounded hangs on them. Set alike, so that every digit can be compared.
    for (const part of ['standingBody', 'human']) rider[part].clock = (fresh.rider as Any)[part].clock;
    risen = 0;
    for (let n = 0; risen < 60; n += 1) {
      step(used, n);
      step(fresh, n);
      if (fresh.phase === 'standing') risen += 1;
      expect(state(used), `step ${n}`).toEqual(state(fresh));
      expect(n).toBeLessThan(200);
    }
    expect((fresh.rider as Any).predictor.water.at).toBeDefined();
  });

  it('`plan`: takes his feet as the step before left them, and nothing of a ride before this one', () => {
    const session = new RideSession({ ...HIS, waterPicture: 'plan' });
    const water = new PlaneWater();
    const rider: Any = session.rider;
    for (let again = 0; again < 2; again += 1) {
      session.place({ x: 0, z: 0, heading: 0, speed: 10, phase: 'standing' }, water);
      let [place, push] = [0, 1];
      for (let n = 0; n < 30; n += 1) {
        session.step(STEP, water, { paddle: false, popUp: false, steer: 1, compress: 1 });
        expect([rider.predictor.pressPlace, rider.predictor.pressPush], `${again} ${n}`).toEqual([place, push]);
        const { centreOfPressure, force } = rider.contact;
        [place, push] = [centreOfPressure.x, Math.hypot(force.x, force.y, force.z) / (rider.mass * 9.81)];
      }
      expect(push).toBeGreaterThan(0.3);
    }
  });
});
