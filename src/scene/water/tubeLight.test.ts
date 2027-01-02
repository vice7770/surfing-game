import type { DataTexture, Vector2 } from 'three';
import { expect, it } from 'vitest';
import { POOL } from '../../wave/pool';
import { PoolWave } from '../../wave/pool/PoolWave';
import { glslProgram } from '../foamLive/glslTestSupport';
import { PoolLanes, TUBE_LEVEL } from './poolLight';

it('reads the ridden tube between lanes, from the clean wall through the landing', () => {
  const card = glslProgram(`${TUBE_LEVEL}
float high( vec2 xz ) {
  vec4 a, b;
  if ( ! poolLane( xz, a, b ) ) return -100.0;
  return poolLevel( xz.y - a.x, a, b );
}
void main() {}`);
  const wave = new PoolWave({ x: 84.358, z: -200 }, 2, 'on'), lanes = new PoolLanes(), tube = wave.tube!;
  // The same midpoints for metre and fifth-metre lanes. Sample at 50 ms and 10 cm intervals.
  const heights = new Float64Array(32 * 141 * 131), slopes = new Float64Array(heights.length);
  let count = 0, onPile = 0, offPile = 0;
  lanes.bind(wave);
  card.set.poolLanes((lanes.drawn.poolLanes.value as DataTexture).image);
  card.set.tubeShape(tube.shape);
  for (let x = 52.5; x < 84; x++) {
    const lane = x - wave.focus.x;
    for (let tick = -40; tick <= 100; tick++) {
      const age = tick / 20, pass = wave.release(lane) + age, time = POOL.period / 2 + pass;
      const crest = wave.focus.z + wave.skew * lane + wave.speed * pass;
      lanes.update(wave, x, crest, time);
      card.set.poolLaneFrom((lanes.drawn.poolLaneFrom.value as Vector2).toArray());
      const p = wave['at'](x, crest, time), landed = age >= tube.flight(lane);
      for (let j = -50; j <= 80; j++) {
        const d = j / 10, z = crest + d;
        // Compare with the ridden water, where the drawn lumps fade out.
        wave.rider(x, z);
        const height = Math.abs(card.routines.high(x, z) - p.level(d));
        const lean = (card.routines.high(x, z + 0.01) - card.routines.high(x, z - 0.01)) / 0.02;
        heights[count] = height;
        slopes[count++] = Math.abs(lean - (p.level(d + 0.01) - p.level(d - 0.01)) / 0.02);
        if (landed && d >= tube.center - tube.rise && d <= tube.center + tube.fall) onPile = Math.max(onPile, height);
        else offPile = Math.max(offPile, height);
      }
    }
  }
  expect(count).toBe(heights.length);
  expect(onPile).toBeLessThan(0.2356 / 4);
  expect(offPile).toBeLessThan(0.02);
  expect(heights.sort()[Math.floor(count * 0.99)]).toBeLessThan(0.015);
  expect(slopes.sort()[Math.floor(count * 0.99)]).toBeLessThan(0.015);
  expect(slopes[count - 1]).toBeLessThan(0.04);
  lanes.bind(undefined);
});
