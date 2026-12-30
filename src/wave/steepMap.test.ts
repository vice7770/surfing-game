import { describe, expect, it } from 'vitest';
import {
  STEEP_AHEAD, STEEP_BACK, STEEP_FLOATS, STEEP_HEAD, STEEP_LANES, STEEP_LANE_SPACING, STEEP_LANE_STRIDE, STEEP_SLOT_FLOATS, STEEP_WHOLE_AHEAD, SteepCurve, SteepMap, SteepStack,
  emptyLane, setSteepTop, steepFoot, steepForward, steepHeight, steepPlace, steepReach, steepSlope, steepTarget, targetShape, writeLane, type SteepLane, type SteepPoint,
} from './steepMap';
import { SteepOrder } from './steepOrder';

const DEG = 180 / Math.PI;
const point = (): SteepPoint => ({ z: 0, q: 0, w: 0 });

/** One wave from its numbers alone: 2.2 m high, its own face 9 m long and half down after 4 m, at a share of the target. */
function face(g: number, { H = 2.2, L = 9, m = 4 } = {}): SteepLane {
  const lane: SteepLane = { zc: -100, L, m, top: H - 0.5, low: -0.5, d: 0, g, c: 6 };
  lane.d = steepForward(lane, 0.5);
  return lane;
}

/** The face's angle at a share of its height, over a tenth of it. */
function angleAt(lane: SteepLane, q: number): number {
  const out = point();
  const H = lane.top - lane.low;
  const at = (share: number): number => {
    let low = 0, high = lane.L;
    for (let n = 0; n < 60; n += 1) {
      const u = 0.5 * (low + high);
      if (steepPlace(lane, u, out).q > share) low = u; else high = u;
    }
    return steepPlace(lane, low, out).z;
  };
  return Math.atan2(0.1 * H, at(q - 0.05) - at(q + 0.05)) * DEG;
}

describe('the steep face as a map', () => {
  it('leaves the sea where it is with none of the new shape, to the last digit', () => {
    const lane = face(0);
    const out = point();
    for (let u = -20; u <= 30; u += 0.37) {
      steepPlace(lane, u, out);
      expect(out.z).toBe(lane.zc + u);
      expect(steepHeight(lane, out, 0.1234567)).toBe(0.1234567);
    }
  });

  it('is an even hollow bend up to 80 degrees and a small round shoulder', () => {
    expect(steepTarget(0, 2)).toBeCloseTo(0, 5);
    // The two arcs meet in one place and one tangent at the shoulder's foot.
    const e = 1e-5;
    expect(steepTarget(0.08 + e, 2) - steepTarget(0.08 - e, 2)).toBeLessThan(1e-4);
    expect(Math.atan2(2 * e * 2, steepTarget(0.08 + 2 * e, 2) - steepTarget(0.08, 2)) * DEG).toBeCloseTo(80, 0);
    expect(Math.atan2(2 * e * 2, steepTarget(0.08, 2) - steepTarget(0.08 - 2 * e, 2)) * DEG).toBeCloseTo(80, 0);
    const chord = (a: number, b: number) => Math.atan2(2 * (b - a), steepTarget(1 - a, 2) - steepTarget(1 - b, 2)) * DEG;
    // Its thirds, the lowest from 5 % of the height up and the top one to 95 %.
    for (const [a, b, degrees] of [[0.05, 0.33, 32], [0.33, 0.66, 56], [0.66, 0.95, 74]]) expect(Math.abs(chord(a, b) - degrees), `${a} to ${b}`).toBeLessThan(1.5);
  });

  it('stands less steep on a low face, so that its foot is no tighter than on a high one', () => {
    const steepest = (H: number) => { const e = 1e-5; return Math.atan2(2 * e * H, steepTarget(0.08 + 2 * e, H) - steepTarget(0.08, H)) * DEG; };
    for (const [H, degrees] of [[0.8, 65], [1.2, 65], [1.5, 72.5], [1.8, 80], [3, 80]]) expect(steepest(H), `${H} m`).toBeCloseTo(degrees, 0);
    // The foot's radius, m.
    for (const [H, radius] of [[1.2, 1.91], [1.5, 1.97], [1.8, 2.0]]) expect(targetShape(H).hollow * H, `${H} m`).toBeCloseTo(radius, 1);
    try {
      setSteepTop([75, 78]);
      expect([steepest(1), steepest(2)].map(Math.round)).toEqual([75, 78]);
    } finally {
      setSteepTop();
    }
    expect([steepest(1), steepest(2)].map(Math.round)).toEqual([65, 80]);
  });

  it("gives the design's angles at its shares (STEEP.md, a face of 2.2 m)", () => {
    for (const [ahead, degrees] of [[0, [30, 43, 57, 68, 76]], [2, [29, 41, 55, 66, 75]], [4, [26, 37, 49, 60, 68]], [6, [22, 31, 41, 51, 57]], [8, [19, 26, 33, 40, 42]], [10, [16, 23, 30, 34, 34]], [14, [15, 20, 23, 25, 22]], [20.5, [14, 18, 20, 20, 17]]] as const) {
      // The share the design has that far ahead of the white: whole to 2 m, gone at 20.5 (the wall itself is whole further out since, `STEEP_WHOLE_AHEAD`).
      const lane = face((1 - Math.max(0, ahead - 2) / 18.5) ** 2);
      [0.15, 0.3, 0.5, 0.7, 0.85].forEach((q, n) => expect(Math.abs(angleAt(lane, q) - degrees[n]), `${ahead} m ahead at ${q}`).toBeLessThan(2.4));
    }
  });

  it('never crosses itself, and joins the sea at both ends', () => {
    const out = point();
    for (const H of [0.6, 1, 1.5, 2.2, 3]) for (const L of [2.5, 5, 9, 16]) for (const share of [0.25, 0.45, 0.7]) for (const g of [1e-4, 0.1, 0.3, 0.6, 0.9, 1]) {
      const lane = face(g, { H, L, m: share * L });
      let last = -Infinity, crossed = Number.NaN;
      for (let u = -STEEP_BACK - 1; u <= L + STEEP_AHEAD + 1; u += 0.02) {
        const { z } = steepPlace(lane, u, out);
        if (!(z > last)) crossed = u;
        last = z;
      }
      expect(crossed, `H ${H}, L ${L}, m ${share * L}, share ${g}`).toBeNaN();
      expect(steepPlace(lane, -STEEP_BACK, out).z).toBeCloseTo(lane.zc - STEEP_BACK, 9);
      expect(steepPlace(lane, L + STEEP_AHEAD, out).z).toBeCloseTo(lane.zc + L + STEEP_AHEAD, 9);
      // No jump at the crest and at the foot.
      for (const u of [0, L]) expect(Math.abs(steepPlace(lane, u + 1e-7, out).z - steepPlace(lane, u - 1e-7, out).z)).toBeLessThan(0.02);
      expect(steepPlace(lane, L, out).z).toBeCloseTo(lane.zc + lane.d + steepFoot(lane), 9);
    }
  });

  it('knows its own slope, across shore and along it', () => {
    const a = point(), b = point(), slope = { z: 0, q: 0, w: 0 }, e = 1e-5;
    for (const g of [0, 0.2, 0.6, 1]) for (const H of [1, 1.5, 2.4]) {
      const lane = face(g, { H });
      for (const u of [-12, -9, -3, -0.2, 0.15, 0.5, 1.3, 2.6, 4, 6.5, 8.6, 9.5, 14, 19, 23]) {
        steepPlace(lane, u - e, a); steepPlace(lane, u + e, b); steepSlope(lane, u, slope);
        // (With none of the new shape the height is the sea's own, and its share of the face is nobody's business.)
        for (const key of g > 0 ? (['z', 'q', 'w'] as const) : (['z', 'w'] as const)) expect(slope[key], `${key} at ${u}, share ${g}, ${H} m`).toBeCloseTo((b[key] - a[key]) / (2 * e), 3);
      }
    }
    const data = new Float64Array(STEEP_FLOATS), map = new SteepMap(data), lane = emptyLane(), next = emptyLane(), along = emptyLane();
    data[0] = -20; data[1] = STEEP_LANES;
    for (let n = 0; n < STEEP_LANES; n += 1) writeLane(data, STEEP_HEAD + n * STEEP_LANE_STRIDE, { ...face(0.5 + 0.3 * Math.sin(n)), zc: -100 + 0.9 * n + Math.cos(2 * n) });
    for (const x of [-17.3, -10, -1.2, 8.8]) {
      map.laneAt(0, x, lane, along); map.laneAt(0, x + e, next);
      for (const key of Object.keys(lane) as (keyof SteepLane)[]) expect(along[key], `${key} at ${x}`).toBeCloseTo((next[key] - lane[key]) / e, 2);
    }
  });

  it('has a quicker form that says the same, and how a place changes with each of the lane\'s numbers', () => {
    const curve = new SteepCurve(), at = point(), slope = point(), a = point(), b = point();
    for (const g of [0, 0.1, 0.6, 1]) for (const H of [1, 1.5, 2.4]) for (const u of [-11, -7, -2, -0.3, 0.02, 0.4, 2, 4, 7, 8.9, 9.5, 14, 22]) {
      const lane = face(g, { H });
      curve.set(lane).at(u);
      steepPlace(lane, u, at);
      steepSlope(lane, u, slope);
      const where = `share ${g}, ${H} m high, ${u} m ahead`;
      for (const [quick, slow] of [[curve.z, at.z - lane.zc], [curve.q, at.q], [curve.w, at.w], [curve.zu, slope.z], [curve.wu, slope.w]]) expect(Math.abs(quick - slow), where).toBeLessThan(1e-5);
      if (g > 0) expect(Math.abs(curve.qu - slope.q), where).toBeLessThan(1e-9);
      for (const key of ['L', 'm', 'top', 'low', 'd', 'g'] as const) {
        const by = { ...emptyLane(), [key]: 1 }, e = 1e-5, du = curve.change(by);
        if (g === 0 && key === 'g') continue;
        steepPlace({ ...lane, [key]: lane[key] + e }, u + e * du, a);
        steepPlace({ ...lane, [key]: lane[key] - e }, u - e * du, b);
        const slack = g === 1 && key === 'g' ? 1e-2 : 1e-4;
        expect(Math.abs(curve.dz - (a.z - b.z) / (2 * e)), `${where}: z with ${key}`).toBeLessThan(slack);
        if (g > 0) expect(Math.abs(curve.dq - (a.q - b.q) / (2 * e)), `${where}: q with ${key}`).toBeLessThan(slack);
        expect(Math.abs(curve.dw - (a.w - b.w) / (2 * e)), `${where}: w with ${key}`).toBeLessThan(slack);
      }
    }
  });

  it('runs on evenly down to its own crest, however near to it a place lies', () => {
    // The first is the lane under the board that was thrown off the world on 30 December: the place asked for lay 6e-13 m ahead of the crest.
    const found: SteepLane = { zc: -109.61, L: 7.6549, m: 3.2504, top: 1.7551, low: -0.3256, d: 2.6191, g: 0.97475, c: 6.499 };
    const lanes = [found, ...[0.1, 0.6, 1].flatMap((g) => [1, 1.5, 2.4].map((H) => face(g, { H })))], curve = new SteepCurve(), by = { ...emptyLane(), L: -3, m: -0.8, top: -0.12, low: -0.02, d: -0.7, g: 0.15 };
    for (const lane of lanes) {
      // A tenth of a millimetre from the crest the shoulder is as good as straight; from there on in nothing changes any more.
      curve.set(lane).at(1e-4);
      const { zu } = curve;
      for (const u of [1e-5, 3e-6, 1e-6, 1e-7, 1e-8, 1e-9, 5.6e-13, 1e-16, 1e-30]) {
        curve.set(lane).at(u);
        const where = `share ${lane.g}, ${lane.top - lane.low} m high, ${u} m ahead`;
        expect(Math.abs(curve.zu / zu - 1), where).toBeLessThan(0.01);
        expect(Math.abs(curve.z - lane.d - u * zu), where).toBeLessThan(0.01 * u * zu + 1e-14);
        curve.change(by);
        expect(Math.abs(curve.dz - by.d), where).toBeLessThan(1e-4);
      }
    }
  });

  it('knows where the round shoulder ends: there the bend of the section changes at once', () => {
    const curve = new SteepCurve(), bend = (at: number): number => { curve.at(at - 5e-4); const { qu, zu } = curve; curve.at(at + 5e-4); return (qu * curve.zu - zu * curve.qu) / 1e-3; };
    for (const g of [0.3, 0.7, 1]) for (const H of [1.2, 1.7, 2.6]) {
      const end = curve.set(face(g, { H })).shoulderEnd, beside = Math.abs(bend(end - 3e-3) - bend(end - 1e-3)) + Math.abs(bend(end + 3e-3) - bend(end + 1e-3));
      expect(end).toBeGreaterThan(0.1);
      expect(Math.abs(bend(end + 1e-3) - bend(end - 1e-3)), `share ${g}, ${H} m high: ${end}`).toBeGreaterThan(5 * beside);
    }
    expect(curve.set(face(0)).shoulderEnd).toBe(0);
  });

  it('blends its lanes smoothly and holds what they all hold', () => {
    const data = new Float64Array(STEEP_FLOATS);
    const map = new SteepMap(data);
    expect(map.live).toBe(false);
    expect(map.laneAt(1, 0, emptyLane())).toBe(false);
    const head = STEEP_SLOT_FLOATS;
    data[head] = -20; data[head + 1] = STEEP_LANES;
    for (let n = 0; n < STEEP_LANES; n += 1) writeLane(data, head + STEEP_HEAD + n * STEEP_LANE_STRIDE, { ...face(0.5), zc: -100 + 0.9 * n });
    expect(map.live).toBe(true);
    const lane = emptyLane();
    // A straight crest stays straight: a B-spline gives a line back.
    for (let x = map.from(1); x <= map.to(1); x += 0.31) {
      expect(map.laneAt(1, x, lane), `x ${x}`).toBe(true);
      expect(lane.zc).toBeCloseTo(-100 + (0.9 * (x + 20)) / STEEP_LANE_SPACING, 9);
      expect(lane.g).toBeCloseTo(0.5, 12);
    }
    expect(map.laneAt(1, map.from(1) - 0.01, lane)).toBe(false);
    expect(map.laneAt(1, map.to(1) + 0.01, lane)).toBe(false);
    expect(map.laneAt(0, 0, lane)).toBe(false);
  });

  it('is whole beside the white, gone 20.5 m ahead of it and 12 m behind its end, and the foot comes back by about the same step each metre', () => {
    expect(steepReach(0)).toBe(1);
    expect(steepReach(STEEP_WHOLE_AHEAD)).toBe(1);
    expect(steepReach(STEEP_WHOLE_AHEAD + 1)).toBeLessThan(0.9);
    expect(steepReach(20.5)).toBe(0);
    expect(steepReach(-5)).toBe(1);
    expect(steepReach(-12)).toBe(0);
    for (let a = 1; a < 20.5; a += 0.5) expect(steepReach(a)).toBeGreaterThan(steepReach(a + 0.5) - 1e-12);
    const foot = (a: number) => steepFoot({ ...face(steepReach(a)), L: 12 });
    // A face 12 m long asks for up to 0.78 at 10 m, a longer one for more: what is over 0.75 the tracker holds back (`FOOT_ALONG`).
    for (let a = 2; a < 20; a += 1) expect(foot(a + 1) - foot(a), `${a} m ahead`).toBeLessThan(0.8);
  });
});

describe('two waves whose strips lie over each other', () => {
  /** Waves of given crests and shares, each with its lanes; the crest runs `slant` m a metre along the shore. */
  function waves(...list: { zc: number; g: number; H?: number; L?: number; slant?: number; slot?: number }[]): SteepMap {
    const data = new Float64Array(STEEP_FLOATS);
    list.forEach(({ zc, g, H, L, slant = 0, slot }, i) => {
      const head = (slot ?? i) * STEEP_SLOT_FLOATS;
      data[head] = -20; data[head + 1] = STEEP_LANES;
      for (let n = 0; n < STEEP_LANES; n += 1) writeLane(data, head + STEEP_HEAD + n * STEEP_LANE_STRIDE, { ...face(g, { H, L }), zc: zc + slant * (STEEP_LANE_SPACING * n - 20) });
    });
    new SteepOrder().rank(data);
    return new SteepMap(data);
  }
  const sea = (z: number): number => 0.6 * Math.sin(0.4 * z);
  const spot = () => ({ z: 0, y: 0 });

  it('are one surface: no water passes another, wherever the two crests stand and however much of the shape each has', () => {
    const stack = new SteepStack(), at = spot();
    let folds = 0, steps = 0, least = Infinity;
    for (let apart = 0; apart <= 24; apart += 1) for (const [far, near] of [[1, 1], [1, 0.4], [0.4, 1], [0.1, 0.9], [0.7, 0.05]]) for (const L of [5, 9, 14]) {
      stack.at(waves({ zc: -100, g: far, L }, { zc: -100 + apart, g: near, H: 1.6 }), 1.3);
      let last = -Infinity;
      for (let z = -112; z < -50; z += 0.05) {
        stack.put(z, sea(z), at);
        if (!(at.z > last)) folds += 1;
        least = Math.min(least, (at.z - last) / 0.05);
        // …nor does it jump: on the front wave's face the water of the one behind stands at most this far apart.
        if (last > -Infinity && at.z - last > 0.4) steps += 1;
        last = at.z;
      }
    }
    expect({ folds, steps }).toEqual({ folds: 0, steps: 0 });
    expect(least).toBeGreaterThan(0);
  });

  it('are each itself where the other does not reach or has no share, to the last digit', () => {
    const at = spot(), out = point(), alone = emptyLane();
    for (const [map, slot, zc] of [
      [waves({ zc: -100, g: 0.8, slant: 0.3 }, { zc: -104, g: 0 }), 0, -100],
      [waves({ zc: -70, g: 0 }, { zc: -100, g: 0.3, slant: -0.2 }, { zc: -140, g: 1 }), 1, -100],
    ] as const) for (const x of [-15.2, 0, 7.7]) {
      const stack = new SteepStack();
      stack.at(map, x);
      map.laneAt(slot, x, alone);
      for (let z = zc - 9; z < zc + 20; z += 0.37) {
        stack.put(z, sea(z), at);
        steepPlace(alone, z - alone.zc, out);
        if (Math.abs(z - alone.zc) > 9 && z < alone.zc) continue;
        expect(at.z).toBe(out.z);
        expect(at.y).toBe(steepHeight(alone, out, sea(z)));
      }
    }
  });

  it('say the same whichever slot each has, and the front one stands as if it were alone', () => {
    const one = new SteepStack(), other = new SteepStack(), a = spot(), b = spot(), out = point(), front = emptyLane();
    const here = waves({ zc: -112, g: 0.9 }, { zc: -100, g: 0.8, H: 1.7 }), there = waves({ zc: -112, g: 0.9, slot: 2 }, { zc: -100, g: 0.8, H: 1.7, slot: 0 });
    expect([one.at(here, 3), other.at(there, 3)]).toEqual([2, 2]);
    expect([[...one.slots.subarray(0, 2)], [...other.slots.subarray(0, 2)]]).toEqual([[0, 1], [2, 0]]);
    for (let z = -124; z < -76; z += 0.21) expect(one.put(z, sea(z), a)).toEqual(other.put(z, sea(z), b));
    // Of its face, whose heights are all its lane's, every point is where it would be by itself.
    here.laneAt(1, 3, front);
    for (let u = 0; u <= front.L; u += 0.3) {
      const z = front.zc + steepPlace(front, u, out).z - front.zc, own = one.own(z);
      expect(one.put(own, sea(own), a).y).toBeCloseTo(front.low + out.q * (front.top - front.low), 2);
    }
  });

  it('are known backwards: which water stands at a place', () => {
    const stack = new SteepStack(), at = spot();
    let off = 0;
    for (const apart of [5, 9, 13, 18]) {
      stack.at(waves({ zc: -100, g: 1 }, { zc: -100 + apart, g: 0.7, H: 1.6 }), 0.4);
      for (let z = -115; z < -60; z += 0.13) off = Math.max(off, Math.abs(stack.put(stack.own(z), 0, at).z - z));
    }
    expect(off).toBeLessThan(0.004);
  });
});
