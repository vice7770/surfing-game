import { Quaternion, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import type { LyingPose } from './AttachedRider';
import { FEET_DOWN, HANDS_FREE, HANDS_RISE, LEVEL, RISE_TIME, riseAt } from './lyingBody';
import { RIDER_PARTS } from './riderPosture';
import { PlaneWater } from './PlaneWater';
import { RideSession, type RideInput, type RideSessionOptions } from './RideSession';

/**
 * **The surfer's own body while they lie, get up and lie down again** (`?lying=body`; `docs/research/stability/lying-body/DESIGN.md`).
 *
 * What is asserted: without the switch the ride is today's; with it the body floats as it did, no part of it is ever put anywhere (it moves as far in a tick as its own speed takes it, over every
 * change of phase and of body), its speed doesn't jump there, and a body the board is knocked away from comes off and goes on as it was moving.
 */
const STEP = 1 / 60;
const HIS: RideSessionOptions = {
  rider: 'new', feltFrame: 'deck', riderBody: 'two', stanceReach: 'keep', plantFloor: '6', flows: 'three', legTwist: 'braced', deckHollow: 'dry', frontPump: 'legs', reverseDip: 'sink-pace-compress',
  climbUnder: 'on', fastRail: 'on', bothHeld: 'deeper', waterPicture: 'face', legPace: 'feet', standRise: 'path', balanceKnees: 'off', comeUp: 'quick', leanIn: 'quick', slowBoard: 'square', climbWater: 'board', fallUp: 'on', fallBody: 'muscles',
};
type Start = Partial<Parameters<RideSession['place']>[0]>;
interface Tick { t: number; phase: string; places: Float64Array; speeds: Float64Array; board: number[] }

function parts(session: RideSession, tick: Tick): void {
  const at = new Vector3();
  for (let i = 0; i < RIDER_PARTS.length; i += 1) {
    if (session.surfer.active) {
      session.surfer.nodes[i].position.toArray(tick.places, i * 3);
      session.surfer.nodes[i].velocity.toArray(tick.speeds, i * 3);
    } else {
      session.rider.partPosition(i, at).toArray(tick.places, i * 3);
      session.rider.partSpeed(i, at).toArray(tick.speeds, i * 3);
    }
  }
}

function ride(options: RideSessionOptions, water: PlaneWater, start: Start, seconds: number, act: (t: number, s: RideSession) => Partial<RideInput> = () => ({})): { session: RideSession; ticks: Tick[] } {
  const session = new RideSession(options);
  session.place({ x: 0, z: 0, heading: 0, speed: 0, phase: 'prone', ...start }, water);
  const ticks: Tick[] = [];
  for (let n = 0; n < Math.round(seconds * 60); n += 1) {
    session.step(STEP, water, { paddle: false, popUp: false, steer: 0, ...act(n * STEP, session) });
    const { position, orientation, velocity } = session.board;
    const tick: Tick = { t: (n + 1) * STEP, phase: session.phase, places: new Float64Array(21), speeds: new Float64Array(21), board: [...position.toArray(), ...orientation.toArray(), ...velocity.toArray()] };
    parts(session, tick);
    ticks.push(tick);
  }
  return { session, ticks };
}
const at = (t: number, when: number): boolean => t >= when - 1e-9 && t < when + STEP - 1e-9;
/** How much further a part went between two ticks than the mean of its speeds takes it, m: the furthest of the parts. */
function placed(a: Tick, b: Tick, count = RIDER_PARTS.length): number {
  let most = 0;
  for (let i = 0; i < count; i += 1) {
    const off = [0, 1, 2].map((k) => b.places[i * 3 + k] - a.places[i * 3 + k] - (STEP * (a.speeds[i * 3 + k] + b.speeds[i * 3 + k])) / 2);
    most = Math.max(most, Math.hypot(...off));
  }
  return most;
}
const HEAD = RIDER_PARTS.indexOf('head') * 3;
/** The head's step in speed between two ticks, m/s. */
const step = (a: Tick, b: Tick): number => Math.hypot(...[0, 1, 2].map((k) => b.speeds[HEAD + k] - a.speeds[HEAD + k]));
const face = (): PlaneWater => new PlaneWater({ slopeZ: -0.25 });
const BODY: RideSessionOptions = { ...HIS, lying: 'body' };

describe('the lying surfer\'s own body (`?lying=body`)', () => {
  it('is there only for the new surfer with the switch, and the ride without it is the same to the bit', () => {
    expect(new RideSession(HIS).rider.hasOwnBody).toBe(false);
    expect(new RideSession({ lying: 'body' }).rider.hasOwnBody).toBe(false);
    expect(new RideSession(BODY).rider.hasOwnBody).toBe(true);
    const act = (t: number): Partial<RideInput> => ({ paddle: t < 1, popUp: at(t, 1) });
    const [a, b] = [HIS, { ...HIS, lying: undefined }].map((o) => ride(o, face(), { speed: 5 }, 3, act).ticks);
    for (let n = 0; n < a.length; n += 1) expect(b[n].board).toEqual(a[n].board);
  });

  it('floats where the stiff body floats', () => {
    const [stiff, own] = [HIS, BODY].map((o) => ride(o, new PlaneWater(), {}, 12).ticks.at(-1)!);
    // The board's middle to 2 mm, its trim to a fifth of a degree, and it lies still.
    expect(Math.abs(own.board[1] - stiff.board[1])).toBeLessThan(0.002);
    expect(Math.abs(own.board[3] - stiff.board[3])).toBeLessThan(Math.sin((0.2 * Math.PI) / 360));
    expect(Math.hypot(...own.board.slice(7))).toBeLessThan(0.02);
  });

  it('is never put anywhere, and its speed has no jump: paddling, getting up, standing and lying down again', () => {
    for (const down of [2.6, 3.4]) {
      const { ticks } = ride(BODY, face(), { speed: 5 }, 6, (t, s) => ({ popUp: at(t, 1) || (at(t, down) && s.phase === 'standing') }));
      const seen = ticks.map((k) => k.phase).filter((p, i, all) => p !== all[i - 1]);
      expect(seen).toEqual(['prone', 'push', 'landing', 'standing', 'recover', 'prone']);
      for (let n = 1; n < ticks.length; n += 1) {
        expect(placed(ticks[n - 1], ticks[n]), `${ticks[n - 1].phase} to ${ticks[n].phase} at ${ticks[n].t.toFixed(3)}`).toBeLessThan(0.01);
        if (ticks[n].phase !== ticks[n - 1].phase) for (const m of [n - 1, n, n + 1]) expect(step(ticks[m - 1], ticks[m]), `the head, ${ticks[n].phase}`).toBeLessThan(0.25);
      }
    }
  });

  it('paddling, rolls the board toward the arm over the water with no jump, and turns on the spot as the stiff body does', () => {
    // Cruising from 1 s, sprinting from 12 s, up out of the stroke at 18 s.
    const strokes: number[] = [];
    const { ticks } = ride(BODY, new PlaneWater(), {}, 19.4, (t, s) => {
      strokes.push(s.rider.paddleStroke.left);
      return { paddle: t > 1 && t < 18, sprint: t > 12 && t < 18, popUp: at(t, 18) };
    });
    for (let n = 1; n < ticks.length; n += 1) expect(placed(ticks[n - 1], ticks[n]), `${ticks[n].phase} at ${ticks[n].t.toFixed(3)}`).toBeLessThan(0.01);
    for (const [from, to, least, most] of [[9, 12, 7, 13], [15, 18, 6, 12]]) {
      // The board's left rail up is a positive roll; the left arm's pull is the first part of the stroke, so its rail is highest while it pulls.
      let [c, d, n] = [0, 0, 0];
      ticks.forEach((k, i) => {
        if (k.t < from || k.t >= to - 1e-6) return;
        const [x, y, z, w] = k.board.slice(3, 7);
        const roll = (Math.asin(2 * (x * y + w * z)) * 180) / Math.PI;
        const a = 2 * Math.PI * strokes[i];
        c += roll * Math.cos(a); d += roll * Math.sin(a); n += 1;
      });
      const size = (2 * Math.hypot(c, d)) / n;
      // When in the left arm's cycle its rail is lowest.
      const when = (Math.atan2(-d, -c) / (2 * Math.PI) + 1) % 1;
      expect(size).toBeGreaterThan(least);
      expect(size).toBeLessThan(most);
      expect(when).toBeGreaterThan(0.64);
      expect(when).toBeLessThan(0.9);
    }
    // On a face the paddler keeps the board flat: across it, it rolls no more than the stiff body's by 3 degrees.
    const most = [HIS, BODY].map((o) => {
      const { ticks: on } = ride(o, face(), { speed: 3 }, 5, () => ({ paddle: true }));
      return Math.max(...on.filter((k) => k.t > 1).map(({ board: [, , , x, y, z, w] }) => Math.abs((Math.asin(2 * (x * y + w * z)) * 180) / Math.PI)));
    });
    expect(most[1]).toBeLessThan(most[0] + 3);
    const spot = [HIS, BODY].map((o) => ride(o, new PlaneWater(), {}, 5, () => ({ steer: 1 })).ticks.at(-1)!.board);
    const heading = spot.map((b) => 2 * Math.atan2(b[4], b[6]));
    expect(Math.abs(heading[0])).toBeGreaterThan(0.5);
    expect(Math.abs(heading[1] - heading[0])).toBeLessThan(0.1);
  });

  it('gets up with the hands on the board until the feet carry it, the trunk low and level over a board that is rolled, and is down again in under a second', () => {
    // A cross slope: the board lies 6 degrees over to one side.
    const water = new PlaneWater({ slopeX: 0.1, slopeZ: -0.25 });
    const poses: { t: number; phase: string; pose: LyingPose | undefined; ahead: number; trunk: number; hand: number }[] = [];
    const [hips, chest, hand] = [new Vector3(), new Vector3(), new Vector3()];
    ride(BODY, water, { speed: 5 }, 5, (t, s) => {
      if (at(t, 3)) s.rider.lieDown(s.board);
      const pose = s.rider.lyingPose;
      const middle = s.rider.position.clone().sub(s.board.position).applyQuaternion(s.board.orientation.clone().invert());
      s.rider.partPosition(0, hips);
      s.rider.partPosition(1, chest);
      const trunk = (Math.asin((chest.y - hips.y) / chest.distanceTo(hips)) * 180) / Math.PI;
      // The drawn left hand over the board's middle.
      s.rider.renderPoint(3, s.board, hand).sub(s.board.position).applyQuaternion(s.board.orientation.clone().invert());
      poses.push({ t: t - 1, phase: s.phase, pose: pose && { ...pose }, ahead: middle.z + 0.3, trunk, hand: hand.y });
      return { paddle: t < 1, popUp: at(t, 1) };
    });
    const getting = poses.filter((p) => p.phase === 'push' || p.phase === 'landing');
    const stood = poses.find((p) => p.phase === 'standing')!.t;
    expect(stood).toBeGreaterThan(HANDS_FREE.after - 0.02);
    expect(stood).toBeLessThan(1.22);
    for (const { t, pose } of getting) {
      expect(pose!.rise).toBeCloseTo(t, 1);
      if (t > HANDS_RISE.down + 0.02 && t < FEET_DOWN.front) expect(Math.min(pose!.leftHand, pose!.rightHand), `hands at ${t}`).toBe(1);
      expect(pose!.rightFoot, `back foot at ${t}`).toBe(t < 0.72 ? 0 : t > 0.8 ? 1 : pose!.rightFoot);
      expect(pose!.leftFoot, `front foot at ${t}`).toBe(t < 0.82 ? 0 : t > 0.9 ? 1 : pose!.leftFoot);
      if (t > LEVEL.over + 0.1) expect(Math.abs(pose!.bank), `bank at ${t}`).toBeLessThan(0.05);
    }
    // The hands leave when they stop carrying, some time after the front foot is down and before the stand, and don't come back.
    const off = getting.find((p) => p.t > HANDS_RISE.down + 0.02 && p.pose!.leftHand < 1)!.t;
    expect(off).toBeGreaterThan(FEET_DOWN.front);
    expect(off).toBeLessThan(stood);
    for (const { t, pose, hand: up } of poses.filter((p) => p.t > off + 0.14 && p.t < stood + 0.3)) {
      if (pose) expect(pose.leftHand + pose.rightHand + pose.leftCarries + pose.rightCarries, `hands at ${t}`).toBeLessThan(0.01);
      expect(up, `hand over the deck at ${t}`).toBeGreaterThan(0.12);
    }
    // The trunk is nearly flat from the feet's landing until the surfer comes up.
    for (const { t, trunk } of poses.filter((p) => p.t > FEET_DOWN.back && p.t < stood + 0.1)) expect(trunk, `trunk at ${t}`).toBeLessThan(20);
    expect(poses.find((p) => p.t >= stood + 1)!.trunk).toBeGreaterThan(55);
    // The hands carry the whole weight of the shoulders while the legs swing under, and still some of it as the back foot lands; the chest comes up all the way.
    const carries = (t: number): number => { const { pose } = getting.find((p) => p.t >= t - 1e-9)!; return pose!.leftCarries + pose!.rightCarries; };
    expect(carries(0.5)).toBeGreaterThan(0.3);
    expect(carries(0.75)).toBeGreaterThan(0.02);
    for (let n = 1; n < getting.length; n += 1) expect(getting[n].pose!.chestLift).toBeGreaterThan(getting[n - 1].pose!.chestLift - 0.005);
    // The chest goes over the hands while they carry (`OVER_HANDS`), and is back over the feet at the stand. The feet's middle is 30 cm behind the board's.
    const ahead = (t: number): number => poses.find((p) => p.t >= t - 1e-9)!.ahead;
    expect(ahead(0.6)).toBeGreaterThan(0.15);
    expect(Math.abs(ahead(stood))).toBeLessThan(0.1);
    expect(poses.find((p) => p.phase === 'standing')!.pose).toBeUndefined();
    const down = poses.filter((p) => p.phase === 'recover');
    expect(down.length / 60).toBeGreaterThan(0.55);
    expect(down.length / 60).toBeLessThan(0.95);
  });

  it('starts the first turn right after the stand, not much later than the stiff body', () => {
    // The balance goes by the legs' own fold for both, though the body still comes up out of a low crouch: told how low it is, it pressed past the edge of the feet on big waves.
    const nose = (options: RideSessionOptions): number => {
      let from = 0, stood = -1, turned = 0;
      ride(options, face(), { speed: 5 }, 4, (t, s) => {
        const heading = Math.atan2(2 * (s.board.orientation.x * s.board.orientation.z + s.board.orientation.w * s.board.orientation.y), 1 - 2 * (s.board.orientation.x ** 2 + s.board.orientation.y ** 2));
        if (s.phase === 'standing') {
          if (stood < 0) { stood = t; from = heading; }
          if (at(t - stood, 1)) turned = Math.abs(heading - from);
        }
        return { paddle: t < 1, popUp: at(t, 1), steer: s.phase === 'standing' ? 1 : 0 };
      });
      return turned;
    };
    const stiff = nose(HIS), body = nose(BODY);
    expect(body).toBeGreaterThan(stiff - (4 * Math.PI) / 180);
  });

  it('gets up over the deck that is under it, and not into it', () => {
    // The same way up over a deck that lies at 0, that lies 7 cm up and that slopes: each part is that much higher all the way, and no more.
    const masses = [20, 25, 6, 4, 4, 8, 8], times = [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.7, 0.9, RISE_TIME];
    const from = [0, 0.1, -0.52, 0, 0.18, -0.08, 0, 0.32, 0.25, 0.28, 0.05, -0.1, -0.28, 0.05, -0.1, 0.08, 0.05, -1.05, -0.08, 0.05, -1.05];
    const to = [0, 0.46, -0.46, 0, 0.62, -0.21, 0, 0.86, 0.03, 0.2, 0.36, 0, -0.2, 0.36, 0, 0, 0.22, -0.045, 0, 0.22, -0.555];
    const way = (deck: (z: number) => number, t: number): Float64Array => {
      const on = (x: number[]): number[] => x.map((v, k) => (k % 3 === 1 ? v + deck(x[k + 1]) : v));
      const parts = new Float64Array(21);
      riseAt(t, true, on(from), on(to), masses, parts, new Float64Array(21), deck);
      return parts;
    };
    for (const t of times) {
      const [flat, up] = [way(() => 0, t), way(() => 0.07, t)];
      for (let k = 0; k < 21; k += 1) expect(up[k], `part ${k} at ${t}`).toBeCloseTo(flat[k] + (k % 3 === 1 ? 0.07 : 0), 9);
      expect(flat[1], `hips at ${t}`).toBeGreaterThan(0.079);
    }
    // And in a ride: the hips stay on the board as they lie there, with what the flesh gives.
    let lowest = 1;
    ride(BODY, face(), { speed: 5 }, 2, (t, s) => {
      const lying = s.rider.lyingPose;
      if (lying && lying.rise > 0) lowest = Math.min(lowest, lying.hips[1]);
      return { paddle: t < 1, popUp: at(t, 1) };
    });
    expect(lowest).toBeGreaterThan(0.078);
    expect(lowest).toBeLessThan(0.1);
  });

  it('gets up the same whichever way the wave runs', () => {
    // The slope and the heading turned together: the same ride, read in the turned frame.
    const turned = (turn: number, slopeX: number, slopeZ: number) => {
      const c = Math.cos(turn);
      const s = Math.sin(turn);
      const water = new PlaneWater({ slopeX: slopeX * c + slopeZ * s, slopeZ: slopeZ * c - slopeX * s });
      const back = new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), -turn);
      return ride(BODY, water, { speed: 5, heading: turn }, 5, (t) => ({ paddle: t < 1, popUp: at(t, 1) })).ticks.map(({ phase, board }) => {
        const side = new Vector3(1, 0, 0).applyQuaternion(back.clone().multiply(new Quaternion(board[3], board[4], board[5], board[6])));
        return { phase, at: new Vector3(board[0], board[1], board[2]).applyQuaternion(back), roll: (Math.asin(side.y) * 180) / Math.PI };
      });
    };
    for (const [x, z] of [[0, -0.25], [0.1, -0.25], [0.15, -0.35]]) {
      const straight = turned(0, x, z);
      const until = straight.findIndex(({ phase }) => phase === 'fallen');
      for (const angle of [30, 60, 90]) {
        const other = turned((angle * Math.PI) / 180, x, z);
        for (let n = 0; n < (until < 0 ? straight.length : until); n += 1) {
          expect(other[n].phase, `${angle}, ${n}`).toBe(straight[n].phase);
          expect(Math.abs(other[n].roll - straight[n].roll), `roll, ${angle}, ${n}`).toBeLessThan(0.01);
          expect(other[n].at.distanceTo(straight[n].at), `place, ${angle}, ${n}`).toBeLessThan(0.001);
        }
      }
    }
  });

  it('gets up a second time as it did the first, whatever was held at the first stand', () => {
    for (const first of [{ crouch: 1 }, { compress: 1 }, {}]) {
      const loads: number[] = [];
      const { ticks, session } = ride(BODY, face(), { speed: 5 }, 8, (t, s) => {
        loads.push(s.rider.contact.load);
        return { popUp: at(t, 1) || at(t, 4.4) || at(t, 6), ...(t < 3.2 ? first : {}) };
      });
      const stands = ticks.flatMap(({ phase }, n) => (phase === 'standing' && ticks[n - 1].phase !== 'standing' ? [n] : []));
      expect(stands).toHaveLength(2);
      for (let n = stands[1]; n < stands[1] + 18; n += 1) expect(placed(ticks[n - 1], ticks[n]), `${JSON.stringify(first)}, ${n - stands[1]}`).toBeLessThan(0.01);
      // The load a tick ends with is read at the start of the next one.
      expect(Math.max(...loads.slice(stands[1] + 1, stands[1] + 4))).toBeLessThan(1.5);
      expect(session.phase).toBe('standing');
    }
  });

  it('stands up a second time with a new low turn before them: what the turns before were says nothing any more (`turnForce`)', () => {
    let before: number | undefined, after: number | undefined, was = 'prone';
    const { ticks } = ride({ ...BODY, turnForce: 'on' }, face(), { speed: 7 }, 6, (t, s) => {
      const low = s.rider.turnForce!['first'];
      if (s.phase === 'standing' && was !== 'standing') after = low;
      else if (s.phase === 'standing' && after === 0 && low !== 0) before = low;
      was = s.phase;
      return { popUp: at(t, 1) || at(t, 3.2) || at(t, 4.6), steer: t > 1.8 && t < 2.6 ? 0.5 : 0 };
    });
    expect(ticks.flatMap(({ phase }, n) => (phase === 'standing' && ticks[n - 1].phase !== 'standing' ? [n] : []))).toHaveLength(2);
    expect(before).not.toBe(0);
    expect(before).toBeDefined();
    expect(after).toBe(0);
  });

  it('lies down out of the front pump, and the pump is over', () => {
    for (const later of [20, 22, 24]) {
      let pumped = false;
      const { ticks } = ride(BODY, face(), { speed: 5 }, 7, (t, s) => {
        if (s.phase === 'standing') pumped ||= s.rider.frontPumping;
        else expect(s.rider.frontPumping, `${later}, ${t}`).toBe(false);
        return { popUp: at(t, 1) || at(t, 3.6 + later * STEP), frontPump: at(t, 3.6) };
      });
      expect(pumped).toBe(true);
      expect(ticks.at(-1)!.phase).toBe('prone');
    }
  });

  it('put down standing after a ride that got up, is not still getting up', () => {
    const { session } = ride(BODY, face(), { speed: 5 }, 2.6, (t) => ({ paddle: t < 1, popUp: at(t, 1) }));
    expect(session.rider.ownRiseAt(2.6)).toBeDefined();
    session.place({ x: 0, z: 0, heading: 0, speed: 5, phase: 'standing' }, face());
    session.step(STEP, face(), { paddle: false, popUp: false, steer: 0 });
    expect(session.rider.ownRiseAt(STEP)).toBeUndefined();
  });

  it('aims at the turn it takes on the way to the feet, as fast as it takes it', () => {
    // On a steep face, where the way from the deck's turn to upright is long: how fast the turn the body aims at turns, against the pace it is told. Told a quarter too little, it came late.
    const last = new Quaternion();
    const told = new Vector3();
    let whole = 0;
    let off = 0;
    ride(BODY, new PlaneWater({ slopeZ: -0.4 }), { speed: 5 }, 2.4, (t, s) => {
      const { own } = s.rider as unknown as { own: { frame: Quaternion; lead: Float64Array; follow: Float64Array } };
      const turn = own.frame.clone().multiply(last.clone().invert());
      const pace = new Vector3(turn.x, turn.y, turn.z).multiplyScalar((2 * Math.sign(turn.w)) / STEP);
      const { x, y, z } = s.board.angularVelocity;
      const now = new Vector3(...[0, 1, 2].map((k) => own.lead[3 + k] + own.follow[k * 3] * x + own.follow[k * 3 + 1] * y + own.follow[k * 3 + 2] * z) as [number, number, number]);
      if (s.phase === 'landing' && s.rider.inPhase > 0.1 && s.rider.inPhase < 0.3) {
        off += pace.distanceTo(now.clone().add(told).multiplyScalar(0.5));
        whole += pace.length();
      }
      last.copy(own.frame);
      told.copy(now);
      return { paddle: t < 1, popUp: at(t, 1) };
    });
    expect(whole).toBeGreaterThan(1);
    expect(off / whole).toBeLessThan(0.2);
  });

  it('does not spin the board up in the air under a surfer getting up', () => {
    const drop = (stance: 'regular' | 'goofy', heading: number, when: number, by: number, over: number): number => {
      let level = 0;
      const water = face();
      const session = new RideSession({ ...BODY, stance });
      session.place({ x: 0, z: 0, heading, speed: 5, phase: 'prone' }, water);
      let most = 0;
      for (let n = 0; n < 240; n += 1) {
        const t = n * STEP;
        if (t >= when - 1e-9 && t < when + over - 1e-9) level -= (by * STEP) / over;
        session.step(STEP, new PlaneWater({ slopeZ: -0.25, level }), { paddle: t < 1, popUp: at(t, 1), steer: 0 });
        expect([...session.board.position.toArray(), ...session.board.orientation.toArray()].every(Number.isFinite), `${stance}, ${heading}, ${by} m, ${t}`).toBe(true);
        if (session.phase === 'push' || session.phase === 'landing') most = Math.max(most, session.board.angularVelocity.length());
      }
      return most;
    };
    // The water 2 or 3 m lower at once: the board turned at up to 163 rad/s, and then the numbers ran out.
    for (const stance of ['regular', 'goofy'] as const) for (const by of [2, 3]) drop(stance, -2.2, 73 * STEP, by, STEP);
    // A ledge of 60 cm: up to 113 rad/s.
    for (let k = 0; k < 24; k += 1) expect(drop(k & 1 ? 'goofy' : 'regular', (k % 4) * 0.35, 1.02 + k * 0.05, 0.6, 9 * STEP), `${k}`).toBeLessThan(25);
  });

  it('is plain data, so that a ride can go on from a copy of it (the time map and the counts copy surfers so)', () => {
    const { session } = ride(BODY, face(), { speed: 5 }, 1.5, (t) => ({ paddle: t < 1, popUp: at(t, 1) }));
    expect(Object.entries(session.rider).filter(([, value]) => typeof value === 'function').map(([key]) => key)).toEqual([]);
  });

  it('knocked off, goes on as it was moving', () => {
    const { ticks } = ride(BODY, new PlaneWater(), { speed: 1 }, 2, (t, s) => {
      if (at(t, 1)) {
        s.board.velocity.x += 4;
        s.board.velocity.y -= 2;
        s.board.angularVelocity.z += 4;
      }
      return {};
    });
    const off = ticks.findIndex((k) => k.phase === 'fallen');
    expect(off).toBeGreaterThan(60);
    expect(placed(ticks[off - 1], ticks[off])).toBeLessThan(0.01);
    expect(placed(ticks[off], ticks[off + 1])).toBeLessThan(0.01);
    expect(step(ticks[off - 1], ticks[off])).toBeLessThan(0.3);
  });

  it('dives with the board and climbs on again without a jump', () => {
    const dive = (options: RideSessionOptions): Tick[] => ride(options, new PlaneWater(), { speed: 1 }, 7, (t) => ({ paddle: t < 1, duckDive: t >= 1 && t < 1.6 ? 1 : 0 })).ticks;
    const ticks = dive(BODY), stiff = dive(HIS);
    // The trunk and the head go on as they were moving. An arm or a leg that was paddling still stops within a tick, up to 2 cm of its way, as the stiff body's does.
    const start = (of: Tick[], count?: number): number => Math.max(...[60, 61, 62].map((n) => placed(of[n - 1], of[n], count)));
    expect(start(ticks, 3)).toBeLessThan(0.003);
    expect(start(ticks)).toBeLessThan(start(stiff) + 0.001);
    expect(ticks.at(-1)!.phase).toBe('prone');
    for (let n = 1; n < ticks.length; n += 1) expect(step(ticks[n - 1], ticks[n]), `at ${ticks[n].t.toFixed(3)}`).toBeLessThan(0.5);
  });

  it('holds the board it dives with as calmly as the stiff body does', () => {
    // How much the board's own pitch changes from one tick to the next in two seconds under water. While the deck gave way to the body for the whole dive it was 3.4 rad/s, against 0.7.
    const shake = (options: RideSessionOptions): number => {
      const turn = new Vector3(), back = new Quaternion(), rates: number[] = [];
      ride(options, new PlaneWater(), { speed: 1 }, 3.5, (t, s) => {
        if (t > 1.5) rates.push(turn.copy(s.board.angularVelocity).applyQuaternion(back.copy(s.board.orientation).invert()).x);
        return { paddle: t < 1, duckDive: t >= 1 ? 1 : 0 };
      });
      return Math.sqrt(rates.slice(1).reduce((sum, rate, n) => sum + (rate - rates[n]) ** 2, 0) / (rates.length - 1));
    };
    expect(shake(BODY)).toBeLessThan(1.3 * shake(HIS));
  });
});
