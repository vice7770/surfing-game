import { describe, expect, it } from 'vitest';
import { LANDING_TIME, PUSH_TIME } from '../../physics/AttachedRider';
import { GET_UP, footArc, footTurned, gettingUp, type GettingUp } from './getUp';

const at = (t: number) => gettingUp(t, {} as GettingUp);
/** When a part has gone half its way. */
const half = (part: (g: GettingUp) => number) => {
  for (let t = 0; t < 1.5; t += 0.002) if (part(at(t)) >= 0.5) return t;
  return Number.NaN;
};

describe('getting up (`GET_UP`)', () => {
  it('goes in the clips\' order: hands down, arms straight, hips up, fingertips, rear foot, front foot, hands off', () => {
    const open = (g: GettingUp) => (g.elbow - GET_UP.arms.bent) / (GET_UP.arms.open - GET_UP.arms.bent);
    const land = (foot: 'rear' | 'front') => PUSH_TIME + GET_UP.feet[foot] * LANDING_TIME;
    const order = [half((g) => g.hands), GET_UP.hands.by, half(open), half((g) => g.hips), half((g) => g.tips), land('rear'), land('front'), GET_UP.hands.leave];
    for (let i = 1; i < order.length; i += 1) expect(order[i], String(i)).toBeGreaterThan(order[i - 1]);
    // The hands leave just after the front foot has landed (clip 52, 0.03 to 0.1 s).
    expect(GET_UP.hands.leave - land('front')).toBeGreaterThan(0.03);
    expect(GET_UP.hands.leave - land('front')).toBeLessThan(0.1);
    expect(GET_UP.hands.leave).toBeLessThan(PUSH_TIME + LANDING_TIME);
  });
  it('the hips are down while the arms push', () => {
    expect(at(0.4).elbow).toBeGreaterThan(110);
    expect(at(0.4).hips).toBeLessThan(0.05);
    expect(at(GET_UP.arms.straight).hips).toBeLessThan(0.5);
  });
  it('the hips are highest as the knees pass under them, and sink a little onto the feet', () => {
    expect(at(0.88).over).toBeCloseTo(GET_UP.hips.high, 3);
    expect(at(GET_UP.hands.leave).over).toBeCloseTo(GET_UP.hips.high - GET_UP.hips.sink, 3);
  });
  it('the back is rounded once the hips are up, all of it while the feet land', () => {
    expect(at(0.5).round).toBe(0);
    expect(at(PUSH_TIME + GET_UP.feet.rear * LANDING_TIME).round).toBe(GET_UP.back.round);
  });
  it('a stepping foot leaves and lands at rest, and has turned to how it stands before it lands', () => {
    expect(footArc(0)).toBe(0);
    expect(footArc(GET_UP.feet.high)).toBeCloseTo(1, 6);
    expect(footArc(1)).toBe(0);
    expect(footTurned(0.15)).toBe(0);
    expect(footTurned(0.9)).toBe(1);
  });
  it('the heels come up as the hands go down, and are down again before the feet swing', () => {
    expect(at(0.25).heels).toBeGreaterThan(0.95);
    expect(at(PUSH_TIME).heels).toBe(0);
  });
  it('no part jumps, and all start from rest', () => {
    const keys = ['hands', 'arc', 'tips', 'hips', 'heels'] as const;
    let before = at(0);
    for (const key of keys) expect(before[key]).toBe(0);
    for (let t = 1 / 60; t < 1.3; t += 1 / 60) {
      const now = at(t);
      for (const key of keys) expect(Math.abs(now[key] - before[key]), `${key} ${t}`).toBeLessThan(0.2);
      expect(Math.abs(now.elbow - before.elbow)).toBeLessThan(10);
      before = now;
    }
  });
});
