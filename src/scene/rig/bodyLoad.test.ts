import { describe, expect, it } from 'vitest';
import { BODY_MASS, FOOT, GRAVITY, LoadFilter, PLACES, STRENGTH, alongFoot, bodyCentre, bodyLoads, hipStrength, kneeStrength, settledForce, smoothed, soleAt, type Place, type V } from './bodyLoad';

const UP: V = [0, 1, 0], STILL = new Float64Array(PLACES.length * 3), WEIGHT = BODY_MASS * GRAVITY;
type Pose = Partial<Record<Place, V>>;
/** Standing side-on: the nose +z, the toes -x, the left foot in front, the legs straight and the arms hanging. */
function pose(change: Pose = {}): Float64Array {
  const rest: Record<Place, V> = {
    hips: [0, 0.9, 0], neck: [0, 1.42, 0], head: [0, 1.52, 0], 'shoulder left': [0, 1.38, 0.17], 'shoulder right': [0, 1.38, -0.17], 'elbow left': [0, 1.1, 0.17], 'elbow right': [0, 1.1, -0.17],
    'hand left': [0, 0.84, 0.17], 'hand right': [0, 0.84, -0.17], 'knuckle left': [0, 0.76, 0.17], 'knuckle right': [0, 0.76, -0.17],
    'hip left': [0, 0.86, 0.09], 'hip right': [0, 0.86, -0.09], 'knee left': [0, 0.47, 0.09], 'knee right': [0, 0.47, -0.09], 'ankle left': [0, FOOT.drop, 0.09], 'ankle right': [0, FOOT.drop, -0.09], 'toe left': [-0.13, 0.02, 0.09], 'toe right': [-0.13, 0.02, -0.09],
  };
  return Float64Array.from(PLACES.flatMap((k) => [...(change[k] ?? rest[k])]));
}
/** Where on the sole a plumb line from the body's centre comes down. */
const under = (p: Float64Array) => alongFoot(p, 0, UP, [1, 0, 0], bodyCentre(p)[0], [0, 0, 0]).along;
const stand = (p: Float64Array, front = 0.5, along = under(p)) => bodyLoads(p, STILL, { force: [0, WEIGHT, 0], front, along: [along, along] }, UP, 0);
/** In a deep crouch, both legs alike: the knees 0.3 m ahead of the ankles, the trunk over the feet. */
const crouch = () => {
  const k: Pose = {};
  for (const [s, z] of [['left', 0.09], ['right', -0.09]] as const) { k[`knee ${s}`] = [-0.25, 0.44, z]; k[`hip ${s}`] = [0.14, 0.5, z]; k[`shoulder ${s}`] = [-0.12, 0.95, z * 1.9]; k[`elbow ${s}`] = [-0.12, 0.67, z * 1.9]; k[`hand ${s}`] = [-0.12, 0.41, z * 1.9]; k[`knuckle ${s}`] = [-0.12, 0.33, z * 1.9]; }
  return pose({ ...k, hips: [0.14, 0.54, 0], neck: [-0.13, 0.98, 0], head: [-0.17, 1.07, 0] });
};

describe('the loads of a standing body', () => {
  it('carries one body weight on the two feet together, split as the feet say', () => {
    const l = stand(pose(), 0.7);
    expect(l.feet[0] + l.feet[1]).toBeCloseTo(1, 6);
    expect(l.feet[0]).toBeCloseTo(0.7, 6);
    expect(l.load).toBeCloseTo(1, 6);
  });

  it('asks next to nothing of straight legs, and the two ways to the lower back meet', () => {
    const l = stand(pose());
    for (const k of ['knee left', 'knee right', 'hip left', 'hip right', 'back'] as const) expect(l.moment[k], k).toBeLessThan(8);
    expect(l.gap).toBeLessThan(3);
    expect(stand(crouch()).gap).toBeLessThan(3);
  });

  it('gives a bent knee the turning force of a hand calculation', () => {
    const p = crouch(), along = under(p), l = stand(p);
    // Half the weight pushes up where the sole presses, and the shin's and the foot's own weight pull down at their middles.
    const press = -(along * FOOT.length - FOOT.heel), knee = -0.25, shank = knee + 0.4395 * (0 - knee), foot = -0.065;
    const by = (WEIGHT / 2) * (press - knee) - 0.0433 * WEIGHT * (shank - knee) - 0.0137 * WEIGHT * (foot - knee);
    expect(l.moment['knee left']).toBeCloseTo(by, 3);
    expect(l.way['knee left']).toBe('straightens');
    expect(l.moment['knee left']).toBeCloseTo(l.moment['knee right'], 6);
    expect(l.way.back).toBe('holds the trunk up');
  });

  it('gives a level arm the turning force of a hand calculation', () => {
    const p = pose({ 'elbow left': [0, 1.38, 0.45], 'hand left': [0, 1.38, 0.72], 'knuckle left': [0, 1.38, 0.8] });
    const by = WEIGHT * (0.0271 * 0.5772 * 0.28 + 0.0162 * (0.28 + 0.4574 * 0.27) + 0.0061 * (0.55 + 0.79 * 0.08));
    const l = stand(p);
    expect(l.moment['shoulder left']).toBeCloseTo(by, 6);
    expect(l.share['shoulder left']).toBeCloseTo(by / STRENGTH.shoulder, 6);
    expect(l.moment['shoulder right']).toBeLessThan(1e-6);
  });

  it('works the sole that presses with its toes, and the other way with its heel', () => {
    const toes = stand(pose(), 0.5, 0.9), heel = stand(pose(), 0.5, 0.02);
    expect(toes.way['ankle left']).toBe('presses the toes down');
    expect(toes.moment['ankle left']).toBeCloseTo((WEIGHT / 2) * (0.9 * FOOT.length - FOOT.heel) - 0.0137 * WEIGHT * 0.065, 6);
    expect(heel.way['ankle left']).toBe('lifts the toes');
  });

  it('lays the sole from 5.5 cm behind the ankle to 25 cm ahead of there, 8.5 cm under it', () => {
    const p = pose(), heel = soleAt(p, 0, UP, 0), toes = soleAt(p, 0, UP, 1);
    expect(heel.place[0]).toBeCloseTo(0.055, 9);
    expect(toes.place[0]).toBeCloseTo(0.055 - 0.25, 9);
    expect(heel.place[1]).toBeCloseTo(0, 9);
  });

  it('measures the back that holds a folded trunk up by the back muscles, and one that leans back by the belly', () => {
    const l = stand(crouch());
    expect(l.share.back).toBeCloseTo(l.moment.back / STRENGTH.backUp, 2);
    const over = (x: number): Pose => ({ neck: [x, 1.35, 0], head: [x * 1.2, 1.44, 0], 'shoulder left': [x, 1.31, 0.17], 'shoulder right': [x, 1.31, -0.17], 'elbow left': [x, 1.03, 0.17], 'elbow right': [x, 1.03, -0.17], 'hand left': [x, 0.77, 0.17], 'hand right': [x, 0.77, -0.17], 'knuckle left': [x, 0.69, 0.17], 'knuckle right': [x, 0.69, -0.17] });
    const back = stand(pose(over(0.25)));
    expect(back.way.back).toBe('pulls the trunk down');
    expect(back.share.back).toBeCloseTo(back.moment.back / STRENGTH.backDown, 2);
  });

  it('works the leg harder that carries more', () => {
    const l = stand(crouch(), 0.8);
    expect(l.moment['knee left']).toBeGreaterThan(2.5 * l.moment['knee right']);
  });

  it('counts the movement: a trunk thrown upward asks for more of the back than a still one', () => {
    const p = crouch(), a = new Float64Array(STILL), still = stand(p);
    for (const k of ['hips', 'neck', 'head', 'shoulder left', 'shoulder right'] as const) a[PLACES.indexOf(k) * 3 + 1] = 5;
    const l = bodyLoads(p, a, { force: [0, WEIGHT, 0], front: 0.5, along: [0.5, 0.5] }, UP, 0);
    expect(l.moment.back).toBeGreaterThan(1.3 * still.moment.back);
  });
});

describe('wide feet', () => {
  const wide = () => pose({ 'ankle left': [0, FOOT.drop, 0.32], 'toe left': [-0.13, 0.02, 0.32], 'ankle right': [0, FOOT.drop, -0.32], 'toe right': [-0.13, 0.02, -0.32], 'knee left': [0, 0.47, 0.22], 'knee right': [0, 0.47, -0.22] });
  it('push apart no harder than they hold, and that spares the hips', () => {
    const l = stand(wide());
    expect(Math.abs(l.squeeze)).toBeGreaterThan(20);
    expect(Math.abs(l.squeeze)).toBeLessThanOrEqual(0.6 * 0.5 * WEIGHT + 1e-6);
    // Without a squeeze the hip would carry half the weight times the foot's way out.
    expect(l.moment['hip left']).toBeLessThan(0.6 * 0.5 * WEIGHT * 0.23);
  });
});

describe('the stance turned over', () => {
  it('swaps left and right', () => {
    const p = crouch(); p[PLACES.indexOf('hand left') * 3 + 2] += 0.3;
    const other = new Float64Array(p.length);
    PLACES.forEach((k, i) => { const j = PLACES.indexOf((k.includes('left') ? k.replace('left', 'right') : k.replace('right', 'left')) as Place); other[j * 3] = p[i * 3]; other[j * 3 + 1] = p[i * 3 + 1]; other[j * 3 + 2] = -p[i * 3 + 2]; });
    const press = { force: [0, WEIGHT, 30] as V, front: 0.7, along: [0.4, 0.6] as const };
    const a = bodyLoads(p, STILL, press, UP, 0), b = bodyLoads(other, STILL, { ...press, force: [0, WEIGHT, -30] }, UP, 1);
    for (const [l, r] of [['knee left', 'knee right'], ['hip right', 'hip left'], ['ankle left', 'ankle right'], ['shoulder left', 'shoulder right'], ['back', 'back']] as const) expect(b.moment[r], l).toBeCloseTo(a.moment[l], 6);
    expect(b.feet).toEqual(a.feet);
  });
});

describe('strength by angle', () => {
  it('is most in the middle of the way and never gone', () => {
    expect(kneeStrength(1.133, true)).toBe(STRENGTH.kneeOut);
    expect(kneeStrength(0.1, true)).toBeLessThan(0.4 * STRENGTH.kneeOut);
    expect(kneeStrength(3.5, true)).toBeCloseTo(0.3 * STRENGTH.kneeOut, 6);
    // A hip folded past a right angle straightens as hard as at one.
    expect(hipStrength(2.2, true)).toBe(hipStrength(Math.PI / 2, true));
    expect(hipStrength(2.2, true)).toBeCloseTo(0.82 * STRENGTH.hipBack, 0);
  });
});

describe('the smoothing', () => {
  it('leaves a steady way alone and reads a throw as its pull', () => {
    const dt = 1 / 60, rows = Array.from({ length: 60 }, (_, i) => [3 * i * dt, 0.5 * 8 * (i * dt) ** 2]), s = smoothed(rows, dt);
    expect(s.at[20][0]).toBeCloseTo(rows[20][0], 9);
    expect(s.bend[30][0]).toBeCloseTo(0, 6);
    expect(s.bend[30][1]).toBeCloseTo(8, 6);
  });

  it('keeps a slow swing and calms a fast tremble, as a bell of 0.05 s does', () => {
    const dt = 1 / 240, kept = (beat: number) => Math.max(...smoothed(Array.from({ length: 480 }, (_, i) => [Math.sin(2 * Math.PI * beat * i * dt)]), dt).at.slice(160, 320).map((r) => r[0]));
    expect(kept(1)).toBeCloseTo(0.952, 2);
    expect(kept(6)).toBeCloseTo(0.169, 2);
  });

  it('live: a steady way comes a fifteenth of a second late', () => {
    const f = new LoadFilter(1); let t = 0;
    for (; t < 1.5; t += 1 / 60) f.step([3 * t], 1 / 60);
    expect(3 * (t - 1 / 60) - f.at[0]).toBeCloseTo(3 / 15, 6);
  });

  it('live: comes late by the same time for every number, at any picture rate', () => {
    for (const dt of [1 / 120, 1 / 60, 1 / 30]) {
      const f = new LoadFilter(2); let t = 0;
      for (; t < 1.5; t += dt) f.step([3 * t, 0.5 * 8 * t * t], dt);
      expect(f.bend[0]).toBeCloseTo(0, 3);
      expect(f.bend[1], `${dt}`).toBeGreaterThan(7);
      expect(f.bend[1], `${dt}`).toBeLessThan(9);
    }
  });
});

describe('the push under the drawn body', () => {
  it('leaves a push alone that the body stands on, and turns one that would throw it over, size and place kept', () => {
    const p = crouch(), along = under(p), press = { force: [0, WEIGHT, 0] as V, front: 0.5, along: [along, along] as const };
    expect(settledForce(p, STILL, press, UP, 0).turned).toBeLessThan(0.01);
    const off = { ...press, along: [along + 0.3, along + 0.3] as const }, s = settledForce(p, STILL, off, UP, 0);
    expect(Math.hypot(...s.force)).toBeCloseTo(WEIGHT, 6);
    expect(s.turned).toBeGreaterThan(0.1);
    // Falling as that push lets it, the body needs nothing at the lower back that the legs don't bring.
    const gravity = s.force.map((x) => -x / BODY_MASS) as [number, number, number];
    expect(bodyLoads(p, STILL, { ...off, force: s.force }, UP, 0, gravity).gap).toBeLessThan(3);
    expect(bodyLoads(p, STILL, off, UP, 0).gap).toBeGreaterThan(30);
  });
});
