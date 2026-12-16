/**
 * **The balance that knows the water** (`?waterPicture=on|deep`; `docs/research/stability/water-picture/BRIEF.md`).
 *
 * - C0: without the switch the rider's balance is the plain controller; with it, standing tall, the ride is today's in every digit.
 * - The law: its terms, its sum and its slope are the bench's (`recorded-sea/curved.ts`), its weights the fit's to six digits.
 * - The gains: `flatGains` is `dlqr`, digit for digit.
 * - The port: the pair of balances sends what the bench's pair (`recorded-sea/policy.ts`) sends, digit for digit.
 * - The share: at depths 0, 0.05, 0.12, 0.19 and 0.30 m, and only while a stance is held or the body is on its way up from one.
 * - C3: the mirrored state gives the mirrored command. C4: a finite, bounded aim everywhere the rider can be.
 */
import { readFileSync } from 'node:fs';
import { Quaternion, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { missing, slope, terms } from '../../docs/research/stability/recorded-sea/curved';
import { attachPolicy } from '../../docs/research/stability/recorded-sea/policy';
import { AttachedRider, type AttachedRiderOptions } from './AttachedRider';
import { BoardBody } from './BoardBody';
import { PlaneWater } from './PlaneWater';
import { CONTROL_STEP, DEFAULT_WEIGHTS, PredictiveController, SCHEDULE_DEPTHS_DEEP, SCHEDULE_RAILS, dlqr, scheduledDesign, type DesignWeights } from './predictiveBalance';
import { flatGains } from './flatGains';
import { LAW_STATES, lawTerms, waterMiss, waterSlope } from './waterLaw';
import { WATER_LAW } from './waterLawData';
import { WATER_LEAN_CAP, WaterPictureController, waterShare } from './waterPicture';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const STEP = 1 / 60;
const deg = (a: number): number => (a * Math.PI) / 180;
/** Vicente's address's rider options of 2026-12-15. */
const HIS: AttachedRiderOptions = {
  rider: 'new', feltFrame: 'deck', riderBody: 'two', stanceReach: 'keep', plantFloor: '6', flows: 'three', legTwist: 'braced',
  frontPump: 'legs', reverseDip: 'sink-pace-compress', fastRail: 'on', bothHeld: 'deeper',
};
const WEIGHTS = { ...DEFAULT_WEIGHTS, riderBody: 'two', plantFloor: 6, railRows: 'G12b' } as DesignWeights;
const LIMITS = { ankle: 0.25, twist: 40 };
const law = { at: [0], law: WATER_LAW.map((r) => r.slice()) };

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
  it("has the fit's own weights, to six digits", () => {
    const fit = JSON.parse(readFileSync('docs/research/stability/recorded-sea/pause/law1.json', 'utf8')) as { which: string; w: number[][] };
    expect(fit.which).toBe('terms');
    expect(WATER_LAW).toEqual(fit.w.map((row) => row.map((v) => Number(v.toPrecision(6)))));
  });

  it("gives the bench's terms, sum and slope in every digit, and turns over with the side", () => {
    const next = numbers(1);
    const f = new Float64Array(26);
    const m = new Float64Array(4);
    const back = new Float64Array(4);
    const s = new Float64Array(40);
    for (let n = 0; n < 500; n += 1) {
      const { x, v } = anyState(next);
      lawTerms(x, v, f);
      expect(digits(f)).toEqual(digits(terms(x, v)));
      waterMiss(x, v, m);
      const bench = missing(law, x, v, 1);
      expect(digits(m)).toEqual(LAW_STATES.map((i) => bench[i] + 0));
      waterMiss(x.map((a) => -a), v, back);
      expect(digits(back)).toEqual(digits(m).map((a) => -a + 0));
      waterSlope(x, v, s);
      const own = slope(law, x, v, 1);
      expect(digits(s)).toEqual(LAW_STATES.flatMap((i) => digits(own[i])));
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
    for (const speed of [4, 7.5, 10, 12]) for (const depth of SCHEDULE_DEPTHS_DEEP) for (const rail of [SCHEDULE_RAILS[0], SCHEDULE_RAILS[2]]) {
      const d = scheduledDesign(speed, depth, rail, WEIGHTS);
      waterSlope(anyState(next).x.map((v) => 0.6 * v), speed, bent);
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
interface Tick { sense: number[]; speed: number; depth: number; bank: number; twist: number; rail: number; held: boolean }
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
    if (c instanceof WaterPictureController) c.stanceHeld = k.held;
    c.tick(k.sense, k.speed, k.depth, k.bank, k.twist, LIMITS, k.rail);
    return { sent: digits(c.sent), raw: digits(c.raw), predicted: digits(c.predicted) };
  });
}

describe('the two balances side by side', () => {
  it("send the bench's commands, forecast and raw commands in every digit, through a press and a let-go", () => {
    // Down from tall to Compress, held, let go, up again: the knees pass every depth while a stance is held and after.
    const depthAt = (n: number): number => 0.3 * Math.max(0, Math.min(1, (n - 20) / 15, (200 - n) / 25));
    const list = ticks(260, 1, depthAt).map((k, n) => ({ ...k, held: n >= 20 && n < 175 }));
    for (const name of ['on', 'deep'] as const) {
      const rider: Any = { predictor: new PredictiveController(WEIGHTS), heldDepth: 0 };
      attachPolicy(rider, { weights: { twistLegs: 'braced' }, curved: { ...law, regain: 'aim' }, cap: name === 'on' ? 35 : 40, stance: [0.05, 0.19], held: true });
      const bench = list.map((k) => {
        rider.heldDepth = k.held ? 0.3 : 0;
        rider.predictor.tick(k.sense, k.speed, k.depth, k.bank, k.twist, LIMITS, k.rail);
        return { sent: digits(rider.predictor.sent), raw: digits(rider.predictor.raw), predicted: digits(rider.predictor.predicted) };
      });
      expect(run(new WaterPictureController(WEIGHTS, 'tan', WATER_LEAN_CAP[name]), list), name).toEqual(bench);
    }
  });

  it("mix today's command and the water's by the body's depth, and tell both what was sent", () => {
    for (const [depth, share] of [[0, 0], [0.05, 0], [0.12, 0.5], [0.19, 1], [0.3, 1]]) {
      expect(waterShare(depth)).toBeCloseTo(share, 12);
      const c = new WaterPictureController(WEIGHTS, 'tan', WATER_LEAN_CAP.on);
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
    const c = new WaterPictureController(WEIGHTS, 'tan', WATER_LEAN_CAP.on);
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

  it('forget everything at a reset', () => {
    const list = ticks(90);
    const c = new WaterPictureController(WEIGHTS, 'tan', WATER_LEAN_CAP.on);
    const first = run(c, list);
    c.reset();
    expect(run(c, list)).toEqual(first);
  });

  it('are refused with a part of the balance the law was not fitted with', () => {
    for (const w of [{ heaveSense: true }, { faceTrim: 'on' }, { holdLine: 'ref' }, { waterHeel: 'both' }, { feetReach: 0.13 }]) {
      expect(() => new WaterPictureController({ ...WEIGHTS, ...w } as DesignWeights, 'tan', 0.6)).toThrow(/waterPicture/);
    }
    const board = new BoardBody();
    for (const o of [{ turnGains: 'firm' }, { turnFirst: 'on' }, { slipAim: 'loose' }, { slipShare: 'third' }, { turnAim: 'on' }] as AttachedRiderOptions[]) {
      expect(() => new AttachedRider(board.shape, { phase: 'standing', ...HIS, waterPicture: 'on', ...o }), JSON.stringify(o)).toThrow(/waterPicture/);
    }
  });

  it('C3: give the mirrored command for the mirrored ride, to 1e-9', () => {
    for (const depth of [0.12, 0.195, 0.3, 0.45]) {
      const left = run(new WaterPictureController(WEIGHTS, 'tan', WATER_LEAN_CAP.on), ticks(240, 1, () => depth));
      const right = run(new WaterPictureController(WEIGHTS, 'tan', WATER_LEAN_CAP.on), ticks(240, -1, () => depth));
      let far = 0;
      left.forEach((a, n) => { for (const k of ['sent', 'raw', 'predicted'] as const) a[k].forEach((v, i) => { far = Math.max(far, Math.abs(v + right[n][k][i])); }); });
      expect(far).toBeLessThan(1e-9);
    }
  });

  it('C4: aim at a finite, bounded turn at any lean to 50°, any speed from 3 to 16 m/s and any depth to 0.45 m', () => {
    const c = new WaterPictureController(WEIGHTS, 'tan', deg(50));
    c.stanceHeld = true;
    const most = { x: new Array<number>(10).fill(0), u: [0, 0] };
    for (let speed = 3; speed <= 16; speed += 1) for (const depth of [0.06, 0.12, 0.195, 0.3, 0.45]) for (let lean = -50; lean <= 50; lean += 5) for (const twist of [-0.5, 0, 0.5]) {
      c.reset();
      const u = c.tick([deg(lean), 0, 0, 0, 0, 0, 0, 0, 0], speed, depth, deg(lean), twist, LIMITS, Math.min(deg(12), Math.abs(deg(lean))));
      expect([...u, ...c.raw, ...c.predicted].every(Number.isFinite), `${speed} ${depth} ${lean}`).toBe(true);
      const { x, u: hold } = c.water.aim;
      expect(x[2]).toBeCloseTo(deg(lean), 12);
      x.forEach((v, i) => { most.x[i] = Math.max(most.x[i], Math.abs(v)); });
      hold.forEach((v, i) => { most.u[i] = Math.max(most.u[i], Math.abs(v)); });
    }
    // The aim's own largest values, whatever the lean.
    if (process.env.WATER_PRINT) console.log(most);
    expect(most.x.every(Number.isFinite) && most.u.every(Number.isFinite)).toBe(true);
    expect(most.x[0]).toBeLessThan(1.3);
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

describe('the rider with the switch', () => {
  it("C0: has today's plain balance without it, and the pair only with one of its two values on the new rider", () => {
    const shape = new BoardBody().shape;
    const balance = (o: AttachedRiderOptions): PredictiveController => new AttachedRider(shape, { phase: 'standing', ...HIS, ...o }).predictor;
    expect(balance({}).constructor).toBe(PredictiveController);
    expect(balance({ waterPicture: 'off' as Any }).constructor).toBe(PredictiveController);
    const on: Any = balance({ waterPicture: 'on' });
    expect(on).toBeInstanceOf(WaterPictureController);
    expect(on.weights).toEqual((balance({}) as Any).weights);
    expect(on.water.weights).toEqual((balance({ twistPicture: 'on' }) as Any).weights);
    expect(on.cap).toBe(deg(35));
    expect((balance({ waterPicture: 'deep' }) as Any).cap).toBe(deg(40));
    expect(new AttachedRider(shape, { phase: 'standing', waterPicture: 'on', rider: undefined }).predictor.constructor).toBe(PredictiveController);
  });

  it("rides today's turn standing tall, in every digit, and another one in Compress", () => {
    const tall = (): object => ({});
    const deep = (t: number): object => ({ compress: t >= 0.2 ? 1 : 0 });
    const off = ride(HIS, tall);
    expect(off.frames.length).toBeGreaterThan(60);
    expect(ride({ ...HIS, waterPicture: 'on' }, tall).frames).toEqual(off.frames);
    expect(ride({ ...HIS, waterPicture: 'on' }, deep).frames).not.toEqual(ride(HIS, deep).frames);
  });

  it('gives Snap the water\'s balance, and at most the cap of the lean Snap asks', () => {
    const lean: number[] = [];
    const share: number[] = [];
    const board = new BoardBody();
    board.place(new Vector3(0, board.shape.centerOfMass.y, 0), new Quaternion(), new Vector3(0, 0, 11));
    const rider = new AttachedRider(board.shape, { phase: 'standing', ...HIS, waterPicture: 'on' });
    const inner: Any = rider;
    board.attach(rider);
    const water = new PlaneWater();
    for (let n = 0; n < 90 && rider.attached; n += 1) {
      Object.assign(rider, { steer: n >= 30 ? 1 : 0, snap: n >= 30 ? 1 : 0 });
      board.step(STEP, water);
      share.push(inner.predictor.share);
      lean.push(inner.leanAsked);
    }
    expect(Math.max(...share.slice(0, 30))).toBe(0);
    expect(Math.max(...share)).toBe(1);
    // The stick's own ask still runs to 50 degrees; the water's balance is asked for 35 of them.
    expect(Math.max(...lean.map(Math.abs))).toBeGreaterThan(deg(45));
    expect(Math.abs(inner.predictor.water.aim.x[2])).toBeCloseTo(deg(35), 12);
    expect(Math.abs(inner.predictor.reference.x[2])).toBeGreaterThan(deg(45));
  });
});
