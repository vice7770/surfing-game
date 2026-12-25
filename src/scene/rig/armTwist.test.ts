import { Bone, Quaternion, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { PlaneWater } from '../../physics/PlaneWater';
import { RideSession } from '../../physics/RideSession';
import { RIDER_SNAPSHOT, writeRiderSnapshot } from '../../wave/SurfZoneRunner';
import { ArmTwist } from './armTwist';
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

describe('a bone of an arm held to what its joint does', () => {
  it('goes from where it was toward where it is posed no faster than told, past neither limit on the way, and gets there where it can', () => {
    const { bone, axis, twist } = arm(), rest = bone.quaternion.clone(), pose = (about: Vector3, swing: number, by: number) => rest.clone()
      .multiply(new Quaternion().setFromAxisAngle(about.normalize(), swing)).multiply(new Quaternion().setFromAxisAngle(axis, by));
    // Across the chest one way and the other: turned as a whole, the bone went out through the neck and its twist went round.
    const from = pose(new Vector3(0, 1, 0.2), 2.2, 1.3), to = pose(new Vector3(0, -1, 0.3), 2.2, -1.3);
    let was = from.clone(), steps = 0;
    for (; steps < 200 && was.angleTo(to) > 1e-3; steps += 1) {
      bone.quaternion.copy(to);
      twist.hold(was, 0.2, 2.4, -1.5, 1.5);
      expect(was.angleTo(bone.quaternion)).toBeLessThan(0.201);
      expect(Math.abs(twist.now())).toBeLessThan(1.5001);
      expect(twist.swung()).toBeLessThan(2.4001);
      was = bone.quaternion.clone();
    }
    expect(steps).toBeLessThan(40);
    // Posed past both, it stops at them.
    bone.quaternion.copy(pose(new Vector3(0, 0, 1), 3, 2));
    twist.hold(bone.quaternion.clone(), Infinity, 2.4, -1.5, 1.5);
    expect(twist.now()).toBeCloseTo(1.5, 5);
    expect(twist.swung()).toBeCloseTo(2.4, 5);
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

/** A fall at speed and the way back to the board, drawn: the most any upper arm is twisted, any forearm on from it, and any hand that holds nothing on from the elbow's hinge, degrees; `snap`: the most an upper arm turns on its collarbone in one picture, to a second after the surfer lies on the board again; `jump`: how much further a hand goes about the hips in one picture then than in the ones before and after, m. */
function fall(muscles: boolean, owners = false): { upper: number; fore: number; hand: number; snap: number; jump: number; on: number; neck: number } {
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
    const body = new PosedBody(bones), state = createRiderVisualState(), rider = new Float64Array(RIDER_SNAPSHOT.length), board = new Float64Array(8), most = { upper: 0, fore: 0, hand: 0, snap: 0, jump: 0, on: 0, neck: 0 }, was = arms.map(() => new Quaternion()), hands: Vector3[][] = [[], []];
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
      for (const arm of arms) {
        const upper = (arm.upper.now() * 180) / Math.PI, fore = (arm.fore.now() * 180) / Math.PI, both = fore + (arm.hand.now() * 180) / Math.PI;
        most.upper = Math.max(most.upper, Math.abs(upper)); most.neck = Math.max(most.neck, (arm.upper.swung() * 180) / Math.PI); most.fore = Math.max(most.fore, Math.abs(fore));
        if (!state.swim.holding) most.hand = Math.max(most.hand, Math.abs(both - 360 * Math.round(both / 360)));
      }
    }
    for (const hand of hands) {
      const went = hand.slice(1).map((p, i) => p.distanceTo(hand[i]));
      for (let i = 1; i < Math.min(went.length - 1, 60); i += 1) most.jump = Math.max(most.jump, went[i] - Math.max(went[i - 1], went[i + 1]));
    }
    return most;
  } finally { RIG_SWITCHES.fallBody = RIG_SWITCHES.fallUp = RIG_SWITCHES.backShape = undefined; }
}

describe('the drawn arms of a fallen body with muscles', () => {
  it('no upper arm and no forearm is twisted further than it turns, in the water or at the board, nor a hand that holds nothing; without muscles they are', () => {
    const before = fall(false);
    // By itself, and as it goes into the game: with `?fallUp=on` on the round back.
    for (const now of [fall(true), fall(true, true)]) {
      expect(now.upper).toBeLessThan(90);
      expect(now.fore).toBeLessThan(90);
      expect(now.hand).toBeLessThan(90);
      // Nor swung on across the chest into the neck.
      expect(now.neck).toBeLessThan(140);
    }
    expect(before.upper).toBeGreaterThan(90);
  });

  it('no upper arm snaps round in one picture, neither in the fall nor as the surfer lies on the board again', () => {
    for (const now of [fall(true), fall(true, true)]) {
      expect(now.on).toBeGreaterThan(60);
      // It turned 67 to 166 degrees at once as the limits let go, and as the hands took the board out of the stroke.
      expect(now.snap).toBeLessThan(25);
      // Its hand stays with the board: turning the upper arm alone threw it 36 cm.
      expect(now.jump).toBeLessThan(0.05);
    }
  });
});
