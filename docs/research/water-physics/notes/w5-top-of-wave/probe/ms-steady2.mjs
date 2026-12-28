// W5 attribution [C]: the steady periodic wave of the game's own 1D equations (Madsen–Sørensen 1992 flux form, B = 1/15,
// flat bed, still-depth dispersion), Stokes' second definition. Travelling at c with P = c η and integrated once:
//   A η'' = N(η),  A = ((B + 1/3) c² − B g d) d²,  N = K + c² η − c² η²/(d + η) − g (d η + η²/2)
// First integral: (A/2) η'² = V(η) − V(a), V = ∫N dη. Crest a, trough b = a − H; V(a) = V(b) fixes K. The half wavelength and
// the zero-mean condition give c and a (Newton on two unknowns). Quadrature in φ with η = b + H (1 − cos φ)/2.
const g = 9.81, B = 1 / 15;
const [d, H, T] = process.argv.slice(2, 5).map(Number);
const W = (e, c) => c * c * e * e / 2 - c * c * (e * e / 2 - d * e + d * d * Math.log(d + e)) - g * (d * e * e / 2 + e * e * e / 6);
const M = 4000;
function orbit(c, a) {
  const b = a - H, A = ((B + 1 / 3) * c * c - B * g * d) * d * d;
  const K = -(W(a, c) - W(b, c)) / H;
  const V = (e) => K * e + W(e, c);
  const Va = V(a);
  let half = 0, area = 0, ok = true;
  const xs = [], es = [];
  // x measured from the crest: integrate from φ = π (crest) down to φ = 0 (trough).
  let x = 0;
  for (let i = 0; i < M; i += 1) {
    const p = Math.PI * (1 - (i + 0.5) / M), dp = Math.PI / M;
    const e = b + H * (1 - Math.cos(p)) / 2;
    const q = (2 / A) * (V(e) - Va);
    if (!(q > 0)) { ok = false; break; }
    const dx = (H / 2) * Math.sin(p) / Math.sqrt(q) * dp;
    x += dx; area += e * dx; xs.push(x - dx / 2); es.push(e);
  }
  half = x;
  return { ok, half, mean: area / half, A, K, xs, es, b };
}
function res(v) { const o = orbit(v[0], v[1]); return o.ok ? [o.half - v[0] * T / 2, o.mean, o] : null; }
// For a given c, the crest a with half wavelength c T / 2 (L/2 falls as a rises above the solitary boundary): bisection.
function crestFor(c) {
  let lo = 0.3 * H, hi = H;
  if (!orbit(c, hi).ok) return null;
  for (let i = 0; i < 80; i += 1) { const m = (lo + hi) / 2; const o = orbit(c, m); if (!o.ok || o.half > c * T / 2) lo = m; else hi = m; }
  return hi;
}
const meanFor = (c) => { const a = crestFor(c); return a == null ? null : [orbit(c, a).mean, a]; };
// Secant/bisection on c for zero mean.
let cLo = Math.sqrt(g * d), mLo = meanFor(cLo), cHi = cLo, mHi = mLo;
for (let i = 0; i < 400; i += 1) { const cn = cHi * 1.005; const mn = meanFor(cn); if (!mn) break; cHi = cn; mHi = mn; if (mn[0] > 0) break; if (mn[0] <= 0) { cLo = cn; mLo = mn; } }
if (mHi && mHi[0] > 0) for (let i = 0; i < 60; i += 1) { const cm = (cLo + cHi) / 2; const mm = meanFor(cm); if (!mm) { cHi = cm; continue; } if (mm[0] <= 0) { cLo = cm; mLo = mm; } else { cHi = cm; mHi = mm; } }
console.error(`bracket c ${cLo.toFixed(4)}..${cHi.toFixed(4)} mean ${mLo && mLo[0].toExponential(2)} / ${mHi && mHi[0].toExponential(2)}`);
let v = [cLo, mLo[1]];
const r = res(v);
const [c, a] = v, o = r[2];
const slope = (i) => { const j = Math.min(o.xs.length - 2, Math.max(1, i)); return Math.atan(Math.abs((o.es[j + 1] - o.es[j - 1]) / (o.xs[j + 1] - o.xs[j - 1]))) * 180 / Math.PI; };
const at = (x) => { const i = o.xs.findIndex((p) => p >= x); return i < 0 ? NaN : slope(i); };
let mx = 0, mxAt = 0; for (let i = 1; i < o.xs.length - 1; i += 1) { const s = slope(i); if (s > mx) { mx = s; mxAt = o.xs[i]; } }
const bins = [[0, 1], [1, 2], [2, 4], [4, 6], [6, 9], [9, 14]].map(([lo, hi]) => { let t = 0, n = 0; for (let x = lo + 0.05; x < hi; x += 0.1) { const s = at(x); if (Number.isFinite(s)) { t += s; n += 1; } } return (t / n).toFixed(1); });
const R = o.A / Math.abs(o.K + c * c * a - c * c * a * a / (d + a) - g * (d * a + a * a / 2));
console.log(`Game equations (MS B=1/15) steady wave, d ${d} H ${H} T ${T}: residual half ${r[0].toExponential(1)} m, mean ${r[1].toExponential(1)} m; L ${(2 * o.half).toFixed(1)} m, c ${c.toFixed(2)} m/s, crest ${a.toFixed(2)} m over still (${(a / H).toFixed(2)} H), crest radius ${R.toFixed(2)} m`);
console.log(`  slope at m ahead ${[0.25, 0.5, 1, 1.5, 2, 3, 4, 6].map((x) => `${x}:${at(x).toFixed(1)}`).join(' ')}; steepest ${mx.toFixed(1)}° at ${mxAt.toFixed(2)} m`);
console.log(`  bins 0-1/1-2/2-4/4-6/6-9/9-14: ${bins.join(' / ')}`);
