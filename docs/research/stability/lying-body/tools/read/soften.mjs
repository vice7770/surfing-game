// soften.mjs <run ...>: what a giving body would do on the board's own recorded motion (one way: the board does not feel the difference). An estimate for the design, not the design.
import { load, DT, q, max } from './lib.mjs';
import { kinds, motion } from './smooth.mjs';
const N = 8; // substeps
const W = (f) => 2 * Math.PI * f;
// Hips on the deck: 8 Hz up and down, 3 Hz along and across (lying people on a hard bed: 7.3-10.4 Hz and 2.4-3.7 Hz). Waist and neck: the standing leg's own law, 2.6 Hz at a damping ratio of 0.35.
export const LAW = { up: [Number(process.env.UP ?? 8), 0.35], flat: [Number(process.env.FLAT ?? 3), 0.35], waist: [Number(process.env.WAIST ?? 2.6), Number(process.env.ZW ?? 0.35)] };
const rot = (o, v) => { const [x, y, z, w] = o, [a, b, c] = v; const tx = 2 * (y * c - z * b), ty = 2 * (z * a - x * c), tz = 2 * (x * b - y * a); return [a + w * tx + y * tz - z * ty, b + w * ty + z * tx - x * tz, c + w * tz + x * ty - y * tx]; };
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export function soft(s) {
  const n = s.n, P = ['pelvis', 'chest', 'head'];
  const at = (c, i) => ['x', 'y', 'z'].map((k) => s.c(`${c}.${k}`)[i]);
  const quat = (i) => ['x', 'y', 'z', 'w'].map((k) => s.c(`bq.${k}`)[i]);
  const st = P.map((p) => ({ x: at(p, 0), v: sub(at(p, 1), at(p, 0)).map((d) => d / DT) }));
  const out = Object.fromEntries(P.map((p) => [p, ['x', 'y', 'z'].map(() => new Float64Array(n))]));
  P.forEach((p, k) => out[p].forEach((c, j) => { c[0] = st[k].x[j]; }));
  // Smooth the targets between samples with a cubic through four of them.
  const cub = (a, b, c, d, t) => b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));
  const h = DT / N;
  for (let i = 0; i < n - 1; i += 1) {
    const f = [Math.max(0, i - 1), i, i + 1, Math.min(n - 1, i + 2)];
    const T = P.map((p) => f.map((j) => at(p, j))), Q = f.map(quat);
    const point = (k, t) => [0, 1, 2].map((a) => cub(T[k][0][a], T[k][1][a], T[k][2][a], T[k][3][a], t));
    for (let m = 1; m <= N; m += 1) {
      const t = m / N, o = [0, 1, 2, 3].map((a) => Q[1][a] + t * (Q[2][a] - Q[1][a])), l = Math.hypot(...o); o.forEach((_, a) => { o[a] /= l; });
      const up = rot(o, [0, 1, 0]);
      const now = P.map((_, k) => point(k, t)), before = P.map((_, k) => point(k, t - 1 / N));
      const vel = P.map((_, k) => sub(now[k], before[k]).map((d) => d / h));
      const go = (b, goal, gv, along, flat) => { // implicit in each of the two directions
        const e = sub(b.x, goal), r = sub(b.v, gv), eu = e[0] * up[0] + e[1] * up[1] + e[2] * up[2], ru = r[0] * up[0] + r[1] * up[1] + r[2] * up[2];
        for (let a = 0; a < 3; a += 1) {
          let acc = 0;
          for (const [[fr, z], pe, pr] of [[along, eu * up[a], ru * up[a]], [flat, e[a] - eu * up[a], r[a] - ru * up[a]]]) { const w = W(fr); acc -= (w * w * (pe + h * pr) + 2 * z * w * pr) / (1 + 2 * z * w * h + w * w * h * h); }
          b.v[a] += h * acc; b.x[a] += h * b.v[a];
        }
      };
      go(st[0], now[0], vel[0], LAW.up, LAW.flat);
      const slip = sub(st[0].x, now[0]), sv = sub(st[0].v, vel[0]);
      for (const k of [1, 2]) go(st[k], now[k].map((x, a) => x + slip[a]), vel[k].map((x, a) => x + sv[a]), LAW.waist, [12, 0.5]);
    }
    P.forEach((p, k) => out[p].forEach((c, j) => { c[i + 1] = st[k].x[j]; }));
  }
  const names = Object.fromEntries(P.flatMap((p) => ['x', 'y', 'z'].map((k, j) => [`${p}.${k}`, out[p][j]])));
  return { ...s, m: undefined, c: (name) => names[name] ?? s.c(name) };
}
if (process.argv[1].endsWith('soften.mjs')) {
  const kindsOf = ['lying still', 'cruise', 'sprint', 'turning, paddling', 'last strokes (1.5 s)', 'white water, paddling', 'white water, lying', 'standing, first second', 'standing, 1-5 s'];
  const pool = Object.fromEntries(kindsOf.map((k) => [k, {}]));
  for (const path of process.argv.slice(2)) for (const s of load(path).segs) {
    if (s.n < 120) continue;
    const prone = s.c('phase').findIndex((p, i) => p !== 0 || !s.c('att')[i]);
    const m = motion(s), g = motion(soft(s));
    for (let i = 60; i < s.n - 2; i += 1) {
      if (!s.c('att')[i + 1] || !s.c('att')[i + 2]) continue;
      for (const k of kinds(s, i)) {
        const p = pool[k]; if (!p) continue;
        if (!k.startsWith('standing') && prone >= 0 && i > prone - 3) continue;
        for (const b of ['pelvis', 'chest', 'head']) for (const w of ['dv', 'da', 'dy']) { (p[`${b}.${w}`] ??= []).push(m[b][w][i]); (p[`${b}.${w}.soft`] ??= []).push(g[b][w][i]); }
      }
    }
  }
  const f = (x, d = 2) => (Number.isFinite(x) ? x.toFixed(d) : '-');
  console.log('today > giving | chest step 99th, largest m/s | head step 99th, largest | chest acc change 95th m/s2 | head acc change 95th');
  for (const [k, p] of Object.entries(pool)) if (p['chest.dv']) console.log(`| ${k} | ${['chest', 'head'].map((b) => `${f(q(p[`${b}.dv`], 0.99))} > ${f(q(p[`${b}.dv.soft`], 0.99))}, ${f(max(p[`${b}.dv`]))} > ${f(max(p[`${b}.dv.soft`]))}`).join(' | ')} | ${['chest', 'head'].map((b) => `${f(q(p[`${b}.da`], 0.95), 1)} > ${f(q(p[`${b}.da.soft`], 0.95), 1)}`).join(' | ')} |`);
}
