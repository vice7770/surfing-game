import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { snapLineSwitch } from '../game/PhysicalMode';
import { LOW_BALANCE } from '../ui/RideHud';
import { PlaneWater } from './PlaneWater';
import { RideSession, type RideInput, type RideSessionOptions } from './RideSession';
import { SnapMove } from './snapMove';
import { FLOW_BRACE_FROM } from './threeFlow';

/** The surfer's own switches of the owner's address, as `snapMove.test.ts` has them, with the turning rule and the light Snap. */
const GAME: RideSessionOptions = {
  rider: 'new', feltFrame: 'deck', riderBody: 'two', stanceReach: 'keep', plantFloor: '6', flows: 'three', legTwist: 'braced', deckHollow: 'dry', frontPump: 'legs', reverseDip: 'sink-pace-compress',
  climbUnder: 'on', fastRail: 'on', bothHeld: 'deeper', waterPicture: 'face', legPace: 'feet', standRise: 'path', balanceKnees: 'off', comeUp: 'across', leanIn: 'quick', slowBoard: 'square', turnForce: 'on', snapMove: 'light',
};
const STEP = 1 / 60, DEG = 180 / Math.PI, FORMS = ['free', 'throw'] as const;
const ramp = (t: number, over = 0.1): number => Math.max(0, Math.min(1, t / over));
type Hands = (t: number) => Partial<RideInput>;
/** A standing surfer on a plane that rises by `slope` toward the side of a - stick; level water tells no side, as straight to the beach. */
function ride(options: RideSessionOptions, hands: Hands, slope: number, frames = 130) {
  const water = new PlaneWater({ slopeX: -slope, slopeZ: 0 }), session = new RideSession(options), rider = session.rider as unknown as { bank: { angle: number }; attached: boolean; snapMove?: SnapMove };
  session.place({ x: 0, z: 0, heading: 0, speed: 10, phase: 'standing' }, water);
  return Array.from({ length: frames }, (_, i) => {
    session.step(STEP, water, { paddle: false, popUp: false, steer: 0, ...hands(i * STEP) });
    const { x, y, z } = session.board.position, q = session.board.orientation;
    return { t: i * STEP, side: rider.snapMove?.side ?? 0, lean: rider.bank.angle * DEG, up: rider.attached, row: [x, y, z, q.x, q.y, q.z, q.w, rider.bank.angle, rider.attached ? 1 : 0] };
  });
}
/** One step of the rule alone: [the side thrown to, the lean asked at most before it, deg]. `lean` in deg, + to the side of a + stick; `bar`: the balance bar as the step before left it. */
const now = (move: SnapMove, held: number, steer: number, lean: number, up = 0, bar = 1): (number | string)[] => { move.step(held, steer, lean / DEG, true, up, bar); return [move.side, Number.isFinite(move.climb) ? Math.round(move.climb * DEG) : 'own']; };

describe('`snapLine`: the Snap from a straight line', () => {
  it('straight to the beach, where no side is known, the turn is the stick’s own (`free`) or thrown (`throw`), to either side', () => {
    for (const stick of [-1, -0.5, 0.5, 1]) {
      expect(now(new SnapMove(true), 1, stick, 2), `today, ${stick}`).toEqual([0, 12]);
      expect(now(new SnapMove(true, 'free'), 1, stick, 2), `free, ${stick}`).toEqual([0, 'own']);
      expect(now(new SnapMove(true, 'throw'), 1, stick, 2), `throw, ${stick}`).toEqual([Math.sign(stick), 'own']);
    }
  });
  it('the button after the stick throws as well, as long as the surfer has not leaned into the turn yet', () => {
    const early = new SnapMove(true, 'throw'), late = new SnapMove(true, 'throw');
    for (const lean of [0, 2, 6]) { now(early, 0, 1, lean); now(late, 0, 1, lean); }
    expect(now(early, 1, 1, 8)).toEqual([1, 'own']);
    // Leaned into it, it is the low turn, held back as today.
    now(late, 0, 1, 14);
    expect(now(late, 1, 1, 15)).toEqual([0, 12]);
  });
  it('along the wave, where the side is known at the press, it is today’s Snap: held toward the wave, thrown toward the beach', () => {
    for (const form of FORMS) for (const stick of [-1, -0.35, 0.35, 1]) {
      const today = new SnapMove(true), move = new SnapMove(true, form);
      for (const lean of [0, 3, 9, 14, 30]) expect(now(move, 1, stick, Math.sign(stick) * lean, -1), `${form}, ${stick}, ${lean}`).toEqual(now(today, 1, stick, Math.sign(stick) * lean, -1));
      expect(move.side, `${form}, ${stick}`).toBe(stick === 1 ? 1 : 0);
      // The side known from an earlier low turn counts the same.
      const later = new SnapMove(true, form);
      now(later, 0, -1, -20); now(later, 0, 0, 0);
      expect(now(later, 1, -1, -2), `${form}, ${stick}`).toEqual([0, 12]);
    }
  });
  it('a stick at rest under half is not held back either; one on its way over is, as today, until it is thrown', () => {
    // Pressed straight to the beach; the side stays unknown, or the board has come round so far that it is known.
    for (const form of FORMS) for (const up of [0, -1]) {
      const rests = new SnapMove(true, form);
      now(rests, 1, 0, 0); now(rests, 1, 0.2, 0); now(rests, 1, 0.35, 0, up);
      for (const lean of [0, 8, 16]) expect(now(rests, 1, 0.35, lean, up), `${form}, ${up}, ${lean}`).toEqual([0, 'own']);
      // A little further or less: still its own.
      expect(now(rests, 1, 0.38, 16, up), `${form}, ${up}`).toEqual([0, 'own']);
    }
    for (const form of FORMS) {
      const goes = new SnapMove(true, form), today = new SnapMove(true);
      now(goes, 1, 0, -4); now(today, 1, 0, -4);
      for (const steer of [0, 0.02, 0.1, 0.3, 0.45, 0.6, 1]) expect(now(goes, 1, steer, -4, -1), `${form}, ${steer}`).toEqual(now(today, 1, steer, -4, -1));
    }
  });
  it('pressed in a low turn, leaned 10 degrees or more, it is today’s Snap whatever comes after', () => {
    for (const form of FORMS) for (const first of [-10.1, -25, -40]) for (const up of [0, -1]) {
      const today = new SnapMove(true), move = new SnapMove(true, form);
      for (const m of [today, move]) now(m, 0, -1, first, up);
      for (const [stick, lean] of [[-1, first], [-1, -8], [-0.3, -5], [-0.3, -5], [0, -2], [-1, -2], [-1, -12], [0, -3], [0.3, 0], [0.3, 0], [1, 3], [1, 30], [0, 30], [1, 30], [-1, 20]] as const) {
        expect(now(move, 1, stick, lean, up), `${form}, ${first}, ${up}: ${stick}, ${lean}`).toEqual(now(today, 1, stick, lean, up));
        expect([move.fold, move.lean]).toEqual([today.fold, today.lean]);
      }
      // Let go and pressed again, now upright: the side is known from the first turn.
      now(move, 0, 0, 1, up);
      expect(now(move, 1, -1, 1, up), `${form}, ${first}, ${up}`).toEqual([0, 12]);
    }
  });
  it('pressed by a surfer who leans 10 degrees or more without a turn that told the side, as after a push of the water, it is today’s Snap too', () => {
    for (const form of FORMS) for (const lean of [-14, 14]) for (const stick of [-1, 1]) {
      const today = new SnapMove(true), move = new SnapMove(true, form);
      for (const m of [today, move]) now(m, 0, 0, lean);
      for (const over of [lean, lean / 2, 0]) expect(now(move, 1, stick, over), `${form}, ${lean}, ${stick}`).toEqual(now(today, 1, stick, over));
    }
  });
  it('`throw` needs a bar out of the red as the stick leaves its rest; with a red one it is `free` to the last digit', () => {
    // The drawn bar's own line, not a second number.
    expect(FLOW_BRACE_FROM).toBe(LOW_BALANCE);
    // [button, stick, lean, bar as the step before left it], and the side thrown to at the end.
    const cases: [string, number, [number, number, number, number][]][] = [
      ['healthy', 1, [[0, 0, 0, 0.5], [0, 0, 0, 0.5], [1, 1, 0, 0.5]]],
      ['just out of the red', 1, [[0, 0, 0, 0.5], [1, 1, 0, 0.3]]],
      ['red', 0, [[0, 0, 0, 0.5], [0, 0, 0, 0.29], [1, 1, 0, 0.29], [1, 1, 4, 0.29], [1, 1, 20, 0.2]]],
      ['healthy at rest, red as the stick goes over, the button after it', 1, [[0, 0, 0, 0.5], [0, 0.5, 0, 0.5], [0, 1, 3, 0.2], [1, 1, 5, 0.1]]],
      ['red at rest, better with the stick over, the button after it', 0, [[0, 0, 0, 0.2], [0, 0.5, 0, 0.2], [0, 1, 3, 0.6], [1, 1, 5, 0.6]]],
      ['the button first, the bar red by the time the stick goes', 0, [[1, 0, 0, 0.5], [1, 0, 0, 0.4], [1, 0, 0, 0.2], [1, 1, 0, 0.2]]],
      ['the button first, the bar good by the time the stick goes', 1, [[1, 0, 0, 0.1], [1, 0, 0, 0.2], [1, 1, 0, 0.35]]],
      ['a second throw with the button still held asks the bar anew', 0, [[1, 0, 0, 0.6], [1, 1, 0, 0.6], [1, 0, 2, 0.6], [1, 0, 2, 0.1], [1, 1, 2, 0.1]]],
    ];
    for (const [name, side, steps] of cases) for (const way of [-1, 1]) {
      const move = new SnapMove(true, 'throw'), free = new SnapMove(true, 'free'), today = new SnapMove(true);
      let last: (number | string)[] = [], other: (number | string)[] = [];
      for (const [held, stick, lean, bar] of steps) {
        last = now(move, held, way * stick, way * lean, 0, bar); other = now(free, held, way * stick, way * lean, 0, bar);
        now(today, held, way * stick, way * lean, 0, bar);
        if (side === 0 && move.side === 0) expect([...last, move.fold, move.lean], name).toEqual([...other, free.fold, free.lean]);
        expect(today.side + free.side, name).toBe(0);
      }
      expect(last, name).toEqual([side * way + 0, 'own']);
    }
    // Where today throws the bar has no say, and a surfer set down anew starts with a clean one.
    const along = new SnapMove(true, 'throw');
    now(along, 1, 0, -20, -1, 0.1);
    expect(now(along, 1, 1, -20, -1, 0.1)).toEqual([1, 'own']);
    const again = new SnapMove(true, 'throw');
    now(again, 0, 0, 0, 0, 0.1); again.clear();
    expect(now(again, 1, 1, 0, 0, 0.9)).toEqual([1, 'own']);
  });
  it('the surfer hands the rule the bar the screen shows', () => {
    const water = new PlaneWater({ slopeX: 0, slopeZ: 0 }), pressed: Hands = (t) => ({ steer: ramp(t - 0.9), snap: ramp(t - 0.9) });
    for (const [snapLine, asked] of [['throw', true], ['free', false], [undefined, false]] as const) for (const bar of [0.29, 0.31]) {
      const session = new RideSession({ ...GAME, snapLine }), rider = session.rider;
      Object.defineProperty(rider, 'balanceReserve', { get: () => bar });
      session.place({ x: 0, z: 0, heading: 0, speed: 10, phase: 'standing' }, water);
      const sides = new Set<number>();
      for (let i = 0; i < 72; i += 1) { session.step(STEP, water, { paddle: false, popUp: false, steer: 0, ...pressed(i * STEP) }); sides.add(rider.snapMove!.side); }
      expect(sides.has(1), `${snapLine}, ${bar}`).toBe(asked && bar >= LOW_BALANCE);
    }
  });
  it('reaches the surfer through the page, the runner’s list and the session, and does nothing without the button', () => {
    expect(FORMS.map((form) => snapLineSwitch(`?snapLine=${form}`))).toEqual([{ snapLine: 'free' }, { snapLine: 'throw' }]);
    expect(['', '?snapLine', '?snapLine=on', '?snapLine=off', '?snapLine=Free'].map((s) => snapLineSwitch(s))).toEqual([{}, {}, {}, {}, {}]);
    // The report's rides on the Canyon hand their surfers the switches in RIDER_KEYS; one left out of it would ride without a word.
    const script = readFileSync(new URL('../../scripts/stability-ride.ts', import.meta.url), 'utf8'), keys = script.slice(script.indexOf('const RIDER_KEYS = ['));
    expect(keys.slice(0, keys.indexOf('];'))).toContain("'snapLine'");
    const hands: Record<string, Hands> = { straight: () => ({}), turn: (t) => ({ steer: ramp(t - 0.9) }), Low: (t) => ({ compress: 1, steer: -ramp(t - 0.9) + ramp(t - 1.6) }) };
    for (const [name, hand] of Object.entries(hands)) for (const slope of [0, 0.105]) for (const snapLine of FORMS) expect(ride({ ...GAME, snapLine }, hand, slope).map((r) => r.row), `${name}, ${slope}, ${snapLine}`).toEqual(ride(GAME, hand, slope).map((r) => r.row));
    // Without the Snap it belongs to there is nothing to change.
    const { snapMove: _, ...older } = GAME, pressed: Hands = (t) => ({ steer: ramp(t - 0.9), snap: ramp(t - 0.9) });
    expect(ride({ ...older, snapLine: 'throw' }, pressed, 0).map((r) => r.row)).toEqual(ride(older, pressed, 0).map((r) => r.row));
  });
  it('on level water the button with the stick: held at 12 degrees today, as far as without the button with `free`, thrown further with `throw`', () => {
    for (const side of [-1, 1]) {
      const hands = (snap: number): Hands => (t) => ({ steer: side * ramp(t - 0.9), snap: snap * ramp(t - 0.9) }), at = (rows: ReturnType<typeof ride>, t: number): number => side * rows[Math.round(t / STEP)].lean;
      const alone = ride(GAME, hands(0), 0), today = ride(GAME, hands(1), 0), free = ride({ ...GAME, snapLine: 'free' }, hands(1), 0), thrown = ride({ ...GAME, snapLine: 'throw' }, hands(1), 0);
      expect(today.some((r) => r.side !== 0) || free.some((r) => r.side !== 0), `${side}`).toBe(false);
      expect(thrown.find((r) => r.t > 1.05)!.side, `${side}`).toBe(side);
      expect(at(today, 1.6), `${side}`).toBeLessThan(16);
      expect(at(free, 1.6), `${side}`).toBeGreaterThan(at(alone, 1.6) - 3);
      expect(at(thrown, 1.4), `${side}`).toBeGreaterThan(at(free, 1.4));
    }
  });
});
