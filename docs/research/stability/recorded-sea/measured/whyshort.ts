/** Why the body stays short of the plan in a settled lean: what the picture leaves out of each state's change there (the true next ten less the picture's from the true ten and the command sent), and what each of those does to the lean once the
 * balance has answered it: e = (1 - A - B·-K)^-1 · left out. Ticks with a settled lean of 15 deg or more that is asked for, by how the face tilts; counted toward the side he leans to.
 * usage: node whyshort.mjs <arms file> <arm> <rows `true` with k, ax...>   env LEAN=15; an arm with the tilt in its picture (`face.law`, `face.by`) is judged with it */
import { readFileSync } from 'node:fs';
import { scheduledDesign, DEFAULT_WEIGHTS } from '../../../../../src/physics/predictiveBalance';
import { faced, lawAt, missing, slope, smoothed, tilted } from '../curved';
const D = 180 / Math.PI, STEP = 1 / 60, [arms, arm, ...files] = process.argv.slice(2), LEAN = Number(process.env.LEAN ?? 15);
const A = JSON.parse(readFileSync(arms, 'utf8'))[arm].curved, W: any = { ...DEFAULT_WEIGHTS, plantFloor: 6, railRows: 'G12b', riderBody: 'two', twistLegs: 'braced' };
const NAME = ['roll', 'roll rate', 'lean', 'lean rate', 'nose', 'slide', 'twist', 'twist rate', 'ankle lag', 'hips lag'];
function inverse(m: number[][]): number[][] {
  const n = m.length, a = m.map((r, i) => [...r, ...r.map((_, j) => (i === j ? 1 : 0))]);
  for (let c = 0; c < n; c += 1) { let p = c; for (let r = c + 1; r < n; r += 1) if (Math.abs(a[r][c]) > Math.abs(a[p][c])) p = r; [a[c], a[p]] = [a[p], a[c]]; const w = a[c][c]; for (let j = 0; j < 2 * n; j += 1) a[c][j] /= w; for (let r = 0; r < n; r += 1) if (r !== c) { const f = a[r][c]; if (f !== 0) for (let j = 0; j < 2 * n; j += 1) a[r][j] -= f * a[c][j]; } }
  return a.map((r) => r.slice(n));
}
const BANDS: [number, number, string][] = [[12, 30, 'leaning down the face, over 12 deg'], [5, 12, 'down it, 5 to 12'], [-5, 5, 'a level face'], [-12, -5, 'up it, 5 to 12'], [-30, -12, 'up it, over 12']];
interface Sum { n: number; left: number[]; does: number[]; miss: number[]; sent: number[]; guess: number[]; x: number[]; plan: number[] }
const sums = new Map<string, Sum>();
for (const f of files) {
  const rides = new Map<string, any[]>();
  for (const l of readFileSync(f, 'utf8').split('\n')) if (l.startsWith('{"kind":"true"')) { const d = JSON.parse(l); if (!d.at || !d.w || !d.k) continue; const k = `${d.wave}|${d.script}`; let q = rides.get(k); if (!q) rides.set(k, q = []); q.push(d); }
  for (const q of rides.values()) for (let i = 0; i + 1 < q.length; i += 1) {
    const d = q[i], z = q[i + 1], x = d.x as number[], s = x[2] > 0 ? 1 : -1;
    if (d.t < 1.2 || Math.abs(z.t - d.t - STEP) > 0.004 || (d.w.lens ?? 0) > 0 || Math.abs(x[2]) * D < LEAN || Math.abs(x[3]) * D > 40 || s * d.at[3] * D < 15) continue;
    const tilt = -s * d.w.cs, band = BANDS.find((b) => tilt >= b[0] && tilt < b[1]); if (!band) continue;
    const v = Math.max(3, d.v - d.w.fa), depth = d.at[1], dd: any = smoothed((sp) => scheduledDesign(Math.max(4, sp), Math.min(0.45, depth), d.at[2], W), v), c = lawAt(A, v, depth);
    const m = missing(c, x, v, 1), b = slope(c, x, v, 1), more = A.face?.law ? faced(A.face.law, x, v, 1, -d.w.cs / D) : A.face?.by ? tilted(c, dd, x, v, 1, -d.w.cs / D, A.face.by) : undefined;
    if (more) { more.z.forEach((o, a) => { m[a] += o; }); more.s.forEach((r, a) => r.forEach((o, j) => { b[a][j] += o; })); }
    const next = dd.phi.map((row: number[], a: number) => { let o = dd.gamma[a][0] * d.u[0] + dd.gamma[a][1] * d.u[1] + m[a]; for (let j = 0; j < 10; j += 1) o += row[j] * x[j]; return o; });
    const left = z.x.map((o: number, a: number) => s * (o - next[a])), shut = dd.phi.map((row: number[], a: number) => row.map((o, j) => (a === j ? 1 : 0) - (o + b[a][j] - dd.gamma[a][0] * d.k[0][j] - dd.gamma[a][1] * d.k[1][j]))), inv = inverse(shut);
    if (!inv.every((r) => r.every((o) => Number.isFinite(o) && Math.abs(o) < 1e4))) continue;
    let e = sums.get(band[2]); if (!e) sums.set(band[2], e = { n: 0, left: new Array(10).fill(0), does: new Array(10).fill(0), miss: new Array(10).fill(0), sent: [0, 0], guess: new Array(10).fill(0), x: new Array(10).fill(0), plan: new Array(10).fill(0) });
    e.n += 1; for (let j = 0; j < 10; j += 1) { e.left[j] += left[j]; e.does[j] += inv[2][j] * left[j]; e.miss[j] += s * (x[j] - d.ax[j]); e.guess[j] += s * (d.xh[j] - x[j]); e.x[j] += s * x[j]; e.plan[j] += s * d.ax[j]; } e.sent[0] += s * d.u[0]; e.sent[1] += s * d.u[1];
  }
}
for (const b of BANDS) {
  const e = sums.get(b[2]); if (!e || e.n < 60) continue;
  const row = (name: string, a: number[], k = D): string => `   ${name.padEnd(46)} ${a.map((z) => (z * k / e.n).toFixed(1).padStart(8)).join(' ')}`;
  console.log(`${b[2]}: ${e.n} ticks, the push at the ankles ${(e.sent[0] * D / e.n).toFixed(1)} deg, at the trunk ${(e.sent[1] / e.n).toFixed(0)} N·m`);
  console.log(`   ${''.padEnd(46)} ${NAME.map((z) => z.slice(0, 8).padStart(8)).join(' ')}`);
  console.log(row('where he is (deg, deg/s)', e.x)); console.log(row('the plan', e.plan)); console.log(row('short of the plan', e.miss)); console.log(row('the guess of the present less the truth', e.guess));
  console.log(row('left out of the change in a second (deg/s, deg/s²)', e.left, D / STEP)); console.log(row('so much lean that costs him once answered', e.does) + `   all ${(e.does.reduce((a, z) => a + z, 0) * D / e.n).toFixed(1)}`);
}
