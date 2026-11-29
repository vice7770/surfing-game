import { Quaternion, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { AttachedRider, type AttachedRiderOptions } from './AttachedRider';
import { BoardBody } from './BoardBody';
import { PlaneWater } from './PlaneWater';
import { PLAN_BOUNDS, PLAN_VALUES, PlannedTurn } from './plannedTurn';
import { PredictiveController } from './predictiveBalance';
import { choosePlan, createReactions, stepReactions, type PlanLibrary } from './threeFlow';
import SHIPPED from './threeFlowLibrary.json';

const STEP = 1 / 60;
/** His address's rider options (`?rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&plantFloor=6`). */
const HIS: AttachedRiderOptions = { rider: 'new', feltFrame: 'deck', riderBody: 'two', stanceReach: 'keep', deepen: 'on', plantFloor: '6' };

/** A plan with each channel's four knots at `k` × its bound (toward the steer). */
const values = (k: readonly number[]): number[] => PLAN_BOUNDS.flatMap((b, c) => [k[c], k[c], k[c], k[c]].map((v) => v * b));

const library = (entries: PlanLibrary['entries']): PlanLibrary => ({ version: 1, features: ['speed'], mean: [8], sd: [1], entries });

interface Ride { frames: number[][]; drawn: number[][]; bar: number[]; ticks: unknown[][]; rider: AttachedRider }

/**
 * Standing on flat water at 8.5 m/s, settled 0.3 s, then Compress from 0.2 s and the stick (`side`) from 1.0 s for 1.0 s
 * (3.6x's bench drive). `frames` are the physics: the board's pose and motion, the body's centre, velocity, bank, leg,
 * twist, the judge's own quantities (the capture margin, the posture error, the flight time) and attached; `drawn` the
 * seven drawn points; `bar` the reserve the HUD shows.
 */
function ride(options: Partial<AttachedRiderOptions>, probePlan?: PlannedTurn, side = 1, seconds = 3.2, stance: 'compress' | 'crouch' = 'compress'): Ride {
  const board = new BoardBody();
  board.place(new Vector3(0, board.shape.centerOfMass.y, 0), new Quaternion(), new Vector3(0, 0, 8.5));
  const rider = new AttachedRider(board.shape, { phase: 'standing', ...HIS, ...options });
  board.attach(rider);
  if (probePlan) rider.plannedTurn = probePlan;
  const water = new PlaneWater();
  for (let i = 0; i < 18; i += 1) board.step(STEP, water);
  const ticks: unknown[][] = [];
  const pc = rider.predictor;
  const tick = pc.tick.bind(pc);
  pc.tick = (...args: Parameters<PredictiveController['tick']>) => {
    const out = tick(...args);
    ticks.push([structuredClone(args), [...out]]);
    return out;
  };
  const frames: number[][] = [];
  const drawn: number[][] = [];
  const bar: number[] = [];
  const p = new Vector3();
  for (let n = 0; n < Math.round(seconds / STEP) && rider.attached; n += 1) {
    const t = n * STEP;
    Object.assign(rider, { steer: t >= 1.0 && t < 2.0 ? side : 0, [stance]: t >= 0.2 ? 1 : 0 });
    board.step(STEP, water);
    frames.push([...board.position.toArray(), ...board.orientation.toArray(), ...board.velocity.toArray(), ...board.angularVelocity.toArray(),
      ...rider.position.toArray(), ...rider.velocity.toArray(), rider.bank.angle, rider.bank.rate, rider.leg.rest, rider.twistBody.angle, rider.twistBody.rate,
      rider.balanceLimits.margin, rider.postureError, rider.flightTime, rider.attached ? 1 : 0]);
    bar.push(rider.attached ? rider.balanceReserve : Number.NaN);
    const d: number[] = [];
    for (let i = 0; i < 7; i += 1) d.push(...rider.renderPoint(i, board, p).toArray());
    drawn.push(d);
  }
  return { frames, drawn, bar, ticks, rider };
}

describe('step 3.6z: the three-flow surfer, part 1 (`flows: three`)', () => {
  it('ships an empty plan library', () => {
    expect((SHIPPED as PlanLibrary).entries).toEqual([]);
  });

  it('leaves the physics identical, frame for frame, and changes only the drawing (both sides)', () => {
    for (const side of [1, -1]) {
      const today = ride({}, undefined, side);
      const three = ride({ flows: 'three' }, undefined, side);
      // Today's own ride on flat water comes off at about tS 2.3 s; every frame until then.
      expect(today.frames.length).toBeGreaterThan(130);
      expect(three.frames).toEqual(today.frames);
      expect(three.ticks).toEqual(today.ticks);
      expect(three.rider.plannedTurn).toBeUndefined();
      // The drawn body differs (the hands' carriage and brace), and only while standing.
      expect(three.drawn).not.toEqual(today.drawn);
      // The pelvis, the trunk, the head and the feet are drawn as today; only the hands (points 3 and 4) move.
      for (let n = 0; n < today.drawn.length; n += 1) {
        expect(three.drawn[n].slice(0, 9)).toEqual(today.drawn[n].slice(0, 9));
        expect(three.drawn[n].slice(15)).toEqual(today.drawn[n].slice(15));
      }
      // The reactions read the stick through the asked lean: the carriage reaches on the stick's side, and the look follows.
      const r = three.rider.reactions;
      expect(Math.sign(r.carriage.reach)).toBe(side);
      expect(Math.sign(r.look)).toBe(side);
    }
  });

  it('shows every test that can end a standing ride on the bar (Part A2): 0 at each fall, the physics unchanged', () => {
    for (const stance of ['compress', 'crouch'] as const) {
      const today = ride({}, undefined, 1, 3.2, stance);
      const three = ride({ flows: 'three' }, undefined, 1, 3.2, stance);
      expect(three.frames).toEqual(today.frames);
      expect(three.rider.attached).toBe(false);
      // The bar never reads more than today's, and on the last attached frame it is at 0 or within one frame of it (its
      // own last frame-to-frame step carried on). Today's Crouch fall (the posture backstop) comes with room on the bar.
      for (let n = 0; n < today.bar.length; n += 1) if (Number.isFinite(today.bar[n])) expect(three.bar[n]).toBeLessThanOrEqual(today.bar[n]);
      const last = three.bar.filter(Number.isFinite);
      const [a, b] = last.slice(-2);
      expect(Math.min(b, b + (b - a))).toBeLessThanOrEqual(1e-9);
      console.log(stance, three.rider.fallTest, 'bar at the last attached frame: today', today.bar.filter(Number.isFinite).at(-1)?.toFixed(4), 'three', b.toFixed(4), 'the frame before', a.toFixed(4));
    }
  });

  it("chooses a plan from a library at the stick's first tick and rides it exactly as 3.6x's hook does", () => {
    const v = values([0.5, -0.5, 0.3, 0.2]);
    const hook = ride({}, new PlannedTurn(v));
    const planner = ride({ flows: 'three', planLibrary: library([{ id: 'a', at: [8.4], plan: v }]) });
    expect(planner.rider.planChosen).toBe('a');
    expect(planner.frames).toEqual(hook.frames);
    expect(planner.ticks).toEqual(hook.ticks);
    // And it is not today's ride.
    expect(planner.frames).not.toEqual(ride({}).frames);
  });

  it('chooses nothing, and rides as today, with no entry on the stick\'s side or a plan of zeros', () => {
    const today = ride({});
    const wrongSide = ride({ flows: 'three', planLibrary: library([{ id: 'r', side: -1, at: [8.4], plan: values([1, 1, 1, 1]) }]) });
    expect(wrongSide.rider.planChosen).toBeUndefined();
    expect(wrongSide.frames).toEqual(today.frames);
    const zeros = ride({ flows: 'three', planLibrary: library([{ id: 'z', at: [8.4], plan: new Array(PLAN_VALUES).fill(0) }]) });
    expect(zeros.rider.planChosen).toBe('z');
    expect(zeros.frames).toEqual(today.frames);
  });

  it('chooses the nearest entry on the z-scored features, the earlier on a tie', () => {
    const lib: PlanLibrary = { version: 1, features: ['speed', 'sense0'], mean: [8, 0], sd: [2, 0.1], entries: [
      { id: 'slow', at: [6, 0], plan: new Array(PLAN_VALUES).fill(0) },
      { id: 'fast', at: [10, 0], plan: new Array(PLAN_VALUES).fill(0) },
      { id: 'leaning', at: [8, 0.2], plan: new Array(PLAN_VALUES).fill(0) },
      { id: 'fast-again', at: [10, 0], plan: new Array(PLAN_VALUES).fill(0) },
    ] };
    const tick = (speed: number, s0: number) => ({ sense: [s0], estimate: [], speed, depth: 0, rail: 0, tilt: 0, face: 0 });
    expect(choosePlan(lib, 1, tick(9.5, 0))?.id).toBe('fast');
    expect(choosePlan(lib, 1, tick(6.5, 0.02))?.id).toBe('slow');
    expect(choosePlan(lib, 1, tick(8, 0.15))?.id).toBe('leaning');
    expect(choosePlan({ ...lib, entries: [] }, 1, tick(8, 0))).toBeUndefined();
    // A feature the tick does not have chooses nothing.
    expect(choosePlan({ ...lib, features: ['est4', 'sense0'] }, 1, tick(8, 0))).toBeUndefined();
  });

  it('draws the reactions from its inputs only: the look and carriage from the ask, the hand at the water within reach, the brace from the reserve', () => {
    const s = createReactions();
    for (let i = 0; i < 60; i += 1) stepReactions(s, STEP, { standing: true, ask: -0.8, reserve: 0.6, gap: 0.3, inside: -1 });
    expect(s.look).toBe(-0.8);
    expect(s.carriage.reach).toBeLessThan(-0.9);
    expect(s.touch).toBe(0);
    expect(s.brace).toBe(0);
    for (let i = 0; i < 60; i += 1) stepReactions(s, STEP, { standing: true, ask: -0.8, reserve: 0.05, gap: -0.05, inside: -1 });
    expect(s.touch).toBeGreaterThan(0.99);
    expect(s.touchSide).toBe(-1);
    expect(s.brace).toBeGreaterThan(0.99);
    stepReactions(s, STEP, { standing: false, ask: 0, reserve: 1, gap: 1, inside: 0 });
    expect([s.touch, s.brace, s.look, s.carriage.reach]).toEqual([0, 0, 0, 0]);
  });
});
