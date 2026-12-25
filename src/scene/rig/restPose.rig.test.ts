import { readFileSync } from 'node:fs';
import { Quaternion, Vector3, type Bone } from 'three';
import { afterEach, describe, expect, it } from 'vitest';
import { AttachedRider, type AttachedRiderOptions } from '../../physics/AttachedRider';
import { BoardBody } from '../../physics/BoardBody';
import { PlaneWater } from '../../physics/PlaneWater';
import type { StanceName } from '../../physics/riderPosture';
import type { HeldInput } from './bodyMoves';
import { readGlbSkeleton } from './glbSkeleton';
import { BONES } from './humanoidBones';
import { PosedBody } from './posedBody';
import { RiderMotion } from './riderMotion';
import { POINT, createRiderVisualState } from './riderVisualState';
import { RIG_SWITCHES, restPoseSwitch } from './stanceBlend';

// The resting shape (`POSES.rest`, with `?bodyMoves=clips`) on the game's five surfers, standing on moving water with the owner's rider and rig switches.
const DEG = 180 / Math.PI;
const ACROSS = new Vector3(1, 0, 0);
const SURFERS = ['surfer1', 'surfer2', 'surfer3', 'surfer4', 'surfer5'];
const HIS = { rider: 'new', feltFrame: 'deck', riderBody: 'two', stanceReach: 'keep', plantFloor: '6', cueLater: 'on', legTwist: 'braced', flows: 'three', leanIn: 'quick', comeUp: 'quick', standRise: 'gentle' } as AttachedRiderOptions;
type Rest = 'tall' | undefined;
type Held = Partial<Pick<HeldInput, 'stick' | 'crouch' | 'compress'>>;

/**
 * Rides for `seconds` on flat water, every picture's joints on the board (m), with the world's up. `nose`: the board held at a place with its nose so many
 * degrees up, the body as it was over the feet: how the surfer rests on it.
 */
function ride(id: string, restPose: Rest, { stance = 'regular' as StanceName, backShape = 'human' as 'human' | undefined, nose: laid = undefined as ((t: number) => number) | undefined, held = (() => ({})) as (t: number) => Held, seconds = 2.5 } = {}) {
  Object.assign(RIG_SWITCHES, { turnLead: 'on', turnTrunk: 'into', twistHips: 'whole', bodyMoves: 'clips', restPose, backShape });
  const bytes = readFileSync(`public/assets/surfers/${id}.glb`);
  const { bones } = readGlbSkeleton(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer);
  const file = new Map([...bones].map(([name, bone]: [string, Bone]) => [name, bone.getWorldQuaternion(new Quaternion()).invert()]));
  const board = new BoardBody();
  const lies = new Quaternion();
  board.place(new Vector3(0, board.shape.centerOfMass.y, 0), new Quaternion(), new Vector3(0, 0, 8.5));
  const rider = new AttachedRider(board.shape, { phase: 'standing', stance, ...HIS });
  board.attach(rider);
  const water = new PlaneWater();
  const posed = new PosedBody(bones), motion = new RiderMotion(), state = createRiderVisualState(), inverse = new Quaternion();
  for (let i = 0; i < 18; i += 1) board.step(1 / 60, water);
  const frames = [];
  const as = board.orientation.clone(), flat = as.clone().invert();
  for (let n = 0; n < seconds * 60 && rider.attached; n += 1) {
    const now = { stick: 0, crouch: 0, compress: 0, ...held(n / 60) };
    Object.assign(rider, { steer: now.stick, crouch: now.crouch, compress: now.compress });
    if (laid) board.orientation.copy(as);
    else board.step(1 / 60, water);
    for (let i = 0; i < 7; i += 1) rider.renderPoint(i, board, state.points[i]);
    if (laid) {
      board.orientation.copy(lies.setFromAxisAngle(ACROSS, -laid(n / 60) / DEG));
      // The feet on the deck as it lies now, the body moved with the middle of them.
      const feet = [POINT.leftFoot, POINT.rightFoot].map((i) => state.points[i]), was = feet[0].clone().add(feet[1]).multiplyScalar(0.5);
      for (const foot of feet) foot.sub(board.position).applyQuaternion(flat).applyQuaternion(lies).add(board.position);
      const by = feet[0].clone().add(feet[1]).multiplyScalar(0.5).sub(was);
      state.points.forEach((point, i) => { if (i < 7 && i !== POINT.leftFoot && i !== POINT.rightFoot) point.add(by); });
    }
    const nose = new Vector3(0, 0, 1).applyQuaternion(board.orientation);
    Object.assign(state, { phase: rider.phase, weight: rider.contact.weight, snap: rider.snapping, twist: rider.twist.angle, heading: Math.atan2(nose.x, nose.z), stance, clock: (n + 1) / 60 });
    state.boardPosition.copy(board.position);
    state.boardQuaternion.copy(board.orientation);
    motion.update(state, state.clock);
    state.look = state.steer = rider.reactions.look;
    Object.assign(state.held, now);
    [state.touch[0], state.touch[1]] = [rider.handTouch(0), rider.handTouch(1)];
    posed.update(state);
    inverse.copy(board.orientation).invert();
    const at = (name: string) => bones.get(name)!.getWorldPosition(new Vector3()).sub(board.position).applyQuaternion(inverse);
    const bend = (a: string, b: string, c: string) => at(a).sub(at(b)).angleTo(at(c).sub(at(b))) * DEG;
    const up = new Vector3(0, 1, 0).applyQuaternion(inverse);
    const wrist = (side: 'left' | 'right') => {
      const moved = (name: string) => bones.get(name)!.getWorldQuaternion(new Quaternion()).multiply(file.get(name)!);
      return 2 * Math.acos(Math.min(1, Math.abs(moved(BONES.foreArm[side]).invert().multiply(moved(BONES.hand[side])).w))) * DEG;
    };
    /** The palm's way from the middle of a limb or the trunk, m. */
    const off = (side: 'left' | 'right', a: string, b: string) => {
      const palm = at(BONES.hand[side]).lerp(at(BONES.fingers[side][2][0]), 0.6), from = at(a), way = at(b).sub(from);
      return palm.distanceTo(from.addScaledVector(way, Math.max(0, Math.min(1, palm.clone().sub(from).dot(way) / way.lengthSq()))));
    };
    frames.push({
      t: n / 60, nose: Math.asin(nose.y) * DEG, roll: Math.asin(new Vector3(1, 0, 0).applyQuaternion(board.orientation).y) * DEG, touch: [...state.touch], phase: state.phase, at, trunk: at(BONES.neck).sub(at(BONES.spine[0])).angleTo(up) * DEG, hips: at(BONES.hips), hands: [at(BONES.hand.left), at(BONES.hand.right)],
      knees: (['left', 'right'] as const).map((side) => bend(BONES.upLeg[side], BONES.leg[side], BONES.foot[side])),
      elbows: (['left', 'right'] as const).map((side) => bend(BONES.arm[side], BONES.foreArm[side], BONES.hand[side])),
      wrists: (['left', 'right'] as const).map(wrist),
      clear: (['left', 'right'] as const).map((side) => Math.min(...(['left', 'right'] as const).flatMap((leg) => [off(side, BONES.upLeg[leg], BONES.leg[leg]), off(side, BONES.leg[leg], BONES.foot[leg])]), off(side, BONES.spine[0], BONES.neck) - 0.05)),
    });
  }
  return frames;
}
afterEach(() => Object.assign(RIG_SWITCHES, { turnLead: undefined, turnTrunk: undefined, twistHips: undefined, bodyMoves: undefined, restPose: undefined, backShape: undefined }));

/** Out of a drop: the nose 8 degrees down, then up to 11 in two seconds, and there. */
const OUT = (t: number) => Math.max(-8, Math.min(11, 9.5 * (t - 2) - 8));

describe.each(SURFERS)('%s, nothing held', (id) => {
  const frames = ride(id, undefined, { nose: OUT, seconds: 6 });
  const tall = ride(id, 'tall', { nose: OUT, seconds: 6 });
  const level = frames.findIndex((f) => f.t > 2 && f.nose >= 0);
  it('folds the trunk over the feet, 46 to 50 degrees on a level board and under 40 with the nose 11 up', () => {
    // Five clips at rest: 45 to 55 level, 26 to 40 with the nose up. The older shape: 33 and 12.
    expect(frames[level].trunk).toBeGreaterThan(45.5);
    expect(frames[level].trunk).toBeLessThan(50);
    expect(frames.at(-1)!.nose).toBeCloseTo(11, 6);
    expect(frames.at(-1)!.trunk).toBeGreaterThan(35);
    expect(frames.at(-1)!.trunk).toBeLessThan(40);
    expect(tall[level].trunk).toBeLessThan(34);
    expect(tall.at(-1)!.trunk).toBeLessThan(14);
  });
  it('sits 6 cm lower than the ride has the hips, on bent knees', () => {
    for (const n of [level, frames.length - 1]) {
      expect(tall[n].hips.y - frames[n].hips.y).toBeGreaterThan(0.045);
      expect(tall[n].hips.y - frames[n].hips.y).toBeLessThan(0.07);
      frames[n].knees.forEach((knee, side) => {
        // 124 and 120 on the way through level; the front one bends with the nose up, the rear one with it down.
        expect(knee).toBeGreaterThan(105);
        expect(knee).toBeLessThan(137);
        expect(knee).toBeLessThan(tall[n].knees[side] - 9);
      });
    }
  });
  it('keeps both hands off the body and every joint within its range, one picture after another', () => {
    frames.forEach((f, n) => {
      f.clear.forEach((clear) => expect(clear).toBeGreaterThan(0.3));
      f.elbows.forEach((elbow) => expect(elbow).toBeGreaterThan(100));
      f.elbows.forEach((elbow) => expect(elbow).toBeLessThan(135));
      f.wrists.forEach((wrist) => expect(wrist).toBeLessThan(30));
      if (n > 0) f.hands.forEach((hand, side) => expect(hand.distanceTo(frames[n - 1].hands[side])).toBeLessThan(0.02));
    });
  });
});

describe('the resting shape', () => {
  const during = (held: Held) => (t: number) => (t > 0.8 && t < 1.8 ? held : {});
  it.each([['L2', { crouch: 1 }], ['R2', { compress: 1 }], ['the stick to the toes', { stick: -1 }], ['the stick to the heels', { stick: 1 }]] as [string, Held][])('goes into %s and comes back with no joint past its range and no hand in the body', (_, held) => {
    for (const id of ['surfer1', 'surfer5']) for (const f of ride(id, undefined, { held: during(held), seconds: 3 })) {
      f.knees.forEach((knee) => expect(knee).toBeGreaterThan(35));
      f.knees.forEach((knee) => expect(knee).toBeLessThan(165));
      f.elbows.forEach((elbow) => expect(elbow).toBeGreaterThan(95));
      f.wrists.forEach((wrist) => expect(wrist).toBeLessThan(45));
      f.clear.forEach((clear) => expect(clear).toBeGreaterThan(0.08));
    }
  });
  it('is the same body in Goofy, mirrored', () => {
    const [regular, goofy] = (['regular', 'goofy'] as const).map((stance) => ride('surfer1', undefined, { stance, nose: OUT, seconds: 6 }).at(-1)!);
    const across = (at: Vector3) => at.clone().multiply(new Vector3(-1, 1, 1));
    // The model itself is no mirror of its own to a centimetre.
    for (const name of [BONES.head, BONES.hips]) expect(across(regular.at(name)).distanceTo(goofy.at(name))).toBeLessThan(0.01);
    regular.hands.forEach((hand, side) => expect(across(hand).distanceTo(goofy.hands[1 - side])).toBeLessThan(0.01));
    expect(goofy.trunk).toBeCloseTo(regular.trunk, 0);
  });
});

it('`?restPose=tall` gives the older shape, in the tools only', () => {
  expect(restPoseSwitch('?bodyMoves=clips&restPose=tall', true)).toEqual({ restPose: 'tall' });
  for (const [search, enabled] of [['?restPose=tall', false], ['?bodyMoves=clips', true], ['?restPose=low', true], ['', true]] as const) expect(restPoseSwitch(search, enabled).restPose).toBeUndefined();
});
