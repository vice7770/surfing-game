/**
 * Dev only (step 3, part C): the turn at the top as ONE fixed movement of the body. The numbers of a found ride (`src/dev/bodyPlan.ts`, with the feet answering: `catch`) are ridden from many other starts, and nothing is known beforehand:
 * the movement stands still at its moment `flick` until the player's flick comes, and goes on from there; the flick is right when the board passes the height it had there in the ride the movement comes from, and it also comes too early and
 * too late. With `rounds` the movement is made better over ever new starts (`climb` of `vertical-turn-stiff.ts`) and tested on starts it was never made for.
 *   env ADDRESS=<file> LAW=<json> OUT=<jsonl> node dist/scripts/vertical-turn-law.mjs
 * LAW: `{ file, line, flick, late: [s], vary: { speed: share, heading: deg, ahead: m, along: m }, test: { starts, seed }, train: { starts }, rounds, many, wide, smooth, coarse, minutes, stay, round, scale: [parts] }`; `flick`: the moment of the
 * movement, s of the found ride. Counted as good: `good.round` deg and more in 0.6 s and up `good.up` s after the highest nose.
 */
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { judgeOf, type Row } from './vertical-turn-free';
import { LIMIT, options, wave } from './vertical-turn-plan';
import { climb } from './vertical-turn-stiff';
import { FaceRide, FACE_STEP as STEP, type FaceSpec } from '../src/dev/faceRide';
import { keep, putBack, type Kept } from '../src/dev/keepRide';
import { driveBody, type BodyPlan, type Part } from '../src/dev/bodyPlan';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const r = (x: number, d = 2): number => Math.round(x * 10 ** d) / 10 ** d, clamp = (x: number, a: number, b: number): number => Math.max(a, Math.min(b, x)), part = (x: number): number => 0.1 + 0.9 * clamp(x, 0, 1);
const drawn = (seed: number): (() => number) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

/** One start with its surfer, kept at the moment the movement begins. */
interface Start { run: FaceRide; held: { plan?: BodyPlan; clock?: (t: number) => number }; at: Kept; time: number; foam: number; judge: ReturnType<typeof judgeOf>; ahead: Row[]; fell: { at?: number; why: string }; name: string }

export function law(job: Any, write: (o: Any) => void, say: (text: string) => void): Any {
  const old = readFileSync(job.file, 'utf8').trim().split('\n').map((l) => JSON.parse(l) as Any).filter((o) => o.spec)[job.line ?? 0], was = old.spec.trials.body as BodyPlan, { every } = was, parts = ['across', 'lean', 'legs', 'along', 'shoulders'] as Part[];
  const base = { ...old.spec, trials: { ...old.spec.trials, options: { ...old.spec.trials.options, ...job.options } } } as FaceSpec; delete (base.trials as Any).body;
  const limit = { ...LIMIT, across: [-0.35, 0.35, 0.004, 0.1], along: [-0.3, 0.3, 0.012, 0.2] } as typeof LIMIT, first = Math.round(was.from / STEP), vary = { speed: 0.05, heading: 5, ahead: 0.3, along: 0.3, ...job.vary }, late = (job.late ?? [0, -0.1, 0.1]) as number[], good = { round: 90, up: 2, ...job.good };
  /** A start `z` (four numbers from -1 to 1) away from the found ride's. */
  const start = (z: number[], name: string): Start => {
    const spec = { ...base, speed: base.speed * (1 + vary.speed * z[0]), heading: base.heading + vary.heading * z[1], ahead: base.ahead + vary.ahead * z[2], along: (base.along ?? 0) + vary.along * z[3] } as FaceSpec, run = new FaceRide(spec, options, wave), rider = run.session.rider as Any;
    const one: Start = { run, held: {}, at: undefined as unknown as Kept, time: 0, foam: spec.along ?? 0, judge: judgeOf(run, { clip: true, turn: true, stay: job.stay ?? 2 }), ahead: [], fell: { why: '' }, name };
    driveBody(run, one.held);
    rider.separate = (cause: string): void => { if (one.fell.at === undefined) one.fell = { at: run.time, why: `${cause}/${rider.fallTest}` }; };
    for (let k = 1; k < first; k += 1) { run.step(); one.ahead.push(one.judge.read()); }
    one.at = keep([run], new Set<object>([run.face, run.session.board.shape as object, spec as object, one.judge, one.ahead, ...(wave ? [wave] : [])])); one.time = run.face.time;
    return one;
  };
  let ticks = 0, rides = 0;
  /** The movement `plan` from this start; the flick at `when` s, or as the board passes the height `high`. */
  const go = (one: Start, plan: BodyPlan, high: number, when?: number): Any => {
    const { run } = one, face = run.face as Any; putBack(one.at); face.time = one.time; face.foam = one.foam; one.fell = { why: '' }; rides += 1;
    let flick = when; const F = job.flick as number;
    one.held.plan = plan; one.held.clock = (t) => (flick !== undefined && t >= flick - 1e-9 ? F + t - flick : Math.min(t, F));
    const rows = one.ahead.slice(), last = Math.round((plan.till! + (job.after ?? 1.2)) / STEP);
    for (let k = first; k <= last + 30; k += 1) {
      run.step(); ticks += 1; if (one.fell.at !== undefined) break;
      const o = one.judge.read(); rows.push(o); if (flick === undefined && o.t > F - 0.5 && o.high >= high) flick = run.time;
      if (o.d < -3) break;
    }
    const o = one.judge.clip(rows, one.fell.at, one.fell.why);
    return { ...o, flick: flick === undefined ? null : r(flick), fine: o.round >= good.round && o.alive >= good.up };
  };
  // The height at which the flick is right: the found ride's own at that moment.
  const own = start([0, 0, 0, 0], 'own'); let high = job.high as number | undefined;
  if (high === undefined) { let at = 0; const { run } = own; own.held.plan = was; for (let k = first; k <= Math.round(job.flick / STEP); k += 1) { run.step(); at = own.judge.read().high; } high = at; }
  const H = high; say(`the flick is right at ${r(H)} of the height`);
  /** All flicks from one start: the right one first, the others by its time. */
  const all = (one: Start, plan: BodyPlan, only?: number[]): Any[] => { const right = go(one, plan, H), t = right.flick ?? job.flick; return (only ?? late).map((d) => (d === 0 ? { ...right, late: 0 } : { ...go(one, plan, H, t + d), late: d })); };
  const R = job.round ?? 100, worth = (o: Any): number => (o.t === undefined ? 0 : part(Math.min(45, o.stand) / 45) ** 0.5 * part(Math.min(R, o.round) / R) ** 1.5 * (0.2 + 0.8 * Math.min(1, o.alive / (job.stay ?? 2))) * (1 - 0.3 * o.over) * part(Math.min(o.alive, o.white ?? 9) / 0.65));
  const T = { starts: 30, seed: 101, ...job.test }, next = drawn(T.seed), tests = Array.from({ length: T.starts }, (_, i) => start([0, 0, 0, 0].map(() => next() * 2 - 1), `start ${i}`));
  const count = (plan: BodyPlan, set: Start[], name: string): Any => {
    const by = late.map((d) => ({ late: d, rides: 0, round: 0, up: 0, fine: 0 })), rows: Any[] = []; let sum = 0;
    for (const one of set) all(one, plan).forEach((o, i) => { const b = by[i]; b.rides += 1; if (o.round >= good.round) b.round += 1; if (o.alive >= good.up) b.up += 1; if (o.fine) b.fine += 1; sum += worth(o); rows.push({ start: one.name, late: o.late, nose: o.nose, stand: o.stand, high: o.high, skid: o.skid, round: o.round, alive: o.alive, white: o.white, fell: o.fell, flick: o.flick }); });
    const o = { name, worth: r(sum / rows.length, 4), good: by.reduce((a, b) => a + b.fine, 0), of: rows.length, by, rows }; write({ ...o }); say(`${name}: worth ${o.worth}, ${o.good} of ${o.of} good; ${by.map((b) => `flick ${b.late}: round ${b.round}, up ${b.up}, both ${b.fine} of ${b.rides}`).join(' | ')}`); return o;
  };
  const mine = all(own, was); for (const o of mine) { write({ name: 'own start', ...o }); say(`own start, flick ${o.late}: nose ${o.nose} (${o.stand}), slide ${o.skid}, round ${o.round}, up ${o.alive}, flick at ${o.flick}`); }
  // `one`: one thing changed at a time, in shares of the most it may vary.
  if (job.one) {
    for (const [i, what] of ['speed', 'heading', 'ahead', 'along'].entries()) for (const z of job.one as number[]) { const o = go(start([0, 1, 2, 3].map((k) => (k === i ? z : 0)), what), was, H); write({ name: `${what} ${z}`, ...o }); say(`${what.padEnd(8)} ${String(z).padStart(5)}: nose ${o.nose} (${o.stand}) at ${o.high}, slide ${o.skid}, round ${o.round}, up ${o.alive}, flick at ${o.flick}, fell ${o.fell}`); }
    return { high: H };
  }
  const begun = Date.now(), found = count(was, tests, 'as found');
  if (!job.rounds) return { spec: { ...base, trials: { ...base.trials, body: was } }, high: H, found };
  // The movement's numbers, moved from what was found.
  const n = was.across!.length, gap = 1, places = [0]; while (places[places.length - 1] < n - 1) { const i = places[places.length - 1], t = was.from + i * every; places.push(Math.min(n - 1, i + (t < job.flick - 0.25 || t > job.flick + 1 ? 2 * gap : gap))); }
  const points = places.length, planOf = (x: ArrayLike<number>): BodyPlan => {
    const plan: BodyPlan = { ...was };
    parts.forEach((k, p) => { const [lo, hi, , lot] = limit[k]; plan[k] = was[k]!.map((v, i) => { let j = 0; while (j < points - 2 && places[j + 1] <= i) j += 1; const f = clamp((i - places[j]) / (places[j + 1] - places[j]), 0, 1), a = (x[p * points + j] - 0.5) * 2 * lot, b = (x[p * points + j + 1] - 0.5) * 2 * lot; return r(clamp(v + a + (b - a) * f, lo, hi), 5); }); });
    return plan;
  };
  const smooth = job.smooth ?? 0.12, size = points * parts.length, like = Array.from({ length: size }, (_, i) => Array.from({ length: size }, (__, j) => (i === j ? 1 : Math.floor(i / points) === Math.floor(j / points) ? 0.98 * Math.exp(-0.5 * (((places[i % points] - places[j % points]) * every) / smooth) ** 2) : 0)));
  // Every round of the climb rides other starts, all its tries the same ones; every fifth round the middle is tested on a set of its own (never on the last test's).
  const many = job.many ?? 20, dice = drawn((job.seed ?? 1) * 7919), pool = Array.from({ length: job.train?.pool ?? 60 }, (_, i) => start([0, 0, 0, 0].map(() => dice() * 2 - 1), `made for ${i}`)), check = pool.splice(0, job.train?.check ?? 10);
  let calls = 0, set: Start[] = [], best = found.worth as number, bestPlan = was; const until = begun + (job.minutes ?? 60) * 60000;
  best = count(was, check, 'check 0').worth;
  climb((x) => {
    if (calls % many === 0) set = Array.from({ length: job.train?.starts ?? 5 }, () => pool[Math.floor(dice() * pool.length)]);
    calls += 1; const plan = planOf(x); let sum = 0, m = 0; for (const one of set) for (const o of all(one, plan)) { sum += worth(o); m += 1; } return sum / m;
  }, new Array<number>(size).fill(0.5), job.wide ?? 0.05, many, job.rounds, dice, like, (middle, wide, round) => {
    if (round % (job.each ?? 5) === 0) { const plan = planOf(middle), o = count(plan, check, `check ${round}`); say(`  ${r((Date.now() - begun) / 60000, 1)} min, steps ${r(wide, 3)}, ${rides} rides`); if (o.worth > best) { best = o.worth; bestPlan = plan; write({ spec: { ...base, trials: { ...base.trials, body: plan } }, round, worth: o.worth, high: H }); } }
    return Date.now() > until;
  });
  const last = count(bestPlan, tests, 'made better');
  return { spec: { ...base, trials: { ...base.trials, body: bestPlan } }, high: H, found: { worth: found.worth, good: found.good }, last, rides, ticks, minutes: r((Date.now() - begun) / 60000, 1) };
}

if (process.env.LAW) {
  const job = JSON.parse(readFileSync(process.env.LAW, 'utf8')) as Any, OUT = process.env.OUT!;
  writeFileSync(OUT, `${JSON.stringify({ job })}\n`);
  appendFileSync(OUT, `${JSON.stringify(law(job, (o) => appendFileSync(OUT, `${JSON.stringify(o)}\n`), (text) => console.log(text)))}\n`);
}
