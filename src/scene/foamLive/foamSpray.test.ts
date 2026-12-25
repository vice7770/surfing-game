import { describe, expect, it } from 'vitest';
import { FOAM_LAWS, lawPace } from '../../wave/foamEngine/foamBirths';
import { FOAM_SPRAY, foamSprayRate } from './foamSpray';

describe('spray comes out of the front\'s own account', () => {
  it.each([[2650, 1.6], [7600, 2], [20000, 3]])('%i W a metre: one part in ten thousand of the water that rolls', (power, depth) => {
    const pace = Math.sqrt(9.81 * 1.3 * depth), slow = lawPace(pace, depth);
    // What the front holds, by the laws, and the water that rolls through it a second.
    const foam = power / (1025 * 9.81 * slow * FOAM_LAWS.slope) / FOAM_LAWS.water;
    const rolls = power / (1025 * slow * slow);
    expect(foamSprayRate(foam, slow, 100, FOAM_LAWS.slope) / rolls).toBeCloseTo(FOAM_LAWS.drops, 6);
  });

  it('has none where there is no foam, before the wave breaks', () => {
    expect(foamSprayRate(0, 6, -0.5, 0.15)).toBe(0);
    expect(foamSprayRate(0, 6, 0, 0.15)).toBe(0);
  });

  it('throws more just after a landing, and never more than the young front allows', () => {
    const at = (since: number) => foamSprayRate(1, 6, since, 0.15);
    expect(at(0) / at(100)).toBeCloseTo(FOAM_SPRAY.young, 6);
    expect(at(0)).toBeGreaterThan(at(3));
    expect(at(3)).toBeGreaterThan(at(100));
  });
});
