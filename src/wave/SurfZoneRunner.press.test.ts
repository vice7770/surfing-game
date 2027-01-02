import { describe, expect, it } from 'vitest';
import { SurfZoneRunner } from './SurfZoneRunner';
import type { SurfZoneConfig } from './SurfZoneSimulation';

const config: SurfZoneConfig = {
  spot: 'pool', seed: 3, significantHeight: 1.4, peakPeriod: 9, directionDegrees: 20, spreading: 24, tide: 0,
  componentCount: 12, alongShore: 40, dx: 1, fineSpacing: 1, coarseSpacing: 4, spinUpPeriods: 1,
};

describe('where the feet press, for the pressure map', () => {
  it('is told with `pressure` only, and the ride is the same to the last digit', () => {
    const plain = new SurfZoneRunner(config, { rider: true }), told = new SurfZoneRunner({ ...config, pressure: true }, { rider: true });
    const [a, b] = [plain.createBuffers(), told.createBuffers()];
    let stood = 0;
    for (let i = 0; i < 90; i += 1) {
      const input = { paddle: false, popUp: false, steer: i > 30 ? 0.6 : 0, compress: i > 30 ? 1 : 0, retry: false, ...(i === 0 ? { place: { x: plain.focus.x + 3, z: plain.focus.z - 2, heading: 0.3, speed: 4, phase: 'standing' as const } } : {}) };
      for (const [runner, out] of [[plain, a], [told, b]] as const) { runner.advance(1, input); runner.fill(out); }
      expect(Array.from(b.board), `board ${i}`).toEqual(Array.from(a.board));
      expect(Array.from(b.rider), `surfer ${i}`).toEqual(Array.from(a.rider));
      const { press, ...rest } = told.status().ride!, without = plain.status().ride!;
      expect('press' in without).toBe(false);
      expect(rest).toEqual(without);
      const { attached } = told.session!.rider, { contact } = plain.session!.rider;
      if (!attached) { expect(press).toBeUndefined(); continue; }
      if (told.session!.phase === 'standing') stood += 1;
      expect(press).toEqual({ force: contact.force.toArray(), place: contact.centreOfPressure.toArray(), front: contact.frontShare, load: contact.load });
      // A copy: nothing the page does with it reaches the ride.
      press!.force[1] = press!.place[0] = 1e9;
    }
    expect(stood).toBeGreaterThan(30);
  });
});
