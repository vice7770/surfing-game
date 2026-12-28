import { describe, expect, it } from 'vitest';
import { BOARD_SHEET_STRIDE, SHEET_AT, SPLASH_SHEETS } from '../physics/boardSpray';
import { SPLASH_AT, SPLASH_STRIDE } from './boardSplash';
import { SNAP_SHEET, SnapSheet } from './snapSheet';

const MIDDLE = (SNAP_SHEET.sheets - 1) / 2;
const DT = 1 / 60, FROM = SPLASH_STRIDE - SPLASH_SHEETS * BOARD_SHEET_STRIDE, flat = () => 0;
/** A step: the tail at (0, 0, z), and `flux` kg/s thrown up and to +x from the metre in front of it, in two sheets. */
function step(time: number, z: number, flux: number): Float64Array {
  const row = new Float64Array(SPLASH_STRIDE), put = (n: number, name: keyof typeof SHEET_AT, v: number) => { row[FROM + n * BOARD_SHEET_STRIDE + SHEET_AT[name]] = v; };
  row[SPLASH_AT.time] = time; row[SPLASH_AT.ridden] = 2; row[SPLASH_AT.wet] = 1; row[SPLASH_AT.leftZ] = row[SPLASH_AT.rightZ] = z;
  if (!(flux > 0)) return row;
  row[SPLASH_AT.sheets] = 2;
  for (const n of [0, 1]) {
    for (const [name, v] of Object.entries({ z: z + 0.5 * n, alongZ: 1, length: 0.5, fluxMean: 0.5, flux: flux / 2, vx: 1 + n, vy: 5, fan: 1 })) put(n, name as keyof typeof SHEET_AT, v);
  }
  return row;
}
const where = (sheet: SnapSheet, n: number, speed: number, now: number) => { const p = [0, 0, 0]; SnapSheet.place(sheet.columns[n], MIDDLE, speed, now, p, 0); return p; };

describe('the wall of water of a sharp turn (snap-splash)', () => {
  it('has one column a step, its foot at the outside fin and its top at the speed of all the water together', () => {
    const sheet = new SnapSheet();
    sheet.push(step(1 - DT, -0.08, 0), 1);
    for (let n = 0; n < 20; n += 1) sheet.push(step(1 + n * DT, n * 0.08, 100), 1);
    const now = 1 + 19 * DT;
    expect(sheet.columns).toHaveLength(20);
    // The middle of the two sheets' ways, a quarter faster at the top.
    const { over } = sheet.columns[19].sheets[MIDDLE];
    expect(over[0]).toBeCloseTo(1.5 * SNAP_SHEET.top, 6);
    expect(over[1]).toBeCloseTo(5 * SNAP_SHEET.top, 6);
    expect(where(sheet, 19, 1, now)[2]).toBeCloseTo(19 * 0.08 + SNAP_SHEET.fin, 5);
    // It begins low; from `grows` on the water has all of its speed: 6.25 m/s upward for 9 steps, a little less with the air.
    const low = Math.hypot(...sheet.columns[0].sheets[MIDDLE].over), all = Math.hypot(...over), full = Math.ceil(SNAP_SHEET.grows / DT);
    expect(low).toBeCloseTo((all * DT) / SNAP_SHEET.grows, 6);
    expect(full).toBeLessThan(11);
    const top = where(sheet, 10, 1, now)[1];
    expect(top).toBeLessThan(6.25 * 9 * DT - 0.5 * 9.81 * (9 * DT) ** 2);
    expect(top).toBeGreaterThan(0.75);
    // The sheets beside the middle one: their feet along the edge, the outer one flatter.
    const [inner, middle, outer] = sheet.columns[19].sheets.slice(MIDDLE - 1);
    expect(outer.at[2] - inner.at[2]).toBeCloseTo(2 * SNAP_SHEET.along, 6);
    expect(outer.at[0] - inner.at[0]).toBeCloseTo(2 * SNAP_SHEET.across, 6);
    const up = ({ over: [x, y, z] }: typeof middle) => (Math.atan2(y, Math.hypot(x, z)) * 180) / Math.PI, fast = ({ over: o }: typeof middle) => Math.hypot(...o);
    expect(up(inner) - up(middle)).toBeCloseTo(SNAP_SHEET.apart, 6);
    expect(up(middle) - up(outer)).toBeCloseTo(SNAP_SHEET.apart, 6);
    // The rim is a rounded ridge: highest in the middle.
    expect(fast(outer)).toBeLessThan(fast(middle));
    expect(fast(sheet.columns[19].sheets[0])).toBeLessThan(fast(inner));
    // The kilos are all of the step's.
    expect(sheet.columns.reduce((sum, column) => sum + column.kilos, 0)).toBeCloseTo(100 * 20 * DT, 4);
  });

  it('has less water and stands lower at the row "Splash: Less"', () => {
    const [full, less] = [1, 0.5].map((share) => { const sheet = new SnapSheet(); sheet.share = share; for (let n = 0; n < 20; n += 1) sheet.push(step(1 + n * DT, n * 0.08, 100), 1); return sheet.columns[19]; });
    expect(less.kilos).toBeCloseTo(full.kilos / 2, 6);
    expect(less.sheets[MIDDLE].over[1] ** 2).toBeCloseTo(full.sheets[MIDDLE].over[1] ** 2 / 2, 5);
  });

  it('reaches from the water to its top while it stands, and is back in the water oldest first', () => {
    const sheet = new SnapSheet();
    for (let n = 0; n < 20; n += 1) sheet.push(step(1 + n * DT, n * 0.08, 100), 1);
    const landed: number[] = [];
    for (let now = 1 + 19 * DT; now < 1 + SNAP_SHEET.keeps; now += DT) {
      for (const [n, column] of sheet.columns.entries()) {
        const lowest = SnapSheet.lowest(column, MIDDLE, now, flat);
        if (lowest < 0) { if (!landed.includes(n)) landed.push(n); continue; }
        // Its lowest point is under the water, a hand's width at most.
        const foot = where(sheet, n, lowest, now)[1];
        expect(foot).toBeLessThan(0.02);
        expect(foot).toBeGreaterThan(-SNAP_SHEET.sinks - 0.15);
      }
    }
    expect(landed).toEqual(sheet.columns.map((_, n) => n));
  });

  it('comes down to the water when the throw ends, and joins a short stop', () => {
    const sheet = new SnapSheet();
    let time = 1;
    const go = (steps: number, flux: number) => { for (let n = 0; n < steps; n += 1) sheet.push(step(time += DT, 0, flux), 1); };
    go(10, 100);
    go(6, 0);
    const last = sheet.columns[sheet.columns.length - 1];
    expect(last.pace).toBe(0);
    expect(last.sheets[MIDDLE].at[1]).toBeCloseTo(0, 9);
    go(5, 100);
    expect(new Set(sheet.columns.map((column) => column.strip)).size).toBe(1);
    expect(sheet.bridged).toBeCloseTo(7 * DT, 4);
    // Longer than that it is another wall, and nothing is laid meanwhile.
    go(40, 0);
    const before = sheet.columns.length;
    expect(before).toBeLessThan(21 + 22);
    go(1, 100);
    expect(sheet.columns[sheet.columns.length - 1].strip).toBe(sheet.columns[0].strip + 1);
  });

  it('takes each step once, and forgets what has long been back in the water', () => {
    const sheet = new SnapSheet(), row = step(1, 0, 100);
    sheet.push(row, 1); sheet.push(row, 1);
    expect(sheet.columns).toHaveLength(1);
    sheet.push(step(1 + SNAP_SHEET.keeps + 0.1, 0, 0), 1);
    expect(sheet.columns).toHaveLength(0);
  });
});
