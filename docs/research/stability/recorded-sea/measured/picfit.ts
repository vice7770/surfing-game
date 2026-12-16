/** Which picture has the ride's own one-tick answer? The rows of linear.ts (`lin`) beside candidate pictures at each row's own speed, depth and rail. usage: node picfit.mjs <kr.json> <rows.jsonl ...> */
import { readFileSync } from 'node:fs';
import { scheduledDesign, DEFAULT_WEIGHTS, PLANT_SPEEDS, RAIL_PLANT, BOARD_INERTIA } from '../../../../../src/physics/predictiveBalance';
import { MEASURED_RAIL_ROWS } from '../../../../../src/physics/railRowsData';
const STEP = 1 / 60, D = 180 / Math.PI;
const files = process.argv.slice(3), rows: any[] = [];
for (const f of files) for (const l of readFileSync(f, 'utf8').split('\n')) if (l.startsWith('{"kind":"lin"')) { const d = JSON.parse(l); if (d.a.every((r: number[]) => r.every((x) => x !== null && Number.isFinite(x)))) rows.push(d); }
const base = { ...DEFAULT_WEIGHTS, plantFloor: 6, twistLegs: 'braced', railRows: 'G12b' } as any;
const R = [1, 3, 4, 5];
const pic = (d: any, w: any): number[][] => { const q = scheduledDesign(d.v, d.dep, d.rail ?? 0, w); return R.map((i) => [...q.phi[i].slice(0, 10).map((v: number, j: number) => (v - (i === j ? 1 : 0)) / STEP), q.gamma[i][0] / STEP, q.gamma[i][1] / STEP]); };
const cand: Record<string, number[][][]> = {};
cand["today's picture"] = rows.map((d) => pic(d, { ...base, riderBody: 'two' }));
cand['body as the game has it'] = rows.map((d) => pic(d, { ...base, riderBody: 'control' }));
const fix = JSON.parse(readFileSync(process.argv[2], 'utf8'));
for (const [v, k] of Object.entries(fix.straight) as any) { const p = PLANT_SPEEDS[v]; [p.roll[2], p.slip[2], p.yaw[2], p.rate[2]] = k; }
for (const [a, k] of Object.entries(fix.rail) as any) { const p = RAIL_PLANT[a] ?? (MEASURED_RAIL_ROWS as any)[a]; [p.roll[2], p.slip[2], p.yaw[2], p.rate[2]] = k; }
(scheduledDesign as any); // the rail table is built once from the rows as they are at first use: a fresh weight set has a fresh design, and the fast rows are rebuilt below
cand['table corrected'] = rows.map((d) => pic(d, { ...base, railRows: 'G12', riderBody: 'two', fixed: 1 }));
cand['both'] = rows.map((d) => pic(d, { ...base, railRows: 'G12', riderBody: 'control', fixed: 1 }));
cand['both, feet moved by the roll'] = rows.map((d) => pic(d, { ...base, railRows: 'G12', riderBody: 'symmetric', fixed: 1 }));
const N = ['roll', 'rollrate', 'lean', 'leanrate', 'turn', 'slide', 'twist', 'upper', 'ankle', 'trunk', 'u ankle', 'u trunk'];
const med = (x: number[]): number => { const s = x.slice().sort((a, b) => a - b); return s[Math.floor(s.length / 2)]; };
/** The usual size of each state in a ride, for one number of error: rad, rad/s, N m. */
const SIZE = [0.15, 0.8, 0.12, 0.5, 0.4, 0.05, 0.3, 0.5, 0.06, 15, 0.06, 15];
const bands = (process.env.B ?? '5.5,8,10,12').split(',').map(Number);
for (let b = 0; b + 1 < bands.length; b += 1) {
  const at = rows.map((d, i) => [d, i]).filter(([d]) => d.v >= bands[b] && d.v < bands[b + 1] && Math.abs(d.x[0]) * D < Number(process.env.ROLL ?? 60)) as [any, number][];
  if (at.length < 6) continue;
  console.log(`-- ${bands[b]} to ${bands[b + 1]} m/s: ${at.length} samples`);
  console.log(' '.repeat(34) + N.map((n) => n.padStart(9)).join('') + '   off by');
  ['roll acc', 'lean acc', 'turn acc', 'slide rate'].forEach((nm, r) => {
    const size = Math.sqrt(med(at.map(([d]) => d.a[r].reduce((s: number, v: number, j: number) => s + (v * SIZE[j]) ** 2, 0))));
    console.log(`${nm.padEnd(11)}${'the ride'.padEnd(23)}` + N.map((_, j) => med(at.map(([d]) => d.a[r][j])).toPrecision(3).padStart(9)).join(''));
    for (const c of Object.keys(cand)) {
      const off = med(at.map(([d, i]) => Math.sqrt(d.a[r].reduce((s: number, v: number, j: number) => s + ((v - cand[c][i][r][j]) * SIZE[j]) ** 2, 0))));
      console.log(`${' '.repeat(6)}${c.padEnd(28)}` + N.map((_, j) => med(at.map(([, i]) => cand[c][i][r][j])).toPrecision(3).padStart(9)).join('') + `   ${(100 * off / size).toFixed(0)}%`);
    }
  });
}
