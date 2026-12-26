/**
 * After the turn at the top, back along the wave with the hands a player has: the body's plan ends so many seconds after the highest nose, and from there on only the stick and R2 or L2 ask; the game's own balance rides.
 *   env ADDRESS=<file> [SEA KEEPWAVE SWELL SEED (`exactSea.ts`) | WAVEGZ] RIDE=<jsonl>[:line] [FROM=1.2 (s after the highest nose)] [FOR=5] [HANDS='[[[0, 1, "R2"], [0.6, 0, "L2"]], …]' (s after the plan's end, stick: + toward the wave, stance[, trim])] [SHOW=3] [OUT=<jsonl>] node dist/wall-turn/wayBack.mjs
 * Asked for (the coordinator, 26 December, 12:51 UTC): from 2 s after the highest nose the board within 30 degrees of the way it was riding, 5 m/s or more, on their feet 5 s after it by LINE.md's stricter "up", not caught by the white.
 * LOST=1: what takes the speed, for the hands that are shown and for `LOSTHANDS` (hands as in HANDS): every quarter of a second what each force on board and surfer adds to the pace over the ground, m/s: the weight down or up a slope, the water's push on the bottom (planing), its floating, what drags along the bottom, fins, rails, white water and the rest.
 * Told beside each: how far behind the board (toward the crest) the white water begins, m, and how much of the water under the board is air.
 */
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { Vector3 } from 'three';
import { judgeOf, type Row } from '../../../../scripts/vertical-turn-free';
import { createWaterSample } from '../../../../src/physics/SurfWater';
import { answered, bench } from './answers';
import { exactSea } from './exactSea';
import { snapOf, told } from './snap';
import { STEP, r, rideOf, standsUntil, wallOf, type Any } from './wholeRide';

type Hand = [number, number, 'R2' | 'L2' | 'tall', number?];
exactSea(); const E = process.env, [file, which] = E.RIDE!.split(':'), lines = readFileSync(file, 'utf8').trim().split('\n').map((l) => JSON.parse(l) as Any).filter((x) => x.spec), line = lines[Number(which ?? lines.length - 1)], o = rideOf(line.spec), w = wallOf(line), FROM = Number(E.FROM ?? 1.2), FOR = Number(E.FOR ?? 5), DEG = 180 / Math.PI;
const g0 = answered(o, w, undefined, { soft: true, stay: 0.7 }), s0 = snapOf(g0.rows, g0.fell)!, top = s0.t, end = Math.round((top + FROM) / STEP); console.log(`the turn: ${told(s0)}; highest nose at ${top} s, the plan ends ${FROM} s after it`);
const b = bench({ ...o, plan: { ...o.plan, till: top + FROM } }, w), { read } = judgeOf(b.run, {}), before: Row[] = [], { run } = b, wet = createWaterSample(), nose = new Vector3();
/** One moment of the way back: where the nose and the way over the ground point (deg off the beach, + the way they rode), how fast, how much air is in the water under the board, how far behind it the white begins, along from the white's end and ahead of the crest, m, the nose up. */
interface At { t: number; way: number; path: number; speed: number; air: number; white: number; along: number; ahead: number; pitch: number; lean: number; deck: number; left: number; x: number; z: number }
function at(q: Row, far: boolean): At {
  const { board } = run.session, c = board.centerOfMass, v = board.velocity; nose.set(0, 0, 1).applyQuaternion(board.orientation);
  const airy = (z: number): number => { const y = run.water.surfaceAt(c.x, z), s = run.water.sampleAt(c.x, y - 0.1, z, wet); return Math.max(s.voidFraction ?? 0, s.lensShare ?? 0); };
  let white = NaN; if (far) { white = 9; for (let d = 0; d <= 8; d += 0.25) if (airy(c.z - d) > 0.1) { white = d; break; } }
  return { t: r(q.t - top), way: r(Math.atan2(run.side * nose.x, nose.z) * DEG, 0), path: r(Math.atan2(run.side * v.x, v.z) * DEG, 0), speed: r(Math.hypot(v.x, v.z), 1), air: r(airy(c.z)), white, along: r(q.s, 1), ahead: r(q.d, 1), pitch: r(q.pitch, 0), lean: r(q.lean, 0), deck: r(q.deck, 0), left: r(q.left), x: r(c.x, 1), z: r(c.z, 1) };
}
for (let k = 0; k < end; k += 1) { b.step(); if (b.fell()) throw new Error(`falls at ${run.time} s, before the plan's end: ${b.fell()}`); before.push(read()); }
/** What each force did to the pace over the ground between two ticks, m/s: its part along the way of the board, over the mass of both, for a step's length. `rest`: what the surfer's own body does against the board, and what isn't booked. */
type Took = Record<'weight' | 'push' | 'float' | 'skin' | 'fins' | 'rails' | 'froth' | 'other' | 'rest', number>;
const none = (): Took => ({ weight: 0, push: 0, float: 0, skin: 0, fins: 0, rails: 0, froth: 0, other: 0, rest: 0 }), mass = (run.session.board as Any).mass + (run.session.rider as Any).mass;
function took(add: Took, was: Vector3): void {
  const { board } = run.session as Any, v = board.velocity as Vector3, long = Math.max(0.1, (v.length() + was.length()) / 2), f = board.forces as Record<string, Vector3>, on = (p: Vector3): number => ((p.x * (v.x + was.x) + p.y * (v.y + was.y) + p.z * (v.z + was.z)) / 2 / long / mass) * STEP, w0 = ((-9.81 * (v.y + was.y)) / 2 / long) * STEP;
  const now: Took = { ...none(), weight: w0, push: on(f.pressure), float: on(f.buoyancy), skin: on(f.friction), fins: on(f.fins), rails: on(f.rails), froth: on(f.froth), other: on(f.addedMass) + on(f.radiation) + on(f.suction) + on(f.bed) }; now.rest = v.length() - was.length() - Object.values(now).reduce((a, x) => a + x, 0); for (const k of Object.keys(now) as (keyof Took)[]) add[k] += now[k];
}
const kept = b.now(), said = at(before[before.length - 1], true); console.log(`as the plan ends: ${JSON.stringify(said)}`);
const grid: Hand[][] = []; if (E.HANDS) grid.push(...(JSON.parse(E.HANDS) as Hand[][])); else for (const s1 of [0.3, 0.6, 1]) for (const a of ['R2', 'L2', 'tall'] as const) for (const d of [0.3, 0.6, 1, 1.6]) for (const s2 of [0, 0.3]) for (const c of ['R2', 'L2'] as const) grid.push([[0, s1, a], [d, s2, c]]);
if (E.OUT) writeFileSync(E.OUT, ''); const all: Any[] = [];
for (const hands of grid) {
  b.back(kept); (run.spec as Any).then = hands.map(([t, ...h]) => [top + FROM + t, ...h]); const rows = before.slice(), way: At[] = []; let fell: number | undefined, why = '';
  for (let k = end; k < Math.round((top + FOR) / STEP); k += 1) { b.step(); if (b.fell()) { fell = run.time; why = b.fell(); break; } if ((run.face as Any).over) { why = 'the recording ends'; break; } const q = read(); rows.push(q); way.push(at(q, (k - end) % 6 === 5)); }
  const last = fell ?? rows[rows.length - 1].t, up = r(Math.min(last, standsUntil(rows, top) ?? Infinity) - top), late = way.filter((q) => q.t >= 2 && q.t <= up), good = late.filter((q) => q.way >= 21 && q.way <= 81), quick = late.filter((q) => q.speed >= 5), caught = way.find((q) => q.air > 0.1), share = (l: At[]): number => r(l.length / Math.max(1, late.length));
  const one = { hands, up, fell: fell === undefined ? null : r(fell - top), why, way: share(good), quick: share(quick), wayAt: [2, 3, 4, 5].map((t) => way.find((q) => q.t >= t - 0.001)?.way ?? null), pathAt: [2, 3, 4, 5].map((t) => way.find((q) => q.t >= t - 0.001)?.path ?? null), speedAt: [2, 3, 4, 5].map((t) => way.find((q) => q.t >= t - 0.001)?.speed ?? null), caught: caught ? caught.t : null, slowest: late.length ? Math.min(...late.map((q) => q.speed)) : null, whole: up >= FOR - 0.02 && share(good) >= 0.98 && share(quick) >= 0.98 && !caught };
  all.push({ ...one, all: way.filter((_, k) => k % 6 === 5) }); if (E.OUT) appendFileSync(E.OUT, `${JSON.stringify(all[all.length - 1])}\n`);
}
const worth = (q: Any): number => 2 * Math.min(1, q.up / FOR) + q.way * Math.min(1, q.up / FOR) + q.quick * Math.min(1, q.up / FOR) + (q.caught === null ? 0.5 : 0), by = [...all].sort((p, q) => worth(q) - worth(p)), brief = (q: Any): string => `${JSON.stringify(q.hands).padEnd(36)} stands ${String(q.up).padStart(4)} ${q.why ? `(${q.why})` : ''} way ${q.wayAt.join('/')}, over the ground ${q.pathAt.join('/')}, m/s ${q.speedAt.join('/')}, white under the board ${q.caught ?? 'never'}${q.whole ? ', WHOLE' : ''}`;
console.log(`${all.length} hands: ${all.filter((q) => q.up >= FOR - 0.02).length} stand to ${FOR} s, ${all.filter((q) => q.whole).length} whole; the best (way, way over the ground and speed at 2, 3, 4 and 5 s after the highest nose):`); for (const q of by.slice(0, Number(E.BEST ?? 12))) console.log(`   ${brief(q)}`);
for (const q of by.slice(0, Number(E.SHOW ?? 2))) { console.log(brief(q)); for (const s of q.all.filter((_: Any, k: number) => k % 2 === 0) as At[]) console.log(`      ${s.t.toFixed(2)} s: way ${s.way}, path ${s.path}, ${s.speed} m/s, nose up ${s.pitch}, lean ${s.lean}, deck ${s.deck}, left ${s.left}, air ${s.air}, white ${s.white} m behind, along ${s.along}, ahead ${s.ahead}`); }
if (E.LOST) for (const hands of [...by.slice(0, Number(E.SHOW ?? 2)).map((q) => q.hands as Hand[]), ...(JSON.parse(E.LOSTHANDS ?? '[]') as Hand[][])]) {
  b.back(kept); (run.spec as Any).then = hands.map(([t, ...h]) => [top + FROM + t, ...h]); const was = new Vector3(), all1 = none(); let add = none(); console.log(`what takes the speed with ${JSON.stringify(hands)}, m/s in every quarter of a second (from | pace over the ground, through the water | the slide: the way through the water off the nose, deg | lean, water over the board's middle m | ${Object.keys(add).join(', ')})`);
  for (let k = end, n = 0; k < Math.round((top + FOR) / STEP); k += 1) { was.copy(run.session.board.velocity); b.step(); if (b.fell()) { console.log(`      falls ${r(run.time - top)} s after the highest nose (${b.fell()})`); break; } if ((run.face as Any).over) break; took(add, was); n += 1; if (n % 15) continue; const q = read(), { board } = run.session, c = board.centerOfMass, s = run.water.sampleAt(c.x, c.y, c.z, wet), v = board.velocity, u = new Vector3(v.x - s.flowX, v.y - s.flowY, v.z - s.flowZ).applyQuaternion(board.orientation.clone().invert()); console.log(`      ${r(q.t - top - 0.25)} s | ${r(Math.hypot(v.x, v.z), 1)}, ${r(Math.hypot(u.x, u.z), 1)} | ${r(Math.atan2(u.x, u.z) * DEG, 0)} | ${r(q.lean, 0)}, ${r(s.surfaceY - c.y)} | ${Object.values(add).map((x) => r(x, 2)).join(', ')}`); for (const p of Object.keys(add) as (keyof Took)[]) all1[p] += add[p]; add = none(); }
  console.log(`      in all: ${Object.entries(all1).map(([p, x]) => `${p} ${r(x, 1)}`).join(', ')}`);
}
