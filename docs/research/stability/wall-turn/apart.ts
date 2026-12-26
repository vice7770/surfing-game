/**
 * Where a ride in the game's running sea (`liveKeep.ts`, its OUT) leaves the same ride on the kept piece of that very sea: how far apart board and body are at each tick. If the kept piece told everything the surfer felt, they would not part.
 *   env ADDRESS=<file> SEA KEEPWAVE SWELL SEED (`exactSea.ts`) [or WAVEGZ] RIDE=<jsonl> LIVE=<json of liveKeep> [EVERY=0.1] node dist/wall-turn/apart.mjs
 */
import { readFileSync } from 'node:fs';
import { exactSea } from './exactSea';
import { bench } from './answers';
import { STEP, rideOf, wallOf, type Any } from './wholeRide';

exactSea(); const E = process.env, line = JSON.parse(readFileSync(E.RIDE!, 'utf8').trim().split('\n').pop()!) as Any, live = JSON.parse(readFileSync(E.LIVE!, 'utf8')) as Any, b = bench(rideOf(line.spec), wallOf(line)), { run } = b, face = run.face as Any, every = Math.round(Number(E.EVERY ?? 0.1) / STEP);
let first: number[] = []; const near = [1e-6, 1e-4, 1e-3, 1e-2, 5e-2];
for (let k = 0; k < live.rows.length; k += 1) {
  if (k) b.step(); if (b.fell()) { console.log(`the kept one falls at ${(k * STEP).toFixed(2)} s`); break; } const { board, rider } = run.session as Any, c = board.centerOfMass, q = board.orientation, p = rider.position, a = live.rows[k], d = Math.hypot(c.x + face.x0 - a[1], c.y - a[2], c.z + face.z0 - a[3]), e = Math.hypot(p.x + face.x0 - a[8], p.y - a[9], p.z + face.z0 - a[10]), turn = 2 * Math.acos(Math.min(1, Math.abs(q.x * a[4] + q.y * a[5] + q.z * a[6] + q.w * a[7]))) * 180 / Math.PI;
  near.forEach((x, i) => { if (first[i] === undefined && d > x) first[i] = k; });
  if (k < Number(E.FIRST ?? 0)) console.log(`tick ${k}: board ${[c.x + face.x0 - a[1], c.y - a[2], c.z + face.z0 - a[3]].map((v) => v.toExponential(1)).join(' ')}, lie ${[q.x - a[4], q.y - a[5], q.z - a[6], q.w - a[7]].map((v) => v.toExponential(1)).join(' ')}, body ${[p.x + face.x0 - a[8], p.y - a[9], p.z + face.z0 - a[10]].map((v) => v.toExponential(1)).join(' ')}, along ${(run.along - a[11]).toExponential(1)}, ahead ${(run.ahead - a[13]).toExponential(1)}`);
  if (k % every === 0) console.log(`${(k * STEP).toFixed(2)} s: board ${(100 * d).toFixed(3)} cm, body ${(100 * e).toFixed(3)} cm, lie ${turn.toFixed(2)} deg`);
}
console.log(`first further apart than ${near.map((x, i) => `${100 * x} cm at ${first[i] === undefined ? '-' : `${(first[i] * STEP).toFixed(2)} s`}`).join(', ')}`);
