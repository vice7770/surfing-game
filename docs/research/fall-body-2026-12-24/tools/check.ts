/** Does a recorded fall go as it went? Every recording in DIRS: the ride and the whole fall against the recorded places of board and head. */
import { forEachFall } from './falls';
import { STEP } from './common';
const t0 = Date.now();
for (const dir of process.env.DIRS!.split(',')) forEachFall(dir, (f) => {
  let off = f.off, n = 0; const w = f.ride.track, s = f.session, ends = w.length / 6;
  while (f.next([s.board.position, s.surfer.active ? s.surfer.nodes[0].position : s.board.position]) && f.at <= ends) {
    const i = f.at - 1;
    s.step(STEP, f.own, { paddle: false, popUp: false, steer: 0, ...f.ride.inputs[i] }); if (f.strikes) s.strike(f.lip);
    const b = s.board.position; off = Math.max(off, Math.hypot(b.x - w[6 * i], b.y - w[6 * i + 1], b.z - w[6 * i + 2])); n += 1;
  }
  console.log(`${f.name} ${f.style}: fell ${f.ride.fell.toFixed(2)} s (${f.ride.cause}), then ${(n * STEP).toFixed(1)} s, at most ${off.toExponential(2)} m off, ${((Date.now() - t0) / 1000).toFixed(1)} s of work`);
});
