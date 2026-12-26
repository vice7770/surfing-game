/**
 * Dev only (step 3, part B, the second search): the last part of a ride that `vertical-turn-plan.ts` found is looked for once more, by what comes out of it and not by the stiff surfer's way. The numbers of the body's plan
 * (`src/dev/bodyPlan.ts`) from a little before the highest nose until some time after it are moved by an evolution strategy (`climb` of `vertical-turn-stiff.ts`), all inside the balance's own limits; what is ridden before stays
 * as it was found, and after the plan the game's own balance rides on. A try ends with the surfer's fall by the game's own rules.
 *   env ADDRESS=<file> FREE=<json> OUT=<jsonl> node dist/scripts/vertical-turn-free.mjs
 * FREE: `{ file, line, from, to, after, knot, parts, nose, wide, many, rounds, seed }`: the ride (`line` counts the lines with a ride); the plan is free from `from` to `to`, s from its highest nose, and the balance rides `after` s more; a number
 * can bend every `knot` s, and with `smooth` the climb's first steps hang together over that many s; `minutes`: the climb ends after that long; `turn`: the round over the top counts first (`turned`), staying up only for `stay` s, and with `less` a smaller one is enough and the light moment after it counts against the ride; `draw`: drawn throws before the climb; `options`: other switches than the ride was found with (`{ stance: 'goofy' }`: the other side to the wave); `coarse`: from so many s after the highest nose on only every other one; `hold`: the last numbers are held on while the balance would ride; `start`: another way for a part to begin from; `room`: numbers at their limits count against a ride; `moves: { shift, size }`: the whole of a part may also come up to `shift` s earlier or later and be up to that share larger or smaller; `limit: { part: [least, most] }` holds a part inside narrower bounds; `nose` is the nose that is asked for, deg; `clip`: what is asked for is the climb of the clips instead, as `vertical-turn-stiff.ts` measures it (the nose up on the wall itself, the board going where it points until then, round in the 0.6 s after, down in front of the foam), times staying up for two seconds after it; `white` and `strip`: as in `vertical-turn-plan.ts`.
 */
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { Vector3 } from 'three';
import { ride as count } from './vertical-turn';
import { LIMIT, options, wave } from './vertical-turn-plan';
import { climb } from './vertical-turn-stiff';
import { FaceRide, FACE_STEP as STEP, type FaceSpec } from '../src/dev/faceRide';
import { keep, putBack } from '../src/dev/keepRide';
import { REACH, driveBody, valueAt, type BodyPlan, type Part } from '../src/dev/bodyPlan';
import { createWaterSample } from '../src/physics/SurfWater';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const DEG = 180 / Math.PI, r = (x: number, d = 2): number => Math.round(x * 10 ** d) / 10 ** d, clamp = (x: number, a: number, b: number): number => Math.max(a, Math.min(b, x));
const between = (a: number[], b: number[]): number => Math.acos(clamp(a[0] * b[0] + a[1] * b[1] + a[2] * b[2], -1, 1)) * DEG, part = (x: number): number => 0.1 + 0.9 * clamp(x, 0, 1);
/** 1 up to `good`, 0 from `bad` on. */
const ramp = (x: number | undefined, good: number, bad: number): number => (x === undefined ? 0 : clamp((bad - x) / (bad - good), 0, 1));

/** One tick of a ride as it is judged: the nose, how high on the wall, m ahead of the crest and m from the foam's line, how far the feet's limits are passed, the weight on them, where the nose points, the slide, how deep the board's middle is and how much of it is wet, the body's own speed up, m/s. */
export interface Row { t: number; pitch: number; high: number; d: number; s: number; flat: boolean; over: number; load: number; roll: number; n: [number, number, number]; skid: number; deep: number; wet: number; vy: number;
  /** The line from the feet's middle to the body's, and the deck, off straight up, deg; and what the balance has left (the bar on the screen). */
  lean: number; deck: number; left: number;
  /** The line from the board's middle to the body's, off straight up, deg, as the page's `scripts/turn-film/upright.mjs` reads it. */
  tilt: number;
  /** How deep the board's tail, a hand from its end, lies in the water, m (less than 0: out of it), and the nose along the wave, + the way from the white to the green. */
  tail: number; way: number }
/** Reads `run` tick by tick (`read`) and says how good what came out is (`clip`: against the climb of the clips; `nose`: by the nose alone); `fell`, `why`: when and how the surfer fell. */
export function judgeOf(run: FaceRide, job: Any): { read: () => Row; clip: (rows: Row[], fell?: number, why?: string) => Any; nose: (rows: Row[], fell?: number, why?: string) => Any } {
  const { session } = run, { board } = session, rider = session.rider as Any, aim = (job.nose ?? 58) as number, water = createWaterSample(), nose = new Vector3(), up = new Vector3(), side2 = new Vector3(), end = new Vector3(), under = createWaterSample();
  /** The line from a place to the body's middle, off straight up, deg. */
  function leanOf(r: Any, b: Vector3): number { const p = r.position as Vector3, y = p.y - b.y; return Math.acos(clamp(y / (Math.hypot(p.x - b.x, y, p.z - b.z) || 1), -1, 1)) * DEG; }
  function read(): Row {
    const c = board.centerOfMass, w = run.water.sampleAt(c.x, c.y, c.z, water), human = rider.human.state, light = rider.human.frozen as boolean;
    nose.set(0, 0, 1).applyQuaternion(board.orientation); up.set(0, 1, 0).applyQuaternion(board.orientation);
    const clear = (c.y - w.surfaceY) / Math.max(0.05, w.normalY), d = run.ahead, f = rider.contact?.force;
    end.copy(c).addScaledVector(nose, 0.1 - board.shape.length / 2 - board.shape.centerOfMass.z); const at = run.water.sampleAt(end.x, end.y, end.z, under), tail = (at.surfaceY - end.y) * Math.max(0.05, at.normalY);
    return {
      t: run.time, pitch: Math.asin(clamp(nose.y, -1, 1)) * DEG, high: run.highOf(c.x, c.y), d, s: run.along,
      // The board on the face with the surfer on it, as `vertical-turn.ts` counts it.
      flat: board.wettedArea > 0.02 && d > 0 && up.x * w.normalX + up.y * w.normalY + up.z * w.normalZ >= 0.8 && clear > -0.15 && Math.abs(rider.contact?.centreOfPressure?.x ?? 0) <= 0.2 && rider.postureError < 0.3,
      over: Math.min(2, (light ? 0 : Math.max(0, Math.abs(human.across) - 0.1) / 0.05 + Math.max(0, Math.abs(human.along) - 0.3) / 0.1) + Math.max(0, rider.postureError - 0.1) / 0.1),
      load: f ? Math.hypot(f.x, f.y, f.z) / (rider.mass * 9.81) : 0, roll: Math.asin(clamp(-up.y, -1, 1)) * DEG, n: [nose.x, nose.y, nose.z], deep: -clear, wet: board.wettedArea, skid: skidOf(w), vy: rider.velocity.y,
      lean: leanOf(rider, rider.baseWorld), tilt: leanOf(rider, c), deck: Math.acos(clamp(up.y, -1, 1)) * DEG, left: rider.balanceReserve as number, tail, way: run.side * nose.x,
    };
  }
  /** Which way the board's middle goes through the water, deg from where it points; slower than a walk it has no way. */
  function skidOf(w: { flowX: number; flowY: number; flowZ: number }): number {
    const v = board.velocity, x = v.x - w.flowX, y = v.y - w.flowY, z = v.z - w.flowZ;
    if (Math.hypot(x, y, z) < 1) return 0;
    side2.crossVectors(up, nose); return Math.atan2(Math.abs(x * side2.x + y * side2.y + z * side2.z), x * nose.x + y * nose.y + z * nose.z) * DEG;
  }
  /** The climb of the clips and what comes after it. The highest nose counts while the surfer is on and the board on the water: its middle no more than 12 cm off it, or further where it rides on its edge with 0.05 m2 and more in the water. */
  function judgeClip(rows: Row[], fell?: number, why = ''): Any {
    const good = rows.filter((o) => o.high <= 1.05 && (o.deep > -0.12 || o.wet > 0.05) && o.over < 2), top2 = good.reduce((a: Row | undefined, o) => (!a || o.pitch > a.pitch ? o : a), undefined);
    if (!top2) return { score: 0 };
    const k = rows.indexOf(top2), way = rows.slice(0, k + 1), after = rows.slice(k + 1), then = after.filter((o) => o.t <= top2.t + 0.6001), pass = after.find((o) => o.s < 0);
    const stand = way.reduce((m, o) => (o.high <= 0.75 ? Math.max(m, o.pitch) : m), -90), skid = way.reduce((m, o) => Math.max(m, o.skid), 0), round = then.reduce((m, o) => Math.max(m, between(top2.n, o.n)), 0), off = way.reduce((m, o) => (o.wet > 0.05 ? m : Math.max(m, -o.deep)), 0);
    const alive = (fell ?? rows[rows.length - 1].t) - top2.t, white = pass ? pass.t - top2.t : undefined, front = Math.min(alive, white === undefined ? 9 : pass!.pitch < 0 ? white : white / 2), over = after.length ? after.reduce((a, q) => a + Math.min(1, q.over / 2), 0) / after.length : 1;
    // The light moment: how long in the second after the highest nose the feet carry less than a fifth of the weight, the least they carry, and the body's own speed up 0.38 s before the highest nose and at it; `thin`: the same without a step, the share that is missing of half the weight, summed over time.
    const light = after.filter((o) => o.t <= top2.t + 1.0001), airy = light.reduce((a, o) => a + (o.load < 0.2 ? STEP : 0), 0), thin = light.reduce((a, o) => a + STEP * Math.max(0, 1 - o.load / 0.5), 0), least = light.reduce((a, o) => Math.min(a, o.load), top2.load), early = way[Math.max(0, k - Math.round(0.38 / STEP))];
    // `enough`: nothing is gained beyond what a climb of the clips asks for.
    const as = job.enough ? part(Math.min(46, stand) / 46) * part((100 - Math.max(44, skid)) / 56) * part(Math.min(122, round) / 122) * part(front / 0.65) : part((0.7 * Math.min(45, stand)) / 45 + 0.3 * clamp((stand - 45) / 20, 0, 1)) * part((110 - skid) / 70) * part((0.7 * Math.min(120, round)) / 120 + (0.3 * Math.max(0, round - 120)) / 60) * part(front / 0.7);
    const score = (10 * as * (0.5 + 0.5 * Math.min(1, Math.max(0, top2.high) / 0.7)) * (0.2 + 0.8 * Math.min(1, alive / 2)) * (1 - 0.3 * over)) / (1 + (Math.max(0, off - 0.08) / 0.04) ** 2);
    return { score: r(score, 3), t: r(top2.t), nose: r(top2.pitch, 0), high: r(top2.high), stand: r(stand, 0), skid: r(skid, 0), round: r(round, 0), off: r(off), white: white === undefined ? null : r(white), down: pass ? r(pass.pitch, 0) : null, alive: r(alive), fell: fell === undefined ? '' : why, load: r(top2.load), airy: r(airy), thin: r(thin, 3), least: r(least), rise: [r(early.vy, 1), r(top2.vy, 1)], s: r(top2.s, 1), over: r(over), lowest: r(Math.min(...after.map((q) => q.pitch), top2.pitch), 0) };
  }
  /** How good what came out is, and its numbers. */
  function judge(rows: Row[], fell?: number, why = ''): Any {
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
  /** With `turn` the round over the top comes first: staying up counts only for the first `stay` s after it (1.2), the round itself more than anything. */
  const turned = (o: Any): Any => {
    if (!job.turn || o.t === undefined) return o;
    const front = Math.min(o.alive, o.white === null ? 9 : o.down < 0 ? o.white : (2 * o.white) / 3);
    // `less`: a smaller turn that is landed is worth more than a big one and a fall: nothing is gained beyond this nose and this round, and the light moment counts against the ride.
    if (job.less) { const { nose: up2 = 52, round = 95, skid = 56, light = 0.6 } = job.less as Record<string, number>; return { ...o, score: r((10 * part(Math.min(up2, o.nose) / up2) * part(Math.min(40, o.stand) / 40) ** 0.5 * part((100 - Math.max(skid, o.skid)) / (100 - skid)) * part(Math.min(round, o.round) / round) ** 1.5 * part(front / 0.65) * (0.2 + 0.8 * Math.min(1, o.alive / (job.stay ?? 2))) * (1 - 0.3 * o.over) * (1 - light * Math.min(1, o.thin / 0.4))) / (1 + (Math.max(0, o.off - 0.08) / 0.04) ** 2), 3) }; }
    return { ...o, score: r((10 * part(Math.min(46, o.stand) / 46) * part((100 - Math.max(44, o.skid)) / 56) * part(Math.min(126, o.round) / 126) ** 1.5 * part(front / 0.65) * (0.25 + 0.75 * Math.min(1, o.alive / (job.stay ?? 1.2))) * (1 - 0.3 * o.over)) / (1 + (Math.max(0, o.off - 0.08) / 0.04) ** 2), 3) };
  };
  return { read, clip: (rows, fell, why) => turned(judgeClip(rows, fell, why)), nose: judge };
}

/** One ride looked for again: `old` is the line that has it, `write` gets every step forward and `say` the words for the terminal. */
export function free(job: Any, old: Any, write: (o: Any) => void, say: (text: string) => void = () => undefined): Any {
  const limit = { ...LIMIT }; for (const [k, [lo, hi]] of Object.entries((job.limit ?? {}) as Record<Part, [number, number]>)) limit[k as Part] = [lo, hi, LIMIT[k as Part][2], Math.min(LIMIT[k as Part][3], (hi - lo) / 2)];
  let was = old.spec.trials.body as BodyPlan; const every = was.every, per = Math.round(every / STEP);
  const spec = { ...old.spec, ...(job.strip ? { strip: { ...old.spec.strip, ...job.strip } } : {}), ...(job.white ? { white: job.white } : {}), trials: { ...old.spec.trials, options: { ...old.spec.trials.options, ...job.options } } } as FaceSpec; delete (spec.trials as Any).body;
  const parts = (job.parts ?? (job.closed || was.catch ? ['across', 'lean', 'legs', 'along', 'shoulders'] : ['rest', 'swing', 'legs', 'along', 'twist'])) as Part[], run = new FaceRide(spec, options, wave), { session, face } = run, { board } = session, rider = session.rider as Any, held: { plan?: BodyPlan } = { plan: was };
  driveBody(run, held);
  let fell: number | undefined, why = '';
  rider.separate = (cause: string): void => { if (fell === undefined) { fell = run.time; why = `${cause}/${rider.fallTest}`; } };

  const leave = new Set<object>([face, board.shape as object, spec as object, ...(wave ? [wave] : [])]), judged = judgeOf(run, job), { read } = judged;
  // Where its highest nose is: with `clip` read off the ride itself, once from its start.
  let top = job.top as number | undefined;
  if (top === undefined && job.clip) {
    const zero = keep([run], leave), t0 = face.time, rows: Row[] = [];
    for (let k = 1; k <= Math.round(((was.till ?? 4) + 1) / STEP) && fell === undefined; k += 1) { run.step(); if (fell === undefined) rows.push(read()); }
    top = judged.clip(rows, fell, why).t; putBack(zero); face.time = t0; fell = undefined; why = '';
  }
  top ??= old.ride.flatT as number;
  if (job.closed || was.catch) limit.across = [-0.35, 0.35, 0.004, 0.1];
  // `closed: <catch>`: the found ride's torques are turned into where the body was to be (`catch`, `lean`, `shoulders` of the plan), number by number as the mean of the ticks around it, so that the body answers what happens.
  if (job.closed && !was.catch) {
    const zero = keep([run], leave), t0 = face.time, { side } = run, K = Math.round(was.from / STEP), rows: Record<'across' | 'lean' | 'shoulders', number>[] = [], tb = rider.twistBody;
    for (let k = 1; k <= Math.round((was.till ?? 4) / STEP) && fell === undefined; k += 1) {
      run.step(); if (k < K) continue;
      const press = side * ((rider.contact?.centreOfPressure?.x ?? 0) + (rider.copRelief ?? 0)), { lean, shoulders } = REACH, plan = (p: Part, most: number): number => clamp(valueAt(was[p], was, k * STEP) ?? 0, -most, most), s = -side * tb.angle, v = -side * tb.rate, light = rider.human.frozen as boolean;
      rows.push({
        across: light ? (rows[rows.length - 1]?.across ?? 0) : press - job.closed * side * rider.human.state.across,
        lean: side * rider.swing.angle + (lean.damp * side * rider.swing.rate - plan('swing', lean.most)) / lean.stiff, shoulders: s + (plan('twist', shoulders.most) + shoulders.damp * v) / shoulders.stiff,
      });
    }
    putBack(zero); face.time = t0; fell = undefined; why = '';
    const n = Math.floor((rows.length - 1) / per), mean = (k: 'across' | 'lean' | 'shoulders', i: number): number => { let a = 0, m = 0; for (let j = Math.max(0, i * per - (per >> 1)); j <= Math.min(rows.length - 1, i * per + (per >> 1)); j += 1) { a += rows[j][k]; m += 1; } return a / m; };
    const list = (k: 'across' | 'lean' | 'shoulders'): number[] => Array.from({ length: n + 1 }, (_, i) => r(clamp(mean(k, i), limit[k][0], limit[k][1]), 5));
    was = { from: was.from, every, till: was.till, catch: job.closed, across: list('across'), lean: list('lean'), shoulders: list('shoulders'), legs: was.legs?.slice(0, n + 1), along: was.along?.slice(0, n + 1) };
    held.plan = was;
  }
  const first = Math.max(1, Math.round((top + (job.from ?? -0.4)) / every)), last = Math.round((top + (job.to ?? 1.2)) / every), knots = last - first, gap = Math.max(1, Math.round((job.knot ?? 0.2) / every));
  // Where the climber's points are, in knots from the first one: every `gap`, and twice as far apart from `coarse` s after the highest nose on.
  const places = [0]; while (places[places.length - 1] < knots) { const i = places[places.length - 1]; places.push(Math.min(knots, i + ((first + i) * every - top >= (job.coarse ?? Infinity) - 1e-6 ? 2 * gap : gap))); }
  const points = places.length - 1, till = r(last * every + (job.hold ? (job.after ?? 1) : 0), 4);
  // What was ridden before counts with it.
  const ahead: Row[] = [];
  for (let k = 0; k < first * per; k += 1) { run.step(); ahead.push(read()); }
  const snap = keep([run], leave), began = face.time;
  /** The numbers as they were found; past the old plan's end they go to rest in a tenth of a second. */
  const before = Object.fromEntries(parts.map((k) => [k, Array.from({ length: knots + 1 }, (_, i) => { const t = (first + i) * every, list = was[k]; return list ? (valueAt(list, was, t) ?? (k === 'legs' ? 0.4 : 0)) : k === 'legs' ? 0.4 : 0; })])) as Record<Part, number[]>;
  // `start: { part: s | [[s from the highest nose, number], ...] }`: the climb begins from this part so many s later than found, or from these numbers in its place.
  for (const [k, how] of Object.entries((job.start ?? {}) as Record<Part, number | [number, number][]>)) before[k as Part] = before[k as Part].map((v, i) => {
    if (i === 0) return v; const t = (first + i) * every; if (typeof how === 'number') return valueAt(was[k as Part], was, Math.min(was.till ?? t, Math.max(was.from, t - how))) ?? v;
    const s = t - top!, j = how.findIndex(([a]) => a > s); return j < 0 ? how[how.length - 1][1] : j === 0 ? how[0][1] : how[j - 1][1] + ((how[j][1] - how[j - 1][1]) * (s - how[j - 1][0])) / (how[j][0] - how[j - 1][0]);
  });
  const moves = job.moves as { shift: number; size: number } | undefined, own = parts.length * points;
  const seeded = (): (() => number) => { let seed = (job.seed ?? 1) >>> 0; return () => { seed = (seed + 0x6d2b79f5) >>> 0; let t = seed; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }, next = seeded();
  const timeOf = (i: number): number => (first + i) * every - top!;
  /** How much two steps `a` and `b` knots of the climber apart go together. */
  const smooth = (job.smooth ?? 0) as number, tied = (a: number, b: number): number => (a === b ? 1 : smooth > 0 ? 0.98 * Math.exp(-0.5 * (((places[a + 1] - places[b + 1]) * every) / smooth) ** 2) : 0);
  /** From the climber's numbers (0 to 1, 0.5: as found) to a plan: straight lines between points `gap` knots apart, added to what was found. */
  const planOf = (x: ArrayLike<number>): BodyPlan => {
    const plan: BodyPlan = { ...was, from: first * every, till };
    if (job.keep && Object.keys(job.keep).length) plan.on = { ...was, ...Object.fromEntries(Object.keys(was).filter((k) => !['from', 'every', 'till'].includes(k) && !job.keep[k]).map((k) => [k, undefined])) } as BodyPlan;
    parts.forEach((k, p) => {
      const [lo, hi, , lot] = limit[k], at = (j: number): number => (j <= 0 ? 0 : (x[p * points + Math.min(points, j) - 1] - 0.5) * 2 * lot);
      // With `moves` the whole of a part also comes earlier or later and is made larger or smaller; both come in over the first two knots.
      const late = moves ? ((x[own + 2 * p] - 0.5) * 2 * moves.shift) / every : 0, more = moves ? (x[own + 2 * p + 1] - 0.5) * 2 * moves.size : 0;
      plan[k] = before[k].map((v, i) => {
        let j = 0; while (j < points - 1 && places[j + 1] <= i) j += 1;
        const f = clamp((i - places[j]) / (places[j + 1] - places[j]), 0, 1), ease = Math.min(1, i / 2);
        if (moves) { const q = clamp(i - late * ease, 0, knots), a = Math.floor(q), b = Math.min(knots, a + 1); v = (before[k][a] + (before[k][b] - before[k][a]) * (q - a)) * (1 + more * ease); }
        return r(clamp(v + at(j) + (at(j + 1) - at(j)) * f, lo, hi), 5);
      });
    });
    return plan;
  };
  const end = Math.round((last * every + (job.after ?? 1)) / STEP);
  let rides = 0, ticks = 0;
  const go = (x: ArrayLike<number>): Any => goPlan(planOf(x));
  function goPlan(plan: BodyPlan): Any {
    putBack(snap); face.time = began; held.plan = plan; fell = undefined; why = ''; rides += 1;
    const rows: Row[] = ahead.slice();
    for (let k = first * per + 1; k <= end; k += 1) { run.step(); ticks += 1; if (fell !== undefined) break; const o = read(); rows.push(o); if (o.d < -3) break; }
    const o = (job.clip ? judged.clip : judged.nose)(rows, fell, why); if (job.room) o.score = r(o.score * (1 - job.room * crowd(plan)), 3); return o;
  }
  /** `room`: how far a plan stands at its limits from the flick until a second after the highest nose (0: nowhere past half of them, 1: always at them): what stands at its limit can answer nothing. */
  function crowd(plan: BodyPlan): number {
    let a = 0, m = 0; const most = { across: 0.3, lean: 1.4, along: 0.28, shoulders: 1.5 } as Record<Part, number>;
    for (const k of parts) if (most[k]) (plan[k] ?? []).forEach((v, i) => { const t = plan.from + i * plan.every - top!; if (t < -0.4 || t > 1) return; a += clamp((Math.abs(v) / most[k] - 0.5) / 0.5, 0, 1); m += 1; });
    return m ? a / m : 0;
  }
  // `test: { groups: { name: [parts] }, shifts: [s], sizes: [share], shakes: [share, how many] }`: nothing is looked for. The ride as it is, then with each group coming so much later (or earlier), made so much larger (or smaller), and with every number off by
  // chance by up to that share of a lot of it: how exact a ride has to be.
  if (job.test) {
    const Q = job.test, at0 = first * every, end0 = last * every, rows: Any[] = [], plain = (k: Part, t: number): number => valueAt(was[k], was, t) ?? (k === 'legs' ? 0.4 : 0);
    const one = (name: string, change: (k: Part, t: number, i: number) => number | undefined): void => {
      const plan: BodyPlan = { ...was, from: at0, every: STEP, till: job.hold ? till : r(end0 + 5e-5, 4) }, n = Math.round((end0 - at0) / STEP);
      for (const k of parts) plan[k] = Array.from({ length: n + 1 }, (_, i) => { const t = at0 + i * STEP, ease = Math.min(1, i / 6), old = plain(k, t), v = change(k, t, i); return r(clamp(v === undefined ? old : old + (v - old) * ease, limit[k][0], limit[k][1]), 5); });
      const o = goPlan(plan); rows.push({ name, ...o }); write({ name, ...o }); say(`${name.padEnd(28)} nose ${o.nose} (${o.stand}) at ${o.high}, slide ${o.skid}, round ${o.round}, foam ${o.white ?? '-'} ${o.down ?? ''}, up ${o.alive}`);
    };
    one('as found', () => undefined);
    for (const [name, group] of Object.entries(Q.groups as Record<string, Part[]>)) {
      for (const d of (Q.shifts ?? []) as number[]) one(`${name} ${d > 0 ? '+' : ''}${d} s`, (k, t) => (group.includes(k) ? plain(k, Math.max(at0, t - d)) : undefined));
      for (const f of (Q.sizes ?? []) as number[]) one(`${name} x ${f}`, (k, t) => (group.includes(k) ? plain(k, t) * f : undefined));
    }
    for (const [f, many] of (Q.shakes ?? []) as [number, number][]) for (let n = 0; n < many; n += 1) { const z = Object.fromEntries(parts.map((k) => [k, Array.from({ length: knots + 2 }, () => (next() * 2 - 1) * f * limit[k][3])])) as Record<Part, number[]>; one(`shaken ${f} #${n}`, (k, t, i) => { const j = (i * STEP) / every, a = Math.floor(j); return plain(k, t) + z[k][a] + (z[k][a + 1] - z[k][a]) * (j - a); }); }
    return { rows };
  }
  // `draw: { tries, throws: [parts], wide }`: first so many drawn tries. Each of `throws` is one throw from side to side: held at a number, sent to another one at a drawn time, and to a third one later, half of the numbers at the limit itself;
  // the other parts keep what was found and wander around it, up to `wide` of what is a lot of them. The best one is what the climb begins from.
  if (job.draw) {
    const D = job.draw, zero = goPlan(planOf(new Array<number>(own + (moves ? 2 * parts.length : 0)).fill(0.5))), found = Object.fromEntries(parts.map((k) => [k, before[k].slice()])) as Record<Part, number[]>; let most = D.anyway ? -1 : (zero.score as number);
    say(`as found ${JSON.stringify(zero)}`);
    const gauss = (): number => Math.sqrt(-2 * Math.log(Math.max(1e-12, next()))) * Math.cos(2 * Math.PI * next());
    for (let n = 0; n < D.tries; n += 1) {
      const plan: BodyPlan = { ...was, from: first * every, till };
      for (const k of parts) {
        const [lo, hi, , lot] = limit[k];
        if ((D.throws as Part[]).includes(k) && next() < (D.share ?? 1)) {
          const level = (): number => { const q = next(); return q < 0.25 ? lo : q < 0.5 ? hi : lo + (hi - lo) * next(); }, L = [level(), level(), level()], a = timeOf(0) + next() * (0.1 - timeOf(0)), b = a + 0.1 + next() * 0.4, c = b + 0.1 + next() * 0.5, T = [a, b, c].map((t, j) => (j === 0 ? timeOf(0) + next() * Math.max(0, a - timeOf(0) - 0.1) : t));
          // Each number is come to within a tenth of a second.
          plan[k] = found[k].map((v, i) => { if (i === 0) return v; const t = timeOf(i); let y = v; L.forEach((to, j) => { y += (to - y) * clamp((t - T[j]) / 0.1, 0, 1); }); return r(clamp(y, lo, hi), 5); });
        } else {
          const w = (D.wide ?? 0.3) * lot, z = Array.from({ length: 5 }, gauss), len = knots * every;
          plan[k] = found[k].map((v, i) => { const u = i / Math.max(1, knots) , e = Math.min(1, (i * every) / 0.2); let y = 0; for (let j = 0; j < 5; j += 1) y += z[j] * Math.exp(-0.5 * (((u - j / 4) * len) / Math.max(0.15, len / 5)) ** 2); return r(clamp(v + e * w * y, lo, hi), 5); });
        }
      }
      const o = goPlan(plan);
      if (o.score > most) { most = o.score; for (const k of parts) before[k] = plan[k]!.slice(); write({ draw: n, ...o }); if (job.say) say(`draw ${n} ${JSON.stringify(o)}`); }
    }
  }
  const start = Date.now(), half = new Array<number>(own + (moves ? 2 * parts.length : 0)).fill(0.5), kept = go(half);
  let most = kept.score as number, bestX = half;
  write({ ride: 0, ...kept }); say(`as found ${JSON.stringify(kept)}`);
  /** The whole ride with these numbers, from the very start. */
  const fullOf = (x: ArrayLike<number>): FaceSpec => {
    const found = planOf(x), zero = Math.round(was.from / every), whole: BodyPlan = { ...was, till: found.till };
    for (const k of parts) whole[k] = [...Array.from({ length: first - zero }, (_, i) => valueAt(was[k], was, (zero + i) * every) ?? (k === 'legs' ? 0.4 : 0)), ...found[k]!];
    return { ...spec, trials: { ...spec.trials, body: whole } } as FaceSpec;
  };
  const like = smooth > 0 ? half.map((_, i) => half.map((__, j) => (i >= own || j >= own ? (i === j ? 1 : 0) : Math.floor(i / points) === Math.floor(j / points) ? tied(i % points, j % points) : 0))) : undefined, until = job.minutes ? start + job.minutes * 60000 : Infinity;
  climb((x) => {
    if (Date.now() > until) return -1;
    const o = go(x);
    // `all`: every try that turns at the top, in one short line: the body's own speed up at the flick and at the top, the least weight, s without it, nose, round, up, how high.
    if (job.all && o.nose >= 45 && o.round >= 80) write({ r: [...o.rise, o.least, o.airy, o.nose, o.round, o.alive, o.high] });
    if (o.score > most) {
      most = o.score; bestX = x.slice(); write({ spec: fullOf(bestX), free: o, rides }); if (job.say) say(`${rides} ${r((Date.now() - start) / 60000, 1)} min ${JSON.stringify(o)}`);
    }
    return o.score / 10;
  }, half, job.wide ?? 0.12, job.many ?? 16, job.rounds ?? 100, next, like, (middle, size, round) => {
    // `mid: <rounds>`: every so many rounds, and at the end, where the climb stands (the mean of its best tries), whether it is the best one or not.
    const over = Date.now() > until; if (job.mid && (over || round % job.mid === 0)) { const o = go(middle); write({ mid: fullOf(middle), free: o, round, size: r(size, 3), rides }); if (job.say) say(`  round ${round}, steps ${r(size, 3)}, ${rides} rides, ${r((Date.now() - start) / 60000, 1)} min: ${JSON.stringify(o)}`); } return over;
  });
  // The best one ridden once more from the very start, by the game's own rules, and counted as every ride is.
  const full = fullOf(bestX);
  const o = { spec: full, free: go(bestX), rides, ticks, wall: r((Date.now() - start) / 1000, 1), ride: count(full as Any, end * STEP, false) };
  return o;
}

if (process.env.FREE) {
  const job = JSON.parse(readFileSync(process.env.FREE, 'utf8')) as Any, OUT = process.env.OUT!, old = readFileSync(job.file, 'utf8').trim().split('\n').map((l) => JSON.parse(l) as Any).filter((o) => o.spec)[job.line ?? 0];
  writeFileSync(OUT, `${JSON.stringify({ job })}\n`);
  const o = free(job, old, (line) => appendFileSync(OUT, `${JSON.stringify(line)}\n`), (text) => console.log(text));
  if (job.test) process.exit(0);
  appendFileSync(OUT, `${JSON.stringify(o)}\n`);
  console.log('best', JSON.stringify(o.free), '| from the start: nose', o.ride.noseFlat, 'at', o.ride.flatHigh, 'end', o.ride.end, o.ride.lastT, '|', o.rides, 'rides', o.wall, 's');
}
