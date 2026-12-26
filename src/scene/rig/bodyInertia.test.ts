import { Quaternion, Vector3, type Bone } from 'three';
import { describe, expect, it } from 'vitest';
import { BodyInertia, INERTIA_TURN } from './bodyInertia';
import { BONES } from './humanoidBones';
import { HumanoidRig } from './HumanoidRig';
import { posturePoints } from './posturePoints';
import { createRiderVisualState, type RiderVisualState } from './riderVisualState';
import { RIG_SWITCHES, turnOverSwitch } from './stanceBlend';
import { createTestHumanoid } from './testHumanoid';

const STEP = 1 / 60;

/** A rig and its inertia on the test humanoid, and the bones it drives. */
function body() {
  const { bones } = createTestHumanoid();
  const rig = new HumanoidRig(bones);
  const inertia = new BodyInertia(bones);
  const hips = bones.get(BONES.hips)!;
  const driven = [...bones.values()].filter((bone) => !bone.name.includes('Hand') || bone.name.endsWith('Hand'));
  const draw = (state: RiderVisualState) => {
    rig.solve(state);
    inertia.apply(state);
    hips.updateMatrixWorld(true);
  };
  const rotations = () => driven.map((bone) => bone.getWorldQuaternion(new Quaternion()));
  return { bones, hips, draw, rotations };
}

const posture = (phase: 'standing' | 'prone', at = new Vector3(), clock = 0, heading = 0) => {
  const state = posturePoints(phase, 'regular', at, new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), heading), createRiderVisualState());
  state.clock = clock;
  return state;
};

const fastest = (before: Quaternion[], after: Quaternion[], dt: number) =>
  Math.max(...after.map((q, i) => 2 * Math.acos(Math.min(1, Math.abs(q.dot(before[i]))))), 0) / dt;

describe('the body inertia', () => {
  it('carries a switch as an offset that decays, no bone turning faster than a limb', () => {
    const { draw, rotations } = body();
    let clock = 0;
    for (let i = 0; i < 10; i += 1) draw(posture('standing', new Vector3(), (clock += STEP)));
    let before = rotations();
    let most = 0;
    // Standing to lying in one frame: the whole body turns over (about 3 rad), most of it within 0.5 s at no more
    // than a limb's turn, the critically damped tail within 1° by 1.5 s.
    for (let i = 0; i < 90; i += 1) {
      draw(posture('prone', new Vector3(), (clock += STEP)));
      const now = rotations();
      most = Math.max(most, fastest(before, now, STEP));
      before = now;
    }
    expect(most).toBeLessThan(1.5 * INERTIA_TURN);
    // Settled on the new pose.
    const { draw: plain, rotations: goal } = body();
    plain(posture('prone', new Vector3(), 2));
    const settled = goal();
    rotations().forEach((q, i) => expect(2 * Math.acos(Math.min(1, Math.abs(q.dot(settled[i]))))).toBeLessThan(0.02));
  });

  it('leaves a smooth motion as the rig draws it', () => {
    const { draw, rotations, hips } = body();
    const { bones: plainBones } = createTestHumanoid();
    const rig = new HumanoidRig(plainBones);
    const plainHips = plainBones.get(BONES.hips)!;
    const goal = () => [...plainBones.values()].filter((bone) => !bone.name.includes('Hand') || bone.name.endsWith('Hand')).map((bone) => bone.getWorldQuaternion(new Quaternion()));
    for (let i = 0; i < 90; i += 1) {
      // The board turns steadily at 1 rad/s and glides along at 6 m/s.
      const state = () => posture('standing', new Vector3(0, 0, i * 0.1), i * STEP, i * STEP);
      draw(state());
      rig.solve(state());
      plainHips.updateMatrixWorld(true);
      const [drawn, expected] = [rotations(), goal()];
      drawn.forEach((q, j) => expect(2 * Math.acos(Math.min(1, Math.abs(q.dot(expected[j]))))).toBeLessThan(1e-4));
      expect(hips.getWorldPosition(new Vector3()).distanceTo(plainHips.getWorldPosition(new Vector3()))).toBeLessThan(1e-6);
    }
  });

  it('draws a teleport at once', () => {
    const { draw, hips } = body();
    for (let i = 0; i < 10; i += 1) draw(posture('standing', new Vector3(), i * STEP));
    draw(posture('standing', new Vector3(20, 0, 0), 10 * STEP));
    expect(hips.getWorldPosition(new Vector3()).x).toBeGreaterThan(19);
  });

  it('keeps the body on a board that jumps a little: a retry nearby, an online surfer corrected', () => {
    for (const { phase, speed, jump } of [{ phase: 'prone', speed: 1.5, jump: -1.5 }, { phase: 'standing', speed: 8, jump: 0.3 }] as const) {
      const { draw, rotations, hips } = body();
      const { bones: plainBones } = createTestHumanoid();
      const rig = new HumanoidRig(plainBones);
      const plainHips = plainBones.get(BONES.hips)!;
      const goal = () => [...plainBones.values()].filter((bone) => !bone.name.includes('Hand') || bone.name.endsWith('Hand')).map((bone) => bone.getWorldQuaternion(new Quaternion()));
      let z = 0;
      let clock = 0;
      // The plain rig rides the same run: the rig keeps state over its clock (step 3's hinge, step 4's breath).
      for (let i = 0; i < 60; i += 1) {
        const state = () => posture(phase, new Vector3(0, 0, z + speed * STEP), clock + STEP);
        draw(state());
        rig.solve(state());
        z += speed * STEP;
        clock += STEP;
      }
      z += jump;
      for (let i = 0; i < 30; i += 1) {
        const state = () => posture(phase, new Vector3(0, 0, z), clock);
        z += speed * STEP;
        clock += STEP;
        draw(state());
        rig.solve(state());
        plainHips.updateMatrixWorld(true);
        const [drawn, expected] = [rotations(), goal()];
        drawn.forEach((q, j) => expect(2 * Math.acos(Math.min(1, Math.abs(q.dot(expected[j]))))).toBeLessThan(1e-3));
        expect(hips.getWorldPosition(new Vector3()).distanceTo(plainHips.getWorldPosition(new Vector3())), `${phase}, frame ${i}`).toBeLessThan(0.01);
      }
    }
  });

  it('starts over where a switch would carry the body across the sea (a retry from the water)', () => {
    const { draw, hips } = body();
    const { bones: plainBones } = createTestHumanoid();
    const rig = new HumanoidRig(plainBones);
    const plainHips = plainBones.get(BONES.hips)!;
    let clock = 0;
    for (let i = 0; i < 10; i += 1) {
      const swimming = posture('standing', new Vector3(), (clock += STEP));
      swimming.phase = 'fallen';
      draw(swimming);
    }
    // R: back on the board 2 m away, lying down.
    const back = () => posture('prone', new Vector3(2, 0, 0), clock + STEP);
    draw(back());
    rig.solve(back());
    plainHips.updateMatrixWorld(true);
    expect(hips.getWorldPosition(new Vector3()).distanceTo(plainHips.getWorldPosition(new Vector3()))).toBeLessThan(0.01);
  });

  it('takes a second jump right behind the first for a jump too (`?bodyMoves=clips`): an arm thrown over and back as the surfer falls', () => {
    /** The fastest a forearm is drawn, rad/s: turned over as the fall begins, moving on at 12 rad/s, and turned over again `gap` frames later. */
    const fall = (gap: number) => {
      const { bones } = createTestHumanoid();
      const inertia = new BodyInertia(bones);
      const forearm = bones.get(BONES.foreArm.right)!;
      const rest = new Map([...bones.values()].map((bone) => [bone, bone.quaternion.clone()]));
      const across = new Vector3(0, 0, 1);
      let before: Quaternion | undefined;
      let most = 0;
      for (let n = 0; n < 60; n += 1) {
        for (const [bone, quaternion] of rest) bone.quaternion.copy(quaternion);
        forearm.quaternion.multiply(new Quaternion().setFromAxisAngle(across, n < 20 ? 0 : n < 20 + gap ? 2.9 + 0.2 * (n - 20) : -0.1 + 0.2 * gap + 0.02 * (n - 20)));
        const state = createRiderVisualState();
        Object.assign(state, { phase: n < 20 ? 'standing' : 'fallen', clock: n * STEP });
        inertia.apply(state);
        const now = forearm.getWorldQuaternion(new Quaternion());
        if (before) most = Math.max(most, fastest([before], [now], STEP));
        before = now;
      }
      return most;
    };
    try {
      RIG_SWITCHES.bodyMoves = 'clips';
      for (const gap of [1, 2, 3, 4, 5, 8]) expect(fall(gap), `${gap} frames later`).toBeLessThan(2 * INERTIA_TURN);
    } finally {
      RIG_SWITCHES.bodyMoves = undefined;
    }
  });

  it('lets a body rest that turned over in the very picture its motion is learned in (`?bodyMoves=clips`): its chest spun on for seconds', () => {
    const { bones } = createTestHumanoid();
    const inertia = new BodyInertia(bones);
    const chest = bones.get(BONES.spine[2])!;
    const rest = new Map([...bones.values()].map((bone) => [bone, bone.quaternion.clone()]));
    try {
      RIG_SWITCHES.bodyMoves = 'clips';
      const drawn: Quaternion[] = [];
      for (let n = 0; n < 120; n += 1) {
        for (const [bone, quaternion] of rest) bone.quaternion.copy(quaternion);
        // It starts over in picture 20, in the next the chest is the other way round, and there it stays.
        if (n > 20) chest.quaternion.multiply(new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), 2.9));
        const state = posture('standing', new Vector3(n < 20 ? 0 : 5, 0, 0), n * STEP);
        state.phase = 'fallen';
        inertia.apply(state);
        drawn.push(chest.getWorldQuaternion(new Quaternion()));
      }
      for (let n = 80; n < 120; n += 1) expect(fastest([drawn[n - 1]], [drawn[n]], 1), `picture ${n}`).toBeLessThan(0.02);
    } finally {
      RIG_SWITCHES.bodyMoves = undefined;
    }
  });

  describe('a leg that swings under fast, whatever the pictures\' rate', () => {
    const X = new Vector3(1, 0, 0);
    /** The front thigh and shin turned by `turn(t)` on a board that lies still, a picture after each of `steps`: how far the drawn shin is from the turned one, rad, at each. */
    const swing = (turn: (t: number) => number, steps: (n: number) => number) => {
      const { bones } = createTestHumanoid();
      const inertia = new BodyInertia(bones);
      const leg = [BONES.upLeg.left, BONES.leg.left].map((name) => ({ bone: bones.get(name)!, rest: bones.get(name)!.quaternion.clone() }));
      const at = (t: number) => {
        for (const { bone, rest } of leg) bone.quaternion.copy(rest).multiply(new Quaternion().setFromAxisAngle(X, turn(t)));
        bones.get(BONES.hips)!.updateMatrixWorld(true);
        return leg[1].bone.getWorldQuaternion(new Quaternion());
      };
      const off: { t: number; off: number }[] = [];
      RIG_SWITCHES.bodyMoves = 'clips';
      try {
        for (let t = 0, n = 0; t < 1; t += steps(n), n += 1) {
          const wanted = at(t);
          inertia.apply(posture('standing', new Vector3(), 1 + t));
          bones.get(BONES.hips)!.updateMatrixWorld(true);
          off.push({ t, off: wanted.angleTo(leg[1].bone.getWorldQuaternion(new Quaternion())) });
        }
      } finally {
        RIG_SWITCHES.bodyMoves = undefined;
      }
      return off;
    };
    const most = (off: { off: number }[]) => Math.max(...off.map((o) => o.off));
    // The knee closes by 1.4 rad and opens again in 0.4 s, the thigh with it: smooth at any rate.
    const under = (t: number) => (t < 0.3 || t > 0.7 ? 0 : 0.7 * (1 - Math.cos((2 * Math.PI * (t - 0.3)) / 0.4)));
    it.each([1000, 240, 120, 60])('is no jump at %i pictures a second', (rate) => expect(most(swing(under, () => 1 / rate))).toBeLessThan(0.02));
    it('nor where a picture comes 0.03 ms after the last, the ride still where it was', () => {
      expect(most(swing((t) => under(Math.round(t * 60) / 60), (n) => (n % 7 === 3 ? 0.00003 : 1 / 60)))).toBeLessThan(0.02);
    });
    it('nor where many such pictures follow each other, as a browser catches up', () => {
      expect(most(swing(under, (n) => (n % 12 < 9 ? 0.0004 : 1 / 60)))).toBeLessThan(0.02);
    });
    it.each([3, 6, 9])('nor in one late picture of %i steps, whenever it comes: it is where it swung to, and swings on', (gap) => {
      for (let last = 12; last < 45; last += 1) {
        // Half as far: 11 rad/s, an arm's quick swing.
        const off = swing((t) => under(t) / 2, (n) => (n === last ? gap : 1) / 60);
        expect(most(off), `after step ${last}`).toBeLessThan(0.3);
        expect(most(off.filter((o) => o.t > (last + gap) / 60 + 0.25)), `after step ${last}, a quarter of a second on`).toBeLessThan(0.05);
      }
    });
    it.each([1000, 60, 30, 20])('a pose that breaks off is one still, at %i: carried on, and gone in half a second', (rate) => {
      // Of the smallest that hops (18 degrees), and of a large one.
      for (const by of [0.32, 0.6]) {
        const off = swing((t) => (t < 0.4005 ? 0 : by), () => 1 / rate);
        expect(off.find((o) => o.t > 0.4005)!.off, String(by)).toBeGreaterThan(0.9 * 2 * by);
        expect(off.at(-1)!.off, String(by)).toBeLessThan(0.02);
      }
    });
  });

  describe('a board that jerks under a body going steadily on (`?bodyMoves=clips`)', () => {
    /** The surfer glides on at 5.6 m/s, his feet left out: the board rolls under him at 460 degrees a second and stops, or turns back, within a step. From step 20 on the body stands `aside` m further out: a switch. */
    const jerked = (aside = 0) => {
      const { hips, draw, bones } = body();
      const plain = body();
      const rig = new HumanoidRig(plain.bones);
      let [roll, most, turned] = [0, 0, 0];
      let before: Quaternion | undefined;
      let first = 0;
      for (let i = 0; i < 40; i += 1) {
        const at = new Vector3(0, 0, i * 5.6 * STEP);
        roll += (i < 8 ? 0 : i < 15 ? 460 : i < 16 ? 110 : i < 24 ? -240 : 0) * (Math.PI / 180) * STEP;
        const states = [0, 1].map(() => {
          const state = posture('standing', at, 1 + i * STEP);
          for (const point of state.points) point.x += i >= 20 ? aside : 0;
          state.boardQuaternion.setFromAxisAngle(new Vector3(0, 0, 1), roll);
          return state;
        });
        draw(states[0]);
        rig.solve(states[1]);
        plain.hips.updateMatrixWorld(true);
        const away = hips.getWorldPosition(new Vector3()).distanceTo(plain.hips.getWorldPosition(new Vector3()));
        if (i === 20) first = away;
        most = Math.max(most, away);
        const chest = bones.get(BONES.spine[2])!.getWorldQuaternion(new Quaternion());
        if (before) turned = Math.max(turned, (2 * Math.acos(Math.min(1, Math.abs(chest.dot(before))))) / STEP);
        before = chest;
      }
      return { most, first, turned };
    };

    it('leaves the hips and the chest where they go: it was taken for a jump of theirs, and they went along with the board', () => {
      const old = jerked();
      RIG_SWITCHES.bodyMoves = 'clips';
      try {
        const now = jerked();
        expect(old.most).toBeGreaterThan(0.1);
        expect(now.most).toBeLessThan(0.01);
        expect(now.turned).toBeLessThan(old.turned);
      } finally {
        RIG_SWITCHES.bodyMoves = undefined;
      }
    });

    it('still carries a real switch there: the body put 0.2 m aside stays where it was drawn, and comes after', () => {
      RIG_SWITCHES.bodyMoves = 'clips';
      try {
        const { first } = jerked(0.2);
        expect(first).toBeGreaterThan(0.17);
      } finally {
        RIG_SWITCHES.bodyMoves = undefined;
      }
    });
  });

  it('holds while the clock stands still', () => {
    const { draw, rotations } = body();
    let clock = 0;
    for (let i = 0; i < 10; i += 1) draw(posture('standing', new Vector3(), (clock += STEP)));
    draw(posture('prone', new Vector3(), (clock += STEP)));
    const held = rotations();
    for (let i = 0; i < 5; i += 1) draw(posture('prone', new Vector3(), clock));
    rotations().forEach((q, i) => expect(2 * Math.acos(Math.min(1, Math.abs(q.dot(held[i]))))).toBeLessThan(1e-6));
  });

  it('leaves the fingers as the rig curls them, never blended', () => {
    const { bones, draw } = body();
    const plain = createTestHumanoid();
    const rig = new HumanoidRig(plain.bones);
    const fingers = (all: Map<string, Bone>) => [...all.values()].filter((bone) => bone.name.includes('Hand') && !bone.name.endsWith('Hand'));
    for (const state of [posture('standing', new Vector3(), STEP), posture('prone', new Vector3(), 2 * STEP)]) {
      state.stroking = state.phase === 'prone' ? 1 : 0;
      draw(state);
      rig.solve(state);
    }
    const expected = fingers(plain.bones);
    expect(expected.length).toBeGreaterThan(0);
    fingers(bones).forEach((bone, i) => expect(bone.quaternion.angleTo(expected[i].quaternion)).toBeLessThan(1e-9));
  });

  describe('a body that rolls over in the water (`?turnOver=together`)', () => {
    /** Half a turn in one picture, the chest a little ahead of the hips; the most the waist and the thigh are wrung after it, degrees. */
    const wrung = () => {
      const { bones } = createTestHumanoid();
      const inertia = new BodyInertia(bones);
      const bone = (name: string) => bones.get(name)!;
      const long = new Vector3(0, 1, 0);
      let waist = 0;
      let last = 0;
      for (let i = 0; i < 90; i += 1) {
        const rolled = i >= 10;
        for (const each of bones.values()) each.quaternion.identity();
        bone(BONES.hips).quaternion.setFromAxisAngle(long, rolled ? 3.05 : 0);
        bone(BONES.spine[1]).quaternion.setFromAxisAngle(long, rolled ? 0.2 : 0);
        for (const side of ['left', 'right'] as const) bone(BONES.upLeg[side]).quaternion.setFromAxisAngle(long, rolled ? 0.2 : 0);
        bone(BONES.hips).updateMatrixWorld(true);
        const state = posture('prone', new Vector3(), i * STEP);
        state.phase = 'fallen';
        inertia.apply(state);
        bone(BONES.hips).updateMatrixWorld(true);
        const hips = bone(BONES.hips).getWorldQuaternion(new Quaternion());
        last = 0;
        for (const name of [BONES.spine[2], BONES.head, BONES.upLeg.left, BONES.arm.right]) last = Math.max(last, (hips.angleTo(bone(name).getWorldQuaternion(new Quaternion())) * 180) / Math.PI);
        waist = Math.max(waist, last);
      }
      return { waist, last };
    };

    it('takes its chest, head and thighs along the same way round', () => {
      expect(wrung().waist).toBeGreaterThan(150);
      RIG_SWITCHES.turnOver = 'together';
      try {
        const { waist, last } = wrung();
        expect(waist).toBeLessThan(25);
        expect(last).toBeCloseTo((0.2 * 180) / Math.PI, 0);
      } finally {
        RIG_SWITCHES.turnOver = undefined;
      }
    });

    it('comes with the new surfers, and can be asked for or left out', () => {
      expect(turnOverSwitch('')).toEqual({});
      expect(turnOverSwitch('?surfers=new')).toEqual({ turnOver: 'together' });
      expect(turnOverSwitch('?turnOver=together')).toEqual({ turnOver: 'together' });
      expect(turnOverSwitch('?surfers=new&turnOver=old')).toEqual({});
      expect(turnOverSwitch('?surfers=new', false)).toEqual({});
    });
  });
});
