/**
 * What another wall does to a whole ride, moment by moment (order 24, step B): a ride that is whole on one wall, or on a mixture on the way to a recorded wave, is put on the other one at each moment of it, at the same place on the wall and with
 * the same way through the water, for one stretch of 0.05 s. What is off after that stretch is what the other wall did in it, and the ride's own answers say what it costs to bring back. Beside it the water at the board on both: its push along the
 * wave, toward the beach and upward, the wall's height there and how steep it stands.
 *   env ADDRESS=<file> WAVEGZ=<file.wave.gz> PUSHJOB='{ "file", "line", "to": {"share": 1} or {"moment", "high"}, "price": 30, "every": 0.1 }' [OUT=<jsonl>] node dist/wall-turn/push.mjs
 */
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { createWaterSample } from '../../../../src/physics/SurfWater';
import { ALL, Z, bench, rulesOf, solveFor } from './answers';
import { STEP, highOf, judge, fly, mixed, r, rideOf, waveOf, wallOf, type Any, type Wall } from './wholeRide';

const job = JSON.parse(process.env.PUSHJOB!) as Any, OUT = process.env.OUT, write = (x: Any): void => { if (OUT) appendFileSync(OUT, `${JSON.stringify(x)}\n`); }; if (OUT) writeFileSync(OUT, `${JSON.stringify({ job })}\n`);
const lines = readFileSync(job.file, 'utf8').trim().split('\n').map((l) => JSON.parse(l) as Any).filter((x) => x.spec), line = lines[job.line ?? lines.length - 1], base = line.spec, o = rideOf(base);
const w = wallOf(line), to: Wall = job.to.moment !== undefined ? job.to : ({ ...(mixed(w) ? w : { strip: w }), ...job.to } as Wall), out = judge(fly(o, w));
console.log(`the ride: nose ${out.nose} at ${out.high}, highest at ${out.t} s, up ${out.alive}; wall ${r(highOf(w), 3)} m there, ${r(highOf(to), 3)} m on the other`);
const { rules } = rulesOf(o, w, { toward: [to] }), T = solveFor(rules, job.price ?? 30), { n, hold, from } = rules, J = rules.A.length, sum: { t: number; cost: number; parts: string }[] = [];
// The water at the board on both walls, at the same place of the wave.
const { run, step } = bench(o, w), other = waveOf(to) as Any, a = createWaterSample(), b = createWaterSample(), every = Math.max(1, Math.round((job.every ?? 0.1) / (hold * STEP))), q = highOf(to) / highOf(w), from0 = (other.from !== undefined && job.to.moment !== undefined ? job.to.moment : 0) as number;
for (let k = 0; k < from; k += 1) step();
for (let j = 0; j < J; j += 1) {
  const P = T.P[j + 1], d = Array.from({ length: Z }, (_, i) => rules.A[j][i * n + Z]); let cost = 0; for (let x = 0; x < Z; x += 1) for (let y = 0; y < Z; y += 1) cost += 0.5 * d[x] * P[x * n + y] * d[y];
  const own = d.map((x, i) => { let g = 0; for (let y = 0; y < Z; y += 1) g += P[i * n + y] * d[y]; return { name: ALL[i][0], by: x * ALL[i][1], cost: 0.5 * x * g }; }).sort((x, y) => Math.abs(y.cost) - Math.abs(x.cost)).slice(0, 4), t = (from + j * hold) * STEP;
  const c = run.session.board.centerOfMass, face = run.face as Any; run.water.setSampleTime?.(0); run.water.sampleAt(c.x, c.y, c.z, a); other.seek?.(from0 + run.time); const x2 = other.front + other.way * run.along, z2 = other.crestAt(x2) + run.ahead * q, y2 = other.surfaceAt ? (other.surfaceAt(x2, z2) as number) : c.y; other.sampleAt(x2, y2, z2, b);
  const pace = (f: Any, x: number, s: number): number => { const z0 = f.crestAt(x) as number; f.seek(s + 0.05); const z1 = f.crestAt(x) as number; f.seek(s); return (z1 - z0) / 0.05; }, side = other.way as number, tell = { t: r(t), top: r(t - out.t), cost: r(cost, 1), from: own.map((x) => [x.name, r(x.by, 3), r(x.cost, 1)]), high: [r(face.highAt?.(c.x) ?? NaN), r(other.highAt(x2))], along: [r(side * a.flowX), r(side * b.flowX)], shore: [r(a.flowZ), r(b.flowZ)], up: [r(a.flowY), r(b.flowY)], steep: [r((Math.acos(Math.min(1, a.normalY)) * 180) / Math.PI, 0), r((Math.acos(Math.min(1, b.normalY)) * 180) / Math.PI, 0)], crest: r(pace(other, x2, other.time as number)), place: [r(run.along, 1), r(run.ahead, 2)] };
  sum.push({ t, cost, parts: own.map((x) => `${x.name} ${r(x.by, 3)}`).join(', ') }); write(tell);
  if (j % every === 0) console.log(`${tell.t.toFixed(2)} s (top ${tell.top >= 0 ? '+' : ''}${tell.top.toFixed(2)}): costs ${tell.cost}; ${own.slice(0, 3).map((x) => `${x.name} ${r(x.by, 3)}`).join(', ')} | height ${tell.high.join(' / ')} m, stands ${tell.steep.join(' / ')} deg, water along ${tell.along.join(' / ')}, to the beach ${tell.shore.join(' / ')}, up ${tell.up.join(' / ')} m/s; at ${tell.place.join(' m along, ')} m out`);
  for (let k = 0; k < hold; k += 1) step();
}
const all = sum.reduce((s, x) => s + x.cost, 0), order = [...sum].sort((x, y) => y.cost - x.cost); let share = 0, count = 0; for (const x of order) { if (share >= 0.8 * all) break; share += x.cost; count += 1; }
console.log(`all of it ${r(all, 1)}; four fifths of it in ${count} of ${J} stretches of ${r(hold * STEP)} s: ${order.slice(0, 8).map((x) => `${r(x.t)} s (${r(x.t - out.t)} from the top) ${r(x.cost, 1)}: ${x.parts}`).join(' | ')}`);
