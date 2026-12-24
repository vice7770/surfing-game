import { describe, expect, it } from 'vitest';
import { Vector3 } from 'three';
import { PAST_KNEE, pastKnee } from './pastKnee';

const hip = new Vector3(0, 0.44, 0);
const knee = new Vector3(0.3, 0.22, 0);
const ankle = new Vector3(0, 0, 0);
const nearest = (p: Vector3) => Math.min(...[[hip, knee], [knee, ankle]].map(([a, b]) => {
  const line = new Vector3().subVectors(b, a);
  return new Vector3().copy(a).addScaledVector(line, Math.max(0, Math.min(1, new Vector3().subVectors(p, a).dot(line) / line.lengthSq()))).distanceTo(p);
}));
/** A hand from beside the leg's bend on one side to outside the knee on the other, through the kneecap. */
const swing = (share: number) => new Vector3(-0.08, 0.55, -0.44).lerp(new Vector3(0.45, 0.15, 0.16), share);
const pushed = (p: Vector3, side: 1 | -1 = 1) => p.clone().add(pastKnee(hip, knee, ankle, p, side, new Vector3()));
const way = Array.from({ length: 101 }, (_, i) => swing(i / 100));

describe('a hand past a bent knee', () => {
  it('goes round the outside of it, where it went through', () => {
    expect(Math.min(...way.map(nearest))).toBeLessThan(0.05);
    expect(Math.min(...way.map((p) => nearest(pushed(p))))).toBeGreaterThan(0.11);
  });
  it('is let be 0.6 m and more before the leg, where it ends, and beyond the leg on the other side', () => {
    // It starts out early on purpose: 0.44 m beside the leg it is 8 cm further out already (`lead`).
    for (const p of [new Vector3(-0.08, 0.55, -0.62), swing(1), new Vector3(0.1, 0.2, 0.46)]) expect(pushed(p).distanceTo(p)).toBeLessThan(0.02);
    expect(pushed(swing(0)).distanceTo(swing(0))).toBeLessThan(0.09);
  });
  it('goes out evenly as it comes, not at the last moment', () => {
    const steps = way.slice(1).map((p, i) => pastKnee(hip, knee, ankle, p, 1, new Vector3()).distanceTo(pastKnee(hip, knee, ankle, way[i], 1, new Vector3())));
    // The hand itself goes 0.9 cm a step.
    expect(Math.max(...steps)).toBeLessThan(0.012);
  });
  it('is the same in a mirror, and wherever the leg stands', () => {
    const turn = (v: Vector3) => v.clone().applyAxisAngle(new Vector3(1, 2, 3).normalize(), 1.1).add(new Vector3(4, 5, 6));
    for (const i of [0.2, 0.45, 0.6, 0.9]) {
      const p = swing(i);
      const flip = new Vector3(p.x, p.y, -p.z);
      expect(pastKnee(hip, knee, ankle, flip, -1, new Vector3()).distanceTo(pastKnee(hip, knee, ankle, p, 1, new Vector3()))).toBeLessThan(1e-9);
      expect(pastKnee(turn(hip), turn(knee), turn(ankle), turn(p), 1, new Vector3()).add(turn(p)).distanceTo(turn(pushed(p)))).toBeLessThan(1e-9);
    }
  });
  it('does nothing at a straight leg, and comes in as it bends', () => {
    let was = 0;
    for (let bend = 0; bend <= 0.3; bend += 0.002) {
      const push = pastKnee(hip, new Vector3(bend, 0.22, 0), ankle, new Vector3(bend, 0.22, 0), 1, new Vector3());
      if (bend < PAST_KNEE.bent[0]) expect(push.length()).toBe(0);
      expect(Math.abs(push.length() - was)).toBeLessThan(0.012);
      was = push.length();
    }
    expect(was).toBeGreaterThan(0.11);
  });
});
