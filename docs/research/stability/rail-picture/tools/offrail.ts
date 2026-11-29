/**
 * 3.6q, the off-rail control (README §0.8; the brief's Q5 "off the rail"). On 3.6n's held-out straight sets (Big seeds
 * 6–7, opened by 3.6n; 3.6e's `fitSets`, open, `pass60`, ≥ 4 m/s, W = 60), with 3.6n's frozen σ of each bin: the rail
 * picture Q, following the speed and the rail (`respR`), against R1 by 3.6n's own `respL` — the largest difference
 * of the responses, which must be 0 where the base's rail is 0 through the window — and the median e / e_shipped of Q
 * and of R1 (shipped by `respL` with every multiplier 1), which must give 3.6n's 0.451 / 0.386 / 0.452.
 *
 *   node <s>/offrail.mjs <rail fit dir> <3.6n R1 fit dir> <out prefix> <3.6n held-out file>…
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { SPEED_FLOOR, fitSets, loadRuns, type Mult } from '../../board-fit/fitLib';
import { respL } from '../../physical-refit/refitLib';
import { errOf, median, multAtRail, resp, type RSet } from './railLib';
import { binOfV } from './sets';
import { EDGES, LABEL } from '../../physical-refit/refitLib';

const [fitDir, r1Dir, out, ...files] = process.argv.slice(2);
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const { all } = fitSets(loadRuns(files, false));
const L: string[] = [];
const say = (s = '') => { L.push(s); console.log(s); };
const res: Any = {};
say(`# 3.6q off-rail control: Q against R1 on 3.6n's held-out straight sets (${files.map((x) => x.split('/').pop()).join(', ')})`);
say('');
say('| stance | sets | the base\'s rail over the windows: largest, deg | max ‖G_Q − G_R1‖ / ‖G_R1‖ | median e_R1 / e_shipped (3.6n) | median e_Q / e_shipped | Q better than shipped |');
say('| --- | --- | --- | --- | --- | --- | --- |');
for (const [script, label] of [['compress:straight', 'Compress'], ['crouch:straight', 'tuck'], ['none:straight', 'tall']]) {
  const fj = JSON.parse(readFileSync(join(fitDir, `fit-${label}.json`), 'utf8'));
  const r1 = JSON.parse(readFileSync(join(r1Dir, `fit-${label}.json`), 'utf8'));
  const sets = all.filter((s) => s.mode === 'open' && s.script === script && s.set.pass60 && s.v >= SPEED_FLOOR);
  let dmax = 0, railMax = 0;
  const qs: number[] = [], rs: number[] = [], xs: number[] = [];
  let better = 0;
  for (const s of sets) {
    const b = binOfV(s.v, EDGES[label]);
    const m0 = fj.m0[b] as Mult, g = (fj.groups as Any[]).find((x) => x.bins.includes(b));
    const m12 = g ? { ...m0, ...g.fit.m12 } : m0;
    const sig = r1.bins[b].sigma as number[][];
    const rs6 = { ...s, w: 60 } as unknown as RSet;
    // Amendment 1: Q by the exact response (each tick's own speed), R1 and shipped by 3.6n's `respL`; beside, R1 and
    // shipped by the exact response too.
    const GQ = resp(s, (r) => multAtRail(m0, m12, r), 60), GR = respL(s, r1.bins[b].R1.mult), GS = respL(s, {});
    const GRx = resp(s, () => r1.bins[b].R1.mult, 60), GSx = resp(s, () => ({}), 60);
    xs.push(errOf(rs6, GRx, sig) / errOf(rs6, GSx, sig));
    for (let k = 0; k <= 60; k += 1) railMax = Math.max(railMax, Math.abs(s.kb.args.rail[8 + k] as number));
    let n = 0, d = 0;
    for (let k = 1; k <= 60; k += 1) for (let o = 0; o < 8; o += 1) { n += (GQ[k][o] - GR[k][o]) ** 2; d += GR[k][o] ** 2; }
    dmax = Math.max(dmax, Math.sqrt(n / d));
    const eQ = errOf(rs6, GQ, sig), eR = errOf(rs6, GR, sig), eS = errOf(rs6, GS, sig);
    qs.push(eQ / eS); rs.push(eR / eS); if (eQ < eS) better += 1;
  }
  res[label] = { n: sets.length, railMaxDeg: (railMax * 180) / Math.PI, dmax, r1: median(rs), q: median(qs), r1exact: median(xs), better };
  say(`| ${label} | ${sets.length} | ${((railMax * 180) / Math.PI).toExponential(2)} | ${dmax.toExponential(2)} | ${median(rs).toFixed(3)} | ${median(qs).toFixed(3)} (R1 / shipped, both exact: ${median(xs).toFixed(3)}) | ${better} of ${sets.length} |`);
}
void LABEL;
writeFileSync(`${out}.md`, L.join('\n') + '\n');
writeFileSync(`${out}.json`, JSON.stringify(res));
