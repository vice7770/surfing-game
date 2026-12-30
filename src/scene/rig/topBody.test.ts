import { Quaternion, Vector3 } from 'three';
import { afterEach, describe, expect, it } from 'vitest';
import { BodyMoves, channelsOf, type BodyPose, type HeldInput } from './bodyMoves';
import { CAUSE_FILTER, CauseFilter } from './causeFilter';
import { BONES } from './humanoidBones';
import { HumanoidRig } from './HumanoidRig';
import type { BoardNow } from './lipTurn';
import { PosedBody } from './posedBody';
import { posturePoints } from './posturePoints';
import { POINT, createRiderVisualState, type RiderVisualState } from './riderVisualState';
import { RIG_SWITCHES, topBodySwitch } from './stanceBlend';
import { createTestHumanoid } from './testHumanoid';
import { TOP_BODY, TopBody } from './topBody';

const STEP = 1 / 60, DEG = Math.PI / 180;
const NOSE = new Vector3(0, 0, 1), LEFT = new Vector3(1, 0, 0);
/** Steeply up the wave, degrees, and as an ordinary wave's Snap goes. */
const STEEP = 24, SNAP = 14;

/** A surfer standing on a board rolled by `roll` degrees and its nose `nose` up, the body from the hips up moved by `hips`, m, across the wave. */
function standing(clock: number, roll = 0, hips = 0, nose = STEEP): RiderVisualState {
  const board = new Quaternion().setFromAxisAngle(NOSE, roll * DEG).premultiply(new Quaternion().setFromAxisAngle(LEFT, -nose * DEG));
  const state = posturePoints('standing', 'regular', new Vector3(), board, createRiderVisualState());
  for (const point of [POINT.pelvis, POINT.torso, POINT.head]) state.points[point].x += hips;
  state.clock = clock;
  return state;
}

/** How far the filter's pelvis is from the physics' own at most, m, with the hips swinging by 0.3 m at `speed` m/s at the most, on a board `nose` degrees up. */
function behind(speed: number, on: boolean, rate = 60, nose = STEEP): { most: number; pelvis: number[] } {
  RIG_SWITCHES.topBody = on ? 'on' : undefined;
  const filter = new CauseFilter(), pelvis: number[] = [];
  let most = 0;
  for (let n = 0; n <= rate; n += 1) {
    const t = n / rate, state = standing(t, 0, 0.3 * Math.sin((speed / 0.3) * t), nose), own = state.points[POINT.pelvis].clone();
    filter.apply(state);
    // From a third of a second on: it comes in over 0.1 s.
    if (t > 0.35) most = Math.max(most, own.distanceTo(state.points[POINT.pelvis]));
    pelvis.push(state.points[POINT.pelvis].x);
  }
  return { most, pelvis };
}

/** The stick to the toes, then the Snap's button and the stick over: the board up the wave by `nose` degrees and round on its heel edge, the physics' shoulders `twist` degrees ahead. */
function turned(nose: number, on: boolean, { stance = 'regular' as 'regular' | 'goofy', twist = 0, till = 150, rate = 60 } = {}) {
  RIG_SWITCHES.topBody = on ? 'on' : undefined;
  const body = new BodyMoves(), way = stance === 'regular' ? 1 : -1, poses: BodyPose[] = [];
  for (let n = 0; n <= (till / 60) * rate; n += 1) {
    const t = n / rate, turn = Math.min(1, Math.max(0, (t - 2) / 0.4)), heading = way * (-120 + 80 * turn) * DEG;
    const board: BoardNow = { climb: t > 1.5 ? 2 : 0, heading, points: heading, nose: nose * Math.max(0, Math.min(1, (t - 1.5) / 0.4)) - 2 * nose * turn, lean: 80 * turn, out: 0.2, legs: 0.7, hang: 0, twist };
    const held: HeldInput = { stick: way * (t < 0.5 ? 0 : t < 1.6 ? -1 : 1), crouch: 0, compress: 0, slope: 0, snap: t > 1.5 ? 1 : 0, board };
    poses.push(structuredClone(body.update(t, held, stance)));
  }
  return { body, pose: poses.at(-1)!, poses };
}

afterEach(() => { delete RIG_SWITCHES.topBody; delete RIG_SWITCHES.bodyMoves; });

describe('the body in a turn that throws the board over (`?topBody=on`)', () => {
  it('is off unless the address asks for it, and the dev tools are on', () => {
    expect(topBodySwitch('')).toEqual({});
    expect(topBodySwitch('?topBody=on')).toEqual({ topBody: 'on' });
    expect(topBodySwitch('?topBody=off')).toEqual({});
    expect(topBodySwitch('?topBody=on', false)).toEqual({});
  });

  it('changes nothing, to the last digit, on a board that goes no further up the wave than an ordinary Snap\'s, however fast the hips and the deck go', () => {
    for (const rate of [30, 60, 144]) {
      expect(behind(4, true, rate, SNAP).pelvis).toEqual(behind(4, false, rate, SNAP).pelvis);
      // Nor steeply up it while the hips go no faster than the filter follows them.
      expect(behind(1.1, true, rate).pelvis).toEqual(behind(1.1, false, rate).pelvis);
    }
    const kicked = (on: boolean) => {
      RIG_SWITCHES.topBody = on ? 'on' : undefined;
      RIG_SWITCHES.bodyMoves = 'clips';
      const { bones } = createTestHumanoid(), body = new PosedBody(bones), all: number[] = [];
      for (let n = 0; n <= 60; n += 1) {
        const t = n * STEP;
        body.update(standing(t, -Math.min(100, Math.max(0, t - 0.4) * 400), 2 * Math.max(0, Math.min(0.2, t - 0.4)), SNAP));
        for (const bone of bones.values()) all.push(...bone.quaternion.toArray(), ...bone.position.toArray());
      }
      return all;
    };
    expect(kicked(true)).toEqual(kicked(false));
  });

  it('lets the drawn hips go with the physics\' where the filter only drags them on its leash', () => {
    for (const rate of [30, 60]) {
      expect(behind(4, false, rate).most).toBeGreaterThan(0.9 * CAUSE_FILTER.leash);
      expect(behind(4, true, rate).most).toBeLessThan(CAUSE_FILTER.leash / 3);
    }
  });

  it('comes in over a tenth of a second and goes out over four, nothing of it left after', () => {
    const top = new TopBody(), up = new Quaternion().setFromAxisAngle(LEFT, -STEEP * DEG);
    let x = 0, last = 0, came = 0, clock = 0;
    const go = (speed: number, seconds: number) => {
      for (let n = 0; n < seconds * 60; n += 1) {
        x += speed * STEP; clock += STEP;
        const share = top.follow([x, 0, 0], up, clock);
        came = Math.max(came, share - last);
        expect(last - share).toBeLessThanOrEqual(STEP / TOP_BODY.goes + 1e-9);
        last = share;
      }
      return last;
    };
    expect(go(0.8, 0.5)).toBe(0);
    expect(go(3, 0.4)).toBe(1);
    expect(came).toBeLessThanOrEqual(STEP / TOP_BODY.comes + 1e-9);
    expect(go(0.8, 0.6)).toBe(0);
    expect(top.carries).toBe(false);
  });

  it('keeps the feet on a board that is kicked round under them', () => {
    // Off the place the rig has them at (a body drawn without the bones' smoothing), at most, m.
    const off = (kick: (t: number) => number, on: boolean, rate: number) => {
      RIG_SWITCHES.topBody = on ? 'on' : undefined;
      RIG_SWITCHES.bodyMoves = 'clips';
      const [drawn, solved] = [undefined, { inertia: false }].map((options) => {
        const { bones } = createTestHumanoid();
        return { body: new PosedBody(bones, options), foot: bones.get(BONES.foot.right)!, at: new Vector3() };
      });
      let most = 0;
      for (let n = 0; n <= 0.8 * rate; n += 1) {
        const t = n / rate;
        for (const one of [drawn, solved]) {
          one.body.update(standing(t, kick(t)));
          one.foot.getWorldPosition(one.at);
        }
        most = Math.max(most, drawn.at.distanceTo(solved.at));
      }
      return most;
    };
    // Over by 100 degrees and back in a third of a second (the ride straight up the wall: 100 in 0.3 s, 939 a second at the most); and at 900 a second from one picture to the next.
    const swung = (t: number) => -100 * Math.sin(Math.min(Math.PI, Math.max(0, t - 0.4) * 9)), struck = (t: number) => -Math.min(100, Math.max(0, t - 0.4) * 900);
    for (const rate of [30, 60]) {
      expect(off(swung, false, rate), `today, ${rate} a second`).toBeGreaterThan(0.12);
      expect(off(swung, true, rate), `${rate} a second`).toBeLessThan(0.005);
      expect(off(struck, true, rate), `struck, ${rate} a second`).toBeLessThan(0.03);
    }
  });

  it('lets a body thrown off its board go, legs straight, instead of drawing the hips back to the deck', () => {
    // The player's own surfer; another player's, whose hands on the pad aren't known.
    const thrown = (on: boolean, own: boolean) => {
      RIG_SWITCHES.topBody = on ? 'on' : undefined;
      RIG_SWITCHES.bodyMoves = 'clips';
      const { bones } = createTestHumanoid(), body = new PosedBody(bones), at = (name: string) => bones.get(name)!.getWorldPosition(new Vector3());
      let state = standing(0);
      const feet: number[][] = [], sides = ['left', 'right'] as const;
      for (let n = 0; n <= 95; n += 1) {
        // Away over the heels, 0.7 m in a fifth of a second and at 7 m/s then: the ride straight up the wall goes 0.4 m out of the legs' reach like that.
        const t = n * STEP, gone = 20 * Math.max(0, t - 1.4) ** 2;
        state = standing(t, 0, -0.8 * gone);
        for (const point of [POINT.pelvis, POINT.torso, POINT.head]) state.points[point].y += 0.6 * gone;
        const ride = state.points[POINT.pelvis].clone();
        if (!own) state.held.stick = Number.NaN;
        body.update(state);
        feet.push(sides.map((side) => at(BONES.foot[side]).y));
        if (n < 95) continue;
        const leg = (side: 'left' | 'right') => at(BONES.upLeg[side]).distanceTo(at(BONES.foot[side])) / at(BONES.upLeg[side]).distanceTo(at(BONES.leg[side]));
        return { hips: at(BONES.hips).distanceTo(ride), up: Math.max(...sides.map((_, i) => feet[95][i] - feet[60][i])), leg: Math.min(...sides.map(leg)) };
      }
      throw new Error('unreachable');
    };
    for (const own of [true, false]) {
      const [today, on] = [thrown(false, own), thrown(true, own)];
      expect(on.up, `${own}`).toBeGreaterThan(0.06);
      expect(on.hips, `${own}`).toBeLessThan(today.hips - 0.08);
      // Two bones about as long as each other: nearly twice the one is a straight leg. Both of them, where today one is folded under.
      expect(today.leg, `${own}`).toBeLessThan(1.75);
      expect(on.leg, `${own}`).toBeGreaterThan(1.85);
    }
  });

  it('takes clip 53\'s shape at the top with the Snap\'s button held, on a board that goes steeply up the wave', () => {
    // The stick to the toes, then the button and the stick over: the board up the wave by `nose` degrees and round on its heel edge.
    const share = (nose: number, on: boolean) => turned(nose, on).body.atLip;
    expect(share(24, false)).toBeLessThan(0.05);
    expect(share(24, true)).toBeGreaterThan(0.8);
    // An ordinary wave's Snap goes up no further than 14: its own shape.
    expect(share(12, true)).toBe(share(12, false));
  });

  it('folds as clip 53 does there: 30 to 40 degrees over once the nose is down, the head down with it, the shoulders ahead by the physics\' own turn', () => {
    // 2.4 s: the nose as far down as it was up, the board come round.
    const { trunk, chest, hips, look } = turned(24, true, { twist: 20, till: 144 }).pose, straight = turned(24, true, { twist: 0, till: 144 }).pose;
    expect(Math.hypot(trunk.nose, trunk.toes)).toBeGreaterThan(30);
    expect(Math.hypot(trunk.nose, trunk.toes)).toBeLessThan(42);
    expect(look!.down).toBeGreaterThan(18);
    expect(look!.deep).toBeGreaterThan(0.9);
    expect(hips - chest).toBeGreaterThan(15);
    expect(straight.hips - straight.chest).toBeLessThan(hips - chest - 15);
    // As high as an ordinary wave's Snap, the head hangs as it does today.
    expect(turned(12, true).pose.look?.down).toBeUndefined();
  });

  it('is the same body for a goofy surfer', () => {
    const [a, b] = [turned(24, true, { twist: 20 }), turned(24, true, { stance: 'goofy', twist: 20 })];
    a.poses.forEach((pose, i) => channelsOf(pose).forEach((v, k) => expect(v).toBeCloseTo(channelsOf(b.poses[i])[k], 6)));
  });

  it('takes the rear arm round with the chest, its elbow too: however far the ride turns the shoulders, it hangs from them alike', () => {
    const [straight, ahead] = [0, 20].map((twist) => turned(24, true, { twist, till: 144 }).pose), way = ({ nose, toes }: { nose: number; toes: number }) => Math.atan2(toes, nose) / DEG;
    expect(Math.abs(ahead.chest - straight.chest)).toBeGreaterThan(15);
    for (const part of [(pose: BodyPose) => pose.rear, (pose: BodyPose) => pose.rear.elbow]) expect(Math.cos((way(part(ahead)) - way(part(straight)) - (ahead.chest - straight.chest)) * DEG)).toBeGreaterThan(Math.cos(5 * DEG));
    // An ordinary wave's Snap keeps the arm where it has it.
    const [a, b] = [0, 20].map((twist) => turned(12, true, { twist, till: 144 }).pose);
    expect(way(b.rear)).toBeCloseTo(way(a.rear), 6);
  });

  it('lets no upper arm point further behind the chest than a shoulder goes, and leaves one within it where it is', () => {
    const { bones } = createTestHumanoid(), rig = new HumanoidRig(bones), at = (name: string) => bones.get(name)!.getWorldPosition(new Vector3());
    bones.get(BONES.hips)!.updateWorldMatrix(true, true);
    const [most, band] = TOP_BODY.behind, across = at(BONES.shoulder.left).sub(at(BONES.shoulder.right)).normalize(), back = at(BONES.neck).sub(at(BONES.spine[2])).cross(across).normalize();
    const shoulder = at(BONES.arm.right), long = at(BONES.foreArm.right).distanceTo(shoulder), down = new Vector3().crossVectors(back, across).normalize();
    if (down.y > 0) down.negate();
    for (const angle of [-60, 0, 25, 45, 60, 80]) {
      // A straight arm, `angle` degrees behind.
      const target = shoulder.clone().addScaledVector(back, 1.9 * long * Math.sin(angle * DEG)).addScaledVector(down, 1.9 * long * Math.cos(angle * DEG)), was = target.clone(), far = target.distanceTo(shoulder);
      rig['withinShoulder'](shoulder, target, back.clone().negate(), 1);
      const now = Math.asin(target.clone().sub(shoulder).normalize().dot(back)) / DEG;
      expect(now).toBeLessThan(most + band);
      expect(target.distanceTo(shoulder)).toBeCloseTo(far, 9);
      if (angle < most - 2 * band) expect(target.distanceTo(was)).toBeLessThan(1e-6);
    }
  });

  it('comes in by as much as the nose is over 14 degrees, without a step', () => {
    let last = turned(13.9, true).body.atLip;
    for (let nose = 14; nose <= 21; nose += 0.25) {
      const now = turned(nose, true).body.atLip;
      expect(Math.abs(now - last), `${nose}`).toBeLessThan(0.12);
      last = now;
    }
    expect(last).toBeGreaterThan(0.8);
  });
});
