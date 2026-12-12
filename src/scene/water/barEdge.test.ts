import { readFileSync } from 'node:fs';
import { ShaderLib, type Material, type WebGLProgramParametersWithUniforms } from 'three';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { surfZoneConfigFor } from '../../game/PhysicalMode';
import { physicalSettingsFor } from '../../game/SurfConditions';
import { EdgeBand } from '../EdgeBand';
import { FarFieldOcean } from '../FarFieldOcean';
import { WaterSurface, type SurfaceSource } from '../WaterSurface';
import {
  BAR_EDGE_DEPTH_LINE, BAR_EDGE_ROCK_LINE, applyBarEdgeConfig, barEdgeConfig, barEdgeMode, barEdgePars, barEdgeProgramKey, barEdgeSwitch,
  onBarEdgeChange, setBarEdge, withSoftBarEdges,
} from './barEdge';
import { setFarWater } from './farWater';
import { applyLookSwitches, setLookSwitch } from './lookSwitches';
import { setMapEdge } from './mapEdge';

function compiled(material: Material) {
  const shader = { uniforms: {} as Record<string, unknown>, vertexShader: ShaderLib.physical.vertexShader, fragmentShader: ShaderLib.physical.fragmentShader };
  material.onBeforeCompile(shader as unknown as WebGLProgramParametersWithUniforms, undefined as never);
  return { vertex: shader.vertexShader, fragment: shader.fragmentShader, key: material.customProgramCacheKey() };
}

const grid = { xMin: -20, zMin: -40, spacing: 1, nx: 41, nz: 31 };
const source: SurfaceSource = { grid, time: 0, bedRevision: 0, write: () => {}, writeBed: () => {}, cubic: true, writeAeration: () => {}, writeFlow: () => {} };

/** The switch's own text in a vertex program: its function before `main`, and its block in place of the depth line. */
function undoSoft(vertex: string): string {
  return vertex
    .replace(`${barEdgePars}\nvoid main() {`, 'void main() {')
    .replace(/\/\/ \?barEdge=soft[^\n]*\n\{ float waterRawDepth[^\n]*\n {2}vWaterDepth = [^\n]*\}/, BAR_EDGE_DEPTH_LINE);
}

describe('?barEdge=soft (round G13b, his A2): the bars\' straight colour edges drawn soft', () => {
  afterEach(() => {
    setBarEdge('off');
    setFarWater('off');
    setMapEdge('off');
    applyLookSwitches(undefined);
    vi.unstubAllGlobals();
  });

  it('reads only `soft`, travels in the sea\'s config from the address, and a room pins it absent', () => {
    for (const search of ['', '?barEdge', '?barEdge=on', '?baredge=soft', '?barEdge=off']) expect(barEdgeSwitch(search), search).toBe('off');
    expect(barEdgeSwitch('?barEdge= Soft ')).toBe('soft');
    expect(barEdgeConfig('?barEdge=soft')).toEqual({ barEdge: 'soft' });
    expect(barEdgeConfig('')).toEqual({});
    const settings = physicalSettingsFor('canyon', { swell: 'big', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' });
    vi.stubGlobal('location', { search: '' });
    expect(surfZoneConfigFor(settings, 5, false)).not.toHaveProperty('barEdge');
    vi.stubGlobal('location', { search: '?barEdge=soft' });
    const solo = surfZoneConfigFor(settings, 5, false);
    expect(solo.barEdge).toBe('soft');
    applyBarEdgeConfig(solo);
    expect(barEdgeMode.value).toBe('soft');
    const room = surfZoneConfigFor(settings, 5, false, { barEdge: undefined });
    expect(room.barEdge).toBeUndefined();
    applyBarEdgeConfig(room);
    expect(barEdgeMode.value).toBe('off');
    expect(readFileSync('src/main.ts', 'utf8')).toContain('barEdge: undefined');
    expect(barEdgeProgramKey('off')).toBe('');
  });

  it('is read by no code that steps the water: the felt water cannot see it', () => {
    const wave = readFileSync('src/wave/SurfZoneSimulation.ts', 'utf8').split('\n').filter((line) => !/^\s*(\*|\/\*\*|\/\/)/.test(line)).join('\n');
    expect(wave).toContain('  barEdge?: \'soft\';');
    expect(wave).not.toMatch(/\.barEdge\b|barEdge\s*[,}]|barEdge\s*=/);
    for (const file of ['src/game/SurfZoneHost.ts', 'src/game/SurfZoneWorkerCore.ts', 'src/wave/SurfZoneRunner.ts', 'src/wave/ShallowWaterSolver.ts']) {
      expect(readFileSync(file, 'utf8'), file).not.toContain('barEdge');
    }
  });

  it('draws what G13\'s A2 probe drew: the same blurred, wandering bed and the same fade in from 1 to 2.5 m', () => {
    const probe = readFileSync('docs/research/water-look-g13/a2-options-probe.js.txt', 'utf8');
    const pars = probe.slice(probe.indexOf('const SOFT_PARS = `') + 'const SOFT_PARS = `'.length, probe.indexOf('`;', probe.indexOf('const SOFT_PARS')));
    expect(barEdgePars).toBe(pars
      .replace('${(ARGS.warp ?? 4.5).toFixed(2)}', '4.50')
      .replace('${(ARGS.blur ?? 5).toFixed(2)}', '5.00')
      .split('g13SoftBed').join('waterSoftBed'));
    const soft = withSoftBarEdges(`void main() {\n${BAR_EDGE_DEPTH_LINE}\n}`, 'soft');
    expect(soft).toContain('float waterSoftDepth = waterHeight - ( waterBedAt( waterXZ ) + waterSoftBed( waterXZ ) - waterBedAt( waterXZ ) );');
    expect(soft).toContain('vWaterDepth = max( 0.0, mix( waterRawDepth, waterSoftDepth, smoothstep( 1.0, 2.5, min( waterRawDepth, waterSoftDepth ) ) ) ); }');
    // A rock floor's depth line, as the probe's second case.
    const rock = withSoftBarEdges(`void main() {\n${BAR_EDGE_ROCK_LINE}\n}`, 'soft');
    expect(rock).toContain('float waterRawDepth = waterHeight - waterBedRock.x; float waterSoftDepth = waterHeight - ( waterBedRock.x + waterSoftBed( waterXZ ) - waterBedAt( waterXZ ) );');
    expect(() => withSoftBarEdges('void main() {}', 'soft')).toThrow(/barEdge/);
    expect(withSoftBarEdges('anything', 'off')).toBe('anything');
  });

  it('off, the tank\'s and the band\'s programs and keys are today\'s; on, only the Rich vertex stages change', () => {
    const far = new FarFieldOcean();
    for (const natural of [false, true]) {
      setMapEdge(natural ? 'natural' : 'off');
      for (const glow of [false, true]) {
        setLookSwitch('waterGlow', glow);
        for (const look of ['classic', 'rich'] as const) {
          for (const farWater of [false, true]) {
            setFarWater(farWater ? 'band' : 'off');
            const water = new WaterSurface(source);
            water.setLook(look);
            const band = new EdgeBand(water, far);
            const sync = () => (band as unknown as { sync(): void }).sync();
            sync();
            const tankOff = compiled(water.mesh.material);
            const bandOff = compiled(band.mesh.material);
            const farOff = compiled(far.mesh.material);
            expect(tankOff.key).not.toContain('bar-edge');
            let calls = 0;
            const stop = onBarEdgeChange(() => { calls += 1; });
            setBarEdge('soft');
            stop();
            expect(calls).toBe(1);
            sync();
            const tankOn = compiled(water.mesh.material);
            const bandOn = compiled(band.mesh.material);
            expect(compiled(far.mesh.material)).toEqual(farOff);
            if (look === 'classic') {
              expect(tankOn).toEqual(tankOff);
              expect(bandOn).toEqual(bandOff);
            } else {
              expect(tankOn.key).toBe(`${tankOff.key}-bar-edge-soft`);
              expect(bandOn.key).toContain('-bar-edge-soft');
              for (const [on, off] of [[tankOn, tankOff], [bandOn, bandOff]]) {
                expect(on.fragment).toBe(off.fragment);
                expect(on.vertex).not.toBe(off.vertex);
                expect(undoSoft(on.vertex)).toBe(off.vertex);
              }
            }
            setBarEdge('off');
            sync();
            expect(compiled(water.mesh.material)).toEqual(tankOff);
            expect(compiled(band.mesh.material)).toEqual(bandOff);
            band.dispose();
            water.dispose();
          }
        }
      }
    }
    far.dispose();
  });
});
