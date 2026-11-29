/**
 * **3.6w's model screen** (README §0.3; the brief's Q3). It screens only: it decides whether B′ goes to the game.
 *
 * 3.6u's `calm-turn/tools/model.ts` with this round's arms and pictures. The controllers are this branch's
 * `PredictiveController` itself with `CalmTurn` (no replica), at his weights (`HIS`: `riderBody: 'two'`, `plantFloor: 6`),
 * 'tan' turn, called as `AttachedRider.predictiveBank` calls it on his address with the entry mark handed in (on in the
 * deep stances, Compress 0.30 m and the tuck 0.45 m; off standing tall) and, for B′, the stick held (`|steer| > 0.05`,
 * the harness's own stick: 1 for ticks 0–59 of the bench, then 0):
 * - `off`: no `CalmTurn` (the shipped controller);
 * - `B` (`&deepPicture=on&deepScope=stance&slipShare=third`): `{ deep: DEEP, slipShare: 1/3 }`;
 * - `Bp` = B′ (`…&slipEnd=release`): `{ deep: DEEP, slipShare: 1/3, slipEnd: 'release' }`;
 * - `C` (`&deepPicture=on&deepScope=stance`): `{ deep: DEEP }`.
 * **The pictures** (the brief: each design closed on its own picture; today's picture is not used for the deep designs):
 * 3.6t's deep picture (`factory(DEEP)`: R1 fading to today's by the 12° cap at the 0.30 and 0.45 m knots) at rail 0, at
 * the 12° cap (the loop) and at the schedule's rail (the bench), and 3.6n's R1 at rail 0 (3.6q's `r1F`). Off is also
 * closed on its own picture (today's, rail 0 and the schedule's), reported beside and deciding nothing.
 *
 * Built in a read-only tree, as 3.6u's: `git archive 2561e363` of
 * `docs/research/stability/{rail-picture,lean-speed,board-fit,physical-refit,response}` extracted into `<scratch>/36w/tree`,
 * with `src` and `node_modules` symlinked to this worktree's, and this file copied to
 * `<tree>/docs/research/stability/less-stick/tools/model.ts`:
 *
 *   npx rolldown <tree>/docs/research/stability/less-stick/tools/model.ts -o <s>/model.mjs --format esm --platform node
 *   RAIL_FIT_DIR=<tree>/docs/research/stability/rail-picture/results/fit node <s>/model.mjs <out prefix>
 */
import { writeFileSync } from 'node:fs';
import { D, HIS, MAX_BANK, SPEEDS, STANCES, askTarget, blendOf, factory, loopDamping, run, type Controller, type Trace } from '../../lean-speed/tools/lib';
import { measureM, r1F, runOn, type MeasuresM } from '../../rail-picture/design/m';
import { PredictiveController, SLIP_SHARE_THIRD, type CalmTurn, type Design, type DesignWeights } from '../../../../../src/physics/predictiveBalance';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const [out] = process.argv.slice(2);
const CAP = 12 / D;
const DEEP: DesignWeights = { ...HIS, picture: 'deep' };
const ARMS = ['off', 'B', 'Bp', 'C'] as const;
type Arm = (typeof ARMS)[number];
const CALM: Record<Arm, CalmTurn | undefined> = {
  off: undefined,
  B: { deep: DEEP, slipShare: SLIP_SHARE_THIRD },
  Bp: { deep: DEEP, slipShare: SLIP_SHARE_THIRD, slipEnd: 'release' },
  C: { deep: DEEP },
};
const S = -1;
const DEADBAND = 0.05;
const RELEASE = 60;
const AFTER = 36;
/** The mark: on in the deep stances (Compress or Crouch asked), off standing tall. */
const markOn = (depth: number) => depth > 0;
/** The shipped controller with the arm, called as `AttachedRider.predictiveBank` calls it on his address with the mark. */
function ctl(arm: Arm): Controller {
  const calm = CALM[arm];
  const c: Any = calm ? new PredictiveController(HIS, 'tan', undefined, undefined, undefined, undefined, undefined, calm) : new PredictiveController(HIS, 'tan');
  return {
    tick: (sense, x, lim) => (calm
      ? c.tick(sense, x.speed, x.depth, S * x.ask, 0, lim, x.rail, 0, 0, undefined, markOn(x.depth), undefined, Math.abs(x.steer) > DEADBAND)
      : c.tick(sense, x.speed, x.depth, S * x.ask, 0, lim, x.rail)),
    get raw() { return c.raw; },
    get predicted() { return c.predicted; },
    design: () => c.blendedDesign,
  };
}
const todayF = factory(HIS);
const deepF = factory(DEEP);
const ownF = (arm: Arm, depth: number) => (CALM[arm]?.deep && markOn(depth) ? deepF : todayF);
const designOfArm = (arm: Arm, v: number, depth: number, rail: number): Design => blendOf(ownF(arm, depth), v, depth, rail);
const L: string[] = [];
const say = (s = '') => { L.push(s); console.log(s); };
const f = (x: number, n = 1) => (Number.isFinite(x) ? x.toFixed(n) : String(x));
const json: Any = { zeta: [], runs: [], verdict: {}, checks: {} };

// ---- 1. The loop's least damping with the 0.1 s line: the deep picture (rail 0, the cap) and R1 (rail 0); off also on today's.
for (const st of STANCES) for (const v of SPEEDS) for (const arm of ARMS) {
  const d0 = designOfArm(arm, v, st.depth, 0), dc = designOfArm(arm, v, st.depth, CAP);
  const e0 = blendOf(deepF, v, st.depth, 0), ec = blendOf(deepF, v, st.depth, CAP), r0 = blendOf(r1F, v, st.depth, 0);
  const t0 = blendOf(todayF, v, st.depth, 0), tc = blendOf(todayF, v, st.depth, CAP);
  const z: Any = { stance: st.name, v, arm, deep0: loopDamping(d0, e0.phi, e0.gamma), deepCap: loopDamping(dc, ec.phi, ec.gamma), r1: loopDamping(d0, r0.phi, r0.gamma) };
  if (arm === 'off') { z.today0 = loopDamping(d0, t0.phi, t0.gamma); z.todayCap = loopDamping(dc, tc.phi, tc.gamma); }
  json.zeta.push(z);
}
// ---- 2. The bench's ask (a full stick for 1 s, ticks 0–59, then centred; 600 ticks): the deep picture at rail 0 and
// the schedule's rail, R1 at rail 0; off also on today's (rail 0, the schedule's), beside.
interface Row { stance: string; v: number; picture: string; arm: Arm; m: MeasuresM; peak: number; ask: number; rel: number; relPeak: number; relPeakAt: number; head15: number; head25: number }
const rows: Row[] = [];
const peakAbs = (tr: Trace) => Math.max(...tr.x.map((x) => Math.abs(x[2]))) * D;
/** The release: the body's bank toward the steer at tick 60 (the stick centres), its peak over ticks 60–96 (0.6 s) and when. */
function release(tr: Trace): { rel: number; relPeak: number; relPeakAt: number; head15: number; head25: number } {
  const toward = (k: number) => S * tr.x[k][2] * D;
  let pk = -Infinity, at = RELEASE;
  for (let k = RELEASE; k <= RELEASE + AFTER && k < tr.x.length; k += 1) if (toward(k) > pk) { pk = toward(k); at = k; }
  // The heading toward the steer: the integral of the yaw rate r (x[4]) from tick 0.
  let psi = 0, h15 = NaN, h25 = NaN;
  for (let k = 0; k < tr.x.length; k += 1) { psi += S * tr.x[k][4] / 60; if (k === 89) h15 = psi * D; if (k === 149) h25 = psi * D; }
  return { rel: toward(RELEASE), relPeak: pk, relPeakAt: (at - RELEASE) / 60, head15: h15, head25: h25 };
}
const PICS = ['deep 0', 'deep sched', 'R1 0'] as const;
for (const st of STANCES) for (const v of SPEEDS) for (const arm of ARMS) {
  const spec = (rail: 'zero' | 'schedule') => ({ depth: st.depth, speed: v, ask: 'bench' as const, rail });
  const tr: [string, Trace][] = [['deep 0', runOn(spec('zero'), ctl(arm), deepF)], ['deep sched', runOn(spec('schedule'), ctl(arm), deepF)], ['R1 0', runOn(spec('zero'), ctl(arm), r1F)]];
  if (arm === 'off') tr.push(['today 0', runOn(spec('zero'), ctl(arm), todayF)], ['today sched', runOn(spec('schedule'), ctl(arm), todayF)]);
  for (const [picture, t] of tr) rows.push({ stance: st.name, v, picture, arm, m: measureM(t), peak: peakAbs(t), ask: askTarget(v) * D, ...release(t) });
}
json.runs = rows;
// Checks: `runOn` on the arm's own picture is 3.6l's `run`; B′'s loop is B's; B′ is B over the steer (ticks 0–59) and
// differs from the release on in the deep stances; standing tall every arm is off.
{
  let worst = 0;
  for (const st of STANCES) for (const v of SPEEDS) for (const arm of ARMS) for (const rail of ['zero', 'schedule'] as const) {
    const spec = { depth: st.depth, speed: v, ask: 'bench' as const, rail };
    const own = run(spec, ctl(arm));
    const on = runOn(spec, ctl(arm), ownF(arm, st.depth));
    for (let k = 0; k < own.x.length; k += 1) for (let i = 0; i < 10; i += 1) worst = Math.max(worst, Math.abs(own.x[k][i] - on.x[k][i]));
  }
  json.checks.runOnOwn = worst;
  json.checks.loopBpIsB = json.zeta.filter((z: Any) => z.arm === 'Bp').every((z: Any) => {
    const o = json.zeta.find((x: Any) => x.arm === 'B' && x.stance === z.stance && x.v === z.v);
    return ['deep0', 'deepCap', 'r1'].every((k) => z[k].maxRadius === o[k].maxRadius && z[k].damping === o[k].damping);
  });
  let steerSame = true, firstDiff = Infinity, lastFirst = -Infinity;
  for (const st of STANCES.filter((s) => s.depth > 0)) for (const v of SPEEDS) {
    const spec = { depth: st.depth, speed: v, ask: 'bench' as const, rail: 'schedule' as const };
    const a = runOn(spec, ctl('B'), deepF), b = runOn(spec, ctl('Bp'), deepF);
    let first = -1;
    for (let k = 0; k < a.x.length && first < 0; k += 1) if (a.u[k].some((x, i) => x !== b.u[k][i])) first = k;
    if (first >= 0 && first < RELEASE) steerSame = false;
    firstDiff = Math.min(firstDiff, first); lastFirst = Math.max(lastFirst, first);
  }
  json.checks.bpIsBInSteer = steerSame;
  json.checks.bpFirstCommandDiff = [firstDiff, lastFirst];
  json.checks.tallIsOff = ARMS.every((a) => rows.filter((r) => r.arm === a && r.stance === 'tall').every((r) => {
    const o = rows.find((x) => x.arm === 'off' && x.stance === 'tall' && x.v === r.v && x.picture === r.picture)!;
    return JSON.stringify(r.m) === JSON.stringify(o.m);
  }));
}
// ---- The screen's verdict per arm (README §0.3): rule 1 on the deep picture (rail 0, cap) and R1 (rail 0); rule 2 on the
// bench on the deep picture (rail 0, the schedule's) and R1 (rail 0); each against off on the same picture.
const verdict = (arm: Arm) => {
  const fails: string[] = [], unstable: string[] = [], runaway: string[] = [];
  for (const z of json.zeta.filter((x: Any) => x.arm === arm)) {
    const off = json.zeta.find((x: Any) => x.arm === 'off' && x.stance === z.stance && x.v === z.v);
    for (const [k, n] of [['deep0', 'the deep picture rail 0'], ['deepCap', 'the deep picture cap'], ['r1', 'R1 rail 0']] as const) {
      if (z[k].maxRadius >= 1) {
        unstable.push(`${z.stance} ${z.v} ${n} |z| ${f(z[k].maxRadius, 4)} (off ${f(off[k].maxRadius, 4)})`);
        if (off[k].maxRadius < 1) fails.push(`${z.stance} ${z.v} ${n} |z| ${f(z[k].maxRadius, 4)} (off ${f(off[k].maxRadius, 4)})`);
      }
    }
  }
  for (const r of rows.filter((x) => x.arm === arm && (PICS as readonly string[]).includes(x.picture))) {
    const off = rows.find((x) => x.arm === 'off' && x.stance === r.stance && x.v === r.v && x.picture === r.picture)!;
    const offOk = off.m.settled <= 0.01 && off.peak <= MAX_BANK * D;
    const ok = r.m.settled <= 0.01 && r.peak <= MAX_BANK * D;
    if (!ok && offOk) runaway.push(`${r.stance} ${r.v} ${r.picture} (settled ${f(r.m.settled, 4)}, peak ${f(r.peak)}°)`);
  }
  return { stable: fails.length === 0, fails, unstable, runaway, goes: fails.length === 0 && runaway.length === 0 };
};
for (const arm of ARMS) json.verdict[arm] = verdict(arm);

say('# 3.6w: the model screen');
say('');
say('*The balance closed on a linear board at a constant speed on flat water, his weights, the 0.1 s line (6 ticks). The bench\'s ask: a full stick for 1 s (ticks 0–59), then centred, 600 ticks (10 s); the lean asked eased as the harness eases it. Angles and rates toward the steer (deg, deg/s), x_k at k/60 s after the stick goes full; θ the body\'s bank, r the board\'s yaw rate, ψ its integral from tick 0 (the heading). The controller is this branch\'s `PredictiveController` with the arm\'s `CalmTurn`, the entry mark on in Compress (0.30 m) and the tuck (0.45 m), off standing tall; B′ is handed the harness\'s stick. Pictures: 3.6t\'s deep picture (R1 fading to today\'s by the 12° cap) and 3.6n\'s R1 at rail 0; off beside on today\'s, its own.*');
say('');
say(`Checks: \`runOn\` on the arm's own picture against 3.6l's \`run\`, max |Δx| ${json.checks.runOnOwn}; B′'s loop is B's everywhere: ${json.checks.loopBpIsB}; B′'s commands are B's over the steer (ticks 0–59) in the deep stances: ${json.checks.bpIsBInSteer} (first differing tick, least / most over the points: ${json.checks.bpFirstCommandDiff.join(' / ')}); every arm standing tall is off (the mark off): ${json.checks.tallIsOff}.`);
say('');
say('## 1. The loop\'s least damping ζ (largest |z|) with the delay');
say('');
say('| stance, speed | arm | deep, rail 0 | deep, 12° cap | R1, rail 0 | off on today\'s, rail 0 / cap (beside) |');
say('| --- | --- | --- | --- | --- | --- |');
const pz = (x: Any) => `${f(x.damping, 3)} (${f(x.maxRadius, 4)})`;
for (const z of json.zeta) say(`| ${z.stance} ${z.v} | ${z.arm === 'Bp' ? 'B′' : z.arm} | ${pz(z.deep0)} | ${pz(z.deepCap)} | ${pz(z.r1)} | ${z.today0 ? `${pz(z.today0)} / ${pz(z.todayCap)}` : ''} |`);
say('');
say('## 2. The bench\'s ask, and the release');
say('');
say('| stance, speed (ask) | picture | θ(+0.5 s): off / B / B′ / C | ψ(+1.0 s) | ψ(+1.5 s) | ψ(+2.5 s) | θ at the release (tick 60) | peak θ toward the steer, ticks 60–96 (s after the release) | settled 8–10 s (rad) | peak \\|θ\\| (deg) | ankle / twist clamp ticks |');
say('| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |');
for (const st of STANCES) for (const v of SPEEDS) for (const pic of [...PICS, 'today 0', 'today sched']) {
  const rs = ARMS.map((a) => rows.find((x) => x.arm === a && x.stance === st.name && x.v === v && x.picture === pic)).filter((r): r is Row => r !== undefined);
  if (rs.length === 0) continue;
  const c = (g: (r: Row) => number, n = 1) => rs.map((r) => f(g(r), n)).join(' / ');
  say(`| ${st.name} ${v} (${f(rs[0].ask)}°) | ${pic}${rs.length === 1 ? ' (off only)' : ''} | ${c((r) => r.m.bank['0.5'])} | ${c((r) => r.m.head['1.0'])} | ${c((r) => r.head15)} | ${c((r) => r.head25)} | ${c((r) => r.rel)} | ${rs.map((r) => `${f(r.relPeak)} (${f(r.relPeakAt, 2)})`).join(' / ')} | ${c((r) => r.m.settled, 4)} | ${c((r) => r.peak)} | ${rs.map((r) => `${r.m.clampTicks}/${r.m.twistClampTicks}`).join(' · ')} |`);
}
say('');
say('## The screen\'s verdict (README §0.3)');
say('');
for (const arm of ARMS.filter((a) => a !== 'off')) {
  const v = json.verdict[arm];
  say(`- **${arm === 'Bp' ? 'B′' : arm}**: stable wherever off's loop is (the deep picture rail 0 and cap, R1 rail 0): ${v.stable ? 'yes' : `**no** (${v.fails.join('; ')})`}; unstable anywhere (the absolute count): ${v.unstable.length === 0 ? 'nowhere' : `${v.unstable.length} (${v.unstable.join('; ')})`}; runs away where off settles (the bench on the deep picture, rail 0 and the schedule's, and R1 rail 0): ${v.runaway.length === 0 ? 'nowhere' : `**${v.runaway.length}** (${v.runaway.join('; ')})`}. **${v.goes ? 'Passes the screen.' : 'Does not pass the screen.'}**`);
}
say('');
say(`(The peak |θ| bound ${f(MAX_BANK * D, 0)}°.)`);
writeFileSync(`${out}.md`, L.join('\n') + '\n');
writeFileSync(`${out}.json`, JSON.stringify(json));
