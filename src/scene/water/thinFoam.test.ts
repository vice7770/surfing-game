import { describe, expect, it } from 'vitest';
import { RICH_FOAM, RICH_FOAM_FRESH } from './richWaterGlsl';
import { FOAM_REFLECTANCE } from './foamAlbedo';
import { foamYouth } from './foamFreshness';
import { THIN_FOAM_REFLECTANCE, THIN_FOAM_SURFACE, thinFoamOver, thinFoamShare, withThinFoam } from './thinFoam';

describe('?thinFoam=on (round G5): aged foam as a thin layer', () => {
  it('takes the sourced thin-foam reflectance, and stops 1 − T² of the light', () => {
    expect(THIN_FOAM_REFLECTANCE).toBe(FOAM_REFLECTANCE.aged);
    expect(THIN_FOAM_SURFACE).toBeCloseTo(1 - 0.82 * 0.82, 10);
  });

  it('adds the layer over the water: R over black, a little above the water elsewhere, never past white', () => {
    expect(thinFoamOver(0)).toBeCloseTo(THIN_FOAM_REFLECTANCE, 12);
    for (const water of [0.02, 0.1, 0.3, 0.5, 0.8]) {
      const over = thinFoamOver(water);
      // Brighter than the water alone, and far below the 0.84 paint it replaces over bright water.
      expect(over).toBeGreaterThan(water);
      expect(over).toBeLessThan(Math.max(water + THIN_FOAM_REFLECTANCE, 0.99));
    }
    // Over bright shallow water the layer adds under a fifth; over dark deep water it multiplies the light.
    expect(thinFoamOver(0.5) / 0.5).toBeLessThan(1.2);
    expect(thinFoamOver(0.03) / 0.03).toBeGreaterThan(5);
    // Monotone in the water, and a non-absorbing layer over a white floor stays white.
    expect(thinFoamOver(0.4)).toBeGreaterThan(thinFoamOver(0.3));
    expect(thinFoamOver(1, 0.18)).toBeCloseTo(thinFoamOver(0.99, 0.18), 12);
    expect(thinFoamOver(0.99, 0.18)).toBeGreaterThan(0.98);
  });

  it('counts only the aged foam, and never the roller\'s band', () => {
    expect(thinFoamShare(foamYouth(0, 0.1))).toBe(1);
    expect(thinFoamShare(foamYouth(0.05, 0.1))).toBe(0);
    expect(thinFoamShare(foamYouth(0, 0.98))).toBe(0);
    expect(thinFoamShare(0, 1)).toBe(0);
  });

  it('rewrites the drawn line, the gloss and the glitter spread once, and refuses a program without them', () => {
    for (const foam of [RICH_FOAM, RICH_FOAM_FRESH]) {
      const fragment = `${foam}\n    vec3 glitterCov = vec3( vec2( GLITTER_FLOOR + waterCover * GLITTER_FOAM ), 0.0 );`;
      const out = withThinFoam(fragment);
      expect(out).toContain('diffuseColor.rgb = mix( waterUnder, mix( waterThinOpaque, waterThinOver, waterThinShare ), waterCover );');
      expect(out).toContain('vec3 waterThinOpaque = waterFoamColor * waterCrease;');
      expect(out).toContain('roughnessFactor = mix( roughnessFactor, 0.7, waterThinSurface );');
      expect(out).toContain('waterGlitterCover = waterThinSurface;');
      expect(out).toContain('waterThinSurface * GLITTER_FOAM');
      expect(out).not.toContain('waterBandShare');
    }
    expect(() => withThinFoam('void main() {}')).toThrow(/drawn line/);
  });
});
