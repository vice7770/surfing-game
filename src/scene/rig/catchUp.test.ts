import { Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { CatchUp } from './catchUp';

describe('a hand drawn along with its goal', () => {
  it('is on a goal that only moves, and catches a jump up smoothly, at any picture rate', () => {
    for (const rate of [30, 60, 144]) {
      const dt = 1 / rate, point = new CatchUp(), at = (t: number) => new Vector3(1.5 * t, 0.2 * Math.sin(4 * t), t > 0.5 ? 0.6 : 0);
      point.start(at(0));
      let was = at(0), fastest = 0, t = dt;
      for (; t < 1.2; t += dt) {
        const now = point.follow(at(t), dt, 14);
        if (t < 0.5) expect(now.distanceTo(at(t)), `${rate}, ${t}`).toBeLessThan(1e-9);
        fastest = Math.max(fastest, now.distanceTo(was) / dt);
        was = now.clone();
      }
      expect(was.distanceTo(at(t - dt)), `${rate}`).toBeLessThan(0.01);
      // 60 cm in one picture; it goes there in about a third of a second.
      expect(fastest).toBeLessThan(5.5);
    }
  });

  it('goes on with a goal that keeps another pace, and is never thrown by it', () => {
    const point = new CatchUp(), dt = 1 / 60, goal = new Vector3();
    point.start(goal);
    let now = goal.clone();
    for (let k = 1; k <= 60; k += 1) { goal.set(0.1 * k, 0, 0); now = point.follow(goal.clone(), dt, 14).clone(); }
    expect(now.distanceTo(goal)).toBeLessThan(0.01);
  });
});
