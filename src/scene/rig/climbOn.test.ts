import { readFileSync } from 'node:fs';
import { Quaternion, Vector3, type Bone } from 'three';
import { describe, expect, it } from 'vitest';
import { PlaneWater } from '../../physics/PlaneWater';
import { RideSession, type RideInput } from '../../physics/RideSession';
import { RIDER_SNAPSHOT, SWIM_BITS, writeRiderSnapshot } from '../../wave/SurfZoneRunner';
import { HumanoidRig } from './HumanoidRig';
import { readGlbSkeleton } from './glbSkeleton';
import { BONES } from './humanoidBones';
import { PosedBody } from './posedBody';
import { RiderMotion } from './riderMotion';
import { POINT, createRiderVisualState, readRiderSnapshot } from './riderVisualState';
import { RIG_SWITCHES } from './stanceBlend';
import { createTestHumanoid } from './testHumanoid';

const STEP = 1 / 60;
const idle: RideInput = { paddle: false, popUp: false, steer: 0 };
const SIDES = ['left', 'right'] as const;

/**
 * A swimmer floating beside its board, grabbing it and climbing on (swim-back, 2026-10-29): each step's drawn state,
 * as the page reads it from the snapshot, solved by the rig, or drawn as the game draws the surfer (`body`). `visit` sees the state, the rig and
 * the session.
 */
function climb(visit: (state: ReturnType<typeof createRiderVisualState>, rig: HumanoidRig, session: RideSession, bones: Map<string, Bone>) => void, seconds = 2.5, body?: PosedBody, heading = 0): void {
  const session = new RideSession();
  const water = new PlaneWater({ depth: 3 });
  session.reset(new Vector3(), 0, water);
  session.separate('balance');
  for (let i = 0; i < 180; i += 1) session.step(STEP, water, idle);
  const torso = session.surfer.getPartPosition('torso', new Vector3());
  session.board.place(new Vector3(torso.x + 0.5, session.board.shape.centerOfMass.y - 0.03, torso.z), new Quaternion());
  session.surfer.heading = heading;
  const { bones } = createTestHumanoid();
  const rig = body?.rig ?? new HumanoidRig(bones);
  const motion = new RiderMotion();
  const state = createRiderVisualState();
  const rider = new Float64Array(RIDER_SNAPSHOT.length);
  const board = new Float64Array(8);
  for (let i = 0; i < Math.round(seconds / STEP); i += 1) {
    session.step(STEP, water, { ...idle, popUp: i === 0 });
    writeRiderSnapshot(session, false, rider, new Vector3());
    session.board.position.toArray(board, 0);
    session.board.orientation.toArray(board, 3);
    readRiderSnapshot(rider, board, state);
    state.clock = (i + 1) * STEP;
    if (body) {
      Object.assign(state.held, { stick: 0, crouch: 0, compress: 0 });
      motion.update(state, state.clock);
      body.update(state);
    } else rig.solve(state);
    visit(state, rig, session, bones);
  }
}

describe('the drawn climb back onto the board (swim-back)', () => {
  it('carries the snapshot\'s climbing bit while the physics climbs, and only then', () => {
    let climbing = 0;
    climb((state, _rig, session) => {
      expect(state.swim.climbing).toBe(session.rider.climbingOn);
      if (state.swim.climbing) climbing += 1;
    });
    expect(climbing).toBeGreaterThan(50);
    expect(SWIM_BITS.climbing).toBe(8);
  });

  it('draws the body coming on from the water as the physics carries it: the hips by their point, the hands on the rails', () => {
    let seen = 0;
    climb((state, rig, session) => {
      if (!session.rider.climbingOn) return;
      seen += 1;
      // The drawn hips stay with the physics' pelvis through the climb, from beside the board in the water up onto the
      // deck (no snap onto it as it begins; measured within 5 cm).
      const hips = rig.joints.hip.left.clone().lerp(rig.joints.hip.right, 0.5);
      expect(hips.distanceTo(state.points[POINT.pelvis]), `at ${state.clock.toFixed(2)} s`).toBeLessThan(0.12);
      // The wrists on the rails, where the physics puts the hands.
      for (const side of SIDES) {
        const hand = state.points[side === 'left' ? POINT.leftHand : POINT.rightHand];
        expect(rig.joints.wrist[side].distanceTo(hand), `${side} at ${state.clock.toFixed(2)} s`).toBeLessThan(0.1);
      }
    });
    expect(seen).toBeGreaterThan(50);
  });

  it('keeps the thighs in their sockets as the body rolls over onto the deck (`?turnOver=together`)', () => {
    // How far a thigh is turned about its own length against the hips, degrees (the test skeleton rests unturned).
    const most = () => {
      let turned = 0;
      climb((_state, _rig, session, bones) => {
        if (!session.rider.climbingOn) return;
        const hips = bones.get(BONES.hips)!.getWorldQuaternion(new Quaternion()).invert();
        for (const side of SIDES) {
          const thigh = hips.clone().multiply(bones.get(BONES.upLeg[side])!.getWorldQuaternion(new Quaternion()));
          turned = Math.max(turned, (2 * Math.atan2(Math.abs(thigh.y), Math.abs(thigh.w)) * 180) / Math.PI);
        }
      }, 2.5, undefined, 4);
      return turned;
    };
    expect(most()).toBeGreaterThan(95);
    RIG_SWITCHES.turnOver = 'together';
    try {
      expect(most()).toBeLessThan(80);
    } finally {
      RIG_SWITCHES.turnOver = undefined;
    }
  });

  it('takes the legs round with the hips as the body rolls over, without throwing a foot round it (`?turnOver=together`)', () => {
    const before = { ...RIG_SWITCHES };
    Object.assign(RIG_SWITCHES, { bodyMoves: 'clips', backShape: 'human', turnOver: 'together' });
    try {
      const { bones } = createTestHumanoid();
      const was = new Map<string, Vector3>();
      let most = 0;
      climb(() => {
        const hips = bones.get(BONES.hips)!.getWorldPosition(new Vector3());
        for (const side of SIDES) {
          const foot = bones.get(BONES.foot[side])!.getWorldPosition(new Vector3()).sub(hips);
          most = Math.max(most, was.get(side)?.distanceTo(foot) ?? 0);
          was.set(side, foot);
        }
      }, 3, new PosedBody(bones), -2.6);
      // A jump of the hips taken for their motion moved it 0.67 m in one picture.
      expect(most).toBeLessThan(0.35);
    } finally {
      Object.assign(RIG_SWITCHES, before);
    }
  });

  it('ends lying on the deck', () => {
    let last: Vector3 | undefined;
    let deck = 0;
    climb((_state, rig, session) => {
      if (session.rider.attached && !session.rider.climbingOn) {
        last = rig.joints.hip.left.clone().lerp(rig.joints.hip.right, 0.5);
        deck = session.board.position.y;
      }
    }, 3);
    expect(last).toBeDefined();
    expect(Math.abs(last!.y - deck)).toBeLessThan(0.35);
  });

  it('brings the head round by the front as the body turns over, not from one shoulder to the other in one picture (`?backShape=human`)', () => {
    const before = { ...RIG_SWITCHES };
    Object.assign(RIG_SWITCHES, { bodyMoves: 'clips', backShape: 'human' });
    try {
      // Swimming the other way round from the board, the body turns over onto it.
      for (const id of ['surfer1', 'surfer3']) {
        const bytes = readFileSync(`public/assets/surfers/${id}.glb`);
        const { bones } = readGlbSkeleton(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer);
        const head = bones.get(BONES.head)!;
        let was: Quaternion | undefined;
        let most = 0;
        climb(() => {
          const now = head.getWorldQuaternion(new Quaternion());
          if (was) most = Math.max(most, (now.angleTo(was) * 180) / Math.PI);
          was = now;
        }, 3, new PosedBody(bones), -2.8);
        expect(most, id).toBeLessThan(30);
      }
    } finally {
      Object.assign(RIG_SWITCHES, before);
    }
  });
});
