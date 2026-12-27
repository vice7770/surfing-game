/**
 * What physics a turn at the top follows (order 26, changed 27 December): the body's middle as a thrown thing, tick by tick. Where it is over the still water and over the water under it, how fast it goes up, along and to the beach, what the feet carry, how long the legs are,
 * which way the nose points and which way the body really goes, both as the beach sees them; and the sums that answer three questions: does the body fall freely while the feet are light, how much of its change of way comes from the feet and how much from its weight alone, and how loaded the feet are meanwhile.
 *   env ADDRESS=<file> SEA=… KEEPWAVE=… SWELL=… SEED=… [FROM=-1.5 TO=1 EVERY=0.1 OUT=<json>] node physics.mjs <name>=<file.jsonl>[:line] …
 * Every time is counted from the highest nose as the beach sees it (`bySeen`). Along: the way the surfer rides along the wave. The ledger: what is left of the body's change of speed when its weight and the feet's push are taken away has to be what the water does to it (`other`).
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { Vector3 } from 'three';
import { createWaterSample } from '../../../../src/physics/SurfWater';
import type { FaceRide } from '../../../../src/dev/faceRide';
import { answered, type Answers } from './answers';
import { exactSea } from './exactSea';
import { SNAP, seen, snapOf, told } from './snap';
import { STEP, rideOf, wallOf, type Any, type Ride, type Wall } from './wholeRide';

const G = 9.81, DEG = 180 / Math.PI, r = (x: number, d = 2): number => Math.round(x * 10 ** d) / 10 ** d;
export interface Tick { t: number; over: number; above: number; board: number; crest: number; up: number; along: number; beach: number; water: number; load: number; push: [number, number, number]; other: number; legs: number; nose: number; path: number; high: number; spin: number; deck: number; lean: number; wet: number; fall: number; front: number; overFront: number; square: number; aback: number; tilt: number; rise: number; mayRise: number; spare: number; caught: number }
/** One ride, every tick from its start; `still`: the still water's height; `T`: with these answers. */
export function physics(o: Ride, w: Wall, still: number, stay = 1.2, T?: Answers): { ticks: Tick[]; top: number; to45: number | null; from30: number | null; fell?: number; why: string; told: string; snap: Any } {
  const ticks: Tick[] = [], wet = createWaterSample(), ahead = new Vector3(), up = new Vector3();
  const g = answered(o, w, T, { soft: true, stay, at: { tick: 0, change: (run: FaceRide) => {
    const own = run.step.bind(run), rider = run.session.rider as Any, { board } = run.session, was = rider.velocity.clone();
    run.step = (): void => {
      was.copy(rider.velocity); own(); const v = rider.velocity, p = rider.position, c = board.centerOfMass, s = run.side, f = rider.contact.force, m = rider.mass * G, u = run.water.sampleAt(c.x, c.y, c.z, wet), b = board.velocity, a = board.angularVelocity, feet = rider.baseWorld, tall = (rider.feet.front - rider.feet.rear) / 2; ahead.set(0, 0, 1).applyQuaternion(board.orientation); up.set(0, 1, 0).applyQuaternion(board.orientation); const off = [p.x - feet.x, p.y - feet.y, p.z - feet.z], long = Math.hypot(off[0], off[1], off[2]);
      const speed = Math.hypot(b.x - u.flowX, b.y - u.flowY, b.z - u.flowZ), dx = (v.x - was.x) / STEP, dy = (v.y - was.y) / STEP + G, dz = (v.z - was.z) / STEP;
      ticks.push({ t: run.time, over: p.y - still, above: p.y - run.water.surfaceAt(p.x, p.z), board: c.y - still, crest: 0, up: v.y, along: s * v.x, beach: v.z, water: speed, load: Math.hypot(f.x, f.y, f.z) / m, push: [f.y / m, (s * f.x) / m, f.z / m], other: Math.hypot(dx - f.x / rider.mass, dy - f.y / rider.mass, dz - f.z / rider.mass) / G, legs: Math.hypot(p.x - feet.x, p.y - feet.y, p.z - feet.z), nose: 0, path: Math.atan2(v.y, s * v.x) * DEG, high: 0, spin: Math.hypot(a.x, a.y, a.z) * DEG, deck: 0, lean: 0, wet: board.wettedArea, fall: dy - G, front: rider.contact.frontShare, overFront: p.y - feet.y - ahead.y * tall, square: off[0] * up.x + off[1] * up.y + off[2] * up.z, aback: -(off[0] * ahead.x + off[1] * ahead.y + off[2] * ahead.z), tilt: Math.acos(off[1] / long) * DEG, rise: rider.restRate, mayRise: G * Math.sqrt(rider.mass / rider.legStiffness), spare: Math.max(0, Math.min(1, 1 - (rider.feetLoad * (1 - rider.rawMargin)) / Math.max(1, rider.legLoad))), caught: (rider.catches && rider.fromCompress) || rider.fromFlex || (rider.fpLegs && rider.fpClock >= 0 && rider.fpDepth > 0) || (rider.rdSink && rider.rdClock >= 0) || (rider.epSink && rider.epClock >= 0) ? 1 : 0 });
    };
  } } }), s = snapOf(g.rows.filter((q) => g.fell === undefined || q.t < g.fell - 1e-6), g.fell, { ...SNAP, bySeen: true })!;
  g.rows.forEach((q, k) => { const x = ticks[k]; if (x) Object.assign(x, { nose: seen(q), high: q.high, deck: q.deck, lean: q.lean }); });
  const at = g.rows.reduce((a, q, k) => (Math.abs(q.t - s.t) < Math.abs(g.rows[a].t - s.t) ? k : a), 0), top = g.rows[at].t; for (const x of ticks) x.t = r(x.t - top, 4);
  return { ticks: ticks.slice(0, g.rows.length), top, to45: s.to45, from30: s.from30, ...(g.fell === undefined ? {} : { fell: r(g.fell - top) }), why: g.why, told: told(s), snap: s };
}
/** The body's change of speed between two moments, m/s, up, along and to the beach: all of it, and what the feet gave of it (their push over its mass, summed); its weight alone gives 9.81 m/s2 downward for as long. */
export function change(ticks: Tick[], from: number, to: number): { s: number; all: number[]; feet: number[]; size: number; feetSize: number; weight: number; g: number; most: number; least: number; turned: number; nose: number } {
  const a = ticks.findIndex((x) => x.t >= from - 1e-6), b = ticks.findIndex((x) => x.t >= to - 1e-6), A = ticks[a], B = ticks[b], all = [B.up - A.up, B.along - A.along, B.beach - A.beach], feet = [0, 0, 0]; let most = 0, least = 9, sum = 0;
  for (let k = a + 1; k <= b; k += 1) { ticks[k].push.forEach((q, i) => { feet[i] += q * G * STEP; }); most = Math.max(most, ticks[k].load); least = Math.min(least, ticks[k].load); sum += ticks[k].load; }
  return { s: (b - a) * STEP, all, feet, size: Math.hypot(...all), feetSize: Math.hypot(...feet), weight: G * (b - a) * STEP, g: sum / Math.max(1, b - a), most, least, turned: A.path - B.path, nose: A.nose - B.nose };
}
/** What the feet push with between two moments, in the mean, body weights: up, along the wave and to the beach. */
export function pushed(ticks: Tick[], from: number, to: number): number[] { const some = ticks.filter((x) => x.t >= from - 1e-6 && x.t <= to + 1e-6); return [0, 1, 2].map((i) => some.reduce((a, x) => a + x.push[i], 0) / Math.max(1, some.length)); }
/** The upward push as it is read off a clip, body weights: the body's middle's own height through a parabola over 0.18 s to both sides of each tick, in the mean between two moments. */
export function readUp(ticks: Tick[], from: number, to: number): number {
  let sum = 0, n = 0; for (const x of ticks) if (x.t >= from - 1e-6 && x.t <= to + 1e-6) { const a = ticks.filter((y) => Math.abs(y.t - x.t) <= 0.18 + 1e-6), u = a.map((y) => y.t - a.reduce((q, z) => q + z.t, 0) / a.length), m = a.length, s2 = u.reduce((q, v) => q + v * v, 0), s4 = u.reduce((q, v) => q + v ** 4, 0), h = a.reduce((q, y) => q + y.over, 0), hh = a.reduce((q, y, i) => q + y.over * u[i] * u[i], 0); sum += 1 + (2 * (m * hh - s2 * h)) / (m * s4 - s2 * s2) / G; n += 1; } return sum / Math.max(1, n);
}
/** How it falls while the feet carry less than `least` of its weight, in the longest such stretch from 0.1 s before the highest nose on: the mean change of its speed upward, m/s2, and how far the way it goes is off a thrown thing's, m. */
export function falls(ticks: Tick[], until: number, least = 0.2): { from: number; to: number; a: number; load: number; off: number; dropped: number } | undefined {
  let best: [number, number] | undefined, a = -1; const end = ticks.findIndex((x) => x.t > until), n = end < 0 ? ticks.length : end; for (let k = 0; k <= n; k += 1) { const light = k < n && ticks[k].t > -0.1 && ticks[k].load < least; if (light && a < 0) a = k; if (!light && a >= 0) { if (!best || k - a > best[1] - best[0]) best = [a, k]; a = -1; } }
  if (!best || best[1] - best[0] < 4) return undefined; const [i, j] = best, A = ticks[i], B = ticks[j - 1], s = (j - 1 - i) * STEP; let load = 0; for (let k = i + 1; k < j; k += 1) load += ticks[k].load / (j - 1 - i);
  return { from: A.t, to: B.t, a: (B.up - A.up) / s, load, off: B.over - (A.over + A.up * s - 0.5 * G * s * s), dropped: A.over - B.over };
}
if (process.argv[1]?.includes('physics')) {
  const sea = exactSea()!, still = (sea.sea.sim as Any).solver.restLevel as number, E = process.env, FROM = Number(E.FROM ?? -1.5), TO = Number(E.TO ?? 1), EVERY = Number(E.EVERY ?? 0.1), out: Any = { still, step: STEP, note: 'bench, a kept piece of the sea; t from the highest nose as the beach sees it, s; heights m, speeds m/s, load in body weights, push: the feet on the body [up, along, to the beach], angles deg as the beach sees them', rides: {} }; console.log(`the still water stands at ${still} m`);
  for (const arg of process.argv.slice(2)) {
    const [name, place] = arg.includes('=') ? arg.split('=') : [arg.split('/').pop()!, arg], [file, line] = place.split(':'), all = readFileSync(file, 'utf8').trim().split('\n').map((l) => JSON.parse(l) as Any).filter((x) => x.spec), one = all[Number(line ?? all.length - 1)], q = physics(rideOf(one.spec), wallOf(one), still, TO + 0.2), kept = q.ticks.filter((x) => x.t >= FROM - 1e-6 && x.t <= TO + 1e-6);
    console.log(`\n${name}: ${q.told}; falls ${q.fell === undefined ? 'not' : `${q.fell} s after the top (${q.why})`}\n  | s from the top | body over still water, m | body over the water under it, m | body up, m/s | body along, m/s | to the beach, m/s | board through the water, m/s | on the feet, body weights | legs, m | nose, deg | the body's way, deg |\n  | --: | --: | --: | --: | --: | --: | --: | --: | --: | --: | --: |`);
    for (let d = FROM; d <= TO + 1e-6; d += EVERY) { const x = q.ticks.find((y) => Math.abs(y.t - d) < STEP / 2 + 1e-6); if (x) console.log(`  | ${d.toFixed(1)} | ${x.over.toFixed(2)} | ${x.above.toFixed(2)} | ${x.up.toFixed(1)} | ${x.along.toFixed(1)} | ${x.beach.toFixed(1)} | ${x.water.toFixed(1)} | ${x.load.toFixed(2)} | ${x.legs.toFixed(2)} | ${x.nose.toFixed(0)} | ${x.path.toFixed(0)} |`); }
    const f = falls(q.ticks, Math.min(TO, q.fell ?? 9)), rows = [[-0.6, 0], [-0.3, 0], [0, q.to45 ?? 0.4], [-0.1, 0.25], [(q.to45 ?? 0.4) - 0.25, q.to45 ?? 0.4]].map(([a, b]) => ({ from: a, to: b, ...change(q.ticks, a, b) }));
    console.log(`  falls freely: ${f ? `from ${f.from.toFixed(2)} to ${f.to.toFixed(2)} s with ${f.load.toFixed(2)} of its weight on the feet: ${f.a.toFixed(2)} m/s2, ${(f.off * 100).toFixed(1)} cm off a thrown thing's way after ${(f.to - f.from).toFixed(2)} s; drops ${f.dropped.toFixed(2)} m` : 'never light for 4 ticks'}`);
    for (const c of rows) console.log(`  ${c.from.toFixed(2)} to ${c.to.toFixed(2)} s: speed changes by ${c.size.toFixed(1)} m/s (up ${c.all[0].toFixed(1)}, along ${c.all[1].toFixed(1)}, beach ${c.all[2].toFixed(1)}); the feet gave ${c.feetSize.toFixed(1)} (${c.feet.map((v) => v.toFixed(1)).join(', ')}), its weight ${c.weight.toFixed(1)}; on the feet ${c.g.toFixed(2)} of its weight in the mean, ${c.least.toFixed(2)} to ${c.most.toFixed(2)}; the nose goes round ${c.nose.toFixed(0)}, the body's way ${c.turned.toFixed(0)} deg`);
    const most = kept.reduce((a, x) => (x.load > a.load ? x : a)), rise = kept.filter((x) => x.t <= 0.3).reduce((a, x) => (x.up > a.up ? x : a)), peak = kept.reduce((a, x) => (x.over > a.over ? x : a)); console.log(`  most on the feet ${most.load.toFixed(2)} at ${most.t.toFixed(2)} s; quickest upward ${rise.up.toFixed(2)} m/s at ${rise.t.toFixed(2)} s (alone it would carry the body ${((rise.up ** 2) / 2 / G).toFixed(2)} m up); highest ${peak.over.toFixed(2)} m at ${peak.t.toFixed(2)} s; anything else than weight and feet: at most ${Math.max(...kept.map((x) => x.other)).toFixed(3)} of its weight`);
    out.rides[name] = { top: q.top, fell: q.fell, why: q.why, snap: q.snap, falls: f, changes: rows, ticks: kept.map((x) => Object.fromEntries(Object.entries(x).map(([k, v]) => [k, Array.isArray(v) ? v.map((y) => r(y, 4)) : r(v as number, 4)]))) };
  }
  if (E.OUT) writeFileSync(E.OUT, JSON.stringify(out));
}
