import { Quaternion, Vector3 } from 'three';
import { afterEach, describe, expect, it } from 'vitest';
import { AttachedRider } from '../../physics/AttachedRider';
import { BoardBody } from '../../physics/BoardBody';
import { PlaneWater } from '../../physics/PlaneWater';
import { BONES } from './humanoidBones';
import { PosedBody } from './posedBody';
import { RiderMotion } from './riderMotion';
import { NO_STROKE, NO_WHITE, createRiderVisualState } from './riderVisualState';
import { RIG_SWITCHES } from './stanceBlend';
import { createTestHumanoid } from './testHumanoid';

// `?bodyMoves=clips` on a surfer lying still, or meeting white water, on flat water: the drawn body in the board's frame.
const STEP = 1 / 60;
const SIDES = ['left', 'right'] as const;
type White = { time: number; from: number };
interface Options { seconds: number; speed?: number; paddle?: (t: number) => boolean; white?: (t: number) => White; known?: boolean }

function lie(body: 'clips' | undefined, { seconds, speed = 1.5, paddle = () => false, white = () => NO_WHITE, known = true }: Options) {
  RIG_SWITCHES.bodyMoves = body;
  try {
    const board = new BoardBody();
    // The nose out to sea (−z): the head turns to look about, not at the sea ahead.
    board.place(new Vector3(0, board.shape.centerOfMass.y, 0), new Quaternion(), new Vector3(0, 0, speed));
    const rider = new AttachedRider(board.shape, { phase: 'prone', stance: 'regular' });
    board.attach(rider);
    const water = new PlaneWater();
    const { bones } = createTestHumanoid();
    const posed = new PosedBody(bones);
    const state = createRiderVisualState();
    const motion = new RiderMotion();
    const inverse = new Quaternion();
    const at = (name: string) => bones.get(name)!.getWorldPosition(new Vector3()).sub(board.position).applyQuaternion(inverse);
    const frames = [];
    for (let n = 0; n < 60 * seconds; n += 1) {
      const t = (n + 1) * STEP;
      rider.paddle = paddle(t);
      board.step(STEP, water);
      for (let i = 0; i < 7; i += 1) rider.renderPoint(i, board, state.points[i]);
      Object.assign(state, { phase: rider.phase, stroking: rider.paddle ? 1 : 0, clock: t, stance: 'regular' });
      Object.assign(state.stroke, known ? rider.paddleStroke : NO_STROKE);
      Object.assign(state.white, white(t));
      Object.assign(state.held, { stick: known ? 0 : Number.NaN, crouch: 0, compress: 0 });
      state.boardPosition.copy(board.position);
      state.boardQuaternion.copy(board.orientation);
      motion.update(state, t);
      posed.update(state);
      inverse.copy(board.orientation).invert();
      frames.push({
        t, speed: Math.hypot(board.velocity.x, board.velocity.z), hips: at(BONES.hips), neck: at(BONES.neck),
        hand: { left: at(BONES.hand.left), right: at(BONES.hand.right) }, elbow: { left: at(BONES.foreArm.left), right: at(BONES.foreArm.right) },
        knee: { left: at(BONES.leg.left), right: at(BONES.leg.right) }, foot: { left: at(BONES.foot.left), right: at(BONES.foot.right) },
      });
    }
    return frames;
  } finally {
    RIG_SWITCHES.bodyMoves = undefined;
  }
}
type Frame = ReturnType<typeof lie>[number];
const at = (frames: Frame[], t: number) => frames.reduce((best, f) => (Math.abs(f.t - t) < Math.abs(best.t - t) ? f : best));
const places = (f: Frame) => [f.hips, f.neck, ...SIDES.flatMap((side) => [f.hand[side], f.elbow[side], f.knee[side], f.foot[side]])];
const largestStep = (frames: Frame[]) => Math.max(...frames.slice(1).map((f, i) => Math.max(...places(f).map((p, n) => p.distanceTo(places(frames[i])[n])))));

afterEach(() => expect(RIG_SWITCHES.bodyMoves).toBeUndefined());

describe('`?bodyMoves=clips`: lying still', () => {
  it('the hands rest on the rails ahead of the elbows, a little apart, and stay there', () => {
    const frames = lie('clips', { seconds: 1.9 });
    const rest = at(frames, 1);
    for (const side of SIDES) {
      const [hand, elbow] = [rest.hand[side], rest.elbow[side]];
      expect(Math.abs(hand.x), side).toBeGreaterThan(0.1);
      expect(Math.abs(hand.x), side).toBeLessThan(0.3);
      expect(hand.z - elbow.z, side).toBeGreaterThan(0.1);
      for (const f of frames.filter((g) => g.t > 1)) expect(f.hand[side].distanceTo(hand), `${side} ${f.t}`).toBeLessThan(0.02);
    }
    expect(Math.abs(rest.hand.left.z - rest.hand.right.z)).toBeGreaterThan(0.01);
  });
  it('sitting up on a stopped board is as before', () => {
    const [on, off] = (['clips', undefined] as const).map((body) => lie(body, { seconds: 6, speed: 0 }));
    const [a, b] = [on[on.length - 1], off[off.length - 1]];
    expect(b.neck.y - b.hips.y).toBeGreaterThan(0.3);
    places(a).forEach((p, i) => expect(p.distanceTo(places(b)[i]), `${i}`).toBeLessThan(0.005));
  });
  it('a surfer whose buttons and stroke aren\'t known (another player\'s) lies as before', () => {
    const [on, off] = (['clips', undefined] as const).map((body) => lie(body, { seconds: 2, known: false }));
    on.forEach((f, i) => places(f).forEach((p, n) => expect(p.distanceTo(places(off[i])[n]), `${f.t}`).toBeLessThan(1e-9)));
  });
});

describe('`?bodyMoves=clips`: white water while paddling', () => {
  const hit = 5;
  const over = 0.6;
  // It comes at the board from 1 s off, is on it for `over`, and is gone.
  const white = (from: number) => (t: number): White => (t < hit - 1 || t > hit + over ? NO_WHITE : { time: Math.max(0, hit - t), from });
  const run = (from: number) => lie('clips', { seconds: 8, paddle: () => true, white: white(from) });
  const calm = lie('clips', { seconds: 8, paddle: () => true });
  const ahead = run(1);
  const behind = run(-1);

  it('until 0.3 s before it hits, the stroke is as it was', () => {
    for (const f of ahead.filter((g) => g.t < hit - 0.32)) places(f).forEach((p, n) => expect(p.distanceTo(places(at(calm, f.t))[n]), `${f.t}`).toBeLessThan(1e-9));
  });
  it('when it hits the hands are on the rails, the chest is up and the hips are down', () => {
    const f = at(ahead, hit + 0.1);
    const usual = Math.max(...calm.filter((g) => g.t > 3).map((g) => g.neck.y));
    for (const side of SIDES) {
      expect(Math.abs(f.hand[side].x), side).toBeLessThan(0.32);
      expect(f.hand[side].y, side).toBeGreaterThan(0);
    }
    expect(f.neck.y - usual).toBeGreaterThan(0.06);
    expect(Math.abs(f.hips.y - at(calm, hit + 0.1).hips.y)).toBeLessThan(0.02);
  });
  it('from behind the chest comes up less', () => {
    const lift = (frames: Frame[]) => at(frames, hit + 0.1).neck.y - at(calm, hit + 0.1).neck.y;
    expect(lift(behind)).toBeGreaterThan(0.01);
    expect(lift(behind)).toBeLessThan(lift(ahead) * 0.7);
  });
  it('when it has passed the stroke goes on where the ride has it', () => {
    for (const frames of [ahead, behind]) for (const t of [7.2, 7.6, 7.9]) {
      const [f, g] = [at(frames, t), at(calm, t)];
      for (const side of SIDES) expect(f.hand[side].distanceTo(g.hand[side]), `${t} ${side}`).toBeLessThan(0.03);
    }
  });
  it('nothing jumps', () => {
    const usual = largestStep(calm.filter((f) => f.t > 1));
    for (const frames of [ahead, behind]) expect(largestStep(frames.filter((f) => f.t > 1))).toBeLessThan(usual + 0.04);
  });
});
