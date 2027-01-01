import { describe, expect, it } from 'vitest';
import { PlaneWater } from './PlaneWater';
import { RideSession, type RideInput, type RideSessionOptions } from './RideSession';
import { LineSnap, SNAP_LIGHT, SnapMove } from './snapMove';
import { FLOW_BRACE_FROM } from './threeFlow';

/** The surfer's own switches of the owner's address, as `snapLine.test.ts` has them. */
const GAME: RideSessionOptions = {
  rider: 'new', feltFrame: 'deck', riderBody: 'two', stanceReach: 'keep', plantFloor: '6', flows: 'three', legTwist: 'braced', deckHollow: 'dry', frontPump: 'legs', reverseDip: 'sink-pace-compress',
  climbUnder: 'on', fastRail: 'on', bothHeld: 'deeper', waterPicture: 'face', legPace: 'feet', standRise: 'path', balanceKnees: 'off', comeUp: 'across', leanIn: 'quick', slowBoard: 'square', turnForce: 'on', snapMove: 'light', snapLine: 'always',
};
const STEP = 1 / 60, DEG = 180 / Math.PI;
const ramp = (t: number, over = 0.1): number => Math.max(0, Math.min(1, t / over));
/** One step of the rule alone: the button, the stick, the lean, deg, + to the side of a + stick; straight to the beach on a full bar if not told. What the surfer does: [the side thrown to, how deep the legs are asked by the Snap itself, the lean asked at most before it, deg, whether the throw is the straight line's]. */
interface Told { up?: number; beach?: boolean; bar?: number; dt?: number; able?: boolean; own?: number; fast?: boolean; speed?: number }
type Does = (number | string | boolean)[];
const now = (move: SnapMove, held: number, steer: number, lean: number, { up = 0, beach = true, bar = 1, dt = STEP, able = true, own = 0.3, fast = false, speed = 12 }: Told = {}): Does => {
  move.step(dt, held, steer, lean / DEG, able, up, beach, bar >= FLOW_BRACE_FROM, own, fast, speed);
  return [move.side, move.fold, Number.isFinite(move.climb) ? Math.round(move.climb * DEG) : 'own', move.straight];
};
const NOTHING: Does = [0, 0, 'own', false], thrown = (side: number): Does => [side, 0, 'own', true];
/** Turned toward the wave before (`up` tells its side, or only the lean of that turn), and straight again. */
const turned = <T extends SnapMove>(move: T, up: number): T => { for (const [stick, lean] of [[-1, -4], [-1, -25], [-0.3, -12], [0, -2], [0, 0]]) now(move, 0, stick, lean, { up, beach: false }); now(move, 0, 0, 0, { up }); return move; };
/** The steps of `for` s. */
/** The same for as long as a stick that stands has to show that it stays out, 0.05 s, and one step more: what the surfer does then. */
const soon = (move: SnapMove, held: number, steer: number, lean: number, told: Told = {}): Does => { for (const _ of during(0.05)) now(move, held, steer, lean, told); return now(move, held, steer, lean, told); };
const during = (s: number, dt = STEP): number[] => Array.from({ length: Math.round(s / dt) }, (_, i) => i * dt);

describe('`snapLine: always`: the Snap from a straight line that always answers', () => {
  it('the button and the stick together throw to the stick’s side, whichever comes first and whatever turns came before', () => {
    for (const side of [-1, 1]) for (const up of [-1, 0, 1]) for (const before of [(m: LineSnap) => m, (m: LineSnap) => turned(m, up)]) for (const down of [0.1, 1]) for (const out of [0.5, 0.75, 1]) {
      const name = `${side}, ${up}, ${down}, ${out}`, first = before(new LineSnap()), late = before(new LineSnap());
      // The button first: by itself nothing, and nothing with the stick short of a half.
      for (const stick of [0, 0, 0.3, 0.49]) expect(now(first, down, side * stick, 0, { up }), name).toEqual(NOTHING);
      expect(now(first, down, side * out, 2 * side, { up }), name).toEqual(thrown(side));
      // The stick first, the button however late, the surfer in the turn already.
      for (const lean of [0, 3, 9, 20, 35]) expect(now(late, 0, side * out, side * lean, { up }), name).toEqual(NOTHING);
      for (const _ of during(0.05)) expect(now(late, down, side * out, 45 * side, { up }), name).toEqual(NOTHING);
      expect(now(late, down, side * out, 45 * side, { up }), name).toEqual(thrown(side));
    }
  });
  it('on the way to the beach the button never takes a lean away, however far the surfer leans; with the nose away from it the press is today’s Snap', () => {
    for (const stick of [0, 0.3, 0.49]) for (const lean of [-50, -20, 0, 9, 20, 50]) for (const up of [-1, 0, 1]) {
      const move = turned(new LineSnap(), up);
      now(move, 0, stick, lean, { up });
      for (const _ of during(0.35)) expect(now(move, 1, stick, lean, { up }), `${stick}, ${lean}, ${up}`).toEqual(NOTHING);
    }
    const today = new SnapMove(), move = new LineSnap(), told = { beach: false };
    for (const m of [today, move]) now(m, 0, 0.8, 2, told);
    expect(now(move, 1, 0.8, 2, told)).toEqual(now(today, 1, 0.8, 2, told));
    expect(move.climb).toBeLessThan(1);
    // Pressed there and held on while the nose comes to the beach: from then on it takes no lean away, and with the stick out it throws.
    expect(now(move, 1, 0.3, 20, told)).toEqual([0, 0, 12, false]);
    expect(now(move, 1, 0.3, 20)).toEqual(NOTHING);
    expect(now(move, 1, 0.8, 20)).toEqual(thrown(1));
  });
  it('the throw begins once the surfer leans less than 10 degrees to the other side; until then the press waits, as long as button and stick are held', () => {
    for (const side of [-1, 1]) {
      const wait = (): LineSnap => { const move = new LineSnap(); now(move, 0, 0, -30 * side); for (const lean of [30, 25, 18, 10.1]) expect(now(move, 1, side, -lean * side), `${side}`).toEqual(NOTHING); return move; };
      expect(now(wait(), 1, side, -9.9 * side), `${side}`).toEqual(thrown(side));
      // The button up for longer than a press is heard, or the stick let go: nothing any more.
      const up = wait(), home = wait();
      for (const _ of during(0.25)) expect(now(up, 0, side, -15 * side)).toEqual(NOTHING);
      expect(now(up, 0, side, -5 * side)).toEqual(NOTHING);
      expect(now(home, 1, 0.3 * side, -5 * side)).toEqual(NOTHING);
    }
  });
  it('one throw for one push of the stick: a second press in it does nothing, nor does a thumb that trembles or eases; let go is a stick back by a fifth of the furthest it was, and the next push begins from under a half', () => {
    const push = (): LineSnap => { const move = new LineSnap(); now(move, 1, 1, 0); for (const _ of during(0.5)) now(move, 1, 1, 30); return move; };
    // The button up, and down again, at any moment; and the stick eased and out again.
    for (const up of [0.05, 0.15, 0.4]) { const move = push(); for (const _ of during(up)) expect(now(move, 0, 1, 40)).toEqual(NOTHING); for (const _ of during(0.5)) expect(now(move, 1, 1, 40), `${up}`).toEqual(NOTHING); }
    for (const least of [0.9, 0.81, 0.75, 0.55]) { const move = push(); for (const stick of [least, least, 1, 0.97, 1]) expect(now(move, 1, stick, 40), `${least}`).toEqual(NOTHING); }
    for (const [least, side] of [[0.49, 1], [0, 1], [0, -1]]) { const move = push(); now(move, 1, least, 5); expect(now(move, 1, side, 5), `${least}, ${side}`).toEqual(thrown(side)); }
    // Off the straight line, a throw of today's was the one of its push.
    const top = new LineSnap(), wave = { up: -1, beach: false };
    now(top, 1, 0, -20, wave);
    expect(now(top, 1, 1, -20, wave)).toEqual([1, 1, 'own', false]);
    now(top, 0, 1, 30, wave);
    for (const _ of during(0.3)) expect(now(top, 1, 1, 30)).toEqual(NOTHING);
    // The stick thrown from the one side to the other in one step is the next push.
    const flick = new LineSnap();
    now(flick, 1, 0, -20, wave); now(flick, 1, 1, -20, wave);
    expect(now(flick, 1, -1, 5)).toEqual(thrown(-1));
    // Eased by less than a fifth the push isn't over: the button that comes only now still has its throw. By more it is.
    for (const [eased, does] of [[0.61, thrown(1)], [0.59, NOTHING]] as const) { const move = new LineSnap(); now(move, 0, 0.75, 10); for (const _ of during(0.1)) now(move, 0, eased, 15); expect(soon(move, 1, eased, 15), `${eased}`).toEqual(does); }
  });
  it('one arrow let go and the other pressed together with the button: never thrown to the side that was let go, whether a picture holds one, two or three steps', () => {
    for (const side of [-1, 1]) for (const first of [0.15, 0.25, 0.4]) for (const [most, over] of [[0.75, 0.2], [1, 0.2], [1, 0.08], [1, 0.25]]) for (const steps of [1, 2, 3]) {
      const move = new LineSnap(), sides = new Set<number>(); let stick = 0, button = 0, lean = 0, t = 0;
      for (let i = 0; i < 60; i += 1) {
        const to = t < first ? -side * most : side * most;
        if (i % steps === 0) { stick = Math.abs(to - stick) <= steps * STEP / over ? to : stick + Math.sign(to - stick) * steps * STEP / over; button = t < first ? 0 : 1; }
        now(move, button, stick, lean);
        sides.add(move.side);
        lean += Math.max(-1, Math.min(1, 30 * stick - lean)); t += STEP;
      }
      expect([...sides].sort(), `${side}, ${first}, ${most}, ${over}, ${steps}`).toEqual([0, side].sort());
    }
    // A thumb goes from side to side more softly: hardly at all in the first steps, when the button is down already; and it may turn round before it is all the way out.
    for (const side of [-1, 1]) for (const first of [0.12, 0.3]) for (const most of [0.75, 1]) for (const over of [0.15, 0.25, 0.35, 0.45]) {
      const move = new LineSnap(), sides = new Set<number>(), was = most * ramp(during(first).length * STEP, 0.15);
      for (const t of during(first)) { now(move, 0, -side * most * ramp(t + STEP, 0.15), -side * 40 * t); sides.add(move.side); }
      for (const t of during(0.6)) { const x = ramp(t + STEP / 2, over); now(move, ramp(t + STEP, 0.05), side * (x * x * (3 - 2 * x) * (most + was) - was), side * Math.min(20, 80 * t - 40 * first)); sides.add(move.side); }
      expect([...sides].sort(), `${side}, ${first}, ${most}, ${over}`).toEqual([0, side].sort());
    }
    // A thumb that trembles, or has just eased the stick, is on no way home.
    const move = new LineSnap();
    for (let i = 0; i < 30; i += 1) now(move, 0, i % 2 ? 0.93 : 0.9, 15);
    expect([0.9, 0.91].map((stick) => now(move, 1, stick, 15)[0])).toEqual([0, 1]);
  });
  it('a push the red bar refused has no throw at all: not later in it, not with a second press, not as the surfer rolls on and not off the line', () => {
    for (const side of [-1, 1]) for (const lean of [-20, 20]) {
      const move = new LineSnap(), red = { bar: 0.2, up: -side };
      for (const _ of during(0.3)) now(move, 0, 0, 0, red);
      for (const t of during(0.3)) expect(now(move, 1, side, lean * Math.min(1, 5 * t), red)).toEqual(NOTHING);
      for (const _ of during(0.1)) now(move, 0, side, lean);
      for (const _ of during(0.3)) expect(now(move, 1, side, lean)).toEqual(NOTHING);
      // At the edge of the way to the beach the water tells now this side, now that: it is the same push.
      for (const up of [-side, side, -side]) for (const _ of during(0.1)) expect(now(move, 1, side, 1.5 * lean, { up, beach: false }), `${side}, ${lean}, ${up}`).toEqual(NOTHING);
    }
  });
  it('a push against a lean of 10 degrees or more is not asked for the bar: on the red it throws like any other, once the body has come up', () => {
    for (const side of [-1, 1]) for (const first of [0, 0.2]) for (const [lean, throws] of [[-35, true], [-10.1, true], [-9.9, false], [0, false], [20, false]] as const) {
      const move = new LineSnap(), red = { bar: 0.16 }, name = `${side}, ${first}, ${lean}`;
      for (const _ of during(0.15)) now(move, 0, -side, lean * side, red);
      for (const _ of during(first)) now(move, 1, -0.3 * side, lean * side, red);
      // The lean of the very step the stick goes out counts, not a later one; until the body is up the press waits.
      now(move, 1, side, lean * side, red);
      for (const _ of during(0.1)) expect(now(move, 1, side, -25 * side, red), name).toEqual(NOTHING);
      expect(now(move, 1, side, -5 * side, red), name).toEqual(throws ? thrown(side) : NOTHING);
      // Refused it stays so to the end of the push, off the line too; and the next push from a straight body is asked again.
      if (!throws) for (const beach of [true, false]) for (const _ of during(0.2)) expect(now(move, 1, side, -25 * side, { ...red, beach }), name).toEqual(NOTHING);
      for (const _ of during(0.3)) now(move, 0, 0, 0, red);
      for (const _ of during(0.2)) expect(now(move, 1, side, 0, red), name).toEqual(NOTHING);
    }
  });
  it('a throw is one whole move of 0.4 s, tapped, held or pressed half down; the stick in the middle or the fall ends it at once', () => {
    // How long the surfer is thrown, s, the stick out from the start until `out` s, the button from the start for `press` s at `down`; and how deep the legs and the lean are asked meanwhile.
    const go = (press: number, { down = 1, out = 9, able = 9, dt = STEP } = {}): { on: number; asks: string[] } => {
      const move = new LineSnap(), asks = new Set<string>(); let on = 0;
      now(move, 0, 0, 0, { dt });
      for (const t of during(1.2, dt)) {
        now(move, t < press - 1e-9 ? down : 0, t < out - 1e-9 ? 1 : 0, Math.min(40, 90 * t), { dt, able: t < able - 1e-9 });
        if (move.side !== 0) { on += dt; asks.add(`${move.fold} ${Math.round(move.lean * DEG)} ${move.held}`); }
      }
      return { on, asks: [...asks] };
    };
    for (const dt of [1 / 240, STEP, 1 / 15]) for (const press of [dt, 0.15, 0.4, 0.6, 1.1]) for (const down of [0.2, 1]) {
      const { on, asks } = go(press, { down, dt });
      expect(on, `${press}, ${down}, ${dt}`).toBeCloseTo(0.4, 2);
      expect(asks).toEqual(['0 50 1']);
    }
    for (const press of [0.1, 1]) for (const what of ['out', 'able']) expect(go(press, { [what]: 0.2 }).on, what).toBeCloseTo(0.2, 2);
  });
  it('from the throw on the surfer hears a stick held short of its end as a full one, as long as the throw lasts or button and stick are held; a full one as it is, to the last digit', () => {
    // What is heard, s and the stick's own side: the stick up `pace` a second to `most` from 0 s, back from `out` s on; the button up from `press` s on.
    const go = ({ most = 0.75, pace = 5, press = 1.1, out = 1.1, dt = STEP, bar = 1, beach = true, side = 1 } = {}): { t: number; stick: number; heard: number }[] => {
      const move = new LineSnap(), list: { t: number; stick: number; heard: number }[] = [];
      now(move, 0, 0, 0, { dt, bar, beach });
      for (const t of during(1.6, dt)) {
        const stick = side * Math.max(0, Math.min(most, pace * t, most - pace * (t - out)));
        now(move, t < press - 1e-9 ? 1 : 0, stick, side * Math.min(40, 90 * t), { dt, bar, beach });
        list.push({ t, stick: side * stick, heard: side * move.hears(stick) });
      }
      return list;
    };
    for (const side of [-1, 1]) for (const dt of [1 / 240, STEP, 1 / 30]) for (const most of [0.55, 0.75]) {
      const name = `${side}, ${dt}, ${most}`, held = go({ most, dt, side });
      // On its way out no jump: no quicker than a key goes; then full to the end.
      for (const [i, x] of held.entries()) if (i > 0 && x.t < 1.1) expect(x.heard - held[i - 1].heard, `${name}, ${x.t}`).toBeLessThan(5 * dt + 1e-9);
      expect(new Set(held.filter((x) => x.t > 0.25 && x.t < 1.09).map((x) => x.heard)), name).toEqual(new Set([1]));
      // A tap: as long as the throw lasts, 0.4 s; and then the stick is what it is.
      const tap = go({ most, dt, side, press: 0.1 });
      expect(new Set(tap.filter((x) => x.t > 0.25 && x.t < 0.49).map((x) => x.heard)), name).toEqual(new Set([1]));
      expect(tap.filter((x) => x.t > 0.56 && x.heard !== x.stick), name).toEqual([]);
      // Held on after the throw: until the button is up, or the stick under a half.
      const let_ = go({ most, dt, side, press: 0.8 });
      expect(let_.filter((x) => x.t > 0.25 && x.t < 0.79).every((x) => x.heard === 1) && let_.filter((x) => x.t > 0.82).every((x) => x.heard === x.stick), name).toBe(true);
      expect(held.filter((x) => x.t > 1.1 && x.stick < 0.5).every((x) => x.heard === x.stick), name).toBe(true);
    }
    // A full stick, pushed quicker than a key goes, and one that throws nothing.
    for (const pace of [5.5, 10, 60]) for (const press of [0.1, 0.6, 1.1]) for (const x of go({ most: 1, pace, press })) expect(x.heard, `${pace}, ${press}, ${x.t}`).toBe(x.stick);
    for (const x of [...go({ bar: 0.2 }), ...go({ beach: false }), ...go({ press: 0 })]) expect(x.heard).toBe(x.stick);
    // The stick let go with the button still down: under a half it is what it is. Let go within the throw: as much less as the hand has given back, to the throw's end.
    const first = go({ out: 0.8, press: 1.5 }).filter((x) => x.t > 0.8 && x.stick < 0.5);
    expect(first.length > 5 && first.every((x) => x.heard === x.stick)).toBe(true);
    const inside = go({ out: 0.25, press: 1.5 }).filter((x) => x.t > 0.27 && x.stick > 0.06 && x.stick < 0.5);
    expect(inside.length).toBeGreaterThan(2);
    for (const x of inside) expect(x.heard, `${x.t}`).toBeCloseTo(x.stick / 0.75, 6);
    // Eased it is eased for the surfer too, by as much, until it is let go.
    const eased = new LineSnap();
    now(eased, 1, 0.75, 0);
    for (let i = 0; i < 30; i += 1) now(eased, 1, 0.75, 20);
    for (const [stick, heard] of [[0.66, 0.88], [0.61, 0.61 / 0.75], [0.59, 0.59], [0.75, 0.75]]) { now(eased, 1, stick, 20); expect(eased.hears(stick), `${stick}`).toBeCloseTo(heard, 6); }
  });
  it('a stick eased and pushed again within the throw is never heard as more than all the way', () => {
    for (const side of [-1, 1]) for (const first of [0.5, 0.7, 0.9, 1]) for (const least of [0.78, 0.5, 0.3]) for (const again of [0.6, 0.8, 1]) {
      const move = new LineSnap(), name = `${side}, ${first}, ${least}, ${again}`;
      now(move, 1, side * first, 0);
      for (const [stick, steps] of [[first, 3], [first * least, 2], [again, 30]]) for (let i = 0; i < steps; i += 1) {
        now(move, 1, side * stick, 20 * side);
        const heard = side * move.hears(side * stick);
        expect(heard, name).toBeLessThanOrEqual(1);
        expect(heard, name).toBeGreaterThanOrEqual(stick);
      }
    }
  });
  it('the drawing is told of the Snap for as long as button and stick are held, and through the whole throw of a tap', () => {
    const shown = (button: number, stick: number): number => {
      const move = new LineSnap(); let on = 0;
      now(move, 0, 0, 0);
      for (const t of during(1.6)) { now(move, t < button ? 1 : 0, t < stick ? 1 : 0, Math.min(40, 90 * t), { beach: t < 0.4, up: 1 }); expect([0, 1]).toContain(move.shown); on += move.shown * STEP; }
      return on;
    };
    for (const [button, stick, lasts] of [[1.1, 1.1, 1.1], [0.6, 1.1, 0.6], [1.1, 0.6, 0.6], [0.1, 1.1, 0.4], [0.1, 0.2, 0.2]]) expect(shown(button, stick), `${button}, ${stick}`).toBeCloseTo(lasts, 1);
    // A button that waits shows nothing; the ordinary Snap shows as far as the button is down.
    const waits = new LineSnap(), along = new LineSnap();
    now(waits, 1, 0, 0);
    expect(waits.shown).toBe(0);
    now(along, 0.7, 1, -20, { up: -1, beach: false });
    expect(along.shown).toBe(0.7);
  });
  it('only a red bar forbids it, as it stood 0.15 s before the stick went out, at any length of the step', () => {
    // The bar red but for the time from `from` to `to`, s before the stick goes out; the button `late` s after it. The surfer hasn't leaned yet.
    const throws = (from: number, to: number, late: number, dt: number, red = false): boolean => {
      const move = new LineSnap(); let did = false;
      for (const t of during(1.2, dt)) { const before = 0.6 - t, good = (before > to + 1e-9 && before <= from + 1e-9) !== red; now(move, t >= 0.6 + late - 1e-9 ? 1 : 0, t >= 0.6 - 1e-9 ? 1 : 0.3, 2, { dt, bar: good ? 0.3 : 0.29 }); did ||= move.side !== 0; }
      return did;
    };
    for (const dt of [1 / 240, 1 / 120, STEP, 1 / 15]) for (const late of [0, 0.2]) {
      const name = `${dt}, ${late}`;
      // Good until a step sooner than that, or since a step later: red. Around that moment, whatever came since: good.
      expect(throws(9, 0.15 + 1.5 * dt, late, dt), name).toBe(false);
      expect(throws(0.15 - 1.5 * dt, -9, late, dt), name).toBe(false);
      expect(throws(0.15 + 1.5 * dt, 0.15 - 1.5 * dt, late, dt), name).toBe(true);
      expect(throws(0.15 + 1.5 * dt, 0.15 - 1.5 * dt, late, dt, true), name).toBe(false);
      expect(throws(9, -9, late, dt), name).toBe(true);
    }
    // Refused, the button stays without effect while the stick is out, and the next push asks anew.
    const move = new LineSnap();
    for (const _ of during(0.3)) now(move, 1, 0, 0, { bar: 0.2 });
    for (const _ of during(0.3)) expect(now(move, 1, 1, 3, { bar: 0.9 })).toEqual(NOTHING);
    for (const _ of during(0.05)) now(move, 1, 0, 0);
    expect(now(move, 1, 1, 3)).toEqual(thrown(1));
    // Also where the stick is out to the side of today's throw.
    const red = { up: -1, bar: 0.2 }, down = new LineSnap();
    for (const _ of during(0.3)) now(down, 1, 0, 0, red);
    for (const _ of during(0.3)) expect(now(down, 1, 1, 3, red)).toEqual(NOTHING);
    // Along the wave the bar has no say, and a surfer set down anew starts with a good one.
    const along = new LineSnap(), told = { up: -1, beach: false, bar: 0.1 };
    now(along, 1, 0, -20, told);
    expect(now(along, 1, 1, -20, told)[0]).toBe(1);
    const again = new LineSnap();
    for (const _ of during(0.3)) now(again, 0, 0, 0, { bar: 0.1 });
    again.clear();
    expect(now(again, 1, 1, 0)).toEqual(thrown(1));
    // And with no press: a spent one is forgotten, and the button still down is pressed anew.
    now(again, 1, 1, 30, { beach: false });
    again.clear();
    expect(now(again, 1, 1, 0)).toEqual(thrown(1));
    again.clear();
    expect(now(again, 1, 1, 30, { up: -1, beach: false })).toEqual([1, 1, 'own', false]);
  });
  it('off the straight line the press is spent, until the stick is out to the other side: then today’s Snap hears it', () => {
    // The surfer leaves the line leaning to `side`, thrown (the stick past a half) or not; the water has told nothing yet, or still the turn before.
    for (const side of [-1, 1]) for (const push of [1, 0.45]) for (const stale of [0, -side, side]) for (const before of [false, true]) {
      const name = `${side}, ${push}, ${stale}, ${before}`, move = new LineSnap(), up = { up: stale }, wave = { up: stale, beach: false, fast: true };
      if (before) turned(move, stale);
      now(move, 1, 0, 0, up);
      for (const t of during(0.6)) now(move, 1, side * push, side * Math.min(40, 80 * t), t < 0.4 ? up : wave);
      // The first turn goes on: no lean taken, no weight, no legs, also with the stick eased and pushed again.
      for (const stick of [push, 0.2, 0, 0.3, 1, 1, 0.6]) expect(now(move, 1, side * stick, 30 * side, wave), name).toEqual(NOTHING);
      expect([move.held, move.lean], name).toEqual([0, 0]);
      // Over to the other side against the lean: thrown as today, by the button as far as it is down, and no throw of the line.
      expect(now(move, 0.9, -side * 0.6, 25 * side, wave), name).toEqual([-side, 0.9, 'own', false]);
      expect(move.held).toBe(0.9);
      for (const _ of during(0.7)) expect(now(move, 0.9, -side, -20 * side, wave), name).toEqual([-side, 0.9, 'own', false]);
      // Home with the stick, it is over; and with the button too.
      expect(now(move, 1, 0, -20 * side, wave), name).toEqual(NOTHING);
      now(move, 1, -side, -20 * side, wave);
      expect(now(move, 0, -side, -20 * side, wave), name).toEqual(NOTHING);
    }
  });
  it('left by the nose alone, on a gentle stick, the turn is the stick’s side; with no stick today’s rule says which', () => {
    for (const side of [-1, 1]) for (const [stick, does] of [[0.3, [-side, 1, 'own', false]], [0, NOTHING]] as const) {
      // Turned the other way before, and the water still says so: straight water in front of the wave tells nothing.
      const move = turned(new LineSnap(), side === 1 ? -1 : 0), wave = { up: -side, beach: false };
      now(move, 1, 0, 0, { up: -side });
      for (const _ of during(0.3)) now(move, 1, side * stick, 6 * side, { up: -side });
      for (const _ of during(0.3)) now(move, 1, side * stick, 8 * side, wave);
      expect(now(move, 1, -side, 6 * side, wave), `${side}, ${stick}`).toEqual(does);
    }
  });
  it('the water tells the side up the wave as soon as it knows it', () => {
    const move = new LineSnap(), wave = { up: 1, beach: false };
    now(move, 1, 0, 0);
    for (const t of during(0.5)) now(move, 1, 0.4, 30 * t);
    now(move, 1, 0.4, 15, wave);
    // Round to the other side in the same press: now that one goes up the wave.
    for (const _ of during(0.1)) now(move, 1, 0, -15, { up: -1, beach: false });
    expect(now(move, 1, -1, -15, { up: -1, beach: false })).toEqual(NOTHING);
    expect(now(move, 1, 1, -15, { up: -1, beach: false })[0]).toBe(1);
  });
  it('a press is still heard 0.2 s after the button is up, and no longer; and not once the line is left', () => {
    // The button for `press` s, then the stick out `gap` s after it is up again; `beach` meanwhile.
    const go = (press: number, gap: number, dt: number, beach = true): Does => {
      const move = new LineSnap();
      for (const _ of during(press, dt)) now(move, 1, 0, 0, { dt });
      for (const _ of during(gap, dt)) expect(now(move, 0, 0, 0, { dt, beach })).toEqual(NOTHING);
      return now(move, 0, 1, 0, { dt, beach });
    };
    for (const dt of [1 / 240, STEP, 1 / 15]) for (const press of [dt, 0.2]) {
      for (const gap of [0, 0.0667, 0.1333]) expect(go(press, gap, dt), `${gap}, ${dt}`).toEqual(thrown(1));
      for (const gap of [0.2667, 1]) expect(go(press, gap, dt), `${gap}, ${dt}`).toEqual(NOTHING);
      expect(go(press, 0.1333, dt, false)).toEqual(NOTHING);
    }
  });
  it('a press is new when the button comes up again after it had begun to fall; a finger that trembles on a trigger presses once', () => {
    // A key's ramp of 0.2 s: pressed on the straight line, let go for `up` s in the low turn and pressed again; the lean asked at most after it, deg.
    const again = (up: number, dt: number): number | string => {
      const move = new LineSnap(), wave = { up: -1, beach: false, dt }; let held = 0;
      const key = (on: boolean): number => (held = Math.max(0, Math.min(1, held + (on ? 1 : -1) * dt / 0.2)));
      for (const _ of during(0.3, dt)) now(move, key(true), 0, 0, { dt });
      for (const t of during(0.5, dt)) now(move, key(true), -1, -80 * t, { ...wave, beach: t < 0.3 });
      for (const _ of during(up, dt)) now(move, key(false), -1, -40, wave);
      let last: Does = [];
      for (const _ of during(0.1, dt)) last = now(move, key(true), -1, -40, wave);
      return last[2] as number | string;
    };
    // Today's Snap holds the low turn back; the press of the straight line does nothing.
    for (const dt of [1 / 240, STEP, 1 / 15]) { expect(again(0, dt), `${dt}`).toBe('own'); for (const up of [0.0667, 0.1333, 0.4]) expect(again(up, dt), `${up}, ${dt}`).toBe(12); }
    const move = new LineSnap(), wave = { up: -1, beach: false };
    now(move, 0.8, 0, 0); now(move, 0.8, -0.4, -12);
    for (let i = 0; i < 40; i += 1) expect(now(move, 0.8 + 0.08 * Math.sin(i), -0.4, -30, wave)).toEqual(NOTHING);
  });
  it('the nose back on the way to the beach with button and stick still held, the turn is thrown, but for one that today’s Snap has thrown already', () => {
    // Pressed off the line, before the stick is out or after: today's Snap, until the nose points to the beach.
    for (const early of [true, false]) {
      const move = new LineSnap(), wave = { up: 1, beach: false };
      now(move, early ? 1 : 0, 0, 14, wave);
      for (const _ of during(0.1)) expect(now(move, 1, 0.9, 14, wave)).toEqual([0, 0, 12, false]);
      expect(now(move, 1, 0.9, 14)).toEqual(thrown(1));
      // And along the wave again with the button still down it is a press of the line.
      for (const _ of during(0.5)) now(move, 1, 0.9, 20);
      expect(now(move, 1, 0.9, 20, wave)).toEqual(NOTHING);
    }
    const after = new LineSnap(), wave = { up: 1, beach: false };
    now(after, 1, 0, 12, wave);
    expect(now(after, 1, -1, 12, wave)).toEqual([-1, 1, 'own', false]);
    for (const lean of [-20, -30, -20]) now(after, 1, -1, lean, wave);
    // That throw goes on over the straight line, as long as the stick isn't home, pressed on the line before it or not.
    expect(now(after, 1, -0.4, -5)).toEqual([-1, 1, 'own', false]);
    now(after, 1, 0, -5);
    expect(now(after, 1, 1, 0)).toEqual(thrown(1));
    const long = new LineSnap();
    now(long, 1, 0, 0);
    for (const _ of during(0.5)) now(long, 1, 1, 30);
    now(long, 1, 1, 30, wave); now(long, 1, 0, 20, wave);
    expect(now(long, 1, -1, 20, { ...wave, fast: true })).toEqual([-1, 1, 'own', false]);
    for (const _ of during(0.3)) expect(now(long, 1, -1, -20)).toEqual([-1, 1, 'own', false]);
  });
  it('the side of the turn that left the line is the stick’s where its push has been thrown or refused, and the lean’s only where it hasn’t', () => {
    for (const side of [-1, 1]) for (const [stick, turn] of [[1, 1], [0.75, 1], [0.3, -1], [0, -1]]) {
      // Refused, the surfer rolls on to the other side, and the nose leaves the line.
      const move = new LineSnap(), wave = { up: 0, beach: false };
      now(move, 1, 0, -9 * side, { bar: 0.2 });
      for (const t of during(0.2)) now(move, 1, side * stick, (t === 0 ? -9 : -20) * side, { bar: 0.2 });
      now(move, 1, side * stick, -20 * side, wave); now(move, 1, 0, -5 * side, wave);
      expect(now(move, 1, -side * turn, -5 * side, wave)[0], `${side}, ${stick}`).toBe(-side * turn);
      now(move, 1, 0, -5 * side, wave);
      expect(now(move, 1, side * turn, -5 * side, wave), `${side}, ${stick}`).toEqual(NOTHING);
    }
  });
  it('a press that still waits for the body to come up when the nose leaves the line is today’s throw there, to the stick’s side', () => {
    for (const side of [-1, 1]) for (const stick of [0.5, 1]) for (const up of [-side, 0]) {
      // Out of a turn to the other side: pressed in it before the stick goes over, or with it.
      for (const first of [0, 0.05]) {
        const move = new LineSnap(), name = `${side}, ${stick}, ${up}, ${first}`;
        for (const _ of during(0.3)) now(move, 0, 0, -35 * side, { up });
        for (const _ of during(first)) expect(now(move, 1, 0, -33 * side, { up }), name).toEqual(NOTHING);
        for (const _ of during(0.1)) expect(now(move, 1, side * stick, -30 * side, { up }), name).toEqual(NOTHING);
        for (const lean of [-25, -5, 20]) expect(now(move, 1, side * stick, lean * side, { up, beach: false }), name).toEqual([side, 1, 'own', false]);
      }
    }
  });
  describe('a body that has leaned 10 degrees or more up the wave for 0.4 s is in its low turn, and that is no straight line', () => {
    /** A turn up the wave, to the side −`side`, its stick let go at its end: the lean kept for `s` s; the button at `held` in it: on a red bar before, so that it throws nothing. */
    const bends = (moves: SnapMove[], side: number, s: number, { held = 0, up = -side, lean = 30, bar = 0.16 } = {}): void => {
      for (const move of moves) { for (const _ of during(0.2)) now(move, held, 0, 0, { up, bar: held ? 0.16 : 1 }); for (const _ of during(s)) now(move, held, -side, -lean * side, { up, bar }); }
    };
    const both = (): [LineSnap, SnapMove] => [new LineSnap(), new SnapMove(false, 'throw')];
    const all = (move: SnapMove, ...told: [number, number, number, Told]): (number | Does)[] => { const does = now(move, ...told); move.weigh(STEP); return [does, move.held, move.lean, move.climb, move.place, move.shown]; };
    it('with the stick in the middle or out to the other side the Snap above hears the button at once, on any bar, to the last digit and until the button is let go', () => {
      for (const side of [-1, 1]) for (const up of [-side, 0]) for (const first of [0, 0.15]) for (const lean of [10.1, 30]) {
        const [move, today] = both(), name = `${side}, ${up}, ${first}, ${lean}`, told = { up, bar: 0.16 };
        bends([move, today], side, 0.4, { up, lean });
        // The button alone, the stick over, the body up and over, the stick let go and out again, all of it straight to the beach.
        const way: [number, number, number][] = [
          ...during(first).map((): [number, number, number] => [1, 0, -lean * side]), ...[0.3, 0.6, 1, 1, 1].map((x): [number, number, number] => [1, x * side, -lean * side]),
          ...[-20, -9, 0, 9, 20, 35, 35].map((x): [number, number, number] => [1, side, x * side]), [1, 0, 20 * side], [1, 0, 5 * side], [1, 0, 0], [1, side, 0], [0.5, side, 0], [0, side, 0]];
        let threw = false;
        for (const [held, stick, at] of way) { const does = all(move, held, stick, at, told); expect(does, name).toEqual(all(today, held, stick, at, told)); threw ||= move.side === side; expect(move.side, name).not.toBe(-side); }
        expect(threw, name).toBe(true);
        // The next press is the line's again.
        for (const _ of during(0.3)) now(move, 0, 0, 0, { up });
        expect(soon(move, 1, 0, 0, { up }), name).toEqual(NOTHING);
        expect(now(move, 1, -side, 0, { up }), name).toEqual(thrown(-side));
      }
    });
    it('a button that was down from before counts as pressed in that step; one on its way up doesn’t', () => {
      for (const side of [-1, 1]) for (const up of [-side, 0]) for (const stick of [0, side]) {
        const [move, today] = both(), told = { up, bar: 0.16 }, name = `${side}, ${up}, ${stick}`;
        bends([move], side, 0.45, { held: 1, up }); bends([today], side, 0.45, { up });
        for (const lean of [-30, -20, -5, 10]) expect(all(move, 1, stick, lean * side, told)[0], name).toEqual(all(today, 1, stick, lean * side, told)[0]);
        // A steering key of three quarters is home before a button let go with it is up.
        const late = new LineSnap();
        bends([late], side, 0.6, { held: 1, up });
        for (const [held, out] of [[0.75, 0.5], [0.5, 0.25], [0.25, 0], [0.17, 0], [0.08, 0]]) expect(now(late, held, -side * out, -30 * side, told), name).toEqual(NOTHING);
      }
    });
    it('shorter than that, or with the stick still out to the side of the lean, it is the straight line as before', () => {
      for (const side of [-1, 1]) for (const up of [-side, 0]) {
        const short = new LineSnap(), name = `${side}, ${up}`;
        bends([short], side, 0.35, { up });
        // What counts is the lean as the stick goes over, not for how long the body comes up after it.
        for (const _ of during(0.3)) expect(now(short, 1, side, -30 * side, { up, bar: 0.16 }), name).toEqual(NOTHING);
        expect(now(short, 1, side, -5 * side, { up, bar: 0.16 }), name).toEqual(thrown(side));
        // The body came up between two leans: each counts from its own beginning.
        for (const between of [9, -9, 30]) {
          const two = new LineSnap();
          for (const [for_, lean] of [[0.3, -30], [STEP, between], [0.2, -30]]) for (const _ of during(for_)) now(two, 0, 0, lean * side, { up });
          expect(now(two, 1, 0, -30 * side, { up }), `${name}, ${between}`).toEqual(NOTHING);
        }
        // The button 0.6 s after the stick, and after that as late as you like.
        const late = new LineSnap();
        bends([late], side, 0.6, { up });
        expect(soon(late, 1, -side, -30 * side, { up }), name).toEqual(thrown(-side));
        // And with the stick on its way back, under a half.
        const back = new LineSnap();
        bends([back], side, 0.6, { up }); now(back, 0, -0.4 * side, -30 * side, { up });
        expect(back.waits(true, up), name).toBe(true);
        expect(now(back, 1, -0.4 * side, -30 * side, { up }), name).toEqual(NOTHING);
      }
    });
    it('a push that was refused, or thrown from the line, has no throw there either', () => {
      for (const side of [-1, 1]) for (const bar of [0.2, 1]) {
        const move = new LineSnap(), name = `${side}, ${bar}`;
        for (const _ of during(0.3)) now(move, 0, 0, 0, { bar });
        for (const _ of during(0.5)) now(move, 1, side, 0, { bar });
        // The stick stays out, and a wave lays the surfer over to the other side.
        for (const _ of during(0.6)) expect(now(move, 1, side, -30 * side, { bar }), name).toEqual(NOTHING);
      }
    });
    it('a press that has thrown from the line stays the line’s until it is let go, also in the low turn it made itself', () => {
      for (const side of [-1, 1]) for (const up of [-side, 0]) for (const way of ['held', 'let go', 'pressed again'] as const) for (const rest of [0, 0.1]) {
        const move = new LineSnap(), name = `${side}, ${up}, ${way}, ${rest}`, told = { up, bar: 1 };
        for (const _ of during(0.3)) now(move, 1, 0, 0, told);
        expect(now(move, 1, -side, 0, told), name).toEqual(thrown(-side));
        for (const _ of during(0.9)) now(move, 1, -side, -30 * side, told);
        for (const held of way === 'let go' ? [0.5, 0, 0] : way === 'pressed again' ? [0.9, 0.7] : []) now(move, held, -side, -30 * side, told);
        // Let go, and the stick in the middle: what the next press will be is known before it comes.
        if (way === 'let go') now(move, 0, 0, -30 * side, told);
        // The button down and the stick in the middle: the line's press does nothing, a new one is today's Snap.
        for (const _ of during(rest)) expect(now(move, 1, 0, -30 * side, told), name).toEqual(way === 'held' ? NOTHING : [0, 0, 12, false]);
        expect(move.waits(true, up), name).toBe(way === 'held' || (way === 'pressed again' && rest === 0));
        expect(now(move, 1, side, -30 * side, told), name).toEqual(way === 'held' ? NOTHING : [side, 1, 'own', false]);
        if (way !== 'held') continue;
        // The next push: the line's throw once the body has come up; on a red bar too, for it goes against the lean.
        for (const lean of [-25, -12]) expect(now(move, 1, side, lean * side, { up }), name).toEqual(NOTHING);
        expect(now(move, 1, side, -9 * side, { up, bar: 0.16 }), name).toEqual(thrown(side));
      }
    });
    it('the stick out again to the side of that turn, the press is the line’s again at any time of it, and that push has its throw', () => {
      for (const side of [-1, 1]) for (const up of [-side, 0]) for (const held of [0, 1]) for (const first of [0.05, 0.3]) for (const stick of [0.5, 1]) {
        const move = new LineSnap(), name = `${side}, ${up}, ${held}, ${first}, ${stick}`;
        bends([move], side, 0.7, { held, up, bar: 1 });
        for (const _ of during(first)) expect(now(move, 1, 0, -30 * side, { up }), name).toEqual([0, 0, 12, false]);
        expect(now(move, 1, -0.4 * side, -30 * side, { up }), name).toEqual([0, 0, 12, false]);
        expect(now(move, 1, -stick * side, -30 * side, { up }), name).toEqual(thrown(-side));
        for (const _ of during(0.38)) expect(now(move, 1, -stick * side, -30 * side, { up }), name).toEqual(thrown(-side));
        for (const _ of during(0.2)) expect(soon(move, 1, -stick * side, -30 * side, { up }), name).toEqual(NOTHING);
        // It has thrown from the line: the next one waits for the body, as from every turn of the line's.
        expect(now(move, 1, side, -30 * side, { up: -side }), name).toEqual(NOTHING);
      }
      // On a red bar that push has none, and the button takes no lean away in it.
      const red = new LineSnap();
      bends([red], 1, 0.7);
      for (const _ of during(0.3)) now(red, 1, 0, -30, { bar: 0.16 });
      for (const _ of during(0.5)) expect(now(red, 1, -1, -30, { bar: 0.16 })).toEqual(NOTHING);
      // Thrown across by the Snap above, and back before the body has leaned there for long: the line's too. Off the line it is spent there, as every press of the line.
      for (const beach of [true, false]) {
        const move = new LineSnap();
        bends([move], 1, 0.7, { bar: 1 });
        for (const lean of [-30, -15, 0, 15, 20]) expect(now(move, 1, 1, lean, { up: -1 })[0]).toBe(1);
        now(move, 1, 0, 9, { up: -1, beach });
        expect(now(move, 1, -1, 5, { up: -1, beach })).toEqual(beach ? thrown(-1) : NOTHING);
      }
    });
    it('made in the turn on the way to the beach and the stick out to its side once the nose has left it: the turn is the stick’s own, as without the button', () => {
      for (const side of [-1, 1]) for (const up of [-side, 0]) for (const held of [0, 1]) for (const bar of [0.16, 1]) {
        const move = new LineSnap(), name = `${side}, ${up}, ${held}, ${bar}`, told = { up, bar, beach: false };
        bends([move], side, 0.7, { held, up, bar });
        for (const _ of during(0.1)) now(move, 1, 0, -30 * side, { up, bar });
        // Off the line it is the Snap above's still, until the stick is out to that side.
        expect(now(move, 1, 0, -30 * side, told), name).toEqual([0, 0, 12, false]);
        for (const _ of during(0.5)) expect(now(move, 1, -side, -35 * side, told), name).toEqual(NOTHING);
        for (const _ of during(0.2)) expect(now(move, 1, 0, -35 * side, told), name).toEqual(NOTHING);
        expect(now(move, 1, side, -35 * side, { up: -side, bar, beach: false }), name).toEqual([side, 1, 'own', false]);
      }
    });
    it('only on the way to the beach: off it a press made on the line is spent until the stick is over, as before', () => {
      const move = new LineSnap(), told = { up: 1, beach: false, fast: true };
      now(move, 1, 0, 0);
      for (const _ of during(0.6)) now(move, 1, 1, 30, { up: 1 });
      for (const _ of during(0.6)) expect(now(move, 1, 0, 30, told)).toEqual(NOTHING);
      expect(now(move, 1, -1, 30, told)).toEqual([-1, 1, 'own', false]);
    });
    it('let go and pressed again within a picture or two it is a new press, and the next ride begins without the last one’s turn', () => {
      const move = new LineSnap();
      bends([move], 1, 0.5);
      expect(now(move, 1, 0, -30)).not.toEqual(NOTHING);
      for (const _ of during(0.1)) now(move, 1, 0, 0);
      for (const held of [0.9, 0.7, 0.9, 1]) now(move, held, 0, 0);
      expect(now(move, 1, 1, 0)).toEqual(thrown(1));
      const next = new LineSnap();
      bends([next], 1, 0.5); now(next, 1, 0, -30); next.clear();
      expect(next.waits(true, -1)).toBe(true);
      expect(now(next, 1, 0, -30)).toEqual(NOTHING);
    });
    it('out of a turn back down the wave it is the line’s throw, however long the lean: once the body has come up, or at once to the side it leans to', () => {
      // `up`: what the water says; 0: the first turn told the side up the wave, and the one back down followed it.
      for (const side of [-1, 1]) for (const up of [side, 0]) for (const held of [0, 1]) for (const first of [0, 0.15]) for (const out of [side, -side]) {
        const move = new LineSnap(), name = `${side}, ${up}, ${held}, ${first}, ${out}`;
        for (const _ of during(0.3)) now(move, 0, side, 25 * side, { up });
        now(move, 0, 0, 0, { up });
        bends([move], side, 0.7, { held, up, bar: 1 });
        for (const _ of during(0.15)) { expect(now(move, held, 0, -30 * side, { up }), name).toEqual(NOTHING); expect(move.waits(true, up), name).toBe(true); }
        for (const _ of during(first)) expect(now(move, 1, 0, -30 * side, { up }), name).toEqual(NOTHING);
        for (const _ of out === side ? during(0.3) : []) expect(now(move, 1, out, -20 * side, { up }), name).toEqual(NOTHING);
        expect(now(move, 1, out, (out === side ? -5 : -30) * side, { up }), name).toEqual(thrown(out));
      }
    });
    it('up the wave is what the water says, also against the first turn', () => {
      for (const side of [-1, 1]) {
        const move = new LineSnap();
        for (const _ of during(0.3)) now(move, 0, side, 25 * side, { up: -side });
        now(move, 0, 0, 0, { up: -side });
        bends([move], side, 0.7, { up: -side });
        expect(now(move, 1, side, -30 * side, { up: -side }), `${side}`).toEqual([side, 1, 'own', false]);
      }
    });
    it('the water’s side up the wave changed under a held button: the stick out to it is the line’s push, for there the Snap above doesn’t throw', () => {
      for (const side of [-1, 1]) for (const beach of [true, false]) {
        const move = new LineSnap(), name = `${side}, ${beach}`;
        bends([move], side, 0.7, { bar: 1 });
        for (const _ of during(0.1)) expect(now(move, 1, 0, -30 * side, { up: -side }), name).toEqual([0, 0, 12, false]);
        for (const _ of during(0.1)) expect(now(move, 1, 0, 0, { up: side }), name).toEqual([0, 0, 12, false]);
        expect(now(move, 1, side, 0, { up: side, beach }), name).toEqual(beach ? thrown(side) : NOTHING);
      }
    });
    it('the step in which the stick passes the half is the last that counts: 24 steps of 1/60 s are a turn, 23 are not', () => {
      for (const side of [-1, 1]) for (const steps of [23, 24]) for (const first of [0, 0.15]) {
        const move = new LineSnap(), name = `${side}, ${steps}, ${first}`;
        for (let i = 1; i < steps; i++) now(move, 0, -side, -30 * side);
        now(move, first ? 0 : 1, side, -30 * side);
        for (const _ of during(first)) now(move, 0, side, -25 * side);
        expect(now(move, 1, side, -20 * side), name).toEqual(steps === 24 ? [side, 1, 'own', false] : NOTHING);
      }
    });
    it('the button doesn’t wait there: what is decided before the step hears it', () => {
      const move = new LineSnap();
      bends([move], 1, 0.35);
      expect(move.waits(true, -1)).toBe(true);
      now(move, 0, 0, -30); now(move, 0, 0, -30); now(move, 0, 0, -30);
      expect(move.waits(true, -1)).toBe(false);
      now(move, 1, 0, -30); now(move, 1, 0, 0);
      expect(move.waits(true, -1)).toBe(false);
      now(move, 0, 0, 0);
      expect(move.waits(true, -1)).toBe(true);
    });
  });
  it('off the line a press that has thrown from it throws again only with a surfer bent as in Crouch on a fast board, whatever the bar; else it is no button until it is let go', () => {
    for (const side of [-1, 1]) for (const up of [-side, 0]) for (const own of [0.3, 0.136, 0.13, 0]) for (const fast of [true, false]) for (const bar of [0.16, 1]) for (const first of ['thrown', 'refused', 'made there'] as const) {
      const name = `${side}, ${up}, ${own}, ${fast}, ${bar}, ${first}`, move = new LineSnap(), told = { up, own, fast, bar }, wave = { ...told, beach: false }, fits = first !== 'thrown' || (own > 0.135 && fast);
      for (const _ of during(0.3)) now(move, 0, 0, 0, { ...told, bar: first === 'thrown' ? 1 : 0.16 });
      for (const _ of during(0.5)) now(move, first === 'made there' ? 0 : 1, -side, -20 * side, told);
      for (const _ of during(0.5)) expect(now(move, 1, -side, -30 * side, wave)[0], name).toBe(0);
      expect(now(move, 1, side, -25 * side, wave), name).toEqual(fits ? [side, 1, 'own', false] : NOTHING);
      // A throw that is on goes on, whatever becomes of the surfer's speed; and what was no button stays none for that push.
      for (const lean of [-15, 0, 15, 30]) expect(now(move, 1, side, lean * side, { ...wave, own: 0, fast: false }), name).toEqual(fits ? [side, 1, 'own', false] : NOTHING);
      // Let go and pressed again it is a new one.
      for (const held of [0, 0]) now(move, held, -side, -30 * side, wave);
      expect(now(move, 1, side, -25 * side, wave), name).toEqual([side, 1, 'own', false]);
    }
  });
  it('how deep the surfer stood counts there as it was before the push, not as the hand asks it with the stick', () => {
    for (const side of [-1, 1]) for (const [before, during_] of [[0.3, 0], [0, 0.3]]) {
      const move = new LineSnap(), wave = { up: -side, beach: false, fast: true };
      now(move, 0, 0, 0, { up: -side }); now(move, 1, -side, 0, { up: -side });
      for (const _ of during(0.5)) now(move, 1, -side, -30 * side, { ...wave, own: before });
      for (const lean of [-25, -10, 10]) expect(now(move, 1, side, lean * side, { ...wave, own: during_ }), `${side}, ${before}`).toEqual(before > 0 ? [side, 1, 'own', false] : NOTHING);
    }
  });
  it('pressed off the line it is today’s Snap to the last digit, as long as the nose isn’t on the way to the beach but in one of its throws', () => {
    const after = [[-1, -8], [-0.6, -5], [-0.6, -5], [-1, -2], [-1, -12], [0.6, 0], [1, 3], [1, 30], [0, 30], [1, 30], [-1, 20]] as const;
    let same = 0;
    for (const up of [0, -1, 1]) for (const beach of [false, true]) for (const first of [-40, -25, -10.1, -3, 0, 3, 10.1, 25]) for (const stick of [-1, -0.35, 0, 0.35, 1]) for (const was of [0, 1]) for (const held of [0.4, 1]) {
      if (beach) continue;
      const today = new SnapMove(true), move = new LineSnap(true), told = { up, beach, bar: 0.2 };
      for (const m of [today, move]) { if (was) turned(m, up); now(m, 0, stick, first, told); }
      for (const [i, [over, lean]] of [[stick, first] as const, ...after].entries()) {
        const at = { ...told, beach: i > 0 && over * today.side >= 0.5 };
        expect(now(move, held, over, lean, at), `${up}, ${beach}, ${first}, ${stick}, ${was}: ${over}, ${lean}`).toEqual(now(today, held, over, lean, at));
        for (const m of [today, move]) m.weigh(STEP, 0.4);
        expect([move.held, move.lean, move.place, move.carries(0.2)]).toEqual([today.held, today.lean, today.place, today.carries(0.2)]);
        same += 1;
      }
    }
    expect(same).toBeGreaterThan(3000);
  });

  /** A ride on level water at `speed`, m/s: the hands, and what is set on the surfer. Rows of the board, the lean, deg, the hips' place and the side thrown to. */
  const ride = (hands: (t: number) => Partial<RideInput>, { speed = 11, seconds = 2, options = {} as RideSessionOptions, bar = undefined as undefined | ((t: number) => number), holds = undefined as number | undefined, water: through = undefined as number | undefined } = {}) => {
    const water = new PlaneWater({ slopeX: 0, slopeZ: 0 }), session = new RideSession({ ...GAME, ...options }), rider = session.rider as unknown as { bank: { angle: number }; leg: { rest: number }; snapMove: SnapMove; snapWaits: boolean; twistBody: { angle: number }; turnForce: { comesUp: () => number; loose: number } };
    let t = 0;
    if (bar) Object.defineProperty(rider, 'balanceReserve', { get: () => bar(t) });
    if (holds !== undefined) rider.turnForce.comesUp = () => holds / DEG;
    if (through !== undefined) Object.defineProperty(rider.turnForce, 'speed', { get: () => through });
    session.place({ x: 0, z: 0, heading: 0, speed, phase: 'standing' }, water);
    return during(seconds).map((at) => {
      t = at;
      const waits = rider.snapWaits;
      session.step(STEP, water, { paddle: false, popUp: false, steer: 0, ...hands(t) });
      const { x, y, z } = session.board.position, q = session.board.orientation;
      return { t, waits, side: rider.snapMove.side, place: rider.snapMove.place, lean: rider.bank.angle * DEG, deep: -rider.leg.rest, wound: rider.twistBody.angle * DEG, row: [x, y, z, q.x, q.y, q.z, q.w, rider.bank.angle, rider.turnForce.loose] };
    });
  };
  const rows = (r: ReturnType<typeof ride>): number[][] => r.map((x) => x.row);
  it('the stance the surfer comes from is the one 0.15 s before the stick went out: a stance asked for with the stick is none, and one let go counts at once', () => {
    // `low` s before the stick goes out the player asks for Low, from Mid: how deep the legs may fold in the throw.
    const deepest = (low: number, dt: number): number => {
      const move = new LineSnap(true);
      for (const t of during(1, dt)) now(move, 0, 0, 0, { dt, own: t >= 1 - low - 1e-9 ? 0.3 : 0 });
      now(move, 1, 1, 0, { dt, own: 0.3 });
      expect(move.side).toBe(1);
      return move.deepest(0.3);
    };
    for (const dt of [1 / 240, STEP, 1 / 30]) for (const [low, deep] of [[0, 0.08], [0.1, 0.08], [0.2, 0.38], [0.5, 0.38]]) expect(deepest(low, dt), `${low}, ${dt}`).toBeCloseTo(deep, 6);
    const move = new LineSnap(true);
    now(move, 1, 0, 0); now(move, 1, 1, 0);
    expect([move.deepest(0.3), move.deepest(0)]).toEqual([0.38, 0.08]);
    // The stick eased under a half within the throw, let go or not, is no other push: the stance stays the one they came from.
    for (const least of [0.45, 0.2]) {
      const mid = new LineSnap(true);
      now(mid, 1, 0, 0, { own: 0 });
      for (const t of during(0.3)) { now(mid, 1, t < 0.1 ? 0.55 : least, 20, { own: 0.3 }); expect(mid.deepest(0.3), `${least}, ${t}`).toBeCloseTo(0.08, 6); }
    }
  });
  it('in the light moment of that throw the body drops as far from every stance, 0.08 m; along the wave to 0.38 m, as ever', () => {
    const along = new LineSnap(true);
    now(along, 1, 0, -20, { up: -1, beach: false }); now(along, 1, 1, -20, { up: -1, beach: false });
    for (const [own, deep] of [[0, 0.08], [0.195, 0.275], [0.3, SNAP_LIGHT.depth], [0.36, SNAP_LIGHT.depth]]) {
      const line = new LineSnap(true);
      now(line, 1, 1, 0, { own });
      expect([line.side, along.side]).toEqual([1, 1]);
      expect([line.deepest(own), along.deepest(own)], `${own}`).toEqual([deep, SNAP_LIGHT.depth]);
    }
    // Ridden: from each stance the legs fold that much further and no more, and come home to it.
    for (const [legs, own] of [[{}, 0], [{ crouch: 1 }, 0.195], [{ compress: 1 }, 0.3]] as const) {
      const r = ride((t) => ({ steer: ramp(t - 1.2) - ramp(t - 1.6), snap: ramp(t - 1.2) - ramp(t - 1.6), ...legs }), { speed: 9, seconds: 2.4, bar: () => 0.6, holds: 45 }), deep = Math.max(...r.map((x) => x.deep));
      expect(r.some((x) => x.side === 1)).toBe(true);
      expect(deep, `${own}`).toBeGreaterThan(own + 0.05);
      expect(deep, `${own}`).toBeLessThan(own + 0.081);
    }
    // Low asked for with the stick, from Mid, and Low let go with it: as long as the feet are light the body drops no further than from Mid.
    for (const low of [(t: number) => ramp(t - 1.2), (t: number) => 1 - ramp(t - 1.2)]) {
      const r = ride((t) => ({ steer: ramp(t - 1.2), snap: ramp(t - 1.2), compress: low(t) }), { speed: 9, seconds: 1.8, bar: () => 0.6, holds: 45 }), light = r.filter((x) => x.side === 1 && x.lean < SNAP_LIGHT.until * DEG), start = r.find((x) => x.side === 1)!;
      expect(light.length).toBeGreaterThan(3);
      expect(Math.max(...light.map((x) => x.deep))).toBeLessThan(Math.max(0.081, start.deep + 0.005));
    }
  });
  it('the button waits on a straight line and after it, not while the surfer is thrown and not before a press on a turn', () => {
    const go = (hands: (t: number) => Partial<RideInput>) => ride(hands, { speed: 9, bar: () => 0.6 }), line = go((t) => ({ steer: ramp(t - 1) - ramp(t - 1.8), snap: ramp(t - 0.5) }));
    expect(new Set(line.filter((x) => x.t < 1).map((x) => x.waits)), 'before').toEqual(new Set([true]));
    expect(line.filter((x, i) => i > 0 && line[i - 1].side !== 0 && x.waits), 'thrown').toEqual([]);
    expect(line.some((x) => x.side === 1)).toBe(true);
    expect(line.filter((x) => x.t > 1.6 && x.t < 1.8).every((x) => x.waits), 'spent').toBe(true);
    // Level water has no wave to turn along: with the nose away from the beach the button is today's.
    const along = new LineSnap();
    now(along, 0, 1, 20, { beach: false });
    expect([along.waits(false, 0), along.waits(true, 0)]).toEqual([false, true]);
    now(along, 1, 1, 20, { beach: false });
    expect(along.waits(false, 0)).toBe(false);
    // One of the line waits on along the wave.
    now(along, 1, 0, 20); now(along, 1, 0, 20, { beach: false });
    expect(along.waits(false, 0)).toBe(true);
  });
  it('from a stance less bent than Crouch, on a board too fast for a tall body, the press is the whole turn without the throw', () => {
    for (const [own, fast, throws] of [[0, true, false], [0.13, true, false], [0.14, true, true], [0.195, true, true], [0.3, true, true], [0, false, true]] as const) for (const side of [-1, 1]) for (const press of [0.1, 0.8]) {
      const move = new LineSnap(true), name = `${own}, ${fast}, ${side}, ${press}`, list: { t: number; does: Does; shown: number; light: number; heard: number }[] = [];
      now(move, 0, 0, 0, { own, fast });
      // The speed counts as the stick goes out; the board is slower or faster after it.
      for (const t of during(1)) { const does = now(move, t < press - 1e-9 ? 1 : 0, 0.75 * side, side * Math.min(40, 60 * t), { own, fast: t < 0.01 ? fast : !fast }); list.push({ t, does, shown: move.shown, light: move.carries(side * 0.1), heard: side * move.hears(0.75 * side) }); }
      const long = Math.max(0.4, press), on = list.filter((x) => x.t < 0.39);
      expect(on.every((x) => JSON.stringify(x.does) === JSON.stringify(throws ? thrown(side) : NOTHING) && x.shown === (throws ? 1 : 0) && x.light > 0 === throws), name).toBe(true);
      expect(list.filter((x) => x.t > 0.1 && x.t < long - 0.01).every((x) => x.heard === 1) && list.filter((x) => x.t > long + 0.02).every((x) => x.heard === 0.75), name).toBe(true);
    }
    // Low asked for with the stick is no stance they come from; asked for 0.2 s before it is.
    for (const [low, side] of [[0, 0], [0.2, 1]]) {
      const move = new LineSnap();
      for (const t of during(1)) now(move, 0, 0, 0, { own: t >= 1 - low - 1e-9 ? 0.3 : 0, fast: true });
      now(move, 1, 1, 0, { own: 0.3, fast: true });
      expect([move.side, move.shown], `${low}`).toEqual([side, side]);
    }
    // How much of the throw there is, by the speed as it begins: whole to 10.5 m/s, nothing from 11.7 on, in proportion between; bent legs and a slow board don't ask.
    for (const [speed, part] of [[8, 1], [10.5, 1], [10.8, 0.75], [11.1, 0.5], [11.4, 0.25], [11.7, 0], [14, 0]]) for (const [own, fast, given] of [[0, true, part], [0.195, true, 1], [0, false, 1]] as const) {
      const move = new LineSnap(true);
      now(move, 0, 0, 0, { own, fast, speed });
      for (const t of during(0.3)) now(move, 1, 1, 60 * t, { own, fast, speed: t < 0.01 ? speed : 11.1 });
      expect(move.lean * DEG, `${speed}, ${own}, ${fast}`).toBeCloseTo(50 * given, 6);
      if (given > 0) expect(move.deepest(own)).toBeCloseTo(own + 0.08 * given, 6);
      for (const x of [move.held, move.given, move.shown]) expect(x === 0 ? 0 : x, `${speed}, ${own}, ${fast}`).toBeCloseTo(x === move.given && given === 0 ? 0 : given, 6);
      expect(move.side !== 0).toBe(given > 0);
    }
    // Ridden from Mid at speed: with the full stick the ride of the stick alone, to the last digit; with a key further round than the key alone; and the slow board throws.
    const go = (most: number, snap: number, holds: number, water = 12, legs = {}) => ride((t) => ({ steer: most * (ramp(t - 0.9, 0.15) - ramp(t - 1.7, 0.15)), snap: snap * (ramp(t - 0.9, 0.2) - ramp(t - 1.7, 0.2)), ...legs }), { speed: 9, seconds: 2.4, bar: () => 0.6, holds, water });
    const nose = (r: ReturnType<typeof ride>): number => { const [, , , x, y, z, w] = r.at(-1)!.row; return Math.atan2(2 * (x * z + w * y), 1 - 2 * (x * x + y * y)) * DEG; };
    expect(rows(go(1, 1, 55))).toEqual(rows(go(1, 0, 55)));
    expect(go(1, 1, 55).some((x) => x.side !== 0)).toBe(false);
    expect(nose(go(0.75, 1, 55))).toBeGreaterThan(nose(go(0.75, 0, 55)) + 2);
    expect(go(1, 1, 45).some((x) => x.side === 1)).toBe(true);
    // Where the tall body is thrown the shoulders are held to 30 degrees; on a slow board, and from Crouch, they go where they go.
    const most = (r: ReturnType<typeof ride>): number => Math.max(...r.map((x) => Math.abs(x.wound)));
    expect(most(go(1, 1, 55, 9))).toBeLessThan(32);
    expect(most(go(1, 1, 49, 9))).toBeGreaterThan(38);
    expect(rows(go(1, 1, 55, 9, { crouch: 1 }))).toEqual(rows(go(1, 1, 55, 12, { crouch: 1 })));
    // In the fade no jump: a step of a fortieth of the way moves the body's lean by no more than 1.5 degrees.
    const fade = [0, 10, 20, 30, 35, 36, 37, 38, 39, 40].map((i) => go(1, 1, 55, 10.5 + 0.03 * i)), at = (r: ReturnType<typeof ride>, t: number): number => r[Math.round(t / STEP)].lean;
    expect(rows(fade[9])).toEqual(rows(go(1, 0, 55)));
    for (const t of [1.2, 1.4]) { expect(Math.abs(at(fade[0], t) - at(fade[9], t)), `${t}`).toBeGreaterThan(3); for (let i = 5; i <= 9; i += 1) expect(Math.abs(at(fade[i], t) - at(fade[i - 1], t)), `${t}, ${i}`).toBeLessThan(1.5); }
  });
  it('from every stance and at any speed the surfer is thrown, and no deeper than they come up from at that speed', () => {
    const go = (speed: number, legs: Partial<RideInput>, holds?: number) => ride((t) => ({ steer: ramp(t - 0.9), snap: ramp(t - 0.9), ...legs }), { speed, bar: () => 0.6, holds });
    for (const speed of [4, 6, 11]) for (const legs of [{}, { crouch: 1 }, { compress: 1 }]) expect(go(speed, legs).some((x) => x.side === 1), `${speed}, ${JSON.stringify(legs)}`).toBe(true);
    for (const holds of [15, 25]) expect(Math.abs(Math.max(...go(9, { compress: 1 }, holds).filter((x) => x.side === 1).map((x) => x.lean)) - holds), `${holds}`).toBeLessThan(3);
  });
  it('with an arrow key, pressed 0.1 to 0.8 s after it or tapped twice, the surfer turns no less than with the arrow alone', () => {
    const nose = (r: ReturnType<typeof ride>, t: number): number => { const [, , , x, y, z, w] = r[Math.round(t / STEP)].row; return Math.atan2(2 * (x * z + w * y), 1 - 2 * (x * x + y * y)) * DEG; };
    const go = (snap: (t: number) => number, legs: Partial<RideInput>) => ride((t) => ({ steer: 0.75 * (ramp(t - 0.6, 0.15) - ramp(t - 1.6, 0.15)), snap: snap(t), ...legs }), { speed: 9, seconds: 2.4, bar: () => 0.6 });
    for (const legs of [{ crouch: 1 }, { compress: 1 }]) {
      const alone = go(() => 0, legs);
      for (const [name, snap] of [...[0.1, 0.2, 0.35, 0.5, 0.8].map((late) => [`${late}`, (t: number) => ramp(t - 0.6 - late, 0.03) - ramp(t - 1.6)] as const), ['twice', (t: number) => Number((t > 0.6 && t < 0.7) || (t > 0.95 && t < 1.6))] as const]) {
        const r = go(snap, legs);
        expect(r.some((x) => x.side === 1), name).toBe(true);
        // As the body goes over deeper the nose stands still for a moment, 4 degrees at most.
        for (const [t, less] of [[1.4, 4], [1.6, 4], [2.1, 0]]) expect(nose(r, t), `${name}, ${t}, ${JSON.stringify(legs)}`).toBeGreaterThan(nose(alone, t) - less);
      }
    }
  });
  it('a key, three quarters of the stick, turns the surfer as far as a full stick does with the button, and as before without it', () => {
    // Where the nose is, deg, `t` s after the stick goes out, and what the rider's own stick was: a key as the page sends it, or a full stick.
    const go = (key: boolean, snap: boolean, legs: Partial<RideInput>) => {
      const water = new PlaneWater({ slopeX: 0, slopeZ: 0 }), session = new RideSession(GAME), rider = session.rider as unknown as { steer: number; balanceReserve: number };
      Object.defineProperty(rider, 'balanceReserve', { get: () => 0.6 });
      session.place({ x: 0, z: 0, heading: 0, speed: 9, phase: 'standing' }, water);
      const sent: number[] = [], heard: number[] = [], nose: number[] = [];
      for (const t of during(2.4)) {
        const steer = key ? Math.max(0, Math.min(0.75, 5 * (t - 1), 0.75 - 5 * (t - 1.6))) : ramp(t - 1, 0.15) - ramp(t - 1.6, 0.15);
        session.step(STEP, water, { paddle: false, popUp: false, steer, snap: snap ? ramp(t - 1, 0.2) - ramp(t - 1.6, 0.2) : 0, ...legs });
        const q = session.board.orientation; sent.push(steer); heard.push(rider.steer); nose.push(Math.atan2(2 * (q.x * q.z + q.w * q.y), 1 - 2 * (q.x * q.x + q.y * q.y)) * DEG);
      }
      return { sent, heard, at: (t: number) => nose[Math.round((1 + t) / STEP)] };
    };
    for (const legs of [{ compress: 1 }, { crouch: 1 }]) {
      const full = go(false, true, legs), key = go(true, true, legs), alone = go(true, false, legs), name = JSON.stringify(legs);
      expect(alone.heard, name).toEqual(alone.sent);
      expect(full.heard, name).toEqual(full.sent);
      expect(Math.max(...key.sent), name).toBeCloseTo(0.75, 6);
      expect(key.heard.filter((x) => x === 1).length * STEP, name).toBeGreaterThan(0.4);
      for (const t of [1, 1.3]) { expect(Math.abs(key.at(t) - full.at(t)), `${name}, ${t}`).toBeLessThan(4); expect(key.at(t), `${name}, ${t}`).toBeGreaterThan(alone.at(t)); }
    }
  });
  it('a button that doesn’t throw leaves the ride of no button, to the last digit: held without the stick, on a red bar, and after the line is left', () => {
    const push = (t: number): number => ramp(t - 1) - ramp(t - 1.7), cases: [string, (t: number) => Partial<RideInput>, (t: number) => number][] = [
      ['held, no stick', () => ({}), () => 0.6],
      ['held, the stick short of a half', (t) => ({ steer: 0.45 * push(t) }), () => 0.6],
      ['a red bar', (t) => ({ steer: push(t) }), () => 0.2],
      ['red 0.15 s before the stick goes out', (t) => ({ steer: push(t) }), (t) => (t < 0.8 || t > 1 ? 0.6 : 0.2)],
    ];
    for (const [name, hands, bar] of cases) for (const legs of [{}, { compress: 1 }]) {
      const go = (snap: number) => ride((t) => ({ ...hands(t), ...legs, snap: snap * (ramp(t - 0.7) - ramp(t - 1.6)) }), { bar }), held = go(1);
      expect(rows(held), name).toEqual(rows(go(0)));
      expect(held.every((x) => x.side === 0 && x.place === 0), name).toBe(true);
      expect(held[Math.round(1.55 / STEP)].waits, name).toBe(true);
    }
    // Today's Snap and a throw are no such button.
    expect(ride((t) => ({ steer: ramp(t - 0.9), snap: ramp(t - 0.9), compress: 1 }), { bar: () => 0.6 }).some((x) => x.t > 0.95 && x.t < 1.3 && !x.waits)).toBe(true);
    expect(ride((t) => ({ steer: ramp(t - 0.3), snap: ramp(t - 1) }), { bar: () => 0.6 }).some((x) => x.t > 1.1 && !x.waits)).toBe(true);
  });
  it('the turn at the steep wall hears the button only when it does something', () => {
    // What the wall's turn is told of the button, straight to the beach on a red bar and on a good one.
    const told = (bar: number): number[] => {
      const water = new PlaneWater({ slopeX: 0, slopeZ: 0 }), session = new RideSession({ ...GAME, snapMove: 'wall' }), rider = session.rider as unknown as { wallTurn: { step: (h: number, held: number, thrown: boolean) => void } }, heard: number[] = [];
      Object.defineProperty(rider, 'balanceReserve', { get: () => bar });
      rider.wallTurn.step = (_, held, side) => { heard.push(side ? held : 2 * held); };
      session.place({ x: 0, z: 0, heading: 0, speed: 9, phase: 'standing' }, water);
      for (const t of during(1.6)) session.step(STEP, water, { paddle: false, popUp: false, steer: ramp(t - 1.1), snap: ramp(t - 0.9), compress: 1 });
      return [...new Set(heard)];
    };
    expect(told(0.2)).toEqual([0]);
    expect(told(0.6)).toEqual([0, 1]);
  });
});
