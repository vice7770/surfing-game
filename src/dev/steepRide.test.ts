import { describe, expect, it, vi } from 'vitest';
import { surfZoneConfigFor } from '../game/PhysicalMode';
import { physicalSettingsFor } from '../game/SurfConditions';
import { steepRide } from './steepRide';

describe('local steep-face comparison', () => {
  it('only takes a valid solo sea number on a direct player start', () => {
    for (const search of ['', '?physical', '?steepRide=4', '?physical&demo&steepRide=4',
      ...['', '0', '-1', '4.5', '4e2', '10000'].map(seed => '?physical&steepRide=' + seed)]) {
      expect(steepRide(search), search).toBeUndefined();
    }
    expect(steepRide('?physical&steepRide=9999')?.seed).toBe(9999);
  });

  it('uses the same sea with either current and keeps the ordinary lineup', () => {
    const start = '?physical&steepRide=4&canyonWaves=true&canyonLine=straight&canyonHold=on&canyonPocket=on&foamLayer=steady';
    function config(search: string) {
      vi.stubGlobal('location', { search });
      const { spot, conditions, seed } = steepRide()!;
      expect({ spot, conditions, seed }).toEqual({
        spot: 'canyon', conditions: { swell: 'big', tide: 'mid', wind: 'calm', time: 'midday' }, seed: 4,
      });
      return surfZoneConfigFor(physicalSettingsFor(spot, conditions, { stage: 2, compute: 'cpu' }), seed, true);
    }
    try {
      const original = config(start);
      expect(original.canyonPocket).toBe('on');
      expect(original.flowW).toBeUndefined();
      expect(config(start + '&flowW=pocket')).toEqual({ ...original, flowW: 'pocket' });
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
