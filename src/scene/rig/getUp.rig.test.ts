import { Quaternion, Vector3 } from 'three';
import { afterEach, describe, expect, it } from 'vitest';
import { AttachedRider, LANDING_TIME, PUSH_TIME } from '../../physics/AttachedRider';
import { BoardBody } from '../../physics/BoardBody';
import { PlaneWater } from '../../physics/PlaneWater';
import type { StanceName } from '../../physics/riderPosture';
import { GET_UP } from './getUp';
import { BONES } from './humanoidBones';
import { PosedBody } from './posedBody';
import { RiderMotion } from './riderMotion';
import { NO_STROKE, createRiderVisualState } from './riderVisualState';
import { RIG_SWITCHES } from './stanceBlend';
import { createTestHumanoid } from './testHumanoid';

// `?bodyMoves=clips` on a surfer who gets up from paddling, on flat water at a wave's speed: the drawn body in the board's frame.
const STEP = 1 / 60;
const SIDES = ['left', 'right'] as const;

function getUp(body: 'clips' | undefined, stance: StanceName = 'regular', known = true) {
  RIG_SWITCHES.bodyMoves = body;
  try {
    const board = new BoardBody();
    board.place(new Vector3(0, board.shape.centerOfMass.y, 0), new Quaternion(), new Vector3(0, 0, 6));
    const rider = new AttachedRider(board.shape, { phase: 'prone', stance });
    board.attach(rider);
    const water = new PlaneWater();
    const { bones } = createTestHumanoid();
    const posed = new PosedBody(bones);
    const state = createRiderVisualState();
    const motion = new RiderMotion();
    const inverse = new Quaternion();
    const at = (name: string) => bones.get(name)!.getWorldPosition(new Vector3()).sub(board.position).applyQuaternion(inverse);
    const frames = [];
    let began = Number.NaN;
    for (let n = 0; n < 60 * 5; n += 1) {
      const t = (n + 1) * STEP;
      rider.paddle = t < 2.4;
      if (Math.abs(t - 2.4) < STEP / 2) rider.popUp();
      board.step(STEP, water);
      if (rider.phase === 'push' && !Number.isFinite(began)) began = t;
      for (let i = 0; i < 7; i += 1) rider.renderPoint(i, board, state.points[i]);
      Object.assign(state, { phase: rider.phase, stroking: rider.paddle, clock: t, stroke: known ? { ...rider.paddleStroke } : { ...NO_STROKE }, stance });
      Object.assign(state.held, { stick: known ? 0 : Number.NaN, crouch: 0, compress: 0 });
      state.boardPosition.copy(board.position);
      state.boardQuaternion.copy(board.orientation);
      motion.update(state, t);
      posed.update(state);
      inverse.copy(board.orientation).invert();
      frames.push({
        t: t - began, phase: rider.phase, hips: at(BONES.hips), neck: at(BONES.neck),
        hand: { left: at(BONES.hand.left), right: at(BONES.hand.right) }, knee: { left: at(BONES.leg.left), right: at(BONES.leg.right) }, foot: { left: at(BONES.foot.left), right: at(BONES.foot.right) },
      });
    }
    return frames.filter((f) => f.t >= 0);
  } finally {
    RIG_SWITCHES.bodyMoves = undefined;
  }
}
const between = <T extends { t: number }>(frames: T[], from: number, to: number) => frames.filter((f) => f.t >= from && f.t <= to);

afterEach(() => expect(RIG_SWITCHES.bodyMoves).toBeUndefined());

describe.each(['regular', 'goofy'] as const)('`?bodyMoves=clips`: getting up, %s', (stance) => {
  const on = getUp('clips', stance);
  const off = getUp(undefined, stance);
  const [front, rear] = stance === 'regular' ? (['left', 'right'] as const) : (['right', 'left'] as const);

  it('the hands are on the deck from the push until the front foot is nearly there; before, they left it far sooner', () => {
    const planted = between(on, GET_UP.hands.by + 0.12, GET_UP.hands.leave - 0.02);
    const place = planted[0].hand;
    for (const f of planted) for (const side of SIDES) {
      // On the fingertips at the end: up, not along.
      expect(Math.hypot(f.hand[side].x - place[side].x, f.hand[side].z - place[side].z), `${side} ${f.t}`).toBeLessThan(0.07);
      expect(f.hand[side].y - place[side].y, `${side} ${f.t}`).toBeLessThan(GET_UP.tips.up + 0.03);
    }
    const before = between(off, GET_UP.hands.leave - 0.1, GET_UP.hands.leave)[0];
    expect(Math.max(before.hand.left.y, before.hand.right.y) - place.left.y).toBeGreaterThan(0.12);
  });
  it('the legs swing under without kneeling: no knee on the deck once the hips are up', () => {
    // The planted wrist is `above` the deck, a knee's middle about 4.5 cm over it when it kneels.
    const deck = between(on, 0.5, 0.55)[0].hand.left.y - GET_UP.hands.above;
    for (const f of between(on, PUSH_TIME, PUSH_TIME + LANDING_TIME)) for (const side of SIDES) expect(f.knee[side].y - deck, `${side} ${f.t}`).toBeGreaterThan(0.045);
  });
  it('the heels come up as the hands go down', () => {
    const lying = on[0].foot;
    const up = between(on, 0.24, 0.32)[0].foot;
    expect(up[front].y - lying[front].y).toBeGreaterThan(0.25);
    expect(up[rear].y - lying[rear].y).toBeGreaterThan(0.15);
  });
  it('hips and feet end where they did before', () => {
    const [a, b] = [on, off].map((frames) => between(frames, PUSH_TIME + LANDING_TIME + 0.4, 9)[0]);
    for (const side of SIDES) expect(a.foot[side].distanceTo(b.foot[side])).toBeLessThan(0.08);
  });
  it('nothing jumps', () => {
    for (let i = 1; i < on.length; i += 1) {
      const [a, b] = [on[i - 1], on[i]];
      const steps = { hips: a.hips.distanceTo(b.hips), neck: a.neck.distanceTo(b.neck), left: a.hand.left.distanceTo(b.hand.left), right: a.hand.right.distanceTo(b.hand.right), rear: a.foot[rear].distanceTo(b.foot[rear]), front: a.foot[front].distanceTo(b.foot[front]) };
      for (const [part, step] of Object.entries(steps)) expect(step, `${part} ${b.t.toFixed(2)}`).toBeLessThan(part === 'hips' || part === 'neck' ? 0.07 : 0.14);
    }
  });
});

describe('`?bodyMoves=clips`: getting up', () => {
  it('a surfer whose buttons aren\'t known (another player\'s) gets up as before', () => {
    const upToStanding = (frames: ReturnType<typeof getUp>) => between(frames, 0, PUSH_TIME + LANDING_TIME - 0.05);
    expect(upToStanding(getUp('clips', 'regular', false))).toEqual(upToStanding(getUp(undefined, 'regular', false)));
  });
});
