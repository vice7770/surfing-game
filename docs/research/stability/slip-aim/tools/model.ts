/**
 * **3.6s's model screen** (README §0.3; the brief's Q3). It screens only: it decides whether an arm goes to the game.
 *
 * The arms are the shipped `PredictiveController` itself with this branch's `SlipAim` (no replica): `off`, `loose`,
 * `game`, `both`, at his weights (`HIS`: `riderBody: 'two'`, `plantFloor: 6`), 'tan' turn, closed on 3.6l's harness.
 * The pictures: today's (the controller's own blended design as the board, 3.6l's `run`); 3.6n's R1 at rail 0 and 3.6q's
 * rail picture Q (3.6q's `design/m.ts`, `RAIL_FIT_DIR` = 3.6q's frozen `results/fit`), through 3.6q's `runOn`.
 *
 * **Built in a read-only tree**, not on this branch alone: `git archive origin/claude/rail-picture` (2561e363) of
 * `docs/research/stability/{rail-picture,lean-speed,board-fit,physical-refit,response}` extracted into `<scratch>/36s/tree`,
 * with `src` and `node_modules` symlinked to this worktree's (so the controller is this branch's), and this file copied to
 * `<tree>/docs/research/stability/slip-aim/tools/model.ts`:
 *
 *   npx rolldown <tree>/docs/research/stability/slip-aim/tools/model.ts -o <s>/model.mjs --format esm --platform node
 *   RAIL_FIT_DIR=<tree>/docs/research/stability/rail-picture/results/fit node <s>/model.mjs <out prefix>
 */
import { writeFileSync } from 'node:fs';
import { ANKLE, D, HIS, MAX_BANK, SPEEDS, STANCES, TWIST, askTarget, blendOf, factory, loopDamping, run, scheduleRail, type Controller, type Trace } from '../../lean-speed/tools/lib';
import { measF, measureM, r1F, runOn, type MeasuresM } from '../../rail-picture/design/m';
import { PredictiveController, looseSlipWeights, SLIP_AIM_GAME_SHARE, steadyTurn, steadyTurnHeld, type Design, type SlipAim } from '../../../../../src/physics/predictiveBalance';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const [out] = process.argv.slice(2);
const CAP = 12 / D;
const ARMS = ['off', 'loose', 'game', 'both'] as const;
type Arm = (typeof ARMS)[number];
const S = -1;
/** The shipped controller with the arm, called as `AttachedRider.predictiveBank` calls it on his address. */
function ctl(arm: Arm): Controller {
  const c: Any = new PredictiveController(HIS, 'tan', undefined, undefined, undefined, undefined, arm === 'off' ? undefined : (arm as SlipAim));
  return {
    tick: (sense, x, lim) => c.tick(sense, x.speed, x.depth, S * x.ask, 0, lim, x.rail),
    get raw() { return c.raw; },
    get predicted() { return c.predicted; },
    design: () => c.blendedDesign,
  };
}
const todayF = factory(HIS);
const looseF = factory(looseSlipWeights(HIS));
const designOfArm = (arm: Arm, v: number, depth: number, rail: number): Design => blendOf(arm === 'loose' || arm === 'both' ? looseF : todayF, v, depth, rail);
const L: string[] = [];
const say = (s = '') => { L.push(s); console.log(s); };
const f = (x: number, n = 1) => (Number.isFinite(x) ? x.toFixed(n) : String(x));
const json: Any = { zeta: [], runs: [], aim: [], verdict: {} };

// ---- 1. The loop's least damping with the 0.1 s line, per arm and picture.
for (const st of STANCES) for (const v of SPEEDS) {
  for (const arm of ARMS) {
    const z: Any = { stance: st.name, v, arm };
    const d0 = designOfArm(arm, v, st.depth, 0), dc = designOfArm(arm, v, st.depth, CAP);
    const t0 = blendOf(todayF, v, st.depth, 0), tc = blendOf(todayF, v, st.depth, CAP);
    const r0 = blendOf(r1F, v, st.depth, 0), qc = blendOf(measF, v, st.depth, CAP);
    z.today0 = loopDamping(d0, t0.phi, t0.gamma); z.todayCap = loopDamping(dc, tc.phi, tc.gamma);
    z.r1 = loopDamping(d0, r0.phi, r0.gamma); z.qCap = loopDamping(dc, qc.phi, qc.gamma);
    json.zeta.push(z);
  }
}
// ---- 2. The bench's ask (a full stick for 1 s, 600 ticks) on today's picture (rail 0, the schedule's), on R1 at rail 0, on Q at the schedule's rail.
interface Row { stance: string; v: number; picture: string; arm: Arm; m: MeasuresM; peak: number }
const rows: Row[] = [];
const peakAbs = (tr: Trace) => Math.max(...tr.x.map((x) => Math.abs(x[2]))) * D;
for (const st of STANCES) for (const v of SPEEDS) for (const arm of ARMS) {
  const spec = (rail: 'zero' | 'schedule') => ({ depth: st.depth, speed: v, ask: 'bench' as const, rail });
  const tr: [string, Trace][] = [
    ['today 0', run(spec('zero'), ctl(arm))],
    ['today sched', run(spec('schedule'), ctl(arm))],
    ['R1 0', runOn(spec('zero'), ctl(arm), r1F)],
    ['Q sched', runOn(spec('schedule'), ctl(arm), measF)],
  ];
  for (const [picture, t] of tr) rows.push({ stance: st.name, v, picture, arm, m: measureM(t), peak: peakAbs(t) });
}
json.runs = rows;
// ---- 3. The aim at the bench's largest ask: today's and `game`'s, the rows that give, and the β-only diagnostic.
for (const st of STANCES) for (const v of SPEEDS) {
  const ask = askTarget(v);
  for (const [key, r] of [['rail0', 0], ['schedule', scheduleRail(v, ask)]] as const) {
    const d = blendOf(todayF, v, st.depth, r as number);
    const bank = S * ask, tb = Math.tan(bank), fr = bank / tb;
    const t0 = steadyTurn(d.phi, d.gamma, tb, 0);
    const g = steadyTurnHeld(d.phi, d.gamma, tb, 0, [[4, t0.x[4]], [5, SLIP_AIM_GAME_SHARE * t0.x[5]]]);
    const b = steadyTurnHeld(d.phi, d.gamma, tb, 0, [[5, SLIP_AIM_GAME_SHARE * t0.x[5]]]);
    json.aim.push({
      stance: st.name, v, rail: key, railDeg: (r as number) * D, askDeg: ask * D,
      today: { beta: t0.x[5], r: t0.x[4], phi: t0.x[0] * fr, ua: t0.u[0] * fr, ut: t0.u[1], wu: t0.x[7] },
      game: { beta: g.x[5], r: g.x[4], phi: g.x[0] * fr, ua: g.u[0] * fr, ut: g.u[1], wu: g.x[7], residual: g.residual.map((x) => x / (1 / 60)) },
      betaOnly: { r: b.x[4], ua: b.u[0] * fr, residual: b.residual.map((x) => x / (1 / 60)) },
    });
  }
}
// ---- The screen's verdict per arm (README §0.3).
const verdict = (arm: Arm) => {
  const zs = json.zeta.filter((z: Any) => z.arm === arm);
  // Amendment 1 (README §0.9): §0.3's rule, stable wherever off's loop is stable on that picture; the absolute count beside.
  const fails: string[] = [];
  const unstable: string[] = [];
  for (const z of zs) {
    const off = json.zeta.find((x: Any) => x.arm === 'off' && x.stance === z.stance && x.v === z.v);
    for (const [k, n] of [['today0', 'today\'s rail 0'], ['todayCap', 'today\'s cap'], ['r1', 'R1 rail 0']] as const) {
      if (z[k].maxRadius >= 1) {
        unstable.push(`${z.stance} ${z.v} ${n} |z| ${f(z[k].maxRadius, 4)} (off ${f(off[k].maxRadius, 4)})`);
        if (off[k].maxRadius < 1) fails.push(`${z.stance} ${z.v} ${n} |z| ${f(z[k].maxRadius, 4)} (off ${f(off[k].maxRadius, 4)})`);
      }
    }
  }
  const stable = fails.length === 0;
  const runaway: string[] = [];
  for (const r of rows.filter((x) => x.arm === arm && x.picture.startsWith('today'))) {
    const off = rows.find((x) => x.arm === 'off' && x.stance === r.stance && x.v === r.v && x.picture === r.picture)!;
    const offOk = off.m.settled <= 0.01 && off.peak <= MAX_BANK * D;
    const ok = r.m.settled <= 0.01 && r.peak <= MAX_BANK * D;
    if (!ok && offOk) runaway.push(`${r.stance} ${r.v} ${r.picture} (settled ${f(r.m.settled, 4)}, peak ${f(r.peak)}°)`);
  }
  return { stable, fails, unstable, runaway, goes: stable && runaway.length === 0 };
};
for (const arm of ARMS) json.verdict[arm] = verdict(arm);

say('# 3.6s: the model screen');
say('');
say('*The balance closed on a linear board at a constant speed on flat water, his weights, the 0.1 s line (6 ticks). The bench\'s ask: a full stick for 1 s, then centred, 600 ticks (10 s), rail 0 or the schedule\'s rail (≤ 12°). Angles and rates toward the steer (deg, deg/s), x_k at k/60 s after the stick goes full; θ the body\'s bank, r the board\'s yaw rate, ψ its integral (the heading). The controller is the shipped `PredictiveController` with the arm. Pictures: today\'s (the design\'s own model), 3.6n\'s R1 at rail 0, 3.6q\'s Q at the schedule\'s rail (Q holds in Compress only, 3.6q §6).*');
say('');
say('## 1. The loop\'s least damping ζ (largest |z|) with the delay');
say('');
say('| stance, speed | arm | today\'s, rail 0 | today\'s, 12° cap | R1, rail 0 | Q, 12° cap |');
say('| --- | --- | --- | --- | --- | --- |');
const pz = (x: Any) => `${f(x.damping, 3)} (${f(x.maxRadius, 4)})`;
for (const z of json.zeta) say(`| ${z.stance} ${z.v} | ${z.arm} | ${pz(z.today0)} | ${pz(z.todayCap)} | ${pz(z.r1)} | ${pz(z.qCap)} |`);
say('');
say('## 2. The bench\'s ask');
say('');
say('| stance, speed | picture | θ(+0.5 s): off / loose / game / both | most negative r in 0–0.5 s (the first wrong-way swing) | ψ(+1.0 s) | settled 8–10 s (rad) | peak \\|θ\\| (deg) | ankle / twist clamp ticks |');
say('| --- | --- | --- | --- | --- | --- | --- | --- |');
for (const st of STANCES) for (const v of SPEEDS) for (const pic of ['today 0', 'today sched', 'R1 0', 'Q sched']) {
  const rs = ARMS.map((a) => rows.find((x) => x.arm === a && x.stance === st.name && x.v === v && x.picture === pic)!);
  const c = (g: (r: Row) => number, n = 1) => rs.map((r) => f(g(r), n)).join(' / ');
  say(`| ${st.name} ${v} | ${pic} | ${c((r) => r.m.bank['0.5'])} | ${c((r) => r.m.minYaw05)} | ${c((r) => r.m.head['1.0'])} | ${c((r) => r.m.settled, 4)} | ${c((r) => r.peak)} | ${rs.map((r) => `${r.m.clampTicks}/${r.m.twistClampTicks}`).join(' · ')} |`);
}
say('');
say('## 3. The aim at the bench\'s largest ask: today\'s and `game`\'s (the tan steady turn, angles brought back by f)');
say('');
say('*β and r toward the steer (deg, deg/s); u_a the ankle\'s feed-forward (rad, model sign), u_t the twist\'s (N·m). The rows that give: the residual of each row of (Φ − I) x + Γ u over a tick, per second (rad/s² for the rates\' rows 1 φ̇, 3 θ̇, 4 r, 7 ω_u; rad/s for row 5 β); the angle rows 0, 2, 6 and the lags 8, 9 beside. "β only": the diagnostic with only the slip held (r free), deciding nothing.*');
say('');
say('| stance, speed, rail | ask | β: today\'s → game | r: today\'s (game holds it) | u_a: today\'s → game | u_t: today\'s → game | φ: today\'s → game (deg) | game\'s residual rows 1 / 3 / 4 / 5 / 7 (0, 2, 6, 8, 9 max) | β only: r (deg/s), u_a |');
say('| --- | --- | --- | --- | --- | --- | --- | --- | --- |');
for (const a of json.aim) {
  const t = a.today, g = a.game, res = g.residual;
  const other = Math.max(...[0, 2, 6, 8, 9].map((i) => Math.abs(res[i])));
  say(`| ${a.stance} ${a.v}, ${a.rail === 'rail0' ? '0' : `${f(a.railDeg)}°`} | ${f(a.askDeg)}° | ${f(S * t.beta * D, 2)} → ${f(S * g.beta * D, 2)} | ${f(S * t.r * D, 1)} | ${f(t.ua, 3)} → ${f(g.ua, 3)} | ${f(t.ut, 1)} → ${f(g.ut, 1)} | ${f(S * t.phi * D, 1)} → ${f(S * g.phi * D, 1)} | ${[1, 3, 4, 5, 7].map((i) => f(res[i], 3)).join(' / ')} (${other.toExponential(1)}) | ${f(S * a.betaOnly.r * D, 1)}, ${f(a.betaOnly.ua, 3)} |`);
}
say('');
say('## The screen\'s verdict (README §0.3)');
say('');
for (const arm of ARMS) {
  const v = json.verdict[arm];
  say(`- **\`${arm}\`**: stable on today's picture (rail 0 and the cap) and on R1 at rail 0 wherever off's loop is: ${v.stable ? 'yes' : `**no** (${v.fails.join('; ')})`}; unstable anywhere (the absolute count): ${v.unstable.length === 0 ? 'nowhere' : `${v.unstable.length} (${v.unstable.join('; ')})`}; runs away on today's picture where off settles: ${v.runaway.length === 0 ? 'nowhere' : `**${v.runaway.length}** (${v.runaway.join('; ')})`}. **${v.goes ? 'Goes to the game.' : 'Does not go to the game.'}**`);
}
say('');
say(`(The bounds in the harness: the ankle ±${ANKLE} rad, the twist ±${TWIST} N·m, as clamps; peak \\|θ\\| against ${f(MAX_BANK * D, 0)}°.)`);
writeFileSync(`${out}.md`, L.join('\n') + '\n');
writeFileSync(`${out}.json`, JSON.stringify(json));
