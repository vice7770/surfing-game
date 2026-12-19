import { readFileSync } from 'node:fs';
import { PerspectiveCamera, ShaderLib, type Material, type WebGLProgramParametersWithUniforms } from 'three';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { surfZoneConfigFor } from '../../game/PhysicalMode';
import { physicalSettingsFor } from '../../game/SurfConditions';
import { ROLLER_SLOTS, ROLLER_STRIDE } from '../../wave/SpillingRoller';
import { PoolWave } from '../../wave/pool/PoolWave';
import { LipSheetMesh } from '../LipSheetMesh';
import { SpillingCurlMesh } from '../SpillingCurlMesh';
import { WaterSurface, type SurfaceSource } from '../WaterSurface';
import { LIP_GLOW_PATH, SweptBarrelMesh } from '../barrel/SweptBarrelMesh';
import { FACE_STREAK_FACING, FACE_STREAK_STRETCH } from './faceStreaks';
import {
  LOOK_SWITCH_NAMES, applyLookSwitches, faceStreaksSwitch, lookSwitchKey, lookSwitchState, lookSwitches, onLookSwitchChange,
  bedDetailSwitch, causticSunSwitch, seeThroughSmooth, setLookSwitch, thinFoamSwitch, tubeShadeSwitch, waterGlowSwitch,
} from './lookSwitches';
import { GLOW_PATH } from './waterGlow';
import { TUBE_SHADE, clearTubeShade, openingView, tubeShadeUniforms, updateTubeShade } from './tubeShade';

/** A material's shaders and key after its `onBeforeCompile`, on three's physical sources. */
function compiled(material: Material) {
  const shader = { uniforms: {} as Record<string, unknown>, vertexShader: ShaderLib.physical.vertexShader, fragmentShader: ShaderLib.physical.fragmentShader };
  material.onBeforeCompile(shader as unknown as WebGLProgramParametersWithUniforms, undefined as never);
  return { fragment: shader.fragmentShader, key: material.customProgramCacheKey() };
}

const grid = { xMin: 0, zMin: 0, spacing: 1, nx: 8, nz: 8 };
const cubic: SurfaceSource = { grid, time: 0, bedRevision: 0, write: () => {}, writeBed: () => {}, cubic: true, writeAeration: () => {}, writeFlow: () => {} };
const roller: SurfaceSource = {
  ...cubic, rollerColumns: 4, rollerColumn0: 0.5, rollerColumnWidth: 1,
  writeRoller: (into) => { into.fill(0, 0, ROLLER_SLOTS * 4 * ROLLER_STRIDE); return 4; },
};

describe("round G1's look switches", () => {
  afterEach(() => {
    applyLookSwitches(undefined);
    vi.unstubAllGlobals();
  });

  it("leave the peeling pool's water to the pool's own tube shade: one of each declaration, so the program compiles", () => {
    // 2026-12-14: with `?tubeShade=on` the peeling pool's Rich water took both shades, this switch's (`tubeShade.ts`)
    // and the pool's (`poolShade.ts`, the same names). The vertex shader failed on the redefinitions and drew no water.
    setLookSwitch('tubeShade', true);
    const declared = (glsl: string, name: string) => glsl.match(new RegExp(`\\b(?:uniform|varying)\\s+vec\\d\\s+${name}\\b`, 'g'))?.length ?? 0;
    const compile = (water: WaterSurface) => {
      const shader = { uniforms: {} as Record<string, unknown>, vertexShader: ShaderLib.physical.vertexShader, fragmentShader: ShaderLib.physical.fragmentShader };
      water.mesh.material.onBeforeCompile(shader as unknown as WebGLProgramParametersWithUniforms, undefined as never);
      return shader;
    };
    const water = new WaterSurface(cubic);
    water.setLook('rich');
    const camera = new PerspectiveCamera();
    camera.position.set(0, 3, -120);
    const wave = new PoolWave({ x: 0, z: -130 }, 1.5);
    water.setPoolWave(wave, 26, camera);
    const pool = compile(water);
    for (const name of ['poolShadeTips', 'vTubeShade', 'vTubeMouth']) expect(declared(pool.vertexShader, name), `pool vertex ${name}`).toBe(1);
    for (const name of ['vTubeShade', 'vTubeMouth']) expect(declared(pool.fragmentShader, name), `pool fragment ${name}`).toBe(1);
    expect(pool.fragmentShader).toContain('float poolShade =');
    expect(declared(pool.vertexShader, 'tubeShadeTips')).toBe(0);
    expect(pool.uniforms.poolShadeTips).toBeDefined();
    expect(pool.uniforms.poolShadeTips).not.toBe(tubeShadeUniforms.tubeShadeTips);
    // Off the pool, the switch's shade is as before.
    water.setPoolWave(undefined);
    const sea = compile(water);
    for (const name of ['tubeShadeTips', 'vTubeShade', 'vTubeMouth']) expect(declared(sea.vertexShader, name), `sea vertex ${name}`).toBe(1);
    expect(sea.fragmentShader).not.toContain('float poolShade =');
    expect(declared(sea.vertexShader, 'poolShadeTips')).toBe(0);
    expect(sea.uniforms.tubeShadeTips).toBe(tubeShadeUniforms.tubeShadeTips);
    // Three reuses the most recent uniform dictionary when a cached program returns.
    expect(sea.uniforms.poolShadeTips).toBe(pool.uniforms.poolShadeTips);
    water.setPoolWave(wave, 26, camera);
    const again = compile(water);
    expect(again.uniforms.poolShadeTips).toBe(pool.uniforms.poolShadeTips);
    expect(again.uniforms.tubeShadeTips).toBe(sea.uniforms.tubeShadeTips);
    water.dispose();
  });

  it('reads `?waterGlow=on`, `?faceStreaks=on`, `?tubeShade=on` and `?bedDetail=on`, and nothing else', () => {
    expect(waterGlowSwitch('?waterGlow=on')).toEqual({ waterGlow: 'on' });
    expect(faceStreaksSwitch('?faceStreaks= ON ')).toEqual({ faceStreaks: 'on' });
    expect(tubeShadeSwitch('?tubeShade=on')).toEqual({ tubeShade: 'on' });
    expect(bedDetailSwitch('?bedDetail=on')).toEqual({ bedDetail: 'on' });
    expect(causticSunSwitch('?causticSun=on')).toEqual({ causticSun: 'on' });
    expect(thinFoamSwitch('?thinFoam=on')).toEqual({ thinFoam: 'on' });
    for (const search of ['', '?waterGlow', '?waterGlow=1', '?waterglow=on', '?faceStreaks=off', '?tubeShade=yes', '?bedDetail', '?bedDetail=true', '?causticSun', '?causticsun=on', '?causticSun=off', '?thinFoam', '?thinfoam=on', '?thinFoam=fix', '?shallowWeb=fix']) expect(lookSwitches(search), search).toEqual({});
    expect(lookSwitches('?waterGlow=on&faceStreaks=on&tubeShade=on&bedDetail=on')).toEqual({ waterGlow: 'on', faceStreaks: 'on', tubeShade: 'on', bedDetail: 'on' });
  });

  it('reach the sea\'s config at any spot, and a room pins them absent', () => {
    const conditions = { swell: 'big', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    const canyon = physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' });
    expect(surfZoneConfigFor(canyon, 5, false)).not.toHaveProperty('waterGlow');
    expect(surfZoneConfigFor(canyon, 5, false)).not.toHaveProperty('bedDetail');
    expect(surfZoneConfigFor(canyon, 5, false)).not.toHaveProperty('causticSun');
    expect(surfZoneConfigFor(canyon, 5, false)).not.toHaveProperty('thinFoam');
    vi.stubGlobal('location', { search: '?seeThrough=smooth' });
    expect(surfZoneConfigFor(canyon, 5, false).seeThrough).toBe('smooth');
    applyLookSwitches(surfZoneConfigFor(canyon, 5, false));
    expect([lookSwitchState.seeThrough, seeThroughSmooth.value]).toEqual([true, true]);
    expect(surfZoneConfigFor(canyon, 5, false, { seeThrough: undefined }).seeThrough).toBeUndefined();
    vi.stubGlobal('location', { search: '?waterGlow=on&faceStreaks=on&tubeShade=on&bedDetail=on&causticSun=on&thinFoam=on' });
    const config = surfZoneConfigFor(canyon, 5, false);
    expect([config.waterGlow, config.faceStreaks, config.tubeShade, config.bedDetail, config.causticSun, config.thinFoam]).toEqual(['on', 'on', 'on', 'on', 'on', 'on']);
    const room = surfZoneConfigFor(canyon, 5, false, { waterGlow: undefined, faceStreaks: undefined, tubeShade: undefined, bedDetail: undefined, causticSun: undefined, thinFoam: undefined, seeThrough: undefined });
    applyLookSwitches(room);
    expect(lookSwitchState).toEqual({ waterGlow: false, faceStreaks: false, tubeShade: false, bedDetail: false, causticSun: false, thinFoam: false, seeThrough: false });
    // Round G10: `?seeThrough=smooth` reads the same pin.
    expect(seeThroughSmooth.value).toBe(false);
    // The online room's overrides pin them all.
    const main = readFileSync('src/main.ts', 'utf8');
    for (const name of LOOK_SWITCH_NAMES) expect(main).toContain(`${name}: undefined`);
  });

  it('tell the programs to compile again, and key them only when on', () => {
    let calls = 0;
    const off = onLookSwitchChange(() => { calls += 1; });
    expect(lookSwitchKey()).toBe('');
    setLookSwitch('waterGlow', true);
    setLookSwitch('waterGlow', true);
    expect(calls).toBe(1);
    expect(lookSwitchKey()).toBe('-waterGlow');
    expect(lookSwitchKey(['faceStreaks'])).toBe('');
    off();
  });

  it('keep the swept barrel\'s glow path', () => {
    expect(GLOW_PATH).toBe(LIP_GLOW_PATH);
    expect(FACE_STREAK_STRETCH).toBeGreaterThan(1);
  });

  it('change the Rich programs alone; off, each is as before', () => {
    const lip = new LipSheetMesh();
    for (const source of [cubic, roller]) {
      const water = new WaterSurface(source);
      const curl = new SpillingCurlMesh(water.materialUniforms);
      const barrel = new SweptBarrelMesh(water.materialUniforms);
      for (const look of ['classic', 'rich'] as const) {
        water.setLook(look);
        curl.setLook(look);
        barrel.setLook(look);
        lip.setLook(look);
        const materials = [water.mesh.material, curl.mesh.material, barrel.mesh.material, lip.richMaterial, lip.richSlabMaterial];
        const before = materials.map(compiled);
        for (const name of LOOK_SWITCH_NAMES) {
          setLookSwitch(name, true);
          const on = materials.map(compiled);
          setLookSwitch(name, false);
          expect(materials.map(compiled)).toEqual(before);
          // Classic water, curl and barrel never change (but round G6's water, with its layer); the lip's Rich materials draw only in Rich.
          if (look === 'classic') for (const k of [0, 1, 2]) expect(on[k], `${name} classic ${k}`).toEqual(before[k]);
          if (look !== 'rich') continue;
          const changed = on.map((program, k) => program.fragment !== before[k].fragment);
          if (name === 'waterGlow') {
            expect(changed).toEqual([true, true, true, true, true]);
            // Round G2: the face's glow is the advisor's model (`waterGlow.test.ts`): no level march, no ×8 on the face.
            expect(on[0].fragment).toContain('?waterGlow=on (round G2)');
            expect(on[0].fragment).toContain('float glowMarch( vec3 origin, vec3 dir, out vec3 exitPoint )');
            expect(on[0].fragment).not.toContain('vec2 glowAway');
            // Round G3: it replaces the face's crest light (its level march toward the sun), which stays when off.
            expect(before[0].fragment).toContain('waterCrestThickness( vWaterWorld, vec3( waterToSun.x, 0.0, waterToSun.y ), waterCrestRise )');
            expect(on[0].fragment).not.toContain('waterCrestThickness( vWaterWorld,');
            expect(on[0].fragment).not.toContain('float waterBehind');
            if (source === roller) expect(on[0].fragment).toContain('float glowEnter = waterLookGains.x * ( 1.0 - max( vWaterFoam, waterRollerCover ) )');
            // The curl's foam is its own.
            expect(on[1].fragment).toContain('vSweptSheetWeight * ( 1.0 - curlFoam ) * ( 1.0 - waterFresnel( waterViewCos ) ) * ( clamp( vSweptSheetBack, 0.0, 1.0 ) )');
          }
          if (name === 'faceStreaks') {
            expect(changed).toEqual([true, false, true, false, false]);
            expect(on[0].fragment).toContain('waterSlope += faceStreakSlope( vWaterWorld, vWaterFlow, waterSurfaceSlope, vWaterFoam, waterSlope, faceDirection );');
            expect(on[2].fragment).toContain('faceStreakBarrel( vWaterWorld, vSweptRay.xy, vWaterFoam, chopNormal, normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz ) )');
            // Round G2: the filter width from the footprint, the guard against tipping the normal past the eye, the view's fade.
            for (const k of [0, 2]) {
              expect(on[k].fragment).toContain('textureGrad( waterRippleMap');
              expect(on[k].fragment).not.toContain('texture( waterRippleMap, frame');
              expect(on[k].fragment).toContain(`const float FACE_STREAK_FACING = ${FACE_STREAK_FACING.toFixed(3)};`);
              expect(on[k].fragment).toContain('smoothstep( 0.0, FACE_STREAK_VIEW,');
            }
          }
          if (name === 'bedDetail') {
            // Round G3: the tank's water alone, its bed's light times the detail.
            expect(changed).toEqual([true, false, false, false, false]);
            expect(on[0].fragment).toContain('causticLightAt( waterBedXZ ) * waterBedDetailLight );');
            expect(on[0].fragment).toContain('?bedDetail=on (round G3)');
          }
          if (name === 'causticSun') {
            // Round G4: every Rich program that lights its bed through the water (the tank's, the curl's, the barrel's)
            // reads the map's sun-weighted channel and focuses only the direct sun's share; the lip's sheets have no bed.
            expect(changed).toEqual([true, true, true, false, false]);
            for (const k of [0, 1, 2]) {
              expect(on[k].fragment).toContain('?causticSun=on (round G4)');
              expect(on[k].fragment).toContain('causticSunLightAt( waterBedXZ, vWaterDepth, waterSunDirection.y )');
              expect(on[k].fragment).toContain('?causticSun=on (round G5b)');
              expect(on[k].fragment).not.toContain('causticLightAt( waterBedXZ )');
              expect(on[k].fragment).toContain('vec3 waterBodyReflectanceLit( float depth, float viewCosine, float sunCosine, vec3 bedLight )');
              expect(before[k].fragment).not.toContain('causticSun');
            }
          }
          if (name === 'thinFoam') {
            // Round G5: the tank's water alone; its aged foam a thin layer, its gloss and glitter weighed by the layer.
            expect(changed).toEqual([true, false, false, false, false]);
            expect(on[0].fragment).toContain('?thinFoam=on (round G5)');
            expect(on[0].fragment).toContain('diffuseColor.rgb = mix( waterUnder, mix( waterThinOpaque, waterThinOver, waterThinShare ), waterCover );');
            expect(on[0].fragment).toContain('roughnessFactor = mix( roughnessFactor, 0.7, waterThinSurface );');
            expect(on[0].fragment).toContain('waterGlitterCover = waterThinSurface;');
            expect(on[0].fragment).not.toContain('waterCover * GLITTER_FOAM');
            // The spilling roller's band stays opaque.
            expect(on[0].fragment.includes('* ( 1.0 - waterBandShare );')).toBe(source === roller);
            expect(before[0].fragment).not.toContain('waterThin');
          }
          if (name === 'seeThrough') {
            // Round G6 reads its layer only where one is given (`seeThrough.test.ts`); without, nothing changes.
            expect(changed).toEqual([false, false, false, false, false]);
          }
          if (name === 'tubeShade') {
            expect(changed).toEqual([true, false, true, false, false]);
            for (const k of [0, 2]) expect(on[k].fragment).toContain('radiance *= mix( 1.0, tubeLeaves( tubeMirror, tubeTip ), vTubeShade.w );');
          }
          for (const [k, program] of on.entries()) {
            if (changed[k]) expect(program.key, `${name} ${k}`).not.toBe(before[k].key);
          }
        }
      }
      water.dispose();
    }
  });

  it('bins the thrown sheet\'s tips along the crest, and shades by the opening\'s view', () => {
    // Two points in one bin (along +x, the ray +z): the tip is the furthest thrown, the root the nearest.
    const points = new Float32Array([0.2, 3, 4, 0.4, 0.3, 2, 6, 0.2, 40, 1, 1, 0.1]);
    const tips = updateTubeShade(points, 3, 4, { x: 0, z: 0 }, { x: 0, z: 1 });
    const bin = TUBE_SHADE.bins / 2;
    // The across axis is (−ray.z, ray.x) = (−1, 0): x 0.2–0.3 falls in the bin below the focus.
    const b = 4 * (bin - 1);
    expect([...tips.slice(b, b + 4)].map((v) => +v.toFixed(3))).toEqual([6, 2, 4, 0.3]);
    expect(tips.filter((v, k) => k % 4 === 3 && v >= 0)).toHaveLength(1);
    expect(tubeShadeUniforms.tubeShadeFrame.value.toArray()).toEqual([0, 0, 0, 1]);
    clearTubeShade();
    expect(tips.every((v) => v === -1)).toBe(true);
    // The view factor: a level floor under a tip 45° up sees the sky from the horizon to it, (1 − cos 45°) / 2.
    expect(openingView(0, 1, 1, 1)).toBeCloseTo((1 - Math.SQRT1_2) / 2, 6);
    expect(openingView(0, 1, -1, 1e-9)).toBeCloseTo(1, 6);
    expect(openingView(0, 1, 1, -1)).toBe(1);
  });
});
