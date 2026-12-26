/**
 * How wide the door of a whole ride is, with the ride's own answers (`answers.ts`), with none, or steered with full knowledge of what comes (`follow`): order 24, steps B and C. The 30 starts of `../vertical-turn/step3-fresh.json` (up to 5 %
 * of speed, 5 degrees of way and 0.3 m of the white's place, times a share) are put in at the foot of the wall.
 *   env ADDRESS=<file> TABLEJOB=<json> OUT=<jsonl> [BASE=<jsonl>] [WAVEGZ=<file.wave.gz>] node dist/wall-turn/tables.mjs
 * TABLEJOB: `{ file, line (the last whole one, if none is named), starts, prices, shares, hold, by: ['clock', 'place'] (which row is read), rough: [false, true] (the change at the foot with a small blow, as it was put in until December 25), keep: true (writes the answers at the first price) }`; `steer` (the settings of `follow`): every start gets a ride of its own, steered from the
 * foot on; `which: [from, to]`: a part of the 30; the rides found are written. `mend: rounds`: the ride is made safer from table to table, by what `care` says (`CARE` of `answers.ts`, changed by the job's), and the door is counted after each round,
 * with the plain way back to the ride and with answers that keep away from a fall as well.
 */
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { ALL, CARE, LOT, answered, answersOf, change, costOf, door, footOf, mended, rulesOf, solveFor, type Care, type Rules } from './answers';
import { EASIER, STEP, follow, judge, r, rideOf, shapeOf, specOf, wayOf, type Any, type Wall } from './wholeRide';

const job = JSON.parse(readFileSync(process.env.TABLEJOB!, 'utf8')) as Any, OUT = process.env.OUT!, began = Date.now(), write = (x: Any): void => appendFileSync(OUT, `${JSON.stringify(x)}\n`), say = (t: string): void => console.log(t); writeFileSync(OUT, `${JSON.stringify({ job })}\n`);
const lines = readFileSync(process.env.BASE ?? job.file, 'utf8').trim().split('\n').map((l) => JSON.parse(l) as Any).filter((x) => x.spec), line = job.line === undefined ? lines.filter((x) => x.out?.whole ?? true).pop() : lines[job.line], base = line.spec;
const o = rideOf(base), w: Wall = line.at ?? (base.strip ? shapeOf(base.strip) : base.mix ?? { moment: base.moment, along: base.along }), foot = footOf(o, w), starts = (JSON.parse(readFileSync(job.starts, 'utf8')) as Any).starts as number[][];
say(`the ride: ${JSON.stringify(judge(answered(o, w), EASIER))}, the foot at ${r(foot * STEP)} s`);
if (job.steer) {
  const way = wayOf(o, w), [a, b] = (job.which ?? [0, starts.length]) as [number, number];
  for (const share of (job.shares ?? [0.33, 0.5]) as number[]) for (let i = a; i < b; i += 1) {
    const z = starts[i], by = [0.05 * share * z[0], 5 * share * z[1], 0.3 * share * z[2]], at = { tick: foot, change: (run: Parameters<typeof change>[0]) => change(run, by[0], by[1], by[2]) }, t0 = Date.now(), f = follow(o, way, w, { ...job.steer, enter: at }), out = judge(answered(f.ride, w, undefined, { at }), EASIER), alone = judge(answered(o, w, undefined, { at }), EASIER);
    write({ share, i, by, off: f.off, out, alone, spec: specOf(f.ride, w), at: w, foot }); say(`${share} of the spread, start ${i} (${by.map((x) => r(x, 3)).join(' ')}): ${out.whole ? 'WHOLE' : 'not whole'}, nose ${out.nose}, up ${out.alive} s${out.why ? ` (${out.why})` : ''}; alone nose ${alone.nose}, up ${alone.alive} s; off ${f.off}, ${r((Date.now() - t0) / 1000, 0)} s`);
  }
} else if (job.mend) {
  const care: Care = { ...CARE, ...job.care }, shares = (job.shares ?? [0.33]) as number[], prices = (job.prices ?? [10]) as number[]; let ride = o, first: Rules | undefined;
  for (let n = 0; n <= job.mend; n += 1) {
    const { rules } = rulesOf(ride, w, { hold: job.hold }), at = footOf(ride, w), c = costOf(answered(ride, w), care), all: Any[] = [], out = judge(answered(ride, w), EASIER);
    for (const share of shares) for (const price of prices) for (const kind of (job.kinds ?? ['back', 'safe']) as string[]) { const { list, ...d } = door(ride, w, solveFor(rules, price, kind === 'safe' ? { ...care, tie: job.answerTie ?? 1 } : undefined), starts, share, { foot: at }); void list; all.push({ share, price, kind, whole: d.whole, came: d.came }); }
    write({ round: n, cost: c, out, door: all, spec: specOf(ride, w), at: w, minutes: r((Date.now() - began) / 60000, 1) });
    say(`${r((Date.now() - began) / 60000, 1)} min, round ${n}: cost ${r(c.cost, 1)} (${c.parts.join(' ')}), danger ${r(c.danger)}, nose ${out.nose}, lowest ${out.lowest}, level after ${out.levelAfter}, thin ${out.thin}, over ${out.over}; whole ${all.map((d) => `${d.kind} ${d.share} at ${d.price}: ${d.whole}`).join(', ')}`);
    if (n === job.mend) break; const better = mended(ride, w, care, rules, first); first ??= rules; if (!better.share) { say('no change makes it safer'); break; } say(`   ${r(better.share)} of the change: cost ${r(better.was, 1)} -> ${r(better.cost, 1)}, danger ${r(better.danger)}`); ride = better.ride;
  }
} else {
  const made = answersOf(o, w, { prices: job.prices ?? [3, 10, 30], hold: job.hold, small: job.small }); say(`the answers: a stretch ridden again ends right to ${made.same.toExponential(1)} small differences, a move is felt right to ${made.moved.toExponential(1)}; ${r((Date.now() - began) / 60000, 1)} min`);
  for (const rough of (job.rough ?? [false]) as boolean[]) for (const share of (job.shares ?? [0.33, 0.5]) as number[]) for (const T of job.alone === false ? made.list : [undefined, ...made.list]) for (const by of (T ? job.by ?? ['clock'] : ['clock']) as ('clock' | 'place')[]) {
    const { list, ...d } = door(o, w, T, starts, share, { foot, by, rough }); write({ share, price: T?.price ?? null, by, rough, ...d, list: list.map((a) => [a.nose, a.alive, a.lowest, a.whole ? 1 : 0]) });
    say(`${share} of the spread${rough ? ', with the blow' : ''}, ${T ? `answers at price ${T.price}, read by the ${by}` : 'no answers'}: ${d.came} of ${d.of} come 45 degrees up, ${d.up} up 2 s after the top, ${d.whole} whole`);
  }
  if (job.keep) { const T = made.list[0]; write({ answers: { from: T.from, ticks: T.ticks, hold: T.hold, parts: T.parts, price: T.price, high: T.high, entry: T.entry, S: Array.from(T.S, (x) => r(x, 4)), K: Array.from(T.K, (x) => r(x, 5)), names: ALL.map(([k, a]) => [k, a]), lots: T.parts.map((p) => LOT[p]) }, spec: base, at: w }); }
}
