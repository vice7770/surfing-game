import { describe, expect, it } from 'vitest';
import { SPOT_OPTICS } from '../waterOptics';
import { BED_CRACKS, BED_DETAIL, BED_FADE, BED_RIPPLES, applyBedDetail, bedDetailUniforms, bedFade, rippleProfile, withBedDetail } from './bedDetail';

describe('?bedDetail=on (round G3)', () => {
  it('draws ripples as wave-formed sand stands: a gentle stoss, a steeper lee, level on average', () => {
    for (const lambda of BED_RIPPLES.wavelengths) {
      let sum = 0;
      let up = 0;
      let down = 0;
      const n = 2000;
      for (let i = 0; i < n; i += 1) {
        const { h, dhdz } = rippleProfile(((i + 0.5) / n) * lambda, lambda);
        expect(h).toBeGreaterThanOrEqual(0);
        expect(h).toBeLessThanOrEqual(1);
        sum += dhdz;
        up = Math.max(up, dhdz);
        down = Math.min(down, dhdz);
      }
      // Periodic: it rises as much as it falls. Steepness 0.15: the stoss's steepest 0.35, the lee's 0.64.
      expect(Math.abs(sum / n)).toBeLessThan(1e-3);
      expect(up).toBeCloseTo((1.5 / 0.65) * BED_RIPPLES.height, 2);
      expect(down).toBeCloseTo((-1.5 / 0.35) * BED_RIPPLES.height, 2);
    }
  });

  it('fades each layer before its pixels could alias it', () => {
    expect(bedFade(0, 0.16)).toBe(1);
    expect(bedFade(BED_FADE[0] * 0.16, 0.16)).toBe(1);
    expect(bedFade(BED_FADE[1] * 0.16, 0.16)).toBe(0);
    // At a third of a wavelength per pixel (below Nyquist's half) the layer is gone.
    expect(bedFade(0.16 / 3, 0.16)).toBe(0);
  });

  it('takes each spot\'s bed, and none at the pool', () => {
    applyBedDetail(SPOT_OPTICS.canyon);
    expect(bedDetailUniforms.waterBedDetail.value.toArray()).toEqual([BED_DETAIL.canyon.sand, BED_DETAIL.canyon.broken]);
    applyBedDetail(SPOT_OPTICS.padang);
    expect(bedDetailUniforms.waterBedDetail.value.toArray()).toEqual([0, 1]);
    applyBedDetail(SPOT_OPTICS.pool);
    expect(bedDetailUniforms.waterBedDetail.value.toArray()).toEqual([0, 0]);
    applyBedDetail({ ...SPOT_OPTICS.beach });
    expect(bedDetailUniforms.waterBedDetail.value.toArray()).toEqual([0, 0]);
  });

  it('multiplies the bed\'s light once, reading the rock cover only when the program has one', () => {
    const body = 'void main() {\n  float waterViewCos = dot( waterN, waterV );\n  vec3 waterBody = waterDeepReflectance;\n  x = f( causticLightAt( waterBedXZ ) );\n}';
    const plain = withBedDetail(body, false);
    expect(plain).toContain('causticLightAt( waterBedXZ ) * waterBedDetailLight );');
    expect(plain).toContain('clamp( 0.0, 0.0, 1.0 )');
    expect(withBedDetail(body, true)).toContain('clamp( vWaterRock, 0.0, 1.0 )');
    // Its derivatives before the lit branch: the block comes before the body's default.
    expect(plain.indexOf('fwidth( bedXZ )')).toBeLessThan(plain.indexOf('vec3 waterBody = waterDeepReflectance;'));
    expect(() => withBedDetail(body.replace('causticLightAt( waterBedXZ ) );', ''), false)).toThrow();
  });

  it('cuts the coral\'s and the rock\'s cracks into arcs of varied width and darkness (round G5), and leaves an uncracked bed alone', () => {
    const body = 'void main() {\n  vec3 waterBody = waterDeepReflectance;\n  x = f( causticLightAt( waterBedXZ ) );\n}';
    const out = withBedDetail(body, false);
    expect(out).toContain(`bedNoise( qc / ${BED_CRACKS.gate.toFixed(4)} + 29.0 )`);
    expect(out).toContain(`smoothstep( ${BED_CRACKS.open[0].toFixed(4)}, ${BED_CRACKS.open[1].toFixed(4)},`);
    // Every new term multiplies the crack, which is 0 where the bed is not cracked (the Point's, the Reef's).
    expect(out).toMatch(/\* cracked\n    \* smoothstep\(/);
    expect(BED_CRACKS.dark).toBeLessThan(1);
    expect(BED_CRACKS.width).toBeLessThan(1);
    expect(BED_DETAIL.point.broken).toBeLessThan(0.999);
  });
});
