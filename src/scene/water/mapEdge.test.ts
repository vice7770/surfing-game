import { readFileSync } from 'node:fs';
import { ShaderLib, type WebGLProgramParametersWithUniforms } from 'three';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { surfZoneConfigFor } from '../../game/PhysicalMode';
import { physicalSettingsFor } from '../../game/SurfConditions';
import { EdgeBand } from '../EdgeBand';
import { FarFieldOcean } from '../FarFieldOcean';
import { WaterSurface, type SurfaceSource } from '../WaterSurface';
import { applyMapEdgeConfig, mapEdgeConfig, mapEdgeMode, mapEdgeProgramKey, mapEdgeSwitch, setMapEdge } from './mapEdge';

const grid = { xMin: -20, zMin: -40, spacing: 1, nx: 41, nz: 31 };
const source: SurfaceSource = { grid, time: 0, bedRevision: 0, write: () => {}, writeBed: () => {} };

function compiled(material: { onBeforeCompile: (shader: WebGLProgramParametersWithUniforms, renderer: never) => void }) {
  const shader = { uniforms: {}, vertexShader: ShaderLib.physical.vertexShader, fragmentShader: ShaderLib.physical.fragmentShader } as unknown as WebGLProgramParametersWithUniforms;
  material.onBeforeCompile(shader, undefined as never);
  return { vertex: shader.vertexShader, fragment: shader.fragmentShader };
}

afterEach(() => setMapEdge('off'));

describe('?mapEdge=natural (round G12)', () => {
  it('reads only `natural`, travels in the sea\'s config from the address, and a room pins it absent', () => {
    for (const search of ['', '?mapEdge', '?mapEdge=on', '?mapedge=natural', '?mapEdge=flat']) expect(mapEdgeSwitch(search), search).toBe('off');
    expect(mapEdgeSwitch('?mapEdge=Natural')).toBe('natural');
    expect(mapEdgeConfig('?mapEdge=natural')).toEqual({ mapEdge: 'natural' });
    expect(mapEdgeConfig('')).toEqual({});
    const settings = physicalSettingsFor('canyon', { swell: 'big', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' });
    vi.stubGlobal('location', { search: '' });
    expect(surfZoneConfigFor(settings, 5, false)).not.toHaveProperty('mapEdge');
    vi.stubGlobal('location', { search: '?mapEdge=natural' });
    expect(surfZoneConfigFor(settings, 5, false).mapEdge).toBe('natural');
    expect(surfZoneConfigFor(settings, 5, false, { mapEdge: undefined }).mapEdge).toBeUndefined();
    vi.unstubAllGlobals();
    expect(readFileSync('src/main.ts', 'utf8')).toContain('mapEdge: undefined');
    applyMapEdgeConfig({ mapEdge: 'natural' });
    expect(mapEdgeMode.value).toBe('natural');
    applyMapEdgeConfig({});
    expect(mapEdgeMode.value).toBe('off');
    expect(mapEdgeProgramKey('off')).toBe('');
  });

  it('is read by no code that steps the water: the felt water cannot see it', () => {
    // The worker's code (src/wave, the host and the worker core) never reads the switch: its config field is carried only.
    // Its code, comments left out.
    const wave = readFileSync('src/wave/SurfZoneSimulation.ts', 'utf8').split('\n').filter((line) => !/^\s*(\*|\/\*\*|\/\/)/.test(line)).join('\n');
    expect(wave).toContain('  mapEdge?: \'natural\';');
    expect(wave).not.toMatch(/\.mapEdge\b|mapEdge\s*[,}]|mapEdge\s*=/);
    for (const file of ['src/game/SurfZoneHost.ts', 'src/game/SurfZoneWorkerCore.ts', 'src/wave/SurfZoneRunner.ts', 'src/wave/ShallowWaterSolver.ts']) {
      expect(readFileSync(file, 'utf8'), file).not.toContain('mapEdge');
    }
  });

  it('colours the edge band by the bed beyond the map with it on; off, the band\'s program is today\'s', () => {
    const far = new FarFieldOcean();
    for (const cubic of [false, true]) {
      for (const look of ['classic', 'rich'] as const) {
        const water = new WaterSurface({ ...source, cubic });
        water.setLook(look);
        const band = new EdgeBand(water, far);
        const off = compiled(band.mesh.material);
        const keyOff = band.mesh.material.customProgramCacheKey();
        expect(keyOff).toBe(`${water.mesh.material.customProgramCacheKey()}-edge-band`);
        expect(off.vertex).not.toContain('waterNaturalW');
        band.mesh.material.needsUpdate = false;
        const version = band.mesh.material.version;
        setMapEdge('natural');
        expect(band.mesh.material.version).toBeGreaterThan(version);
        const on = compiled(band.mesh.material);
        expect(band.mesh.material.customProgramCacheKey()).toBe(`${keyOff}-map-edge-natural`);
        expect(on.vertex).toContain('float waterNaturalW = smoothstep( 0.0, 16.0, waterSideOut );');
        expect(on.vertex).toContain('vWaterDepth = mix( vWaterDepth, max( 0.0, waterFarDepth + waterHeight ), waterNaturalW );');
        // Only the depth (and a rock floor's cover) changes: take the natural block out and the program is off's.
        const block = on.vertex.slice(on.vertex.indexOf('\n{\n  float waterSideOut'), on.vertex.indexOf('\n}', on.vertex.indexOf('waterNaturalW > 0.0')) + 2);
        expect(on.vertex.replace(block, '')).toBe(off.vertex);
        expect(on.fragment).toBe(off.fragment);
        setMapEdge('off');
        expect(compiled(band.mesh.material).vertex).toBe(off.vertex);
        band.dispose();
      }
    }
  });
});
