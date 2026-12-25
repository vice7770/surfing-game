import { ShaderLib, type Material, type WebGLProgramParametersWithUniforms } from 'three';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { surfZoneConfigFor } from '../../game/PhysicalMode';
import { physicalSettingsFor } from '../../game/SurfConditions';
import { POOL_BARREL_FACES, poolStraightAt } from '../../wave/pool';
import { PoolWave } from '../../wave/pool/PoolWave';
import { SPRAY_STRIDE } from '../../wave/SprayCloud';
import { WaterSurface, type SurfaceSource } from '../WaterSurface';
import { awayFromLanding, clearPoolWhite } from './poolFoam';
import { applyPoolLight } from './poolLight';
import { poolFoamOf, poolLightOf } from './poolSea';
import { applyWaterMoodConfig } from './waterMood';

const conditions = { swell: 'big', tide: 'mid', wind: 'calm', time: 'midday' } as const;
const settings = (spot: 'pool' | 'canyon', waves?: string) => physicalSettingsFor(spot, { ...conditions, ...(waves ? { waves } : {}) } as never, { stage: 2, compute: 'cpu' });
const focus = poolStraightAt(40);
/** A lane and a moment `age` s after its lip has let go. */
const at = (height: number, along: number, age: number) => ({ x: focus.x + along, time: 25 + (height === POOL_BARREL_FACES.big ? 1.1 : 1.6) - along / 5.5 + age });
/** The crest of the wave of that age there: the pool holds several at a time. */
const crestOf = (wave: PoolWave, x: number, time: number, age: number) => {
  for (let z = -230; z < -30; z += 1) { const p = wave['at'](x, z, time); if (Math.abs(p.age - age) < 0.05) return p.crest; }
  throw new Error('no such wave');
};

/** The page's water round a lane, white all over as the machine's worst. */
function washed(height: number, along: number, age: number, white = 1) {
  const wave = new PoolWave(focus, height), { x, time } = at(height, along, age);
  const crest = crestOf(wave, x, time, age);
  const grid = { xMin: x, zMin: crest - 30, spacing: 1, nx: 1, nz: 61 };
  const surface = new Float32Array(2 * 61), air = new Float32Array(61).fill(0.5);
  for (let k = 0; k < 61; k += 1) surface[2 * k + 1] = white;
  clearPoolWhite(wave, surface, air, grid, time);
  return { surface, air, whiteAt: (ahead: number) => surface[2 * (30 + ahead) + 1] };
}

describe('?poolSea=foam: the water under the live foam', () => {
  afterEach(() => {
    applyWaterMoodConfig(undefined);
    applyPoolLight(false);
    vi.unstubAllGlobals();
  });

  it('is asked for by foam and by new, on the solo Peeling tube alone, and the foam engine\'s own switch does nothing there', () => {
    expect([undefined, 'light', 'foam', 'new'].map((poolSea) => [poolFoamOf({ poolSea } as never), poolLightOf({ poolSea } as never)])).toEqual([[false, false], [false, true], [true, false], [true, true]]);
    vi.stubGlobal('location', { search: '?foamEngine=on' });
    expect(poolFoamOf(surfZoneConfigFor(settings('pool', 'peeling'), 5, false) as never)).toBe(false);
    vi.stubGlobal('location', { search: '?poolSea=new&foamEngine=on' });
    expect(poolFoamOf(surfZoneConfigFor(settings('pool', 'peeling'), 5, false) as never)).toBe(true);
    for (const other of [settings('canyon'), settings('pool')]) expect(poolFoamOf(surfZoneConfigFor(other, 5, false) as never)).toBe(false);
  });

  it('loses the machine\'s white and its bubbles in the open tube, on both waves, before and after the lip lands', () => {
    for (const height of Object.values(POOL_BARREL_FACES)) for (const age of [-0.5, 0.3, 0.6, 0.9]) {
      const { air, whiteAt } = washed(height, -70, age);
      expect(Math.max(...air)).toBe(0);
      for (const ahead of [0, 1, 2, 3, 4, 5]) expect(whiteAt(ahead), `${height} m, ${age} s, ${ahead} m`).toBe(0);
      // What an earlier wave left lies on far out, for this one to run into.
      expect(whiteAt(15)).toBeGreaterThan(0.9);
    }
  });

  it('keeps the carried foam where no wave comes', () => {
    const { whiteAt } = washed(POOL_BARREL_FACES.big, -70, -6, 0.3);
    expect(whiteAt(12)).toBeCloseTo(0.3, 3);
  });

  it('keeps the round drops that are not of the landing', () => {
    const height = POOL_BARREL_FACES.big, wave = new PoolWave(focus, height), { x, time } = at(height, -70, 1);
    const crest = crestOf(wave, x, time, 1);
    const drops = new Float32Array(3 * SPRAY_STRIDE);
    [[x, 1, crest + 3], [x, 1, crest + 25], [x, 1, crest - 1]].forEach((place, k) => drops.set(place, k * SPRAY_STRIDE));
    const { particles, count } = awayFromLanding(wave, drops, 3, SPRAY_STRIDE, time);
    expect(count).toBe(1);
    expect(particles[2]).toBeCloseTo(crest + 25, 3);
  });

  it('gives the pool the pieces\' lace in place of its painted foam, within a card\'s sixteen pictures, and gives the old water back', () => {
    const grid = { xMin: -60, zMin: -240, spacing: 1, nx: 161, nz: 241 };
    const source: SurfaceSource = { grid, time: 0, bedRevision: 0, write: () => {}, writeBed: () => {}, cubic: true, writeAeration: () => {}, writeFlow: () => {} };
    const water = new WaterSurface(source);
    const compiled = () => {
      const material = water.mesh.material as Material;
      const shader = { uniforms: {} as Record<string, unknown>, vertexShader: ShaderLib.physical.vertexShader, fragmentShader: ShaderLib.physical.fragmentShader };
      material.onBeforeCompile(shader as unknown as WebGLProgramParametersWithUniforms, undefined as never);
      return { ...shader, key: material.customProgramCacheKey() };
    };
    water.setLook('rich');
    water.setPoolWave(new PoolWave(focus, POOL_BARREL_FACES.big));
    const before = compiled();
    water.setPoolFoam(true);
    const live = compiled();
    expect(live.key).not.toBe(before.key);
    expect(live.fragmentShader).toContain('foamLaceCover( vWaterWorld.xz, vWaterFlow, max( vWaterFoam, 0.7 * vPoolWake )');
    expect(live.fragmentShader).not.toContain('float poolFroth');
    expect(before.fragmentShader).toContain('float poolFroth');
    water.setPoolFoam(false);
    water.setFoamLace(false);
    const after = compiled();
    expect(after.key).toBe(before.key);
    expect(after.fragmentShader).toBe(before.fragmentShader);
  });
});
