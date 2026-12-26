import { readFileSync } from 'node:fs';
import { ShaderLib, type Material, type WebGLProgramParametersWithUniforms } from 'three';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { surfZoneConfigFor } from '../../game/PhysicalMode';
import { physicalSettingsFor } from '../../game/SurfConditions';
import { BoardFanMesh } from '../BoardFanMesh';
import { bandShaders } from '../EdgeBand';
import { moodSkyPower } from '../moodSky';
import { FarFieldOcean } from '../FarFieldOcean';
import { WaterSurface, type SurfaceSource } from '../WaterSurface';
import { SPOT_OPTICS } from '../waterOptics';
import { applyBedFadeConfig } from './bedFade';
import { setFaceLight } from './faceLight';
import { applyLookSwitches, lookSwitchState } from './lookSwitches';
import { glitterMode, setGlitter } from './glitter';
import { moodFanLight } from './moodSpray';
import { MOOD_MIRROR, MOOD_READ, applyWaterMoodConfig, moodRewrite, moodRippleMap, onWaterMoodChange, setWaterMoodWanted, waterMood, waterMoodConfig, waterMoodProgramKey, waterMoodSwitch } from './waterMood';

function compiled(material: Material) {
  const shader = { uniforms: {} as Record<string, unknown>, vertexShader: ShaderLib.physical.vertexShader, fragmentShader: ShaderLib.physical.fragmentShader };
  material.onBeforeCompile(shader as unknown as WebGLProgramParametersWithUniforms, undefined as never);
  return { vertex: shader.vertexShader, fragment: shader.fragmentShader, key: material.customProgramCacheKey(), uniforms: Object.keys(shader.uniforms) };
}

const grid = { xMin: -20, zMin: -40, spacing: 1, nx: 41, nz: 31 };
const source: SurfaceSource = { grid, time: 0, bedRevision: 0, write: () => {}, writeBed: () => {}, cubic: true, writeAeration: () => {}, writeFlow: () => {} };
const conditions = { swell: 'big', tide: 'mid', wind: 'calm', time: 'midday' } as const;

describe('?waterMood=bold: the Canyon\'s water under a low sun (a trial)', () => {
  const glitter = { ...glitterMode };
  afterEach(() => {
    applyWaterMoodConfig(undefined);
    setWaterMoodWanted(true);
    setFaceLight('off');
    setGlitter(glitter);
    vi.unstubAllGlobals();
  });

  it('reads only `bold`, and only the Canyon\'s config carries it', () => {
    for (const search of ['', '?waterMood', '?waterMood=on', '?watermood=bold']) expect(waterMoodSwitch(search), search).toBe('off');
    expect(waterMoodSwitch('?waterMood= Bold ')).toBe('bold');
    expect(waterMoodConfig('pool', '?waterMood=bold')).toEqual({});
    vi.stubGlobal('location', { search: '' });
    const canyon = physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' });
    expect(surfZoneConfigFor(canyon, 5, false)).not.toHaveProperty('waterMood');
    vi.stubGlobal('location', { search: '?waterMood=bold' });
    expect(surfZoneConfigFor(canyon, 5, false).waterMood).toBe('bold');
  });

  it('carries `?limbLight=once` beside it: off by default, only on the Canyon, only with the light, and not in the rooms', () => {
    expect(waterMoodConfig('canyon', '?waterMood=bold')).toEqual({ waterMood: 'bold' });
    expect(waterMoodConfig('canyon', '?waterMood=bold&limbLight= Once ')).toEqual({ waterMood: 'bold', limbLight: 'once' });
    for (const search of ['?limbLight=once', '?waterMood=bold&limbLight=on', '?waterMood=bold&limbLight']) expect(waterMoodConfig('canyon', search), search).not.toHaveProperty('limbLight');
    expect(waterMoodConfig('pool', '?waterMood=bold&limbLight=once')).toEqual({});
    expect(readFileSync(new URL('../../main.ts', import.meta.url), 'utf8')).toContain(' waterMood: undefined, limbLight: undefined,');
    setFaceLight('midday');
    setGlitter({ on: true });
    const heard = vi.fn(), stop = onWaterMoodChange(heard);
    applyWaterMoodConfig({ waterMood: 'bold' });
    const key = waterMoodProgramKey();
    applyWaterMoodConfig({ waterMood: 'bold', limbLight: 'once' });
    expect(waterMoodProgramKey()).toBe(`${key}-limbs`);
    expect(heard).toHaveBeenCalledTimes(2);
    applyWaterMoodConfig({ limbLight: 'once' });
    expect(waterMoodProgramKey()).toBe('');
    stop();
  });

  it('leaves every program and key as they were once it is off again, and changes the Rich ones while it is on', () => {
    setFaceLight('midday');
    setGlitter({ on: true });
    const water = new WaterSurface(source);
    const far = new FarFieldOcean();
    water.setLook('rich');
    far.setLook('rich');
    const draw = () => [compiled(water.mesh.material), compiled(far.mesh.material)];
    const before = draw();
    for (const { key, fragment } of before) expect(`${key}${fragment}`).not.toMatch(/mood/i);
    const heard = vi.fn(), stop = onWaterMoodChange(heard);
    applyWaterMoodConfig({ waterMood: 'bold' });
    applyWaterMoodConfig({ waterMood: 'bold' });
    expect(heard).toHaveBeenCalledTimes(1);
    const on = draw();
    for (const [k, { key, fragment, uniforms }] of on.entries()) {
      expect(key).toBe(before[k].key.replace(/(-pocket)?$/, '-mood$1'));
      expect(fragment).toContain('moodSun');
      expect(uniforms).toContain('waterMoodLight');
      // The foam lies over the mirror: glints and sky fade with it. The ripples in its holes are the water's, not calmed with it.
      for (const piece of ['F *= 1.0 - waterGlitterCover;', 'material.dfg = ( 1.0 - waterGlitterCover ) * waterSkyDfg;', 'moodFoamSun = max(']) expect(fragment.split(piece), piece).toHaveLength(2);
      expect(fragment).toMatch(/float gain = mix\( waterMoodRipple\.y, waterMoodRipple\.x, smoothstep\( 0\.08, 0\.3, steep \) \);/);
      // Its own values, never the game's: no name of a replaced uniform is left.
      expect(fragment).not.toMatch(/\bwater(Reflection|Chop|GlitterUnresolved|RippleMap)\b/);
    }
    // The light is worked out at the mesh's corners, from the water's own height; past the side edges from the band's.
    const count = (text: string, piece: string) => text.split(piece).length - 1;
    const band = bandShaders(on[0].vertex, on[0].fragment);
    expect([count(on[0].vertex, MOOD_READ), count(band.vertex, MOOD_READ)]).toEqual([1, 0]);
    expect(band.vertex.slice(band.vertex.indexOf('float moodRead('))).toMatch(/^float moodRead\( vec2 xz \) \{\s+float w = waterBandWeight/);
    for (const { vertex, fragment } of [on[0], band]) {
      expect(count(vertex, 'moodThrough( ray, ')).toBe(1);
      // The side it looks to is the ray's in the water; where a ripple bends the ray over, it looks to the other side as well.
      expect(count(vertex, 'moodProfile( vWaterWorld, moodSlope, moodRay.xz );')).toBe(1);
      expect(count(vertex, 'moodProfile( vWaterWorld, moodSlope, -moodDip );')).toBe(1);
      // The mirror's side is not made whole again between corners that look to two sides, and is set after the ripples' light.
      expect(count(fragment, 'moodDip = vMoodDip;')).toBe(1);
      expect(fragment.indexOf('moodDip = vMoodDip;')).toBeGreaterThan(fragment.indexOf('float moodBend = clamp('));
      expect(fragment).not.toContain('moodThrough(');
      expect(count(fragment, 'waterRollerToe( xz.x, time, roughness ) / len, -moodHeld, moodHeld )')).toBe(fragment.includes('waterRollerAt( vWaterWorld.xz') ? 1 : 0);
      for (const name of ['H', 'Dip', 'Sun', 'Sky', 'Back', 'SunTilt', 'BackTilt']) expect([vertex, fragment].map((text) => new RegExp(`varying vec\\d vMood${name};`).test(text)), name).toEqual([true, true]);
    }
    // The far sea has no wave to look into, and nothing at its corners.
    expect(on[1].vertex).toBe(before[1].vertex);
    applyWaterMoodConfig(undefined);
    stop();
    // The uniforms stay handed over (`keptUniforms.ts`); the programs and their keys are today's to the letter.
    const text = ({ vertex, fragment, key }: ReturnType<typeof compiled>) => ({ vertex, fragment, key });
    expect(draw().map(text)).toEqual(before.map(text));
  });

  it('leaves out what is not seen: the bed\'s light where the bed is faded away, the streaks\' blur', () => {
    setFaceLight('midday');
    setGlitter({ on: true });
    vi.stubGlobal('location', { search: '?bedFade=flat&bedDetail=on&causticSun=on&faceStreaks=on' });
    const config = surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false);
    applyLookSwitches(config);
    applyBedFadeConfig(config);
    const water = new WaterSurface(source);
    water.setLook('rich');
    const streaks = /\n\s*waterSlope \+= faceStreakSlope\(/;
    expect(compiled(water.mesh.material).fragment).toMatch(streaks);
    applyWaterMoodConfig({ waterMood: 'bold' });
    const { fragment } = compiled(water.mesh.material);
    expect(fragment).not.toMatch(streaks);
    expect(fragment).toContain('if ( waterBedFaded( vWaterDepth ) < 1.0 && vWaterDepth > 0.0');
    // The bed's fade leaves its light out by itself now (`bedFade.ts`), so the light finds nothing left to do there.
    expect(fragment).toMatch(/if \( waterBedFaded\( vWaterDepth \) < 1\.0 \) waterBedLight = caustic/);
    expect(fragment).toMatch(/waterBodyReflectanceLit\( [^;]+, waterBedLight \);/);
    expect(fragment.split('waterBedFaded( vWaterDepth ) < 1.0')).toHaveLength(3);
    applyBedFadeConfig({});
    applyLookSwitches({});
  });

  it('lies over the live foam\'s lace, thin foam or not: one mirror line, the mood\'s own, and the lace\'s again without the mood', () => {
    setFaceLight('midday');
    setGlitter({ on: true });
    const thin = lookSwitchState.thinFoam;
    try {
      for (const thinFoam of [false, true]) for (const roller of [false, true]) {
        lookSwitchState.thinFoam = thinFoam;
        applyWaterMoodConfig(undefined);
        const water = new WaterSurface(roller ? { ...source, rollerColumns: 12, writeRoller: () => 0 } : source);
        water.setOptics(SPOT_OPTICS.canyon);
        water.setLook('rich');
        const mirrors = () => compiled(water.mesh.material).fragment.match(/^\s*material\.dfg = .*waterSkyDfg.*;$/gm)!.map((line) => line.trim());
        water.setFoamLace(true);
        const laced = compiled(water.mesh.material).fragment;
        expect(mirrors()).toEqual(['material.dfg = waterSkyDfg * ( 1.0 - 1.0000 * waterGlitterCover );']);
        applyWaterMoodConfig({ waterMood: 'bold' });
        const { fragment } = compiled(water.mesh.material);
        expect(fragment).toContain('foamLaceCover(');
        expect(fragment).toContain('moodSun');
        expect(mirrors()).toEqual([MOOD_MIRROR]);
        applyWaterMoodConfig(undefined);
        expect(compiled(water.mesh.material).fragment).toBe(laced);
      }
    } finally { lookSwitchState.thinFoam = thin; }
  });

  it('goes off and on at once with its row, never on without the switch, and only over the program it is built on', () => {
    setFaceLight('midday');
    setGlitter({ on: true });
    const heard = vi.fn(), stop = onWaterMoodChange(heard);
    setWaterMoodWanted(false);
    setWaterMoodWanted(true);
    expect([waterMood.on, heard.mock.calls.length]).toEqual([false, 0]);
    applyWaterMoodConfig({ waterMood: 'bold' });
    expect(waterMood.on).toBe(true);
    setWaterMoodWanted(false);
    expect(waterMood.on).toBe(false);
    // The next sea keeps the row's word.
    applyWaterMoodConfig(undefined);
    applyWaterMoodConfig({ waterMood: 'bold' });
    expect(waterMood.on).toBe(false);
    setWaterMoodWanted(true);
    expect([waterMood.on, heard.mock.calls.length]).toEqual([true, 3]);
    // Medium's lite road and an address without the face light: today's picture whole, not a new sky over today's water.
    setGlitter({ on: false, lite: true });
    expect(waterMood.on).toBe(false);
    setGlitter({ on: true });
    expect(waterMood.on).toBe(true);
    setFaceLight('off');
    expect(waterMood.on).toBe(false);
    stop();
    // The page hands the row over with every other graphics setting, as it starts and at every change.
    expect(readFileSync(new URL('../../main.ts', import.meta.url), 'utf8')).toContain('\n    setWaterMoodWanted(resolved.bigWaveLight);');
  });

  it('lights the board\'s spray, and gives it today\'s text back', () => {
    setFaceLight('midday');
    setGlitter({ on: true });
    const fan = new BoardFanMesh() as unknown as Record<'streakMesh' | 'mistMesh', { material: { vertexShader: string } }>;
    const text = () => [fan.streakMesh.material.vertexShader, fan.mistMesh.material.vertexShader];
    const before = text();
    applyWaterMoodConfig({ waterMood: 'bold' });
    expect(text()).toEqual([moodFanLight(before[0], 'streaks', true), moodFanLight(before[1], 'mist', true)]);
    expect(text()[0]).toContain('moodThin');
    applyWaterMoodConfig(undefined);
    expect(text()).toEqual(before);
    expect(() => moodFanLight('void main() {}', 'mist', true)).toThrow('no light to change');
  });

  it('leaves a program it does not know alone', () => {
    const shader = { uniforms: {}, vertexShader: 'v', fragmentShader: 'void main() {}' };
    moodRewrite(shader, 'tank');
    expect(shader).toEqual({ uniforms: {}, vertexShader: 'v', fragmentShader: 'void main() {}' });
  });

  it('puts the photo\'s sun at the mood\'s height, and gives the ripples their own even map', () => {
    const power = moodSkyPower(48, 30), shown = 90 * (1 - (1 - 30 / 90) ** power);
    expect(shown).toBeCloseTo(48, 6);
    const map = moodRippleMap();
    expect(map.image.width).toBe(256);
    expect(moodRippleMap()).toBe(map);
  });
});
