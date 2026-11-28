/**
 * **3.6q's amended gate** (README §0.10): 3.6n's copy of 3.6m's gate on the rail picture Q, with the brief's three
 * amendments: check 2 asks that the design settle on Q (at the 12° cap) and on R1 at rail 0, today's picture reported
 * beside; check 3 also reports the heading at +1.0 s and +1.5 s; check 5's slip must have the sign of the game's slip in
 * the steer (`slip.json`, model signs, the bench's frame) and be no larger. Run as
 *   RAIL_FIT_DIR=<fit dir> node <s>/gate.mjs <3.6l cand.json> <slip.json> <out prefix>
 *
 * 3.6m Part 1 items 3–4 (README §0.3, §0.4): the harness's controls (2 and 3), then the gate's five checks per arm at the
 * 12 points, against today's balance on the same board.
 *
 *   npx rolldown docs/research/stability/measured-picture/tools/gate.ts -o <s>/gate.mjs --format esm --platform node
 *   node <s>/gate.mjs <3.6l cand.json> <out prefix>
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { FEET, G, MASS, KA, SPEEDS, STANCES, askTarget, loopDamping, run, scheduleRail, shipped, type Trace } from '../../lean-speed/tools/lib';
import { blendOf } from '../../lean-speed/tools/lib';
import { D, MEAS, TODAY, arm, blendOfAt, f, measF, measureM, r1F, runOn, tanTurn, today, todayF, type Any, type ArmName, type MeasuresM } from './m';

const [candFile, slipFile, out] = process.argv.slice(2);
const SLIP = JSON.parse(readFileSync(slipFile, 'utf8')) as Record<string, { median: number }>;
const L: string[] = [];
const say = (s = '') => { L.push(s); console.log(s); };
const json: Any = { controls: {}, rows: [], zeta: [], aim: [], verdict: {} };
const RAILS = ['zero', 'schedule'] as const;
const CAP = 12 / D;

// ---- Control 2: today's balance on today's picture against 3.6l's stored rows.
const cand = JSON.parse(readFileSync(candFile, 'utf8'));
let c2 = 0, c2n = 0, c2z = 0;
for (const st of STANCES) for (const v of SPEEDS) for (const rail of RAILS) {
  const m = measureM(run({ depth: st.depth, speed: v, ask: 'bench', rail }, shipped()));
  const s = cand.shipped.find((x: Any) => x.stance === st.name && x.speed === v && x.rail === rail);
  for (const k of Object.keys(s.m)) {
    const a = s.m[k], b = (m as Any)[k];
    if (typeof a === 'number') c2 = Math.max(c2, Math.abs(a - b));
    else for (const t of Object.keys(a)) c2 = Math.max(c2, Math.abs(a[t] - b[t]));
  }
  if (s.zeta) {
    const z0 = loopDamping(blendOfAt(TODAY, v, st.depth, 0)), zc = loopDamping(blendOfAt(TODAY, v, st.depth, CAP));
    c2z = Math.max(c2z, Math.abs(z0.damping - s.zeta.rail0), Math.abs(zc.damping - s.zeta.cap));
  }
  c2n += 1;
}
// ---- Control 3: the separate-board runner with today's picture as the board equals 3.6l's run.
let c3 = 0;
for (const st of STANCES) for (const v of SPEEDS) for (const rail of RAILS) {
  const a = run({ depth: st.depth, speed: v, ask: 'bench', rail }, shipped());
  const b = runOn({ depth: st.depth, speed: v, ask: 'bench', rail }, today(), todayF);
  for (let k = 0; k < a.x.length; k += 1) for (let i = 0; i < 10; i += 1) c3 = Math.max(c3, Math.abs(a.x[k][i] - b.x[k][i]));
}
json.controls = { c2: { cases: c2n, maxAbs: c2, zetaMaxAbs: c2z }, c3: { cases: 24, maxAbsX: c3 } };
say('# 3.6q: the controls and the amended gate on the rail picture Q');
say('');
say('*The picture: the balance closed on a linear board at a constant speed on flat water, his weights, the bench\'s ask (a full stick for 1 s), 600 ticks (10 s), rail 0 or the schedule\'s rail (≤ 12°). Angles and rates toward the steer, deg and deg/s; x_k at k/60 s after the stick goes full; θ the body\'s bank, r the board\'s yaw rate in the model, ψ its integral. "Today\'s" = the shipped controller (his weights); "measured" = his weights on this round\'s rail picture Q (3.6q).*');
say('');
say('## Controls');
say('');
say(`- **Control 2** (3.6l's harness on today's picture): today's balance on today's picture, the 24 cases, every measure against 3.6l's stored \`cand.json\` shipped rows: max |Δ| = ${c2}; the loop's ζ at rail 0 and the cap: max |Δ| = ${c2z}. (\`check.ts\` rebuilt from this branch: \`results/check.txt\`.)`);
say(`- **Control 3** (the separate-board runner): with today's picture as the board, \`runOn\` against 3.6l's \`run\`, 24 cases × 601 states: max |Δx| = ${c3}.`);

// ---- The gate.
interface Case { stance: string; v: number; rail: string; today: MeasuresM; loop: MeasuresM; full: MeasuresM }
const cases: Case[] = [];
for (const st of STANCES) for (const v of SPEEDS) for (const rail of RAILS) {
  const spec = { depth: st.depth, speed: v, ask: 'bench' as const, rail };
  const t: Trace = runOn(spec, today(), measF);
  const lo: Trace = runOn(spec, arm('loop'), measF);
  const fu: Trace = runOn(spec, arm('full'), measF);
  cases.push({ stance: st.name, v, rail, today: measureM(t), loop: measureM(lo), full: measureM(fu) });
}
json.rows = cases;
const zetas: Any[] = [];
for (const st of STANCES) for (const v of SPEEDS) {
  const z: Any = { stance: st.name, v };
  for (const [key, r] of [['rail0', 0], ['cap', CAP]] as const) {
    const dm = blendOfAt(MEAS, v, st.depth, r), dt = blendOfAt(TODAY, v, st.depth, r);
    const d1 = blendOf(r1F, v, st.depth, r);
    z[key] = {
      measOnMeas: loopDamping(dm), measOnToday: loopDamping(dm, dt.phi, dt.gamma), measOnR1: loopDamping(dm, d1.phi, d1.gamma), todayOnR1: loopDamping(dt, d1.phi, d1.gamma),
      todayOnMeas: loopDamping(dt, dm.phi, dm.gamma), todayOnToday: loopDamping(dt),
    };
  }
  zetas.push(z);
}
json.zeta = zetas;
// Check 5: the measured aim at the largest ask.
const aims: Any[] = [];
for (const st of STANCES) for (const v of SPEEDS) {
  const ask = askTarget(v);
  for (const [key, r] of [['rail0', 0], ['schedule', scheduleRail(v, ask)]] as const) {
    const dm = blendOfAt(MEAS, v, st.depth, r as number), dt = blendOfAt(TODAY, v, st.depth, r as number);
    const am = tanTurn(dm, ask), at = tanTurn(dt, ask);
    const torque = (x: number[]) => KA * (x[2] - x[0] - x[8]);
    const bound = (x: number[]) => MASS * FEET * Math.hypot(G, v * x[4]);
    const row = {
      stance: st.name, v, rail: key, railDeg: (r as number) * D, askDeg: ask * D,
      meas: { ua: am.u[0], ut: am.u[1], delta: am.x[8], T: torque(am.x), B: bound(am.x), beta: am.x[5], r: am.x[4], phi: am.x[0], theta: am.x[2] },
      today: { ua: at.u[0], ut: at.u[1], delta: at.x[8], T: torque(at.x), B: bound(at.x), beta: at.x[5], r: at.x[4], phi: at.x[0], theta: at.x[2] },
    } as Any;
    const m = row.meas, t = row.today;
    row.ankleOk = Math.abs(m.ua) <= 0.25 && Math.abs(m.delta) <= 0.25;
    row.twistOk = Math.abs(m.ut) <= 100;
    row.feetOk = Math.abs(m.T) <= m.B;
    // 3.6q: the game's slip in the steer (model signs, the bench's frame), not today's aim's.
    const game = SLIP[st.name].median;
    row.game = game;
    row.slipSign = Math.sign(m.beta) === Math.sign(game);
    row.slipSize = Math.abs(m.beta) <= Math.abs(game);
    row.ok = row.ankleOk && row.twistOk && row.feetOk && row.slipSign && row.slipSize;
    aims.push(row);
  }
}
json.aim = aims;
// The verdicts.
const checks = (a: ArmName) => {
  const res: Any[] = [];
  for (const st of STANCES) for (const v of SPEEDS) {
    const z = zetas.find((x) => x.stance === st.name && x.v === v);
    const c1 = z.rail0.measOnMeas.damping >= 0.3 && z.cap.measOnMeas.damping >= 0.3 && z.rail0.measOnMeas.maxRadius < 1 && z.cap.measOnMeas.maxRadius < 1;
    // 3.6q amended check 2: the design settles on Q at the cap and on R1 at rail 0 (today's picture reported, not required).
    const c2k = z.cap.measOnMeas.damping > 0 && z.cap.measOnMeas.maxRadius < 1 && z.rail0.measOnR1.damping > 0 && z.rail0.measOnR1.maxRadius < 1;
    const cs = cases.filter((x) => x.stance === st.name && x.v === v);
    const c3l = cs.every((x) => x[a].bank['0.5'] >= x.today.bank['0.5'] - 0.005);
    const c3y = cs.every((x) => x[a].minYaw05 >= x.today.minYaw05 - 0.05);
    const c3h = cs.every((x) => x[a].minHead05 >= x.today.minHead05 - 0.005);
    const c4a = cs.every((x) => x[a].clampTicks <= x.today.clampTicks);
    const c4t = cs.every((x) => x[a].twistClampTicks <= x.today.twistClampTicks);
    const c4f = cs.every((x) => x[a].overBound <= x.today.overBound);
    const c5 = a === 'loop' ? true : aims.filter((x) => x.stance === st.name && x.v === v).every((x) => x.ok);
    res.push({ stance: st.name, v, c1, c2: c2k, c3: c3l && c3y && c3h, c3l, c3y, c3h, c4: c4a && c4t && c4f, c4a, c4t, c4f, c5, pass: c1 && c2k && c3l && c3y && c3h && c4a && c4t && c4f && c5 });
  }
  return res;
};
const yes = (b: boolean) => (b ? 'yes' : '**no**');
say('');
say('## Checks 1–2: the loop\'s least damping with the 0.1 s line (`closedLoop`, 6 ticks; `leastDamping`), rail 0 / the 12° cap');
say('');
say('| stance, speed | 1: Q\'s design on Q, ζ (max \\|z\\|) | 2: Q\'s design on R1 at rail 0 / on Q at the cap, ζ | beside: Q\'s design on today\'s picture, ζ | beside: today\'s design on Q, ζ (max \\|z\\|) | beside: today\'s design on R1 | beside: today\'s on today\'s, ζ |');
say('| --- | --- | --- | --- | --- | --- | --- |');
for (const z of zetas) {
  const p = (x: Any, r = true) => `${f(x.damping, 3)}${r ? ` (${f(x.maxRadius, 4)})` : ''}`;
  say(`| ${z.stance} ${z.v} | ${p(z.rail0.measOnMeas)} / ${p(z.cap.measOnMeas)} | ${p(z.rail0.measOnR1, false)} / ${p(z.cap.measOnMeas, false)} | ${p(z.rail0.measOnToday, false)} / ${p(z.cap.measOnToday, false)} | ${p(z.rail0.todayOnMeas)} / ${p(z.cap.todayOnMeas)} | ${p(z.rail0.todayOnR1, false)} / ${p(z.cap.todayOnR1, false)} | ${p(z.rail0.todayOnToday, false)} / ${p(z.cap.todayOnToday, false)} |`);
}
say('');
say('## Checks 3–4: the bench\'s ask on the fitted board (rail 0 / the schedule\'s rail)');
say('');
say('| stance, speed, rail | θ(+0.5 s): today\'s / loop / full | most negative r, 0–0.5 s: today\'s / loop / full | least ψ, 0–0.5 s | θ(+1.0 s) | ψ(+1.0 s) | ψ(+1.5 s) | ankle clamp ticks | twist clamp ticks | ticks over the feet\'s bound | settled (8–10 s) |');
say('| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |');
for (const c of cases) {
  const t3 = (g: (m: MeasuresM) => number, n = 1) => `${f(g(c.today), n)} / ${f(g(c.loop), n)} / ${f(g(c.full), n)}`;
  say(`| ${c.stance} ${c.v}, ${c.rail === 'zero' ? '0' : 'sched'} | ${t3((m) => m.bank['0.5'])} | ${t3((m) => m.minYaw05)} | ${t3((m) => m.minHead05, 2)} | ${t3((m) => m.bank['1.0'])} | ${t3((m) => m.head['1.0'], 2)} | ${t3((m) => m.head['1.5'], 2)} | ${t3((m) => m.clampTicks, 0)} | ${t3((m) => m.twistClampTicks, 0)} | ${t3((m) => m.overBound, 0)} | ${t3((m) => m.settled, 3)} |`);
}
say('');
say('## Check 5 (`full` only): the measured aim for the largest ask (rail 0 / the schedule\'s rail)');
say('');
say('| stance, speed, rail | ask | u_a ref, rad: Q (today\'s) | u_t ref, N·m | feet\'s torque / bound | slip β ref, deg toward the steer: Q (today\'s aim) [the game\'s in the steer] | yaw rate r ref, deg/s | holds |');
say('| --- | --- | --- | --- | --- | --- | --- | --- |');
for (const a of aims) {
  say(`| ${a.stance} ${a.v}, ${a.rail === 'rail0' ? '0' : `${f(a.railDeg)}°`} | ${f(a.askDeg)}° | ${f(a.meas.ua, 3)} (${f(a.today.ua, 3)}) | ${f(a.meas.ut, 1)} (${f(a.today.ut, 1)}) | ${f(Math.abs(a.meas.T) / a.meas.B, 2)} (${f(Math.abs(a.today.T) / a.today.B, 2)}) | ${f(-a.meas.beta * D, 2)} (${f(-a.today.beta * D, 2)}) [${f(-a.game * D, 2)}] | ${f(-a.meas.r * D, 1)} (${f(-a.today.r * D, 1)}) | ${a.ok ? 'yes' : `**no** (${[!a.ankleOk && 'ankle', !a.twistOk && 'twist', !a.feetOk && 'feet', !a.slipSign && 'slip sign', !a.slipSize && 'slip size'].filter(Boolean).join(', ')})`} |`);
}
for (const a of ['loop', 'full'] as ArmName[]) {
  const res = checks(a);
  json.verdict[a] = res;
  say('');
  say(`## The gate, arm \`${a}\``);
  say('');
  say('| stance, speed | 1 damps on Q | 2 settles on Q and R1 (amended) | 3 lean / wrong-way yaw / heading | 4 ankle / twist / feet | 5 the aim (amended) | passes |');
  say('| --- | --- | --- | --- | --- | --- | --- |');
  for (const r of res) say(`| ${r.stance} ${r.v} | ${yes(r.c1)} | ${yes(r.c2)} | ${yes(r.c3l)} / ${yes(r.c3y)} / ${yes(r.c3h)} | ${yes(r.c4a)} / ${yes(r.c4t)} / ${yes(r.c4f)} | ${a === 'loop' ? '—' : yes(r.c5)} | ${r.pass ? '**yes**' : 'no'} |`);
  const n = res.filter((r) => r.pass).length;
  say('');
  say(`**\`${a}\`: ${n} of 12 points pass; the arm ${n === 12 ? '**passes**' : 'fails'} the gate.** Points failing each check: 1 ${res.filter((r) => !r.c1).length}, 2 ${res.filter((r) => !r.c2).length}, 3 ${res.filter((r) => !r.c3).length}, 4 ${res.filter((r) => !r.c4).length}${a === 'full' ? `, 5 ${res.filter((r) => !r.c5).length}` : ''}.`);
}
writeFileSync(`${out}.md`, L.join('\n') + '\n');
writeFileSync(`${out}.json`, JSON.stringify(json));
