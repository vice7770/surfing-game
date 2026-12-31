import { readFileSync } from 'node:fs';
import { MeshStandardMaterial, ShaderLib, type Material, type Mesh, type WebGLProgramParametersWithUniforms } from 'three';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { gameSearch } from '../../devTools';
import { surfZoneConfigFor } from '../../game/PhysicalMode';
import { physicalSettingsFor, type PoolWavesChoice } from '../../game/SurfConditions';
import { lessonConfig, schoolWave } from '../../game/school/lessonWave';
import type { SurfZoneConfig } from '../../wave/SurfZoneSimulation';
import { PoolScenery } from '../PoolScenery';
import { WaterSurface, type SurfaceSource } from '../WaterSurface';
import { SPOT_OPTICS } from '../waterOptics';
import { setFaceLight } from './faceLight';
import { foamAlbedoMode, setFoamAlbedo } from './foamAlbedo';
import { glitterMode, setGlitter } from './glitter';
import { MOOD_HOURS, POOL_HOURS, applyMoodHoursConfig, hourLight, moodLight, setMoodHour } from './moodHours';
import { poolSkyConfig, poolSkyFor, poolSkySwitch } from './poolSky';
import { applyWaterMoodConfig, moodByHour, setWaterMoodWanted, waterMood, waterMoodProgramKey, waterMoodUniforms } from './waterMood';

const LIST = '?waterMood=bold&moodHours=on&limbLight=once&glintEdge=soft&air=sun&foamLight=snow&poolSea=new';
const pool = (waves?: PoolWavesChoice) => physicalSettingsFor('pool', { swell: 'medium', tide: 'mid', wind: 'calm', time: 'sunset', ...(waves ? { waves } : {}) }, { stage: 2, compute: 'cpu' });
const canyon = physicalSettingsFor('canyon', { swell: 'big', tide: 'mid', wind: 'calm', time: 'sunset' }, { stage: 2, compute: 'cpu' });
const built = (search: string, settings = pool(), overrides: Partial<SurfZoneConfig> = {}) => { vi.stubGlobal('location', { search }); return surfZoneConfigFor(settings, 5, false, overrides); };
/** What of a config draws the light. */
const light = ({ poolSky, poolSea, waterMood: mood, moodHours, limbLight, glintEdge, air, foamLight }: SurfZoneConfig) => ({ poolSky, poolSea, mood, moodHours, limbLight, glintEdge, air, foamLight });
const NONE = { poolSky: undefined, poolSea: undefined, mood: undefined, moodHours: undefined, limbLight: undefined, glintEdge: undefined, air: undefined, foamLight: undefined };
/** A sea as the page starts it: its config, then the hour. */
const sea = (config: Partial<SurfZoneConfig> | undefined, hour: 'dawn' | 'midday' | 'sunset') => { applyWaterMoodConfig(config); applyMoodHoursConfig(config); setMoodHour(hour); };

describe('?poolSky=low|all: the evening sky and its light on the pool\'s practice waves', () => {
  const glitter = { ...glitterMode };
  afterEach(() => {
    sea(undefined, 'midday');
    setWaterMoodWanted(true);
    setFaceLight('off');
    setGlitter(glitter);
    vi.unstubAllGlobals();
  });

  it('reads `low` and `all`, and acts only beside the light and its hours', () => {
    for (const search of ['', '?poolSky', '?poolSky=on', '?poolSky=off', '?poolsky=low']) expect(poolSkySwitch(search), search).toBeUndefined();
    expect([poolSkySwitch('?poolSky= Low '), poolSkySwitch('?poolSky=all')]).toEqual(['low', 'all']);
    expect(poolSkyConfig('?poolSky=low&moodHours=on&waterMood=bold')).toEqual({ poolSky: 'low', waterMood: 'bold' });
    for (const search of ['?poolSky=low', '?poolSky=low&waterMood=bold', '?waterMood=bold&moodHours=on']) expect(poolSkyConfig(search), search).toEqual({});
    expect(poolSkyFor('midday', `${LIST}&poolSky=low`)).toEqual({});
    for (const [hour, mode] of [['dawn', 'low'], ['sunset', 'low'], ['midday', 'all']] as const) expect(poolSkyFor(hour, `${LIST}&poolSky=${mode}`), `${hour} ${mode}`).toMatchObject({ waterMood: 'bold' });
  });

  it('is on in the page`s own list at dawn and sunset, beside the hours it needs, and one word leaves it out', () => {
    expect(readFileSync(new URL('../../../index.html', import.meta.url), 'utf8')).toMatch(/\bmoodHours=on poolSky=low\b/);
    const list = 'waterMood=bold&moodHours=on&poolSky=low';
    expect(poolSkySwitch(gameSearch('', list))).toBe('low');
    expect(poolSkySwitch(gameSearch('?without=poolsky', list))).toBeUndefined();
    expect(gameSearch('?without=poolsky', list)).toContain('moodHours=on');
  });

  it('reaches the practice waves alone: not the Peeling tube, the other tubes, the Canyon, a lesson or a room', () => {
    expect(light(built(LIST))).toEqual(NONE);
    for (const mode of ['low', 'all']) expect(light(built(`${LIST}&poolSky=${mode}`)), mode).toEqual({ ...NONE, poolSky: mode, mood: 'bold', moodHours: 'on', limbLight: 'once', glintEdge: 'soft' });
    for (const settings of [pool('peeling'), pool('barrel'), pool('thrown'), canyon]) expect(built(`${LIST}&poolSky=all`, settings)).toEqual(built(LIST, settings));
    const lesson = lessonConfig(schoolWave());
    expect(built(`${LIST}&poolSky=all`, pool(), lesson)).toEqual(built(LIST, pool(), lesson));
    expect(readFileSync(new URL('../../main.ts', import.meta.url), 'utf8')).toContain(' poolSea: undefined, moodHours: undefined, poolSky: undefined,');
  });

  it('with `low` comes at dawn and sunset and goes at midday, whatever stood before; with `all` it stays; the Canyon knows nothing of it', () => {
    setFaceLight('midday');
    setGlitter({ on: true });
    const low = { poolSky: 'low', waterMood: 'bold', moodHours: 'on' } as const;
    sea(low, 'sunset');
    expect([waterMood.on, waterMood.hours, moodByHour()]).toEqual([true, true, true]);
    setMoodHour('midday');
    expect([waterMood.on, waterMood.hours, waterMoodProgramKey()]).toEqual([false, false, '']);
    setMoodHour('dawn');
    expect([waterMood.on, waterMood.hours]).toEqual([true, true]);
    setWaterMoodWanted(false);
    expect(waterMood.on).toBe(false);
    setWaterMoodWanted(true);
    sea({ ...low, poolSky: 'all' }, 'midday');
    expect([waterMood.on, waterMood.hours, moodByHour()]).toEqual([true, false, false]);
    sea({ waterMood: 'bold', moodHours: 'on' }, 'midday');
    expect([waterMood.on, moodByHour()]).toEqual([true, false]);
    sea({}, 'sunset');
    expect([waterMood.on, moodByHour()]).toEqual([false, false]);
  });

  it('has numbers of its own at dawn and sunset, and leaves the others theirs', () => {
    for (const hour of ['dawn', 'midday', 'sunset'] as const) {
      // The photo is brought down for the Canyon's sun (`moodSky.ts`): only its way round may differ.
      expect(POOL_HOURS[hour].sunElevation, hour).toBe(MOOD_HOURS[hour].sunElevation);
      expect([MOOD_HOURS[hour].bodyGain, ...MOOD_HOURS[hour].land], hour).toEqual([1, 1, 1, 1]);
    }
    expect(POOL_HOURS.midday).toBe(MOOD_HOURS.midday);
    // In the picture of the game's own camera, which looks some 20 degrees to the right and 37 to each side.
    for (const hour of ['dawn', 'sunset'] as const) expect(Math.abs(POOL_HOURS[hour].sunAzimuth - 20), hour).toBeLessThan(34);
    setFaceLight('midday');
    setGlitter({ on: true });
    const canyonsea = { waterMood: 'bold', moodHours: 'on' } as const, mirror = () => waterMoodUniforms.waterMoodSea.value.toArray();
    sea(canyonsea, 'dawn');
    const before = mirror();
    sea({ ...canyonsea, poolSky: 'low' }, 'dawn');
    expect([moodLight(), hourLight('sunset')]).toEqual([POOL_HOURS.dawn, POOL_HOURS.sunset]);
    expect(mirror()).toEqual(POOL_HOURS.dawn.water.waterMoodSea);
    sea(canyonsea, 'dawn');
    expect([moodLight(), mirror()]).toEqual([MOOD_HOURS.dawn, before]);
    sea({ ...canyonsea, poolSky: 'low' }, 'sunset');
    sea(undefined, 'midday');
    expect(mirror()).toEqual([0.23, 0.33, 0.41]);
  });

  it('paints the plain deck with the hour, and gives the Peeling tube its colours as they are', () => {
    const bounds = { xMin: -10, xMax: 10, zBack: -20, zFront: 20, deck: 0.6, floor: 2 }, scenery = new PoolScenery();
    const colours = () => scenery.group.children.map((child) => ((child as Mesh).material as MeshStandardMaterial).color.toArray());
    scenery.show(bounds);
    const own = colours();
    scenery.tint(POOL_HOURS.dawn.land);
    expect(colours()[0][0]).toBeCloseTo(own[0][0] * 0.47, 10);
    scenery.tint(MOOD_HOURS.dawn.land);
    expect(colours()).toEqual(own);
    const deck = (pool: PoolScenery) => { pool.show(bounds, true); return [...(pool.group.children[0] as unknown as { instanceColor: { array: Float32Array } }).instanceColor.array]; };
    scenery.tint(POOL_HOURS.sunset.land);
    expect(deck(scenery)).toEqual(deck(new PoolScenery()));
  });

  it('lights the practice foam as white, and the other seas keep the foam they have', () => {
    for (const hour of ['dawn', 'midday', 'sunset'] as const) expect(MOOD_HOURS[hour].white, hour).toBeUndefined();
    const water = new WaterSurface({ grid: { xMin: -4, zMin: -4, spacing: 1, nx: 9, nz: 9 }, time: 0, bedRevision: 0, write: () => {}, writeBed: () => {} } as SurfaceSource), albedo = foamAlbedoMode.value, colour = () => (water.materialUniforms.waterFoamColor.value as { toArray(): number[] }).toArray(), own = colour();
    for (const hour of ['dawn', 'sunset'] as const) {
      const white = POOL_HOURS[hour].white!;
      // No green in it, which a yellow sun turned to olive.
      expect(white[1], hour).toBeLessThanOrEqual(Math.max(white[0], white[2]));
      water.tintFoam(white);
      expect(colour()).toEqual([...white]);
    }
    // Another albedo of the foam meanwhile takes nothing of it, and gives the sea its own again.
    setFoamAlbedo(albedo === 'on' ? 'off' : 'on');
    expect(colour()).toEqual([...POOL_HOURS.sunset.white!]);
    setFoamAlbedo(albedo);
    water.tintFoam(undefined);
    expect(colour()).toEqual(own);
  });

  it('fits the pool\'s water, whose foam and floor are not the Canyon\'s; without the light its program is the one it was', () => {
    setFaceLight('midday');
    setGlitter({ on: true });
    const grid = { xMin: -20, zMin: -40, spacing: 1, nx: 41, nz: 31 };
    const source: SurfaceSource = { grid, time: 0, bedRevision: 0, write: () => {}, writeBed: () => {}, cubic: true, writeAeration: () => {}, writeFlow: () => {} };
    const water = new WaterSurface(source);
    water.setLook('rich');
    water.setOptics(SPOT_OPTICS.pool);
    const program = () => {
      const shader = { uniforms: {}, vertexShader: ShaderLib.physical.vertexShader, fragmentShader: ShaderLib.physical.fragmentShader }, material = water.mesh.material as Material;
      material.onBeforeCompile(shader as unknown as WebGLProgramParametersWithUniforms, undefined as never);
      return `${material.customProgramCacheKey()}\n${shader.vertexShader}\n${shader.fragmentShader}`;
    };
    const low = { poolSky: 'low', waterMood: 'bold', moodHours: 'on', limbLight: 'once' } as const;
    sea(undefined, 'midday');
    const today = program();
    sea(low, 'midday');
    expect(program()).toBe(today);
    sea(low, 'sunset');
    for (const part of ['moodThrough', 'hourFoam', '-mood']) expect(program(), part).toContain(part);
    sea(undefined, 'midday');
    expect(program()).toBe(today);
  });
});
