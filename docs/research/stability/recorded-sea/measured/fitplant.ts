/** What plant does the ride have? The measured one-tick rows (`lin`) of a speed band, their medians, and the physical numbers of the balance's own equations that fit them best. */
import { readFileSync } from 'node:fs';
import { plantAt, continuousPlant, discretise } from '../../../../../src/physics/predictiveBalance';
const STEP = 1 / 60, D = 180 / Math.PI;
const rows: any[] = [];
for (const f of process.argv.slice(2)) for (const l of readFileSync(f, 'utf8').split('\n')) if (l.startsWith('{"kind":"lin"')) { const d = JSON.parse(l); if (d.a.every((r: number[]) => r.every((x) => x !== null && Number.isFinite(x))) && Math.max(...d.miss) < 0.02) rows.push(d); }
const SIZE = [0.15, 0.8, 0.12, 0.5, 0.4, 0.05, 0.3, 0.5, 0.06, 15, 0.06, 15];
const R = [1, 3, 4, 5];
const med = (x: number[]): number => { const s = x.slice().sort((a, b) => a - b); return s[Math.floor(s.length / 2)]; };
const KEYS = ['Ix', 'mb', 'Iz', 'h', 'xf', 'zd', 'Fx', 'kA', 'cA', 'J', 'Kr', 'Kp', 'Kt', 'Ks', 'Yr', 'Yp', 'Yt', 'Ys', 'Nr', 'Np', 'Nt', 'Ns', 'It', 'kt', 'ct', 'g'] as const;
type P = Record<(typeof KEYS)[number], number>;
const UNIT: P = { Ix: 0.3, mb: 1, Iz: 0.3, h: 0.05, xf: 0.05, zd: 0.03, Fx: 50, kA: 100, cA: 10, J: 1, Kr: 100, Kp: 10, Kt: 20, Ks: 200, Yr: 200, Yp: 20, Yt: 50, Ys: 500, Nr: 100, Np: 5, Nt: 10, Ns: 100, It: 0.3, kt: 10, ct: 2, g: 0.1 };
const matrix = (p: P, v: number): number[][] => {
  const y: any = { speed: v, boardRollInertia: p.Ix, boardYawInertia: p.Iz, riderYawInertia: 0, boardMass: p.mb, mass: 73, height: p.h, ankleStiffness: p.kA, ankleDamping: p.cA, feetForward: p.Fx, feetStation: p.xf, deckHeight: p.zd,
    heelRoll: p.Kr, rollDamping: p.Kp, yawRoll: p.Kt, slipRoll: p.Ks, heelSide: p.Yr, rollRateSide: p.Yp, yawSide: p.Yt, slipSide: p.Ys, heelYaw: p.Nr, rollRateYaw: p.Np, yawDamping: p.Nt, slipYaw: p.Ns, body: { inertia: p.J } };
  const { a, b } = continuousPlant(y, { inertia: p.It, stiffness: p.kt, damping: p.ct }, 0.05, p.g);
  const { phi, gamma } = discretise(a, b, STEP);
  return R.map((i) => [...phi[i].slice(0, 10).map((x, j) => (x - (i === j ? 1 : 0)) / STEP), gamma[i][0] / STEP, gamma[i][1] / STEP]);
};
const start = (v: number, dep: number): P => { const { y, t } = plantAt(v, dep, { plantFloor: 6 } as any); return { Ix: y.boardRollInertia, mb: y.boardMass, Iz: y.boardYawInertia + y.riderYawInertia, h: y.height, xf: y.feetStation, zd: y.deckHeight, Fx: y.feetForward, kA: 800, cA: 80, J: 0, Kr: y.heelRoll, Kp: y.rollDamping, Kt: y.yawRoll, Ks: y.slipRoll, Yr: y.heelSide, Yp: y.rollRateSide, Yt: y.yawSide, Ys: y.slipSide, Nr: y.heelYaw, Np: y.rollRateYaw, Nt: y.yawDamping, Ns: y.slipYaw, It: t.inertia, kt: 34, ct: 6.4, g: 1 }; };
function fit(target: number[][], v: number, p0: P, free: (keyof P)[]): { p: P; off: number[] } {
  const scale = target.map((r) => Math.sqrt(r.reduce((s, x, j) => s + (x * SIZE[j]) ** 2, 0)));
  const err = (p: P) => { const m = matrix(p, v); return m.flatMap((r, i) => r.map((x, j) => ((x - target[i][j]) * SIZE[j]) / scale[i])); };
  let p = { ...p0 }, e = err(p), lam = 1e-2;
  const cost = (q: number[]) => q.reduce((s, x) => s + x * x, 0);
  for (let it = 0; it < 80; it += 1) {
    const J = free.map((k) => { const h = UNIT[k] * 1e-4, q = { ...p, [k]: p[k] + h }; return err(q).map((x, i) => ((x - e[i]) / h) * UNIT[k]); });
    const n = free.length, A = J.map((a) => J.map((b) => a.reduce((s, x, i) => s + x * b[i], 0))), g = J.map((a) => -a.reduce((s, x, i) => s + x * e[i], 0));
    let ok = false;
    for (let t = 0; t < 8 && !ok; t += 1) {
      const M = A.map((r, i) => [...r.map((x, j) => x + (i === j ? lam * (x + 1e-6) : 0)), g[i]]);
      for (let c = 0; c < n; c += 1) { let q = c; for (let r = c + 1; r < n; r += 1) if (Math.abs(M[r][c]) > Math.abs(M[q][c])) q = r; [M[c], M[q]] = [M[q], M[c]]; for (let r = 0; r < n; r += 1) if (r !== c) { const f = M[r][c] / M[c][c]; for (let j = c; j <= n; j += 1) M[r][j] -= f * M[c][j]; } }
      const q = { ...p }; free.forEach((k, i) => { q[k] += (M[i][n] / M[i][i]) * UNIT[k]; });
      if (q.Ix <= 0.01 || q.mb <= 0.1 || q.Iz <= 0.05 || q.h < 0.2 || q.It < 0.1 || q.J < -0.01) { lam *= 5; continue; }
      const en = err(q);
      if (cost(en) < cost(e)) { p = q; e = en; lam = Math.max(1e-7, lam / 4); ok = true; } else lam *= 5;
    }
    if (!ok) break;
  }
  return { p, off: [0, 1, 2, 3].map((r) => Math.sqrt(cost(e.slice(r * 12, r * 12 + 12)))) };
}
const KEY = process.env.KEY ?? 'v';
const key = (d: any): number => KEY === 'roll' ? Math.abs(d.x[0]) * D : KEY === 'lean' ? Math.abs(d.x[2]) * D : KEY === 'nose' ? d.nose : KEY === 'load' ? d.load : d.v;
const bands = (process.env.B ?? '5.5,7,8.5,10,12').split(',').map(Number), V = (process.env.V ?? '4,13').split(',').map(Number), ONLY = process.env.SETS?.split('|');
const water: (keyof P)[] = ['Kr', 'Kp', 'Kt', 'Ks', 'Yr', 'Yp', 'Yt', 'Ys', 'Nr', 'Np', 'Nt', 'Ns'];
const SETS: Record<string, (keyof P)[]> = {
  'nothing': [], 'the water': water, 'water + Ix mb Iz': [...water, 'Ix', 'mb', 'Iz'], '+ h xf zd Fx': [...water, 'Ix', 'mb', 'Iz', 'h', 'xf', 'zd', 'Fx'],
  '+ ankle': [...water, 'Ix', 'mb', 'Iz', 'h', 'xf', 'zd', 'Fx', 'kA', 'cA'], '+ twist': [...water, 'Ix', 'mb', 'Iz', 'h', 'xf', 'zd', 'Fx', 'kA', 'cA', 'It', 'kt', 'ct'], '+ J g': [...water, 'Ix', 'mb', 'Iz', 'h', 'xf', 'zd', 'Fx', 'kA', 'cA', 'It', 'kt', 'ct', 'J', 'g'],
};
for (let b = 0; b + 1 < bands.length; b += 1) {
  const at = rows.filter((d) => key(d) >= bands[b] && key(d) < bands[b + 1] && d.v >= V[0] && d.v < V[1] && d.dep > 0.1);
  if (at.length < 8) continue;
  const T = [0, 1, 2, 3].map((r) => SIZE.map((_, j) => med(at.map((d) => d.a[r][j])))), v = med(at.map((d) => d.v)), dep = med(at.map((d) => d.dep));
  console.log(`-- ${KEY} ${bands[b]} to ${bands[b + 1]}: ${at.length} samples, roll ${med(at.map((d) => Math.abs(d.x[0]) * D)).toFixed(0)}, lean ${med(at.map((d) => Math.abs(d.x[2]) * D)).toFixed(0)}, middle speed ${v.toFixed(1)}, depth ${dep.toFixed(2)}, load ${med(at.map((d) => d.load)).toFixed(2)}   (left over: roll, lean, turn, slide)`);
  const p0 = start(v, dep);
  console.log(`${'the table'.padEnd(18)}` + KEYS.map((k) => `${k} ${p0[k].toPrecision(3)}`).join(' '));
  for (const [name, free] of Object.entries(SETS)) {
    if (ONLY && !ONLY.includes(name)) continue;
    const { p, off } = fit(T, v, p0, free);
    console.log(`${name.padEnd(18)}` + off.map((x) => `${(100 * x).toFixed(0)}%`).join(' ') + '   ' + free.map((k) => `${k} ${p[k].toPrecision(3)}`).join(' '));
  }
}
