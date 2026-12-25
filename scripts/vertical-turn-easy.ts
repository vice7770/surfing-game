/**
 * Dev only (step 3, E): climbs of the clips that are easy on our surfer's body. It grows on from climbs found before (`vertical-turn-stiff.ts`, `vertical-turn-night.ts`). A child counts when it does all four things the clips show, from the foot, within the legs and on the water; among
 * those the better one is the one for which the body on paper (`vertical-turn-means.mjs`) uses the smaller share of the limit it uses most: the reach across and along, the fold of the legs, the knees' push, what the ankles are told, the grip, the side swing, or how far its push is from the
 * one that board's way needs.
 *   env ADDRESS=<file> EASY=<json> OUT=<jsonl> node dist/scripts/vertical-turn-easy.mjs
 * On a recorded wave with `WAVE=<module>,<file>`, and `moment: [from, to]` in `search`.
 * EASY: `{ search, from: [jsonl], take, aim, skip, rounds, each, keep, seed, minutes, limits, only }`: `search` as in a plan of `vertical-turn-stiff.ts` (its set, its bounds, what is clean); `take` of the climbs of `from`, spread out, begin; `aim`: the share of every limit the body on paper is
 * held to (it goes past that only where it must); `calm`: how far off its own way the board may point on the way up, deg, before a climb counts as harder than its body's share says (1 and more: by how many times `calm` it slides); `skip`: for so long, s, the surfer still rides straight by themselves, and the body on paper begins then, folded and in balance; `limits`: some of the limits changed, for the question what more of one would bring; `only`: nothing grows, the
 * shares of the climbs taken are written.
 */
import { ride, OFF } from './vertical-turn-stiff';
import { pathOf } from './vertical-turn-path';
// @ts-ignore: plain JavaScript
import * as means from './vertical-turn-means.mjs';
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const STEP = 1 / 60, FEET = -0.244, r = (x: number, d = 3): number => Math.round(x * 10 ** d) / 10 ** d;
/** How our surfer stands in Compress after a second straight ahead (measured on the strip, 2026-12-24): over the feet, m, and how far before their middle the weight lies, m. */
const SETTLED = { high: 0.489, along: 0.045 };

const job = JSON.parse(readFileSync(process.env.EASY!, 'utf8')) as Any, OUT = process.env.OUT!, R = job.search as Any, set = R.sets[0] as Any, legs = R.clean.legs as number;
const START = ['speed', 'heading', 'ahead', 'along', 'moment'].filter((k) => R[k]), keys = [...START, ...Object.keys(R.two)], bound = keys.map((k) => (START.includes(k) ? R[k] : R.two[k]) as [number, number]);
const specOf = (x: number[]): Any => { const one: Any = { ...set }, two: Any = {}; keys.forEach((k, i) => { (START.includes(k) ? one : two)[k] = r(bound[i][0] + x[i] * (bound[i][1] - bound[i][0])); }); return { ...one, two }; };
const flat = (s: Any): number[] => keys.map((k, i) => Math.max(0, Math.min(1, ((START.includes(k) ? s[k] : s.two[k]) - bound[i][0]) / (bound[i][1] - bound[i][0]))));

/** All four things of the clips, as `vertical-turn-night.ts` counts them, but with the tail free. */
const clips = (o: Any): boolean => !!o.best && !!o.foot && o.foot.high <= 0.25 && o.heavy <= legs && o.wound <= 55 && !!o.clip && o.clip.off <= OFF && o.clip.stand >= 45 && o.clip.skid <= 45 && o.clip.round >= 120 && o.clip.white !== null && o.clip.white >= 0.6 && o.clip.down < 0 && o.low >= 0;

const whole = { ...means.LIMITS, hip: 0, ankle: 1, ...job.limits }, aim = (job.aim ?? 0.85) as number, L = means.shareOf(whole, aim), skip = Math.round((job.skip ?? 0.3) * 60), W = { reach: 1 / 0.05, along: 1 / 0.02, near: job.near ?? 1 };
/** The body on paper on that climb: the share it uses of each limit and the largest of them. `guess`: the controls of an answer to a climb like it. */
export function body(o: Any, ...guesses: (Float64Array | undefined)[]): Any {
  const path = pathOf(o), last = Math.min(path.ticks.length, Math.round((o.clip.t + Math.min(1.4, Math.max(0.8, o.clip.white + 0.1))) * 60)), D = means.deckOf(path, (skip + 1) * STEP, last * STEP, FEET);
  D.need = means.needOf(path, D, FEET);
  D.load = Float64Array.from({ length: D.n }, (_, k) => { const t = path.ticks[D.first - 1 + k]; return Math.max(0, (t[14] * D.R[k * 9 + 3] + t[15] * D.R[k * 9 + 4] + t[16] * D.R[k * 9 + 5]) / means.G); });
  // Folded, and upright over the place where the weight lies.
  const at = [0, 1, 2].map((j) => D.p[j] + SETTLED.along * D.R[6 + j] + (j === 1 ? SETTLED.high : 0)), goes = [0, 1, 2].map((j) => (D.p[6 + j] - D.p[j]) / (2 * STEP));
  const begin = Float64Array.from([...at, ...goes, 0, 0, 0, 0, 1, 0, SETTLED.along, 0, 0, 0, 0]);
  // From nothing the answer often stays far from the best one: every guess is tried, and the cheapest answer counts.
  const fit = (guess: Float64Array): Float64Array => { const U = new Float64Array(D.n * NU); U.set(guess.subarray(0, Math.min(guess.length, U.length))); return U; };
  let S: Any; for (const guess of guesses.length ? guesses : [undefined]) { const one = means.solve(D, L, W, guess ? { U: fit(guess) } : undefined, guess ? (job.again ?? 60) : (job.first ?? 200), begin); if (!S || one.cost < S.cost) S = one; }
  const { most, at: when } = means.used(D, L, S, whole), v = means.verdict(D, L, S);
  // The push may stray from what the way needs by what a few cm and degrees of the board's place make up for (`NEAR`), in the mean.
  most.push = r(v.off.all * 0.85); when.push = null;
  const [which, share] = Object.entries(most as Record<string, number>).reduce((a, b) => (b[1] > a[1] ? b : a));
  return { share: r(share), which, when: when[which] === null ? null : r(when[which] - o.clip.t, 2), most, cost: r(S.cost, 1), end: v.end, U: S.U as Float64Array, from: skip, to: last };
}
const NU = 9;

if (process.env.EASY) {
  let state = ((job.seed ?? 1) * 7919 + 12345) >>> 0;
  const next = (): number => { state = (Math.imul(state, 1664525) + 1013904223) >>> 0; return state / 4294967296; };
  const began = Date.now(), minutes = (): number => (Date.now() - began) / 60000, write = (line: Any): void => appendFileSync(OUT, `${JSON.stringify(line)}\n`);
  writeFileSync(OUT, `${JSON.stringify({ job })}\n`);
  type One = { x: number[]; o: Any; b: Any; hard: number };
  /** How hard a climb is: the largest share its body needs, or with `calm` how many times that it slides, if that is more than once and more than the share. */
  const hardOf = (o: Any, b: Any): number => (job.calm && o.clip.skid > job.calm ? Math.max(b.share, o.clip.skid / job.calm) : b.share);
  const far = (a: number[], b: number[]): number => Math.hypot(...a.map((v, i) => v - b[i])), shown = (o: Any, b: Any, round: number, full = false): Any => ({ round, share: b.share, which: b.which, when: b.when, body: b.most, cost: b.cost, ...(full ? { paper: { from: b.from, to: b.to, U: Array.from(b.U as Float64Array, (x) => r(x, 5)) } } : {}), ...o });
  const all = (job.from as string[]).flatMap((f) => readFileSync(f, 'utf8').trim().split('\n').map((l) => JSON.parse(l) as Any)).filter((o) => o.spec && clips(o)).sort((a, b) => (job.calm ? a.clip.skid - b.clip.skid : 0) || (a.share ?? 9) - (b.share ?? 9) || b.score - a.score);
  // The first ones: the climbs found before, each as far as can be from those already taken; with `calm` the ones that slide least.
  const pool = all.map((o) => ({ o, x: flat(o.spec) })), first: typeof pool = [];
  while (first.length < Math.min(job.take ?? 40, pool.length)) { if (job.calm) { first.push(pool[first.length]); continue; } let best = pool[0], most = -1; for (const p of pool) { const d = first.length ? Math.min(...first.map((f) => far(f.x, p.x))) : 1; if (d > most) { most = d; best = p; } } first.push(best); }
  let best: One[] = [];
  for (const { x } of first) {
    if (job.minutes && minutes() > job.minutes) break;
    const o = ride(specOf(x), plan(), false, R.clean); if (!clips(o)) continue;
    const b = body(o); best.push({ x, o, b, hard: hardOf(o, b) });
  }
  best.sort((a, b) => a.hard - b.hard);
  // Once more from the answers to the easiest of the others: what a climb needs is not to hang on where the reckoning began.
  if (job.twice ?? true) for (let n = 0; n < 2; n += 1) { const good = best.slice(0, 3).map((k) => k.b.U as Float64Array); for (const k of best) { const b = body(k.o, k.b.U, ...good); if (b.cost < k.b.cost) { k.b = b; k.hard = hardOf(k.o, b); } } best.sort((a, b) => a.hard - b.hard); }
  for (const k of best) write(shown(k.o, k.b, 0, true));
  console.log('first', best.length, 'of', first.length, 'climbs, minutes', r(minutes(), 1), 'shares', best.slice(0, 8).map((k) => `${k.b.share} ${k.b.which}, slides ${k.o.clip.skid}`).join('; '));
  if (!job.only) for (let round = 1; round <= (job.rounds ?? 60) && !(job.minutes && minutes() > job.minutes); round += 1) {
    best = best.slice(0, job.keep ?? 16); const from = best.slice(); let rides = 0, count = 0;
    for (let n = 0; n < (job.each ?? 40) && !(job.minutes && minutes() > job.minutes); n += 1) {
      const p = from[Math.floor(next() * from.length)], a = p.x, b = next() < 0.2 ? from[Math.floor(next() * from.length)].x : a, wide = [0.1, 0.04, 0.012][Math.floor(next() * 3)];
      const x = a.map((v, i) => { const w = next() < 0.5 ? v : b[i]; return next() < 0.5 ? w : Math.max(0, Math.min(1, w + wide * (next() + next() - 1))); }), o = ride(specOf(x), plan(), false, R.clean); rides += 1;
      if (!clips(o)) continue;
      count += 1; const k = body(o, p.b.U); best.push({ x, o, b: k, hard: hardOf(o, k) }); write(shown(o, k, round, hardOf(o, k) <= from[Math.min(from.length, 8) - 1].hard));
    }
    best.sort((a, b) => a.hard - b.hard);
    console.log(round, 'rides', rides, 'climbs', count, 'minutes', r(minutes(), 1), 'best', best.slice(0, 4).map((k) => `${k.b.share} ${k.b.which}, slides ${k.o.clip.skid}`).join('; '));
  }
  write({ done: true, minutes: r(minutes(), 1) });
}
function plan(): number { return (job.seconds ?? 4) as number; }
