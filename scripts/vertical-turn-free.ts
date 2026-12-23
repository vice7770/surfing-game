/**
 * Dev only (step 3, part B, the second search): the last part of a ride that `vertical-turn-plan.ts` found is looked for once more, by what comes out of it and not by the stiff surfer's way. The numbers of the body's plan
 * (`src/dev/bodyPlan.ts`) from a little before the highest nose until some time after it are moved by an evolution strategy (`climb` of `vertical-turn-stiff.ts`), all inside the balance's own limits; what is ridden before stays
 * as it was found, and after the plan the game's own balance rides on. A try ends with the surfer's fall by the game's own rules.
 *   env ADDRESS=<file> FREE=<json> OUT=<jsonl> node dist/scripts/vertical-turn-free.mjs
 * FREE: `{ file, line, from, to, after, knot, parts, nose, wide, many, rounds, seed }`: the ride (`line` counts the lines with a ride); the plan is free from `from` to `to`, s from its highest nose, and the balance rides `after` s more; a number
 * can bend every `knot` s; `nose` is the nose that is asked for, deg; `white` and `strip`: as in `vertical-turn-plan.ts`.
 */
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { Vector3 } from 'three';
import { ride as count } from './vertical-turn';
import { LIMIT, options, wave } from './vertical-turn-plan';
import { climb } from './vertical-turn-stiff';
import { FaceRide, FACE_STEP as STEP, type FaceSpec } from '../src/dev/faceRide';
import { keep, putBack } from '../src/dev/keepRide';
import { driveBody, valueAt, type BodyPlan, type Part } from '../src/dev/bodyPlan';
import { createWaterSample } from '../src/physics/SurfWater';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const DEG = 180 / Math.PI, r = (x: number, d = 2): number => Math.round(x * 10 ** d) / 10 ** d, clamp = (x: number, a: number, b: number): number => Math.max(a, Math.min(b, x));
/** 1 up to `good`, 0 from `bad` on. */
const ramp = (x: number | undefined, good: number, bad: number): number => (x === undefined ? 0 : clamp((bad - x) / (bad - good), 0, 1));

const job = JSON.parse(readFileSync(process.env.FREE!, 'utf8')) as Any, OUT = process.env.OUT!;
const old = readFileSync(job.file, 'utf8').trim().split('\n').map((l) => JSON.parse(l) as Any).filter((o) => o.spec)[job.line ?? 0], was = old.spec.trials.body as BodyPlan, every = was.every, per = Math.round(every / STEP);
const spec = { ...old.spec, ...(job.strip ? { strip: { ...old.spec.strip, ...job.strip } } : {}), ...(job.white ? { white: job.white } : {}), trials: { ...old.spec.trials } } as FaceSpec; delete (spec.trials as Any).body;
const parts = (job.parts ?? ['rest', 'swing', 'legs', 'along', 'twist']) as Part[], run = new FaceRide(spec, options, wave), { session, face } = run, { board } = session, rider = session.rider as Any, held: { plan?: BodyPlan } = { plan: was };
driveBody(run, held);
let fell: number | undefined, why = '';
rider.separate = (cause: string): void => { if (fell === undefined) { fell = run.time; why = `${cause}/${rider.fallTest}`; } };

const top = (job.top ?? old.ride.flatT) as number, first = Math.max(1, Math.round((top + (job.from ?? -0.4)) / every)), last = Math.round((top + (job.to ?? 1.2)) / every), knots = last - first, gap = Math.max(1, Math.round((job.knot ?? 0.2) / every)), points = Math.ceil(knots / gap);
for (let k = 0; k < first * per; k += 1) run.step();
const leave = new Set<object>([face, board.shape as object, spec as object, ...(wave ? [wave] : [])]), snap = keep([run], leave), began = face.time, water = createWaterSample(), nose = new Vector3(), up = new Vector3();
/** The numbers as they were found; past the old plan's end they go to rest in a tenth of a second. */
const before = Object.fromEntries(parts.map((k) => [k, Array.from({ length: knots + 1 }, (_, i) => { const t = (first + i) * every, list = was[k]; return list ? (valueAt(list, was, t) ?? (k === 'legs' ? 0.4 : 0)) : k === 'legs' ? 0.4 : 0; })])) as Record<Part, number[]>;
/** From the climber's numbers (0 to 1, 0.5: as found) to a plan: straight lines between points `gap` knots apart, added to what was found. */
const planOf = (x: ArrayLike<number>): BodyPlan => {
  const plan: BodyPlan = { ...was, from: first * every, till: r(last * every, 4) };
  parts.forEach((k, p) => {
    const [lo, hi, , lot] = LIMIT[k], at = (j: number): number => (j <= 0 ? 0 : (x[p * points + Math.min(points, j) - 1] - 0.5) * 2 * lot);
    plan[k] = before[k].map((v, i) => { const j = Math.floor(i / gap), f = i / gap - j; return r(clamp(v + at(j) + (at(j + 1) - at(j)) * f, lo, hi), 5); });
  });
  return plan;
};
const end = Math.round((last * every + (job.after ?? 1)) / STEP), aim = (job.nose ?? 58) as number;
interface Row { t: number; pitch: number; high: number; d: number; s: number; flat: boolean; over: number; load: number; roll: number }
function read(): Row {
  const c = board.centerOfMass, w = run.water.sampleAt(c.x, c.y, c.z, water), human = rider.human.state, light = rider.human.frozen as boolean;
  nose.set(0, 0, 1).applyQuaternion(board.orientation); up.set(0, 1, 0).applyQuaternion(board.orientation);
  const clear = (c.y - w.surfaceY) / Math.max(0.05, w.normalY), d = run.ahead, f = rider.contact?.force;
  return {
    t: run.time, pitch: Math.asin(clamp(nose.y, -1, 1)) * DEG, high: run.highOf(c.x, c.y), d, s: run.along,
    // The board on the face with the surfer on it, as `vertical-turn.ts` counts it.
    flat: board.wettedArea > 0.02 && d > 0 && up.x * w.normalX + up.y * w.normalY + up.z * w.normalZ >= 0.8 && clear > -0.15 && Math.abs(rider.contact?.centreOfPressure?.x ?? 0) <= 0.2 && rider.postureError < 0.3,
    over: Math.min(2, (light ? 0 : Math.max(0, Math.abs(human.across) - 0.1) / 0.05 + Math.max(0, Math.abs(human.along) - 0.3) / 0.1) + Math.max(0, rider.postureError - 0.1) / 0.1),
    load: f ? Math.hypot(f.x, f.y, f.z) / (rider.mass * 9.81) : 0, roll: Math.asin(clamp(-up.y, -1, 1)) * DEG,
  };
}
/** How good what came out is, and its numbers. */
function judge(rows: Row[]): Any {
  if (rows.length === 0) return { score: 0 };
  const worth = (o: Row): number => Math.min(1, Math.max(0, o.pitch) / aim) * Math.min(1, o.high / 0.75) * (o.flat ? 1 : 0.6) * (o.s >= 0 ? 1 : 0.3);
  let hi = 0; rows.forEach((o, i) => { if (worth(o) > worth(rows[hi])) hi = i; });
  const best = worth(rows[hi]); rows.forEach((o, i) => { if (worth(o) > best - 0.02 && o.pitch > rows[hi].pitch) hi = i; });
  const o = rows[hi], near = worth(o), later = rows.slice(hi), at = (test: (q: Row) => boolean): number | undefined => { const q = later.find(test); return q ? q.t - o.t : undefined; };
  const alive = (fell ?? rows[rows.length - 1].t) - o.t, level = at((q) => q.pitch < 0), forty = at((q) => q.pitch < -40), white = at((q) => q.s < 0), pass = later.find((q) => q.s < 0), back = at((q) => q.d < 0), low = Math.min(...later.map((q) => q.pitch));
  const front = Math.min(alive, back ?? Infinity), whiteAt = Math.min(alive, white ?? Infinity), over = later.length ? later.reduce((a, q) => a + Math.min(1, q.over / 2), 0) / later.length : 1;
  const score = 2 * near + (near > 0.6 ? 1 : near) * (0.5 * ramp(level, 0.35, 0.9) + ramp(forty, 0.5, 1.1) + clamp((o.pitch - low) / (o.pitch + 40), 0, 1) + 3 * Math.min(1, alive / 2) + Math.min(1, front) + Math.min(1, whiteAt / 0.7) * (pass && pass.pitch >= 0 ? 0.5 : 1) - 0.6 * over);
  return { score: r(score, 3), t: r(o.t), nose: r(o.pitch, 0), high: r(o.high), s: r(o.s, 1), load: r(o.load), onFace: o.flat, level: level === undefined ? null : r(level), forty: forty === undefined ? null : r(forty), lowest: r(low, 0), alive: r(alive), fell: fell === undefined ? '' : why, white: white === undefined ? null : r(white), nosePass: pass ? r(pass.pitch, 0) : null, highPass: pass ? r(pass.high) : null, aheadPass: pass ? r(pass.d) : null, back: back === undefined ? null : r(back), over: r(over) };
}
let rides = 0, ticks = 0;
function go(x: ArrayLike<number>): Any {
  putBack(snap); face.time = began; held.plan = planOf(x); fell = undefined; why = ''; rides += 1;
  const rows: Row[] = [];
  for (let k = first * per + 1; k <= end; k += 1) { run.step(); ticks += 1; if (fell !== undefined) break; const o = read(); rows.push(o); if (o.d < -3) break; }
  return judge(rows);
}
let seed = (job.seed ?? 1) >>> 0;
const next = (): number => { seed = (seed + 0x6d2b79f5) >>> 0; let t = seed; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
writeFileSync(OUT, `${JSON.stringify({ job })}\n`);
const start = Date.now(), half = new Array<number>(parts.length * points).fill(0.5), kept = go(half);
let most = -Infinity, bestX = half;
appendFileSync(OUT, `${JSON.stringify({ ride: 0, ...kept })}\n`); console.log('as found', JSON.stringify(kept));
climb((x) => { const o = go(x); if (o.score > most) { most = o.score; bestX = x.slice(); appendFileSync(OUT, `${JSON.stringify({ ride: rides, ...o })}\n`); if (job.say) console.log(rides, JSON.stringify(o)); } return o.score / 10; }, half, job.wide ?? 0.12, job.many ?? 16, job.rounds ?? 100, next);
// The best one ridden once more from the very start, by the game's own rules, and counted as every ride is.
const found = planOf(bestX), whole: BodyPlan = { ...was, from: 0, till: found.till };
for (const k of parts) whole[k] = [...Array.from({ length: first }, (_, i) => valueAt(was[k], was, i * every) ?? (k === 'legs' ? 0.4 : 0)), ...found[k]!];
const full = { ...spec, trials: { ...spec.trials, body: whole } } as FaceSpec;
const o = { spec: full, free: go(bestX), rides, ticks, wall: r((Date.now() - start) / 1000, 1), ride: count(full as Any, end * STEP, false) };
appendFileSync(OUT, `${JSON.stringify(o)}\n`);
console.log('best', JSON.stringify(o.free), '| from the start: nose', o.ride.noseFlat, 'at', o.ride.flatHigh, 'end', o.ride.end, o.ride.lastT, '|', rides, 'rides', o.wall, 's');
