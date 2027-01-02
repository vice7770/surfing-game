import { expect, it } from 'vitest';
import { lipFinger, lipPuff, THIN_LIP, THIN_LIP_LINES, THIN_LIP_PARS } from './thinLip';

it('tears the lip into fingers of its own lanes, never deeper than 10 cm', () => {
  expect(THIN_LIP.cut).toBeLessThanOrEqual(0.1);
  let long = 0, short = 0, turns = 0, was = 0, slope = 0;
  for (let x = 20; x < 60; x += 0.01) {
    const now = lipFinger(x);
    expect(now).toBeGreaterThanOrEqual(0);
    expect(now).toBeLessThanOrEqual(1);
    if (now > 0.8) long += 1;
    if (now < 0.2) short += 1;
    if (x > 20 && Math.sign(now - was) && Math.sign(now - was) !== slope) { turns += 1; slope = Math.sign(now - was); }
    was = now;
  }
  // Both are there, and a finger every 0.15 to 0.6 m.
  expect(long).toBeGreaterThan(400);
  expect(short).toBeGreaterThan(400);
  expect(80 / turns).toBeGreaterThan(0.15);
  expect(80 / turns).toBeLessThan(0.6);
});

it('draws on the card the fingers the drops come off', () => {
  const program = THIN_LIP_PARS.replaceAll(/float (\w+)\( (?=float)/g, 'function $1( ').replaceAll(/float (\w+)(?= \)|,)/g, '$1').replaceAll('float ', 'let ');
  const card = new Function('smoothstep', 'mix', 'floor', 'mod', `${program}\nreturn lipFingerAt;`)(
    (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); },
    (a: number, b: number, t: number) => a + (b - a) * t, Math.floor, (a: number, b: number) => a - b * Math.floor(a / b));
  for (let x = -130; x < 130; x += 0.37) expect(card(x)).toBeCloseTo(lipFinger(x), 9);
  // No clock in it.
  for (const [, is] of THIN_LIP_LINES) expect(is).not.toMatch(/time/i);
});

it('veils the crest 0.55 to 0.7 of the wave over it, behind it alone, and thin', () => {
  for (const [height, speed] of [[1.5, 5.69], [1.8, 5.89], [2, 6.21]]) {
    let top = 0;
    for (let high = 0; high <= 1; high += 0.1) for (let age = 0; age < 1; age += 0.02) {
      const puff = lipPuff(age, high, height, speed);
      top = Math.max(top, puff.up);
      expect(puff.back).toBeGreaterThanOrEqual(0);
      expect(puff.covers).toBeLessThanOrEqual(0.3);
    }
    expect(top / height).toBeGreaterThan(0.5);
    expect(top / height).toBeLessThan(0.7);
    expect(lipPuff(0, 1, height, speed).covers).toBe(0);
    expect(lipPuff(1, 1, height, speed).covers).toBe(0);
  }
});
