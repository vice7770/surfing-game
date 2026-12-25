import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { GRAVITY } from '../dispersion';
import { BREAK_LINE_FIELD as F, BREAK_LINE_STRIDE, KeptByNumber } from './breakLine';
import { FOAM_BIRTH_CAPACITY, FOAM_BIRTH_STRIDE, FOAM_FRONT_FIELD as R, FOAM_FRONT_STRIDE, FOAM_LAWS, FOAM_PIECE, FoamBirths } from './foamBirths';

const STEP = 1 / 60;
const PIXEL = (2 * Math.tan((55 * Math.PI) / 360)) / 720;
const RHO = 1025;
const BETA = FOAM_LAWS.slope;
/** Seconds long enough for a front to fill or to fade: that takes c / gβ, so on a gentler slope longer. */
const long = (seconds: number) => Math.round((seconds * 0.3) / BETA);

interface Wave { power: number; height: number; depth: number; pace: number; lip: number }
/** Waves that are nowhere in the game: what they lose rolling, W a metre, and what their lip gives up in all, J a metre. */
const WAVES: Wave[] = [
  { power: 700, height: 0.7, depth: 0.8, pace: 3.8, lip: 400 },
  { power: 2700, height: 1.2, depth: 1.3, pace: 6, lip: 2000 },
  { power: 10_000, height: 2, depth: 2.4, pace: 7.5, lip: 8000 },
  { power: 20_000, height: 2.6, depth: 3, pace: 8.5, lip: 16_000 },
];

const LANDS = 0.5;
const THROW = 0.5;

/** A straight break, all through the door and nothing else: its lip falls and lands, and it rolls on until it stops. */
class MadeUp {
  readonly rows: Float32Array;
  readonly count: number;
  time = 0;
  /** By the laws, written out here once more: foam its rolling pays for and its lip brings, and foam its lip throws up, m³. */
  paid = 0;
  thrown = 0;
  /** Section `n`'s number at a time. */
  number = (n: number, _time: number): number => n + 1;

  constructor(readonly wave: Wave, readonly rolls = 8, readonly metres = 40, readonly spacing = 1, readonly turned = 0) {
    this.count = metres / spacing;
    this.rows = new Float32Array(this.count * BREAK_LINE_STRIDE);
  }

  to(time: number, dt: number): this {
    const { wave, rows, spacing } = this;
    this.time = time;
    const nx = Math.sin(this.turned), nz = Math.cos(this.turned);
    const since = time - LANDS;
    const rolling = since > 0 && since < this.rolls ? wave.power : 0;
    const landing = since > 0 && since < THROW ? wave.lip / THROW : 0;
    const down = Math.sqrt(2 * GRAVITY * wave.height);
    const lip = (2.5 * landing) / (RHO * (down ** 2 + wave.pace ** 2));
    for (let n = 0; n < this.count; n += 1) {
      const along = (n + 0.5) * spacing - this.metres / 2;
      const on = wave.pace * time;
      rows.set([this.number(n, time), nz * along + nx * on, -nx * along + nz * on, nx, nz, wave.pace, wave.height, wave.depth, rolling, landing, 0.7 * wave.height, down, wave.pace, lip, since, 0, spacing], n * BREAK_LINE_STRIDE);
    }
    this.paid += dt * this.metres * (rolling / (0.45 * RHO * wave.pace ** 2) + (0.7 * lip) / 0.45);
    this.thrown += dt * this.metres * ((0.3 / 0.15) * lip + (1e-4 * rolling) / (RHO * wave.pace ** 2));
    return this;
  }
}

interface Told { births: FoamBirths; line: MadeUp; pieces: number[][]; perStep: number[]; foam: number[][] }

/** The line for `seconds`, watched from `far` m in front of it as it comes; `foam`: what each row should hold, each step. */
function watch(line: MadeUp, seconds: number, far = 6, options: { every?: number; dry?: (x: number, z: number) => boolean; drops?: boolean } = {}): Told {
  const { every = 1, dry, drops = true } = options;
  const { wave, turned } = line;
  const births = new FoamBirths(line.count);
  births.drops = drops;
  const out = new Float32Array(FOAM_BIRTH_CAPACITY * FOAM_BIRTH_STRIDE);
  const water = { height: (x: number, z: number) => (dry?.(x, z) ? Number.NaN : 0) };
  const pieces: number[][] = [];
  const perStep: number[] = [];
  const foam: number[][] = [];
  for (let step = every; step <= Math.round(seconds / STEP); step += every) {
    line.to(step * STEP, every * STEP);
    for (let back = every - 1; back >= 0; back -= 1) {
      const time = (step - back) * STEP;
      const ahead = wave.pace * time + far;
      const eye = { x: Math.sin(turned) * ahead, y: 1.5, z: Math.cos(turned) * ahead, pixel: PIXEL };
      const n = births.step(line, time, STEP, eye, water, out);
      perStep.push(n);
      for (let i = 0; i < n; i += 1) pieces.push([...out.subarray(i * FOAM_BIRTH_STRIDE, (i + 1) * FOAM_BIRTH_STRIDE), time]);
      foam.push(Array.from({ length: births.fronts }, (_, q) => births.front[q * FOAM_FRONT_STRIDE + R.foam]));
    }
  }
  return { births, line, pieces, perStep, foam };
}

const volume = (pieces: number[][]) => pieces.reduce((sum, p) => sum + (4 / 3) * Math.PI * p[3] ** 3, 0);
const row = (births: FoamBirths, n = 0) => births.front.subarray(n * FOAM_FRONT_STRIDE, (n + 1) * FOAM_FRONT_STRIDE);

describe('what the breaking line asks of the live foam', () => {
  it('is the mass each power carries by the law, on four waves the game doesn\'t have', () => {
    const table: Record<string, number>[] = [];
    for (const wave of WAVES) {
      const line = new MadeUp(wave, long(60));
      const told = watch(line, long(20));
      const front = row(told.births);
      const foam = wave.power / (RHO * 9.81 * wave.pace * BETA) / 0.45;
      expect(told.births.fronts).toBe(line.count);
      expect(front[R.foam] / foam).toBeCloseTo(1, 2);
      expect(front[R.length] / (3.3 * Math.sqrt(foam))).toBeCloseTo(1, 2);
      expect(front[R.thick] * front[R.length]).toBeCloseTo(front[R.foam], 5);
      expect(front[R.size]).toBeCloseTo(0.3 * wave.height, 5);
      expect(front[R.eddies] / Math.cbrt((wave.power * 0.3) / (RHO * 0.5 * front[R.length]))).toBeCloseTo(1, 2);
      expect(front[R.life]).toBeCloseTo(front[R.size] / front[R.eddies], 5);
      expect([front[R.width], front[R.pace], front[R.height], front[R.depth]]).toEqual([1, wave.pace, wave.height, wave.depth].map(Math.fround));
      // It fades by e in c / gβ once the wave stops breaking.
      const ends = new MadeUp(wave, long(20));
      const after = watch(ends, LANDS + long(20) + wave.pace / (9.81 * BETA));
      expect(row(after.births)[R.foam] / foam).toBeCloseTo(Math.exp(-1), 2);
      const landing = watch(new MadeUp(wave, 3), 4);
      const early = landing.pieces.filter((p) => Math.floor(p[7]) !== FOAM_PIECE.drop);
      const widths = early.map((p) => 200 * p[3]).sort((a, b) => a - b);
      table.push({
        'kW/m': wave.power / 1000, 'H m': wave.height, 'pace m/s': wave.pace, 'F m³/m': +front[R.foam].toFixed(3), 'L m': +front[R.length].toFixed(2), 'D cm': +(100 * front[R.thick]).toFixed(1), 'eddies m/s': +front[R.eddies].toFixed(2), 'their life s': +front[R.life].toFixed(2),
        'fades by e in s': +(wave.pace / (9.81 * BETA)).toFixed(2), 'paid m³/s a m': +(wave.power / (0.45 * RHO * wave.pace ** 2)).toFixed(3), 'thrown at landing m³/m': +(landing.births.thrown / 40).toFixed(3), 'pieces a m': +(early.length / 40).toFixed(0), 'middle cm': +widths[widths.length >> 1].toFixed(1), 'largest cm': +widths[widths.length - 1].toFixed(0), 'most a step on 40 m': Math.max(...landing.perStep),
      });
    }
    if (process.env.FOAM_TABLE) console.table(table);
    // No wave is named and none of its files is read.
    expect(readFileSync('src/wave/foamEngine/foamBirths.ts', 'utf8')).not.toMatch(/canyon|pool|reef|SpillingCurl|foamSections/i);
  });

  it('gives a front over its whole life the foam its energy pays for', () => {
    for (const wave of WAVES) {
      const line = new MadeUp(wave, 5);
      const told = watch(line, long(30));
      const slides = (9.81 * BETA) / wave.pace;
      const given = told.foam.reduce((sum, rows) => sum + rows.reduce((a, b) => a + b, 0), 0) * slides * STEP;
      expect(given / line.paid, `${wave.power} W/m`).toBeGreaterThan(0.97);
      expect(given / line.paid, `${wave.power} W/m`).toBeLessThan(1.01);
      expect(told.births.over).toBeLessThan(1e-9);
      expect(told.births.fronts).toBe(0);
    }
    // More than its crest can carry is told, not carried.
    const small = watch(new MadeUp({ ...WAVES[2], height: 0.8 }, 20), 15);
    expect(row(small.births)[R.foam]).toBeCloseTo((0.35 * 0.8 ** 2) / 0.45, 5);
    expect(row(small.births)[R.length] / 0.8).toBeCloseTo(2.91, 1);
    expect(small.births.over).toBeGreaterThan(0);
  });

  it('starts from the lip\'s own water: what isn\'t thrown up is there as soon as it has landed', () => {
    const wave = WAVES[1];
    const at = (lip: number) => row(watch(new MadeUp({ ...wave, lip }, 5), LANDS + THROW).births)[R.foam];
    const water = (2.5 * wave.lip) / (RHO * (2 * GRAVITY * wave.height + wave.pace ** 2));
    // All of it but what has slid off since it came.
    expect((at(wave.lip) - at(0)) / ((0.7 * water) / 0.45)).toBeGreaterThan(0.8);
    expect((at(wave.lip) - at(0)) / ((0.7 * water) / 0.45)).toBeLessThan(1);
    expect(at(wave.lip)).toBeGreaterThan(1.5 * at(0));
  });

  it('stays with the place when a section changes its number, splits, merges or is missed for a moment', () => {
    const steady = watch(new MadeUp(WAVES[1], 60), 12);
    const foam = row(steady.births)[R.foam];
    // Each second every other section gets a new number.
    const renamed = new MadeUp(WAVES[1], 60);
    renamed.number = (n, time) => n + 1 + (n % 2 ? 1000 * Math.floor(time) : 0);
    const told = watch(renamed, 12);
    expect(told.births.fronts).toBe(renamed.count);
    for (let n = 0; n < renamed.count; n += 1) expect(row(told.births, n)[R.foam]).toBeCloseTo(foam, 6);
    const chances = (t: Told) => Array.from({ length: t.births.fronts }, (_, n) => row(t.births, n)[R.chance]).sort();
    expect(chances(told)).toEqual(chances(steady));
    // Another section beside the first in the same place takes a copy; when one of them goes nothing more is asked for.
    const births = new FoamBirths(8);
    const out = new Float32Array(FOAM_BIRTH_CAPACITY * FOAM_BIRTH_STRIDE);
    const line = new MadeUp(WAVES[1], 60, 1);
    const eye = { x: 0, y: 2, z: 0, pixel: PIXEL };
    let time = 0;
    const run = (seconds: number, rows: number[]) => {
      for (let step = 0; step < Math.round(seconds / STEP); step += 1) {
        time += STEP;
        line.to(time, STEP);
        const all = new Float32Array(rows.length * BREAK_LINE_STRIDE);
        rows.forEach((id, q) => { all.set(line.rows, q * BREAK_LINE_STRIDE); all[q * BREAK_LINE_STRIDE + F.id] = id; all[q * BREAK_LINE_STRIDE + F.z] += 1.5 * q; });
        births.step({ rows: all, count: rows.length, time }, time, STEP, eye, { height: () => 0 }, out);
      }
      return Array.from({ length: births.fronts }, (_, q) => row(births, q)[R.foam]);
    };
    const [before] = run(10, [1]);
    expect(run(STEP, [1, 2])[1] / before).toBeGreaterThan(0.99);
    expect(run(0.1, [2])).toHaveLength(1);
    expect(run(STEP, [2])[0] / before).toBeGreaterThan(0.99);
    // Not there for a tenth of a second: it has only begun to fade.
    expect(run(0.1, [])[0] / before).toBeGreaterThan(0.94);
    expect(run(STEP, [9])[0] / before).toBeGreaterThan(0.93);
    expect(births.fronts).toBe(1);
  });

  it('throws up what a landing lip\'s water makes, far away in larger and fewer pieces of the same volume', () => {
    for (const wave of WAVES) {
      const told = [6, 45].map((far) => watch(new MadeUp(wave, 2), 4, far));
      for (const { births, line, pieces } of told) {
        expect(births.thrown / line.thrown).toBeCloseTo(1, 4);
        // Forty metres landing at once ask for more than a step holds: the rest comes a step later, none is lost.
        expect(births.full).toBeLessThan(10);
        expect(volume(pieces) / births.born).toBeCloseTo(1, 3);
        expect((births.born + births.waiting() + births.dry) / births.thrown).toBeCloseTo(1, 6);
      }
      for (const t of told) expect(t.births.born / t.births.thrown, `${wave.power} W/m`).toBeGreaterThan(0.95);
      expect(told[0].pieces.length).toBeGreaterThan(5 * told[1].pieces.length);
      for (const p of told[0].pieces) expect(2 * p[3]).toBeGreaterThanOrEqual(FOAM_LAWS.least * 0.999);
      for (const p of [...told[0].pieces, ...told[1].pieces]) expect(2 * p[3]).toBeLessThanOrEqual(FOAM_LAWS.most * 1.001);
    }
  });

  it('throws in bundles: what leaves one place at one moment goes one way, and only the small goes high', () => {
    const wave = WAVES[2];
    const down = Math.sqrt(2 * 9.81 * wave.height);
    // A short line, so that no step is too full and the pieces keep their own size.
    const splash = watch(new MadeUp(wave, 2, 6), 3).pieces.filter((p) => Math.floor(p[7]) !== FOAM_PIECE.drop);
    const highest = (from: number, to: number) => Math.max(...splash.filter((p) => 2 * p[3] >= from && 2 * p[3] < to).map((p) => p[5])) / down;
    expect(highest(0, 0.07)).toBeGreaterThan(0.85);
    expect(highest(0.2, 1)).toBeLessThan(0.6);
    // As much foam goes above half the lip's speed as below it (part of it keeps close to the middle, bundle by bundle).
    const share = volume(splash.filter((p) => p[5] > 0.5 * down)) / volume(splash);
    expect(share).toBeGreaterThan(0.35);
    expect(share).toBeLessThan(0.65);
    const apart = (near: boolean) => {
      let sum = 0;
      let n = 0;
      for (let i = 0; i < splash.length; i += 1) for (let j = i + 1; j < Math.min(splash.length, i + 400); j += 1) {
        const [p, q] = [splash[i], splash[j]];
        const close = Math.abs(p[0] - q[0]) < 0.05 && Math.abs(p[8] - q[8]) < 0.02;
        if (close === near) { sum += Math.abs(p[5] - q[5]); n += 1; }
      }
      expect(n).toBeGreaterThan(50);
      return sum / n;
    };
    expect(apart(true)).toBeLessThan(0.75 * apart(false));
  });

  it('leaves the drops of a rolling front to whoever makes them out of its foam', () => {
    const [own, without] = [true, false].map((drops) => watch(new MadeUp(WAVES[1], 6), 6, 6, { drops }));
    // Long after the landing only the front's own drops are thrown.
    const late = (t: Told) => t.pieces.filter((p) => p[8] > LANDS + THROW + 1 && Math.floor(p[7]) === FOAM_PIECE.drop).length;
    expect(late(own)).toBeGreaterThan(5);
    expect(late(without)).toBe(0);
    // The landing still throws, and the foam is the same.
    expect(without.pieces.length).toBeGreaterThan(20);
    expect(without.foam).toEqual(own.foam);
  });

  it('loses no weak landing far away: metres that make less than a piece each make one together', () => {
    const { births, pieces } = watch(new MadeUp({ ...WAVES[0], power: 100, lip: 40 }, 3), 5, 80);
    expect(births.thrown / 40).toBeLessThan(0.35 * (Math.PI / 6) * FOAM_LAWS.most ** 3);
    expect(pieces.length).toBeGreaterThan(3);
    expect(births.born / births.thrown).toBeGreaterThan(0.85);
  });

  it('runs with the crest whichever way it goes, its splash up from where the lip lands', () => {
    const wave = WAVES[1];
    const line = new MadeUp(wave, 4, 40, 1, 1.2);
    const { pieces, births } = watch(line, 4);
    const way = [Math.sin(1.2), Math.cos(1.2)];
    const down = Math.sqrt(2 * 9.81 * wave.height);
    const splash = pieces.filter((p) => Math.floor(p[7]) !== FOAM_PIECE.drop);
    for (const p of splash) {
      const ahead = p[0] * way[0] + p[2] * way[1] - wave.pace * p[8];
      expect(Math.abs(ahead - 0.7 * wave.height)).toBeLessThan(0.25 * wave.height + 1e-3);
      const on = (p[4] * way[0] + p[6] * way[1]) / wave.pace;
      expect(on).toBeGreaterThan(0.799);
      expect(on).toBeLessThan(1.331);
      expect(p[5]).toBeLessThanOrEqual(down);
    }
    expect(Math.max(...splash.map((p) => p[5])) / down).toBeGreaterThan(0.9);
    expect(row(births)[R.normalX]).toBeCloseTo(way[0], 5);
    expect(pieces.some((p) => Math.floor(p[7]) === FOAM_PIECE.mist)).toBe(true);
  });

  it('is the same for the same sea and eye, and keeps its volume when the page misses states of the sea', () => {
    const [one, two, slow] = [1, 1, 3].map((every) => watch(new MadeUp(WAVES[1], 4), 6, 6, { every }));
    expect(two.pieces).toEqual(one.pieces);
    expect(two.foam).toEqual(one.foam);
    expect(volume(slow.pieces) / volume(one.pieces)).toBeGreaterThan(0.9);
    expect(volume(slow.pieces) / volume(one.pieces)).toBeLessThan(1.1);
    expect(row(slow.births)[R.z]).toBeCloseTo(row(one.births)[R.z], 3);
    expect(row(slow.births)[R.foam] / row(one.births)[R.foam]).toBeCloseTo(1, 1);
  });

  it('leaves dry sand dry', () => {
    const told = watch(new MadeUp(WAVES[1], 1), 6, 6, { dry: (_x, z) => z > 4 });
    for (const p of told.pieces) expect(p[2]).toBeLessThanOrEqual(4.001);
    expect(told.births.dry).toBeGreaterThan(0);
    expect((told.births.born + told.births.waiting() + told.births.dry) / told.births.thrown).toBeCloseTo(1, 6);
  });

  it('tells for how long a front has carried foam: from its landing, or from its first foam on the crest before that', () => {
    const wave = WAVES[1];
    const landed = watch(new MadeUp(wave), 2);
    expect(Math.abs(landed.births.carried[0] - (2 - LANDS))).toBeLessThan(2 * STEP);
    // Rolling from 0.2 s on, its lip still in the air until 0.5 s.
    class FromTheCrest extends MadeUp {
      override to(time: number, dt: number): this {
        super.to(time, dt);
        if (time > 0.2) for (let n = 0; n < this.count; n += 1) this.rows[n * BREAK_LINE_STRIDE + 8] = wave.power;
        return this;
      }
    }
    const early = watch(new FromTheCrest(wave), 0.4);
    expect(early.births.fronts).toBeGreaterThan(0);
    expect(Math.abs(early.births.carried[0] - 0.2)).toBeLessThan(2 * STEP);
    expect(Math.abs(watch(new FromTheCrest(wave), 2).births.carried[0] - 1.8)).toBeLessThan(2 * STEP);
  });

  it('keeps numbers by section, and forgets a section that is gone', () => {
    const kept = new KeptByNumber(2, 2);
    kept.values[kept.at(7)] = 5;
    kept.at(8);
    expect(kept.at(9)).toBe(-1);
    kept.sweep();
    kept.at(8);
    kept.sweep();
    expect([kept.has(7), kept.has(8)]).toEqual([false, true]);
    expect(kept.values[kept.at(7)]).toBe(0);
  });
});
