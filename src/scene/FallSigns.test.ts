import { describe, expect, it } from 'vitest';
import { FallSigns } from './FallSigns';

const water = (x: number) => 0.2 * Math.sin(x);
const body = (x: number, y: number) => Array.from({ length: 21 }, (_, i) => (i % 3 === 0 ? x : i % 3 === 1 ? y : 0));
const places = (signs: FallSigns) => { const p = signs.mesh.geometry.getAttribute('position').array; return Array.from({ length: signs.count }, (_, k) => [p[k * 3], p[k * 3 + 1], p[k * 3 + 2]]); };

describe('FallSigns (`?fallSigns=on`)', () => {
  it('draws nothing on the board or while the head is out', () => {
    const signs = new FallSigns();
    for (let i = 0; i < 60; i += 1) signs.update(1 / 60, i < 30 ? undefined : body(0, 0.3), water);
    expect(signs.count).toBe(0);
    expect(signs.mesh.geometry.drawRange.count).toBe(0);
  });

  it('marks a body under water by dots that rise from it and lie on the water over it, also when the sea carries it along', () => {
    for (const speed of [0, 3]) {
      const signs = new FallSigns();
      for (let i = 0; i <= 240; i += 1) signs.update(1 / 60, body(speed * i / 60, -0.6), water);
      const at = speed * 4, dots = places(signs), up = dots.filter(([x, y]) => y > water(x)), near = up.filter(([x, , z]) => Math.hypot(x - at, z) < 1.6);
      expect(up.length, `${speed} m/s`).toBeGreaterThan(30);
      if (speed === 0) expect(near.length).toBeGreaterThan(0.95 * up.length);
      else expect(near.length, 'over a carried body').toBeGreaterThan(12);
      for (const [x, y] of dots) expect(y).toBeLessThan(water(x) + 0.05);
      expect(signs.count).toBeLessThan(256);
    }
  });

  it('is gone a few seconds after the body has come up, and holds still with the sea', () => {
    const signs = new FallSigns();
    for (let i = 0; i <= 120; i += 1) signs.update(1 / 60, body(0, -0.6), water);
    const before = places(signs);
    signs.update(0, body(5, -0.6), water);
    expect(places(signs)).toEqual(before);
    for (let i = 0; i <= 300; i += 1) signs.update(1 / 60, undefined, water);
    expect(signs.count).toBe(0);
  });
});
