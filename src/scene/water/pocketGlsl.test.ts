import { describe, expect, it } from 'vitest';
import { POCKET_FLOATS, POCKET_HEAD, POCKET_LANES, POCKET_LANE_STRIDE, POCKET_SLOTS, POCKET_SLOT_FLOATS } from '../../wave/pocketMap';
import { createPocketUniforms, pocketPars, uploadPocket, withPocketWater } from './pocketGlsl';

describe('pocketGlsl', () => {
  it('declares every lane the map carries', () => {
    expect(pocketPars).toContain(`uniform vec4 pocketHead[ ${POCKET_SLOTS} ];`);
    expect(pocketPars).toContain(`uniform vec4 pocketLane[ ${POCKET_SLOTS * POCKET_LANES} ];`);
    expect(POCKET_LANE_STRIDE).toBe(4);
    expect(POCKET_HEAD).toBe(4);
  });

  it('splits a snapshot\'s lanes into the heads and the lanes, and clears them without one', () => {
    const uniforms = createPocketUniforms();
    const lanes = Float32Array.from({ length: POCKET_FLOATS }, (_, i) => i + 1);
    uploadPocket(uniforms, lanes);
    for (let slot = 0; slot < POCKET_SLOTS; slot += 1) {
      expect(Array.from(uniforms.pocketHead.value.subarray(slot * 4, slot * 4 + 4))).toEqual(Array.from(lanes.subarray(slot * POCKET_SLOT_FLOATS, slot * POCKET_SLOT_FLOATS + 4)));
      const from = slot * POCKET_LANES * POCKET_LANE_STRIDE;
      expect(uniforms.pocketLane.value[from]).toBe(lanes[slot * POCKET_SLOT_FLOATS + POCKET_HEAD]);
      expect(uniforms.pocketLane.value[from + POCKET_LANES * POCKET_LANE_STRIDE - 1]).toBe(lanes[(slot + 1) * POCKET_SLOT_FLOATS - 1]);
    }
    uploadPocket(uniforms);
    expect(uniforms.pocketHead.value.every((value) => value === 0)).toBe(true);
  });

  it('moves the Rich water\'s vertex, smooths its height and carries its normal through the map; a program without its lines is refused', () => {
    const shader = {
      vertexShader: '#include <common>\nvec3 waterCubicSample = waterCarvedCubic( waterXZ );\nfloat waterHeight = waterCubicSample.x;\nvWaterWorld = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz;\nvWaterSkirt = skirt;',
      fragmentShader: '#include <common>\nvec3 waterSurfaceSample = waterCarvedCubic( vWaterWorld.xz );\n  waterSurfaceSlope = waterSurfaceSample.yz;',
    };
    withPocketWater(shader);
    expect(shader.vertexShader).toContain('vec4 pocketAt = pocketShift( waterXZ );');
    expect(shader.vertexShader.indexOf('pocketAt = pocketShift')).toBeLessThan(shader.vertexShader.indexOf('float waterHeight = waterCubicSample.x;'));
    expect(shader.vertexShader).toContain('vWaterSkirt = skirt;\nvPocketShift = pocketAt.x;\ntransformed.z += vPocketShift;');
    expect(shader.fragmentShader).toContain('waterSurfaceSample.yz = pocketSlope( pocketAt, waterSurfaceSample.yz );\n  waterSurfaceSlope = waterSurfaceSample.yz;');
    expect(() => withPocketWater({ vertexShader: '#include <common>', fragmentShader: '' })).toThrow();
  });
});
