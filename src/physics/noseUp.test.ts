import { Quaternion, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { AttachedRider, type AttachedRiderOptions } from './AttachedRider';
import { BoardBody } from './BoardBody';
import { PlaneWater } from './PlaneWater';
import { StandingBody } from './standingBody';

/**
 * The surfer's angles across the board with the nose stood up (the steep wall of 2026-12-23): `rollRead`, `ankleRead`,
 * `swingAxis`, `bodyRead` and, with them, `bodyBank`. As shipped the deck's roll, the water's tilt and the side swing's axis come from
 * the level heading, which is right while the nose is about level. docs/research/stability/vertical-turn/README.md, step 3.
 */
const RAD = Math.PI / 180;
const H = 1 / 960;
const CURES: Partial<AttachedRiderOptions> = { rollRead: 'board', ankleRead: 'board', swingAxis: 'board', bodyBank: 'hip' };

const BODY = { bodyRead: 'board' } as const;

interface Inner {
  heading: Quaternion; rollAxis: Vector3; waterUp: Vector3; boardSpin: Vector3; position: Vector3; baseWorld: Vector3; legLength: number; swingTorque: number; ownAnkle: number;
  humanBank(h: number, roll: number, rail: number, rollRate: number): void;
  prepareBank(h: number, board: BoardBody): void;
  waterTiltAcross(): number;
  frame(board: BoardBody): void;
  project(impulse: Vector3, h: number, board: BoardBody, out: Vector3): Vector3;
}

interface Pose { nose: number; roll: number; yaw?: number; across?: number; along?: number; spin?: Vector3; water?: Vector3 }

/** The surfer on a board whose nose points `nose`° up, in the level direction `yaw`, rolled `roll`° about its own length; the leg leans `across`° and `along`° off the deck's normal, to the board's left and its nose. */
function posed(options: Partial<AttachedRiderOptions>, { nose, roll, yaw = 40, across = 0, along = 0, spin, water }: Pose): { board: BoardBody; rider: AttachedRider; inner: Inner } {
  const turn = new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), yaw * RAD)
    .multiply(new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), -nose * RAD))
    .multiply(new Quaternion().setFromAxisAngle(new Vector3(0, 0, 1), -roll * RAD));
  const board = new BoardBody();
  const rider = new AttachedRider(board.shape, { phase: 'standing', rider: 'new', feltFrame: 'deck', riderBody: 'two', stanceReach: 'keep', ...options });
  board.place(new Vector3(0, 0.1, 0), turn, new Vector3(0, 0, 6), spin);
  board.attach(rider);
  const inner = rider as unknown as Inner;
  rider.prepare(H, board, new PlaneWater());
  if (across !== 0 || along !== 0) {
    const length = inner.position.distanceTo(inner.baseWorld);
    const lean = new Vector3(Math.tan(across * RAD), 1, Math.tan(along * RAD)).normalize().applyQuaternion(turn);
    inner.position.copy(inner.baseWorld).addScaledVector(lean, length);
    inner.frame(board);
  }
  if (water) inner.waterUp.copy(water).normalize();
  if (spin) inner.boardSpin.copy(spin);
  return { board, rider, inner };
}

/** What `prepareBank` hands the balance: the deck's roll, the rail in the water and the roll's pace. */
function read(options: Partial<AttachedRiderOptions>, pose: Pose): { roll: number; rail: number; rate: number; tilt: number; axis: Vector3; ankle: number } {
  const { board, rider, inner } = posed(options, pose);
  const own = inner.humanBank.bind(rider);
  let said = { roll: Number.NaN, rail: Number.NaN, rate: Number.NaN };
  let ankle = Number.NaN;
  inner.humanBank = (h, roll, rail, rate) => {
    said = { roll, rail, rate };
    ankle = (options.ankleRead ? inner.ownAnkle : rider.bank.angle - roll);
    own(h, roll, rail, rate);
  };
  inner.prepareBank(H, board);
  return { ...said, tilt: inner.waterTiltAcross(), axis: inner.rollAxis.clone(), ankle };
}

/** The turn the side swing alone gives the board in one substep's equations, for 100 N m of swing, over the substep, in the world. */
function swingTurn(options: Partial<AttachedRiderOptions>, pose: Pose): { turn: Vector3; up: Vector3; nose: Vector3 } {
  const { board, rider, inner } = posed(options, pose);
  const rows = (torque: number): Float64Array => {
    inner.swingTorque = torque;
    const rhs = new Float64Array(9);
    rider.coupleStanding(new Float64Array(81), rhs, H);
    return rhs;
  };
  const without = rows(0);
  const withIt = rows(100);
  return {
    turn: new Vector3(withIt[3] - without[3], withIt[4] - without[4], withIt[5] - without[5]).divideScalar(H),
    up: new Vector3(0, 1, 0).applyQuaternion(board.orientation),
    nose: new Vector3(0, 0, 1).applyQuaternion(board.orientation),
  };
}

describe('the surfer on a board with its nose stood up', () => {
  for (const nose of [0, 45, 80]) {
    it(`reads a deck rolled 10° as 10°, with the nose ${nose}° up`, () => {
      const { roll } = read(CURES, { nose, roll: 10 });
      expect(roll / RAD).toBeCloseTo(10, 9);
      // As shipped, over the cosine of the nose.
      expect(read({}, { nose, roll: 10 }).roll).toBeCloseTo(Math.atan(Math.tan(10 * RAD) / Math.cos(nose * RAD)), 9);
    });

    it(`gives a surfer square to the deck no push at the ankles, with the nose ${nose}° up`, () => {
      expect(read(CURES, { nose, roll: 10 }).ankle / RAD).toBeCloseTo(0, 6);
      // Leaning 5° to the board's left, and 25° along it as well: the ankle's angle is the 5°.
      expect(read(CURES, { nose, roll: 10, across: 5 }).ankle / RAD).toBeCloseTo(5, 6);
      expect(read(CURES, { nose, roll: 50, across: 5, along: 25 }).ankle / RAD).toBeCloseTo(5, 6);
    });

    it(`reads a board lying on a rolled wall as flat on the water, with the nose ${nose}° up`, () => {
      const { up } = swingTurn({}, { nose, roll: 10 });
      const { rail, tilt } = read(CURES, { nose, roll: 10, water: up });
      expect(rail / RAD).toBeCloseTo(0, 9);
      expect(tilt / RAD).toBeCloseTo(-10, 9);
    });

    it(`turns the board only about its own length with the side swing, with the nose ${nose}° up`, () => {
      const { turn, up, nose: ahead } = swingTurn(CURES, { nose, roll: 10 });
      expect(turn.dot(up)).toBeCloseTo(0, 9);
      expect(turn.dot(ahead)).toBeCloseTo(100, 9);
      // As shipped, the part about the deck's own upright grows with the nose: 100 N m times its sine (and the roll's cosine).
      const shipped = swingTurn({}, { nose, roll: 10 });
      expect(Math.abs(shipped.turn.dot(shipped.up))).toBeCloseTo(100 * Math.sin(nose * RAD) * Math.cos(10 * RAD), 9);
    });

    it(`counts the whole side swing in the feet's rule, with the nose ${nose}° up`, () => {
      const { board, rider, inner } = posed(CURES, { nose, roll: 10 });
      const weight = rider.mass * 9.81 * H;
      const push = new Vector3(0, weight, 0).applyQuaternion(board.orientation);
      const place = (torque: number): number => {
        inner.swingTorque = torque;
        inner.project(push, H, board, new Vector3());
        return (rider as unknown as { desiredCop: { x: number } }).desiredCop.x;
      };
      const still = place(0);
      const moved = place(40) - still;
      expect(Math.abs(rider.copMoment)).toBeCloseTo(40, 9);
      // 40 N m at one body weight move the pressure asked for by 5.6 cm.
      expect(Math.abs(moved)).toBeCloseTo(40 / (rider.mass * 9.81), 9);
      // And left out of it as shipped.
      const plain = posed({}, { nose, roll: 10 });
      plain.inner.swingTorque = 40;
      plain.inner.project(push, H, plain.board, new Vector3());
      expect(plain.rider.copMoment).toBe(0);
    });
  }

  it('reads the pace of the roll as the roll goes, with the nose up and the board turning every way', () => {
    // One small turn of the board, and the roll before and after it.
    for (const spin of [new Vector3(1.5, 0, 0), new Vector3(0, 2, 0), new Vector3(0, 0, 1), new Vector3(1.2, -2.2, 0.7)]) {
      for (const nose of [0, 45, 70]) {
        const dt = 1e-6;
        const pose = { nose, roll: 25, spin };
        const { board, inner } = posed(CURES, pose);
        const of = (q: Quaternion): number => {
          const ahead = new Vector3(0, 0, 1).applyQuaternion(q), up = new Vector3(0, 1, 0).applyQuaternion(q);
          const side = new Vector3(ahead.z, 0, -ahead.x).normalize();
          return Math.atan2(up.dot(side), up.dot(new Vector3().crossVectors(ahead, side)));
        };
        const w = inner.boardSpin;
        const after = new Quaternion(w.x * dt / 2, w.y * dt / 2, w.z * dt / 2, 1).normalize().multiply(board.orientation);
        expect(read(CURES, pose).rate).toBeCloseTo((of(after) - of(board.orientation)) / dt, 4);
      }
    }
  });

  it('is the shipped surfer to 1e-9 while the nose is level', () => {
    const cured = { rollRead: 'board', swingAxis: 'board' } as const;
    for (const yaw of [-150, 0, 40]) {
      for (const roll of [-55, -10, 0, 10, 55]) {
        for (const [across, along] of [[0, 0], [12, 0], [-8, 25]]) {
          const pose: Pose = { nose: 0, roll, yaw, across, along, spin: new Vector3(0.4, -1.1, 0.9), water: new Vector3(0.3, 1, -0.2) };
          const now = read({}, pose), then = read(cured, pose);
          for (const key of ['roll', 'rail', 'rate', 'tilt', 'ankle'] as const) expect(Math.abs(then[key] - now[key]), `${key} at ${roll}`).toBeLessThan(1e-9);
          expect(then.axis.distanceTo(now.axis)).toBeLessThan(1e-9);
          // The ankle's own reading is the shipped one too, as long as the leg stands square along the board.
          if (along === 0) expect(Math.abs(read({ ...cured, ankleRead: 'board' }, pose).ankle - now.ankle)).toBeLessThan(1e-9);
        }
      }
    }
  });

  it('is reached by the one value of each option and nothing else', () => {
    const made = (options: Record<string, unknown>) => new AttachedRider(new BoardBody().shape, { phase: 'standing', rider: 'new', ...options } as ConstructorParameters<typeof AttachedRider>[1]) as unknown as { readsRoll: boolean; readsAnkle: boolean; swingsOnBoard: boolean; readsBody: boolean };
    for (const v of [undefined, 'on', 'nose', '', true]) {
      const rider = made({ rollRead: v, ankleRead: v, swingAxis: v, bodyRead: v });
      expect([rider.readsRoll, rider.readsAnkle, rider.swingsOnBoard, rider.readsBody], String(v)).toEqual([false, false, false, false]);
    }
    const rider = made({ ...CURES, ...BODY });
    expect([rider.readsRoll, rider.readsAnkle, rider.swingsOnBoard, rider.readsBody]).toEqual([true, true, true, true]);
  });
});

describe('the body on a deck that lies over', () => {
  const frameOf = (options: Partial<AttachedRiderOptions>, pose: Pose) => {
    const { board, rider, inner } = posed(options, pose);
    inner.frame(board);
    const of = rider as unknown as { up: Vector3; across: Vector3; forward: Vector3; target: Vector3; standingBody: StandingBody };
    return { up: of.up.clone(), across: of.across.clone(), forward: of.forward.clone(), target: of.target.clone(), at: inner.position.clone(), lean: of.standingBody.pitch.angle / RAD, deck: new Vector3(0, 1, 0).applyQuaternion(board.orientation), torque: of.standingBody.torque };
  };

  for (const nose of [0, 45, 80]) {
    it(`keeps a surfer who stands square on it on their posture, 85° over and the nose ${nose}° up`, () => {
      const cured = frameOf(BODY, { nose, roll: 85 });
      expect(cured.target.distanceTo(cured.at)).toBeLessThan(1e-9);
      // As shipped the body's frame stops 70° over: 15° off the leg it stands on.
      const shipped = frameOf({}, { nose, roll: 85, across: 0.001 });
      expect(shipped.target.distanceTo(shipped.at)).toBeGreaterThan(0.1);
    });

    it(`is the shipped body to 1e-9 on a deck level across, with the nose ${nose}° up`, () => {
      for (const [across, along] of [[0, 0], [12, 0], [0, 20], [-8, -25]]) {
        const now = frameOf({}, { nose, roll: 0, across, along }), then = frameOf(BODY, { nose, roll: 0, across, along });
        for (const key of ['up', 'across', 'forward', 'target'] as const) expect(then[key].distanceTo(now[key]), key).toBeLessThan(1e-9);
        expect(Math.abs(then.lean - now.lean)).toBeLessThan(1e-9);
        expect(Math.abs(then.torque - now.torque)).toBeLessThan(1e-6);
      }
    });
  }

  it('reads the lean along the board as it is, however far the deck lies over', () => {
    for (const roll of [0, 40, 75]) {
      expect(frameOf(BODY, { nose: 20, roll, along: 10 }).lean).toBeCloseTo(10, 6);
      expect(frameOf({}, { nose: 20, roll, along: 10 }).lean).toBeCloseTo(Math.atan(Math.tan(10 * RAD) / Math.cos(roll * RAD)) / RAD, 6);
    }
  });

  it('asks nothing of the feet for a steady turn, and the shipped answer for a nose that rises', () => {
    // The body held 5° toward the nose of a deck 35° over, for half a second: `yaw` and `pitch` are how fast the board turns with the heading and how fast its nose rises, rad/s.
    const rest = (own: boolean, roll: number, yaw: number, pitch: number): number => {
      const body = new StandingBody();
      const h = 1 / 960;
      for (let n = 0; n < 480; n += 1) {
        const heading = new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), yaw * n * h);
        const board = heading.clone().multiply(new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), -(5 * RAD + pitch * n * h))).multiply(new Quaternion().setFromAxisAngle(new Vector3(0, 0, 1), -roll * RAD));
        const up = new Vector3(0, 1, 0).applyQuaternion(board);
        const lean = new Vector3(0, 1, Math.tan(5 * RAD)).applyQuaternion(board);
        body.measure(heading, up, 0, lean, own ? board : undefined);
        body.prepare(h, 73, 0.7, 73 * 9.81, 0, 0, heading, up, up.clone().multiplyScalar(700));
      }
      return body.rest;
    };
    expect(rest(true, 35, 1.2, 0)).toBeCloseTo(rest(true, 35, 0, 0), 9);
    expect(rest(true, 0, 0, 1.5)).toBeCloseTo(rest(false, 0, 0, 1.5), 9);
    expect(Math.abs(rest(true, 0, 0, 1.5) - rest(true, 0, 0, 0))).toBeGreaterThan(0.01);
  });
});
