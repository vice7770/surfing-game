/**
 * How fast a wall the turn bears, as a table (LINE.md, 26 December, 07:22 UTC): of a walk's rides the whole ones nearest to each water over the crest, ridden once more on their own wall, and what they ask of the body.
 *   env ADDRESS=<file> WALKS=<jsonl of walk.ts,…> [AT=1,1.5,2,3,4,5,6] [ALL=1: every whole ride] node dist/wall-turn/wallTable.mjs
 * A row: the wall's height, the water over its crest, the pace that gives it; the start's speed; through the water at the foot and at the highest nose; how fast the board comes down the wall against the water at its fastest up there; the nose, the slide, how far down;
 * the share of the last half second before the highest nose at a limit of the body (all five, then each).
 */
import '../../../../scripts/stability-location';
import { readFileSync } from 'node:fs';
import { createWaterSample } from '../../../../src/physics/SurfWater';
import { WATCH, answered, bench, watchFor } from './answers';
import { EASIER, STEP, judge, r, rideOf, wallOf, type Any } from './wholeRide';

const E = process.env, at = (E.AT ?? '1,1.5,2,2.5,3,4,5,6').split(',').map(Number), Y = WATCH.length, wet = createWaterSample(), names = ['restAt', 'swingAt', 'legsAt', 'alongAt', 'twistAt'] as const; watchFor(1.15);
console.log('| height | over the crest | pace | start | at the foot | at the top | after the top, down the wall against the water | nose | slide | down to | 20 down after | stands | at a limit | ankles / upper body / legs / trim / hips |');
for (const file of E.WALKS!.split(',')) {
  const lines = readFileSync(file, 'utf8').trim().split('\n').map((l) => JSON.parse(l) as Any).filter((x) => x.spec && x.at?.height !== undefined && (x.whole || x.out?.whole)), most = lines.reduce((m, x) => Math.max(m, x.at.through), 0);
  const pick = E.ALL ? lines : at.filter((v) => v <= most + 0.05).map((v) => lines.reduce((a, x) => (Math.abs(x.at.through - v) < Math.abs(a.at.through - v) ? x : a))).concat(lines.filter((x) => x.at.through === most)), told = new Set<Any>();
  for (const line of pick) {
    if (told.has(line)) continue; told.add(line);
    const w = wallOf(line) as Any, o = rideOf(line.spec), g = answered(o, w, undefined, { soft: true, stay: 1.15 }), rows = g.fell === undefined ? g.rows : g.rows.filter((q) => q.t < g.fell! - 1e-6), out = judge({ rows, fell: g.fell, why: g.why }, { ...EASIER, down: -20, skid: 75, stay: 1 }), top = rows.findIndex((q) => Math.abs(q.t - out.t) < 0.006);
    const share = names.map((k) => { const i = WATCH.indexOf(k); let n = 0; for (let j = Math.max(0, top - 29); j <= top; j += 1) if (g.seen[j * Y + i] >= 0.9995) n += 1; return n / 30; }), b = bench(o, w), { board } = b.run.session, foot = [...rows.slice(0, top + 1)].reverse().find((q) => q.high <= 0.12), through = [NaN, NaN]; let down = 0;
    for (let n = 1; n <= top + 40 && !b.fell(); n += 1) {
      b.run.step(); const c = board.centerOfMass, u = b.run.water.sampleAt(c.x, c.y, c.z, wet), v = [board.velocity.x - u.flowX, board.velocity.y - u.flowY, board.velocity.z - u.flowZ], V = Math.hypot(...v); if (foot && Math.abs(n * STEP - foot.t) < 0.006) through[0] = V; if (Math.abs(n * STEP - out.t) < 0.006) through[1] = V;
      // Up the wall: across the crest, in the water's own surface.
      const a = Math.hypot(u.normalY, u.normalZ) || 1; if (n * STEP > out.t && b.run.highOf(c.x, c.y) > 0.5) down = Math.max(down, -(v[1] * (Math.abs(u.normalZ) / a) - v[2] * ((Math.sign(u.normalZ) * u.normalY) / a)));
    }
    console.log(`| ${w.height.toFixed(2)} | ${w.through.toFixed(2)} | ${Math.sqrt(w.through ** 2 + 2 * 9.81 * w.height).toFixed(1)} | ${o.start.speed.toFixed(1)} | ${through[0].toFixed(1)} | ${through[1].toFixed(1)} | ${down.toFixed(1)} | ${out.nose} at ${out.high} | ${out.skid} | ${out.lowest} | ${out.levelAfter} | ${out.up} | ${r(100 * share.reduce((x, y) => x + y, 0) / 5, 0)} % | ${share.map((x) => r(100 * x, 0)).join(' / ')} |`);
  }
}
