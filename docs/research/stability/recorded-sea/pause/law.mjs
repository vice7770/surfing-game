// Is there one law for what the picture misses, good on every drive? Fits the one-step misses (braced legs known) on functions of the balance's own ten states, then
// checks them by running the picture forward 0.1 s (what the balance does) on rides the fit never saw.
// usage: node law.mjs <train sets> <test sets> [feature set] [out.json | score] ; a set: <folder of the rides>:name:group+group:seeds:legs|nolegs (legs: the rides' own picture lacks the braced legs)
import { readFileSync, existsSync, writeFileSync } from 'node:fs';
const [trainA, testA, which = 'full', save] = process.argv.slice(2);
const D = 180 / Math.PI;
const T = { at: [0, 2.4, 7.4, 12.4, 17.5, 22.3, 27.3, 32.5, 37.5, 42.2, 47.6, 54.6], roll: [0, -290.9, -697.1, -812.7, -362.0, -5.6, 471.7, 570.9, 281.6, 475.3, 539.7, 1221.7], lean: [0, 75.7, -49.1, -174.6, -68.3, 11.7, 86.3, 193.1, 171.0, 283.4, 399.3, 556.2], turn: [0, 73.1, 102.6, 116.5, 175.9, 226.8, 354.2, 494.4, 776.2, 1020.8, 1066.3, 907.9], slip: [0, -2.5, 4.3, 10.3, 2.4, -1.2, -4.9, -10.8, -6.6, -13.2, -27.5, -59.2] };
const look = (y, deg) => { const a = Math.min(T.at[T.at.length - 1], Math.abs(deg)); let i = 0; while (i < T.at.length - 2 && a > T.at[i + 1]) i++; return Math.sign(deg) * (y[i] + (a - T.at[i]) / (T.at[i + 1] - T.at[i]) * (y[i + 1] - y[i])); };
const legsOf = (dep) => { const k = 800 * (0.085 / (0.705 - dep)) ** 2; return [k, 0.3 * k]; };
function load(spec) {
  const rides = [];
  for (const one of spec.split(',')) {
    const [run, name, groups, seeds, lg] = one.split(':');
    for (const g of groups.split('+')) for (const s of seeds.split('+')) {
      const f = `${run}/${name}/${g}/big_s${s}.jsonl`; if (!existsSync(f)) { console.log('missing', f); continue; }
      const by = new Map();
      for (const l of readFileSync(f, 'utf8').split('\n')) { if (!l.startsWith('{"kind":"km"')) continue; const r = JSON.parse(l); const k = `${r.script}|${r.wave}`; if (!by.has(k)) by.set(k, new Map()); by.get(k).set(r.n, r); }
      for (const [k, R] of by) {
        const r0 = [...R.values()].sort((a, b) => a.n - b.n).find((r) => r.n >= 30); if (!r0) continue;
        const sg = r0.rx[2] > 0 ? 1 : -1; const rows = new Map();
        for (const [n, a] of R) {
          const phi = a.phi.map((r) => r.slice()), gam = a.gam;
          if (lg !== 'nolegs') { const [kt, ct] = legsOf(a.dep); for (let i = 0; i < 9; i++) { const c = a.phi[i][9] + a.gam[i][1]; phi[i][6] += kt * c; phi[i][7] += ct * c; phi[i][4] -= ct * c; } }
          rows.set(n, { n, x: a.x.map((v) => sg * v), u: a.u.map((v) => sg * v), phi, gam, v: a.v, dep: a.dep, load: a.w ? a.w[18] / (73 * 9.81) : 1 });
        }
        rides.push({ key: `${one}|${g}|${s}|${k}`, rows });
      }
    }
  }
  return rides;
}
const step = (r, x) => r.phi.map((row, i) => { let s = r.gam[i][0] * r.u[0] + r.gam[i][1] * r.u[1]; for (let j = 0; j < 10; j++) s += row[j] * x[j]; return s; });
const sets = {
  full: (x, v) => { const [p, pd, t, td, r, b] = x; const a = Math.abs(p), q = Math.abs(t); const w = (v - 10) / 5; return [p, p * a, p * p * p, pd, pd * a, pd * p * p, b, b * a, b * p * p, r, r * a, r * p * p, t, t * q * q, td, td * q, p * w, p * a * w, b * w, r * w]; },
  roll: (x, v) => { const p = x[0], a = Math.abs(p); const w = (v - 10) / 5; return [p, p * a, p * p * p, p * a * a * a, p * w, p * a * w]; },
  force: (x, v) => { const [p, pd, t, td, r, b] = x; const a = Math.abs(p); const tn = Math.tan(Math.max(-1.1, Math.min(1.1, p))); return [p, tn, p * a, p * p * p, pd, pd * a, pd * p * p, b, b * a, b * p * p, r, r * a, r * p * p, t, t * t * t, td]; },
};
Object.assign(sets, {
  lin: (x) => [x[0], x[1], x[4], x[5], x[2], x[3]],
  linv: (x, v) => { const w = (v - 10) / 5; return [x[0], x[1], x[4], x[5], x[2], x[3], x[0] * w, x[1] * w, x[4] * w, x[5] * w]; },
  linall: (x, v) => { const w = (v - 10) / 5; return [...x, x[0] * w, x[1] * w, x[4] * w, x[5] * w]; },
  water: (x, v) => { const [p, pd, , , r, b] = x; const a = Math.abs(p), w = (v - 10) / 5; return [p, p * a, p * p * p, pd, pd * a, pd * p * p, b, b * a, b * p * p, r, r * a, r * p * p, p * w, p * a * w, pd * w, b * w, b * a * w, r * w]; },
  fullv: (x, v) => [...sets.full(x, v), x[1] * (v - 10) / 5, x[5] * Math.abs(x[0]) * (v - 10) / 5, x[6], x[7], x[8], x[9] / 100],
});
let cur; const feat = (x, v) => cur(x, v);
const hold = (v, m) => Math.max(-m, Math.min(m, v));
sets.terms = (x, v) => { const p = hold(x[0], 1.05), pd = hold(x[1], 3.5), t = hold(x[2], 1.1), td = hold(x[3], 2.5), r = hold(x[4], 2.5), b = hold(x[5], 0.35); const a = Math.abs(p), q = Math.abs(t), w = hold(v - 10, 4) / 5;
  return [p, p * a, p * p * p, pd, pd * a, pd * p * p, b, b * a, b * p * p, r, r * a, r * p * p, t, t * q * q, td, td * q, p * w, p * a * w, b * w, r * w, pd * w, b * a * w, x[6], x[7], x[8], x[9] / 100]; };
cur = sets[which];
const ok = (a) => a && a.n >= 4 && a.v > 5.5 && Math.abs(a.x[0]) < 62 / D && Math.abs(a.x[2]) < 65 / D;
const TGT = [1, 3, 4, 5];
function fit(rides, lam = 1e-3) {
  const rowsX = [], rowsY = [];
  for (const { rows } of rides) for (const [n, a] of rows) { const b = rows.get(n + 1); if (!ok(a) || !b) continue; const p = step(a, a.x); rowsX.push(feat(a.x, a.v)); rowsY.push(TGT.map((i) => (b.x[i] - p[i]) * 60)); }
  const m = rowsX[0].length, sd = new Array(m).fill(0); for (const r of rowsX) r.forEach((v, j) => { sd[j] += v * v; }); for (let j = 0; j < m; j++) sd[j] = Math.sqrt(sd[j] / rowsX.length);
  const A = Array.from({ length: m }, () => new Array(m).fill(0)), B = Array.from({ length: m }, () => new Array(TGT.length).fill(0));
  // Outliers (a slap, a nose dig) are held to a limit, not dropped.
  const cut = TGT.map((_, k) => { const s = rowsY.map((y) => Math.abs(y[k])).sort((p, q) => p - q); return s[Math.floor(s.length * 0.97)]; });
  rowsX.forEach((r, i) => { const z = r.map((v, j) => v / sd[j]); for (let j = 0; j < m; j++) { for (let k = 0; k < m; k++) A[j][k] += z[j] * z[k]; for (let k = 0; k < TGT.length; k++) B[j][k] += z[j] * Math.max(-cut[k], Math.min(cut[k], rowsY[i][k])); } });
  for (let j = 0; j < m; j++) A[j][j] += lam * rowsX.length;
  for (let c = 0; c < m; c++) { let p = c; for (let r = c + 1; r < m; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r; [A[c], A[p]] = [A[p], A[c]]; [B[c], B[p]] = [B[p], B[c]]; for (let r = 0; r < m; r++) if (r !== c) { const q = A[r][c] / A[c][c]; if (!q) continue; for (let k = c; k < m; k++) A[r][k] -= q * A[c][k]; for (let k = 0; k < TGT.length; k++) B[r][k] -= q * B[c][k]; } }
  const w = B.map((r, j) => r.map((v) => v / A[j][j] / sd[j]));
  const own = cur; const law = (x, v) => { const f = own(x, v), z = new Array(10).fill(0); for (let k = 0; k < TGT.length; k++) { let s = 0; for (let j = 0; j < f.length; j++) s += w[j][k] * f[j]; z[TGT[k]] = s / 60; } return z; };
  return { law, w, n: rowsX.length };
}
const none = () => new Array(10).fill(0);
const table = (x) => { const z = none(), d = x[0] * D, k = 1 / 60 / D; z[1] = k * look(T.roll, d); z[3] = k * look(T.lean, d); z[4] = k * look(T.turn, d); z[5] = k * look(T.slip, d); return z; };
function check(rides, laws, H) {
  const B = new Map();
  for (const { rows } of rides) for (const [n, a] of rows) {
    if (!ok(a)) continue; const seq = [a]; for (let k = 1; k <= H; k++) seq.push(rows.get(n + k)); if (seq.some((s) => !s)) continue;
    const bin = Math.floor(Math.max(0, a.x[0] * D) / 10) * 10; if (a.x[0] < 0) continue;
    laws.forEach(([name, law], li) => { let x = a.x.slice(); for (let k = 0; k < H; k++) { const m = law(x, seq[k].v); x = step(seq[k], x).map((v, i) => v + m[i]); } const e = [0, 2, 3, 4].map((i) => (seq[H].x[i] - x[i]) * D); const key = `${bin}|${li}`; if (!B.has(key)) B.set(key, []); B.get(key).push(e); });
  }
  const bins = [...new Set([...B.keys()].map((k) => +k.split('|')[0]))].sort((a, b) => a - b);
  console.log(`   ${(H / 60).toFixed(2)} s ahead: median miss +- half the middle 68 %, of roll deg | lean deg | lean rate deg/s | turn deg/s`);
  for (const b of bins) laws.forEach(([name], li) => { const q = B.get(`${b}|${li}`); if (!q || q.length < 40) return; const f = (j) => { const v = q.map((e) => e[j]).sort((p, q) => p - q), at = (z) => v[Math.floor(z * (v.length - 1))]; return `${at(0.5).toFixed(1).padStart(6)} +-${((at(0.84) - at(0.16)) / 2).toFixed(1).padStart(5)}`; }; console.log(`   roll ${String(b).padStart(2)}-${b + 10} ${name.padEnd(8)} ${String(q.length).padStart(5)} | ${[0, 1, 2, 3].map(f).join(' | ')}`); });
}
const score = (rides, law, H) => { const E = [[], [], [], []]; for (const { rows } of rides) for (const [n, a] of rows) { if (!ok(a) || a.x[0] < 0) continue; const seq = [a]; for (let k = 1; k <= H; k++) seq.push(rows.get(n + k)); if (seq.some((z) => !z)) continue; let x = a.x.slice(); for (let k = 0; k < H; k++) { const m = law(x, seq[k].v); x = step(seq[k], x).map((v, i) => v + m[i]); } [0, 2, 3, 4].forEach((i, j) => E[j].push(Math.abs(seq[H].x[i] - x[i]) * D)); } return E.map((q) => { q.sort((a, b) => a - b); return q[Math.floor(q.length * 0.68)].toFixed(1); }).join(' / '); };
const train = load(trainA), test = load(testA);
if (save === 'score') {
  for (const H of [6, 18]) { console.log(`${(H / 60).toFixed(1)} s ahead, the size 68 % of the misses stay under: roll / lean / lean rate / turn`); console.log(`  picture  train ${score(train, none, H)}   unseen ${score(test, none, H)}`); console.log(`  table    train ${score(train, table, H)}   unseen ${score(test, table, H)}`);
    for (const w of ['roll', 'lin', 'linv', 'linall', 'water', 'full', 'fullv']) { cur = sets[w]; const A = fit(train); console.log(`  ${w.padEnd(8)} train ${score(train, A.law, H)}   unseen ${score(test, A.law, H)}`); } }
  process.exit(0);
}
const A = fit(train);
console.log(`trained on ${train.length} rides, ${A.n} steps (${which}); tested on ${test.length}`);
console.log('on the training rides'); check(train, [['picture', none], ['table', table], ['law', A.law]], 6);
console.log('on the rides it never saw'); check(test, [['picture', none], ['table', table], ['law', A.law]], 6);
if (save) writeFileSync(save, JSON.stringify({ which, w: A.w }));
