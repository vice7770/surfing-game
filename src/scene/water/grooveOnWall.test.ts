import { describe, expect, it } from 'vitest';
import { GROOVE_STRIDE, GrooveTilt } from '../../wave/boardGroove';
import { createHullSprayBuffers, type HullSprayState } from '../../physics/boardSpray';
import { STEEP_FLOATS, STEEP_HEAD, STEEP_LANE_SPACING, STEEP_LANE_STRIDE, SteepMap, SteepStack, steepForward, writeLane } from '../../wave/steepMap';
import { SteepOrder } from '../../wave/steepOrder';
import { GrooveOnWall } from './grooveOnWall';

describe('GrooveTilt: the cut in the wall\'s own plane', () => {
  /** A flat bottom that points straight up a face of 75 degrees, `deep` m into it, moving up it. */
  const hullOn = (angle: number, deep: number): { hull: HullSprayState; normal: [number, number, number] } => {
    const b = createHullSprayBuffers(3, 3, 0.3), up = [0, Math.sin(angle), -Math.cos(angle)], out = [0, Math.cos(angle), Math.sin(angle)];
    for (let s = 0; s < 3; s += 1) for (let l = 0; l < 3; l += 1) {
      const i = s * 3 + l, across = (l - 1) * 0.2, along = (s - 1) * 0.3;
      b.point.set([across, up[1] * along - out[1] * deep, up[2] * along - out[2] * deep], i * 3);
      b.hull.set([0, up[1] * 6, up[2] * 6], i * 3);
      b.depth[i] = deep / out[1];
    }
    b.axisX.set([1, 0, 0]); b.axisY.set(out); b.axisZ.set(up);
    return { hull: { ...b, stations: 3, lanes: 3, stationLength: 0.3 } as unknown as HullSprayState, normal: out as [number, number, number] };
  };

  it('leaves water under the first slope alone', () => {
    const tilt = new GrooveTilt();
    expect(tilt.set(0, 1, 0)).toBe(false);
    expect(tilt.set(0, Math.cos(0.5), Math.sin(0.5))).toBe(false);
  });

  it('measures a depth square to the wall, and sees a board that climbs straight up it as one that runs along', () => {
    const angle = (75 * Math.PI) / 180, { hull, normal } = hullOn(angle, 0.04), tilt = new GrooveTilt();
    expect(tilt.set(...normal)).toBe(true);
    const seen = tilt.hull(hull);
    expect(seen.depth[4]).toBeCloseTo(0.04, 5);
    expect(Math.hypot(seen.hull[12], seen.hull[14])).toBeCloseTo(6, 4);
    expect(seen.hull[13]).toBeCloseTo(0, 4);
    expect(seen.axisY[1]).toBeCloseTo(1, 5);
  });
});

describe('GrooveOnWall: the slices on the sea\'s own places', () => {
  const lanes = () => new Float32Array(STEEP_FLOATS);
  const slice = [3, 5, 0.6, 0.8, 0, 0, 0.4, 0, 0, 0, 0, 1];

  it('changes nothing where no wave is steep', () => {
    const wall = new GrooveOnWall(), from = new Float32Array(2 * GROOVE_STRIDE);
    from.set(slice);
    from.set([4, 6, 0.6, 0.8, 0, 0, 0.4, 0, 0, 0, 0, 1.1], GROOVE_STRIDE);
    wall.begin({ lanes: lanes(), seaAt: () => 0 });
    wall.at(3, 5);
    wall.put(0, from);
    wall.put(1, from);
    expect([...wall.slices.subarray(0, from.length)]).toEqual([...from]);
    expect([...wall.ways.slice(0, 4)].map((v) => +v.toFixed(5))).toEqual([0.6, 0.8, 1, 1]);
    expect(wall.own).toBe(5);
    expect([...wall.ups.slice(0, 4)]).toEqual([0, 1, 0, 0]);
    expect(wall.far(from, 0, 1)).toBeCloseTo(Math.SQRT2, 5);
  });

  /** One wave along shore, its crest at z 0, its shape at a share of 0.9 in the middle and none in the outer three lanes; the array begins at `from`. */
  const waveFrom = (from: number, count: number) => {
    const data = lanes();
    data[0] = from; data[1] = count;
    for (let n = 0; n < count; n += 1) {
      const x = from + n * STEEP_LANE_SPACING, g = 0.9 * Math.max(0, Math.min(1, (12 - Math.abs(x)) / 6));
      const lane = { zc: 0, L: 9, m: 4, top: 1.7, low: -0.5, d: 0, g, c: 6 };
      lane.d = steepForward(lane, 0.5);
      writeLane(data, STEEP_HEAD + n * STEEP_LANE_STRIDE, lane);
    }
    new SteepOrder().rank(data);
    return data;
  };
  const drawn = (data: Float32Array) => {
    const map = new SteepMap(data), stack = new SteepStack(), out = { z: 0, y: 0 };
    const sea = (z: number) => (z < 0 ? 1.7 : z > 9 ? -0.5 : 0.6 + 1.1 * Math.cos((Math.PI * z) / 9));
    return {
      place: (x: number, own: number) => { stack.at(map, x); return { ...stack.put(own, sea(own), out) }; },
      seaAt: (_x: number, z: number) => sea(z),
    };
  };

  it('hangs a slice on the water that is drawn under it, and measures along the wall', () => {
    const data = waveFrom(-20, 21), { place, seaAt } = drawn(data), wall = new GrooveOnWall(), from = new Float32Array(20 * GROOVE_STRIDE);
    let long = 0, before = place(0, 2);
    for (let n = 0; n < 20; n += 1) {
      const at = place(0, 2 + n * 0.25);
      long += Math.hypot(at.z - before.z, at.y - before.y);
      before = at;
      from.set([0, at.z, 0, 1, 0, 0, 0.4], n * GROOVE_STRIDE);
    }
    wall.begin({ lanes: data, seaAt });
    let far = 0;
    for (let n = 0; n < 20; n += 1) {
      wall.put(n, from);
      expect(wall.slices[n * GROOVE_STRIDE + 1]).toBeCloseTo(2 + n * 0.25, 2);
      if (n) far += wall.far(from, n, n - 1);
    }
    expect(far).toBeGreaterThan(0.95 * long);
    expect(far).toBeLessThan(1.05 * long);
  });

  it('counts the way across the wall evenly, also where the wall draws the sea together', () => {
    const data = waveFrom(-20, 21), { place, seaAt } = drawn(data), wall = new GrooveOnWall(), from = new Float32Array(30 * GROOVE_STRIDE);
    wall.begin({ lanes: data, seaAt });
    let long = 0, before = place(0, 0.5);
    const arcs = [0];
    for (let n = 0; n < 30; n += 1) {
      const at = place(0, 0.5 + n * 0.28);
      if (n) arcs.push(long += Math.hypot(at.z - before.z, at.y - before.y));
      before = at;
      from.set([0, at.z, 1, 0, 0, 0, 0.4], n * GROOVE_STRIDE);
      wall.put(n, from);
    }
    // From one slice to all places within 1.2 m of it: never standing still. Round the small shoulder at the top, where all of the turn lies at one end, a sixth is missing.
    for (let a = 0; a < 30; a += 1) for (let b = a + 1; b < 30 && arcs[b] - arcs[a] < 1.2; b += 1) {
      const far = wall.far(from, a, b), arc = arcs[b] - arcs[a];
      expect(far / arc, `${a} to ${b}`).toBeGreaterThan(0.8);
      expect(far / arc, `${a} to ${b}`).toBeLessThan(1.1);
      if (b > a + 1) expect(far).toBeGreaterThan(wall.far(from, a, b - 1));
    }
  });

  it('stays as it is when a strip\'s edge goes on by 2 m', () => {
    const at = [8.4, 3, 0.6, 0.8, 0, 0, 0.4], from = new Float32Array(GROOVE_STRIDE);
    from.set(at);
    const seen = [waveFrom(-16, 17), waveFrom(-18, 18), waveFrom(-20, 21)].map((data) => {
      const wall = new GrooveOnWall();
      wall.begin({ lanes: data, seaAt: drawn(data).seaAt });
      wall.put(0, from);
      return [wall.slices[1], ...wall.ways.slice(0, 4), ...wall.ups.slice(0, 4)];
    });
    for (const other of seen.slice(1)) other.forEach((v, i) => expect(v).toBeCloseTo(seen[0][i], 4));
  });
});
