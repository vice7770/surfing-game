import { expect, it } from 'vitest';
import { barLayout } from './CanyonBar';

it('keeps the waterfront and an aisle to the counter open at each Canyon tide', () => {
  for (const z of [-4.5, 5.5, 15.5]) {
    const bar = barLayout({ spawn: { x: 75, z }, heightAt: (_, z) => 0.06 * z, canWalk: () => true });
    expect(bar.blocked(75, z)).toBe(false);
    expect(bar.blocked(bar.x, bar.z)).toBe(true);
    expect(bar.blocked(bar.x - 3.9, bar.z - 4.9)).toBe(true);
    expect(bar.blocked(bar.x, bar.z - 5)).toBe(true);
    for (let x = 75; x < bar.x - 2.9; x += 0.1) expect(bar.blocked(x, bar.z)).toBe(false);
    for (let x = 65; x <= 105; x++) expect(bar.blocked(x, 11)).toBe(false);
  }
});
