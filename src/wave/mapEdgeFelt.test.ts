import { describe, expect, it } from 'vitest';
import { REFRACTED_SPREADING } from '../game/PhysicalMode';
import { CANYON } from './Bathymetry';
import { SurfZoneSimulation, type SurfZoneConfig } from './SurfZoneSimulation';

/**
 * Round G12 (`?mapEdge=natural`, docs/research/water-look-g12): drawn only. With the switch in the sea's config, the
 * water the rider feels is the same, bit for bit, as without it (P12).
 */
describe('?mapEdge=natural in a Canyon sea', () => {
  const canyon: SurfZoneConfig = {
    spot: 'canyon', seed: 3, significantHeight: 1.4, peakPeriod: 11, directionDegrees: 0, spreading: REFRACTED_SPREADING, tide: 0,
    componentCount: 12, alongShore: CANYON.alongShore, dx: 1, fineSpacing: 1, coarseSpacing: 4, spinUpPeriods: 1,
    canyonBed: 'b', barBreak: 'vb', foamBody: 'band',
  };

  it('leaves everything felt bit for bit as off: the water, the roller table, whitewater, breaking and foam (P12)', () => {
    const off = new SurfZoneSimulation(canyon, 'warm');
    const on = new SurfZoneSimulation({ ...canyon, mapEdge: 'natural' }, 'warm');
    const same = (a: ArrayLike<number>, b: ArrayLike<number>) => {
      let differ = 0;
      for (let i = 0; i < a.length; i += 1) if (!Object.is(a[i], b[i])) differ += 1;
      return differ;
    };
    let checks = 0;
    for (let frame = 1; frame <= 2 * 11 * 30; frame += 1) {
      off.step(1 / 30);
      on.step(1 / 30);
      if (frame % 10 !== 0) continue;
      const feltOff = off as unknown as { whitewater: Float64Array };
      const feltOn = on as unknown as { whitewater: Float64Array };
      expect(same(off.solver.h, on.solver.h) + same(off.solver.qx, on.solver.qx) + same(off.solver.qz, on.solver.qz)).toBe(0);
      expect(same(off.roller!.table, on.roller!.table)).toBe(0);
      expect(same(feltOff.whitewater, feltOn.whitewater) + same(off.breaking.strength, on.breaking.strength)).toBe(0);
      expect(same(off.feltBreaking, on.feltBreaking) + same(off.foam.dense, on.foam.dense)).toBe(0);
      checks += 1;
    }
    expect(checks).toBe(66);
    expect(off.roller!.counts.born).toBeGreaterThan(0);
  }, 900_000);
});
