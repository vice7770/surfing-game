import { readFileSync } from 'node:fs';
import { Quaternion, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { AttachedRider, type AttachedRiderOptions } from './AttachedRider';
import { BoardBody } from './BoardBody';
import { PlaneWater } from './PlaneWater';
import { PLAN_BOUNDS, PLAN_BOUNDS_ALL, PLAN_SPAN, PLAN_VALUES, PLAN_VALUES_POSTURE, PlannedTurn } from './plannedTurn';
import { PredictiveController } from './predictiveBalance';

const STEP = 1 / 60;
/** His address's rider options (`?rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&plantFloor=6`). */
const HIS: AttachedRiderOptions = { rider: 'new', feltFrame: 'deck', riderBody: 'two', stanceReach: 'keep', deepen: 'on', plantFloor: '6' };

/** A plan with each channel's four knots at `k` × its bound (toward the steer). */
const full = (k: readonly number[]): PlannedTurn => new PlannedTurn(PLAN_BOUNDS.flatMap((b, c) => [k[c], k[c], k[c], k[c]].map((v) => v * b)));

interface Tick { args: unknown[]; raw: number[]; sent: number[]; ref: number[]; pred: number[]; limits: { ankle: number | readonly [number, number]; twist: number } }

/** Standing on flat water at 8.5 m/s, settled 0.3 s, then Compress from 0.2 s and the full stick from 1.0 s for 1.0 s. */
function ride(plan: PlannedTurn | undefined, seconds = 3.2, posture?: number[][]): { frames: number[][]; ticks: Tick[]; rider: AttachedRider } {
  const board = new BoardBody();
  board.place(new Vector3(0, board.shape.centerOfMass.y, 0), new Quaternion(), new Vector3(0, 0, 8.5));
  const rider = new AttachedRider(board.shape, { phase: 'standing', ...HIS });
  board.attach(rider);
  if (plan) rider.plannedTurn = plan;
  const water = new PlaneWater();
  for (let i = 0; i < 18; i += 1) board.step(STEP, water);
  const ticks: Tick[] = [];
  const pc = rider.predictor;
  const tick = pc.tick.bind(pc);
  pc.tick = (...args: Parameters<PredictiveController['tick']>) => {
    const out = tick(...args);
    ticks.push({ args: structuredClone(args), raw: [...pc.raw], sent: [...out], ref: [...pc.reference.x, ...pc.reference.u], pred: [...pc.predicted], limits: args[5] });
    return out;
  };
  const frames: number[][] = [];
  for (let n = 0; n < Math.round(seconds / STEP) && rider.attached; n += 1) {
    const t = n * STEP;
    Object.assign(rider, { steer: t >= 1.0 && t < 2.0 ? 1 : 0, compress: t >= 0.2 ? 1 : 0 });
    board.step(STEP, water);
    frames.push([...board.position.toArray(), ...board.orientation.toArray(), ...board.velocity.toArray(), ...board.angularVelocity.toArray(),
      ...rider.position.toArray(), rider.bank.angle, rider.bank.rate, rider.leg.rest, rider.twistBody.angle, rider.twistBody.rate, rider.balanceReserve]);
    // Step 3.7b: the leg's rest, the trim's target and the trim's range, for the posture channels' clamps.
    if (posture) {
      const r = rider as unknown as { feet: { front: number; rear: number }; copTarget: { z: number } };
      posture.push([rider.leg.rest, r.copTarget.z, (0.2 * (r.feet.front - r.feet.rear)) / 2]);
    }
  }
  return { frames, ticks, rider };
}

describe('step 3.6x: the planned turn (a probe-only hook)', () => {
  it("takes its bounds from the rider's own constants", () => {
    const src = readFileSync(new URL('./AttachedRider.ts', import.meta.url), 'utf8');
    const value = (name: string): number => Number(new RegExp(`const ${name} = ([0-9.]+)`).exec(src)![1]);
    expect(PLAN_BOUNDS[0]).toBe(value('ANKLE_REST_RANGE'));
    expect(PLAN_BOUNDS[1]).toBe(value('TWIST_BODY_TORQUE'));
    expect(PLAN_BOUNDS[2]).toBe((Number(/const RAIL_RANGE = \((\d+) \* Math\.PI\) \/ 180/.exec(src)![1]) * Math.PI) / 180);
    expect(PLAN_BOUNDS[3]).toBe(value('TWIST_BODY_RANGE'));
  });

  it('is piecewise linear on knots every 0.4 s, zero at both ends, and clamps each value to its bound', () => {
    const plan = new PlannedTurn([1, 2, 3, 4, 500, -500, 0, 0, 9, 0, 0, 0, 0, 0, 0, -9]);
    expect([...plan.values]).toEqual([0.25, 0.25, 0.25, 0.25, 100, -100, 0, 0, PLAN_BOUNDS[2], 0, 0, 0, 0, 0, 0, -0.87]);
    expect(plan.partAt(0, 0)).toBe(0);
    expect(plan.partAt(0, 0.2)).toBeCloseTo(0.125, 12);
    expect(plan.partAt(1, 0.6)).toBeCloseTo(0, 12);
    expect(plan.partAt(1, 0.5)).toBeCloseTo(50, 9);
    expect(plan.partAt(3, 1.8)).toBeCloseTo(-0.435, 12);
    expect(plan.partAt(3, PLAN_SPAN)).toBe(0);
    expect(plan.partAt(3, 5)).toBe(0);
    expect(() => new PlannedTurn(new Array(PLAN_VALUES - 1).fill(0))).toThrow();
  });

  it("adds the planned commands before the controller's clamps, which bind the total; the reference and the prediction are untouched", () => {
    const a = new PredictiveController();
    const b = new PredictiveController();
    const limits = { ankle: 0.25, twist: 100 };
    const sense = [0.02, 0.1, 0.05, 0.01, 0.02, 0.01, 0.03, 0.2, 0.01];
    for (let k = 0; k < 12; k += 1) {
      b.planned[0] = k < 6 ? 0 : 0.6;
      b.planned[1] = k < 6 ? 0 : -400;
      const ua = [...a.tick(sense, 8, 0.3, -0.3, 0, limits, 0.2)];
      const ub = [...b.tick(sense, 8, 0.3, -0.3, 0, limits, 0.2)];
      if (k < 6) {
        expect(ub).toEqual(ua);
        expect([...b.raw]).toEqual([...a.raw]);
      } else if (k === 6) {
        // The first planned tick: the same estimate, prediction and reference; the raw command plus the plan, then clamped.
        expect([...b.predicted]).toEqual([...a.predicted]);
        expect([...b.reference.x, ...b.reference.u]).toEqual([...a.reference.x, ...a.reference.u]);
        expect(b.raw[0]).toBeCloseTo(a.raw[0] + 0.6, 12);
        expect(b.raw[1]).toBeCloseTo(a.raw[1] - 400, 9);
        expect(ub).toEqual([Math.max(-0.25, Math.min(0.25, b.raw[0])), Math.max(-100, Math.min(100, b.raw[1]))]);
        expect(ub[0]).toBe(0.25);
        expect(ub[1]).toBe(-100);
      }
    }
  });

  it('rides as today, bit for bit, with no plan or a plan of zeros', () => {
    const today = ride(undefined);
    const zeros = ride(new PlannedTurn(new Array(PLAN_VALUES).fill(0)));
    // Today's own ride on flat water comes off at about tS 2.3 s; every frame until then.
    expect(today.frames.length).toBeGreaterThan(130);
    expect(zeros.frames).toEqual(today.frames);
    expect(zeros.ticks.map((t) => [t.args, t.sent])).toEqual(today.ticks.map((t) => [t.args, t.sent]));
  });

  it('touches only its four channels, and every clamp binds the total', () => {
    const today = ride(undefined);
    const planned = ride(full([1, 1, 1, 1]));
    // Identical to the stick's first tick (the plan's own part is 0 there), and on the first planned tick the controller's
    // inputs differ only in the bank and the twist asked (its arguments 3 and 4).
    const first = planned.ticks.findIndex((t, i) => JSON.stringify(t.args) !== JSON.stringify(today.ticks[i].args) || t.raw[0] !== today.ticks[i].raw[0] || t.raw[1] !== today.ticks[i].raw[1]);
    expect(first).toBeGreaterThan(55);
    for (let i = 0; i < first; i += 1) expect(planned.frames[i]).toEqual(today.frames[i]);
    const p = planned.ticks[first].args, q = today.ticks[first].args;
    for (let j = 0; j < p.length; j += 1) if (j !== 3 && j !== 4) expect(p[j]).toEqual(q[j]);
    expect(p[3]).not.toEqual(q[3]);
    expect(p[4]).not.toEqual(q[4]);
    // Every clamp binds the totals: the twist's command within its limit, the ankle's sent within its range, the twist
    // asked within its range and the lean asked within the full stick's (50°, under the cap at 8.5 m/s).
    for (const t of planned.ticks) {
      const ankle = t.limits.ankle;
      const [lo, hi] = typeof ankle === 'number' ? [-ankle, ankle] : ankle;
      expect(t.sent[0]).toBeGreaterThanOrEqual(lo);
      expect(t.sent[0]).toBeLessThanOrEqual(hi);
      expect(Math.abs(t.sent[1])).toBeLessThanOrEqual(t.limits.twist);
      expect(Math.abs(t.args[4] as number)).toBeLessThanOrEqual(0.87);
      expect(Math.abs(t.args[3] as number)).toBeLessThanOrEqual(PLAN_BOUNDS[2] + 1e-12);
    }
    // The plan's clock started on the stick's first tick, on its side.
    const plan = planned.rider.plannedTurn!;
    expect(plan.side).toBe(1);
    expect(plan.ticks).toBe(planned.ticks.length - first + 1);
  });

  it('step 3.7b: with the two posture channels, a plan of zeros rides as today, bit for bit', () => {
    const today = ride(undefined);
    const zeros = ride(new PlannedTurn(new Array(PLAN_VALUES_POSTURE).fill(0)));
    expect(zeros.frames).toEqual(today.frames);
    expect(zeros.ticks.map((t) => [t.args, t.sent])).toEqual(today.ticks.map((t) => [t.args, t.sent]));
    // A 16-value plan has no posture channels; a 24-value plan has them, each clamped to its bound.
    expect(new PlannedTurn(new Array(PLAN_VALUES).fill(0)).channels).toBe(4);
    const p = new PlannedTurn([...new Array(PLAN_VALUES).fill(0), 9, 9, 9, 9, -9, -9, -9, -9]);
    expect(p.channels).toBe(6);
    expect([...p.values.slice(PLAN_VALUES)]).toEqual([0.3, 0.3, 0.3, 0.3, -1, -1, -1, -1]);
    expect(PLAN_BOUNDS_ALL[4]).toBe(Number(/export const CROUCH_DEPTH = ([0-9.]+)/.exec(readFileSync(new URL('./AttachedRider.ts', import.meta.url), 'utf8'))![1]));
    expect(p.partAt(4, 0.2)).toBeCloseTo(0.15, 12);
    expect(new PlannedTurn(new Array(PLAN_VALUES).fill(0)).partAt(4, 0.8)).toBe(0);
  });

  it('step 3.7b: the posture channels move the leg and the trim, within the stance and the trim range', () => {
    const today: number[][] = [];
    const t = ride(undefined, 3.2, today);
    const deepest = Math.min(...today.map((x) => x[0]));
    const tallest = Math.max(...today.map((x) => x[0]));
    for (const [depth, trim] of [[-1, -1], [1, 1]]) {
      const post: number[][] = [];
      const values = [...new Array(PLAN_VALUES).fill(0), ...new Array(4).fill(depth * 0.3), ...new Array(4).fill(trim)];
      const planned = ride(new PlannedTurn(values), 3.2, post);
      // Until the stick, today's ride.
      const first = planned.frames.findIndex((f, i) => JSON.stringify(f) !== JSON.stringify(t.frames[i]));
      expect(first).toBeGreaterThan(55);
      let moved = 0;
      for (let i = 0; i < Math.min(post.length, today.length); i += 1) {
        const [rest, cop, range] = post[i];
        // The leg's rest stays between the riding stance (or today's tallest) and Compress's depth (or today's deepest).
        expect(rest).toBeGreaterThanOrEqual(Math.min(deepest, -0.3) - 1e-9);
        expect(rest).toBeLessThanOrEqual(Math.max(tallest, 0) + 1e-9);
        // The trim's target within its range.
        expect(Math.abs(cop)).toBeLessThanOrEqual(Math.max(range, Math.abs(today[i][1])) + 1e-12);
        if (rest !== today[i][0] || cop !== today[i][1]) moved += 1;
      }
      expect(moved).toBeGreaterThan(10);
    }
  });
});
