import { readFileSync } from 'node:fs';
import { ShaderLib, type WebGLProgramParametersWithUniforms } from 'three';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { surfZoneConfigFor } from '../../game/PhysicalMode';
import { physicalSettingsFor } from '../../game/SurfConditions';
import { EdgeBand } from '../EdgeBand';
import { FAR_SPACING, FarFieldOcean, NATURAL_FAR_SPACING, farCrestFoam } from '../FarFieldOcean';
import { buildGridGeometry } from '../gridGeometry';
import { SpotSeabed } from '../SpotSeabed';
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

  it('colours the edge band by the bed beyond the map and gathers its far foam on the crests with it on; off, the band\'s program is today\'s', () => {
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
        const crest = ` * ${farCrestFoam('waterFarHeight', 'waterFarDepth')}`;
        expect(on.vertex).toContain(crest);
        // Only the depth (and a rock floor's cover) and the far foam's share change: take them out and the program is off's.
        const block = on.vertex.slice(on.vertex.indexOf('\n{\n  float waterSideOut'), on.vertex.indexOf('\n}', on.vertex.indexOf('waterNaturalW > 0.0')) + 2);
        expect(on.vertex.replace(block, '').replace(crest, '')).toBe(off.vertex);
        expect(on.fragment).toBe(off.fragment);
        setMapEdge('off');
        expect(compiled(band.mesh.material).vertex).toBe(off.vertex);
        band.dispose();
      }
    }
  });

  it('gives the far ocean its crest foam, the tank\'s offshore foam for its ripples and a finer mesh with it on; off, as today', () => {
    const far = new FarFieldOcean();
    for (const look of ['classic', 'rich'] as const) {
      far.setLook(look);
      const off = compiled(far.mesh.material);
      const keyOff = far.mesh.material.customProgramCacheKey();
      expect(off.vertex).not.toContain('vFarRippleFoam');
      const version = far.mesh.material.version;
      setMapEdge('natural');
      expect(far.mesh.material.version).toBeGreaterThan(version);
      expect(far.mesh.material.customProgramCacheKey()).toContain('-map-edge-natural');
      const on = compiled(far.mesh.material);
      expect(on.vertex).toContain(farCrestFoam('farHeight', 'farDepth'));
      expect(on.vertex).toContain('vFarRippleFoam = clamp( texelFetch( waterSurface, ivec2( farRippleG + 0.5 ), 0 ).g, 0.0, 0.3 );');
      if (look === 'rich') expect(on.fragment).toContain('waterRippleFoamGain( max( vWaterFoam, vFarRippleFoam ) )');
      setMapEdge('off');
      expect(compiled(far.mesh.material)).toEqual(off);
      expect(far.mesh.material.customProgramCacheKey()).toBe(keyOff);
    }
    // The mesh: rows and columns at most NATURAL_FAR_SPACING apart with it on, FAR_SPACING off.
    const profile = { count: 1, offshoreZ: -1500, shoreZ: 30, shoreSamples: 2, offshoreSamples: 2, samples: 3, table: new Float32Array(2 * 3 * 2 * 4), kx: new Float32Array(1), omega: new Float64Array(1), referenceZ: -480 };
    const hole = { xMin: -320, xMax: 320, zMin: -480, zMax: 30 };
    const widest = () => {
      const p = far.mesh.geometry.getAttribute('position');
      const xs = [...new Set(Array.from({ length: p.count }, (_, i) => p.getX(i)))].sort((a, b) => a - b);
      return Math.max(...xs.slice(1).map((x, i) => x - xs[i]));
    };
    far.setProfile(profile as never, hole, { x: -112, z: -180 }, { extent: 1500 });
    expect(widest()).toBeCloseTo(FAR_SPACING, 0);
    setMapEdge('natural');
    far.setProfile(profile as never, hole, { x: -112, z: -180 }, { extent: 1500 });
    expect(widest()).toBeLessThanOrEqual(NATURAL_FAR_SPACING + 1e-3);
    far.dispose();
  });

  it('reads the seabed\'s wet sand past the water\'s grid as the water is with it on; off, the program is today\'s', () => {
    const seabed = new SpotSeabed();
    const u = { value: 0 };
    seabed.useCaustics({} as never, { waterAttenuation: u, waterSunDirection: u, waterSurface: u, waterGrid: u, waterGridSize: u, waterWetSand: u } as never);
    const off = compiled(seabed.mesh.material);
    const keyOff = seabed.mesh.material.customProgramCacheKey();
    expect(off.fragment).toContain('float wetSand = texture2D( waterWetSand,');
    setMapEdge('natural');
    const on = compiled(seabed.mesh.material);
    expect(seabed.mesh.material.customProgramCacheKey()).toBe(keyOff.replace('-wet-sand', '-wet-sand-map-edge-natural'));
    expect(on.fragment).not.toContain('texture2D( waterWetSand, ( ( vSeabedWorld.xz');
    expect(on.fragment).toContain('float wetSand = waterWetSandNatural( vSeabedWorld.xz );');
    expect(on.fragment).toContain('if ( g.y > waterGridSize.y - 1.0 ) return 0.0;\n  g.x = waterFoldX( g.x );');
    setMapEdge('off');
    expect(compiled(seabed.mesh.material)).toEqual(off);
    // The grid's holes (the sea part of the seabed past its old reach, left out with it on).
    const geometry = buildGridGeometry([0, 1, 2, 3], [0, 1, 2], [{ xMin: -1, xMax: 1, zMin: -1, zMax: 3 }, { xMin: 2, xMax: 9, zMin: -1, zMax: 1 }]);
    expect(geometry.getIndex()!.count / 6).toBe(6 - 2 - 1);
  });
});

