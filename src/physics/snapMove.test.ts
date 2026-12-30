import { describe, expect, it } from 'vitest';
import { snapMoveSwitch } from '../game/PhysicalMode';
import { PlaneWater } from './PlaneWater';
import { RideSession, type RideInput, type RideSessionOptions } from './RideSession';
import { SnapMove } from './snapMove';

/** The surfer's own switches of the owner's address, as `acrossUp.test.ts` has them. */
const HIS: RideSessionOptions = {
  rider: 'new', feltFrame: 'deck', riderBody: 'two', stanceReach: 'keep', plantFloor: '6', flows: 'three', legTwist: 'braced', deckHollow: 'dry', frontPump: 'legs', reverseDip: 'sink-pace-compress',
  climbUnder: 'on', fastRail: 'on', bothHeld: 'deeper', waterPicture: 'face', legPace: 'feet', standRise: 'path', balanceKnees: 'off', comeUp: 'quick', leanIn: 'quick', slowBoard: 'square',
};
const GAMES: Record<string, RideSessionOptions> = { today: HIS, 'the version to try': { ...HIS, comeUp: 'across', turnForce: 'on' } };
const STEP = 1 / 60, DEG = 180 / Math.PI;
type Hands = (t: number) => Partial<RideInput>;
/** A surfer standing on a plane of water that rises on the side of the first turn, as the wave does: every step's lean across, the legs' depth and all that says a ride is the same. */
function ride(options: RideSessionOptions, hands: Hands, frames = 150) {
  const water = new PlaneWater({ slopeX: -Math.tan(6 / DEG), slopeZ: 0 }), session = new RideSession(options), rider = session.rider as unknown as {
    bank: { angle: number }; leg: { rest: number }; attached: boolean; snapping: number; snapShown: number; standingBody: { goPlace: number } };
  session.place({ x: 0, z: 0, heading: 0, speed: 10, phase: 'standing' }, water);
  return Array.from({ length: frames }, (_, i) => {
    session.step(STEP, water, { paddle: false, popUp: false, steer: 0, ...hands(i * STEP) });
    const { x, y, z } = session.board.position, q = session.board.orientation;
    return { t: i * STEP, lean: rider.bank.angle * DEG, deep: -rider.leg.rest, up: rider.attached, snapping: rider.snapping, shown: rider.snapShown, place: rider.standingBody.goPlace, row: [x, y, z, q.x, q.y, q.z, q.w, rider.bank.angle, rider.leg.rest, rider.attached ? 1 : 0] };
  });
}
const ramp = (t: number, over: number): number => Math.max(0, Math.min(1, t / over));
/** The low turn in Crouch, let go at 1 s; the stick thrown over at 1.2 s. */
const turn = (more: (t: number) => Partial<RideInput> = () => ({})): Hands => (t) => ({ crouch: t < 1 ? 1 : 0, steer: -ramp(t - 0.4, 0.1) + 2 * ramp(t - 1.2, 0.1), ...more(t) });
const pressed = turn((t) => ({ snap: t >= 1 && t < 2 ? 1 : 0 }));

describe('`snapMove: rhythm`', () => {
  it('leaves every ride without the button as it is, to the last digit', () => {
    const hands: Hands[] = [turn(), turn((t) => ({ compress: t > 1.2 ? 1 : 0 })), (t) => ({ steer: -ramp(t - 0.4, 0.1), compress: t < 1.4 ? 1 : 0, trim: 0.4 }), (t) => ({ steer: 0.75 * Math.sin(3 * t) }), () => ({})];
    for (const [name, game] of Object.entries(GAMES)) hands.forEach((hand, i) => expect(ride({ ...game, snapMove: 'rhythm' }, hand).map((r) => r.row), `${name}, ${i}`).toEqual(ride(game, hand).map((r) => r.row)));
  });
  it('lets the legs come up on the climb and bends them once the stick is thrown over', () => {
    for (const [name, game] of Object.entries(GAMES)) {
      const rows = ride({ ...game, snapMove: 'rhythm' }, pressed), climb = rows.filter((r) => r.t < 1.2 && r.up), thrown = rows.filter((r) => r.t > 1.7 && r.t < 2 && r.up);
      expect(Math.min(...climb.slice(-3).map((r) => r.deep)), name).toBeLessThan(Math.max(...climb.map((r) => r.deep)) - 0.02);
      expect(climb.every((r) => r.shown === 0), name).toBe(true);
      if (thrown.length) expect(Math.max(...thrown.map((r) => r.deep)), name).toBeGreaterThan(0.25);
      expect(rows.every((r) => r.snapping === 0), name).toBe(true);
      expect(rows.some((r) => r.shown === 1), name).toBe(true);
    }
  });
  it('is today’s Snap without the switch, and without a planned balance', () => {
    expect(ride(HIS, pressed).some((r) => r.snapping === 1)).toBe(true);
    expect(ride({ ...HIS, waterPicture: undefined, snapMove: 'rhythm' }, pressed).some((r) => r.snapping === 1)).toBe(true);
  });
  it('is on for its own word alone', () => {
    expect(snapMoveSwitch('?snapMove=rhythm')).toEqual({ snapMove: 'rhythm' });
    for (const other of ['', '?snapMove=on', '?snapMove=', '?snapMove=Rhythm ']) expect(snapMoveSwitch(other), other).toEqual({});
  });
});

describe('SnapMove', () => {
  const after = (move: SnapMove, held: number, steer: number, lean: number, seconds = 0.5, able = true): SnapMove => { for (let t = 0; t < seconds; t += 1 / 120) move.step(1 / 120, held, steer, lean / DEG, able); return move; };
  it('waits for the stick, and is over with the button or the stick let go', () => {
    const move = after(new SnapMove(), 1, -1, -40);
    expect([move.side, move.fold]).toEqual([0, 0]);
    after(move, 1, 0.3, -40); expect(move.side).toBe(0);
    after(move, 1, 1, -40); expect([move.side, move.fold]).toEqual([1, 1]);
    after(move, 1, 1, 30); expect(move.side).toBe(1);
    after(move, 1, 0, 30); expect([move.side, move.fold]).toEqual([0, 0]);
    after(move, 1, -1, 30); expect(move.side).toBe(-1);
    after(move, 0, -1, -30); expect([move.side, move.fold]).toEqual([0, 0]);
  });
  it('is nothing for a surfer who can’t make it, and brings the weight home after it', () => {
    expect(after(new SnapMove(), 1, 1, -40, 0.5, false).side).toBe(0);
    const move = new SnapMove(); move.its = { ...move.its, back: 0.15 };
    expect(after(move, 1, 1, -40, 1).place).toBe(0);
    expect(after(move, 1, 1, 0, 1).place).toBeCloseTo(-0.15, 2);
    expect(after(move, 0, 1, 0, 2).place).toBe(0);
  });
});
