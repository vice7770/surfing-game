/**
 * One setting for many low turns (README, step 3): the search's own part; the rides are ridden by `top.ts`'s workers (`do: 'serve'`), one a wave, over the folder `desk`.
 * JOB: `desk`, `ids` (the workers), `from` ([{ x, free, form }]: what it begins from, each tried first), `sigma`, `lambda`, `rounds`, `best` (how many of them are climbed from), `starts` (which starts count), `random`, `moves` (ticks by which button and throw are off, for each wave's first, second, third low turn), `worst` (the share of the worst low turns' own cost in the mean, 0).
 */
import { appendFileSync, existsSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { Cma, clamp, rng } from './cma';
import type { Any } from '../../top-turn/tools/sea';

const J = JSON.parse(readFileSync(process.env.JOB!, 'utf8')) as Any, OUT = process.env.OUT!, idle = new Int32Array(new SharedArrayBuffer(4)), nap = (ms: number): void => { Atomics.wait(idle, 0, 0, ms); }, say = (o: Any): void => appendFileSync(`${OUT}.jsonl`, `${JSON.stringify(o)}\n`), began = Date.now();
writeFileSync(`${OUT}.jsonl`, ''); let g = 0;
const till = (f: string): void => { const t = Date.now(); while (!existsSync(f)) { if (Date.now() - t > 7.2e6) { writeFileSync(`${J.desk}/stop`, ''); throw new Error(`nobody answers: ${f}`); } nap(60); } };
for (const id of J.ids) till(`${J.desk}/here-${id}.json`);
interface Try { x: number[]; free: boolean; form: string }
/** Past `cap` a low turn's cost counts a third, and nothing past 30: one that cannot be turned does not lead the search, but a try that comes nearer is still seen. */
const cap = J.cap ?? 12;
function rate(all: Try[], stage: string): number[] {
  writeFileSync(`${J.desk}/tmp-ask`, JSON.stringify({ starts: J.starts, moves: J.moves, all })); renameSync(`${J.desk}/tmp-ask`, `${J.desk}/ask-${g}.json`);
  const told = (J.ids as string[]).map((id) => { const f = `${J.desk}/tell-${g}-${id}.json`; till(f); return JSON.parse(readFileSync(f, 'utf8')) as Any; }); g += 1;
  return all.map((a, k) => { const v = told.flatMap((t) => t.v[k]) as Any[], cost = v.reduce((s, o) => s + (o.cost <= cap ? o.cost : cap + (Math.min(30, o.cost) - cap) * 0.33), 0) / v.length; say({ kind: 'try', stage, form: a.form, free: a.free ? 1 : 0, cost: Math.round(cost * 1000) / 1000, x: a.x.map((q) => Math.round(q * 1e4) / 1e4), v }); return cost; });
}
const random = rng(J.random ?? 1), first = (J.from as Try[]).map((f) => ({ ...f, cost: 0 })), costs: number[] = []; for (let i = 0; i < first.length; i += 16) costs.push(...rate(first.slice(i, i + 16), 'from'));
first.forEach((f, i) => { f.cost = costs[i]; }); first.sort((a, b) => a.cost - b.cost); const best = { ...first[0] };
// `each`: the best one of every form's name, and not the best of all.
const names = new Set<string>(), begins = J.each ? first.filter((f) => !names.has(f.form) && names.add(f.form)) : first;
for (const b of begins.slice(0, J.best ?? 1)) {
  const c = new Cma(b.x.slice(), J.sigma, J.lambda, random, undefined, true);
  for (let r = 0; r < J.rounds; r += 1) { const xs = c.ask(); if (r === 0) xs[0] = b.x.slice(); const put = xs.map(clamp), cost = rate(put.map((p) => ({ x: p.x, free: b.free, form: b.form })), `climb ${b.form}`); cost.forEach((v, k) => { if (v < best.cost) Object.assign(best, { x: put[k].x, free: b.free, form: b.form, cost: v }); }); c.tell(xs, cost.map((v, k) => v + put[k].pays)); }
  // Where the search stands, and not only the luckiest try.
  const mid = clamp(c.mean).x, [v] = rate([{ x: mid, free: b.free, form: b.form }], 'mean'); if (v < best.cost) Object.assign(best, { x: mid, free: b.free, form: b.form, cost: v });
}
say({ kind: 'best', ...best }); writeFileSync(`${J.desk}/stop`, ''); say({ kind: 'done', seconds: (Date.now() - began) / 1000 });
