import { describe, expect, it } from 'vitest';
import { STEEP_AHEAD, STEEP_BACK, STEEP_FLOATS, STEEP_HEAD, STEEP_LANES, STEEP_LANE_STRIDE, STEEP_SLOT_FLOATS, SteepMap, SteepStack, emptyLane, steepForward, steepHeight, steepPlace, steepReach, writeLane, STEEP_TOP_HEIGHTS } from '../wave/steepMap';
import { SteepOrder } from '../wave/steepOrder';
import { STEEP_HALF_PACE, SteepPatch, carryTouch, emptyTouch, type SteepTouch, type SteepUnder, carries } from './SteepPatch';
import { STEEP_CELL } from './PhysicalSurfWater';
import { createWaterSample } from './SurfWater';

const DEG = 180 / Math.PI;
const C = 6.5, FRONT = -1, H = 2;

/** A sea made by hand: a wave `H` m high with its crest at an angle to the shore, running in at `C` m/s, a small swell on it; the white's end at x −1. */
class Sea implements SteepUnder {
  time = 0;
  crest(x: number): number { return -100 + C * this.time - 0.4 * x; }
  eta(x: number, z: number): number {
    const u = z - this.crest(x);
    return -0.3 + H / Math.cosh(u / 4.5) ** 2 + 0.05 * Math.sin(0.8 * x + 0.5 * z);
  }
  surface(x: number, z: number, out: { height: number; slopeX: number; slopeZ: number; rate: number }): void {
    const e = 1e-4, was = this.time;
    out.height = this.eta(x, z);
    out.slopeX = (this.eta(x + e, z) - this.eta(x - e, z)) / (2 * e);
    out.slopeZ = (this.eta(x, z + e) - this.eta(x, z - e)) / (2 * e);
    this.time = was + e; const next = this.eta(x, z);
    this.time = was - e; out.rate = (next - this.eta(x, z)) / (2 * e);
    this.time = was;
  }
  flow(_x: number, _z: number, out: { x: number; z: number }): void { out.x = 0.1; out.z = -0.8; }
  bed(_x: number, _z: number): number { return -1.7; }
  /** The lanes over it; `grown` the share of the whole shape. */
  lanes(grown = 1): Float64Array {
    const data = new Float64Array(STEEP_FLOATS), x0 = FRONT - 1 - 20;
    data.set([x0, STEEP_LANES, -200, 200, FRONT, -1, 7], 0);
    for (let n = 0; n < STEEP_LANES; n += 1) {
      const x = x0 + 2 * n, ahead = FRONT - x, lane = { ...emptyLane(), zc: this.crest(x), L: 8.5, m: 4, top: H - 0.3, low: -0.28, c: C };
      lane.g = n < 3 || n > STEEP_LANES - 4 ? 0 : grown * steepReach(ahead);
      lane.d = steepForward(lane, 0.5);
      writeLane(data, STEEP_HEAD + n * STEEP_LANE_STRIDE, lane);
    }
    return data;
  }
}

function wall({ grown = 1, grows = 0 } = {}) {
  const sea = new Sea(), patch = new SteepPatch(sea), dt = 1 / 60;
  const step = (time: number, share = grown + grows * time) => {
    sea.time = time - dt; const before = sea.lanes(Math.min(1, Math.max(0, share - grows * dt)));
    sea.time = time; patch.set(sea.lanes(Math.min(1, Math.max(0, share))), before, dt);
  };
  step(0);
  return { sea, patch, step };
}

/** The place in the sea that a touch's water is from: through the wave behind, where there is one. */
const sourceOf = (touch: SteepTouch): number => (touch.stacked ? sourceOf(touch.rear!) : touch.sourceZ);

/** What a body gets at (x, y, z), `offset` s from the step's moment, of the water that `touch` found there: its depth, the slopes in degrees, the flow. */
function felt(sea: Sea, patch: SteepPatch) {
  const sample = createWaterSample(), own = { height: 0, slopeX: 0, slopeZ: 0, rate: 0 }, flow = { x: 0, z: 0 };
  return (touch: SteepTouch | undefined, x: number, y: number, z: number, offset = 0): number[] => {
    const zs = touch ? sourceOf(touch) : z;
    sea.surface(x, zs, own); sea.flow(x, zs, flow);
    const size = Math.hypot(own.slopeX, 1, own.slopeZ);
    Object.assign(sample, { surfaceY: own.height + own.rate * offset, slopeX: own.slopeX, slopeZ: own.slopeZ, normalX: -own.slopeX / size, normalY: 1 / size, normalZ: -own.slopeZ / size, flowX: flow.x, flowY: own.rate, flowZ: flow.z, waterDepth: 2 });
    if (touch) patch.apply(touch, sample);
    return [sample.surfaceY - y, Math.atan(sample.slopeX) * DEG, Math.atan(sample.slopeZ) * DEG, sample.flowX, sample.flowY, sample.flowZ];
  };
}
/** The same, each place worked out for itself. */
function asked(sea: Sea, patch: SteepPatch) {
  const touch = emptyTouch(), feel = felt(sea, patch);
  return (x: number, y: number, z: number): number[] => feel(patch.touch(x, y, z, 0, touch) ? touch : undefined, x, y, z);
}
const FELT = ['depth, m', 'slope along, degrees', 'slope across', 'water along, m/s', 'water up', 'water in'],
  // What a step may be: the drawn surface itself has a crease of under a degree along its crest, where the shape begins.
  FLOOR = [0.002, 1, 1, 0.02, 0.02, 0.02];

describe('the steep face as a body feels it', () => {
  it('reckons the water from the half height with `halfPace`: slower up the wall where the crest runs ahead of it, and square to the wall just as before', () => {
    const felt = (halfPace: boolean, past: number) => {
      const sea = new Sea(), patch = new SteepPatch(sea), dt = 1 / 60, out: number[][] = [];
      patch.halfPace = halfPace;
      // The crest runs 1.5 m/s forward over the face: every lane's half height comes that much nearer to it.
      const lanes = (time: number) => { sea.time = time; const data = sea.lanes(); for (let n = 0; n < STEEP_LANES; n += 1) data[STEEP_HEAD + n * STEEP_LANE_STRIDE + 2] -= 1.5 * time; return data; };
      patch.set(lanes(0), lanes(-dt), dt, past ? lanes(-past) : undefined, past);
      sea.time = 0;
      for (const ahead of [-0.5, 0.5, 1.5, 3, 5, 7]) { const x = FRONT - 3, z = sea.crest(x) + ahead, t = emptyTouch(); if (patch.touch(x, patch.heightAt(x, z) - 0.05, z, 0, t)) out.push([t.up, t.square, t.flowX * t.normalX + t.flowY * t.normalY + t.flowZ * t.normalZ, t.deep, t.pace, t.runs]); }
      return out;
    };
    const today = felt(false, STEEP_HALF_PACE), half = felt(true, STEEP_HALF_PACE), fresh = felt(true, 0);
    expect(half.length).toBeGreaterThan(4);
    half.forEach(([up, square, normal, deep, pace, runs], i) => {
      expect(up).toBeLessThan(today[i][0] - 1);
      expect([square, deep, pace]).toEqual([today[i][1], today[i][3], today[i][4]]);
      expect(normal).toBeCloseTo(today[i][2], 12);
      expect(pace - runs).toBeCloseTo(1.5, 5);
      // A wall that has no past yet reads the last step alone.
      expect(fresh[i][0]).toBeCloseTo(up, 5);
    });
  });

  it('lets water that is too slow for the top go nearly with the wall: 0.17 of the half height\'s pace, a tenth of the pace without `halfPace`', () => {
    for (const [halfPace, least] of [[false, 0.1], [true, 0.17]] as const) {
      const sea = new Sea(), patch = new SteepPatch(sea), t = emptyTouch(), slow = 5;
      patch.halfPace = halfPace;
      // A wave of 1.7 m that comes in at 5 m/s: its water gets 1.3 m up.
      const lanes = (time: number) => { const data = sea.lanes(); for (let n = 0; n < STEEP_LANES; n += 1) data[STEEP_HEAD + n * STEEP_LANE_STRIDE] += slow * time; return data; };
      patch.set(lanes(0), lanes(-1 / 60), 1 / 60, lanes(-STEEP_HALF_PACE), STEEP_HALF_PACE);
      const x = FRONT - 3, z = sea.crest(x) + 0.9;
      expect(patch.touch(x, patch.heightAt(x, z) - 0.02, z, 0, t)).toBe(true);
      expect(t.energy).toBeLessThan((least * slow) ** 2);
      expect(t.up).toBeCloseTo(least * slow, 4);
    }
  });

  // The water adviser's two computed waves over 1.70 m of water, their face at 60 to 80 degrees (2026-12-26): how fast the water climbs, m/s, by share of the height.
  it('with `facePace` lets the water up a wall of 2 m in 1.70 m of water climb as up a real one, a low one as it did, and over deep water changes no bit', () => {
    const REAL = [[0.1, 5.6], [0.3, 4.7], [0.5, 3.6], [0.7, 2.5], [0.8, 1.8], [0.9, 1.0]] as const;
    const climbs = (facePace: boolean, { crest, high, flow, runs, still }: { crest: number; high: number; flow: number; runs: number; still: number }): SteepTouch[] => {
      class Straight extends Sea {
        crest(): number { return -100 + runs * this.time; }
        flow(_x: number, _z: number, out: { x: number; z: number }): void { out.x = 0; out.z = flow; }
        bed(): number { return -still; }
      }
      const sea = new Straight(), patch = new SteepPatch(sea);
      Object.assign(patch, { halfPace: true, facePace });
      const lanes = (time: number) => { sea.time = time; const data = sea.lanes(); for (let n = 0; n < STEEP_LANES; n += 1) { data[STEEP_HEAD + n * STEEP_LANE_STRIDE + 3] = crest; data[STEEP_HEAD + n * STEEP_LANE_STRIDE + 4] = crest - high; } return data; };
      patch.set(lanes(0), lanes(-1 / 60), 1 / 60, lanes(-STEEP_HALF_PACE), STEEP_HALF_PACE);
      sea.time = 0;
      return REAL.map(([share]) => {
        let foot = -100 + 12, top = -100 + 0.2;
        for (let n = 0; n < 40; n += 1) { const z = 0.5 * (foot + top); if (patch.heightAt(FRONT - 3, z) > crest - (1 - share) * high) top = z; else foot = z; }
        const t = emptyTouch();
        expect(patch.touch(FRONT - 3, patch.heightAt(FRONT - 3, foot), foot, 0, t)).toBe(true);
        return t;
      });
    };
    // Big's high wall, as measured: the crest 1.76 m over still water, the water ahead going out at 0.3 m/s, the half height at 6.6 m/s.
    const high = { crest: 1.76, high: 2, flow: -0.3, runs: 6.6, still: 1.7 }, half = climbs(false, high), face = climbs(true, high);
    REAL.forEach(([share, real], i) => expect(Math.abs(face[i].up - real), `at ${share} of the height`).toBeLessThan(0.3));
    expect(half[4].up - face[4].up).toBeGreaterThan(2);
    expect(face[0].runs).toBeCloseTo(-0.3 + Math.sqrt(9.81 * 3.46), 9);
    // The wall is where it was and travels as it did.
    face.forEach((t, i) => expect([t.y, t.z, t.pace, t.square, t.bend, t.normalY, t.normalZ]).toEqual([half[i].y, half[i].z, half[i].pace, half[i].square, half[i].bend, half[i].normalY, half[i].normalZ]));
    // Square to this fast wall the water goes exactly as the wall does, with the one pace and with the other: only how fast it runs along the wall changes.
    for (const t of [...half, ...face]) {
      expect(t.square).toBeGreaterThan(2);
      expect(t.flowX * t.normalX + t.flowY * t.normalY + t.flowZ * t.normalZ).toBeCloseTo(t.square, 12);
    }
    // A low one: under 0.8 of the still depth the sea runs its waves in like real ones, this one a tenth of a metre a second faster.
    // (At 0.9 of the height, where the water has hardly any speed left, that tenth is 0.4 m/s.)
    const low = { crest: 0.95, high: 1.4, flow: -1.1, runs: 4.1, still: 1.7 }, was = climbs(false, low);
    climbs(true, low).slice(0, 5).forEach(({ up, runs }, i) => { expect(was[i].up - up).toBeLessThan(0.3); expect(was[i].runs - runs).toBeLessThan(0.3); });
    const deep = { ...high, still: 20 };
    expect(climbs(true, deep)).toEqual(climbs(false, deep));
  });

  it('leaves the sea alone where there is none of the shape, and outside its lanes', () => {
    const none = wall({ grown: 0 }), some = wall(), touch = emptyTouch();
    for (let x = -30; x < 30; x += 1.7) for (let z = -120; z < -70; z += 1.3) {
      expect(none.patch.touch(x, 0.3, z, 0, touch)).toBe(false);
      expect(none.patch.heightAt(x, z)).toBeNaN();
    }
    for (const [x, z] of [[-30, -100], [30, -100], [-2, -99.2 - STEEP_BACK - 0.01], [-2, -99.2 + 8.5 + STEEP_AHEAD + 0.01]]) expect(some.patch.touch(x, 0.3, z, 0, touch), `${x}, ${z}`).toBe(false);
  });

  it('stands where the drawn face stands, with its slope', () => {
    const { sea, patch } = wall(), touch = emptyTouch(), lane = emptyLane(), p = { z: 0, q: 0, w: 0 };
    const drawn = (x: number, u: number): [number, number, number] => {
      patch.map.laneAt(0, x, lane);
      steepPlace(lane, u, p);
      return [x, steepHeight(lane, p, sea.eta(x, lane.zc + u)), p.z];
    };
    let off = 0, turned = 0, most = 0;
    for (let x = -13.3; x < 8; x += 0.9) for (let u = -8.7; u < 19; u += 0.31) {
      const [, y, z] = drawn(x, u);
      if (!patch.touch(x, y, z, 0, touch)) continue;
      off = Math.max(off, Math.abs(touch.deep), Math.abs(touch.surfaceY - y), Math.abs(patch.heightAt(x, z) - y));
      const e = 1e-3, a = drawn(x, u - e), b = drawn(x, u + e), c = drawn(x - e, u), d = drawn(x + e, u);
      const s = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], t = [d[0] - c[0], d[1] - c[1], d[2] - c[2]];
      const n = [s[1] * t[2] - s[2] * t[1], s[2] * t[0] - s[0] * t[2], s[0] * t[1] - s[1] * t[0]], size = Math.hypot(n[0], n[1], n[2]);
      turned = Math.max(turned, Math.acos(Math.min(1, (n[0] * touch.normalX + n[1] * touch.normalY + n[2] * touch.normalZ) / size)) * DEG);
      most = Math.max(most, Math.acos(touch.normalY) * DEG);
    }
    expect(off).toBeLessThan(1e-4);
    expect(turned).toBeLessThan(0.5);
    expect(most).toBeGreaterThan(77);
  });

  it('measures how deep a point is square to the wall', () => {
    const { patch } = wall(), touch = emptyTouch(), again = emptyTouch();
    // On the face, high enough for 60 degrees.
    const lane = emptyLane(), p = { z: 0, q: 0, w: 0 };
    patch.map.laneAt(0, -2, lane);
    steepPlace(lane, 3.4, p);
    expect(patch.touch(-2, lane.low + (lane.top - lane.low) * p.q, p.z, 0, touch)).toBe(true);
    const { y, z, normalX: nx, normalY: ny, normalZ: nz } = touch;
    expect(Math.acos(ny) * DEG).toBeGreaterThan(55);
    for (const deep of [0.05, 0.2, 0.4]) {
      patch.touch(-2 - deep * nx, y - deep * ny, z - deep * nz, 0, again);
      expect(again.deep, `${deep} m`).toBeCloseTo(deep, 2);
      expect(again.surfaceY - (y - deep * ny)).toBeCloseTo(deep * ny, 2);
    }
  });

  it('is as sane a hair ahead of its crest as anywhere, and so is what is carried from there to the points beside it', () => {
    // On 30 December a corner of a drifting board hung 37 cm over a crest, 1.4 thousandths of a millimetre ahead of it: the wall there turned by 550,000 radians
    // a second, the water of the next point stood 3.8 km high, and the board was gone.
    const { sea, patch } = wall({ grows: 0.15 }), x = FRONT - 3, there = emptyTouch(), carried = emptyTouch(), own = emptyTouch();
    const lane = emptyLane(); new SteepMap(sea.lanes()).laneAt(0, x, lane);
    const crest = lane.zc + lane.d, y = patch.heightAt(x, crest) + 0.37;
    // Whether the search for such a place ends on the one side of the crest or on the other hangs on every hair: 350 distances, from a hundredth of a millimetre down.
    for (let e = -12; e <= -5; e += 0.02) {
      const z = crest + 10 ** e, where = `${z - crest} m ahead`;
      expect(patch.touch(x, y, z, 0, there), where).toBe(true);
      expect(Math.abs(there.turns01), where).toBeLessThan(10);
      expect(Math.abs(there.moveZ), where).toBeLessThan(10);
      for (const [dx, dy, dz] of [[0.01, 0.003, -0.037], [-0.02, -0.03, 0.04]]) {
        expect(carryTouch(there, dx, dy, dz, 0, carried), where).toBe(true);
        patch.touch(x + dx, y + dy, z + dz, 0, own);
        expect(Math.abs(carried.surfaceY - own.surfaceY), where).toBeLessThan(0.02);
        // (The round shoulder turns the water by a few degrees on the way: up to half a metre a second.)
        for (const key of ['flowX', 'flowY', 'flowZ'] as const) expect(Math.abs(carried[key] - own[key]), `${where}: ${key}`).toBeLessThan(1);
        // A 250th of a second on it is the same water still.
        expect(carryTouch(there, dx, dy, dz, 0.004, own), where).toBe(true);
        expect(Math.abs(own.surfaceY - carried.surfaceY), where).toBeLessThan(0.02);
      }
    }
  });

  it('moves the water square to the wall as the wall moves, while it stands and while it grows', () => {
    for (const grows of [0, 0.8, -0.8]) {
      const { patch, step } = wall({ grown: 0.6, grows }), touch = emptyTouch(), next = emptyTouch(), h = 1e-3;
      for (const [x, u] of [[-3, 1.8], [-3, 3], [-3, 5], [-6, 4], [-9, 4], [0.5, 2.5], [-3, 12], [-3, -4]]) {
        step(0.4);
        // A point on the surface itself.
        const lane = emptyLane(), p = { z: 0, q: 0, w: 0 };
        patch.map.laneAt(0, x, lane);
        steepPlace(lane, u, p);
        const z = p.z, y = patch.heightAt(x, z);
        expect(patch.touch(x, y, z, 0, touch)).toBe(true);
        // How fast the nearest surface comes at a point that stays where it is.
        patch.touch(x, y, z, -h, next);
        expect((touch.deep - next.deep) / h, `growing ${grows} at ${x}, ${u} m ahead`).toBeCloseTo(touch.square, 1);
        expect(touch.flowX * touch.normalX + touch.flowY * touch.normalY + touch.flowZ * touch.normalZ).toBeCloseTo(touch.square, 9);
      }
    }
  });

  it('gives a body no water faster than the wave, and none that jumps', () => {
    const { sea, patch } = wall({ grown: 0.9 }), at = asked(sea, patch);
    const paths: [string, (s: number) => [number, number, number]][] = [
      ['across shore, 0.2 m under the trough', (s) => [-3, -0.5, -115 + 40 * s]],
      ['along the shore on the face', (s) => { const x = -24 + 48 * s; return [x, 0.3, sea.crest(x) + 4.5]; }],
      ['down the face', (s) => [-3, 1.6 - 2 * s, -96.5 + 3 * s]],
    ];
    let fastest = 0;
    for (const [name, path] of paths) {
      // A wall changes quickly over 5 mm; a jump is what stays as large when the steps are made eight times shorter.
      const change = (N: number): number[] => {
        let last = at(...path(0));
        const most = [0, 0, 0, 0, 0, 0];
        for (let n = 1; n <= N; n += 1) {
          const now = at(...path(n / N));
          now.forEach((v, i) => { most[i] = Math.max(most[i], Math.abs(v - last[i])); });
          fastest = Math.max(fastest, Math.hypot(now[3], now[4], now[5]));
          last = now;
        }
        return most;
      };
      const wide = change(8000), fine = change(64000);
      fine.forEach((v, i) => expect(v, `${name}: ${FELT[i]}, ${wide[i].toFixed(4)} at 5 mm`).toBeLessThan(Math.max(FLOOR[i], 0.3 * wide[i])));
    }
    expect(fastest).toBeLessThan(C + 1);
  });

  it('comes in and goes out without a jump in time', () => {
    for (const grows of [1, -1]) for (const [ahead, y] of [[1, 1.2], [3, 0.5], [5, 0.1], [8, -0.3], [-3, 1]]) {
      // The point travels with the wave; the shape grows from nothing to 0.6 of the whole, or fades from there, in 0.6 s and is still outside that.
      const change = (dt: number): number[] => {
        const sea = new Sea(), patch = new SteepPatch(sea), at = asked(sea, patch), most = [0, 0, 0, 0, 0, 0];
        const share = (t: number) => (grows > 0 ? Math.min(0.6, Math.max(0, t - 0.1)) : Math.min(0.6, Math.max(0, 0.7 - t)));
        let last: number[] | undefined;
        for (let t = 0; t < 0.9; t += dt) {
          sea.time = t - dt; const before = sea.lanes(share(t - dt));
          sea.time = t; patch.set(sea.lanes(share(t)), before, dt);
          const now = at(-3, y, sea.crest(-3) + ahead);
          if (last) now.forEach((v, i) => { most[i] = Math.max(most[i], Math.abs(v - last![i])); });
          last = now;
        }
        return most;
      };
      const wide = change(1 / 60), fine = change(1 / 480);
      // The shape's own growing starts and stops at once here, so the water's speed square to it does too; the sea's tracker eases it.
      fine.forEach((v, i) => { if (i < 3) expect(v, `${grows > 0 ? 'in' : 'out'}, ${ahead} m ahead: ${FELT[i]}, ${wide[i].toFixed(4)} a step`).toBeLessThan(Math.max(FLOOR[i], 0.3 * wide[i])); else expect(v, FELT[i]).toBeLessThan(1.2); });
    }
  });

  it('lets a small mass without friction slide up the wall and down again, and takes nothing from it', () => {
    const { patch, step } = wall(), touch = emptyTouch(), dt = 1 / 3840, stiff = 4e5;
    // Seen from the wave it comes at the wall with 4.6 m/s: high enough for a metre.
    const p = [-3, 0, -90], v = [0, 0, C - 4.6];
    step(0);
    p[1] = patch.heightAt(p[0], p[2]);
    let highest = -Infinity, off = 0, first = Number.NaN, turned = false;
    for (let n = 0; n < 3840 * 2.4; n += 1) {
      if (n % 64 === 0) step(n * dt);
      const hit = patch.touch(p[0], p[1], p[2], (n % 64) * dt, touch), push = hit && touch.deep > 0 ? stiff * touch.deep : 0;
      const energy = 0.5 * (v[0] ** 2 + v[1] ** 2 + (v[2] - C) ** 2) + 9.81 * p[1] + (push > 0 ? 0.5 * stiff * touch.deep ** 2 : 0);
      if (n === 0) first = energy;
      off = Math.max(off, Math.abs(energy / first - 1));
      if (p[1] > highest) highest = p[1]; else if (p[1] < highest - 0.6) turned = true;
      v[0] += push * touch.normalX * dt; v[1] += (push * touch.normalY - 9.81) * dt; v[2] += push * touch.normalZ * dt;
      for (let i = 0; i < 3; i += 1) p[i] += v[i] * dt;
      if (turned && p[2] - (-100 + C * n * dt - 0.4 * p[0]) > 9) break;
    }
    expect(highest).toBeGreaterThan(0.6);
    expect(turned).toBe(true);
    expect(off).toBeLessThan(0.02);
  });

  it('floats a thing at rest in the wave by its weight and the turn of the water', () => {
    const { patch } = wall(), touch = emptyTouch(), lane = emptyLane(), p = { z: 0, q: 0, w: 0 };
    patch.map.laneAt(0, -2, lane);
    for (const u of [2, 3, 4]) {
      steepPlace(lane, u, p);
      const y = lane.low + (lane.top - lane.low) * p.q;
      patch.touch(-2, y, p.z, 0, touch);
      // The hollow bend's radius is 1.11 heights; the crest runs at 22 degrees to the shore, so the bend is met a little wider.
      expect(1 / touch.bend, `${u} m ahead`).toBeGreaterThan(1.7);
      expect(1 / touch.bend, `${u} m ahead`).toBeLessThan(3.2);
      expect(touch.buoyancy).toBeCloseTo(touch.normalY + (touch.up ** 2 * touch.bend) / 9.81, 6);
      expect(touch.up).toBeLessThan(C + 1);
    }
  });
});

/** Two of those waves, the second `apart` m behind the first at x 0; `rear` and `front` their shares of the whole shape, and `order` which slot each has. */
class TwoWaves extends Sea {
  /** Which goes before the other, kept from one moment to the next as in the game. */
  private readonly ranks = new SteepOrder();
  constructor(readonly apart: number, readonly shares: readonly [front: number, rear: number], readonly order: readonly [number, number] = [0, 1], readonly cross = 0.1) { super(); }
  crestOf(wave: number, x: number): number { return -100 - wave * this.apart + (C + 0.4 * wave) * this.time - (0.4 - this.cross * wave) * x; }
  override eta(x: number, z: number): number {
    return -0.3 + 0.05 * Math.sin(0.8 * x + 0.5 * z) + [0, 1].reduce((high, wave) => high + (H - 0.4 * wave) / Math.cosh((z - this.crestOf(wave, x)) / 3.5) ** 2, 0);
  }
  override lanes(): Float64Array {
    const data = new Float64Array(STEEP_FLOATS), x0 = FRONT - 1 - 20;
    this.shares.forEach((share, wave) => {
      if (share === 0) return;
      const head = this.order[wave] * STEEP_SLOT_FLOATS;
      data.set([x0, STEEP_LANES, -200, 200, FRONT, -1, 7 + wave], head);
      for (let n = 0; n < STEEP_LANES; n += 1) {
        const x = x0 + 2 * n, lane = { ...emptyLane(), zc: this.crestOf(wave, x), L: 6.5, m: 3, top: H - 0.3 - 0.4 * wave, low: -0.28, c: C };
        lane.g = n < 3 || n > STEEP_LANES - 4 ? 0 : share * steepReach(FRONT - x);
        lane.d = steepForward(lane, 0.5);
        writeLane(data, head + STEEP_HEAD + n * STEEP_LANE_STRIDE, lane);
      }
    });
    this.ranks.rank(data);
    return data;
  }
  /** The board's wall over them. */
  patch(): SteepPatch {
    const patch = new SteepPatch(this), dt = 1 / 60;
    this.time = -dt; const before = this.lanes();
    this.time = 0; patch.set(this.lanes(), before, dt);
    return patch;
  }
}

describe('what a point found of the steep face, carried on to those near it', () => {
  it('is within half a millimetre and a tenth of a degree also where the nearest surface goes over to the water straight above, but for the few places where it does so fast', () => {
    const { sea, patch } = wall(), feel = felt(sea, patch), from = emptyTouch(), exact = emptyTouch(), on = emptyTouch();
    const deep: number[] = [], turned: number[] = [], faster: number[] = [];
    let over = 0, left = 0;
    for (let n = 0; n < 6000; n += 1) {
      const x = -12 + (n * 0.618034 % 1) * 9, z = sea.crest(x) - 1 + (n * 0.754878 % 1) * 10, y = patch.heightAt(x, z, 0) + 0.1 - 0.7 * (n * 0.41421 % 1);
      const [dx, dy, dz] = [0.32472, 0.83929, 0.22074].map((step) => STEEP_CELL.riding * ((n * step % 1) - 0.5));
      if (!patch.touch(x, y, z, 0, from) || from.shoulder || !(from.above > 0.001 && from.above < 0.999)) continue;
      over += 1;
      if (!carries(from, 2 * STEEP_CELL.riding) || !carryTouch(from, dx, dy, dz, 0, on)) { left += 1; continue; }
      if (!patch.touch(x + dx, y + dy, z + dz, 0, exact)) continue;
      const is = feel(exact, x + dx, y + dy, z + dz), got = feel(on, x + dx, y + dy, z + dz), up = exact.normalY;
      deep.push(Math.abs(got[0] - is[0]) * up);
      turned.push(Math.acos(Math.min(1, on.normalX * exact.normalX + on.normalY * exact.normalY + on.normalZ * exact.normalZ)) * DEG);
      faster.push(Math.hypot(got[3] - is[3], got[4] - is[4], got[5] - is[5]));
    }
    const most = (v: number[], q: number): number => v.sort((a, b) => a - b)[Math.floor(q * v.length)];
    expect(over).toBeGreaterThan(600);
    expect(left).toBeLessThan(0.05 * over);
    expect(most(deep, 0.9)).toBeLessThan(0.0003);
    expect(most(turned, 0.9)).toBeLessThan(0.06);
    expect(most(faster, 0.9)).toBeLessThan(0.015);
    expect(most(deep, 0.99)).toBeLessThan(0.001);
    expect(most(turned, 0.99)).toBeLessThan(0.15);
    expect(most(faster, 0.99)).toBeLessThan(0.03);
  });
});

describe('what a point found of the steep face, carried on through the step and along the crest', () => {
  it('leans no way: a board adds up what is always off to one side', () => {
    const { sea, patch, step } = wall({ grown: 0.6, grows: 0.8 }), from = emptyTouch(), exact = emptyTouch(), on = emptyTouch();
    step(0.1);
    // How far the mean may be off, m, rad, m/s and weights, half a step on with the wave and a hand's width along the crest.
    const least = { deep: 2e-5, normalX: 1e-4, normalY: 1e-4, normalZ: 1e-4, square: 1e-3, flowX: 1e-3, flowY: 1e-3, flowZ: 1e-3, buoyancy: 1e-3 }, fields = Object.keys(least) as (keyof typeof least)[];
    for (const [dt, way] of [[1 / 120, 0], [0, 0.03], [0, -0.03]]) {
      const off = fields.map(() => 0);
      let count = 0;
      for (let n = 0; n < 4000; n += 1) {
        const x = -12 + (n * 0.618034 % 1) * 9, z = sea.crest(x) + (n * 0.754878 % 1) * 7, t = -1 / 60, y = patch.heightAt(x, z, t) - 0.3 * (n * 0.41421 % 1);
        if (!patch.touch(x, y, z, t, from) || !carries(from, 0) || from.share < 0.5) continue;
        const dx = way * from.alongX, dy = way * from.alongY, dz = way * from.alongZ + from.pace * dt;
        if (!patch.touch(x + dx, y + dy, z + dz, t + dt, exact) || !carryTouch(from, dx, dy, dz, dt, on)) continue;
        count += 1;
        fields.forEach((field, k) => { off[k] += on[field] - exact[field]; });
      }
      expect(count).toBeGreaterThan(1000);
      if (process.env.SHOW) console.error(dt, way, count, fields.map((field, k) => `${field} ${(off[k] / count).toExponential(1)}`).join('  '));
      else fields.forEach((field, k) => expect(Math.abs(off[k] / count), `${field}, ${dt} s on, ${way} m along`).toBeLessThan(least[field]));
    }
  });
});

describe('how the wall turns along the crest', () => {
  it('is told of the side without the crease, where the wave comes to the height from which its steepest angle stays the same', () => {
    const sea = new Sea(), patch = new SteepPatch(sea), out = emptyTouch(), at = -7.9, round: number[] = [], squares: number[] = [];
    const lanes = (time: number) => {
      sea.time = time;
      const data = sea.lanes();
      for (let n = 0; n < STEEP_LANES; n += 1) { const o = STEEP_HEAD + n * STEEP_LANE_STRIDE; data[o + 3] = data[o + 4] + STEEP_TOP_HEIGHTS[1] + 0.06 * (data[0] + 2 * n - at) + 0.5 * time; }
      return data;
    };
    const before = lanes(-1 / 60);
    patch.set(lanes(0), before, 1 / 60);
    for (const x of [-0.4, -0.2, -0.04, -0.01, 0.01, 0.2, 0.4]) {
      const z = sea.crest(at + x) + 4.5;
      expect(patch.touch(at + x, patch.heightAt(at + x, z, 0) - 0.05, z, 0, out)).toBe(true);
      round.push(out.round); squares.push(out.squares);
    }
    expect(Math.max(...round) - Math.min(...round)).toBeLessThan(0.02);
    expect(Math.max(...squares) - Math.min(...squares)).toBeLessThan(0.2);
  });
});

describe('the top of the wall, kept for a step', () => {
  const FIELDS = ['surfaceY', 'normalX', 'normalY', 'normalZ', 'square', 'flowX', 'flowY', 'flowZ', 'accelX', 'accelY', 'accelZ', 'buoyancy', 'share', 'sourceZ', 'sourceY'] as const;
  /** How far the kept strip is from every place worked out, field by field, at places round the crest of the wave at hand from 15 cm over the water to 45 cm under it. */
  const strays = (sea: Sea, patch: SteepPatch, from: number, count = 5000) => {
    const exact = emptyTouch(), kept = emptyTouch(), off = Object.fromEntries(FIELDS.map((field) => [field, [] as number[]])) as Record<(typeof FIELDS)[number], number[]>;
    let asked = 0, missed = 0;
    for (let n = 0; n < count; n += 1) {
      const x = from + (n * 0.618034 % 1) * (-3 - from), t = -(n * 0.56984 % 1) / 60, z = sea.crest(x) + C * t + 0.6 + (n * 0.754878 % 1) * 2.2, y = patch.heightAt(x, z, t) + 0.15 - 0.6 * (n * 0.41421 % 1);
      if (!patch.touch(x, y, z, t, exact) || !(exact.shoulder || exact.turns)) continue;
      asked += 1;
      if (!patch.touchTop(patch.slot, x, y, z, t, kept)) { missed += 1; continue; }
      for (const field of FIELDS) off[field].push(Math.abs(kept[field] - exact[field]));
    }
    const most = (field: (typeof FIELDS)[number], q: number): number => off[field].sort((a, b) => a - b)[Math.min(off[field].length - 1, Math.floor(q * off[field].length))];
    return { asked, missed, most };
  };

  it('says what every place worked out says, whole, half grown and growing fast, with each pace of the water', () => {
    // (From where a lane has a quarter of the shape: before that its height is partly the sea's own, and that is told through the step without how its rise changes from place to place.)
    for (const { pace, from, ...shape } of [{ grown: 1, pace: 'own', from: -12 }, { grown: 0.5, pace: 'half', from: -10 }, { grown: 0.55, grows: 2, pace: 'half', from: -12 }, { grown: 0.8, pace: 'face', from: -12 }]) {
      const { sea, patch, step } = wall(shape);
      patch.halfPace = pace !== 'own'; patch.facePace = pace === 'face';
      step(0.1);
      const { asked, missed, most } = strays(sea, patch, from), where = JSON.stringify({ ...shape, pace });
      expect(asked, where).toBeGreaterThan(1500);
      expect(missed, where).toBe(0);
      for (const [field, usual, worst] of [
        ['surfaceY', 2e-5, 3e-4], ['normalX', 2e-4, 2e-3], ['normalY', 2e-4, 2e-3], ['normalZ', 2e-4, 2e-3], ['square', 3e-3, 0.01], ['flowX', 1e-3, 0.01], ['flowY', 1e-3, 0.01], ['flowZ', 1e-3, 0.01],
        ['accelX', 0.02, 0.1], ['accelY', 0.03, 0.2], ['accelZ', 0.02, 0.2], ['buoyancy', 3e-3, 0.02], ['share', 1e-5, 1e-3], ['sourceZ', 1e-4, 2e-3], ['sourceY', 1e-3, 3e-3],
      ] as const) {
        expect(most(field, 0.9), `${field}, ${where}`).toBeLessThan(usual);
        expect(most(field, 1), `${field} at the worst, ${where}`).toBeLessThan(worst);
      }
    }
  });

  it('takes the water at the foot at each moment: the sea tells it by its cells, and the foot goes from one to the next within a step', () => {
    const { sea, patch, step } = wall({ grown: 0.8 }), exact = emptyTouch(), kept = emptyTouch();
    // Such a cell ends where the foot stands a third of the step before its end; the place is in the middle of a strip.
    const x0 = -6.1, edge = sea.crest(x0) + 8.5 - C / 180;
    sea.flow = (x, z, out) => { out.x = 0.1; out.z = -0.8 - 4 * Math.max(0, z + 0.4 * (x - x0) - edge); };
    step(0);
    let most = 0;
    for (const t of [-1 / 60, -1 / 90, -1 / 120, -1 / 240, 0]) for (let ahead = -0.4; ahead < 1.2; ahead += 0.05) {
      const z = sea.crest(x0) + C * t + ahead, y = patch.heightAt(x0, z, t) - 0.03;
      expect(patch.touch(x0, y, z, t, exact)).toBe(true);
      expect(patch.touchTop(patch.slot, x0, y, z, t, kept)).toBe(true);
      most = Math.max(most, Math.hypot(kept.flowX - exact.flowX, kept.flowY - exact.flowY, kept.flowZ - exact.flowZ));
    }
    // (Straight from the step's one end to the other it was 0.4 m/s.)
    expect(most).toBeLessThan(0.05);
  });

  it('goes on without a jump over the crest, the end of the round shoulder and from strip to strip', () => {
    const { sea, patch } = wall({ grown: 0.8, grows: 1 }), exact = emptyTouch(), kept = emptyTouch();
    expect(patch.touch(-6, patch.heightAt(-6, sea.crest(-6) + 1.5) - 0.1, sea.crest(-6) + 1.5, 0, exact)).toBe(true);
    const { slot } = patch;
    // One millimetre on each time: in from 10 cm behind the crest, and along it over four strips.
    for (const [dx, dz, count] of [[0, 0.001, 900], [0.001, -0.0004, 800]]) {
      let last: number[] | undefined;
      for (let n = 0; n < count; n += 1) {
        const x = -6 + n * dx, z = sea.crest(-6) + (dx ? 1.75 : 1.4) + n * dz, y = patch.heightAt(x, z) - 0.05;
        expect(patch.touchTop(slot, x, y, z, 0, kept), `${n}`).toBe(true);
        expect(patch.touch(x, y, z, 0, exact, true)).toBe(true);
        // (The wall itself turns by up to a third of a degree in a millimetre: what the strip adds to that. Where the wall's turning changes at once, the strip does it a millimetre later: a tenth of a degree there.)
        const now = [kept.surfaceY - exact.surfaceY, kept.normalX - exact.normalX, kept.normalY - exact.normalY, kept.normalZ - exact.normalZ, 0.1 * (kept.flowY - exact.flowY), 0.1 * (kept.flowZ - exact.flowZ)];
        if (last) now.forEach((v, k) => expect(Math.abs(v - last![k]), `${n}, ${k}, ${dx}`).toBeLessThan(2e-3));
        last = now;
      }
    }
  });

  it('is not told where a second wave moves the water of the top too, nor beside the lanes', () => {
    const sea = new TwoWaves(9, [1, 0.6]), patch = sea.patch(), out = emptyTouch(), exact = emptyTouch();
    let two = 0;
    for (let x = -14; x < -2; x += 0.37) for (let z = -115; z < -90; z += 0.31) {
      const y = patch.heightAt(x, z) - 0.05;
      if (!patch.touch(x, y, z, 0, exact) || !exact.stacked || !exact.shoulder) continue;
      two += 1;
      expect(patch.touchTop(patch.slot, x, y, z, 0, out), `${x}, ${z}`).toBe(false);
    }
    expect(two).toBeGreaterThan(50);
    const one = wall();
    for (const x of [-60, 40]) expect(one.patch.touchTop(0, x, 1, one.sea.crest(x) + 1, 0, out)).toBe(false);
  });
});

describe('two waves whose strips lie over each other, as a body feels them', () => {
  const PAIRS: [apart: number, shares: [number, number]][] = [[9, [1, 0.6]], [13, [0.9, 0.9]], [13, [0.2, 1]], [17, [1, 1]]];

  it('stand where they are drawn, one surface with its own slope and its own movement', () => {
    const stack = new SteepStack(), at = { z: 0, y: 0 }, touch = emptyTouch(), h = 1e-4;
    let off = 0, turned = 0, moved = 0, asked = 0, stacked = 0;
    for (const [apart, shares] of PAIRS) {
      const sea = new TwoWaves(apart, shares), patch = sea.patch();
      for (const x of [-9, -3, 1]) for (let from = -100 - apart - 9; from < -80; from += 0.23) {
        stack.at(patch.map, x);
        stack.put(from, sea.eta(x, from), at);
        if (!patch.touch(x, at.y, at.z, 0, touch)) continue;
        asked += 1;
        if (touch.stacked) stacked += 1;
        off = Math.max(off, Math.abs(patch.heightAt(x, at.z) - at.y), Math.abs(sourceOf(touch) - from), Math.abs(patch.sourceAt(x, at.z) - from));
        const slope = (patch.heightAt(x, at.z + h) - patch.heightAt(x, at.z - h)) / (2 * h), along = (patch.heightAt(x + h, at.z) - patch.heightAt(x - h, at.z)) / (2 * h), size = Math.hypot(1, slope, along);
        turned = Math.max(turned, Math.acos(Math.min(1, (touch.normalY - slope * touch.normalZ - along * touch.normalX) / size)) * DEG);
        const rise = (patch.heightAt(x, at.z, h) - patch.heightAt(x, at.z, -h)) / (2 * h);
        moved = Math.max(moved, Math.abs(rise / size - touch.square));
      }
    }
    expect(asked).toBeGreaterThan(1500);
    expect(stacked).toBeGreaterThan(400);
    expect(off).toBeLessThan(1e-3);
    expect(turned).toBeLessThan(1);
    expect(moved).toBeLessThan(0.1);
  });

  it('are one water where their crests cross too: no step along the shore, and the board on what is drawn', () => {
    // The crests meet at x -3: on one side of it the one wave stands further out, on the other side the other.
    const stack = new SteepStack(), at = { z: 0, y: 0 }, e = 5e-5;
    let off = 0, drawn = 0, felt = 0, asked = 0;
    for (const [apart, cross, order] of [[-0.9, 0.3, [0, 1]], [0.9, -0.3, [0, 1]], [-0.9, 0.3, [2, 0]]] as const) {
      const sea = new TwoWaves(apart, [0.9, 0.6], order, cross), patch = sea.patch();
      const high = (x: number, z: number): number => { stack.at(patch.map, x); const from = stack.own(z); return stack.put(from, sea.eta(x, from), at).y; };
      for (let z = -112; z < -78; z += 0.21) {
        // (Past the strips' ends the patch has no height of its own.)
        for (const x of [-6, -3 - e, -3 + e, 0]) { const own = patch.heightAt(x, z); if (Number.isFinite(own)) { asked += 1; off = Math.max(off, Math.abs(own - high(x, z))); } }
        drawn = Math.max(drawn, Math.abs(high(-3 + e, z) - high(-3 - e, z)));
        const one = patch.heightAt(-3 - e, z), other = patch.heightAt(-3 + e, z);
        if (Number.isFinite(one) && Number.isFinite(other)) felt = Math.max(felt, Math.abs(other - one));
      }
    }
    expect(asked).toBeGreaterThan(1200);
    expect(off).toBeLessThan(1e-3);
    expect(drawn).toBeLessThan(1e-3);
    expect(felt).toBeLessThan(1e-3);
  });

  it('are the same whichever slot each has, and each alone to the last digit where the other does not reach', () => {
    const one = emptyTouch(), other = emptyTouch(), alone = emptyTouch();
    const both = new TwoWaves(13, [0.9, 0.9]).patch(), turned = new TwoWaves(13, [0.9, 0.9], [2, 0]).patch();
    for (let z = -120; z < -75; z += 0.7) {
      expect(both.touch(-3, 0.4, z, 0, one)).toBe(turned.touch(-3, 0.4, z, 0, other));
      expect(one).toEqual(other);
    }
    const front = new TwoWaves(50, [0.9, 0]), far = new TwoWaves(50, [0.9, 0.9]), single = front.patch(), two = far.patch();
    // (The same water under both: the wave far behind stands in the one sea as in the other.)
    for (let z = -108; z < -80; z += 0.7) {
      expect(two.touch(-3, 0.4, z, 0, one)).toBe(single.touch(-3, 0.4, z, 0, alone));
      expect({ ...one, rear: undefined }).toEqual({ ...alone, rear: undefined });
      expect(one.stacked).toBe(false);
    }
  });

  it('say the same to the last digit whatever was asked before, and whether all of a place is asked for or what a sample takes', () => {
    const all = emptyTouch(), here = emptyTouch(), fresh = emptyTouch();
    let stacked = 0;
    for (const [apart, shares] of PAIRS) {
      const sea = new TwoWaves(apart, shares), patch = sea.patch(), feel = felt(sea, patch);
      for (let n = 0; n < 160; n += 1) {
        // Now and then two of the places in a row have the same x, the same z or the same moment.
        const x = -9 + 0.4 * Math.floor(((n * 7) % 60) / 3), z = -100 - apart - 6 + ((n >> 1) * 5.3) % (apart + 22), offset = -0.004 * ((n >> 2) % 5), y = -0.4 + 0.3 * (n % 6);
        const found = new TwoWaves(apart, shares).patch().touch(x, y, z, offset, fresh);
        if (n % 3) patch.touch(x, y, z, offset, here, true);
        expect(patch.touch(x, y, z, offset, all)).toBe(found);
        expect(patch.touch(x, y, z, offset, here, true)).toBe(found);
        if (!found) continue;
        expect(all.stacked).toBe(fresh.stacked);
        if (all.stacked) { stacked += 1; expect(all).toEqual(fresh); } else expect({ ...all, rear: undefined }).toEqual({ ...fresh, rear: undefined });
        expect(feel(here, x, y, z, offset)).toEqual(feel(all, x, y, z, offset));
      }
    }
    expect(stacked).toBeGreaterThan(100);
  });

  it('are carried on together from one place to those near it: within 1 mm, a third of a degree and 0.06 m/s in 9 of 10', () => {
    const from = emptyTouch(), exact = emptyTouch(), on = emptyTouch(), deep: number[] = [], turned: number[] = [], faster: number[] = [];
    let asked = 0, carried = 0;
    for (const [apart, shares] of PAIRS) {
      const sea = new TwoWaves(apart, shares), patch = sea.patch(), feel = felt(sea, patch);
      for (let n = 0; n < 2500; n += 1) {
        const x = -14 + (n * 0.618034 % 1) * 12, z = -100 - apart - 8 + (n * 0.754878 % 1) * (apart + 22), t = -(n * 0.56984 % 1) / 60;
        const y = patch.heightAt(x, z, t) + 0.1 - 0.7 * (n * 0.41421 % 1), [dx, dy, dz] = [0.32472, 0.83929, 0.22074].map((step) => STEEP_CELL.riding * ((n * step % 1) - 0.5)), dt = Math.min(-t, (n * 0.86676 % 1) / 60);
        if (!patch.touch(x, y, z, t, from) || !from.stacked) continue;
        if (!carries(from, 2 * STEEP_CELL.riding) || !patch.touch(x + dx, y + dy, z + dz, t + dt, exact) || !exact.stacked) continue;
        asked += 1;
        if (!carryTouch(from, dx, dy, dz, dt, on)) continue;
        carried += 1;
        const is = feel(exact, x + dx, y + dy, z + dz, t + dt), got = feel(on, x + dx, y + dy, z + dz, t + dt), up = Math.cos(is[2] / DEG);
        deep.push(Math.abs(got[0] - is[0]) * up);
        turned.push(Math.hypot(got[1] - is[1], got[2] - is[2]));
        faster.push(Math.hypot(got[3] - is[3], got[4] - is[4], got[5] - is[5]));
      }
    }
    const most = (v: number[], q: number): number => v.sort((a, b) => a - b)[Math.floor(q * v.length)];
    expect(carried).toBeGreaterThan(2000);
    expect(carried / asked).toBeGreaterThan(0.95);
    expect(most(deep, 0.9)).toBeLessThan(0.001);
    expect(most(turned, 0.9)).toBeLessThan(0.33);
    expect(most(faster, 0.9)).toBeLessThan(0.06);
    expect(most(deep, 0.99)).toBeLessThan(0.006);
    expect(most(turned, 0.99)).toBeLessThan(0.7);
    expect(most(faster, 0.99)).toBeLessThan(0.2);
  });

  it('let the one behind hold a place while the one on top is only just born and has no share yet', () => {
    const born = new TwoWaves(9, [0.01, 1]), alone = new TwoWaves(9, [0, 1]).patch(), patch = new SteepPatch(born), dt = 1 / 60, one = emptyTouch(), two = emptyTouch();
    born.time = -dt; const before = born.lanes();
    for (let n = 0; n < STEEP_LANES; n += 1) before[STEEP_HEAD + n * STEEP_LANE_STRIDE + 6] = 0;
    born.time = 0; patch.set(born.lanes(), before, dt);
    for (let z = -108; z < -95; z += 0.7) {
      expect(alone.touch(-6, 0.4, z, -dt, one)).toBe(true);
      expect(patch.touch(-6, 0.4, z, -dt, two)).toBe(true);
      expect(two.deep).toBeCloseTo(one.deep, 6);
      expect(two.square).toBeCloseTo(one.square, 6);
    }
  });

  it('hand a body from the one to the other without a jump', () => {
    for (const [apart, shares] of PAIRS) {
      const sea = new TwoWaves(apart, shares), patch = sea.patch(), at = asked(sea, patch), rear = sea.crestOf(1, -3);
      const paths: [string, (s: number) => [number, number, number]][] = [
        ['across shore, 0.2 m under the trough', (s) => [-3, -0.5, -130 + 60 * s]],
        ['down the rear wall and up the front one\'s back', (s) => [-3, 1.2 - 1.6 * s, rear + 1 + (apart - 3) * s]],
        ['along the shore between the two', (s) => { const x = -22 + 44 * s; return [x, 0.2, sea.crestOf(1, x) + 4]; }],
      ];
      for (const [name, path] of paths) {
        const change = (N: number): number[] => {
          let last = at(...path(0));
          const most = [0, 0, 0, 0, 0, 0];
          for (let n = 1; n <= N; n += 1) { const now = at(...path(n / N)); now.forEach((v, i) => { most[i] = Math.max(most[i], Math.abs(v - last[i])); }); last = now; }
          return most;
        };
        const wide = change(6000), fine = change(48000);
        fine.forEach((v, i) => expect(v, `${apart} m apart, ${name}: ${FELT[i]}, ${wide[i].toFixed(4)} at 1 cm`).toBeLessThan(Math.max(FLOOR[i], 0.3 * wide[i])));
      }
    }
  });
});
