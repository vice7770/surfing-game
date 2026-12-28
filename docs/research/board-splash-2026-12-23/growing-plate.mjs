/**
 * A flat plate at a small angle beta to still water, no gravity, two-dimensional, deep water. It goes into the water at V square to itself.
 * Its front is the spray root at x = W t; its back edge is at x = r W t (r: the back edge's speed along the surface over the root's). Behind the back edge lies the free surface it left,
 * which keeps the potential it was given (no pressure there). r -> 1: the wetted part stays as long as it is, the steady planing plate. r = 0: it grows as fast as the root runs.
 * A row of vortices, each a quarter behind its panel's front, the condition three quarters behind: the water leaves the back edge smoothly.
 * Told: k = W beta / V (1: the root is where plate and still water cross), f: the share of the push's work N V that goes into the jet, f / k^2: the jet's kilos over the steady plate's for the same N, V, beta.
 */
function lin(A, b) { const n = b.length; for (let i = 0; i < n; i += 1) { let p = i; for (let j = i + 1; j < n; j += 1) if (Math.abs(A[j][i]) > Math.abs(A[p][i])) p = j; [A[i], A[p]] = [A[p], A[i]]; [b[i], b[p]] = [b[p], b[i]]; for (let j = i + 1; j < n; j += 1) { const m = A[j][i] / A[i][i]; if (m === 0) continue; const a = A[j], c = A[i]; for (let k = i; k < n; k += 1) a[k] -= m * c[k]; b[j] -= m * b[i]; } } for (let i = n - 1; i >= 0; i -= 1) { let s = b[i]; for (let k = i + 1; k < n; k += 1) s -= A[i][k] * b[k]; b[i] = s / A[i][i]; } return b; }
export function solve(r, n = 500) {
  const e = Array.from({ length: n + 1 }, (_, i) => r + ((1 - r) * (1 - Math.cos((Math.PI * i) / n))) / 2), d = e.slice(1).map((x, i) => x - e[i]), s = d.map((w, i) => e[i + 1] - w / 4), c = d.map((w, i) => e[i + 1] - (3 * w) / 4);
  // v(x) = (1/pi) PV int u(s)/(x - s) ds, u the water's speed along the surface; on the plate v = -1. Left behind: u = a on 0..r.
  const A = c.map((x) => [...s.map((q) => 1 / (Math.PI * (x - q))), Math.log(x / (x - r)) / Math.PI]), b = new Array(n).fill(-1); A.push([...new Array(n).fill(1), r]); b.push(0);
  const g = lin(A.map((x) => Float64Array.from(x)), Float64Array.from(b)), a = g[n]; let F = a * r, I = 0; const F0 = F; for (let i = 0; i < n; i += 1) { I += (F + F + g[i]) / 2 * d[i]; F += g[i]; }
  const N = -(2 * I + r * F0), near = []; for (let i = Math.floor(n * 0.9); i < n * 0.97; i += 1) near.push(Math.abs(g[i] / d[i]) * Math.sqrt(1 - (e[i] + e[i + 1]) / 2)); const S = (() => { /* straight line through u sqrt(1-x) against 1-x, at the root */ let sx = 0, sy = 0, xx = 0, xy = 0, m = 0; for (let i = Math.floor(n * 0.85); i < n * 0.98; i += 1) { const x = 1 - (e[i] + e[i + 1]) / 2, y = Math.abs(g[i] / d[i]) * Math.sqrt(x); sx += x; sy += y; xx += x * x; xy += x * y; m += 1; } return (sy * xx - sx * xy) / (m * xx - sx * sx); })();
  // The water ahead has risen by the time the root comes: k = 1 + int g(q)/q^2 dq from the root on.
  let k = 1, q0 = 1, last; for (let j = 0; j <= 4000; j += 1) { const q = 1 + 1e-6 * 10 ** (10 * j / 4000); let v = r > 0 ? (a * Math.log(q / (q - r))) / Math.PI : 0; for (let i = 0; i < n; i += 1) v += g[i] / (Math.PI * (q - s[i])); const y = v / q / q; if (last !== undefined) k += ((last + y) / 2) * (q - q0); else k += 2 * y * (q - 1); last = y; q0 = q; }
  return { r, k, f: (Math.PI * S * S) / (2 * N), S, N };
}
if (process.argv[1].endsWith('growing-plate.mjs')) { console.log('   r      k      f     f/k2   (by hand at r=0, the back edge let go: k 4/3, f 1/2; at r=1: 1 and 1)'); for (const r of [0.02, 0.1, 0.25, 0.5, 0.75, 0.9, 0.97, 0.99]) { const x = solve(r); console.log(`${r.toFixed(2).padStart(5)} ${x.k.toFixed(3).padStart(7)} ${x.f.toFixed(3).padStart(6)} ${(x.f / x.k ** 2).toFixed(3).padStart(8)}`); } }
