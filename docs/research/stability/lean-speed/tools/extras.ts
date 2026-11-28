/**
 * 3.6l, reported beside the gate (deciding nothing): the shipped design's twist in the lean-in; A2's own equilibrium
 * leans (how far each offset asks); the comparison with Forsyth et al. 2024 (99° of heading in 0.96 s; about 42° of rail
 * set in about half a second) on the picture.
 *
 *   npx rolldown docs/research/stability/lean-speed/tools/extras.ts -o <s>/extras.mjs --format esm && node <s>/extras.mjs <lp.json> > results/extras.md
 */
import { readFileSync } from 'node:fs';
import { D, H, HIS, Replica, SPEEDS, STANCES, factory, fmt, measure, run, scheduledDesign, shipped, steadyTurn, type Any } from './lib';

const S = -1;
const say = (s = '') => console.log(s);
const lp = JSON.parse(readFileSync(process.argv[2], 'utf8'));
say('# 3.6l: beside the gate (deciding nothing)');
say('');
say('## 1. The shipped design\'s twist in the lean-in (bench, rail 0)');
say('');
say('*The largest |u_t| sent, N·m, over 0–0.5 s and over 0–1.0 s; the best plan\'s at c = 1 (both commands) beside it.*');
say('');
say('| stance, speed | shipped 0–0.5 s | shipped 0–1.0 s | the plan at c = 1, 0–0.5 s |');
say('| --- | --- | --- | --- |');
for (const st of STANCES) for (const v of SPEEDS) {
  const tr = run({ depth: st.depth, speed: v, ask: 'bench', rail: 'zero' }, shipped());
  let a = 0, b = 0;
  for (let k = 0; k < 60; k += 1) { const t = Math.abs(tr.u[k][1]); if (k <= 30) a = Math.max(a, t); b = Math.max(b, t); }
  say(`| ${st.name} ${v} | ${fmt(a)} | ${fmt(b)} | ${fmt(lp[`both commands, the feet's bound|${st.name}|${v}|1`].maxTwist)} |`);
}
say('');
say('## 2. A2\'s own turn: the equilibrium lean each offset makes (rail 0), and its lean at +0.5 / +1.0 / +1.5 s');
say('');
say('*θ_eq: the body\'s bank in the plant\'s own equilibrium with the ankle\'s rest command at the offset (deg toward the steer), against the shipped target (the bench\'s ask). The lean reached is the C1 run\'s (bench\'s ask, rail 0).*');
say('');
say('| stance, speed | the ask\'s target | θ_eq at 0.05 / 0.10 / 0.15 / 0.20 rad | C1 0.20: θ +0.5 / +1.0 / +1.5 s |');
say('| --- | --- | --- | --- |');
const cand = process.argv[3] ? JSON.parse(readFileSync(process.argv[3], 'utf8')) : undefined;
for (const st of STANCES) for (const v of SPEEDS) {
  const d = scheduledDesign(v, st.depth, 0, HIS);
  // The equilibrium per unit ankle rest, by the same least squares as C1's reference (u_a fixed, the twist at nothing).
  const n = 10, free = [0, 2, 4, 5, 7, 8, 9], cols = free.length + 1;
  const m = Array.from({ length: n }, (_, i) => [...free.map((j) => d.phi[i][j] - (i === j ? 1 : 0)), d.gamma[i][1]]);
  const rhs = Array.from({ length: n }, (_, i) => -d.gamma[i][0]);
  const ata = Array.from({ length: cols }, (_, a) => Array.from({ length: cols }, (_, b) => m.reduce((s, row) => s + row[a] * row[b], 0)));
  const atb = Array.from({ length: cols }, (_, a) => m.reduce((s, row, i) => s + row[a] * rhs[i], 0));
  for (let c = 0; c < cols; c += 1) { let p = c; for (let r = c + 1; r < cols; r += 1) if (Math.abs(ata[r][c]) > Math.abs(ata[p][c])) p = r; [ata[c], ata[p]] = [ata[p], ata[c]]; [atb[c], atb[p]] = [atb[p], atb[c]]; for (let r = c + 1; r < cols; r += 1) { const f = ata[r][c] / ata[c][c]; for (let k = c; k < cols; k += 1) ata[r][k] -= f * ata[c][k]; atb[r] -= f * atb[c]; } }
  const z = new Array<number>(cols).fill(0);
  for (let r = cols - 1; r >= 0; r -= 1) { let s = atb[r]; for (let k = r + 1; k < cols; k += 1) s -= ata[r][k] * z[k]; z[r] = s / ata[r][r]; }
  const sign = Math.sign(steadyTurn(d.phi, d.gamma, Math.tan(S * 0.5), 0).u[0]);
  const perRad = S * z[1] * sign * D; // θ_eq toward the steer per rad of offset in the steady turn's sign
  const tgt = Math.min(50, Math.atan((v * v) / (9.81 * 4.5)) * D);
  const rows = cand?.['C1 A2, offset 0.20 rad'] as Any[] | undefined;
  const r = rows?.find((x) => x.stance === st.name && x.speed === v && x.rail === 'zero');
  say(`| ${st.name} ${v} | ${fmt(tgt)} | ${[0.05, 0.1, 0.15, 0.2].map((a) => fmt(perRad * a)).join(' / ')} | ${r ? `${fmt(r.m.bank['0.5'])} / ${fmt(r.m.bank['1.0'])} / ${fmt(r.m.bank['1.5'])}` : '—'} |`);
}
say('');
say('## 3. Against Forsyth et al. 2024 (99° of heading in 0.96 s; about 42° of rail in about half a second)');
say('');
say('*On the picture (constant speed, flat water, rail 0 and the schedule\'s rail), the held ask: the heading at +0.96 s (deg toward the steer, from the stick going full) and the rail (the board\'s roll) at +0.5 s; and the yaw rate at +0.96 s. The plan is the c = 1 plan to +0.5 s only.*');
say('');
say('| stance, speed | shipped rail 0: ψ(+0.96), φ(+0.5), r(+0.96) | shipped schedule: ψ, φ, r | C3a (rates) rail 0: ψ, φ, r | the plan c = 1: θ(+0.5), its ψ(+0.5) |');
say('| --- | --- | --- | --- | --- |');
for (const st of STANCES) for (const v of SPEEDS) {
  const cells: string[] = [];
  for (const [ctl, rail] of [[() => shipped(), 'zero'], [() => shipped(), 'schedule'], [() => { let prev: number[] | undefined; return new Replica(factory(HIS), { reference: (ref) => { const x = ref.x.slice(); if (prev) { x[3] = (ref.x[2] - prev[2]) / H; x[1] = (ref.x[0] - prev[0]) / H; } prev = ref.x.slice(); return { x, u: ref.u }; } }); }, 'zero']] as const) {
    const tr = run({ depth: st.depth, speed: v, ask: 'held', rail: rail as Any }, (ctl as Any)());
    const mm = measure(tr);
    let psi = 0;
    for (let k = 1; k <= 58; k += 1) psi += (H * (S * tr.x[k - 1][4] + S * tr.x[k][4]) * D) / 2;
    const psi96 = psi - 0.4 * (H * (S * tr.x[57][4] + S * tr.x[58][4]) * D) / 2; // 57.6 ticks
    cells.push(`${fmt(psi96)}, ${fmt(mm.roll['0.5'])}, ${fmt(S * tr.x[58][4] * D, 0)}`);
  }
  const p = lp[`both commands, the feet's bound|${st.name}|${v}|1`];
  let ph = 0;
  for (let k = 1; k <= 30; k += 1) ph += (H * (p.yaw[k - 1] + p.yaw[k])) / 2;
  say(`| ${st.name} ${v} | ${cells.join(' | ')} | ${fmt(p.value)}, ${fmt(ph)} |`);
}
