import { Quaternion, Vector3 } from 'three';
import { afterEach, describe, expect, it } from 'vitest';
import { BodyMoves, type HeldInput } from './bodyMoves';
import { CAUSE_FILTER, CauseFilter } from './causeFilter';
import { BONES } from './humanoidBones';
import type { BoardNow } from './lipTurn';
import { PosedBody } from './posedBody';
import { posturePoints } from './posturePoints';
import { POINT, createRiderVisualState, type RiderVisualState } from './riderVisualState';
import { RIG_SWITCHES, topBodySwitch } from './stanceBlend';
import { createTestHumanoid } from './testHumanoid';
import { TOP_BODY, TopBody } from './topBody';

const STEP = 1 / 60, DEG = Math.PI / 180;
const NOSE = new Vector3(0, 0, 1);

/** A surfer standing on a board rolled by `roll` degrees, the body from the hips up moved by `hips`, m, across the wave. */
function standing(clock: number, roll = 0, hips = 0): RiderVisualState {
  const state = posturePoints('standing', 'regular', new Vector3(), new Quaternion().setFromAxisAngle(NOSE, roll * DEG), createRiderVisualState());
  for (const point of [POINT.pelvis, POINT.torso, POINT.head]) state.points[point].x += hips;
  state.clock = clock;
  return state;
}

/** How far the filter's pelvis is from the physics' own at most, m, with the hips swinging by 0.3 m at `speed` m/s at the most. */
function behind(speed: number, on: boolean, rate = 60): { most: number; pelvis: number[] } {
  RIG_SWITCHES.topBody = on ? 'on' : undefined;
  const filter = new CauseFilter(), pelvis: number[] = [];
  let most = 0;
  for (let n = 0; n <= rate; n += 1) {
    const t = n / rate, state = standing(t, 0, 0.3 * Math.sin((speed / 0.3) * t)), own = state.points[POINT.pelvis].clone();
    filter.apply(state);
    // From a third of a second on: it comes in over 0.1 s.
    if (t > 0.35) most = Math.max(most, own.distanceTo(state.points[POINT.pelvis]));
    pelvis.push(state.points[POINT.pelvis].x);
  }
  return { most, pelvis };
}

afterEach(() => { delete RIG_SWITCHES.topBody; delete RIG_SWITCHES.bodyMoves; });

describe('the body in a turn that throws the board over (`?topBody=on`)', () => {
  it('is off unless the address asks for it, and the dev tools are on', () => {
    expect(topBodySwitch('')).toEqual({});
    expect(topBodySwitch('?topBody=on')).toEqual({ topBody: 'on' });
    expect(topBodySwitch('?topBody=off')).toEqual({});
    expect(topBodySwitch('?topBody=on', false)).toEqual({});
  });

  it('changes nothing, to the last digit, while the hips go no faster than an ordinary ride\'s', () => {
    for (const rate of [30, 60, 144]) expect(behind(1.1, true, rate).pelvis).toEqual(behind(1.1, false, rate).pelvis);
  });

  it('lets the drawn hips go with the physics\' where the filter only drags them on its leash', () => {
    for (const rate of [30, 60]) {
      expect(behind(4, false, rate).most).toBeGreaterThan(0.9 * CAUSE_FILTER.leash);
      expect(behind(4, true, rate).most).toBeLessThan(CAUSE_FILTER.leash / 3);
    }
  });

  it('comes in over a tenth of a second and goes out over four, nothing of it left after', () => {
    const top = new TopBody(), level = new Quaternion();
    let x = 0, last = 0, came = 0, clock = 0;
    const go = (speed: number, seconds: number) => {
      for (let n = 0; n < seconds * 60; n += 1) {
        x += speed * STEP; clock += STEP;
        const share = top.follow([x, 0, 0], level, clock);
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
      expect(off(swung, false, rate), `today, ${rate} a second`).toBeGreaterThan(0.3);
      expect(off(swung, true, rate), `${rate} a second`).toBeLessThan(0.005);
      expect(off(struck, true, rate), `struck, ${rate} a second`).toBeLessThan(0.03);
    }
  });

  it('takes clip 53\'s shape at the top with the Snap\'s button held, on a board that goes steeply up the wave', () => {
    // The stick to the toes, then the button and the stick over: the board up the wave by `nose` degrees and round on its heel edge.
    const share = (nose: number, on: boolean) => {
      RIG_SWITCHES.topBody = on ? 'on' : undefined;
      const body = new BodyMoves();
      for (let n = 0; n <= 150; n += 1) {
        const t = n * STEP, turn = Math.min(1, Math.max(0, (t - 2) / 0.4)), heading = (-120 + 80 * turn) * DEG;
        const board: BoardNow = { climb: t > 1.5 ? 2 : 0, heading, points: heading, nose: nose * Math.max(0, Math.min(1, (t - 1.5) / 0.4)) - 2 * nose * turn, lean: 80 * turn, out: 0.2, legs: 0.7, hang: 0 };
        const held: HeldInput = { stick: t < 0.5 ? 0 : t < 1.6 ? -1 : 1, crouch: 0, compress: 0, slope: 0, snap: t > 1.5 ? 1 : 0, board };
        body.update(t, held, 'regular');
      }
      return body.atLip;
    };
    expect(share(24, false)).toBeLessThan(0.05);
    expect(share(24, true)).toBeGreaterThan(0.8);
    // An ordinary wave's Snap goes up no further than 14: its own shape.
    expect(share(12, true)).toBe(share(12, false));
  });
});
