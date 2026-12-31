/** Many duck-dives on still water: how many keep the board and lie on it again? node dives.mjs [new|old options]; one line a dive as JSON, then the sum. */
import { Vector3 } from 'three';
import { PlaneWater } from '../src/physics/PlaneWater';
import { RideSession } from '../src/physics/RideSession';
import { writeFileSync } from 'node:fs';
type Any = any;
const STEP = 1 / 60, idle = { paddle: false, popUp: false, steer: 0 }, out: Any[] = [], AFTER = 8;
for (const paddle of [0, 1, 2, 4]) for (let n = 5; n <= 30; n += 1) {
  const hold = n / 10, water = new PlaneWater({ depth: 5 }), session = new RideSession({}) as Any; session.reset(new Vector3(), 0, water);
  for (let i = 0; i < 120; i += 1) session.step(STEP, water, idle); for (let i = 0; i < paddle / STEP; i += 1) session.step(STEP, water, { ...idle, paddle: true });
  let back = Number.NaN, lost = Number.NaN, spin = 0, how = '';
  for (let i = 0; i < (hold + AFTER) / STEP; i += 1) {
    const t = i * STEP; session.step(STEP, water, { ...idle, duckDive: t < hold ? 1 : 0 }); if (session.ducking) spin = Math.max(spin, session.board.angularVelocity.length());
    if (!session.rider.attached && Number.isNaN(lost)) { lost = t; how = `${session.separation ?? session.rider.separation ?? ''}`; }
    if (t > hold && Number.isNaN(back) && session.rider.attached && !session.ducking && !session.rider.climbingOn) back = t - hold;
  }
  out.push({ paddle, hold, back: +back.toFixed(2), lost: +lost.toFixed(2), how, spin: +spin.toFixed(1), end: session.phase });
}
writeFileSync(process.argv[2], JSON.stringify(out));
const kept = out.filter((o) => Number.isNaN(o.lost)), mid = (v: number[]) => v.sort((a, b) => a - b)[Math.floor(v.length / 2)];
console.log(`${out.length} dives: ${kept.length} keep the board to the end; ${out.filter((o) => !Number.isNaN(o.back)).length} lie on it again (half within ${mid(out.filter((o) => !Number.isNaN(o.back)).map((o) => o.back))} s); lost after lying again ${out.filter((o) => !Number.isNaN(o.lost) && o.lost - o.hold > o.back).length}; board's spin in the dive, half ${mid(out.map((o) => o.spin))}, most ${Math.max(...out.map((o) => o.spin))} rad/s`);
