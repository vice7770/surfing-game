import { Quaternion, Vector3, type Bone } from 'three';
import { afterEach, describe, expect, it } from 'vitest';
import { DEEP_BODY, DeepBody } from './deepBody';
import { BONES, MIDDLE_FINGER } from './humanoidBones';
import { PosedBody } from './posedBody';
import { posturePoints } from './posturePoints';
import { POINT, createRiderVisualState, type RiderVisualState } from './riderVisualState';
import { RIG_SWITCHES, deepBodySwitch } from './stanceBlend';
import { createTestHumanoid } from './testHumanoid';

const DEG = Math.PI / 180, NOSE = new Vector3(0, 0, 1);
/** A surfer standing, board and body rolled by `lean` degrees to the board's left, over water at `level` m under the board's middle, rising by `slope` a metre to that side. */
function leaning(lean: number, clock = 0, level = -0.05, slope = 0): RiderVisualState {
  const board = new Quaternion().setFromAxisAngle(NOSE, -lean * DEG), state = posturePoints('standing', 'regular', new Vector3(), board, createRiderVisualState());
  state.clock = clock;
  state.water = (x) => level + slope * x;
  return state;
}
/** The same with the ride's hips `over` the water, m, its feet under them as before: 0.3 to 0.45 in the recorded turns past 45 degrees. */
function turning(lean: number, clock = 0, level = -0.05, slope = 0, over = 0.35): RiderVisualState {
  const state = leaning(lean, clock, level, slope), hips = state.points[POINT.pelvis], up = level + slope * hips.x + over - hips.y;
  for (const point of [POINT.pelvis, POINT.leftFoot, POINT.rightFoot]) state.points[point].y += up;
  return state;
}
const at = (bones: Map<string, Bone>, name: string) => bones.get(name)!.getWorldPosition(new Vector3());
/** The body lying over by hand: the test skeleton turned about its feet, its left arm hanging down into the water. */
function hung(lean: number, reach = 0): { bones: Map<string, Bone>; deep: DeepBody } {
  const { root, bones } = createTestHumanoid(), turn = new Quaternion().setFromAxisAngle(NOSE, -lean * DEG);
  root.quaternion.copy(turn);
  root.position.applyQuaternion(turn);
  // The arm from its shoulder straight down, a little bent and `reach` rad out.
  const upper = bones.get(BONES.arm.left)!, lower = bones.get(BONES.foreArm.left)!;
  upper.quaternion.copy(turn.clone().invert().multiply(new Quaternion().setFromAxisAngle(NOSE, -Math.PI / 2 + reach)));
  lower.quaternion.setFromAxisAngle(NOSE, 0.3);
  root.updateMatrixWorld(true);
  return { bones, deep: new DeepBody(bones) };
}
const palmOf = (bones: Map<string, Bone>) => at(bones, BONES.fingers.left[MIDDLE_FINGER][0]);

afterEach(() => { delete RIG_SWITCHES.deepBody; });

describe('the drawn body in a deep turn (`?deepBody=on`)', () => {
  it('is off unless the address asks for it, and the dev tools are on', () => {
    expect(deepBodySwitch('')).toEqual({});
    expect(deepBodySwitch('?deepBody=on')).toEqual({ deepBody: 'on' });
    expect(deepBodySwitch('?deepBody=on', false)).toEqual({});
  });

  it('changes nothing, to the last digit, on a body that leans less than its first degree, wherever the water is; nor where no water is told', () => {
    for (const [lean, told] of [[DEEP_BODY.lean[0] - 2, true], [60, false]] as const) {
      const drawn = (on: boolean) => {
        RIG_SWITCHES.deepBody = on ? 'on' : undefined;
        const { root, bones } = createTestHumanoid(), body = new PosedBody(bones);
        for (let n = 0; n < 30; n += 1) { const state = leaning(lean, n / 60, 0.3); if (!told) state.water = undefined; body.update(state); }
        void root;
        return [...bones.values()].flatMap((bone) => bone.quaternion.toArray());
      };
      expect(drawn(true)).toEqual(drawn(false));
    }
  });

  it('brings the inside hand over the water with its elbow, each bone as long as it was, and the shoulder where it was', () => {
    for (const lean of [45, 55, 65]) for (const reach of [-0.4, 0, 0.5]) for (const slope of [0, 0.3]) {
      const { bones, deep } = hung(lean, reach), shoulder = at(bones, BONES.arm.left), long = at(bones, BONES.foreArm.left).distanceTo(shoulder), short = at(bones, BONES.hand.left).distanceTo(at(bones, BONES.foreArm.left));
      const state = turning(lean, 0, shoulder.y - slope * shoulder.x - 0.32, slope), before = (state.water!(palmOf(bones).x, 0) - palmOf(bones).y);
      deep.apply(state);
      const palm = palmOf(bones), elbow = at(bones, BONES.foreArm.left);
      expect(before).toBeGreaterThan(0.1);
      expect(state.water!(palm.x, palm.z) - palm.y).toBeLessThan(0.01);
      expect(state.water!(elbow.x, elbow.z) - elbow.y).toBeLessThan(0);
      expect(at(bones, BONES.arm.left).distanceTo(shoulder)).toBeLessThan(1e-9);
      expect(elbow.distanceTo(shoulder)).toBeCloseTo(long, 6);
      expect(at(bones, BONES.hand.left).distanceTo(elbow)).toBeCloseTo(short, 6);
    }
  });

  it('leaves the hand in the water as deep as the ride has its own there', () => {
    const { bones, deep } = hung(55), shoulder = at(bones, BONES.arm.left), state = turning(55, 0, shoulder.y - 0.35);
    state.touch[0] = 1;
    state.points[POINT.leftHand].set(palmOf(bones).x, shoulder.y - 0.35 - 0.12, 0);
    deep.apply(state);
    const under = shoulder.y - 0.35 - palmOf(bones).y;
    expect(under).toBeGreaterThan(0.05);
    expect(under).toBeLessThan(0.13);
  });

  it('lets a body whose hips are at the water go in, its hand with it', () => {
    const { bones, deep } = hung(55), shoulder = at(bones, BONES.arm.left), palm = palmOf(bones);
    deep.apply(turning(55, 0, shoulder.y - 0.35, 0, DEEP_BODY.goesIn[0]));
    expect(palmOf(bones).distanceTo(palm)).toBe(0);
  });

  it('comes to the hand with no jump as the water rises past it, at 30, 60 and 144 pictures a second', () => {
    for (const rate of [30, 60, 144]) {
      const { bones, deep } = hung(55), local = new Map([...bones].map(([name, bone]) => [name, bone.quaternion.clone()])), shoulder = at(bones, BONES.arm.left);
      let was = palmOf(bones), most = 0;
      for (let n = 0; n <= rate; n += 1) {
        for (const [name, bone] of bones) bone.quaternion.copy(local.get(name)!);
        bones.get(BONES.hips)!.updateMatrixWorld(true);
        deep.apply(turning(55, n / rate, shoulder.y - 0.8 + 0.6 * (n / rate)));
        most = Math.max(most, palmOf(bones).distanceTo(was) * rate);
        was = palmOf(bones);
      }
      // The water rises by 0.6 m/s; the hand goes out as it comes up.
      expect(most).toBeLessThan(2.5);
    }
  });

  it('keeps hip and foot where they are and turns the knee no further than a hip goes', () => {
    const { bones, deep } = hung(60), names = [BONES.upLeg.left, BONES.foot.left, BONES.upLeg.right, BONES.foot.right];
    bones.get(BONES.upLeg.left)!.rotateX(-0.7); bones.get(BONES.leg.left)!.rotateX(1.2); bones.get(BONES.hips)!.updateMatrixWorld(true);
    const before = names.map((name) => [at(bones, name), bones.get(name)!.getWorldQuaternion(new Quaternion())] as const), knee = at(bones, BONES.leg.left);
    const state = turning(60, 0, knee.y + 0.03);
    deep.apply(state);
    names.forEach((name, i) => expect(at(bones, name).distanceTo(before[i][0])).toBeLessThan(1e-6));
    for (const i of [1, 3]) expect(bones.get(names[i])!.getWorldQuaternion(new Quaternion()).angleTo(before[i][1])).toBeLessThan(1e-6);
    expect(at(bones, BONES.leg.left).y).toBeGreaterThanOrEqual(knee.y - 1e-9);
  });
});
