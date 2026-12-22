import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { PADANG_SPREADING, surfZoneConfigFor } from '../../game/PhysicalMode';
import { physicalSettingsFor } from '../../game/SurfConditions';
import { foamEngineConfig, foamEngineSwitch } from '../../scene/water/foamEngine';
import { CANYON } from '../Bathymetry';
import { SurfZoneSimulation, type SurfZoneConfig } from '../SurfZoneSimulation';
import { FOAM_SECTION_STRIDE } from './foamSections';

const canyon: SurfZoneConfig = {
  spot: 'canyon', seed: 3, significantHeight: 1.4, peakPeriod: 11, directionDegrees: 0, spreading: PADANG_SPREADING, tide: 0,
  componentCount: 12, alongShore: CANYON.alongShore, dx: 1, fineSpacing: 1, coarseSpacing: 4, spinUpPeriods: 1,
};

const differ = (a: ArrayLike<number>, b: ArrayLike<number>) => {
  let count = a.length === b.length ? 0 : 1;
  for (let i = 0; i < a.length; i += 1) if (!Object.is(a[i], b[i])) count += 1;
  return count;
};

describe('?foamEngine=on in a Canyon sea', () => {
  it('reads the sea and leaves every number in it as it was, counts its energy once, and logs the same however it is drawn', () => {
    const off = new SurfZoneSimulation(canyon, 'warm');
    const on = new SurfZoneSimulation({ ...canyon, foamEngine: 'on' }, 'warm');
    expect(off.foamEngine).toBeUndefined();
    expect(off.foamSectionCapacity).toBe(0);
    const { sections, power } = on.foamEngine!;
    const drawn = new Float32Array(on.foamSectionCapacity * FOAM_SECTION_STRIDE);
    let input = 0;
    for (let frame = 1; frame <= 2 * 11 * 30; frame += 1) {
      off.step(1 / 30);
      on.step(1 / 30);
      input += power.total() / 30;
      // A page that draws now and then, unevenly.
      if (frame % 7 === 0) on.writeFoamSections(drawn);
      if (frame % 10 !== 0) continue;
      for (const [name, a, b] of [
        ['h', off.solver.h, on.solver.h], ['qx', off.solver.qx, on.solver.qx], ['qz', off.solver.qz, on.solver.qz],
        ['breaking', off.breaking.strength, on.breaking.strength], ['felt', off.feltBreaking, on.feltBreaking],
        ['whitewater', off.whitewaterStrength, on.whitewaterStrength], ['roller', off.roller!.table, on.roller!.table],
        ['air', off.aeration.air, on.aeration.air], ['turbulence', off.aeration.turbulence, on.aeration.turbulence],
        ['foam', off.foam.dense, on.foam.dense], ['lace', off.foam.residual, on.foam.residual], ['dissipation', off.foam.dissipation, on.foam.dissipation],
      ] as const) expect(differ(a, b), `${name} at frame ${frame}`).toBe(0);
    }
    expect(sections.events.some((e) => e.kind === 'impact')).toBe(true);
    expect(sections.taken).toBeGreaterThan(0);
    expect((sections.taken + sections.missed) / input).toBeCloseTo(1, 9);
    expect((sections.stored() + sections.settled) / sections.taken).toBeCloseTo(1, 9);
    // Handed to another player's sea: the crests already broken there show no landing.
    const copy = new SurfZoneSimulation({ ...canyon, foamEngine: 'on' }, 'warm');
    copy.importState(on.exportState());
    copy.step(1 / 30);
    const kinds = copy.foamEngine!.sections.events.map((e) => e.kind);
    expect(kinds.length).toBeGreaterThan(0);
    expect(kinds.every((kind) => kind === 'found')).toBe(true);
  }, 900_000);

  it('travels in the sea\'s config from the address, only at the Canyon with its lip, and a room pins it absent', () => {
    const settings = physicalSettingsFor('canyon', { swell: 'big', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' });
    vi.stubGlobal('location', { search: '' });
    expect(surfZoneConfigFor(settings, 5, false)).not.toHaveProperty('foamEngine');
    for (const search of ['', '?foamEngine', '?foamEngine=off', '?foamengine=on']) expect(foamEngineSwitch(search), search).toBe(false);
    expect(foamEngineConfig('?foamEngine=on')).toEqual({ foamEngine: 'on' });
    vi.stubGlobal('location', { search: '?foamEngine=on' });
    expect(surfZoneConfigFor(settings, 5, false).foamEngine).toBe('on');
    expect(surfZoneConfigFor(settings, 5, false, { foamEngine: undefined }).foamEngine).toBeUndefined();
    vi.unstubAllGlobals();
    expect(readFileSync('src/main.ts', 'utf8')).toContain('foamEngine: undefined');
    expect(new SurfZoneSimulation({ ...canyon, foamEngine: 'on', spillingCurl: false }, 'warm').foamEngine).toBeUndefined();
  });
});
