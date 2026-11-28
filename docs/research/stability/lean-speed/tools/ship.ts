/**
 * 3.6l items 1 and 2 (README §0.2): the shipped design on the picture at the 12 points, the bench's and the held ask, rail
 * 0 and the schedule's rail; the body's lead over the pull and the feet's torque against their bound.
 *
 *   npx rolldown docs/research/stability/lean-speed/tools/ship.ts -o <s>/ship.mjs --format esm && node <s>/ship.mjs > results/ship.md
 */
import { writeFileSync } from 'node:fs';
import { D, G, H, SPEEDS, STANCES, boundOf, fmt, loopDamping, measure, run, scheduledDesign, shipped, torqueOf, HIS, blendOf, factory } from './lib';

const out: string[] = [];
const say = (s = '') => { out.push(s); console.log(s); };
const json: Record<string, unknown> = {};
say('# 3.6l items 1–2: the shipped design on its own picture');
say('');
say('*His address\'s weights; the true plant the controller\'s own blended design each tick; 600 ticks. Angles and rates toward the steer; x_k at t = k/60 s after the stick goes full. θ the body\'s bank, φ the board\'s roll (the rail on flat water), r the yaw rate, ψ the heading, all deg or deg/s. "wrong way" = the most negative r and the least ψ over 0–0.5 s. T the ankle torque k_a(θ−φ−δ)+c_a(θ̇−φ̇) against the feet\'s bound 73 × 0.13 × √(g²+(v r)²). ζ the least damping of closedLoop with the 0.1 s line at rail 0 / at the 12° cap (largest |z|).*');
for (const ask of ['bench', 'held'] as const) for (const rail of ['zero', 'schedule'] as const) {
  say('');
  say(`## ${ask === 'bench' ? 'The bench\'s ask (1 s)' : 'The held ask (2 s)'}, ${rail === 'zero' ? 'rail 0' : 'the schedule\'s rail (≤ 12°)'}`);
  say('');
  say('| stance, speed | ask +0.5 / +1.0 | θ +0.25 / +0.5 / +1.0 / +1.5 | φ +0.25 / +0.5 / +1.0 / +1.5 | r +0.25 / +0.5 / +1.0 / +1.5 | ψ +0.5 / +1.0 / +1.5 | wrong way r, ψ | max raw ankle, clamp ticks | max T/bound, ticks over (0–0.5 s) | settled |');
  say('| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |');
  for (const st of STANCES) for (const v of SPEEDS) {
    const tr = run({ depth: st.depth, speed: v, ask, rail }, shipped());
    const m = measure(tr);
    (json[`${ask}|${rail}|${st.name}|${v}`] = m);
    const q = (r: Record<string, number>, keys: string[], n = 1) => keys.map((k) => fmt(r[k], n)).join(' / ');
    say(`| ${st.name} ${v} | ${fmt(tr.ask[30] * D)} / ${fmt(tr.ask[60] * D)} | ${q(m.bank, ['0.25', '0.5', '1.0', '1.5'])} | ${q(m.roll, ['0.25', '0.5', '1.0', '1.5'])} | ${q(m.yaw, ['0.25', '0.5', '1.0', '1.5'], 0)} | ${q(m.head, ['0.5', '1.0', '1.5'])} | ${fmt(m.minYaw05)}, ${fmt(m.minHead05, 2)} | ${fmt(m.maxAnkle, 3)}, ${m.clampTicks} | ${fmt(m.maxTorqueRatio, 2)}, ${m.overBound} (${m.overBound05}) | ${m.settled.toExponential(1)} |`);
  }
}
// The loop's damping, per point (rail 0 and the cap).
say('');
say('## The loop\'s least damping with the delay (shipped design on its own plant)');
say('');
say('| stance, speed | rail 0: ζ, f Hz, max |z| | 12° cap: ζ, f Hz, max |z| |');
say('| --- | --- | --- |');
for (const st of STANCES) for (const v of SPEEDS) {
  const d0 = scheduledDesign(v, st.depth, 0, HIS);
  const dc = blendOf(factory(HIS), v, st.depth, 12 / D);
  const a = loopDamping(d0), b = loopDamping(dc);
  json[`zeta|${st.name}|${v}`] = { rail0: a, cap: b };
  say(`| ${st.name} ${v} | ${fmt(a.damping, 3)}, ${fmt(a.frequency, 2)}, ${fmt(a.maxRadius, 4)} | ${fmt(b.damping, 3)}, ${fmt(b.frequency, 2)}, ${fmt(b.maxRadius, 4)} |`);
}
// Item 2: the lead over the pull and the feet, bench, rail 0, over 0–1.0 s.
say('');
say('## Item 2: the body against the pull, and the feet against their bound (bench, rail 0)');
say('');
say('*lead = θ − atan(v r / g) and θ − the felt vertical at the feet, at +0.25 / +0.5 / +1.0 s, deg; |T| / bound largest over 0–1.0 s and the tick it peaks; the tick the lead over the pull peaks.*');
say('');
say('| stance, speed | pull +0.25 / +0.5 / +1.0 | lead over the pull +0.25 / +0.5 / +1.0 | lead over the felt at the feet | largest lead, at t | largest |T|/bound 0–1 s, at t | |T| at +0.1 / +0.25 / +0.5 N·m |');
say('| --- | --- | --- | --- | --- | --- | --- |');
for (const st of STANCES) for (const v of SPEEDS) {
  const tr = run({ depth: st.depth, speed: v, ask: 'bench', rail: 'zero' }, shipped());
  const m = measure(tr);
  const lead = (t: '0.25' | '0.5' | '1.0') => m.bank[t] - m.pull[t];
  const leadF = (t: '0.25' | '0.5' | '1.0') => m.bank[t] - m.feltFeet[t];
  let best = -Infinity, bestK = 0, tb = 0, tbK = 0;
  for (let k = 0; k <= 60; k += 1) {
    const x = tr.x[k];
    const l = -x[2] * D - -Math.atan((v * x[4]) / G) * D;
    if (l > best) { best = l; bestK = k; }
    const r = Math.abs(torqueOf(x)) / boundOf(x, v);
    if (r > tb) { tb = r; tbK = k; }
  }
  say(`| ${st.name} ${v} | ${fmt(m.pull['0.25'])} / ${fmt(m.pull['0.5'])} / ${fmt(m.pull['1.0'])} | ${fmt(lead('0.25'))} / ${fmt(lead('0.5'))} / ${fmt(lead('1.0'))} | ${fmt(leadF('0.25'))} / ${fmt(leadF('0.5'))} / ${fmt(leadF('1.0'))} | ${fmt(best)} at ${fmt(bestK * H, 2)} s | ${fmt(tb, 2)} at ${fmt(tbK * H, 2)} s | ${[6, 15, 30].map((k) => fmt(Math.abs(torqueOf(tr.x[k])), 0)).join(' / ')} |`);
}
writeFileSync(process.argv[2] ?? '/dev/null', JSON.stringify(json));
