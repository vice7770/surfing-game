/**
 * Dev only (step 3, part C): is the turn at the top ONE movement of the body that a player can start? A found ride (with the feet answering, `catch` of `src/dev/bodyPlan.ts`) is taken as it is until its moment `flick`, there the state is changed by
 * chance (how fast the board goes through the water, which way it goes, how far the foam is; body and board together), and from there the same numbers run off, whatever has changed; the flick also comes too early and too late, the numbers of its
 * moment held meanwhile. With `rounds` the numbers are made better over ever new changes (`climb` of `vertical-turn-stiff.ts`) and tested on changes they were never made for.
 *   env ADDRESS=<file> FLICK=<json> OUT=<jsonl> node dist/scripts/vertical-turn-flick.mjs
 * `land`: who can land? From a moment after the highest nose on the game's own balance rides alone, with the stick and Compress as given: `{ at: [s or 'weight'], stick: [1 up the wave, 0, -1 down], legs: [0..1], draws }`, 'weight': as the weight comes back.
 * FLICK: `{ file, line, flick: s, late: [s], vary: { speed: share, way: deg, foam: m }, test: { draws, seed }, many, draws, rounds, minutes, wide, smooth, coarse, round, stay, scales, options }`. `gains` are laws besides the numbers, see `LAWS`. Good
 * is a ride with `good.round` deg and more in 0.6 s and up `good.up` s after its highest nose.
 */
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { Quaternion, Vector3 } from 'three';
import { judgeOf, type Row } from './vertical-turn-free';
import { LIMIT, options, wave } from './vertical-turn-plan';
import { climb } from './vertical-turn-stiff';
import { FaceRide, FACE_STEP as STEP, type FaceSpec } from '../src/dev/faceRide';
import { keep, putBack, type Kept } from '../src/dev/keepRide';
import { driveBody, valueAt, type BodyPlan, type Part } from '../src/dev/bodyPlan';
import { createWaterSample } from '../src/physics/SurfWater';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const r = (x: number, d = 2): number => Math.round(x * 10 ** d) / 10 ** d, clamp = (x: number, a: number, b: number): number => Math.max(a, Math.min(b, x)), part = (x: number): number => 0.1 + 0.9 * clamp(x, 0, 1);
const drawn = (seed: number): (() => number) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const PARTS = ['across', 'lean', 'legs', 'along', 'shoulders'] as Part[];
/** One change at the flick: shares of `vary` for speed, way and foam, and how late the flick comes, s. */
interface Draw { z: number[]; late: number }
interface Hand { at: number | 'weight'; stick: number; legs: number }

export function flick(job: Any, write: (o: Any) => void, say: (text: string) => void): Any {
  const old = readFileSync(job.file, 'utf8').trim().split('\n').map((l) => JSON.parse(l) as Any).filter((o) => o.spec)[job.line ?? 0], was = old.spec.trials.body as BodyPlan, { every } = was, F = job.flick as number;
  const base = { ...old.spec, trials: { ...old.spec.trials, options: { ...old.spec.trials.options, ...job.options } } } as FaceSpec; delete (base.trials as Any).body;
  const limit = { ...LIMIT, across: [-0.35, 0.35, 0.004, 0.1], along: [-0.3, 0.3, 0.012, 0.2] } as typeof LIMIT, vary = { speed: 0.05, way: 5, foam: 0.3, ...job.vary }, late = (job.late ?? [0, -0.1, 0.1]) as number[], good = { round: 90, up: 2, ...job.good }, stay = job.stay ?? 2;
  const run = new FaceRide(base, options, wave), { session, side } = run, face = run.face as Any, { board } = session, rider = session.rider as Any, judge = judgeOf(run, { clip: true, turn: true, stay }), held: Parameters<typeof driveBody>[1] = { plan: was }, foam = (base.along ?? 0) as number;
  driveBody(run, held); let fell: number | undefined, why = '';
  // With a `hand` the balance is alone from `over` on, and stick and Compress are the hand's.
  let hand: Hand | undefined, over: number | undefined; const drive = run.drive as Any, hands = drive.next.bind(drive);
  drive.next = (...a: unknown[]): Any => { const input = hands(...a); if (!hand || over === undefined) return input; const { compress, crouch, ...rest } = input; void compress; void crouch; return { ...rest, steer: hand.stick * side, ...(hand.legs > 0 ? { compress: hand.legs } : {}) }; };
  rider.separate = (cause: string): void => { if (fell === undefined) { fell = run.time; why = `${cause}/${rider.fallTest}`; } };
  // The ride until the flick, kept at each moment a flick can come; past the right one the numbers of that moment are held.
  const lates = [...new Set([...late, ...((job.lates ?? [-0.05, 0.05]) as number[])])].sort((a, b) => a - b), kept = new Map<number, { at: Kept; time: number; rows: Row[] }>(), rows0: Row[] = [], leave = new Set<object>([face, board.shape as object, base as object, ...(wave ? [wave] : [])]);
  held.clock = (t) => Math.min(t, F);
  for (let k = 1; k <= Math.round((F + lates[lates.length - 1]) / STEP); k += 1) {
    run.step(); rows0.push(judge.read());
    for (const d of lates) if (k === Math.round((F + d) / STEP)) kept.set(d, { at: keep([run], leave), time: face.time, rows: rows0.slice() });
  }
  const sample = createWaterSample(), n = new Vector3(), v = new Vector3(), arm = new Vector3(), turn = new Quaternion();
  let ticks = 0, rides = 0;
  /** The movement `plan` after the flick of `draw`. */
  const go = (draw: Draw, plan: BodyPlan, to?: Hand): Any => {
    hand = to; over = undefined; let light = 0;
    const from = kept.get(draw.late)!; putBack(from.at); face.time = from.time; face.foam = foam - vary.foam * draw.z[2]; fell = undefined; why = ''; rides += 1;
    // Board and body turned together about the water's upright under the board, their way through the water with them, and faster or slower through it.
    const c = board.centerOfMass, w = run.water.sampleAt(c.x, c.y, c.z, sample); n.set(w.normalX, w.normalY, w.normalZ); turn.setFromAxisAngle(n, (vary.way * draw.z[1] * side * Math.PI) / 180);
    const more = 1 + vary.speed * draw.z[0], middle = c.clone();
    for (const body of [board, rider] as { position: Vector3; velocity: Vector3; angularVelocity: Vector3; orientation: Quaternion }[]) {
      v.set(body.velocity.x - w.flowX, body.velocity.y - w.flowY, body.velocity.z - w.flowZ).applyQuaternion(turn).multiplyScalar(more); body.velocity.set(v.x + w.flowX, v.y + w.flowY, v.z + w.flowZ);
      body.angularVelocity.applyQuaternion(turn); arm.copy(body.position).sub(middle).applyQuaternion(turn); body.position.copy(middle).add(arm); body.orientation.premultiply(turn).normalize();
    }
    held.plan = plan; const begun = from.time; held.clock = (t) => F + t - begun;
    const rows = from.rows.slice(); let high = -90, at = 0;
    for (let k = Math.round(begun / STEP) + 1; k <= Math.round((F + 4) / STEP); k += 1) {
      run.step(); ticks += 1; if (fell !== undefined) break;
      const o = judge.read(); rows.push(o); if (o.pitch > high && o.high <= 1.05) { high = o.pitch; at = o.t; } if (o.t - at > stay + 0.1 || o.d < -4) break;
      if (to && over === undefined && high > 30 && o.t > at + 0.04) {
        if (o.load < 0.2) light += 1;
        if (to.at === 'weight' ? (light >= 2 && o.load > 0.4) || o.t - at > 0.7 : o.t - at >= to.at - 1e-6) { over = o.t; held.plan = undefined; }
      }
    }
    const o = judge.clip(rows, fell, why); return { ...o, fine: o.round >= good.round && o.alive >= good.up };
  };
  const R = job.round ?? 100, worth = (o: Any): number => (o.t === undefined ? 0 : part(Math.min(45, o.stand) / 45) ** 0.5 * part(Math.min(R, o.round) / R) ** 1.5 * (0.15 + 0.85 * Math.min(1, o.alive / stay)) * (1 - 0.3 * o.over) * part(Math.min(o.alive, o.white ?? 9) / 0.65));
  const draws = (count: number, next: () => number, q = 1): Draw[] => Array.from({ length: count }, () => { const z = [0, 0, 0].map(() => (next() * 2 - 1) * q); return late.map((d) => ({ z, late: d })); }).flat();
  const count = (plan: BodyPlan, set: Draw[], name: string, all = true): Any => {
    const by = late.map((d) => ({ late: d, rides: 0, round: 0, up: 0, fine: 0 })), rows: Any[] = []; let sum = 0;
    for (const draw of set) { const o = go(draw, plan), b = by[late.indexOf(draw.late)]; b.rides += 1; if (o.round >= good.round) b.round += 1; if (o.alive >= good.up) b.up += 1; if (o.fine) b.fine += 1; sum += worth(o); rows.push([...draw.z.map((x) => r(x)), draw.late, o.nose, o.stand, o.high, o.skid, o.round, o.alive, o.white, o.fell]); }
    const o = { name, worth: r(sum / set.length, 4), good: by.reduce((a, b) => a + b.fine, 0), of: set.length, by, rows }; write(o); if (all) say(`${name}: worth ${o.worth}, ${o.good} of ${o.of} good; ${by.map((b) => `flick ${b.late}: round ${b.round}, up ${b.up}, both ${b.fine} of ${b.rides}`).join(' | ')}`); return o;
  };
  const zero = go({ z: [0, 0, 0], late: 0 }, was); write({ name: 'unchanged', ...zero }); say(`unchanged: nose ${zero.nose} (${zero.stand}), slide ${zero.skid}, round ${zero.round}, up ${zero.alive}, fell ${zero.fell}`);
  if (job.one) {
    for (const [i, what] of ['speed', 'way', 'foam'].entries()) for (const x of job.one as number[]) { const o = go({ z: [0, 1, 2].map((k) => (k === i ? x : 0)), late: 0 }, was); write({ name: `${what} ${x}`, ...o }); say(`${what.padEnd(6)} ${String(x).padStart(5)}: nose ${o.nose} (${o.stand}) at ${o.high}, slide ${o.skid}, round ${o.round}, up ${o.alive}, fell ${o.fell}`); }
    for (const d of lates) { const o = go({ z: [0, 0, 0], late: d }, was); say(`flick ${String(d).padStart(5)}: nose ${o.nose} (${o.stand}) at ${o.high}, slide ${o.skid}, round ${o.round}, up ${o.alive}, fell ${o.fell}`); }
  }
  if (job.land) {
    const Q = { at: ['weight', 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 1, 1.2, 1.5], stick: [1, 0, -1], legs: [0, 1], draws: 0, ...job.land } as Any, set = Q.draws ? draws(Q.draws, drawn(101)).filter((d) => d.late === 0) : [];
    for (const legs of Q.legs as number[]) for (const stick of Q.stick as number[]) {
      const row: string[] = [];
      for (const at of Q.at as (number | 'weight')[]) { const o = go({ z: [0, 0, 0], late: 0 }, was, { at, stick, legs }), list = set.map((d) => go(d, was, { at, stick, legs })), up = list.filter((q) => q.alive >= good.up).length, both = list.filter((q) => q.fine).length; write({ name: 'land', at, stick, legs, up: o.alive, round: o.round, of: list.length, ups: up, both, list: list.map((q) => [q.round, q.alive, q.fell]) }); row.push(`${at}: ${o.alive}${set.length ? ` (${up}, ${both})` : ''}`); }
      say(`the balance alone, stick ${stick}, Compress ${legs}: up for (of ${set.length}: up ${good.up} s, and round) | ${row.join(' | ')}`);
    }
    return { ticks, rides };
  }
  const T = { draws: 30, seed: 101, ...job.test }, tests = draws(T.draws, drawn(T.seed)), begun = Date.now(), found = count(was, tests, 'as found');
  if (!job.rounds) return { spec: { ...base, trials: { ...base.trials, body: was } }, found: { worth: found.worth, good: found.good } };
  // The movement's numbers from the flick on, moved from what was found: one in every tenth of a second, from `coarse` s after the flick on every second one.
  const before = Math.round((F - was.from) / every), length = was.across!.length - before, places = [0]; while (places[places.length - 1] < length - 1) { const i = places[places.length - 1]; places.push(Math.min(length - 1, i + (i * every >= (job.coarse ?? 1) - 1e-6 ? 2 : 1))); }
  const points = places.length, from = { ...was, from: r(F, 4) } as BodyPlan; PARTS.forEach((p) => { from[p] = Array.from({ length }, (_, i) => valueAt(was[p], was, F + i * every)!); });
  const planOf = (x: ArrayLike<number>): BodyPlan => {
    const plan: BodyPlan = { ...from, catch: from.catch! * 2 ** ((x[points * PARTS.length] - 0.5) * 2) };
    PARTS.forEach((k, p) => { const [lo, hi, , lot] = limit[k]; plan[k] = from[k]!.map((u, i) => { let j = 0; while (j < points - 2 && places[j + 1] <= i) j += 1; const f = clamp((i - places[j]) / (places[j + 1] - places[j]), 0, 1), a = (x[p * points + j] - 0.5) * 2 * lot, b = (x[p * points + j + 1] - 0.5) * 2 * lot; return r(clamp(u + a + (b - a) * f, lo, hi), 5); }); });
    return plan;
  };
  const smooth = job.smooth ?? 0.12, size = points * PARTS.length + 1, like = Array.from({ length: size }, (_, i) => Array.from({ length: size }, (__, j) => (i === j ? 1 : i < size - 1 && j < size - 1 && Math.floor(i / points) === Math.floor(j / points) ? 0.98 * Math.exp(-0.5 * (((places[i % points] - places[j % points]) * every) / smooth) ** 2) : 0)));
  // Every round of the climb has other changes, all its tries the same ones, half of them small and half of them whole; the middle is tested on changes of its own.
  const many = job.many ?? 24, per = job.draws ?? 8, dice = drawn((job.seed ?? 1) * 7919), check = draws(job.check ?? 10, drawn(77)), small = job.small ?? 0.3;
  let calls = 0, set: Draw[] = [], best = count(was, check, 'check 0').worth as number, bestPlan = was; const until = begun + (job.minutes ?? 30) * 60000;
  climb((x) => {
    if (calls % many === 0) set = Array.from({ length: per }, (_, i) => { const q = i % 2 ? 1 : small; return { z: [0, 0, 0].map(() => (dice() * 2 - 1) * q), late: lates.filter((d) => i % 2 || Math.abs(d) < 0.06)[Math.floor(dice() * (i % 2 ? lates.length : lates.filter((d) => Math.abs(d) < 0.06).length))] }; });
    calls += 1; const plan = planOf(x); let sum = 0; for (const draw of set) sum += worth(go(draw, plan)); return sum / per;
  }, new Array<number>(size).fill(0.5), job.wide ?? 0.06, many, job.rounds, dice, like, (middle, wide, round) => {
    if (round % (job.each ?? 5) === 0) { const plan = planOf(middle), o = count(plan, check, `check ${round}`); say(`  ${r((Date.now() - begun) / 60000, 1)} min, steps ${r(wide, 3)}, ${rides} rides, ${r(ticks / Math.max(1, Date.now() - begun), 2)} k ticks a second`); if (o.worth > best) { best = o.worth; bestPlan = plan; write({ spec: { ...base, trials: { ...base.trials, body: whole(plan) } }, plan, round, worth: o.worth, good: o.good }); } }
    return Date.now() > until;
  });
  /** The ride before the flick and the movement after it as one plan. */
  function whole(plan: BodyPlan): BodyPlan { const all: BodyPlan = { ...was, catch: plan.catch }; PARTS.forEach((p) => { all[p] = [...was[p]!.slice(0, before), ...plan[p]!]; }); return all; }
  const last = count(bestPlan, tests, 'made better');
  return { spec: { ...base, trials: { ...base.trials, body: whole(bestPlan) } }, plan: bestPlan, found: { worth: found.worth, good: found.good }, made: { worth: last.worth, good: last.good, of: last.of }, rides, ticks, minutes: r((Date.now() - begun) / 60000, 1) };
}

if (process.env.FLICK) {
  const job = JSON.parse(readFileSync(process.env.FLICK, 'utf8')) as Any, OUT = process.env.OUT!;
  writeFileSync(OUT, `${JSON.stringify({ job })}\n`);
  appendFileSync(OUT, `${JSON.stringify(flick(job, (o) => appendFileSync(OUT, `${JSON.stringify(o)}\n`), (text) => console.log(text)))}\n`);
}
