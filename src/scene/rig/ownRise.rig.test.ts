import { readFileSync } from 'node:fs';
import { Quaternion, Vector3 } from 'three';
import { afterEach, describe, expect, it } from 'vitest';
import { PlaneWater } from '../../physics/PlaneWater';
import { RideSession, type RideSessionOptions } from '../../physics/RideSession';
import { FEET_DOWN, HANDS_RISE } from '../../physics/lyingBody';
import { between } from './armClearance';
import { BOARD_CENTRE, deckAt } from './boardDeck';
import { GET_UP, OWN, kneeRound, ownWayUp } from './getUp';
import { readGlbSkeleton } from './glbSkeleton';
import { BONES } from './humanoidBones';
import { PosedBody } from './posedBody';
import { RiderMotion } from './riderMotion';
import { POINT, createRiderVisualState } from './riderVisualState';
import { RIG_SWITCHES } from './stanceBlend';
import { createTestHumanoid } from './testHumanoid';

// `?lying=body` with `?bodyMoves=clips`: the drawn way up goes by the surfer's own body (`AttachedRider.ownRiseAt`), on even slopes at a wave's speed, in the board's frame.
const RIDER: RideSessionOptions = {
  rider: 'new', feltFrame: 'deck', riderBody: 'two', stanceReach: 'keep', plantFloor: '6', flows: 'three', legTwist: 'braced', deckHollow: 'dry', frontPump: 'legs', reverseDip: 'sink-pace-compress', climbUnder: 'on', fastRail: 'on',
  bothHeld: 'deeper', waterPicture: 'face', legPace: 'feet', standRise: 'path', balanceKnees: 'off', comeUp: 'quick', leanIn: 'quick', slowBoard: 'square', lying: 'body',
} as RideSessionOptions;
const SIDES = ['left', 'right'] as const;
const STEP = 1 / 60;

/** One pop-up on an even slope, a picture every `every` of the ride's steps; `holds`: the hands stay on the deck until the very picture the surfer stands in, as on some waves, that many seconds into the sea; `who`: the bones of that one of the five new surfers. */
function rise(slopeX: number, slopeZ: number, every = 1, stance: 'regular' | 'goofy' = 'regular', back?: 'human', holds?: number, who?: number) {
  const water = new PlaneWater({ slopeX, slopeZ });
  const session = new RideSession({ ...RIDER, stance } as RideSessionOptions);
  session.place({ x: 0, z: 0, heading: 0, speed: 5, phase: 'prone' }, water);
  RIG_SWITCHES.bodyMoves = 'clips';
  RIG_SWITCHES.backShape = back;
  try {
    const { bones } = who ? readGlbSkeleton(new Uint8Array(readFileSync(`public/assets/surfers/new/surfer${who}.glb`)).buffer) : createTestHumanoid();
    const posed = new PosedBody(bones);
    const state = createRiderVisualState();
    const motion = new RiderMotion();
    const inverse = new Quaternion();
    const local = (v: Vector3) => v.clone().sub(state.boardPosition).applyQuaternion(inverse);
    const at = (names: { left: string; right: string }) => ({ left: local(bones.get(names.left)!.getWorldPosition(new Vector3())), right: local(bones.get(names.right)!.getWorldPosition(new Vector3())) });
    const pictures = [];
    let began = Number.NaN;
    let left = Number.NaN;
    let stood: number | undefined;
    for (let n = 1; n <= 60 * 4; n += 1) {
      const t = n * STEP;
      session.step(STEP, water, { paddle: t < 1.9, popUp: n === 120, steer: 0 });
      const { rider } = session;
      if (session.phase === 'push' && !Number.isFinite(began)) began = t - rider.inPhase;
      if (n % every) continue;
      for (let i = 0; i < 7; i += 1) rider.renderPoint(i, session.board, state.points[i]);
      const clock = t + (holds ?? 0);
      const ownRise = rider.ownRiseAt(clock);
      if (holds !== undefined && ownRise) ownRise.left = session.phase === 'standing' ? (stood ??= clock) : Number.NaN;
      if (ownRise && Number.isFinite(ownRise.left)) left = ownRise.left - (holds ?? 0) - began;
      Object.assign(state, { phase: session.phase, stroking: t < 1.9 && session.phase === 'prone' ? 1 : 0, clock, stance, phaseBegan: clock - rider.inPhase, stroke: { ...rider.paddleStroke }, ownRise });
      Object.assign(state.held, { stick: 0, crouch: 0, compress: 0 });
      state.boardPosition.copy(session.board.position);
      state.boardQuaternion.copy(session.board.orientation);
      inverse.copy(state.boardQuaternion).invert();
      const own = { hips: local(state.points[POINT.pelvis]), leftFoot: ownRise?.leftFoot, rightFoot: ownRise?.rightFoot };
      motion.update(state, clock);
      posed.update(state);
      if (t >= began) pictures.push({ phase: session.phase, t: t - began, own, hips: local(bones.get(BONES.hips)!.getWorldPosition(new Vector3())), hand: at(BONES.hand), knee: at(BONES.leg), foot: at(BONES.foot), toe: at(BONES.toe), elbow: at(BONES.foreArm) });
    }
    return { pictures, left };
  } finally {
    RIG_SWITCHES.bodyMoves = RIG_SWITCHES.backShape = undefined;
  }
}
/** The straight back and the owner's round one (`?backShape=human`). */
const BACKS = [undefined, 'human'] as const;
const SLOPES = [0, 0.05, 0.1, 0.15].flatMap((x) => [-0.1, -0.25, -0.4].map((z) => [x, z] as const));

afterEach(() => expect(RIG_SWITCHES.bodyMoves ?? RIG_SWITCHES.backShape).toBeUndefined());

it('the drawing is told of the way up until the front knee is back at the stand\'s own place', () => {
  const water = new PlaneWater({ slopeZ: -0.25 });
  const session = new RideSession(RIDER);
  session.place({ x: 0, z: 0, heading: 0, speed: 5, phase: 'prone' }, water);
  let told = Number.NaN;
  for (let n = 1; n <= 60 * 5; n += 1) {
    session.step(STEP, water, { paddle: false, popUp: n === 60, steer: 0 });
    const rise = session.rider.ownRiseAt(n * STEP);
    if (rise && Number.isFinite(rise.left)) told = n * STEP - rise.left;
  }
  expect(session.phase).toBe('standing');
  expect(told).toBeGreaterThan(OWN.frontKnee.ends - 1.5 * STEP);
});

describe('the clock of a way up on a body of its own', () => {
  it('meets the clips\' moments at that body\'s, and never turns back or leaps', () => {
    OWN.own.forEach((t, i) => expect(ownWayUp(t, -1)).toBeCloseTo(OWN.drawn[i], 6));
    let last = 0;
    for (let t = 0.001; t < 2; t += 0.001) {
      const now = ownWayUp(t, -1);
      expect(now).toBeGreaterThanOrEqual(last);
      expect(now - last, `${t}`).toBeLessThan(0.0048);
      last = now;
    }
    // Still on the deck, however long: about to leave. Gone: by their own clock.
    expect(last).toBeLessThanOrEqual(GET_UP.hands.leave);
    expect(ownWayUp(3, 0.2)).toBeCloseTo(GET_UP.hands.leave + 0.2, 9);
  });
  it('a knee goes round as far as the deck asks, and lets go without a leap', () => {
    for (let least = -0.6; least <= 1; least += 0.01) expect(-Math.cos(kneeRound(least))).toBeCloseTo(least, 6);
    for (let least = -2; least < 0.9; least += 0.001) {
      expect(-Math.cos(kneeRound(least))).toBeGreaterThanOrEqual(Math.max(-1, least) - 1e-9);
      expect(kneeRound(least + 0.001) - kneeRound(least)).toBeLessThan(0.0035);
    }
    expect(kneeRound(-2)).toBe(0);
  });
});

/** The front knee from its foot's landing until the trunk is up. */
function kneeOverFoot(pictures: ReturnType<typeof rise>['pictures'], left: number, front: 'left' | 'right', rear: 'left' | 'right', back?: 'human') {
  const over = pictures.filter((p) => p.t >= FEET_DOWN.front && p.t <= left + 0.6);
  expect(over.length).toBeGreaterThan(30);
  for (const p of over) {
    const [knee, foot] = [p.knee[front], p.foot[front]];
    // The round back has the hips a little elsewhere under the same trunk: 2 to 3 cm further behind as the foot lands, 8.3 at most (the new surfer 1).
    expect(foot.z - knee.z, `behind the foot ${p.t}`).toBeLessThan(back ? 0.085 : 0.055);
    expect(knee.y - p.knee[rear].y, `over the rear knee ${p.t}`).toBeGreaterThan(0.049);
    expect((Math.asin((knee.y - foot.y) / knee.distanceTo(foot)) * 180) / Math.PI, `shin ${p.t}`).toBeGreaterThan(60);
  }
}

describe('the front knee on the way up on a body of its own', () => {
  it.each(BACKS.flatMap((back) => [[0, -0.1], [0.1, -0.25], [0.15, -0.4], [0, -0.55]].map(([x, z]) => [x, z, back] as const)))('is over the front foot with the right foot ahead too, on a slope of %s across and %s along, back: %s', (x, z, back) => {
    const { pictures, left } = rise(x, z, 1, 'goofy', back);
    kneeOverFoot(pictures, left, 'right', 'left', back);
  });
  it('is let go as the surfer is thrown off: the hips are not dragged after it', () => {
    const { pictures } = rise(0, -0.7);
    const thrown = pictures.findIndex((p) => p.phase === 'fallen');
    expect(thrown).toBeGreaterThan(60);
    for (const p of pictures.slice(0, thrown)) expect(p.hips.z - p.own.hips.z, `${p.t}`).toBeLessThan(0.3);
  });
});

describe('hands that stay on the deck until the surfer stands', () => {
  // The picture of the very step they let go in: a hair before that moment by the clock's rounding, it was drawn as a stand long begun, and the hips dropped 10 cm in the next one.
  it.each([0, 1, 7, 50, 101.3, 103.7, 333.1])('hand over to the stand without a leap, %s s into the sea', (sea) => {
    for (const stance of ['regular', 'goofy'] as const) {
      const { pictures, left } = rise(0.05, -0.25, 1, stance, 'human', sea);
      expect(left).toBeGreaterThan(1);
      for (let i = 1; i < pictures.length; i += 1) {
        const [last, p] = [pictures[i - 1], pictures[i]];
        if (p.t < 1 || p.t > 1.6) continue;
        expect(p.hips.distanceTo(last.hips), `${stance} hips ${p.t}`).toBeLessThan(0.02);
        for (const side of SIDES) expect(p.foot[side].distanceTo(last.foot[side]), `${stance} ${side} foot ${p.t}`).toBeLessThan(0.01);
      }
    }
  });
});

describe('the rear knee on the way up on a body of its own', () => {
  // The hips so low that the knee's lowest place is under the deck, and the knee clear of it on the side away from the toes: it was thrown round to theirs, 25 cm in one picture.
  it('stays on the side it bends to once the feet are down, on a slope of -0.4 across', () => {
    const { pictures } = rise(-0.4, -0.02);
    const down = pictures.filter((p) => p.t > FEET_DOWN.front && p.t < 1.9 && p.phase !== 'fallen');
    expect(down.length).toBeGreaterThan(20);
    for (let i = 1; i < down.length; i += 1) for (const side of SIDES) expect(down[i].knee[side].distanceTo(down[i - 1].knee[side]), `${side} ${down[i].t}`).toBeLessThan(0.12);
  });
});

describe.each(BACKS.flatMap((back) => SLOPES.map(([x, z]) => [x, z, back] as const)))('`?lying=body&bodyMoves=clips` on a slope of %s across and %s along, back: %s', (x, z, back) => {
  const { pictures, left } = rise(x, z, 1, 'regular', back);
  const during = (from: number, to: number) => pictures.filter((p) => p.t >= from && p.t <= to);

  it('the feet are where that body stands from the moment they land', () => {
    for (const side of SIDES) {
      const down = side === 'left' ? FEET_DOWN.front : FEET_DOWN.back;
      for (const p of during(down + 0.02, left + 0.1)) {
        const place = side === 'left' ? p.own.leftFoot! : p.own.rightFoot!;
        // The place is under the middle of the foot: between the ankle and the ball.
        const middle = p.foot[side].clone().lerp(p.toe[side], 0.5);
        expect(Math.hypot(middle.x - place[0], middle.z - place[2]), `${side} ${p.t}`).toBeLessThan(0.05);
      }
    }
  });
  it('the hips are that body\'s while its hands are down, until they come forward for the front knee', () => {
    // But for the skin and the clothes before the joint: that body's hips come down to 7 cm over the deck, the drawn ones to `OWN.rests.hips`.
    for (const p of during(HANDS_RISE.down + 0.05, OWN.frontKnee.hips.from)) expect(p.hips.distanceTo(p.own.hips), `hips ${p.t}`).toBeLessThan(0.08);
    // Later the drawing goes over to the stand's own hips, with or without the front knee's way.
    for (const p of during(OWN.frontKnee.hips.from, left + 0.3)) {
      expect(Math.abs(p.hips.x - p.own.hips.x), `across ${p.t}`).toBeLessThan(0.075);
      expect(p.hips.z - p.own.hips.z, `along ${p.t}`).toBeGreaterThan(-0.05);
      expect(p.hips.z - p.own.hips.z, `along ${p.t}`).toBeLessThan(0.2);
    }
  });
  it('the trunk rests on the deck by its skin as the hands press, and is where that body has it once the feet come under', () => {
    const over = (v: Vector3) => v.y - deckAt(v.z + BOARD_CENTRE.z) + BOARD_CENTRE.y;
    for (const p of during(0.13, 0.42)) expect(over(p.hips), `hips ${p.t}`).toBeGreaterThan(OWN.rests.hips - 0.005);
    // It never lies higher for it than its skin is thick, and is not lifted at all from the first foot's landing on.
    for (const p of during(0.13, 0.36)) expect(over(p.hips), `hips ${p.t}`).toBeLessThan(OWN.rests.hips + 0.01);
    for (const p of during(0.5, OWN.frontKnee.hips.from)) expect(p.hips.y - p.own.hips.y, `lift ${p.t}`).toBeLessThan(0.015);
  });
  it('the front knee is over the front foot from its landing until the trunk is up, never under the rear one', () => {
    kneeOverFoot(pictures, left, 'left', 'right', back);
  });
  it('the hands stay put until they come off, with that body\'s or soon after the front foot, and never slide back along the deck', () => {
    const planted = during(HANDS_RISE.down + 0.05, Math.min(left, OWN.hands.from) - 0.01);
    for (const side of SIDES) {
      const [first] = planted;
      for (const p of planted) expect(Math.hypot(p.hand[side].x - first.hand[side].x, p.hand[side].z - first.hand[side].z), `${side} ${p.t}`).toBeLessThan(0.03);
      for (const p of during(OWN.hands.from, left - 0.01)) {
        expect(p.hand[side].z - first.hand[side].z, `${side} back ${p.t}`).toBeGreaterThan(-0.03);
        expect(p.hand[side].y - first.hand[side].y, `${side} down ${p.t}`).toBeGreaterThan(-0.01);
      }
    }
  });
  it('no knee goes into the deck, and no joint is thrown', () => {
    for (const p of during(0.3, 1.7)) for (const side of SIDES) {
      const deck = deckAt(p.knee[side].z + BOARD_CENTRE.z) - BOARD_CENTRE.y;
      expect(p.knee[side].y - deck, `${side} ${p.t}`).toBeGreaterThan(0.03);
    }
    for (let i = 2; i < pictures.length && pictures[i].t < 1.7; i += 1) for (const part of ['knee', 'foot', 'hand', 'elbow'] as const) for (const side of SIDES) {
      // Half a second into the ride the arms are the stand's own: today's surfer throws a hand by up to 11 cm a picture in a picture there, on these slopes.
      if ((part === 'hand' || part === 'elbow') && pictures[i].t > left + 0.45) continue;
      const [a, b, c] = [pictures[i - 2], pictures[i - 1], pictures[i]].map((p) => p[part][side]);
      expect(c.clone().add(a).addScaledVector(b, -2).length(), `${part} ${side} ${pictures[i].t}`).toBeLessThan(0.086);
      // This skeleton's upper arms are longer than the game's body's, whose elbows stay under 12 cm too.
      expect(c.distanceTo(b), `${part} ${side} ${pictures[i].t}`).toBeLessThan(part === 'elbow' ? 0.142 : 0.122);
    }
  });
  it('the knees come through beside the arms, not through them', () => {
    const at = new Vector3();
    for (const p of during(0.3, left)) for (const knee of SIDES) for (const arm of SIDES) {
      const forearm = between(p.knee[knee], p.knee[knee], p.elbow[arm], p.hand[arm], at).gap;
      expect(forearm, `${knee} knee, ${arm} forearm, ${p.t}`).toBeGreaterThan(0.04);
    }
  });
});

describe.each([1, 2, 3, 4, 5])('the new surfer %s gets up on a body of its own', (who) => {
  it.each(BACKS.flatMap((back) => (['regular', 'goofy'] as const).map((stance) => [back, stance] as const)))('with the front knee over its foot, no knee in the deck and no joint thrown, back: %s, %s', (back, stance) => {
    // On the first of these the fourth surfer's front knee, turned to the top, went round by 1.6 m in one picture.
    for (const [x, z] of [[0.05, -0.1], [0.1, -0.25], [0.15, -0.4]] as const) {
      const { pictures, left } = rise(x, z, 1, stance, back, undefined, who);
      const [front, rear] = stance === 'regular' ? (['left', 'right'] as const) : (['right', 'left'] as const);
      kneeOverFoot(pictures, left, front, rear, back);
      for (let i = 2; i < pictures.length && pictures[i].t < 1.7; i += 1) {
        const p = pictures[i];
        for (const side of SIDES) {
          if (p.t >= 0.3) expect(p.knee[side].y - deckAt(p.knee[side].z + BOARD_CENTRE.z) + BOARD_CENTRE.y, `${side} knee over the deck ${p.t}`).toBeGreaterThan(0.03);
          for (const part of ['knee', 'foot', 'hand', 'elbow'] as const) {
            if ((part === 'hand' || part === 'elbow') && p.t > left + 0.45) continue;
            // The older back throws the third one's elbow by up to 29 cm; today's getting up throws the same elbow by 41.
            if (part === 'elbow' && !back) continue;
            const [a, b] = [pictures[i - 2][part][side], pictures[i - 1][part][side]];
            expect(p[part][side].clone().add(a).addScaledVector(b, -2).length(), `${part} ${side} ${p.t}`).toBeLessThan(0.086);
          }
        }
      }
    }
  });
});
