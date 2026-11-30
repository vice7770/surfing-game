/**
 * 3.8a's flat-water probe: his address standing on flat water at a speed, the stance from 0.2 s and the full stick from
 * 1.0 s for 1.0 s (the bench's drive), with and without a rider option or a diagnostic knob. Prints the time each ride
 * comes off (or that it lasts 4 s) and the board's yaw-rate swing over the steer. Read-only.
 *   KNOBS='twistDamp=4' LEG=chain SPEEDS=6,8.5,10 node flat.mjs
 */
import '../../../../scripts/stability-location';
import { Quaternion, Vector3 } from 'three';
import { AttachedRider, type AttachedRiderOptions } from '../../../../src/physics/AttachedRider';
import { BoardBody } from '../../../../src/physics/BoardBody';
import { PlaneWater } from '../../../../src/physics/PlaneWater';
import { WOBBLE } from '../../../../src/physics/wobbleKnobs';

for (const pair of (process.env.KNOBS ?? '').split(',').filter(Boolean)) {
  const [k, v] = pair.split('=');
  if (!(k in WOBBLE)) throw new Error(`unknown knob ${k}`);
  (WOBBLE as Record<string, number>)[k] = Number(v);
}
const STEP = 1 / 60;
const HIS: AttachedRiderOptions = { rider: 'new', feltFrame: 'deck', riderBody: 'two', stanceReach: 'keep', deepen: 'on', plantFloor: '6' };
const extra: Partial<AttachedRiderOptions> = process.env.LEG ? { legTwist: process.env.LEG as 'chain' } : {};
for (const speed of (process.env.SPEEDS ?? '6,8.5,10').split(',').map(Number)) {
  for (const stance of ['none', 'compress', 'crouch'] as const) {
    for (const side of [1, -1]) {
      const board = new BoardBody();
      board.place(new Vector3(0, board.shape.centerOfMass.y, 0), new Quaternion(), new Vector3(0, 0, speed));
      const rider = new AttachedRider(board.shape, { phase: 'standing', ...HIS, ...extra });
      board.attach(rider);
      const water = new PlaneWater();
      for (let i = 0; i < 18; i += 1) board.step(STEP, water);
      let off = Number.NaN;
      const yaw: number[] = [];
      let hdg0 = 0;
      let hdg = 0;
      for (let n = 0; n < 240; n += 1) {
        const t = n * STEP;
        Object.assign(rider, { steer: t >= 1.0 && t < 2.0 ? side : 0, ...(stance === 'none' ? {} : { [stance]: t >= 0.2 ? 1 : 0 }) });
        board.step(STEP, water);
        const f = new Vector3(0, 0, 1).applyQuaternion(board.orientation);
        const h = (Math.atan2(f.x, f.z) * 180) / Math.PI;
        if (n === 60) hdg0 = h;
        if (n === 150) hdg = h;
        if (t >= 1.0 && t <= 2.0) yaw.push((board.angularVelocity.y * 180) / Math.PI);
        if (!rider.attached) { off = t; break; }
      }
      const m = yaw.reduce((a, b) => a + b, 0) / Math.max(1, yaw.length);
      const sd = Math.sqrt(yaw.reduce((a, b) => a + (b - m) ** 2, 0) / Math.max(1, yaw.length));
      console.log(JSON.stringify({ speed, stance, side, off: Number.isNaN(off) ? null : Number(off.toFixed(3)), H25: Number.isNaN(off) || off > 2.5 ? Number((side * (((hdg - hdg0 + 540) % 360) - 180)).toFixed(2)) : null, yawSd: Number(sd.toFixed(1)) }));
    }
  }
}
