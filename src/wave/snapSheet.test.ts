import { describe, expect, it } from 'vitest';
import { BOARD_SHEET_STRIDE, SHEET_AT, SPLASH_SHEETS } from '../physics/boardSpray';
import { SPLASH_AT, SPLASH_STRIDE } from './boardSplash';
import { SNAP_SHEET, SnapSheet } from './snapSheet';

const DT = 1 / 60, FROM = SPLASH_STRIDE - SPLASH_SHEETS * BOARD_SHEET_STRIDE;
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
const ends = (sheet: SnapSheet, n: number, now: number) => [0, SNAP_SHEET.columns].map((j) => { const p = [0, 0, 0]; SnapSheet.place(sheet.rows[n], j, now, p, 0); return p; });

describe('the joined sheet of a sharp turn (snap-splash)', () => {
  it('has one row a step from the tail to the front, the newest on the edge and the older ones flown on', () => {
    const sheet = new SnapSheet();
    for (let n = 0; n < 20; n += 1) sheet.push(step(1 + n * DT, n * 0.08, 100), 1);
    const now = 1 + 19 * DT;
    expect(sheet.rows).toHaveLength(20);
    const [a, b] = ends(sheet, 19, now);
    expect(a[2]).toBeCloseTo(19 * 0.08, 5);
    expect(a[1]).toBeCloseTo(0, 5);
    expect(b[2] - a[2]).toBeCloseTo(1, 5);
    // Neighbours stay near each other, the rim is the highest.
    for (let n = 1; n < 20; n += 1) { const older = ends(sheet, n - 1, now)[0]; expect(Math.hypot(...ends(sheet, n, now)[0].map((v, k) => v - older[k]))).toBeLessThan(0.2); }
    // 5 m/s upward for 19 steps: 1.09 m without the air, a little less with it.
    const rim = ends(sheet, 0, now)[0][1];
    expect(rim).toBeLessThan(5 * 19 * DT - 0.5 * 9.81 * (19 * DT) ** 2);
    expect(rim).toBeGreaterThan(0.9);
    // The tail's own way at the one end, the rest's at the other.
    expect(sheet.rows[19].speed[0]).toBeCloseTo(1, 5);
    expect(sheet.rows[19].speed[SNAP_SHEET.columns * 3]).toBeCloseTo(2, 5);
  });

  it('lets its speed run out when the throw ends, and joins a short stop', () => {
    const sheet = new SnapSheet();
    let time = 1;
    const go = (steps: number, flux: number) => { for (let n = 0; n < steps; n += 1) sheet.push(step(time += DT, 0, flux), 1); };
    go(10, 100);
    go(6, 0);
    const last = sheet.rows[sheet.rows.length - 1];
    expect(last.pace).toBe(0);
    expect(last.at[1]).toBeCloseTo(0, 9);
    go(5, 100);
    expect(new Set(sheet.rows.map((row) => row.strip)).size).toBe(1);
    expect(sheet.bridged).toBeCloseTo(7 * DT, 4);
    // Longer than that it is another sheet, and nothing is laid meanwhile.
    go(40, 0);
    const before = sheet.rows.length;
    expect(before).toBeLessThan(21 + 22);
    go(1, 100);
    expect(sheet.rows[sheet.rows.length - 1].strip).toBe(sheet.rows[0].strip + 1);
  });

  it('takes each step once, and forgets what has long been back in the water', () => {
    const sheet = new SnapSheet(), row = step(1, 0, 100);
    sheet.push(row, 1); sheet.push(row, 1);
    expect(sheet.rows).toHaveLength(1);
    sheet.push(step(1 + SNAP_SHEET.keeps + 0.1, 0, 0), 1);
    expect(sheet.rows).toHaveLength(0);
  });
});
