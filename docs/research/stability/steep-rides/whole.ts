/**
 * Part C of `LINE.md`: the whole ride of step 3 looked for on one of the Canyon's own recorded walls, from a given moment of it. It begins from the found ride (`claude/vertical-turn` 38ff3ddfc, `step3-answers.jsonl`, line 1). First `draws` tries that only change where and how
 * fast the surfer starts, when the movement begins and how quickly it runs; then the best `take` of them are climbed (`climb` of `vertical-turn-stiff.ts`): those numbers, the stick's and the body's own (`BodyPlan`), all inside the balance's own limits. A ride ends with the fall by the game's own rules.
 * It belongs beside that branch's scripts: copy this file and `look.ts` (its imports one folder up) into `scripts/` there, and `src/wave/steepMap.ts` with `SteepFaceTracker.ts` of `claude/canyon-steep`, which `look.ts` names.
 *   env ADDRESS=<file> WAVE=<steepWave module>,<recorded wave> FOUND=<jsonl of the found ride> WHOLE=<json> OUT=<jsonl>
 * WHOLE: `{ line, moment, start: { speed, heading, ahead, along }, late, pace, draws, take, knot, wide, many, rounds, minutes, seconds, seed, judge }`; the start's numbers, `late` (s) and `pace` (times) as [least, most]; `judge` as in `vertical-turn-free.ts`. With `FROM=<jsonl>` the best ride of an earlier run is climbed on instead (no draws).
 */
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { driveBody, valueAt, type BodyPlan, type Part } from '../src/dev/bodyPlan';
import { FaceRide, FACE_STEP as STEP, type FaceSpec } from '../src/dev/faceRide';
import type { RecordedWall } from '../src/dev/recordedWall';
import { COLS, LIMITS, look } from './look';
import { judgeOf, type Row } from './vertical-turn-free';
import { LIMIT, options, wave } from './vertical-turn-plan';
import { climb } from './vertical-turn-stiff';

type Any = any;
const r = (x: number, d = 4): number => Math.round(x * 10 ** d) / 10 ** d, clamp = (x: number, a: number, b: number): number => Math.max(a, Math.min(b, x));
const job = JSON.parse(readFileSync(process.env.WHOLE!, 'utf8')) as Any, OUT = process.env.OUT!, write = (o: Any): void => appendFileSync(OUT, `${JSON.stringify(o)}\n`);
const lines = (file: string): Any[] => readFileSync(file, 'utf8').trim().split('\n').map((l) => JSON.parse(l) as Any).filter((l) => l.spec);
const FROM = process.env.FROM, old = FROM ? lines(FROM).filter((l) => l.done || l.best).pop() : lines(process.env.FOUND!)[job.line ?? 0], found = old.spec as Any, was = found.trials.body as BodyPlan;
if (!wave) throw new Error('no recorded wave');
const PARTS = ['across', 'lean', 'legs', 'along', 'shoulders'] as Part[], bound = { ...LIMIT, across: [-0.35, 0.35, 0.004, 0.1] } as Record<Part, [number, number, number, number]>;
const START = ['speed', 'heading', 'ahead', 'along'] as const, HANDS = { turn: 40, rest: 0.3, high: 0.3, back: 40 } as Record<string, number>;
const every = was.every, long = (was.till ?? 4) - was.from, gap = job.knot ?? 0.3, knots = Math.round((long * job.pace[1]) / gap), own = START.length + 2 + Object.keys(HANDS).length, size = own + PARTS.length * knots;
const from = (range: number[], x: number): number => range[0] + x * (range[1] - range[0]), back = (range: number[], v: number): number => clamp((v - range[0]) / (range[1] - range[0]), 0, 1);

/** From numbers of 0 to 1 to a ride: the start; the movement `late` s later and `pace` times as slow; the stick's four; and what is added to each number of the body, in shares of a lot of it, with straight lines between knots `gap` s apart. */
function specOf(x: ArrayLike<number>): FaceSpec {
  const late = from(job.late, x[4]), pace = from(job.pace, x[5]), begin = r(Math.max(0.3, was.from + late)), n = Math.round((long * pace) / every), plan: BodyPlan = { ...was, from: begin, till: r(begin + n * every) };
  PARTS.forEach((k, p) => {
    const [lo, hi, , lot] = bound[k], at = (i: number): number => (i <= 0 ? 0 : (x[own + p * knots + Math.min(knots, i) - 1] - 0.5) * 2 * lot);
    plan[k] = Array.from({ length: n + 1 }, (_, i) => { const q = (i * every) / gap, a = Math.floor(q + 1e-9), v = valueAt(was[k], was, Math.min(was.till ?? 4, was.from + (i * every) / pace)) ?? (k === 'legs' ? 0.4 : 0); return r(clamp(v + at(a) + (at(a + 1) - at(a)) * (q - a), lo, hi), 5); });
  });
  const two = { ...found.two, at: r(begin + (found.two.at - was.from) * pace) }; Object.entries(HANDS).forEach(([k, lot], i) => { two[k] = r(Math.max(0, found.two[k] + (x[6 + i] - 0.5) * 2 * lot)); });
  return { ...found, moment: job.moment, ...Object.fromEntries(START.map((k, i) => [k, r(from(job.start[k], x[i]))])), two, trials: { ...found.trials, body: plan } } as FaceSpec;
}
/** The old ride in these numbers. */
const asFound = (): number[] => { const x = new Array<number>(size).fill(0.5); START.forEach((k, i) => { x[i] = back(job.start[k], found[k]); }); x[4] = back(job.late, 0); x[5] = back(job.pace, 1); return x; };

let rides = 0;
/** One ride by the game's own rules; `rows`: every tick as the rides of part A and B are read. */
function go(spec: FaceSpec, rows?: (number | null)[][]): Any {
  const body = (spec.trials as Any).body as BodyPlan, bare = { ...spec, trials: { ...spec.trials } } as FaceSpec; delete (bare.trials as Any).body;
  const run = new FaceRide(bare, options, wave), face = run.face as RecordedWall, judged = judgeOf(run, job.judge), all: Row[] = [], rider = run.session.rider as Any; driveBody(run, { plan: body });
  let fell: number | undefined, why = ''; rider.separate = (cause: string): void => { if (fell === undefined) { fell = run.time; why = `${cause}/${rider.fallTest}`; } };
  rides += 1;
  for (let k = 1; k <= Math.round((job.seconds ?? 6.5) / STEP) && !face.over; k += 1) {
    run.step(); if (fell !== undefined) break;
    const o = judged.read(); all.push(o); if (o.d < -3) break;
    if (rows) {
      const c = run.session.board.centerOfMass, x = c.x + (face as Any).x0, z = c.z + (face as Any).z0, crest = wave!.crestAt(x), foot = wave!.footAt(x), wall = Number.isFinite(crest) ? { slot: 0, share: wave!.shareAt(x), height: wave!.highAt(x), low: 0, crestZ: crest, footZ: foot, ahead: run.along, toCrest: z - crest, toFoot: z - foot, pace: wave!.pace ?? NaN } : undefined;
      rows.push(look(run.session, run.water as Any, run.time, { valid: true, aheadOfCrest: run.ahead, crestSpeed: wave!.pace ?? NaN }, run.input as Any, wall, null, run.side));
    }
  }
  return judged.clip(all, fell, why);
}

let seed = (job.seed ?? 1) >>> 0; const next = (): number => { seed = (seed + 0x6d2b79f5) >>> 0; let t = seed; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
/** Real time, ms, without the stretches in which the process was put to sleep: more than 8 s between two looks at the clock count as nothing. */
let looked = Date.now(), slept = 0; const clock = (): number => { const t = Date.now(); if (t - looked > 8000) slept += t - looked; looked = t; return t - slept; };
const began = clock(), minutes = (): number => r((clock() - began) / 60000, 1), tell = (what: string, o: Any): void => console.log(`${what} ${rides} rides ${minutes()} min ${JSON.stringify(o)}`);
writeFileSync(OUT, `${JSON.stringify({ job, wall: { from: wave.from, to: wave.to } })}\n`);
const base = asFound(), zero = go(specOf(base)); write({ asFound: zero, spec: specOf(base) }); tell('as found', zero);
let firsts: { x: number[]; o: Any }[] = [{ x: base, o: zero }];
if (!FROM) {
  for (let n = 0; n < (job.draws ?? 400); n += 1) { const x = base.slice(); for (let i = 0; i < 6; i += 1) x[i] = next(); firsts.push({ x, o: go(specOf(x)) }); }
  firsts.sort((a, b) => b.o.score - a.o.score); firsts.slice(0, 20).forEach((f) => write({ draw: f.o, x: f.x.slice(0, 6).map((v) => r(v, 3)) }));
  // Starts that are not all the same: the next one taken differs from those before by a sixth of a range in one of the six numbers at least.
  const taken: typeof firsts = []; for (const f of firsts) { if (taken.length >= (job.take ?? 3)) break; if (taken.every((t) => t.x.slice(0, 6).some((v, i) => Math.abs(v - f.x[i]) > 1 / 6))) taken.push(f); }
  firsts = taken; tell('drawn, best', firsts.map((f) => f.o));
}
const share = job.minutes / firsts.length; let best: { x: number[]; o: Any } | undefined;
firsts.forEach((first, n) => {
  let most = first; const until = clock() + share * 60000;
  climb((x) => { if (clock() > until) return -1; const o = go(specOf(x)); if (o.score > most.o.score) { most = { x: x.slice(), o }; write({ climb: n, o, rides, spec: specOf(x) }); } return o.score / 10; }, first.x, job.wide ?? 0.1, job.many ?? 24, job.rounds ?? 1000, next, undefined, (_, wide, round) => { if (round % 20 === 0) tell(`  climb ${n}, round ${round}, steps ${r(wide, 3)}:`, most.o); return clock() > until; });
  tell(`climb ${n} ends`, most.o); if (!best || most.o.score > best.o.score) best = most;
});
const rows: (number | null)[][] = [], spec = specOf(best!.x), last = go(spec, rows);
write({ done: true, best: last, spec, rides, minutes: minutes(), cols: COLS, limits: LIMITS, rows });
tell('best', last);
