import { Quaternion, Vector3 } from 'three';
import { afterEach, describe, expect, it } from 'vitest';
import { AttachedRider } from '../../physics/AttachedRider';
import { BoardBody } from '../../physics/BoardBody';
import { PlaneWater } from '../../physics/PlaneWater';
import { BONES } from './humanoidBones';
import { PosedBody } from './posedBody';
import { RiderMotion } from './riderMotion';
import { createRiderVisualState } from './riderVisualState';
import { RIG_SWITCHES } from './stanceBlend';
import { createTestHumanoid } from './testHumanoid';

// `?bodyMoves=clips` on a surfer who lies and paddles, on flat water: the drawn body beside the ride's own stroke.
const STEP = 1 / 60;
const DEG = 180 / Math.PI;
const HAND = { left: 3, right: 4 } as const;

function paddle(body: 'clips' | undefined, input: (t: number) => { paddle?: boolean; paddleSprint?: boolean }, seconds: number, known = true) {
  RIG_SWITCHES.bodyMoves = body;
  try {
    const board = new BoardBody();
    board.place(new Vector3(0, board.shape.centerOfMass.y, 0), new Quaternion(), new Vector3());
    const rider = new AttachedRider(board.shape, { phase: 'prone' });
    board.attach(rider);
    const water = new PlaneWater();
    const { bones } = createTestHumanoid();
    const posed = new PosedBody(bones);
    const state = createRiderVisualState();
    const motion = new RiderMotion();
    const at = (name: string) => bones.get(name)!.getWorldPosition(new Vector3());
    const unknown = { ...state.stroke };
    const turned = { left: new Quaternion(), right: new Quaternion() };
    const frames = [];
    for (let n = 0; n < Math.round(seconds / STEP); n += 1) {
      const t = n * STEP;
      Object.assign(rider, { paddle: false, paddleSprint: false }, input(t));
      board.step(STEP, water);
      for (let i = 0; i < 7; i += 1) rider.renderPoint(i, board, state.points[i]);
      Object.assign(state, { phase: rider.phase, stroking: rider.paddle, clock: t + STEP, stroke: known ? { ...rider.paddleStroke } : unknown });
      state.boardPosition.copy(board.position);
      state.boardQuaternion.copy(board.orientation);
      motion.update(state, t + STEP);
      posed.update(state);
      const up = new Vector3(0, 1, 0).applyQuaternion(board.orientation);
      const nose = new Vector3(0, 0, 1).applyQuaternion(board.orientation);
      const left = up.clone().cross(nose);
      const shoulders = at(BONES.arm.left).sub(at(BONES.arm.right)).normalize();
      const face = new Vector3(1, 0, 0).applyQuaternion(bones.get(BONES.head)!.getWorldQuaternion(new Quaternion()));
      const side = (s: 'left' | 'right') => {
        const hand = at(BONES.hand[s]);
        const q = bones.get(BONES.hand[s])!.getWorldQuaternion(new Quaternion());
        const turn = n ? q.angleTo(turned[s]) * DEG : 0;
        turned[s].copy(q);
        const off = hand.clone().sub(at(BONES.arm[s]));
        return { off: hand.distanceTo(state.points[HAND[s]]), out: off.dot(left) * (s === 'left' ? 1 : -1), up: off.dot(up), high: hand.y, turn };
      };
      frames.push({ t, roll: -Math.asin(shoulders.dot(up)) * DEG, headRoll: Math.asin(face.y) * DEG, stroke: { ...rider.paddleStroke }, left: side('left'), right: side('right') });
    }
    return frames;
  } finally {
    RIG_SWITCHES.bodyMoves = undefined;
  }
}
const most = (xs: number[]) => Math.max(...xs);
const least = (xs: number[]) => Math.min(...xs);

afterEach(() => expect(RIG_SWITCHES.bodyMoves).toBeUndefined());

describe('`?bodyMoves=clips`: the drawn paddler', () => {
  const on = paddle('clips', () => ({ paddle: true }), 8).filter((f) => f.t > 3);
  const off = paddle(undefined, () => ({ paddle: true }), 8).filter((f) => f.t > 3);

  it('the shoulders roll both ways against the board; before, they lay square on it', () => {
    expect(most(on.map((f) => f.roll))).toBeGreaterThan(6);
    expect(least(on.map((f) => f.roll))).toBeLessThan(-6);
    expect(most(on.map((f) => Math.abs(f.roll)))).toBeLessThan(18);
    expect(most(off.map((f) => Math.abs(f.roll)))).toBeLessThan(2);
  });
  it('the head stays level while the board and the shoulders roll under it', () => {
    expect(most(on.map((f) => Math.abs(f.headRoll)))).toBeLessThan(1.5);
    expect(most(off.map((f) => Math.abs(f.headRoll)))).toBeGreaterThan(3);
  });
  it('a hand in the water is where the ride has it; on its way forward it is wide and over the water', () => {
    const pulling = on.filter((f) => f.stroke.left > 0.1 && f.stroke.left < f.stroke.pull - 0.04);
    expect(pulling.length).toBeGreaterThan(30);
    const ride = off.filter((f) => f.stroke.left > 0.1 && f.stroke.left < f.stroke.pull - 0.04);
    expect(most(pulling.map((f) => f.left.off))).toBeLessThan(most(ride.map((f) => f.left.off)) + 0.06);
    const forward = on.filter((f) => f.stroke.left > 0.6 && f.stroke.left < 0.75);
    expect(least(forward.map((f) => f.left.out))).toBeGreaterThan(0.3);
    expect(least(forward.map((f) => f.left.high))).toBeGreaterThan(0);
  });
  it('no hand jumps round between two pictures, from the first stroke to the last', () => {
    const all = paddle('clips', (t) => ({ paddle: t > 1 && t < 8, paddleSprint: t > 4 && t < 8 }), 10);
    expect(most(all.map((f) => Math.max(f.left.turn, f.right.turn)))).toBeLessThan(25);
  });
  it('a surfer whose stroke isn\'t known (another player\'s) is drawn as before', () => {
    const others = paddle('clips', () => ({ paddle: true }), 3, false);
    const before = paddle(undefined, () => ({ paddle: true }), 3, false);
    expect(others).toEqual(before);
  });
});
