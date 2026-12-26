import { DataUtils, ShaderLib, type Material, type WebGLProgramParametersWithUniforms } from 'three';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { surfZoneConfigFor } from '../../game/PhysicalMode';
import { physicalSettingsFor } from '../../game/SurfConditions';
import { FarFieldOcean } from '../FarFieldOcean';
import { WaterSurface, type SurfaceSource } from '../WaterSurface';
import { SPOT_OPTICS } from '../waterOptics';
import { applyFaceLightConfig, setFaceLight } from './faceLight';
import { setGlitter } from './glitter';
import { setLightThrift, setMediumLightLook, setWaterDetailForGraphics } from './mediumLight';
import { MOOD_ANISOTROPY, THRIFT_ANISOTROPY, THRIFT_WAYS, bakedRipples, lightThriftSwitch, thriftKey } from './moodThrift';
import { applyWaterMoodConfig, moodRippleMap, onWaterMoodChange, setMoodThrift, setWaterMoodWanted, waterMood } from './waterMood';

const grid = { xMin: 0, zMin: 0, spacing: 1, nx: 8, nz: 8 };
const source: SurfaceSource = { grid, time: 0, bedRevision: 0, write: () => {}, writeBed: () => {}, cubic: true, writeAeration: () => {}, writeFlow: () => {}, writeBedCover: (into) => into.fill(0) };
const conditions = { swell: 'big', tide: 'mid', wind: 'calm', time: 'midday' } as const;

function start(richSea: boolean): void {
  setWaterDetailForGraphics(richSea);
  setWaterMoodWanted(true);
  setMediumLightLook('rich');
  const config = surfZoneConfigFor(physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' }), 5, false, {});
  applyFaceLightConfig(config);
  applyWaterMoodConfig(config);
}
/** The sea's and the far sea's programs, and their keys. */
function programs() {
  const water = new WaterSurface(source), far = new FarFieldOcean();
  water.useSeeThrough({});
  water.setLook('rich'); far.setLook('rich'); water.setOptics(SPOT_OPTICS.canyon); water.setFoamLace(true);
  const text = (material: Material) => {
    const shader = { uniforms: {}, vertexShader: ShaderLib.physical.vertexShader, fragmentShader: ShaderLib.physical.fragmentShader };
    material.onBeforeCompile(shader as unknown as WebGLProgramParametersWithUniforms, undefined as never);
    return { key: material.customProgramCacheKey(), v: shader.vertexShader, f: shader.fragmentShader };
  };
  const all = { sea: text(water.mesh.material), far: text(far.mesh.material as Material) };
  water.dispose();
  return all;
}
/** The lines of `after` that `before` hasn't. */
const added = (before: string, after: string) => { const had = new Set(before.split('\n')); return after.split('\n').filter((line) => !had.has(line)); };

describe('?lightThrift, the cheaper ways of the light on Medium', () => {
  beforeEach(() => { vi.stubGlobal('location', { search: '?waterMood=bold&faceLight=midday&mediumLight=on' }); });
  afterEach(() => {
    setLightThrift(undefined);
    setMoodThrift([]);
    applyWaterMoodConfig(undefined);
    applyFaceLightConfig(undefined);
    setFaceLight('off');
    setGlitter({ on: true, lite: true });
    vi.unstubAllGlobals();
  });

  it('is off by default, and reads the ways by their names', () => {
    expect(lightThriftSwitch('')).toEqual([]);
    expect(lightThriftSwitch('?lightThrift=on')).toEqual([]);
    expect(lightThriftSwitch('?lightThrift=mirror,filter')).toEqual(['filter', 'mirror']);
    expect(lightThriftSwitch('?lightThrift=all')).toEqual(THRIFT_WAYS);
    expect(thriftKey([])).toBe('');
    expect(thriftKey(['filter'])).toBe('');
    expect(thriftKey(['filter', 'level', 'mirror'])).toBe('-thrift-level-mirror');
  });

  it('leaves the light as it is without the switch, and on High with it', () => {
    start(false);
    const medium = programs();
    expect(medium.sea.key).toContain('-mood');
    expect(medium.sea.key).not.toContain('thrift');
    setLightThrift('all');
    expect(waterMood.thrift).toEqual(THRIFT_WAYS);
    expect(programs().sea.key).toContain('-thrift');
    start(true);
    expect(waterMood.thrift).toEqual([]);
    const high = programs();
    setLightThrift(undefined);
    expect(programs()).toEqual(high);
    expect(high.sea.f).toBe(medium.sea.f);
    expect(high.sea.v).toBe(medium.sea.v);
  });

  it('changes only what a way names, and tells the programs once', () => {
    start(false);
    const whole = programs();
    let told = 0;
    const stop = onWaterMoodChange(() => { told += 1; });
    setLightThrift('level');
    expect(told).toBe(1);
    setLightThrift('level');
    expect(told).toBe(1);
    stop();
    const level = programs();
    expect(level.far.f).toBe(whole.far.f);
    expect(level.sea.f).toBe(whole.sea.f);
    expect(added(whole.sea.v, level.sea.v).join('\n')).toContain('?lightThrift=level');
    expect(added(level.sea.v, whole.sea.v)).toEqual([]);

    setLightThrift('mirror');
    const mirror = programs();
    expect(mirror.far.f).toBe(whole.far.f);
    expect(mirror.sea.f).toContain('return vMoodHid;');
    // The steep wall takes its share of the call by its text (`withSteepMood`).
    expect(mirror.sea.f).toContain('moodHidden( moodAway, distance( vWaterWorld, cameraPosition ) )');
    expect(mirror.sea.v).toContain('vMoodHid = moodHidden( reflect( -moodV, moodUp )');
    expect(added(mirror.sea.v, whole.sea.v)).toEqual([]);
  });

  it('reads the ripple map twice along a flat view with `filter`, eight times without', () => {
    start(false);
    const map = moodRippleMap();
    expect(map.anisotropy).toBe(MOOD_ANISOTROPY);
    const version = map.version;
    setLightThrift('filter');
    expect(map.anisotropy).toBe(THRIFT_ANISOTROPY);
    expect(map.version).toBe(version + 1);
    start(true);
    expect(map.anisotropy).toBe(MOOD_ANISOTROPY);
  });

  it('adds the three layers up in one map with `baked`, as steep as they are and closed on itself', () => {
    const began = performance.now(), map = bakedRipples(moodRippleMap().image.data as Uint16Array, 256), took = performance.now() - began;
    const { data, width } = map.image as unknown as { data: Uint16Array; width: number }, at = (i: number, j: number, c: number) => DataUtils.fromHalfFloat(data[4 * (((j + width) % width) * width + ((i + width) % width)) + c]);
    let square = 0, second = 0, inside = 0, over = 0;
    for (let k = 0; k < 40000; k += 1) {
      const i = (k * 7919) % width, j = (k * 104729) % width;
      square += at(i, j, 0) ** 2 + at(i, j, 1) ** 2;
      second += at(i, j, 2) + at(i, j, 3);
      inside += Math.abs(at(i + 1, j, 0) - at(i, j, 0));
      over += Math.abs(at(width, j, 0) - at(width - 1, j, 0));
    }
    // A layer's slope is 0.1 an axis, so the three together 0.1 x sqrt(1 + 0.81 + 1), give or take what they share by chance.
    expect(Math.sqrt(second / 80000) / (0.1 * Math.sqrt(2.81))).toBeGreaterThan(0.93);
    expect(Math.sqrt(second / 80000) / (0.1 * Math.sqrt(2.81))).toBeLessThan(1.07);
    expect(square).toBeGreaterThan(0.8 * second);
    expect(square).toBeLessThan(second);
    expect(over / inside).toBeLessThan(1.5);
    expect(took).toBeLessThan(3000);
    console.info(`the baked map took ${took.toFixed(0)} ms`);
    map.dispose();

    start(false);
    const whole = programs();
    setLightThrift('baked');
    const baked = programs();
    for (const part of ['sea', 'far'] as const) {
      expect(baked[part].v).toBe(whole[part].v);
      expect(whole[part].f.match(/textureGrad\( moodRippleTile/g)).toHaveLength(2);
      expect(baked[part].f).not.toContain('layers[ layer ]');
      expect(baked[part].f.match(/textureGrad\( moodRippleTile/g)).toHaveLength(3);
    }
  });
});
