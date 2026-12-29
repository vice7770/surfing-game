// The proposed law, in plain JavaScript: exact linear water waves on a repeating, world-fixed grid.
export const G = 9.81, RHO = 1025;
// Radix-2^2 style in-place complex FFT (Stockham radix 4 with one radix 2 for odd powers), columns done as a batch.
export function makeFFT(n) {
  const stages = []; let m = n; const list = [];
  while (m % 4 === 0) { list.push(4); m /= 4; } if (m === 2) list.push(2); if (m !== 1 && m !== 2) throw 0;
  let span = 1; for (const r of list) { const q = n / (span * r); const w = new Float64Array(span * 6); for (let k = 0; k < span; k++) for (let j = 1; j < r; j++) { const a = -2 * Math.PI * j * k / (span * r); w[k * 6 + (j - 1) * 2] = Math.cos(a); w[k * 6 + (j - 1) * 2 + 1] = Math.sin(a); } stages.push({ r, span, q, w }); span *= r; }
  return { n, stages };
}
/** Forward (sign -1) or inverse (sign +1, unscaled) over `howmany` transforms: element e of transform t at e*stride + t*dist. */
export function batch(fft, re, im, tr, ti, sign) { // transforms along the FIRST index, over all of the second (rows contiguous): re[e*n + t]
  const { n, stages } = fft; let ar = re, ai = im, br = tr, bi = ti;
  for (const { r, span, q, w } of stages) {
    if (r === 4) for (let j = 0; j < q; j++) for (let k = 0; k < span; k++) {
      const w1r = w[k * 6], w1i = -sign * w[k * 6 + 1], w2r = w[k * 6 + 2], w2i = -sign * w[k * 6 + 3], w3r = w[k * 6 + 4], w3i = -sign * w[k * 6 + 5];
      const i0 = (j * span + k) * n, i1 = i0 + q * span * n, i2 = i1 + q * span * n, i3 = i2 + q * span * n;
      const o0 = (j * span * 4 + k) * n, o1 = o0 + span * n, o2 = o1 + span * n, o3 = o2 + span * n;
      for (let t = 0; t < n; t++) {
        const x0r = ar[i0 + t], x0i = ai[i0 + t];
        let a = ar[i1 + t], b = ai[i1 + t]; const x1r = a * w1r - b * w1i, x1i = a * w1i + b * w1r;
        a = ar[i2 + t]; b = ai[i2 + t]; const x2r = a * w2r - b * w2i, x2i = a * w2i + b * w2r;
        a = ar[i3 + t]; b = ai[i3 + t]; const x3r = a * w3r - b * w3i, x3i = a * w3i + b * w3r;
        const s0r = x0r + x2r, s0i = x0i + x2i, d0r = x0r - x2r, d0i = x0i - x2i, s1r = x1r + x3r, s1i = x1i + x3i, d1r = -sign * (x1i - x3i), d1i = sign * (x1r - x3r);
        br[o0 + t] = s0r + s1r; bi[o0 + t] = s0i + s1i; br[o1 + t] = d0r + d1r; bi[o1 + t] = d0i + d1i;
        br[o2 + t] = s0r - s1r; bi[o2 + t] = s0i - s1i; br[o3 + t] = d0r - d1r; bi[o3 + t] = d0i - d1i;
      }
    } else for (let j = 0; j < q; j++) for (let k = 0; k < span; k++) {
      const wr = w[k * 6], wi = -sign * w[k * 6 + 1]; const i0 = (j * span + k) * n, i1 = i0 + q * span * n, o0 = (j * span * 2 + k) * n, o1 = o0 + span * n;
      for (let t = 0; t < n; t++) { const a = ar[i1 + t], b = ai[i1 + t], xr = a * wr - b * wi, xi = a * wi + b * wr; br[o0 + t] = ar[i0 + t] + xr; bi[o0 + t] = ai[i0 + t] + xi; br[o1 + t] = ar[i0 + t] - xr; bi[o1 + t] = ai[i0 + t] - xi; }
    }
    let s = ar; ar = br; br = s; s = ai; ai = bi; bi = s;
  }
  return [ar, ai, br, bi];
}
export function transpose(n, a, b) { const B = 8; for (let i = 0; i < n; i += B) for (let j = 0; j < n; j += B) for (let y = i; y < i + B; y++) for (let x = j; x < j + B; x++) b[x * n + y] = a[y * n + x]; }
/** 2D: result left in [re, im] of the return; one transpose only, so the spectrum is stored transposed. */
export class Field {
  constructor(n = 128, cell = 0.08, depth = 3, F = Float64Array) {
    this.n = n; this.cell = cell; this.fft = makeFFT(n); const N = n * n; this.a = new F(N); this.b = new F(N); this.c = new F(N); this.d = new F(N);
    this.eta = new F(N); this.phi = new F(N); this.setDepth(depth); this.om = null; this.dt = -1;
  }
  setDepth(h) { this.depth = h; const { n, cell } = this; const L = n * cell; this.k = new Float64Array(n * n); this.w = new Float64Array(n * n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const kx = (x < n / 2 ? x : x - n) * 2 * Math.PI / L, ky = (y < n / 2 ? y : y - n) * 2 * Math.PI / L, k = Math.hypot(kx, ky); this.k[y * n + x] = k; this.w[y * n + x] = Math.sqrt(G * k * Math.tanh(k * h)); } this.dt = -1; }
  /** Exact step: eta + i*phi/s packed; every wave number turned by its own omega*dt. `damp(k)`: rate, 1/s. */
  step(dt, damp) {
    const { n, fft, w, k } = this, N = n * n; let { a, b, c, d } = this;
    if (dt !== this.dt) { this.dt = dt; this.C = new Float64Array(N); this.S1 = new Float64Array(N); this.S2 = new Float64Array(N); for (let i = 0; i < N; i++) { const o = w[i], e = (damp ? Math.exp(-damp(k[i]) * dt) : 1) / N; this.C[i] = Math.cos(o * dt) * e; this.S1[i] = o > 0 ? (o / G) * Math.sin(o * dt) * e : 0; this.S2[i] = o > 0 ? -(G / o) * Math.sin(o * dt) * e : 0; } }
    const { C, S1, S2 } = this;
    a.set(this.eta); b.set(this.phi);
    [a, b, c, d] = batch(fft, a, b, c, d, -1); transpose(n, a, c); transpose(n, b, d); [a, b, c, d] = [c, d, a, b];
    [a, b, c, d] = batch(fft, a, b, c, d, -1);
    // eta and phi are real: E = (Z(k) + conj Z(-k))/2, P = (Z(k) - conj Z(-k))/(2i). C, S1, S2 are even in k, so the turn acts on Z directly:
    // eta' = C eta + S1 phi ; phi' = C phi + S2 eta  =>  Z' = C Z + S1 P + i S2 E.
    for (let y = 0; y < n; y++) { const my = ((n - y) & (n - 1)) * n; for (let x = 0; x < n; x++) { const i = y * n + x, j = my + ((n - x) & (n - 1)); if (j < i) continue;
      const zr = a[i], zi = b[i], yr = a[j], yi = b[j]; const er = (zr + yr) / 2, ei = (zi - yi) / 2, pr = (zi + yi) / 2, pi = (yr - zr) / 2; const cc = C[i], s1 = S1[i], s2 = S2[i];
      const Er = cc * er + s1 * pr, Ei = cc * ei + s1 * pi, Pr = cc * pr + s2 * er, Pi = cc * pi + s2 * ei; a[i] = Er - Pi; b[i] = Ei + Pr; a[j] = Er + Pi; b[j] = Pr - Ei; } }
    [a, b, c, d] = batch(fft, a, b, c, d, 1); transpose(n, a, c); transpose(n, b, d); [a, b, c, d] = [c, d, a, b];
    [a, b, c, d] = batch(fft, a, b, c, d, 1);
    this.eta.set(a); this.phi.set(b); this.a = a; this.b = b; this.c = c; this.d = d;
  }
}
