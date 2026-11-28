/**
 * 3.6q Part 2, the game's slip in the steer (README §0.9, the brief's Q3; check 5 reads it). On the fitting seeds' base
 * rides (`kbase` rows at the kick 1.0 s, which carry the base's ticks from tS 0.97 to 2.5 s), β = the board's slip on
 * the tick rows (model sign: atan2 of the velocity through the water across the rider's heading, as the probe logs it),
 * over tS 1.25–2.0 s (frames 75–120), put in the bench's frame by the sign of the lean the tick asks (the bench asks the
 * model's bank negative: β_bench = β × −sign(bank asked); ticks with |bank| < 1e-6 skipped). Per ride the mean over its
 * ticks (at least 30 of the 46); per stance the median over rides with the 5–95 %, per script, and per gate speed band.
 *
 *   node <s>/slip.mjs <out prefix> <run file>…
 */
import { writeFileSync } from 'node:fs';
import { ARGS_PRE } from '../../board-fit/fitLib';
import { PRE } from '../../response/responseLib';
import { median, quantile } from './railLib';
import { LABEL_OF } from './sets';
import { load } from './pilot';

const [out, ...files] = process.argv.slice(2);
const data = load(files);
const D = 180 / Math.PI;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const rides: Any[] = [];
const seen = new Set<string>();
for (const k of data.kbases as Any[]) {
  if (k.at !== 1.0) continue;
  const id = `s${k.seed}:w${k.wave}:${k.script}`;
  if (seen.has(id)) continue;
  seen.add(id);
  const kf = k.frame;
  const bs: number[] = [], vs: number[] = [], rs: number[] = [];
  for (let f = 75; f <= 120; f += 1) {
    const b = k.abs.beta?.[f - kf + PRE], bank = k.args.bank?.[f - kf + ARGS_PRE];
    if (b === null || b === undefined || bank === null || bank === undefined || Math.abs(bank) < 1e-6) continue;
    bs.push(b * -Math.sign(bank)); vs.push(k.args.speed[f - kf + ARGS_PRE]); rs.push(k.args.rail[f - kf + ARGS_PRE]);
  }
  if (bs.length < 30) continue;
  const mean = (a: number[]) => a.reduce((s, x) => s + x, 0) / a.length;
  rides.push({ id, stance: LABEL_OF[k.script.split(':')[0]], script: k.script, n: bs.length, beta: mean(bs), v: mean(vs), railDeg: mean(rs) * D });
}
const L: string[] = [];
const say = (s = '') => { L.push(s); console.log(s); };
const f2 = (x: number) => (Number.isFinite(x) ? x.toFixed(2) : '—');
const res: Record<string, Any> = {};
say(`# 3.6q: the game's slip in the steer (${files.map((x) => x.split('/').pop()).join(', ')})`);
say('');
say('*β over tS 1.25–2.0 s on the base rides, model signs in the bench\'s frame (the deg column toward the steer, −β, as the gate prints the aim\'s slip); per ride the mean, then the median over rides [5–95 %].*');
say('');
say('| stance | rides | β, rad (model, the bench\'s frame) | toward the steer, deg [5–95 %] | left / right / held turn, deg | by speed: < 6.5 / 6.5–7.5 / 7.5–8.75 / ≥ 8.75 m/s, deg (rides) | mean speed, m/s | mean rail, deg |');
say('| --- | --- | --- | --- | --- | --- | --- | --- |');
for (const st of ['Compress', 'tuck', 'tall']) {
  const r = rides.filter((x) => x.stance === st);
  const b = r.map((x) => x.beta);
  const by = (sel: Any[]) => (sel.length ? `${f2(-median(sel.map((x) => x.beta)) * D)} (${sel.length})` : '— (0)');
  res[st] = { n: r.length, median: median(b), lo: quantile(b, 0.05), hi: quantile(b, 0.95), byScript: Object.fromEntries(['left', 'right', 'long'].map((d) => [d, median(r.filter((x) => x.script.endsWith(d)).map((x) => x.beta))])) };
  say(`| ${st} | ${r.length} | ${median(b).toFixed(4)} | ${f2(-median(b) * D)} [${f2(-quantile(b, 0.95) * D)}, ${f2(-quantile(b, 0.05) * D)}] | ${['left', 'right', 'long'].map((d) => by(r.filter((x) => x.script.endsWith(d)))).join(' / ')} | ${[[0, 6.5], [6.5, 7.5], [7.5, 8.75], [8.75, 99]].map(([a, c]) => by(r.filter((x) => x.v >= a && x.v < c))).join(' / ')} | ${f2(median(r.map((x) => x.v)))} | ${f2(median(r.map((x) => x.railDeg)))} |`);
}
writeFileSync(`${out}.json`, JSON.stringify(res));
writeFileSync(`${out}.md`, L.join('\n') + '\n');
writeFileSync(`${out}-rides.json`, JSON.stringify(rides));
