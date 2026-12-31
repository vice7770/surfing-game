import { readFileSync } from 'node:fs';
import { type RawShaderMaterial, ShaderLib, Texture, Vector2, Vector4, type Material, type WebGLProgramParametersWithUniforms } from 'three';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { surfZoneConfigFor } from '../../game/PhysicalMode';
import { physicalSettingsFor } from '../../game/SurfConditions';
import { setFaceLight } from '../water/faceLight';
import { glitterMode, setGlitter } from '../water/glitter';
import { applyMoodHoursConfig, setMoodHour } from '../water/moodHours';
import { applyWaterMoodConfig, setWaterMoodWanted } from '../water/waterMood';
import { SPOT_OPTICS } from '../waterOptics';
import { WaterSurface, type SurfaceSource } from '../WaterSurface';
import { BoardPieces } from './BoardPieces';
import { FoamBoard } from './foamBoard';
import { FoamMotion } from './foamMotion';
import { FoamPieces, PIECES_LOOK } from './FoamPieces';
import { FoamShade } from './foamShade';
import { applyFoamSnowConfig, foamSnowConfig, foamSnowKey, foamSnowOn } from './foamSnow';
import { readPieces, type PiecesInfo } from './piecesAsset';

const info = JSON.parse(readFileSync('public/assets/foam-engine/pieces.json', 'utf8')) as PiecesInfo;
const picture = () => Object.assign(new Texture(), { image: { width: info.cells[0] * info.pixels, height: info.cells[1] * info.pixels } });
const source: SurfaceSource = { grid: { xMin: -6, zMin: -10, spacing: 1, nx: 13, nz: 15 }, cubic: true, time: 0, bedRevision: 0, write() {}, writeBed() {}, writeFlow() {}, writeAeration() {} };
const motionOf = () => new FoamMotion({ waterSurface: { value: null }, waterFlow: { value: null }, waterGrid: { value: new Vector4() }, waterGridSize: { value: new Vector2(2, 2) } }, { far: false } as never);
const program = (material: Material) => {
  const shader = { uniforms: {} as Record<string, unknown>, vertexShader: ShaderLib.physical.vertexShader, fragmentShader: ShaderLib.physical.fragmentShader };
  material.onBeforeCompile(shader as unknown as WebGLProgramParametersWithUniforms, undefined as never);
  return { vertex: shader.vertexShader, fragment: shader.fragmentShader, key: material.customProgramCacheKey() };
};
const samplers = (text: string) => [...text.matchAll(/uniform (?:highp |lowp )?sampler\w+ ([^;]+);/g)].flatMap(([, names]) => names.split(/,\s*/)).sort();
const sea = (config: { waterMood?: 'bold'; moodHours?: 'on'; foamLight?: 'snow' }) => {
  setFaceLight('midday');
  setGlitter({ on: true });
  applyWaterMoodConfig(config);
  applyMoodHoursConfig(config);
  applyFoamSnowConfig(config);
};

describe('?foamLight=snow: the flat foam\'s lumps are lit, not painted', () => {
  const glitter = { ...glitterMode };
  afterEach(() => {
    setMoodHour('midday');
    setWaterMoodWanted(true);
    applyWaterMoodConfig(undefined);
    applyMoodHoursConfig(undefined);
    applyFoamSnowConfig(undefined);
    setFaceLight('off');
    setGlitter(glitter);
    vi.unstubAllGlobals();
  });

  it('is off without the switch, acts only where the big-wave light is, and a room pins it absent', () => {
    expect([foamSnowConfig({ waterMood: 'bold' }, ''), foamSnowConfig({ waterMood: 'bold' }, '?foamLight=on'), foamSnowConfig({}, '?foamLight=snow')]).toEqual([{}, {}, {}]);
    expect(foamSnowConfig({ waterMood: 'bold' }, '?foamLight= Snow ')).toEqual({ foamLight: 'snow' });
    const canyon = physicalSettingsFor('canyon', { swell: 'big', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' });
    for (const [search, on] of [['?waterMood=bold', undefined], ['?waterMood=bold&foamLight=snow', 'snow'], ['?foamLight=snow&waterMood=off', undefined]] as const) {
      vi.stubGlobal('location', { search });
      expect(surfZoneConfigFor(canyon, 5, false).foamLight, search).toBe(on);
    }
    expect(readFileSync(new URL('../../main.ts', import.meta.url), 'utf8')).toContain('foamLight: undefined');
  });

  it('leaves the water\'s program to the letter without it, at each hour, and brings no texture', () => {
    const water = new WaterSurface(source);
    water.setLook('rich');
    water.setOptics(SPOT_OPTICS.canyon);
    water.setFoamLace(true);
    for (const hour of ['midday', 'sunset'] as const) {
      setMoodHour(hour);
      sea({ waterMood: 'bold', moodHours: 'on' });
      const plain = program(water.mesh.material as Material);
      expect(plain.fragment).not.toContain('snow');
      sea({ waterMood: 'bold', moodHours: 'on', foamLight: 'snow' });
      const lit = program(water.mesh.material as Material);
      expect(foamSnowOn()).toBe(true);
      expect(lit.key).toBe(plain.key.replace('-lace', '-lace-snow'));
      expect(lit.vertex).toBe(plain.vertex);
      expect(lit.fragment.match(/snowLump\(/g)).toHaveLength(2);
      expect(lit.fragment).toContain('vec3( snowSun ), clamp(');
      expect(samplers(lit.fragment)).toEqual(samplers(plain.fragment));
      sea({ waterMood: 'bold', moodHours: 'on' });
      expect(program(water.mesh.material as Material)).toEqual(plain);
    }
    // Without the lace there is nothing to light, and without the big-wave light it does nothing.
    sea({ waterMood: 'bold', foamLight: 'snow' });
    water.setFoamLace(false);
    expect(program(water.mesh.material as Material).fragment).not.toContain('snow');
    water.setFoamLace(true);
    setWaterMoodWanted(false);
    expect([foamSnowOn(), foamSnowKey()]).toEqual([false, '']);
    expect(program(water.mesh.material as Material).fragment).not.toContain('snow');
    water.dispose();
  });

  it('lights what lies of the live pieces and of the board\'s splash the same, and leaves both to the letter without it', () => {
    const water = { waterChurnMap: { value: null } }, asset = () => readPieces(info, picture(), picture());
    const pieces = FoamPieces.of(asset(), water, motionOf()), splash = new BoardPieces(asset(), water, new FoamBoard(motionOf(), () => 0));
    const both = () => [pieces, splash].map(({ mesh }) => program(mesh.material as Material));
    sea({ waterMood: 'bold' });
    const plain = both();
    for (const { vertex, fragment } of plain) expect(vertex + fragment).not.toContain('snow');
    sea({ waterMood: 'bold', foamLight: 'snow' });
    const lit = both();
    expect(lit.map(({ key }) => key)).toEqual(plain.map(({ key }) => `${key}-snow`));
    // By the corner in the big foam, whose pieces are small, and by the pixel in the splash.
    expect(lit[0].vertex).toContain('if ( piled < 1.0 ) fpLaid *= snowLaid(');
    expect(lit[0].fragment).toBe(plain[0].fragment);
    expect(lit[1].fragment).toContain('snowLit *= mix( vec2( 1.0 ), snowLaid( vSnowAt.xy');
    // One texture more in one stage, the water's churn; a stage may read sixteen.
    const read = (programs: typeof lit) => programs.flatMap(({ vertex, fragment }) => [vertex, fragment].map((text) => new Set(samplers(text)).size));
    expect(read(lit).map((count, n) => count - read(plain)[n])).toEqual([1, 0, 0, 1]);
    expect(Math.max(...read(lit))).toBeLessThan(14);
    sea({ waterMood: 'bold' });
    expect(both()).toEqual(plain);
  });

  it('turns the pile\'s swells to the sun in the small pass alone, and leaves that to the letter without it', () => {
    sea({ waterMood: 'bold' });
    const motion = motionOf();
    const shade = new FoamShade({}, motion.pile.uniforms, PIECES_LOOK), { material } = (shade as unknown as { pass: { material: RawShaderMaterial } }).pass;
    const plain = material.fragmentShader, { version } = material;
    expect(plain).not.toContain('swell');
    sea({ waterMood: 'bold', foamLight: 'snow' });
    const lit = material.fragmentShader;
    expect(material.version).toBeGreaterThan(version);
    // Two readings of the pile's top a cell, and no texture that wasn't there.
    expect(lit.split('fpTop(').length - plain.split('fpTop(').length).toBe(2);
    expect(samplers(lit)).toEqual(samplers(plain));
    expect(new FoamShade({}, motion.pile.uniforms, PIECES_LOOK)).toMatchObject({ pass: { material: { fragmentShader: lit } } });
    sea({ waterMood: 'bold' });
    expect(material.fragmentShader).toBe(plain);
    shade.dispose();
    sea({ waterMood: 'bold', foamLight: 'snow' });
    expect(material.fragmentShader).toBe(plain);
  });
});
