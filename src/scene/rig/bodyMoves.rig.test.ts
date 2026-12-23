import { Quaternion, Vector3 } from 'three';
import { afterEach, describe, expect, it } from 'vitest';
import { AttachedRider, type AttachedRiderOptions } from '../../physics/AttachedRider';
import { BoardBody } from '../../physics/BoardBody';
import { PlaneWater } from '../../physics/PlaneWater';
import type { StanceName } from '../../physics/riderPosture';
import { PosedBody } from './posedBody';
import { RiderMotion } from './riderMotion';
import { createRiderVisualState } from './riderVisualState';
import { RIG_SWITCHES, bodyMovesSwitch } from './stanceBlend';
import { StanceGauge } from './stanceGauge';
import { createTestHumanoid } from './testHumanoid';

// `?bodyMoves=clips` on the drawn body (docs/superpowers/specs/2026-12-23-human-movement-design.md): on flat water at 8.5
// m/s with the owner's rider and rig switches, the page's state filled in as `PhysicalMode` does.
const STEP = 1 / 60;
const DEG = 180 / Math.PI;
const HIS = { rider: 'new', feltFrame: 'deck', riderBody: 'two', stanceReach: 'keep', plantFloor: '6', cueLater: 'on', legTwist: 'braced', flows: 'three', leanIn: 'quick', comeUp: 'quick' } as AttachedRiderOptions;
interface Held { stick?: number; crouch?: number; compress?: number }

/** The trunk (toward the nose and toward the toes, degrees from upright) and each hand from the middle of the feet, m, every frame. */
function ride(body: 'clips' | undefined, stance: StanceName, held: (t: number) => Held, seconds: number, touch?: [number, number]) {
  Object.assign(RIG_SWITCHES, { turnLead: 'on', turnTrunk: 'into', twistHips: 'whole', bodyMoves: body });
  try {
    const board = new BoardBody();
    board.place(new Vector3(0, board.shape.centerOfMass.y, 0), new Quaternion(), new Vector3(0, 0, 8.5));
    const rider = new AttachedRider(board.shape, { phase: 'standing', stance, ...HIS });
    board.attach(rider);
    const water = new PlaneWater();
    for (let i = 0; i < 18; i += 1) board.step(STEP, water);
    const { bones } = createTestHumanoid();
    const posed = new PosedBody(bones);
    const gauge = new StanceGauge(bones);
    const state = createRiderVisualState();
    const motion = new RiderMotion();
    const frames = [];
    for (let n = 0; n < Math.round(seconds / STEP) && rider.attached; n += 1) {
      const t = n * STEP;
      const now = { stick: 0, crouch: 0, compress: 0, ...held(t) };
      Object.assign(rider, { steer: now.stick, crouch: now.crouch, compress: now.compress });
      board.step(STEP, water);
      for (let i = 0; i < 7; i += 1) rider.renderPoint(i, board, state.points[i]);
      const nose = new Vector3(0, 0, 1).applyQuaternion(board.orientation);
      Object.assign(state, { phase: rider.phase, weight: rider.contact.weight, snap: rider.snapping, twist: rider.twist.angle, heading: Math.atan2(nose.x, nose.z), stance, clock: t + STEP });
      state.boardPosition.copy(board.position);
      state.boardQuaternion.copy(board.orientation);
      motion.update(state, t + STEP);
      state.look = state.steer = rider.reactions.look;
      Object.assign(state.held, now);
      state.touch[0] = touch?.[0] ?? rider.handTouch(0);
      state.touch[1] = touch?.[1] ?? rider.handTouch(1);
      posed.update(state);
      nose.setY(0).normalize();
      const toes = new Vector3(0, 1, 0).cross(nose).multiplyScalar(stance === 'regular' ? -1 : 1);
      const j = gauge.joints();
      const trunk = j.neck.clone().sub(j.spine);
      frames.push({ t, touch: [...state.touch], nose: Math.atan2(trunk.dot(nose), trunk.y) * DEG, toes: Math.atan2(trunk.dot(toes), trunk.y) * DEG });
    }
    return frames;
  } finally {
    Object.assign(RIG_SWITCHES, { turnLead: undefined, turnTrunk: undefined, twistHips: undefined, bodyMoves: undefined });
  }
}
const last = (frames: { t: number; nose: number }[]) => frames.slice(-30).reduce((sum, f) => sum + f.nose, 0) / 30;

afterEach(() => {
  for (const key of Object.keys(RIG_SWITCHES)) expect(RIG_SWITCHES[key as keyof typeof RIG_SWITCHES]).toBeUndefined();
});

describe('`?bodyMoves=clips`: the address', () => {
  it('is on only for `clips` with the dev tools', () => {
    expect(bodyMovesSwitch('?bodyMoves=clips')).toEqual({ bodyMoves: 'clips' });
    expect(bodyMovesSwitch('?bodyMoves=clips', false)).toEqual({});
    expect(bodyMovesSwitch('?bodyMoves=on')).toEqual({});
    expect(bodyMovesSwitch('')).toEqual({});
  });
});

describe('a resting hand never pulls the trunk', () => {
  for (const stance of ['regular', 'goofy'] as const) {
    it(`${stance}: straight ahead the trunk stands over the hips, no longer back over the tail`, () => {
      expect(last(ride(undefined, stance, () => ({}), 1.5))).toBeLessThan(-15);
      expect(last(ride('clips', stance, () => ({}), 1.5))).toBeGreaterThan(0);
    });
  }
  it('the ride says which hand is at the water: none straight ahead, only the inside one in a deep turn', () => {
    for (const f of ride('clips', 'regular', () => ({ compress: 1 }), 1)) expect(f.touch).toEqual([0, 0]);
    for (const stick of [1, -1]) {
      const frames = ride('clips', 'regular', (t) => ({ compress: 1, stick: t > 0.5 ? stick : 0 }), 1.6);
      const inside = stick > 0 ? 0 : 1;
      expect(Math.max(...frames.map((f) => f.touch[inside]))).toBeGreaterThan(0.5);
      expect(Math.max(...frames.map((f) => f.touch[1 - inside]))).toBe(0);
    }
  });
  it('a hand really at the water still brings the trunk with it', () => {
    const free = last(ride('clips', 'regular', () => ({ compress: 1 }), 1.5));
    const reaching = last(ride('clips', 'regular', () => ({ compress: 1 }), 1.5, [0, 1]));
    expect(Math.abs(reaching - free)).toBeGreaterThan(5);
  });
});

describe('`?bodyMoves=clips`: a board standing on its tail', () => {
  /** Held still in Compress, the surfer and the board turned as one: `pitch` degrees nose up, and `yaw(t)` about the deck's normal. Where the drawn chest faces against the board's own nose, toes and normal, every frame. */
  function stood(pitch: number, yaw: (t: number) => number, seconds = 1.5) {
    Object.assign(RIG_SWITCHES, { turnLead: 'on', turnTrunk: 'into', twistHips: 'whole', bodyMoves: 'clips' });
    try {
      const board = new BoardBody();
      board.place(new Vector3(0, board.shape.centerOfMass.y, 0), new Quaternion(), new Vector3(0, 0, 8.5));
      const rider = new AttachedRider(board.shape, { phase: 'standing', stance: 'regular', ...HIS });
      board.attach(rider);
      const water = new PlaneWater();
      for (let i = 0; i < 90; i += 1) { rider.compress = 1; board.step(STEP, water); }
      const points = Array.from({ length: 7 }, (_, i) => rider.renderPoint(i, board, new Vector3()));
      const { bones } = createTestHumanoid();
      const posed = new PosedBody(bones);
      const gauge = new StanceGauge(bones);
      const state = createRiderVisualState();
      const motion = new RiderMotion();
      const out: { t: number; facing: Vector3; trunk: Vector3 }[] = [];
      for (let n = 0; n < Math.round(seconds / STEP); n += 1) {
        const t = n * STEP;
        const turn = new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), -pitch / DEG).multiply(new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), yaw(t) / DEG));
        points.forEach((p, i) => state.points[i].copy(p).sub(board.position).applyQuaternion(turn).add(board.position));
        const nose = new Vector3(0, 0, 1).applyQuaternion(turn);
        Object.assign(state, { phase: 'standing', weight: 0.5, snap: 0, twist: 0, heading: Math.atan2(nose.x, nose.z), stance: 'regular', clock: t + STEP });
        state.boardPosition.copy(board.position);
        state.boardQuaternion.copy(turn);
        motion.update(state, t + STEP);
        state.look = state.steer = 0;
        Object.assign(state.held, { stick: 0, crouch: 0, compress: 1 });
        posed.update(state);
        const j = gauge.joints();
        out.push({ t, facing: j.chestFacing.clone(), trunk: j.neck.clone().sub(j.spine).normalize() });
      }
      return out;
    } finally {
      Object.assign(RIG_SWITCHES, { turnLead: undefined, turnTrunk: undefined, twistHips: undefined, bodyMoves: undefined });
    }
  }
  it('turns the body as far as the board turns on the face, not many times as far', () => {
    // 78 degrees up, the nose swings 12 degrees across the face in 0.3 s: flattened, that nose swings 45.
    const frames = stood(78, (t) => 12 * Math.max(0, Math.min(1, (t - 0.8) / 0.3)));
    const before = frames.find((f) => f.t >= 0.75)!;
    const turned = before.trunk.angleTo(frames.at(-1)!.trunk) * DEG;
    expect(turned).toBeLessThan(16);
    expect(before.facing.angleTo(frames.at(-1)!.facing) * DEG).toBeLessThan(20);
  });
  it('never flips as the nose passes straight up', () => {
    const frames = stood(90, (t) => 6 * Math.sin(8 * t));
    for (let n = 45; n < frames.length; n += 1) expect(frames[n].trunk.angleTo(frames[n - 1].trunk) * DEG).toBeLessThan(6);
  });
});
