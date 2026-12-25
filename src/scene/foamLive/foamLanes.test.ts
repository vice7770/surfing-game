import { describe, expect, it } from 'vitest';
import { TUBE_LANE_STRIDE, TubeLine } from '../../wave/foamEngine/tubeLine';
import { tubeWaveOf } from '../../wave/foamEngine/tubePower';
import { POOL_BARREL_FACES, poolStraightAt, poolStraightDepth } from '../../wave/pool';
import { PoolWave } from '../../wave/pool/PoolWave';
import { POOL_PROFILE } from '../water/poolLight';
import { foamLanesOf, FoamLanes, withFoamLanes } from './foamLanes';

/** The program's own cross-section, run here: its text made into a function. */
const level = new Function('smoothstep', 'abs', `${POOL_PROFILE.replace('float poolLevel( float d, vec4 a, vec4 b )', 'return function ( d, a, b )').replaceAll('float ', 'let ')}`)(
  (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, Math.abs,
) as (d: number, a: { x: number; y: number; z: number; w: number }, b: { x: number; y: number }) => number;

describe('the tube\'s water for the live foam', () => {
  it('is the wave\'s own, within a centimetre on the lanes and within a hand between them, from the shoulder to the bore', () => {
    const focus = poolStraightAt(40);
    for (const height of [POOL_BARREL_FACES.big, POOL_BARREL_FACES.small]) {
      const wave = new PoolWave(focus, height), line = new TubeLine(tubeWaveOf(wave), poolStraightDepth);
      const { lanes, columns } = line, S = TUBE_LANE_STRIDE;
      const worst = [0, 0];
      let met = 0;
      for (const time of [26.5, 27.6, 29.1]) {
        line.step(time, 1 / 60);
        for (let c = 0; c + 1 < columns.count; c += 1) for (const t of [0, 0.5]) {
          const [cx, h, front, down, bore, middle] = Array.from({ length: 6 }, (_, k) => lanes[c * S + k] * (1 - t) + lanes[(c + 1) * S + k] * t);
          if (Math.abs(lanes[(c + 1) * S] - lanes[c * S]) > 2) continue;
          const x = columns.from + (c + t) * columns.dx;
          for (let d = -6; d <= 8; d += 0.5) {
            if (cx + d > -45) continue;
            const off = Math.abs(level(d, { x: cx, y: h, z: front, w: down }, { x: bore, y: middle }) - wave.surfaceAt(x, cx + d, time));
            worst[2 * t] = Math.max(worst[2 * t], off);
            met += 1;
          }
        }
      }
      expect(met).toBeGreaterThan(5000);
      expect(worst[0], `${height} m`).toBeLessThan(0.01);
      // Half way between two lanes, where the wave's own ridge runs back fastest. The map is 20 cm off at its crest.
      expect(worst[1], `${height} m`).toBeLessThan(0.1);
    }
  });

  it('comes to a program by its uniforms alone: without the lanes its text is left to the letter', () => {
    const text = 'float waterHeightAt( vec2 xz ) {\n  return 1.0;\n}\nvec4 foamWaterAt( vec2 xz, out vec2 slope ) {\n  return vec4( 0.0 );\n}';
    expect(foamLanesOf({ waterSurface: 0 })(text)).toBe(text);
    const lanes = new FoamLanes(new Float32Array(2 * TUBE_LANE_STRIDE), { from: 3, dx: 0.5, count: 2 });
    expect(lanes.uniforms.foamLanesFrom.value.toArray()).toEqual([3, 0.5, 1, 0]);
    const changed = foamLanesOf(lanes.uniforms)(text.split('\nvec4')[0]);
    // The map's own reader is still there for the water past the wave's stretch.
    expect(changed).toContain('float waterMapHeightAt( vec2 xz ) {\n  return 1.0;');
    expect(changed.split('float poolLevel(')).toHaveLength(2);
    expect(withFoamLanes('void main() {}')).toBe('void main() {}');
    expect(() => withFoamLanes(`${text}\n${text}`)).toThrow('once');
  });
});
