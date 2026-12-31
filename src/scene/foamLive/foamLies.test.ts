import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { surfZoneConfigFor } from '../../game/PhysicalMode';
import { physicalSettingsFor } from '../../game/SurfConditions';
import { FOAM_FRONT_FIELD as R, FOAM_FRONT_STRIDE } from '../../wave/foamEngine/foamBirths';
import { foamEngineConfig, foamGlowSwitch, foamWakeSwitch } from '../water/foamEngine';
import { FOAM_UNDER, FoamUnder } from './foamUnder';

const grid = { xMin: 0, zMin: 0, spacing: 1, nx: 41, nz: 71 };
const PACE = 6, STEP = 1 / 60;
interface Crest { z: number; thick?: number; long?: number; from?: number; to?: number; turned?: (x: number) => number; pace?: (x: number) => number; carried?: number }

/** One picture: crests along the beach, a row each metre, on a sea with foam and air of its own. */
class Sea {
  readonly under: FoamUnder;
  surface = new Float32Array(0);
  air = new Float32Array(0);
  constructor(wake?: 'lies', readonly on = grid, readonly own = 0) { this.under = new FoamUnder(wake); }
  picture(now: number, crests: Crest[], where = this.on): Float32Array {
    const rows: number[] = [], carried: number[] = [];
    for (const { z, thick = 0.3, long = 4, from = 5, to = 35, turned = () => 0, pace = () => PACE, carried: since = 10 } of crests) for (let x = from + 0.5; x < to; x += 1) {
      const row = new Array(FOAM_FRONT_STRIDE).fill(0);
      row[R.x] = x; row[R.z] = z; row[R.normalX] = Math.sin(turned(x)); row[R.normalZ] = Math.cos(turned(x));
      row[R.width] = 1; row[R.pace] = pace(x); row[R.foam] = thick * long; row[R.length] = long; row[R.thick] = thick;
      rows.push(...row);
      carried.push(since);
    }
    const size = where.nx * where.nz;
    this.surface = new Float32Array(2 * size).map((_, n) => (n % 2 ? this.own : 7));
    this.air = new Float32Array(2 * size).map((_, n) => (n % 2 ? 1.5 : this.own));
    this.under.write(this.surface, this.air, where, new Float32Array(rows), carried.length, new Float32Array(carried), 0, undefined, now);
    return this.surface.filter((_, n) => n % 2);
  }
}
const at = (white: Float32Array, x: number, z: number, on = grid) => white[(z - on.zMin) * on.nx + x - on.xMin];
/** A chance that is the same in every run. */
const chances = () => { let seed = 7; return () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; };
/** A crest that runs from z = 10 toward the beach, as `steps` pictures `every` steps of 1/60 s apart. */
function run(sea: Sea, steps: number, every = 1, more: (time: number) => Partial<Crest> = () => ({})): Float32Array[] {
  return Array.from({ length: Math.floor(steps / every) + 1 }, (_, n) => { const time = n * every * STEP; return sea.picture(time, [{ z: 10 + PACE * time, ...more(time) }]); });
}
/** The largest rise and fall of a node from one picture to the next. */
function jumps(pictures: Float32Array[], from = 1): { rise: number; fall: number } {
  let [rise, fall] = [0, 0];
  for (let n = from; n < pictures.length; n += 1) pictures[n].forEach((v, k) => { rise = Math.max(rise, v - pictures[n - 1][k]); fall = Math.max(fall, pictures[n - 1][k] - v); });
  return { rise, fall };
}

describe('the white behind a wave stays where the wave left it (`?foamWake=lies`)', () => {
  it('lies still behind a crest whose direction and pace tremble; laid anew each time it jumps', () => {
    const trembling = (wake?: 'lies') => {
      const chance = chances(), tilt = new Map<number, number>();
      // Five degrees to either side, another way in every picture and for every metre of crest, and a pace between 3 and 12 m/s.
      return run(new Sea(wake), 240, 1, () => ({ turned: (x) => { tilt.set(x, (10 * chance() - 5) * (Math.PI / 180)); return tilt.get(x)!; }, pace: () => 3 + 9 * chance() }));
    };
    const today = jumps(trembling(), 60), lies = jumps(trembling('lies'), 60);
    expect(today.rise).toBeGreaterThan(0.5);
    expect(today.fall).toBeGreaterThan(0.5);
    // A front comes over a node in a quarter of a second at the soonest, and what it leaves opens by today's law, whose quickest is 6 hundredths in a sixtieth.
    expect(lies.rise).toBeLessThan(STEP / FOAM_UNDER.begins + 0.02);
    expect(lies.fall).toBeLessThan(0.08);
  });

  it('looks as today behind a crest that does not tremble: white, air and glow', () => {
    for (const [long, thick, own] of [[4, 0.3, 0], [4, 0.3, 0.15], [0.8, 0.1, 0], [2, 0.03, 0.15]] as const) {
      const [today, lies] = [new Sea(undefined, grid, own), new Sea('lies', grid, own)];
      const [a, b] = [today, lies].map((sea) => run(sea, 300, 1, () => ({ long, thick })).at(-1)!);
      expect(Math.max(...a)).toBeGreaterThan(0.2);
      for (let z = 0; z < grid.nz; z += 1) for (let x = 7; x < 34; x += 1) {
        const n = z * grid.nx + x;
        expect(b[n], `${long} ${thick} at ${x} ${z}`).toBeCloseTo(a[n], 1);
        expect(lies.air[2 * n]).toBeCloseTo(today.air[2 * n], 0);
        expect(lies.air[2 * n + 1], `depth at ${x} ${z}`).toBeCloseTo(today.air[2 * n + 1], 0);
      }
      const sum = (v: Float32Array) => v.reduce((m, w) => m + w, 0);
      expect(sum(b) / sum(a)).toBeGreaterThan(0.97);
      expect(sum(b) / sum(a)).toBeLessThan(1.03);
    }
  });

  it('skips no node of a thin front at 30, 15 or 5 pictures a second, nor over a stop of half a second and more', () => {
    const each = run(new Sea('lies'), 240, 1, () => ({ long: 0.4, thick: 0.1 })).at(-1)!;
    for (const every of [2, 4, 12]) run(new Sea('lies'), 240, every, () => ({ long: 0.4, thick: 0.1 })).at(-1)!.forEach((v, n) => expect(v, `${every} steps, node ${n}`).toBeCloseTo(each[n], 0.7));
    for (const gap of [0.45, 0.8]) {
      const sea = new Sea('lies');
      run(sea, 120);
      const white = sea.picture(2 + gap, [{ z: 22 + PACE * gap }]);
      // All of what the crest ran over meanwhile is as white as it would be behind a front that had been drawn all the time.
      for (let z = 23; z < 22 + PACE * gap; z += 1) expect(at(white, 20, z), `${gap} s, ${z}`).toBeGreaterThan(0.9);
    }
  });

  it('draws the same moment twice the same, and goes with a grid that slides along the beach', () => {
    const [still, slides] = [new Sea('lies'), new Sea('lies')];
    run(still, 60);
    run(slides, 60);
    const [once, twice] = [still.surface.slice(), still.picture(1, [{ z: 16 }])];
    expect(twice).toEqual(once.filter((_, n) => n % 2));
    for (let n = 1; n <= 30; n += 1) {
      const time = 1 + n * STEP, crest = { z: 10 + PACE * time };
      // The window slides by three nodes along the beach, then by two back and one out to sea.
      const where = n < 10 ? grid : n < 20 ? { ...grid, xMin: 3 } : { ...grid, xMin: 1, zMin: -1 };
      const [a, b] = [still.picture(time, [crest]), slides.picture(time, [crest], where)];
      for (let z = 0; z < 65; z += 1) for (let x = 6; x < 38; x += 1) expect(at(b, x, z, where), `${n}: ${x} ${z}`).toBeCloseTo(at(a, x, z), 6);
    }
    // Another grid altogether: nothing of the old one is laid on it.
    const other = { xMin: 0.5, zMin: 0, spacing: 0.8, nx: 30, nz: 40 };
    expect(Math.max(...slides.picture(1.6, [], other))).toBe(0);
  });

  it('starts anew where the sea\'s time goes back, and on another sea', () => {
    for (const again of [(sea: Sea) => sea.picture(0.5, [{ z: 50 }]), (sea: Sea) => { sea.under.forget(); return sea.picture(2.02, [{ z: 50 }]); }]) {
      const sea = new Sea('lies');
      run(sea, 120);
      const white = again(sea), today = new Sea().picture(0, [{ z: 50 }]);
      // Nothing of the wave that ran at z = 22, and behind the one there is now all of it at once.
      expect(at(white, 20, 20)).toBe(0);
      white.forEach((v, n) => expect(v, `node ${n}`).toBeCloseTo(today[n], 1));
    }
  });

  it('keeps what a front leaves that ends, and lets it open; a second wave lays its own over it with no jump', () => {
    const sea = new Sea('lies'), pictures = run(sea, 120);
    for (let n = 1; n <= 240; n += 1) {
      const time = 2 + n * STEP;
      // The first ends after two seconds. The next comes a second and a half behind it over the same water.
      pictures.push(sea.picture(time, time > 1.5 ? [{ z: 10 + PACE * (time - 1.5) }] : []));
    }
    const { rise, fall } = jumps(pictures, 121);
    expect(rise).toBeLessThan(STEP / FOAM_UNDER.begins + 0.02);
    expect(fall).toBeLessThan(0.08);
    const lone = new Sea('lies'), left = run(lone, 120).at(-1)!, after = [0.3, 1.2, 2.5].map((s) => lone.picture(2 + s, []));
    expect(at(left, 20, 24)).toBeGreaterThan(0.95);
    expect(at(after[0], 20, 24)).toBeGreaterThan(0.95);
    expect(at(after[1], 20, 24)).toBeGreaterThan(0.4);
    expect(at(after[1], 20, 24)).toBeLessThan(0.9);
    expect(Math.max(...after[2])).toBe(0);
  });

  it('ends softly along the way of a break that runs along the wave', () => {
    // It breaks two metres further along the wave in every tenth of a second.
    const white = run(new Sea('lies'), 90, 1, (time) => ({ to: 6 + 20 * time })).at(-1)!;
    // Across that edge from node to node there is something between white and water, in every line that crosses it.
    for (let z = 12; z < 18; z += 1) {
      const line = Array.from({ length: 34 }, (_, x) => at(white, x + 6, z));
      expect(line[0]).toBeGreaterThan(0.6);
      expect(Math.max(...line.slice(1).map((v, n) => line[n] - v)), `line ${z}`).toBeLessThan(0.8 * line[0]);
    }
  });

  describe('its switch', () => {
    afterEach(() => vi.unstubAllGlobals());

    it('is off without it, goes with the engine only, and a room pins it absent', () => {
      expect([undefined, 'on', ' Lies '].map((said) => foamWakeSwitch(said === undefined ? '' : `?foamWake=${said}`))).toEqual([undefined, undefined, 'lies']);
      expect(foamEngineConfig('?foamWake=lies')).toEqual({});
      expect(foamEngineConfig('?foamEngine=on')).toEqual({ foamEngine: 'on' });
      expect(foamEngineConfig('?foamEngine=on&foamWake=lies')).toEqual({ foamEngine: 'on', foamWake: 'lies' });
      const canyon = physicalSettingsFor('canyon', { swell: 'big', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' });
      vi.stubGlobal('location', { search: '?foamEngine=on&foamWake=lies' });
      expect(surfZoneConfigFor(canyon, 5, false).foamWake).toBe('lies');
      expect(readFileSync(new URL('../../main.ts', import.meta.url), 'utf8')).toContain('foamWake: undefined, foamGlow: undefined');
      expect([undefined, 'on', ' Own '].map((said) => foamGlowSwitch(said === undefined ? '' : `?foamGlow=${said}`))).toEqual([undefined, undefined, 'own']);
      expect(foamEngineConfig('?foamGlow=own')).toEqual({});
      expect(foamEngineConfig('?foamEngine=on&foamGlow=own')).toEqual({ foamEngine: 'on', foamGlow: 'own' });
    });
  });
});
