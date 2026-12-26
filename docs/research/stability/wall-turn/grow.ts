/**
 * A family of whole rides on one wall (order 24, steps B and C): one for each kind of arrival, each found from its neighbour. It begins with one whole ride; for an arrival asked for it takes the known ride that began most like it, goes a
 * part of the way over in how the surfer comes (speed, heading, how far from the white and from the crest, and on a recorded wave the moment), and steers the surfer along the known ride's way (`follow` of `wholeRide.ts`: full knowledge of
 * what comes, the body's own limits). A ride that is whole joins the family and is the next one to begin from; when none comes, the next step is half as long.
 *   env ADDRESS=<file> GROWJOB=<json> OUT=<jsonl> [WAVEGZ=<file.wave.gz>] node dist/wall-turn/grow.mjs
 * GROWJOB: `{ files, wall, box, aims, many, seed, budget, reach, least, follow, tries, minutes }`
 * - `files`: where the known rides are (lines with `spec`; only the whole ones of the same wall are taken, ridden again first);
 * - `box`: how far the arrivals lie from the first ride's start, `{ speed: [from, to], heading, along, ahead, moment }`; `many` of them drawn evenly with `seed`, or `aims`: a list of them;
 * - `budget`: rides for one arrival; `reach`: the longest step, in units of `UNIT`; `least`: the shortest.
 */
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { EASIER, LIMIT, fly, follow, judge, r, rideOf, shapeOf, specOf, wayOf, type Any, type Ride, type Wall, type Way } from './wholeRide';

const job = JSON.parse(readFileSync(process.env.GROWJOB!, 'utf8')) as Any, OUT = process.env.OUT!, write = (o: Any): void => appendFileSync(OUT, `${JSON.stringify(o)}\n`), say = (t: string): void => console.log(t), began = Date.now(), minutes = (): number => (Date.now() - began) / 60000, until = (job.minutes ?? 60) as number;
const KEYS = ['speed', 'heading', 'along', 'ahead', 'moment'] as const, UNIT = { speed: 0.5, heading: 4, along: 0.6, ahead: 0.4, moment: 0.3, ...job.unit } as Record<(typeof KEYS)[number], number>;
const limit = { ...LIMIT, across: [-0.35, 0.35, 0.004, 0.1], along: [-0.3, 0.3, 0.012, 0.3], ...job.limit } as typeof LIMIT;
const startOf = (o: Ride): number[] => KEYS.map((k) => o.start[k] ?? 0), far = (a: number[], b: number[]): number => Math.hypot(...a.map((x, i) => (x - b[i]) / UNIT[KEYS[i]]));
let state = ((job.seed ?? 1) * 7919 + 12345) >>> 0; const next = (): number => { state = (state + 0x6d2b79f5) >>> 0; let t = state; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

interface Known { ride: Ride; way: Way; at: number[]; out: Any; from: number }
writeFileSync(OUT, `${JSON.stringify({ job })}\n`);
const family: Known[] = []; let wall: Wall | undefined = job.wall;
for (const file of job.files as string[]) for (const line of readFileSync(file, 'utf8').trim().split('\n').map((l) => JSON.parse(l) as Any)) {
  if (!line.spec || (line.out && !line.out.whole)) continue; const ride = rideOf(line.spec); wall ??= line.spec.strip ? shapeOf(line.spec.strip) : { moment: line.spec.moment, along: line.spec.along }; const out = judge(fly(ride, wall), EASIER); if (!out.whole) continue;
  family.push({ ride, way: wayOf(ride, wall), at: startOf(ride), out, from: -1 }); write({ known: family.length - 1, at: startOf(ride), out, spec: specOf(ride, wall), wall }); if (job.one) break;
}
say(`${family.length} known rides`); const centre = family[0].at, box = job.box as Record<string, [number, number]>;
const aims = (job.aims ?? Array.from({ length: job.many ?? 10 }, () => KEYS.map((k, i) => (box[k] ? centre[i] + box[k][0] + next() * (box[k][1] - box[k][0]) : centre[i])))) as number[][];
let tried = 0, came = 0;
for (const [a, aim] of aims.entries()) {
  let reach = (job.reach ?? 1) as number, there = false, spent = 0; const failed = new Set<string>();
  while (!there && spent < (job.budget ?? 12) && minutes() < until) {
    const near = family.map((k, i) => ({ i, d: far(k.at, aim) })).sort((p, q) => p.d - q.d)[0], k = family[near.i], f = near.d <= reach * 1.05 ? 1 : reach / near.d, to = k.at.map((x, i) => x + f * (aim[i] - x)), key = `${near.i} ${r(f, 3)}`; if (failed.has(key)) { reach /= 2; if (reach < (job.least ?? 0.12)) break; continue; }
    const start = Object.fromEntries(KEYS.filter((n) => k.ride.start[n] !== undefined).map((n) => [n, to[KEYS.indexOf(n)]])) as unknown as Ride['start'], from: Ride = { ...k.ride, start }; let best = judge(fly(from, wall!), EASIER), ride = from, how = 'as it was'; spent += 1; tried += 1; const t0 = Date.now();
    for (const more of (job.tries ?? [{}]) as Any[]) { if (best.whole) break; const g = follow(from, k.way, wall!, { limit, asIs: true, ...job.follow, ...more }), out = judge(fly(g.ride, wall!), EASIER); if (out.score > best.score) { best = out; ride = g.ride; how = `steered, off ${g.off}`; } }
    write({ aim: a, step: spent, from: near.i, f: r(f, 3), reach: r(reach, 3), at: to.map((x) => r(x, 4)), out: best, how, minutes: r(minutes(), 1), ...(best.whole ? { known: family.length, spec: specOf(ride, wall!) } : {}) });
    say(`${r(minutes(), 1)} min, arrival ${a} (${aim.map((x) => r(x, 2)).join(' ')}), from ride ${near.i} (${r(near.d, 2)} away) ${r(100 * f, 0)} % of the way in ${r((Date.now() - t0) / 1000, 0)} s, ${how}: ${best.whole ? 'WHOLE' : 'no'}${best.g13 ? ' G13' : ''} nose ${best.nose} up ${best.alive} s${best.why ? ` (${best.why})` : ''}`);
    if (best.whole) { family.push({ ride, way: wayOf(ride, wall!), at: to, out: best, from: near.i }); if (f === 1) there = true; else reach = Math.min(job.most ?? 2 * (job.reach ?? 1), reach * 1.4); } else { failed.add(key); reach /= 2; if (reach < (job.least ?? 0.12)) break; }
  }
  if (there) came += 1; write({ arrival: a, aim: aim.map((x) => r(x, 4)), there, spent, left: r(Math.min(...family.map((k) => far(k.at, aim))), 2) }); say(`arrival ${a}: ${there ? 'a whole ride' : 'none found'} after ${spent}; ${came} of ${a + 1}, ${family.length} rides in the family, ${tried} tried, ${r(minutes(), 1)} min`); if (minutes() > until) break;
}
write({ done: true, came, of: aims.length, family: family.length, tried, minutes: r(minutes(), 1) });
