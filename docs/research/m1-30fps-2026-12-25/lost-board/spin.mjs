// A free board's tumbling, three ways, against a reference (body frame, RK4, 200 parts a substep): the game's (twist at the start), A: twist at the middle, lie by the new spin; B: twist and lie by the mean spin.
const I0 = [[0.426, 0, 0], [0, 0.449, -0.009], [0, -0.009, 0.026]], h = 1 / 240;
const mul = (m, v) => m.map((r) => r[0] * v[0] + r[1] * v[1] + r[2] * v[2]), T = (m) => m[0].map((_, j) => m.map((r) => r[j])), mm = (a, b) => a.map((r) => T(b).map((c) => r[0] * c[0] + r[1] * c[1] + r[2] * c[2]));
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], add = (a, b, s = 1) => a.map((v, i) => v + s * b[i]), len = (a) => Math.sqrt(dot(a, a));
const inv = (m) => { const [a, b, c] = m, d = dot(a, cross(b, c)); return T([cross(b, c), cross(c, a), cross(a, b)].map((r) => r.map((v) => v / d))); };
const I0i = inv(I0), qmul = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
const rot = ([x, y, z, w]) => [[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)], [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)], [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]];
const qadd = (q, w, dt) => { const p = qmul([w[0] * dt / 2, w[1] * dt / 2, w[2] * dt / 2, 0], q), n = q.map((v, i) => v + p[i]), l = Math.hypot(...n); return n.map((v) => v / l); };
const free = (I, Ii, w, rounds) => { const twist = (m) => mul(Ii, cross(m, mul(I, m))).map((v) => -h * v); let d = [0, 0, 0]; for (let n = 0; n < rounds; n += 1) d = twist(add(w, d, 0.5)); const e = dot(w, mul(I, w)), next = add(w, d), s = Math.sqrt(e / dot(next, mul(I, next))); return next.map((v) => v * s); };
const ways = {
  now: (q, w) => { const R = rot(q), I = mm(mm(R, I0), T(R)), Ii = mm(mm(R, I0i), T(R)), next = add(w, mul(Ii, cross(w, mul(I, w))), -h); return [qadd(q, next, h), next]; },
  A: (q, w) => { const R = rot(q), I = mm(mm(R, I0), T(R)), Ii = mm(mm(R, I0i), T(R)), next = free(I, Ii, w, 6); return [qadd(q, next, h), next]; },
  B: (q, w) => { const R = rot(q), I = mm(mm(R, I0), T(R)), Ii = mm(mm(R, I0i), T(R)), next = free(I, Ii, w, 6), mean = add(w, next).map((v) => v / 2), q2 = qadd(q, mean, h), R2 = rot(q2); return [q2, mul(R2, mul(T(R), next))]; },
};
const reference = (q, w, seconds) => { // body frame spin, small steps
  let W = mul(T(rot(q)), w), Q = q; const n = Math.round(seconds / h) * 40, dt = seconds / n, d = (v) => mul(I0i, cross(v, mul(I0, v))).map((x) => -x);
  for (let k = 0; k < n; k += 1) { const a = d(W), b = d(add(W, a, dt / 2)), c = d(add(W, b, dt / 2)), e = d(add(W, c, dt)), mid = add(W, a, dt / 2), next = W.map((v, i) => v + dt * (a[i] + 2 * b[i] + 2 * c[i] + e[i]) / 6); Q = qadd(Q, mul(rot(Q), mid), dt); W = next; }
  return [Q, mul(rot(Q), W)];
};
const L = (q, w) => { const R = rot(q); return mul(mm(mm(R, I0), T(R)), w); }, angle = (a, b) => (180 / Math.PI) * Math.acos(Math.max(-1, Math.min(1, dot(a, b) / len(a) / len(b))));
const lie = (a, b) => (360 / Math.PI) * Math.acos(Math.min(1, Math.abs(a.reduce((s, v, i) => s + v * b[i], 0))));
for (const w0 of [[6, 2, 6], [10, 5, 10], [20, 5, 20], [30, 10, 30], [60, 20, 60]]) for (const seconds of [0.5, 1.5]) {
  const q0 = [0, 0, 0, 1], [qr, wr] = reference(q0, w0, seconds), e0 = dot(w0, L(q0, w0)), said = [];
  for (const [name, way] of Object.entries(ways)) { let q = q0, w = w0; for (let k = 0; k < Math.round(seconds / h); k += 1) [q, w] = way(q, w); said.push(`${name}: energy x ${(dot(w, L(q, w)) / e0).toPrecision(4)}, momentum's way off by ${angle(L(q, w), L(q0, w0)).toFixed(1)} deg, its size x ${(len(L(q, w)) / len(L(q0, w0))).toPrecision(4)}, the board's lie off by ${lie(q, qr).toFixed(0)} deg`); }
  console.log(`spin ${len(w0).toFixed(0)} rad/s after ${seconds} s (reference: energy x ${(dot(wr, L(qr, wr)) / e0).toFixed(4)}, way ${angle(L(qr, wr), L(q0, w0)).toFixed(2)} deg)\n   ${said.join('\n   ')}`);
}
// How much the sixth round moves the end of a substep at 44 rad/s.
{ let worst = 0; const Ii = I0i; for (let k = 0; k < 20000; k += 1) { const d0 = [Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5], w = d0.map((v) => (44 * v) / len(d0)); const twist = (m) => mul(Ii, cross(m, mul(I0, m))).map((v) => -h * v); let d = [0, 0, 0], was = d; for (let n = 0; n < 6; n += 1) { was = d; d = twist(add(w, d, 0.5)); } worst = Math.max(worst, len(add(d, was, -1)) / 44); } console.log(`the sixth round moves the spin by at most ${worst.toExponential(1)} of itself at 44 rad/s`); }
