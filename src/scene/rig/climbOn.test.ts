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
 * the session. `drawn`: the steps that get a picture.
 */
function climb(visit: (state: ReturnType<typeof createRiderVisualState>, rig: HumanoidRig, session: RideSession, bones: Map<string, Bone>) => void, seconds = 2.5, body?: PosedBody, heading = 0, options: ConstructorParameters<typeof RideSession>[0] = {}, drawn = (_step: number): boolean => true): void {
  const session = new RideSession(options);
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
    if (!drawn(i)) continue;
    writeRiderSnapshot(session, false, rider, new Vector3());
    session.board.position.toArray(board, 0);
    session.board.orientation.toArray(board, 3);
    readRiderSnapshot(rider, board, state);
    state.clock = (i + 1) * STEP;
    if (body) {
      Object.assign(state.held, { stick: 0, crouch: 0, compress: 0 });
      state.phaseBegan = session.rider.attached ? state.clock - session.rider.inPhase : Number.NaN;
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

  it('keeps the hands on the rails while the body comes up between them (`?fallBody=muscles`): the smoothing threw them up beside the neck', () => {
    const before = { ...RIG_SWITCHES };
    const highest = (muscles: boolean): number => {
      Object.assign(RIG_SWITCHES, { bodyMoves: 'clips', backShape: 'human', fallUp: muscles ? 'on' : undefined, fallBody: muscles ? 'muscles' : undefined });
      const bytes = readFileSync('public/assets/surfers/surfer1.glb');
      const { bones } = readGlbSkeleton(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer);
      let most = -Infinity;
      let began = Number.NaN;
      climb((state, _rig, session) => {
        if (!session.rider.climbingOn) { began = state.clock; return; }
        // The first half: the shoulders are still too far off for the arms to reach.
        if (!(state.clock - began > 0.6)) return;
        for (const side of SIDES) {
          const at = session.board.toLocal(bones.get(BONES.hand[side])!.getWorldPosition(new Vector3()), new Vector3());
          const rail = session.board.toLocal(state.points[side === 'left' ? POINT.leftHand : POINT.rightHand], new Vector3());
          most = Math.max(most, at.y - rail.y);
        }
      }, 3, new PosedBody(bones), -2.8, muscles ? { fallUp: 'on', fallBody: 'muscles' } : {});
      return most;
    };
    try {
      expect(highest(true)).toBeLessThan(0.02);
      expect(highest(false)).toBeGreaterThan(0.1);
    } finally {
      Object.assign(RIG_SWITCHES, before);
    }
  });

  it('brings the feet round under the hips onto the deck (`?fallBody=muscles`): laid out at once, a leg went round about the hip as its foot passed it', () => {
    const before = { ...RIG_SWITCHES };
    // The furthest a drawn foot goes about the hips in a thirtieth of a second, m.
    const fastest = (heading: number): number => {
      Object.assign(RIG_SWITCHES, { bodyMoves: 'clips', backShape: 'human', fallUp: 'on', fallBody: 'muscles' });
      const bytes = readFileSync('public/assets/surfers/surfer1.glb');
      const { bones } = readGlbSkeleton(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer);
      const been: Vector3[][] = [];
      let most = 0;
      climb((_state, _rig, session) => {
        const hips = bones.get(BONES.hips)!.getWorldPosition(new Vector3());
        been.push(SIDES.map((side) => bones.get(BONES.foot[side])!.getWorldPosition(new Vector3()).sub(hips)));
        if (session.rider.climbingOn && been.length > 2) for (const i of [0, 1]) most = Math.max(most, been[been.length - 1][i].distanceTo(been[been.length - 3][i]));
      }, 3, new PosedBody(bones), heading, { fallUp: 'on', fallBody: 'muscles' });
      return most;
    };
    try {
      // Turned away from the board, the feet have the longest way round. Laid out at once a foot went 0.49 m, today's goes 0.43.
      expect(fastest(-2.8)).toBeLessThan(0.4);
      for (const heading of [-1.5, 0, 1.5, 2.8]) expect(fastest(heading), `${heading}`).toBeLessThan(0.2);
    } finally {
      Object.assign(RIG_SWITCHES, before);
    }
  });

  it('brings the feet over whichever picture shows the climb first: one that came a step late had them laid at once', () => {
    const before = { ...RIG_SWITCHES };
    Object.assign(RIG_SWITCHES, { bodyMoves: 'clips', backShape: 'human' });
    try {
      for (const heading of [-1.5, 0, 1.5, 2.8]) {
        const feet = [() => true, (step: number) => step % 2 === 0, (step: number) => step % 2 === 1].map((drawn) => {
          const bytes = readFileSync('public/assets/surfers/surfer1.glb');
          const { bones } = readGlbSkeleton(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer);
          const at = new Map<string, Vector3>();
          climb((state, _rig, session) => {
            if (session.rider.climbingOn) at.set(state.clock.toFixed(3), session.board.toLocal(bones.get(BONES.foot.left)!.getWorldPosition(new Vector3()), new Vector3()));
          }, 3, new PosedBody(bones), heading, {}, drawn);
          return at;
        });
        // 30 pictures a second, begun on an even step or an odd one, beside a picture of every step at the same moments: up to 1.5 m off where the one that came late had no way over.
        for (const half of feet.slice(1)) {
          expect(half.size).toBeGreaterThan(20);
          expect(Math.max(...[...half].map(([clock, foot]) => foot.distanceTo(feet[0].get(clock)!))), `${heading}`).toBeLessThan(0.2);
        }
      }
    } finally {
      Object.assign(RIG_SWITCHES, before);
    }
  });
});
