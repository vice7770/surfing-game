/**
 * How wide the door of a whole ride really is (order 24, step B): from starts that are off by a share of the spread, put in where the plan begins, the same meeting of surfer and wave is ridden three ways. By the ride's table of answers; by answers that look a second ahead and know the
 * body's limits (`foresight.ts`); and, where both fail, with a plan of its own that is worked out for that start from table to table (`mended`), which is the most the body could do that we can find. What the first loses against the last is the rule's fault and not the body's.
 *   env ADDRESS=<file> WAVEGZ=<file.wave.gz> OWNJOB=<json> OUT=<jsonl> [CACHE=<folder for the rules>] node dist/wall-turn/own.mjs
 * Table and foresight both go by the rules of the found ride: on its own wave they so know the water ahead. How they do on water they don't know is told apart: `versions` rides LINE.md's six versions of the meeting (the other recording is WAVEGZ0's), five of which are another wave than the rules'.
 * OWNJOB: `{ file, line, price (of the table), starts (a file), shares, take (so many starts, from the first), foot: true (put in at the wall's foot and not where the plan begins), ways: ['table', 'sight', 'own'], sight: [{ horizon, rounds, price, tie }], rounds (of an own plan), versions: true, care, minutes }`.
 */
import { createHash } from 'node:crypto';
import { appendFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { deserialize, serialize } from 'node:v8';
import { CARE, answered, asRidden, change, costOf, footOf, mended, quickly, rulesOf, solveFor, watchFor, type Care, type Rules, type Told } from './answers';
import { foresight, type How } from './foresight';
import { atOf, wallAt, type Meeting } from './together';
import { EASIER, cameFrom, judge, r, rideOf, specOf, wallOf, type Any, type Ride } from './wholeRide';

/** What OWNJOB asks for (`keepTogether.ts` keeps the wave first: TO, BASE, STARTSFILE). */
export function own(): void {
  const job = JSON.parse(readFileSync(process.env.OWNJOB!, 'utf8')) as Any, OUT = process.env.OUT!, began = Date.now(), minutes = (): number => r((Date.now() - began) / 60000, 1), write = (o: Any): void => appendFileSync(OUT, `${JSON.stringify(o)}\n`), say = (t: string): void => console.log(t); writeFileSync(OUT, `${JSON.stringify({ job })}\n`);
  const lines = readFileSync(process.env.BASE ?? job.file, 'utf8').trim().split('\n').map((l) => JSON.parse(l) as Any).filter((x) => x.spec), line = job.line === 'last' ? lines[lines.length - 1] : lines[job.line ?? 0], ride = rideOf(line.spec), w = wallOf(line), starts = ((JSON.parse(readFileSync(process.env.STARTSFILE ?? job.starts, 'utf8')) as Any).starts as number[][]).slice(0, job.take ?? 30), care: Care = { ...CARE, ...job.care }, ways = (job.ways ?? ['table', 'sight', 'own']) as string[];
  watchFor(2.2); quickly(true);
  /** The ride's rules, from the folder where they have been measured before. */
  function known(o: Ride): Rules { const name = process.env.CACHE ? `${process.env.CACHE}/${createHash('sha1').update(JSON.stringify([o, w, process.env.WAVEGZ?.split('/').pop(), 'rules'])).digest('hex').slice(0, 16)}.v8` : ''; if (name && existsSync(name)) return deserialize(readFileSync(name)) as Rules; const { rules } = rulesOf(o, w, { thin: true }); if (name) writeFileSync(name, serialize({ ...rules, S: rules.S.slice(), seen: rules.seen.slice(), numbers: rules.numbers.slice() })); return rules; }
  const R = known(ride), T = solveFor(R, job.price ?? 30), foot = footOf(ride, w), tick = job.foot ? foot : R.from; { const out = judge(answered(ride, w, T), EASIER); say(`${minutes()} min: the ride with its table: ${out.whole ? 'whole' : 'not whole'}, nose ${out.nose}, stands ${out.up} s, falls ${out.alive}; the plan from tick ${R.from}, ${R.ticks} long, the foot at ${foot}, highest at ${R.from + R.top}`); }
  const sights = ways.includes('sight') ? ((job.sight ?? [{ horizon: 30, rounds: 3, price: 10, tie: 0.3 }]) as How[]) : [];
  for (const how of sights) { const s = foresight(R, T, care, how), out = judge(answered(ride, w, T, { foresee: s.next }), EASIER); say(`   the ride itself with foresight ${JSON.stringify(how)}: ${out.whole ? 'whole' : 'not whole'}, nose ${out.nose}, stands ${out.up} s, falls ${out.alive}; ${r(s.spent() / R.A.length, 1)} ms a stretch`); }
  if (job.versions) {
    // The six versions of LINE.md: what the wave does later differs from what the rules say, all but in the first.
    const spread = { speed: 0.05, way: 5, white: 0.3, crest: 0.3 }, six: Meeting[] = [{ name: 'itself', z: [0, 0, 0, 0], water: 0 }, ...(cameFrom() ? [{ name: 'the other recording', z: [0, 0, 0, 0], water: 1 } as Meeting] : []), ...[1, -1].map((c): Meeting => ({ name: `crest ${0.15 * c}`, z: [0, 0, 0, (0.15 * c) / spread.crest], water: 0 })), ...[1, -1].map((c): Meeting => ({ name: `white ${0.2 * c}`, z: [0, 0, (0.2 * c) / spread.white, 0], water: 0 }))];
    for (const [name, make] of [['table', undefined], ...sights.map((how, k) => [`sight${k || ''}`, () => foresight(R, T, care, how).next] as const)] as [string, (() => NonNullable<Told['foresee']>) | undefined][]) { const l = six.map((m) => ({ name: m.name, ...judge(answered(ride, wallAt(w, m), T, { at: atOf(m, spread, R.from), foresee: make?.() }), EASIER) })); write({ versions: name, list: l.map((o) => ({ name: o.name, whole: o.whole, nose: o.nose, alive: o.alive })) }); say(`   ${name}: ${l.filter((o) => o.whole).length} of ${l.length} versions whole (${l.map((o) => `${o.name}: ${o.whole ? 'whole' : `stands ${o.up} s, falls ${o.alive}`}, nose ${o.nose}`).join('; ')})`); }
  }
  for (const f of (job.shares ?? [0.33]) as number[]) {
    const sum: Record<string, number> = {}, came: Record<string, number> = {}, all: Any[] = []; let own = 0, tried = 0;
    for (const [i, z] of starts.entries()) {
      const at: NonNullable<Told['at']> = { tick, change: (run) => change(run, 0.05 * f * z[0], 5 * f * z[1], 0.3 * f * z[2]) }, row: Any = { share: f, start: i }; let best: { cost: number; ride: Ride } | undefined;
      const go = (name: string, foresee?: Told['foresee']): boolean => { const g = answered(ride, w, T, { at, soft: true, stay: 2.2, foresee: foresee }), c = costOf(g, care).cost, out = judge({ rows: g.fell === undefined ? g.rows : g.rows.filter((q) => q.t < g.fell! - 1e-6), fell: g.fell, why: g.why }, EASIER); if (!best || c < best.cost) best = { cost: c, ride: asRidden(ride, T, g.numbers!) }; row[name] = { whole: out.whole, nose: out.nose, up: out.alive, cost: r(c, 0) }; if (out.whole) sum[name] = (sum[name] ?? 0) + 1; if (out.nose >= 45) came[name] = (came[name] ?? 0) + 1; return out.whole; };
      let done = ways.includes('table') ? go('table') : false; sights.forEach((how, k) => { if (go(`sight${k || ''}`, foresight(R, T, care, how).next)) done = true; });
      if (!done && ways.includes('own') && best && minutes() < (job.minutes ?? 120)) {
        tried += 1; let n = best.ride, stale = 0, out: Any, spent = 0; for (; spent < (job.rounds ?? 6) && stale < 2;) { const m = mended(n, w, care, undefined, R, at); spent += 1; if (!m.share) break; stale = m.cost > 0.9 * m.was ? stale + 1 : 0; n = m.ride; out = judge(answered(n, w, undefined, { at }), EASIER); if (out.whole) break; }
        row.own = { whole: !!out?.whole, nose: out?.nose, up: out?.alive, tables: spent }; if (out?.whole) { own += 1; row.spec = specOf(n, w); }
      }
      all.push(row); write(row); if (!done && row.own) say(`      ${minutes()} min, start ${i} (${z.map((x) => r(f * x)).join(', ')}): ${ways.filter((k) => k !== 'own').map((k) => `${k} up ${row[k]?.up}`).join(', ')}; an own plan ${row.own.whole ? 'WHOLE' : 'no'} after ${row.own.tables} tables, nose ${row.own.nose}, up ${row.own.up}`);
    }
    const names = [...new Set(all.flatMap((a) => Object.keys(a)))].filter((k) => k === 'table' || k.startsWith('sight')); say(`${minutes()} min, ${f} of the spread, ${job.foot ? 'at the foot' : 'where the plan begins'}, ${starts.length} starts: ${names.map((k) => `${k} ${sum[k] ?? 0} whole, ${came[k] ?? 0} over 45`).join('; ')}${tried ? `; of the ${tried} neither rides ${own} with a plan of their own` : ''}`); write({ share: f, sum, came, own, tried, of: starts.length });
  }
  write({ done: true }); say(`${minutes()} min`);
}
if (process.env.OWNJOB && !process.env.TO) own();
