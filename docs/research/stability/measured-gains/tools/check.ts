/**
 * 3.6o's controls (README §0.1), run before any candidate: the gain path, the fitted plant's identity, the harness
 * against 3.6l's, today's rows on both pictures, today's and A2's closure on S0, and the timing.
 *
 *   npx rolldown docs/research/stability/measured-gains/tools/check.ts -o <s>/check.mjs --format esm --platform node
 *   node <s>/check.mjs <twins dir> > docs/research/stability/measured-gains/results/check.txt   (from the worktree root)
 */
import { scheduledDesign } from '../../../../../src/physics/predictiveBalance';
import { buildPlant, discreteOf } from '../../board-fit/fitLib';
import { hisPlant, measure, run, shipped } from '../../lean-speed/tools/lib';
import {
  CAP, DEPTH, HIS, SPEEDS, STANCES, ZERO, a2Factory, baseDesign, candFactory, dampingOf, f, fittedAt, fitOf, loadS0, runOn, s0Of, same,
  stanceRow, todayFactory, type StanceName,
} from './glib';

const say = (s = '') => console.log(s);
const maxDiff = (a: number[][], b: number[][]) => Math.max(...a.map((row, i) => Math.max(...row.map((v, j) => Math.abs(v - b[i][j])))));
say('# 3.6o controls');
say('');
// 1. The gain path.
let worst = 0, n = 0;
const ident = candFactory(same(ZERO));
for (const s of [4, 6, 7, 8, 9.5, 12]) for (const d of [0, 0.195, 0.3, 0.45]) for (const r of [0, 10, 15, 40].map((x) => (x * Math.PI) / 180)) {
  const a = scheduledDesign(s, d, r, HIS), b = baseDesign(s, d, r), c = ident(s, d, r);
  for (const k of ['phi', 'gamma', 'k', 'phiE', 'gammaE', 'l', 'phiN'] as const) worst = Math.max(worst, maxDiff(a[k], b[k]), maxDiff(a[k], c[k]));
  n += 1;
}
say(`1. the gain path: ${n} knots; scheduledDesign(HIS) vs baseDesign vs candFactory(today's weights): max |Δ| ${worst} over Φ, Γ, K, Φe, Γe, L, Φ^N`);
// 2. The fitted plant's identity.
let w2 = 0;
for (const s of SPEEDS) for (const st of STANCES) for (const r of [0, CAP]) {
  const a = discreteOf(buildPlant(s, st.depth, r, {})), p = hisPlant(s, st.depth, r), b = discreteOf(p);
  w2 = Math.max(w2, maxDiff(a.phi, b.phi), maxDiff(a.gamma, b.gamma));
}
say(`2. buildPlant with every multiplier 1 vs hisPlant: max |Δ| ${w2} over Φ, Γ (12 points × rail 0 and 12°)`);
for (const st of ['tall', 'Compress', 'tuck'] as StanceName[]) {
  const fo = fitOf(st);
  say(`   ${st}: edges ${fo.edges.join(', ')}; the knots 6/7/8 take bin 1, 9.5 takes bin ${SPEEDS.map((v) => (v < fo.edges[0] ? 1 : v < fo.edges[1] ? 2 : 3)).join('/')}`);
}
// 3. The harness against 3.6l's.
let w3 = 0;
for (const st of STANCES) for (const v of SPEEDS) for (const rail of ['zero', 'schedule'] as const) {
  const a = measure(run({ depth: st.depth, speed: v, ask: 'bench', rail }, shipped()));
  const b = runOn(st.name as StanceName, v, rail, 'today', todayFactory).m;
  for (const k of ['minYaw05', 'minHead05', 'clampTicks', 'overBound', 'settled'] as const) w3 = Math.max(w3, Math.abs(a[k] - b[k]));
  w3 = Math.max(w3, Math.abs(a.bank['0.5'] - b.bank['0.5']), Math.abs(a.bank['1.0'] - b.bank['1.0']));
}
say(`3. runOn(today's picture, today's gains) vs 3.6l's run with the shipped controller: max |Δ| ${w3} (24 runs; θ(+0.5, +1.0), wrong way, clamp, feet, settled)`);
// 4. Today's rows.
say('');
say('4. today\'s gains: the loop\'s least damping (closedLoop, 6 ticks) on today\'s picture and on the fitted picture; the bench\'s ask on both');
say('');
say('| stance | v m/s | ζ today\'s picture rail 0 / 12° | ζ fitted picture rail 0 / 12° (f Hz) | fitted: largest |z| | θ(+0.5) deg today / fitted (rail 0) | min yaw rate deg/s today / fitted | min heading deg today / fitted | ankle, twist, feet ticks today / fitted (rail 0; schedule) |');
say('| --- | --- | --- | --- | --- | --- | --- | --- | --- |');
const t0 = Date.now();
for (const st of ['tall', 'Compress', 'tuck'] as StanceName[]) {
  const r = stanceRow(st, todayFactory);
  for (const p of r.points) {
    const dz = fittedAt(st, p.v, 0), dc = fittedAt(st, p.v, CAP);
    const lz = dampingOf(dz, baseDesign(p.v, DEPTH[st], 0)), lc = dampingOf(dc, baseDesign(p.v, DEPTH[st], 0));
    void lc;
    const a = p.runs['today|zero'], b = p.runs['fitted|zero'], as = p.runs['today|schedule'], bs = p.runs['fitted|schedule'];
    say(`| ${st} | ${p.v} | ${f(p.zP[0])} / ${f(p.zP[1])} | ${f(p.zF[0])} / ${f(p.zF[1])} (${f(lz.frequency, 2)}) | ${f(lz.maxRadius, 4)} | ${f(a.bank05 * 1, 2)} / ${f(b.bank05, 2)} | ${f(a.minYaw05, 2)} / ${f(b.minYaw05, 2)} | ${f(a.minHead05, 3)} / ${f(b.minHead05, 3)} | ${a.ankle},${a.twist},${a.feet} / ${b.ankle},${b.twist},${b.feet}${b.diverged ? ' (diverged)' : ''}; ${as.ankle},${as.twist},${as.feet} / ${bs.ankle},${bs.twist},${bs.feet}${bs.diverged ? ' (diverged)' : ''} |`);
  }
}
const t1 = Date.now();
say('');
say(`   timing: three stance rows (checks 1, 3, 4, 5) in ${((t1 - t0) / 1000).toFixed(2)} s`);
// 5. S0.
const dir = process.argv[2];
if (dir) {
  const bases = loadS0(dir);
  const t2 = Date.now();
  const a = s0Of(bases, todayFactory);
  const t3 = Date.now();
  const b = s0Of(bases, a2Factory());
  say(`5. S0 (${bases.length} bases): today's gains ζ Compress ${f(a.Compress!.zeta)} (${a.Compress!.n}), tuck ${f(a.tuck!.zeta)} (${a.tuck!.n}), tall ${f(a.tall!.zeta)} (${a.tall!.n}); 3.6l: −0.051, −0.014, −0.078`);
  say(`   A2's gains: Compress ${f(b.Compress!.zeta)}, tuck ${f(b.tuck!.zeta)}, tall ${f(b.tall!.zeta)}; 3.6l: +0.279, +0.230, +0.169`);
  say(`   timing: one S0 closure of every stance in ${((t3 - t2) / 1000).toFixed(2)} s`);
}
