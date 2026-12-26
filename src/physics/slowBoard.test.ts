import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SurfZoneRunner, type RideRequest, type SurfZoneRunnerOptions } from '../wave/SurfZoneRunner';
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
 * and where it is not: from the stand until the stick was out or the board was at 6 m/s, over 6 m/s, with the stick out, after either until his lean has once been under 12 degrees, in Snap, on level water with
 * no lean, with another balance, and without the switch.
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
/** One whose board has slowed: the stick was out for a tick and he stands upright, so the law may act. What the balance felt of the speed on the way is forgotten. */
function slowed(square = true, value: 'face' | 'plan' | 'on' = 'face'): WaterPictureController {
  const c = controller(square, value);
  tick(c, { stick: 1 });
  tick(c, {});
  (c as Any).speeds.length = 0;
  return c;
}
const many = (c: WaterPictureController, k: Tick, n = THERE): number => { let q = 0; for (let i = 0; i < n; i += 1) q = tick(c, k); return q; };
/** The lean he believes he is about to have, rad. */
const own = (c: WaterPictureController): number => { const e = (c.water as Any).estimate; return e[2] + SQUARE_AHEAD * e[3]; };
/** What the law wants on this tick, degrees, of a surfer who believes his lean, its rate and the water's tilt to be these: a tick goes PART of the way there. */
function wants({ lean = 0, rate = 0, tilt = 0, ...k }: Tick, c = slowed()): number {
  (c.water as Any).estimate[2] = lean;
  (c.water as Any).estimate[3] = rate;
  (c.water as Any).tilt = tilt;
  const was = c.square;
  return (was + (tick(c, k) - (k.asked ?? 0) - was) / PART) / DEG;
}

afterEach(() => { vi.restoreAllMocks(); });

describe('square to the water on a slow board (`?slowBoard=square`): what the balance is asked', () => {
  it("is the bench's law in every digit, with his lean, its rate and the water's tilt as they stand when the tick begins and the speed he feels on it", () => {
    const c = controller();
    const speeds: number[] = [];
    let q = 0;
    let most = 0;
    let begun = false;
    let armed = false;
    let [before, waited] = [0, 0];
    for (let n = 0; n < 900; n += 1) {
      const t = n * STEP;
      const k = {
        lean: 17 * DEG * Math.sin(1.3 * t), rate: 1.3 * 17 * DEG * Math.cos(1.3 * t), tilt: 14 * DEG * Math.sin(0.9 * t + 1), speed: 5.2 + 1.1 * Math.sin(0.8 * t), stick: Math.max(0, 0.5 * Math.sin(1.1 * t - 1)), asked: 20 * DEG * Math.max(0, Math.sin(1.1 * t - 1)),
      };
      // The bench's own words (`AttachedRider.squareStep`), in the rider's signs: both turned over.
      const tilt = -(c.water as Any).tilt;
      const his = -own(c);
      speeds.push(k.speed);
      if (speeds.length > 7) speeds.shift();
      const slow = Math.max(0, Math.min(1, (6 - speeds[0]) / (6 - 5)));
      const out = Math.abs(k.stick) >= 0.3;
      if (out || speeds[0] >= 6) begun = true;
      if (out) armed = false; else if (begun && Math.abs((c.water as Any).estimate[2]) < 12 * DEG) armed = true;
      const free = (armed ? 1 : 0) * slow * Math.max(0, 1 - Math.abs(k.stick) / 0.3);
      if (!armed && slow > 0 && !out) { if (begun) waited += 1; else before += 1; }
      const want = free * (1 * Math.max(-10 * DEG, Math.min(10 * DEG, tilt)) - his);
      q += (want - q) * (1 - Math.exp(-CONTROL_STEP / SQUARE_EASE));
      // + 0: nothing asked and nothing added is a zero of either sign.
      expect(tick(c, k) + 0, `tick ${n}`).toBe(-(-k.asked + q) + 0);
      most = Math.max(most, Math.abs(q));
    }
    expect(most / DEG).toBeGreaterThan(5);
    expect(waited).toBeGreaterThan(5);
    expect(before).toBeGreaterThan(5);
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
    const c = slowed();
    const decided = vi.spyOn(c.water, 'decide');
    const older = many(c, { tilt: 8 * DEG });
    expect(older / DEG).toBeGreaterThan(5);
    expect(decided.mock.calls[decided.mock.calls.length - 1][1]).toBe(older);
  });

  it('is whole up to 5 m/s, half at 5.5 and nothing from 6', () => {
    for (const speed of [3, 5]) expect(wants({ tilt: 8 * DEG, speed })).toBeCloseTo(8, 9);
    expect(wants({ tilt: 8 * DEG, speed: 5.5 })).toBeCloseTo(4, 9);
    for (const speed of [6, 7.5, 14]) expect(wants({ tilt: 8 * DEG, speed })).toBe(0);
  });

  it('is whole with the stick centred, half at 0.15 of its way either way and nothing from 0.3', () => {
    for (const side of [1, -1]) {
      expect(wants({ tilt: 8 * DEG, stick: side * 0.15 })).toBeCloseTo(4, 9);
      for (const stick of [0.3, 0.6, 1]) expect(wants({ tilt: 8 * DEG, stick: side * stick })).toBe(0);
    }
  });

  describe('it is for a board that has slowed, not for one that still speeds up from the take-off', () => {
    const SLOW = { tilt: 8 * DEG, lean: 5 * DEG, rate: 3 * DEG };

    it('adds nothing from the stand on, to the last bit, however slow the board is, until the stick was out or the board was at 6 m/s', () => {
      const on = controller();
      const off = controller(false);
      for (let n = 0; n < 300; n += 1) {
        const k = { ...SLOW, speed: 5.99 - 3 * Math.abs(Math.sin(n / 50)), stick: n % 90 > 60 ? 0.29 : 0 };
        expect(Object.is(tick(on, k), tick(off, k)), `tick ${n}`).toBe(true);
        expect([...on.sent, ...on.raw, ...on.predicted]).toEqual([...off.sent, ...off.raw, ...off.predicted]);
      }
      expect(on.square).toBe(0);
    });

    it('begins once the stick was 0.3 of its way out, to either side', () => {
      for (const side of [1, -1]) {
        const c = controller();
        wants({ stick: side * 0.29 }, c);
        expect(wants(SLOW, c)).toBe(0);
        wants({ stick: side * 0.3 }, c);
        expect(wants({ tilt: 8 * DEG }, c)).toBeCloseTo(8, 9);
      }
    });

    it('begins once he has felt the board at 6 m/s, on a stick that never moved, and stays when it slows', () => {
      const c = controller();
      for (let n = 0; n < 20; n += 1) expect(wants({ ...SLOW, speed: 5.99 }, c)).toBe(0);
      // He feels the speed six ticks late: the board at 6 for one tick is nothing yet on that tick nor on the five after it.
      for (const speed of [6, 5, 5, 5, 5, 5]) expect(wants({ ...SLOW, speed }, c)).toBe(0);
      expect((c as Any).squareBegun).toBe(false);
      wants({ speed: 5 }, c);
      expect((c as Any).squareBegun).toBe(true);
      expect(wants({ tilt: 8 * DEG, speed: 5 }, c)).toBeCloseTo(8, 9);
      expect(many(c, { tilt: 8 * DEG, speed: 5 }) / DEG).toBeGreaterThan(5);
    });

    it('waits after that, too, until his lean has once been under 12 degrees', () => {
      const c = controller();
      for (let n = 0; n < 8; n += 1) wants({ lean: 20 * DEG, speed: 7 }, c);
      for (let n = 0; n < 8; n += 1) expect(wants({ lean: 20 * DEG }, c)).toBeCloseTo(0, 9);
      expect(wants({ lean: 5 * DEG }, c)).toBeCloseTo(-5, 9);
      expect(wants({ lean: 20 * DEG }, c)).toBeCloseTo(-20, 9);
    });
  });

  describe('the end of a turn comes first', () => {
    it('waits, once the stick was 0.3 of its way out, until the lean he believes he has is under 12 degrees, to either side', () => {
      for (const side of [1, -1]) {
        const c = slowed();
        wants({ lean: side * 20 * DEG, stick: side * 0.3 }, c);
        for (const lean of [30, 20, 12]) expect(wants({ lean: side * lean * DEG }, c), `${side * lean}`).toBeCloseTo(0, 9);
        // At the 12 degrees themselves he still waits (written as the law has them, to the last bit).
        expect(wants({ lean: side * (12 / (180 / Math.PI)) }, c)).toBeCloseTo(0, 9);
        // His lean as it is: neither the lean he is about to have nor the water's tilt ends the wait.
        expect(wants({ lean: side * 13 * DEG, rate: side * -60 * DEG, tilt: side * 8 * DEG }, c)).toBeCloseTo(0, 9);
        expect(wants({ lean: side * 11.9 * DEG }, c)).toBeCloseTo(side * -11.9, 9);
      }
    });

    it('stays once it has begun, however far he leans after it', () => {
      const c = slowed();
      wants({ lean: 20 * DEG, stick: 1 }, c);
      wants({ lean: 5 * DEG }, c);
      for (const lean of [15, 25, -30]) expect(wants({ lean: lean * DEG }, c), `${lean}`).toBeCloseTo(-lean, 9);
    });

    it('goes by the stick before the lean on a tick with both: a stick that is out makes it wait though he hardly leans', () => {
      const c = slowed();
      wants({ lean: 5 * DEG, stick: -0.3 }, c);
      expect(wants({ lean: 15 * DEG }, c)).toBeCloseTo(0, 9);
    });

    it("doesn't wait after a stick that stayed under 0.3, and waits again after the next turn", () => {
      const c = slowed();
      wants({ lean: 20 * DEG, stick: 0.29 }, c);
      expect(wants({ lean: 20 * DEG }, c)).toBeCloseTo(-20, 9);
      wants({ lean: 20 * DEG, stick: 0.3 }, c);
      expect(wants({ lean: 20 * DEG }, c)).toBeCloseTo(0, 9);
    });

    it('goes back to nothing at its own pace while it waits', () => {
      const c = slowed();
      const was = many(c, { tilt: 8 * DEG });
      expect(was).toBeGreaterThan(0.1);
      (c.water as Any).estimate[2] = 20 * DEG;
      expect(tick(c, { stick: 1, lean: 20 * DEG })).toBeCloseTo(was * (1 - PART), 12);
      (c.water as Any).estimate[2] = 20 * DEG;
      expect(tick(c, { lean: 20 * DEG })).toBeCloseTo(was * (1 - PART) ** 2, 12);
    });

    it('is all forgotten at a reset, which comes before every stand: the next ride begins as the first did', () => {
      const c = slowed();
      expect(wants({ lean: 5 * DEG }, c)).toBeCloseTo(-5, 9);
      c.reset();
      expect(wants({ lean: 5 * DEG }, c)).toBe(0);
      wants({ lean: 20 * DEG, stick: 1 }, c);
      expect(wants({ lean: 20 * DEG }, c)).toBeCloseTo(0, 9);
      expect(wants({ lean: 5 * DEG }, c)).toBeCloseTo(-5, 9);
    });
  });

  it('comes and goes without a jump, also as the stick goes out at once', () => {
    const c = slowed();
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

  it('adds nothing on level water with no lean, with the stick out, over 6 m/s and in Snap: every command is the same without it', () => {
    for (const k of [{}, { stick: 0.3, tilt: 6 * DEG, lean: 3 * DEG, asked: 20 * DEG }, { speed: 6, tilt: 6 * DEG, lean: 3 * DEG }, { snap: 1, tilt: 6 * DEG, lean: 3 * DEG }] as Tick[]) {
      const on = slowed();
      const off = slowed(false);
      for (let n = 0; n < 90; n += 1) {
        expect(Object.is(tick(on, k), tick(off, k)), JSON.stringify(k)).toBe(true);
        expect([...on.sent, ...on.raw, ...on.predicted]).toEqual([...off.sent, ...off.raw, ...off.predicted]);
      }
    }
    // And a slow board with a lean, the stick centred, isn't the same.
    expect(many(slowed(), { lean: 3 * DEG }, 30)).not.toBe(many(slowed(false), { lean: 3 * DEG }, 30));
  });

  it('waits until Snap has given back all of its command', () => {
    const c = slowed();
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
    const c = slowed();
    expect(many(c, { tilt: 8 * DEG })).toBeGreaterThan(0.1);
    c.reset();
    expect(tick(c, {})).toBe(0);
    for (const bad of [{ speed: Number.NaN }, { lean: Number.NaN }, { tilt: Number.NaN }]) {
      const broken = slowed();
      many(broken, { tilt: 8 * DEG });
      many(broken, { tilt: 8 * DEG, ...bad }, 1);
      for (let n = 0; n < THERE; n += 1) expect(tick(broken, { tilt: 8 * DEG }), JSON.stringify(bad)).not.toBeNaN();
      expect(tick(broken, { tilt: 8 * DEG }) / DEG, JSON.stringify(bad)).toBeGreaterThan(5);
    }
  });

  it('is only with `face`, whose balance is the one that feels the tilt', () => {
    for (const value of ['plan', 'on'] as const) expect(many(slowed(true, value), { tilt: 8 * DEG, lean: 3 * DEG }), value).toBe(0);
  });
});

/** On a plane of water that falls away to one side: a surfer who stands at `speed`, m/s. Every number of the ride, and the most of the lean asked, of what the drawn answer goes by and of the law, rad. */
function ride(options: RideSessionOptions, speed: number, slope: number, input: Partial<RideInput> | ((frame: number) => Partial<RideInput>) = {}, frames = 90, used?: RideSession): { rows: number[][]; slowest: number; asked: number; drawn: number; square: number } {
  const water = new PlaneWater({ slopeX: Math.tan(slope * DEG) });
  const session = used ?? new RideSession(options);
  session.place({ x: 0, z: 0, heading: 0, speed, phase: 'standing' }, water);
  const rider: Any = session.rider;
  let [slowest, asked, drawn, square] = [Number.POSITIVE_INFINITY, 0, 0, 0];
  const rows = Array.from({ length: frames }, (_, frame) => {
    session.step(STEP, water, { paddle: false, popUp: false, steer: 0, ...(typeof input === 'function' ? input(frame) : input) });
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
/** A touch of the stick at the start, then the stick at `steer`: the slow board has had its turn. */
const TURNED = (steer = 0) => (frame: number): Partial<RideInput> => ({ steer: frame < 6 ? 0.3 : steer });

describe('square to the water on a slow board (`?slowBoard=square`): the rider', () => {
  it('has it only with the one value, on the new rider with `waterPicture=face`', () => {
    const shape = new BoardBody().shape;
    const squares = (o: AttachedRiderOptions): unknown => (new AttachedRider(shape, { phase: 'standing', ...(HIS as AttachedRiderOptions), ...o }) as Any).waterBalance?.squares;
    expect(squares({ slowBoard: 'square' })).toBe(true);
    for (const o of [{}, { slowBoard: 'on' as Any }, { slowBoard: 'square', waterPicture: 'plan' }] as AttachedRiderOptions[]) expect(squares(o), JSON.stringify(o)).toBe(false);
    expect(squares({ slowBoard: 'square', waterPicture: undefined, comeUp: undefined, leanIn: undefined })).toBeUndefined();
  });

  it("rides another way on a slow board on a side slope after a turn, and the stick's lean and what is drawn from it stay as they are", () => {
    const off = ride(HIS, 4.5, 6, TURNED());
    const on = ride(ON, 4.5, 6, TURNED());
    expect(on.rows).not.toEqual(off.rows);
    expect(on.square / DEG).toBeGreaterThan(1);
    expect(off.asked).toBeGreaterThan(0);
    expect([on.asked, on.drawn]).toEqual([off.asked, off.drawn]);
    expect(off.square).toBe(0);
  });

  it('keeps every number of a slow board from the stand on that has neither turned nor been at 6 m/s', () => {
    const on = ride(ON, 4.5, 6);
    expect(on.rows).toEqual(ride(HIS, 4.5, 6).rows);
    expect(on.square).toBe(0);
  });

  it('keeps every number of a ride over 6 m/s, of one with the stick out, of one in Snap and of one without the new balance', () => {
    const fast = ride(HIS, 12, 6);
    expect(fast.slowest).toBeGreaterThan(6);
    expect(ride(ON, 12, 6).rows).toEqual(fast.rows);
    for (const input of [{ steer: 0.3 }, { steer: -1 }, { snap: 1 }] as Partial<RideInput>[]) {
      const on = ride(ON, 4.5, 6, input);
      expect(on.rows, JSON.stringify(input)).toEqual(ride(HIS, 4.5, 6, input).rows);
      expect(on.square).toBe(0);
    }
    expect(ride(ON, 4.5, 6, TURNED(0.2)).rows).not.toEqual(ride(HIS, 4.5, 6, TURNED(0.2)).rows);
    const older: RideSessionOptions = { ...HIS, waterPicture: undefined, comeUp: undefined, leanIn: undefined };
    expect(ride({ ...older, slowBoard: 'square' }, 4.5, 6, TURNED()).rows).toEqual(ride(older, 4.5, 6, TURNED()).rows);
  });

  it('starts clean on a second ride', () => {
    const used = new RideSession(ON);
    ride(ON, 4.5, 6, TURNED(), 60, used);
    expect(Math.abs((used.rider as Any).predictor.square)).toBeGreaterThan(0.01);
    used.place({ x: 0, z: 0, heading: 0, speed: 5, phase: 'standing' }, new PlaneWater());
    const { square, squareBegun, squareReady } = (used.rider as Any).predictor;
    expect([square, squareBegun, squareReady]).toEqual([0, false, false]);
  });

  it("reaches the game's own surfer through the runner, and the stability report's", () => {
    const sea: SurfZoneConfig = {
      spot: 'canyon', seed: 3, significantHeight: 1.4, peakPeriod: 9, directionDegrees: 20, spreading: 24, tide: 0,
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

/** The row in Settings > Gameplay: the switch in the address, and on or off from the next ride. */
describe('square to the water on a slow board (`?slowBoard=square`): its row in the settings', () => {
  const sea: SurfZoneConfig = {
    spot: 'canyon', seed: 3, significantHeight: 1.4, peakPeriod: 9, directionDegrees: 20, spreading: 24, tide: 0,
    componentCount: 12, alongShore: 40, dx: 1, fineSpacing: 1, coarseSpacing: 4, spinUpPeriods: 1, rider: 'new', waterPicture: 'face',
  };
  const idle: RideRequest = { paddle: false, popUp: false, steer: 0, retry: false };
  const runner = (config: SurfZoneConfig, options: SurfZoneRunnerOptions = {}) => new SurfZoneRunner(config, { rider: true, ...options }, 'warm');
  const squares = (r: SurfZoneRunner): unknown => (r.session!.rider as Any).waterBalance?.squares;

  it('gives the first ride what the row says, and a change only to the next ride', () => {
    expect(squares(runner({ ...sea, slowBoard: 'square' }, { slowBoard: true }))).toBe(true);
    const r = runner({ ...sea, slowBoard: 'square' }, { slowBoard: false });
    expect(squares(r)).toBe(false);
    r.advance(1, { ...idle, slowBoard: true });
    expect(squares(r)).toBe(false);
    r.advance(1, { ...idle, slowBoard: true, retry: true });
    expect(squares(r)).toBe(true);
    r.advance(1, { ...idle, slowBoard: false });
    expect(squares(r)).toBe(true);
    const { x, z } = r.session!.board.position;
    r.advance(1, { ...idle, slowBoard: false, place: { x, z, heading: 0, speed: 0, phase: 'prone' } });
    expect(squares(r)).toBe(false);
    // Off the board: a fallen surfer climbs back on without a retry.
    r.session!.separate();
    r.advance(1, { ...idle, slowBoard: true });
    expect(squares(r)).toBe(true);
    // A request that says nothing of it (a report's, a film's) leaves it.
    r.advance(1, { ...idle, retry: true });
    expect(squares(r)).toBe(true);
  });

  it('turns nothing on without the switch, with another balance, or on the default rider', () => {
    for (const [config, today] of [[sea, false], [{ ...sea, slowBoard: undefined }, false], [{ ...sea, slowBoard: 'square', waterPicture: 'plan' }, false], [{ ...sea, slowBoard: 'square', rider: undefined, waterPicture: undefined }, undefined]] as [SurfZoneConfig, unknown][]) {
      const r = runner(config, { slowBoard: true });
      expect(squares(r)).toBe(today);
      r.advance(1, { ...idle, slowBoard: true, retry: true });
      expect(squares(r)).toBe(today);
    }
  });

  it('rides the switch alone with the row on, and no switch at all with it off, number for number', () => {
    const turned = (options: RideSessionOptions, row?: boolean) => {
      const session = new RideSession(options);
      if (row !== undefined) session.rider.setSlowBoard(row);
      return ride(options, 4.5, 6, TURNED(), 90, session).rows;
    };
    const [on, off] = [turned(ON), turned(HIS)];
    expect(on).not.toEqual(off);
    expect(turned(ON, true)).toEqual(on);
    expect(turned(ON, false)).toEqual(off);
    expect(turned(HIS, true)).toEqual(off);
  });

  it('does the same through the runner, on a ride that slows after a turn', () => {
    const film = (config: SurfZoneConfig, options: SurfZoneRunnerOptions, asked?: boolean) => {
      const r = runner({ ...HIS, ...config, significantHeight: 0.02 } as SurfZoneConfig, options);
      const row = asked === undefined ? {} : { slowBoard: asked };
      r.advance(1, { ...idle, ...row, place: { x: r.focus.x, z: r.focus.z - 20, heading: 0, speed: 5, phase: 'standing' } });
      return Array.from({ length: 120 }, (_, n) => {
        r.advance(1, { ...idle, ...row, steer: n < 6 ? 0.3 : 0 });
        const { board, rider } = r.session!;
        return [rider.attached ? 1 : 0, ...board.position.toArray(), ...board.orientation.toArray(), ...board.velocity.toArray(), ...board.angularVelocity.toArray(), ...rider.position.toArray(), ...rider.velocity.toArray(), rider.bank.angle, rider.bank.rate];
      });
    };
    const [on, off] = [film({ ...sea, slowBoard: 'square' }, {}), film(sea, {})];
    expect(on).not.toEqual(off);
    expect(film({ ...sea, slowBoard: 'square' }, { slowBoard: true }, true)).toEqual(on);
    expect(film({ ...sea, slowBoard: 'square' }, { slowBoard: false }, false)).toEqual(off);
    expect(film(sea, { slowBoard: true }, true)).toEqual(off);
  });
});
