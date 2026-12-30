import { describe, expect, it } from 'vitest';
import { RideSession, type RideInput, type RideSessionOptions } from './RideSession';
import { PlaneWater } from './PlaneWater';

/** The surfer's own switches of the owner's address, as `quickHands.test.ts` has them. */
const HIS: RideSessionOptions = {
  rider: 'new', feltFrame: 'deck', riderBody: 'two', stanceReach: 'keep', plantFloor: '6', flows: 'three', legTwist: 'braced', deckHollow: 'dry', frontPump: 'legs', reverseDip: 'sink-pace-compress',
  climbUnder: 'on', fastRail: 'on', bothHeld: 'deeper', waterPicture: 'face', legPace: 'feet', standRise: 'path', balanceKnees: 'off', comeUp: 'quick', leanIn: 'quick', slowBoard: 'square',
};
const ACROSS: RideSessionOptions = { ...HIS, comeUp: 'across' }, STEP = 1 / 60, DEG = 180 / Math.PI;
type Hands = (t: number) => Partial<RideInput>;
/** The plane as the front of a wave: its crest `up` m of height above the place the surfer starts from, and down again behind it. */
class Front extends PlaneWater {
  constructor(options: ConstructorParameters<typeof PlaneWater>[0], private readonly up: number) { super(options); }
  override surfaceAt(x: number, z: number): number { const plane = super.surfaceAt(x, z); return Math.min(plane, 2 * this.up - plane); }
}
/** A surfer standing on a plane of water that rises on the side of the first turn, as the wave does, the nose `down` degrees down it: on every step the lean across (deg), and all that is asked beside the stick. */
function ride(options: RideSessionOptions, hands: Hands, { frames = 150, down = 0, slope = 6, speed = 11, crest = Infinity } = {}) {
  const plane = { slopeX: -Math.tan(slope / DEG), slopeZ: 0 }, water = crest < Infinity ? new Front(plane, crest) : new PlaneWater(plane), session = new RideSession(options), rider = session.rider as unknown as { attached: boolean; bank: { angle: number }; askedPace: number; quickLeast: number };
  session.place({ x: 0, z: 0, heading: down / DEG, speed, phase: 'standing' }, water);
  return Array.from({ length: frames }, (_, i) => {
    session.step(STEP, water, { paddle: false, popUp: false, steer: 0, ...hands(i * STEP) });
    const { x, y, z } = session.board.position;
    return { t: i * STEP, lean: rider.bank.angle * DEG, up: rider.attached, pace: rider.askedPace, least: rider.quickLeast, row: [x, y, z, rider.bank.angle, rider.attached ? 1 : 0] };
  });
}
const ramp = (t: number, over: number): number => Math.max(0, Math.min(1, t / over));
/** The stick out at 0.4 s, and thrown over to the other side at 1.2 s, within `over` s, by `far`. */
const throwOver = (over: number, far = 1, more: Partial<RideInput> = {}): Hands => (t) => ({ steer: -ramp(t - 0.4, 0.1) + (1 + far) * ramp(t - 1.2, over), ...more });
/** Seconds from the throw until the surfer is upright. */
const upright = (rows: ReturnType<typeof ride>): number => (rows.find((r) => r.t > 1.2 && r.up && r.lean >= 0)?.t ?? Infinity) - 1.2;

describe('`comeUp: across`', () => {
  it('takes the body over to the other side quicker after a thrown stick, with a stance held and without', () => {
    for (const [more, slope] of [[{}, 6], [{ crouch: 1 }, 12]] as const) {
      const today = ride(HIS, throwOver(0.1, 1, more), { slope }), across = ride(ACROSS, throwOver(0.1, 1, more), { slope });
      expect(Math.min(...today.filter((r) => r.t < 1.2).map((r) => r.lean))).toBeLessThan(-20);
      expect(upright(across), JSON.stringify(more)).toBeLessThan(upright(today) - 0.1);
    }
  });
  it('keeps every number of a ride without a thrown stick: let go, pushed over slowly, less than half over, or under Snap', () => {
    const stays: Hands[] = [throwOver(0.1, 0), throwOver(1.2), throwOver(0.1, 0.4), throwOver(0.1, 1, { snap: 1 }), (t) => ({ steer: -ramp(t - 0.4, 0.1), crouch: t < 1.2 ? 1 : 0 }), () => ({})];
    stays.forEach((hands, i) => expect(ride(ACROSS, hands).map((r) => r.row), `${i}`).toEqual(ride(HIS, hands).map((r) => r.row)));
  });
  it('acts on the wave face alone, and only while the board runs along it or up it', () => {
    const hand = throwOver(0.1), quick = (at: { down?: number; slope?: number; speed?: number }): boolean => ride(ACROSS, hand, at).some((r) => r.t > 1.2 && r.pace > 1);
    expect(quick({ down: 0 })).toBe(true);
    expect(quick({ down: -30 })).toBe(true);
    for (const at of [{ down: 70, speed: 8 }, { slope: 1 }]) {
      expect(quick(at), JSON.stringify(at)).toBe(false);
      expect(ride(ACROSS, hand, at).map((r) => r.row), JSON.stringify(at)).toEqual(ride(HIS, hand, at).map((r) => r.row));
    }
  });
  it('acts with the nose far down the wave too, high on it or with the legs at the depth of Crouch, not in Compress or tall further down', () => {
    const quick = (more: Partial<RideInput>, crest?: number): boolean => ride(ACROSS, throwOver(0.1, 1, more), { down: 70, speed: 8, crest }).some((r) => r.t > 1.2 && r.pace > 1);
    expect(quick({}, 0.5)).toBe(true);
    expect(quick({}, 3)).toBe(false);
    expect(quick({ crouch: 1 })).toBe(true);
    expect(quick({ compress: 1 })).toBe(false);
  });
  it('is over once the body leans to the new side, or the stick leaves it', () => {
    const rows = ride(ACROSS, throwOver(0.1)), from = rows.findIndex((r) => r.pace > 1), to = rows.findIndex((r, i) => i > from && r.pace === 1);
    expect(from).toBeGreaterThan(0); expect(to).toBeGreaterThan(from);
    expect(rows[to].lean).toBeGreaterThan(8);
    expect(rows.slice(to).every((r) => r.pace === 1 && r.least === 0)).toBe(true);
    // The stick back in the middle 0.1 s after the throw: at once as fast as the game's own again.
    const back = ride(ACROSS, (t) => ({ steer: -ramp(t - 0.4, 0.1) + 2 * ramp(t - 1.2, 0.1) - ramp(t - 1.35, 0.05) }));
    expect(back.some((r) => r.pace > 1)).toBe(true);
    expect(back.filter((r) => r.t > 1.45).every((r) => r.pace === 1 && r.least === 0)).toBe(true);
  });
  it('is nothing without a planned balance', () => {
    const older: RideSessionOptions = { ...HIS, waterPicture: undefined, leanIn: undefined, slowBoard: undefined };
    expect(ride({ ...older, comeUp: 'across' }, throwOver(0.1)).map((r) => r.row)).toEqual(ride({ ...older, comeUp: undefined }, throwOver(0.1)).map((r) => r.row));
  });
});
