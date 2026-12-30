import { readFileSync } from 'node:fs';
import { MeshStandardMaterial, ShaderLib, Vector3, type Material, type WebGLProgramParametersWithUniforms } from 'three';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { surfZoneConfigFor } from '../../game/PhysicalMode';
import { physicalSettingsFor } from '../../game/SurfConditions';
import { EdgeBand } from '../EdgeBand';
import { FarFieldOcean } from '../FarFieldOcean';
import { LipSheetMesh } from '../LipSheetMesh';
import { SprayPoints } from '../SprayPoints';
import { airFragment, hourFragment } from '../moodSky';
import { WaterSurface, type SurfaceSource } from '../WaterSurface';
import { SPOT_OPTICS } from '../waterOptics';
import { AIR_HOURS, AIR_OUTPUT, airDepth, airFragmentPars, airLandPars, airLobe, airLoss, airLow, airShare, airSunConfig, airSunSwitch, airVertexPars, applyAirSun } from './airSun';
import { setFaceLight } from './faceLight';
import { glitterMode, setGlitter } from './glitter';
import { hazeMaterial, setHazeLandLook } from './hazeLand';
import { HAZE_EXTINCTION, WATER_HAZE_OUTPUT, hazeAmount, horizonHazeUniforms, waterHazeFragmentPars, waterHazeVertexPars } from './horizonHaze';
import { applyMoodHoursConfig, setMoodHour } from './moodHours';
import { applyWaterMoodConfig, setWaterMoodWanted, waterMood, waterMoodProgramKey } from './waterMood';

const HOURS = ['dawn', 'sunset'] as const;
/** The Canyon in the big-wave light with its hours, with the air or without. */
const sea = (air: boolean) => {
  setFaceLight('midday');
  setGlitter({ on: true });
  const config = { waterMood: 'bold' as const, moodHours: 'on' as const, ...(air ? { air: 'sun' as const } : {}) };
  applyWaterMoodConfig(config);
  applyMoodHoursConfig(config);
};
const grid = { xMin: -20, zMin: -40, spacing: 1, nx: 41, nz: 31 };
const source: SurfaceSource = { grid, time: 0, bedRevision: 0, write: () => {}, writeBed: () => {}, cubic: true, writeAeration: () => {}, writeFlow: () => {} };

describe('?air=sun: the haze at dawn and at sunset with the sun in it', () => {
  const glitter = { ...glitterMode };
  afterEach(() => {
    setMoodHour('midday');
    applyWaterMoodConfig(undefined);
    applyMoodHoursConfig(undefined);
    setWaterMoodWanted(true);
    setFaceLight('off');
    setGlitter(glitter);
    setHazeLandLook('classic');
    vi.unstubAllGlobals();
  });

  it('reads only `sun`, goes only with the hours of the big-wave light, and is never in a room', () => {
    for (const search of ['', '?air', '?air=on', '?air=off', '?Air=sun']) expect(airSunSwitch(search), search).toBe(false);
    expect(airSunConfig({ moodHours: 'on' }, '?air= Sun ')).toEqual({ air: 'sun' });
    expect(airSunConfig({}, '?air=sun')).toEqual({});
    const sunset = { swell: 'big', tide: 'mid', wind: 'calm', time: 'sunset' } as const;
    const canyon = physicalSettingsFor('canyon', sunset, { stage: 2, compute: 'cpu' });
    for (const [search, air] of [['?waterMood=bold&moodHours=on', undefined], ['?waterMood=bold&air=sun', undefined], ['?waterMood=bold&moodHours=on&air=sun', 'sun']] as const) {
      vi.stubGlobal('location', { search });
      expect(surfZoneConfigFor(canyon, 5, false).air, search).toBe(air);
    }
    // The Wave Pool keeps its own light.
    vi.stubGlobal('location', { search: '?waterMood=bold&moodHours=on&poolSea=new&air=sun' });
    const pool = physicalSettingsFor('pool', { ...sunset, swell: 'medium' }, { stage: 2, compute: 'cpu' });
    for (const settings of [pool, { ...pool, poolWaves: 'barrel' as const, poolLip: 'peeling' as const }]) expect(surfZoneConfigFor(settings, 5, false).air).toBeUndefined();
    const main = readFileSync(new URL('../../main.ts', import.meta.url), 'utf8');
    expect(main).toContain('air: undefined');
    // And its own photo of the sky: the one that meets the sea two degrees under the horizon goes with the sea's config.
    expect(main).toContain("this.moodPhotoSky(this.physicalMode.config?.air === 'sun')");
  });

  it('takes blue before green before red, and more toward the sun than away from it', () => {
    for (const hour of HOURS) {
      const air = AIR_HOURS[hour], [red, green, blue] = airShare(airDepth(500, 0, air), air.exponent);
      expect(blue).toBeGreaterThan(green);
      expect(green).toBeGreaterThan(red);
      expect(airLoss(air.exponent)[1]).toBe(1);
      const toward = airDepth(500, 1, air), across = airDepth(500, 0, air), away = airDepth(500, -1, air);
      expect(toward).toBeGreaterThan(across);
      expect(across).toBeGreaterThan(away);
      expect(toward / away).toBeCloseTo((1 + air.glow) / (1 + air.glow * airLobe(-1, air.g)), 9);
    }
    expect(airLobe(1, 0.5)).toBe(1);
  });

  it('leaves the wave beside the surfer clear and closes over the far sea', () => {
    for (const hour of HOURS) {
      const air = AIR_HOURS[hour];
      // From the ride's camera, 3.5 m up, across the sun: under 17 % of green at 100 m (today's haze alone 4 %), over four fifths at a kilometre.
      const share = (d: number, eye = 3.5) => airShare(airDepth(d, 0, air, HAZE_EXTINCTION, eye), air.exponent)[1];
      expect(share(50)).toBeLessThan(hazeAmount(50) + 0.008);
      expect(share(100)).toBeLessThan(0.17);
      expect(share(1000)).toBeGreaterThan(0.8);
      // From a dune of 22 m the same sea is clearer: one looks down through the low layer.
      expect(share(400, 22)).toBeLessThan(share(400) - 0.1);
      // Never thinner than today's haze: the horizon stays met.
      for (const d of [0, 30, 100, 300, 1000, 3000]) expect(airDepth(d, -1, air, HAZE_EXTINCTION, 3.5)).toBeGreaterThanOrEqual(HAZE_EXTINCTION * d);
    }
    // Along the water, no height between: all of it; and no jump where the ray turns level.
    expect(airLow(0, 0, 10)).toBeCloseTo(1, 2);
    expect(airLow(3.5, 3.39, 10)).toBeCloseTo(airLow(3.5, 3.41, 10), 2);
  });

  it('hands its uniforms the hour\'s numbers and the sun\'s direction, and at midday nothing', () => {
    const { waterAirSun, waterAir, waterAirLow, waterAirLoss } = horizonHazeUniforms, sun = new Vector3(0.6, 0.1, -0.79).normalize();
    applyAirSun('sunset', sun);
    const { strength, clear, height, exponent, glow } = AIR_HOURS.sunset;
    expect(waterAirSun.value.toArray()).toEqual([sun.x, sun.y, sun.z, glow]);
    expect([waterAir.value.x, waterAirLow.value.toArray(), waterAirLoss.value.toArray()]).toEqual([clear ** 4, [strength, 1 / height], airLoss(exponent)]);
    applyAirSun('midday', new Vector3(0, 1, 0));
    expect(waterAirSun.value.x).toBe(sun.x);
  });

  it('changes the water\'s programs, near, far and between them, by the haze alone, and at dawn and sunset alone', () => {
    const water = new WaterSurface(source), far = new FarFieldOcean();
    for (const mesh of [water, far]) mesh.setLook('rich');
    water.setOptics(SPOT_OPTICS.canyon);
    const band = new EdgeBand(water, far);
    const programs = () => [water, far, band].map(({ mesh }) => {
      const shader = { uniforms: {} as Record<string, unknown>, vertexShader: ShaderLib.physical.vertexShader, fragmentShader: ShaderLib.physical.fragmentShader };
      (mesh.material as Material).onBeforeCompile(shader as unknown as WebGLProgramParametersWithUniforms, undefined as never);
      return [shader.vertexShader, shader.fragmentShader];
    });
    const samplers = (text: string) => text.match(/uniform\s+(\w+\s+)?sampler\w*/g)?.length ?? 0;
    sea(false);
    const [plain, key] = [programs(), waterMoodProgramKey()];
    sea(true);
    // Midday: to the letter those without the switch.
    expect([waterMood.air, waterMoodProgramKey(), programs()]).toEqual([false, key, plain]);
    for (const hour of HOURS) {
      setMoodHour(hour);
      sea(false);
      const [without, hours] = [programs(), waterMoodProgramKey()];
      sea(true);
      expect([waterMood.air, waterMoodProgramKey()]).toEqual([true, `${hours}-air`]);
      programs().forEach(([vertex, fragment], k) => {
        expect(vertex).toContain('float airDepth( vec3 toward )');
        expect(vertex.replace(airVertexPars, waterHazeVertexPars)).toBe(without[k][0]);
        expect(fragment.replace(airFragmentPars, waterHazeFragmentPars).replace(AIR_OUTPUT, WATER_HAZE_OUTPUT)).toBe(without[k][1]);
        expect(samplers(vertex) + samplers(fragment)).toBe(samplers(without[k][0]) + samplers(without[k][1]));
      });
      // Off with the big-wave light, at the player's hand.
      setWaterMoodWanted(false);
      expect([waterMood.air, waterMoodProgramKey()]).toEqual([false, '']);
      setWaterMoodWanted(true);
    }
    for (const mesh of [water, far, band]) mesh.dispose();
  });

  it('keeps the horizon\'s colour a little way under it, goes over into the haze\'s colours just above it, and changes nothing else of the photo', () => {
    expect(airFragment).not.toBe(hourFragment);
    const rim = airFragment.slice(airFragment.indexOf('  if ( rimHeight > 0.0 ) {'), airFragment.indexOf('  if ( elevation < 0.0 ) {'));
    expect(rim).toContain('c = mix( low, c, smoothstep( 0.0, rimHeight, elevation ) );');
    expect(airFragment.replace(rim, '').replace('uniform vec3 rim[ 32 ];\n', '').replace('dip, rimHeight, ', '').replace(' - dip )', ' )')).toBe(hourFragment);
  });

  it('goes over the sand, the spray and the thrown lip alike, and recompiles them as it comes and goes', () => {
    setHazeLandLook('rich');
    setMoodHour('sunset');
    sea(false);
    const land = hazeMaterial(new MeshStandardMaterial()), spray = new SprayPoints(4), lip = new LipSheetMesh();
    spray.setLook('rich');
    const compiled = (material: Material, lib: 'standard' | 'physical') => {
      const shader = { uniforms: {} as Record<string, unknown>, vertexShader: ShaderLib[lib].vertexShader, fragmentShader: ShaderLib[lib].fragmentShader };
      material.onBeforeCompile(shader as unknown as WebGLProgramParametersWithUniforms, undefined as never);
      return [shader.vertexShader, shader.fragmentShader].join('\n');
    };
    const all = () => [compiled(land, 'standard'), compiled(lip.richMaterial, 'physical'), spray.mesh.material.vertexShader + spray.mesh.material.fragmentShader];
    const without = all(), key = land.customProgramCacheKey(), version = land.version;
    for (const text of without) expect([text.includes('hazeLandToward( '), text.includes('airShare')]).toEqual([true, false]);
    sea(true);
    expect(land.version).toBeGreaterThan(version);
    expect(land.customProgramCacheKey()).toBe(`${key}-air`);
    for (const text of all()) expect(text).toMatch(/mix\( gl_FragColor\.rgb, v?[hH]azeLand\.rgb( \* gl_FragColor\.a)?, airShare\( v?[hH]azeLand\.a \) \)/);
    expect(airLandPars).not.toMatch(/sampler/);
    sea(false);
    expect(all()).toEqual(without);
  });
});
