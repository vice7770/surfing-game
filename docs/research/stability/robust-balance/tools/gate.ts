/**
 * **3.6r's gate reader** (README §0.3): one arm's table at the 12 points, its designs at the schedule's 408 knots, and
 * the pictures reported beside (deciding nothing).
 *
 *   node <s>/gate.mjs <arm> <out prefix> [<noise logs, comma-separated> [<lqr logs>]]
 *     arm: `today` (the control) | `filter` (the given multipliers through `scheduledDesign` itself) | `picture`
 *          | `rail` (`RAIL_DIR`, once the coordinator sends 3.6q's frozen picture; not written yet)
 */
import { writeFileSync } from 'node:fs';
import { SCHEDULE_DEPTHS_DEEP, SCHEDULE_RAILS, SCHEDULE_SPEEDS, add, mul, eye, type Design } from '../../../../../src/physics/predictiveBalance';
import { eigenvalues } from '../../../../../src/physics/rollModel';
import { askTarget, scheduleRail } from '../../lean-speed/tools/lib';
import { CAP, D, HIS, armOf, f, factory, fadeF, fitF, measureM, qBoardF, r1F, railF, runOn, scheduledDesign, today, todayF, weightsOf, zetaOn, type Any, type Factory } from './r';
import { POINTS, aimAt, evalPoint, meritOf, type Row } from './gateLib';

const [armName, out, noiseArg, lqrArg] = process.argv.slice(2);
let arm: Factory;
let label = armName;
if (armName === 'today') arm = todayF;
else if (armName === 'filter') {
  const noise = noiseArg.split(',').map(Number).map(Math.exp);
  const lqr = lqrArg ? lqrArg.split(',').map(Number).map(Math.exp) : null;
  arm = factory(weightsOf(noise, lqr));
  label = `filter × [${noise.map((x) => x.toFixed(3)).join(', ')}]${lqr ? ` with the LQR's × [${lqr.map((x) => x.toFixed(3)).join(', ')}]` : ''}`;
} else if (armName === 'picture') arm = fadeF;
else if (armName === 'rail') arm = railF;
else throw new Error(`unknown arm ${armName}`);

const L: string[] = [];
const say = (s = '') => { L.push(s); console.log(s); };
const json: Any = { arm: label, rows: [], reported: [], knots: {} };
const isPic = armName === 'picture' || armName === 'rail';
const isRail = armName === 'rail';
// Amendment 1: the arm `rail` is judged at the Compress points only, with Q added to check 1b; its other points are a control.
const judged = (p: { stance: string }) => !isRail || p.stance === 'Compress';
const rows: Row[] = POINTS.map((p) => evalPoint(arm, p, { aim: isPic, ...(isRail && p.stance === 'Compress' ? { railBoard: qBoardF } : {}) }));
const mr = meritOf(rows.filter(judged));
if (isRail) {
  // The controls (amendment 1): the 0.30 m rail-0 knots equal R1's design; every other knot equals today's.
  const FIELDS = ['phi', 'gamma', 'k', 'l', 'phiE', 'gammaE', 'cE', 'phiN'] as const;
  const diff = (a: Any, b: Any): number => {
    let m = 0;
    for (const k of FIELDS) for (let i = 0; i < a[k].length; i += 1) for (let j = 0; j < a[k][i].length; j += 1) m = Math.max(m, Math.abs(a[k][i][j] - b[k][i][j]));
    for (let q = 0; q < a.pred.length; q += 1) for (let i = 0; i < a.pred[q].length; i += 1) for (let j = 0; j < a.pred[q][i].length; j += 1) m = Math.max(m, Math.abs(a.pred[q][i][j] - b.pred[q][i][j]));
    return m;
  };
  let mr1 = 0, n1 = 0, mt = 0, nt = 0;
  for (const s2 of SCHEDULE_SPEEDS) for (const dp of SCHEDULE_DEPTHS_DEEP) for (const r of SCHEDULE_RAILS) {
    if (dp === 0.3 && r === 0) { mr1 = Math.max(mr1, diff(railF(s2, dp, r), r1F(s2, dp, r))); n1 += 1; }
    if (dp !== 0.3) { mt = Math.max(mt, diff(railF(s2, dp, r), scheduledDesign(s2, dp, r, HIS))); nt += 1; }
  }
  // The tall and tuck points against today's design's rows.
  let mrow = 0;
  rows.forEach((r, i) => {
    if (judged(r)) return;
    const t = evalPoint(todayF, POINTS[i], { aim: true });
    for (const k of ['z1a', 'z1b', 'z2'] as const) mrow = Math.max(mrow, Math.abs((r as Any)[k].damping - (t as Any)[k].damping));
    for (const k of ['run3', 'run4'] as const) for (let q = 0; q < 2; q += 1) { mrow = Math.max(mrow, Math.abs(r[k].bank['0.5'] - t[k].bank['0.5']), Math.abs(r[k].head['1.0'] - t[k].head['1.0']), Math.abs(r[k].clampTicks - t[k].clampTicks), Math.abs(r[k].overBound - t[k].overBound)); }
  });
  json.railControls = { r1Knots: n1, r1MaxAbs: mr1, todayKnots: nt, todayMaxAbs: mt, otherRowsMaxAbs: mrow };
}
json.rows = rows; json.merit = mr;
say(`# 3.6r gate: arm \`${label}\``);
say('');
say('*The balance closed on a linear board at a constant speed on flat water; his weights except as the arm says; the 0.1 s line (6 ticks), the muscles and the limits unchanged. Angles and rates toward the steer, deg and deg/s; x_k at k/60 s after the stick goes full; ψ the integral of the board\'s yaw rate. "Today\'s" = the shipped controller on the same board.*');
say('');
say('## Checks 1–2: the least damping (`closedLoop` with the 0.1 s line, `leastDamping`), ζ (max |z|)');
say('');
if (isRail) say(`*Amendment 1: judged at the Compress points only; check 1b also on Q at the cap (≥ 0.3). Controls: the 0.30 m rail-0 knots against R1's design, ${json.railControls.r1Knots} knots, max |Δ| = ${json.railControls.r1MaxAbs}; every other knot against \`scheduledDesign(·, his weights)\`, ${json.railControls.todayKnots} knots, max |Δ| = ${json.railControls.todayMaxAbs}; the standing-tall and tuck rows against today's design's rows, max |Δ| = ${json.railControls.otherRowsMaxAbs}.*`);
if (isRail) say('');
say(`| stance, speed | 1a on R1, rail 0 (≥ 0.2) | 1b on today\'s, the 12° cap (≥ 0.3) | 2 on today\'s, rail 0 (> 0) | today\'s design: 1a / 1b / 2 |${isRail ? ' 1b on Q, the cap (≥ 0.3) [today\'s design] |' : ''}`);
say(`| --- | --- | --- | --- | --- |${isRail ? ' --- |' : ''}`);
const todayRows = POINTS.map((p) => ({ z1a: zetaOn(todayF, r1F, p.v, p.depth, 0), z1b: zetaOn(todayF, todayF, p.v, p.depth, CAP), z2: zetaOn(todayF, todayF, p.v, p.depth, 0) }));
const zz = (z: Any, bold: boolean) => `${bold ? '**' : ''}${f(z.damping, 3)}${bold ? '**' : ''} (${f(z.maxRadius, 4)})`;
rows.forEach((r, i) => {
  const t = todayRows[i];
  const qc = isRail ? (r.z1bQ ? ` ${zz(r.z1bQ, r.z1bQ.damping < 0.3 || r.z1bQ.maxRadius >= 1)} [${f(zetaOn(todayF, qBoardF, r.v, 0.3, CAP).damping, 3)}] |` : ' — |') : '';
  say(`| ${r.stance} ${r.v} | ${zz(r.z1a, !r.checks.c1a)} | ${zz(r.z1b, r.z1b.damping < 0.3 || r.z1b.maxRadius >= 1)} | ${zz(r.z2, !r.checks.c2)} | ${f(t.z1a.damping, 3)} / ${f(t.z1b.damping, 3)} / ${f(t.z2.damping, 3)} |${qc}`);
});
say('');
say('## Check 3: today\'s picture, the schedule\'s rail, the bench\'s ask — arm (today\'s)');
say('');
say('| stance, speed | θ(+0.5 s) | ψ(+1.0 s) | least ψ 0–0.5 s (≥ today\'s − 2°) | most negative r 0–0.5 s | ψ(+1.5 s) | θ(+1.0 s) | lean / heading / wrong way |');
say('| --- | --- | --- | --- | --- | --- | --- | --- |');
const yn = (b: boolean) => (b ? 'yes' : '**no**');
for (const r of rows) {
  const a = r.run3, t = r.t3;
  say(`| ${r.stance} ${r.v} | ${f(a.bank['0.5'], 2)} (${f(t.bank['0.5'], 2)}) | ${f(a.head['1.0'], 2)} (${f(t.head['1.0'], 2)}) | ${f(a.minHead05, 2)} (${f(t.minHead05, 2)}) | ${f(a.minYaw05, 1)} (${f(t.minYaw05, 1)}) | ${f(a.head['1.5'], 2)} (${f(t.head['1.5'], 2)}) | ${f(a.bank['1.0'], 2)} (${f(t.bank['1.0'], 2)}) | ${yn(r.checks.c3l)} / ${yn(r.checks.c3h)} / ${yn(r.checks.c3w)} |`);
}
say('');
say('## Check 4: ticks at the ankle\'s clamp / the twist\'s clamp / over the feet\'s bound, arm (today\'s), over 600 ticks');
say('');
say('| stance, speed | today\'s picture, the schedule\'s rail | R1, rail 0 | R1 rail 0: θ(+0.5 s) / ψ(+1.0 s) / least ψ 0–0.5 s | ankle / twist / feet |');
say('| --- | --- | --- | --- | --- |');
for (const r of rows) {
  const c = (m: Any) => `${m.clampTicks} / ${m.twistClampTicks} / ${m.overBound}`;
  say(`| ${r.stance} ${r.v} | ${c(r.run3)} (${c(r.t3)}) | ${c(r.run4)} (${c(r.t4)}) | ${f(r.run4.bank['0.5'], 1)} (${f(r.t4.bank['0.5'], 1)}) / ${f(r.run4.head['1.0'], 1)} (${f(r.t4.head['1.0'], 1)}) / ${f(r.run4.minHead05, 2)} (${f(r.t4.minHead05, 2)}) | ${yn(r.checks.c4a)} / ${yn(r.checks.c4t)} / ${yn(r.checks.c4f)} |`);
}
if (isPic) {
  say('');
  say('## Check 5 (`picture`): the aim for the bench\'s largest ask at the schedule\'s rail — arm (today\'s blend\'s slip)');
  say('');
  say('| stance, speed | rail, ask | u_a ref, rad | δ ref, rad | u_t ref, N·m | feet\'s torque / bound | slip β ref, deg (today\'s) | holds |');
  say('| --- | --- | --- | --- | --- | --- | --- | --- |');
  for (const r of rows) {
    const a = r.aim!;
    say(`| ${r.stance} ${r.v} | ${f(a.railDeg)}°, ${f(a.askDeg)}° | ${f(a.ua, 3)} | ${f(a.delta, 3)} | ${f(a.ut, 1)} | ${f(Math.abs(a.T) / a.B, 2)} | ${f(-a.beta * D, 2)} (${f(-a.todayBeta * D, 2)}) | ${a.ok ? 'yes' : `**no** (${[!a.ankleOk && 'ankle', !a.twistOk && 'twist', !a.feetOk && 'feet'].filter(Boolean).join(', ')})`} |`);
  }
  // Reported: today's own aim at the same point, and the arm's aim at rail 0 with the largest ask (unreachable in the game).
  json.aimReported = POINTS.map((p) => ({ stance: p.stance, v: p.v, todayAtSchedule: aimAt(todayF, p, scheduleRail(p.v, askTarget(p.v))), armAtRail0: aimAt(arm, p, 0) }));
  say('');
  if (isRail) say('\n3.6q measured the game\'s board slipping −0.69° toward the steer in Compress in the steer (−0.53° the tuck, −0.67° tall; tS 1.25–2.0, Big seeds 1–3; 3.6q §4), against the aims\' slip above.');
  say(`Beside (deciding nothing): today's own aim at the same rail holds at ${json.aimReported.filter((x: Any) => x.todayAtSchedule.ok).length} of 12 points; the arm's aim at rail 0 with the largest ask (a pair the game never reaches: its rail follows the lean asked) holds at ${json.aimReported.filter((x: Any) => x.armAtRail0.ok).length} of 12.`);
}
say('');
say('## The verdict');
say('');
say('| stance, speed | 1a | 1b | 2 | 3 lean / heading / wrong way | 4 ankle / twist / feet | 5 | passes |');
say('| --- | --- | --- | --- | --- | --- | --- | --- |');
for (const r of rows) say(`| ${r.stance} ${r.v} | ${yn(r.checks.c1a)} | ${yn(r.checks.c1b)} | ${yn(r.checks.c2)} | ${yn(r.checks.c3l)} / ${yn(r.checks.c3h)} / ${yn(r.checks.c3w)} | ${yn(r.checks.c4a)} / ${yn(r.checks.c4t)} / ${yn(r.checks.c4f)} | ${isPic ? yn(r.checks.c5) : '—'} | ${r.pass ? '**yes**' : 'no'} |`);
const nj = rows.filter(judged).length;
const n = rows.filter((r) => judged(r) && r.pass).length;
say('');
say(`**${n} of ${nj} ${isRail ? 'Compress ' : ''}points pass; the arm ${n === nj ? '**passes**' : 'fails'} the gate** (merit ${mr.merit.toFixed(3)}, at ${mr.worst}).${isRail ? ' The standing-tall and tuck rows are today\'s (a control), not judged.' : ''}`);
if (isRail) {
  // Reported: check 3's run on Q itself at the schedule's rail, the arm and today's, the Compress points.
  say('');
  say('## Reported (amendment 1): check 3\'s run on Q itself, the schedule\'s rail, the bench\'s ask — arm (today\'s), Compress');
  say('');
  say('| speed | θ(+0.5 s) | ψ(+1.0 s) | least ψ 0–0.5 s | most negative r 0–0.5 s | ψ(+1.5 s) | ankle / twist / feet ticks |');
  say('| --- | --- | --- | --- | --- | --- | --- |');
  json.onQ = [];
  for (const p of POINTS.filter((x) => x.stance === 'Compress')) {
    const a = measureM(runOn({ depth: p.depth, speed: p.v, ask: 'bench', rail: 'schedule' }, armOf(arm), qBoardF));
    const t = measureM(runOn({ depth: p.depth, speed: p.v, ask: 'bench', rail: 'schedule' }, today(), qBoardF));
    json.onQ.push({ v: p.v, arm: a, today: t });
    const c = (m: Any) => `${m.clampTicks} / ${m.twistClampTicks} / ${m.overBound}`;
    say(`| ${p.v} | ${f(a.bank['0.5'], 2)} (${f(t.bank['0.5'], 2)}) | ${f(a.head['1.0'], 2)} (${f(t.head['1.0'], 2)}) | ${f(a.minHead05, 2)} (${f(t.minHead05, 2)}) | ${f(a.minYaw05, 1)} (${f(t.minYaw05, 1)}) | ${f(a.head['1.5'], 2)} (${f(t.head['1.5'], 2)}) | ${c(a)} (${c(t)}) |`);
  }
}

// Reported, deciding nothing: R1 at the cap (R1's rail-0 multipliers carried to 12°, which 3.6m's turn nudges contradict), 3.6e's fit.
say('');
say('## Reported, deciding nothing: the arm (today\'s design) closed on other pictures, ζ (max |z|)');
say('');
say('| stance, speed | R1 at the 12° cap | 3.6e\'s fit, rail 0 | 3.6e\'s fit, the 12° cap |');
say('| --- | --- | --- | --- |');
for (const p of POINTS) {
  const a = { r1cap: zetaOn(arm, r1F, p.v, p.depth, CAP), fit0: zetaOn(arm, fitF, p.v, p.depth, 0), fitcap: zetaOn(arm, fitF, p.v, p.depth, CAP) };
  const t = { r1cap: zetaOn(todayF, r1F, p.v, p.depth, CAP), fit0: zetaOn(todayF, fitF, p.v, p.depth, 0), fitcap: zetaOn(todayF, fitF, p.v, p.depth, CAP) };
  json.reported.push({ stance: p.stance, v: p.v, arm: a, today: t });
  const c = (x: Any, y: Any) => `${f(x.damping, 3)} (${f(x.maxRadius, 4)}) [${f(y.damping, 3)}]`;
  say(`| ${p.stance} ${p.v} | ${c(a.r1cap, t.r1cap)} | ${c(a.fit0, t.fit0)} | ${c(a.fitcap, t.fitcap)} |`);
}
say('');
say('*[today\'s design on the same picture in brackets]*');

// The designs at the schedule's 408 knots (3.6m's §0.2 rule): non-finite, or the LQR loop or the filter on its own plant with |z| ≥ 1, fails.
const rad = (m: number[][]) => Math.max(...eigenvalues(m, { balance: true, maxIterations: 600 }).map((z) => Math.hypot(z.re, z.im)));
let fails = 0, worstLqr = 0, worstFil = 0, nk = 0;
const failed: string[] = [];
for (const s of SCHEDULE_SPEEDS) for (const dp of SCHEDULE_DEPTHS_DEEP) for (const r of SCHEDULE_RAILS) {
  const d: Design = arm(s, dp, r);
  nk += 1;
  const finite = [d.phi, d.gamma, d.k, d.l].every((m) => m.every((row) => row.every(Number.isFinite)));
  const lqr = finite ? rad(add(d.phi, mul(d.gamma, d.k), -1)) : Infinity;
  const fil = finite ? rad(mul(add(eye(d.phiE.length), mul(d.l, d.cE), -1), d.phiE)) : Infinity;
  worstLqr = Math.max(worstLqr, lqr); worstFil = Math.max(worstFil, fil);
  if (!finite || lqr >= 1 || fil >= 1) { fails += 1; failed.push(`${s}|${dp}|${f(r * D, 0)}`); }
}
json.knots = { knots: nk, fails, failed, worstLqr, worstFil };
say('');
say(`## The designs at the schedule's ${nk} knots`);
say('');
say(`${fails} fail (non-finite, or the LQR loop Φ − ΓK or the filter (I − L Ce) Φe with |z| ≥ 1)${failed.length ? `: ${failed.join(', ')}` : ''}; the LQR loop's largest |z| ${worstLqr.toFixed(4)}, the filter's ${worstFil.toFixed(4)}.`);
writeFileSync(`${out}.md`, L.join('\n') + '\n');
writeFileSync(`${out}.json`, JSON.stringify(json));
void HIS;
