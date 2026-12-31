import { readFileSync } from 'node:fs';
import { ShaderLib, type Material, type WebGLProgramParametersWithUniforms } from 'three';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { surfZoneConfigFor } from '../../game/PhysicalMode';
import { physicalSettingsFor } from '../../game/SurfConditions';
import { FarFieldOcean } from '../FarFieldOcean';
import { WaterSurface, type SurfaceSource } from '../WaterSurface';
import { SPOT_OPTICS } from '../waterOptics';
import { setFaceLight } from './faceLight';
import { CHOP_SWING, glintEdgeConfig } from './glintEdge';
import { glitterMode, setGlitter } from './glitter';
import { applyMoodHoursConfig, setMoodHour } from './moodHours';
import { applyWaterMoodConfig, waterMood, waterMoodProgramKey } from './waterMood';

const SWUNG = '* 1.7' + CHOP_SWING + ';', STRAIGHT = '* 1.7;';
const sea = (config: { waterMood?: 'bold'; moodHours?: 'on'; glintEdge?: 'soft' }) => {
  setFaceLight('midday');
  setGlitter({ on: true });
  applyWaterMoodConfig(config);
  applyMoodHoursConfig(config);
};
const grid = { xMin: -20, zMin: -40, spacing: 1, nx: 41, nz: 31 };
const source: SurfaceSource = { grid, time: 0, bedRevision: 0, write: () => {}, writeBed: () => {}, cubic: true, writeAeration: () => {}, writeFlow: () => {} };

describe('?glintEdge=soft: the glitter ends on no straight crest of the wind chop at midday', () => {
  const glitter = { ...glitterMode };
  afterEach(() => {
    setMoodHour('midday');
    applyWaterMoodConfig(undefined);
    applyMoodHoursConfig(undefined);
    setFaceLight('off');
    setGlitter(glitter);
    vi.unstubAllGlobals();
  });

  it('is off without the switch, acts only where the big-wave light is, and a room pins it absent', () => {
    expect([glintEdgeConfig({ waterMood: 'bold' }, ''), glintEdgeConfig({ waterMood: 'bold' }, '?glintEdge=on'), glintEdgeConfig({}, '?glintEdge=soft')]).toEqual([{}, {}, {}]);
    expect(glintEdgeConfig({ waterMood: 'bold' }, '?glintEdge= Soft ')).toEqual({ glintEdge: 'soft' });
    const canyon = physicalSettingsFor('canyon', { swell: 'big', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' });
    for (const [search, soft] of [['?waterMood=bold', undefined], ['?waterMood=bold&glintEdge=soft', 'soft'], ['?glintEdge=soft&waterMood=off', undefined]] as const) {
      vi.stubGlobal('location', { search });
      expect(surfZoneConfigFor(canyon, 5, false).glintEdge, search).toBe(soft);
    }
    expect(readFileSync(new URL('../../main.ts', import.meta.url), 'utf8')).toContain('glintEdge: undefined');
  });

  it('changes one line of midday\'s programs, near and far, and nothing without the switch', () => {
    const water = new WaterSurface(source), far = new FarFieldOcean();
    for (const mesh of [water, far]) mesh.setLook('rich');
    water.setOptics(SPOT_OPTICS.canyon);
    const programs = () => [water, far].map(({ mesh }) => {
      const shader = { uniforms: {} as Record<string, unknown>, vertexShader: ShaderLib.physical.vertexShader, fragmentShader: ShaderLib.physical.fragmentShader };
      (mesh.material as Material).onBeforeCompile(shader as unknown as WebGLProgramParametersWithUniforms, undefined as never);
      return shader.fragmentShader;
    });
    sea({ waterMood: 'bold', moodHours: 'on' });
    const plain = programs(), key = waterMoodProgramKey();
    for (const program of plain) expect([program.includes(STRAIGHT), program.includes(CHOP_SWING)]).toEqual([true, false]);
    sea({ waterMood: 'bold', moodHours: 'on', glintEdge: 'soft' });
    expect([waterMood.softGlint, waterMoodProgramKey()]).toEqual([true, `${key}-softGlint`]);
    const soft = programs();
    for (const program of soft) expect([program.includes(STRAIGHT), program.includes(SWUNG)]).toEqual([false, true]);
    expect(soft.map((program) => program.replaceAll(CHOP_SWING, ''))).toEqual(plain);
    // Dawn and sunset have the swing already: the switch adds nothing there.
    setMoodHour('sunset');
    const low = programs();
    expect([waterMood.softGlint, waterMoodProgramKey()]).toEqual([false, `${key}-hours`]);
    sea({ waterMood: 'bold', moodHours: 'on' });
    expect(programs()).toEqual(low);
    // Without the big-wave light it does nothing.
    sea({ glintEdge: 'soft' });
    expect([waterMood.softGlint, waterMoodProgramKey()]).toEqual([false, '']);
    for (const program of programs()) expect(program.includes(CHOP_SWING)).toBe(false);
    water.dispose();
    far.dispose();
  });
});
