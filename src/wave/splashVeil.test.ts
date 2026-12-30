import { describe, expect, it } from 'vitest';
import { BOARD_SHEET_STRIDE, SHEET_AT, SPLASH_SHEETS } from '../physics/boardSpray';
import { SPLASH_AT, SPLASH_STRIDE } from './boardSplash';
import { SNAP_SHEET, type SnapColumn, type SnapSheet } from './snapSheet';
import { SplashVeil, splashVeilConfig, VEIL, VEIL_STRIDE, veilBirths, veilRises } from './splashVeil';

const DT = 1 / 60, FIRST = SPLASH_STRIDE - SPLASH_SHEETS * BOARD_SHEET_STRIDE, NO_WALL = { columns: [] } as unknown as SnapSheet;
type Numbers = Partial<Record<keyof typeof SHEET_AT, number>>;
/** A step of the ride as the page gets it: one sheet the rail throws, 0.6 m long, over the ground at 7.5 m/s to the side and `vy` up, `flux` kg/s of it; its water goes at 2 m/s shoreward. */
function row(time: number, vy: number, flux: number, ridden = 2, more: Numbers = {}): Float64Array {
  const out = new Float64Array(SPLASH_STRIDE);
  out[SPLASH_AT.time] = time; out[SPLASH_AT.ridden] = ridden; out[SPLASH_AT.sheets] = 1;
  for (const [name, v] of Object.entries({ x: 10, y: 2, z: -30, alongZ: 1, length: 0.6, vx: -7.5, vy, vz: 1, flux, waterZ: 2, ...more })) out[FIRST + SHEET_AT[name as keyof typeof SHEET_AT]] = v;
  return out;
}
/** A step of the wall whose fastest water in the middle goes `up` m/s over the ground, `kilos` of it. */
function column(born: number, up: number, kilos: number): SnapColumn {
  const sheets = Array.from({ length: SNAP_SHEET.sheets }, (_, n) => ({ at: [0, 2, 0.15 * n - 0.3] as [number, number, number], over: [4, up - 2, 0] as [number, number, number] }));
  return { born, strip: 1, kilos, pace: 1, run: 0.1, film: 0.04, water: [0, 2, 6], sheets };
}
/** What `steps` of such a rail's throw give, each piece's numbers. */
function veil(vy: number, flux: number, steps = 40, ridden = 2, more?: Numbers): number[][] {
  const out = new Float32Array(VEIL.most * VEIL_STRIDE), all: number[][] = [];
  for (let n = 0; n < steps; n += 1) { const many = veilBirths(row(1 + n * DT, vy, flux, ridden, more), 0, undefined, DT, out); for (let k = 0; k < many; k += 1) all.push([...out.slice(k * VEIL_STRIDE, (k + 1) * VEIL_STRIDE)]); }
  return all;
}

describe('the soft, torn veil after the water of a sharp turn (splashVeil=torn)', () => {
  it('is only there beside that water, at the Canyon', () => {
    const on = '?boardSplash=engine&snapSplash=foam&splashVeil=torn';
    expect(splashVeilConfig('canyon', on)).toEqual({ splashVeil: 'torn' });
    expect(splashVeilConfig('canyon', '?boardSplash=engine&snapSplash=foam')).toEqual({});
    expect(splashVeilConfig('canyon', '?boardSplash=engine&splashVeil=torn')).toEqual({});
    expect(splashVeilConfig('canyon', '?boardSplash=engine&snapSplash=foam&splashVeil=yes')).toEqual({});
    expect(splashVeilConfig('pool', on)).toEqual({});
  });

  it('is much after a turn at the top, a trace as a low turn begins and nothing through the rest of it, and nothing beside a surfer who lies or goes slowly', () => {
    // The numbers of the stored ride b2-121-l360: 45 kg/s at 5.9 m/s up in its turn at the top, 45 at 5.2 as its low turn begins and 60 at 4.2 through the rest.
    const top = veil(5.9, 45).length, begins = veil(5.2, 45).length;
    expect(top).toBeGreaterThan(60);
    expect(begins).toBeLessThan(0.45 * top);
    expect(veil(4.2, 60)).toEqual([]);
    expect(veil(5.9, 45, 40, 1)).toEqual([]);
    expect(veil(5.9, 0)).toEqual([]);
    // Twice the water, twice the veil; and a trickle, however fast it goes up, leaves none.
    expect(veil(5.9, 35).length / veil(5.9, 70).length).toBeGreaterThan(0.4);
    expect(veil(5.9, 35).length / veil(5.9, 70).length).toBeLessThan(0.6);
    expect(veil(6.4, 8)).toEqual([]);
    expect(veilRises(9)).toBe(1);
  });

  it('leaves with that water: from its edge, on its way and no faster', () => {
    const pieces = veil(5.9, 60);
    expect(veil(5.9, 60)).toEqual(pieces);
    for (const [x, y, z, , vx, vy, vz, torn, , , own, strong] of pieces) {
      expect([x, y]).toEqual([10, 2]);
      expect(z).toBeGreaterThanOrEqual(-30);
      expect(z).toBeLessThanOrEqual(-29.4 + 1e-5);
      const share = Math.hypot(vx, vy, vz) / Math.hypot(7.5, 5.9, 1);
      expect(share).toBeGreaterThan(VEIL.share[0] * (1 - VEIL.aside));
      expect(share).toBeLessThan(VEIL.share[1] * (1 + VEIL.aside));
      expect(vx).toBeLessThan(0);
      expect(vy).toBeGreaterThan(0);
      expect(torn).toBeLessThanOrEqual(VEIL.torn[1] + 1e-6);
      expect(own).toBeLessThan(1);
      expect(strong).toBeGreaterThan(0);
    }
  });

  it('leaves with the wall of a pressed bottom too, by what that throws, and not twice', () => {
    const out = new Float32Array(VEIL.most * VEIL_STRIDE), pressed = row(1, 5.9, 45, 2, { fan: 1 });
    expect(veilBirths(pressed, 0, undefined, DT, out)).toBe(0);
    let many = 0, low = 0;
    for (let n = 0; n < 30; n += 1) { const at = 1 + n * DT, there = row(at, 5.9, 45, 2, { fan: 1 }); many += veilBirths(there, 0, column(at, 7, 60 * DT), DT, out); low += veilBirths(there, 0, column(at, 4.4, 60 * DT), DT, out); }
    expect(many).toBeGreaterThan(60);
    expect(low).toBe(0);
    // The row "Splash" on Less (Medium's own) draws 0.45 of the wall's kilos at the root of that of its speed: as much veil, on the way of what is drawn.
    const share = 0.45, slower = Math.sqrt(share), full = column(1, 7, 200 * DT), less = column(1, 2 + 5 * slower, 200 * DT * share), other = new Float32Array(out.length);
    for (const s of less.sheets) s.over = [4 * slower, 5 * slower, 0];
    const all = veilBirths(pressed, 0, full, DT, out);
    expect(all).toBeGreaterThan(5);
    expect(veilBirths(pressed, 0, less, DT, other, share)).toBe(all);
    for (let k = 0; k < all; k += 1) expect(other[k * VEIL_STRIDE + 5]).toBeLessThan(out[k * VEIL_STRIDE + 5]);
    for (let k = 0; k < veilBirths(pressed, 0, column(1, 7, 60 * DT), DT, out); k += 1) expect(Math.abs(out[k * VEIL_STRIDE + 2])).toBeLessThanOrEqual(0.3001);
  });

  it('takes each step once however many a picture brings, drifts as one throw, forgets a ride that begins again, and rests when it is gone', () => {
    const steps = Array.from({ length: 40 }, (_, n) => row(1 + n * DT, 5.9, 45, 2, { waterZ: 2 + 0.05 * n })), run = (every: number) => {
      const one = new SplashVeil();
      for (let n = every - 1; n < 40; n += every) { const rows = new Float64Array(every * SPLASH_STRIDE); steps.slice(n + 1 - every, n + 1).forEach((r, k) => rows.set(r, k * SPLASH_STRIDE)); one.take(rows, every, NO_WALL, 1 + n * DT, DT); one.take(rows, every, NO_WALL, 1 + n * DT, DT); }
      return one;
    };
    const one = run(1), born = one.version;
    expect(born).toBeGreaterThan(60);
    expect(run(2).pieces).toEqual(one.pieces);
    // One drift and one beginning for all of them.
    const throws = new Set<string>(); for (let k = 0; k < one.used; k += 1) { const o = k * VEIL_STRIDE; throws.add([8, 9, 16, 17, 18, 19].map((n) => one.pieces[o + n]).join()); }
    expect(throws.size).toBe(1);
    one.take(row(3, 5.9, 45), 1, NO_WALL, 3, DT);
    expect(one.used).toBeGreaterThan(0);
    one.take(undefined, 0, NO_WALL, 3 + VEIL.lasts[1] + 0.2, DT);
    expect(one.used).toBe(0);
    one.take(row(0.1, 5.9, 200), 1, NO_WALL, 0.1, DT);
    expect(one.used).toBeGreaterThan(0);
    expect(one.used).toBeLessThanOrEqual(VEIL.most);
  });
});
