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
interface Told { up?: number; beach?: boolean; bar?: number; dt?: number; able?: boolean; own?: number; fast?: boolean }
type Does = (number | string | boolean)[];
const now = (move: SnapMove, held: number, steer: number, lean: number, { up = 0, beach = true, bar = 1, dt = STEP, able = true, own = 0.3, fast = false }: Told = {}): Does => {
  move.step(dt, held, steer, lean / DEG, able, up, beach, bar >= FLOW_BRACE_FROM, own, fast);
  return [move.side, move.fold, Number.isFinite(move.climb) ? Math.round(move.climb * DEG) : 'own', move.straight];
};
const NOTHING: Does = [0, 0, 'own', false], thrown = (side: number): Does => [side, 0, 'own', true];
/** Turned toward the wave before (`up` tells its side, or only the lean of that turn), and straight again. */
const turned = <T extends SnapMove>(move: T, up: number): T => { for (const [stick, lean] of [[-1, -4], [-1, -25], [-0.3, -12], [0, -2], [0, 0]]) now(move, 0, stick, lean, { up, beach: false }); now(move, 0, 0, 0, { up }); return move; };
/** The steps of `for` s. */
const during = (s: number, dt = STEP): number[] => Array.from({ length: Math.round(s / dt) }, (_, i) => i * dt);

describe('`snapLine: always`: the Snap from a straight line that always answers', () => {
  it('the button and the stick together throw to the stick’s side, whichever comes first and whatever turns came before', () => {
    for (const side of [-1, 1]) for (const up of [-1, 0, 1]) for (const before of [(m: LineSnap) => m, (m: LineSnap) => turned(m, up)]) for (const down of [0.1, 1]) for (const out of [0.5, 0.75, 1]) {
      const name = `${side}, ${up}, ${down}, ${out}`, first = before(new LineSnap()), late = before(new LineSnap());
      // The button first: by itself nothing, and nothing with the stick short of a half.
      for (const stick of [0, 0, 0.3, 0.49]) expect(now(first, down, side * stick, 0, { up }), name).toEqual(NOTHING);
      expect(now(first, down, side * out, 2 * side, { up }), name).toEqual(thrown(side));
      // The stick first, the button as long as the surfer is still straight.
      for (const lean of [0, 3, 9]) expect(now(late, 0, side * out, side * lean, { up }), name).toEqual(NOTHING);
      expect(now(late, down, side * out, 9.9 * side, { up }), name).toEqual(thrown(side));
    }
  });
  it('not straight is a nose away from the beach or a lean of 10 degrees: then the press is today’s Snap', () => {
    for (const told of [{ beach: false }, {}]) {
      const today = new SnapMove(), move = new LineSnap(), lean = told.beach === false ? 2 : 10.1;
      for (const m of [today, move]) now(m, 0, 0.8, lean, told);
      expect(now(move, 1, 0.8, lean, told)).toEqual(now(today, 1, 0.8, lean, told));
      expect(move.climb).toBeLessThan(1);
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
    // Half eased it is eased for the surfer too, by as much.
    const eased = new LineSnap();
    now(eased, 1, 0.75, 0);
    for (let i = 0; i < 30; i += 1) now(eased, 1, 0.75, 20);
    now(eased, 1, 0.6, 20);
    expect(eased.hears(0.6)).toBeCloseTo(0.8, 6);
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
      const name = `${side}, ${push}, ${stale}, ${before}`, move = new LineSnap(), up = { up: stale }, wave = { up: stale, beach: false };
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
    // The button for `press` s, then the stick out `gap` s after it is up again; `lean` meanwhile, deg.
    const go = (press: number, gap: number, dt: number, lean = 0): Does => {
      const move = new LineSnap();
      for (const _ of during(press, dt)) now(move, 1, 0, 0, { dt });
      for (const _ of during(gap, dt)) expect(now(move, 0, 0, lean, { dt })).toEqual(NOTHING);
      return now(move, 0, 1, 0, { dt });
    };
    for (const dt of [1 / 240, STEP, 1 / 15]) for (const press of [dt, 0.2]) {
      for (const gap of [0, 0.0667, 0.1333]) expect(go(press, gap, dt), `${gap}, ${dt}`).toEqual(thrown(1));
      for (const gap of [0.2667, 1]) expect(go(press, gap, dt), `${gap}, ${dt}`).toEqual(NOTHING);
      expect(go(press, 0.1333, dt, 11)).toEqual(NOTHING);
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
    // And a second press on the straight line, within the fade of the first, throws again with the stick out.
    const twice = new LineSnap();
    now(twice, 1, 0, 0); now(twice, 1, 1, 1);
    for (const _ of during(0.5)) now(twice, 1, 1, 3);
    expect(now(twice, 1, 1, 3)).toEqual(NOTHING);
    now(twice, 0.6, 1, 3);
    expect(now(twice, 0.9, 1, 3)).toEqual(thrown(1));
  });
  it('straight again with the button still down and the stick not out, the press throws again; with the stick out it doesn’t', () => {
    const pushed = new LineSnap(), over = new LineSnap(), wave = { up: 1, beach: false };
    // Pressed while a chop holds the body over by 11 degrees, or on the climb: today's Snap, until the surfer is straight.
    expect(now(pushed, 1, 0, 11)).toEqual([0, 0, 12, false]);
    expect(now(pushed, 1, 0, 9)).toEqual(NOTHING);
    expect(now(pushed, 1, 1, 9)).toEqual(thrown(1));
    now(over, 1, 0.4, 14, wave);
    expect(now(over, 1, 0.4, 8, wave)).toEqual([0, 0, 12, false]);
    // The nose back to the beach under a stick that is still out is a turn on its way.
    expect(now(over, 1, 0.9, 8)).toEqual([0, 0, 12, false]);
    expect(now(over, 1, 0.4, 8)).toEqual(NOTHING);
    // And after a throw of today's in the same press.
    const after = new LineSnap();
    now(after, 1, 0, 12, wave);
    expect(now(after, 1, -1, 12, wave)).toEqual([-1, 1, 'own', false]);
    for (const lean of [-20, -30, -20]) now(after, 1, -1, lean, wave);
    // That throw goes on over the straight line, as long as the stick isn't home.
    expect(now(after, 1, -0.4, -5)).toEqual([-1, 1, 'own', false]);
    now(after, 1, 0, -5);
    expect(now(after, 1, 1, 0)).toEqual(thrown(1));
  });
  it('pressed anywhere else it is today’s Snap to the last digit, as long as the surfer isn’t straight again with the stick at rest', () => {
    const after = [[-1, -8], [-0.6, -5], [-0.6, -5], [-1, -2], [-1, -12], [0.6, 0], [1, 3], [1, 30], [0, 30], [1, 30], [-1, 20]] as const;
    let same = 0;
    for (const up of [0, -1, 1]) for (const beach of [false, true]) for (const first of [-40, -25, -10.1, -3, 0, 3, 10.1, 25]) for (const stick of [-1, -0.35, 0, 0.35, 1]) for (const was of [0, 1]) for (const held of [0.4, 1]) {
      if (beach && Math.abs(first) < 10) continue;
      const today = new SnapMove(true), move = new LineSnap(true), told = { up, beach, bar: 0.2 };
      for (const m of [today, move]) { if (was) turned(m, up); now(m, 0, stick, first, told); }
      for (const [i, [over, lean]] of [[stick, first] as const, ...after].entries()) {
        const at = { ...told, beach: i > 0 ? Math.abs(over) >= 0.5 : beach };
        expect(now(move, held, over, lean, at), `${up}, ${beach}, ${first}, ${stick}, ${was}: ${over}, ${lean}`).toEqual(now(today, held, over, lean, at));
        for (const m of [today, move]) m.weigh(STEP, 0.4);
        expect([move.held, move.lean, move.place, move.carries(0.2)]).toEqual([today.held, today.lean, today.place, today.carries(0.2)]);
        same += 1;
      }
    }
    expect(same).toBeGreaterThan(3000);
  });

  /** A ride on level water at `speed`, m/s: the hands, and what is set on the surfer. Rows of the board, the lean, deg, the hips' place and the side thrown to. */
  const ride = (hands: (t: number) => Partial<RideInput>, { speed = 11, seconds = 2, options = {} as RideSessionOptions, bar = undefined as undefined | ((t: number) => number), holds = undefined as number | undefined } = {}) => {
    const water = new PlaneWater({ slopeX: 0, slopeZ: 0 }), session = new RideSession({ ...GAME, ...options }), rider = session.rider as unknown as { bank: { angle: number }; leg: { rest: number }; snapMove: SnapMove; snapWaits: boolean; turnForce: { comesUp: () => number; loose: number } };
    let t = 0;
    if (bar) Object.defineProperty(rider, 'balanceReserve', { get: () => bar(t) });
    if (holds !== undefined) rider.turnForce.comesUp = () => holds / DEG;
    session.place({ x: 0, z: 0, heading: 0, speed, phase: 'standing' }, water);
    return during(seconds).map((at) => {
      t = at;
      const waits = rider.snapWaits;
      session.step(STEP, water, { paddle: false, popUp: false, steer: 0, ...hands(t) });
      const { x, y, z } = session.board.position, q = session.board.orientation;
      return { t, waits, side: rider.snapMove.side, place: rider.snapMove.place, lean: rider.bank.angle * DEG, deep: -rider.leg.rest, row: [x, y, z, q.x, q.y, q.z, q.w, rider.bank.angle, rider.turnForce.loose] };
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
    expect(go((t) => ({ steer: ramp(t - 0.5) })).filter((x) => Math.abs(x.lean) > 12).some((x) => x.waits), 'on a turn').toBe(false);
  });
  it('from a stance less bent than Crouch, on a board as fast as today’s throw asks for, the press is the whole turn without the throw', () => {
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
    // Ridden from Mid at speed: with the full stick the ride of the stick alone, to the last digit; with a key further round than the key alone; and the slow board throws.
    const go = (most: number, snap: number, holds: number) => ride((t) => ({ steer: most * (ramp(t - 0.9, 0.15) - ramp(t - 1.7, 0.15)), snap: snap * (ramp(t - 0.9, 0.2) - ramp(t - 1.7, 0.2)) }), { speed: 9, seconds: 2.4, bar: () => 0.6, holds });
    const nose = (r: ReturnType<typeof ride>): number => { const [, , , x, y, z, w] = r.at(-1)!.row; return Math.atan2(2 * (x * z + w * y), 1 - 2 * (x * x + y * y)) * DEG; };
    expect(rows(go(1, 1, 55))).toEqual(rows(go(1, 0, 55)));
    expect(go(1, 1, 55).some((x) => x.side !== 0)).toBe(false);
    expect(nose(go(0.75, 1, 55))).toBeGreaterThan(nose(go(0.75, 0, 55)) + 2);
    expect(go(1, 1, 45).some((x) => x.side === 1)).toBe(true);
  });
  it('from every stance and at any speed the surfer is thrown but from a tall one on a fast board, and no deeper than they come up from at that speed', () => {
    const go = (speed: number, legs: Partial<RideInput>, holds?: number) => ride((t) => ({ steer: ramp(t - 0.9), snap: ramp(t - 0.9), ...legs }), { speed, bar: () => 0.6, holds });
    for (const speed of [4, 6, 11]) for (const legs of [{}, { crouch: 1 }, { compress: 1 }]) expect(go(speed, legs).some((x) => x.side === 1), `${speed}, ${JSON.stringify(legs)}`).toBe(speed < 11 || Object.keys(legs).length > 0);
    for (const holds of [15, 25]) expect(Math.abs(Math.max(...go(9, { compress: 1 }, holds).filter((x) => x.side === 1).map((x) => x.lean)) - holds), `${holds}`).toBeLessThan(3);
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
    expect(ride((t) => ({ steer: ramp(t - 0.3), snap: ramp(t - 1) }), { bar: () => 0.6 }).at(-1)!.waits).toBe(false);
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
