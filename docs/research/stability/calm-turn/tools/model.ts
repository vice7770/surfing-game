/**
 * **3.6u's model screen** (README §0.3; the brief's Q4). It screens only: it decides whether an arm goes to the game.
 *
 * 3.6s's `tools/model.ts` with the share 1/3 and this round's arms. The controllers are this branch's
 * `PredictiveController` itself with `CalmTurn` (no replica), at his weights (`HIS`: `riderBody: 'two'`, `plantFloor: 6`),
 * 'tan' turn, called as `AttachedRider.predictiveBank` calls it on his address with the entry mark handed in: on in the
 * deep stances (Compress 0.30 m, the tuck 0.45 m: Compress or Crouch is asked), off standing tall (0 m).
 * - `off`: no `CalmTurn` (the shipped controller);
 * - `A` (`&slipShare=third`): `{ slipShare: 1/3 }` on today's designs;
 * - `B` (`&deepPicture=on&deepScope=stance&slipShare=third`): `{ deep: DEEP, slipShare: 1/3 }`, the deep picture's designs;
 * - `C` (`&deepPicture=on&deepScope=stance`, the control): `{ deep: DEEP }`.
 * The pictures (the board the loop is closed on): today's (`factory(HIS)`), 3.6t's deep picture (`factory(DEEP)`: R1
 * fading to today's by the 12° cap at the 0.30 and 0.45 m knots), 3.6n's R1 at rail 0 and 3.6q's rail picture Q (3.6q's
 * `design/m.ts`, `RAIL_FIT_DIR` = 3.6q's frozen `results/fit`; Q holds in Compress only, 3.6q §6), through 3.6q's `runOn`
 * (the bench) and 3.6l's `loopDamping` (the loop).
 *
 * **Built in a read-only tree**, as 3.6s's: `git archive 2561e363` (`origin/claude/rail-picture`) of
 * `docs/research/stability/{rail-picture,lean-speed,board-fit,physical-refit,response}` extracted into `<scratch>/36u/tree`,
 * with `src` and `node_modules` symlinked to this worktree's (so the controller is this branch's), and this file copied to
 * `<tree>/docs/research/stability/calm-turn/tools/model.ts`:
 *
 *   npx rolldown <tree>/docs/research/stability/calm-turn/tools/model.ts -o <s>/model.mjs --format esm --platform node
 *   RAIL_FIT_DIR=<tree>/docs/research/stability/rail-picture/results/fit node <s>/model.mjs <out prefix>
 */
import { writeFileSync } from 'node:fs';
import { ANKLE, D, HIS, MAX_BANK, SPEEDS, STANCES, TWIST, askTarget, blendOf, factory, loopDamping, run, scheduleRail, type Controller, type Trace } from '../../lean-speed/tools/lib';
import { measF, measureM, r1F, runOn, type MeasuresM } from '../../rail-picture/design/m';
import { PredictiveController, SLIP_SHARE_THIRD, steadyTurn, steadyTurnHeld, type CalmTurn, type Design, type DesignWeights } from '../../../../../src/physics/predictiveBalance';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const [out] = process.argv.slice(2);
const CAP = 12 / D;
const DEEP: DesignWeights = { ...HIS, picture: 'deep' };
const ARMS = ['off', 'A', 'B', 'C'] as const;
type Arm = (typeof ARMS)[number];
const CALM: Record<Arm, CalmTurn | undefined> = {
  off: undefined, A: { slipShare: SLIP_SHARE_THIRD }, B: { deep: DEEP, slipShare: SLIP_SHARE_THIRD }, C: { deep: DEEP },
};
const S = -1;
/** The mark: on in the deep stances (Compress or Crouch asked), off standing tall. */
const markOn = (depth: number) => depth > 0;
/** The shipped controller with the arm, called as `AttachedRider.predictiveBank` calls it on his address with the mark. */
function ctl(arm: Arm): Controller {
  const calm = CALM[arm];
  const c: Any = calm ? new PredictiveController(HIS, 'tan', undefined, undefined, undefined, undefined, undefined, calm) : new PredictiveController(HIS, 'tan');
  return {
    tick: (sense, x, lim) => (calm ? c.tick(sense, x.speed, x.depth, S * x.ask, 0, lim, x.rail, 0, 0, undefined, markOn(x.depth)) : c.tick(sense, x.speed, x.depth, S * x.ask, 0, lim, x.rail)),
    get raw() { return c.raw; },
    get predicted() { return c.predicted; },
    design: () => c.blendedDesign,
  };
}
const todayF = factory(HIS);
const deepF = factory(DEEP);
/** The design the arm's controller blends at a point (the mark on in the deep stances). */
const designOfArm = (arm: Arm, v: number, depth: number, rail: number): Design => blendOf(CALM[arm]?.deep && markOn(depth) ? deepF : todayF, v, depth, rail);
const L: string[] = [];
const say = (s = '') => { L.push(s); console.log(s); };
const f = (x: number, n = 1) => (Number.isFinite(x) ? x.toFixed(n) : String(x));
const json: Any = { zeta: [], runs: [], aim: [], verdict: {}, checks: {} };

// ---- 1. The loop's least damping with the 0.1 s line, per arm and picture.
for (const st of STANCES) for (const v of SPEEDS) {
  for (const arm of ARMS) {
    const z: Any = { stance: st.name, v, arm };
    const d0 = designOfArm(arm, v, st.depth, 0), dc = designOfArm(arm, v, st.depth, CAP);
    const t0 = blendOf(todayF, v, st.depth, 0), tc = blendOf(todayF, v, st.depth, CAP);
    const e0 = blendOf(deepF, v, st.depth, 0), ec = blendOf(deepF, v, st.depth, CAP);
    const r0 = blendOf(r1F, v, st.depth, 0), qc = blendOf(measF, v, st.depth, CAP);
    z.today0 = loopDamping(d0, t0.phi, t0.gamma); z.todayCap = loopDamping(dc, tc.phi, tc.gamma);
    z.deep0 = loopDamping(d0, e0.phi, e0.gamma); z.deepCap = loopDamping(dc, ec.phi, ec.gamma);
    z.r1 = loopDamping(d0, r0.phi, r0.gamma); z.qCap = loopDamping(dc, qc.phi, qc.gamma);
    json.zeta.push(z);
  }
}
// ---- 2. The bench's ask (a full stick for 1 s, 600 ticks): on today's picture and the deep picture (rail 0, the
// schedule's), on R1 at rail 0, on Q at the schedule's rail. `own` is the arm's own design as the board (3.6l's `run`).
interface Row { stance: string; v: number; picture: string; arm: Arm; m: MeasuresM; peak: number; ask: number }
const rows: Row[] = [];
const peakAbs = (tr: Trace) => Math.max(...tr.x.map((x) => Math.abs(x[2]))) * D;
const PICS = ['today 0', 'today sched', 'deep 0', 'deep sched', 'R1 0', 'Q sched'] as const;
for (const st of STANCES) for (const v of SPEEDS) for (const arm of ARMS) {
  const spec = (rail: 'zero' | 'schedule') => ({ depth: st.depth, speed: v, ask: 'bench' as const, rail });
  const tr: [string, Trace][] = [
    ['today 0', runOn(spec('zero'), ctl(arm), todayF)],
    ['today sched', runOn(spec('schedule'), ctl(arm), todayF)],
    ['deep 0', runOn(spec('zero'), ctl(arm), deepF)],
    ['deep sched', runOn(spec('schedule'), ctl(arm), deepF)],
    ['R1 0', runOn(spec('zero'), ctl(arm), r1F)],
    ['Q sched', runOn(spec('schedule'), ctl(arm), measF)],
  ];
  for (const [picture, t] of tr) rows.push({ stance: st.name, v, picture, arm, m: measureM(t), peak: peakAbs(t), ask: askTarget(v) * D });
}
json.runs = rows;
// The check that `runOn` on the arm's own picture is 3.6l's `run` (the board the controller blended), bit for bit.
{
  let worst = 0;
  for (const st of STANCES) for (const v of SPEEDS) for (const arm of ARMS) for (const rail of ['zero', 'schedule'] as const) {
    const spec = { depth: st.depth, speed: v, ask: 'bench' as const, rail };
    const own = run(spec, ctl(arm));
    const on = runOn(spec, ctl(arm), CALM[arm]?.deep && markOn(st.depth) ? deepF : todayF);
    for (let k = 0; k < own.x.length; k += 1) for (let i = 0; i < 10; i += 1) worst = Math.max(worst, Math.abs(own.x[k][i] - on.x[k][i]));
  }
  json.checks.runOnOwn = worst;
}
// ---- 3. The aim at the bench's largest ask: today's, A's, C's and B's, the rows that give.
const aimOf = (d: Design, tb: number, share?: number) => {
  const t0 = steadyTurn(d.phi, d.gamma, tb, 0);
  if (share === undefined) return { x: t0.x, u: t0.u, residual: new Array<number>(10).fill(0) };
  return steadyTurnHeld(d.phi, d.gamma, tb, 0, [[4, t0.x[4]], [5, share * t0.x[5]]]);
};
for (const st of STANCES) for (const v of SPEEDS) {
  const ask = askTarget(v);
  for (const [key, r] of [['rail0', 0], ['schedule', scheduleRail(v, ask)]] as const) {
    const dt = blendOf(todayF, v, st.depth, r as number), de = blendOf(deepF, v, st.depth, r as number);
    const bank = S * ask, tb = Math.tan(bank), fr = bank / tb;
    const pack = (a: { x: number[]; u: number[]; residual: number[] }) => ({ beta: a.x[5], r: a.x[4], phi: a.x[0] * fr, ua: a.u[0] * fr, ut: a.u[1], wu: a.x[7], residual: a.residual.map((x) => x / (1 / 60)) });
    json.aim.push({
      stance: st.name, v, rail: key, railDeg: (r as number) * D, askDeg: ask * D,
      today: pack(aimOf(dt, tb)), A: pack(aimOf(dt, tb, SLIP_SHARE_THIRD)), C: pack(aimOf(de, tb)), B: pack(aimOf(de, tb, SLIP_SHARE_THIRD)),
    });
  }
}
// ---- The screen's verdict per arm (README §0.3).
const verdict = (arm: Arm) => {
  const zs = json.zeta.filter((z: Any) => z.arm === arm);
  const loops: [string, string][] = [['today0', 'today\'s rail 0'], ['todayCap', 'today\'s cap'], ['r1', 'R1 rail 0']];
  if (CALM[arm]?.deep) loops.push(['deep0', 'the deep picture rail 0'], ['deepCap', 'the deep picture cap']);
  const fails: string[] = [];
  const unstable: string[] = [];
  for (const z of zs) {
    const off = json.zeta.find((x: Any) => x.arm === 'off' && x.stance === z.stance && x.v === z.v);
    for (const [k, n] of loops) {
      if (z[k].maxRadius >= 1) {
        unstable.push(`${z.stance} ${z.v} ${n} |z| ${f(z[k].maxRadius, 4)} (off ${f(off[k].maxRadius, 4)})`);
        if (off[k].maxRadius < 1) fails.push(`${z.stance} ${z.v} ${n} |z| ${f(z[k].maxRadius, 4)} (off ${f(off[k].maxRadius, 4)})`);
      }
    }
  }
  const stable = fails.length === 0;
  const runaway: string[] = [];
  const benchPics = CALM[arm]?.deep ? ['today 0', 'today sched', 'deep 0', 'deep sched'] : ['today 0', 'today sched'];
  for (const r of rows.filter((x) => x.arm === arm && benchPics.includes(x.picture))) {
    const off = rows.find((x) => x.arm === 'off' && x.stance === r.stance && x.v === r.v && x.picture === r.picture)!;
    const offOk = off.m.settled <= 0.01 && off.peak <= MAX_BANK * D;
    const ok = r.m.settled <= 0.01 && r.peak <= MAX_BANK * D;
    if (!ok && offOk) runaway.push(`${r.stance} ${r.v} ${r.picture} (settled ${f(r.m.settled, 4)}, peak ${f(r.peak)}°)`);
  }
  return { stable, fails, unstable, runaway, goes: stable && runaway.length === 0 };
};
for (const arm of ARMS) json.verdict[arm] = verdict(arm);
// The identities by construction: standing tall every arm is off (the mark off); A's loop is off's, B's is C's.
{
  const same = (a: Arm, b: Arm, k: string) => json.zeta.filter((z: Any) => z.arm === a).every((z: Any) => {
    const o = json.zeta.find((x: Any) => x.arm === b && x.stance === z.stance && x.v === z.v);
    return z[k].maxRadius === o[k].maxRadius && z[k].damping === o[k].damping;
  });
  json.checks.loopAisOff = ['today0', 'todayCap', 'deep0', 'deepCap', 'r1', 'qCap'].every((k) => same('A', 'off', k));
  json.checks.loopBisC = ['today0', 'todayCap', 'deep0', 'deepCap', 'r1', 'qCap'].every((k) => same('B', 'C', k));
  json.checks.tallIsOff = ARMS.every((a) => rows.filter((r) => r.arm === a && r.stance === 'tall').every((r) => {
    const o = rows.find((x) => x.arm === 'off' && x.stance === 'tall' && x.v === r.v && x.picture === r.picture)!;
    return JSON.stringify(r.m) === JSON.stringify(o.m);
  }));
}

say('# 3.6u: the model screen');
say('');
say('*The balance closed on a linear board at a constant speed on flat water, his weights, the 0.1 s line (6 ticks). The bench\'s ask: a full stick for 1 s, then centred, 600 ticks (10 s), rail 0 or the schedule\'s rail (≤ 12°). Angles and rates toward the steer (deg, deg/s), x_k at k/60 s after the stick goes full; θ the body\'s bank, r the board\'s yaw rate, ψ its integral (the heading). The controller is this branch\'s `PredictiveController` with the arm\'s `CalmTurn`, the entry mark on in Compress (0.30 m) and the tuck (0.45 m), off standing tall. Pictures: today\'s, 3.6t\'s deep picture (R1 fading to today\'s by the 12° cap), 3.6n\'s R1 at rail 0, 3.6q\'s Q at the cap or the schedule\'s rail (Q holds in Compress only, 3.6q §6).*');
say('');
say(`Checks: \`runOn\` on the arm's own picture against 3.6l's \`run\`, max |Δx| ${json.checks.runOnOwn}; A's loop is off's everywhere: ${json.checks.loopAisOff}; B's loop is C's everywhere: ${json.checks.loopBisC}; every arm standing tall is off (the mark off): ${json.checks.tallIsOff}.`);
say('');
say('## 1. The loop\'s least damping ζ (largest |z|) with the delay');
say('');
say('| stance, speed | arm | today\'s, rail 0 | today\'s, 12° cap | deep, rail 0 | deep, 12° cap | R1, rail 0 | Q, 12° cap |');
say('| --- | --- | --- | --- | --- | --- | --- | --- |');
const pz = (x: Any) => `${f(x.damping, 3)} (${f(x.maxRadius, 4)})`;
for (const z of json.zeta) say(`| ${z.stance} ${z.v} | ${z.arm} | ${pz(z.today0)} | ${pz(z.todayCap)} | ${pz(z.deep0)} | ${pz(z.deepCap)} | ${pz(z.r1)} | ${pz(z.qCap)} |`);
say('');
say('## 2. The bench\'s ask');
say('');
say('| stance, speed (ask) | picture | θ(+0.5 s): off / A / B / C | most negative r in 0–0.5 s (the first wrong-way swing) | ψ(+1.0 s) | settled 8–10 s (rad) | peak \\|θ\\| (deg) against the ask | ankle / twist clamp ticks |');
say('| --- | --- | --- | --- | --- | --- | --- | --- |');
for (const st of STANCES) for (const v of SPEEDS) for (const pic of PICS) {
  const rs = ARMS.map((a) => rows.find((x) => x.arm === a && x.stance === st.name && x.v === v && x.picture === pic)!);
  const c = (g: (r: Row) => number, n = 1) => rs.map((r) => f(g(r), n)).join(' / ');
  say(`| ${st.name} ${v} (${f(rs[0].ask)}°) | ${pic} | ${c((r) => r.m.bank['0.5'])} | ${c((r) => r.m.minYaw05)} | ${c((r) => r.m.head['1.0'])} | ${c((r) => r.m.settled, 4)} | ${c((r) => r.peak)} | ${rs.map((r) => `${r.m.clampTicks}/${r.m.twistClampTicks}`).join(' · ')} |`);
}
say('');
say('## 3. The aim at the bench\'s largest ask (the tan steady turn, angles brought back by f)');
say('');
say('*β and r toward the steer (deg, deg/s); u_a the ankle\'s feed-forward (rad, the model\'s sign), u_t the twist\'s (N·m); φ the board\'s roll toward the steer (deg). Today\'s and A\'s on today\'s design; C\'s and B\'s on the deep design (the same design as today\'s standing tall and from the cap on). The rows that give: the residual of each row of (Φ − I) x + Γ u over a tick, per second (rad/s² for the rates\' rows 1 φ̇, 3 θ̇, 4 r, 7 ω_u; rad/s for row 5 β); the rest (0, 2, 6, 8, 9) as their largest.*');
say('');
say('| stance, speed, rail | ask | β: today / A / C / B | r (held) | u_a: today / A / C / B | u_t: today / A / C / B | φ: today / A / C / B | A\'s residual rows 1 / 3 / 4 / 5 / 7 (rest) | B\'s residual rows 1 / 3 / 4 / 5 / 7 (rest) |');
say('| --- | --- | --- | --- | --- | --- | --- | --- | --- |');
for (const a of json.aim) {
  const ks = ['today', 'A', 'C', 'B'];
  const j = (g: (p: Any) => number, n: number) => ks.map((k) => f(g(a[k]), n)).join(' / ');
  const res = (p: Any) => `${[1, 3, 4, 5, 7].map((i) => f(p.residual[i], 3)).join(' / ')} (${Math.max(...[0, 2, 6, 8, 9].map((i) => Math.abs(p.residual[i]))).toExponential(1)})`;
  say(`| ${a.stance} ${a.v}, ${a.rail === 'rail0' ? '0' : `${f(a.railDeg)}°`} | ${f(a.askDeg)}° | ${j((p) => S * p.beta * D, 2)} | ${f(S * a.today.r * D, 1)} / ${f(S * a.C.r * D, 1)} | ${j((p) => p.ua, 3)} | ${j((p) => p.ut, 1)} | ${j((p) => S * p.phi * D, 1)} | ${res(a.A)} | ${res(a.B)} |`);
}
say('');
say('## The screen\'s verdict (README §0.3)');
say('');
for (const arm of ARMS.filter((a) => a !== 'off')) {
  const v = json.verdict[arm];
  say(`- **${arm}**: stable wherever off's loop is (today's rail 0 and cap, R1 rail 0${CALM[arm]?.deep ? ', the deep picture rail 0 and cap' : ''}): ${v.stable ? 'yes' : `**no** (${v.fails.join('; ')})`}; unstable anywhere (the absolute count): ${v.unstable.length === 0 ? 'nowhere' : `${v.unstable.length} (${v.unstable.join('; ')})`}; runs away where off settles (the bench on today's picture${CALM[arm]?.deep ? ' and the deep picture' : ''}, rail 0 and the schedule's): ${v.runaway.length === 0 ? 'nowhere' : `**${v.runaway.length}** (${v.runaway.join('; ')})`}. **${v.goes ? 'Goes to the game.' : 'Does not go to the game.'}**`);
}
say('');
say(`(The bounds in the harness: the ankle ±${ANKLE} rad, the twist ±${TWIST} N·m, as clamps; peak \\|θ\\| against ${f(MAX_BANK * D, 0)}°.)`);
writeFileSync(`${out}.md`, L.join('\n') + '\n');
writeFileSync(`${out}.json`, JSON.stringify(json));
