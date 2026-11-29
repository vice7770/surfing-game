import { Quaternion, Vector3 } from 'three';
import { expect, it } from 'vitest';
import { AttachedRider } from './AttachedRider';
import { BoardBody } from './BoardBody';
import { PlaneWater } from './PlaneWater';

/**
 * Step 3.6z, Part B's timing on one flat-water ride a stance and side (README Part B): his address's rider with
 * `flows: 'three'`, standing at 8.5 m/s on `PlaneWater`, settled 0.3 s, the stance from 0.2 s and the full stick from
 * 1.0 s for 1.0 s. Times are s after the stick. The board's roll is its deck's tilt across from the world's vertical.
 * Printed for the README; it asserts only the order the sources give: the arm and the head before the board rolls.
 */
it('the reactions lead the board on a flat-water turn', () => {
  for (const stance of ['compress', 'crouch'] as const) for (const side of [1, -1]) {
    const board = new BoardBody();
    board.place(new Vector3(0, board.shape.centerOfMass.y, 0), new Quaternion(), new Vector3(0, 0, 8.5));
    const rider = new AttachedRider(board.shape, { phase: 'standing', rider: 'new', feltFrame: 'deck', riderBody: 'two', stanceReach: 'keep', deepen: 'on', plantFloor: '6', flows: 'three' });
    board.attach(rider);
    const water = new PlaneWater();
    for (let i = 0; i < 18; i += 1) board.step(1 / 60, water);
    const nose = (): Vector3 => new Vector3(0, 0, 1).applyQuaternion(board.orientation);
    const h0 = Math.atan2(nose().x, nose().z);
    const first: Record<string, number> = {};
    const mark = (k: string, c: boolean, t: number): void => { if (c && first[k] === undefined) first[k] = +(t - 1).toFixed(3); };
    let lastRes = 1;
    let lastT = 0;
    for (let n = 0; n < 200 && rider.attached; n += 1) {
      const t = n / 60;
      Object.assign(rider, { steer: t >= 1.0 && t < 2.0 ? side : 0, [stance]: t >= 0.2 ? 1 : 0 });
      board.step(1 / 60, water);
      const up = new Vector3(0, 1, 0).applyQuaternion(board.orientation);
      const side3 = new Vector3(0, 1, 0).cross(nose()).normalize();
      const roll = (Math.asin(Math.max(-1, Math.min(1, -up.dot(side3)))) * 180) / Math.PI;
      const hd = ((Math.atan2(nose().x, nose().z) - h0) * 180) / Math.PI;
      const r = rider.reactions;
      if (t >= 1) {
        mark('look 0.25', Math.abs(r.look) >= 0.25, t);
        mark('arm reach 0.5', Math.abs(r.carriage.reach) >= 0.5, t);
        mark('arm over 0.5', r.carriage.over >= 0.5, t);
        mark('hand at water 0.5', r.touch >= 0.5, t);
        mark('roll 5', Math.abs(roll) >= 5, t);
        mark('roll 10', Math.abs(roll) >= 10, t);
        mark('heading 5', Math.abs(hd) >= 5, t);
      }
      if (rider.attached) { lastRes = rider.balanceReserve; lastT = t; }
    }
    console.log(stance, side, JSON.stringify(first), 'off at', lastT.toFixed(3), 'by', rider.fallTest, rider.separation, 'reserve then', lastRes.toFixed(3));
    expect(first['arm reach 0.5']).toBeLessThan(first['roll 5']);
    expect(first['look 0.25']).toBeLessThan(first['roll 5']);
  }
});
