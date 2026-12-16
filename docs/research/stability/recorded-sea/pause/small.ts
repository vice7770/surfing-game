// @ts-nocheck
// Does the balance's guess of the present go wrong when the stick is thrown across on a small wave, and does a law that has seen small waves guess better? The miss 0.1 s ahead, from the true state and the commands that were sent, by what the rider is doing.
// usage: small.mjs <train specs Big> <train specs small or -> <test specs;..> <policies> <arm> [save.json]     spec = run:arm:groups:seeds (seeds over 200 Practice, over 100 Medium)
import { PredictiveController, railTableFor, railPull } from '../../../../../src/physics/predictiveBalance';
import { lawAt, missing, smoothed, terms as T26 } from '../curved';
import { readFileSync, existsSync, writeFileSync } from 'node:fs';
const [bigA, smallA, testA, polF, arm, save] = process.argv.slice(2);
const W = JSON.parse(readFileSync('rs/law/weights.json', 'utf8')), C = new PredictiveController(W, 'tan'), table = railTableFor(W), D = 180 / Math.PI, pol = JSON.parse(readFileSync(polF, 'utf8'))[arm];
const railOf = (bank, v) => { const a = Math.abs(bank); if (a < 1e-6) return 0; let r = a; for (let q = 0; q < 2; q += 1) r = Math.atan(Math.tan(a) / railPull(v, r, table)); return Math.min(12 / D, r); };
const hold = (v, m) => Math.max(-m, Math.min(m, v)), TGT = [1, 3, 4, 5];
const picture = (a) => { const d = smoothed((z) => C.blend(z, a.dep, railOf(a.rx[2], a.v)), a.v); return { phi: d.phi, gam: d.gamma }; };
const ok = (a) => a && a.n >= 4 && a.v > 5.2 && Math.abs(a.x[0]) < 62 / D && Math.abs(a.x[2]) < 65 / D;
const nameOf = (s) => (s > 200 ? `prac_s${s - 200}` : s > 100 ? `med_s${s - 100}` : `big_s${s}`);
function load(spec) { const out = []; for (const one of spec.split(',')) { const [run, name, groups, seeds] = one.split(':');
  for (const g of groups.split('+')) for (const s of seeds.split('+')) { const d = `rs/runs/${run}/${name}/${g}/`, f = [`${d}${nameOf(+s)}.jsonl`, `${d}big_s${s}.jsonl`].find((q) => existsSync(q)); if (!f) { console.log('missing', d, s); continue; }
    const by = new Map(); for (const l of readFileSync(f, 'utf8').split('\n')) { if (!l.startsWith('{"kind":"km"')) continue; const r = JSON.parse(l), k = `${r.script}|${r.wave}`; if (!by.has(k)) by.set(k, new Map()); by.get(k).set(r.n, { n: r.n, s: r.s, x: r.x, u: r.u, v: r.v, dep: r.dep, rx: r.rx, script: r.script }); }
    for (const [k, rows] of by) { for (const a of rows.values()) Object.assign(a, picture(a)); out.push({ key: `${s}|${g}|${k}`, script: k.split('|')[0], g, rows }); } } } return out; }
const step = (r, x) => r.phi.map((row, i) => { let s = r.gam[i][0] * r.u[0] + r.gam[i][1] * r.u[1]; for (let j = 0; j < 10; j++) s += row[j] * x[j]; return s; });
const s2 = (v) => Math.max(0, Math.min(1, (9 - v) / 3)), two = (x, v) => { const t = T26(x, v), s = s2(v); return [...t, ...t.map((q) => q * s)]; };
function fit(rides, weight = () => 1, lam = 1e-3) { const X = [], Y = [], G = []; for (const r of rides) for (const [n, a] of r.rows) { const b = r.rows.get(n + 1); if (!ok(a) || !b) continue; const p = step(a, a.x); X.push(two(a.x, a.v)); Y.push(TGT.map((i) => (b.x[i] - p[i]) * 60)); G.push(weight(r)); }
  const m = X[0].length, sd = new Array(m).fill(0), N = G.reduce((p, q) => p + q, 0); X.forEach((r, i) => r.forEach((v, j) => { sd[j] += G[i] * v * v; })); for (let j = 0; j < m; j++) sd[j] = Math.sqrt(sd[j] / N) || 1;
  const cut = TGT.map((_, k) => { const s = Y.map((y) => Math.abs(y[k])).sort((p, q) => p - q); return s[Math.floor(s.length * 0.97)]; });
  const A = Array.from({ length: m }, () => new Array(m).fill(0)), B = Array.from({ length: m }, () => new Array(4).fill(0));
  X.forEach((r, i) => { const z = r.map((v, j) => v / sd[j]), g = G[i]; for (let j = 0; j < m; j++) { const q = g * z[j]; for (let k = 0; k < m; k++) A[j][k] += q * z[k]; for (let k = 0; k < 4; k++) B[j][k] += q * hold(Y[i][k], cut[k]); } });
  for (let j = 0; j < m; j++) A[j][j] += lam * N;
  for (let c = 0; c < m; c++) { let p = c; for (let r = c + 1; r < m; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r; [A[c], A[p]] = [A[p], A[c]]; [B[c], B[p]] = [B[p], B[c]]; for (let r = 0; r < m; r++) if (r !== c) { const q = A[r][c] / A[c][c]; if (!q) continue; for (let k = c; k < m; k++) A[r][k] -= q * A[c][k]; for (let k = 0; k < 4; k++) B[r][k] -= q * B[c][k]; } }
  const w = B.map((r, j) => r.map((v) => v / A[j][j] / sd[j])); return { w, n: X.length, f: (x, a) => { const t = two(x, a.v), z = new Array(10).fill(0); for (let k = 0; k < 4; k++) { let s = 0; for (let j = 0; j < m; j++) s += w[j][k] * t[j]; z[TGT[k]] = s / 60; } return z; } }; }
const now = (x, a) => missing(lawAt(pol.curved, a.v, a.dep), x, a.v, 1);
// what the rider is doing at the end of the forecast
const DO = { 'thrown across, 0.1 to 0.8 s after': (r, n) => /rev/.test(r.script) && n >= 66 && n < 108, 'the first second of a turn': (r, n) => n >= 8 && n < 60 && !/climb1/.test(r.script), 'after the let-go, 1 s': (r, n) => (r.g === 'T1' && !/rev/.test(r.script) && n >= 66 && n < 120) || (r.g === 'T2' && n >= 126 && n < 180), 'later': (r, n) => n >= 180 };
const rms = (q) => Math.sqrt(q.reduce((a, b) => a + b * b, 0) / Math.max(1, q.length)), mid = (q) => { const s = q.map(Math.abs).sort((a, b) => a - b); return s.length ? s[Math.floor(s.length * 0.68)] : NaN; };
function score(rides, law) { const o = {}; for (const r of rides) for (const [n, a] of r.rows) { if (n % 2 || !ok(a)) continue; let x = a.x.slice(), good = true; for (let k = 0; k < 6; k++) { const q = r.rows.get(n + k); if (!q) { good = false; break; } const z = step(q, x); if (law) { const l = law(x, q); for (const i of TGT) z[i] += l[i]; } x = z; } const b = r.rows.get(n + 6); if (!good || !ok(b)) continue;
    const e = [0, 1, 2, 3, 4].map((i) => (x[i] - b.x[i]) * D * Math.sign(b.x[2] || 1)); for (const [d, f] of Object.entries(DO)) if (f(r, n + 6)) (o[d] ??= []).push(e); } return o; }
const big = load(bigA), small = smallA === '-' ? [] : load(smallA), T = testA.split(';').map((s) => [s, load(s)]);
console.log(`Big ${big.length} rides, small ${small.length}`);
const L = { picture: undefined, 'law now': now }; const fits = {}; const nb = big.length, ns = small.length;
fits['Big again'] = fit(big); if (small.length) { fits['Big and small'] = fit([...big, ...small]); fits['Big and small, half and half'] = fit([...big, ...small], (r) => (small.includes(r) ? nb / ns : 1)); }
for (const [k, f] of Object.entries(fits)) { L[k] = f.f; console.log(k, f.n, 'steps'); }
for (const [s, R] of T) { console.log(`== ${s}: ${R.length} rides; the size 68 % of the misses stay under: roll °, roll's rate °/s, lean °, lean's rate °/s, turn °/s (with sign: the mean, + = the forecast is further into the lean)`);
  const all = Object.fromEntries(Object.entries(L).map(([k, f]) => [k, score(R, f)])); for (const d of Object.keys(DO)) for (const [k, o] of Object.entries(all)) { const E = o[d] ?? []; console.log(`   ${d.padEnd(36)} ${k.padEnd(30)} ${String(E.length).padStart(5)}  ${[0, 1, 2, 3, 4].map((i) => mid(E.map((e) => e[i])).toFixed(i === 0 || i === 2 ? 2 : 1)).join(' / ').padEnd(34)} mean ${[0, 1, 2, 3, 4].map((i) => (E.reduce((a, e) => a + e[i], 0) / Math.max(1, E.length)).toFixed(i === 0 || i === 2 ? 2 : 1)).join(' / ')}`); } }
if (save) writeFileSync(save, JSON.stringify(Object.fromEntries(Object.entries(fits).map(([k, f]) => [k, { law: f.w.slice(0, 26), slow: f.w.slice(26) }]))));
