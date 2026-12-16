/** The whole loop on the ride's own one-tick answer: the board and the body as measured (`linear.ts`), the senses 0.1 s late, the balance's own forecast over that time and its gains.
 * For each design, how the loop swings: its growth, and the least damped swing between 1.3 and 5 a second.
 * usage: node loop.mjs <arms.json> <arm,arm,...> <rows.jsonl ...>   env V=8,13 ROLL=8,16,24,45 */
import { readFileSync } from 'node:fs';
import { scheduledDesign, DEFAULT_WEIGHTS, dlqr } from '../../../../../src/physics/predictiveBalance';
import { lawAt, slope, smoothed, turnAt } from '../curved';
import { foretell } from '../foretell';
type M = number[][];
const STEP = 1 / 60, D = 180 / Math.PI, R = [1, 3, 4, 5], N = 6;
const zeros = (a: number, b: number): M => Array.from({ length: a }, () => new Array<number>(b).fill(0));
const mul = (a: M, b: M): M => a.map((r) => { const o = new Array<number>(b[0].length).fill(0); for (let l = 0; l < b.length; l += 1) { const s = r[l]; if (s !== 0) for (let j = 0; j < o.length; j += 1) o[j] += s * b[l][j]; } return o; });
const eye = (n: number): M => Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_x, j) => (i === j ? 1 : 0)));
/** Eigenvalues of a real matrix (Hessenberg form, then the shifted QR rule). */
export function eig(m: M): [number, number][] {
  const a = m.map((r) => r.slice()), n = a.length, out: [number, number][] = [];
  for (let k = 1; k < n - 1; k += 1) {
    let x = 0, p = k; for (let j = k; j < n; j += 1) if (Math.abs(a[j][k - 1]) > Math.abs(x)) { x = a[j][k - 1]; p = j; }
    if (p !== k) { for (let j = k - 1; j < n; j += 1) [a[p][j], a[k][j]] = [a[k][j], a[p][j]]; for (let j = 0; j < n; j += 1) [a[j][p], a[j][k]] = [a[j][k], a[j][p]]; }
    if (x !== 0) for (let i = k + 1; i < n; i += 1) { let y = a[i][k - 1]; if (y !== 0) { y /= x; a[i][k - 1] = y; for (let j = k; j < n; j += 1) a[i][j] -= y * a[k][j]; for (let j = 0; j < n; j += 1) a[j][k] += y * a[j][i]; } }
  }
  for (let i = 2; i < n; i += 1) for (let j = 0; j < i - 1; j += 1) a[i][j] = 0;
  let norm = 0; for (let i = 0; i < n; i += 1) for (let j = Math.max(i - 1, 0); j < n; j += 1) norm += Math.abs(a[i][j]);
  let nn = n - 1, t = 0;
  while (nn >= 0) {
    let its = 0, l = 0;
    do {
      for (l = nn; l >= 1; l -= 1) { let s = Math.abs(a[l - 1][l - 1]) + Math.abs(a[l][l]); if (s === 0) s = norm; if (Math.abs(a[l][l - 1]) + s === s) { a[l][l - 1] = 0; break; } }
      if (l < 0) l = 0;
      let x = a[nn][nn];
      if (l === nn) { out.push([x + t, 0]); nn -= 1; }
      else {
        let y = a[nn - 1][nn - 1], w = a[nn][nn - 1] * a[nn - 1][nn];
        if (l === nn - 1) {
          const p = 0.5 * (y - x), q = p * p + w; let z = Math.sqrt(Math.abs(q)); x += t;
          if (q >= 0) { z = p + (p >= 0 ? z : -z); out.push([x + z, 0], [z !== 0 ? x - w / z : x + z, 0]); } else out.push([x + p, z], [x + p, -z]);
          nn -= 2;
        } else {
          if (its === 300) throw new Error('eig: no end');
          if (its > 0 && its % 10 === 0) { t += x; for (let i = 0; i <= nn; i += 1) a[i][i] -= x; const s = Math.abs(a[nn][nn - 1]) + Math.abs(a[nn - 1][nn - 2]); y = x = 0.75 * s; w = -0.4375 * s * s; }
          its += 1;
          let m2 = 0, p = 0, q = 0, r = 0, z = 0;
          for (m2 = nn - 2; m2 >= l; m2 -= 1) {
            z = a[m2][m2]; r = x - z; let s = y - z;
            p = (r * s - w) / a[m2 + 1][m2] + a[m2][m2 + 1]; q = a[m2 + 1][m2 + 1] - z - r - s; r = a[m2 + 2][m2 + 1];
            s = Math.abs(p) + Math.abs(q) + Math.abs(r); p /= s; q /= s; r /= s;
            if (m2 === l) break;
            const u = Math.abs(a[m2][m2 - 1]) * (Math.abs(q) + Math.abs(r)), v = Math.abs(p) * (Math.abs(a[m2 - 1][m2 - 1]) + Math.abs(z) + Math.abs(a[m2 + 1][m2 + 1]));
            if (u + v === v) break;
          }
          for (let i = m2 + 2; i <= nn; i += 1) { a[i][i - 2] = 0; if (i !== m2 + 2) a[i][i - 3] = 0; }
          for (let k = m2; k <= nn - 1; k += 1) {
            if (k !== m2) { p = a[k][k - 1]; q = a[k + 1][k - 1]; r = 0; if (k !== nn - 1) r = a[k + 2][k - 1]; x = Math.abs(p) + Math.abs(q) + Math.abs(r); if (x !== 0) { p /= x; q /= x; r /= x; } }
            const g = Math.sqrt(p * p + q * q + r * r), s = p >= 0 ? g : -g;
            if (s !== 0) {
              if (k === m2) { if (l !== m2) a[k][k - 1] = -a[k][k - 1]; } else a[k][k - 1] = -s * x;
              p += s; x = p / s; y = q / s; z = r / s; q /= p; r /= p;
              for (let j = k; j <= nn; j += 1) { p = a[k][j] + q * a[k + 1][j]; if (k !== nn - 1) { p += r * a[k + 2][j]; a[k + 2][j] -= p * z; } a[k + 1][j] -= p * y; a[k][j] -= p * x; }
              const top = nn < k + 3 ? nn : k + 3;
              for (let i = l; i <= top; i += 1) { p = x * a[i][k] + y * a[i][k + 1]; if (k !== nn - 1) { p += z * a[i][k + 2]; a[i][k + 2] -= p * r; } a[i][k + 1] -= p * q; a[i][k] -= p; }
            }
          }
        }
      }
    } while (l < nn - 1 && nn >= 0);
  }
  return out;
}
export interface Plant { a: M; b: M }
/** How the forecast of the present depends on the ten of 0.1 s ago (`x`) and on the six commands since (`u`, oldest first). */
export interface Fore { x: M; u: M[] }
export const runOn = (phi: M, gamma: M): Fore => { const p = [eye(10)]; for (let i = 0; i < N; i += 1) p.push(mul(phi, p[i])); return { x: p[N], u: Array.from({ length: N }, (_, j) => mul(p[N - 1 - j], gamma)) }; };
/** The loop over one tick. `filter`: the balance's own estimate of the moment its senses were read (phi, gamma, l, c); without it that moment is known. */
export function loop(p: Plant, f: Fore, k: M, filter?: { phi: M; gamma: M; l: M; c: M }): M {
  const X = (d: number): number => 10 * d, U = (d: number): number => 70 + 2 * (d - 1), E = 84, n = filter ? 94 : 84, m = zeros(n, n);
  // the estimate of x(k-6): either the true one, or the filter's from its last one, u(k-7) and the senses
  const e = zeros(10, n);
  if (filter) {
    const lc = mul(filter.l, filter.c), keep = eye(10).map((r, i) => r.map((z, j) => z - lc[i][j])), a = mul(keep, filter.phi), b = mul(keep, filter.gamma);
    for (let i = 0; i < 10; i += 1) { for (let j = 0; j < 10; j += 1) { e[i][E + j] = a[i][j]; e[i][X(N) + j] += lc[i][j]; } for (let j = 0; j < 2; j += 1) e[i][U(7) + j] = b[i][j]; }
  } else for (let i = 0; i < 10; i += 1) e[i][X(N) + i] = 1;
  const xh = mul(f.x, e);
  for (let j = 0; j < N; j += 1) for (let i = 0; i < 10; i += 1) for (let q = 0; q < 2; q += 1) xh[i][U(N - j) + q] += f.u[j][i][q];
  const u = mul(k, xh).map((r) => r.map((z) => -z));
  for (let i = 0; i < 10; i += 1) { for (let j = 0; j < 10; j += 1) m[i][X(0) + j] = p.a[i][j]; for (let j = 0; j < n; j += 1) m[i][j] += p.b[i][0] * u[0][j] + p.b[i][1] * u[1][j]; }
  for (let d = 1; d <= N; d += 1) for (let i = 0; i < 10; i += 1) m[X(d) + i][X(d - 1) + i] = 1;
  for (let q = 0; q < 2; q += 1) m[U(1) + q] = u[q].slice();
  for (let d = 2; d <= 7; d += 1) for (let q = 0; q < 2; q += 1) m[U(d) + q][U(d - 1) + q] = 1;
  if (filter) for (let i = 0; i < 10; i += 1) m[E + i] = e[i];
  return m;
}
/** The loop's swings: [growth a second, swings a second], the weakest damped first. */
export const swings = (m: M): { grow: number; hz: number; damp: number }[] => eig(m).filter(([r, i]) => i >= 0 && Math.hypot(r, i) > 1e-6).map(([r, i]) => { const s = Math.log(Math.hypot(r, i)) * 60, w = Math.atan2(i, r) * 60; return { grow: s, hz: w / 2 / Math.PI, damp: -s / Math.hypot(s, w) }; });
const med = (x: number[]): number => { const s = x.slice().sort((a, b) => a - b); return s.length ? s[Math.floor(s.length / 2)] : NaN; };
export const W0: any = { ...DEFAULT_WEIGHTS, plantFloor: 6, twistLegs: 'braced', railRows: 'G12b', riderBody: 'two', bias: [] };
export const gainsFor = (phi: M, gamma: M, w: any): M => dlqr(phi, gamma, Array.from({ length: 10 }, (_, a) => Array.from({ length: 10 }, (_x, b) => (a === b && a < 8 ? STEP / w.stateScale[a] ** 2 : 0))), [[(w.rho * STEP) / w.commandScale[0] ** 2, 0], [0, (w.rho * STEP) / w.commandScale[1] ** 2]]);
export function samples(files: string[], v: [number, number], dep: [number, number] = [0.25, 0.36]): any[] {
  const rows: any[] = [];
  for (const f of files) for (const l of readFileSync(f, 'utf8').split('\n')) if (l.startsWith('{"kind":"lin"')) { const d = JSON.parse(l); if (d.dep >= dep[0] && d.dep <= dep[1] && d.v >= v[0] && d.v < v[1] && d.a.every((r: number[]) => r.every((x) => x !== null && Number.isFinite(x))) && Math.max(...d.miss) < 0.02) rows.push(d); }
  return rows;
}
export function plantOf(d: any, q: any): Plant {
  const a = q.phi.map((r: number[]) => r.slice()), b = q.gamma.map((r: number[]) => r.slice());
  R.forEach((i, k) => { for (let j = 0; j < 10; j += 1) a[i][j] = (i === j ? 1 : 0) + STEP * d.a[k][j]; b[i][0] = STEP * d.a[k][10]; b[i][1] = STEP * d.a[k][11]; });
  return { a, b };
}
export const add = (a: M, b: M): M => a.map((r, i) => r.map((z, j) => z + b[i][j]));
if (process.argv[2] && /\/loop\.mjs$/.test(process.argv[1])) {
  const [armsFile, names, ...files] = process.argv.slice(2), arms = JSON.parse(readFileSync(armsFile, 'utf8'));
  const V = (process.env.V ?? '8,13').split(',').map(Number) as [number, number], rolls = (process.env.ROLL ?? '0,8,16,24,45').split(',').map(Number);
  const rows = samples(files, V), DEPTHLEAN = Number(process.env.ASK ?? 35);
  for (let b = 0; b < rolls.length - 1; b += 1) {
    const set = rows.filter((d) => Math.abs(d.x[0]) * D >= rolls[b] && Math.abs(d.x[0]) * D < rolls[b + 1]), each = Math.ceil(set.length / 50);
    console.log(`== rolled ${rolls[b]}-${rolls[b + 1]} deg, ${set.length} samples, ${med(set.map((d) => d.v)).toFixed(1)} m/s`);
    const out: Record<string, { g: number[]; h: number[]; z: number[] }> = {};
    const put = (n: string, m: M): void => { let s; try { s = swings(m); } catch { return; } const o = (out[n] ??= { g: [], h: [], z: [] }); o.g.push(Math.max(...s.map((q) => q.grow))); const f = s.filter((q) => q.hz > 1.3 && q.hz < 5).sort((x, y) => x.damp - y.damp)[0]; if (f) { o.h.push(f.hz); o.z.push(f.damp); } };
    for (const d of set.filter((_, i) => i % each === 0)) {
      const side = Math.sign(d.x[2]) || 1;
      const q = smoothed((v) => scheduledDesign(Math.max(4, v), Math.min(0.45, d.dep), d.rail ?? 0, W0), d.v), p = plantOf(d, q);
      const plain = scheduledDesign(Math.max(4, d.v), Math.min(0.45, d.dep), Math.min(12 / D, d.rail ?? 0), { ...W0, twistLegs: undefined } as any) as any;
      put("today's", loop(p, runOn(plain.phi, plain.gamma), plain.k, { phi: plain.phi, gamma: plain.gamma, l: plain.l, c: plain.c }));
      for (const name of names.split(',')) {
        const cv = arms[name].curved, c = lawAt(cv, d.v, d.dep), phi = add(q.phi, slope(c, d.x, d.v, 1)), t = turnAt(c, q, side * DEPTHLEAN / D, 0, d.v, 1);
        const k = gainsFor(add(q.phi, slope(c, t.x, d.v, 1)), q.gamma, W0), on = runOn(phi, q.gamma);
        const filter = { phi, gamma: q.gamma, l: q.l, c: q.c };
        if (!cv.sure) put(name, loop(p, on, k, filter)); else if (!cv.fore) put(name, loop(p, on, k));
        if (cv.fore) {
          const u0 = d.u, z = (x: number[], a: number[], b2: number[]): number[] => { const s = on.x.map((r, i) => r.reduce((m, w, j) => m + w * x[j], 0) + on.u.reduce((m, w, j) => m + w[i][0] * (j < 3 ? a : b2)[0] + w[i][1] * (j < 3 ? a : b2)[1], 0)); return foretell(cv.fore, x, a, b2, d.v, d.dep, s, (d.load ?? 735.75) / 735.75, [a, a, a, b2, b2, b2]).x; };
          const fx = zeros(10, 10), f1 = zeros(10, 2), f2 = zeros(10, 2), sz = [0.02, 0.1, 0.02, 0.1, 0.05, 0.01, 0.02, 0.1, 0.01, 2], uz = [0.02, 3];
          for (let j = 0; j < 10; j += 1) { const a = d.x.slice(), b2 = d.x.slice(); a[j] += sz[j]; b2[j] -= sz[j]; const y1 = z(a, u0, u0), y2 = z(b2, u0, u0); for (let i = 0; i < 10; i += 1) fx[i][j] = (y1[i] - y2[i]) / 2 / sz[j]; }
          for (let j = 0; j < 2; j += 1) { const a = u0.slice(), b2 = u0.slice(); a[j] += uz[j]; b2[j] -= uz[j]; const p1 = z(d.x, a, u0), p2 = z(d.x, b2, u0), q1 = z(d.x, u0, a), q2 = z(d.x, u0, b2); for (let i = 0; i < 10; i += 1) { f1[i][j] = (p1[i] - p2[i]) / 2 / uz[j]; f2[i][j] = (q1[i] - q2[i]) / 2 / uz[j]; } }
          for (const i of [8, 9]) { fx[i] = on.x[i].slice(); }
          const ff: Fore = { x: fx, u: [0, 1, 2, 3, 4, 5].map((j) => (j < 3 ? f1 : f2).map((r, i) => (i >= 8 ? on.u[j][i].slice() : r.map((w) => w / 3)))) };
          put(name, loop(p, ff, k));
        }
        if (process.env.TRUE) put(`${name}, the true forecast`, loop(p, runOn(p.a, p.b), k));
      }
    }
    for (const [n, o] of Object.entries(out)) { const s = o.z.slice().sort((x, y) => x - y); console.log(`${n.padEnd(26)} growth ${med(o.g).toFixed(1).padStart(5)} /s | swing ${med(o.h).toFixed(2)} a second, damping ${med(o.z).toFixed(2).padStart(5)}, worst tenth ${s[Math.floor(s.length / 10)]?.toFixed(2)}, below zero in ${Math.round(100 * s.filter((z) => z < 0).length / Math.max(1, s.length))}%`); }
  }
}
