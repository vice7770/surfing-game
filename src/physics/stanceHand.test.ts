import { describe, expect, it } from 'vitest';
import { StanceHand } from './stanceHand';

const h = 1 / 960;
/** A stance of `depth` held for 0.3 s, then off evenly over `over` s, told in steps of `picture` s (0: smooth): how soon it counts as let go, s; undefined: never. */
const letGo = (depth: number, over: number, picture: number, to = 0, begin = 0): number | undefined => {
  const hand = new StanceHand();
  for (let k = -288; k * h < over + 0.3; k += 1) {
    const t = k * h, seen = picture > 0 ? Math.floor((t + begin) / picture + 1e-6) * picture - begin + picture : t;
    hand.hear(h, -depth + (depth + to) * Math.max(0, Math.min(1, t < 0 ? 0 : seen / over)));
    if (t < 0) expect(hand.letGo).toBe(false);
    else if (hand.letGo) return t;
  }
  return undefined;
};

describe('the hand on a stance', () => {
  it('a button or a key let go counts from every stance, at 60 and at 30 pictures a second, a trigger eased off over 0.3 s or more never', () => {
    for (const depth of [0.0975, 0.195, 0.3, 0.55]) for (const picture of [0, 1 / 60, 1 / 30]) for (const begin of [0, 0.004, 0.009, 0.013]) {
      expect(letGo(depth, 0.02, picture, 0, begin)).toBeLessThan(0.03);
      expect(letGo(depth, 0.2, picture, 0, begin)).toBeLessThan(0.075);
      for (const over of [0.3, 0.4, 0.6, 1, 1.5]) expect(letGo(depth, over, picture, 0, begin)).toBeUndefined();
    }
  });

  it('from Compress up to Crouch counts too, a stance deepened never, and what was held before is forgotten on request', () => {
    expect(letGo(0.3, 0.05, 1 / 60, -0.195)).toBeLessThan(0.075);
    expect(letGo(0.195, 0.05, 1 / 60, -0.3)).toBeUndefined();
    const hand = new StanceHand();
    hand.hear(h, -0.3);
    hand.hear(h, 0);
    expect(hand.letGo).toBe(true);
    hand.forget();
    expect(hand.letGo).toBe(false);
  });
});
