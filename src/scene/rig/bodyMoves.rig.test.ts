import { Quaternion, Vector3 } from 'three';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { PhysicalMode } from '../../game/PhysicalMode';
import { AttachedRider, type AttachedRiderOptions } from '../../physics/AttachedRider';
import { BoardBody } from '../../physics/BoardBody';
import { PlaneWater } from '../../physics/PlaneWater';
import { FRONT_PUMP_ARM_BACK, FRONT_PUMP_ARM_LIFT, FRONT_PUMP_ARM_REACH } from '../../physics/frontPump';
import type { StanceName } from '../../physics/riderPosture';
import { frontPumpSwingNow } from '../../wave/SurfZoneRunner';
import { BONES } from './humanoidBones';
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
function ride(body: 'clips' | undefined, stance: StanceName, held: (t: number) => Held, seconds: number, touch?: [number, number], picture?: { before?(t: number): void; after(bones: ReturnType<typeof createTestHumanoid>['bones'], board: BoardBody): void }) {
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
      picture?.before?.(t);
      posed.update(state);
      picture?.after(bones, board);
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

describe('`?bodyMoves=clips`: its row in the settings', () => {
  const setRow = (on: boolean) => PhysicalMode.prototype.setBodyMoves.call({}, on);
  /** Down into Compress, and a turn each way. */
  const held = (t: number): Held => ({ compress: t > 0.3 ? 1 : 0, stick: t > 0.7 && t < 1.2 ? 1 : t > 1.4 ? -1 : 0 });
  /** Every bone, every picture: its place from the board, m, and its turn in the world. `row` (told the time) sets the row before each picture; without it the switch is `body`, as without a row. */
  function drawn(body: 'clips' | undefined, row?: (t: number) => boolean, seconds = 2) {
    const pictures: { at: number[]; turn: Quaternion }[][] = [];
    if (row) vi.stubGlobal('location', { search: '?rider=new&bodyMoves=clips' });
    try {
      ride(body, 'regular', held, seconds, undefined, {
        before: row && ((t) => setRow(row(t))),
        after: (bones, board) => pictures.push([...bones.values()].map((bone) => {
          bone.updateWorldMatrix(true, false);
          return { at: new Vector3().setFromMatrixPosition(bone.matrixWorld).sub(board.position).toArray(), turn: bone.getWorldQuaternion(new Quaternion()) };
        })),
      });
    } finally {
      vi.unstubAllGlobals();
    }
    expect(pictures).toHaveLength(Math.round(seconds / STEP));
    return pictures;
  }
  type Pictures = ReturnType<typeof drawn>;
  /** The furthest any joint is from the other picture's, m, and any bone turned from it, degrees. */
  const apart = (a: Pictures[number], b: Pictures[number]) => ({
    place: Math.max(...a.map((bone, i) => Math.hypot(...bone.at.map((x, k) => x - b[i].at[k])))),
    turn: Math.max(...a.map((bone, i) => bone.turn.angleTo(b[i].turn) * DEG)),
  });

  it('on draws the switch alone, and off draws no switch, joint for joint', () => {
    const [on, off] = [drawn('clips'), drawn(undefined)];
    expect(on).not.toEqual(off);
    expect(drawn(undefined, () => true)).toEqual(on);
    expect(drawn('clips', () => false)).toEqual(off);
  });

  // The body over the smoothing layer's blend, the hands in or out as after the landing and in a fall. In a turn (1.05 s) the
  // hands are left out: their two ways of being drawn can lie half a turn apart there, and a wrist goes round in a picture.
  it('turned off or on in a ride, the body goes over without a jump and ends as drawn that way all along', () => {
    const [on, off] = [drawn('clips'), drawn(undefined)];
    const names = [...createTestHumanoid().bones.keys()];
    const arms = (picture: Pictures[number]) => picture.filter((_, i) => !/Hand/.test(names[i]));
    for (const at of [0.15, 0.5, 1.05]) {
      for (const [row, end] of [[(t: number) => t < at, off], [(t: number) => t >= at, on]] as const) {
        const changed = drawn(undefined, row).map((picture) => (at > 1 ? arms(picture) : picture));
        const ends = at > 1 ? arms(end.at(-1)!) : end.at(-1)!;
        // At its fastest in a turn the switch alone moves a joint 0.11 m and turns a bone 19 degrees a picture.
        for (let n = 1; n < changed.length; n += 1) {
          const step = apart(changed[n], changed[n - 1]);
          expect(step.place, `${at} s, picture ${n}`).toBeLessThan(0.12);
          expect(step.turn, `${at} s, picture ${n}`).toBeLessThan(20);
        }
        const last = apart(changed.at(-1)!, ends);
        expect(last.place).toBeLessThan(0.1);
        expect(last.turn).toBeLessThan(12);
      }
    }
  });
});

describe('`?bodyMoves=clips`: its row turned while the surfer lies, paddles or gets up', () => {
  /** Every bone of a surfer on flat water, every picture: its place on the board, m, and its turn there. `on`: the switch, told the time; `rise`: when they get up. */
  function lying(on: (t: number) => boolean, { paddle = false, rise = Infinity, seconds = 3 }: { paddle?: boolean; rise?: number; seconds?: number }) {
    Object.assign(RIG_SWITCHES, { turnLead: 'on', turnTrunk: 'into', twistHips: 'whole' });
    try {
      const board = new BoardBody();
      board.place(new Vector3(0, board.shape.centerOfMass.y, 0), new Quaternion(), new Vector3(0, 0, 1.5));
      const rider = new AttachedRider(board.shape, { phase: 'prone', stance: 'regular', ...HIS });
      board.attach(rider);
      const water = new PlaneWater();
      const { bones } = createTestHumanoid();
      const posed = new PosedBody(bones);
      const state = createRiderVisualState();
      const motion = new RiderMotion();
      const names = [...bones.keys()];
      const inverse = new Quaternion();
      const pictures = [];
      for (let n = 1; n < seconds / STEP; n += 1) {
        const t = n * STEP;
        rider.paddle = paddle && t < rise;
        if (Math.abs(t - rise) < STEP / 2) rider.popUp();
        board.step(STEP, water);
        for (let i = 0; i < 7; i += 1) rider.renderPoint(i, board, state.points[i]);
        RIG_SWITCHES.bodyMoves = on(t) ? 'clips' : undefined;
        Object.assign(state, { phase: rider.phase, stroking: rider.paddle ? 1 : 0, clock: t, stance: 'regular', phaseBegan: on(t) ? t - rider.inPhase : Number.NaN });
        Object.assign(state.stroke, rider.paddleStroke);
        Object.assign(state.held, { stick: 0, crouch: 0, compress: 0 });
        state.boardPosition.copy(board.position);
        state.boardQuaternion.copy(board.orientation);
        motion.update(state, t);
        posed.update(state);
        inverse.copy(board.orientation).invert();
        pictures.push({ t, phase: state.phase, bones: names.map((name) => ({ name, at: bones.get(name)!.getWorldPosition(new Vector3()).sub(board.position).applyQuaternion(inverse), turn: bones.get(name)!.getWorldQuaternion(new Quaternion()).premultiply(inverse) })) });
      }
      return pictures;
    } finally {
      Object.assign(RIG_SWITCHES, { turnLead: undefined, turnTrunk: undefined, twistHips: undefined, bodyMoves: undefined });
    }
  }
  type Pictures = ReturnType<typeof lying>;
  /** The most each bone turns in a picture between two moments, degrees, and goes, m. */
  const most = (pictures: Pictures, from: number, to: number) => {
    const out = new Map<string, { turn: number; go: number; t: number }>();
    pictures.forEach((p, n) => {
      if (n === 0 || p.t < from || p.t > to) return;
      p.bones.forEach((b, i) => {
        const was = pictures[n - 1].bones[i];
        const of = out.get(b.name) ?? { turn: 0, go: 0, t: 0 };
        const turn = b.turn.angleTo(was.turn) * DEG;
        if (turn > of.turn) of.t = p.t;
        out.set(b.name, { turn: Math.max(of.turn, turn), go: Math.max(of.go, b.at.distanceTo(was.at)), t: of.t });
      });
    });
    return out;
  };
  for (const [name, how, moments] of [
    ['lying still', {}, [1.2, 1.7]],
    ['paddling', { paddle: true }, [1.2, 1.5, 1.8]],
    ['getting up', { rise: 1, seconds: 3.2 }, [1.1, 1.4, 1.65, 1.9, 2.05, 2.25]],
  ] as const) {
    it(`${name}: no bone turns over 20 degrees a picture that neither way of drawing turns so`, () => {
      const [on, off] = [lying(() => true, how), lying(() => false, how)];
      const list: string[] = [];
      for (const at of moments) for (const turned of ['on', 'off'] as const) {
        const changed = lying((t) => (t >= at - 1e-9) === (turned === 'on'), how);
        const [a, b, c] = [changed, on, off].map((p) => most(p, at - 0.02, at + 0.65));
        for (const [bone, { turn, go, t }] of a) {
          if (turn > Math.max(20, 1.1 * Math.max(b.get(bone)!.turn, c.get(bone)!.turn))) list.push(`${turned} at ${at}: ${bone} ${turn.toFixed(0)} at ${t.toFixed(2)} (${b.get(bone)!.turn.toFixed(0)}, ${c.get(bone)!.turn.toFixed(0)}), ${(100 * go).toFixed(0)} cm`);
        }
      }
      expect(list).toEqual([]);
    });
  }
});

describe('`?bodyMoves=clips`: the front pump swings the arms', () => {
  /** The owner's leg-driven press at 0.6 s and at 1.4 s, on flat water; each hand from its shoulder on the board's axes, m (`swing` in place of the ride's own, to draw the same ride without it). */
  function pumped(stance: StanceName, held: Held, swing?: number) {
    Object.assign(RIG_SWITCHES, { turnLead: 'on', turnTrunk: 'into', twistHips: 'whole', bodyMoves: 'clips' });
    try {
      const board = new BoardBody();
      board.place(new Vector3(0, board.shape.centerOfMass.y, 0), new Quaternion(), new Vector3(0, 0, 8.5));
      const rider = new AttachedRider(board.shape, { phase: 'standing', stance, ...HIS, frontPump: 'legs' });
      board.attach(rider);
      const water = new PlaneWater();
      const { bones } = createTestHumanoid();
      const posed = new PosedBody(bones);
      const state = createRiderVisualState();
      const motion = new RiderMotion();
      const front = stance === 'regular' ? 'left' : 'right';
      const rear = stance === 'regular' ? 'right' : 'left';
      const at = (name: string) => bones.get(name)!.getWorldPosition(new Vector3());
      const frames = [];
      for (let n = 0; n < 135; n += 1) {
        const t = n * STEP;
        Object.assign(rider, { steer: 0, crouch: held.crouch ?? 0, compress: held.compress ?? 0 });
        if (n === 36 || n === 84) rider.pressFrontPump();
        board.step(STEP, water);
        for (let i = 0; i < 7; i += 1) rider.renderPoint(i, board, state.points[i]);
        Object.assign(state, { phase: rider.phase, weight: rider.contact.weight, snap: rider.snapping, twist: rider.twist.angle, heading: 0, stance, clock: t + STEP });
        state.boardPosition.copy(board.position);
        state.boardQuaternion.copy(board.orientation);
        motion.update(state, t + STEP);
        Object.assign(state.held, { stick: 0, crouch: held.crouch ?? 0, compress: held.compress ?? 0 });
        state.touch.fill(0);
        const pump = frontPumpSwingNow(rider);
        state.pumpSwing = swing ?? pump;
        const inverse = board.orientation.clone().invert();
        const ride = [front, rear].map((side) => state.points[side === 'left' ? 3 : 4].clone().sub(board.position).applyQuaternion(inverse).z);
        posed.update(state);
        bones.get(BONES.hips)!.updateWorldMatrix(true, true);
        frames.push({ t, pump, ride, hands: ([front, rear] as const).map((side) => at(BONES.hand[side]).sub(at(BONES.arm[side])).applyQuaternion(inverse)) });
      }
      return frames;
    } finally {
      Object.assign(RIG_SWITCHES, { turnLead: undefined, turnTrunk: undefined, twistHips: undefined, bodyMoves: undefined });
    }
  }
  for (const stance of ['regular', 'goofy'] as const) for (const [name, held] of [['nothing', {}], ['Compress', { compress: 1 }], ['Crouch', { crouch: 1 }]] as const) {
    it(`${stance}, ${name} held: each hand as far from its own place as the ride swings it, taking turns, with no jump`, () => {
      const drawn = pumped(stance, held);
      const still = pumped(stance, held, 0);
      const middle = (sign: number) => drawn.reduce((best, f, n) => (f.pump * sign > drawn[best].pump * sign ? n : best), 0);
      const presses = [middle(1), middle(-1)];
      expect(drawn[presses[0]].pump).toBeGreaterThan(0.99);
      expect(drawn[presses[1]].pump).toBeLessThan(-0.99);
      for (const n of presses) for (const hand of [0, 1]) {
        const swing = drawn[n].pump * (hand === 0 ? 1 : -1);
        // The ride's own hand really goes that way.
        expect(Math.sign(drawn[n].ride[hand] - drawn[30].ride[hand])).toBe(Math.sign(swing));
        // In Crouch the front hand goes back round the front shin.
        if (name === 'Crouch' && hand === 0 && swing < 0) continue;
        const goal = still[n].hands[hand].clone().add(new Vector3(0, FRONT_PUMP_ARM_LIFT * Math.max(0, swing), FRONT_PUMP_ARM_REACH * (swing > 0 ? swing : FRONT_PUMP_ARM_BACK * swing)));
        // Past the arm's reach, the hand on the line there.
        const reach = drawn[n].hands[hand].length();
        const short = goal.length() > reach;
        expect(drawn[n].hands[hand].distanceTo(short ? goal.clone().setLength(reach) : goal), `hand ${hand}`).toBeLessThan(0.02);
        expect(goal.distanceTo(drawn[n].hands[hand]), `hand ${hand}`).toBeLessThan(0.05);
      }
      for (let n = 31; n < drawn.length; n += 1) for (const hand of [0, 1]) {
        expect(drawn[n].hands[hand].distanceTo(drawn[n - 1].hands[hand]), `${drawn[n].t.toFixed(2)} s`).toBeLessThan(0.04);
      }
    });
  }
  it('with no pump running, or nothing known of one, draws the same to the bit', () => {
    const none = pumped('regular', {}, 0);
    pumped('regular', {}, Number.NaN).forEach((f, n) => f.hands.forEach((hand, k) => expect(hand.toArray()).toEqual(none[n].hands[k].toArray())));
  });
});

describe('`?bodyMoves=clips` switched during a ride', () => {
  /** The most a bone of the arms turns against the board in one picture, degrees, from the switch (at `at` s, on or off) on: a hard turn held from 0.5 s. */
  function switched(on: boolean, at: number, stick: number) {
    Object.assign(RIG_SWITCHES, { turnLead: 'on', turnTrunk: 'into', twistHips: 'whole' });
    try {
      const board = new BoardBody();
      board.place(new Vector3(0, board.shape.centerOfMass.y, 0), new Quaternion(), new Vector3(0, 0, 8.5));
      const rider = new AttachedRider(board.shape, { phase: 'standing', stance: 'regular', ...HIS });
      board.attach(rider);
      const water = new PlaneWater();
      const { bones } = createTestHumanoid();
      const posed = new PosedBody(bones);
      const state = createRiderVisualState();
      const motion = new RiderMotion();
      const names = (['left', 'right'] as const).flatMap((side) => [BONES.arm[side], BONES.foreArm[side], BONES.hand[side]]);
      let before: Quaternion[] | undefined;
      let most = 0;
      for (let n = 0; n < Math.round((at + 0.7) / STEP) && rider.attached; n += 1) {
        const t = n * STEP;
        RIG_SWITCHES.bodyMoves = t >= at === on ? 'clips' : undefined;
        const held = { stick: t > 0.5 ? stick : 0, crouch: 0, compress: 1 };
        Object.assign(rider, { steer: held.stick, crouch: 0, compress: 1 });
        board.step(STEP, water);
        for (let i = 0; i < 7; i += 1) rider.renderPoint(i, board, state.points[i]);
        const nose = new Vector3(0, 0, 1).applyQuaternion(board.orientation);
        Object.assign(state, { phase: rider.phase, weight: rider.contact.weight, snap: rider.snapping, twist: rider.twist.angle, heading: Math.atan2(nose.x, nose.z), stance: 'regular', clock: t + STEP });
        state.boardPosition.copy(board.position);
        state.boardQuaternion.copy(board.orientation);
        motion.update(state, t + STEP);
        state.look = state.steer = rider.reactions.look;
        Object.assign(state.held, held);
        state.touch[0] = rider.handTouch(0);
        state.touch[1] = rider.handTouch(1);
        posed.update(state);
        const inverse = board.orientation.clone().invert();
        const now = names.map((name) => bones.get(name)!.getWorldQuaternion(new Quaternion()).premultiply(inverse));
        if (before && t >= at - 1e-9) now.forEach((q, i) => { most = Math.max(most, q.angleTo(before![i]) * DEG); });
        before = now;
      }
      return most;
    } finally {
      Object.assign(RIG_SWITCHES, { turnLead: undefined, turnTrunk: undefined, twistHips: undefined, bodyMoves: undefined });
    }
  }
  for (const on of [true, false]) {
    it(`${on ? 'on' : 'off'}: no arm or hand spins round`, () => {
      for (const stick of [1, -1]) for (const at of [0.3, 0.7, 0.9, 1.1, 1.3]) expect(switched(on, at, stick), `stick ${stick} at ${at} s`).toBeLessThan(40);
    });
  }
});
