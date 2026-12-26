import { describe, expect, it } from 'vitest';
import { SPRAY_STRIDE } from '../../wave/SprayCloud';
import { POOL_BARREL_FACES, poolStraightAt } from '../../wave/pool';
import { PoolWave } from '../../wave/pool/PoolWave';
import { seededRandom } from '../../wave/random';
import { awayFromLanding, clearPoolWhite, POOL_FOAM } from './poolFoam';
import { PoolPulses, pulseAt } from './poolPulse';

const focus = poolStraightAt(40);
const smooth = (from: number, to: number, v: number) => { const t = Math.min(1, Math.max(0, (v - from) / (to - from))); return t * t * (3 - 2 * t); };

describe('the machine\'s cross-section asked for once', () => {
  for (const height of Object.values(POOL_BARREL_FACES)) {
    const wave = new PoolWave(focus, height), random = seededRandom(7);
    const place = () => ({ x: focus.x - 120 + 200 * random(), z: -260 + 250 * random(), time: 20 + 15 * random() });

    it(`tells the pulses apart as the wave does, ${height} m`, () => {
      for (let n = 0; n < 20000; n += 1) {
        const { x, z, time } = place();
        expect(pulseAt(wave, x, z, time)).toBe(wave['at'](x, z, time).id);
      }
    });

    it(`reads age and crest between two lanes to a millimetre, ${height} m`, () => {
      const pulses = new PoolPulses();
      let off = 0;
      for (let round = 0; round < 20; round += 1) {
        const { time } = place();
        pulses.begin(wave, time);
        for (let n = 0; n < 1000; n += 1) {
          const { x, z } = place();
          pulses.read(x, z);
          const p = wave['at'](x, z, time);
          off = Math.max(off, Math.abs(p.age - pulses.age), Math.abs(p.crest - pulses.crest));
        }
      }
      // Next to a line it is asked at 20 mm.
      expect(off).toBeLessThan(2e-3);
    });

    it(`leaves the same white on the water as place by place, ${height} m`, () => {
      const grid = { xMin: focus.x - 110, zMin: -250, spacing: 1, nx: 160, nz: 240 };
      for (const time of [24.4, 26, 27.7, 29.1, 31.5]) {
        const surface = Float32Array.from({ length: 2 * grid.nx * grid.nz }, () => random()), air = new Float32Array(surface.length).fill(0.4);
        const each = surface.slice();
        for (let ix = 0; ix < grid.nx; ix += 1) for (let iz = 0; iz < grid.nz; iz += 1) {
          const k = 2 * (iz * grid.nx + ix) + 1, x = grid.xMin + ix, z = grid.zMin + iz;
          if (!(each[k] > 1e-3) || z > -25) continue;
          const p = wave['at'](x, z, time), d = z - p.crest, own = p.white(d), P = POOL_FOAM;
          const carried = own < P.own ? Math.max(0, each[k] - own) / (1 - own) : 0;
          each[k] = carried * (1 - (p.age > -P.from ? smooth(P.clean[0], P.clean[1], d) * (1 - smooth(P.clean[2], P.clean[3], d)) * (1 - p.spread) : 0));
        }
        clearPoolWhite(wave, surface, air, grid, time);
        expect(surface).toEqual(each);
      }
    });

    it(`keeps the same drops as one by one, ${height} m`, () => {
      for (let round = 0; round < 10; round += 1) {
        const { time } = place(), count = 4000;
        const drops = Float32Array.from({ length: count * SPRAY_STRIDE }, () => random());
        for (let k = 0; k < count; k += 1) { const { x, z } = place(); drops[k * SPRAY_STRIDE] = x; drops[k * SPRAY_STRIDE + 2] = z; }
        const each: number[] = [];
        for (let k = 0; k < count; k += 1) {
          const z = drops[k * SPRAY_STRIDE + 2], p = wave['at'](drops[k * SPRAY_STRIDE], z, time), d = z - p.crest;
          if (p.age > 0 && p.age < POOL_FOAM.lasts && d > POOL_FOAM.landing[0] && d < POOL_FOAM.landing[1]) continue;
          each.push(...drops.subarray(k * SPRAY_STRIDE, (k + 1) * SPRAY_STRIDE));
        }
        const kept = awayFromLanding(wave, drops, count, SPRAY_STRIDE, time);
        expect(kept.count).toBe(each.length / SPRAY_STRIDE);
        expect([...kept.particles.subarray(0, each.length)]).toEqual(each);
      }
    });
  }
});
