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

/** A fall at speed and the way back to the board, drawn: the most any upper arm is twisted, any forearm on from it, and any hand that holds nothing on from the elbow's hinge, degrees. */
function fall(muscles: boolean): { upper: number; fore: number; hand: number } {
  RIG_SWITCHES.fallBody = muscles ? 'muscles' : undefined;
  try {
    const water = new PlaneWater({ depth: 4 }), session = new RideSession({ climbUnder: 'on', climbWater: 'board', ...(muscles ? { fallBody: 'muscles' as const } : {}) }), v = new Vector3(), step = 1 / 60;
    session.place({ x: 0, z: 0, heading: 0, speed: 8, phase: 'standing' }, water);
    session.separate('balance');
    const { bones } = createTestHumanoid(), of = (name: string, next: string, hint: Vector3) => {
      const bone = bones.get(name)!;
      return new ArmTwist(bone, bones.get(next)!.position.clone().normalize(), hint);
    };
    const arms = (['left', 'right'] as const).map((side) => ({ upper: of(BONES.arm[side], BONES.foreArm[side], new Vector3(0, 0, 1)), fore: of(BONES.foreArm[side], BONES.hand[side], new Vector3(0, 0, 1)), hand: of(BONES.hand[side], BONES.fingers[side][2][0], new Vector3(0, 0, 1)) }));
    const body = new PosedBody(bones), state = createRiderVisualState(), rider = new Float64Array(RIDER_SNAPSHOT.length), board = new Float64Array(8), most = { upper: 0, fore: 0, hand: 0 };
    for (let i = 0; i < 480; i += 1) {
      const back = i > 180 && !session.rider.attached;
      session.step(step, water, { paddle: false, popUp: back, steer: 0, reel: back });
      writeRiderSnapshot(session, false, rider, v); session.board.position.toArray(board, 0); session.board.orientation.toArray(board, 3);
      readRiderSnapshot(rider, board, state); state.clock = (i + 1) * step; state.swim.holding = !session.rider.attached && session.recovery.state !== 'free';
      body.update(state);
      if (state.phase !== 'fallen') continue;
      for (const arm of arms) {
        const upper = (arm.upper.now() * 180) / Math.PI, fore = (arm.fore.now() * 180) / Math.PI, both = fore + (arm.hand.now() * 180) / Math.PI;
        most.upper = Math.max(most.upper, Math.abs(upper)); most.fore = Math.max(most.fore, Math.abs(fore));
        if (!state.swim.holding) most.hand = Math.max(most.hand, Math.abs(both - 360 * Math.round(both / 360)));
      }
    }
    return most;
  } finally { RIG_SWITCHES.fallBody = undefined; }
}

describe('the drawn arms of a fallen body with muscles', () => {
  it('no upper arm and no forearm is twisted further than it turns, in the water or at the board, nor a hand that holds nothing; without muscles they are', () => {
    const now = fall(true), before = fall(false);
    expect(now.upper).toBeLessThan(86);
    expect(now.fore).toBeLessThan(86);
    expect(now.hand).toBeLessThan(86);
    expect(before.upper).toBeGreaterThan(90);
  });
});
