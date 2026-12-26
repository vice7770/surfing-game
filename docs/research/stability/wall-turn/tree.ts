/**
 * A family of whole rides on one recorded wave (order 24, steps B and C). Arrivals are drawn: when the surfer comes to the wall's foot, how fast, where the nose points and how much green there is. Each one is a surfer `before` seconds before the
 * foot who stands as the base ride's does there and comes as it was drawn. It is ridden with the tables of answers the family has; where none of them rides it whole, a ride of its own is made out of the best of them from table to table (`mended`),
 * by way of arrivals in between where it is too far, and that ride joins the family. So it is counted how many arrivals can be ridden at all, and the family is what a rule for the game can choose from (LQR-trees, Tedrake 2009).
 *   env ADDRESS=<file> TREEJOB=<json> OUT=<jsonl> WAVEGZ=<file.wave.gz> node dist/wall-turn/tree.mjs
 * TREEJOB: `{ file, line (the base: a ride that is whole on this wave, its plan from the start on), before, draw: { n, seed, foot: [from, to] (the recording's time at the foot, s), speed: [from, to] (times what the wall's height asks for), way, green }, only: [arrivals], price, rounds (tables an arrival may cost), care, nose, minutes }`.
 */
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { CARE, W, Z, answered, arrivalOf, arrive, asRidden, bench, costOf, footOf, mended, off, rulesOf, sense, solveFor, type Answers, type Arrival, type Care, type Making, type Rules } from './answers';
import { EASIER, STEP, highOf, judge, mixed, r, recorded, rideOf, shapeOf, specOf, wave, type Any, type Ride, type Wall } from './wholeRide';
import { PARTS, valueAt, type BodyPlan } from '../../../../src/dev/bodyPlan';

const job = JSON.parse(readFileSync(process.env.TREEJOB!, 'utf8')) as Any, OUT = process.env.OUT!, began = Date.now(), minutes = (): number => r((Date.now() - began) / 60000, 1), write = (x: Any): void => appendFileSync(OUT, `${JSON.stringify(x)}\n`), say = (t: string): void => console.log(t); writeFileSync(OUT, `${JSON.stringify({ job })}\n`);
const line = readFileSync(job.file, 'utf8').trim().split('\n').map((l) => JSON.parse(l) as Any).filter((x) => x.spec)[job.line ?? 0], care: Care = { ...CARE, ...job.care }, price = (job.price ?? 30) as number, WANT = { ...EASIER, nose: (job.nose ?? EASIER.nose) as number, stay: (job.stay ?? 2.5) as number };
/** The base's own wall: a recorded wave, a mixture on the way to it, or (to try the tool, and to see what an arrival asks of the body) a wall that keeps its shape. */
const own: Wall = line.spec.strip ? shapeOf(line.spec.strip) : line.spec.mix ?? { moment: line.spec.moment, high: line.at?.high }, began0 = recorded(own) ? own.moment : mixed(own) ? own.from : 0;
/** The wall's height 2 m from the white at a moment of the recording, m. */
const heightAt = (t: number): number => { if (!recorded(own) && !mixed(own)) return own.height; wave!.seek(t); const high = wave!.highAt(wave!.front + wave!.way * 2); return mixed(own) ? highOf({ ...own, high }) : high; };
/** An arrival on a wave that runs: with the moment at which the surfer comes to the foot. */
interface Come extends Arrival { foot: number }
const base = rideOf(line.spec), first = Math.round(base.plan.from / STEP), wallFor = (foot: number): Wall => { const t = r(foot - F * STEP, 4); if (recorded(own)) return { moment: t, high: r(heightAt(foot), 4) }; if (!mixed(own)) return own; wave!.seek(foot); return { ...own, from: t, high: r(wave!.highAt(wave!.front + wave!.way * 2), 4) }; }, F = footOf(base, own), X = F - Math.round((job.before ?? 0.3) / STEP);
const on = (o: Ride, w: Wall): Ride => (recorded(w) ? { ...o, start: { ...o.start, moment: w.moment } } : o), home: Come = { foot: r(began0 + F * STEP, 4), speed: 0, way: 0, green: 0 }, homeWall = wallFor(home.foot);
{ const { run } = bench(on(base, homeWall), homeWall); for (let k = 0; k < X; k += 1) run.step(); Object.assign(home, arrivalOf(run)); }
say(`the base ride: ${JSON.stringify(judge(answered(on(base, homeWall), homeWall), WANT))}; foot at ${home.foot} s, wall ${r(highOf(homeWall))} m; ${job.before ?? 0.3} s before it ${r(home.speed)} m/s, nose ${r(home.way, 0)} off the beach, ${r(home.green, 1)} m of green`);
/** The base's own answers from its beginning on, which bring every surfer to where the arrivals begin. */
const lead = solveFor(rulesOf(on(base, homeWall), homeWall).rules, 10); say(`${minutes()} min: the way to the arrivals has its answers`);

interface Member { come: Come; wall: Wall; ride: Ride; danger: number; rules?: Rules; table?: Answers }
const family: Member[] = [], enter = (c: Come): NonNullable<Making['enter']> => ({ tick: X, change: (run) => arrive(run, c) }), ways = new Map<number, Ride>();
/** The way to the moment of the arrival: the base with its answers on this moment of the wave; what comes after it is taken from another ride. */
function leadOf(foot: number): Ride { let one = ways.get(foot); if (!one) { const w = wallFor(foot), o = on(base, w), g = answered(o, w, lead); one = asRidden(o, lead, g.numbers!); ways.set(foot, one); } return one; }
const joined = (a: Ride, b: Ride): Ride => { const parts = PARTS.filter((p) => b.plan[p]), end = Math.round((b.plan.till ?? 4) / STEP), plan: BodyPlan = { ...b.plan, from: first * STEP, every: STEP, till: end * STEP }; for (const p of parts) plan[p] = Array.from({ length: end - first + 1 }, (_, k) => r(valueAt((first + k < X ? a : b).plan[p], (first + k < X ? a : b).plan, (first + k) * STEP) ?? 0, 5)); return { ...a, plan }; };
const tableOf = (m: Member): Answers => { m.rules ??= rulesOf(m.ride, m.wall, { enter: enter(m.come) }).rules; return (m.table ??= solveFor(m.rules, price)); };
/** What the table itself says an arrival would cost: the value at its first row. */
function toldBy(m: Member, c: Come, w: Wall, o: Ride): number {
  const T = tableOf(m), { run } = bench(o, w), here = new Float64Array(W), dx = new Float64Array(Z); for (let k = 0; k < X; k += 1) run.step(); arrive(run, c); sense(run, here, 0, highOf(w) / T.high); off(here, T.S, 0, dx); let v = 0; for (let i = 0; i < Z; i += 1) for (let j = 0; j < Z; j += 1) v += dx[i] * T.P[0][i * T.n + j] * dx[j]; return v / 2;
}
const short = (o: Any): string => `nose ${o.nose} at ${o.high}, down to ${o.lowest}, up ${o.alive}${o.why ? ` (${o.why})` : ''}, white ${o.white}, light ${o.thin}`, tell = (c: Come): string => `foot at ${r(c.foot, 1)} s, ${r(c.speed, 1)} m/s, nose ${r(c.way, 0)} off the beach, ${r(c.green, 1)} m of green`;
/** How far apart two arrivals are: 0.3 m/s, 3 degrees, 0.5 m of green and 1.5 s of the wave count as 1. */
const apart = (a: Come, b: Come): number => Math.hypot((a.speed - b.speed) / 0.3, (a.way - b.way) / 3, (a.green - b.green) / 0.5, (a.foot - b.foot) / 1.5), between = (a: Come, b: Come, f: number): Come => ({ foot: a.foot + f * (b.foot - a.foot), speed: a.speed + f * (b.speed - a.speed), way: a.way + f * (b.way - a.way), green: a.green + f * (b.green - a.green) });
family.push({ come: home, wall: homeWall, ride: on(base, homeWall), danger: costOf(answered(on(base, homeWall), homeWall, undefined, { soft: true }), care).danger });

interface Tried { ride: Ride; out: Any; danger: number; cost: number; by: number }
/** An arrival ridden with the tables of the family's nearest rides: the best of them, and how each of them did. */
function withTables(c: Come, w: Wall, most: number): { best: Tried; whole: number[]; told: number[]; asked: number[] } {
  const o = leadOf(c.foot), near = family.map((m, i) => ({ i, d: apart(m.come, c) })).sort((a, b) => a.d - b.d).slice(0, most).map((x) => x.i); let best: Tried | undefined; const whole: number[] = [], told: number[] = [];
  for (const i of near) {
    const m = family[i], T = tableOf(m), own = joined(o, m.ride), g = answered(own, w, T, { at: enter(c), soft: true }), k = costOf(g, care), out = judge(answered(own, w, T, { at: enter(c) }), WANT); told.push(r(toldBy(m, c, w, own), 1)); if (out.whole) whole.push(i);
    if (!best || (out.whole && !best.out.whole) || (out.whole === best.out.whole && k.cost < best.cost)) best = { ride: asRidden(own, T, g.numbers!), out, danger: k.danger, cost: k.cost, by: i };
  }
  return { best: best!, whole, told, asked: near };
}
/** One arrival: with the tables there are, else with a ride of its own, by way of arrivals in between where that doesn't do. */
function solve(goal: Come, rounds: number): { done?: Tried; spent: number; direct: boolean; told: number[]; asked: number[]; whole: number[]; best?: Tried } {
  let spent = 0, f = 1, from = family.reduce((a, m) => (apart(m.come, goal) < apart(a.come, goal) ? m : a)), last: Tried | undefined; const start = withTables(goal, wallFor(goal.foot), job.ask ?? 12);
  if (start.best.out.whole) return { done: start.best, spent, direct: true, told: start.told, asked: start.asked, whole: start.whole };
  last = start.best;
  while (spent < rounds && minutes() < (job.minutes ?? 300)) {
    const c = f === 1 ? goal : between(from.come, goal, f), w = wallFor(c.foot), at = enter(c); let now = f === 1 && spent === 0 ? start.best : withTables(c, w, 4).best, stale = 0; const allowed = f === 1 ? 5 : 4;
    for (let k = 0; k < allowed && spent < rounds && !(now.out.whole && now.danger < 0.92) && stale < 2; k += 1) {
      const m = mended(now.ride, w, care, undefined, undefined, at); spent += 1; if (!m.share) break; stale = m.cost > 0.9 * m.was ? stale + 1 : 0; const out = judge(answered(m.ride, w, undefined, { at }), WANT); if (now.out.whole && !out.whole) break;
      now = { ride: m.ride, out, danger: m.danger, cost: m.cost, by: now.by }; say(`      ${minutes()} min, ${tell(c)}: ${m.share} of the change, cost ${r(m.was, 0)} -> ${r(m.cost, 0)}, danger ${r(m.danger)}, ${out.whole ? 'WHOLE' : 'not whole'}, ${short(out)}`);
    }
    if (now.out.whole) {
      family.push({ come: c, wall: w, ride: now.ride, danger: now.danger }); write({ member: family.length - 1, come: c, at: w, enter: { tick: X, speed: c.speed, way: c.way, green: c.green }, danger: r(now.danger), out: now.out, by: now.by, spec: specOf(now.ride, w), minutes: minutes() });
      if (f === 1) return { done: now, spent, direct: false, told: start.told, asked: start.asked, whole: start.whole }; from = family[family.length - 1]; f = 1; const again = withTables(goal, wallFor(goal.foot), 3); if (again.best.out.whole) return { done: again.best, spent, direct: false, told: start.told, asked: start.asked, whole: start.whole }; if (again.best.cost < last!.cost) last = again.best;
    } else { if (f === 1 && now.cost < last!.cost) last = now; f *= 0.5; if (f < 0.12) break; }
  }
  return { spent, direct: false, told: start.told, asked: start.asked, whole: start.whole, best: last };
}

/** Numbers between 0 and 1 from a seed, always the same ones (mulberry32). */
const dice = (seed: number): (() => number) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const d = job.draw as Any, roll = dice(d?.seed ?? 1), pick = ([a, b]: [number, number]): number => a + (b - a) * roll();
const list: Come[] = job.only ?? Array.from({ length: d.n }, () => { const foot = r(pick(d.foot), 2), h = heightAt(foot), share = pick(d.speed), way = pick(d.way), green = pick(d.green); return { foot, speed: r(share * 7.6 * Math.sqrt(h / 2.4), 2), way: r(way, 1), green: r(green, 2) }; });
write({ list }); list.forEach((c, i) => say(`arrival ${i}: ${tell(c)}, wall ${r(heightAt(c.foot))} m`));
const left = new Set(list.map((_, i) => i)); let whole = 0, g13 = 0, tables = 0;
while (left.size && minutes() < (job.minutes ?? 300)) {
  // The one that is nearest to something that is known already comes next.
  const i = [...left].reduce((a, b) => { const by = (n: number): number => Math.min(...family.map((m) => apart(m.come, list[n]))); return by(b) < by(a) ? b : a; }); left.delete(i);
  const s = solve(list[i], job.rounds ?? 10), o = s.done ?? s.best; if (s.done) whole += 1; if (s.done?.out.g13) g13 += 1; if (s.direct) tables += 1;
  write({ arrival: i, come: list[i], whole: !!s.done, direct: s.direct, tables: s.spent, asked: s.asked, told: s.told, wholeWith: s.whole, out: o?.out, danger: r(o?.danger ?? 3), family: family.length, ...(o ? { at: wallFor(list[i].foot), enter: { tick: X, speed: list[i].speed, way: list[i].way, green: list[i].green }, spec: specOf(o.ride, wallFor(list[i].foot)) } : {}), minutes: minutes() });
  say(`${minutes()} min, arrival ${i} (${tell(list[i])}): ${s.done ? `WHOLE${s.done.out.g13 ? ' G13' : ''}${s.direct ? ' with a table there was' : `, ${s.spent} tables`}` : `no, ${s.spent} tables`}; ${o ? short(o.out) : ''}; ${s.whole.length} of ${s.asked.length} tables asked rode it; ${whole} of ${list.length - left.size} whole, the family has ${family.length}`);
}
write({ done: true, whole, g13, tables, of: list.length - left.size, family: family.length, minutes: minutes() }); say(`${minutes()} min: ${whole} of ${list.length - left.size} whole (${tables} with a table there was), ${g13} by the owner's own test; the family has ${family.length} rides`);
