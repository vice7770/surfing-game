import { describe, expect, it } from 'vitest';
import { STEEP_AHEAD, STEEP_BACK, emptyLane, steepForward, steepPlace, steepTop, type SteepLane, type SteepPoint } from '../../wave/steepMap';
import { HALVINGS, STRIP, steepOwnPars, steepPars, stripVertexPars } from './steepGlsl';

/** `steepOwnOf` as the card has it, its own text read as JavaScript. What goes in is in the card's single precision; what the text works out is not. */
const text = steepOwnPars.slice(steepOwnPars.indexOf('float steepOwnOf('), steepOwnPars.indexOf('/** `SteepStack.own`'));
const body = text.slice(text.indexOf('{') + 1, text.lastIndexOf('}'))
  .replace(/\bint i = 0/g, 'let i = 0').replace(/\b(?:float|bool) (?=\w+ =)/g, 'let ')
  .replace(/\b(sqrt|cos|sin|asin|pow|log|exp|max|min)\(/g, 'Math.$1(');
const card = new Function('a', 'b', 'z', 'steepTop', 'clamp', 'mix', 'steepReaches', body) as (...given: unknown[]) => number;
const clamp = (x: number, low: number, high: number) => Math.min(high, Math.max(low, x));
const mix = (x: number, y: number, t: number) => x * (1 - t) + y * t;
interface V { x: number; y: number; z: number; w: number }
const reaches = (a: V, b: V, u: number) => b.z > 0 && u > -STEEP_BACK && u < a.y + STEEP_AHEAD;
const single = Math.fround;
function own(lane: SteepLane, z: number): number {
  const a = { x: single(lane.zc), y: single(lane.L), z: single(lane.m), w: single(lane.top) }, b = { x: single(lane.low), y: single(lane.d), z: single(lane.g), w: single(lane.c) };
  return card(a, b, single(z), { x: (steepTop.low * Math.PI) / 180, y: (steepTop.high * Math.PI) / 180 }, clamp, mix, reaches) - lane.zc;
}

const point: SteepPoint = { z: 0, q: 0, w: 0 };
const placeOf = (lane: SteepLane, u: number) => steepPlace(lane, u, point).z;
/** The same by halving: `times` of them and a straight line between the last two, as the card asked before; fifty are the true place. */
function halved(lane: SteepLane, z: number, times: number): number {
  let near = -STEEP_BACK, far = lane.L + STEEP_AHEAD, nearAt = lane.zc + near, farAt = lane.zc + far;
  for (let i = 0; i < times; i += 1) { const half = 0.5 * (near + far), at = placeOf(lane, half); if (at < z) { near = half; nearAt = at; } else { far = half; farAt = at; } }
  return near + (far - near) * clamp((z - nearAt) / Math.max(1e-9, farAt - nearAt), 0, 1);
}
/** The height the picture gives the water of the lane's own place `u`, m, on a sea that is flat at a third of the wall. */
function heightOf(lane: SteepLane, u: number): number {
  const { q, w } = steepPlace(lane, u, point);
  return w * (lane.low + (lane.top - lane.low) * q) + (1 - w) * (lane.low + (lane.top - lane.low) / 3);
}

interface Miss { place: number; height: number }
/** How far the two ways miss the true place and its height at most on this lane, mm, at `n` places over all it moves. */
function misses(lane: SteepLane, n = 120): { now: Miss; before: Miss } {
  const now = { place: 0, height: 0 }, before = { place: 0, height: 0 };
  for (let i = 0; i < n; i += 1) {
    const z = placeOf(lane, -STEEP_BACK + 1e-3 + ((i + 0.5) / n) * (lane.L + STEEP_AHEAD + STEEP_BACK - 2e-3)), truth = halved(lane, z, 50), high = heightOf(lane, truth);
    for (const [u, most] of [[own(lane, z), now], [halved(lane, z, HALVINGS), before]] as const) {
      most.place = Math.max(most.place, 1e3 * Math.abs(u - truth));
      most.height = Math.max(most.height, 1e3 * Math.abs(heightOf(lane, u) - high));
    }
  }
  return { now, before };
}
const lane = (L: number, middle: number, H: number, g: number, d?: number): SteepLane => {
  const made = { ...emptyLane(), zc: -80, L, m: middle * L, top: H - 0.3, low: -0.3, g, c: 6 };
  return { ...made, d: d ?? steepForward(made, 1) };
};

describe('the sea\'s own place on the steep face, on the card', () => {
  it('is a text this test reads whole', () => {
    expect(steepPars).toContain('vec3 steepPlace( vec4 a, vec4 b, float u )');
    expect(text.split('steepOwnOf(').length).toBe(2);
    // Every loop ends at a number.
    for (const [, end] of text.matchAll(/for \( int i = 0; i < ([^;]+);/g)) expect(end).toBe('3');
  });

  it('is nearer than ten halvings, in place and in height, on walls of a ride', () => {
    // A lane of each wave that showed a wall in four moments of a ride (`docs/research/m1-30fps-2026-12-25/wall-search/lanes.json`): L, half-way, height, step, share.
    const ridden = [
      [5.841, 2.783, 1.342, 2.023, 0.835], [6.626, 2.94, 1.395, 2.387, 0.991], [5.443, 2.681, 0.882, 2.021, 0.767],
      [7.125, 3.561, 0.981, 3.065, 0.994], [5.967, 2.996, 1.455, 2.187, 0.832], [4.318, 2.418, 1.135, 1.799, 1.0],
      [4.629, 2.247, 0.875, 1.575, 0.722], [4.655, 2.31, 0.938, 1.797, 0.937], [4.702, 2.389, 0.953, 1.813, 0.887],
      [4.617, 2.396, 1.078, 1.84, 1.0], [9.496, 3.776, 1.032, 2.008, 0.344], [9.342, 3.375, 1.099, 2.351, 0.553],
      [4.638, 2.426, 1.194, 1.721, 0.9], [4.719, 2.451, 1.3, 1.821, 0.999],
    ];
    for (const [L, m, H, d, g] of ridden) {
      const { now, before } = misses(lane(L, m / L, H, g, d), 400);
      expect(now.place, `L ${L}, g ${g}`).toBeLessThan(0.1);
      expect(now.height, `L ${L}, g ${g}`).toBeLessThan(0.1);
      expect(now.place).toBeLessThan(before.place);
      expect(now.height).toBeLessThanOrEqual(before.height + 0.01);
    }
  });

  it('is there for every length, half-way place, height and share a sea can have', () => {
    for (const L of [2.5, 3.2, 5, 9, 16]) for (const middle of [0.22, 0.4, 0.55, 0.72]) for (const H of [0.06, 0.3, 0.9, 1.5, 2.2, 3.5]) for (const g of [1e-5, 1e-3, 0.1, 0.35, 0.6, 0.8, 0.93, 0.999, 1]) {
      const { now } = misses(lane(L, middle, H, g), 60), of = `L ${L}, half-way ${middle}, H ${H}, g ${g}`;
      // On a wall of a few centimetres the water of some millimetres stands at one place: there only the height tells.
      expect(now.place, of).toBeLessThan(H < 0.2 ? 5 : 1);
      expect(now.height, of).toBeLessThan(0.1);
    }
  });

  it('holds without a step forward, and on a face shorter than two lanes are apart', () => {
    for (const made of [lane(5, 0.45, 1.4, 1, 0), lane(9, 0.35, 0.8, 0.5, 0), lane(1.5, 0.47, 0.6, 0.7), lane(1.5, 0.47, 0.6, 1, 0)]) {
      const { now } = misses(made, 300);
      expect(now.place, `L ${made.L}, g ${made.g}`).toBeLessThan(0.3);
      expect(now.height, `L ${made.L}, g ${made.g}`).toBeLessThan(0.1);
    }
  });

  it('leaves the water where it is without a wall, and past both of its ends', () => {
    for (const [H, g] of [[1.5, 0], [0.04, 1], [0, 1], [-0.2, 1]]) for (const z of [-85, -80, -77.5, -70]) expect(own(lane(5, 0.45, H, g, 0.4), z) - 80, `H ${H}, g ${g}`).toBeCloseTo(z, 4);
    for (const z of [-80 - STEEP_BACK, -120, -80 + 5 + STEEP_AHEAD, -20]) expect(own(lane(5, 0.45, 1.5, 1), z) - 80).toBeCloseTo(z, 4);
  });
});

describe('the rim of the strip over the sea\'s grid', () => {
  // `steepCross`, its own text read as JavaScript.
  const text = /float steepCross\( float far, float lens \) \{([^}]*)\}/.exec(stripVertexPars)?.[1].replace('min(', 'Math.min(') ?? 'return 0.01;';
  const cross = new Function('far', 'lens', text) as (far: number, lens: number) => number;
  const step = (far: number, fov: number, height: number) => {
    const lens = 1 / Math.tan((fov * Math.PI) / 360);
    return (cross(far, lens) * lens * height) / (2 * far);
  };

  it('is no step one could see: under a pixel of a 4K picture, near by and far off, through a long lens and a wide one', () => {
    for (const far of [1, 3, 6, 12, 40, 200]) for (const fov of [20, 33, 55, 75]) expect(step(far, fov, 2160)).toBeLessThan(0.6);
  });

  it('still crosses the grid, by a centimetre at the most', () => {
    for (const far of [0.5, 6, 40, 200]) expect(cross(far, 1.9)).toBeGreaterThan(0);
    expect(cross(200, 1.9)).toBe(STRIP.cross);
  });

  it('asks for nothing that a program of pixels lacks: the light\'s map reads this text too', () => {
    expect(stripVertexPars).not.toMatch(/projectionMatrix|modelMatrix|position\./);
  });
});
