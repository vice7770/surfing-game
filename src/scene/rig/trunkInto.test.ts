import { Quaternion, Vector3 } from 'three';
import { afterEach, describe, expect, it } from 'vitest';
import { AttachedRider, type AttachedRiderOptions } from '../../physics/AttachedRider';
import { BoardBody } from '../../physics/BoardBody';
import { PlaneWater } from '../../physics/PlaneWater';
import type { StanceName } from '../../physics/riderPosture';
import { PosedBody } from './posedBody';
import { createRiderVisualState } from './riderVisualState';
import { RiderMotion } from './riderMotion';
import { RIG_SWITCHES, type RigSwitches } from './stanceBlend';
import { StanceGauge } from './stanceGauge';
import { createTestHumanoid } from './testHumanoid';

// `?flows=three`'s drawn trunk (2026-12-01, the owner riding `?legTwist=braced&flows=three`: "the back fowards to the
// opposite side ... its arcs the other way aroud"; asked what looked weird, "The trunk folding"). His photos: a surfer
// cutting a turn folds forward and into the turn, never away from its inside. On flat water at 8.5 m/s with his
// address, the stance from 0.1 s and the full stick from 0.5 s, the page's switches (`turnLead: 'on'`, the look as the
// stick, the new rider's hips), read every frame from 0.2 s after the stick (the straight ride's
// fold over the toes eased out by then) to 1.1 s.
const STEP = 1 / 60;
const DEG = 180 / Math.PI;
const STICK_AT = 0.5;
const HIS: AttachedRiderOptions = { rider: 'new', feltFrame: 'deck', riderBody: 'two', stanceReach: 'keep', deepen: 'on', plantFloor: '6', cueLater: 'on', legTwist: 'braced', flows: 'three' } as AttachedRiderOptions;

interface Frame { t: number; inside: number; nose: number }

function turn(stance: StanceName, depth: 'compress' | 'crouch' | 'tall', side: number, turnTrunk: RigSwitches['turnTrunk']): Frame[] {
  Object.assign(RIG_SWITCHES, { turnLead: 'on', turnTrunk, twistHips: 'whole' });
  try {
    const board = new BoardBody();
    board.place(new Vector3(0, board.shape.centerOfMass.y, 0), new Quaternion(), new Vector3(0, 0, 8.5));
    const rider = new AttachedRider(board.shape, { phase: 'standing', stance, ...HIS });
    board.attach(rider);
    const water = new PlaneWater();
    for (let i = 0; i < 18; i += 1) board.step(STEP, water);
    const { bones } = createTestHumanoid();
    const body = new PosedBody(bones);
    const gauge = new StanceGauge(bones);
    const state = createRiderVisualState();
    const motion = new RiderMotion();
    const frames: Frame[] = [];
    for (let n = 0; n < Math.round((STICK_AT + 1.1) / STEP) && rider.attached; n += 1) {
      const t = n * STEP;
      Object.assign(rider, { steer: t >= STICK_AT ? side : 0, ...(depth === 'tall' ? {} : { [depth]: t >= 0.1 ? 1 : 0 }) });
      board.step(STEP, water);
      for (let i = 0; i < 7; i += 1) rider.renderPoint(i, board, state.points[i]);
      const nose = new Vector3(0, 0, 1).applyQuaternion(board.orientation);
      Object.assign(state, { phase: rider.phase, weight: rider.contact.weight, snap: rider.snapping, twist: rider.twist.angle, heading: Math.atan2(nose.x, nose.z), stance, clock: t + STEP });
      state.boardPosition.copy(board.position);
      state.boardQuaternion.copy(board.orientation);
      motion.update(state, t + STEP);
      // As the page hands it (`PhysicalMode`): the plan's look as the rig's stick.
      state.look = rider.reactions.look;
      state.steer = state.look;
      body.update(state);
      if (t < STICK_AT + 0.2) continue;
      const level = nose.setY(0).normalize();
      const left = new Vector3().crossVectors(new Vector3(0, 1, 0), level);
      const j = gauge.joints();
      const trunk = j.neck.clone().sub(j.spine);
      // The turn's inside: the way the stick asks (+ turns the board toward its left, the heading growing), not the
      // heading's way so far, which first goes the other way for 0.3-0.5 s (the board's wrong-way start).
      const way = side;
      frames.push({ t, inside: way * Math.atan2(trunk.dot(left), trunk.y) * DEG, nose: Math.atan2(trunk.dot(level), trunk.y) * DEG });
    }
    return frames;
  } finally {
    Object.assign(RIG_SWITCHES, { turnLead: undefined, turnTrunk: undefined, twistHips: undefined });
  }
}

const mean = (values: number[]) => values.reduce((sum, value) => sum + value, 0) / values.length;

afterEach(() => {
  expect(RIG_SWITCHES).toEqual({});
});

describe('`?flows=three`: the drawn trunk folds forward and into every turn (`turnTrunk: \'into\'`)', () => {
  for (const stance of ['regular', 'goofy'] as const) {
    for (const depth of ['compress', 'crouch'] as const) {
      it(`${stance}, ${depth}: toward the turn's inside and toward the nose, both ways`, () => {
        for (const side of [1, -1]) {
          const frames = turn(stance, depth, side, 'into');
          expect(frames.length, `${side}`).toBeGreaterThan(40);
          // Measured: the toes' side 11-60° into the turn, the heels' 0-60° (about 0 only at 0.2 s).
          expect(Math.min(...frames.map((f) => f.inside)), `${side} inside`).toBeGreaterThan(-1);
          expect(mean(frames.map((f) => f.inside)), `${side} inside`).toBeGreaterThan(10);
          // The chest down over the front knee (the owner: "the back stays straight"): by the stance's depth to
          // `forwardDeep` (42°, the coordinator's choice in a 35-50° band; no footage angle may be quoted). Measured,
          // 2026-12-01: 30-41° toward the nose, 39-40° on average (it was 9-26°, 9-17° on average).
          expect(Math.min(...frames.map((f) => f.nose)), `${side} nose`).toBeGreaterThan(25);
          expect(mean(frames.map((f) => f.nose)), `${side} nose`).toBeGreaterThan(35);
          expect(Math.max(...frames.map((f) => f.nose)), `${side} nose`).toBeLessThan(50);
        }
      });
    }
  }

  it('before (`turnTrunk: \'lean\'`): in Crouch the trunk arced out of the heel-side turn and back toward the tail', () => {
    // Regular's heels are the board's left: the stick + turns it there. Measured: 10-22° out of the turn for its
    // first half second, and 0-19° toward the tail.
    const frames = turn('regular', 'crouch', 1, 'lean');
    expect(Math.min(...frames.map((f) => f.inside))).toBeLessThan(-10);
    expect(Math.min(...frames.map((f) => f.nose))).toBeLessThan(0);
  });
});
