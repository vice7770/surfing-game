/**
 * 3.6m: the measured board (3.6d's S0), a warning (README §0.4): 3.6l's `board.ts` with two closings — today's design
 * (his weights) and the measured design (his weights + `picture: 'measured'`; the same for both arms at zero ask) — on
 * 3.6d's open twins, each base whose open ankle and twist sets pass at 1.5 s, the design frozen at the kick tick, a unit
 * kick on either channel, Prony's ζ of Ω's response (`analyse.readout`), medians per stance.
 *
 *   node <s>/boardS0.mjs <twins dir> > results/board-s0.md
 */
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { readout } from '../../response/analyse';
import { ARGS_PRE, OI, closeOn, group, median, perturbation, stack, type KBaseRow, type KickRow } from '../../response/responseLib';
import { MEAS, TODAY, type Any } from './m';

const dir = process.argv[2];
const kicks: KickRow[] = [];
const kbases: KBaseRow[] = [];
for (const f of readdirSync(dir).filter((x) => x.endsWith('.jsonl')).sort()) {
  for (const line of readFileSync(join(dir, f), 'utf8').split('\n')) {
    if (line.startsWith('{"kind":"kick"')) { const r = JSON.parse(line); delete r.e; kicks.push(r); }
    else if (line.startsWith('{"kind":"kbase"')) kbases.push(JSON.parse(line));
  }
}
const g = group(kicks, kbases);
const keys = new Map<string, { kb: KBaseRow; open: Any }>();
for (const s of g.sets) {
  if (s.mode !== 'open') continue;
  const k = `${s.base}|${s.at}`;
  const kb = g.kbase.get(k);
  if (!kb || !kb.design) continue;
  const e = keys.get(k) ?? { kb, open: {} };
  e.open[s.channel] = s;
  keys.set(k, e);
}
const closings = [
  { name: 'today\'s design (his weights)', w: TODAY },
  { name: 'the measured design (both arms)', w: MEAS },
];
const res: Record<string, Record<string, number[]>> = {};
const sc: Record<string, string> = { 'compress:straight': 'Compress', 'crouch:straight': 'tuck', 'none:straight': 'tall' };
let sets = 0, nearFailed = 0;
for (const [, e] of keys) {
  const oa = e.open.ankle, ot = e.open.twist;
  if (!oa || !ot || !oa.pass90 || !ot.pass90) continue;
  sets += 1;
  const Gg = stack(oa.g, ot.g);
  const kb = e.kb;
  const frozen = () => { const i = Math.max(0, Math.min(kb.args.speed.length - 1, ARGS_PRE)); return { speed: kb.args.speed[i] as number, depth: kb.args.depth[i] as number, rail: kb.args.rail[i] as number }; };
  const a = frozen();
  // The blend reaches the failed knots (9 m/s × 0.195 m) with a weight above 0 when 8.5 < v < 9.5 and 0 < d < 0.3.
  if (a.speed > 8.5 && a.speed < 9.5 && a.depth > 0 && a.depth < 0.3) nearFailed += 1;
  for (const c of closings) for (const ch of [0, 1] as const) {
    const { y } = closeOn(Gg, ch, perturbation(c.w, frozen));
    const r = readout(y.map((v) => v[OI.Om]));
    const st = sc[kb.script] ?? kb.script;
    ((res[c.name] ??= {})[st] ??= []).push(r.zeta);
  }
}
console.log('# 3.6m: the measured board (3.6d\'s S0 closure), a warning');
console.log('');
console.log(`*${sets} bases with both open sets passing at 1.5 s (Big seeds 1–3, 3.6d's twins); a unit kick on either channel; the design frozen at the kick tick; Prony's ζ of Ω's response (\`analyse.readout\`); medians per stance (n = sets × 2). ${nearFailed} of the bases sit where the blend gives the failed 9 m/s × 0.195 m knot a weight above 0.*`);
console.log('');
console.log('| closing | Compress ζ (n) | tuck ζ (n) | tall ζ (n) |');
console.log('| --- | --- | --- | --- |');
for (const c of closings) {
  const r = res[c.name] ?? {};
  console.log(`| ${c.name} | ${['Compress', 'tuck', 'tall'].map((s) => `${(median(r[s] ?? []) ?? NaN).toFixed(3)} (${(r[s] ?? []).length})`).join(' | ')} |`);
}
