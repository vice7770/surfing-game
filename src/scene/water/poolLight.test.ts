import { ShaderLib, type Material, type WebGLProgramParametersWithUniforms } from 'three';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { surfZoneConfigFor } from '../../game/PhysicalMode';
import { physicalSettingsFor } from '../../game/SurfConditions';
import { POOL_BARREL_FACES } from '../../wave/pool';
import { PoolWave } from '../../wave/pool/PoolWave';
import { LipSheetMesh } from '../LipSheetMesh';
import { WaterSurface, type SurfaceSource } from '../WaterSurface';
import { setFaceLight } from './faceLight';
import { glitterMode, setGlitter } from './glitter';
import { applyLookSwitches } from './lookSwitches';
import { LANES, POOL_LEVEL, PoolLanes, TUBE_MARGIN, applyPoolLight, poolLight } from './poolLight';
import { PoolPatch } from './poolPatch';
import { poolSeaConfig, poolSeaSwitch } from './poolSea';
import { applyWaterMoodConfig, moodSeenWithin, setMoodThrift, waterMood, waterMoodUniforms } from './waterMood';

function compiled(material: Material) {
  const shader = { uniforms: {} as Record<string, unknown>, vertexShader: ShaderLib.physical.vertexShader, fragmentShader: ShaderLib.physical.fragmentShader };
  material.onBeforeCompile(shader as unknown as WebGLProgramParametersWithUniforms, undefined as never);
  return { vertex: shader.vertexShader, fragment: shader.fragmentShader, key: material.customProgramCacheKey() };
}

const grid = { xMin: -60, zMin: -240, spacing: 1, nx: 161, nz: 241 };
const source: SurfaceSource = { grid, time: 0, bedRevision: 0, write: () => {}, writeBed: () => {}, cubic: true, writeAeration: () => {}, writeFlow: () => {} };
const conditions = { swell: 'big', tide: 'mid', wind: 'calm', time: 'midday' } as const;
const settings = (spot: 'pool' | 'canyon', waves?: string) => physicalSettingsFor(spot, { ...conditions, ...(waves ? { waves } : {}) } as never, { stage: 2, compute: 'cpu' });

/** The program's own cross-section, run here: its text made into a function. */
const level = new Function('smoothstep', 'abs', `${POOL_LEVEL.slice(POOL_LEVEL.indexOf('float poolLevel('))
  .replace('float poolLevel( float d, vec4 a, vec4 b )', 'return function ( d, a, b )').replaceAll('float ', 'let ')}`)(
  (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, Math.abs,
) as (d: number, a: { x: number; y: number; z: number; w: number }, b: { x: number; y: number }) => number;

describe('?poolSea: the Peeling tube with the Canyon\'s new water (a trial)', () => {
  const glitter = { ...glitterMode };
  afterEach(() => {
    applyWaterMoodConfig(undefined);
    applyPoolLight(false);
    setFaceLight('off');
    setGlitter(glitter);
    vi.unstubAllGlobals();
  });

  it('reads light, foam and new, and only the solo Peeling tube carries it', () => {
    for (const search of ['', '?poolSea', '?poolSea=on', '?poolsea=light']) expect(poolSeaSwitch(search), search).toBeUndefined();
    expect(poolSeaConfig('?poolSea= Light ')).toEqual({ poolSea: 'light', waterMood: 'bold' });
    expect(poolSeaConfig('?poolSea=foam')).toEqual({ poolSea: 'foam' });
    expect(poolSeaConfig('?poolSea=new')).toEqual({ poolSea: 'new', waterMood: 'bold' });
    vi.stubGlobal('location', { search: '' });
    const plain = surfZoneConfigFor(settings('pool', 'peeling'), 5, false);
    expect(plain.peelingPool).toBe(true);
    // The Canyon's light alone changes nothing in the pool.
    vi.stubGlobal('location', { search: '?waterMood=bold' });
    expect(surfZoneConfigFor(settings('pool', 'peeling'), 5, false)).toEqual(plain);
    vi.stubGlobal('location', { search: '?poolSea=light' });
    expect(surfZoneConfigFor(settings('pool', 'peeling'), 5, false)).toEqual({ ...plain, poolSea: 'light', waterMood: 'bold' });
    for (const other of [settings('canyon'), settings('pool')]) expect(surfZoneConfigFor(other, 5, false)).not.toHaveProperty('poolSea');
  });

  it('is drawn without Medium\'s cheaper ways (`?lightThrift`), which know only the Canyon\'s water; the Canyon has them back', () => {
    const canyon = { waterMood: 'bold' as const };
    try {
      setMoodThrift(['baked', 'map']);
      applyWaterMoodConfig(canyon);
      expect(waterMood.thrift).toEqual(['baked', 'map']);
      applyWaterMoodConfig({ ...canyon, poolSea: 'new' });
      expect(waterMood.thrift).toEqual([]);
      // The level may say so again meanwhile.
      setMoodThrift(['map']);
      expect(waterMood.thrift).toEqual([]);
      applyWaterMoodConfig(canyon);
      expect(waterMood.thrift).toEqual(['map']);
    } finally { setMoodThrift([]); }
  });

  it('gives the Canyon its own numbers back, to the bit', () => {
    const before = JSON.stringify(waterMoodUniforms, (name, value) => (name === 'moodRippleTile' ? undefined : value));
    applyPoolLight(true);
    expect(poolLight.on).toBe(true);
    expect(JSON.stringify(waterMoodUniforms, (name, value) => (name === 'moodRippleTile' ? undefined : value))).not.toBe(before);
    applyPoolLight(false);
    expect(JSON.stringify(waterMoodUniforms, (name, value) => (name === 'moodRippleTile' ? undefined : value))).toBe(before);
  });

  it('reads the machine\'s own cross-section: within 2 cm of the wave on its lanes, from the shoulder to the bore', () => {
    for (const height of [POOL_BARREL_FACES.big, POOL_BARREL_FACES.small]) {
      const focus = { x: 84.358, z: height === POOL_BARREL_FACES.big ? -200 : -195.5 };
      const wave = new PoolWave(focus, height), lanes = new PoolLanes();
      let worst = 0, met = 0;
      for (const time of [18, 19.7, 21.3, 24]) for (const [x, z] of [[20, -140], [60, -178], [96, -200]]) {
        lanes.update(wave, x, z, time);
        const data = lanes.uniforms.poolLanes.value, from = lanes.uniforms.poolLaneFrom.value;
        expect(from).toBe(x - (LANES - 1) / 2);
        for (let k = 0; k < LANES; k += 1) {
          const [cx, h, front, down, bore, middle] = data.subarray(8 * k, 8 * k + 6);
          if (cx > 1e3) continue;
          for (let d = -18.5; d < 18.5; d += 0.37) {
            const own = level(d, { x: cx, y: h, z: front, w: down }, { x: bore, y: middle });
            // Two pulses share the pool: the wave answers for the one whose stretch the point lies in.
            if (Math.abs(z - cx) > 5 || cx + d > -45) continue;
            worst = Math.max(worst, Math.abs(own - wave.surfaceAt(from + k, cx + d, time)));
            met += 1;
          }
        }
      }
      expect(met).toBeGreaterThan(500);
      expect(worst).toBeLessThan(0.02);
    }
  });

  it('leaves the lumps and the corners far outside the picture out of the new tube\'s light, and every other program as it was', () => {
    setFaceLight('midday');
    setGlitter({ on: true });
    applyWaterMoodConfig({ waterMood: 'bold' } as never);
    applyPoolLight(true);
    const program = (tube?: 'on') => {
      const water = new WaterSurface(source);
      water.setLook('rich');
      water.setPoolWave(new PoolWave({ x: 0, z: -130 }, 1.8, tube), 26);
      return compiled(water.mesh.material).vertex;
    };
    const run = program('on'), old = program(), seen = `if ( ${moodSeenWithin()} ) {`;
    expect(old).toContain(seen);
    expect(old).not.toContain('onPatch > 1.5 ? 2.0 : 3.0');
    expect(run).not.toContain(seen);
    expect(run).toContain(`if ( ${moodSeenWithin('( onPatch > 1.5 ? 2.0 : 3.0 )')} ) {`);
    for (const [program, smooth] of [[run, true], [old, false]] as const) {
      const read = program.slice(program.indexOf('float moodRead('), program.indexOf('\n}', program.indexOf('float moodRead(')));
      expect(read.includes('tubeLump.y = min( tubeLump.y, 0.0 );')).toBe(smooth);
      expect(read).toContain('poolLevel( xz.y - a.x, a, b )');
    }
  });

  it('keeps that margin longer than any side of a triangle of the new tube\'s water', () => {
    const wave = new PoolWave({ x: 0, z: -130 }, 2, 'on');
    const patch = new PoolPatch(wave), place = patch.geometry.attributes.position.array, index = patch.geometry.index!.array, skirt = patch.geometry.attributes.skirt.array;
    const side = (a: number, b: number) => Math.hypot(place[3 * a] - place[3 * b], place[3 * a + 1] - place[3 * b + 1], place[3 * a + 2] - place[3 * b + 2]);
    // The skirt's corners hang 0.3 m under the rim. The card hangs them there: the patch itself has no height for them.
    let fine = 0, coarse = 0;
    for (const time of [20, 24, 28]) {
      for (const [x0, z0] of [[-80, -150], [-40, -130], [0, -120]]) {
        patch.update(time, { x0, z0, x1: x0 + 64, z1: z0 + 64 });
        for (let t = 0; t < index.length; t += 3) if (!skirt[index[t]] && !skirt[index[t + 1]] && !skirt[index[t + 2]]) fine = Math.max(fine, side(index[t], index[t + 1]), side(index[t + 1], index[t + 2]), side(index[t + 2], index[t]));
      }
      const g = { xMin: -100, zMin: -200, nx: 140, nz: 140, spacing: 1 }, h = new Float32Array(2 * g.nx * g.nz);
      wave.time = time;
      wave.writeSurface(h, g);
      for (let j = 0; j + 1 < g.nz; j += 1) for (let i = 0; i + 1 < g.nx; i += 1) {
        const k = 2 * (j * g.nx + i), corners = [h[k], h[k + 2], h[k + 2 * g.nx], h[k + 2 * g.nx + 2]];
        coarse = Math.max(coarse, Math.hypot(Math.SQRT2, Math.max(...corners) - Math.min(...corners)));
      }
    }
    expect(fine + 0.3).toBeLessThan(TUBE_MARGIN[0]);
    expect(coarse).toBeLessThan(TUBE_MARGIN[1]);
    expect(fine).toBeGreaterThan(0.36);
  });

  it('lights the falling sheet from behind, in the wave\'s water, and leaves it as it was without the light', () => {
    const lip = new LipSheetMesh();
    lip.setLook('rich');
    lip.setShade(true, true);
    const before = compiled(lip.richSlabMaterial), plain = compiled(lip.richMaterial);
    setFaceLight('midday');
    setGlitter({ on: true });
    const bright = compiled(lip.richSlabMaterial);
    applyWaterMoodConfig({ waterMood: 'bold' });
    const { fragment, key } = compiled(lip.richSlabMaterial);
    expect(key).not.toBe(bright.key);
    expect(fragment).toContain('exp( -waterMoodWater * lipOpticalDepth )');
    expect(fragment.split('lipLobe - 1.0')).toHaveLength(2);
    // Where it closes and foams it mirrors neither the sun nor the bright sky round it.
    expect(fragment.indexOf('reflectedLight.indirectSpecular *= lipShine')).toBeGreaterThan(fragment.indexOf('#include <lights_fragment_end>'));
    // It fades out after the display's curve.
    expect(fragment.indexOf('gl_FragColor *= lipCoverage')).toBeGreaterThan(fragment.indexOf('#include <colorspace_fragment>'));
    // A sheet that is not the pool's has no part in it.
    lip.setShade(true, false);
    expect(compiled(lip.richSlabMaterial).fragment).not.toContain('lipLobe');
    lip.setShade(true, true);
    applyWaterMoodConfig(undefined);
    setFaceLight('off');
    setGlitter(glitter);
    expect(compiled(lip.richSlabMaterial)).toEqual(before);
    expect(compiled(lip.richMaterial)).toEqual(plain);
    lip.dispose();
  });

  it('works the light out on the pool\'s own wave and after its lip; off again, every program is today\'s to the letter', () => {
    setFaceLight('midday');
    setGlitter({ on: true });
    const water = new WaterSurface(source);
    water.setLook('rich');
    const canyon = compiled(water.mesh.material);
    applyWaterMoodConfig({ waterMood: 'bold' });
    const mood = compiled(water.mesh.material);
    applyWaterMoodConfig(undefined);
    water.setPoolWave(new PoolWave({ x: 20, z: -140 }, POOL_BARREL_FACES.big));
    const before = compiled(water.mesh.material);
    expect(`${before.vertex}${before.fragment}${mood.vertex}${mood.fragment}`).not.toMatch(/poolLanes|vPoolSun/);
    applyWaterMoodConfig({ waterMood: 'bold' });
    const { vertex, fragment } = compiled(water.mesh.material);
    const count = (text: string, piece: string) => text.split(piece).length - 1;
    expect(count(vertex, 'float moodRead( vec2 xz )')).toBe(1);
    expect(vertex).toContain('poolLane( xz, a, b ) ? poolLevel(');
    expect(vertex.indexOf('vMoodH = vec4(')).toBeGreaterThan(vertex.indexOf('vTubeShade = vec4( tubeTip.x'));
    // The wall keeps its light under the lip, and the painted glow is gone.
    expect(before.fragment).toContain('poolWall * (');
    expect(fragment).not.toContain('poolWall * (');
    expect(fragment).not.toContain('reflectedLight.directDiffuse *= mix(');
    expect(count(fragment, 'vec3( moodFoamSun * vPoolSun )')).toBe(1);
    for (const text of [vertex, fragment]) expect(count(text, 'varying float vPoolSun;')).toBe(1);
    // A ripple turns the steep wall by an angle, at the mesh's corners and in the picture.
    expect(count(fragment, 'float turned = tan(')).toBe(1);
    expect(count(fragment, '- waterSurfaceSlope, moodDip ) / 0.2')).toBe(0);
    expect(vertex).not.toMatch(/moodSlope [+-] 0\.2 \* moodDip/);
    // As the owner's address has it, with every look switch.
    applyLookSwitches({ waterGlow: 'on', faceStreaks: 'on', tubeShade: 'on', bedDetail: 'on', causticSun: 'on', thinFoam: 'on', seeThrough: 'smooth' } as never);
    expect(compiled(water.mesh.material).fragment).toContain('waterThinSurface * waterThinOpaque');
    // The sun's lines on the floor fade with the sun that gets there, whatever the switches write in that call.
    for (const text of [fragment, compiled(water.mesh.material).fragment]) {
      const call = text.slice(text.indexOf('waterBody = waterBodyReflectanceLit('), text.indexOf(' );\n', text.indexOf('waterBody = waterBodyReflectanceLit(')));
      expect(call).toMatch(/, 1\.0 \+ \( [\s\S]+ - 1\.0 \) \* vPoolSun$/);
    }
    applyLookSwitches({});
    applyWaterMoodConfig(undefined);
    expect(compiled(water.mesh.material)).toEqual(before);
    water.setPoolWave(undefined);
    expect(compiled(water.mesh.material)).toEqual(canyon);
    water.dispose();
  });
});
