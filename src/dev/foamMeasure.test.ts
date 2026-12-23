import { describe, expect, it } from 'vitest';
import { bandSpread, measureFoam, withSizesOf } from './foamMeasure';

const flat = { from: 0, to: 16, z: () => 0, water: () => 0 };
/** Pieces 5 cm across laid `every` m, up to `high(x, z)` over the water, out to `toe(x)`. */
function heap(high: (x: number, z: number) => number, toe: (x: number) => number, d = 0.05, every = 0.05): [Float32Array, Float32Array] {
  const place: number[] = [];
  const move: number[] = [];
  for (let x = every / 2; x < 16; x += every) for (let z = 0; z < toe(x); z += every) for (let y = d / 2; y < high(x, z); y += every) { place.push(x, y, z, 1); move.push(0, 0, 0, d); }
  return [Float32Array.from(place), Float32Array.from(move)];
}

describe('a mass of foam in numbers', () => {
  it('finds a wave in a line at its own length, with its own spread', () => {
    const line = Array.from({ length: 160 }, (_, i) => 3 * Math.sin((2 * Math.PI * i * 0.1) / 0.8) + 0.2 * i);
    const [fine, middle, long] = bandSpread(line);
    expect(middle).toBeCloseTo(3 / Math.SQRT2, 1);
    expect(fine).toBeLessThan(0.3);
    expect(long).toBeLessThan(0.6);
  });

  it('calls an even heap even, and a lumpy one lumpy at the length of its lumps', () => {
    const even = measureFoam(...heap(() => 0.3, () => 3), flat);
    expect(Math.max(...even.top, ...even.toe)).toBeLessThan(0.5);
    expect(even.hollows).toBe(0);
    const lumpy = measureFoam(...heap((x) => 0.3 + 0.1 * Math.sin((2 * Math.PI * x) / 2), (x) => 3 + 0.3 * Math.sin((2 * Math.PI * x) / 0.8)), flat);
    expect(lumpy.top[2]).toBeGreaterThan(5);
    expect(lumpy.top[2]).toBeGreaterThan(2 * lumpy.top[1]);
    expect(lumpy.toe[1]).toBeGreaterThan(15);
    expect(lumpy.toe[1]).toBeGreaterThan(2 * lumpy.toe[2]);
  });

  it('finds hollows', () => {
    const holes = measureFoam(...heap((x, z) => (Math.hypot((x % 2) - 1, (z % 2) - 1) < 0.35 ? 0.05 : 0.3), () => 3), flat);
    expect(holes.hollows).toBeGreaterThan(0.02);
    expect(holes.hollows).toBeLessThan(0.15);
  });

  it('gives one mass the sizes of another, the largest to the largest', () => {
    const place = Float32Array.from([0, 0, 0, 1, 1, 0, 0, -1, 2, 0, 0, 1]);
    const move = Float32Array.from([0, 0, 0, 1.2, 0, 0, 0, 0.9, 0, 0, 0, 0.1]);
    const other = { place: Float32Array.from([0, 0, 0, 1, 0, 0, 0, 1]), move: Float32Array.from([0, 0, 0, 0.3, 0, 0, 0, 2.6]) };
    const out = withSizesOf(place, move, other);
    expect(out[3]).toBeCloseTo(1.6, 4);
    expect(out[7]).toBeCloseTo(0.9, 4);
    expect(out[11]).toBeCloseTo(0.3, 4);
  });
});
