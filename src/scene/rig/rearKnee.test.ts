import { describe, expect, it } from 'vitest';
import { Vector3 } from 'three';
import { KNEE, KneeTurn, kneeLift, kneeRoom, turnKnee, within } from './rearKnee';
import { solveTwoBone } from './twoBoneIk';

const [UPPER, LOWER] = [0.42, 0.41];
const UP = new Vector3(0, 1, 0);
const ANKLE = new Vector3(0, 0, 0);
/** The stance's own way: square over the toes (+x), a little to the nose and down. */
const poleOf = (toes = 1) => new Vector3(0.93 * toes, -0.17, 0.33).normalize();

const shin = (hip: Vector3, pole: Vector3) => {
  const [knee, end] = [new Vector3(), new Vector3()];
  solveTwoBone(hip, UPPER, LOWER, ANKLE, pole, knee, end);
  expect(end.distanceTo(ANKLE)).toBeLessThan(1e-9);
  return { up: (Math.asin(knee.y / LOWER) * 180) / Math.PI, knee };
};
const lifted = (hip: Vector3, share: number, toes: 1 | -1 = 1) => turnKnee(hip, ANKLE, poleOf(toes), toes, share * kneeLift(hip, ANKLE, UPPER, LOWER, poleOf(toes), UP, toes));

describe('the rear knee kept off the deck', () => {
  // The rear hip against its foot as our surfer comes round at the top: 41 cm up, ahead and a little over the toes.
  const out = new Vector3(0.04, 0.41, 0.25);

  it('brings a shin that lies on the tail up, the hip and the foot where they were', () => {
    expect(shin(out, poleOf()).up).toBeLessThan(18);
    const { up } = shin(out, lifted(out, 1));
    expect(up).toBeGreaterThan(28);
    expect(up).toBeLessThan(45);
  });

  it('leaves it as it is without a share, and a knee that stands high enough at any', () => {
    expect(lifted(out, 0).toArray()).toEqual(poleOf().toArray());
    const over = new Vector3(0.05, 0.74, 0.1);
    expect(shin(over, poleOf()).up).toBeGreaterThan(KNEE.least + KNEE.band);
    expect(lifted(over, 1).toArray()).toEqual(poleOf().toArray());
  });

  it('comes in evenly with its share', () => {
    let last = shin(out, poleOf()).knee.clone();
    for (let i = 1; i <= 20; i += 1) {
      const { knee } = shin(out, lifted(out, i / 20));
      expect(knee.distanceTo(last)).toBeLessThan(0.03);
      last = knee.clone();
    }
  });

  it('moves the knee without a jump wherever the hips go round the foot, over the toes and ahead of it', () => {
    // The hips a centimetre on at a time. Out by about 2.8 times what they are ahead the knee hangs at its lowest: up from there either way is as short.
    for (const ahead of [0.1, 0.15, 0.2, 0.3]) {
      for (const high of [0.3, 0.38, 0.46]) {
        let last: Vector3 | undefined;
        for (let x = -0.1; x <= 0.55; x += 0.01) {
          const hip = new Vector3(x, high, ahead);
          const { knee } = shin(hip, lifted(hip, 1));
          if (last) expect(knee.distanceTo(last), `hips ${x.toFixed(2)} out, ${ahead} ahead, ${high} up`).toBeLessThan(0.045);
          last = knee.clone();
        }
      }
    }
  });

  it('is the same in a mirror', () => {
    const a = shin(out, lifted(out, 1)).knee;
    const mirrored = new Vector3(-out.x, out.y, out.z);
    const b = shin(mirrored, lifted(mirrored, 1, -1)).knee;
    expect(b.x).toBeCloseTo(-a.x, 9);
    expect(b.y).toBeCloseTo(a.y, 9);
  });

  it('gives no nonsense with the hip straight over the foot, or the leg straight', () => {
    for (const hip of [new Vector3(0, 0.5, 0), new Vector3(1e-7, 0.83, 0), new Vector3(0.6, 0.57, 0)]) expect(lifted(hip, 1).toArray().every(Number.isFinite)).toBe(true);
  });
});

describe('how far the surfer is in a turn, for the rear knee', () => {
  /** Riding straight with a shake, over to 35 degrees in 0.4 s from 1 s on, held, and level again in 0.35 s from 3 s on. */
  const ride = (rate: number, way = 1) => {
    const turn = new KneeTurn();
    turn.reset(0);
    return Array.from({ length: 6 * rate + 1 }, (_, n) => {
      const t = n / rate;
      const over = Math.max(0, Math.min(1, (t - 1) / 0.4)) - Math.max(0, Math.min(1, (t - 3) / 0.35));
      turn.update(t, way * 35 * over + 2 * Math.sin(12 * t));
      return { t, share: turn.share };
    });
  };
  it('is none riding straight, all of it in a turn to either side, and outlasts the board coming back', () => {
    for (const way of [1, -1]) for (const { t, share } of ride(60, way)) {
      if (t < 1) expect(share).toBe(0);
      if (t > 1.5 && t < 3.5) expect(share, `at ${t}`).toBeGreaterThan(0.99);
      if (t > 5) expect(share).toBe(0);
    }
  });
  it('is the same at 60, 30 and 20 pictures a second', () => {
    const fine = ride(120);
    for (const rate of [60, 30, 20]) for (const { t, share } of ride(rate)) expect(Math.abs(share - fine[Math.round(t * 120)].share), `${rate} at ${t}`).toBeLessThan(0.04);
  });
});

describe('how far the hip lets the rear thigh out', () => {
  /** The left side of a pelvis turned `way` degrees from the nose (+z) to the toes (+x: Goofy, the left leg the rear one). */
  const pelvis = (way: number) => new Vector3(Math.cos((way * Math.PI) / 180), 0, -Math.sin((way * Math.PI) / 180));
  const outOf = (hip: Vector3, pole: Vector3, side: Vector3) => (Math.asin(shin(hip, pole).knee.sub(hip).dot(side) / UPPER) * 180) / Math.PI;

  it('stops at the limit, and is no hindrance where the knee never gets there', () => {
    let stopped = 0;
    for (const hip of [new Vector3(0.04, 0.41, 0.25), new Vector3(0.1, 0.36, 0.3), new Vector3(0, 0.5, 0.2)]) for (const way of [30, 60, 90]) {
      const side = pelvis(way);
      const start = outOf(hip, poleOf(), side);
      const room = kneeRoom(hip, ANKLE, UPPER, LOWER, poleOf(), side, 1);
      if (start >= KNEE.out) { expect(room).toBe(0); continue; }
      // On the way there it is never out further.
      for (let by = 0; by < Math.min(room, Math.PI); by += 0.05) expect(outOf(hip, turnKnee(hip, ANKLE, poleOf(), 1, by), side)).toBeLessThan(KNEE.out + 0.01);
      if (room < Math.PI) { stopped += 1; expect(outOf(hip, turnKnee(hip, ANKLE, poleOf(), 1, room), side)).toBeCloseTo(KNEE.out, 3); }
    }
    expect(stopped).toBeGreaterThan(2);
  });
  it('gives way evenly', () => {
    expect(within(0.3, 2)).toBeCloseTo(0.3, 9);
    expect(within(2, 0.3)).toBeCloseTo(0.3, 9);
    for (let wanted = 0; wanted < 1; wanted += 0.01) expect(within(wanted + 0.01, 0.4) - within(wanted, 0.4)).toBeLessThan(0.0101);
    expect(within(0, 0.4)).toBe(0);
    expect(within(0.5, 0)).toBe(0);
  });
});
