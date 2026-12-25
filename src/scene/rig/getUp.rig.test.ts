import { Quaternion, Vector3 } from 'three';
import { afterEach, describe, expect, it } from 'vitest';
import { AttachedRider, LANDING_TIME, PUSH_TIME } from '../../physics/AttachedRider';
import { BoardBody } from '../../physics/BoardBody';
import { PlaneWater } from '../../physics/PlaneWater';
import type { StanceName } from '../../physics/riderPosture';
import { BOARD_CENTRE, BOARD_LENGTH, deckAt, drawnDeckAt, railHalfWidth } from './boardDeck';
import { GET_UP } from './getUp';
import { BONES } from './humanoidBones';
import { PosedBody } from './posedBody';
import { RiderMotion } from './riderMotion';
import { NO_STROKE, createRiderVisualState, type RiderVisualState } from './riderVisualState';
import { RIG_SWITCHES } from './stanceBlend';
import { createTestHumanoid } from './testHumanoid';

// `?bodyMoves=clips` on a surfer who gets up from paddling, on flat water at a wave's speed: the drawn body in the board's frame.
const SIDES = ['left', 'right'] as const;
/** When the surfer stands, s since the push began. On flat water they tip over half a second later. */
const STOOD = PUSH_TIME + LANDING_TIME;

/** The ride's own steps, 240 a second. */
const FINE = 1 / 240;

/** A surfer gets up: what the drawing is told at each of the ride's steps, in the ride's own time. `known`: as this player's surfer; `speed` m/s; `paddles`: until just before, or lying still. */
function ride(stance: StanceName, { known = true, speed = 6, paddles = true } = {}): { began: number; states: RiderVisualState[] } {
  const board = new BoardBody();
  board.place(new Vector3(0, board.shape.centerOfMass.y, 0), new Quaternion(), new Vector3(0, 0, speed));
  const rider = new AttachedRider(board.shape, { phase: 'prone', stance });
  board.attach(rider);
  const water = new PlaneWater();
  const states: RiderVisualState[] = [];
  let began = Number.NaN;
  for (let n = 1; n <= 240 * 4.6; n += 1) {
    const t = n * FINE;
    rider.paddle = paddles && t < 2.4;
    if (n === 576) rider.popUp();
    board.step(FINE, water);
    if (rider.phase === 'push' && !Number.isFinite(began)) began = t - rider.inPhase;
    const state = createRiderVisualState();
    for (let i = 0; i < 7; i += 1) rider.renderPoint(i, board, state.points[i]);
    Object.assign(state, { phase: rider.phase, stroking: rider.paddle, clock: t, stroke: known ? { ...rider.paddleStroke } : { ...NO_STROKE }, stance, phaseBegan: known ? t - rider.inPhase : Number.NaN });
    Object.assign(state.held, { stick: known ? 0 : Number.NaN, crouch: 0, compress: 0 });
    state.boardPosition.copy(board.position);
    state.boardQuaternion.copy(board.orientation);
    states.push(state);
  }
  return { began, states };
}

/** `state` into the one the drawing keeps. */
function show(state: RiderVisualState, into: RiderVisualState): void {
  const { points, boardPosition, boardQuaternion, stroke, held } = into;
  points.forEach((point, i) => point.copy(state.points[i]));
  boardPosition.copy(state.boardPosition);
  boardQuaternion.copy(state.boardQuaternion);
  Object.assign(stroke, state.stroke);
  Object.assign(held, state.held);
  Object.assign(into, { phase: state.phase, stroking: state.stroking, clock: state.clock, stance: state.stance, phaseBegan: state.phaseBegan });
}

/** The ride drawn, a picture after each of `steps` of the ride's steps in turn (a part of one: that much later, nothing new seen): the body in the board's frame. */
function draw({ began, states }: ReturnType<typeof ride>, body: 'clips' | undefined, steps: (t: number) => number) {
  RIG_SWITCHES.bodyMoves = body;
  try {
    const { bones } = createTestHumanoid();
    const posed = new PosedBody(bones);
    const state = createRiderVisualState();
    const motion = new RiderMotion();
    const inverse = new Quaternion();
    const at = (name: string) => bones.get(name)!.getWorldPosition(new Vector3()).sub(state.boardPosition).applyQuaternion(inverse);
    // The ball of the foot and the tips of the toes, the skin round them a round ball that lies on the deck when the foot stands flat: the lower one's height over the deck.
    const stands = { ball: bones.get(BONES.toe.left)!.getWorldPosition(new Vector3()), run: 0 };
    stands.run = Math.hypot(...bones.get(BONES.foot.left)!.getWorldPosition(new Vector3()).sub(stands.ball).setY(0).toArray());
    const lies = { left: bones.get(BONES.toe.left)!.getWorldQuaternion(new Quaternion()).invert(), right: bones.get(BONES.toe.right)!.getWorldQuaternion(new Quaternion()).invert() };
    const overDeck = (side: (typeof SIDES)[number]) => {
      const turned = bones.get(BONES.toe[side])!.getWorldQuaternion(new Quaternion()).multiply(lies[side]).premultiply(inverse);
      const ball = at(BONES.toe[side]);
      const tips = new Vector3(0, 0.013 - stands.ball.y, 0.27 * stands.run).applyQuaternion(turned).add(ball);
      return Math.min(...([[ball, stands.ball.y], [tips, 0.013]] as const).map(([place, round]) => {
        const [x, y, z] = place.clone().add(BOARD_CENTRE).toArray();
        return Math.abs(x) < railHalfWidth(z) && Math.abs(z) < BOARD_LENGTH / 2 ? y - round - deckAt(z) : 1;
      }));
    };
    const frames = [];
    for (let n = 3; n < states.length;) {
      show(states[Math.floor(n)], state);
      state.clock += (n % 1) * FINE;
      motion.update(state, state.clock);
      posed.update(state);
      inverse.copy(state.boardQuaternion).invert();
      frames.push({
        t: state.clock - began, step: n, phase: state.phase, hips: at(BONES.hips), neck: at(BONES.neck), head: at(BONES.head),
        shoulder: { left: at(BONES.arm.left), right: at(BONES.arm.right) },
        hand: { left: at(BONES.hand.left), right: at(BONES.hand.right) }, knee: { left: at(BONES.leg.left), right: at(BONES.leg.right) }, foot: { left: at(BONES.foot.left), right: at(BONES.foot.right) },
        toes: { left: overDeck('left'), right: overDeck('right') },
      });
      n += steps(state.clock - began);
    }
    return frames.filter((f) => f.t >= 0);
  } finally {
    RIG_SWITCHES.bodyMoves = undefined;
  }
}
const SIXTY = () => 4;
const RIDES = { regular: ride('regular'), goofy: ride('goofy') };
const between = <T extends { t: number }>(frames: T[], from: number, to: number) => frames.filter((f) => f.t >= from && f.t <= to);

afterEach(() => expect(RIG_SWITCHES.bodyMoves).toBeUndefined());

describe.each(['regular', 'goofy'] as const)('`?bodyMoves=clips`: getting up, %s', (stance) => {
  const on = draw(RIDES[stance], 'clips', SIXTY);
  const off = draw(RIDES[stance], undefined, SIXTY);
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
  it('from the last stroke or from lying still, each whole hand is on the deck, none of it over the rail, and gets there without a hop', () => {
    for (const [how, frames] of [['paddling', on], ['still', draw(ride(stance, { speed: 1.5, paddles: false }), 'clips', SIXTY)]] as const) {
      for (const f of between(frames, GET_UP.hands.by + 0.12, GET_UP.hands.leave - 0.02)) for (const side of SIDES) {
        // The little finger's outer side is 5 cm further out than the wrist.
        const inside = railHalfWidth(f.hand[side].z + BOARD_CENTRE.z) - Math.abs(f.hand[side].x);
        expect(inside, `${how} ${side} ${f.t}`).toBeGreaterThan(0.055);
        expect(inside, `${how} ${side} ${f.t}`).toBeLessThan(0.08);
        expect(Math.sign(f.hand[side].x), `${how} ${side} ${f.t}`).toBe(side === 'left' ? 1 : -1);
      }
      const down = between(frames, 0, GET_UP.hands.leave);
      for (let i = 1; i < down.length; i += 1) for (const side of SIDES) expect(down[i].hand[side].distanceTo(down[i - 1].hand[side]), `${how} ${side} ${down[i].t}`).toBeLessThan(0.14);
    }
  });
  it('the knees stay inside the arms while the hands are down', () => {
    for (const f of between(on, PUSH_TIME + 0.05, GET_UP.hands.leave)) for (const side of SIDES) {
      // The arm on the knee's own side, at the knee's height: a leg and an arm are 5 and 4 cm thick there.
      const knee = f.knee[side];
      const arm = knee.x > 0 ? 'left' : 'right';
      const share = (knee.y - f.hand[arm].y) / (f.shoulder[arm].y - f.hand[arm].y);
      if (share > 1) continue;
      const at = f.hand[arm].clone().lerp(f.shoulder[arm], Math.max(0, share));
      expect(Math.abs(at.x) - Math.abs(knee.x), `${side} ${f.t}`).toBeGreaterThan(0.02);
    }
  });
  it('the legs swing under without kneeling: no knee on the deck once the hips are up', () => {
    // The planted wrist is `above` the deck, a knee's middle about 4.5 cm over it when it kneels.
    const deck = between(on, 0.5, 0.55)[0].hand.left.y - GET_UP.hands.above;
    for (const f of between(on, PUSH_TIME, PUSH_TIME + LANDING_TIME)) for (const side of SIDES) expect(f.knee[side].y - deck, `${side} ${f.t}`).toBeGreaterThan(0.045);
  });
  it('as the shins come down the knees lie on the deck, not in it: 4.5 cm of knee under the joint', () => {
    for (const f of between(on, GET_UP.hands.by, STOOD)) for (const side of SIDES) {
      const { x, y, z } = f.knee[side].clone().add(BOARD_CENTRE);
      if (Math.abs(z) < BOARD_LENGTH / 2) expect(y - drawnDeckAt(x, z), `${side} ${f.t.toFixed(2)}`).toBeGreaterThan(0.042);
    }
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
  it('the knees come through between the arms, the front one over its own foot, crossing over once at most', () => {
    const side = (x: number) => (Math.abs(x) < 0.01 ? 0 : Math.sign(x));
    let crossed = 0;
    let was = 0;
    for (const f of between(on, PUSH_TIME, STOOD + 0.1)) {
      expect(Math.abs(f.knee[front].x), `out ${f.t}`).toBeLessThan(0.22);
      expect(f.knee[front].y - f.foot[front].y, `over its foot ${f.t}`).toBeGreaterThan(-0.01);
      const now = side(f.knee[front].x);
      if (now && was && now !== was) crossed += 1;
      was = now || was;
    }
    expect(crossed).toBeLessThan(2);
  });
  it('the front foot goes to its place once, and never through the deck', () => {
    // From over the tail on: behind it a foot may hang.
    const swing = between(on, PUSH_TIME + 0.02, STOOD + 0.1).filter((f) => f.foot[front].z > -0.8);
    const stood = swing.at(-1)!.foot[front];
    for (let i = 1; i < swing.length; i += 1) {
      expect(swing[i].foot[front].z - swing[i - 1].foot[front].z, `back ${swing[i].t}`).toBeGreaterThan(-0.004);
      expect(swing[i].foot[front].y - stood.y, `under ${swing[i].t}`).toBeGreaterThan(-0.025);
    }
  });
  it('the toes come over the deck and down onto it, never into it', () => {
    for (const f of between(on, PUSH_TIME, STOOD)) for (const side of SIDES) expect(f.toes[side], `${side} ${f.t.toFixed(2)}`).toBeGreaterThan(-0.006);
  });
  it('folded small over the planted hands, the hips no higher than the shoulders, and still so after they have left', () => {
    for (const f of between(on, PUSH_TIME + GET_UP.feet.rear * LANDING_TIME, GET_UP.hands.leave + 0.15)) {
      const shoulders = (f.shoulder.left.y + f.shoulder.right.y) / 2;
      const hips = f.hips.y;
      expect(hips - shoulders, String(f.t)).toBeLessThan(0.06);
      expect(shoulders - hips, String(f.t)).toBeLessThan(0.45 * Math.sin((30 * Math.PI) / 180));
    }
  });
  it.each([240, 120, 30, 20])('drawn %i times a second it is the same way up as at 60', (rate) => {
    same(draw(RIDES[stance], 'clips', () => 240 / rate));
  });
  it('drawn with uneven pictures too', () => {
    let seed = 7;
    same(draw(RIDES[stance], 'clips', () => {
      seed = (seed * 16807) % 2147483647;
      return 1 + (seed % 9);
    }));
  });
  it.each([0.0072, 12, 24])('and with one picture of %s steps anywhere in it', (one) => {
    for (let from = 0.05; from < 1.25; from += 0.1) {
      let done = false;
      same(draw(RIDES[stance], 'clips', (t) => {
        if (done || t < from) return 4;
        done = true;
        return one;
      }), String(from));
    }
  });
  it('the rear knee comes up in the turn it stands up into, and is not there at once, however late the picture that shows the stand', () => {
    const rear = stance === 'regular' ? 'right' : 'left';
    for (const one of [12, 24, 36]) for (let from = STOOD - one * FINE; from < STOOD; from += 1 / 60) {
      let done = false;
      const late = draw(RIDES[stance], 'clips', (t) => {
        if (done || t < from) return 4;
        done = true;
        return one;
      });
      for (const f of between(late, STOOD, STOOD + 0.4)) {
        const o = on.reduce((a, b) => (Math.abs(b.t - f.t) < Math.abs(a.t - f.t) ? b : a));
        expect(o.knee[rear].distanceTo(f.knee[rear]), `${one} from ${from.toFixed(3)} at ${f.t.toFixed(3)}`).toBeLessThan(0.1);
      }
    }
  });
  /** The feet no further from where the 60-a-second drawing has them at the same moment than 5 cm, 2 cm once stood. */
  function same(frames: ReturnType<typeof draw>, what = ''): void {
    expect(between(frames, 0.3, STOOD + 0.4).length).toBeGreaterThan(20);
    for (const f of frames) {
      if (f.t < 0.3 || f.t > STOOD + 0.4) continue;
      const i = on.findIndex((o) => o.t >= f.t - 1e-6);
      const [a, b] = [on[Math.max(0, i - 1)], on[i]];
      const share = i > 0 ? (f.t - a.t) / (b.t - a.t) : 1;
      for (const side of SIDES) {
        const off = a.foot[side].clone().lerp(b.foot[side], share).distanceTo(f.foot[side]);
        expect(off, `${what} ${side} ${f.t.toFixed(3)}`).toBeLessThan(f.t > STOOD + 0.1 ? 0.02 : 0.05);
      }
    }
  }
  it('nothing jumps', () => {
    for (let i = 1; i < on.length && on[i].t < STOOD + 0.5; i += 1) {
      const [a, b] = [on[i - 1], on[i]];
      const steps = { hips: a.hips.distanceTo(b.hips), neck: a.neck.distanceTo(b.neck), left: a.hand.left.distanceTo(b.hand.left), right: a.hand.right.distanceTo(b.hand.right), rear: a.foot[rear].distanceTo(b.foot[rear]), front: a.foot[front].distanceTo(b.foot[front]) };
      for (const [part, step] of Object.entries(steps)) expect(step, `${part} ${b.t.toFixed(2)}`).toBeLessThan(part === 'hips' || part === 'neck' ? 0.07 : 0.14);
    }
  });
});

describe('`?bodyMoves=clips`: getting up', () => {
  it('a surfer whose buttons aren\'t known (another player\'s) gets up as before', () => {
    const other = ride('regular', { known: false });
    const upToStanding = (body: 'clips' | undefined) => between(draw(other, body, SIXTY), 0, PUSH_TIME + LANDING_TIME - 0.05);
    expect(upToStanding('clips')).toEqual(upToStanding(undefined));
  });
});

// `?fallUp=on`: thrown off while the hands are still on the deck or just leaving it.
describe('thrown off while getting up', () => {
  /** A hand's largest step beyond its own motion between two pictures, m; thrown off `after` s after the stand. */
  const thrown = (on: boolean, after: number) => {
    Object.assign(RIG_SWITCHES, { bodyMoves: 'clips', fallUp: on ? 'on' : undefined });
    try {
      const { began, states } = ride('regular'), { bones } = createTestHumanoid(), posed = new PosedBody(bones), state = createRiderVisualState(), motion = new RiderMotion();
      const at = (name: string) => bones.get(name)!.getWorldPosition(new Vector3()), off = began + STOOD + after, wrists = { left: [] as Vector3[], right: [] as Vector3[] };
      let jump = 0;
      for (let n = 3; n < states.length; n += 4) {
        const now = states[n], t = now.clock - off;
        if (t > 0.8) break;
        show(t > 0 ? states[Math.floor(off / FINE)] : now, state);
        state.clock = now.clock;
        if (t > 0) {
          // The body goes off to the side and up as it was, at 4 m/s, the board on under it.
          state.phase = 'fallen'; state.phaseBegan = off;
          for (const point of state.points) point.add(new Vector3(4 * t, 1.5 * t - 4.9 * t * t, 6 * t));
          state.boardPosition.copy(now.boardPosition);
        }
        motion.update(state, state.clock); posed.update(state);
        if (t <= 0) continue;
        for (const side of SIDES) {
          const hand = at(BONES.hand[side]).sub(at(BONES.hips)), was = wrists[side];
          if (was.length > 1) jump = Math.max(jump, hand.clone().addScaledVector(was.at(-1)!, -2).add(was.at(-2)!).length());
          was.push(hand);
        }
      }
      return jump;
    } finally { Object.assign(RIG_SWITCHES, { bodyMoves: undefined, fallUp: undefined }); }
  };

  it('the hands leave the deck with the body, and do not go back to it', () => {
    for (const after of [-0.3, -0.1]) {
      expect(thrown(true, after)).toBeLessThan(0.1);
      expect(thrown(false, after)).toBeGreaterThan(0.25);
    }
  });
});
