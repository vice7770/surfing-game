import { readFileSync } from 'node:fs';
import { type Quaternion, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { SurfZoneRunner } from '../wave/SurfZoneRunner';
import type { SurfZoneConfig } from '../wave/SurfZoneSimulation';
import { PlaneWater } from './PlaneWater';
import { RideSession } from './RideSession';
import { TurnForce, comesUpFrom, holdable, leanFor } from './turnForce';

const DEG = 180 / Math.PI;

describe('the turn follows the force', () => {
  it('leans further the harder the turn pulls, and further for a longer push inside', () => {
    for (const v of [6, 8, 10, 12]) for (const length of [0.55, 0.65, 0.84]) {
      let last = 0;
      for (let pull = 0.1; pull <= 1.4; pull += 0.1) {
        const lean = leanFor(pull, v, length);
        expect(lean).toBeGreaterThan(last);
        last = lean;
      }
    }
    // The feet press as far inside in every stance: that costs a short body more of its lean.
    expect(leanFor(1, 10, 0.55)).toBeGreaterThan(leanFor(1, 10, 0.84));
    expect(leanFor(0, 8, 0.6)).toBe(0);
  });

  it('holds less with the water up on the inside, more with it down, and a slow board holds little', () => {
    expect(holdable(8, 0.15)).toBeLessThan(holdable(8));
    expect(holdable(8, -0.15)).toBeGreaterThan(holdable(8));
    expect(holdable(4)).toBeLessThan(0.6);
  });

  it('asks for the same share of what can be held at every speed, in every stance', () => {
    const t = new TurnForce();
    for (const v of [7, 9, 11]) {
      const half = t.lean(0.5, v, 0.6)!;
      expect(t.pull / holdable(v)).toBeCloseTo(1.2 * 0.5 ** 1.2, 6);
      expect(t.lean(-0.5, v, 0.6)).toBeCloseTo(-half, 9);
      expect(t.lean(1, v, 0.6)!).toBeGreaterThan(half);
    }
    // The same turn standing and in Compress: within ten degrees.
    expect(Math.abs(t.lean(1, 9, 0.84)! - t.lean(1, 9, 0.55)!) * DEG).toBeLessThan(10);
    // The stick back: upright, and once nothing is asked any more it has no say; nor before the first turn.
    expect(t.lean(0, 9, 0.6, 0.3)).toBeCloseTo(0, 12);
    expect(t.lean(0, 9, 0.6, 0)).toBeUndefined();
    expect(t.most).toBeUndefined();
    expect(new TurnForce().lean(0.02, 9, 0.6, 0)).toBeUndefined();
  });

  it('asks for no deeper lean than a board of that speed brings up again', () => {
    const asked = (stick: number, speed: number): number => new TurnForce().lean(stick, speed, 0.6)!;
    for (const v of [4, 5, 6]) { expect(asked(0.75, v)).toBeLessThan(0.76 * comesUpFrom(v)); expect(asked(1, v)).toBeLessThan(comesUpFrom(v) + 1e-9); }
    // Nor a very fast one, whose feet stand at the edge of the sole already, unless all of the stick is out.
    expect(asked(0.75, 12) * DEG).toBeLessThan(35.1);
    expect(asked(1, 12)).toBeGreaterThan(asked(0.75, 12) + 0.2);
    for (let v = 9; v < 13; v += 0.1) expect(Math.abs(asked(0.75, v + 0.1) - asked(0.75, v)) * DEG).toBeLessThan(2);
    // A board that slows is asked for less.
    const slowing = new TurnForce();
    for (let k = 0; k < 30; k += 1) slowing.feel(0, 0, 0, 7 - k * 0.05, 1 / 60);
    expect(slowing.lean(1, 5.5, 0.6)!).toBeLessThan(asked(1, 5.5));
  });

  it('leaves the slowing of a board that only slips under the surfer out of its look ahead', () => {
    // The Wave Pool: 8 m/s, then the board brakes with 13 m/s2 for a fifth of a second, surfer and board together with 3 all the while.
    const after = (brakes: number, together: number, knows = true): { asked: number; speed: number } => {
      const t = new TurnForce(), h = 1 / 960; let speed = 8, pair = 8;
      for (let k = 0; k < 960; k += 1) t.feel(0, 0, 0, speed, h, knows ? pair : speed);
      for (let k = 0; k < 192; k += 1) { speed -= brakes * h; pair -= together * h; t.feel(0, 0, 0, speed, h, knows ? pair : speed); }
      return { asked: t.lean(0.75, speed, 0.6)! * DEG, speed };
    };
    const steady = (speed: number): number => new TurnForce().lean(0.75, speed, 0.6)! * DEG, slip = after(13, 3), blind = after(13, 3, false);
    expect(slip.asked).toBeCloseTo(steady(slip.speed), 6);
    expect(blind.asked).toBeLessThan(slip.asked - 10);
    // The two slowed together is a slowing: the lean comes down for it. And a slip as small as those on the Canyon changes nothing, to the last digit.
    expect(after(13, 12).asked).toBe(after(13, 12, false).asked);
    expect(after(5, 3).asked).toBe(after(5, 3, false).asked);
    expect(after(5, 5).asked).toBeLessThan(steady(7) - 5);
  });

  it('knows the deepest lean the surfer comes up from at the speed the board is about to have', () => {
    const steady = (speed: number): number => new TurnForce().comesUp(speed) * DEG;
    // A circle of 4.5 m: next to nothing on a slow board, 30 degrees at 5 m/s, the 50 of the Snap's throw from about 7.3 m/s on; and it is the limit the full stick has.
    expect(steady(0)).toBeCloseTo(steady(1), 9);
    for (const [speed, lean] of [[1, 1.3], [3, 11.5], [5, 29.5], [7, 48], [8, 55.4]]) expect(Math.abs(steady(speed) - lean), `${speed} m/s`).toBeLessThan(0.5);
    // Braked, it is the lean of the speed 0.5 s on; a board that only slips under the surfer is not slower, and a faster one is not faster yet.
    const after = (brakes: number, together: number): { lean: number; full: number; speed: number } => {
      const t = new TurnForce(), h = 1 / 240; let speed = 6, pair = 6;
      for (let k = 0; k < 48; k += 1) { speed -= brakes * h; pair -= together * h; t.feel(0, 0, 0, speed, h, pair); }
      t.lean(1, speed, 0.9);
      return { lean: t.comesUp(speed) * DEG, full: t.most! * DEG, speed };
    };
    const braked = after(3, 3), slip = after(9, 1), faster = after(-3, -3);
    expect(braked.lean).toBeLessThan(steady(braked.speed) - 4);
    expect(braked.lean).toBeGreaterThan(steady(braked.speed - 3 * 0.5) - 0.5);
    expect(slip.lean).toBeCloseTo(steady(slip.speed), 1);
    expect(faster.lean).toBeCloseTo(steady(faster.speed), 6);
    for (const x of [braked, slip, faster]) expect(x.full).toBeCloseTo(x.lean, 9);
  });
  it('forgets a slip as the speed it follows does', () => {
    const t = new TurnForce(), h = 1 / 960; let speed = 8;
    const go = (seconds: number, brakes: number, pair?: number): void => { for (let k = 0; k < Math.round(seconds / h); k += 1) { speed -= brakes * h; t.feel(0, 0, 0, speed, h, pair ?? speed); } };
    go(1, 0); go(0.2, 13, 8); go(1.2, 0);
    // A second later the board slows with the surfer on it, and that counts again.
    const plain = new TurnForce(); let v = speed; for (let k = 0; k < 960; k += 1) plain.feel(0, 0, 0, v, h);
    go(0.4, 4); for (let k = 0; k < 384; k += 1) { v -= 4 * h; plain.feel(0, 0, 0, v, h); }
    expect(t.lean(0.75, speed, 0.6)!).toBeCloseTo(plain.lean(0.75, v, 0.6)!, 2);
  });

  it('is told by the rider how fast surfer and board go together', () => {
    const water = new PlaneWater(), session = new RideSession({ rider: 'new', waterPicture: 'face', turnForce: 'on' }), { rider, board } = session, force = rider.turnForce!, feel = force.feel.bind(force);
    let apart = 0, off = 0;
    force.feel = (tilt, lean, rail, speed, h, pair) => {
      const body = rider.velocity.dot(new Vector3(0, 0, 1).applyQuaternion((rider as unknown as { heading: Quaternion }).heading));
      apart = Math.max(apart, Math.abs(body - speed));
      off = Math.max(off, Math.abs(pair! * (board.mass + rider.mass) - board.mass * speed - rider.mass * body));
      feel(tilt, lean, rail, speed, h, pair);
    };
    session.place({ x: 0, z: 0, heading: 0, speed: 7, phase: 'standing' }, water);
    for (let k = 0; k < 90; k += 1) session.step(1 / 60, water, { paddle: false, popUp: false, steer: k > 20 ? 1 : 0 });
    expect(apart).toBeGreaterThan(0.1);
    expect(off).toBeLessThan(1e-9);
  });

  it('ends its way into the lean softly on a fast board, and leaves a slow one its pace', () => {
    const at = (speed: number): TurnForce => { const t = new TurnForce(); t.lean(1, speed, 0.6); t.feel(0, 0, 0, speed, 1 / 60); return t; };
    expect(at(8).softly(2, 0.1)).toBe(2);
    expect(at(10).softly(2, 1)).toBe(2);
    expect(at(10).softly(2, 0.3)).toBeCloseTo(1, 9);
    expect(at(10).softly(2, 0)).toBeGreaterThan(0.1);
    expect(new TurnForce().softly(2, 0.1)).toBe(2);
  });

  it('never asks for less than today once the stick has gone over to the other side, until the surfer rides straight again', () => {
    const t = new TurnForce(), go = (stick: number, asked: number, seconds: number): void => { for (let k = 0; k < Math.round(seconds * 60); k += 1) { t.lean(stick, 5, 0.6, asked, stick * 0.7); t.feel(0, asked, 0, 5, 1 / 60); } };
    const low = new TurnForce().lean(1, 5, 0.6, 0, 0.7)!;
    // The low turn: its own ask, whatever today's is.
    expect(low).toBeLessThan(0.65);
    go(1, 0.4, 1); expect(t.back).toBe(false); expect(t.lean(1, 5, 0.6, 0.4, 0.7)!).toBeCloseTo(low, 6);
    // Over to the other side, and the next low turn out of it.
    go(-1, -0.4, 0.5); expect(t.back).toBe(true); expect(t.lean(-1, 5, 0.6, -0.4, -0.7)!).toBeCloseTo(-0.7, 9);
    expect(t.lean(-1, 5, 0.6, -0.4, -0.1)!).toBeCloseTo(-low, 6);
    go(1, 0.4, 0.5); expect(t.back).toBe(true); expect(t.lean(1, 5, 0.6, 0.4, 0.7)!).toBeCloseTo(0.7, 9);
    // Straight, and a new low turn is the rule's again.
    go(0, 0, 2); go(1, 0.4, 0.5); expect(t.back).toBe(false);
  });

  it('takes no tap to the wrong side for the low turn', () => {
    const t = new TurnForce(), go = (stick: number, lean: number, seconds: number): void => { for (let k = 0; k < Math.round(seconds * 60); k += 1) { t.lean(stick, 5, 0.6, lean, stick * 0.7); t.feel(0, lean, 0, 5, 1 / 60); } };
    // The surfer leans 17 degrees to the wrong side for a moment, and 6 for longer.
    go(-1, -0.3, 0.2); go(-0.2, -0.1, 0.6); go(0, 0, 0.1);
    go(1, 0.4, 1); expect(t.back).toBe(false); expect(t.lean(1, 5, 0.6, 0.4, 0.7)!).toBeLessThan(0.65);
    // The low turn has been: now the other side is the turn back.
    go(-0.1, -0.1, 0.1); expect(t.back).toBe(true);
  });

  it('keeps the bar red while the surfer still hangs over with the stick back', () => {
    const t = new TurnForce(), go = (stick: number, asked: number, lean: number, seconds: number): void => { for (let k = 0; k < Math.round(seconds * 60); k += 1) { t.lean(stick, 6, 0.6, asked); t.feel(0, lean, 0, 6, 1 / 60); } };
    go(1, 0.6, 0.65, 0.8); expect(t.bar(1)).toBeLessThan(0.3);
    go(0, 0, 0.65, 0.8); expect(t.bar(1)).toBeLessThan(0.3);
    go(0, 0, 0.05, 0.3); expect(t.bar(1)).toBeGreaterThan(0.8);
    go(0, 0, 0, 2.5); expect(t.bar(0.2)).toBeCloseTo(0.2, 2);
  });

  it('has a say in a turn and as the surfer comes up out of it, and none without the stick', () => {
    const t = new TurnForce(), go = (stick: number, asked: number, seconds: number): void => { for (let k = 0; k < Math.round(seconds * 60); k += 1) { t.lean(stick, 8, 0.6, asked); t.feel(0.1, 0.2, 0, 8, 1 / 60); } };
    go(0, 0, 3); expect(t.rides).toBe(false); expect(t.bar(0.5)).toBe(0.5);
    go(1, 0.5, 1); expect(t.rides).toBe(true);
    go(0, 0, 1); expect(t.rides).toBe(true);
    go(0, 0, 1); expect(t.rides).toBe(false);
    t.clear(); expect(t.rides).toBe(false); expect(t.most).toBeUndefined();
  });

  it('a stance let go in a turn is one push of the legs on a board they can drive, its end quicker than its beginning, and their own law on a faster one', () => {
    const h = 1 / 960;
    const gone = (speed: number, own = 0): { time: number; rest: number; most: number; late: number } => {
      const t = new TurnForce();
      t.feel(0, 0, 0, speed, h);
      t.hear(h, -0.3);
      t.hear(h, 0);
      let rest = -0.3, time = 0, most = 0, at = 0, rate = t.push(h, rest, 0, 1, 0, own);
      while (rate !== undefined && time < 2) { rest += rate * h; if (rate > most) { most = rate; at = time; } time += h; rate = t.push(h, rest, 0, 1, 0, own); }
      return { time, rest, most, late: at / time };
    };
    const slow = gone(7);
    expect(slow.time).toBeCloseTo(0.5, 2);
    expect(slow.rest).toBeCloseTo(0, 2);
    expect(slow.late).toBeGreaterThan(0.55);
    // From 10 m/s on none of it; half way between 9 and 10 half of each.
    expect(gone(10).time).toBe(0);
    expect(gone(11).time).toBe(0);
    expect(gone(9.5).rest).toBeCloseTo(-0.15, 2);
    expect(gone(9.5, 0.4).rest).toBeCloseTo(-0.05, 1);
    // Near the knees' limit the push waits.
    const waits = new TurnForce();
    waits.feel(0, 0, 0, 7, h);
    waits.hear(h, -0.3);
    waits.hear(h, 0);
    let far = -0.3;
    for (let k = 0; k < 960; k += 1) far += (waits.push(h, far, 0, 1, 0.9, 0) ?? 0) * h;
    expect(far).toBeLessThan(-0.28);
    const t = new TurnForce();
    t.feel(0, 0, 0, 7, h);
    t.hear(h, -0.3);
    t.hear(h, 0);
    // Without the stick, or with next to nothing to go, the legs keep their own law.
    expect(t.push(h, -0.3, 0, 0, 0, 0)).toBeUndefined();
    expect(t.push(h, -0.02, 0, 1, 0, 0)).toBeUndefined();
    // Pressed again on the way: the push is over.
    expect(t.push(h, -0.3, 0, 1, 0, 0)).toBeDefined();
    expect(t.push(h, -0.28, -0.3, 1, 0, 0)).toBeUndefined();
    // The stick thrown over to the other side on the way: over too, and what is left is no push of the new turn. A stance pressed and let go there is one again.
    expect(t.push(h, -0.3, 0, 1, 0, 0)).toBeDefined();
    expect(t.push(h, -0.29, 0, 0, 0, 0)).toBeDefined();
    expect(t.push(h, -0.28, 0, -1, 0, 0)).toBeUndefined();
    expect(t.push(h, -0.2, 0, -1, 0, 0)).toBeUndefined();
    expect(t.push(h, -0.25, -0.3, -1, 0, 0)).toBeUndefined();
    expect(t.push(h, -0.3, -0.3, -1, 0, 0)).toBeUndefined();
    expect(t.push(h, -0.3, 0, -1, 0, 0)).toBeDefined();
  });

  it('after a stance let go the lean comes back out as the legs go long, and is the force\'s own again with a stance pressed or the stick out anew', () => {
    const h = 1 / 960, today = 50 / DEG;
    // A turn in a stance `deep` m down, let go over `over` s, the legs `rate` m/s behind it: the lean asked by where the legs are.
    const ride = (deep: number, over: number, rate: number, to = 0) => {
      const t = new TurnForce(), at: number[][] = [];
      let rest = -deep;
      for (let k = 0; k * h < over + 1.2; k += 1) {
        const asked = to - (deep + to) * Math.max(0, 1 - (k * h) / over);
        t.feel(0, 40 / DEG, 0, 8, h);
        rest += Math.max(-rate * h, Math.min(rate * h, asked - rest));
        t.push(h, rest, asked, 1, 0, 0);
        at.push([rest, t.lean(1, 8, 0.6, today, today)! * DEG]);
      }
      return { t, at };
    };
    const still = new TurnForce();
    still.feel(0, 40 / DEG, 0, 8, h);
    // The riding stance from the start, or a stance held: the force's own lean.
    still.push(h, 0, 0, 1, 0, 0);
    const own = still.lean(1, 8, 0.6, today, today)! * DEG;
    expect(own).toBeGreaterThan(45);
    for (const [deep, over, rate] of [[0.3, 0.05, 1], [0.195, 0.05, 1], [0.3, 1, 0.5], [0.195, 0.4, 2]]) {
      const { t, at } = ride(deep, over, rate);
      expect(at[0][1]).toBeCloseTo(own, 0);
      expect(at[at.length - 1][1]).toBeCloseTo(35, 1);
      // Never deeper again on the way, and in no jump.
      for (let i = 1; i < at.length; i += 1) { expect(at[i][1]).toBeLessThanOrEqual(at[i - 1][1] + 1e-9); expect(at[i - 1][1] - at[i][1]).toBeLessThan(1); }
      t.push(h, 0, -0.195, 1, 0, 0);
      expect(t.lean(1, 8, 0.6, today, today)! * DEG).toBeCloseTo(own, 0);
    }
    // Up from the deepest stance to the crouch is no stance let go; and the stick back and out again begins anew.
    const { at } = ride(0.3, 0.05, 1, -0.195);
    expect(at[at.length - 1][1]).toBeCloseTo(own, 0);
    const { t } = ride(0.3, 0.05, 1);
    t.push(h, 0, 0, 0, 0, 0);
    t.push(h, 0, 0, 1, 0, 0);
    expect(t.lean(1, 8, 0.6, today, today)! * DEG).toBeCloseTo(own, 0);
  });

  it('a stance let go together with the stick is no push when the stick goes out again, to either side', () => {
    const h = 1 / 960;
    for (const depth of [0.195, 0.3]) for (const side of [-1, 1]) for (const over of [0.02, 0.1, 0.2, 0.4]) for (const off of [0, 0.05, 0.15]) {
      const t = new TurnForce();
      let rest = -depth, pushed = 0;
      t.feel(0, (-side * 30) / DEG, 0, 7.5, h);
      for (let k = 0; k * h < 1.2; k += 1) {
        // The turn in the stance for 0.2 s, then both let go (the trigger in `off` s), and the stick to the other side `over` s later. The legs are held folded for the player while it is in the middle, and that ends in one step.
        const gone = k * h - 0.2, out = gone < 0 ? -side : gone < over ? 0 : side, held = -depth * Math.max(0, Math.min(1, 1 - gone / Math.max(off, h))), asked = gone < over ? -depth : held;
        t.hear(h, held, out);
        const pace = t.push(h, rest, asked, out, 0, 0);
        if (pace !== undefined) pushed += 1;
        rest += (pace ?? Math.max(-1, Math.min(1, (asked - rest) / 0.2))) * h;
      }
      expect(pushed).toBe(0);
      // Over on the new side, pressed again and let go with the stick out: the player's own push.
      t.feel(0, (side * 20) / DEG, 0, 7.5, h);
      for (let k = 0; k < 300; k += 1) { t.hear(h, -depth, side); t.push(h, -depth, -depth, side, 0, 0); }
      t.hear(h, 0, side);
      expect(t.push(h, -depth, 0, side, 0, 0)).toBeDefined();
    }
  });

  it('a trigger eased off slowly is no push: the legs follow it by their own law', () => {
    const h = 1 / 960;
    // The trigger evenly off over so many seconds, the legs 0.03 m behind what is asked and more: how many steps are pushed.
    const pushed = (over: number, depth = 0.3): number => {
      const t = new TurnForce();
      t.feel(0, 0, 0, 7, h);
      t.hear(h, -depth);
      let rest = -depth, steps = 0;
      for (let k = 0; k * h < over + 1; k += 1) {
        const asked = -depth * Math.max(0, 1 - (k * h) / over);
        t.hear(h, asked);
        const pace = t.push(h, rest, asked, 1, 0, 0);
        if (pace !== undefined) steps += 1;
        rest += (pace ?? (asked - rest) / 0.2) * h;
      }
      return steps;
    };
    expect(pushed(0.05)).toBeGreaterThan(400);
    expect(pushed(0.1)).toBeGreaterThan(400);
    expect(pushed(0.1, 0.195)).toBeGreaterThan(300);
    for (const over of [0.4, 0.6, 1, 1.5]) for (const depth of [0.3, 0.195]) expect(pushed(over, depth)).toBe(0);
  });

  it('takes the weight back in the push, and home after it', () => {
    const h = 1 / 60, t = new TurnForce();
    t.weigh(h, true);
    expect([t.place, t.pace]).toEqual([0, 0]);
    t.feel(0, 0, 0, 7, h);
    t.hear(h, -0.3);
    t.hear(h, 0);
    let rest = -0.3, back = 0;
    for (let k = 0; k < 36; k += 1) { rest += (t.push(h, rest, 0, 1, 0, 0) ?? 0) * h; t.weigh(h, true); back = Math.min(back, t.place); }
    expect(back).toBeLessThan(-0.05);
    for (let k = 0; k < 90; k += 1) { t.push(h, rest, 0, 1, 0, 0); t.weigh(h, true); }
    expect([t.place, t.pace]).toEqual([0, 0]);
    // With the stick back it comes home too; on a fast board it never goes.
    const still = new TurnForce();
    still.feel(0, 0, 0, 11, h);
    still.hear(h, -0.3);
    still.hear(h, 0);
    for (let k = 0; k < 30; k += 1) { still.push(h, -0.3, 0, 1, 0, 0); still.weigh(h, true); }
    expect(Math.abs(still.place)).toBe(0);
  });

  it('with `turnHold=free` leaves the plan its own pace in the turn back, with the full stick alone', () => {
    const ride = { rider: 'new', waterPicture: 'face', turnForce: 'on' } as const;
    expect(new RideSession(ride).rider.turnForce!.free).toBe(false);
    expect(new RideSession({ ...ride, turnHold: 'free' }).rider.turnForce!.free).toBe(true);
    expect(new RideSession({ rider: 'new', waterPicture: 'face', turnHold: 'free' }).rider.turnForce).toBeUndefined();
    const go = (t: TurnForce, stick: number, asked: number, seconds: number): void => { for (let k = 0; k < Math.round(seconds * 60); k += 1) { t.lean(stick, 5, 0.6, asked, stick * 0.1); t.feel(0, asked, 0, 5, 1 / 60); } };
    const free = new TurnForce(), own = new TurnForce();
    free.free = true;
    for (const t of [free, own]) go(t, 1, 0.4, 1);
    expect(free.loose).toBe(0);
    for (const t of [free, own]) go(t, -1, -0.4, 0.5);
    expect([free.back, free.loose, own.loose]).toEqual([true, 1, 0]);
    // The lean asked is the same.
    expect(free.lean(-1, 5, 0.6, -0.4, -0.1)).toBe(own.lean(-1, 5, 0.6, -0.4, -0.1));
    for (const [stick, loose] of [[-0.75, 0], [-0.5, 0], [0, 0], [-0.875, 0.5], [-1, 1]]) { free.lean(stick, 5, 0.6, -0.4, -0.1); expect(free.loose, String(stick)).toBeCloseTo(loose, 9); }
    // Straight, and a new low turn: slowed as ever. A new ride keeps the word.
    go(free, 0, 0, 2); go(free, 1, 0.4, 0.5);
    expect([free.back, free.loose]).toEqual([false, 0]);
    free.clear();
    expect(free.free).toBe(true);
  });

  it('with `turnHold=free` leaves the Snap as it is, to the end of its turn', () => {
    const go = (t: TurnForce, stick: number, lean: number, seconds: number, snaps = false): void => { for (let k = 0; k < Math.round(seconds * 60); k += 1) { t.snaps = snaps; t.lean(stick, 5, 0.6, lean, stick * 0.1); t.feel(0, lean, 0, 5, 1 / 60); } };
    const t = new TurnForce(); t.free = true;
    // Pressed in the low turn and thrown over: a Snap, also once the button is let go with the stick still out.
    go(t, 1, 0.5, 1); go(t, 1, 0.5, 0.2, true); go(t, -1, -0.5, 0.2, true); expect([t.back, t.loose]).toEqual([true, 0]);
    go(t, -1, -0.5, 0.6); expect([t.back, t.loose]).toEqual([true, 0]);
    // The stick back in the middle and out again without the button: a plain turn back.
    go(t, 0, -0.4, 0.05); go(t, -1, -0.5, 0.1); expect([t.back, t.loose]).toEqual([true, 1]);
    // The button in the middle of it: from there on a Snap. The stick thrown over again without it: none.
    go(t, -1, -0.5, 1 / 60, true); expect(t.loose).toBe(0);
    go(t, -1, -0.5, 0.3); expect(t.loose).toBe(0);
    go(t, 1, 0.5, 0.1); go(t, -1, -0.5, 0.1); expect(t.loose).toBe(1);
    // Let go before the throw it is no Snap.
    go(t, 1, 0.5, 0.2, true); go(t, 1, 0.5, 0.2); go(t, -1, -0.5, 0.1); expect(t.loose).toBe(1);
    // Today's own Snap, which the rider rides without asking for a lean here.
    t.snaps = true; t.turns(-1, -0.5); expect(t.loose).toBe(0);
  });

  it('is told of the Snap by the rider, of both kinds', () => {
    for (const snapMove of [undefined, 'light' as const]) {
      const water = new PlaneWater(), session = new RideSession({ rider: 'new', waterPicture: 'face', turnForce: 'on', turnHold: 'free', ...(snapMove ? { snapMove } : {}) }), force = session.rider.turnForce!;
      session.place({ x: 0, z: 0, heading: 0, speed: 7, phase: 'standing' }, water);
      const go = (steer: number, snap: number, seconds: number): void => { for (let k = 0; k < Math.round(seconds * 60); k += 1) session.step(1 / 60, water, { paddle: false, popUp: false, steer, snap }); };
      go(1, 0, 0.9); go(-1, 0, 0.1); expect([force.back, force.snaps, force.loose], String(snapMove)).toEqual([true, false, 1]);
      go(-1, 1, 0.1); expect([force.back, force.snaps, force.loose], String(snapMove)).toEqual([true, true, 0]);
      go(-1, 0, 0.1); expect([force.back, force.snaps, force.loose], String(snapMove)).toEqual([true, false, 0]);
    }
  });

  describe('the long turn back (`turnBack=long`)', () => {
    const h = 1 / 60;
    /** A turn one way for a second, then the stick at `stick` for a second with the body over there `over` s later: for how long the legs fold by themselves, s, and how often that begins. */
    const ride = (t: TurnForce, { stick = -1, over = 0.4, snaps = false } = {}): { folds: number; begins: number; last: number } => {
      let folds = 0, begins = 0, last = 0;
      for (let k = 0; k < 120; k += 1) {
        const turned = k >= 60, to = turned ? stick : 1, since = (k - 60) * h;
        t.snaps = snaps && turned;
        t.feel(0, turned && since > over ? 0.5 * Math.sign(stick) : 0.5, 0, 7, h);
        t.lean(to, 7, 0.6, 0.5 * Math.sign(to), 0);
        t.fold(h, to);
        if (t.folded > 0) { folds += h; last = since; }
        if (t.foldBegins) begins += 1;
      }
      return { folds, begins, last };
    };
    const long = (): TurnForce => { const t = new TurnForce(); t.long = true; return t; };
    it('folds the legs by themselves for half a second as the stick goes over, once in the turn', () => {
      const gone = ride(long());
      expect(gone.folds).toBeCloseTo(0.5, 1);
      expect(gone.begins).toBe(1);
      expect(gone.last).toBeLessThan(0.52);
      expect(ride(new TurnForce())).toEqual({ folds: 0, begins: 0, last: 0 });
    });
    it('leaves the low turn, a gentle stick and the Snap as they are', () => {
      for (const hand of [{ stick: 1 }, { stick: -0.5 }, { stick: -0.06 }, { snaps: true }]) expect(ride(long(), hand).folds, JSON.stringify(hand)).toBe(0);
      expect(ride(long(), { stick: -0.65 }).folds).toBeCloseTo(0.5, 1);
    });
    it('not for a stick let go and pressed again on the same side, nor for the turn after the turn back; for the next turn back again', () => {
      const t = long();
      const go = (stick: number, lean: number, time: number): number => { let n = 0; for (let k = 0; k < time / h; k += 1) { t.feel(0, lean, 0, 7, h); t.lean(stick, 7, 0.6, lean, 0); t.fold(h, stick); n += t.folded * h; } return n; };
      expect(go(1, 0.5, 1)).toBe(0);
      expect(go(-1, 0.5, 0.2) + go(-1, -0.5, 0.8)).toBeCloseTo(0.5, 1);
      expect(go(0, -0.5, 0.1) + go(-1, -0.5, 0.5)).toBe(0);
      expect(go(1, -0.5, 0.3) + go(1, 0.5, 0.7)).toBe(0);
      expect(go(-1, 0.5, 0.2) + go(-1, -0.5, 0.8)).toBeCloseTo(0.5, 1);
    });
    it('lets go of the fold as of a stance let go by hand: one push of the legs', () => {
      const t = long();
      let pushed = 0;
      for (let k = 0; k < 120; k += 1) {
        const to = k < 60 ? 1 : -1;
        t.feel(0, k < 80 ? 0.5 : -0.5, 0, 7, h);
        t.lean(to, 7, 0.6, 0.5 * to, 0);
        t.fold(h, to);
        t.hear(h, -0.375 * t.folded, to);
        if (t.push(h, t.folded > 0 || k > 92 ? -0.3 : 0, t.folded > 0 ? -0.3 : 0, to, 0, 0) !== undefined) pushed += 1;
      }
      expect(pushed).toBeGreaterThan(10);
    });
    it('keeps its word for the next ride, and nothing of the last one', () => {
      const t = long();
      ride(t);
      t.clear();
      expect([t.long, t.folded, t.foldBegins]).toEqual([true, 0, false]);
    });
  });

  it("reaches the game's own surfer through the runner, and the stability report's", () => {
    const sea: SurfZoneConfig = {
      spot: 'canyon', seed: 3, significantHeight: 1.4, peakPeriod: 9, directionDegrees: 20, spreading: 24, tide: 0,
      componentCount: 12, alongShore: 40, dx: 1, fineSpacing: 1, coarseSpacing: 4, spinUpPeriods: 1, rider: 'new', waterPicture: 'face', turnForce: 'on',
    };
    const free = (config: SurfZoneConfig): boolean => new SurfZoneRunner(config, { rider: true }, 'warm').session!.rider.turnForce!.free;
    expect(free({ ...sea, turnHold: 'free' })).toBe(true);
    expect(free(sea)).toBe(false);
    const long = (config: SurfZoneConfig): boolean => new SurfZoneRunner(config, { rider: true }, 'warm').session!.rider.turnForce!.long;
    expect([long({ ...sea, turnBack: 'long' }), long(sea)]).toEqual([true, false]);
    // The report's rides on the Canyon hand their surfers the switches in RIDER_KEYS; one left out of it would ride without a word.
    const script = readFileSync(new URL('../../scripts/stability-ride.ts', import.meta.url), 'utf8'), keys = script.slice(script.indexOf('const RIDER_KEYS = ['));
    for (const key of ['turnForce', 'turnHold', 'turnBack']) expect(keys.slice(0, keys.indexOf('] as const')), key).toContain(`'${key}'`);
  });

  it('the bar in a turn is red a fifth before the lean a board of that speed can still bring up', () => {
    const at = (lean: number, speed: number): number => { const t = new TurnForce(); t.lean(0.2, speed, 0.6); for (let k = 0; k < 120; k += 1) t.feel(0, lean / DEG, 0, speed, 1 / 60); return t.bar(1); };
    expect(at(38.4, 7)).toBeCloseTo(0.3, 1);
    expect(at(49, 7)).toBeCloseTo(0, 2);
    expect(at(30, 10)).toBeGreaterThan(0.5);
    expect(at(45, 3)).toBeCloseTo(0, 2);
    // Without a turn it is today's reserve.
    expect(new TurnForce().bar(0.5)).toBe(0.5);
  });

  it('the bar in a turn never looks better than the balance’s own number', () => {
    for (const today of [0, 0.1, 0.25, 0.6, 1]) for (const lean of [0, 0.2, 0.5, 0.8]) {
      const t = new TurnForce();
      for (let k = 0; k < 240; k += 1) { t.lean(k < 90 ? 0.6 : 0, 8, 0.6, k < 90 ? lean : 0); t.feel(0, k < 120 ? lean : 0, 0, 8, 1 / 60); expect(t.bar(today), `${today}, ${lean}, ${k}`).toBeLessThanOrEqual(today); }
    }
  });

  it('the bar falls with the stick, and is red once the full stick has been out for a tenth of a second', () => {
    const at = (stick: number, seconds: number): number => { const t = new TurnForce(); t.lean(0.1, 8, 0.6); for (let k = 0; k < 60; k += 1) t.feel(0, 0, 0, 8, 1 / 60); t.lean(stick, 8, 0.6); for (let k = 0; k < Math.round(seconds * 60); k += 1) t.feel(0, 0, 0, 8, 1 / 60); return t.bar(1); };
    expect(at(0.5, 0.5)).toBeGreaterThan(0.55);
    expect(at(0.75, 0.5)).toBeGreaterThan(0.35);
    expect(at(1, 0.5)).toBeLessThan(0.3);
    expect(at(1, 0.06)).toBeGreaterThan(0.3);
  });
});
