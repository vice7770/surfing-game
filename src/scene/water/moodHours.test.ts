import { readFileSync } from 'node:fs';
import { Color, ShaderLib, Texture, Vector4, type Material, type WebGLProgramParametersWithUniforms } from 'three';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { surfZoneConfigFor } from '../../game/PhysicalMode';
import { TIMES, physicalSettingsFor } from '../../game/SurfConditions';
import { PhotoSky, type SkyEntry, type TimeOfDay } from '../PhotoSky';
import { BoardFanMesh } from '../BoardFanMesh';
import { SprayPoints } from '../SprayPoints';
import { WaterSurface, type SurfaceSource } from '../WaterSurface';
import { moodSkyLoads } from '../moodSky';
import { SPOT_OPTICS } from '../waterOptics';
import { GROOVE_LOOK, grooveUniforms } from './boardGrooveGlsl';
import { canyonLipLight } from './canyonLip';
import { setFaceLight } from './faceLight';
import { glitterMode, setGlitter } from './glitter';
import { CHOP_SWING } from './glintEdge';
import { hourDropSun, hourFoamSky, hourFoamSun, hourFoamUniforms, hourLipSun, hourTintUniforms, hourUnderUniforms, hourWhite, withHourTints } from './hourTints';
import { MOOD_HOURS, applyMoodHoursConfig, hourSand, moodHourOf, moodHours, moodHoursConfig, moodHoursSwitch, setMoodHour } from './moodHours';
import { POOL_MOOD, applyPoolLight } from './poolLight';
import { WATER_MOOD, applyWaterMoodConfig, setWaterMoodWanted, waterMood, waterMoodProgramKey, waterMoodUniforms } from './waterMood';

const HOURS = ['dawn', 'midday', 'sunset'] as const;
const values = () => Object.fromEntries(Object.entries(waterMoodUniforms).filter(([name]) => name !== 'moodRippleTile').map(([name, { value }]) => [name, typeof value === 'number' ? value : (value as unknown as Vector4).toArray()]));
const tints = () => [hourTintUniforms.hourSky.value.toArray(), hourTintUniforms.hourSun.value, hourLipSun.toArray(), hourFoamUniforms.hourFoam.value.toArray(), hourUnderUniforms.hourUnder.value.toArray(), grooveUniforms.grooveLight.value.z];
const NONE = [[1, 1, 1], 1, [1, 1, 1], [1, 1], [3, 1], GROOVE_LOOK.wall];
const midday = values();
/** A sea in the big-wave light, with the hours or without. */
const sea = (hours: boolean) => {
  setFaceLight('midday');
  setGlitter({ on: true });
  const config = { waterMood: 'bold' as const, ...(hours ? { moodHours: 'on' as const } : {}) };
  applyWaterMoodConfig(config);
  applyMoodHoursConfig(config);
};

describe('?moodHours=on: the big-wave light at dawn and at sunset', () => {
  const glitter = { ...glitterMode };
  afterEach(() => {
    setMoodHour('midday');
    applyWaterMoodConfig(undefined);
    applyPoolLight(false);
    applyMoodHoursConfig(undefined);
    setWaterMoodWanted(true);
    setFaceLight('off');
    setGlitter(glitter);
    vi.unstubAllGlobals();
  });

  it('reads only `on`, goes only with the light, and is never in a room', () => {
    for (const search of ['', '?moodHours', '?moodHours=off', '?moodhours=on']) expect(moodHoursSwitch(search), search).toBe(false);
    expect(moodHoursConfig({ waterMood: 'bold' }, '?moodHours= On ')).toEqual({ moodHours: 'on' });
    expect(moodHoursConfig({}, '?moodHours=on')).toEqual({});
    const canyon = physicalSettingsFor('canyon', { swell: 'big', tide: 'mid', wind: 'calm', time: 'sunset' }, { stage: 2, compute: 'cpu' });
    for (const [search, on] of [['?waterMood=bold', undefined], ['?moodHours=on', undefined], ['?waterMood=bold&moodHours=on', 'on']] as const) {
      vi.stubGlobal('location', { search });
      expect(surfZoneConfigFor(canyon, 5, false).moodHours, search).toBe(on);
    }
    expect(readFileSync(new URL('../../main.ts', import.meta.url), 'utf8')).toContain('moodHours: undefined');
  });

  it('knows the hour from the game\'s own suns', () => {
    for (const time of HOURS) expect(moodHourOf({ height: TIMES[time].sunHeight, direction: TIMES[time].sunDirection }), time).toBe(time);
  });

  it('gives each hour its own photo and the sun its own height, and loads no other photo', async () => {
    const entry = (timeOfDay: TimeOfDay, elevation: number): SkyEntry => ({ id: timeOfDay, timeOfDay, hdr: `${timeOfDay}.hdr`, background: `${timeOfDay}.jpg`, sun: { direction: [Math.cos(elevation), Math.sin(elevation), 0], irradiance: [1, 1, 1] }, skyIrradiance: 1 });
    const photos = [entry('dawn', 0.037), entry('midday', 0.836), entry('sunset', 0.106)];
    const base = { manifest: async () => photos, sky: () => Promise.reject(new Error('the photo as it is')) };
    for (const time of HOURS) {
      const asked: string[] = [], loads = moodSkyLoads(undefined as never, base, undefined, undefined, true);
      const sky = new PhotoSky(undefined as never, 'assets/', { ...loads, sky: async ({ timeOfDay }) => { asked.push(timeOfDay); return { environment: new Texture(), background: new Texture(), dispose: () => {} }; } });
      const { sunElevation, sunAzimuth } = MOOD_HOURS[time];
      await sky.fetchAhead(sunElevation);
      await sky.select(sunElevation, sunAzimuth);
      expect([time, asked, sky.timeOfDay]).toEqual([time, [time], time]);
      expect((Math.asin(sky.sunDirection.y) * 180) / Math.PI).toBeCloseTo(sunElevation, 4);
      sky.dispose();
    }
    // Without the switch there is the midday photo alone, as before.
    expect((await moodSkyLoads(undefined as never, base).manifest()).map((sky) => sky.timeOfDay)).toEqual(['midday']);
  });

  it('leaves midday every number it has, and gives them back after another hour', () => {
    expect(MOOD_HOURS.midday).toMatchObject({ ...WATER_MOOD, shadow: 1, water: {}, tube: {} });
    sea(true);
    expect([values(), tints()]).toEqual([midday, NONE]);
    for (const hour of ['dawn', 'sunset'] as const) {
      setMoodHour(hour);
      expect(values().waterMoodSea).toEqual(MOOD_HOURS[hour].water.waterMoodSea);
      expect(tints()).toEqual([MOOD_HOURS[hour].shade, MOOD_HOURS[hour].thrown, MOOD_HOURS[hour].lip, MOOD_HOURS[hour].foam, [MOOD_HOURS[hour].riderSky, MOOD_HOURS[hour].glow], MOOD_HOURS[hour].wall]);
      setMoodHour('midday');
      expect([values(), tints()], hour).toEqual([midday, NONE]);
    }
  });

  it('gives the Peeling tube its own midday numbers back too', () => {
    applyPoolLight(true);
    applyMoodHoursConfig({ moodHours: 'on' });
    const pool = values();
    expect(pool.waterMoodLight).toEqual((POOL_MOOD.waterMoodLight as Vector4).toArray());
    setMoodHour('sunset');
    expect(values().waterMoodLight).not.toEqual(pool.waterMoodLight);
    setMoodHour('midday');
    expect(values()).toEqual(pool);
  });

  it('tints nothing once the player turns the big-wave light off', () => {
    sea(true);
    setMoodHour('sunset');
    expect(tints()).not.toEqual(NONE);
    setWaterMoodWanted(false);
    expect(tints()).toEqual(NONE);
    setWaterMoodWanted(true);
    expect(tints()).not.toEqual(NONE);
  });

  it('darkens the painted sand at dawn and sunset, on the Canyon only, and only under the light', () => {
    sea(true);
    expect(hourSand(true)).toEqual([1, 1, 1]);
    for (const hour of ['dawn', 'sunset'] as const) {
      setMoodHour(hour);
      expect(hourSand(true)).toEqual(MOOD_HOURS[hour].sand);
      expect(Math.max(...hourSand(true))).toBeLessThan(0.7);
      expect(hourSand(false)).toEqual([1, 1, 1]);
      applyPoolLight(true);
      expect(hourSand(true)).toEqual([1, 1, 1]);
      applyPoolLight(false);
    }
  });

  it('changes the programs only with the switch and a low sun: the water\'s flat foam and the lip', () => {
    const grid = { xMin: -20, zMin: -40, spacing: 1, nx: 41, nz: 31 };
    const source: SurfaceSource = { grid, time: 0, bedRevision: 0, write: () => {}, writeBed: () => {}, cubic: true, writeAeration: () => {}, writeFlow: () => {} };
    const water = new WaterSurface(source);
    water.setLook('rich');
    water.setOptics(SPOT_OPTICS.canyon);
    const program = () => {
      const shader = { uniforms: {} as Record<string, unknown>, vertexShader: ShaderLib.physical.vertexShader, fragmentShader: ShaderLib.physical.fragmentShader };
      (water.mesh.material as Material).onBeforeCompile(shader as unknown as WebGLProgramParametersWithUniforms, undefined as never);
      return shader.fragmentShader;
    };
    sea(false);
    const [plain, key] = [program(), waterMoodProgramKey()];
    expect([waterMood.hours, plain.includes('hourFoam'), withHourTints(canyonLipLight, 'lip')]).toEqual([false, false, canyonLipLight]);
    // At midday they are to the letter those without the switch: a product with 1 is rounded another way in some pixels.
    sea(true);
    expect([waterMood.hours, waterMoodProgramKey(), program(), withHourTints(canyonLipLight, 'lip')]).toEqual([false, key, plain, canyonLipLight]);
    setMoodHour('dawn');
    const own = program();
    expect([waterMood.hours, waterMoodProgramKey()]).toEqual([true, `${key}-hours`]);
    expect(own.split('hourUnder.y * 0.18 * waterFresh')).toHaveLength(2);
    // No endless straight crest of the wind chop: the sun's road ended on it in an upright line.
    expect(plain.split('* 1.7;').length).toBeGreaterThan(1);
    expect(own).not.toContain('* 1.7;');
    expect(plain).not.toContain(CHOP_SWING);
    // The same program but for the chop's swing, the foam's two shares and its glow against the sun.
    expect(own.replaceAll(CHOP_SWING, '').replace('uniform vec2 hourFoam;\nuniform vec2 hourUnder;\n', '').replace('hourUnder.y * ', '').replace('hourFoam.x * ', '').replace('vec3( hourFoam.y )', 'vec3( 1.0 )')).toBe(plain);
    expect(withHourTints(canyonLipLight, 'lip').replaceAll('hourSun * ', '').replaceAll(' * hourSky', '').replaceAll('hourSky * ', '')).toBe(canyonLipLight);
    water.dispose();
  });

  it('hands the drops and the foam\'s pieces their light: at midday to the last digit', () => {
    const sun = () => new Color(2.7821, 2.3895, 1.7833), water = { waterSunRadiance: { value: sun() } };
    const white = [0.94, 0.97, 1] as const, points = new SprayPoints(4), fan = new BoardFanMesh();
    const drops = () => [points.mesh.material.uniforms.sprayColor.value as number[], (points.mesh.material.uniforms.spraySunRadiance.value as Color).toArray()];
    sea(true);
    expect([hourWhite(white), hourDropSun(sun()).toArray(), (hourFoamSun(water).waterSunRadiance.value as Color).toArray(), hourFoamSky(0.605)]).toEqual([[...white], sun().toArray(), sun().toArray(), 0.605]);
    points.setSun(new Vector4(0, 1, 0) as never, sun());
    fan.setSun(new Vector4(0, 1, 0) as never, sun());
    expect(drops()).toEqual([[...white], sun().toArray()]);
    setMoodHour('sunset');
    points.setSun(new Vector4(0, 1, 0) as never, sun());
    const { shade, thrown, foam } = MOOD_HOURS.sunset, [colour, light] = drops();
    colour.forEach((value, k) => {
      expect(value).toBeCloseTo(white[k] * shade[k], 9);
      expect(value * light[k]).toBeCloseTo(white[k] * thrown * sun().toArray()[k], 9);
    });
    expect((hourFoamSun(water).waterSunRadiance.value as Color).r).toBeCloseTo(2.7821 * foam[0], 9);
    expect(moodHours).toEqual({ on: true, hour: 'sunset' });
  });
});
