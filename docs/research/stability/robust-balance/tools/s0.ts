/**
 * 3.6r: 3.6d's measured board (S0), reported (README §0.3): 3.6l's `board.ts` closing (the design frozen at the kick
 * tick, a unit kick on either channel, Prony's ζ of Ω's response, medians per stance) with an arm's controller (3.6l's
 * `Replica` over the arm's factory), beside today's (3.6d's `perturbation`, his weights).
 *
 *   node <s>/s0.mjs <twins dir> <arm> [<noise logs> [<lqr logs>]]      arm: filter | picture
 */
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { readout } from '../../response/analyse';
import { ARGS_PRE, OI, closeOn, group, median, perturbation, stack, type KBaseRow, type KickRow } from '../../response/responseLib';
import { Replica, type Ctx } from '../../lean-speed/tools/lib';
import { HIS, factory, fadeF, railF, weightsOf, type Any, type Factory } from './r';

const [dir, armName, noiseArg, lqrArg] = process.argv.slice(2);
const arm: Factory = armName === 'picture' ? fadeF : armName === 'rail' ? railF : factory(weightsOf(noiseArg.split(',').map(Number).map(Math.exp), lqrArg ? lqrArg.split(',').map(Number).map(Math.exp) : null));
const kicks: KickRow[] = [];
const kbases: KBaseRow[] = [];
for (const fl of readdirSync(dir).filter((x) => x.endsWith('.jsonl')).sort()) {
  for (const line of readFileSync(join(dir, fl), 'utf8').split('\n')) {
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
function pertOf(make: Factory, args: (m: number) => { speed: number; depth: number; rail: number }) {
  const c = new Replica(make);
  const lim = { ankle: 10, twist: 1e4 };
  const ctx = (a: { speed: number; depth: number; rail: number }): Ctx => ({ k: 0, speed: a.speed, depth: a.depth, rail: a.rail, ask: 0, target: 0, steer: 0, prevAsk: 0, askSeries: [] });
  for (let k = -12; k < 0; k += 1) c.tick([0, 0, 0, 0, 0, 0, 0], ctx(args(k)), lim);
  return (m: number, y: ArrayLike<number>): [number, number] => { const u = c.tick([y[0], y[1], y[2], y[3], y[4], y[5], y[6]], ctx(args(m)), lim); return [u[0], u[1]]; };
}
const closings = [
  { name: 'today\'s design (3.6d\'s perturbation, his weights)', pert: (a: Any) => perturbation(HIS, a) },
  { name: `the arm \`${armName}\``, pert: (a: Any) => pertOf(arm, a) },
];
const res: Record<string, Record<string, number[]>> = {};
const sc: Record<string, string> = { 'compress:straight': 'Compress', 'crouch:straight': 'tuck', 'none:straight': 'tall' };
let sets = 0;
for (const [, e] of keys) {
  const oa = e.open.ankle, ot = e.open.twist;
  if (!oa || !ot || !oa.pass90 || !ot.pass90) continue;
  sets += 1;
  const Gg = stack(oa.g, ot.g);
  const kb = e.kb;
  const frozen = () => { const i = Math.max(0, Math.min(kb.args.speed.length - 1, ARGS_PRE)); return { speed: kb.args.speed[i] as number, depth: kb.args.depth[i] as number, rail: kb.args.rail[i] as number }; };
  for (const c of closings) for (const ch of [0, 1] as const) {
    const { y } = closeOn(Gg, ch, c.pert(frozen));
    const r = readout(y.map((v) => v[OI.Om]));
    const st = sc[kb.script] ?? kb.script;
    ((res[c.name] ??= {})[st] ??= []).push(r.zeta);
  }
}
console.log(`# 3.6r: the measured board (3.6d's S0), arm \`${armName}\`, reported`);
console.log('');
console.log(`*${sets} bases with both open sets passing at 1.5 s (Big seeds 1–3, 3.6d's twins); a unit kick on either channel; the design frozen at the kick tick; Prony's ζ of Ω's response; medians per stance (n = sets × 2).*`);
console.log('');
console.log('| closing | Compress ζ (n) | tuck ζ (n) | tall ζ (n) |');
console.log('| --- | --- | --- | --- |');
for (const c of closings) {
  const r = res[c.name] ?? {};
  console.log(`| ${c.name} | ${['Compress', 'tuck', 'tall'].map((s) => `${(median(r[s] ?? []) ?? NaN).toFixed(3)} (${(r[s] ?? []).length})`).join(' | ')} |`);
}
