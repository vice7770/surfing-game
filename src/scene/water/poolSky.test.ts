import { readFileSync } from 'node:fs';
import { ShaderLib, type Material, type WebGLProgramParametersWithUniforms } from 'three';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { surfZoneConfigFor } from '../../game/PhysicalMode';
import { physicalSettingsFor, type PoolWavesChoice } from '../../game/SurfConditions';
import { lessonConfig, schoolWave } from '../../game/school/lessonWave';
import type { SurfZoneConfig } from '../../wave/SurfZoneSimulation';
import { WaterSurface, type SurfaceSource } from '../WaterSurface';
import { SPOT_OPTICS } from '../waterOptics';
import { setFaceLight } from './faceLight';
import { glitterMode, setGlitter } from './glitter';
import { applyMoodHoursConfig, setMoodHour } from './moodHours';
import { poolSkyConfig, poolSkyFor, poolSkySwitch } from './poolSky';
import { applyWaterMoodConfig, moodByHour, setWaterMoodWanted, waterMood, waterMoodProgramKey } from './waterMood';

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
