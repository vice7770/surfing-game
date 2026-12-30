import { describe, expect, it } from 'vitest';
import { HIGH, HighStance, type HighStep } from './highStance';

const h = 1 / 960, DEG = 180 / Math.PI;
/** On the climb, nothing held, the stick out. */
const CLIMB: HighStep = { rest: 0, asked: 0, held: 0, own: 0, stick: 1, lean: 20 / DEG, knee: 0.3, slope: 30 / DEG, up: 0.2, speed: 7, can: true };

/** A stance of `depth` held for 0.3 s and let go; `at(t)` changes what the legs are told of, t from the letting go. Every step's t, rest and whether the legs are the stance's own. */
const ride = (depth: number, at: (t: number, rest: number) => Partial<HighStep>, time = 2): { t: number; rest: number; live: boolean }[] => {
  const s = new HighStance(), out = [];
  let rest = -depth, own = 0;
  for (let k = -300; k * h < time; k += 1) {
    const t = k * h, held = t < 0 ? -depth : 0, told = { ...CLIMB, rest, asked: held, held, own, ...at(t, rest) }, pace = s.step(h, told);
    own = pace ?? Math.max(-0.4, Math.min(0.4, (Math.min(told.asked, 0) - rest) / 0.1));
    rest += own * h;
    if (t >= 0) out.push({ t, rest, live: s.live });
  }
  return out;
};
const top = (r: { t: number; rest: number }[]): { t: number; rest: number } => r.reduce((a, b) => (b.rest > a.rest ? b : a));

describe('the High stance, the release', () => {
  it('a stance let go on the climb goes past the riding stance to nearly straight legs within 0.45 s, stays there for 0.8 s at most and gives again by itself', () => {
    for (const depth of [0.195, 0.3]) {
      const r = ride(depth, () => ({}));
      expect(top(r).rest).toBeCloseTo(HIGH, 3);
      expect(r.find(p => p.rest > HIGH - 0.001)!.t).toBeLessThan(0.46);
      expect(r.find(p => p.t > 1.65)!.rest).toBeLessThan(0.005);
      expect(r[r.length - 1].live).toBe(false);
      expect(r.every((p, i) => i === 0 || Math.abs(p.rest - r[i - 1].rest) < 2 * h)).toBe(true);
    }
  });

  it('gives as the stick goes over, as the board comes over the top and as the slope is left behind', () => {
    for (const end of [{ stick: -1 }, { up: -0.3 }, { slope: 1 / DEG }]) {
      const r = ride(0.3, t => (t > 0.6 ? end : {}));
      expect(r.find(p => p.t > 0.59)!.rest).toBeCloseTo(HIGH, 3);
      expect(r.find(p => p.t > 0.92)!.rest).toBeLessThan(0.005);
    }
    // Before the riding stance is reached: nothing goes past it.
    expect(top(ride(0.3, t => (t > 0.15 ? { stick: -1 } : {}))).rest).toBeLessThanOrEqual(0.001);
  });

  it('the stick over together with the letting go is no High stance, on the way through the middle neither', () => {
    for (const middle of [0, 0.1, 0.2]) expect(top(ride(0.3, t => ({ stick: t < 0 ? 1 : t < middle ? 0 : -1 }))).rest).toBeLessThanOrEqual(0.001);
  });

  it('from 10 m/s on no push: the legs come up by their own law and go on past the riding stance from there', () => {
    const r = ride(0.3, () => ({ speed: 11 }));
    expect(r.filter(p => p.rest < -0.06).some(p => p.live)).toBe(false);
    expect(top(r).rest).toBeCloseTo(HIGH, 3);
  });

  it('a stance pressed takes over at once', () => {
    const r = ride(0.3, t => (t > 0.3 ? { held: -0.3, asked: -0.3 } : {}), 0.6);
    expect(r.filter(p => p.t > 0.302).every(p => !p.live)).toBe(true);
  });

  it('nothing on the flat run, down the wave, without a stance let go, with a trigger eased off, or while the game has the legs', () => {
    for (const not of [{ slope: 3 / DEG }, { up: -0.97 }, { up: -0.9, stick: 0 }, { can: false }]) expect(ride(0.3, () => not).some(p => p.live)).toBe(false);
    expect(ride(0, () => ({})).some(p => p.live)).toBe(false);
    expect(ride(0.3, t => { const held = -0.3 * Math.max(0, Math.min(1, 1 - t / 0.8)); return { held, asked: held }; }).some(p => p.live)).toBe(false);
  });

  it('waits while the surfer leans deep into the low turn, takes the legs over at the pace they have, and forgets after a second and a half', () => {
    const soon = ride(0.3, t => ({ lean: (t < 0.25 ? 45 : 30) / DEG }));
    expect(soon.filter(p => p.t < 0.24).some(p => p.live)).toBe(false);
    expect(top(soon).rest).toBeCloseTo(HIGH, 3);
    expect(soon.every((p, i) => i === 0 || i === 1 || Math.abs(p.rest - 2 * soon[i - 1].rest + soon[i - 2].rest) / h < 0.4)).toBe(true);
    expect(ride(0.3, t => ({ lean: (t < 1.6 ? 45 : 30) / DEG })).some(p => p.live)).toBe(false);
  });

  it('starts only from what the player lets go: the depth the game holds for them is waited for, its end is no stance let go', () => {
    // Held folded by the game for 0.2 s after the player's letting go.
    const held = ride(0.3, t => (t >= 0 && t < 0.2 ? { asked: -0.3 } : {}));
    expect(held.filter(p => p.t < 0.19).some(p => p.live)).toBe(false);
    expect(top(held).rest).toBeCloseTo(HIGH, 3);
    // Longer than a second and a half: nothing.
    expect(ride(0.3, t => (t >= 0 && t < 1.7 ? { asked: -0.3 } : {})).some(p => p.live)).toBe(false);
  });
});
