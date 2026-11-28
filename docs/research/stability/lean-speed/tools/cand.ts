/**
 * 3.6l item 5 and the gate (README §0.2 item 5, §0.3): the candidates C1–C4 as registered, each at the 12 points with the
 * bench's ask at rail 0 and with the schedule's rail, gated case by case against the shipped design.
 *
 *   npx rolldown docs/research/stability/lean-speed/tools/cand.ts -o <s>/cand.mjs --format esm && node <s>/cand.mjs <out.json> > results/cand.md
 */
import { writeFileSync } from 'node:fs';
import { D, G, H, HIS, Replica, SPEEDS, STANCES, askTarget, blendOf, factory, steadyTurn, type Any, type Ctx, type Design, type DesignWeights } from './lib';
import { SHIPPED, evaluate, f1, gate, summary, SUMMARY_HEAD, type Config, type Row } from './evalLib';

const S = -1;
const say = (s = '') => console.log(s);
const out: Any = {};
const RAILS: ('zero' | 'schedule')[] = ['zero', 'schedule'];
const ship = evaluate(SHIPPED, RAILS);
out.shipped = ship;
/** The 'tan' steady turn for a lean toward the steer (`tick`'s own). */
function steadyTan(d: Design, lean: number): { x: number[]; u: number[] } {
  const bank = S * lean;
  if (Math.abs(bank) <= 1e-6) return steadyTurn(d.phi, d.gamma, bank, 0);
  const t = steadyTurn(d.phi, d.gamma, Math.tan(bank), 0);
  const f = bank / Math.tan(bank);
  return { x: t.x.map((v, i) => (i === 0 || i === 2 || i === 8 ? v * f : v)), u: [t.u[0] * f, t.u[1]] };
}
/** σ(t): the lean asked over the full stick's target at this speed (the stick's eased share; its return after). */
const sigma = (c: Ctx) => c.ask / askTarget(c.speed);
const configs: Config[] = [];

// ---- C1, A2: the stick on the ankle's rest; the body over the feet; no lean or turn target.
const A2W: DesignWeights = { ...HIS, turnFree: true };
const a2Knobs = {
  q: (q: number[][], y: Any) => {
    // The bank's and the roll's absolute costs replaced: e_b = θ − (v/g) r at the bank's scale, e_a = θ − φ − δ at the roll's.
    const sb = HIS.stateScale[2], sr = HIS.stateScale[0];
    q[2][2] = 0; q[0][0] = 0;
    const eb = new Array<number>(q.length).fill(0); eb[2] = 1; eb[4] = -y.speed / G;
    const ea = new Array<number>(q.length).fill(0); ea[2] = 1; ea[0] = -1; ea[8] = -1;
    for (let i = 0; i < q.length; i += 1) for (let j = 0; j < q.length; j += 1) q[i][j] += (eb[i] * eb[j]) / (sb * sb) + (ea[i] * ea[j]) / (sr * sr);
  },
};
const a2f = factory(A2W, a2Knobs, 'A2');
/** The plant's own equilibrium with the ankle's rest command at `ua`, the twist at nothing, the rates nothing. */
function equilibrium(d: Design, ua: number): { x: number[]; u: number[] } {
  const n = d.phi.length;
  const free = [0, 2, 4, 5, 7, 8, 9];
  const cols = free.length + 1;
  const m = Array.from({ length: n }, () => new Array<number>(cols).fill(0));
  const rhs = new Array<number>(n).fill(0);
  for (let i = 0; i < n; i += 1) {
    free.forEach((j, c) => { m[i][c] = d.phi[i][j] - (i === j ? 1 : 0); });
    m[i][free.length] = d.gamma[i][1];
    rhs[i] = -d.gamma[i][0] * ua;
  }
  // Least squares by the normal equations.
  const ata = Array.from({ length: cols }, (_, a) => Array.from({ length: cols }, (_, b) => m.reduce((s, row) => s + row[a] * row[b], 0)));
  const atb = Array.from({ length: cols }, (_, a) => m.reduce((s, row, i) => s + row[a] * rhs[i], 0));
  for (let c = 0; c < cols; c += 1) {
    let p = c;
    for (let r = c + 1; r < cols; r += 1) if (Math.abs(ata[r][c]) > Math.abs(ata[p][c])) p = r;
    [ata[c], ata[p]] = [ata[p], ata[c]]; [atb[c], atb[p]] = [atb[p], atb[c]];
    for (let r = c + 1; r < cols; r += 1) { const f = ata[r][c] / ata[c][c]; for (let k = c; k < cols; k += 1) ata[r][k] -= f * ata[c][k]; atb[r] -= f * atb[c]; }
  }
  const z = new Array<number>(cols).fill(0);
  for (let r = cols - 1; r >= 0; r -= 1) { let s = atb[r]; for (let k = r + 1; k < cols; k += 1) s -= ata[r][k] * z[k]; z[r] = s / ata[r][r]; }
  const x = new Array<number>(n).fill(0);
  free.forEach((j, c) => { x[j] = z[c]; });
  return { x, u: [ua, z[free.length]] };
}
for (const A of [0.05, 0.10, 0.15, 0.20]) {
  configs.push({
    name: `C1 A2, offset ${A.toFixed(2)} rad`,
    make: () => new Replica(a2f, {
      reference: (_ref, d, _xh, c) => {
        const sign = Math.sign(steadyTan(d, 0.5).u[0]);
        return equilibrium(d, sign * A * sigma(c));
      },
    }),
    loop: (dp, v, r) => blendOf(a2f, v, dp, r),
  });
}
// ---- C2a, a held rail lead; C2b, a lead in time.
const lead = (dphi: number) => (ref: { x: number[]; u: number[] }) => { const x = ref.x.slice(); const u = ref.u.slice(); x[0] += dphi; x[8] -= dphi; u[0] -= dphi; return { x, u }; };
for (const deg of [2, 4, 6]) configs.push({ name: `C2a held rail lead ${deg}°`, make: () => new Replica(factory(HIS), { reference: (ref, _d, _xh, c) => lead(S * (deg / D) * sigma(c))(ref) }) });
const leadLean = (c: Ctx, tau: number) => {
  const rate = (c.ask - c.prevAsk) / H;
  const l = c.ask + tau * rate;
  return Math.max(Math.min(c.ask, c.target), Math.min(Math.max(c.ask, c.target), l));
};
for (const tau of [0.1, 0.2, 0.3]) configs.push({ name: `C2b rail lead in time ${tau} s`, make: () => new Replica(factory(HIS), { reference: (ref, d, _xh, c) => lead(steadyTan(d, leadLean(c, tau)).x[0] - steadyTan(d, c.ask).x[0])(ref) }) });
// ---- C3a, the reference with its own rates; C3b, with the feed-forward along it.
configs.push({
  name: 'C3a the reference with its own rates', make: () => {
    let prev: number[] | undefined;
    return new Replica(factory(HIS), { reference: (ref) => { const x = ref.x.slice(); if (prev) { x[3] = (ref.x[2] - prev[2]) / H; x[1] = (ref.x[0] - prev[0]) / H; } prev = ref.x.slice(); return { x, u: ref.u }; } });
  },
});
configs.push({
  name: 'C3b C3a with the feed-forward along it', make: () => {
    let prev: number[] | undefined;
    return new Replica(factory(HIS), {
      reference: (ref, d, _xh, c) => {
        const x = ref.x.slice();
        if (prev) { x[3] = (ref.x[2] - prev[2]) / H; x[1] = (ref.x[0] - prev[0]) / H; }
        // The next reference, from the ask's next value extrapolated causally (no further than the target).
        const nextAsk = Math.max(Math.min(c.ask, c.target), Math.min(Math.max(c.ask, c.target), c.ask + (c.ask - c.prevAsk)));
        const nx = steadyTan(d, nextAsk).x.slice();
        nx[3] = (nx[2] - ref.x[2]) / H; nx[1] = (nx[0] - ref.x[0]) / H;
        const qd = HIS.stateScale.map((s) => 1 / (s * s)).concat([0, 0]);
        const want = nx.map((v, i) => v - d.phi[i].reduce((s, p, j) => s + p * x[j], 0));
        let a = 0, b = 0, cc = 0, r0 = 0, r1 = 0;
        for (let i = 0; i < 10; i += 1) { const g0 = d.gamma[i][0], g1 = d.gamma[i][1], w = qd[i]; a += w * g0 * g0; b += w * g0 * g1; cc += w * g1 * g1; r0 += w * g0 * want[i]; r1 += w * g1 * want[i]; }
        const det = a * cc - b * b;
        const u = det !== 0 ? [(cc * r0 - b * r1) / det, (a * r1 - b * r0) / det] : ref.u;
        prev = ref.x.slice();
        return { x, u };
      },
    });
  },
});
// ---- C4, the weights searched (729): pre-screened at rail 0, then the kept one gated in full.
function screen(w: DesignWeights): { rows: Row[]; least: number; ok: boolean } {
  const cfg: Config = { name: 'c4', make: () => new Replica(factory(w)), loop: (dp, v, r) => blendOf(factory(w), v, dp, r) };
  // Lines 2–3 first (cheap), the loop's damping only for survivors.
  const quick = evaluate({ ...cfg, loop: undefined }, ['zero']);
  const g0 = gate(quick, ship);
  const least = Math.min(...g0.map((g) => g.ratio));
  const ok23 = g0.every((g) => g.wrongYaw && g.wrongHead && g.ankle && g.feet && g.settled);
  if (!ok23) return { rows: quick, least, ok: false };
  const full = evaluate(cfg, ['zero']);
  const g1 = gate(full, ship);
  return { rows: full, least, ok: g1.every((g) => g.damping) };
}
const FS = [0.5, 1, 2];
const searched: { f: number[]; least: number; ok: boolean; mean: number }[] = [];
const t0 = Date.now();
for (let n = 0; n < 729; n += 1) {
  const f = [0, 1, 2, 3, 4, 5].map((i) => FS[Math.floor(n / 3 ** i) % 3]);
  if (f.every((x) => x === 1)) continue;
  const w = { ...HIS, stateScale: HIS.stateScale.map((v, i) => (i < 6 ? v * f[i] : v)) };
  const s = screen(w);
  const mean = s.rows.reduce((a, r) => a + r.m.bank['0.5'], 0) / s.rows.reduce((a, r) => a + ship.find((x) => x.stance === r.stance && x.speed === r.speed && x.rail === 'zero')!.m.bank['0.5'], 0);
  searched.push({ f, least: s.least, ok: s.ok, mean });
  if (n % 50 === 0) console.error(`C4 ${n}/729 ${((Date.now() - t0) / 1000).toFixed(0)} s`);
}
out.c4 = searched;
const okOnes = searched.filter((s) => s.ok).sort((a, b) => b.least - a.least);
const fastest = [...searched].sort((a, b) => b.least - a.least);
const best = okOnes[0];
if (best) {
  const w = { ...HIS, stateScale: HIS.stateScale.map((v, i) => (i < 6 ? v * best.f[i] : v)) };
  configs.push({ name: `C4 weights × [${best.f.join(', ')}] on φ, φ̇, θ, θ̇, r, β`, make: () => new Replica(factory(w)), loop: (dp, v, r) => blendOf(factory(w), v, dp, r) });
}

// ---- Every candidate gated in full.
say('# 3.6l item 5 and the gate: the candidates on the picture');
say('');
say('*The 12 points (tall 0 m, Compress 0.30 m, the tuck 0.45 m × 6, 7, 8, 9.5 m/s), the bench\'s ask, at rail 0 and with the schedule\'s rail: 24 cases per candidate, each against the shipped design at the same case (README §0.3).*');
say('');
say('## The summary (rail 0)');
say('');
say(SUMMARY_HEAD);
say(summary('**shipped**', ship, ship));
const gates: Any = {};
for (const c of configs) {
  const t1 = Date.now();
  const rows = evaluate(c, RAILS);
  out[c.name] = rows;
  gates[c.name] = gate(rows, ship);
  say(summary(c.name, rows, ship));
  console.error(`${c.name}: ${((Date.now() - t1) / 1000).toFixed(1)} s`);
}
say('');
say('## The gate, line by line (cases passing of 24)');
say('');
say('| candidate | 1 faster (≥ 1.5×): least ratio | 2 wrong way: yaw rate, heading | 3 ankle, feet | 4 damping, settled | **passes** |');
say('| --- | --- | --- | --- | --- | --- |');
for (const c of configs) {
  const g = gates[c.name] as Any[];
  const n = (k: string) => g.filter((x) => x[k]).length;
  say(`| ${c.name} | ${n('faster')} (${f1(Math.min(...g.map((x) => x.ratio)), 2)}) | ${n('wrongYaw')}, ${n('wrongHead')} | ${n('ankle')}, ${n('feet')} | ${n('damping')}, ${n('settled')} | **${n('pass')} of 24** |`);
}
say('');
say('## C4\'s search (729 − 1 designs, rail 0)');
say('');
say(`- meeting lines 2–4 at all 12 points: ${okOnes.length}; the five with the largest least ratio θ(+0.5)/shipped among them:`);
for (const s of okOnes.slice(0, 5)) say(`  - × [${s.f.join(', ')}]: least ${f1(s.least, 3)}, mean ${f1(s.mean, 3)}`);
say(`- the five fastest whatever lines 2–4 (least ratio):`);
for (const s of fastest.slice(0, 5)) say(`  - × [${s.f.join(', ')}]: least ${f1(s.least, 3)}, mean ${f1(s.mean, 3)}, lines 2–4 ${s.ok ? 'met' : 'not met'}`);
say(`- the largest least ratio of any design meeting lines 2–4: ${best ? f1(best.least, 3) : '—'}; of any design at all: ${f1(fastest[0].least, 3)}`);
// The per-case table for every candidate: the ratio and what fails.
say('');
say('## Per case (ratio θ(+0.5)/shipped; the lines it fails: 1 faster, 2y yaw rate, 2h heading, 3a ankle, 3f feet, 4d damping, 4s settled)');
say('');
say(`| candidate | ${STANCES.flatMap((st) => SPEEDS.map((v) => `${st.name} ${v}`)).join(' | ')} |`);
say(`| --- | ${STANCES.flatMap(() => SPEEDS.map(() => '---')).join(' | ')} |`);
for (const c of configs) for (const rail of RAILS) {
  const g = (gates[c.name] as Any[]).filter((x) => x.rail === rail);
  const cell = (x: Any) => `${f1(x.ratio, 2)}${x.pass ? ' ✓' : ` ${[!x.faster && '1', !x.wrongYaw && '2y', !x.wrongHead && '2h', !x.ankle && '3a', !x.feet && '3f', !x.damping && '4d', !x.settled && '4s'].filter(Boolean).join(',')}`}`;
  say(`| ${c.name}, ${rail === 'zero' ? 'rail 0' : 'schedule'} | ${STANCES.flatMap((st) => SPEEDS.map((v) => cell(g.find((x) => x.stance === st.name && x.speed === v)))).join(' | ')} |`);
}
writeFileSync(process.argv[2] ?? '/dev/null', JSON.stringify({ ...out, gates }));
