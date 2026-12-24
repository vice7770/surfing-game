import { describe, expect, it } from 'vitest';
import type { PaddleStroke } from '../../physics/AttachedRider';
import { LET_GO, Loop, PADDLE, PaddleMoves, strokeMoment } from './paddleMoves';

const CRUISE = { cycle: 1.2, pull: 0.28 };
const stroke = (left: number, more: Partial<PaddleStroke> = {}): PaddleStroke => ({ strokes: true, left: left % 1, right: (left + 0.5) % 1, leftEffort: 1, rightEffort: 1, ...CRUISE, ...more });
/** Plays strokes at `rate` pictures a second; the body's numbers at each. */
function play(seconds: number, rate = 60, of: (t: number) => PaddleStroke = (t) => stroke(t / CRUISE.cycle)) {
  const moves = new PaddleMoves();
  const out = [];
  for (let n = 0; n <= seconds * rate; n += 1) {
    const t = n / rate;
    const body = moves.update(of(t), t);
    out.push({ t, roll: body.roll, reach: body.reach, lift: body.lift, prop: body.prop, hips: body.hips, share: body.share, left: { ...body.arms.left, hand: { ...body.arms.left.hand } }, right: { ...body.arms.right } });
  }
  return out;
}

describe('a curve that runs round (`Loop`)', () => {
  const loop = new Loop([[0.1, 0], [0.3, 4], [0.35, 5], [0.7, -2]]);
  it('goes through its values and never past them', () => {
    expect(loop.at(0.3)).toBeCloseTo(4, 9);
    expect(loop.at(1.7)).toBeCloseTo(-2, 9);
    const all = Array.from({ length: 1000 }, (_, i) => loop.at(i / 1000));
    expect(Math.max(...all)).toBeLessThanOrEqual(5 + 1e-9);
    expect(Math.min(...all)).toBeGreaterThanOrEqual(-2 - 1e-9);
  });
  it('has no jump and no corner, also where it comes round', () => {
    const slope = (x: number) => (loop.at(x + 1e-5) - loop.at(x - 1e-5)) / 2e-5;
    for (const at of [0, 0.1, 0.3, 0.35, 0.7, 1]) expect(Math.abs(slope(at + 1e-4) - slope(at - 1e-4))).toBeLessThan(0.6);
  });
});

describe('the stroke\'s moment', () => {
  it('lets go where the ride\'s arm does, and runs on without a corner', () => {
    for (const pull of [0.28, 0.43, 0.6]) {
      expect(strokeMoment(pull, pull)).toBeCloseTo(LET_GO, 9);
      expect(strokeMoment(0, pull)).toBeCloseTo(0, 9);
      let before = 0;
      for (let p = 0.001; p < 1; p += 0.001) {
        const now = strokeMoment(p, pull);
        expect(now).toBeGreaterThan(before);
        before = now;
      }
      const slope = (x: number) => (strokeMoment(x + 1e-5, pull) - strokeMoment(x - 1e-5, pull)) / 2e-5;
      expect(slope(pull - 1e-4)).toBeCloseTo(slope(pull + 1e-4), 1);
    }
  });
});

describe('the paddler\'s body (`PaddleMoves`)', () => {
  it('the shoulders roll down on the side that pulls, the same both ways', () => {
    const frames = play(6).filter((f) => f.t > 3);
    const pulling = frames.filter((f) => ((f.t / CRUISE.cycle) % 1) > 0.02 && ((f.t / CRUISE.cycle) % 1) < 0.12);
    for (const f of pulling) expect(f.roll).toBeGreaterThan(0.5 * PADDLE.roll);
    expect(Math.max(...frames.map((f) => f.roll))).toBeCloseTo(-Math.min(...frames.map((f) => f.roll)), 0);
  });
  it('the shoulder of the hand that goes in is ahead', () => {
    const frames = play(6).filter((f) => f.t > 3 && Math.abs(((f.t / CRUISE.cycle + 0.5) % 1) - 0.5) < 0.03);
    for (const f of frames) expect(f.reach).toBeGreaterThan(0.6 * PADDLE.reach);
  });
  it('a hand in the water is the ride\'s; its own only on the way forward', () => {
    for (const f of play(6).filter((x) => x.t > 3)) {
      const phase = (f.t / CRUISE.cycle) % 1;
      if (phase > 0.06 && phase < CRUISE.pull) expect(f.left.free).toBeLessThan(0.02);
      if (phase > 0.45 && phase < 0.8) expect(f.left.free).toBeGreaterThan(0.9);
    }
  });
  it('the hand comes forward wide and low: half an arm out to its side, no higher than the shoulder', () => {
    const over = play(6).filter((f) => f.t > 3 && f.left.free > 0.9);
    expect(Math.max(...over.map((f) => f.left.out))).toBeGreaterThan(0.4);
    for (const f of over) expect(f.left.up).toBeLessThan(0);
  });
  it('each pull lifts the chest, twice a stroke, and the last strokes before a wave are lower', () => {
    const cruise = play(6).filter((f) => f.t > 3.6);
    const lifts = cruise.filter((f, i) => i > 0 && i < cruise.length - 1 && f.lift > cruise[i - 1].lift && f.lift >= cruise[i + 1].lift && f.lift > 0.5 * PADDLE.lift);
    expect(lifts.length).toBe(4);
    const quick = play(6, 60, (t) => stroke(t / 0.85, { cycle: 0.85, pull: 0.43 })).at(-1)!;
    expect(quick.prop).toBeCloseTo(PADDLE.quick.prop, 1);
    expect(cruise.at(-1)!.prop).toBeCloseTo(PADDLE.prop, 1);
  });
  it('with the arms at rest nothing moves', () => {
    const frames = play(4, 60, (t) => (t < 2 ? stroke(t / 1.2) : stroke(2 / 1.2, { strokes: false, leftEffort: 0, rightEffort: 0 })));
    const rest = frames.filter((f) => f.t > 3.2);
    for (const f of rest) for (const x of [f.roll, f.reach, f.lift, f.prop, f.hips, f.left.free]) expect(Math.abs(x)).toBeLessThan(0.02);
  });
  it('one arm turning the board round moves its own side only', () => {
    const frames = play(5, 60, (t) => stroke(t / 0.7, { cycle: 0.7, pull: 0.45, leftEffort: 0 })).filter((f) => f.t > 2);
    expect(Math.max(...frames.map((f) => f.left.free))).toBe(0);
    expect(Math.max(...frames.map((f) => f.right.free))).toBeGreaterThan(0.9);
  });
  it('is the same at 30, 60 and 144 pictures a second', () => {
    const [a, b, c] = [30, 60, 144].map((rate) => play(4, rate).find((f) => Math.abs(f.t - 3.5) < 1e-6)!);
    for (const other of [a, c]) {
      expect(other.roll).toBeCloseTo(b.roll, 1);
      expect(other.left.along).toBeCloseTo(b.left.along, 2);
    }
  });
  it('a stroke that quickens on the way never jumps', () => {
    let left = 0;
    let was = 0;
    const frames = play(6, 60, (t) => {
      const fast = Math.max(0, Math.min(1, (t - 2) / 0.3));
      const cycle = 1.2 - 0.343 * fast;
      left += (t - was) / cycle;
      was = t;
      return stroke(left, { cycle, pull: 0.28 + 0.15 * fast });
    });
    for (let i = 1; i < frames.length; i += 1) {
      expect(Math.abs(frames[i].roll - frames[i - 1].roll)).toBeLessThan(3.5);
      expect(Math.abs(frames[i].left.along - frames[i - 1].left.along)).toBeLessThan(0.11);
    }
  });
});
