import { describe, expect, it } from 'vitest';
import { poolLightOf, poolSeaConfig, poolWaveLight } from './poolSea';

describe('the light on the pool', () => {
  it('gives a wave without a tube the mood alone, where both words ask for it', () => {
    expect(poolWaveLight('?poolSea=new&waterMood=bold&limbLight=once')).toEqual({ waterMood: 'bold', limbLight: 'once' });
    expect(poolWaveLight('?poolSea=light&waterMood=bold')).toEqual({ waterMood: 'bold' });
    for (const search of ['', '?poolSea=new', '?waterMood=bold', '?poolSea=foam&waterMood=bold']) expect(poolWaveLight(search)).toEqual({});
  });

  it('takes the pool\'s own numbers on every wave of the pool that has the mood, and on no other', () => {
    expect(poolLightOf({ spot: 'pool', ...poolWaveLight('?poolSea=new&waterMood=bold') })).toBe(true);
    expect(poolLightOf({ spot: 'pool', ...poolSeaConfig('?poolSea=light') })).toBe(true);
    expect(poolLightOf({ spot: 'pool' })).toBe(false);
    expect(poolLightOf({ spot: 'pool', ...poolSeaConfig('?poolSea=foam') })).toBe(false);
    expect(poolLightOf({ spot: 'canyon', waterMood: 'bold' })).toBe(false);
  });
});
