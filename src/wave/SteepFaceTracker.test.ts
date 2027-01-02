import { afterEach, describe, expect, it } from 'vitest';
import { SteepFaceTracker, holdLine, type SteepSea } from './SteepFaceTracker';
import { STEEP_HEAD, STEEP_LANES, STEEP_LANE_STRIDE, STEEP_SLOT_FLOATS, SteepStack, emptyLane, lanesFor, setSteepLanes, smooth, steepPlace } from './steepMap';

/**
 * A wave made by hand: it runs in at 6 m/s with its crest at an angle to the shore, its own face `face` m long, its white running
 * toward −x at 6.5 m/s. `climb`: the floor's climb under it; `height`, `depth`: the wave's and the still water's, m;
 * `small`: the height of a small wave that stands on its foot, m.
 */
function wave({ height = 1.6, climb = 1 / 20, depth = 1.5, from = 60, small = 0, face = 8 } = {}) {
  const sea = { time: 0, front: from, whites: true, runs: true, height, patch: 0 };
  const crest = (x: number) => -140 + 6 * sea.time - 0.5 * (x - 60);
  const eta = (x: number, z: number) => {
    const u = z - crest(x);
    return (u < 0 ? sea.height * (1 - smooth(-u / 14)) : sea.height * (1 - smooth((u / face) ** 0.9))) + small * smooth(1 - Math.abs(u - 8) / 2.5);
  };
  const source: SteepSea = {
    nodeZ: -300,
    column: (x, z, into) => { for (let k = 0; k < into.length; k += 1) into[k] = eta(x, z + k); },
    stillDepthAt: (x, z) => Math.max(0.2, depth - climb * (z - crest(x))),
    whites: (visit) => { if (sea.patch) visit(sea.patch, crest(sea.patch) + 1); if (sea.whites) for (let x = from + 5.5; x >= sea.front; x -= 1) visit(x, crest(x) + 1); },
  };
  const tracker = new SteepFaceTracker(-1, { from: 40, reef: 67, to: -70 });
  const run = (seconds: number, each?: () => void) => {
    for (let n = 0; n < Math.round(seconds * 60); n += 1) {
      sea.time += 1 / 60;
      if (sea.runs) sea.front -= 6.5 / 60;
      tracker.update(source, sea.time, 1 / 60);
      each?.();
    }
  };
  return { sea, tracker, run };
}

/** The most of the new shape in any lane. */
const share = (tracker: SteepFaceTracker) => { let most = 0; for (let n = 0; n < STEEP_LANES; n += 1) most = Math.max(most, tracker.lanes[STEEP_HEAD + n * STEEP_LANE_STRIDE + 6]); return most; };

describe('the steep face follows the white', () => {
  it.each([[1.6, 75], [2, 80]])('stands up beside the white in about three seconds, a face of %d m to %d degrees, and stays with it', (height, degrees) => {
    const { sea, tracker, run } = wave({ height });
    run(1);
    expect(share(tracker)).toBeLessThan(0.3);
    run(5);
    const { map } = tracker;
    const lane = emptyLane();
    const [reading] = tracker.read();
    expect(Math.abs(reading.front - sea.front)).toBeLessThan(1);
    expect(map.laneAt(0, reading.front - 1, lane)).toBe(true);
    expect(lane.g).toBeGreaterThan(0.95);
    expect(lane.top - lane.low).toBeCloseTo(height, 1);
    let steepest = 0;
    const a = { z: 0, q: 0, w: 0 }, b = { z: 0, q: 0, w: 0 };
    for (let u = 0.05; u < lane.L; u += 0.05) {
      steepPlace(lane, u - 0.05, a);
      steepPlace(lane, u, b);
      steepest = Math.max(steepest, Math.atan2((a.q - b.q) * (lane.top - lane.low), b.z - a.z) * (180 / Math.PI));
    }
    expect(Math.abs(steepest - degrees)).toBeLessThan(3);
    // 20.5 m ahead of the white, and in the outer lanes, the sea is its own.
    expect(map.laneAt(0, reading.front - 21, lane)).toBe(true);
    expect(lane.g).toBeLessThan(0.02);
    for (const n of [0, 1, STEEP_LANES - 2, STEEP_LANES - 1]) expect(tracker.lanes[STEEP_HEAD + n * STEEP_LANE_STRIDE + 6]).toBe(0);
  });

  it('keeps the sea\'s own face on a gentle floor, on a low wave and on a wave too weak for its water', () => {
    for (const [what, options] of [['gentle floor', { climb: 1 / 180 }], ['low wave', { height: 0.55, depth: 0.6 }], ['deep water', { depth: 2.8 }]] as const) {
      const { tracker, run } = wave(options);
      let most = 0;
      run(6, () => { most = Math.max(most, share(tracker)); });
      expect(tracker.read().length, what).toBe(1);
      expect(most, what).toBe(0);
    }
  });

  it('leaves the sea its own at both ends of what is drawn, however quickly the white runs', () => {
    const { sea, tracker, run } = wave({ height: 2 });
    const lane = emptyLane();
    let most = 0;
    run(7, () => {
      sea.front -= 3 / 60;
      const { map } = tracker;
      if (map.count(0) > 0) for (const x of [map.from(0), map.to(0)]) { expect(map.laneAt(0, x, lane)).toBe(true); most = Math.max(most, lane.g); }
    });
    expect(share(tracker)).toBeGreaterThan(0.9);
    expect(most).toBe(0);
    const shares = Array.from({ length: STEEP_LANES }, (_, n) => tracker.lanes[STEEP_HEAD + n * STEEP_LANE_STRIDE + 6]);
    for (let n = 1; n < STEEP_LANES; n += 1) expect(Math.abs(shares[n] - shares[n - 1])).toBeLessThan(0.301);
  });

  it('moves no part of the face by a jump, coming in and going out', () => {
    const { sea, tracker, run } = wave();
    const lane = emptyLane(), out = { z: 0, q: 0, w: 0 };
    let last = Number.NaN, quickest = 0;
    const watch = () => {
      // The foot of the face on one line across shore: it may run in no faster than the wave itself and the change of its shape.
      if (!(tracker.map.count(0) > 0) || !tracker.map.laneAt(0, 20, lane)) { last = Number.NaN; return; }
      const z = steepPlace(lane, lane.L, out).z;
      if (Number.isFinite(last)) quickest = Math.max(quickest, Math.abs(z - last - 6 / 60));
      last = z;
    };
    run(7, watch);
    sea.whites = false;
    run(3, watch);
    expect(quickest).toBeLessThan(0.12);
    expect(tracker.read()).toEqual([]);
    expect(tracker.live).toBe(false);
    expect(tracker.lanes.every((v) => v === 0)).toBe(true);
  });

  it('leaves a wave its own face once its white has run and then stands still', () => {
    const { sea, tracker, run } = wave();
    run(6);
    expect(share(tracker)).toBeGreaterThan(0.95);
    sea.runs = false;
    run(4);
    expect(tracker.read().length).toBe(1);
    let most = 0;
    run(4, () => { most = Math.max(most, share(tracker)); });
    expect(most).toBe(0);
  });

  it('begins again where the white itself starts, when a patch far back was white first', () => {
    const { sea, tracker, run } = wave();
    sea.whites = sea.runs = false;
    sea.patch = 120;
    run(2.5);
    expect(tracker.read()[0].front).toBeGreaterThan(110);
    expect(share(tracker)).toBe(0);
    // The white at 60: the wall is whole beside it as soon as on a wave that broke there first (three to four seconds), and does not trail.
    sea.whites = sea.runs = true;
    run(0.1);
    expect(tracker.read()).toHaveLength(1);
    expect(Math.abs(tracker.read()[0].front - sea.front)).toBeLessThan(2);
    run(5);
    const [reading] = tracker.read(), lane = emptyLane();
    expect(Math.abs(reading.front - sea.front)).toBeLessThan(1.5);
    expect(tracker.map.laneAt(0, reading.front - 1, lane)).toBe(true);
    expect(lane.g).toBeGreaterThan(0.95);
  });

  it('once whole it stays on a wave that gets lower, down to 0.5 of its depth; under 0.4 it goes out over 1.5 s or more and does not come back', () => {
    const { sea, tracker, run } = wave({ height: 2, depth: 2 });
    run(6);
    expect(share(tracker)).toBeGreaterThan(0.95);
    const to = (height: number, seconds: number, each?: () => void) => { const step = (height - sea.height) / (seconds * 60); run(seconds, () => { sea.height += step; each?.(); }); };
    // The least depth at the white is 1.8 m: 1.05 m is 0.58 of it, under the 0.65 at which a wave stands up.
    to(1.05, 1.5);
    run(1.5);
    const lane = emptyLane(), [reading] = tracker.read();
    expect(tracker.map.laneAt(0, reading.front, lane)).toBe(true);
    expect(lane.g).toBeGreaterThan(0.95);
    expect(lane.top - lane.low).toBeCloseTo(1.05, 1);
    const shares: number[] = [];
    to(0.68, 0.3, () => shares.push(share(tracker)));
    run(3, () => shares.push(share(tracker)));
    const high = shares.findIndex((g) => g < 0.9), out = shares.findIndex((g) => g < 0.05);
    expect(high).toBeGreaterThan(0);
    expect((out - high) / 60).toBeGreaterThan(0.9);
    for (let n = 1; n < shares.length; n += 1) expect(shares[n - 1] - shares[n]).toBeLessThan(0.02);
    to(2, 0.5);
    let most = 0;
    run(2, () => { most = Math.max(most, share(tracker)); });
    expect(most).toBeLessThan(0.01);
  });

  it('runs its face down over a small wave at its foot, and does not end it there', () => {
    const { tracker, run } = wave({ height: 2, small: 0.4 });
    run(6);
    const lane = emptyLane();
    expect(tracker.map.laneAt(0, tracker.read()[0].front - 1, lane)).toBe(true);
    // The water 0.25 m up on the small wave's near side is no foot: the face goes down to the level behind it.
    expect(lane.low).toBeLessThan(0.1);
    expect(lane.top - lane.low).toBeGreaterThan(1.85);
    expect(lane.m).toBeLessThan(5);
  });

  it('keeps how its lanes stood a fifth of a second ago where the water is reckoned from the half height, and nothing of it else', () => {
    for (const halfPace of [true, false]) {
      const { tracker, run } = wave(), seen: Float32Array[] = [];
      tracker.halfPace = halfPace;
      run(5, () => { seen.unshift(tracker.lanes.slice()); });
      if (!halfPace) { expect(tracker.past).toBe(0); continue; }
      expect(tracker.past).toBeCloseTo(0.2, 5);
      expect(Array.from(tracker.earlier)).toEqual(Array.from(seen[12]));
      tracker.reset();
      expect(tracker.past).toBe(0);
    }
  });

  it('leaves a wave the white on its own crest, though an older one, done at the reef\'s end, has its crest\'s line carried on to it', () => {
    // The old wave is at its end by 5 s and its white too near the shore to count by 6.5 s: it goes on by white of the other's that lies behind that one's lanes.
    const sea = { time: 0 }, young = () => Math.max(-30, 50 - 6.5 * (sea.time - 1.8)), old = () => Math.max(-53, -30 - 6.5 * sea.time);
    const crests = [(x: number) => -95 + 6 * (sea.time - 9) - 0.5 * (x - 3), (x: number) => -33 + 6 * (sea.time - 9) - 1.2 * (x + 53)];
    const near = (x: number, z: number) => (x > -24 || Math.abs(z - crests[0](x)) < Math.abs(z - crests[1](x)) ? crests[0] : crests[1]);
    const source: SteepSea = {
      nodeZ: -300,
      column: (x, z, into) => { for (let k = 0; k < into.length; k += 1) { const u = z + k - near(x, z + k)(x); into[k] = 1.6 * (1 - smooth(u < 0 ? -u / 14 : (u / 8) ** 0.9)); } },
      stillDepthAt: (x, z) => Math.max(0.2, 1.5 - (z - near(x, z)(x)) / 20),
      whites: (visit) => {
        for (let x = -24.5; x >= old(); x -= 1) visit(x, crests[1](x) + 1);
        if (sea.time > 1.8) for (let x = 55.5; x >= young(); x -= 1) visit(x, crests[0](x) + 1);
      },
    };
    const tracker = new SteepFaceTracker(-1, { from: -45, reef: 67, to: -70 }), lane = emptyLane();
    let least = 1, most = 0;
    while (sea.time < 13) {
      sea.time += 1 / 60;
      tracker.update(source, sea.time, 1 / 60);
      const wave = tracker.read().find(({ born }) => born > 1);
      if (sea.time < 6 || !wave) continue;
      expect(Math.abs(wave.front - young())).toBeLessThan(1.5);
      expect(tracker.map.laneAt(wave.slot, wave.front, lane)).toBe(true);
      least = Math.min(least, lane.g);
      most = Math.max(most, lane.g);
    }
    expect(most).toBeGreaterThan(0.95);
    expect(least).toBeGreaterThan(0.9);
  });

  /** Two waves: the second begins 2 s after the first and 25 m behind it, and draws near by 4 m/s until its crest is `apart` m behind. Their white lies `lies` m ahead of their crests. */
  const two = (apart: number, lies: number) => {
    const sea = { time: 0 }, end = (since: number) => Math.max(-65, 60 - 6.5 * (sea.time - since));
    const ahead = (x: number) => -175 + 5 * sea.time - 0.5 * (x - 60), behind = (x: number) => ahead(x) - Math.max(apart, 25 - 4 * (sea.time - 2));
    const bump = (u: number) => 1.6 * smooth(1 - Math.abs(u) / 5);
    const source: SteepSea = {
      nodeZ: -300,
      column: (x, z, into) => { for (let k = 0; k < into.length; k += 1) into[k] = Math.max(bump(z + k - ahead(x)), bump(z + k - behind(x))); },
      stillDepthAt: () => 1.5,
      whites: (visit) => {
        for (let x = 60.5; x >= end(0); x -= 1) {
          const second = sea.time > 2 && x >= end(2);
          if (second) visit(x, behind(x) + lies);
          // White less than 8 m ahead of other white in the same column is one stretch with it.
          if (!second || ahead(x) - behind(x) >= 8) visit(x, ahead(x) + lies);
        }
      },
    };
    const tracker = new SteepFaceTracker(-1, { from: 40, reef: 67, to: -70 });
    return { tracker, end, run: (until: number, each?: () => void) => { while (sea.time < until) { sea.time += 1 / 60; tracker.update(source, sea.time, 1 / 60); each?.(); } } };
  };

  it('gives white to the nearest of two crests 10 m apart, though the older wave\'s is within reach of it too', () => {
    const { tracker, end, run } = two(10, 2);
    run(7);
    run(14, () => {
      expect(tracker.read()).toHaveLength(2);
      tracker.read().forEach(({ front }, n) => expect(Math.abs(front - end(2 * n))).toBeLessThan(1.5));
    });
  });

  it('gives white on one crest that two waves follow, 2 m apart, to the older: the younger is left what lies behind the older one\'s lanes', () => {
    const { tracker, end, run } = two(2, 0.5);
    run(7);
    expect(tracker.read()).toHaveLength(2);
    expect(Math.abs(tracker.read()[1].front - end(2))).toBeLessThan(1.5);
    run(14);
    const [older, younger] = tracker.read();
    expect(Math.abs(older.front - end(0))).toBeLessThan(1.5);
    expect(younger.front - end(2)).toBeGreaterThan(6);
  });

  /** Two waves that come onto one crest: the second runs up behind the first until, from 5.5 s, it is 2 m behind. Each with its height, m, and the stretch of its white along x, by the time. */
  const onto = (first: { height: (t: number) => number; white: (t: number) => [number, number] | undefined }, second: typeof first) => {
    const sea = { time: 0 }, behind = (x: number) => -170 + 6 * sea.time - 0.5 * (x - 60), ahead = (x: number) => behind(x) + Math.max(2, 24 - 4 * sea.time);
    const bump = (u: number) => 1 - smooth(u < 0 ? -u / 14 : (u / 8) ** 0.9);
    const source: SteepSea = {
      nodeZ: -300,
      column: (x, z, into) => { for (let k = 0; k < into.length; k += 1) into[k] = Math.max(first.height(sea.time) * bump(z + k - ahead(x)), second.height(sea.time) * bump(z + k - behind(x))); },
      stillDepthAt: (x, z) => Math.max(0.2, 1.5 - (z - behind(x)) / 20),
      whites: (visit) => { for (const [wave, crest] of [[first, ahead], [second, behind]] as const) { const white = wave.white(sea.time); if (white) for (let x = 60.5; x >= white[0]; x -= 1) if (x <= white[1]) visit(x, crest(x) + 1); } },
    };
    const tracker = new SteepFaceTracker(-1, { from: 40, reef: 67, to: -70 }), lane = emptyLane();
    const beside = (n: number) => { const wave = tracker.read()[n]; return wave && wave.slot >= 0 && tracker.map.laneAt(wave.slot, wave.front, lane) ? lane.g : 0; };
    return { tracker, beside, run: (until: number, each?: () => void) => { while (sea.time < until) { sea.time += 1 / 60; tracker.update(source, sea.time, 1 / 60); each?.(); } } };
  };
  /** From `start` s on white from x 60 on, its end running along at 6.5 m/s as far as `to`. */
  const runs = (start: number, to = -65) => (t: number): [number, number] | undefined => (t > start ? [Math.max(to, 60 - 6.5 * (t - start)), 61] : undefined);

  it('gives the white to the wave whose wall stands on that crest, and not to an older one left at the reef\'s edge that never stood', () => {
    // The older one is white at the reef's edge alone, as every wave that passes there is: so it is never gone. Its lanes reach 36 m along the crest.
    const { tracker, beside, run } = onto({ height: () => 0.3, white: () => [57, 61] }, { height: () => 1.6, white: (t) => (t > 1 ? [66.5 - 6.5 * t, Math.min(61, 84.5 - 6.5 * t)] : undefined) });
    run(5);
    expect(beside(1)).toBeGreaterThan(0.95);
    run(11, () => expect(beside(1)).toBeGreaterThan(0.95));
    const [left, wall] = tracker.read();
    expect(left.front).toBeGreaterThan(50);
    expect(Math.abs(wall.front - (60 - 6.5 * 10))).toBeLessThan(1.5);
  });

  it('gives it to that wave too where the older one has let go of its own wall', () => {
    const { tracker, beside, run } = onto({ height: (t) => (t < 3 ? 1.6 : Math.max(0.3, 1.6 - 4 * (t - 3))), white: runs(0, 40) }, { height: () => 1.6, white: runs(2) });
    run(3);
    expect(beside(0)).toBeGreaterThan(0.95);
    run(5.6);
    expect(beside(1)).toBeGreaterThan(0.95);
    run(11, () => expect(beside(1)).toBeGreaterThan(0.95));
    expect(beside(0)).toBeLessThan(0.01);
    expect(Math.abs(tracker.read()[1].front - (60 - 6.5 * 9))).toBeLessThan(1.5);
  });

  it('lets one wave at a time stand on one crest: the one that stood first keeps its wall, the other gives its own up there, over half a second', () => {
    const { tracker, beside, run } = onto({ height: () => 1.6, white: runs(0) }, { height: () => 1.6, white: runs(0) }), was = new Float32Array(tracker.lanes.length);
    let both = 0, jump = 0;
    // At 3.9 s their crests are 8 m apart, and both are standing up.
    run(3.9);
    expect(beside(0)).toBeGreaterThan(0.95);
    expect(beside(1)).toBeGreaterThan(0.3);
    was.set(tracker.lanes);
    run(11, () => {
      const { lanes } = tracker, [one, other] = tracker.read().map(({ slot }) => slot * STEEP_SLOT_FLOATS);
      // A little less than whole for a moment: the water of the two becomes one, and the crest goes on at another pace (`WAITS`).
      expect(beside(0)).toBeGreaterThan(0.9);
      for (let n = 0; n < STEEP_LANES; n += 1) {
        const o = one + STEEP_HEAD + n * STEEP_LANE_STRIDE, k = n + Math.round((lanes[one] - lanes[other]) / 2), p = other + STEEP_HEAD + k * STEEP_LANE_STRIDE;
        if (k < 0 || k >= STEEP_LANES) continue;
        const apart = Math.abs(lanes[o] - lanes[p]);
        if (apart < 2.9) both = Math.max(both, Math.min(lanes[o + 6], lanes[p + 6]));
        // The crest's step goes with the share: what gives its wall up moves nothing.
        if (lanes[p + 6] === 0) expect(lanes[p + 5]).toBe(0);
      }
      // From one step to the next, at the same place along the shore.
      for (const head of [one, other]) for (let n = 0; n < STEEP_LANES; n += 1) {
        const k = n + Math.round((lanes[head] - was[head]) / 2);
        if (k >= 0 && k < STEEP_LANES && was[head + 1] > 0) jump = Math.max(jump, Math.abs(lanes[head + STEEP_HEAD + n * STEEP_LANE_STRIDE + 6] - was[head + STEEP_HEAD + k * STEEP_LANE_STRIDE + 6]));
      }
      was.set(lanes);
    });
    expect(beside(1)).toBeLessThan(0.02);
    expect(both).toBeLessThan(0.02);
    expect(jump).toBeLessThan(0.06);
  });

  it('tells one order of two waves for their whole length, and keeps it while the one behind runs up on the crest of the one in front', () => {
    const { tracker, run } = onto({ height: () => 1.6, white: runs(0) }, { height: () => 1.6, white: runs(0) }), seen: number[] = [];
    run(11, () => {
      const list = tracker.read().filter(({ slot }) => slot >= 0).sort((a, b) => a.id - b.id), ranks = list.map(({ slot }) => tracker.map.rank(slot));
      expect([...ranks].sort()).toEqual(ranks.map((_, k) => k));
      if (list.length === 2) seen.push(ranks[0]);
    });
    expect(seen.length).toBeGreaterThan(200);
    expect(new Set(seen).size).toBe(1);
  });

  /** Four waves 30 m apart, their white running from x 60 on; each one's begins and ends when it is told to. `aside`: for how long a second white begins far behind the fourth's crest. */
  const four = (white: readonly (readonly [number, number])[], aside: readonly [number, number] = [0, 0]) => {
    let time = 0;
    const crest = (n: number, x: number) => -120 + 6 * time - 0.5 * (x - 60) - 30 * n;
    const near = (x: number, z: number) => Math.min(3, Math.max(0, Math.round((crest(0, x) - z) / 30)));
    const eta = (x: number, z: number) => { const u = z - crest(near(x, z), x); return 1.6 * (1 - (u < 0 ? smooth(-u / 14) : smooth((u / 8) ** 0.9))); };
    const source: SteepSea = {
      nodeZ: -300,
      column: (x, z, into) => { for (let k = 0; k < into.length; k += 1) into[k] = eta(x, z + k); },
      stillDepthAt: (x, z) => Math.max(0.2, 1.5 - (z - crest(near(x, z), x)) / 20),
      whites: (visit) => { white.forEach(([from, to], n) => { if (time >= from && time < to) for (let x = 65.5; x >= 60 - 5 * (time - from); x -= 1) visit(x, crest(n, x) + 1); }); if (time >= aside[0] && time < aside[1]) visit(60.5, crest(3, 60.5) - 11); },
    };
    const tracker = new SteepFaceTracker(-1, { from: 40, reef: 67, to: -70 });
    /** Each step's most share by wave, of those that have a place. */
    const run = (seconds: number, each: (shares: Map<number, number>, time: number) => void) => {
      for (let n = 0; n < Math.round(seconds * 60); n += 1) {
        time += 1 / 60;
        tracker.update(source, time, 1 / 60);
        const shares = new Map<number, number>();
        for (const { id, slot } of tracker.read()) if (slot >= 0) { let most = 0; for (let k = 0; k < STEEP_LANES; k += 1) most = Math.max(most, tracker.lanes[slot * STEEP_SLOT_FLOATS + STEEP_HEAD + k * STEEP_LANE_STRIDE + 6]); shares.set(id, most); }
        each(shares, time);
      }
    };
    return { tracker, run };
  };

  it('gives a wave that waits the place of a leftover, which fades, and the wall that comes late grows in: none appears or goes at once', () => {
    // The first wave's white ends as the fourth's has begun: its wall takes some two seconds to go by itself.
    const { tracker, run } = four([[0, 4.6], [0, 99], [0, 99], [4, 99]]);
    const was = new Map<number, number>();
    let least = 1, gone = 0, came = 0;
    run(9, (shares, time) => {
      for (const id of [1, 2, 3, 4]) {
        const now = shares.get(id) ?? 0, before = was.get(id) ?? 0;
        expect(Math.abs(now - before), `wave ${id} at ${time.toFixed(2)} s`).toBeLessThan(0.035);
        was.set(id, now);
      }
      if (!gone && time > 5 && !shares.has(1)) { gone = time; least = shares.get(4) ?? 0; }
      if (!came && (shares.get(4) ?? 0) > 0.95) came = time;
    });
    // It got the place on the step the leftover left, had nothing there yet, and stood whole soon after.
    expect(gone).toBeGreaterThan(5);
    expect(least).toBeLessThan(0.02);
    // The face is 8 m long: 5/8 of a share a second.
    expect(came - gone).toBeGreaterThan(1.2);
    expect(came - gone).toBeLessThan(1.8);
    expect(tracker.read().filter((reading) => reading.slot >= 0).map((reading) => reading.id).sort()).toEqual([2, 3, 4]);
  });

  it('gives one place to two numbers that follow one crest, and neither takes it from the other', () => {
    // A second white begins 11 m behind the fourth wave's crest, too far to be its own: a fifth number, whose crest is soon found where the fourth's is.
    const { tracker, run } = four([[0, 3.6], [0, 99], [0, 99], [4, 99]], [4.4, 4.7]);
    const held: string[] = [];
    let both = 0;
    run(9, (shares, time) => {
      const now = [...shares.keys()].filter((id) => id > 3).join(' ');
      if (held[held.length - 1] !== now) held.push(now);
      if (time > 5 && tracker.read().filter((reading) => reading.id > 3 && reading.grown > 0.2).length === 2) both += 1;
    });
    expect(both).toBeGreaterThan(30);
    expect(held).toEqual(['', '4']);
  });

  it('takes no place from three walls that stand', () => {
    const { run } = four([[0, 99], [0, 99], [0, 99], [4, 99]]);
    run(8, (shares, time) => { if (time > 4) for (const id of [1, 2, 3]) expect(shares.get(id), `wave ${id} at ${time.toFixed(2)} s`).toBeGreaterThan(0.9); });
  });

  it('holds a crest\'s line to so much from one lane to the next, half way between its two sides, and leaves one that keeps to it as it is', () => {
    const even = Float64Array.from({ length: 23 }, (_, n) => -100 + 1.5 * n + 0.1 * Math.sin(n)), same = even.slice();
    holdLine(same, 1.6);
    expect(same).toEqual(even);
    // Two tops 6 m apart, each a straight line.
    const torn = Float64Array.from({ length: 23 }, (_, n) => -100 + 0.4 * n + (n > 11 ? 6 : 0)), held = torn.slice();
    holdLine(held, 1.6);
    for (let n = 1; n < 23; n += 1) expect(Math.abs(held[n] - held[n - 1]), `lane ${n}`).toBeLessThan(1.6 + 1e-9);
    expect(0.5 * (held[11] + held[12])).toBeCloseTo(0.5 * (torn[11] + torn[12]), 9);
    for (const n of [0, 5, 7, 16, 18, 22]) expect(held[n], `lane ${n}`).toBeCloseTo(torn[n], 9);
  });

  it('stands up no second time under a younger wave\'s name where it has let go', () => {
    // Both are low while the second runs up; then the one crest rises again, with one stretch of white, 18 m long, that runs along.
    const low = (t: number) => (t < 6.5 ? 0.3 : Math.min(1.6, 0.3 + 2.6 * (t - 6.5)));
    const { tracker, beside, run } = onto({ height: (t) => (t < 3 ? 1.6 : Math.max(low(t), 1.6 - 4 * (t - 3))), white: (t) => [60 - 6.5 * t, Math.min(61, 78 - 6.5 * t)] }, { height: low, white: (t) => (t < 6 ? runs(2)(t) : undefined) });
    run(3);
    expect(beside(0)).toBeGreaterThan(0.95);
    run(6);
    expect(tracker.read()).toHaveLength(2);
    run(11, () => { expect(beside(0)).toBeLessThan(0.01); expect(beside(1)).toBeLessThan(0.03); });
  });

  it('takes white past a wave\'s lanes for its own on its crest\'s line carried on, where no other wave has a lane', () => {
    const { sea, tracker, run } = wave();
    run(6);
    const { front } = tracker.read()[0];
    // 40 m further along, and 40 m back where a wave might begin.
    for (const x of [front - 40, front + 40]) {
      sea.patch = x;
      run(1 / 60);
      expect(tracker.read()).toHaveLength(1);
    }
    sea.patch = front - 40;
    run(1 / 60);
    expect(tracker.read()[0].lead).toBe(front - 40);
  });

  /** A wave of 1.6 m that another of 1.2 m runs up on from behind: from 5 s on its crest draws near by 2.5 m/s, until it is `to` m behind. */
  const runUpOn = (to: number) => {
    const sea = { time: 0, front: 60 }, crest = (x: number) => -140 + 6 * sea.time - 0.5 * (x - 60);
    const one = (u: number) => (u < 0 ? 1 - smooth(-u / 14) : 1 - smooth((u / 8) ** 0.9));
    const eta = (u: number) => 1.6 * one(u) + 1.2 * one(u + Math.max(to, 16 - 2.5 * Math.max(0, sea.time - 5)));
    const source: SteepSea = {
      nodeZ: -300,
      column: (x, z, into) => { for (let k = 0; k < into.length; k += 1) into[k] = eta(z + k - crest(x)); },
      stillDepthAt: (x, z) => Math.max(0.2, 1.5 - (z - crest(x)) / 20),
      whites: (visit) => { for (let x = 65.5; x >= sea.front; x -= 1) visit(x, crest(x) + 1); },
    };
    const tracker = new SteepFaceTracker(-1, { from: 40, reef: 67, to: -70 }), lane = emptyLane();
    let off = 0, least = 1;
    while (sea.time < 10.5) {
      sea.time += 1 / 60;
      sea.front -= 6.5 / 60;
      tracker.update(source, sea.time, 1 / 60);
      if (sea.time < 5) continue;
      const [{ front }] = tracker.read();
      expect(tracker.map.laneAt(0, front, lane)).toBe(true);
      off = Math.max(off, Math.abs(lane.zc - crest(front)));
      least = Math.min(least, lane.g);
    }
    const crests = [-0.5, 0, 0.5].map(eta);
    return { off, least, higher: eta(-2.5) > crests[1], crest: crests[1] > crests[0] && crests[1] > crests[2] };
  };

  it('stays on its own crest while a higher wave runs up on it from behind', () => {
    const { off, least, higher, crest } = runUpOn(8.6);
    expect([higher, crest]).toEqual([true, true]);
    expect(off).toBeLessThan(0.7);
    expect(least).toBeGreaterThan(0.95);
  });

  it('stays where its crest is due when the wave behind leaves it a shoulder without any crest', () => {
    const { off, least, higher, crest } = runUpOn(7.8);
    expect([higher, crest]).toEqual([true, false]);
    expect(off).toBeLessThan(1);
    expect(least).toBeGreaterThan(0.95);
  });

  it.each([[8, 5], [16, 3.5]])('comes back to a lone wave\'s crest in half a second, on a face of %d m whose lanes are %d m ahead of it', (face, ahead) => {
    const { sea, tracker, run } = wave({ height: 1.8, face });
    run(5);
    const { waves } = tracker as unknown as { waves: { lanes: { first: number; last: number; get(index: number): { zc: number; half: number } | undefined } }[] };
    const { lanes } = waves[0];
    for (let index = lanes.first; index <= lanes.last; index += 1) { const lane = lanes.get(index); if (lane) { lane.zc += ahead; lane.half += ahead; } }
    run(0.5);
    const lane = emptyLane(), [{ front }] = tracker.read();
    let off = 0;
    for (let x = front - 10; x <= front + 10; x += 2) {
      expect(tracker.map.laneAt(0, x, lane)).toBe(true);
      off = Math.max(off, Math.abs(lane.zc - (-140 + 6 * sea.time - 0.5 * (x - 60))));
    }
    expect(off).toBeLessThan(1);
  });

  it('keeps the half height of the face where the sea has it, so that the wave runs through from the wall into its shoulder', () => {
    const { tracker, run } = wave({ height: 2 }), lane = emptyLane(), point = { z: 0, q: 0, w: 0 };
    run(6);
    let walls = 0;
    for (let n = 0; n < STEEP_LANES; n += 1) {
      tracker.map.laneAt(0, tracker.lanes[0] + 2 * n, lane);
      let half = 0;
      for (let u = 0; u < lane.L; u += 0.01) if (steepPlace(lane, u, point).q >= 0.5) half = point.z;
      expect(Math.abs(half - (lane.zc + lane.m))).toBeLessThan(0.35);
      if (lane.g > 0.9) walls += 1;
    }
    expect(walls).toBeGreaterThan(3);
  });

  it('finds the wave\'s own crest where the water ahead of a shoulder goes on up, and asks for no wall until it stands there', () => {
    // A crest with a flat shoulder 7 m behind it, which has the white's name until the crest ahead has grown out of it.
    const sea = { time: 0, grown: 0 }, crest = (x: number) => -140 + 6 * sea.time - 0.1 * (x - 60);
    const eta = (x: number, z: number) => { const u = z - crest(x); return Math.max(1.3 * (1 - smooth(Math.abs(u + 7) / 5)), 1.25 * smooth((u + 14) / 6) * (1 - smooth((u + 5) / 4)), (0.6 + 1.2 * sea.grown) * (u < 0 ? 1 - smooth(-u / 11) : 1 - smooth(u / 7))); };
    const tracker = new SteepFaceTracker(-1, { from: 40, reef: 67, to: -70 }), lane = emptyLane();
    const source: SteepSea = {
      nodeZ: -300,
      column: (x, z, into) => { for (let k = 0; k < into.length; k += 1) into[k] = eta(x, z + k); },
      stillDepthAt: (x, z) => Math.max(0.2, 1.5 - (z - crest(x)) / 20),
      whites: (visit) => { for (let x = 65.5; x >= 60 - 6.5 * sea.time; x -= 1) visit(x, crest(x) - 7 + 7 * smooth(sea.time / 1.5)); },
    };
    let stood = 0;
    for (let n = 0; n < 360; n += 1) {
      sea.time += 1 / 60;
      sea.grown = smooth((sea.time - 0.1) / 0.3);
      tracker.update(source, sea.time, 1 / 60);
      for (let k = 0; k < STEEP_LANES; k += 1) {
        const x = tracker.lanes[0] + 2 * k;
        if (!tracker.map.laneAt(0, x, lane) || lane.g < 0.05) continue;
        expect(Math.abs(lane.zc - crest(x))).toBeLessThan(1.6);
        stood = Math.max(stood, lane.g);
      }
    }
    expect(stood).toBeGreaterThan(0.9);
  });

  /** A sea of crests told by hand, each with its place and height at x and the time; the white is on the first of them from x 60 on, at 6.5 m/s. */
  const crests = (list: readonly { at: (x: number) => number; height: (x: number, t: number) => number }[]) => {
    const sea = { time: 0 }, place = (n: number, x: number) => -140 + 6 * sea.time + list[n].at(x);
    const source: SteepSea = {
      nodeZ: -300,
      column: (x, z, into) => { for (let k = 0; k < into.length; k += 1) into[k] = Math.max(...list.map(({ height }, n) => { const u = z + k - place(n, x); return height(x, sea.time) * (1 - smooth(u < 0 ? -u / 7 : u / 6)); })); },
      stillDepthAt: (x, z) => Math.max(0.2, 1.3 - (z - place(0, x)) / 20),
      whites: (visit) => { for (let x = 65.5; x >= 60 - 6.5 * sea.time; x -= 1) visit(x, place(0, x)); },
    };
    const tracker = new SteepFaceTracker(-1, { from: 40, reef: 67, to: -70 }), lane = emptyLane();
    const at = (x: number) => { tracker.map.laneAt(0, x, lane); return lane; };
    return { tracker, place, at, run: (until: number, each?: () => void) => { while (sea.time < until) { sea.time += 1 / 60; tracker.update(source, sea.time, 1 / 60); each?.(); } } };
  };

  it('takes the lanes ahead of the white back to its own wave where they had gone to the next one\'s crest, before a wall stands there', () => {
    // Ahead of x 34 the wave is only there from 2.5 s on, and until then the crest of the next, 10 m behind it, is the one its lanes find.
    const { place, at, tracker, run } = crests([{ at: () => 0, height: (x, t) => 1.6 * Math.max(smooth((x - 30) / 6), smooth((t - 2) / 0.5)) }, { at: () => -11, height: () => 0.9 }]);
    run(2);
    let off = 0;
    run(7, () => { for (let x = 50; x >= 0; x -= 2) { const { g, zc } = at(x); if (g > 0.05) off = Math.max(off, Math.abs(zc - place(0, x))); } });
    expect(off).toBeLessThan(2);
    expect(at(tracker.read()[0].front).g).toBeGreaterThan(0.95);
  });

  it('lets no wall stand where a second, lower crest is close ahead, which it would take away from the wave', () => {
    // Along from x 12 on the crest has another one 6.5 m ahead of it, of 1.3 m against 1.6, and the water between them stands at 0.7 m.
    const { at, tracker, run } = crests([{ at: () => 0, height: () => 1.6 }, { at: () => 6.5, height: (x) => 1.3 * smooth((18 - x) / 6) }]);
    run(5.5);
    expect(at(tracker.read()[0].front).g).toBeGreaterThan(0.95);
    let most = 0;
    run(12, () => { for (let x = 12; x >= -30; x -= 2) most = Math.max(most, at(x).g); });
    expect(most).toBeLessThan(0.1);
    expect(tracker.read()[0].front).toBeLessThan(0);
  });

  it('throws no crest forward and stops it again, where the limits along the shore change a share faster than the lane\'s own would', () => {
    // The wall runs into a stretch where none may stand (the second crest of the test above), and its lanes give way to that one after the other.
    const { tracker, run } = crests([{ at: () => 0, height: () => 1.6 }, { at: () => 6.5, height: (x) => 1.3 * smooth((18 - x) / 2) }]);
    run(5);
    const steps: { was: Map<number, number>; pace: Map<number, number> } = { was: new Map(), pace: new Map() };
    let jerk = 0;
    run(10, () => {
      const { lanes } = tracker, was = new Map<number, number>(), pace = new Map<number, number>();
      for (let n = 0; n < STEEP_LANES; n += 1) {
        const o = STEEP_HEAD + n * STEEP_LANE_STRIDE, x = lanes[0] + 2 * n, before = steps.was.get(x);
        if (!(lanes[o + 6] > 0.3)) continue;
        was.set(x, lanes[o] + lanes[o + 5]);
        if (before === undefined) continue;
        pace.set(x, was.get(x)! - before);
        if (steps.pace.has(x)) jerk = Math.max(jerk, Math.abs(pace.get(x)! - steps.pace.get(x)!));
      }
      Object.assign(steps, { was, pace });
    });
    expect(jerk).toBeLessThan(0.02);
  });

  it('lets no wall run in faster than half as much again as its water allows, though its crest goes on by 4 m in a third of a second', () => {
    const { sea, tracker, run } = wave({ height: 1.8 });
    run(5);
    let was: Float32Array | undefined, fastest = 0, least = 1;
    const look = () => {
      const now = tracker.lanes.slice();
      for (let n = 0; was && n < STEEP_LANES; n += 1) {
        const o = STEEP_HEAD + n * STEEP_LANE_STRIDE, p = o + ((now[0] - was[0]) / 2) * STEEP_LANE_STRIDE;
        if (p < STEEP_HEAD || p >= STEEP_SLOT_FLOATS || !(now[o + 6] > 0.3) || !(was[p + 6] > 0.3)) continue;
        fastest = Math.max(fastest, 60 * (now[o] - was[p]));
      }
      const lane = emptyLane();
      if (tracker.map.laneAt(0, tracker.read()[0].front - 1, lane)) least = Math.min(least, lane.g);
      was = now;
    };
    run(0.5, look);
    // The sea's clock runs ahead by two thirds of a second in a third of one: its crest by 4 m more than its pace.
    for (let n = 0; n < 20; n += 1) { sea.time += 0.0333; run(1 / 60, look); }
    run(3, look);
    expect(fastest).toBeLessThan(1.5 * Math.sqrt(9.81 * (1.6 + 1.8)) + 0.3);
    expect(least).toBeLessThan(0.7);
    expect(share(tracker)).toBeGreaterThan(0.95);
  });

  it('starts no face from white that is first seen far along the reef or by the shore, and forgets all on a reset', () => {
    const late = wave({ from: 20 });
    late.run(2);
    expect(late.tracker.read()).toEqual([]);
    const { tracker, run } = wave();
    run(5);
    expect(tracker.live).toBe(true);
    tracker.reset();
    expect(tracker.live).toBe(false);
    expect(tracker.read()).toEqual([]);
  });
});

/** The wave above, with a crest that the reef hurries on: up to `lead` m ahead of its own line from 15 m ahead of the white to 10 m behind its end, as on the Canyon's reef. */
function hurried(lead = 3, { line = 1, height = 2, reach = 0 } = {}) {
  setSteepLanes(lanesFor(reach));
  const sea = { time: 0, front: 60, whites: true, lead, patch: Number.NaN, back: 0 }, own = (x: number) => -150 + 6.5 * sea.time + 0.02 * (x - 60);
  const over = (x: number) => { const ahead = sea.front - x; return sea.lead * smooth((ahead + 20) / 15) * smooth((17 - ahead) / 10) * smooth((sea.time - 1) / 2); };
  const crest = (x: number) => own(x) + over(x);
  const eta = (x: number, z: number) => { const u = z - crest(x); return u < 0 ? height * (1 - smooth(-u / 14)) : height * (1 - smooth((u / 8) ** 0.9)); };
  const source: SteepSea = {
    nodeZ: -300,
    column: (x, z, into) => { for (let k = 0; k < into.length; k += 1) into[k] = eta(x, z + k); },
    stillDepthAt: (x, z) => Math.max(0.2, 1.5 - (z - crest(x)) / 20),
    whites: (visit) => { if (sea.whites) for (let x = 65.5; x >= sea.front; x -= 1) visit(x, crest(x) + 1); if (sea.patch === sea.patch) visit(sea.patch, crest(sea.patch) + 1 - sea.back); },
  };
  const tracker = new SteepFaceTracker(-1, { from: 40, reef: 67, to: -70 });
  tracker.line = line;
  tracker.reach = reach;
  const run = (seconds: number, each?: () => void) => {
    for (let n = 0; n < Math.round(seconds * 60); n += 1) { sea.time += 1 / 60; if (sea.whites) sea.front -= 6.5 / 60; tracker.update(source, sea.time, 1 / 60); each?.(); }
  };
  /** How far the highest water stands off the wave's own line `ahead` m ahead of the white's end, as it is drawn; and the lane there. */
  const lane = emptyLane(), stack = new SteepStack(), spot = { z: 0, y: 0 }, stands = (ahead: number): number => {
    const x = Math.round(sea.front - ahead), from = crest(x);
    stack.at(tracker.map, x);
    tracker.map.laneAt(0, x, lane);
    let high = -1, at = 0, near = -1;
    for (let u = -6; u <= 6; u += 0.05) { const { z, y } = stack.put(from + u, eta(x, from + u), spot); if (y > high + 1e-6) { high = y; at = z; near = z; } else if (y > high - 1e-3) near = z; }
    return 0.5 * (at + near) - own(x);
  };
  return { sea, tracker, run, stands, over, lane };
}

describe('the wave\'s own line (`line`, ?reefLine=straight)', () => {
  it('holds the top of the wall, and the sea\'s beside it, on the straight line of its own shoulder, where the reef has hurried the crest 3 m ahead of it', () => {
    const today = hurried(3, { line: 0 }), held = hurried(3);
    for (const wave of [today, held]) wave.run(7);
    for (const ahead of [0, 2, 4, 6, 8, 10, 12, 14]) { expect(Math.abs(held.stands(ahead)), `${ahead} m ahead`).toBeLessThan(0.6); }
    expect(today.stands(2)).toBeGreaterThan(3.5);
    // No corner either: nowhere turned more than 5 degrees, which today is.
    const turn = (wave: typeof held) => Math.max(...Array.from({ length: 30 }, (_, n) => Math.abs(Math.atan((wave.stands(n + 2) - wave.stands(n - 2)) / 4)) * 180 / Math.PI));
    expect(turn(held)).toBeLessThan(5);
    expect(turn(today)).toBeGreaterThan(15);
  });

  it('takes a crest that already runs ahead back no faster than 0.8 m/s, so that the face does not fall away under a surfer', () => {
    const wave = hurried(3, { line: 0 });
    wave.run(5);
    wave.tracker.line = 1;
    const x = wave.sea.front - 4, at = [wave.stands(4)];
    for (let n = 0; n < 6; n += 1) { wave.run(0.25); at.push(wave.stands(wave.sea.front - x)); }
    expect(at[0]).toBeGreaterThan(3);
    for (let n = 1; n < at.length; n += 1) expect(at[n - 1] - at[n], `quarter second ${n}`).toBeLessThan(0.25 * 0.8 + 0.12);
    wave.run(3);
    expect(Math.abs(wave.stands(4))).toBeLessThan(0.6);
  });

  it('takes back the share of the lead it is told to: a half puts the top in the middle between the two', () => {
    const today = hurried(3, { line: 0 }), half = hurried(3, { line: 0.5 }), held = hurried(3);
    for (const wave of [today, half, held]) wave.run(7);
    for (const ahead of [0, 2, 4, 6, 8, 10, 12, 14]) expect(half.stands(ahead), `${ahead} m ahead`).toBeCloseTo(0.5 * (today.stands(ahead) + held.stands(ahead)), 0.7);
  });

  it('keeps the wall as high, as steep and as whole as it is without it', () => {
    const today = hurried(3, { line: 0 }), held = hurried(3);
    for (const wave of [today, held]) wave.run(7);
    for (const ahead of [0, 4, 8, 12]) {
      today.stands(ahead); held.stands(ahead);
      for (const key of ['g', 'L', 'm', 'top', 'low'] as const) expect(Math.abs(held.lane[key] - today.lane[key]), `${key} ${ahead} m ahead`).toBeLessThan(0.05);
    }
  });
});

describe('the shoulder brought forward to the corner (`reach`, ?reefLine=50)', () => {
  afterEach(() => setSteepLanes());
  /** One wave after the other, for the map has one size at a time. */
  const ridden = <T>(reach: number, seconds: number, look: (wave: ReturnType<typeof hurried>) => T, lead = 3): T => { const wave = hurried(lead, { line: 0, reach }); wave.run(seconds); return look(wave); };

  it('has the lanes it asks for: to the end of the line, 10 m in which it is let go, and the three at the edge', () => {
    expect([0, 20, 35, 50, 60].map(lanesFor)).toEqual([23, 25, 33, 40, 45]);
  });

  it('leaves the corner and the wall where they stand, and runs straight from there to the shoulder 50 m ahead, with no corner at either end', () => {
    const at = (reach: number) => ridden(reach, 7, (wave) => Array.from({ length: 74 }, (_, n) => wave.stands(n - 6))), today = at(0), now = at(50);
    for (let n = 0; n <= 6; n += 1) expect(Math.abs(now[n] - today[n]), `${n - 6} m ahead`).toBeLessThan(0.05);
    const [near, far] = [now[6], now[56]];
    for (let n = 6; n <= 56; n += 1) expect(Math.abs(now[n] - (near + ((far - near) * (n - 6)) / 50)), `${n - 6} m ahead`).toBeLessThan(0.6);
    // The far end is round: over 4 m it turns by no more than half of what it has to turn.
    const bend = (n: number): number => Math.abs(Math.atan((now[n + 4] - now[n]) / 4) - Math.atan((now[n] - now[n - 4]) / 4));
    for (let n = 46; n <= 68; n += 1) expect(bend(n), `bend ${n - 6} m ahead`).toBeLessThan(0.5 * Math.atan((near - far) / 50));
    for (let n = 66; n < 74; n += 1) expect(Math.abs(now[n]), `${n - 6} m ahead`).toBeLessThan(0.1);
    const turn = (tops: number[]) => Math.max(...tops.slice(8, -2).map((_, n) => Math.abs(Math.atan((tops[n + 10] - tops[n + 6]) / 4)) * 180 / Math.PI));
    expect(turn(today)).toBeGreaterThan(15);
    // No more than a few degrees past the line's own slant.
    expect(turn(now)).toBeLessThan((Math.atan((near - far) / 50) * 180) / Math.PI + 6);
  });

  it('keeps the wall at the white as high, as steep and as whole as it is without it', () => {
    const at = (reach: number) => ridden(reach, 7, (wave) => [0, 2, 4].map((ahead) => { wave.stands(ahead); return { ...wave.lane }; })), today = at(0), now = at(50);
    for (let n = 0; n < 3; n += 1) for (const key of ['g', 'L', 'm', 'top', 'low'] as const) expect(Math.abs(now[n][key] - today[n][key]), `${key} ${2 * n} m ahead`).toBeLessThan(0.05);
  });

  it('brings no lane of the shoulder forward by more than 3 cm a step beyond what the crest runs', () => {
    let most = 0, was: Map<number, number> | undefined;
    const wave = hurried(3, { line: 0, reach: 50 });
    wave.run(3);
    wave.run(5, () => {
      const { lanes } = wave.tracker, now = new Map<number, number>();
      for (let n = 3; n < STEEP_LANES - 3; n += 1) { const o = STEEP_HEAD + n * STEEP_LANE_STRIDE; if (lanes[o + 6] > 0 && wave.tracker.read()[0].front - lanes[0] - 2 * n > 20) now.set(lanes[0] + 2 * n, lanes[o] + lanes[o + 5]); }
      if (was) for (const [x, z] of now) if (was.has(x)) most = Math.max(most, Math.abs(z - was.get(x)! - 6.5 / 60));
      was = now;
    });
    expect(was!.size).toBeGreaterThan(12);
    expect(most).toBeLessThan(0.03);
  });

  it('lets a second patch of white that stays behind on the same crest have no say: the corner is at the white that has run furthest', () => {
    // It is white first 14 m out at sea, and then on the crest.
    const at = (reach: number, patch: number) => {
      const wave = hurried(4, { line: 0, reach });
      wave.run(2); wave.sea.patch = patch; wave.sea.back = 14; wave.run(0.5); wave.sea.back = 6; wave.run(2.5);
      return { tops: [-4, -2, 0, 2, 6, 12, 20].map(wave.stands), waves: wave.tracker.read().length };
    };
    const today = at(0, 61.5), alone = at(50, Number.NaN), two = at(50, 61.5);
    expect([alone.waves, two.waves]).toEqual([1, 2]);
    // The corner as today; and the line to the shoulder as with the one patch.
    for (let n = 0; n < 4; n += 1) expect(Math.abs(two.tops[n] - today.tops[n]), `place ${n}`).toBeLessThan(0.2);
    for (let n = 3; n < 7; n += 1) expect(Math.abs(two.tops[n] - alone.tops[n]), `place ${n}`).toBeLessThan(0.5);
  });
});
