/** What does the face's tilt across the board do to the four equations the balance's picture can be wrong in (how the board's roll, the lean, the turn and the slide change in a tick)? On every tick of rides written with
 * `told.log: 'water'` the picture for level water says the next tick from the true ten and the command sent. What it leaves out is fitted on three things the tilt could do, each worked out with the picture itself:
 * the board's roll counted from the water's surface, the lean counted from it, and the pull g sin(tilt)/v on the slide. 1 = the tilt does just that, 0 = it doesn't.
 * usage: node tilteffect.mjs <arms file> <arm> <rows `true`...>   env FROM=1 (s after the stand) LENS=0 (leave out ticks with more foam) LEAD=<ticks the tilt is read early> V=<from>-<to> m/s */
import { readFileSync } from 'node:fs';
import { scheduledDesign, DEFAULT_WEIGHTS } from '../../../../../src/physics/predictiveBalance';
import { lawAt, missing, smoothed } from '../curved';
const D = 180 / Math.PI, STEP = 1 / 60, [arms, arm, ...files] = process.argv.slice(2), FROM = Number(process.env.FROM ?? 1), LENS = Number(process.env.LENS ?? 0), [V0, V1] = (process.env.V ?? '4-14').split('-').map(Number);
const A = JSON.parse(readFileSync(arms, 'utf8'))[arm].curved, W: any = { ...DEFAULT_WEIGHTS, plantFloor: 6, railRows: 'G12b', riderBody: 'two', twistLegs: 'braced' };
export interface Row { key: string; ride: string; t: number; tilt: number; rate: number; v: number; depth: number; left: number[]; roll: number[]; lean: number[]; rolled: number[]; leaned: number[]; pull: number; water: number; x: number[]; hat: number }
const rows: Row[] = [];
for (const f of files) {
  const rides = new Map<string, any[]>();
  for (const l of readFileSync(f, 'utf8').split('\n')) if (l.startsWith('{"kind":"true"')) { const d = JSON.parse(l); if (!d.at || !d.w) continue; const k = `${f}|${d.wave}|${d.script}`; let q = rides.get(k); if (!q) rides.set(k, q = []); q.push(d); }
  for (const [key, q] of rides) for (let i = 4; i + 4 < q.length; i += 1) {
    const d = q[i], z = q[i + 1]; if (d.t < FROM || Math.abs(z.t - d.t - STEP) > 0.004 || (d.w.lens ?? 0) > LENS || d.w.wet < 0.1) continue;
    const t = -d.w.cs / D, td = (-(q[i + 3].w.cs - q[i - 3].w.cs) / D) / (6 * STEP), v = Math.max(3, d.v - d.w.fa), depth = d.at[1]; if (v < V0 || v >= V1) continue;
    const dd = smoothed((s) => scheduledDesign(Math.max(4, s), Math.min(0.45, depth), d.at[2], W), v), c = lawAt(A, v, depth);
    const on = (x: number[]): number[] => { const m = missing(c, x, v, 1); return dd.phi.map((row: number[], a: number) => { let s = dd.gamma[a][0] * d.u[0] + dd.gamma[a][1] * d.u[1] + m[a]; for (let b = 0; b < 10; b += 1) s += row[b] * x[b]; return s; }); };
    const was = on(d.x), by = (k: number, a: number): number[] => { const x = d.x.slice(); x[k] -= a; const p = on(x); p[k] += a; if (k === 0 || k === 2) p[k] += 0; return p.map((y, j) => y - was[j]); };
    const water = (-(q[i + 3].w.fc - q[i - 3].w.fc) / (6 * STEP) + d.x[4] * d.w.fa) * STEP / v;
    rows.push({ key: key.split('|').slice(0, 2).join('|'), ride: key, t: d.t, tilt: t, rate: td, v, depth, left: z.x.map((y: number, k: number) => y - was[k]), roll: by(0, t), lean: by(2, t), rolled: by(1, td), leaned: by(3, td), pull: (9.81 * Math.sin(t) * STEP) / v, water, x: d.x, hat: d.xh[5] });
  }
}
// `WIN`: the means over that many ticks of one ride in place of the single ticks: what goes on for long moves him, and the sea's jitter falls out.
const WIN = Number(process.env.WIN ?? 1);
if (WIN > 1) {
  const out: Row[] = [], mean = (q: Row[], of: (r: Row) => number[]): number[] => of(q[0]).map((_, i) => q.reduce((s, r) => s + of(r)[i], 0) / q.length), one = (q: Row[], of: (r: Row) => number): number => q.reduce((s, r) => s + of(r), 0) / q.length;
  for (let i = 0; i + WIN <= rows.length;) {
    const q = rows.slice(i, i + WIN); if (q[WIN - 1].ride !== q[0].ride || q[WIN - 1].t - q[0].t > (WIN + 2) * STEP) { i += 1; continue; }
    out.push({ ...q[0], tilt: one(q, (r) => r.tilt), rate: one(q, (r) => r.rate), v: one(q, (r) => r.v), left: mean(q, (r) => r.left), roll: mean(q, (r) => r.roll), lean: mean(q, (r) => r.lean), rolled: mean(q, (r) => r.rolled), leaned: mean(q, (r) => r.leaned), pull: one(q, (r) => r.pull), water: one(q, (r) => r.water), x: mean(q, (r) => r.x) }); i += WIN;
  }
  rows.length = 0; rows.push(...out);
}
function fit(X: number[][], y: number[]): { c: number[]; e: number[] } {
  const n = X[0].length, M = Array.from({ length: n }, (_, i) => { const r = new Array<number>(n + 1).fill(0); X.forEach((x, k) => { for (let j = 0; j < n; j += 1) r[j] += x[i] * x[j]; r[n] += x[i] * y[k]; }); r[i] = r[i] * (1 + 1e-9) + 1e-15; return r; });
  for (let c = 0; c < n; c += 1) { let p = c; for (let r = c + 1; r < n; r += 1) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r; [M[c], M[p]] = [M[p], M[c]]; for (let r = 0; r < n; r += 1) if (r !== c) { const w = M[r][c] / M[c][c]; for (let j = c; j <= n; j += 1) M[r][j] -= w * M[c][j]; } }
  const c = M.map((r, i) => r[n] / r[i]); return { c, e: y.map((q, k) => q - c.reduce((s, w, j) => s + w * X[k][j], 0)) };
}
const pct = (a: number[], p: number): number => { const s = a.map(Math.abs).sort((x, y) => x - y); return s[Math.floor(p * s.length)] ?? NaN; }, keys = [...new Set(rows.map((r) => r.key))];
console.log(`${rows.length} ticks, ${new Set(rows.map((r) => r.ride)).size} rides, ${keys.length} waves; the tilt over 8 deg on ${rows.filter((r) => Math.abs(r.tilt) * D > 8).length}`);
const NAME: Record<number, string> = { 1: 'the board rolls', 3: 'the body leans', 4: 'the nose turns', 5: 'the board slides' };
for (const k of [1, 3, 4, 5]) {
  const y0 = rows.map((r) => r.left[k]), cut = pct(y0, 0.95), y = y0.map((z) => Math.max(-cut, Math.min(cut, z))), unit = k === 5 ? D * 60 : D * 60;
  const say = (name: string, of: (r: Row) => number[]): void => {
    const X = rows.map(of), all = fit(X, y);
    // Each wave foretold by the fit on the others.
    const out: number[] = []; const by: number[][] = [];
    for (const q of keys) { const tr = rows.map((_, i) => i).filter((i) => rows[i].key !== q), te = rows.map((_, i) => i).filter((i) => rows[i].key === q); if (tr.length < 100) continue; const c = fit(tr.map((i) => X[i]), tr.map((i) => y[i])).c; by.push(fit(te.map((i) => X[i]), te.map((i) => y[i])).c); for (const i of te) out.push(y0[i] - c.reduce((s, w, j) => s + w * X[i][j], 0)); }
    console.log(`   ${name.padEnd(46)} ${all.c.map((z) => z.toFixed(2).padStart(7)).join('')} | left, 68 % under ${(pct(out, 0.68) * unit).toFixed(0)}, 90 % ${(pct(out, 0.9) * unit).toFixed(0)} | each wave: ${by.map((c) => c.map((z) => z.toFixed(1)).join('/')).join('  ')}`);
  };
  console.log(`${NAME[k]} (deg/s${k === 5 ? '' : '²'}): the level picture leaves 68 % under ${(pct(y0, 0.68) * unit).toFixed(0)}, 90 % ${(pct(y0, 0.9) * unit).toFixed(0)}`);
  const full = rows.map((r) => r.left[k] - r.roll[k] - r.lean[k] - r.rolled[k] - r.leaned[k]), half = rows.map((r) => r.left[k] - r.roll[k] - r.rolled[k]), pulled = rows.map((r, i) => full[i] - (k === 5 ? r.pull : 0));
  console.log(`   as it is: all from the surface ${(pct(full, 0.68) * unit).toFixed(0)} / ${(pct(full, 0.9) * unit).toFixed(0)}; that and the pull ${(pct(pulled, 0.68) * unit).toFixed(0)} / ${(pct(pulled, 0.9) * unit).toFixed(0)}; the board alone from the surface ${(pct(half, 0.68) * unit).toFixed(0)} / ${(pct(half, 0.9) * unit).toFixed(0)}`);
  say('roll from the surface', (r) => [r.roll[k]]);
  say('roll, lean from the surface', (r) => [r.roll[k], r.lean[k]]);
  say('roll, lean, the pull', (r) => [r.roll[k], r.lean[k], r.pull]);
  say('roll, lean, pull, the water\'s own change', (r) => [r.roll[k], r.lean[k], r.pull, r.water]);
  say('roll, lean and their rates', (r) => [r.roll[k], r.lean[k], r.rolled[k], r.leaned[k]]);
  say('the tilt itself (1/s or 1/s² a rad)', (r) => [r.tilt * STEP]);
}

// `BINS=on`: the same misses, the middle one, by the board's roll against the water and by how much the face tilts, all turned so that the board rolls to the right of the water.
if (process.env.BINS === 'on') {
  const med = (a: number[]): string => { const s = a.slice().sort((x, y) => x - y); return s.length < 12 ? '      -' : (s[Math.floor(s.length / 2)] * D * 60).toFixed(0).padStart(7); };
  for (const k of [1, 3, 4, 5]) {
    console.log(`${NAME[k]}: what the level picture | the picture from the surface leaves out (deg/s${k === 5 ? '' : '²'}), by the tilt on the side he rolls to (down) and by the roll against the water (across: 0-4, 4-8, 8-14, 14-22, 22-40 deg)`);
    for (const [lo, hi] of [[-30, -13], [-13, -6], [-6, 6], [6, 13], [13, 30]]) {
      const line = [0, 1].map((w) => [[0, 4], [4, 8], [8, 14], [14, 22], [22, 40]].map(([a, b]) => {
        const q: number[] = [];
        for (const r of rows) { const rel = (r.x[0] - r.tilt) * D, s = rel >= 0 ? 1 : -1, t = s * r.tilt * D; if (Math.abs(rel) >= a && Math.abs(rel) < b && t >= lo && t < hi) q.push(s * (w === 0 ? r.left[k] : r.left[k] - r.roll[k] - r.lean[k] - r.rolled[k] - r.leaned[k])); }
        return med(q) + `(${String(q.length).padStart(3)})`; }).join(' '));
      console.log(`   tilt ${String(lo).padStart(3)}..${String(hi).padStart(3)} | ${line.join(' | ')}`);
    }
  }
}
