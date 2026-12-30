/**
 * Dev only: rides whose nose goes past 14 degrees (`LIP.steep`, `TOP_BODY.nose`), with `?topBody=on` and without, one line each: how high the nose stands, Snap held or not, how far the shape and the hips' release come in, the farthest a
 * joint is from today's, and the fastest joint and the fastest place on the board of both: a jump would show as one picture much faster than those beside it. Args: states files; EVERY; SPAN (s round the highest nose, 0.6); LOAD (only with so much of the weight on the feet); ONLY (one joint: knee).
 */
import '../../../../scripts/stability-location';
import { lay, statesOf, type Picture } from './lay';
const every = Number(process.env.EVERY ?? 1), span = Number(process.env.SPAN ?? 0.6);
for (const file of process.argv.slice(2)) {
  const { stand, frames, name } = statesOf(file), t0 = frames[0].t + stand, a = lay(file, { every }), b = lay(file, { every, switches: { topBody: 'on' } });
  const up = a.filter((p) => p.phase === 'standing' && p.t - t0 > 1), top = up.reduce((x, y) => (y.nose > x.nose ? y : x)), near = (p: Picture) => p.phase === 'standing' && Math.abs(p.t - top.t) <= span && p.load >= Number(process.env.LOAD ?? -1);
  const fast = (rows: Picture[]) => { let best: [string, number, number] = ['', 0, 0]; for (const p of rows.filter(near)) for (const [k, v] of Object.entries(p.fast)) if (v > best[1] && k.startsWith(process.env.ONLY ?? '')) best = [k, v, p.t - t0]; return `${best[0]} ${best[1].toFixed(1)} rad/s at ${best[2].toFixed(2)}`; };
  // From one picture to the next, how much a joint's speed changes: a step in the pose is one picture there.
  const jolt = (rows: Picture[]) => { let best: [string, number, number] = ['', 0, 0]; rows.forEach((p, i) => { if (!i || !near(p)) return; for (const [k, v] of Object.entries(p.fast)) { const d = Math.abs(v - (rows[i - 1].fast[k] ?? v)); if (d > best[1]) best = [k, d, p.t - t0]; } }); return `${best[0]} ${best[1].toFixed(1)} at ${best[2].toFixed(2)}`; };
  let far: [string, number, number] = ['', 0, 0];
  a.forEach((p, i) => { if (near(p)) for (const k of Object.keys(p.at)) { const d = Math.hypot(...p.at[k].map((x, j) => x - b[i].at[k][j])) * 100; if (d > far[1]) far = [k, d, p.t - t0]; } });
  const f = frames.find((x: any) => x.t === top.t), snap = frames.filter((x: any) => Math.abs(x.t - top.t) < 0.02).map((x: any) => x.rider[34]);
  console.log(`${name}: nose ${top.nose.toFixed(1)} at ${(top.t - t0).toFixed(2)}, snap ${Number(snap[0] ?? Number.NaN).toFixed(2)}, stick ${f.held[0].toFixed(1)}, load ${f.load.toFixed(2)} | shape today ${Math.max(...a.filter(near).map((p) => p.lip.share)).toFixed(2)} on ${Math.max(...b.filter(near).map((p) => p.lip.share)).toFixed(2)} steep ${Math.max(...b.filter(near).map((p) => p.lip.steep)).toFixed(2)} | apart ${far[0]} ${far[1].toFixed(1)} cm at ${far[2].toFixed(2)} | fastest today ${fast(a)}, on ${fast(b)} | jolt today ${jolt(a)}, on ${jolt(b)}`);
}
