import { readFileSync } from 'node:fs';
import { Group, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, ShaderLib, type WebGLProgramParametersWithUniforms } from 'three';
import { afterEach, describe, expect, it } from 'vitest';
import { hazeObject } from '../water/hazeLand';
import { FILM, applyRiderLightConfig, riderLight, riderLightConfig, riderLightSwitch, riderLit, setRiderLight } from './riderLight';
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
    for (const [line, film] of FILM) { expect(fragment).not.toContain(line); expect(fragment).toContain(film); }
    const samplers = (text: string) => (text.match(/uniform sampler2D (?!rl)/g) ?? []).length;
    expect(samplers(fragment)).toBe(samplers(today));
    expect(fragment.match(/uniform sampler2D rl\w+/g)).toEqual(['uniform sampler2D rlPlace', 'uniform sampler2D rlLight']);
    expect(uniforms).toHaveProperty('rlPlace');
  });

  it('leaves materials that take no light alone', () => {
    const plain = new MeshBasicMaterial(), key = plain.customProgramCacheKey();
    riderLit(under(plain as never));
    setRiderLight(true);
    expect(plain.customProgramCacheKey()).toBe(key);
  });
});
