import { Quaternion, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { AttachedRider } from './AttachedRider';
import { BoardBody } from './BoardBody';
import { PlaneWater } from './PlaneWater';

const STEP = 1 / 60;
const LEFT_HAND = 3;
const RIGHT_HAND = 4;

function lying(input: Partial<Pick<AttachedRider, 'paddle' | 'paddleSprint' | 'steer'>>, seconds: number, each: (rider: AttachedRider, board: BoardBody) => void = () => {}) {
  const board = new BoardBody();
  board.place(new Vector3(0, board.shape.centerOfMass.y, 0), new Quaternion(), new Vector3());
  const rider = new AttachedRider(board.shape, { phase: 'prone' });
  board.attach(rider);
  const water = new PlaneWater();
  for (let n = 0; n < seconds * 60; n += 1) {
    Object.assign(rider, input);
    board.step(STEP, water);
    each(rider, board);
  }
  return { rider, board };
}

describe('the paddler\'s arms (`AttachedRider.paddleStroke`)', () => {
  it('the hand goes back along the board all through its arm\'s pull', () => {
    const hand = new Vector3();
    const was = [Number.NaN, Number.NaN];
    let pulled = 0;
    lying({ paddle: true }, 5, (rider, board) => {
      const { strokes, left, right, pull, leftEffort, rightEffort } = rider.paddleStroke;
      expect(strokes).toBe(true);
      expect(leftEffort).toBeGreaterThan(0);
      expect(rightEffort).toBeGreaterThan(0);
      expect((right - left + 1) % 1).toBeCloseTo(0.5, 9);
      [[LEFT_HAND, left], [RIGHT_HAND, right]].forEach(([index, phase], i) => {
        const along = rider.renderPoint(index, board, hand).sub(board.position).applyQuaternion(board.orientation.clone().invert()).z;
        if (phase > 0.05 && phase < pull - 0.05) {
          expect(along).toBeLessThan(was[i] + 1e-9);
          pulled += 1;
        }
        was[i] = along;
      });
    });
    expect(pulled).toBeGreaterThan(50);
  });
  it('the cycle\'s length is the arms\' own, shorter in a sprint, which pulls for more of it', () => {
    const round = (input: Parameters<typeof lying>[0]) => {
      const starts: number[] = [];
      let n = 0;
      let before = 0;
      const { rider } = lying(input, 8, ({ paddleStroke: { left } }) => {
        n += 1;
        if (left < before) starts.push(n * STEP);
        before = left;
      });
      const seconds = starts.at(-1)! - starts.at(-2)!;
      expect(Math.abs(seconds - rider.paddleStroke.cycle)).toBeLessThan(1.01 * STEP);
      return rider.paddleStroke;
    };
    const cruise = round({ paddle: true });
    const sprint = round({ paddle: true, paddleSprint: true });
    expect(sprint.cycle).toBeLessThan(cruise.cycle);
    expect(sprint.pull).toBeGreaterThan(cruise.pull);
  });
  it('turning without paddling, one arm pulls and the other rests; lying still, neither', () => {
    // + steer turns toward the left, by the right arm.
    const { rightEffort, leftEffort, strokes } = lying({ steer: 1 }, 1).rider.paddleStroke;
    expect([strokes, leftEffort]).toEqual([true, 0]);
    expect(rightEffort).toBeGreaterThan(0.5);
    expect(lying({}, 1).rider.paddleStroke).toMatchObject({ strokes: false, leftEffort: 0, rightEffort: 0 });
  });
  it('reading it changes nothing', () => {
    const read = lying({ paddle: true, steer: 0.3 }, 6, (rider) => void rider.paddleStroke).board;
    const unread = lying({ paddle: true, steer: 0.3 }, 6).board;
    expect(read.position.toArray()).toEqual(unread.position.toArray());
    expect(read.orientation.toArray()).toEqual(unread.orientation.toArray());
  });
});
