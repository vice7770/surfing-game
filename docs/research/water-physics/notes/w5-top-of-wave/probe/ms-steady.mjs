// W5 attribution [C]: the steady periodic wave of the game's own equations (1D Madsen–Sørensen 1992 in flux form, B = 1/15,
// flat bed, as BoussinesqSolver.ts writes them: P_t + (P²/h)_x + g h η_x = (B + 1/3) d² P_xxt + B g d³ η_xxx), no
// breaking, Stokes' second definition (no net flux: P = c η). Travelling at c, once integrated:
//   [(B + 1/3) c² − B g d] d² η'' = K + c² η − c² η²/(d + η) − g (d η + η²/2)
// Shooting on (c, K, crest) for half a wavelength c T/2, height H and zero mean level. Prints the same measures as the
// stream-function reference (streamfn.mjs) for the same d, H, T.
const g = 9.81, B = 1 / 15;
const [d, H, T] = [Number(process.argv[2]), Number(process.argv[3]), Number(process.argv[4])];
const F = (eta, c, K) => (K + c * c * eta - (c * c * eta * eta) / (d + eta) - g * (d * eta + 0.5 * eta * eta)) / (((B + 1 / 3) * c * c - B * g * d) * d * d);
function shoot(c, K, crest, keep) {
  const h = 0.002;
  let x = 0, e = crest, s = 0, area = 0; const path = keep ? [[0, crest, 0]] : null;
  for (let i = 0; i < 2e6; i += 1) {
    const f1e = s, f1s = F(e, c, K);
    const f2e = s + 0.5 * h * f1s, f2s = F(e + 0.5 * h * f1e, c, K);
    const f3e = s + 0.5 * h * f2s, f3s = F(e + 0.5 * h * f2e, c, K);
    const f4e = s + h * f3s, f4s = F(e + h * f3e, c, K);
    const e2 = e + (h / 6) * (f1e + 2 * f2e + 2 * f3e + f4e);
    const s2 = s + (h / 6) * (f1s + 2 * f2s + 2 * f3s + f4s);
    area += 0.5 * (e + e2) * h;
    if (i > 10 && s2 >= 0) { // the trough: slope back to zero (linear interpolate)
      const frac = -s / (s2 - s);
      x += frac * h; e = e + frac * (e2 - e); area -= (1 - frac) * 0.5 * (e + e2) * h;
      if (path) path.push([x, e, 0]);
      return { half: x, trough: e, mean: area / x, path };
    }
    x += h; e = e2; s = s2;
    if (path && i % 5 === 0) path.push([x, e, s]);
    if (!Number.isFinite(e) || x > 400) return null;
  }
  return null;
}
function resid(v) {
  const r = shoot(v[0], v[1], v[2], false);
  if (!r) return null;
  return [r.half - (v[0] * T) / 2, v[2] - r.trough - H, r.mean];
}
// Start: crest at 0.8 H, c from the solitary estimate, K so that the crest curves down.
let v = [Math.sqrt(g * (d + 0.8 * H)), 0, 0.8 * H];
{ const c = v[0], e = v[2]; const N0 = c * c * e - (c * c * e * e) / (d + e) - g * (d * e + 0.5 * e * e); v[1] = -N0 - 0.5; }
for (let it = 0; it < 60; it += 1) {
  const r = resid(v);
  if (!r) { v[1] -= 0.3; continue; }
  const err = Math.hypot(r[0] / 10, r[1], r[2]);
  if (err < 1e-7) break;
  const J = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
  for (let q = 0; q < 3; q += 1) { const w = v.slice(); const hq = 1e-6 * Math.max(1, Math.abs(v[q])); w[q] += hq; const r2 = resid(w); for (let p = 0; p < 3; p += 1) J[p][q] = (r2[p] - r[p]) / hq; }
  // Solve J dv = -r (Cramer).
  const det = (m) => m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
  const D0 = det(J); const dv = [0, 0, 0];
  for (let q = 0; q < 3; q += 1) { const m = J.map((row) => row.slice()); for (let p = 0; p < 3; p += 1) m[p][q] = -r[p]; dv[q] = det(m) / D0; }
  let lam = 1; for (let t = 0; t < 20; t += 1) { const w = v.map((x, i) => x + lam * dv[i]); const r2 = resid(w); if (r2 && Math.hypot(r2[0] / 10, r2[1], r2[2]) < err) { v = w; break; } lam /= 2; }
}
const [c, K, crest] = v;
const out = shoot(c, K, crest, true);
const pts = out.path;
const slopeAt = (x) => { let j = pts.findIndex((p) => p[0] >= x); if (j < 0) j = pts.length - 1; return Math.atan(Math.abs(pts[j][2])) * 180 / Math.PI; };
const bins = [[0, 1], [1, 2], [2, 4], [4, 6], [6, 9], [9, 14]].map(([lo, hi]) => { const g2 = pts.filter((p) => p[0] >= lo && p[0] < hi); return g2.length ? (g2.reduce((t, p) => t + Math.atan(Math.abs(p[2])) * 180 / Math.PI, 0) / g2.length).toFixed(1) : '-'; });
let mx = 0, at = 0; for (const p of pts) { const a = Math.atan(Math.abs(p[2])) * 180 / Math.PI; if (a > mx) { mx = a; at = p[0]; } }
const R = 1 / Math.abs(F(crest, c, K));
console.log(`Madsen–Sørensen steady wave, d ${d} H ${H} T ${T}: L ${(2 * out.half).toFixed(1)} m, c ${c.toFixed(2)} m/s, crest ${crest.toFixed(2)} m over still (${(crest / H).toFixed(2)} H), crest radius ${R.toFixed(2)} m, residual mean ${out.mean.toExponential(1)}`);
console.log(`  slope at m ahead ${[0.25, 0.5, 1, 1.5, 2, 3, 4, 6].map((x) => `${x}:${slopeAt(x).toFixed(1)}`).join(' ')}; steepest ${mx.toFixed(1)}° at ${at.toFixed(2)} m`);
console.log(`  bins 0-1/1-2/2-4/4-6/6-9/9-14: ${bins.join(' / ')}`);
