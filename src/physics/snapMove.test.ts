import { describe, expect, it } from 'vitest';
import { snapMoveSwitch } from '../game/PhysicalMode';
import { PlaneWater } from './PlaneWater';
import type { WaterSample } from './SurfWater';
import { RideSession, type RideInput, type RideSessionOptions } from './RideSession';
import { SNAP_LIGHT, SnapMove, WALL_TURN, WallTurn } from './snapMove';

/** The surfer's own switches of the owner's address, as `acrossUp.test.ts` has them. */
const HIS: RideSessionOptions = {
  rider: 'new', feltFrame: 'deck', riderBody: 'two', stanceReach: 'keep', plantFloor: '6', flows: 'three', legTwist: 'braced', deckHollow: 'dry', frontPump: 'legs', reverseDip: 'sink-pace-compress',
  climbUnder: 'on', fastRail: 'on', bothHeld: 'deeper', waterPicture: 'face', legPace: 'feet', standRise: 'path', balanceKnees: 'off', comeUp: 'quick', leanIn: 'quick', slowBoard: 'square',
};
const GAMES: Record<string, RideSessionOptions> = { today: HIS, 'the version to try': { ...HIS, comeUp: 'across', turnForce: 'on' } };
const STEP = 1 / 60, DEG = 180 / Math.PI;
type Hands = (t: number) => Partial<RideInput>;
/** A surfer standing on a plane of water that rises on the side of the first turn, as the wave does: every step's lean across, the legs' depth and all that says a ride is the same. */
/** A wave toward +z: 8 degrees up to 1.5 m behind the surfer's start, then a wall of `angle` as far as the crest 2 m on, and a gentle back. */
class WallWater extends PlaneWater {
  private readonly wall: PlaneWater;
  private readonly back: PlaneWater;
  constructor(angle: number) {
    const gentle = Math.tan(8 / DEG), steep = Math.tan(angle / DEG);
    super({ slopeX: 0, slopeZ: -gentle });
    this.wall = new PlaneWater({ slopeX: 0, slopeZ: -steep, level: 1.5 * (gentle - steep) });
    this.back = new PlaneWater({ slopeX: 0, slopeZ: 0.2, level: 1.5 * gentle + 2 * steep + 3.5 * 0.2 });
  }
  private at(z: number): PlaneWater | undefined { return z < -3.5 ? this.back : z < -1.5 ? this.wall : undefined; }
  override surfaceAt(x: number, z: number): number { return this.at(z)?.surfaceAt(x, z) ?? super.surfaceAt(x, z); }
  override sampleAt(x: number, y: number, z: number, out: WaterSample): WaterSample { return this.at(z)?.sampleAt(x, y, z, out) ?? super.sampleAt(x, y, z, out); }
}

/** Along that wave with the nose 25 degrees up it, the Snap from 0.1 s on and the stick to the beach from 0.4 s on; the surfer rides toward +x (`side` 1) or -x. */
function climb(options: RideSessionOptions, angle: number, side: number) {
  const water = new WallWater(angle), session = new RideSession(options), rider = session.rider as unknown as { twistBody: { angle: number }; wallTurn?: WallTurn; bank: { angle: number } };
  session.place({ x: 0, z: 0, heading: (side * 115) / DEG, speed: 8, phase: 'standing' }, water);
  return Array.from({ length: 54 }, (_, i) => {
    session.step(STEP, water, { paddle: false, popUp: false, steer: i < 24 ? 0 : -side, snap: i < 6 ? 0 : 1 });
    const { centerOfMass: c, orientation: q } = session.board;
    return { phase: rider.wallTurn?.phase ?? 0, mirrored: [c.x * side, c.y, c.z, q.w, q.x, q.y * side, q.z * side, rider.twistBody.angle * side, rider.bank.angle * side], twist: rider.twistBody.angle * side * DEG };
  });
}

function ride(options: RideSessionOptions, hands: Hands, frames = 150, wall = 6) {
  const water = new PlaneWater({ slopeX: -Math.tan(wall / DEG), slopeZ: 0 }), session = new RideSession(options), rider = session.rider as unknown as {
    bank: { angle: number }; leg: { rest: number }; attached: boolean; snapping: number; snapShown: number };
  session.place({ x: 0, z: 0, heading: 0, speed: 10, phase: 'standing' }, water);
  return Array.from({ length: frames }, (_, i) => {
    session.step(STEP, water, { paddle: false, popUp: false, steer: 0, ...hands(i * STEP) });
    const { x, y, z } = session.board.position, q = session.board.orientation;
    return { t: i * STEP, lean: rider.bank.angle * DEG, deep: -rider.leg.rest, up: rider.attached, snapping: rider.snapping, shown: rider.snapShown, row: [x, y, z, q.x, q.y, q.z, q.w, rider.bank.angle, rider.leg.rest, rider.attached ? 1 : 0] };
  });
}
const ramp = (t: number, over: number): number => Math.max(0, Math.min(1, t / over));
/** The low turn in Crouch, let go at 1 s; the stick thrown over at 1.2 s. */
const turn = (more: (t: number) => Partial<RideInput> = () => ({})): Hands => (t) => ({ crouch: t < 1 ? 1 : 0, steer: -ramp(t - 0.4, 0.1) + 2 * ramp(t - 1.2, 0.1), ...more(t) });
const pressed = turn((t) => ({ snap: t >= 1 && t < 2 ? 1 : 0 }));

describe('`snapMove: rhythm`', () => {
  it('leaves every ride without the button as it is, to the last digit', () => {
    const hands: Hands[] = [turn(), turn((t) => ({ compress: t > 1.2 ? 1 : 0 })), (t) => ({ steer: -ramp(t - 0.4, 0.1), compress: t < 1.4 ? 1 : 0, trim: 0.4 }), (t) => ({ steer: 0.75 * Math.sin(3 * t) }), () => ({})];
    for (const snapMove of ['rhythm', 'light', 'wall'] as const) for (const [name, game] of Object.entries(GAMES)) hands.forEach((hand, i) => expect(ride({ ...game, snapMove }, hand).map((r) => r.row), `${snapMove}, ${name}, ${i}`).toEqual(ride(game, hand).map((r) => r.row)));
  });
  it('lets the lean out and the legs up on the climb, and bends them once the stick is thrown over', () => {
    for (const [name, game] of Object.entries(GAMES)) {
      const rows = ride({ ...game, snapMove: 'rhythm' }, pressed), climb = rows.filter((r) => r.t < 1.2 && r.up), thrown = rows.filter((r) => r.t > 1.7 && r.t < 2 && r.up);
      expect(Math.min(...climb.slice(-3).map((r) => r.deep)), name).toBeLessThan(Math.max(...climb.map((r) => r.deep)) - 0.02);
      expect(climb.every((r) => r.shown === 0), name).toBe(true);
      const held = turn((t) => ({ snap: t >= 1 ? 1 : 0, steer: -ramp(t - 0.4, 0.1) })), without: Hands = (t) => ({ ...held(t), snap: 0 }), at = (rows_: ReturnType<typeof ride>): number => rows_[Math.round(1.8 / STEP)].lean;
      expect(Math.abs(at(ride({ ...game, snapMove: 'rhythm' }, held))), name).toBeLessThan(Math.abs(at(ride(game, without))) - 8);
      if (thrown.length) expect(Math.max(...thrown.map((r) => r.deep)), name).toBeGreaterThan(0.25);
      expect(rows.every((r) => r.snapping === 0), name).toBe(true);
      expect(rows.some((r) => r.shown === 1), name).toBe(true);
    }
  });
  it('throws nothing while the stick still holds the low turn, on a stick or on keys, eased or not', () => {
    // The button from 1.2 s on, the stick never thrown: before, the lean came out to 12 degrees and the same stick then threw the surfer 50 degrees back into the low turn, the legs folded.
    const holds: Record<string, Hands> = {
      'three quarters': (t) => ({ steer: -0.75 * ramp(t - 0.4, 0.1) }),
      'all the way': (t) => ({ steer: -ramp(t - 0.4, 0.1) }),
      keys: (t) => ({ steer: -ramp(t - 0.4, 0.25) }),
      'eased and out again': (t) => ({ steer: t < 1.5 || t > 1.9 ? -ramp(t - 0.4, 0.1) : -0.3 }),
    };
    for (const [name, game] of Object.entries(GAMES)) for (const [hold, steer] of Object.entries(holds)) {
      const rows = ride({ ...game, snapMove: 'rhythm' }, (t) => ({ ...steer(t), crouch: t < 1.2 ? 1 : 0, snap: ramp(t - 1.2, hold === 'keys' ? 0.2 : 0.02) }), 170), late = rows.filter((r) => r.t > 2.2 && r.t < 2.6 && r.up);
      expect(rows.some((r) => r.shown > 0), `${name}, ${hold}`).toBe(false);
      expect(late.length, `${name}, ${hold}`).toBeGreaterThan(20);
      expect(Math.max(...late.map((r) => Math.abs(r.lean))), `${name}, ${hold}`).toBeLessThan(20);
      expect(Math.max(...late.map((r) => r.deep)), `${name}, ${hold}`).toBeLessThan(0.05);
    }
  });
  it('throws nothing into a low turn that has just begun', () => {
    for (const [name, game] of Object.entries(GAMES)) for (const out of [0.75, 1]) for (const after of [-0.1, 0, 0.05, 0.15, 0.3]) {
      const rows = ride({ ...game, snapMove: 'rhythm' }, (t) => ({ crouch: t < 1.2 ? 1 : 0, steer: -out * ramp(t - 0.6, 0.1), snap: t >= 0.6 + after ? 1 : 0 }), 150);
      expect(rows.some((r) => r.shown > 0), `${name}, ${out}, ${after}`).toBe(false);
    }
  });
  it('knows the wave’s side through a moment of slope turned over, and keeps it while the turn is thrown', () => {
    const sides = (from: number, to: number, hands: Hands = () => ({})): { t: number; side: number; thrown: number }[] => {
      const water = new PlaneWater({ slopeX: -Math.tan(6 / DEG), slopeZ: 0 }), read = water.sampleAt.bind(water), session = new RideSession({ ...GAMES.today, snapMove: 'rhythm' }), rider = session.rider as unknown as { upSide: number; snapMove: SnapMove };
      let t = 0;
      water.sampleAt = (...at) => { const s = read(...at); return t >= from && t < to ? { ...s, slopeX: -s.slopeX } : s; };
      session.place({ x: 0, z: 0, heading: 0, speed: 10, phase: 'standing' }, water);
      return Array.from({ length: 120 }, (_, i) => { t = i * STEP; session.step(STEP, water, { paddle: false, popUp: false, steer: 0, ...hands(t) }); return { t, side: rider.upSide, thrown: rider.snapMove.side }; });
    };
    const at = (rows: ReturnType<typeof sides>, t: number): number => rows[Math.round(t / STEP)].side;
    expect([at(sides(9, 9), 0.1), at(sides(9, 9), 0.4)]).toEqual([0, -1]);
    expect(sides(1, 1.15).slice(30).every((r) => r.side === -1)).toBe(true);
    expect(at(sides(1, 1.6), 1.5)).toBe(1);
    const thrown = sides(1, 1.6, (t) => ({ steer: ramp(t - 0.8, 0.1), snap: t >= 0.7 ? 1 : 0 })).filter((r) => r.t >= 1);
    expect(thrown.every((r) => r.thrown === 1 && r.side === -1)).toBe(true);
  });
  it('takes the back of the wave in front, which sinks under the board, for no face of the surfer’s own wave', () => {
    // In the trough the water rises toward the beach as well: up the next wave's back. The throw to that side was refused there.
    for (const [name, game] of Object.entries(GAMES)) {
      const water = new PlaneWater({ slopeX: Math.tan(6 / DEG), slopeZ: 0, flow: { x: 0, y: -0.7, z: 0 } }), session = new RideSession({ ...game, snapMove: 'rhythm' }), rider = session.rider as unknown as { upSide: number; snapMove: SnapMove };
      session.place({ x: 0, z: 0, heading: 0, speed: 10, phase: 'standing' }, water);
      const rows = Array.from({ length: 80 }, (_, i) => { session.step(STEP, water, { paddle: false, popUp: false, steer: 0, ...pressed(i * STEP) }); return { side: rider.upSide, thrown: rider.snapMove.side }; });
      expect(rows[Math.round(0.4 / STEP)].side, name).toBe(-1);
      expect(rows[Math.round(1.29 / STEP)].thrown, name).toBe(1);
    }
  });
  it('is thrown however late the button comes after the stick, and again when it is pressed again', () => {
    for (const [name, game] of Object.entries(GAMES)) for (const late of [0.1, 0.2, 0.4, 0.7]) {
      const rows = ride({ ...game, snapMove: 'rhythm' }, turn((t) => ({ snap: t >= 1.2 + late && Math.abs(t - 1.35 - late) > 0.05 ? 1 : 0 })), 135).filter((r) => r.up), shown = (from: number, to: number) => rows.filter((r) => r.t >= from && r.t < to).map((r) => r.shown);
      expect(Math.min(...shown(1.24 + late, 1.29 + late)), `${name}, ${late}`).toBe(1);
      expect(Math.max(...shown(1.32 + late, 1.38 + late)), `${name}, ${late}`).toBe(0);
      expect(Math.min(...shown(1.44 + late, 1.55 + late)), `${name}, ${late}`).toBe(1);
    }
  });
  it('`light`: the same up to upright, then the legs fold so that the feet are light, and no deeper than it says', () => {
    for (const [name, game] of Object.entries(GAMES)) {
      const water = new PlaneWater({ slopeX: -Math.tan(6 / DEG), slopeZ: 0 }), rows = (['rhythm', 'light'] as const).map((snapMove) => {
        const session = new RideSession({ ...game, snapMove }), rider = session.rider as unknown as { leg: { rest: number }; bank: { angle: number }; legLoad: number; mass: number; contact: { force: { length(): number } }; snapMove: SnapMove; attached: boolean };
        session.place({ x: 0, z: 0, heading: 0, speed: 10, phase: 'standing' }, water);
        return Array.from({ length: 120 }, (_, i) => {
          session.step(STEP, water, { paddle: false, popUp: false, steer: 0, ...pressed(i * STEP) });
          return { side: rider.snapMove.side, over: rider.snapMove.side * rider.bank.angle * DEG, deep: -rider.leg.rest, feet: rider.contact.force.length() / (rider.mass * 9.81), up: rider.attached };
        }).filter((q) => q.side !== 0 && q.up);
      });
      const [rhythm, light] = rows, before = light.filter((q) => q.over < 0), most = (L: typeof light): number => Math.max(...L.filter((q) => q.over > 4 && q.over < 30 && q.deep < SNAP_LIGHT.depth - 0.02).map((q) => q.feet));
      expect(before.length, name).toBeGreaterThan(5);
      expect(before, name).toEqual(rhythm.slice(0, before.length));
      // Light until the body leans far enough, or the legs are as deep as they go: then the weight comes back.
      expect(most(light), name).toBeLessThan(0.55);
      expect(most(rhythm), name).toBeGreaterThan(0.6);
      expect(Math.max(...light.map((q) => q.deep)), name).toBeLessThan(SNAP_LIGHT.depth + 0.03);
    }
  });
  it('Low held all through, button and stick together: a third of the way back, and up longer than with the whole of it', () => {
    for (const snapMove of ['rhythm', 'light'] as const) for (const speed of [7, 8.5, 10]) for (const slope of [0, 0.12]) {
      const up = [undefined, 1].map((bent) => {
        const water = new PlaneWater({ slopeX: -slope, slopeZ: 0 }), session = new RideSession({ ...GAMES['the version to try'], snapMove }), rider = session.rider as unknown as { attached: boolean; snapMove: SnapMove };
        if (bent) rider.snapMove.its = { ...rider.snapMove.its, bent };
        session.place({ x: 0, z: 0, heading: 0, speed, phase: 'standing' }, water);
        let i = 0, far = 0;
        for (; i < 240 && rider.attached; i += 1) {
          const t = i * STEP;
          session.step(STEP, water, { paddle: false, popUp: false, steer: -0.4 * ramp(t - 0.4, 0.1) + 1.4 * ramp(t - 1.4, 0.1), compress: 1, snap: t >= 1.4 ? 1 : 0 });
          far = Math.min(far, rider.snapMove.place);
        }
        return { after: i * STEP - 1.4, far };
      });
      expect(up[0].far, `${snapMove}, ${speed}, ${slope}`).toBeGreaterThan(-0.075);
      expect(up[0].after, `${snapMove}, ${speed}, ${slope}`).toBeGreaterThan(0.85);
      if (speed > 7) expect(up[0].after, `${snapMove}, ${speed}, ${slope}`).toBeGreaterThan(up[1].after);
    }
  });
  it('the button and the push of the legs together take the hips no further back than the further of the two', () => {
    for (const snapMove of ['rhythm', 'light'] as const) {
      const water = new PlaneWater({ slopeX: -Math.tan(6 / DEG), slopeZ: 0 }), session = new RideSession({ ...GAMES['the version to try'], snapMove });
      const rider = session.rider as unknown as { snapMove: SnapMove; turnForce: { place: number }; standingBody: { goPlace: number }; attached: boolean }, both: number[] = [];
      session.place({ x: 0, z: 0, heading: 0, speed: 7, phase: 'standing' }, water);
      for (let i = 0; i < 110 && rider.attached; i += 1) {
        session.step(STEP, water, { paddle: false, popUp: false, steer: 0, ...pressed(i * STEP) });
        expect(rider.standingBody.goPlace, `${snapMove}, ${i}`).toBe(Math.min(rider.snapMove.place, rider.turnForce.place));
        both.push(Math.max(rider.snapMove.place, rider.turnForce.place));
      }
      // Both have a way back in this ride, or it would prove nothing.
      expect(Math.min(...both), snapMove).toBeLessThan(-0.05);
    }
  });
  it('takes the surfer over as quickly from a small lean as from a deep one', () => {
    // Thrown late, the lean has come out on the climb: under 20 degrees over the old side the lean asked used to go over at a quarter of the pace.
    for (const [name, game] of Object.entries(GAMES)) for (const late of [0.2, 0.6]) {
      const water = new PlaneWater({ slopeX: -Math.tan(6 / DEG), slopeZ: 0 }), session = new RideSession({ ...game, snapMove: 'rhythm' }), rider = session.rider as unknown as { leanAsked: number; bank: { angle: number }; standingBody: { goPlace: number } };
      session.place({ x: 0, z: 0, heading: 0, speed: 10, phase: 'standing' }, water);
      const rows = Array.from({ length: Math.round((1.35 + late) / STEP) }, (_, i) => {
        const t = i * STEP; session.step(STEP, water, { paddle: false, popUp: false, steer: -ramp(t - 0.4, 0.1) + ramp(t - 0.9, 0.1) + ramp(t - 1 - late, 0.1), snap: t >= 0.9 ? 1 : 0 });
        return { t, asked: rider.leanAsked * DEG, lean: rider.bank.angle * DEG, hips: rider.standingBody.goPlace };
      }), at = (t: number) => rows[Math.round(t / STEP)];
      if (late > 0.5) expect(at(1 + late).lean, name).toBeGreaterThan(-20);
      expect(at(1.25 + late).asked, `${name}, ${late}`).toBeGreaterThan(35);
      expect(at(1 + late).hips, name).toBeLessThan(-0.05);
      expect(at(0.85).hips, name).toBeGreaterThan(-0.05);
    }
  });
  it('knows no side of the wave any more after lying down and standing up again', () => {
    const water = new PlaneWater({ slopeZ: -0.25 }), session = new RideSession({ ...GAMES.today, lying: 'body', climbWater: 'board', fallUp: 'on', fallBody: 'muscles', snapMove: 'rhythm' });
    const rider = session.rider as unknown as { upSide: number; snapMove: { low: number } }, rows: { phase: string; low: number; side: number }[] = [];
    session.place({ x: 0, z: 0, heading: 0, speed: 5, phase: 'prone' }, water);
    for (let i = 0; i < 480; i += 1) {
      const t = i * STEP, at = (when: number): boolean => i === Math.round(when / STEP);
      session.step(STEP, water, { paddle: false, popUp: at(1) || at(4.4) || at(6), steer: t > 2.4 && t < 3.1 ? -1 : 0 });
      rows.push({ phase: session.phase, low: rider.snapMove.low, side: rider.upSide });
    }
    const stands = rows.flatMap((r, i) => (i > 0 && r.phase === 'standing' && rows[i - 1].phase !== 'standing' ? [i] : []));
    expect(stands).toHaveLength(2);
    expect(rows[stands[1] - 1].low).toBe(-1);
    expect([rows[stands[1]].low, rows[stands[1]].side]).toEqual([0, 0]);
  });
  it('keeps its fold beside the player’s own stance: the Snap let go with the stick out is no stance let go by hand', () => {
    for (const [name, game] of Object.entries(GAMES)) {
      const session = new RideSession({ ...game, snapMove: 'rhythm' }), rider = session.rider as unknown as { compress: number; compressAsked: number; playersDepth: number; snapMove: SnapMove };
      const water = new PlaneWater({ slopeX: -Math.tan(6 / DEG), slopeZ: 0 });
      session.place({ x: 0, z: 0, heading: 0, speed: 10, phase: 'standing' }, water);
      let folded = 0;
      for (let i = 0; i < 110; i += 1) {
        session.step(STEP, water, { paddle: false, popUp: false, steer: 0, ...pressed(i * STEP) });
        if (rider.snapMove.fold > 0) { folded += 1; expect(rider.compressAsked, name).toBe(1); expect([rider.compress, rider.playersDepth], name).toEqual([0, 0]); }
      }
      expect(folded, name).toBeGreaterThan(20);
    }
  });
  it('is today’s Snap without the switch, and without a planned balance', () => {
    expect(ride(HIS, pressed).some((r) => r.snapping === 1)).toBe(true);
    expect(ride({ ...HIS, waterPicture: undefined, snapMove: 'rhythm' }, pressed).some((r) => r.snapping === 1)).toBe(true);
  });
  it('is on for its own words alone', () => {
    for (const word of ['rhythm', 'light', 'wall']) expect(snapMoveSwitch(`?snapMove=${word}`)).toEqual({ snapMove: word });
    for (const other of ['', '?snapMove=on', '?snapMove=', '?snapMove=Rhythm ']) expect(snapMoveSwitch(other), other).toEqual({});
  });
});

describe('`snapMove: wall`', () => {
  const stands = Math.round(WALL_TURN.stands * DEG);
  it('is `light` to the last digit where no steep wall stands in front of the crest', () => {
    for (const [name, game] of Object.entries(GAMES)) {
      expect(ride({ ...game, snapMove: 'wall' }, pressed).map((r) => r.row), name).toEqual(ride({ ...game, snapMove: 'light' }, pressed).map((r) => r.row));
      expect(climb({ ...game, snapMove: 'wall' }, stands - 3, 1), `${name}, a wall`).toEqual(climb({ ...game, snapMove: 'light' }, stands - 3, 1));
    }
  });
  it('winds the shoulders up with the button and throws them over with the stick, the same on a wave to the other side', () => {
    const turns = [1, -1].map((side) => climb({ ...GAMES['the version to try'], snapMove: 'wall' }, stands + 10, side)), [one, other] = turns;
    expect(one[5].phase).toBe(0);
    expect(one[23].phase).toBe(1);
    expect(one[40].phase).toBeGreaterThan(1);
    expect(Math.abs(one[23].twist)).toBeGreaterThan(20);
    expect(Math.sign(one[40].twist - one[23].twist)).toBe(-Math.sign(one[23].twist));
    one.slice(0, 36).forEach((row, i) => row.mirrored.forEach((v, k) => expect(other[i].mirrored[k], `${i}, ${k}`).toBeCloseTo(v, 3)));
  });
  it('asks nothing before the button and nothing after it', () => {
    const turn_ = new WallTurn(), held = [0, 0];
    expect(turn_.on).toBe(false);
    turn_.hold(held, 0, 0, 0, 800, { angle: 0, rate: 0 }, 0);
    expect(held).toEqual([0, 0]);
    expect([turn_.lean(1, 1), turn_.legs, turn_.along, turn_.bends({ angle: 0.1, rate: 0 })]).toEqual([undefined, undefined, 0, undefined]);
  });
});

describe('SnapMove', () => {
  const now = (move: SnapMove, held: number, steer: number, lean: number, able = true, up = 0): (number | string)[] => { move.step(STEP, held, steer, lean / DEG, able, up); return [move.side, move.fold, Math.round(move.lean * DEG), Number.isFinite(move.climb) ? Math.round(move.climb * DEG) : 'own']; };
  it('lets the lean out until the stick is thrown over, and is over with the button or the stick let go', () => {
    const move = new SnapMove();
    expect(now(move, 0, -1, -40)).toEqual([0, 0, 0, 'own']);
    expect(now(move, 1, -1, -40)).toEqual([0, 0, 0, 12]);
    expect(now(move, 1, 0.3, -30)).toEqual([0, 0, 0, 12]);
    expect(now(move, 1, 1, -20)).toEqual([1, 1, 50, 'own']);
    expect(now(move, 1, 0.3, 30)).toEqual([1, 1, 50, 'own']);
    expect(now(move, 1, 0, 30)).toEqual([0, 0, 0, 12]);
    // Over again in the turn back: thrown again. To the side of the first turn: never.
    expect(now(move, 1, 1, 30)).toEqual([1, 1, 50, 'own']);
    expect(now(move, 1, -1, 30)).toEqual([0, 0, 0, 12]);
    expect(now(move, 0, -1, -30)).toEqual([0, 0, 0, 'own']);
  });
  it('`light`: asks the feet for a share of the weight from upright on until the body leans far enough', () => {
    const move = new SnapMove(true), at = (lean: number, stick = 1, held = 1): number[] => { move.step(STEP, held, stick, lean / DEG, true, -1); return [move.side, move.fold, Math.round(move.lean * DEG), move.carries(lean / DEG)]; };
    for (const lean of [-20, -1, 31]) expect(at(lean), `${lean}`).toEqual([1, 1, 50, 0]);
    for (const lean of [1, 15, 29]) expect(at(lean), `${lean}`).toEqual([1, 1, 50, SNAP_LIGHT.share]);
    // Nothing before the throw, nothing with the button or the stick let go.
    expect(at(5, 1, 0)).toEqual([0, 0, 0, 0]);
    expect(at(5, 0)).toEqual([0, 0, 0, 0]);
    const rhythm = new SnapMove(); rhythm.step(STEP, 1, 1, 0.1, true, -1); expect(rhythm.carries(0.1)).toBe(0);
  });
  it('the hips go all the way back until the throw, and from there as far as the legs were long at it, whatever they do then', () => {
    const go = (long: (t: number) => number, throws: number): number[] => {
      const move = new SnapMove();
      return Array.from({ length: 90 }, (_, i) => { move.step(STEP, 1, i * STEP >= throws ? 1 : 0, 0, true, -1); move.weigh(STEP, long(i * STEP)); return move.place; });
    };
    // Long legs, then the fold of the Snap from the step after the throw on: all of the way, and it stays.
    const tall = go((t) => (t < 0.41 ? 1 : 0), 0.4);
    expect(tall[89]).toBeCloseTo(-0.18, 2);
    expect(Math.max(...tall.map((p, i) => p - (tall[i - 1] ?? 0)))).toBeLessThanOrEqual(1e-9);
    // As deep as Low, the button with the stick: a third. Half as deep: two thirds. Legs that come up after the throw change nothing.
    expect(go(() => 0, 0)[89]).toBeCloseTo(-0.06, 2);
    expect(go(() => 0.5, 0)[89]).toBeCloseTo(-0.12, 2);
    expect(go((t) => (t < 0.4 ? 0 : 1), 0)[89]).toBeCloseTo(-0.06, 2);
    // Before the throw all of the way, on deep legs too; thrown over legs still as deep as Low they come forward to the third.
    const early = go(() => 0, 0.6);
    expect(early[35]).toBeLessThan(-0.17);
    expect(early[89]).toBeCloseTo(-0.06, 2);
    // Up by the throw: all of it.
    expect(go((t) => Math.min(1, t / 0.3), 0.6)[89]).toBeCloseTo(-0.18, 2);
  });
  it('throws only a stick that has left the low turn’s side since', () => {
    for (const out of [0.5, 0.75, 1]) {
      const move = new SnapMove(), held = [0, 0, 0, 12];
      now(move, 0, -out, -40);
      // Pressed, the stick kept: the lean comes out from under it, through upright, and nothing is thrown.
      for (const lean of [-40, -12, -9, -2, 3, -4]) expect(now(move, 1, -out, lean), `${out}, ${lean}`).toEqual(held);
      // Eased, not let go, and out again; the button let go and pressed again.
      for (const steer of [-0.3, -out]) expect(now(move, 1, steer, -6), `${out}, ${steer}`).toEqual(held);
      now(move, 0, -out, -6);
      expect(now(move, 1, -out, -6), `${out}`).toEqual(held);
      // Through the middle, or straight over: thrown.
      expect(now(move, 1, 0, -6)).toEqual(held);
      expect(now(move, 1, out, -6)).toEqual([1, 1, 50, 'own']);
    }
    // Where the wave's way up is known, its side never throws, the turn just begun or not yet; the other side does.
    for (const lean of [0, -5, -9, 6]) {
      expect(now(new SnapMove(), 1, -1, lean, true, -1), `${lean}`).toEqual([0, 0, 0, 12]);
      expect(now(new SnapMove(), 1, 1, lean, true, -1), `${lean}`).toEqual([1, 1, 50, 'own']);
    }
  });
  it('takes the first turn for the low one until the water has told the wave’s side', () => {
    for (const out of [0.4, 0.75, 1]) {
      const move = new SnapMove();
      // The button right after the low turn's stick, the lean still coming: before, it threw the surfer into the low turn.
      for (const lean of [2, 0, -4, -9, -14, -6, 1]) expect(now(move, 1, -out, lean), `${out}, ${lean}`).toEqual([0, 0, 0, 12]);
      expect(now(move, 1, 1, -5), `${out}`).toEqual([1, 1, 50, 'own']);
      // Let go and pressed again far over in the turn back: thrown again.
      expect(now(move, 0, 1, 35), `${out}`).toEqual([0, 0, 0, 'own']);
      expect(now(move, 1, 1, 35), `${out}`).toEqual([1, 1, 50, 'own']);
    }
    // A touch of the stick to the wrong side, without a lean, leaves nothing behind; and what the water says goes before the first turn.
    const touched = new SnapMove();
    now(touched, 0, 1, 3); now(touched, 0, 0, 0); now(touched, 0, -1, -15);
    expect(now(touched, 1, 1, -15)).toEqual([1, 1, 50, 'own']);
    const other = new SnapMove();
    now(other, 0, 1, 15); now(other, 0, 0, 5, true, -1);
    expect(now(other, 1, 1, 0, true, -1)).toEqual([1, 1, 50, 'own']);
    // Cleared, it knows nothing any more.
    other.clear();
    now(other, 0, -1, -15);
    expect(now(other, 1, -1, -15)).toEqual([0, 0, 0, 12]);
  });
  it('takes the hips back with the button and brings them home without it, with no jump and no swing', () => {
    const move = new SnapMove(), places: number[] = [];
    for (let i = 0; i < 150; i += 1) { move.step(STEP, i < 60 ? 1 : 0, 0, 0, true, -1); move.weigh(STEP); places.push(move.place); }
    expect(places[59]).toBeCloseTo(-0.18, 2);
    expect(Math.min(...places)).toBeGreaterThan(-0.181);
    expect(Math.max(...places.map((p, i) => Math.abs(p - (places[i - 1] ?? 0))))).toBeLessThan(0.02);
    expect(places[149]).toBe(0);
    expect(Math.max(...places)).toBe(0);
  });
  it('throws at once with the stick over already: the body still over the old side, upright, or in the turn back', () => {
    // The nose goes up the wave on the stick's − side. The button after the stick, the surfer 25 degrees over the old side, upright, 8, 20 and 40 over the new one.
    for (const lean of [-25, 0, 8, 20, 40]) {
      const move = new SnapMove();
      now(move, 0, -1, -40, true, -1); now(move, 0, 1, -30, true, -1); now(move, 0, 1, lean, true, -1);
      expect(now(move, 1, 1, lean, true, -1), `${lean}`).toEqual([1, 1, 50, 'own']);
      // Let go and pressed again in the turn back.
      expect(now(move, 0, 1, lean, true, -1), `${lean}`).toEqual([0, 0, 0, 'own']);
      expect(now(move, 1, 1, lean, true, -1), `${lean}`).toEqual([1, 1, 50, 'own']);
    }
    // The next low turn, straight out of that turn back: held, it throws nothing, whatever came before it.
    const move = new SnapMove();
    now(move, 1, 1, 40, true, -1); now(move, 0, -1, 30, true, -1); now(move, 0, -1, -25, true, -1);
    for (const lean of [-25, -11, -8, 2]) expect(now(move, 1, -1, lean, true, -1), `${lean}`).toEqual([0, 0, 0, 12]);
    expect(now(move, 1, 1, -5, true, -1)).toEqual([1, 1, 50, 'own']);
  });
  it('is nothing for a surfer who can’t make it', () => {
    expect(now(new SnapMove(), 1, 1, -40, false)).toEqual([0, 0, 0, 'own']);
  });
});
