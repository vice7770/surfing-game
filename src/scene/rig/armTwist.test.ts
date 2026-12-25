import { Bone, Quaternion, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { PlaneWater } from '../../physics/PlaneWater';
import { RideSession } from '../../physics/RideSession';
import { RIDER_SNAPSHOT, writeRiderSnapshot } from '../../wave/SurfZoneRunner';
import { ArmTwist, JointStop } from './armTwist';
import { BOARD_CENTRE, drawnDeckAt, railHalfWidth } from './boardDeck';
import { BONES } from './humanoidBones';
import { orientBone } from './orientBone';
import { PosedBody } from './posedBody';
import { createRiderVisualState, readRiderSnapshot } from './riderVisualState';
import { RIG_SWITCHES } from './stanceBlend';
import { createTestHumanoid } from './testHumanoid';

/** A left arm out to its side on a turned clavicle, the elbow behind it. */
function arm() {
  const clavicle = new Bone(), bone = new Bone();
  clavicle.quaternion.set(0.2, -0.3, 0.1, 0.9).normalize(); bone.quaternion.set(0.1, 0.2, -0.4, 0.8).normalize();
  clavicle.add(bone); clavicle.updateMatrixWorld(true);
  const axis = new Vector3(1, 0, 0), hint = new Vector3(0, 0, -1);
  return { bone, axis, hint, twist: new ArmTwist(bone, axis, hint) };
}

describe('a bone of an arm as its joint lets it', () => {
  const pose = (rest: Quaternion, axis: Vector3, about: Vector3, swing: number, by: number) => rest.clone()
    .multiply(new Quaternion().setFromAxisAngle(about.clone().normalize(), swing)).multiply(new Quaternion().setFromAxisAngle(axis, by));

  it('stops at the end of its twist, stays there however far the pose goes on, and goes back smoothly from the other end, at any picture rate', () => {
    for (const rate of [30, 60, 144]) {
      const joint = new JointStop(), dt = 1 / rate, turns = (from: number, to: number, s: number) => {
        let was = Number.NaN, fastest = 0, now = 0;
        for (let t = dt; t < s + 1e-9; t += dt) {
          const angle = from + ((to - from) * t) / s;
          now = joint.follow(angle - 2 * Math.PI * Math.round(angle / (2 * Math.PI)), 1.5, dt, 9);
          expect(Math.abs(now)).toBeLessThan(1.5 + 1e-9);
          if (Number.isFinite(was)) fastest = Math.max(fastest, Math.abs(now - was) / dt);
          was = now;
        }
        return { now, fastest };
      };
      expect(turns(0, 1.4, 1).now).toBeCloseTo(1.4, 6);
      const past = turns(1.4, 4.6, 2);
      expect(past.now).toBeCloseTo(1.5, 6);
      // Round to where the joint turns again, from its other end: 170 degrees back, in no picture faster than an arm goes.
      const back = turns(4.6, 5.3, 1);
      expect(back.now).toBeCloseTo(5.3 - 2 * Math.PI, 1);
      expect(back.fastest, `${rate}`).toBeLessThan(12);
    }
  });

  it('is drawn no further from how it was drawn last than it is let, neither to another direction nor about its length, and gets to where it is posed', () => {
    const { bone, axis, twist } = arm(), rest = bone.quaternion.clone(), drawn = new Quaternion(), along = (q: Quaternion) => axis.clone().applyQuaternion(q);
    twist.paces(drawn, 0, 0, true);
    const to = pose(rest, axis, new Vector3(0, -1, 0.3), 2.2, -1.3);
    for (let k = 0; k < 60; k += 1) {
      const was = drawn.clone();
      bone.quaternion.copy(to);
      twist.paces(drawn, 0.1, 0.15, false);
      expect(along(was).angleTo(along(drawn))).toBeLessThan(0.1001);
      const left = drawn.clone().multiply(was.invert());
      expect(2 * Math.acos(Math.min(1, Math.abs(left.w)))).toBeLessThan(0.2);
      expect(bone.getWorldQuaternion(new Quaternion()).angleTo(drawn)).toBeLessThan(1e-6);
    }
    expect(bone.quaternion.angleTo(to)).toBeLessThan(1e-6);
  });

  it('keeps out of the neck', () => {
    const { bone, axis, twist } = arm(), way = axis.clone().negate().add(new Vector3(0.02, 0.3, 0.1)).normalize().applyQuaternion(bone.quaternion), was = way.clone();
    twist.keepsTo(2, way);
    expect(axis.clone().applyQuaternion(bone.quaternion).angleTo(way)).toBeCloseTo(2, 6);
    expect(way.angleTo(was)).toBeLessThan(Math.PI - 2);
  });
});

describe("an upper arm's twist about its own length", () => {
  it('is none at rest, and none wherever the arm is swung the short way', () => {
    const { bone, axis, hint, twist } = arm();
    expect(twist.now()).toBeCloseTo(0, 9);
    for (const way of [new Vector3(1, 1, 0.3), new Vector3(0.2, -1, 0.5), new Vector3(-0.3, 0.4, 1)]) {
      orientBone(bone, axis, hint, way, twist.neutral(way, new Vector3()));
      expect(twist.now()).toBeCloseTo(0, 6);
    }
  });

  it("is the turn from there, the elbow's side and the bone's own telling the same", () => {
    const { bone, axis, hint, twist } = arm();
    for (const way of [new Vector3(0.5, 1, 0.3), new Vector3(0.2, -1, 0.5)]) for (const by of [-2.5, -1, 0.4, 1.7]) {
      const bend = twist.neutral(way, new Vector3()).applyQuaternion(new Quaternion().setFromAxisAngle(way.clone().normalize(), by));
      expect(twist.of(way, bend)).toBeCloseTo(by, 6);
      orientBone(bone, axis, hint, way, bend);
      expect(twist.now()).toBeCloseTo(by, 6);
    }
  });
});

/** A fall at speed and the way back to the board, drawn: the most any upper arm is twisted, any forearm on from it, and any hand that holds nothing on from the elbow's hinge, degrees; `over`: the share of the pictures with an upper arm or a forearm over 90; `snap`: the most an upper arm turns on its collarbone in one picture, to a second after the surfer lies on the board again; `jump`: how much further a hand goes about the hips in one picture then than in the ones before and after, m. */
function fall(muscles: boolean, owners = false): { upper: number; fore: number; hand: number; snap: number; jump: number; on: number; neck: number; over: number; board: number } {
  RIG_SWITCHES.fallBody = muscles ? 'muscles' : undefined;
  RIG_SWITCHES.fallUp = owners ? 'on' : undefined;
  RIG_SWITCHES.backShape = owners ? 'human' : undefined;
  try {
    const water = new PlaneWater({ depth: 4 }), session = new RideSession({ climbUnder: 'on', climbWater: 'board', ...(muscles ? { fallBody: 'muscles' as const } : {}), ...(owners ? { fallUp: 'on' as const } : {}) }), v = new Vector3(), step = 1 / 60;
    session.place({ x: 0, z: 0, heading: 0, speed: 8, phase: 'standing' }, water);
    session.separate('balance');
    const { bones } = createTestHumanoid(), of = (name: string, next: string, hint: Vector3) => {
      const bone = bones.get(name)!;
      return new ArmTwist(bone, bones.get(next)!.position.clone().normalize(), hint);
    };
    const arms = (['left', 'right'] as const).map((side) => ({ upper: of(BONES.arm[side], BONES.foreArm[side], new Vector3(0, 0, 1)), fore: of(BONES.foreArm[side], BONES.hand[side], new Vector3(0, 0, 1)), hand: of(BONES.hand[side], BONES.fingers[side][2][0], new Vector3(0, 0, 1)) }));
    const body = new PosedBody(bones), state = createRiderVisualState(), rider = new Float64Array(RIDER_SNAPSHOT.length), board = new Float64Array(8), most = { upper: 0, fore: 0, hand: 0, snap: 0, jump: 0, on: 0, neck: 0, over: 0, board: 0 }, was = arms.map(() => new Quaternion()), hands: Vector3[][] = [[], []];
    let fallen = 0, held = 0;
    const place = (name: string) => bones.get(name)!.getWorldPosition(new Vector3()).sub(state.boardPosition).applyQuaternion(state.boardQuaternion.clone().invert()).add(BOARD_CENTRE);
    // Down the elbow and the forearm, 3 cm under the deck as it is drawn (and over its bottom, 7 cm on), inside its outline.
    const inBoard = (side: 'left' | 'right') => { const elbow = place(BONES.foreArm[side]), wrist = place(BONES.hand[side]); return [0, 0.25, 0.5, 0.75].some((t) => { const { x, y, z } = elbow.clone().lerp(wrist, t), under = drawnDeckAt(x, z) - y; return Math.abs(z) < 0.85 && Math.abs(x) < railHalfWidth(z) && under > 0 && under < 0.07; }); };
    for (let i = 0; i < 480; i += 1) {
      const back = i > 180 && !session.rider.attached;
      session.step(step, water, { paddle: false, popUp: back, steer: 0, reel: back });
      writeRiderSnapshot(session, false, rider, v); session.board.position.toArray(board, 0); session.board.orientation.toArray(board, 3);
      readRiderSnapshot(rider, board, state); state.clock = (i + 1) * step; state.swim.holding = !session.rider.attached && session.recovery.state !== 'free';
      body.update(state);
      if (session.rider.attached) most.on += 1;
      (['left', 'right'] as const).forEach((side, k) => {
        const now = bones.get(BONES.arm[side])!.quaternion;
        if (i > 1 && most.on < 60) most.snap = Math.max(most.snap, (2 * Math.acos(Math.min(1, Math.abs(now.dot(was[k])))) * 180) / Math.PI);
        was[k].copy(now);
        if (most.on > 0) hands[k].push(bones.get(BONES.hand[side])!.getWorldPosition(new Vector3()).sub(bones.get(BONES.hips)!.getWorldPosition(new Vector3())));
      });
      if (state.phase !== 'fallen') continue;
      fallen += 1;
      if (state.swim.holding) { held += 2; for (const side of ['left', 'right'] as const) if (inBoard(side)) most.board += 1; }
      for (const arm of arms) {
        const upper = (arm.upper.now() * 180) / Math.PI, fore = (arm.fore.now() * 180) / Math.PI, both = fore + (arm.hand.now() * 180) / Math.PI;
        most.upper = Math.max(most.upper, Math.abs(upper)); most.neck = Math.max(most.neck, (arm.upper.swung() * 180) / Math.PI); most.fore = Math.max(most.fore, Math.abs(fore));
        if (Math.max(Math.abs(upper), Math.abs(fore)) > 90) most.over += 1;
        if (!state.swim.holding) most.hand = Math.max(most.hand, Math.abs(both - 360 * Math.round(both / 360)));
      }
    }
    for (const hand of hands) {
      const went = hand.slice(1).map((p, i) => p.distanceTo(hand[i]));
      for (let i = 1; i < Math.min(went.length - 1, 60); i += 1) most.jump = Math.max(most.jump, went[i] - Math.max(went[i - 1], went[i + 1]));
    }
    most.over /= 2 * fallen; most.board /= Math.max(1, held);
    return most;
  } finally { RIG_SWITCHES.fallBody = RIG_SWITCHES.fallUp = RIG_SWITCHES.backShape = undefined; }
}

describe('the drawn arms of a fallen body with muscles', () => {
  it('an upper arm and a forearm keep to what they turn, in the water and at the board, but for a moment, and so does a hand that holds nothing; without muscles they do not', () => {
    const before = fall(false);
    // By itself, and as it goes into the game: with `?fallUp=on` on the round back.
    for (const now of [fall(true), fall(true, true)]) {
      // Over 90 degrees only on its way back: carried along by a chest that turns away faster than an arm goes.
      expect(now.over).toBeLessThan(0.04);
      expect(now.upper).toBeLessThan(105);
      expect(now.hand).toBeLessThan(90);
      // Nor swung on across the chest into the neck.
      expect(now.neck).toBeLessThan(140);
    }
    expect(before.over).toBeGreaterThan(0.15);
    expect(before.upper).toBeGreaterThan(150);
  });

  it('no upper arm snaps round in one picture, neither in the fall nor as the surfer lies on the board again', () => {
    const before = fall(false);
    for (const now of [fall(true), fall(true, true)]) {
      expect(now.on).toBeGreaterThan(60);
      // It turned 67 to 166 degrees at once as the limits let go, and as the hands took the board out of the stroke. What is left is the chest's own jerk, less than without muscles.
      expect(now.snap).toBeLessThan(before.snap);
      expect(now.snap).toBeLessThan(36);
      // Its hand stays with the board: turning the upper arm alone threw it 36 cm.
      expect(now.jump).toBeLessThan(0.05);
    }
  });

  it('go round the board the hands hold, not through it', () => {
    // An elbow or a forearm was in it in 17 % of the pictures. What is left is an arm that can't go faster, or a shoulder the board itself goes through.
    for (const now of [fall(true), fall(true, true)]) expect(now.board).toBeLessThan(0.08);
  });
});
