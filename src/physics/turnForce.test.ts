import { describe, expect, it } from 'vitest';
import { TurnForce, holdable, leanFor, pullFor } from './turnForce';

const DEG = 180 / Math.PI;

describe('the turn follows the force', () => {
  it('leans further the harder the turn pulls, and further for a longer push inside', () => {
    for (const v of [6, 8, 10, 12]) for (const length of [0.55, 0.65, 0.84]) {
      let last = 0;
      for (let pull = 0.1; pull <= 1.4; pull += 0.1) {
        const lean = leanFor(pull, v, length);
        expect(lean).toBeGreaterThan(last);
        last = lean;
      }
    }
    // The feet press as far inside in every stance: that costs a short body more of its lean.
    expect(leanFor(1, 10, 0.55)).toBeGreaterThan(leanFor(1, 10, 0.84));
    expect(leanFor(0, 8, 0.6)).toBe(0);
    // And back: the pull a lean needs.
    for (const v of [7, 9, 11]) for (const pull of [0.5, 0.8, 1.1]) expect(pullFor(leanFor(pull, v, 0.6), v, 0.6) / pull).toBeCloseTo(1, 0);
    // A lean the slow board can't go round tightly enough for.
    expect(pullFor(50 / DEG, 3, 0.84)).toBeGreaterThan(5);
  });

  it('holds less with the water up on the inside, more with it down, and a slow board holds little', () => {
    expect(holdable(8, 0.15)).toBeLessThan(holdable(8));
    expect(holdable(8, -0.15)).toBeGreaterThan(holdable(8));
    expect(holdable(4)).toBeLessThan(0.6);
  });

  it('asks for the same share of what can be held at every speed, in every stance', () => {
    const t = new TurnForce();
    for (const v of [7, 9, 11]) {
      const half = t.lean(0.5, v, 0.6)!;
      expect(t.pull / holdable(v)).toBeCloseTo(t.over * 0.5 ** t.power, 6);
      expect(t.lean(-0.5, v, 0.6)).toBeCloseTo(-half, 9);
      expect(t.lean(1, v, 0.6)!).toBeGreaterThan(half);
    }
    // The same turn standing and in Compress: within ten degrees.
    expect(Math.abs(t.lean(1, 9, 0.84)! - t.lean(1, 9, 0.55)!) * DEG).toBeLessThan(10);
    // The stick back: upright, and once nothing is asked any more it has no say; nor before the first turn.
    expect(t.lean(0, 9, 0.6, 0.3)).toBeCloseTo(0, 12);
    expect(t.lean(0, 9, 0.6, 0)).toBeUndefined();
    expect(t.most).toBeUndefined();
    expect(new TurnForce().lean(0.02, 9, 0.6, 0)).toBeUndefined();
  });

  it('a stance let go in a turn is one push of the legs, gentle at both ends', () => {
    const t = new TurnForce(), h = 1 / 960;
    let rest = -0.3, time = 0, most = 0, rate = t.push(h, rest, 0, true)!;
    expect(rate).toBeLessThan(0.05);
    while (rate !== undefined && time < 2) { rest += rate * h; most = Math.max(most, rate); time += h; rate = t.push(h, rest, 0, true)!; }
    expect(time).toBeGreaterThan(0.85);
    expect(time).toBeLessThan(0.95);
    expect(rest).toBeCloseTo(0, 2);
    expect(most).toBeLessThan(1);
    // Without the stick, or with next to nothing to go, the legs keep their own law.
    expect(t.push(h, -0.3, 0, false)).toBeUndefined();
    expect(t.push(h, -0.02, 0, true)).toBeUndefined();
    // Pressed again on the way: the push is over.
    expect(t.push(h, -0.3, 0, true)).toBeDefined();
    expect(t.push(h, -0.28, -0.3, true)).toBeUndefined();
  });

  it('the rail runs out before it has no bite left', () => {
    const t = new TurnForce();
    t.rail = 20 / DEG; expect(t.railRoom()).toBe(1);
    t.rail = -47 / DEG; expect(t.railRoom()).toBeLessThan(0.3);
    t.rail = 53 / DEG; expect(t.railRoom()).toBe(0);
  });

  it('the bar is red at the lean a board of that speed can still bring up', () => {
    const t = new TurnForce(), at = (lean: number, speed: number): number => { t.feel(0, lean / DEG, 0, speed, 0.6, 1 / 60); return t.leanRoom(); };
    expect(at(0, 7)).toBe(1);
    expect(at(48, 7)).toBeCloseTo(0.3, 2);
    expect(at(30, 5)).toBeCloseTo(0.3, 1);
    expect(at(30, 10)).toBeGreaterThan(0.6);
    expect(at(45, 3)).toBe(0);
  });

  it('the bar falls with the stick and is red before the stick is all the way out', () => {
    const t = new TurnForce(), at = (stick: number): number => { t.lean(stick, 8, 0.6); return t.askRoom(); };
    expect(at(0)).toBe(1);
    expect(at(0.5)).toBeGreaterThan(0.55);
    expect(at(0.75)).toBeGreaterThan(0.35);
    expect(at(1)).toBeLessThan(0.3);
  });
});
