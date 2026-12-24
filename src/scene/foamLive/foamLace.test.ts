import { ShaderLib, type WebGLProgramParametersWithUniforms } from 'three';
import { afterEach, describe, expect, it } from 'vitest';
import { WaterSurface, type SurfaceSource } from '../WaterSurface';
import { lookSwitchState } from '../water/lookSwitches';
import { SPOT_OPTICS } from '../waterOptics';
import { withFoamLace } from './foamLace';

const source: SurfaceSource = {
  grid: { xMin: -6, zMin: -10, spacing: 1, nx: 13, nz: 15 },
  cubic: true, time: 0, bedRevision: 0,
  write() {}, writeBed() {}, writeFlow() {},
};
const sea = (roller = false, optics = SPOT_OPTICS.canyon) => {
  const water = new WaterSurface(roller ? { ...source, rollerColumns: 12, writeRoller: () => 0 } : source);
  water.setOptics(optics);
  water.setLook('rich');
  return water;
};
function program({ mesh: { material } }: WaterSurface): { text: string; key: string } {
  const shader = { ...ShaderLib.standard, uniforms: {} };
  material.onBeforeCompile(shader as unknown as WebGLProgramParametersWithUniforms, undefined as never);
  return { text: shader.vertexShader + shader.fragmentShader, key: material.customProgramCacheKey() };
}
const samplers = (text: string) => [...text.matchAll(/uniform (?:highp |lowp )?sampler\w+ (\w+)/g)].map(([, name]) => name).sort();

describe('the live foam\'s lace on the water', () => {
  const thin = lookSwitchState.thinFoam;
  afterEach(() => { lookSwitchState.thinFoam = thin; });

  it.each([[false, false], [true, false], [false, true], [true, true]])('leaves the program as it is to the letter without the engine (roller %s, thin foam %s)', (roller, thinFoam) => {
    lookSwitchState.thinFoam = thinFoam;
    const water = sea(roller);
    const before = program(water);
    expect(before.text).not.toContain('foamLace');
    water.setFoamLace(true);
    const laced = program(water);
    expect(laced.key).not.toBe(before.key);
    expect(laced.text.match(/foamLaceCover\(/g)).toHaveLength(2);
    // Foam is no mirror.
    expect(before.text).toContain('material.dfg = waterSkyDfg;');
    expect(laced.text).toMatch(/material\.dfg = waterSkyDfg \* \( 1\.0 - 1\.0000 \* waterGlitterCover \);/);
    // The net it takes the place of is not read any more, no texture comes in, and the green white is gone but for its uniform.
    expect(laced.text).not.toMatch(/waterLace = mix/);
    expect(samplers(laced.text)).toEqual(samplers(before.text));
    expect(laced.text.match(/\bwaterFoamColor\b/g)).toHaveLength(2);
    water.setFoamLace(false);
    expect(program(water)).toEqual(before);
  });

  it('is for the Canyon alone', () => {
    const water = sea(false, SPOT_OPTICS.beach);
    const before = program(water);
    water.setFoamLace(true);
    expect(program(water)).toEqual(before);
  });

  it('says so when a line it stands on is gone', () => {
    expect(() => withFoamLace('void main() {}')).toThrow(/Foam lace/);
  });
});
