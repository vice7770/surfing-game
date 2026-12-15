// The coordinator's reader of the balance's own picture (round B's review, the addition of 2026-12-15). Read only: no ride, nothing fed back.
// Build it with rolldown as tools/build.sh builds the round's probes, then
//   node picture.mjs plant <states.jsonl>            the picture's side force and its moment arm at given states
//   node picture.mjs sens                            what 1 N m of unpictured moment does over the 0.1 s the senses are late
//   node picture.mjs replay <rides.jsonl> <variants> the filter and the 0.1 s forecast run again on the saved senses, with a variant of the picture
//   node picture.mjs own <beliefs.jsonl>             the command the same belief gives under settings made for the rail the board is believed to be on
//   node picture.mjs loop                            the damping of the closed loop in Compress on a railed board, settings made at 12 deg and at that rail
// Variants: {} today (the control: it must give back the logged belief); {"sur":true} the last miss carried forward, whole; {"geo":true} the body's exact
// geometry in the model and the forecast; {"walk":[a,b]} the two slow corrections moved to a roll moment on the hull and a moment on the body (N m per root s).
import { readFileSync } from 'node:fs';
import { DEFAULT_WEIGHTS, TODAY_RAIL, closedLoop, continuousPlant, leastDamping, SCHEDULE_DEPTHS_DEEP, SCHEDULE_RAILS, SCHEDULE_SPEEDS, discretise, kalman, plantAt, railLimit, railTableFor, scheduledDesign, steadyTurn, tableSpeedFor, type DesignWeights, type Mat } from '../../../../../src/physics/predictiveBalance';
import { eigenvalues } from '../../../../../src/physics/rollModel';
import { MEASURED_RAIL_ROWS } from '../../../../../src/physics/railRowsData';
const wts = { ...DEFAULT_WEIGHTS, heaveSense: false, stanceDeep: true, riderBody: 'two', plantFloor: 6, railRows: 'G12b' } as DesignWeights;
const TABLE = railTableFor(wts); const dt = 1 / 60, N = 6;
const mul = (a: Mat, b: Mat): Mat => a.map((r) => b[0].map((_, j) => r.reduce((s, x, k) => s + x * b[k][j], 0)));
interface D { phi: Mat; gamma: Mat; k: Mat; phiE: Mat; gammaE: Mat; cE: Mat; l: Mat; phiN: Mat; pred: Mat[] }
const plants = new Map<string, any>();
function inverse(m: Mat): Mat { const n = m.length; const a = m.map((r, i) => [...r, ...r.map((_, j) => (i === j ? 1 : 0))]);
  for (let c = 0; c < n; c++) { let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(a[r][c]) > Math.abs(a[p][c])) p = r; [a[c], a[p]] = [a[p], a[c]]; const d = a[c][c]; for (let j = 0; j < 2 * n; j++) a[c][j] /= d;
    for (let r = 0; r < n; r++) if (r !== c) { const f = a[r][c]; if (f) for (let j = 0; j < 2 * n; j++) a[r][j] -= f * a[c][j]; } } return a.map((r) => r.slice(n)); }
function massOf(y: any, th: number): Mat { const s = Math.sin(th), c = Math.cos(th), h = y.height, m = y.mass; const v = [y.deckHeight, h * c, y.feetStation, 1];
  const d = [y.boardRollInertia, y.body.inertia + m * h * h * s * s, y.boardYawInertia + y.riderYawInertia, y.boardMass]; return v.map((vi, i) => v.map((vj, j) => m * vi * vj + (i === j ? d[i] : 0))); }
const plant = (v: number, dep: number, rail: number) => plantAt(v, dep, { rail, railTable: TABLE, body: true, stanceDeep: true, plantFloor: 6 } as any);
/** The exact body's accelerations less the small-angle ones at a state: [roll, lean, yaw, slip rate]. */
function geo(y: any, t: any, x: number[]): number[] {
  const [ph, pd, th, td, r, be] = x, de = x[8], tw = x[6], ou = x[7];
  const tau = y.ankleStiffness * (th - ph - de) + y.ankleDamping * (td - pd); const g = 9.81, m = y.mass, h = y.height;
  const Y = y.heelSide * ph + y.slipSide * be + y.yawSide * r + y.rollRateSide * pd, K = y.heelRoll * ph + y.slipRoll * be + y.yawRoll * r + y.rollDamping * pd;
  const Nn = y.heelYaw * ph + y.slipYaw * be + y.yawDamping * r + y.rollRateYaw * pd + t.stiffness * tw + t.damping * (ou - r) - (y.feetForward * tau) / (m * g);
  const cf = m * h * td * td * Math.sin(th);
  const fe = [K + tau + y.deckHeight * cf, -tau + m * g * h * Math.sin(th), Nn + y.feetStation * cf, Y + cf], fl = [K + tau, -tau + m * g * h * th, Nn, Y];
  const qe = inverse(massOf(y, th)).map((row) => row.reduce((s, q, j) => s + q * fe[j], 0)), ql = inverse(massOf(y, 0)).map((row) => row.reduce((s, q, j) => s + q * fl[j], 0));
  return [qe[0] - ql[0], qe[1] - ql[1], qe[2] - ql[2], (qe[3] - ql[3]) / y.speed];
}
const dstCache = new Map<string, D>();
/** The design with the bias pair replaced by a roll moment on the hull and a moment on the body (N·m), as random walks. */
function dst(v: number, dep: number, rail: number, walk: number[]): D {
  const key = `${v}|${dep}|${rail.toFixed(3)}|${walk}`; const hit = dstCache.get(key); if (hit) return hit;
  const d = scheduledDesign(v, dep, rail, wts) as any as D; const { y } = plant(v, dep, rail) as any; const inv = inverse(massOf(y, 0)); const n = 10;
  const col = (k: number) => { const c = new Array(n).fill(0); c[1] = inv[0][k]; c[3] = inv[1][k]; c[4] = inv[2][k]; c[5] = inv[3][k] / y.speed; return c; };
  const e0 = col(0), e1 = col(1); const phiE: Mat = Array.from({ length: 12 }, (_, i) => Array.from({ length: 12 }, (_, j) => (i < n && j < n ? d.phi[i][j] : i < n ? (j === 10 ? e0[i] : e1[i]) * dt : i === j ? 1 : 0)));
  const gammaE = d.gammaE.map((r, i) => (i < n ? d.gamma[i].slice() : [0, 0])); const g: Mat = Array.from({ length: 12 }, () => new Array(12).fill(0));
  [1, 3, 4, 5, 7].forEach((a, i) => { g[a][a] = wts.processNoise[i] ** 2 * dt; }); g[10][10] = walk[0] ** 2 * dt; g[11][11] = walk[1] ** 2 * dt; for (let i = 0; i < 12; i++) g[i][i] += 1e-10;
  const vv: Mat = Array.from({ length: 7 }, (_, i) => Array.from({ length: 7 }, (_, j) => (i === j ? wts.senseNoise[i] ** 2 : 0)));
  const l = kalman(phiE, d.cE, g, vv); let pw: Mat = phiE.map((_, i) => phiE.map((_, j) => (i === j ? 1 : 0))); const pred: Mat[] = new Array(N); for (let j = N - 1; j >= 0; j--) { pred[j] = mul(pw, gammaE); pw = mul(pw, phiE); }
  const out: D = { phi: d.phi, gamma: d.gamma, k: d.k, phiE, gammaE, cE: d.cE, l, phiN: pw, pred }; dstCache.set(key, out); return out;
}
function knots(speed: number, depth: number, rail: number): { at: number[][]; w: number[] } {
  const sp = SCHEDULE_SPEEDS, v = Math.max(sp[0], Math.min(sp[sp.length - 1], speed)), v0 = Math.min(sp[sp.length - 2], Math.floor(v * 2) / 2), fv = (v - v0) / 0.5, kn = SCHEDULE_DEPTHS_DEEP, dp = Math.max(0, Math.min(kn[kn.length - 1], depth));
  let kd = 0; while (kd < kn.length - 2 && dp > kn[kd + 1]) kd++; const i0 = kn[kd], i1 = kn[kd + 1], fd = (dp - i0) / (i1 - i0), ra = SCHEDULE_RAILS, a = Math.max(0, Math.min(railLimit(tableSpeedFor(v, wts)), Math.abs(rail)));
  let k = 0; while (k < ra.length - 2 && a > ra[k + 1]) k++; const fr = Math.max(0, Math.min(1, (a - ra[k]) / (ra[k + 1] - ra[k]))), r0 = ra[k], r1 = ra[k + 1];
  return { at: [[v0, i0, r0], [v0 + 0.5, i0, r0], [v0, i1, r0], [v0 + 0.5, i1, r0], [v0, i0, r1], [v0 + 0.5, i0, r1], [v0, i1, r1], [v0 + 0.5, i1, r1]],
    w: [(1 - fv) * (1 - fd) * (1 - fr), fv * (1 - fd) * (1 - fr), (1 - fv) * fd * (1 - fr), fv * fd * (1 - fr), (1 - fv) * (1 - fd) * fr, fv * (1 - fd) * fr, (1 - fv) * fd * fr, fv * fd * fr] };
}
function blend(speed: number, depth: number, rail: number, walk?: number[], bias?: number[]): D {
  const ww = bias ? ({ ...wts, bias } as any) : wts;
  const { at, w } = knots(speed, depth, rail); const ds = at.map((q) => (walk ? dst(q[0], q[1], q[2], walk) : (scheduledDesign(q[0], q[1], q[2], ww) as any as D)));
  const mix = (f: (d: D) => Mat): Mat => f(ds[0]).map((row, i) => row.map((_, j) => ds.reduce((s, d, q) => (w[q] === 0 ? s : s + w[q] * f(d)[i][j]), 0)));
  return { phi: mix((d) => d.phi), gamma: mix((d) => d.gamma), k: mix((d) => d.k), phiE: mix((d) => d.phiE), gammaE: mix((d) => d.gammaE), cE: ds[0].cE, l: mix((d) => d.l), phiN: mix((d) => d.phiN), pred: Array.from({ length: N }, (_, j) => mix((d) => d.pred[j])) };
}
interface Ride { id: string; t: { q: number; s: number[]; v: number; dep: number; rail: number; sent: number[]; bank: number; twist: number; xh: number[]; b0: number; raw: number }[] }

/** The senses the filter really used, recovered from the logged belief (xh, b0, b1): e_k from the forecast run backwards, then the smallest change to the saved senses that gives the logged update. */
function recover(ride: Ride): { s: (number[] | null)[]; gap: number[]; e: number[][] } {
  const N1 = N, out: (number[] | null)[] = new Array(ride.t.length).fill(null), gap: number[] = [], es: number[][] = []; let e = new Array<number>(12).fill(0); const cmds: number[][] = [];
  const W = [...wts.senseNoise];
  for (let k = 0; k < ride.t.length; k++) {
    const t = ride.t[k] as any, d = blend(t.v, t.dep, t.rail); const b = [t.b0, t.b1]; const rhs = t.xh.slice(0, 10);
    for (let j = 0; j < N1; j++) { const back = N1 - j, u = cmds.length >= back ? cmds[cmds.length - back] : [0, 0]; for (let i = 0; i < 10; i++) rhs[i] -= d.pred[j][i][0] * (u[0] + b[0]) + d.pred[j][i][1] * (u[1] + b[1]); }
    const inv = inverse(d.phiN.map((r) => r.slice(0, 10)).slice(0, 10)); const ek = [...inv.map((r) => r.reduce((s, a, i) => s + a * rhs[i], 0)), b[0], b[1]];
    if (k >= N1) {
      const old = cmds.length > N1 ? cmds[cmds.length - 1 - N1] : [0, 0]; const pr = d.phiE.map((row, i) => row.reduce((s, a, j) => s + a * e[j], 0) + d.gammaE[i][0] * old[0] + d.gammaE[i][1] * old[1]);
      const yA = ride.t[k - N1].s, c = d.cE, innA = yA.map((s, i) => s - c[i].reduce((q, x, j) => q + x * pr[j], 0)); const D12 = ek.map((x, i) => x - pr[i] - d.l[i].reduce((s, l, j) => s + l * innA[j], 0));
      const sc = [1, 10, 1, 10, 10, 1, 1, 10, 1, 1, 1, 100].map((x) => 1 / (x * 2e-7)); // the rows' own rounding sets how far each number is trusted
      const A: Mat = Array.from({ length: 7 }, (_, i) => Array.from({ length: 7 }, (_, j) => d.l.reduce((s, r, q) => s + r[i] * r[j] * sc[q] ** 2, 0) + (i === j ? 1 / W[i] ** 2 : 0))); const g7 = Array.from({ length: 7 }, (_, i) => d.l.reduce((s, r, q) => s + r[i] * D12[q] * sc[q] ** 2, 0));
      const del = inverse(A).map((r) => r.reduce((s, a, i) => s + a * g7[i], 0)); out[k - N1] = yA.map((s, i) => s + del[i]);
      gap.push(Math.max(...D12.map((x, i) => Math.abs(x - d.l[i].reduce((s, l, j) => s + l * del[j], 0)) * (i === 11 ? 0.01 : 1))));
    }
    e = ek; es.push(ek); cmds.push(t.sent); if (cmds.length > N1 + 1) cmds.shift();
  }
  for (let k = 0; k < out.length; k++) if (!out[k]) out[k] = ride.t[k].s;
  return { s: out, gap, e: es };
}
const MODE = process.argv[2];
if (MODE === 'plant') {
  for (const line of readFileSync(process.argv[3], 'utf8').split('\n')) {
    if (!line) continue; const r = JSON.parse(line); const { y } = plantAt(r.v, r.depth, { rail: r.rail, railTable: TABLE, body: true, stanceDeep: true, plantFloor: 6 } as any) as any;
    console.log(JSON.stringify({ hY: y.heelSide, sY: y.slipSide, yY: y.yawSide, rY: y.rollRateSide, h: y.height, J: y.body.inertia }));
  }
  process.exit(0);
}
if (MODE === 'sens') {
  for (const v of [8, 9, 10, 11]) for (const dep of [0, 0.195, 0.3]) {
    const rail = (12 * Math.PI) / 180, d = scheduledDesign(v, dep, rail, wts) as any as D, { y } = plant(v, dep, rail) as any, q = inverse(massOf(y, 0));
    const c = new Array(10).fill(0); c[1] = q[0][1]; c[3] = q[1][1]; c[4] = q[2][1]; c[5] = q[3][1] / y.speed; let x = new Array(10).fill(0);
    for (let i = 0; i < N; i++) x = d.phi.map((row, a) => row.reduce((s, z, j) => s + z * x[j], 0) + c[a] * dt);
    console.log(`${v} m/s, depth ${dep} m: the body's inertia ${y.body.inertia.toFixed(2)} kg m2; 1 N m on the body for 0.1 s moves the lean's rate ${(x[3] * 57.2958).toFixed(2)} deg/s`);
  }
  process.exit(0);
}
if (MODE === 'own') {
  // The command the same belief gives under settings made for the rail the board is believed to be on (no 12 deg cap): whole, the gains alone, the aim alone.
  const refOf = (d: D, bank: number, twist: number) => { const tb = Math.tan(bank), big = Math.abs(bank) > 1e-6, st = steadyTurn(d.phi, d.gamma, big ? tb : bank, twist), f = big ? bank / tb : 1; return { x: st.x.map((q, i) => (i === 0 || i === 2 || i === 8 ? q * f : q)), u: [st.u[0] * f, st.u[1]] }; };
  const cmd = (k: Mat, xh: number[], ref: { x: number[]; u: number[] }, b0: number) => ref.u[0] - b0 - k[0].reduce((s, g, j) => s + g * (xh[j] - ref.x[j]), 0);
  for (const line of readFileSync(process.argv[3], 'utf8').split('\n')) {
    if (!line) continue; const t = JSON.parse(line); const now = blend(t.v, t.dep, t.rail), own = blend(t.v, t.dep, t.own), rn = refOf(now, t.bank, t.twist), ro = refOf(own, t.bank, t.twist);
    console.log(JSON.stringify({ today: cmd(now.k, t.xh, rn, t.b0), whole: cmd(own.k, t.xh, ro, t.b0), gains: cmd(own.k, t.xh, rn, t.b0), aim: cmd(now.k, t.xh, ro, t.b0) }));
  }
  process.exit(0);
}
if (MODE === 'loop') {
  // The damping of the closed loop in Compress with the board on the measured rows at a rail, for settings made at 12 deg (today) and at that rail.
  const MEASURED: any = { speeds: [...TODAY_RAIL.speeds, 11, 13], plant: { ...TODAY_RAIL.plant, ...MEASURED_RAIL_ROWS } }; const RAD = Math.PI / 180;
  for (const rail of [12, 20, 30, 40]) for (const v of [8, 9, 10, 11, 12]) {
    const { y, t } = plantAt(v, 0.3, { rail: rail * RAD, body: true, plantFloor: 6, stanceDeep: true, railTable: MEASURED } as any), c = continuousPlant(y, t), b = discretise(c.a, c.b, dt);
    const read = (at: number) => { const d = scheduledDesign(v, 0.3, at * RAD, wts); const z = eigenvalues(closedLoop(b.phi, b.gamma, d.steps, d), { balance: true, maxIterations: 600 }).filter((q) => Math.hypot(q.re, q.im) >= 0.5 && Math.abs(Math.atan2(q.im, q.re)) / dt / (2 * Math.PI) < 4); const l = leastDamping(z); return `${l.damping.toFixed(2)} at ${l.frequency.toFixed(1)} Hz`; };
    console.log(`rail ${rail}, ${v} m/s: today's settings ${read(Math.min(12, rail))}; settings made at that rail ${read(rail)}`);
  }
  process.exit(0);
}
const VARS: Record<string, { walk?: number[]; geo?: boolean; sur?: boolean; bias?: number[] }> = JSON.parse(process.argv[4] ?? '{"today":{}}');
for (const line of readFileSync(process.argv[3], 'utf8').split('\n')) {
  if (!line) continue; const ride = JSON.parse(line) as Ride; const rc = recover(ride); const raw = ride.t.map((k) => k.s); ride.t.forEach((k, i) => { k.s = rc.s[i]!; }); { const g = rc.gap.slice().sort((a, b) => a - b); console.log(JSON.stringify({ id: ride.id, v: '_recover', all: rc.gap, gap: [g[g.length >> 1], g[Math.floor(g.length * 0.95)], g[g.length - 1]], change: [0, 1, 2, 3, 4, 5, 6].map((i) => { const v = raw.map((s, k) => Math.abs(s[i] - rc.s[k]![i])).sort((a, b) => a - b); return [v[v.length >> 1], v[Math.floor(v.length * 0.95)]]; }) })); }
  for (const [name, o] of Object.entries(VARS)) {
    const ne = 12; let e = new Array<number>(ne).fill(0); const senses: number[][] = [], cmds: number[][] = [], fore: number[][] = []; const res: any[] = [];
    for (const k of ride.t) {
      const d = blend(k.v, k.dep, k.rail, o.walk, o.bias); const { y, t } = o.geo ? (plant(k.v, k.dep, k.rail) as any) : { y: null, t: null };
      senses.push(k.s); if (senses.length > N + 1) senses.shift();
      const step = (x: number[], u: number[]): number[] => { const p = d.phiE.map((row, i) => row.reduce((s, a, j) => s + a * x[j], 0) + d.gammaE[i][0] * u[0] + d.gammaE[i][1] * u[1]); if (o.geo) { const g = geo(y, t, x); p[1] += g[0] * dt; p[3] += g[1] * dt; p[4] += g[2] * dt; p[5] += g[3] * dt; } return p; };
      if (senses.length > N) { const yk = senses[0], old = cmds.length > N ? cmds[cmds.length - 1 - N] : [0, 0]; const pr = step(e, old); const inn = yk.map((s, i) => s - d.cE[i].reduce((q, c, j) => q + c * pr[j], 0)); e = pr.map((p, i) => p + d.l[i].reduce((s, l, j) => s + l * inn[j], 0)); }
      const b = [e[10], e[11]]; let x: number[];
      if (o.geo || o.walk) { x = e.slice(); for (let j = 0; j < N; j++) { const back = N - j; x = step(x, cmds.length >= back ? cmds[cmds.length - back] : [0, 0]); } }
      else { x = d.phiN.map((row) => row.reduce((s, a, j) => s + a * e[j], 0)); for (let j = 0; j < N; j++) { const back = N - j, u = cmds.length >= back ? cmds[cmds.length - back] : [0, 0]; for (let i = 0; i < 10; i++) x[i] += d.pred[j][i][0] * (u[0] + b[0]) + d.pred[j][i][1] * (u[1] + b[1]); } }
      x = x.slice(0, 10); const C = d.cE.map((r) => r.slice(0, 10)); fore.push(C.map((r) => r.reduce((s, c, j) => s + c * x[j], 0))); if (fore.length > N + 1) fore.shift();
      let xs = x;
      if (o.sur && fore.length > N && senses.length > N) { const miss = senses[0].map((s, i) => s - fore[0][i]); xs = x.slice(); const dT = miss[0], dTd = miss[1], dP = dT - miss[5], dPd = dTd - miss[6]; xs[2] += dT; xs[3] += dTd; xs[0] += dP; xs[1] += dPd; }
      // the law, today's gains and aim, at this belief
      let ref = { x: new Array(10).fill(0), u: [0, 0] }; const tb = Math.tan(k.bank); const st = steadyTurn(d.phi, d.gamma, Math.abs(k.bank) > 1e-6 ? tb : k.bank, k.twist); const f = Math.abs(k.bank) > 1e-6 ? k.bank / tb : 1; ref = { x: st.x.map((q, i) => (i === 0 || i === 2 || i === 8 ? q * f : q)), u: [st.u[0] * f, st.u[1]] };
      const u0 = ref.u[0] - (o.walk ? 0 : b[0]) - d.k[0].reduce((s, g, j) => s + g * (xs[j] - ref.x[j]), 0);
      res.push([k.q, ...xs.map((q) => Number(q.toFixed(5))), Number(b[0].toFixed(4)), Number(b[1].toFixed(3)), Number(u0.toFixed(5))]); cmds.push(k.sent); if (cmds.length > N + 1) cmds.shift();
    }
    console.log(JSON.stringify({ id: ride.id, v: name, r: res }));
  }
}
