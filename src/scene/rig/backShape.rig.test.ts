import { readFileSync } from 'node:fs';
import { Quaternion, Vector3, type Bone } from 'three';
import { afterEach, describe, expect, it } from 'vitest';
import { STANCE_RECIPES, drawnRecipe } from '../../dev/ridingPoses';
import type { StanceName } from '../../physics/riderPosture';
import { HumanoidRig } from './HumanoidRig';
import { readGlbSkeleton } from './glbSkeleton';
import { BONES } from './humanoidBones';
import { PosedBody } from './posedBody';
import { RIG_SWITCHES } from './stanceBlend';

// `?backShape=human` on the game's five surfers (`backShape.ts`).
const DEG = 180 / Math.PI;
const SURFERS = ['surfer1', 'surfer2', 'surfer3', 'surfer4', 'surfer5'];
const BACKS = [BONES.hips, ...BONES.spine, BONES.neck];
const place = (bone: Bone) => bone.getWorldPosition(new Vector3());

function surfer(id: string) {
  const bytes = readFileSync(`public/assets/surfers/${id}.glb`);
  const { bones } = readGlbSkeleton(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer);
  const rest = new Map(BACKS.map((name) => [name, bones.get(name)!.getWorldQuaternion(new Quaternion())]));
  const left = place(bones.get(BONES.upLeg.left)!).sub(place(bones.get(BONES.upLeg.right)!)).normalize();
  /** The upper of two joints against the lower, from how they stand in the file: forward +, degrees; and the whole turn between them. */
  const bent = (lower: string, upper: string) => {
    const moved = (name: string) => bones.get(name)!.getWorldQuaternion(new Quaternion()).multiply(rest.get(name)!.clone().invert());
    const turn = moved(lower).invert().multiply(moved(upper));
    if (turn.w < 0) turn.set(-turn.x, -turn.y, -turn.z, -turn.w);
    const angle = 2 * Math.acos(Math.min(1, turn.w));
    return { forward: angle < 1e-6 ? 0 : (new Vector3(turn.x, turn.y, turn.z).dot(left) / Math.sin(angle / 2)) * angle * DEG, whole: angle * DEG };
  };
  return { bones, bent };
}

/** The named pose drawn: the back's joints, the trunk's line, and where the neck and the balls of the feet are. */
function drawn(id: string, name: string, stance: StanceName, shape: 'human' | undefined) {
  const { bones, bent } = surfer(id);
  Object.assign(RIG_SWITCHES, { bodyMoves: 'clips', backShape: shape });
  const body = new PosedBody(bones);
  drawnRecipe(STANCE_RECIPES[name], stance, new Vector3(0, 0.03, 0), (world) => {
    const turn = Number.isFinite(world.steer) ? world.steer : 0;
    Object.assign(world.held, { stick: Math.abs(turn) > 0.05 ? Math.sign(turn) : 0, crouch: 0, compress: /compress|hand/.test(name) ? 1 : 0 });
    body.update(world);
  });
  const base = place(bones.get(BONES.spine[0])!), neck = place(bones.get(BONES.neck)!);
  return { joints: [0, 1, 2].map((i) => bent(BACKS[i], BACKS[i + 1])), back: bent(BONES.hips, BONES.spine[2]), line: neck.clone().sub(base).normalize(), neck, feet: [place(bones.get(BONES.toe.left)!), place(bones.get(BONES.toe.right)!)] };
}

describe('the drawn back (`?backShape=human`)', () => {
  afterEach(() => Object.assign(RIG_SWITCHES, { bodyMoves: undefined, backShape: undefined }));

  it.each(SURFERS)('%s: along one upright line it stands as in the file', (id) => {
    const { bones, bent } = surfer(id);
    const rig = new HumanoidRig(bones) as unknown as { shapeBack(): void; orient(name: string, direction: Vector3, hint: Vector3): void };
    const up = new Vector3().subVectors(place(bones.get(BONES.neck)!), place(bones.get(BONES.spine[0])!)).normalize();
    const lay = (shape: 'human' | undefined) => {
      RIG_SWITCHES.backShape = shape;
      rig.shapeBack();
      for (const name of BACKS) rig.orient(name, up, new Vector3(0, 0, 1));
      return Math.max(...[0, 1, 2, 3].map((i) => bent(BACKS[i], BACKS[i + 1]).whole));
    };
    expect(lay('human')).toBeLessThan(1);
    // Every pose until now had them on one straight line.
    expect(lay(undefined)).toBeGreaterThan(15);
  });

  const named = ['trim', 'compress-frontside', 'compress-backside', 'drop', 'top-turn-frontside', 'cutback-frontside'];
  describe.each(['regular', 'goofy'] as const)('%s', (stance) => {
    it.each(SURFERS)('%s: round forward low down, no joint past what it can, the trunk and the feet where they were', (id) => {
      for (const name of named) {
        const today = drawn(id, name, stance, undefined);
        const now = drawn(id, name, stance, 'human');
        for (const joint of now.joints) expect(joint.whole, name).toBeLessThan(45);
        expect(now.joints[2].forward, name).toBeGreaterThan(-10);
        expect(now.back.forward, name).toBeGreaterThan(-5);
        expect(now.back.forward, name).toBeLessThan(90);
        expect(now.line.angleTo(today.line) * DEG, name).toBeLessThan(2);
        expect(now.neck.distanceTo(today.neck), name).toBeLessThan(0.03);
        now.feet.forEach((foot, i) => expect(foot.distanceTo(today.feet[i]), name).toBeLessThan(0.01));
      }
    });
  });
});
