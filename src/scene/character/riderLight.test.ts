import { readFileSync } from 'node:fs';
import { Color, Group, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, ShaderLib, type WebGLProgramParametersWithUniforms, ShaderChunk } from 'three';
import { afterEach, describe, expect, it } from 'vitest';
import { hazeObject } from '../water/hazeLand';
import { FILM, applyRiderLightConfig, riderLight, riderLightConfig, riderLightSwitch, riderLimbKey, riderLimbUniforms, riderLit, setRiderLight, withRiderLimbs } from './riderLight';
import { BOARD_DESIGNS, whiteResins } from '../board/boardDesigns';
import { createBoardMesh } from '../BoardMesh';
import { buildBoardShape } from '../../physics/boardShape';
import { withPoolLimbs } from '../water/poolUnder';
import { withSteepLimbs } from '../water/steepLimbs';
import { strandStyles } from './hairStyles';
import { DEFAULT_COLORS, dressMaterial, wetMaterial } from './surferMaterial';

function program(material: MeshStandardMaterial) {
  const shader = { uniforms: {}, vertexShader: ShaderLib.physical.vertexShader, fragmentShader: ShaderLib.physical.fragmentShader } as unknown as WebGLProgramParametersWithUniforms;
  material.onBeforeCompile(shader, undefined as never);
  return { key: material.customProgramCacheKey(), vertex: shader.vertexShader, fragment: shader.fragmentShader, uniforms: shader.uniforms };
}
const body = () => dressMaterial(wetMaterial(new MeshStandardMaterial(), 'skin', 'new'), DEFAULT_COLORS, undefined, 'new');
/** What a card told these words reads of a program: `#if defined` and `#ifdef` as it reads them, a condition of another kind as true. */
function standing(text: string, ...words: string[]): string[] {
  const told = new Set(words), open: boolean[] = [], stands: string[] = [];
  const holds = (said: string) => { const asked = said.replace(/defined\(\s*(\w+)\s*\)/g, (_, word: string) => String(told.has(word))); return !/^[\s!&|()truefalse]+$/.test(asked) || !!new Function(`return ${asked}`)(); };
  for (const line of text.replace(/\/\*[\s\S]*?\*\/|\/\/.*/g, '').split('\n')) {
    const [, word, rest = ''] = /^\s*#\s*(ifdef|ifndef|if|else|endif|define)\b(.*)$/.exec(line) ?? [];
    if (word === 'ifdef' || word === 'ifndef') open.push(told.has(rest.trim()) === (word === 'ifdef'));
    else if (word === 'if') open.push(holds(rest));
    else if (word === 'else') open.push(!open.pop());
    else if (word === 'endif') open.pop();
    else if (open.every(Boolean)) { stands.push(line); if (word === 'define') told.add(rest.trim().split(/\W/)[0]!); }
  }
  return stands;
}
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

  it('on, the water has a relief on the wet deck, and a widened highlight hides its facets as before', () => {
    const deck = new MeshPhysicalMaterial({ clearcoat: 1 }), hair = wetMaterial(new MeshStandardMaterial({ name: Object.keys(strandStyles).find((name) => !strandStyles[name]!.tied && !strandStyles[name]!.baked)! }), 'cards', 'new');
    riderLit(under(deck), true);
    riderLit(under(hair));
    setRiderLight(true);
    const { fragment, uniforms } = program(deck);
    expect(fragment).toContain('uniform highp sampler3D rlLumps;');
    expect(fragment).toContain('clearcoatNormal = normalize( clearcoatNormal - ');
    expect(uniforms).toHaveProperty('rlLumps');
    for (const text of [fragment, program(hair).fragment]) expect(text.split('V_GGX_SmithCorrelated( rlOwnAlpha, dotNL, dotNV )')).toHaveLength(2);
    // The relief's picture is behind the board's own word: no sampler more on the hair.
    expect(fragment).toContain('#define RL_BOARD\n');
    expect(program(hair).fragment).not.toContain('#define RL_BOARD');
  });

  it.each([['before the sky has come', []], ['with the sky', ['USE_ENVMAP', 'ENVMAP_TYPE_CUBE_UV']]] as const)('%s every word of ours that a program uses is declared in it before', (_, sky) => {
    setRiderLight(true);
    for (const [board, make] of [[true, () => new MeshPhysicalMaterial({ clearcoat: 1 })], [false, body]] as const) {
      const material = make();
      riderLit(under(material), board);
      const first = new Map<string, string>();
      for (const line of standing(program(material).fragment, 'USE_CLEARCOAT', 'USE_ROUGHNESSMAP', 'STANDARD', 'PHYSICAL', ...sky)) for (const word of line.match(/\brl[A-Z]\w*/g) ?? []) if (!first.has(word)) first.set(word, line);
      expect(first.has('rlDeck')).toBe(sky.length > 0);
      // Named right after its type, or later in a list that begins with one.
      expect([...first].filter(([word, line]) => !new RegExp(`(float|int|bool|vec[234]|sampler[23]D) ${word}\\b|^\\s*(float|vec[234]) .*, ${word} = `).test(line))).toEqual([]);
    }
  });

  it('a limb takes no more than all the light from what lies close to it or inside it, and nothing at its own axis', () => {
    const deck = new MeshPhysicalMaterial({ clearcoat: 1 });
    riderLit(under(deck), true);
    setRiderLight(true);
    const { fragment } = program(deck), [, given, does] = /float rlBar\(([^)]*)\) \{([^}]*)\}/.exec(fragment)!;
    const takes = new Function(...given!.replaceAll('float', '').split(',').map((name) => name.trim()), `const { max, min, sqrt } = Math, inversesqrt = (x) => 1 / sqrt(x), clamp = (x, low, high) => min(high, max(low, x)); ${does!.replaceAll('float ', 'const ')}`) as (toward: number, away2: number, thick: number, half2: number) => number;
    // From a ball to a rod, from the axis to far away, the surface turned to it, across and away from it. The foot's bar is as thick as half its length: it took 1.41 of the light.
    for (const half of [0, 0.02, 0.05, 0.1, 0.25, 0.6]) for (const thick of [0.03, 0.05, 0.12, 0.2]) {
      let before = 0;
      for (let away = 0; away < 1.5; away += 0.005) {
        for (const turned of [-1, 0, 0.4, 1]) {
          const share = takes(turned * away, away * away, thick, half * half);
          expect(share).toBeGreaterThanOrEqual(0);
          expect(share).toBeLessThanOrEqual(1);
        }
        const facing = takes(away, away * away, thick, half * half);
        // Inside it more towards its skin, outside less with every step.
        if (away > 0 && away < thick) expect(facing).toBeGreaterThan(before);
        if (away > thick + 0.006) expect(facing).toBeLessThanOrEqual(before + 1e-9);
        before = facing;
      }
      expect(takes(0, 0, thick, half * half)).toBe(0);
      expect(takes(thick, thick * thick, thick, half * half)).toBeCloseTo(1, 6);
    }
    // The light that goes to and fro has an end on the whitest deck.
    expect(fragment).toContain('open *= 1.0 - rlBar(');
    expect(fragment).toContain('rlOwn = min( diffuseColor.rgb, 0.95 );');
  });

  it('on, a board has white resins as light as its creams were, and keeps its colours; off again, the board it was', () => {
    const light = (hex: string) => { const { r, g, b } = new Color(hex); return [0.2126 * r + 0.7152 * g + 0.0722 * b, Math.max(r, g, b) - Math.min(r, g, b)]; };
    const white: string[] = [];
    for (const design of BOARD_DESIGNS) {
      const now = whiteResins(design);
      expect(now).toEqual({ ...design, deck: now.deck, bottom: now.bottom, rail: now.rail });
      for (const part of ['deck', 'bottom', 'rail'] as const) if (now[part] !== design[part]) {
        white.push(`${design.id} ${part}`);
        expect(Math.abs(light(now[part])[0] - light(design[part])[0])).toBeLessThan(0.01);
        expect(light(now[part])[1]).toBe(0);
      }
    }
    expect(white).toEqual(['classic deck', 'classic bottom', 'classic rail', 'sunset-fade deck', 'midnight deck', 'coral-rail deck', 'coral-rail bottom']);
    const paint = (board: Group) => { const [deck, bottom, rail] = (board.children[0] as Mesh).material as MeshPhysicalMaterial[]; return [...[deck, bottom].map(({ map }) => Array.from((map!.image as { data: Uint8Array }).data.subarray(0, 4 * 256 * 3)).join()), rail.color.getHexString()]; };
    const shape = buildBoardShape(), board = createBoardMesh(shape), was = paint(board);
    setRiderLight(true);
    const is = paint(board);
    expect(is[2]).toBe(whiteResins(BOARD_DESIGNS[0]).rail.slice(1));
    expect(is[0]).not.toBe(was[0]);
    expect(paint(createBoardMesh(shape))).toEqual(is);
    setRiderLight(false);
    expect(paint(board)).toEqual(was);
  });

  it('on, wet skin keeps its own colour and wet neoprene its darker one', () => {
    const skin = body();
    riderLit(under(skin));
    expect(program(skin).fragment).toContain('mix(0.84, 0.57, fabric), wet)');
    setRiderLight(true);
    expect(program(skin).fragment).toContain('mix(1.0, 0.57, fabric), wet)');
  });

  it('leaves materials that take no light alone', () => {
    const plain = new MeshBasicMaterial(), key = plain.customProgramCacheKey();
    riderLit(under(plain as never));
    setRiderLight(true);
    expect(plain.customProgramCacheKey()).toBe(key);
  });
});
