/**
 * 3.6l: the measured board, an early warning (README §0.3): each gain-changing candidate closed on 3.6d's open twins
 * (S0: the measured G, the design frozen at the kick tick, a unit kick on either channel), Prony's ζ of Ω's response,
 * medians per stance; the shipped design's beside (3.6d: Compress −0.051, the tuck −0.014, tall −0.078).
 *
 *   npx rolldown docs/research/stability/lean-speed/tools/board.ts -o <s>/board.mjs --format esm
 *   node <s>/board.mjs <twins dir> > results/board.md
 */
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { readout } from '../../response/analyse';
import { ARGS_PRE, OI, closeOn, group, median, perturbation, stack, type KBaseRow, type KickRow } from '../../response/responseLib';
import { G, HIS, Replica, factory, type Any, type Ctx, type DesignWeights, type Factory } from './lib';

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
/** The perturbation map of a replica over a factory (zero asks, limits it never meets, after twelve zero ticks). */
function pertOf(make: Factory, args: (m: number) => { speed: number; depth: number; rail: number }) {
  const c = new Replica(make);
  const lim = { ankle: 10, twist: 1e4 };
  const ctx = (a: { speed: number; depth: number; rail: number }): Ctx => ({ k: 0, speed: a.speed, depth: a.depth, rail: a.rail, ask: 0, target: 0, steer: 0, prevAsk: 0, askSeries: [] });
  for (let k = -12; k < 0; k += 1) c.tick([0, 0, 0, 0, 0, 0, 0], ctx(args(k)), lim);
  return (m: number, y: ArrayLike<number>): [number, number] => { const u = c.tick([y[0], y[1], y[2], y[3], y[4], y[5], y[6]], ctx(args(m)), lim); return [u[0], u[1]]; };
}
const A2W: DesignWeights = { ...HIS, turnFree: true };
const a2Knobs = {
  q: (q: number[][], y: Any) => {
    const sb = HIS.stateScale[2], sr = HIS.stateScale[0];
    q[2][2] = 0; q[0][0] = 0;
    const eb = new Array<number>(q.length).fill(0); eb[2] = 1; eb[4] = -y.speed / G;
    const ea = new Array<number>(q.length).fill(0); ea[2] = 1; ea[0] = -1; ea[8] = -1;
    for (let i = 0; i < q.length; i += 1) for (let j = 0; j < q.length; j += 1) q[i][j] += (eb[i] * eb[j]) / (sb * sb) + (ea[i] * ea[j]) / (sr * sr);
  },
};
const extra = (process.argv[3] ?? '').split(';').filter(Boolean);
const closings: { name: string; pert: (args: (m: number) => { speed: number; depth: number; rail: number }) => (m: number, y: ArrayLike<number>) => [number, number] }[] = [
  { name: 'shipped (3.6d\'s perturbation, his weights)', pert: (a) => perturbation(HIS, a) },
  { name: 'shipped (the replica: a control)', pert: (a) => pertOf(factory(HIS), a) },
  { name: 'C1 A2 (every offset: the same gains)', pert: (a) => pertOf(factory(A2W, a2Knobs, 'A2'), a) },
  ...extra.map((e) => { const f = e.split(',').map(Number); const w = { ...HIS, stateScale: HIS.stateScale.map((v, i) => (i < 6 ? v * f[i] : v)) }; return { name: `C4 × [${f.join(', ')}]`, pert: (a: Any) => pertOf(factory(w), a) }; }),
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
console.log('# 3.6l: the measured board (3.6d\'s S0 closure), an early warning');
console.log('');
console.log(`*${sets} bases with both open sets passing at 1.5 s (Big seeds 1–3, 3.6d's twins); a unit kick on either channel; the design frozen at the kick tick; Prony's ζ of Ω's response (\`analyse.readout\`); medians per stance (n = sets × 2).*`);
console.log('');
console.log('| closing | Compress ζ (n) | tuck ζ (n) | tall ζ (n) |');
console.log('| --- | --- | --- | --- |');
for (const c of closings) {
  const r = res[c.name] ?? {};
  console.log(`| ${c.name} | ${['Compress', 'tuck', 'tall'].map((s) => `${(median(r[s] ?? []) ?? NaN).toFixed(3)} (${(r[s] ?? []).length})`).join(' | ')} |`);
}
