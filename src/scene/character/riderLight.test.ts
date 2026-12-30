import { readFileSync } from 'node:fs';
import { Group, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, ShaderLib, type WebGLProgramParametersWithUniforms, ShaderChunk } from 'three';
import { afterEach, describe, expect, it } from 'vitest';
import { hazeObject } from '../water/hazeLand';
import { FILM, applyRiderLightConfig, riderLight, riderLightConfig, riderLightSwitch, riderLimbKey, riderLimbUniforms, riderLit, setRiderLight, withRiderLimbs } from './riderLight';
import { withPoolLimbs } from '../water/poolUnder';
import { withSteepLimbs } from '../water/steepLimbs';
import { DEFAULT_COLORS, dressMaterial, wetMaterial } from './surferMaterial';

function program(material: MeshStandardMaterial) {
  const shader = { uniforms: {}, vertexShader: ShaderLib.physical.vertexShader, fragmentShader: ShaderLib.physical.fragmentShader } as unknown as WebGLProgramParametersWithUniforms;
  material.onBeforeCompile(shader, undefined as never);
  return { key: material.customProgramCacheKey(), vertex: shader.vertexShader, fragment: shader.fragmentShader, uniforms: shader.uniforms };
}
const body = () => dressMaterial(wetMaterial(new MeshStandardMaterial(), 'skin', 'new'), DEFAULT_COLORS, undefined, 'new');
const under = (material: MeshStandardMaterial) => { const root = new Group(); root.add(new Mesh(undefined, material)); return root; };

describe('?riderLight=sea', () => {
  afterEach(() => setRiderLight(false));

  it('is off unless it is asked for by its one name, and off again for a sea that does not say it', () => {
    expect([undefined, 'on', ' Sea '].map((said) => riderLightSwitch(said === undefined ? '' : `?riderLight=${said}`))).toEqual([false, false, true]);
    expect([riderLightConfig(''), riderLightConfig('?riderLight=sea')]).toEqual([{}, { riderLight: 'sea' }]);
    applyRiderLightConfig({ riderLight: 'sea' });
    expect(riderLight.on).toBe(true);
    applyRiderLightConfig(undefined);
    expect(riderLight.on).toBe(false);
  });

  it('is pinned absent in a room', () => {
    expect(readFileSync(new URL('../../main.ts', import.meta.url), 'utf8')).toContain('limbLight: undefined, riderLight: undefined');
  });

  it.each([['skin', body], ['the board', () => new MeshPhysicalMaterial({ clearcoat: 1 })], ['a plain one', () => new MeshStandardMaterial()]] as const)('off, %s has the program and the key it had, to the letter', (_, make) => {
    const today = make(), here = make();
    hazeObject(under(today));
    hazeObject(under(here));
    riderLit(under(here));
    const { uniforms: _a, ...was } = program(today), { uniforms: _b, ...is } = program(here);
    expect(is).toEqual(was);
    // On and off again: the same.
    setRiderLight(true);
    const { key, fragment } = program(here);
    expect(key).toBe(`${was.key}-riderLight`);
    expect(fragment).toContain('rlTrace(');
    expect(fragment).toContain('mix( 1.0, rlGlint, rlWet )');
    setRiderLight(false);
    const { uniforms: _c, ...again } = program(here);
    expect(again).toEqual(was);
  });

  it('on, puts the whole film of water in place of today’s, and gives every program two samplers more', () => {
    const skin = body();
    riderLit(under(skin));
    const today = program(skin).fragment;
    for (const [line] of FILM) expect(today.split(line)).toHaveLength(2);
    setRiderLight(true);
    const { fragment, uniforms } = program(skin);
    // The coat takes from the skin what it throws back; and three still has the line this stands in.
    expect(fragment).toContain('vec3 Fcc = EnvironmentBRDF(');
    for (const [line, film] of FILM) { expect(fragment).not.toContain(line); expect(fragment).toContain(film); }
    const samplers = (text: string) => (text.match(/uniform sampler2D (?!rl)/g) ?? []).length;
    // The sun's part is written out in it, with the one sampler three has there.
    expect(samplers(fragment)).toBe(samplers(today.replace('#include <lights_physical_pars_fragment>', () => ShaderChunk.lights_physical_pars_fragment)));
    expect(fragment.match(/uniform sampler2D rl\w+/g)).toEqual(['uniform sampler2D rlPlace', 'uniform sampler2D rlLight']);
    expect(uniforms).toHaveProperty('rlPlace');
  });

  it.each([['the sea', (text: string) => withSteepLimbs(text, true)], ['the pool', withPoolLimbs]] as const)('lights a limb seen through %s as the surfer over it, and off changes nothing', (_, limbs) => {
    // The lines of the water's program that the light on a limb is put at.
    const water = limbs(`uniform vec3 waterSunDirection;
vec3 moodSun = vec3( -1.0 );
void main() {
  waterSeeThroughProbe = vec4( seen, cover );
  moodFoamSun = 1.0;
  reflectedLight.directDiffuse += moodDirect * directLight.color * x;
  iblIrradiance *= mix( moodSky, vec3( 1.0 ), waterGlitterCover );
}`);
    // At dawn and sunset the hour's own share stands there (`withHourFoam`).
    for (const text of [water, water.replace(/3\.0+ \* getIBLIrradiance/, 'hourUnder.x * getIBLIrradiance')]) {
      const shader = { uniforms: {}, fragmentShader: text };
      setRiderLight(false);
      withRiderLimbs(shader);
      expect([shader, riderLimbKey()]).toEqual([{ uniforms: {}, fragmentShader: text }, '']);
      setRiderLight(true);
      withRiderLimbs(shader);
      expect(shader.uniforms).toEqual(riderLimbUniforms);
      expect(shader.fragmentShader).toContain('iblIrradiance = mix( iblIrradiance, riderLimb.y * getIBLIrradiance(');
      expect(shader.fragmentShader).toContain('moodDirect = mix( moodDirect, vec3( riderLimb.x * waterSunDirection.y ), steepLimb );');
      expect(shader.fragmentShader).not.toMatch(/(3\.0+|hourUnder\.x) \* getIBLIrradiance/);
      expect(riderLimbKey()).not.toBe('');
    }
  });

  it('leaves materials that take no light alone', () => {
    const plain = new MeshBasicMaterial(), key = plain.customProgramCacheKey();
    riderLit(under(plain as never));
    setRiderLight(true);
    expect(plain.customProgramCacheKey()).toBe(key);
  });
});
