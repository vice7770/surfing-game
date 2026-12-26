/**
 * Order 24, step B: is there any whole ride on a wall for our own surfer, up it, round at the top and down again? The game's surfer, board and water; what the balance sends the feet, the hips and the legs is replaced by
 * numbers over time inside the balance's own limits (`src/dev/bodyPlan.ts`), and nobody pushes from outside. The numbers and the start (speed, heading, how far ahead of the crest, how far from the white) are looked for,
 * judged only by what comes out. So this is somebody who knows everything that comes: it says what the body can do on that wall, not what a rule would do.
 *
 * A search that begins with nothing finds nothing here (step 3 of `../vertical-turn/README.md` took a night). So it walks: from a wall on which a whole ride is known to the wall asked for, in steps. At each step the ride is made
 * larger or smaller with the wall (lengths as its height, times and speeds as the root of it), our surfer is steered along it (`follow` of `wholeRide.ts`), and a climbing search (`climber.ts`) moves the start and all the numbers
 * until the ride is whole there. A step that fails is halved. How far it gets says what stops it.
 *   env ADDRESS=<file> WALLJOB=<json> OUT=<jsonl> [BASE=<jsonl>] [WAVEGZ=<file.wave.gz>] node dist/wall-turn/search.mjs
 * WALLJOB: `{ file, line, mirror, to, want, budget, more, step, least, minutes, seed, many, wide, gap, smooth, free, own, follow }`
 * - `file` (or `BASE`), `line`: the ride it begins with (a line with `spec`), on its own wall; `mirror`: the same ride on the other side, with the other foot in front (the Canyon's wave runs the other way than the test wall);
 * - `to`: the walls to walk to, one after the other: `{ height, through, peel, points }` (m; the water over the crest, m/s; how fast the white runs along; the top's angle by the distance from the white), or `{ moment, along, ahead, high }`:
 *   the recorded wave of `WAVEGZ`, from that moment of it, `high` its wall's height there, at one jump; or `{ from, share: 1, high }`: the same wave in steps, mixed with the wall it stands on (`mixWave.ts`);
 * - `want`: what counts as whole (`Want`; none: the easier turn of LINE.md);
 * - `budget`: rides at one wall before the step is halved; `more`: how many after the first whole one; `step`: the first step's share of the way; `free`: how much the start may change, `{ speed, heading, ahead, along, moment }`;
 * - `own`: other switches of the surfer; `follow`: `false`, or how it is steered (`Follow`).
 */
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { valueAt, type BodyPlan, type Part } from '../../../../src/dev/bodyPlan';
import { Climber } from './climber';
import { EASIER, LIMIT, between, clamp, fly, follow, grown, highOf, judge, mixed, r, recorded, rideOf, shapeOf, specOf, wayGrown, wayOf, type Any, type Ride, type Shape, type Wall, type Want } from './wholeRide';

const job = JSON.parse(readFileSync(process.env.WALLJOB!, 'utf8')) as Any, OUT = process.env.OUT!, write = (o: Any): void => appendFileSync(OUT, `${JSON.stringify(o)}\n`), say = (text: string): void => { if (job.say !== false) console.log(text); };
const began = Date.now(), minutes = (): number => (Date.now() - began) / 60000, until = (job.minutes ?? 60) as number;
const PARTS = (job.parts ?? ['across', 'lean', 'shoulders', 'legs', 'along']) as Part[];
const limit = { ...LIMIT, across: [-0.35, 0.35, 0.004, 0.1] as [number, number, number, number], along: [-0.3, 0.3, 0.012, 0.3] as [number, number, number, number], ...job.limit } as typeof LIMIT, want = { ...EASIER, ...job.want } as Want;
const FREE = { speed: 0.6, heading: 6, ahead: 0.5, along: 0.8, moment: 0.6, stretch: 0.12, shift: 0.1, ...job.free } as Record<string, number>, GAP = (job.gap ?? 2) as number, SMOOTH = (job.smooth ?? 0.25) as number;
/** The numbers a search moves, 0 to 1 each and 0.5 as the ride `o` has it: the start, the plan's pace and moment, then each part of the plan with a point every `gap` of its numbers. */
function shapeFor(o: Ride, w: Wall): { n: number; like: number[][]; ride: (x: ArrayLike<number>) => Ride } {
  const heads = ['speed', 'heading', 'ahead', 'along', ...(recorded(w) ? ['moment'] : []), 'stretch', 'shift'], P = o.plan, n = Math.round(((P.till ?? 4) - P.from) / P.every), places = [0]; while (places[places.length - 1] < n) places.push(Math.min(n, places[places.length - 1] + GAP));
  const m = places.length, H = heads.length, size = H + PARTS.length * m, list = Object.fromEntries(PARTS.map((k) => [k, Array.from({ length: n + 1 }, (_, i) => valueAt(P[k], P, Math.min(P.till ?? 4, P.from + i * P.every)) ?? (k === 'legs' ? 0.4 : 0))])) as Record<Part, number[]>;
  const like = Array.from({ length: size }, (_, i) => Array.from({ length: size }, (__, j) => { if (i < H || j < H || Math.floor((i - H) / m) !== Math.floor((j - H) / m)) return i === j ? 1 : 0; const a = places[(i - H) % m], b = places[(j - H) % m]; return i === j ? 1 : 0.98 * Math.exp(-0.5 * (((a - b) * P.every) / SMOOTH) ** 2); }));
  const ride = (x: ArrayLike<number>): Ride => {
    const v = (k: string): number => { const i = heads.indexOf(k); return i < 0 ? 0 : (x[i] - 0.5) * 2 * FREE[k]; }, q = 1 + v('stretch'), s = o.start;
    const plan: BodyPlan = { ...P, from: Math.max(0.2, P.from + v('shift')), every: P.every * q, till: 0 }; plan.till = plan.from + n * plan.every;
    PARTS.forEach((k, p) => {
      const [lo, hi, , lot] = limit[k], at = (j: number): number => (x[H + p * m + j] - 0.5) * 2 * lot; let j = 0;
      plan[k] = list[k].map((was, i) => { while (j < m - 2 && places[j + 1] <= i) j += 1; const f = clamp((i - places[j]) / (places[j + 1] - places[j]), 0, 1); return r(clamp(was + at(j) + (at(j + 1) - at(j)) * f, lo, hi), 5); });
    });
    return { ...o, start: { speed: Math.max(2, s.speed + v('speed')), heading: s.heading + v('heading'), ahead: s.ahead + v('ahead'), along: s.along + v('along'), ...(recorded(w) ? { moment: (s.moment ?? w.moment) + v('moment') } : {}) }, plan };
  };
  return { n: size, like, ride };
}

let state = ((job.seed ?? 1) * 7919 + 12345) >>> 0, rides = 0; const next = (): number => { state = (state + 0x6d2b79f5) >>> 0; let t = state; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
/** Looks for the best ride near `o` on `w`: until it is whole and `more` rides have made it better, or the budget is used up. */
function look(o: Ride, w: Wall, budget: number, more: number, wide: number): { best: Ride; out: Any; rides: number } {
  const S = shapeFor(o, w), half = new Array<number>(S.n).fill(0.5); let best = o, out = judge(fly(o, w, want.stay), want), n = 1, wholeAt = out.whole ? 0 : -1; rides += 1; if (budget <= 1) return { best, out, rides: 1 };
  const climber = new Climber(half, wide, job.many ?? 20, S.like, next);
  while (n < budget && minutes() < until && !(wholeAt >= 0 && n >= wholeAt + more)) {
    const tries = climber.ask().map((x) => { const q = S.ride(x.held), a = judge(fly(q, w, want.stay), want); n += 1; rides += 1; if (a.score > out.score) { out = a; best = q; if (a.whole && wholeAt < 0) wholeAt = n; } return a.score / 10 - x.past; });
    climber.tell(tries); if (climber.size < 0.004) break;
  }
  return { best, out, rides: n };
}

writeFileSync(OUT, `${JSON.stringify({ job })}\n`);
const base = readFileSync(process.env.BASE ?? job.file, 'utf8').trim().split('\n').map((l) => JSON.parse(l) as Any).filter((o) => o.spec)[job.line ?? 0].spec as Any;
let now: Wall = base.strip ? shapeOf(base.strip) : { moment: base.moment!, along: base.along! }, ride = rideOf(base, job.own);
if (job.mirror) { const T = ride.rest.trials.options; ride = { ...ride, rest: { ...ride.rest, side: -ride.rest.side, trials: { ...ride.rest.trials, options: { ...T, stance: (T.stance ?? 'regular') === 'regular' ? 'goofy' : 'regular' } } } }; }
{ const zero = look(ride, now, job.polish ?? 1, job.polish ?? 0, job.wide ?? 0.05); ride = zero.best; write({ at: now, out: zero.out, spec: specOf(ride, now) }); say(`the ride itself ${JSON.stringify(zero.out)}`); }
const budget = job.budget ?? 400, more = job.more ?? 60, wide = job.wide ?? 0.04;
for (const [i, goal] of (job.to as Wall[]).entries()) {
  const from: Wall = now, jump: boolean = recorded(goal) || recorded(from) || (mixed(from) && !mixed(goal)); let f = 0, step = jump ? 1 : (job.step ?? 0.2), stuck = false, way = wayOf(ride, now);
  while (f < 1 - 1e-9 && minutes() < until) {
    const to = Math.min(1, f + step), w: Wall = jump ? goal : mixed(goal) ? { ...goal, strip: from as Shape, share: to * goal.share } : between(from as Shape, goal as Shape, to), q = highOf(w) / highOf(now), tried = grown(ride, q); let first = tried;
    if (recorded(w)) tried.start = { ...tried.start, moment: tried.start.moment ?? w.moment, along: w.along ?? tried.start.along, ahead: w.ahead ?? tried.start.ahead };
    let out = judge(fly(tried, w, want.stay), want), how = 'as it was'; rides += 1; const plain = out;
    if (!out.whole && job.follow !== false) for (const more of (job.tries ?? [{}]) as Any[]) {
      const t0 = Date.now(), g = follow(tried, wayGrown(way, q), w, { limit, ...job.follow, ...more, ...(job.loud ? { say } : {}) }), a = judge(fly(g.ride, w, want.stay), want); rides += 1;
      say(`   steered along it in ${r((Date.now() - t0) / 1000, 0)} s, ${g.ticks} ticks, off ${g.off}${g.fell ? `, falls at ${r(g.fell)}` : ''}: ${JSON.stringify(a)}`); if (a.score > out.score) { out = a; first = g.ride; how = 'steered'; } if (out.whole || minutes() > until) break;
    }
    const found = out.whole && !job.always ? { best: first, out, rides: 0 } : look(first, w, jump ? (job.last ?? 4 * budget) : budget, more, jump ? (job.lastWide ?? 0.08) : wide);
    write({ goal: i, way: r(to, 4), at: w, how, rides: found.rides, all: rides, minutes: r(minutes(), 1), plain, first: out, out: found.out, spec: specOf(found.best, w) });
    say(`${r(minutes(), 1)} min, ${i}: ${r(to, 3)} of the way, ${recorded(w) ? `the recorded wall at ${w.moment}` : mixed(w) ? `${r(w.share)} of the recorded wall from ${w.from} s` : `${r(w.height)} m, ${r(w.through)} m/s`}, ${how}, ${found.rides} rides: ${found.out.whole ? 'WHOLE' : 'no'}${found.out.g13 ? ' G13' : ''} ${JSON.stringify(found.out)}`);
    if (found.out.whole) { f = to; ride = found.best; now = w; way = wayOf(ride, now); step = Math.min(0.5, step * (found.rides === 0 ? 1.7 : found.rides < budget / 2 ? 1.2 : 0.8)); }
    else if (step > (job.least ?? 0.02) && !jump) step /= 2;
    else { stuck = true; break; }
  }
  if (stuck || f < 1 - 1e-9) { write({ goal: i, stopped: r(f, 4), at: now, minutes: r(minutes(), 1) }); say(`stopped at ${r(f, 3)} of the way to wall ${i}`); break; }
}
write({ done: true, rides, minutes: r(minutes(), 1) }); say(`${rides} rides, ${r(minutes(), 1)} min`);
