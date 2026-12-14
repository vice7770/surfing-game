// W5 phase B (the builder's copy of the advisor's probe/streamfn.mjs; one addition at the end: a JSON line with the
// normalized front profile F(s) = (eta(s) - trough) / (crest - trough), s = 0..24 m every 0.25 m, for the table).
// W5 reference [C]: the fully nonlinear steady wave (Rienecker & Fenton 1981 / Fenton 1988 stream-function method) at a
// given still depth d, height H and period T, Stokes' second definition (no net mass flux, a closed surf zone). Newton on
// the 2N+5 unknowns (k, U, Q, R, eta_0..N, B_1..N) with a finite-difference Jacobian, continued in height. Prints the
// front-face slope by metres ahead of the crest, in the bench's bins, and its crest radius of curvature.
const g = 9.81;
const [d, Hgoal, T, N] = [Number(process.argv[2]), Number(process.argv[3]), Number(process.argv[4]), Number(process.argv[5] ?? 64)];
const steps = Number(process.argv[6] ?? 24);
function ratioS(j, k, y) { // sinh(jky)/cosh(jkd), stable
  const a = j * k * y, b = j * k * d;
  return Math.exp(a - b) * (1 - Math.exp(-2 * a)) / (1 + Math.exp(-2 * b));
}
function ratioC(j, k, y) { // cosh(jky)/cosh(jkd)
  const a = j * k * y, b = j * k * d;
  return Math.exp(a - b) * (1 + Math.exp(-2 * a)) / (1 + Math.exp(-2 * b));
}
// z = [k, U, Q, R, eta0..etaN, B1..BN]
function residual(z, H, out) {
  const k = z[0], U = z[1], Q = z[2], R = z[3];
  const eta = (m) => z[4 + m];
  const B = (j) => z[4 + N + j]; // j = 1..N
  let e = 0;
  for (let m = 0; m <= N; m += 1) {
    const x = (m * Math.PI) / (N * k);
    const y = eta(m);
    let psi = -U * y, u = -U, v = 0;
    for (let j = 1; j <= N; j += 1) {
      const c = Math.cos(j * k * x), s = Math.sin(j * k * x);
      const S = ratioS(j, k, y), C = ratioC(j, k, y);
      psi += B(j) * S * c;
      u += j * k * B(j) * C * c;
      v += j * k * B(j) * S * s;
    }
    out[e++] = psi + Q;
    out[e++] = 0.5 * (u * u + v * v) + g * y - R;
  }
  let mean = 0.5 * (eta(0) + eta(N));
  for (let m = 1; m < N; m += 1) mean += eta(m);
  out[e++] = mean / N - d;
  out[e++] = eta(0) - eta(N) - H;
  out[e++] = (2 * Math.PI) / (k * T) - Q / d;
  return out;
}
function solveLinear(A, b, n) {
  for (let c = 0; c < n; c += 1) {
    let p = c; for (let r = c + 1; r < n; r += 1) if (Math.abs(A[r * n + c]) > Math.abs(A[p * n + c])) p = r;
    if (p !== c) { for (let q = 0; q < n; q += 1) { const t = A[c * n + q]; A[c * n + q] = A[p * n + q]; A[p * n + q] = t; } const t = b[c]; b[c] = b[p]; b[p] = t; }
    const piv = A[c * n + c];
    for (let r = c + 1; r < n; r += 1) { const f = A[r * n + c] / piv; if (f === 0) continue; for (let q = c; q < n; q += 1) A[r * n + q] -= f * A[c * n + q]; b[r] -= f * b[c]; }
  }
  for (let r = n - 1; r >= 0; r -= 1) { let s = b[r]; for (let q = r + 1; q < n; q += 1) s -= A[r * n + q] * b[q]; b[r] = s / A[r * n + r]; }
  return b;
}
const n = 2 * N + 5;
// Linear start at a small height.
const omega = (2 * Math.PI) / T;
let k = omega / Math.sqrt(g * d); for (let i = 0; i < 100; i += 1) k = omega * omega / (g * Math.tanh(k * d));
const c0 = omega / k;
let z = new Float64Array(n);
const H0 = Hgoal / steps;
z[0] = k; z[1] = c0; z[2] = c0 * d; z[3] = 0.5 * c0 * c0 + g * d;
for (let m = 0; m <= N; m += 1) z[4 + m] = d + (H0 / 2) * Math.cos((m * Math.PI) / N);
z[4 + N + 1] = (c0 * H0) / (2 * Math.tanh(k * d));
const F = new Float64Array(n), F2 = new Float64Array(n);
let ok = true;
for (let st = 1; st <= steps; st += 1) {
  const H = (Hgoal * st) / steps;
  if (st > 1) { // extrapolate eta and B from the last height
    for (let m = 0; m <= N; m += 1) z[4 + m] = d + (z[4 + m] - d) * st / (st - 1);
    for (let j = 1; j <= N; j += 1) z[4 + N + j] *= st / (st - 1);
  }
  let err = Infinity;
  for (let it = 0; it < 40; it += 1) {
    residual(z, H, F);
    err = Math.sqrt(F.reduce((t, v) => t + v * v, 0));
    if (err < 1e-7) break;
    const A = new Float64Array(n * n);
    for (let q = 0; q < n; q += 1) {
      const h = 1e-7 * Math.max(1, Math.abs(z[q]));
      const keep = z[q]; z[q] = keep + h; residual(z, H, F2); z[q] = keep;
      for (let r = 0; r < n; r += 1) A[r * n + q] = (F2[r] - F[r]) / h;
    }
    const rhs = Float64Array.from(F, (v) => -v);
    const dz = solveLinear(A, rhs, n);
    let lam = 1; for (let q = 0; q < n; q += 1) z[q] += lam * dz[q];
  }
  if (!(err < 1e-4)) { console.log(`no convergence at H ${H.toFixed(3)} (residual ${err.toExponential(2)})`); ok = false; break; }
}
const kk = z[0], L = 2 * Math.PI / kk;
// Surface from its cosine series through the collocation heights.
const etaM = Array.from({ length: N + 1 }, (_, m) => z[4 + m]);
const E = new Float64Array(N + 1);
for (let j = 0; j <= N; j += 1) {
  let s = 0; for (let m = 0; m <= N; m += 1) { const w = m === 0 || m === N ? 0.5 : 1; s += w * etaM[m] * Math.cos((j * m * Math.PI) / N); }
  E[j] = (2 * s) / N;
}
const surf = (x) => { let s = 0; for (let j = 0; j <= N; j += 1) s += (j === 0 || j === N ? 0.5 : 1) * E[j] * Math.cos(j * kk * x); return s; };
const slope = (x) => { let s = 0; for (let j = 1; j <= N; j += 1) s -= (j === N ? 0.5 : 1) * E[j] * j * kk * Math.sin(j * kk * x); return s; };
const crestEta = etaM[0] - d;
const deg = (v) => (Math.atan(Math.abs(v)) * 180) / Math.PI;
const bins = [[0, 1], [1, 2], [2, 4], [4, 6], [6, 9], [9, 14]];
const bin = bins.map(([lo, hi]) => { let s = 0, c = 0; for (let x = lo + 0.025; x < hi; x += 0.05) { s += deg(slope(x)); c += 1; } return (s / c).toFixed(1); });
let mx = 0, at = 0; for (let x = 0; x < L / 2; x += 0.02) { const a = deg(slope(x)); if (a > mx) { mx = a; at = x; } }
const h2 = 0.01; const curv = (surf(h2) - 2 * surf(0) + surf(-h2)) / (h2 * h2);
const pts = [0.25, 0.5, 1, 1.5, 2, 3, 4, 6].map((x) => `${x}:${deg(slope(x)).toFixed(1)}`).join(' ');
const ff = [1, 2, 4, 6, 9].map((x) => `${x}:${((surf(x) - (etaM[N])) / (etaM[0] - etaM[N])).toFixed(2)}`).join(' ');
console.log(`${ok ? '' : 'PARTIAL '}d ${d} H ${Hgoal} T ${T} N ${N}: H/d ${(Hgoal / d).toFixed(2)}, L ${L.toFixed(1)} m, c ${(L / T).toFixed(2)} m/s, crest ${crestEta.toFixed(2)} m over still (${(crestEta / Hgoal).toFixed(2)} H), crest radius ${(1 / Math.abs(curv)).toFixed(2)} m`);
console.log(`  slope at m ahead ${pts}; steepest ${mx.toFixed(1)}° at ${at.toFixed(2)} m`);
console.log(`  bins 0-1/1-2/2-4/4-6/6-9/9-14: ${bin.join(' / ')}; face fraction ${ff}`);

// Phase B: the table's row. F(s) from the crest (s = 0) to 24 m ahead, every 0.25 m; the trough is at half a wavelength.
{
  const trough = surf(L / 2), crestS = surf(0);
  const F = [];
  for (let k = 0; k <= 96; k += 1) F.push(Math.round(((surf(k * 0.25) - trough) / (crestS - trough)) * 1e5) / 1e5);
  const chord = (a, b) => (Math.atan(Math.abs(surf(a) - surf(b)) / (b - a)) * 180) / Math.PI;
  console.log('JSON ' + JSON.stringify({ ok, d, H: Hgoal, T, N, hd: Hgoal / d, L, c: L / T, crestOverStill: crestEta, crestOverH: crestEta / Hgoal,
    radius: 1 / Math.abs(curv), steepest: mx, steepestAt: at, chords: [chord(0, 1), chord(1, 2), chord(2, 4), chord(4, 6), chord(0, 2)], F }));
}
