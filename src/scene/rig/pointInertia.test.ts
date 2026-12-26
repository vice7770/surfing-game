import { Quaternion, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { POINT_INERTIA_TRAVEL, PointInertia } from './pointInertia';
import { posturePoints } from './posturePoints';
import { RiderMotion } from './riderMotion';
import { POINT, createRiderVisualState, type RiderVisualState } from './riderVisualState';
import { RIG_SWITCHES } from './stanceBlend';

const STEP = 1 / 60;

/** A standing rider on a board at `z` along +z, turned `heading` about the vertical, at `clock`. */
const riding = (z: number, clock: number, heading = 0) => {
  const state = posturePoints('standing', 'regular', new Vector3(0, 0, z), new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), heading), createRiderVisualState());
  state.clock = clock;
  return state;
};

/** The points' speeds against the board, m/s, from one state to the next. */
const speeds = (before: Vector3[], after: RiderVisualState, board: { position: Vector3; inverse: Quaternion }, dt: number) =>
  after.points.map((point, i) => point.clone().sub(board.position).applyQuaternion(board.inverse).distanceTo(before[i]) / dt);
const local = (state: RiderVisualState) => {
  const inverse = state.boardQuaternion.clone().invert();
  return state.points.map((point) => point.clone().sub(state.boardPosition).applyQuaternion(inverse));
};

describe('the point inertia', () => {
  it('carries a drawn foot that jumps on the board, as a limb would move it', () => {
    const inertia = new PointInertia();
    let clock = 0;
    let z = 0;
    for (let i = 0; i < 10; i += 1) inertia.apply(riding((z += 0.1), (clock += STEP)));
    let before = local(riding(z, clock));
    let fastest = 0;
    for (let i = 0; i < 40; i += 1) {
      const state = riding((z += 0.1), (clock += STEP));
      // The drawn rear foot jumps 5 cm along the deck and stays there.
      state.points[POINT.rightFoot].add(new Vector3(0, 0, -0.05).applyQuaternion(state.boardQuaternion));
      inertia.apply(state);
      const now = local(state);
      fastest = Math.max(fastest, ...speeds(before, state, { position: state.boardPosition, inverse: state.boardQuaternion.clone().invert() }, STEP));
      before = now;
      if (i === 39) {
        const settled = riding(z, clock);
        settled.points[POINT.rightFoot].add(new Vector3(0, 0, -0.05));
        expect(state.points[POINT.rightFoot].distanceTo(settled.points[POINT.rightFoot])).toBeLessThan(0.002);
      }
    }
    expect(fastest).toBeLessThan(1.5 * POINT_INERTIA_TRAVEL);
  });

  it('leaves the points moving with the board as they are', () => {
    const inertia = new PointInertia();
    for (let i = 0; i < 60; i += 1) {
      // Gliding at 6 m/s and turning at 1 rad/s.
      const state = riding(i * 0.1, i * STEP, i * STEP);
      const expected = riding(i * 0.1, i * STEP, i * STEP);
      inertia.apply(state);
      state.points.forEach((point, j) => expect(point.distanceTo(expected.points[j])).toBeLessThan(1e-9));
    }
  });

  it('draws a teleport at once', () => {
    const inertia = new PointInertia();
    for (let i = 0; i < 10; i += 1) inertia.apply(riding(i * 0.1, i * STEP));
    const far = riding(40, 10 * STEP);
    const expected = riding(40, 10 * STEP);
    inertia.apply(far);
    far.points.forEach((point, j) => expect(point.distanceTo(expected.points[j])).toBeLessThan(1e-9));
  });

  it('follows a hand swinging between online poses as closely as the poses do', () => {
    // Another player's poses arrive at 20 Hz and are joined by straight lines: the hand turns every 50 ms.
    const inertia = new PointInertia();
    const hand = (t: number) => 0.3 * Math.sin(2 * Math.PI * 1.5 * t);
    const posed = (t: number) => {
      const k = Math.floor(t * 20 + 1e-9);
      return hand(k / 20) + (hand((k + 1) / 20) - hand(k / 20)) * (t * 20 - k);
    };
    let drawn = 0;
    let raw = 0;
    for (let i = 0; i < 240; i += 1) {
      const t = i * STEP;
      const state = riding(0, t);
      const base = state.points[POINT.leftHand].x;
      state.points[POINT.leftHand].x += posed(t);
      inertia.apply(state);
      if (i < 30) continue;
      drawn = Math.max(drawn, Math.abs(state.points[POINT.leftHand].x - base - hand(t)));
      raw = Math.max(raw, Math.abs(posed(t) - hand(t)));
    }
    expect(drawn).toBeLessThan(raw + 0.005);
  });

  it('carries a fall that begins the frame after a start', () => {
    const inertia = new PointInertia();
    const at = (clock: number, phase: 'standing' | 'fallen') => {
      const state = posturePoints('standing', 'regular', new Vector3(200, 0, 50), new Quaternion(), createRiderVisualState());
      state.phase = phase;
      state.clock = clock;
      return state;
    };
    inertia.apply(at(0, 'standing'));
    for (let i = 1; i < 40; i += 1) {
      const state = at(i * STEP, 'fallen');
      const expected = at(i * STEP, 'fallen');
      inertia.apply(state);
      state.points.forEach((point, j) => expect(point.distanceTo(expected.points[j])).toBeLessThan(0.05));
    }
  });

  it('carries the body on the way the board goes as the surfer falls off a board gone over its nose, not the way that board points', () => {
    const inertia = new PointInertia();
    const motion = new RiderMotion();
    // 100 degrees nose down and over: the nose points back while the board still goes forward at 7 m/s, and the surfer with it.
    const over = new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), (100 * Math.PI) / 180);
    for (let i = 0; i < 60; i += 1) {
      const state = posturePoints('standing', 'regular', new Vector3(0, 0, 7 * i * STEP), over, createRiderVisualState());
      Object.assign(state, { heading: Math.PI, phase: i < 30 ? 'standing' : 'fallen', clock: i * STEP });
      motion.update(state, state.clock);
      const pelvis = state.points[POINT.pelvis].clone();
      inertia.apply(state);
      expect(state.points[POINT.pelvis].distanceTo(pelvis), `picture ${i - 30}`).toBeLessThan(0.05);
    }
  });

  it('starts over where a switch would carry the body across the sea (a retry from the water)', () => {
    const inertia = new PointInertia();
    let clock = 0;
    for (let i = 0; i < 10; i += 1) {
      const swimming = riding(0, (clock += STEP));
      swimming.phase = 'fallen';
      inertia.apply(swimming);
    }
    // R: back on the board 2 m away, lying down.
    const back = posturePoints('prone', 'regular', new Vector3(2, 0, 0), new Quaternion(), createRiderVisualState());
    back.clock = clock + STEP;
    const expected = back.points.map((point) => point.clone());
    inertia.apply(back);
    back.points.forEach((point, j) => expect(point.distanceTo(expected[j])).toBeLessThan(1e-9));
  });

  it('with the clips\' movements, carries a hand on its way that jumps alike however fast the pictures come', () => {
    // A hand going up at 4 m/s for a fifth of a second, then in the water a metre away, as in a turn toward the toes: drawn at 60, 30 and 20 a second.
    const drawn = (every: number) => {
      const inertia = new PointInertia();
      const places = new Map<number, Vector3>();
      for (let i = 0; i <= 60; i += every) {
        const state = riding(i * 0.1, i * STEP);
        state.points[POINT.rightHand].add(i <= 24 ? new Vector3(0, 4 * STEP * Math.max(0, i - 12), 0) : new Vector3(0.8, 0.2, 0.3));
        inertia.apply(state);
        places.set(i, local(state)[POINT.rightHand]);
      }
      return places;
    };
    RIG_SWITCHES.bodyMoves = 'clips';
    try {
      const whole = drawn(1);
      for (const every of [2, 3]) for (const [i, place] of drawn(every)) expect(place.distanceTo(whole.get(i)!)).toBeLessThan(0.2);
    } finally {
      RIG_SWITCHES.bodyMoves = undefined;
    }
  });

  it('with the clips\' movements, stands up alike however late the picture that shows it comes', () => {
    // Landing, a hand going at 3 m/s from step 12 on, known by step 17; standing from step 24 on, the ride has it 0.4 m away. One picture comes `gap` steps after step `last`.
    const drawn = (last = 99, gap = 1) => {
      const inertia = new PointInertia();
      const places = new Map<number, Vector3>();
      for (let i = 0; i <= 80; i += 1) {
        if (i > last && i < last + gap) continue;
        const state = riding(i * 0.1, i * STEP);
        state.phase = i < 24 ? 'landing' : 'standing';
        state.phaseBegan = i < 24 ? 0 : 24 * STEP;
        state.points[POINT.rightHand].add(i < 24 ? new Vector3(0, 3 * STEP * Math.max(0, i - 12), 0) : new Vector3(0.3, 0.4, 0.2));
        inertia.apply(state);
        places.set(i, local(state)[POINT.rightHand]);
      }
      return places;
    };
    RIG_SWITCHES.bodyMoves = 'clips';
    try {
      const whole = drawn();
      for (const gap of [3, 6, 9]) for (let last = Math.max(17, 24 - gap); last < 24; last += 1) {
        // Off by no more than a hand goes unseen (2 m/s for 0.1 s), and by more than 5 cm no longer than 0.3 s.
        for (const [i, place] of drawn(last, gap)) if (i > last) expect(place.distanceTo(whole.get(i)!), `${gap} steps after step ${last}, at ${i}`).toBeLessThan(i < last + gap + 18 ? 0.2 : 0.05);
      }
    } finally {
      RIG_SWITCHES.bodyMoves = undefined;
    }
  });

  it('with the clips\' movements, a pop in the picture after a late one is one still', () => {
    // Standing, a hand going at 2 m/s; the ride has it 0.6 m away from step 30 on, and the picture before that comes `gap` steps after the last.
    const drawn = (gap: number) => {
      const inertia = new PointInertia();
      const places = new Map<number, Vector3>();
      for (let i = 0; i <= 70; i += 1) {
        if (i > 29 - gap && i < 29) continue;
        const state = riding(i * 0.1, i * STEP);
        state.phase = 'standing';
        state.points[POINT.rightHand].add(new Vector3(0, 0, 2 * STEP * Math.min(i, 29))).add(i < 30 ? new Vector3() : new Vector3(0.5, 0.2, 0.3));
        inertia.apply(state);
        places.set(i, local(state)[POINT.rightHand]);
      }
      return places;
    };
    RIG_SWITCHES.bodyMoves = 'clips';
    try {
      const whole = drawn(1);
      for (const gap of [3, 6, 9]) for (const [i, place] of drawn(gap)) expect(place.distanceTo(whole.get(i)!), `${gap} steps, at ${i}`).toBeLessThan(0.05);
    } finally {
      RIG_SWITCHES.bodyMoves = undefined;
    }
  });

  it('with the clips\' movements, leaves a body going steadily on where it is as the board stops rolling under it within a step', () => {
    const most = (aside = 0) => {
      const inertia = new PointInertia();
      let [roll, far, first] = [0, 0, 0];
      for (let i = 0; i < 40; i += 1) {
        const state = riding(i * 5.6 * STEP, 1 + i * STEP);
        roll += (i < 8 ? 0 : i < 15 ? 460 : i < 16 ? 110 : i < 24 ? -240 : 0) * (Math.PI / 180) * STEP;
        state.boardQuaternion.setFromAxisAngle(new Vector3(0, 0, 1), roll);
        for (const point of state.points) point.x += i >= 20 ? aside : 0;
        const pelvis = state.points[POINT.pelvis].clone();
        inertia.apply(state);
        const away = state.points[POINT.pelvis].distanceTo(pelvis);
        if (i === 20) first = away;
        far = Math.max(far, away);
      }
      return { far, first };
    };
    const old = most().far;
    RIG_SWITCHES.bodyMoves = 'clips';
    try {
      expect(old).toBeGreaterThan(0.05);
      expect(most().far).toBeLessThan(1e-9);
      // A real switch there is still carried.
      expect(most(0.2).first).toBeGreaterThan(0.17);
    } finally {
      RIG_SWITCHES.bodyMoves = undefined;
    }
  });
});
