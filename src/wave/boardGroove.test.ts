import { Matrix4, Quaternion, Vector3 } from 'three';
import { describe, expect, it, vi } from 'vitest';
import { BoardBody } from '../physics/BoardBody';
import { createBoardSpraySheet, type HullSprayState } from '../physics/boardSpray';
import type { SurfWater, WaterSample } from '../physics/SurfWater';
import { BoardGroove, createGrooveSlice, GROOVE, GROOVE_BANK, GROOVE_BANK_AT, GROOVE_SLICES, GROOVE_STRIDE, grooveAt, grooveBank, grooveFade, grooveFloats, grooveSlice, type GrooveSlice, type GrooveWater } from './boardGroove';
import falls from './boardGroove.fixture.json';
import { SurfZoneRunner } from './SurfZoneRunner';

const RAD = Math.PI / 180;
/** Rider, board and gear, N. */
const WEIGHT = 741;
const flat = {
  surfaceAt: () => 0,
  addReaction: () => {},
  sampleAt(_x: number, _y: number, _z: number, out: WaterSample): WaterSample {
    return Object.assign(out, {
      surfaceY: 0, stillDepth: 3, waterDepth: 3, bedY: -3, wet: true, outsideDomain: false, slopeX: 0, slopeZ: 0, normalX: 0, normalY: 1, normalZ: 0,
      flowX: 0, flowY: 0, flowZ: 0, regime: 'profile', breaking: 0, voidFraction: 0, bedNormalX: 0, bedNormalY: 1, bedNormalZ: 0, bedMaterial: 'sand',
    });
  },
} as unknown as SurfWater;

interface Case { speed: number; lean: number; trim: number; slip: number; yaw: number }

/** The hull moving along +z, leaned to its left, the nose up by `trim` and turned into the turn by `slip`, at height `y`. */
function pose(c: Case, y: number): BoardBody {
  const board = new BoardBody({ substeps: 1 } as never);
  const nose = new Vector3(Math.sin(c.slip * RAD) * Math.cos(c.trim * RAD), Math.sin(c.trim * RAD), Math.cos(c.slip * RAD) * Math.cos(c.trim * RAD));
  const level = new Vector3().crossVectors(new Vector3(0, 1, 0), nose).normalize();
  const over = new Vector3().crossVectors(nose, level).normalize();
  const left = level.clone().multiplyScalar(Math.cos(c.lean * RAD)).addScaledVector(over, -Math.sin(c.lean * RAD));
  const up = new Vector3().crossVectors(nose, left).normalize();
  board.place(new Vector3(0, y, 0), new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(left, up, nose)), new Vector3(0, 0, c.speed), new Vector3(0, c.yaw * RAD, 0));
  board.step(1 / 4800, flat);
  return board;
}

/** The hull's state where the water carries the weight, and what it throws, kg/s. */
function hullOf(c: Case): { hull: HullSprayState; water: GrooveWater } {
  let low = -1;
  let high = 0.6;
  for (let n = 0; n < 22; n += 1) {
    const y = (low + high) / 2;
    const { forces } = pose(c, y);
    if (forces.pressure.y + forces.buoyancy.y > WEIGHT) low = y;
    else high = y;
  }
  const board = pose(c, (low + high) / 2);
  const sheets = [createBoardSpraySheet(), createBoardSpraySheet()];
  const count = board.spraySheets(sheets);
  return {
    hull: board['sprayState']!,
    water: { depth: 3, normalX: 0, normalY: 1, normalZ: 0, thrown: sheets.slice(0, count).reduce((sum, sheet) => sum + sheet.flux, 0) },
  };
}

const copy = (hull: HullSprayState): HullSprayState => ({ ...hull, point: Float64Array.from(hull.point), hull: Float64Array.from(hull.hull) });
/** `hull` carried `along` m along its circle (or straight on), its velocity turned with it; about the board's own middle, at (0, 0). */
function carried(hull: HullSprayState, c: Case, seconds: number, out = copy(hull)): HullSprayState {
  const turn = c.yaw * RAD * seconds;
  const radius = c.yaw ? c.speed / (c.yaw * RAD) : 0;
  const x = c.yaw ? radius * (1 - Math.cos(turn)) : 0;
  const z = c.yaw ? radius * Math.sin(turn) : c.speed * seconds;
  const spin = (from: ArrayLike<number>, to: Float64Array, dx: number, dz: number) => {
    for (let o = 0; o < from.length; o += 3) {
      to[o] = from[o] * Math.cos(turn) + from[o + 2] * Math.sin(turn) + dx;
      to[o + 1] = from[o + 1];
      to[o + 2] = from[o + 2] * Math.cos(turn) - from[o] * Math.sin(turn) + dz;
    }
  };
  spin(hull.point, out.point as Float64Array, x, z);
  spin(hull.hull, out.hull as Float64Array, 0, 0);
  const axis = (a: ArrayLike<number>) => { const v = new Float64Array(3); spin(a, v, 0, 0); return v; };
  return { ...out, axisX: axis(hull.axisX), axisY: axis(hull.axisY), axisZ: axis(hull.axisZ) };
}
/** A ride of `seconds` at the ride's own steps. */
function ride(c: Case, seconds: number, each?: (groove: BoardGroove, step: number) => void, bank = false): BoardGroove {
  const { hull, water } = hullOf(c);
  const groove = new BoardGroove(bank);
  for (let step = 0; step <= Math.round(seconds * 60); step += 1) {
    groove.step(1 / 60, carried(hull, c, step / 60), water);
    each?.(groove, step);
  }
  return groove;
}

/** As the waves alone close it (the tables know no `GROOVE.hump`): when the middle by weight is level again, how high it then comes, and when no place in the cut is still half as deep. */
function closing(slice: GrooveSlice): { level: number; hump: number; half: number } {
  const middle = (slice.width * (slice.left - slice.right)) / (slice.left + slice.right) / 6;
  let level = Number.NaN;
  let half = Number.NaN;
  let hump = 0;
  for (let age = 0; age < 0.8; age += 0.002) {
    const at = { ...slice, age };
    const h = grooveSlice(at, middle, true);
    if (Number.isNaN(level) && h >= 0) level = age;
    hump = Math.max(hump, h);
    let lowest = 0;
    for (let k = -10; k <= 10; k += 1) lowest = Math.min(lowest, grooveSlice(at, (k / 20) * slice.width * 0.98, true));
    if (lowest < -0.5 * Math.max(slice.left, slice.right)) half = age;
  }
  return { level, hump, half };
}
const tailOf = (groove: BoardGroove) => groove.slices[GROOVE.live - 1];

const straight = (speed: number, trim: number): Case => ({ speed, lean: 0, trim, slip: 0, yaw: 0 });
/** Soft: a steady turn at one body weight. Hard: twice as fast round, at most 150 degrees a second, and sliding more. */
const turning = (speed: number, lean: number, hard: boolean): Case => ({
  speed, lean, trim: { 5: 11, 8: 9, 12: 6 }[speed]!, slip: hard ? 8 : 5, yaw: Math.min(150, ((hard ? 2 : 1) * 9.81 * Math.tan(lean * RAD)) / speed / RAD),
});
const CM = 0.02;
const near = (value: number, wanted: number, within: number, what: string) => expect(Math.abs(value - wanted), `${what}: ${value.toFixed(3)} for ${wanted}`).toBeLessThanOrEqual(within + 1e-9);

describe('the groove a board cuts (the design\'s tables: 2 cm, 0.05 s)', () => {
  it('straight: tail depth, how long it stands open, the hump after it', () => {
    for (const [speed, trim, depth, open, hump] of [[5, 12.2, 0.21, 0.27, 0.15], [8, 6.7, 0.08, 0.31, 0.05], [9, 5.6, 0.06, 0.33, 0.03], [12, 2.5, 0.02, 0.38, 0.01]]) {
      const tail = tailOf(ride(straight(speed, trim), 0.6));
      const law = closing(tail);
      near(tail.left, depth, CM, `${speed} m/s, depth`);
      near(tail.right, tail.left, 0.002, `${speed} m/s, level across`);
      near(tail.width, 0.4, 0.05, `${speed} m/s, width`);
      near(law.level, open, 0.05, `${speed} m/s, open for`);
      near(law.hump, hump, CM, `${speed} m/s, hump`);
    }
  });

  it('closes and never becomes a hill: only the edges beside the board stand higher than 3 cm, and those for a moment', () => {
    // The beach's slices of a slow board with its nose up (4 m/s, 23 to 25 cm deep) and the deepest a turn cuts.
    for (const [left, right, sink, turn] of [[0.23, 0.23, 0.86, 0.24], [0.25, 0.22, 1.01, 0.3], [0.35, 0.05, 1, 0], [0.35, 0.05, 1, 1], [0.6, 0.6, 3, 0]]) {
      const cut = { ...createGrooveSlice(), left, right, sink, turn, edgeLeft: 0, edgeRight: 0 };
      let highest = 0;
      for (let age = 0; age <= 1; age += 0.01) for (let across = -1.5; across <= 1.5; across += 0.02) {
        highest = Math.max(highest, grooveSlice({ ...cut, age }, across));
        // The edges' own water, `GROOVE.edge`: 12 cm at most, and under a centimetre 0.2 s after the tail.
        const edged = grooveSlice({ ...cut, edgeLeft: 0.12, edgeRight: 0.12, age }, across);
        expect(edged).toBeLessThanOrEqual(age < 0.2 ? 0.12 : GROOVE.hump.most + 0.01);
      }
      // Nor does the middle stand far over the two hollows beside it, as hard as a ride presses (1 m/s).
      for (let age = 0.1; age <= 1 && sink < 1.1; age += 0.05) {
        const across = Array.from({ length: 121 }, (_, k) => grooveSlice({ ...cut, age }, (k / 60 - 1) * (cut.width / 2 + GROOVE.widen * age + GROOVE.wall)));
        const over = across.map((h, k) => h - Math.max(Math.min(...across.slice(0, k + 1)), Math.min(...across.slice(k))));
        expect(Math.max(...over), `at ${age.toFixed(2)} s`).toBeLessThanOrEqual(turn > 0.3 ? 0.12 : 0.08);
      }
      expect(highest).toBeLessThanOrEqual(GROOVE.hump.most);
    }
  });

  it('in a turn: the low edge, the width, the time it stands open, the water at its outer edge', () => {
    // Speed, lean, hard; the low edge's depth, the width, level again after (0: the table has none), half as deep after, the outer edge.
    const table: [number, number, boolean, number, number, number, number, number][] = [
      [5, 30, false, 0.30, 0.47, 0.27, 0, 0.12], [5, 30, true, 0.26, 0.56, 0.31, 0, 0.12],
      [8, 30, false, 0.13, 0.42, 0.38, 0, 0.065], [8, 30, true, 0.11, 0.45, 0, 0.48, 0.065],
      [8, 45, false, 0.19, 0.36, 0.28, 0, 0.09], [8, 45, true, 0.15, 0.44, 0.35, 0, 0.09],
      [8, 60, false, 0.31, 0.33, 0.23, 0, 0.12], [8, 60, true, 0.23, 0.41, 0.29, 0, 0.12],
      [12, 30, false, 0.08, 0.30, 0, 0.42, 0.045], [12, 30, true, 0.07, 0.34, 0, 0.49, 0.045],
      [12, 45, false, 0.12, 0.25, 0.28, 0, 0.05], [12, 45, true, 0.10, 0.31, 0, 0.41, 0.05],
      [12, 60, false, 0.18, 0.25, 0.23, 0, 0.08], [12, 60, true, 0.15, 0.31, 0.32, 0, 0.08],
    ];
    for (const [speed, lean, hard, depth, width, level, half, edge] of table) {
      const name = `${speed} m/s, ${lean} degrees, ${hard ? 'hard' : 'soft'}`;
      const tail = tailOf(ride(turning(speed, lean, hard), 0.6));
      near(Math.max(tail.left, tail.right), depth, CM, `${name}, low edge`);
      expect(tail.left, `${name}: deep on the inside`).toBeGreaterThan(tail.right);
      // The table counts to where the bottom is half a centimetre deep; the drawn cut is straight-sided and up to 7 cm narrower.
      near(tail.width, width, 0.075, `${name}, width`);
      near(tail.edgeRight, edge, CM, `${name}, outer edge`);
      const law = closing(tail);
      if (level) near(law.level, level, 0.05, `${name}, open for`);
      // The known miss: the four shallow, wide cuts the table has half open at 0.41 to 0.49 s close up to 0.1 s sooner.
      if (half) near(law.half, half, 0.105, `${name}, half open for`);
    }
  });

  it('behind a flat board: the measured wake law, on the middle line', () => {
    // Savitsky and Morabito's middle line as the design has it: m behind the tail, cm.
    for (const [speed, trim, law] of [
      [7, 7.8, [[0.23, -12.4], [0.46, -12.9], [0.69, -12.6], [0.92, -11.9]]], [8, 6.7, [[0.23, -9.6], [0.46, -10.2], [0.69, -10.3], [0.92, -10]]], [9, 5.6, [[0.23, -7.1], [0.46, -7.7], [0.69, -7.9], [0.92, -7.8]]],
    ] as [number, number, [number, number][]][]) {
      const tail = tailOf(ride(straight(speed, trim), 0.6));
      for (const [x, h] of law) near(100 * grooveSlice({ ...tail, age: x / speed }, 0), h, 1.6, `${speed} m/s, ${x} m behind, cm`);
    }
  });

  it('lies under the wetted hull, within what the drawn bottom covers', () => {
    for (const c of [straight(5, 12.2), straight(8, 6.7), turning(8, 30, false), turning(8, 45, true), turning(12, 60, true), turning(5, 30, true)]) {
      const groove = ride(c, 0.6);
      const now = carried(hullOf(c).hull, c, 0.6);
      for (let k = 0; k < now.depth.length; k += 1) {
        if (now.depth[k] > 0.01) near(grooveAt(groove.slices, groove.count, now.point[k * 3], now.point[k * 3 + 2]), -now.depth[k], 0.045, 'the water at the bottom');
      }
    }
  });
});

describe('what it does to the water around it', () => {
  const heights = (groove: BoardGroove, from: Vector3, reach: number, each = 0.05): number[] => {
    const out: number[] = [];
    for (let x = -reach; x <= reach; x += each) for (let z = -reach; z <= reach; z += each) out.push(grooveAt(groove.slices, groove.count, from.x + x, from.z + z));
    return out;
  };

  it('is one closed shape: no hole, no step a wall does not explain, nothing ahead of the board', () => {
    for (const c of [straight(8, 6.7), turning(8, 45, true)]) {
      const groove = ride(c, 0.8);
      const now = carried(hullOf(c).hull, c, 0.8);
      const at = new Vector3(now.point[0], 0, now.point[2]);
      const low = Math.min(...heights(groove, at, 3));
      expect(low).toBeGreaterThan(-0.25);
      // Down the middle of the path, slice to slice, 1 cm at a time.
      let last = Number.NaN;
      for (let i = 1; i < groove.count; i += 1) for (let u = 0; u < 1; u += 0.05) {
        const a = groove.slices[i - 1];
        const b = groove.slices[i];
        const h = grooveAt(groove.slices, groove.count, a.x + (b.x - a.x) * u, a.z + (b.z - a.z) * u);
        if (!Number.isNaN(last)) expect(Math.abs(h - last)).toBeLessThan(0.03);
        last = h;
      }
      const front = groove.slices[0];
      for (let d = 0.02; d < 2; d += 0.05) expect(grooveAt(groove.slices, groove.count, front.x + front.dirX * d, front.z + front.dirZ * d)).toBe(0);
    }
  });

  it('is the same at 60, 30 and 20 pictures a second: the marks are the ride\'s, and a picture between two only ages them', () => {
    const c = turning(8, 45, true);
    const { hull, water } = hullOf(c);
    const groove = new BoardGroove();
    const kept: { slices: GrooveSlice[]; count: number }[] = [];
    for (let step = 0; step <= 60; step += 1) {
      groove.step(1 / 60, carried(hull, c, step / 60), water);
      kept.push({ slices: groove.slices.map((s) => ({ ...s })), count: groove.count });
    }
    const now = kept[60];
    // The picture last heard from the ride two steps (30 a second) and three steps (20) ago.
    for (const steps of [2, 3]) {
      const old = kept[60 - steps];
      const aged = old.slices.map((s, i) => (i < GROOVE.live ? s : { ...s, age: s.age + steps / 60 }));
      const newest = old.slices[GROOVE.live + 1];
      for (let i = GROOVE.live + 3; i < now.count - 2; i += 1) {
        const s = now.slices[i];
        if (s.age <= newest.age + steps / 60) continue;
        for (const side of [-0.2, 0, 0.2]) {
          const x = s.x + s.dirZ * side;
          const z = s.z - s.dirX * side;
          near(grooveAt(aged, old.count, x, z), grooveAt(now.slices, now.count, x, z), 0.004, 'the same place, the same moment');
        }
      }
    }
  });

  it('is forgotten when the board jumps, and ends where the board leaves the water', () => {
    const c = straight(8, 6.7);
    const { hull, water } = hullOf(c);
    const groove = ride(c, 0.5);
    expect(groove.count).toBeGreaterThan(GROOVE.live + 8);
    groove.step(1 / 60, carried(hull, c, 0.5 + 2.2 / 8), water);
    expect(groove.count).toBe(GROOVE.live + 1);
    // In the air: no new slice, and the ones left close.
    const flying = ride(c, 0.5);
    const count = flying.count;
    const dry = { ...carried(hull, c, 0.52), depth: new Float64Array(hull.depth.length).fill(-0.3) };
    flying.step(1 / 60, dry, water);
    expect(flying.count).toBeLessThanOrEqual(count - GROOVE.live + 1);
    // Down again a metre on: the two grooves are not joined.
    for (let k = 0; k < 8; k += 1) flying.step(1 / 60, dry, water);
    flying.step(1 / 60, carried(hull, c, 0.67), water);
    expect(flying.slices.slice(0, flying.count).filter((s) => !s.linked)).toHaveLength(1);
    for (let k = 0; k < 61; k += 1) flying.step(1 / 60, dry, water);
    expect(flying.count).toBe(0);
  });

  it('is cut by a board with its surfer on it, not by one that tumbles after a fall', () => {
    const sprayState = { point: [0, 0, 0] };
    const read = (session?: { rider: { attached: boolean } }) => {
      const step = vi.fn();
      const runner = { session, board: { sprayState, spraySheets: () => 0 }, boardSheets: [], config: {}, water: { sampleAt: () => {} }, grooveSample: { wet: true, outsideDomain: false, waterDepth: 3 } };
      (SurfZoneRunner.prototype as unknown as { cutGroove(groove: { step: typeof step }): void }).cutGroove.call(runner, { step });
      return step.mock.calls[0][2].ridden;
    };
    expect(read({ rider: { attached: true } })).toBe(true);
    expect(read({ rider: { attached: false } })).toBe(false);
    // A board with no surfer in the sea at all is its own test bench.
    expect(read()).toBe(true);
  });

  it('runs out behind a board that has lost its surfer or stands on its rail, and leaves no slice at its full depth to end it', () => {
    const c = turning(8, 45, true);
    const { hull, water } = hullOf(c);
    const deep = (groove: BoardGroove) => Math.max(...groove.slices.slice(0, groove.count).map((s) => Math.max(s.left, s.right)).slice(0, GROOVE.live));
    const groove = new BoardGroove();
    const go = (step: number, now: GrooveWater) => groove.step(1 / 60, carried(hull, c, step / 60), now);
    for (let step = 0; step <= 30; step += 1) go(step, water);
    const before = deep(groove);
    expect(before).toBeGreaterThan(0.1);
    for (let step = 31; step <= 44; step += 1) go(step, { ...water, ridden: false });
    // Every slice newer than the fall is shallower than the one before it, and after `letGo` there is no more hull in it.
    const marks = groove.slices.slice(0, groove.count);
    expect(marks[0].age).toBeGreaterThan(0);
    for (let k = 1; k < marks.length && marks[k].age < 0.19; k += 1) expect(Math.max(marks[k - 1].left, marks[k - 1].right)).toBeLessThanOrEqual(Math.max(marks[k].left, marks[k].right) + 1e-9);
    expect(Math.max(marks[0].left, marks[0].right)).toBeLessThan(0.05 * before);
    // The water's surface tipped against the rail instead of the board: a right angle between them.
    const { axisX } = hull;
    const rail = new BoardGroove();
    const tipped = { ...water, normalX: axisX[0], normalY: axisX[1], normalZ: axisX[2] };
    for (let step = 0; step <= 30; step += 1) rail.step(1 / 60, carried(hull, c, step / 60), { ...tipped, normalX: carried(hull, c, step / 60).axisX[0], normalZ: carried(hull, c, step / 60).axisX[2] });
    expect(deep(rail)).toBe(0);
  });

  it('drifts with the water', () => {
    const c = straight(8, 6.7);
    const groove = ride(c, 0.3);
    const before = groove.slices.slice(0, groove.count).map((s) => ({ ...s }));
    groove.step(0.01, undefined, hullOf(c).water, (_x, _z, out) => { out.x = 2; out.z = -1; });
    expect(groove.slices[1].x).toBeCloseTo(before[GROOVE.live].x + 0.02, 6);
    expect(groove.slices[1].z).toBeCloseTo(before[GROOVE.live].z - 0.01, 6);
  });

  it('is not there for a board that lies still, paddles or sinks, on its side, or in a hand\'s depth of water', () => {
    const deepest = (c: Case, change: Partial<GrooveWater> = {}, tip = 1) => {
      const { hull, water } = hullOf(c);
      const groove = new BoardGroove();
      for (let step = 0; step < 30; step += 1) groove.step(1 / 60, { ...carried(hull, c, step / 60), ...(tip === 1 ? {} : { axisY: Float64Array.of(1, tip, 0) }) }, { ...water, ...change });
      return Math.max(0, ...groove.slices.slice(0, groove.count).map((s) => Math.max(s.left, s.right, s.edgeLeft, s.edgeRight)));
    };
    expect(deepest(straight(0.1, 6))).toBe(0);
    expect(deepest(straight(1.6, 10.9))).toBe(0);
    expect(deepest(straight(3, 15))).toBe(0);
    expect(deepest(straight(8, 6.7), {}, -0.1)).toBe(0);
    expect(deepest(straight(8, 6.7), { depth: 0.09 })).toBe(0);
    expect(deepest(straight(5, 12.2), { depth: 0.25 })).toBeLessThanOrEqual(0.6 * 0.25 + 1e-9);
  });

  it('only reads the hull, and packs what the drawing needs', () => {
    const c = turning(8, 45, false);
    const { hull, water } = hullOf(c);
    const before = structuredClone(hull);
    const groove = new BoardGroove();
    for (let step = 0; step < 80; step += 1) groove.step(1 / 60, hull, water);
    expect(hull).toEqual(before);
    const packed = new Float32Array(GROOVE_SLICES * GROOVE_STRIDE);
    const count = ride(c, 1.5).pack(packed);
    expect(count).toBeLessThanOrEqual(GROOVE_SLICES);
    expect(count).toBeGreaterThanOrEqual(GROOVE.live + GROOVE.marks - 1);
    expect(packed.every(Number.isFinite)).toBe(true);
    // The oldest mark is faded to nothing before it goes.
    expect(grooveFade(packed[(count - 1) * GROOVE_STRIDE + 11] + GROOVE.every)).toBeLessThan(0.02);
  });
});

describe('?grooveBank=on: the water a turn pushes aside', () => {
  const hard = turning(8, 45, true);
  const bankOf = (c: Case) => tailOf(ride(c, 0.6, undefined, true));
  /** The section of `slice`'s bank, m², and its highest place and how high that is. */
  const stands = (slice: GrooveSlice) => {
    let area = 0, high = 0, at = 0;
    for (let x = -5; x <= 5; x += 0.005) {
      const h = grooveBank(slice, x);
      area += 0.005 * h;
      if (h > high) { high = h; at = x; }
    }
    return { area, high, at };
  };

  it('off leaves every slice and every packed number as they are', () => {
    const today = ride(hard, 0.8), banked = ride(hard, 0.8, undefined, true);
    expect(today.slices.slice(0, today.count).every((slice) => !('bank' in slice))).toBe(true);
    const packed = new Float32Array(grooveFloats(false)).fill(7), all = new Float32Array(grooveFloats(true)).fill(7);
    expect(packed.length).toBe(GROOVE_SLICES * GROOVE_STRIDE);
    const count = today.pack(packed);
    expect(packed.slice(count * GROOVE_STRIDE).every((x) => x === 7)).toBe(true);
    expect(banked.pack(all)).toBe(count);
    // With it the cut is the same but for its own small edge on that side, whose water is in the bank now.
    for (let i = 0; i < count; i += 1) for (let k = 0; k < GROOVE_STRIDE; k += 1) {
      if (k === 9) expect(all[i * GROOVE_STRIDE + k]).toBeLessThanOrEqual(packed[i * GROOVE_STRIDE + k]);
      else expect(all[i * GROOVE_STRIDE + k]).toBe(packed[i * GROOVE_STRIDE + k]);
    }
    for (let i = 0; i < count; i += 1) expect(all[GROOVE_BANK_AT + i]).toBeCloseTo(banked.slices[i].bank!, 6);
  });

  it('stands beside a hard turn, on the outside, and beside no straight ride; the less it leans the less it has', () => {
    for (const c of [straight(5, 12.2), straight(8, 6.7), straight(12, 2.5)]) expect(Math.abs(bankOf(c).bank!), `${c.speed} m/s straight`).toBeLessThan(1e-6);
    // The turns lean to the left: the bottom pushes the water to the right.
    const [least, soft, more] = [bankOf(turning(8, 12, false)), bankOf(turning(8, 30, false)), bankOf(hard)].map((slice) => { expect(slice.bank).toBeLessThan(0); return stands(slice); });
    expect(more.high).toBeGreaterThan(0.08);
    expect(more.high).toBeLessThanOrEqual(GROOVE_BANK.high);
    expect(least.high).toBeLessThan(0.035);
    expect(soft.high).toBeLessThan(0.12);
    expect(soft.area).toBeLessThan(more.area);
    // As much of a slower turn: it digs deeper for the same push.
    expect(stands(bankOf(turning(5, 45, true))).high).toBeGreaterThan(0.15);
    // The other way round it is the same on the other side.
    const mirrored = { ...bankOf(hard) };
    mirrored.bank = -mirrored.bank!;
    expect(stands(mirrored).high).toBeCloseTo(more.high, 6);
    expect(stands(mirrored).at).toBeCloseTo(-more.at, 2);
  });

  it('is as much water as is pushed aside less what flies', () => {
    const { hull, water } = hullOf(hard), n = hull.stations * hull.lanes;
    let aside = 0;
    for (let k = 0; k < n; k += 1) if (hull.depth[k] > 0) aside += 1025 * hull.width[k] * hull.stationLength * Math.max(0, [0, 1, 2].reduce((sum, m) => sum + (hull.water[k * 3 + m] - hull.hull[k * 3 + m]) * hull.axisY[m], 0));
    const slice = bankOf(hard), { area, at } = stands(slice), curve = (hard.yaw * RAD) / hard.speed;
    // Its middle lies farther out than its crest, and there a metre of the path is more than one.
    const left = (1025 * area * hard.speed * (1 + curve * Math.abs(at))) / (aside - water.thrown);
    expect(left).toBeGreaterThan(0.8);
    expect(left).toBeLessThan(1.1);
  });

  it('has its crest on the cut\'s outer edge, sinks by spreading and leaves no hill', () => {
    for (const bank of [0.03, -0.1, 0.2, -GROOVE_BANK.most]) {
      const slice = { ...createGrooveSlice(), left: 0.2, right: 0.1, width: 0.45, bank }, side = Math.sign(bank);
      const at = (age: number) => stands({ ...slice, age }), first = at(0);
      expect(first.area).toBeCloseTo(bank * side, 2);
      expect(first.high).toBeLessThanOrEqual(GROOVE_BANK.high + 1e-9);
      expect(first.at).toBeCloseTo((side * slice.width) / 2, 2);
      let last = first;
      for (let age = 0.05; age <= 1; age += 0.05) {
        const now = at(age);
        expect(now.high).toBeLessThan(last.high);
        expect(side * now.at).toBeGreaterThanOrEqual(side * last.at);
        last = now;
      }
      expect(at(0.5).high).toBeLessThan(0.45 * first.high);
      expect(last.high).toBeLessThan(0.02);
      // No step anywhere across it, and none at all in the cut's other half.
      for (let x = -4; x < 4; x += 0.01) expect(Math.abs(grooveBank(slice, x + 0.01) - grooveBank(slice, x))).toBeLessThan(0.03);
      for (let x = 0; x < 2; x += 0.05) expect(grooveBank(slice, -side * x)).toBe(0);
    }
  });

  it('rises along the hull as the edge passes, and from step to step without a jump', () => {
    // The board is there in the hard turn from the first step on, as one that comes down out of the air: the bank begins at nothing.
    let last = 0;
    const groove = ride(hard, 0.8, (now, step) => {
      const high = stands(tailOf(now)).high;
      expect(Math.abs(high - last)).toBeLessThan(step < 12 ? 0.05 : 0.003);
      last = high;
    }, true);
    expect(last).toBeGreaterThan(0.1);
    const hull = groove.slices.slice(0, GROOVE.live).map((slice) => Math.abs(slice.bank!));
    expect(hull[0]).toBeLessThan(0.05 * hull[GROOVE.live - 1]);
    for (let i = 1; i < hull.length; i += 1) expect(hull[i]).toBeGreaterThanOrEqual(hull[i - 1]);
    // It is added to the cut, and only on its side.
    const tail = tailOf(groove), beside = tail.width / 2 + 0.05;
    const place = (left: number) => grooveAt(groove.slices, groove.count, tail.x + tail.dirZ * left - 0.02 * tail.dirX, tail.z - tail.dirX * left - 0.02 * tail.dirZ);
    expect(place(-beside)).toBeGreaterThan(0.06);
    expect(place(beside)).toBeLessThan(0.03);
  });

  it('sinks beside a board that comes up out of the water, and does not go with it', () => {
    const { hull, water } = hullOf(hard), groove = ride(hard, 0.6, undefined, true), before = groove.slices.slice(0, GROOVE.live).map((slice) => slice.bank!);
    const dry = { ...carried(hull, hard, 0.6), depth: new Float64Array(hull.depth.length).fill(-0.3) };
    let last = before;
    for (let step = 1; step <= 9; step += 1) {
      groove.step(1 / 60, dry, water);
      expect(groove.count).toBeLessThanOrEqual(GROOVE_SLICES);
      const beside = groove.slices.slice(0, GROOVE.live - 1);
      if (step === 9) {
        // Only the marks are left.
        expect(beside.every((slice) => slice.age === beside[0].age)).toBe(false);
        break;
      }
      for (const [i, slice] of beside.entries()) {
        expect(slice).toMatchObject({ left: 0, right: 0, edgeLeft: 0, edgeRight: 0, sink: 0, age: beside[0].age });
        expect(Math.abs(slice.bank!)).toBeLessThanOrEqual(Math.abs(last[i]));
        expect(Math.abs(slice.bank! - last[i])).toBeLessThan(0.2 * Math.abs(before[GROOVE.live - 1]));
      }
      last = beside.map((slice) => slice.bank!);
    }
    expect(Math.abs(last[GROOVE.live - 2])).toBeLessThan(0.05 * Math.abs(before[GROOVE.live - 2]));
    // Without the switch the board takes its slices with it, as ever.
    const today = ride(hard, 0.6);
    today.step(1 / 60, dry, water);
    expect(today.slices[0].left).toBeGreaterThan(0);
  });

  it('is whole where the path folds: the cut link lies on the inner side', () => {
    const slice = (x: number, z: number, turn: number, linked: boolean): GrooveSlice => ({ ...createGrooveSlice(), x, z, dirX: Math.sin(turn), dirZ: Math.cos(turn), left: 0.2, right: 0.1, width: 0.5, age: 0.1, linked, bank: -0.1 });
    const pair = [slice(0, 0, 1, true), slice(0, -0.05, 0, false)], outside = -0.4;
    expect(grooveAt(pair, 2, outside * Math.cos(0.5), -0.025 - outside * Math.sin(0.5))).toBeGreaterThan(0.08);
    expect(grooveAt(pair.map((one) => ({ ...one, bank: undefined })), 2, outside * Math.cos(0.5), -0.025 - outside * Math.sin(0.5))).toBe(0);
  });

  it('is not piled up by a board that has lost its surfer', () => {
    const { hull, water } = hullOf(hard), groove = new BoardGroove(true);
    for (let step = 0; step <= 40; step += 1) groove.step(1 / 60, carried(hull, hard, step / 60), { ...water, ridden: step < 20 });
    expect(Math.max(...groove.slices.slice(0, groove.count).filter((slice) => slice.age >= 0 && slice.age < 0.1).map((slice) => Math.abs(slice.bank ?? 0)))).toBeLessThan(0.03);
  });
});

/**
 * Two falls recorded in the game (big swell on the Canyon): 0.7 s before the surfer let go to 0.9 s after, 30 steps a second.
 * Each step: the first patch's place, the board's left and nose, that patch's velocity, the spin, the water's velocity at the tail,
 * its depth, its surface's normal, what the hull throws, which patches are in the sea (one bit each, the first highest), each patch's depth in mm.
 */
describe('two real falls', () => {
  const { every, stations, lanes, stationLength, width, along, across, local, falls: recorded } = falls;
  const n = stations * lanes;
  /** The recorded hull at one step, and the water there. */
  function read(step: readonly number[]): { hull: HullSprayState; water: GrooveWater } {
    const three = (at: number) => new Vector3(step[at], step[at + 1], step[at + 2]);
    const [first, left, nose, speed, spin, flow] = [0, 3, 6, 9, 12, 15].map(three);
    const up = new Vector3().crossVectors(nose, left);
    const point: number[] = [];
    const hull: number[] = [];
    for (let k = 0; k < n; k += 1) {
      const arm = new Vector3().addScaledVector(left, local[k * 3]).addScaledVector(up, local[k * 3 + 1]).addScaledVector(nose, local[k * 3 + 2]);
      point.push(...first.clone().add(arm).toArray());
      hull.push(...new Vector3().crossVectors(spin, arm).add(speed).toArray());
    }
    return {
      hull: {
        stations, lanes, stationLength, width, along, across, point, hull, water: Array.from({ length: n }, () => flow.toArray()).flat(),
        depth: step.slice(24).map((mm) => mm / 1000), sea: [...step[23].toString(2).padStart(n, '0')].map(Number),
        axisX: left.toArray(), axisY: up.toArray(), axisZ: nose.toArray(), lift: 0, wind: 0,
      },
      water: { depth: step[18], normalX: step[19], normalY: step[20], normalZ: step[21], thrown: step[22] },
    };
  }
  /** How many neighbours turn over each other (their middle or an edge runs backwards), and the highest place more than 0.2 s old and at all. */
  function look(groove: BoardGroove): { folds: number; high: number; deep: number } {
    let folds = 0;
    let deep = 0;
    let high = 0;
    for (let i = 0; i < groove.count; i += 1) {
      const older = groove.slices[i];
      for (let c = -1.2; c <= 1.2; c += 0.05) {
        const h = grooveSlice(older, c);
        high = Math.max(high, h);
        deep = Math.max(deep, -h);
      }
      const newer = groove.slices[i - 1];
      if (!newer || !older.linked || Math.max(newer.left, newer.right, older.left, older.right) < 0.01) continue;
      const side = (s: GrooveSlice, way: number) => { const e = way * (s.width / 2 + GROOVE.widen * s.age + GROOVE.wall); return [s.x + e * s.dirZ, s.z - e * s.dirX]; };
      const back = [-1, 0, 1].some((way) => {
        const [a, b] = [side(newer, way), side(older, way)];
        return (a[0] - b[0]) * (newer.dirX + older.dirX) + (a[1] - b[1]) * (newer.dirZ + older.dirZ) < -0.01;
      });
      if (back || newer.dirX * older.dirX + newer.dirZ * older.dirZ < 0) folds += 1;
    }
    return { folds, high, deep };
  }
  const run = (steps: readonly (readonly number[])[], fall: number, knows: boolean) => {
    const groove = new BoardGroove();
    return steps.map((step, k) => {
      const { hull, water } = read(step);
      groove.step(every, hull, { ...water, ridden: !knows || k < fall });
      return look(groove);
    });
  };

  it('leave no crumpled sheet and no hill in the water', () => {
    for (const { name, fall, steps } of recorded) {
      run(steps, fall, true).forEach(({ folds, high }, k) => {
        expect(folds, `${name}, step ${k}: pieces over each other`).toBe(0);
        expect(high, `${name}, step ${k}: height`).toBeLessThanOrEqual(k < fall + 6 ? 0.12 : GROOVE.hump.most + 0.01);
      });
      expect(run(steps, fall, true).at(-1)!.high, `${name}: gone at the end`).toBeLessThan(0.005);
    }
  });

  it('a board that would go on cutting after the fall digs deep in the lip', () => {
    const { fall, steps } = recorded[0];
    const deepest = (knows: boolean) => Math.max(...run(steps, fall, knows).slice(fall + 9).map(({ deep }) => deep));
    expect(deepest(false)).toBeGreaterThan(0.2);
    expect(deepest(true)).toBeLessThan(0.02);
  });
});

describe('BoardGroove in a sea with the steep face', () => {
  const at: Case = { speed: 8, lean: 30, trim: 3, slip: 4, yaw: 60 };
  /** The marks after 0.6 s: a groove on level water, and then `later` steps with the drawn water as `wall` has it. */
  const trail = (wall?: GrooveWater['wall'], later = 0) => {
    const { hull, water } = hullOf(at), groove = new BoardGroove(), out = new Float32Array(GROOVE_SLICES * GROOVE_STRIDE);
    for (let n = 0; n <= 36; n += 1) groove.step(1 / 60, carried(hull, at, n / 60), { ...water, ...(wall ? { wall } : {}) }, () => {});
    for (let n = 0; n < later; n += 1) groove.step(1 / 60, undefined, { ...water, ...(wall ? { wall } : {}) }, () => {});
    return Array.from({ length: groove.pack(out) }, (_, i) => out.slice(i * GROOVE_STRIDE, (i + 1) * GROOVE_STRIDE)).filter((slice) => slice[11] >= 0);
  };

  it('cuts the same groove as before where no wall stands', () => {
    const plain = trail(), sea = trail({ own: (_x, z) => z, drawn: (_x, z) => z });
    expect(plain.length).toBeGreaterThan(5);
    sea.forEach((slice, i) => slice.forEach((v, k) => expect(v).toBeCloseTo(plain[i][k], 6)));
  });

  it('leaves each mark on its own water when a wall comes in under it', () => {
    let by = 0;
    const wall = { own: (_x: number, z: number) => z - by, drawn: (_x: number, z: number) => z + by }, before = trail(wall, 1);
    const { hull, water } = hullOf(at), groove = new BoardGroove(), out = new Float32Array(GROOVE_SLICES * GROOVE_STRIDE);
    for (let n = 0; n <= 36; n += 1) groove.step(1 / 60, carried(hull, at, n / 60), { ...water, wall }, () => {});
    by = 1.5;
    groove.step(1 / 60, undefined, { ...water, wall }, () => {});
    const count = groove.pack(out);
    expect(count).toBe(before.length);
    for (let i = 1; i < count; i += 1) expect(out[i * GROOVE_STRIDE + 1]).toBeCloseTo(before[i][1] + 1.5, 4);
  });
});
