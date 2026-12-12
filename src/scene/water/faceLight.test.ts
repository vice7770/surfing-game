import { readFileSync } from 'node:fs';
import { ShaderLib, type Material, type WebGLProgramParametersWithUniforms } from 'three';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { surfZoneConfigFor } from '../../game/PhysicalMode';
import { physicalSettingsFor } from '../../game/SurfConditions';
import { EdgeBand } from '../EdgeBand';
import { FarFieldOcean } from '../FarFieldOcean';
import { WaterSurface, type SurfaceSource } from '../WaterSurface';
import { setBarEdge } from './barEdge';
import {
  FACE_LIGHT, FACE_LIGHT_GLOW_LINE, FACE_LIGHT_RIPPLE_LINE, FACE_STREAK_RETURN, applyFaceLightConfig, faceLightConfig, faceLightMode, faceLightPars,
  faceLightProgramKey, faceLightSwitch, faceLightUniforms, onFaceLightChange, setFaceLight, withFaceLight, withoutStreakSlopes,
} from './faceLight';
import { setFarWater } from './farWater';
import { applyLookSwitches, setLookSwitch } from './lookSwitches';
import { setMapEdge } from './mapEdge';
import { setRippleKeep } from './rippleKeep';

function compiled(material: Material) {
  const shader = { uniforms: {} as Record<string, unknown>, vertexShader: ShaderLib.physical.vertexShader, fragmentShader: ShaderLib.physical.fragmentShader };
  material.onBeforeCompile(shader as unknown as WebGLProgramParametersWithUniforms, undefined as never);
  return { vertex: shader.vertexShader, fragment: shader.fragmentShader, key: material.customProgramCacheKey() };
}

const grid = { xMin: -20, zMin: -40, spacing: 1, nx: 41, nz: 31 };
const source: SurfaceSource = { grid, time: 0, bedRevision: 0, write: () => {}, writeBed: () => {}, cubic: true, writeAeration: () => {}, writeFlow: () => {} };

const RIPPLE_ON = '// ?faceLight=midday (round G15): the ripples turned along the crest, in the face\'s frame.\n  waterSlope += faceLightRippleSlope( vWaterWorld.xz, vWaterFlow, waterSurfaceSlope );';
const STREAKS_ON = '  return vec2( 0.0 ); // ?faceLight=midday (round G15): the lines\' blur, not their slope\n}';
const GLOW_ON = '\n            * smoothstep( 0.0, waterFaceLight.w, glowSunS ); // ?faceLight=midday: no line along the crest\'s rim';

/** The switch's own text taken out of a fragment program: its function (inserted before `main`; the band adds its own after), its ripple line, its glow factor, the streaks' return. */
function undoFaceLight(fragment: string): string {
  return fragment.replace(`${faceLightPars}\n`, '').replace(RIPPLE_ON, FACE_LIGHT_RIPPLE_LINE).replace(GLOW_ON, ';').replace(STREAKS_ON, FACE_STREAK_RETURN);
}

describe('?faceLight=midday (round G15): the forming face\'s light at midday', () => {
  afterEach(() => {
    setFaceLight('off');
    setBarEdge('off');
    setFarWater('off');
    setMapEdge('off');
    setRippleKeep('off');
    applyLookSwitches(undefined);
    vi.unstubAllGlobals();
  });

  it('reads only `midday`, travels in the sea\'s config from the address, and a room pins it absent', () => {
    for (const search of ['', '?faceLight', '?faceLight=on', '?facelight=midday', '?faceLight=off']) expect(faceLightSwitch(search), search).toBe('off');
    expect(faceLightSwitch('?faceLight= Midday ')).toBe('midday');
    expect(faceLightConfig('?faceLight=midday')).toEqual({ faceLight: 'midday' });
    expect(faceLightConfig('')).toEqual({});
    const settings = physicalSettingsFor('canyon', { swell: 'big', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' });
    vi.stubGlobal('location', { search: '' });
    expect(surfZoneConfigFor(settings, 5, false)).not.toHaveProperty('faceLight');
    vi.stubGlobal('location', { search: '?faceLight=midday' });
    const solo = surfZoneConfigFor(settings, 5, false);
    expect(solo.faceLight).toBe('midday');
    applyFaceLightConfig(solo);
    expect(faceLightMode.value).toBe('midday');
    const room = surfZoneConfigFor(settings, 5, false, { faceLight: undefined });
    expect(room.faceLight).toBeUndefined();
    applyFaceLightConfig(room);
    expect(faceLightMode.value).toBe('off');
    expect(readFileSync('src/main.ts', 'utf8')).toContain('faceLight: undefined');
    expect(faceLightProgramKey('off')).toBe('');
  });

  it('is read by no code that steps the water: the felt water cannot see it', () => {
    const wave = readFileSync('src/wave/SurfZoneSimulation.ts', 'utf8').split('\n').filter((line) => !/^\s*(\*|\/\*\*|\/\/)/.test(line)).join('\n');
    expect(wave).toContain('  faceLight?: \'midday\';');
    expect(wave).not.toMatch(/\.faceLight\b|faceLight\s*[,}]|faceLight\s*=/);
    for (const file of ['src/game/SurfZoneHost.ts', 'src/game/SurfZoneWorkerCore.ts', 'src/wave/SurfZoneRunner.ts', 'src/wave/ShallowWaterSolver.ts']) {
      expect(readFileSync(file, 'utf8'), file).not.toContain('faceLight');
    }
  });

  it('rewrites its ripple line and the glow\'s sun lobe once each, and refuses a program it does not know', () => {
    const glow = withFaceLight(`void main() {\n${FACE_LIGHT_RIPPLE_LINE}\nx ${FACE_LIGHT_GLOW_LINE}\n}`, 'midday');
    expect(glow).toContain(RIPPLE_ON);
    expect(glow).toContain(GLOW_ON);
    expect(undoFaceLight(glow)).toBe(`void main() {\n${FACE_LIGHT_RIPPLE_LINE}\nx ${FACE_LIGHT_GLOW_LINE}\n}`);
    expect(withFaceLight(`void main() {\n${FACE_LIGHT_RIPPLE_LINE}\n}`, 'midday')).not.toContain('glowSunS');
    expect(() => withFaceLight('void main() {}', 'midday')).toThrow(/faceLight/);
    expect(() => withFaceLight(`void main() {\n${FACE_LIGHT_RIPPLE_LINE}\n${FACE_LIGHT_GLOW_LINE}${FACE_LIGHT_GLOW_LINE}}`, 'midday')).toThrow(/faceLight/);
    expect(withFaceLight('anything', 'off')).toBe('anything');
    expect(withoutStreakSlopes(`a${FACE_STREAK_RETURN}b`, 'midday')).toBe(`a${STREAKS_ON}b`);
    expect(() => withoutStreakSlopes('void main() {}', 'midday')).toThrow(/faceLight/);
    expect(withoutStreakSlopes('anything', 'off')).toBe('anything');
    expect(faceLightPars).toContain(`float keep = mix( 1.0, inversesqrt( w * w + ( 1.0 - w ) * ( 1.0 - w ) ), ${FACE_LIGHT.keep.toFixed(2)} );`);
  });

  it('off, every water program and key is today\'s; on, only the tank\'s Rich fragment changes, by the switch\'s own text', () => {
    const far = new FarFieldOcean();
    for (const natural of [false, true]) {
      setMapEdge(natural ? 'natural' : 'off');
      for (const [glow, streaks, keep, bar] of [[false, false, false, false], [true, false, false, true], [false, true, true, false], [true, true, false, true]]) {
        setLookSwitch('waterGlow', glow);
        setLookSwitch('faceStreaks', streaks);
        setRippleKeep(keep ? 'on' : 'off');
        setBarEdge(bar ? 'soft' : 'off');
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
            expect(tankOff.key).not.toContain('face-light');
            expect(tankOff.fragment).not.toContain('faceLight');
            // Its uniform is in the water's own set either way, so a program the cache brings back finds it.
            expect(water.materialUniforms.waterFaceLight).toBe(faceLightUniforms.waterFaceLight);
            let calls = 0;
            const stop = onFaceLightChange(() => { calls += 1; });
            setFaceLight('midday');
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
              expect(tankOn.key).toBe(`${tankOff.key}-face-light-midday`);
              expect(bandOn.key).toContain('-face-light-midday');
              for (const [on, off] of [[tankOn, tankOff], [bandOn, bandOff]]) {
                expect(on.vertex).toBe(off.vertex);
                expect(on.fragment).toContain('faceLightRippleSlope( vWaterWorld.xz');
                expect(on.fragment.includes(GLOW_ON)).toBe(glow);
                // The stripes are its to replace: the streak layer keeps its variance and adds no slope.
                expect(on.fragment.includes(STREAKS_ON)).toBe(streaks);
                expect(undoFaceLight(on.fragment)).toBe(off.fragment);
              }
            }
            setFaceLight('off');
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
