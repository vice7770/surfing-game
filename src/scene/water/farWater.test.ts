import { readFileSync } from 'node:fs';
import { ShaderLib, type Material, type WebGLProgramParametersWithUniforms } from 'three';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { surfZoneConfigFor } from '../../game/PhysicalMode';
import { physicalSettingsFor } from '../../game/SurfConditions';
import { EdgeBand } from '../EdgeBand';
import { FarFieldOcean } from '../FarFieldOcean';
import { WaterSurface, type SurfaceSource } from '../WaterSurface';
import {
  FAR_WATER, FAR_WATER_FINE_LINE, FAR_WATER_SURFACE_LINE, applyFarWaterConfig, farWaterConfig, farWaterMode, farWaterProgramKey,
  farWaterSwitch, farWaterUniforms, onFarWaterChange, setFarWater, withFarWater,
} from './farWater';
import { applyLookSwitches, setLookSwitch } from './lookSwitches';
import { setMapEdge } from './mapEdge';

/** A material's shaders, uniforms and key after its `onBeforeCompile`, on three's physical sources. */
function compiled(material: Material) {
  const shader = { uniforms: {} as Record<string, unknown>, vertexShader: ShaderLib.physical.vertexShader, fragmentShader: ShaderLib.physical.fragmentShader };
  material.onBeforeCompile(shader as unknown as WebGLProgramParametersWithUniforms, undefined as never);
  return { vertex: shader.vertexShader, fragment: shader.fragmentShader, uniforms: shader.uniforms, key: material.customProgramCacheKey() };
}

const grid = { xMin: -20, zMin: -40, spacing: 1, nx: 41, nz: 31 };
const source: SurfaceSource = { grid, time: 0, bedRevision: 0, write: () => {}, writeBed: () => {}, cubic: true, writeAeration: () => {}, writeFlow: () => {} };
const BEHIND = 'float waterBehind = pow( max( 0.0, dot( -waterV, waterSunDirection ) ), 4.0 );';

describe('?farWater=band (round G13b): the far tank water drawn the edge band\'s way', () => {
  afterEach(() => {
    setFarWater('off');
    setMapEdge('off');
    applyLookSwitches(undefined);
    vi.unstubAllGlobals();
  });

  it('reads only `band`, travels in the sea\'s config from the address, and a room pins it absent', () => {
    for (const search of ['', '?farWater', '?farWater=on', '?farwater=band', '?farWater=off']) expect(farWaterSwitch(search), search).toBe('off');
    expect(farWaterSwitch('?farWater= Band ')).toBe('band');
    expect(farWaterConfig('?farWater=band')).toEqual({ farWater: 'band' });
    expect(farWaterConfig('')).toEqual({});
    const settings = physicalSettingsFor('canyon', { swell: 'big', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' });
    vi.stubGlobal('location', { search: '' });
    expect(surfZoneConfigFor(settings, 5, false)).not.toHaveProperty('farWater');
    vi.stubGlobal('location', { search: '?farWater=band' });
    const solo = surfZoneConfigFor(settings, 5, false);
    expect(solo.farWater).toBe('band');
    applyFarWaterConfig(solo);
    expect(farWaterMode.value).toBe('band');
    const room = surfZoneConfigFor(settings, 5, false, { farWater: undefined });
    expect(room.farWater).toBeUndefined();
    applyFarWaterConfig(room);
    expect(farWaterMode.value).toBe('off');
    expect(readFileSync('src/main.ts', 'utf8')).toContain('farWater: undefined');
    expect(farWaterProgramKey('off')).toBe('');
  });

  it('is read by no code that steps the water: the felt water cannot see it', () => {
    const wave = readFileSync('src/wave/SurfZoneSimulation.ts', 'utf8').split('\n').filter((line) => !/^\s*(\*|\/\*\*|\/\/)/.test(line)).join('\n');
    expect(wave).toContain('  farWater?: \'band\';');
    expect(wave).not.toMatch(/\.farWater\b|farWater\s*[,}]|farWater\s*=/);
    for (const file of ['src/game/SurfZoneHost.ts', 'src/game/SurfZoneWorkerCore.ts', 'src/wave/SurfZoneRunner.ts', 'src/wave/ShallowWaterSolver.ts']) {
      expect(readFileSync(file, 'utf8'), file).not.toContain('farWater');
    }
  });

  it('keeps every pixel within 30 m of the rider per pixel from each ride view (the side view stands 14 m off)', () => {
    expect(FAR_WATER.near).toBeGreaterThanOrEqual(30 + 14);
    expect(farWaterUniforms.waterFarWater.value.toArray()).toEqual([FAR_WATER.near, FAR_WATER.blend]);
  });

  it('off, the tank\'s programs and keys are today\'s, in both looks and with the glow; on, the Rich one alone changes', () => {
    for (const glow of [false, true]) {
      setLookSwitch('waterGlow', glow);
      for (const look of ['classic', 'rich'] as const) {
        const water = new WaterSurface(source);
        water.setLook(look);
        const off = compiled(water.mesh.material);
        expect(off.key).not.toContain('far-water');
        let calls = 0;
        const stop = onFarWaterChange(() => { calls += 1; });
        const version = water.mesh.material.version;
        setFarWater('band');
        expect(calls).toBe(1);
        stop();
        const on = compiled(water.mesh.material);
        if (look === 'classic') {
          expect(on).toEqual(off);
        } else {
          expect(water.mesh.material.version).toBeGreaterThan(version);
          expect(on.key).toBe(`${off.key}-far-water-band`);
          expect(on.uniforms.waterFarWater).toBe(farWaterUniforms.waterFarWater);
          // The vertices carry the Catmull-Rom slope they already compute.
          expect(off.vertex).not.toContain('vWaterSurfaceSlope');
          expect(on.vertex).toContain('vWaterSurfaceSlope = waterCubicSample.yz;');
          expect(on.vertex.replace('\nvWaterSurfaceSlope = waterCubicSample.yz;', '').replace('\nvarying vec2 vWaterSurfaceSlope;', '')).toBe(off.vertex);
          // The fragment: the surface per pixel only near the camera, and the march faded with it.
          expect(off.fragment).toContain(FAR_WATER_SURFACE_LINE);
          expect(on.fragment).not.toContain(FAR_WATER_SURFACE_LINE);
          expect(on.fragment).toContain(FAR_WATER_FINE_LINE);
          expect(on.fragment).toContain('distance( world, cameraPosition )');
          if (glow) {
            expect(off.fragment).not.toContain(BEHIND);
            expect(on.fragment).toContain('float glowFar = waterFarDetail( vWaterWorld );\n    if ( glowFar > 0.0 && faceDirection > 0.0');
            expect(on.fragment).toContain('float glowEnter = glowFar * waterLookGains.x * ');
          } else {
            expect(on.fragment).toContain(`${BEHIND}\n    waterBehind *= waterFarDetail( vWaterWorld );`);
          }
        }
        setFarWater('off');
        // Off again: today's program and key; its uniforms today's plus the far water's, which it keeps for a cached
        // program (round uniform-keep, \`keptUniforms.ts\`) and does not declare.
        const back = compiled(water.mesh.material);
        expect({ ...back, uniforms: undefined }).toEqual({ ...off, uniforms: undefined });
        expect(back.uniforms).toMatchObject(off.uniforms);
        water.dispose();
      }
    }
  });

  it('is the same as the shipped program with every pixel near: only the far surface and the march\'s fade are added', () => {
    const water = new WaterSurface(source);
    water.setLook('rich');
    const off = compiled(water.mesh.material).fragment;
    setFarWater('band');
    const on = compiled(water.mesh.material).fragment;
    // Undo the switch's own text: what is left is today's program.
    const undone = on
      .replace(/\nuniform vec2 waterFarWater;\nfloat waterFarDetail\( vec3 world \) \{\n.*\n\}\n\n/, '')
      .replace(/\/\/ \?farWater=band[^\n]*\n {2}float waterFarFine[^\n]*\n {2}vec3 waterSurfaceSample = vec3[^\n]*\n {2}if \( waterFarFine[^\n]*/, FAR_WATER_SURFACE_LINE)
      .replace('\n    waterBehind *= waterFarDetail( vWaterWorld );', '')
      .replace('\nvarying vec2 vWaterSurfaceSlope;', '');
    expect(undone).toBe(off);
    water.dispose();
  });

  it('gives the edge band the camera\'s rule times its own, and leaves its program as it is when off', () => {
    const far = new FarFieldOcean();
    for (const natural of [false, true]) {
      setMapEdge(natural ? 'natural' : 'off');
      for (const glow of [false, true]) {
        setLookSwitch('waterGlow', glow);
        const water = new WaterSurface(source);
        water.setLook('rich');
        const band = new EdgeBand(water, far);
        const off = compiled(band.mesh.material);
        expect(off.fragment).toContain('float waterBandFine = waterBandDetail( vWaterWorld.xz );');
        setFarWater('band');
        // The band follows the water's program (its `sync` before each draw).
        (band as unknown as { sync(): void }).sync();
        const on = compiled(band.mesh.material);
        expect(on.key).toContain('-far-water-band');
        expect(on.fragment).not.toContain('float waterBandFine');
        expect(on.fragment).toContain('float waterFarFine = waterFarDetail( vWaterWorld ) * waterBandDetail( vWaterWorld.xz );');
        expect(on.fragment).toContain('vec3 waterSurfaceSample = vec3( 0.0, vWaterBandSlope );');
        expect(on.fragment).toContain('mix( waterSurfaceSample, waterBandSurface( waterCarvedCubic( vWaterWorld.xz ), vWaterWorld.xz ), waterFarFine );');
        // The band's vertex sets the slope varying to its own blend, so the far surface reads the band's.
        expect(on.vertex).toContain('vWaterSurfaceSlope = waterBandSlope;');
        if (!glow) expect(on.fragment).toContain('* waterBandDetail( vWaterWorld.xz );\n    waterBehind *= waterFarDetail( vWaterWorld );');
        setFarWater('off');
        (band as unknown as { sync(): void }).sync();
        // Off again: today's program and key; its uniforms today's plus the far water's, which it keeps for a cached
        // program (round uniform-keep, \`keptUniforms.ts\`) and does not declare.
        const back = compiled(band.mesh.material);
        expect({ ...back, uniforms: undefined }).toEqual({ ...off, uniforms: undefined });
        expect(back.uniforms).toMatchObject(off.uniforms);
        band.dispose();
        water.dispose();
      }
    }
    far.dispose();
  });

  it('changes nothing on the diagnostic vertex-normal water (`?waterNormals=vertex`), which draws all of it from the vertices', () => {
    vi.stubGlobal('location', { search: '?waterNormals=vertex' });
    const water = new WaterSurface(source);
    water.setLook('rich');
    const off = compiled(water.mesh.material);
    setFarWater('band');
    expect(compiled(water.mesh.material)).toEqual(off);
    water.dispose();
  });

  it('throws on a program without the lines it needs', () => {
    expect(() => withFarWater('void main() {}', 'band')).toThrow(/farWater/);
    expect(withFarWater('anything', 'off')).toBe('anything');
  });
});
