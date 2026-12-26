import { describe, expect, it } from 'vitest';
import { foamGrainSwitch } from './foamEngine';

describe('foamGrain', () => {
  it('is today\'s without a number between 1 and 2', () => {
    expect(['?foamGrain=1.3', '?foamGrain=2', '?foamGrain=0.5', '?foamGrain=9', '?foamGrain=coarse', ''].map((search) => foamGrainSwitch(search))).toEqual([1.3, 2, 1, 1, 1, 1]);
  });
});
