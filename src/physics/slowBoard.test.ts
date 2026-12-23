import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SurfZoneRunner } from '../wave/SurfZoneRunner';
import type { SurfZoneConfig } from '../wave/SurfZoneSimulation';
import { AttachedRider, type AttachedRiderOptions } from './AttachedRider';
import { BoardBody } from './BoardBody';
import { PlaneWater } from './PlaneWater';
import { CONTROL_STEP, DEFAULT_WEIGHTS, PredictiveController, type DesignWeights } from './predictiveBalance';
import { RideSession, type RideInput, type RideSessionOptions } from './RideSession';
import { SQUARE_AHEAD, SQUARE_EASE, WaterPictureController } from './waterPicture';

/**
 * **On a slow board the surfer stands square to the water** (`?slowBoard=square`; `docs/research/stability/slow-square/BRIEF.md`).
 *
 * The lean both balances are asked for becomes the lean the stick asks plus `q`, which goes to `s c (clamp(T, 10 degrees) - (L + SQUARE_AHEAD L'))` with a time constant of SQUARE_EASE:
 * `s` by the speed he feels, `c` by the stick, `T` the water's tilt across the board, `L` his own lean and `L'` its rate, all as he has them when the tick begins. What is asserted is that law
 * and where it is not: over 7.5 m/s, with the stick out, in Snap, on level water with no lean, with another balance, and without the switch.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const STEP = 1 / 60;
const DEG = Math.PI / 180;
/** How much of the way to what it wants it goes on one tick, and the ticks after which it is there but for a ten-thousandth. */
const PART = 1 - Math.exp(-CONTROL_STEP / SQUARE_EASE);
const THERE = Math.ceil((10 * SQUARE_EASE) / CONTROL_STEP) + 20;
/** The surfer's own switches of `wet-rail/address.txt`. */
const HIS: RideSessionOptions = {
  rider: 'new', feltFrame: 'deck', riderBody: 'two', stanceReach: 'keep', plantFloor: '6', flows: 'three', legTwist: 'braced', deckHollow: 'dry', frontPump: 'legs', reverseDip: 'sink-pace-compress',
  climbUnder: 'on', fastRail: 'on', bothHeld: 'deeper', waterPicture: 'face', legPace: 'feet', standRise: 'gentle', balanceKnees: 'off', comeUp: 'quick', leanIn: 'quick',
};
const WEIGHTS = { ...DEFAULT_WEIGHTS, riderBody: 'two', plantFloor: 6, railRows: 'G12b' } as DesignWeights;
const LIMITS = { ankle: 0.25, twist: 40 };

/** A tick as the rider gives it: his lean, rad, and its rate, rad/s; the water's tilt across the board, rad, all in the balance's sign; the speed, m/s; the stick; Snap; the lean asked, rad. */
interface Tick { lean?: number; rate?: number; tilt?: number; speed?: number; stick?: number; snap?: number; asked?: number }
function controller(square = true, value: 'face' | 'plan' | 'on' = 'face'): WaterPictureController {
  const c = new WaterPictureController(WEIGHTS, 'tan', value);
  c.squares = square;
  return c;
}
/** One tick: what today's balance was asked, rad. The board lies level. */
function tick(c: WaterPictureController, k: Tick): number {
  const lean = k.lean ?? 0;
  const rate = k.rate ?? 0;
  Object.assign(c, { stanceHeld: false, snapping: k.snap ?? 0, stick: k.stick ?? 0, waterTilt: k.tilt ?? 0, pressPlace: 0, pressPush: 1, quickLeast: 0 });
  const older = vi.spyOn(PredictiveController.prototype, 'tick');
  try {
    c.tick([lean, rate, 0, 0, 0, lean, rate, 0, 0], k.speed ?? 5, 0, k.asked ?? 0, 0, LIMITS, 0.1);
    expect(older).toHaveBeenCalledTimes(1);
    // The schedule's rail stays what the stick's own lean asked for.
    expect(older.mock.calls[0][6]).toBe(0.1);
    return older.mock.calls[0][3];
  } finally {
    older.mockRestore();
  }
}
const many = (c: WaterPictureController, k: Tick, n = THERE): number => { let q = 0; for (let i = 0; i < n; i += 1) q = tick(c, k); return q; };
/** The lean he believes he is about to have, rad. */
const own = (c: WaterPictureController): number => { const e = (c.water as Any).estimate; return e[2] + SQUARE_AHEAD * e[3]; };
/** What the law wants, degrees, of a surfer who believes his lean, its rate and the water's tilt to be these: its first tick goes PART of the way there. */
function wants({ lean = 0, rate = 0, tilt = 0, ...k }: Tick): number {
  const c = controller();
  (c.water as Any).estimate[2] = lean;
  (c.water as Any).estimate[3] = rate;
  (c.water as Any).tilt = tilt;
  return tick(c, k) / PART / DEG;
}

afterEach(() => { vi.restoreAllMocks(); });

describe('square to the water on a slow board (`?slowBoard=square`): what the balance is asked', () => {
  it("is the bench's law in every digit, with his lean, its rate and the water's tilt as they stand when the tick begins and the speed he feels on it", () => {
    const c = controller();
    const speeds: number[] = [];
    let q = 0;
    let most = 0;
    for (let n = 0; n < 400; n += 1) {
      const t = n * STEP;
      const k = {
        lean: 9 * DEG * Math.sin(1.7 * t), rate: 1.7 * 9 * DEG * Math.cos(1.7 * t), tilt: 14 * DEG * Math.sin(0.9 * t + 1), speed: 6.6 + 1.6 * Math.sin(0.8 * t), stick: Math.max(0, 0.5 * Math.sin(1.1 * t + 2)), asked: 20 * DEG * Math.max(0, Math.sin(1.1 * t + 2)),
      };
      // The bench's own words (`AttachedRider.squareStep`), in the rider's signs: both turned over.
      const tilt = -(c.water as Any).tilt;
      const his = -own(c);
      speeds.push(k.speed);
      if (speeds.length > 7) speeds.shift();
      const slow = Math.max(0, Math.min(1, (7.5 - speeds[0]) / (7.5 - 6)));
      const free = slow * Math.max(0, 1 - Math.abs(k.stick) / 0.3);
      const want = free * (1 * Math.max(-10 * DEG, Math.min(10 * DEG, tilt)) - his);
      q += (want - q) * (1 - Math.exp(-CONTROL_STEP / SQUARE_EASE));
      expect(tick(c, k), `tick ${n}`).toBe(-(-k.asked + q));
      most = Math.max(most, Math.abs(q));
    }
    expect(most / DEG).toBeGreaterThan(5);
  });

  it('leans him toward the high side of the water, by 10 degrees at most, and back from the lean he will have in 0.2 s', () => {
    for (const side of [1, -1]) {
      expect(wants({ tilt: side * 6 * DEG })).toBeCloseTo(side * 6, 9);
      expect(wants({ tilt: side * 25 * DEG })).toBeCloseTo(side * 10, 9);
      expect(wants({ lean: side * 5 * DEG })).toBeCloseTo(side * -5, 9);
      // A lean that grows is answered sooner, one that comes back less.
      expect(wants({ lean: side * 5 * DEG, rate: side * 10 * DEG })).toBeCloseTo(side * -(5 + 10 * SQUARE_AHEAD), 9);
      expect(wants({ lean: side * 5 * DEG, rate: side * -10 * DEG })).toBeCloseTo(side * -(5 - 10 * SQUARE_AHEAD), 9);
      expect(wants({ lean: side * 5 * DEG, tilt: side * 6 * DEG })).toBeCloseTo(side * 1, 9);
    }
  });

  it('is asked of both balances', () => {
    const c = controller();
    const decided = vi.spyOn(c.water, 'decide');
    const older = many(c, { tilt: 8 * DEG });
    expect(older / DEG).toBeGreaterThan(5);
    expect(decided.mock.calls[decided.mock.calls.length - 1][1]).toBe(older);
  });

  it('is whole up to 6 m/s, half at 6.75 and nothing from 7.5', () => {
    for (const speed of [3, 6]) expect(wants({ tilt: 8 * DEG, speed })).toBeCloseTo(8, 9);
    expect(wants({ tilt: 8 * DEG, speed: 6.75 })).toBeCloseTo(4, 9);
    for (const speed of [7.5, 9, 14]) expect(wants({ tilt: 8 * DEG, speed })).toBe(0);
  });

  it('is whole with the stick centred, half at 0.15 of its way either way and nothing from 0.3', () => {
    for (const side of [1, -1]) {
      expect(wants({ tilt: 8 * DEG, stick: side * 0.15 })).toBeCloseTo(4, 9);
      for (const stick of [0.3, 0.6, 1]) expect(wants({ tilt: 8 * DEG, stick: side * stick })).toBe(0);
    }
  });

  it('comes and goes without a jump, also as the stick goes out at once', () => {
    const c = controller();
    let was = 0;
    for (let n = 0; n < 360; n += 1) {
      // What it wants and what it is are never further apart than twice the most it can want.
      const most = 10 * DEG + Math.abs(own(c));
      const out = n >= 200 && n < 260;
      const q = tick(c, { tilt: 8 * DEG, lean: 4 * DEG * Math.sin(n / 40), stick: out ? 1 : 0, speed: n >= 300 ? 9 : 5 });
      expect(Math.abs(q - was), `tick ${n}`).toBeLessThanOrEqual((most + Math.abs(was)) * PART + 1e-12);
      if (out) expect(q).toBeCloseTo(was * (1 - PART), 12);
      was = q;
    }
  });

  it('adds nothing on level water with no lean, with the stick out, over 7.5 m/s and in Snap: every command is the same without it', () => {
    for (const k of [{}, { stick: 0.3, tilt: 6 * DEG, lean: 3 * DEG, asked: 20 * DEG }, { speed: 7.5, tilt: 6 * DEG, lean: 3 * DEG }, { snap: 1, tilt: 6 * DEG, lean: 3 * DEG }] as Tick[]) {
      const on = controller();
      const off = controller(false);
      for (let n = 0; n < 90; n += 1) {
        expect(Object.is(tick(on, k), tick(off, k)), JSON.stringify(k)).toBe(true);
        expect([...on.sent, ...on.raw, ...on.predicted]).toEqual([...off.sent, ...off.raw, ...off.predicted]);
      }
    }
    // And a slow board with a lean, the stick centred, isn't the same.
    expect(many(controller(), { lean: 3 * DEG }, 30)).not.toBe(many(controller(false), { lean: 3 * DEG }, 30));
  });

  it('waits until Snap has given back all of its command', () => {
    const c = controller();
    many(c, { tilt: 8 * DEG, snap: 1 }, 10);
    let n = 0;
    for (; tick(c, { tilt: 8 * DEG }) === 0 && n < 100; n += 1) expect(c.snapLeft).toBeGreaterThan(0);
    expect(c.snapLeft).toBe(0);
    expect(n).toBeGreaterThan(20);
    expect(many(c, { tilt: 8 * DEG }) / DEG).toBeGreaterThan(5);
    // Pressed again, it goes as it came.
    const was = tick(c, { tilt: 8 * DEG });
    expect(tick(c, { tilt: 8 * DEG, snap: 1 })).toBeCloseTo(was * (1 - PART), 12);
  });

  it('is forgotten at a reset, and a tick whose speed or senses are no numbers costs it that tick alone', () => {
    const c = controller();
    expect(many(c, { tilt: 8 * DEG })).toBeGreaterThan(0.1);
    c.reset();
    expect(tick(c, {})).toBe(0);
    for (const bad of [{ speed: Number.NaN }, { lean: Number.NaN }, { tilt: Number.NaN }]) {
      const broken = controller();
      many(broken, { tilt: 8 * DEG });
      many(broken, { tilt: 8 * DEG, ...bad }, 1);
      for (let n = 0; n < THERE; n += 1) expect(tick(broken, { tilt: 8 * DEG }), JSON.stringify(bad)).not.toBeNaN();
      expect(tick(broken, { tilt: 8 * DEG }) / DEG, JSON.stringify(bad)).toBeGreaterThan(5);
    }
  });

  it('is only with `face`, whose balance is the one that feels the tilt', () => {
    for (const value of ['plan', 'on'] as const) expect(many(controller(true, value), { tilt: 8 * DEG, lean: 3 * DEG }), value).toBe(0);
  });
});

/** On a plane of water that falls away to one side: a surfer who stands at `speed`, m/s. Every number of the ride, and the most of the lean asked, of what the drawn answer goes by and of the law, rad. */
function ride(options: RideSessionOptions, speed: number, slope: number, input: Partial<RideInput> = {}, frames = 90, used?: RideSession): { rows: number[][]; slowest: number; asked: number; drawn: number; square: number } {
  const water = new PlaneWater({ slopeX: Math.tan(slope * DEG) });
  const session = used ?? new RideSession(options);
  session.place({ x: 0, z: 0, heading: 0, speed, phase: 'standing' }, water);
  const rider: Any = session.rider;
  let [slowest, asked, drawn, square] = [Number.POSITIVE_INFINITY, 0, 0, 0];
  const rows = Array.from({ length: frames }, () => {
    session.step(STEP, water, { paddle: false, popUp: false, steer: 0, ...input });
    const { board } = session;
    slowest = Math.min(slowest, board.velocity.length());
    asked = Math.max(asked, Math.abs(rider.leanAsked));
    drawn = Math.max(drawn, Math.abs(rider.flowLean));
    square = Math.max(square, Math.abs(rider.predictor.square ?? 0));
    return [
      rider.attached ? 1 : 0, ...board.position.toArray(), ...board.orientation.toArray(), ...board.velocity.toArray(), ...board.angularVelocity.toArray(), ...rider.position.toArray(), ...rider.velocity.toArray(),
      rider.bank.angle, rider.bank.rate,
    ];
  });
  return { rows, slowest, asked, drawn, square };
}
const ON: RideSessionOptions = { ...HIS, slowBoard: 'square' };

describe('square to the water on a slow board (`?slowBoard=square`): the rider', () => {
  it('has it only with the one value, on the new rider with `waterPicture=face`', () => {
    const shape = new BoardBody().shape;
    const squares = (o: AttachedRiderOptions): unknown => (new AttachedRider(shape, { phase: 'standing', ...(HIS as AttachedRiderOptions), ...o }) as Any).waterBalance?.squares;
    expect(squares({ slowBoard: 'square' })).toBe(true);
    for (const o of [{}, { slowBoard: 'on' as Any }, { slowBoard: 'square', waterPicture: 'plan' }] as AttachedRiderOptions[]) expect(squares(o), JSON.stringify(o)).toBe(false);
    expect(squares({ slowBoard: 'square', waterPicture: undefined, comeUp: undefined, leanIn: undefined })).toBeUndefined();
  });

  it("rides another way on a slow board on a side slope, and the stick's lean and what is drawn from it stay as they are", () => {
    const off = ride(HIS, 5, 6);
    const on = ride(ON, 5, 6);
    expect(on.rows).not.toEqual(off.rows);
    expect(on.square / DEG).toBeGreaterThan(1);
    expect([on.asked, on.drawn]).toEqual([0, 0]);
    expect(off.square).toBe(0);
  });

  it('keeps every number of a ride over 7.5 m/s, of one with the stick out, of one in Snap and of one without the new balance', () => {
    const fast = ride(HIS, 12, 6);
    expect(fast.slowest).toBeGreaterThan(7.5);
    expect(ride(ON, 12, 6).rows).toEqual(fast.rows);
    for (const input of [{ steer: 0.3 }, { steer: -1 }, { snap: 1 }] as Partial<RideInput>[]) {
      const on = ride(ON, 5, 6, input);
      expect(on.rows, JSON.stringify(input)).toEqual(ride(HIS, 5, 6, input).rows);
      expect(on.square).toBe(0);
    }
    expect(ride(ON, 5, 6, { steer: 0.2 }).rows).not.toEqual(ride(HIS, 5, 6, { steer: 0.2 }).rows);
    const older: RideSessionOptions = { ...HIS, waterPicture: undefined, comeUp: undefined, leanIn: undefined };
    expect(ride({ ...older, slowBoard: 'square' }, 5, 6).rows).toEqual(ride(older, 5, 6).rows);
  });

  it('starts clean on a second ride', () => {
    const used = new RideSession(ON);
    ride(ON, 5, 6, {}, 60, used);
    expect(Math.abs((used.rider as Any).predictor.square)).toBeGreaterThan(0.01);
    used.place({ x: 0, z: 0, heading: 0, speed: 5, phase: 'standing' }, new PlaneWater());
    expect((used.rider as Any).predictor.square).toBe(0);
  });

  it("reaches the game's own surfer through the runner, and the stability report's", () => {
    const sea: SurfZoneConfig = {
      spot: 'point', seed: 3, significantHeight: 1.4, peakPeriod: 9, directionDegrees: 20, spreading: 24, tide: 0,
      componentCount: 12, alongShore: 40, dx: 1, fineSpacing: 1, coarseSpacing: 4, spinUpPeriods: 1, rider: 'new', waterPicture: 'face',
    };
    const squares = (config: SurfZoneConfig): unknown => (new SurfZoneRunner(config, { rider: true }, 'warm').session!.rider as Any).waterBalance.squares;
    expect(squares({ ...sea, slowBoard: 'square' })).toBe(true);
    expect(squares(sea)).toBe(false);
    // The report's rides on the Canyon hand their surfers the switches in RIDER_KEYS; one left out of it would ride without a word.
    const script = readFileSync(new URL('../../scripts/stability-ride.ts', import.meta.url), 'utf8');
    const keys = script.slice(script.indexOf('const RIDER_KEYS = ['));
    expect(keys.slice(0, keys.indexOf('] as const'))).toMatch(/'slowBoard'/);
  });
});
