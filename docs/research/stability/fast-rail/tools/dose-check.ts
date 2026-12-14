// 3.9v phase 2: the src table against phase 1's recorded dose (exact), and today's against G12b/G12 below the onset.
// usage: rolldown dose-check.ts -o <scratch>/dose-check.mjs --format esm --platform node; P1=<scratch>/39v/runs/p1 node <scratch>/dose-check.mjs
import { readFileSync } from 'node:fs';
import { RAIL_ANGLES, RAIL_PLANT, RAIL_SPEEDS, TODAY_RAIL, railCorrection, railPull, railTableFor } from '../../../../../src/physics/predictiveBalance';

const deg = (x: number) => (x * Math.PI) / 180;
const R = process.env.P1!;
const before = JSON.stringify({ RAIL_PLANT, RAIL_SPEEDS });
let files = 0; let cells = 0; let bad = 0;
for (const arm of ['G12b', 'G12'] as const) {
  const table = railTableFor({ railRows: arm }) as ReturnType<typeof railTableFor> & { added: string[] };
  for (const g of ['T1', 'T2']) for (let s = 1; s <= 5; s += 1) {
    let rec: { railSpeeds: number[]; keys: string[]; dose: Record<string, unknown> };
    try { rec = JSON.parse(readFileSync(`${R}/${arm}/${g}/big_s${s}.rows.json`, 'utf8').split('\n')[0]); } catch { continue; }
    files += 1;
    if (JSON.stringify(rec.railSpeeds) !== JSON.stringify(table.speeds)) { bad += 1; console.log('speeds differ', arm, g, s); }
    if (JSON.stringify(rec.keys) !== JSON.stringify(table.added)) { bad += 1; console.log('keys differ', arm, g, s); }
    for (const sp of [9, 10, 11, 11.5, 12, 13]) for (const a of [10, 12, 15]) {
      cells += 1;
      const mine = { ...railCorrection(sp, deg(a), table), pull: railPull(sp, deg(a), table) };
      if (JSON.stringify(mine) !== JSON.stringify(rec.dose[`${sp}|${a}`])) { bad += 1; console.log('dose differs', arm, g, s, sp, a); }
    }
  }
}
console.log(`dose: ${files} records, ${cells} cells, ${bad} differences`);
// Today's against each table below its onset, on a fine grid of speeds and rails: count the cells not bit-equal.
for (const [arm, from] of [['G12b', 11], ['G12', 10.5]] as const) {
  const table = railTableFor({ railRows: arm });
  let n = 0; let neq = 0; let worst = 0; let neqAbove = 0; let nAbove = 0;
  for (let sp = 4; sp <= 13.0001; sp += 0.05) for (let r = 0; r <= 0.75; r += 0.01) {
    const v = Math.round(sp * 100) / 100;
    const t = railCorrection(v, r); const m = railCorrection(v, r, table);
    const tp = railPull(v, r); const mp = railPull(v, r, table);
    const flat = (x: typeof t, p: number) => [...x.roll, ...x.slip, ...x.yaw, ...x.rate, p];
    const ft = flat(t, tp); const fm = flat(m, mp);
    const same = ft.every((x, q) => Object.is(x, fm[q]));
    if (v <= from) { n += 1; if (!same) { neq += 1; worst = Math.max(worst, ...ft.map((x, q) => Math.abs(x - fm[q]) / Math.max(1e-300, Math.abs(x)))); } }
    else { nAbove += 1; if (!same) neqAbove += 1; }
  }
  console.log(`${arm}: at or below ${from} m/s, ${neq} of ${n} cells not bit-equal to today's (worst relative ${worst.toExponential(2)}); above, ${neqAbove} of ${nAbove} differ`);
}
console.log('today untouched:', JSON.stringify({ RAIL_PLANT, RAIL_SPEEDS }) === before, 'TODAY_RAIL is them:', TODAY_RAIL.plant === RAIL_PLANT && TODAY_RAIL.speeds === RAIL_SPEEDS, 'angles', RAIL_ANGLES.join(','));
