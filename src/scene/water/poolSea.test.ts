import { describe, expect, it } from 'vitest';
import { glintEdgeConfig } from './glintEdge';
import { moodHoursConfig } from './moodHours';
import { poolLightConfig, poolLightOf, poolSeaConfig } from './poolSea';

describe('the light on the pool', () => {
  it('gives a wave without a tube the mood alone, where both words ask for it', () => {
    expect(poolLightConfig(false, '?poolSea=new&waterMood=bold&limbLight=once')).toEqual({ waterMood: 'bold', limbLight: 'once' });
    expect(poolLightConfig(false, '?poolSea=light&waterMood=bold')).toEqual({ waterMood: 'bold' });
    for (const search of ['', '?poolSea=new', '?waterMood=bold', '?poolSea=foam&waterMood=bold']) expect(poolLightConfig(false, search)).toEqual({});
  });

  it('gives the tube what its own word says, as before', () => {
    for (const search of ['', '?poolSea=new&waterMood=bold&limbLight=once', '?poolSea=foam', '?waterMood=bold']) expect(poolLightConfig(true, search)).toEqual(poolSeaConfig(search));
  });

  it('has the hours and the soft glitter wherever it has the light', () => {
    for (const tube of [true, false]) {
      expect(moodHoursConfig(poolLightConfig(tube, '?poolSea=new&waterMood=bold'), '?moodHours=on')).toEqual({ moodHours: 'on' });
      expect(glintEdgeConfig(poolLightConfig(tube, '?poolSea=new&waterMood=bold'), '?glintEdge=soft')).toEqual({ glintEdge: 'soft' });
      expect(moodHoursConfig(poolLightConfig(tube, '?waterMood=bold'), '?moodHours=on')).toEqual({});
    }
  });

  it('takes the pool\'s own numbers on every wave of the pool that has the mood, and on no other', () => {
    expect(poolLightOf({ spot: 'pool', ...poolLightConfig(false, '?poolSea=new&waterMood=bold') })).toBe(true);
    expect(poolLightOf({ spot: 'pool', ...poolSeaConfig('?poolSea=light') })).toBe(true);
    expect(poolLightOf({ spot: 'pool' })).toBe(false);
    expect(poolLightOf({ spot: 'pool', ...poolSeaConfig('?poolSea=foam') })).toBe(false);
    expect(poolLightOf({ spot: 'canyon', waterMood: 'bold' })).toBe(false);
  });
});
