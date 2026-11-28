/**
 * 3.6l item 4 (README §0.2 item 4): the fastest lean the feet alone can make on the picture — the largest θ(+0.5 s) over
 * every plan of the two commands from rest, within the ankle's range, the twist's clamp, the feet's bound and a limit on
 * the wrong way (c × the shipped design's), as a curve in c. Variants: the ankle alone; no feet's bound.
 *
 *   npx rolldown docs/research/stability/lean-speed/tools/lp.ts -o <s>/lp.mjs --format esm && node <s>/lp.mjs <ship.json> > results/lp.md
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { D, FEET, G, H, HIS, MASS, SPEEDS, STANCES, fmt, measure, run, scheduledDesign, shipped, type Any } from './lib';
import { lpMax, vertexMax } from './lpsolve';

const say = (s = '') => console.log(s);
// ---- The solver's check (README §0.2 item 4).
{
  let worst = 0;
  const tests: [number[], number[][], number[]][] = [[[1, 1], [[1, 0], [0, 1], [1, 2], [-1, 0], [0, -1]], [1, 2, 4, 0, 0]]];
  for (let t = 0; t < 40; t += 1) {
    const rows: number[][] = [], rhs: number[] = [];
    for (let i = 0; i < 7; i += 1) { const a = 2 * Math.PI * (i / 7 + 0.013 * t); rows.push([Math.cos(a), Math.sin(a) * (1 + 0.1 * Math.sin(t + i))]); rhs.push(1 + 0.5 * Math.abs(Math.sin(3 * t + i))); }
    tests.push([[Math.cos(t), Math.sin(1.3 * t)], rows, rhs]);
  }
  for (const [c, A, b] of tests) worst = Math.max(worst, Math.abs(lpMax(c, A, b).value - vertexMax(c, A, b)));
  say(`# 3.6l item 4: the fastest lean the feet alone can make (the picture, rail 0, from rest)`);
  say('');
  say(`*Solver check: ${tests.length} two-variable programs against vertex enumeration, largest |Δ value| ${worst.toExponential(1)}.*`);
}
const ship = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const S = -1;
const TROW = [-800, -80, 800, 80, 0, 0, 0, 0, -800, 0];
const CS = [0, 0.5, 1, 1.5, 2, 3, Infinity];
interface Plan { value: number; ok: boolean; res?: Any; x: number[][]; u: number[][]; binding: string[]; torqueRatio: number; minYaw: number; minHead: number; maxAnkle: number; maxTwist: number }
function plan(depth: number, v: number, c: number, opts: { ankleOnly?: boolean; noBound?: boolean; K?: number; twistSlew?: number }, minYaw: number, minHead: number): Plan {
  const d = scheduledDesign(v, depth, 0, HIS);
  const K = opts.K ?? 30;
  const nu = opts.ankleOnly ? 1 : 2;
  const nv = K * nu;
  // M_m = Φ^m Γ.
  const Ms: number[][][] = [];
  let P = d.gamma.map((row) => row.slice());
  for (let m = 0; m < K; m += 1) { Ms.push(P); P = d.phi.map((row) => d.gamma[0].map((_, q) => row.reduce((s, vv, j) => s + vv * P[j][q], 0))); }
  // x_k as rows over z: X[k][i] = coefficient row.
  const X: number[][][] = [new Array(10).fill(0).map(() => new Array<number>(nv).fill(0))];
  for (let k = 1; k <= K; k += 1) {
    const rows = new Array(10).fill(0).map(() => new Array<number>(nv).fill(0));
    for (let j = 0; j < k; j += 1) {
      const M = Ms[k - 1 - j];
      for (let i = 0; i < 10; i += 1) { rows[i][j * nu] = M[i][0]; if (nu === 2) rows[i][j * nu + 1] = M[i][1] * 100; }
    }
    X.push(rows);
  }
  const lin = (k: number, coef: number[]) => { const o = new Array<number>(nv).fill(0); for (let i = 0; i < 10; i += 1) if (coef[i]) for (let j = 0; j < nv; j += 1) o[j] += coef[i] * X[k][i][j]; return o; };
  const yawCoef = [0, 0, 0, 0, S, 0, 0, 0, 0, 0];
  let r = new Array<number>(K + 1).fill(0);
  let best: Plan | undefined;
  for (let pass = 0; pass < (opts.noBound ? 1 : 3); pass += 1) {
    const A: number[][] = [], b: number[] = [], tag: string[] = [];
    const head: number[] = new Array<number>(nv).fill(0);
    for (let k = 1; k <= K; k += 1) {
      if (!opts.noBound) {
        const t = lin(k, TROW), B = MASS * FEET * Math.hypot(G, v * r[k]);
        A.push(t); b.push(B); tag.push(`torque+@${k}`);
        A.push(t.map((x) => -x)); b.push(B); tag.push(`torque-@${k}`);
      }
      const y = lin(k, yawCoef), y0 = lin(k - 1, yawCoef);
      for (let j = 0; j < nv; j += 1) head[j] += (H * (y0[j] + y[j])) / 2;
      if (Number.isFinite(c)) {
        A.push(y.map((x) => -x)); b.push(-(c * minYaw) / D); tag.push(`yaw@${k}`);
        A.push(head.map((x) => -x)); b.push(-(c * minHead) / D); tag.push(`head@${k}`);
      }
      const tw = lin(k, [0, 0, 0, 0, 0, 0, 1, 0, 0, 0]);
      A.push(tw); b.push(0.87); tag.push(`twistAngle+@${k}`); A.push(tw.map((x) => -x)); b.push(0.87); tag.push(`twistAngle-@${k}`);
    }
    // Note 0.5: the twist smooth, |u_t(k) − u_t(k−1)| ≤ twistSlew N·m per tick, from 0.
    if (opts.twistSlew !== undefined && nu === 2) for (let j = 0; j < K; j += 1) {
      const e = new Array<number>(nv).fill(0); e[j * 2 + 1] = 1; if (j > 0) e[(j - 1) * 2 + 1] = -1;
      A.push(e); b.push(opts.twistSlew / 100); tag.push(`twistSlew+@${j}`); A.push(e.map((x) => -x)); b.push(opts.twistSlew / 100); tag.push(`twistSlew-@${j}`);
    }
    for (let j = 0; j < nv; j += 1) {
      const e = new Array<number>(nv).fill(0); e[j] = 1;
      const lim = nu === 2 && j % 2 === 1 ? 1 : 0.25;
      const name = nu === 2 && j % 2 === 1 ? 'twist' : 'ankle';
      A.push(e); b.push(lim); tag.push(`${name}+@${Math.floor(j / nu)}`); A.push(e.map((x) => -x)); b.push(lim); tag.push(`${name}-@${Math.floor(j / nu)}`);
    }
    const obj = lin(K, [0, 0, S, 0, 0, 0, 0, 0, 0, 0]);
    const res = lpMax(obj, A, b);
    // The plan's trajectory.
    const u: number[][] = [];
    for (let j = 0; j < K; j += 1) u.push([res.z[j * nu], nu === 2 ? res.z[j * nu + 1] * 100 : 0]);
    const x: number[][] = [new Array<number>(10).fill(0)];
    for (let k = 0; k < K; k += 1) x.push(d.phi.map((row, i) => row.reduce((s, vv, j) => s + vv * x[k][j], 0) + d.gamma[i][0] * u[k][0] + d.gamma[i][1] * u[k][1]));
    r = x.map((xx) => xx[4]);
    const slack = A.map((row, i) => b[i] - row.reduce((s, vv, j) => s + vv * res.z[j], 0));
    const binding = [...new Set(tag.filter((_, i) => slack[i] < 1e-6 * Math.max(1, Math.abs(b[i]))).map((t) => t.split('@')[0]))];
    let tr = 0, my = 0, mh = 0, ps = 0, ma = 0, mt = 0;
    for (let k = 0; k <= K; k += 1) {
      tr = Math.max(tr, Math.abs(TROW.reduce((s, vv, i) => s + vv * x[k][i], 0)) / (MASS * FEET * Math.hypot(G, v * x[k][4])));
      my = Math.min(my, S * x[k][4] * D);
      if (k > 0) ps += (H * (S * x[k - 1][4] + S * x[k][4]) * D) / 2;
      mh = Math.min(mh, ps);
    }
    for (const uu of u) { ma = Math.max(ma, Math.abs(uu[0])); mt = Math.max(mt, Math.abs(uu[1])); }
    // A certified upper bound from the dual: bᵀλ + Σ_j |obj_j − (Aᵀλ)_j| · |z_j|max (every variable is boxed).
    const atl = new Array<number>(nv).fill(0);
    for (let i = 0; i < A.length; i += 1) for (let j = 0; j < nv; j += 1) atl[j] += A[i][j] * res.lambda[i];
    let ub = 0;
    for (let i = 0; i < A.length; i += 1) ub += b[i] * res.lambda[i];
    for (let j = 0; j < nv; j += 1) ub += Math.abs(obj[j] - atl[j]) * (nu === 2 && j % 2 === 1 ? 1 : 0.25);
    const certified = res.primal < 1e-8 && ub - res.value < 1e-4;
    best = { value: res.value * D, ok: certified, res: { iters: res.iters, primal: res.primal, dual: res.dual, gap: res.gap, upper: ub * D }, x, u, binding, torqueRatio: tr, minYaw: my, minHead: mh, maxAnkle: ma, maxTwist: mt };
  }
  return best!;
}
const out: Any = {};
say('');
say('*Each cell: the largest θ(+0.5 s) (\"?\": the plan is feasible but its dual bound is more than 0.006° above it), deg toward the steer, over every plan of u_0…u_29, and its ratio to the shipped design\'s θ(+0.5 s) (bench, rail 0). c scales the wrong way allowed: the yaw rate ≥ c × the shipped design\'s most negative in 0–0.5 s and the heading ≥ c × its least. The feet\'s bound 73 × 0.13 × √(g² + (v r)²) with r from the previous pass (three passes). "none": no wrong-way limit.*');
for (const variant of [{ name: 'both commands, the feet\'s bound', o: {} }, { name: 'the ankle alone, the feet\'s bound', o: { ankleOnly: true } }, { name: 'both commands, no feet\'s bound (item 2\'s test)', o: { noBound: true } }, { name: 'note 0.5: both commands, the twist smooth (≤ 10 N·m a tick), the feet\'s bound', o: { twistSlew: 10 } }] as const) {
  say('');
  say(`## ${variant.name}`);
  say('');
  say(`| stance, speed | shipped θ(+0.5) | shipped wrong way r, ψ | ${CS.map((c) => (Number.isFinite(c) ? `c = ${c}` : 'none')).join(' | ')} |`);
  say(`| --- | --- | --- | ${CS.map(() => '---').join(' | ')} |`);
  for (const st of STANCES) for (const v of SPEEDS) {
    const m = ship[`bench|zero|${st.name}|${v}`];
    const th = m.bank['0.5'];
    const cells: string[] = [];
    for (const c of CS) {
      const p = plan(st.depth, v, c, variant.o, m.minYaw05, m.minHead05);
      (out[`${variant.name}|${st.name}|${v}|${c}`] = { value: p.value, ok: p.ok, res: p.res, binding: p.binding, torqueRatio: p.torqueRatio, minYaw: p.minYaw, minHead: p.minHead, maxAnkle: p.maxAnkle, maxTwist: p.maxTwist, bank: p.x.map((x) => S * x[2] * D), yaw: p.x.map((x) => S * x[4] * D), u: p.u });
      cells.push(`${fmt(p.value)} (${fmt(p.value / th, 2)})${p.ok ? '' : ' ?'}`);
    }
    say(`| ${st.name} ${v} | ${fmt(th)} | ${fmt(m.minYaw05)}, ${fmt(m.minHead05, 2)} | ${cells.join(' | ')} |`);
  }
}
// The plans at c = 1 in detail: which limits bind, and the plan's own wrong way and feet.
say('');
say('## The plans at c = 1 (both commands, the feet\'s bound): what binds');
say('');
say('| stance, speed | θ(+0.5) | binding limits | largest |T|/bound | plan wrong way r, ψ | largest |u_a|, |u_t| | θ at +0.1 / +0.2 / +0.3 / +0.4 s |');
say('| --- | --- | --- | --- | --- | --- | --- |');
for (const st of STANCES) for (const v of SPEEDS) {
  const p = out[`both commands, the feet's bound|${st.name}|${v}|1`];
  say(`| ${st.name} ${v} | ${fmt(p.value)} | ${p.binding.join(', ')} | ${fmt(p.torqueRatio, 2)} | ${fmt(p.minYaw)}, ${fmt(p.minHead, 2)} | ${fmt(p.maxAnkle, 3)}, ${fmt(p.maxTwist, 0)} | ${[6, 12, 18, 24].map((k) => fmt(p.bank[k])).join(' / ')} |`);
}
// The brief's rough bound, small-angle, the centre of pressure at the feet's edge, feet held: (d/h)(cosh(t ω) − 1).
say('');
say('## The rough bound beside it (the brief\'s, small-angle, the feet held, the centre of pressure at the edge)');
say('');
say('| stance | h, m | point mass: ω, θ(+0.5) | with the body\'s own inertia (his `riderBody: two`): ω, θ(+0.5) |');
say('| --- | --- | --- | --- |');
for (const [name, h, share] of [['tall', 0.84, 0.1685], ['Compress', 0.55, 0.2099], ['tuck', 0.40, 0.2624]] as const) {
  const w1 = Math.sqrt(G / h), w2 = Math.sqrt(G / h / (1 + share));
  say(`| ${name} | ${h} | ${fmt(w1, 2)} /s, ${fmt((FEET / h) * (Math.cosh(0.5 * w1) - 1) * D)}° | ${fmt(w2, 2)} /s, ${fmt((FEET / h) * (Math.cosh(0.5 * w2) - 1) * D)}° |`);
}
// A check: the shipped design's own trajectory is a feasible plan at c = 1, so the plan's value is at least its θ.
writeFileSync(process.argv[3] ?? '/dev/null', JSON.stringify(out));
void measure; void run; void shipped;
