import { readFileSync } from 'node:fs';
import { ShaderLib, type Material, type WebGLProgramParametersWithUniforms } from 'three';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { surfZoneConfigFor } from '../../game/PhysicalMode';
import { physicalSettingsFor } from '../../game/SurfConditions';
import { FarFieldOcean } from '../FarFieldOcean';
import { SpillingCurlMesh } from '../SpillingCurlMesh';
import { WaterSurface, type SurfaceSource } from '../WaterSurface';
import { SweptBarrelMesh } from '../barrel/SweptBarrelMesh';
import { faceStreakPhaseKeep } from './faceStreaks';
import { LOOK_SWITCH_NAMES, applyLookSwitches, setLookSwitch } from './lookSwitches';
import {
  RIPPLE_KEEP_OFFSET, RIPPLE_PHASE_B_LINE, RIPPLE_PHASE_OFFSET, RIPPLE_SLOPE_LINE, applyRippleKeepConfig, onRippleKeepChange,
  rippleKeepConfig, rippleKeepMode, rippleKeepProgramKey, rippleKeepSwitch, ripplePhaseKeep, setRippleKeep, withRippleKeep,
} from './rippleKeep';
import { RIPPLE_TILES, rippleSlope, rippleVariance, waterRipplePars } from './rippleTexture';

/** A material's fragment shader and key after its `onBeforeCompile`, on three's physical sources. */
function compiled(material: Material) {
  const shader = { uniforms: {} as Record<string, unknown>, vertexShader: ShaderLib.physical.vertexShader, fragmentShader: ShaderLib.physical.fragmentShader };
  material.onBeforeCompile(shader as unknown as WebGLProgramParametersWithUniforms, undefined as never);
  return { vertex: shader.vertexShader, fragment: shader.fragmentShader, key: material.customProgramCacheKey() };
}

const grid = { xMin: 0, zMin: 0, spacing: 1, nx: 8, nz: 8 };
const cubic: SurfaceSource = { grid, time: 0, bedRevision: 0, write: () => {}, writeBed: () => {}, cubic: true, writeAeration: () => {}, writeFlow: () => {} };

/** Seeded points over an 8 m square. */
function points(count: number): Array<[number, number]> {
  let state = 9;
  const next = () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 2 ** 32;
  };
  return Array.from({ length: count }, () => [next() * 8 - 4, next() * 8 - 4]);
}

/** Both tiles' summed slope, as `waterRippleSlopeAt` sums a phase (the 4 m tile at 1, the 1.3 m at 0.6), exact. */
function phaseSlope(x: number, z: number): [number, number] {
  const [ax, az] = rippleSlope(x / RIPPLE_TILES[0], z / RIPPLE_TILES[0]);
  const [bx, bz] = rippleSlope(x / RIPPLE_TILES[1], z / RIPPLE_TILES[1]);
  return [ax + 0.6 * bx, az + 0.6 * bz];
}

describe('rippleKeep (round G9): the ripples at constant contrast', () => {
  afterEach(() => {
    setRippleKeep('off');
    applyLookSwitches(undefined);
    vi.unstubAllGlobals();
  });

  it('reads `?rippleKeep=on` and nothing else', () => {
    expect(rippleKeepSwitch('?rippleKeep=on')).toBe('on');
    expect(rippleKeepSwitch('?rippleKeep= ON ')).toBe('on');
    for (const search of ['', '?rippleKeep', '?rippleKeep=1', '?ripplekeep=on', '?rippleKeep=off']) expect(rippleKeepSwitch(search), search).toBe('off');
    expect(rippleKeepConfig('?rippleKeep=on')).toEqual({ rippleKeep: 'on' });
    expect(rippleKeepConfig('?rippleKeep=off')).toEqual({});
    expect(rippleKeepConfig('')).toEqual({});
  });

  it('reaches the sea\'s config from the address, and a room pins it absent, so it draws off', () => {
    const conditions = { swell: 'big', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    const canyon = physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' });
    expect(rippleKeepMode.value).toBe('off');
    expect(surfZoneConfigFor(canyon, 5, false)).not.toHaveProperty('rippleKeep');
    vi.stubGlobal('location', { search: '?rippleKeep=on' });
    const solo = surfZoneConfigFor(canyon, 5, false);
    expect(solo.rippleKeep).toBe('on');
    applyRippleKeepConfig(solo);
    expect(rippleKeepMode.value).toBe('on');
    const room = surfZoneConfigFor(canyon, 5, false, { rippleKeep: undefined });
    expect(room.rippleKeep).toBeUndefined();
    applyRippleKeepConfig(room);
    expect(rippleKeepMode.value).toBe('off');
    expect(readFileSync('src/main.ts', 'utf8')).toContain('rippleKeep: undefined');
  });

  it('tells the programs to compile again, and keys them only when on', () => {
    let calls = 0;
    const off = onRippleKeepChange(() => { calls += 1; });
    expect(rippleKeepProgramKey()).toBe('');
    setRippleKeep('on');
    setRippleKeep('on');
    expect(calls).toBe(1);
    expect(rippleKeepProgramKey()).toBe('-ripple-keep');
    off();
  });

  it('is G8\'s factor: 1 when a phase is alone, sqrt 2 halfway', () => {
    expect(ripplePhaseKeep(0)).toBe(1);
    expect(ripplePhaseKeep(1)).toBe(1);
    expect(ripplePhaseKeep(0.5)).toBeCloseTo(Math.SQRT2, 12);
    for (const w of [0.1, 0.3, 0.7]) expect(ripplePhaseKeep(w)).toBe(faceStreakPhaseKeep(w));
  });

  it('reads phase B where the map is unrelated to phase A, which today\'s offset is not', () => {
    const set = points(1500);
    const correlation = (offset: readonly [number, number]) => {
      let ab = 0;
      let aa = 0;
      let bb = 0;
      for (const [x, z] of set) {
        const a = phaseSlope(x, z);
        const b = phaseSlope(x + offset[0], z + offset[1]);
        ab += a[0] * b[0] + a[1] * b[1];
        aa += a[0] * a[0] + a[1] * a[1];
        bb += b[0] * b[0] + b[1] * b[1];
      }
      return ab / Math.sqrt(aa * bb);
    };
    expect(correlation(RIPPLE_PHASE_OFFSET)).toBeGreaterThan(0.18);
    expect(Math.abs(correlation(RIPPLE_KEEP_OFFSET))).toBeLessThan(0.03);
  });

  it('keeps the ripples\' rms through the cycle with no current, where the linear sum dips to 0.78', () => {
    // The far ocean, the curl and the swept barrel pass no current, so B is A moved by the offset alone.
    const set = points(1500);
    const rms = (offset: readonly [number, number], w: number, keep: boolean) => {
      let squares = 0;
      for (const [x, z] of set) {
        const a = phaseSlope(x, z);
        const b = phaseSlope(x + offset[0], z + offset[1]);
        const k = keep ? ripplePhaseKeep(w) : 1;
        squares += (k * (w * a[0] + (1 - w) * b[0])) ** 2 + (k * (w * a[1] + (1 - w) * b[1])) ** 2;
      }
      return Math.sqrt(squares / set.length);
    };
    const alone = rms(RIPPLE_KEEP_OFFSET, 1, true);
    for (const w of [0, 0.1, 0.25, 0.5, 0.75, 0.9]) {
      expect(rms(RIPPLE_KEEP_OFFSET, w, true) / alone, `w ${w}`).toBeGreaterThan(0.97);
      expect(rms(RIPPLE_KEEP_OFFSET, w, true) / alone, `w ${w}`).toBeLessThan(1.03);
    }
    // Today: the contrast falls at mid-cycle; G8's factor alone at today's offset overshoots.
    expect(rms(RIPPLE_PHASE_OFFSET, 0.5, false) / alone).toBeLessThan(0.8);
    expect(rms(RIPPLE_PHASE_OFFSET, 0.5, true) / alone).toBeGreaterThan(1.06);
  });

  it('rewrites the two lines of `waterRippleSlopeAt` and nothing else; off, the program as it is', () => {
    expect(waterRipplePars.split(RIPPLE_PHASE_B_LINE)).toHaveLength(2);
    expect(waterRipplePars.split(RIPPLE_SLOPE_LINE)).toHaveLength(2);
    expect(withRippleKeep(waterRipplePars, 'off')).toBe(waterRipplePars);
    const on = withRippleKeep(waterRipplePars, 'on');
    expect(on).not.toContain(RIPPLE_PHASE_B_LINE);
    expect(on).not.toContain(RIPPLE_SLOPE_LINE);
    expect(on).toContain('vec2 pb = p - flow * b * RIPPLE_PERIOD + vec2( 6.94, 6.36 );');
    expect(on).toContain('vec2 slope = inversesqrt( w * w + ( 1.0 - w ) * ( 1.0 - w ) ) * ( w * ( a0.xy + 0.6 * a1.xy ) + ( 1.0 - w ) * ( b0.xy + 0.6 * b1.xy ) );');
    // Every other line is today's: the unresolved variance and the glitter's covariance stay linear in w.
    const kept = (text: string) => text.split('\n').filter((line) => !line.includes('vec2 pb =') && !line.includes('vec2 slope =') && !line.trim().startsWith('//'));
    expect(kept(on)).toEqual(kept(waterRipplePars));
    expect(on).toContain('float variance = w * ( waterRippleLayerVariance( a0 ) + 0.36 * waterRippleLayerVariance( a1 ) )');
    expect(on).toContain('waterRippleCov = strength * strength * ( w * ( waterRippleLayerCov( a0 ) + 0.36 * waterRippleLayerCov( a1 ) )');
    expect(() => withRippleKeep('void main() {}', 'on')).toThrow();
    expect(() => withRippleKeep(`${waterRipplePars}\n${waterRipplePars}`, 'on')).toThrow();
  });

  it('leaves the CPU mirror of the variance as it is: linear in w, which is the kept sum\'s variance', () => {
    // Two independent phases of equal variance V: the kept sum's is keep²·(w² + (1 − w)²)·V = V, as the mirror's w·V + (1 − w)·V.
    const blurred = (variance: number): [number, number, number, number] => [0, 0, variance / 2, variance / 2];
    for (const w of [0, 0.25, 0.5, 0.8]) {
      const mirror = rippleVariance(blurred(0.01), blurred(0.01), blurred(0.01), blurred(0.01), w);
      expect(mirror).toBeCloseTo(ripplePhaseKeep(w) ** 2 * (w * w + (1 - w) * (1 - w)) * 1.36 * 0.01, 12);
    }
  });

  it('changes the four Rich programs that draw the ripples, as one look, with the seven look switches too; off, each as before', () => {
    const water = new WaterSurface(cubic);
    const curl = new SpillingCurlMesh(water.materialUniforms);
    const barrel = new SweptBarrelMesh(water.materialUniforms);
    const far = new FarFieldOcean();
    const materials = [water.mesh.material, curl.mesh.material, barrel.mesh.material, far.mesh.material];
    for (const seven of [false, true]) {
      for (const name of LOOK_SWITCH_NAMES) setLookSwitch(name, seven);
      for (const look of ['classic', 'rich'] as const) {
        water.setLook(look);
        curl.setLook(look);
        barrel.setLook(look);
        far.setLook(look);
        const before = materials.map(compiled);
        setRippleKeep('on');
        const on = materials.map(compiled);
        setRippleKeep('off');
        expect(materials.map(compiled)).toEqual(before);
        for (let k = 0; k < materials.length; k += 1) {
          expect(on[k].vertex).toBe(before[k].vertex);
          if (look === 'classic') {
            expect(on[k], `classic ${k}`).toEqual(before[k]);
            continue;
          }
          expect(before[k].key).not.toContain('-ripple-keep');
          expect(on[k].key.replace('-ripple-keep', '')).toBe(before[k].key);
          expect(on[k].fragment).toBe(withRippleKeep(before[k].fragment, 'on'));
          expect(on[k].fragment).toContain('inversesqrt( w * w + ( 1.0 - w ) * ( 1.0 - w ) ) * ( w * ( a0.xy');
        }
        if (look === 'rich' && seven) {
          // `?faceStreaks=on` adds its layer right after the ripples, its own phases kept (G8), on the kept ripples.
          expect(on[0].fragment).toContain('waterSlope += waterRippleSlopeAt( vWaterWorld.xz, vWaterFlow );\n  waterSlope += faceStreakSlope(');
          expect(on[0].fragment).toContain('float keep = inversesqrt( w * w + ( 1.0 - w ) * ( 1.0 - w ) );');
        }
      }
    }
  });
});
