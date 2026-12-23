import { describe, expect, it } from 'vitest';
import { SteepFaceTracker, type SteepSea } from './SteepFaceTracker';
import { STEEP_HEAD, STEEP_LANES, STEEP_LANE_STRIDE, emptyLane, smooth, steepPlace } from './steepMap';

/**
 * A wave made by hand: it runs in at 6 m/s with its crest at an angle to the shore, its own face 8 m long, its white running
 * toward −x at 6.5 m/s. `climb`: the floor's climb under it; `height`, `depth`: the wave's and the still water's, m.
 */
function wave({ height = 1.6, climb = 1 / 20, depth = 1.5, from = 60 } = {}) {
  const sea = { time: 0, front: from, whites: true, runs: true };
  const crest = (x: number) => -140 + 6 * sea.time - 0.5 * (x - 60);
  const eta = (x: number, z: number) => {
    const u = z - crest(x);
    return u < 0 ? height * (1 - smooth(-u / 14)) : height * (1 - smooth((u / 8) ** 0.9));
  };
  const source: SteepSea = {
    nodeZ: -300,
    column: (x, z, into) => { for (let k = 0; k < into.length; k += 1) into[k] = eta(x, z + k); },
    stillDepthAt: (x, z) => Math.max(0.2, depth - climb * (z - crest(x))),
    whites: (visit) => { if (sea.whites) for (let x = from + 5.5; x >= sea.front; x -= 1) visit(x, crest(x) + 1); },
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
  it('stands up beside the white in about three seconds, to 80 degrees, and stays with it', () => {
    const { sea, tracker, run } = wave();
    run(1);
    expect(share(tracker)).toBeLessThan(0.3);
    run(5);
    const { map } = tracker;
    const lane = emptyLane();
    const [reading] = tracker.read();
    expect(Math.abs(reading.front - sea.front)).toBeLessThan(1);
    expect(map.laneAt(0, reading.front - 1, lane)).toBe(true);
    expect(lane.g).toBeGreaterThan(0.95);
    expect(lane.top - lane.low).toBeCloseTo(1.6, 1);
    let steepest = 0;
    const a = { z: 0, q: 0, w: 0 }, b = { z: 0, q: 0, w: 0 };
    for (let u = 0.05; u < lane.L; u += 0.05) {
      steepPlace(lane, u - 0.05, a);
      steepPlace(lane, u, b);
      steepest = Math.max(steepest, Math.atan2((a.q - b.q) * (lane.top - lane.low), b.z - a.z) * (180 / Math.PI));
    }
    expect(steepest).toBeGreaterThan(75);
    expect(steepest).toBeLessThan(82);
    // 14 m ahead of the white, and in the outer lanes, the sea is its own.
    expect(map.laneAt(0, reading.front - 14.5, lane)).toBe(true);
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
