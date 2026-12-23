import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { surfZoneConfigFor } from '../../game/PhysicalMode';
import { physicalSettingsFor } from '../../game/SurfConditions';
import { causticLookupPars, withCausticSun } from '../CausticMap';
import { SPOT_OPTICS, waterBodyFragment, waterOpticsPars } from '../waterOptics';
import { withBedDetail } from './bedDetail';
import { BED_FADE_DEPTHS, applyBedFade, applyBedFadeConfig, bedFadeConfig, bedFadeMode, bedFadeProgramKey, bedFadeSwitch, bedFadeUniforms, bedFaded, setBedFade, withBedFade } from './bedFade';
import { withRockBed } from './rockBed';

/** A Rich-like program: the optics, the caustics' lookup and the body block, the rock floor, then the look switches. */
function program(switches: { bedDetail?: boolean; causticSun?: boolean }): string {
  const shader = {
    vertexShader: 'void main() {\nvWaterDepth = max( 0.0, h - waterBedAt( xz ) );\n}',
    fragmentShader: `#include <common>\n${waterOpticsPars}\n${causticLookupPars}\nvoid main() {\n  float waterViewCos = dot( waterN, waterV );\n${waterBodyFragment(false, true)}\n}`,
  };
  withRockBed(shader, { surface: 'h', xz: 'xz' });
  let fragment = shader.fragmentShader;
  if (switches.bedDetail) fragment = withBedDetail(fragment, true);
  if (switches.causticSun) fragment = withCausticSun(fragment);
  return fragment;
}

describe('bedFade (round G8): the Canyon bed out of sight with depth', () => {
  it('reads on and flat from the address; anything else is off', () => {
    expect(bedFadeSwitch('?bedFade=on')).toBe('on');
    expect(bedFadeSwitch('?bedFade=FLAT')).toBe('flat');
    expect(bedFadeSwitch('?bedFade=yes')).toBe('off');
    expect(bedFadeSwitch('')).toBe('off');
    expect(bedFadeProgramKey('off')).toBe('');
    expect(bedFadeProgramKey('on')).toBe('-bed-fade-on');
  });

  it('fades on the Canyon alone', () => {
    applyBedFade(SPOT_OPTICS.canyon);
    expect(bedFadeUniforms.waterBedFade.value.toArray()).toEqual([...(BED_FADE_DEPTHS.canyon ?? [])]);
    for (const spot of ['beach', 'point', 'reef', 'padang', 'pool'] as const) {
      applyBedFade(SPOT_OPTICS[spot]);
      expect(bedFadeUniforms.waterBedFade.value.x, spot).toBeGreaterThan(1000);
    }
  });

  it('is whole at the edge and gone past about a metre', () => {
    const depths = BED_FADE_DEPTHS.canyon!;
    expect(bedFaded(0, depths)).toBe(0);
    expect(bedFaded(depths[0], depths)).toBe(0);
    expect(bedFaded(depths[1], depths)).toBe(1);
    expect(bedFaded(5, depths)).toBe(1);
    expect(depths[1]).toBeLessThanOrEqual(1.5);
  });

  it('leaves the program as it is when off', () => {
    const fragment = program({ bedDetail: true, causticSun: true });
    expect(withBedFade(fragment, 'off')).toBe(fragment);
  });

  for (const switches of [{}, { bedDetail: true }, { causticSun: true }, { bedDetail: true, causticSun: true }]) {
    const label = JSON.stringify(switches);
    it(`on: scales every return from the bed, the per-channel copy included (${label})`, () => {
      const fragment = program(switches);
      const reaches = fragment.split('exp( -waterDiffuseAttenuation * path )').length - 1;
      const out = withBedFade(fragment, 'on');
      expect(out).toContain('uniform vec2 waterBedFade;');
      expect(out.split('( exp( -waterDiffuseAttenuation * path ) * ( 1.0 - waterBedFaded( depth ) ) )')).toHaveLength(reaches + 1);
      expect(reaches).toBe(switches.causticSun ? 3 : 2);
    });

    it(`flat: the bed's light goes to flat water's in each overload (${label})`, () => {
      const out = withBedFade(program(switches), 'flat');
      expect(out).toContain('float bedLight = mix( bedLightSeen, 1.0, waterBedFaded( depth ) );');
      if (switches.causticSun) expect(out).toContain('vec3 bedLight = mix( bedLightSeen, vec3( 1.0 ), waterBedFaded( depth ) );');
      expect(out).not.toContain('float sunCosine, float bedLight )');
      expect(out).not.toContain('float sunCosine, vec3 bedLight )');
    });
  }

  it('works out the bed\'s light and detail only where the bed is seen, in the light\'s own type', () => {
    for (const mode of ['on', 'flat'] as const) {
      const plain = withBedFade(program({}), mode);
      expect(plain).toContain('float waterBedLight = float( 1.0 );\n    if ( waterBedFaded( vWaterDepth ) < 1.0 ) waterBedLight = causticLightAt( waterBedXZ );');
      const both = withBedFade(program({ bedDetail: true, causticSun: true }), mode);
      expect(both).toMatch(/vec3 waterBedLight = vec3\( 1\.0 \);\n\s*if \( waterBedFaded\( vWaterDepth \) < 1\.0 \) waterBedLight = causticSunLightAt\([^;]+\* waterBedDetailLight;/);
      expect(both).toContain('dot( waterN, waterSunDirection ) ), waterBedLight );');
      expect(both).toContain('if ( waterBedFaded( vWaterDepth ) < 1.0 && vWaterDepth > 0.0 && vWaterDepth < ');
    }
  });

  it('refuses a program without the bed term', () => {
    expect(() => withBedFade('void main() {}', 'on')).toThrow();
  });
});

describe('bedFade online (round G8, the coordinator\'s review)', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    setBedFade('off');
  });

  it('reaches the sea\'s config from the address, and a room pins it absent, so it draws off', () => {
    const conditions = { swell: 'big', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    const canyon = physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' });
    expect(bedFadeMode.value).toBe('off');
    expect(surfZoneConfigFor(canyon, 5, false)).not.toHaveProperty('bedFade');
    vi.stubGlobal('location', { search: '?bedFade=flat' });
    const solo = surfZoneConfigFor(canyon, 5, false);
    expect(solo.bedFade).toBe('flat');
    applyBedFadeConfig(solo);
    expect(bedFadeMode.value).toBe('flat');
    const room = surfZoneConfigFor(canyon, 5, false, { bedFade: undefined });
    expect(room.bedFade).toBeUndefined();
    applyBedFadeConfig(room);
    expect(bedFadeMode.value).toBe('off');
    // The online room's overrides pin it.
    expect(readFileSync('src/main.ts', 'utf8')).toContain('bedFade: undefined');
  });

  it('spreads into the config only when on', () => {
    expect(bedFadeConfig('?bedFade=on')).toEqual({ bedFade: 'on' });
    expect(bedFadeConfig('?bedFade=off')).toEqual({});
    expect(bedFadeConfig('')).toEqual({});
  });
});
