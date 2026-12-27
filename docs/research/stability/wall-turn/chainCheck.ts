/**
 * The control of a kept real ride (order 28, step 1): the surfer that `chainKeep.ts` wrote down is set on the kept sea and rides on with the hand's own stick and buttons, nothing else; tick by tick against the ride in the sea itself, until the fall. Then the wall they come to.
 *   env ADDRESS=<file> SEA=<KEEP> WHO=<KEEP>.who.json KEEPWAVE=<its number> SWELL=big SEED=1 [STORED=<jsonl> HAND=<name>] node chainCheck.mjs
 */
import { readFileSync } from 'node:fs';
import { exactSea } from './exactSea';
import { STEP, begin, comerOf, type Any, type Ride } from './wholeRide';

const sea = exactSea()!, w = comerOf(), o: Ride = { start: { speed: 5, heading: 0, ahead: 3, along: 0, moment: w.from }, hands: { who: w.name }, plan: { from: 90, every: STEP, till: 90 }, rest: { shape: 'round', side: 1, top: 80, contact: 'square', trials: { options: {} } } };
const { run } = begin(o, { moment: w.from, along: 0 }), E = process.env, stored = E.STORED ? (readFileSync(E.STORED, 'utf8').trim().split('\n').map((l) => JSON.parse(l) as Any).find((x) => x.kind === 'ride' && x.hand === E.HAND && x.wave === w.wave) as Any) : undefined;
let most = 0, mostStored = 0, fell: number | undefined, n = 0, turned = 0; const rider = run.session.rider as Any, DEG = 180 / Math.PI;
console.log('s after the stand | from the crest, m | share of the wall | the wall there, m | speed up, m/s | nose up, deg | from the white, m');
for (let k = 1; k <= w.held.length; k += 1) {
  run.step(); if (!rider.attached) { fell = run.time; break; } n = k; const c = run.session.board.centerOfMass, q = run.session.board.orientation, a = w.rows[k], t = w.from + k * STEP; most = Math.max(most, Math.hypot(c.x - a[1], c.y - a[2], c.z - a[3])); turned = Math.max(turned, 2 * Math.acos(Math.min(1, Math.abs(q.x * a[4] + q.y * a[5] + q.z * a[6] + q.w * a[7]))) * DEG);
  const s = stored?.rows.find((x: number[]) => Math.abs(x[0] - t) < STEP / 2); if (s) mostStored = Math.max(mostStored, Math.hypot(c.x - s[2], c.y - s[3], c.z - s[4]));
  if (k % 6 === 0) console.log(`${(t - w.stand).toFixed(2)} | ${run.ahead.toFixed(1)} | ${run.highOf(c.x, c.y).toFixed(2)} | ${(run.face as Any).highAt(c.x).toFixed(2)} | ${run.session.board.velocity.y.toFixed(1)} | ${(Math.asin(2 * (q.y * q.z - q.w * q.x)) * DEG).toFixed(0)} | ${run.along.toFixed(1)}`);
}
console.log(`${w.name}: ${n} ticks ridden, falls ${fell === undefined ? 'not' : `${(w.from + fell - w.stand).toFixed(3)} s after the stand`} (in the sea ${w.fell === null ? 'not' : (w.fell - w.stand).toFixed(3)}); until then at most ${(100 * most).toFixed(6)} cm and ${turned.toFixed(6)} deg from the ride in the sea${stored ? `, ${(100 * mostStored).toFixed(3)} cm from the stored ride (kept to 0.01 cm; falls ${(stored.fell - stored.stand).toFixed(3)} s after its stand)` : ''}; outside the kept window ${sea.outside} times`);
// The wall where a surfer who goes on along it at 8 m/s would be: how high it is, how much of it is the steep wall's own shape, and its steepest place.
const x0 = w.rows[w.fell === null ? 60 : Math.round((w.fell - w.from) / STEP) - 6], t0 = w.fell === null ? w.from + 1 : w.fell - 0.1; console.log(`\nthe wall along from where they fell (0 s), at 8, 6 and 4 m/s along the wave: height m / steepest deg / share of the steep wall / m from the white's end`);
for (let d = -0.4; d <= 2.01; d += 0.2) { sea.seek(t0 + d); const row = [8, 6, 4].map((v) => { const x = x0[1] + sea.way * v * d, crest = sea.crestAt(x), foot = sea.footAt(x); let steep = 0; for (let z = crest; z < foot + 0.5; z += 0.05) steep = Math.max(steep, Math.atan2(sea.surfaceAt(x, z) - sea.surfaceAt(x, z + 0.1), 0.1) * DEG); return `${sea.highAt(x).toFixed(2)} / ${steep.toFixed(0)} / ${sea.shareAt(x).toFixed(2)} / ${(sea.way * (x - sea.front)).toFixed(0)}`; }); console.log(`${d.toFixed(1)} | ${row.join(' | ')} | the wave ${sea.pace.toFixed(1)} m/s`); }
