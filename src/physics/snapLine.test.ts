import { readFileSync } from 'node:fs';
import { Vector3 } from 'three';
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
function ride(options: RideSessionOptions, hands: Hands, slope: number, speed = 10, frames = 130) {
  const water = new PlaneWater({ slopeX: -slope, slopeZ: 0 }), session = new RideSession(options), rider = session.rider as unknown as { bank: { angle: number }; attached: boolean; snapMove?: SnapMove };
  session.place({ x: 0, z: 0, heading: 0, speed, phase: 'standing' }, water);
  return Array.from({ length: frames }, (_, i) => {
    session.step(STEP, water, { paddle: false, popUp: false, steer: 0, ...hands(i * STEP) });
    const { x, y, z } = session.board.position, q = session.board.orientation;
    return { t: i * STEP, side: rider.snapMove?.side ?? 0, lean: rider.bank.angle * DEG, up: rider.attached, row: [x, y, z, q.x, q.y, q.z, q.w, rider.bank.angle, rider.attached ? 1 : 0] };
  });
}
/** What a step of the rule alone is told beside the button, the stick and the lean: the side up the wave, whether the nose points to the beach, the balance bar as the step before left it, and how long the step is, s. */
interface Told { up?: number; beach?: boolean; bar?: number; dt?: number }
/** One step of the rule alone: [the side thrown to, the lean asked at most before it, deg]. `lean` in deg, + to the side of a + stick; straight to the beach on a full bar if not told. */
const now = (move: SnapMove, held: number, steer: number, lean: number, { up = 0, beach = true, bar = 1, dt = STEP }: Told = {}): (number | string)[] => {
  move.step(dt, held, steer, lean / DEG, true, up, beach, bar >= FLOW_BRACE_FROM);
  return [move.side, Number.isFinite(move.climb) ? Math.round(move.climb * DEG) : 'own'];
};
/** Turned toward the wave before (`up` tells its side, or only the lean of that turn), and straight again. */
const turned = (move: SnapMove, up: number): SnapMove => { for (const [stick, lean] of [[-1, -4], [-1, -25], [-0.3, -12], [0, -2], [0, 0]]) now(move, 0, stick, lean, { up, beach: false }); now(move, 0, 0, 0, { up }); return move; };

describe('`snapLine`: the Snap from a straight line', () => {
  it('straight to the beach the turn is the stick’s own (`free`) or thrown (`throw`), to either side, whatever turns came before', () => {
    for (const stick of [-1, -0.5, 0.5, 1]) for (const [name, before] of [['just up', (m: SnapMove) => m], ['turned, no side read', (m: SnapMove) => turned(m, 0)], ['turned, the side read', (m: SnapMove) => turned(m, -1)]] as const) {
      const up = name.endsWith('the side read') ? -1 : 0, today = now(before(new SnapMove(true)), 1, stick, 2, { up });
      expect(today, `today, ${name}, ${stick}`).toEqual(stick > 0 && name !== 'just up' ? [1, 'own'] : [0, 12]);
      expect(now(before(new SnapMove(true, 'free')), 1, stick, 2, { up }), `free, ${name}, ${stick}`).toEqual([0, 'own']);
      expect(now(before(new SnapMove(true, 'throw')), 1, stick, 2, { up }), `throw, ${name}, ${stick}`).toEqual([Math.sign(stick), 'own']);
    }
  });
  it('from such a press on no side is up the wave until the button is let go, then today’s rule is back', () => {
    for (const form of FORMS) for (const stick of [-1, 1]) {
      const move = new SnapMove(true, form), wide = { up: -1, beach: false };
      now(move, 1, 0, 0);
      // The board comes round and the water tells the side while the stick rests, goes over and comes home.
      for (const out of [0, 0.3, 0.3]) expect(now(move, 1, out * stick, 4 * stick, wide), `${form}, ${stick}, ${out}`).toEqual([0, 'own']);
      expect(now(move, 1, stick, 12 * stick, wide), `${form}, ${stick}`).toEqual([form === 'throw' ? stick : 0, 'own']);
      expect(now(move, 1, 0, 12 * stick, wide), `${form}, ${stick}`).toEqual([0, 'own']);
      now(move, 0, 0, 2, wide);
      expect(now(move, 1, -1, -2, wide), `${form}, ${stick}`).toEqual([0, 12]);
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
  it('pressed with the nose anywhere but to the beach, or leaned 10 degrees or more, it is today’s Snap whatever comes after', () => {
    // Along the wave, on the climb, and steeply up it, where the water tells no side: `up` 0 or the wave's; pressed upright, in the low turn, or pushed over by the water.
    const after = [[-1, -8], [-0.3, -5], [-0.3, -5], [0, -2], [-1, -2], [-1, -12], [0, -3], [0.3, 0], [0.3, 0], [1, 3], [1, 30], [0, 30], [1, 30], [-1, 20]] as const;
    let same = 0;
    for (const form of FORMS) for (const up of [0, -1]) for (const beach of [false, true]) for (const first of [-40, -25, -10.1, -3, 0, 3, 10.1, 25]) for (const stick of [-1, -0.35, 0, 0.35, 1]) for (const was of [0, 1]) {
      if (beach && Math.abs(first) < 10) continue;
      const today = new SnapMove(true), move = new SnapMove(true, form), told = { up, beach, bar: 0.2 };
      for (const m of [today, move]) { if (was) turned(m, up); now(m, 0, stick, first, told); }
      for (const [i, [over, lean]] of [[stick, first] as const, ...after].entries()) {
        // Also when the nose comes round to the beach under a button held since before.
        expect(now(move, 1, over, lean, { ...told, beach: i > 0 || beach }), `${form}, ${up}, ${beach}, ${first}, ${stick}, ${was}: ${over}, ${lean}`).toEqual(now(today, 1, over, lean, told));
        expect([move.fold, move.lean]).toEqual([today.fold, today.lean]);
        same += 1;
      }
    }
    expect(same).toBeGreaterThan(3000);
  });
  it('`throw` needs a bar out of the red as the stick leaves its rest; with a red one it throws nothing', () => {
    // The drawn bar's own line, not a second number.
    expect(FLOW_BRACE_FROM).toBe(LOW_BALANCE);
    const out = [0.1, 0.25, 0.4, 0.6, 0.8, 1], rows = (sticks: number[], bar: number, each = 1, held = 1, lean = 2): number[][] => sticks.flatMap((x) => Array.from({ length: each }, () => [held, x, lean, bar]));
    // [button, stick, lean, bar as the step before left it], and the side thrown to at the end.
    const cases: [string, number, number[][]][] = [
      ['healthy', 1, [[0, 0, 0, 0.5], [0, 0, 0, 0.5], [1, 1, 0, 0.5]]],
      ['just out of the red', 1, [[0, 0, 0, 0.5], [1, 1, 0, 0.3]]],
      ['red', 0, [[0, 0, 0, 0.5], [0, 0, 0, 0.29], [1, 1, 0, 0.29], [1, 1, 4, 0.29], [1, 1, 20, 0.2]]],
      ['healthy at rest, red as the stick goes over, the button after it', 1, [[0, 0, 0, 0.5], [0, 0.5, 0, 0.5], [0, 1, 3, 0.2], [1, 1, 5, 0.1]]],
      ['red at rest, better with the stick over, the button after it', 0, [[0, 0, 0, 0.2], [0, 0.5, 0, 0.2], [0, 1, 3, 0.6], [1, 1, 5, 0.6]]],
      ['the button first, the bar red by the time the stick goes', 0, [[1, 0, 0, 0.5], [1, 0, 0, 0.4], [1, 0, 0, 0.2], [1, 1, 0, 0.2]]],
      ['the button first, the bar good by the time the stick goes', 1, [[1, 0, 0, 0.1], [1, 0, 0, 0.2], [1, 1, 0, 0.35]]],
      ['a second throw with the button still held asks the bar anew', 0, [[1, 0, 0, 0.6], [1, 1, 0, 0.6], [1, 0, 2, 0.6], [1, 0, 2, 0.1], [1, 1, 2, 0.1]]],
      // The stick on its way, one, two or three steps to a picture: the bar falls with it and is not asked again, the button 0.15 s after it.
      ...[1, 2, 3].map((each): [string, number, number[][]] => [`on its way, ${each} steps a picture`, 1, [[0, 0, 0, 0.5], [0, out[0], 0, 0.5], ...rows(out, 0.1, each, 0), ...rows([1], 0.1, 9, 0), [1, 1, 5, 0.1]]]),
      // A thumb that never comes back to the middle: at rest a little off it, its bar is the one of now, better or worse.
      ['held a little off the middle, red since', 0, [...rows([0.2], 0.5, 12, 0), ...rows([0.2], 0.1, 3, 0), ...rows(out.slice(2), 0.1)]],
      ['held a little off the middle, good since', 1, [...rows([0], 0.1, 3, 0), ...rows([0.2], 0.1, 3, 0), ...rows([0.2], 0.5, 9, 0), [1, 0.4, 2, 0.5], ...rows(out.slice(3), 0.1)]],
      ['held off the middle, but only for a moment', 1, [...rows([0], 0.5, 3, 0), [0, 0.2, 2, 0.5], ...rows([0.2], 0.1, 4, 0), ...rows(out.slice(2), 0.1)]],
      ['come in from further out, no further than a little off the middle', 0, [...rows([0], 0.5, 3, 0), [0, 0.8, 2, 0.5], ...rows([0.8], 0.1, 8, 0), ...rows([0.6, 0.3], 0.1, 1, 0), ...rows(out.slice(2), 0.1)]],
      ['a tremble on the way out', 1, [...rows([0], 0.5, 3, 0), [0, 0.2, 2, 0.5], ...rows([0.4, 0.39, 0.6, 1], 0.1)]],
      // Thrown to the other side, and the stick flicked across the middle: no step near it, two equal ones a picture, or all in one.
      ['flicked across in five steps', 0, [[1, 0, 0, 0.6], [1, -1, 0, 0.6], ...rows([-0.7, -0.35, 0.35, 0.7, 1], 0.1)]],
      ['flicked across, two steps a picture', 0, [[1, 0, 0, 0.6], [1, -1, 0, 0.6], ...rows([-0.7, 0.2, 0.7, 1], 0.1, 2)]],
      ['flicked across in one step', 0, [[1, 0, 0, 0.6], [1, -1, 0, 0.6], ...rows([-1], 0.1, 6), ...rows([1], 0.1, 6)]],
      ['flicked across on a good bar', 1, [[1, 0, 0, 0.6], [1, -1, 0, 0.6], ...rows([-1], 0.1, 6), ...rows([-0.7, -0.35, 0.35, 0.7, 1], 0.5)]],
    ];
    for (const [name, side, steps] of cases) for (const way of [-1, 1]) {
      const move = new SnapMove(true, 'throw'), free = new SnapMove(true, 'free');
      let last: (number | string)[] = [], other: (number | string)[] = [];
      for (const [held, stick, lean, bar] of steps) {
        last = now(move, held, way * stick, way * lean, { bar }); other = now(free, held, way * stick, way * lean, { bar });
        if (move.side === 0) expect([...last, move.fold, move.lean], name).toEqual([...other, free.fold, free.lean]);
        expect(free.side, name).toBe(0);
      }
      expect(last, `${name}, ${way}`).toEqual([side * way + 0, 'own']);
    }
    // Where today throws the bar has no say, and a surfer set down anew starts with a clean one.
    const along = new SnapMove(true, 'throw'), told = { up: -1, beach: false, bar: 0.1 };
    now(along, 1, 0, -20, told);
    expect(now(along, 1, 1, -20, told)).toEqual([1, 'own']);
    const again = new SnapMove(true, 'throw');
    now(again, 0, 0, 0, { bar: 0.1 }); now(again, 0, 1, 0, { bar: 0.1 }); again.clear();
    expect(now(again, 1, 1, 0, { bar: 0.9 })).toEqual([1, 'own']);
  });
  it('a throw once begun is one whole move, however short the press; the stick ends it at once, and so does the fall', () => {
    // The side thrown to, the legs asked, 0-1, the lean asked, deg, and the button, step by step: the button for `press` s at `down`, the stick out from the start until `out` s, and then at `then`; the surfer on the board until `able` s.
    const go = (press: number, { down = 1, out = 9, then = 0, able = 9, form = 'throw' as 'free' | 'throw' | undefined, told = {} as Told, dt = STEP } = {}): number[][] => {
      const move = new SnapMove(true, form), way = { up: 0, beach: true, bar: 1, ...told };
      move.step(dt, 0, 0, 0, true, way.up, way.beach, way.bar >= FLOW_BRACE_FROM);
      return Array.from({ length: Math.round(0.67 / dt) }, (_, i) => {
        const t = i * dt;
        move.step(dt, t < press - 1e-9 ? down : 0, t < out - 1e-9 ? 1 : then, Math.min(40, 90 * t) / DEG, t < able - 1e-9, way.up, way.beach, way.bar >= FLOW_BRACE_FROM);
        return [move.side, move.fold, Math.round(move.lean * DEG), move.held];
      });
    };
    const on = (rows: number[][], dt = STEP): number => rows.filter((r) => r[0] !== 0).length * dt, legs = (rows: number[][]): number[] => [...new Set(rows.filter((r) => r[0] !== 0).map((r) => r[1]))];
    // From one step of the button to 0.4 s of it the throw is the same, at the depth the button was down to; pressed for longer it ends with the button.
    for (const dt of [STEP, STEP / 2]) for (const press of [dt, 0.05, 0.15, 0.3, 0.4]) expect(on(go(press, { dt }), dt), `${press}, ${dt}`).toBeCloseTo(0.4, 1);
    for (const press of [STEP, 0.15, 0.3]) expect(go(press), `${press}`).toEqual(go(0.4 - STEP));
    expect(legs(go(0.1))).toEqual([1]);
    expect(legs(go(0.1, { down: 0.6 }))).toEqual([0.6]);
    expect(on(go(0.55))).toBeCloseTo(0.55, 1);
    // The stick let go, or the surfer off the board: over at once. Flicked to the other side with the button up again it throws nothing there.
    expect(on(go(0.1, { out: 0.2 }))).toBeCloseTo(0.2, 1);
    expect(new Set(go(0.1, { out: 0.2, then: -1 }).map((r) => r[0]))).toEqual(new Set([0, 1]));
    expect(on(go(0.1, { able: 0.2 }))).toBeCloseTo(0.2, 1);
    // No throw, nothing to make whole: `free`, a red bar, and the button let go before the stick is out.
    for (const rows of [go(0.1, { form: 'free' }), go(0.1, { told: { bar: 0.1 } })]) expect(rows.filter((r) => r[3] > 0).length * STEP).toBeCloseTo(0.1, 1);
    // Every other Snap ends with its button, as today: thrown to the beach along the wave.
    for (const form of [undefined, 'throw'] as const) expect(on(go(0.15, { form, told: { up: -1, beach: false } })), `${form}`).toBeCloseTo(0.15, 1);
    // And after it the next press is a new one.
    const move = new SnapMove(true, 'throw');
    for (let i = 0; i < 30; i += 1) now(move, i < 3 ? 1 : 0, 1, 2);
    expect(move.held).toBe(0);
    now(move, 0, 0, 2);
    expect(now(move, 1, -1, 2)).toEqual([-1, 'own']);
  });
  it('the surfer feels the way of the wave in the water under the board, keeps it in front of the wave, and tells a chop from a turn', () => {
    // The wave comes from -z, or it is the back of the one in front, which sinks and rises to +z; the nose `heading` degrees from the way to the beach. Level water from `level` s on; the slope turned a quarter round from `from` to `to`.
    const feels = (heading: number, back = false, level = 9, from = 9, to = 9, on = true, swing = [9, 9]): boolean[] => {
      const slope = Math.tan(8 / DEG), water = new PlaneWater({ slopeZ: back ? slope : -slope, flow: { x: 0, y: back ? -0.9 : 0, z: 0 } }), read = water.sampleAt.bind(water), session = new RideSession({ ...GAME, ...(on ? { snapLine: 'throw' } : {}) }), rider = session.rider as unknown as { toBeach: boolean };
      let t = 0;
      water.sampleAt = (...at) => { const s = read(...at); return t >= level ? { ...s, slopeX: 0, slopeZ: 0 } : t >= from && t < to ? { ...s, slopeX: s.slopeZ, slopeZ: 0 } : s; };
      session.place({ x: 0, z: 0, heading: heading / DEG, speed: 6, phase: 'standing' }, water);
      // `swing`: the nose thrown 45 degrees round from one moment to the other.
      return Array.from({ length: 60 }, (_, i) => { t = i * STEP; if (t >= swing[0] && t < swing[1]) session.board.orientation.setFromAxisAngle(new Vector3(0, 1, 0), Math.PI / 4); session.step(STEP, water, { paddle: false, popUp: false, steer: 0 }); return rider.toBeach; });
    };
    for (const back of [false, true]) for (const side of [-1, 1]) for (const [heading, straight] of [[0, true], [20, true], [45, false], [90, false], [135, false], [180, false]] as const) {
      expect(feels(side * heading, back).slice(15, 36).every((x) => x === straight), `${heading}, ${side}, ${back}`).toBe(true);
      expect(feels(side * heading, back, 0.1).slice(15, 36).every((x) => x === straight), `level water, ${heading}, ${side}, ${back}`).toBe(true);
    }
    // A slope or a nose turned for a moment changes nothing, also when the moment is the last the wave is felt; one that stays does.
    expect(feels(0, false, 9, 0.5, 0.65).every((x) => x)).toBe(true);
    expect(feels(0, false, 0.5, 0.4, 0.5).every((x) => x)).toBe(true);
    expect(feels(0, false, 9, 0.3, 9).at(-1)).toBe(false);
    expect(feels(0, false, 9, 9, 9, true, [0.5, 0.62]).slice(0, 37).every((x) => x)).toBe(true);
    expect(feels(0, false, 9, 9, 9, true, [0.5, 0.9]).slice(45, 54).some((x) => x)).toBe(false);
    // Without the switch nothing is felt.
    expect(feels(90, false, 9, 9, 9, false).every((x) => x)).toBe(true);
  });
  it('a throw from a straight line leans no deeper than the surfer comes up from at that speed; every other Snap has no such limit', () => {
    // On level water at `speed` in Low, the button and the stick at 0.9 s, or the button 0.5 s into a low turn; `holds` in place of the lean to come up from, deg, once the turn is thrown.
    const go = (speed: number, options: RideSessionOptions, holds?: number, low = false): { lean: number; row: number[] }[] => {
      const water = new PlaneWater({ slopeX: 0, slopeZ: 0 }), session = new RideSession({ ...GAME, ...options }), rider = session.rider as unknown as { bank: { angle: number }; snapMove: SnapMove; turnForce: { comesUp: () => number } };
      if (holds !== undefined) rider.turnForce.comesUp = () => (rider.snapMove.side === 0 ? 60 : holds) / DEG;
      session.place({ x: 0, z: 0, heading: 0, speed, phase: 'standing' }, water);
      return Array.from({ length: 92 }, (_, i) => {
        const t = i * STEP, stick = low ? -ramp(t - 0.4) + 2 * ramp(t - 1.1) : ramp(t - 0.9);
        session.step(STEP, water, { paddle: false, popUp: false, steer: stick, compress: 1, snap: ramp(t - 0.9) });
        const { x, y, z } = session.board.position, q = session.board.orientation;
        return { lean: rider.bank.angle * DEG, row: [x, y, z, q.x, q.y, q.z, q.w, rider.bank.angle] };
      });
    };
    const most = (rows: { lean: number }[]): number => Math.max(...rows.map((r) => r.lean)), rows = (r: { row: number[] }[]): number[][] => r.map((x) => x.row), line = { snapLine: 'throw' } as const;
    // As far over as told, and not at all a throw's 50 degrees.
    for (const holds of [15, 25]) expect(Math.abs(most(go(9, line, holds)) - holds), `${holds}`).toBeLessThan(3);
    // Today's Snaps, with the switch and without it, ask nothing of it.
    expect(rows(go(9, {}, 5))).toEqual(rows(go(9, {})));
    expect(rows(go(9, line, 5, true))).toEqual(rows(go(9, line, undefined, true)));
    expect(rows(go(9, { snapLine: 'free' }, 5))).toEqual(rows(go(9, { snapLine: 'free' })));
  });
  it('the surfer is fit for a throw with the bar the screen shows out of the red, on legs as bent as in Crouch, and fast enough to come up from its whole lean', () => {
    const water = new PlaneWater({ slopeX: 0, slopeZ: 0 }), out = (t: number): number => ramp(t - 0.9);
    // Whether the button and the stick, both at 0.9 s, throw: the bar and the lean to come up from, deg, set; the hand on the legs beside them.
    const thrown = (snapLine: 'free' | 'throw' | undefined, bar: number, comesUp?: number, legs: Hands = () => ({ compress: 1 })): boolean => {
      const session = new RideSession({ ...GAME, snapLine }), rider = session.rider as unknown as { snapMove: SnapMove; turnForce: { comesUp: () => number } };
      Object.defineProperty(rider, 'balanceReserve', { get: () => bar });
      if (comesUp !== undefined) rider.turnForce.comesUp = () => comesUp / DEG;
      session.place({ x: 0, z: 0, heading: 0, speed: 11, phase: 'standing' }, water);
      const sides = new Set<number>();
      for (let i = 0; i < 72; i += 1) { const t = i * STEP; session.step(STEP, water, { paddle: false, popUp: false, steer: out(t), snap: out(t), ...legs(t) }); sides.add(rider.snapMove.side); }
      return sides.has(1);
    };
    for (const [form, asked] of [['throw', true], ['free', false], [undefined, false]] as const) for (const bar of [0.29, 0.31]) expect(thrown(form, bar), `${form}, ${bar}`).toBe(asked && bar >= LOW_BALANCE);
    // The throw's own 50 degrees.
    for (const [lean, throws] of [[49.9, false], [50.1, true]] as const) expect(thrown('throw', 0.6, lean), `${lean}`).toBe(throws);
    // The riding stance, half a crouch, Crouch, Low; and Low only pressed with the button: as the stick lay at rest the legs were long.
    for (const [name, legs, throws] of [['Mid', () => ({}), false], ['half a crouch', () => ({ crouch: 0.5 }), false], ['Crouch', () => ({ crouch: 1 }), true], ['Low late', (t) => ({ compress: out(t) }), false]] as [string, Hands, boolean][]) expect(thrown('throw', 0.6, 60, legs), name).toBe(throws);
  });
  it('for a surfer who isn’t fit the button does nothing: the ride is the stick’s own to the last digit, also in the turn back', () => {
    const water = new PlaneWater({ slopeX: 0, slopeZ: 0 });
    // A first turn if `back`, straight again, and the full stick out the other way at 2.1 s, the button held from 1.9 to 2.7 s (or not: `snap` 0). The bar is good, the legs bent and the board fast enough, but for `bad`, and from `later` s on.
    const go = (snapLine: 'free' | 'throw', snap: number, back: boolean, bad: 'bar' | 'legs' | 'speed' | 'nothing', later = 0): { row: number[]; place: number; loose: number }[] => {
      const session = new RideSession({ ...GAME, turnHold: 'free', snapLine }), rider = session.rider as unknown as { bank: { angle: number }; snapMove: SnapMove; turnForce: { comesUp: () => number; loose: number } };
      let t = 0;
      Object.defineProperty(rider, 'balanceReserve', { get: () => bad === 'bar' && t >= later ? 0.2 : 0.6 });
      rider.turnForce.comesUp = () => (bad === 'speed' && t >= later ? 40 : 60) / DEG;
      session.place({ x: 0, z: 0, heading: 0, speed: 11, phase: 'standing' }, water);
      return Array.from({ length: 175 }, (_, i) => {
        t = i * STEP;
        session.step(STEP, water, { paddle: false, popUp: false, steer: (back ? -0.5 * (ramp(t - 0.3) - ramp(t - 0.9)) : 0) + ramp(t - 2.1) - ramp(t - 2.6), snap: snap * (ramp(t - 1.9) - ramp(t - 2.7)), compress: bad === 'legs' ? 0 : 1 });
        const { x, y, z } = session.board.position, q = session.board.orientation;
        return { row: [x, y, z, q.x, q.y, q.z, q.w, rider.bank.angle], place: rider.snapMove.place, loose: rider.turnForce.loose };
      });
    };
    const rows = (r: ReturnType<typeof go>): number[][] => r.map((x) => [...x.row, x.loose]);
    for (const back of [false, true]) {
      for (const bad of ['bar', 'legs', 'speed'] as const) expect(rows(go('throw', 1, back, bad)), `${bad}, ${back}`).toEqual(rows(go('throw', 0, back, bad)));
      // The turn back at its loosest, which a Snap never is: so the test above says something of it.
      expect(Math.max(...go('throw', 0, back, 'speed').map((x) => x.loose)), `${back}`).toBe(back ? 1 : 0);
      // One who is fit goes back with the hips before the stick is out; and thrown, a bar that turns red since or a board that slows changes nothing of how they come home.
      const fit = go('throw', 1, back, 'nothing');
      expect(fit[Math.round(2.08 / STEP)].place).toBeLessThan(-0.03);
      for (const bad of ['bar', 'speed'] as const) expect(go('throw', 1, back, bad, 2.4).map((x) => x.place), `${bad} since, ${back}`).toEqual(fit.map((x) => x.place));
      // `free` still takes the hips back.
      expect(Math.min(...go('free', 1, back, 'speed').map((x) => x.place))).toBeLessThan(-0.03);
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
  it('on level water the button with the stick: held at 12 degrees today, as far as without the button with `free`, thrown with `throw`', () => {
    for (const side of [-1, 1]) {
      const hands = (snap: number): Hands => (t) => ({ steer: side * ramp(t - 0.9), snap: snap * ramp(t - 0.9), compress: 1 }), at = (rows: ReturnType<typeof ride>, t: number): number => side * rows[Math.round(t / STEP)].lean;
      const alone = ride(GAME, hands(0), 0, 12), today = ride(GAME, hands(1), 0, 12), free = ride({ ...GAME, snapLine: 'free' }, hands(1), 0, 12), thrown = ride({ ...GAME, snapLine: 'throw' }, hands(1), 0, 12);
      expect(today.some((r) => r.side !== 0) || free.some((r) => r.side !== 0), `${side}`).toBe(false);
      expect(thrown.find((r) => r.t > 1.05)!.side, `${side}`).toBe(side);
      expect(at(today, 1.6), `${side}`).toBeLessThan(16);
      expect(at(free, 1.6), `${side}`).toBeGreaterThan(at(alone, 1.6) - 3);
      expect(at(thrown, 1.7), `${side}`).toBeGreaterThan(3 * at(today, 1.7));
    }
  });
});
