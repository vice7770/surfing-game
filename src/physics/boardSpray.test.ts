import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { buildBoardShape } from './boardShape';
import {
  BOARD_SHEET_STRIDE, CURTAIN_CLOCK, createBoardSpraySheet, createHullSprayBuffers, hullSprayLayout, hullSpraySheets, packBoardSheets,
  BOARD_SHEETS, SHEET_AT, SPLASH_SHEETS, THROWN, pileUp, sheetDrops, splashSheets, sprayCurtain, squireGrowth, unpackBoardSheets, type HullSprayBuffers,
} from './boardSpray';

const DEGREE = Math.PI / 180;
const layout = hullSprayLayout(buildBoardShape());
/** `hullSpraySheets` over the steep-jet sweep (below), packed, on the code before snap-fan (main 0b515dff). */
const BEFORE_SNAP_FAN = 3332981973;

/**
 * The reference board's hull planing on still, flat water at `speed` m/s, rolled `bank` onto its −x rail (its +x side
 * up), trimmed `trim` nose up, its path `drift` off its heading toward +x (the tail skidding the other way), and sunk so
 * its low rail's last station lies `sink` m under the surface; its lift `lift` N.
 */
function hullAt(options: { speed: number; bank?: number; trim?: number; drift?: number; sink?: number; lift?: number }): HullSprayBuffers {
  const { speed, bank = 0, trim = 4 * DEGREE, drift = 0, sink = 0.03, lift = 765 } = options;
  const hull = createHullSprayBuffers(layout.stations, layout.lanes, layout.stationLength);
  // The board's axes: rolled about its length by `bank` (+x side up), then pitched nose up by `trim`.
  const cb = Math.cos(bank); const sb = Math.sin(bank); const ct = Math.cos(trim); const st = Math.sin(trim);
  const az = [0, st, ct];
  const ax = [cb, sb * ct, -sb * st];
  const ay = [-sb, cb * ct, -cb * st];
  hull.axisX.set(ax); hull.axisY.set(ay); hull.axisZ.set(az);
  hull.lift = lift;
  const n = layout.stations * layout.lanes;
  const world = (o: number) => {
    const x = layout.local[o * 3]; const z = layout.local[o * 3 + 2];
    return [ax[0] * x + az[0] * z, ax[1] * x + az[1] * z, ax[2] * x + az[2] * z];
  };
  // Sunk so the low (−x) rail's patch at the last station lies `sink` deep.
  const reference = world(0)[1];
  for (let o = 0; o < n; o += 1) {
    hull.width[o] = layout.width[o];
    hull.across[o] = layout.local[o * 3];
    hull.along[o] = layout.local[o * 3 + 2];
    const [x, y, z] = world(o);
    hull.point.set([x, y - reference - sink, z], o * 3);
    hull.depth[o] = -(y - reference - sink);
    hull.water.set([0, 0, 0], o * 3);
    hull.hull.set([speed * Math.sin(drift), 0, speed * Math.cos(drift)], o * 3);
    hull.sea[o] = 1;
  }
  return hull;
}

const sheetsOf = (hull: HullSprayBuffers) => {
  const out = [createBoardSpraySheet(), createBoardSpraySheet()];
  return out.slice(0, hullSpraySheets(hull, out));
};

describe('the spray off a planing board (board-spray)', () => {
  it('throws a light blister off both rails, sideways and up, when it runs flat and trimmed: nothing backward', () => {
    const sheets = sheetsOf(hullAt({ speed: 10 }));
    expect(sheets).toHaveLength(2);
    const water = sheets.reduce((sum, sheet) => sum + sheet.flux, 0);
    // The momentum the hull turns: ṁ = L tan τ / 2V, 2.7 kg/s at 765 N, 4° and 10 m/s (the advisor's check).
    expect(water).toBeGreaterThan(1);
    expect(water).toBeLessThan(5);
    for (const sheet of sheets) {
      const sideways = Math.abs(sheet.vx);
      // Savitsky & Breslin's side blister at 4°: about 0.25 V sideways at about 47° up, never back along the path.
      expect(sideways).toBeGreaterThan(1.5);
      expect(sideways).toBeLessThan(4);
      expect(sheet.vy / sideways).toBeGreaterThan(0.7);
      expect(sheet.vz).toBeGreaterThan(-0.5);
    }
    expect(Math.sign(sheets[0].vx)).toBe(-Math.sign(sheets[1].vx));
  });

  it('throws a heavier fan off the high (outside) rail when banked into a turn, the more as it drifts', () => {
    const carve = sheetsOf(hullAt({ speed: 12, bank: 33 * DEGREE, drift: 0, sink: 0.04 }));
    const drifting = sheetsOf(hullAt({ speed: 12, bank: 33 * DEGREE, drift: 6 * DEGREE, sink: 0.04 }));
    const flat = sheetsOf(hullAt({ speed: 12 }));
    for (const sheets of [carve, drifting]) {
      expect(sheets).toHaveLength(1);
      // Off the +x (high) side, outward and up.
      expect(sheets[0].vx).toBeGreaterThan(0);
      expect(sheets[0].vy).toBeGreaterThan(0);
    }
    const water = (sheets: ReturnType<typeof sheetsOf>) => sheets.reduce((sum, sheet) => sum + sheet.flux, 0);
    expect(water(carve)).toBeGreaterThan(3 * water(flat));
    // Drift turns the trim into the bank: a faster, higher sheet, and more of it.
    expect(drifting[0].vy).toBeGreaterThan(carve[0].vy);
    expect(water(drifting)).toBeGreaterThan(water(carve));
  });

  it('leaves along the rail between its aftmost and foremost exits, on the board (spray-sheet)', () => {
    const tail = Math.min(...layout.local.filter((_, k) => k % 3 === 2)) - layout.stationLength / 2;
    const nose = Math.max(...layout.local.filter((_, k) => k % 3 === 2)) + layout.stationLength / 2;
    for (const options of [{ speed: 12, bank: 33 * DEGREE, drift: 6 * DEGREE, sink: 0.04 }, { speed: 12, bank: 8 * DEGREE, sink: 0.05 }, { speed: 10 }]) {
      for (const sheet of sheetsOf(hullAt(options))) {
        // The board's along axis is world z (no yaw) here: the root's two ends, in its frame.
        const start = sheet.z;
        const end = sheet.z + sheet.alongZ * sheet.length;
        expect(start).toBeGreaterThanOrEqual(tail - 0.02);
        expect(end).toBeLessThanOrEqual(nose + 0.02);
      }
    }
  });

  it('fits its launch along the root: the tail, swept wider by the yaw, throws faster than the mean (spray-rework)', () => {
    const hull = hullAt({ speed: 9, bank: 35 * DEGREE, drift: 6 * DEGREE, sink: 0.05 });
    // The board turning toward its low (−x) rail: its nose swings to −x, its tail (−z) out toward +x, under the high rail
    // that throws; the hull's patches move so (ω × r).
    const yaw = 2.5;
    for (let o = 0; o < layout.stations * layout.lanes; o += 1) {
      const z = hull.point[o * 3 + 2];
      hull.hull[o * 3] -= yaw * z;
    }
    const [sheet] = sheetsOf(hull);
    expect(sheet.length).toBeGreaterThan(layout.stationLength);
    const aft = Math.hypot(sheet.aftVX, sheet.aftVY, sheet.aftVZ);
    const fore = Math.hypot(sheet.foreVX, sheet.foreVY, sheet.foreVZ);
    const mean = Math.hypot(sheet.vx, sheet.vy, sheet.vz);
    expect(aft).toBeGreaterThan(mean);
    expect(fore).toBeLessThan(aft);
    expect(sheet.fluxMean).toBeGreaterThanOrEqual(0);
    expect(sheet.fluxMean).toBeLessThanOrEqual(1);
    // Its water-weighted mean is still the mean: the fit through it.
    const at = sheet.fluxMean;
    expect(sheet.aftVY + (sheet.foreVY - sheet.aftVY) * at).toBeCloseTo(sheet.vy, 1);
  });

  it('throws more water the deeper the low rail is loaded (Compress), as Wagner\'s ρ·W·D', () => {
    const light = sheetsOf(hullAt({ speed: 12, bank: 40 * DEGREE, drift: 6 * DEGREE, sink: 0.03 }));
    const loaded = sheetsOf(hullAt({ speed: 12, bank: 40 * DEGREE, drift: 6 * DEGREE, sink: 0.08 }));
    expect(loaded[0].flux).toBeGreaterThan(1.5 * light[0].flux);
  });

  it('throws nothing out of the water or at rest', () => {
    expect(sheetsOf(hullAt({ speed: 10, sink: -0.3 }))).toHaveLength(0);
    expect(sheetsOf(hullAt({ speed: 0, bank: 30 * DEGREE }))).toHaveLength(0);
  });

  it('keeps the pile-up and the drops in their measured ranges', () => {
    expect(pileUp(0)).toBeCloseTo(Math.PI / 2, 6);
    expect(pileUp(30 * DEGREE)).toBeCloseTo(1.42, 6);
    expect(pileUp(45 * DEGREE)).toBeCloseTo(1.245, 6);
    // Carve sheets' 2–5 mm drops fall at 6.5–8.5 m/s, fast sheets' 1–3 mm at 4–6.5, with more mist.
    expect(sheetDrops(4)).toEqual({ fall: 7.5, mist: 0.05 });
    expect(sheetDrops(12).fall).toBeCloseTo(5.25, 6);
    expect(sheetDrops(12).mist).toBeCloseTo(0.22, 6);
  });

  // snap-fan (2026-11-05): a jet at 45° or more off its path (a high trim over a nearly flat station: Snap's nose-up trim,
  // or a deeply sunk low rail at a moderate bank) ran its exit through a negative tan(2α) and was drawn off the board.
  it('leaves a jet steeper than 45° off its path at the high rail of its own station, on the board (snap-fan)', () => {
    const steep = { speed: 6, bank: 14 * DEGREE, trim: 10 * DEGREE, sink: 0.15 };
    const half = Math.max(...layout.width) * 2;
    const sheets = sheetsOf(hullAt(steep));
    expect(sheets.length).toBeGreaterThan(0);
    for (const sheet of sheets) {
      // Across the board's frame (world x here: no yaw), within its beam; its curtain timed by a run of no more than it.
      expect(Math.abs(sheet.x)).toBeLessThan(half);
      expect(sheet.breakup).toBeLessThan(CURTAIN_CLOCK.longest + 1e-9);
    }
    // As before (`exits: 'old'`): the same water, its root put metres to the side.
    const old = hullAt(steep);
    old.exits = 'old';
    const before = sheetsOf(old);
    expect(before.map((sheet) => sheet.flux)).toEqual(sheets.map((sheet) => sheet.flux));
    expect(Math.max(...before.map((sheet) => Math.abs(sheet.x)))).toBeGreaterThan(5);
  });

  it('throws as before snap-fan with `exits: \'old\'`, bit for bit, and unchanged wherever every jet is under 45°', () => {
    const hash = (all: number[]) => {
      let h = 0x811c9dc5;
      const view = new DataView(new ArrayBuffer(8));
      for (const value of all) {
        view.setFloat64(0, value);
        for (let i = 0; i < 8; i += 1) h = Math.imul(h ^ view.getUint8(i), 0x01000193) >>> 0;
      }
      return h >>> 0;
    };
    const sweep = (exits?: 'old') => {
      const all: number[] = [];
      for (const trim of [4, 10, 16, 25]) for (const bank of [0, 8, 14, 33]) for (const sink of [0.03, 0.08, 0.15]) for (const drift of [0, 6]) {
        const hull = hullAt({ speed: 7, bank: bank * DEGREE, trim: trim * DEGREE, sink, drift: drift * DEGREE });
        if (exits) hull.exits = exits;
        // The fields of then. Those that came with the root on the waterline (order 34) are nought without the push on the hull.
        packBoardSheets(sheetsOf(hull)).forEach((value, k) => { if (k % BOARD_SHEET_STRIDE < SHEET_AT.rise) all.push(value); else expect(value).toBe(0); });
      }
      return all;
    };
    // The same sweep on the code before snap-fan (main 0b515dff).
    expect(hash(sweep('old'))).toBe(BEFORE_SNAP_FAN);
    // A carve whose jets all run under 45° off their paths: the default is the old, exactly.
    for (const options of [{ speed: 12, bank: 33 * DEGREE, drift: 6 * DEGREE, sink: 0.04 }, { speed: 10 }, { speed: 9, bank: 40 * DEGREE, sink: 0.08 }]) {
      const old = hullAt(options);
      old.exits = 'old';
      expect(packBoardSheets(sheetsOf(hullAt(options)))).toEqual(packBoardSheets(sheetsOf(old)));
    }
  });

  it('packs sheets for a message and back', () => {
    const sheets = sheetsOf(hullAt({ speed: 10 }));
    const packed = packBoardSheets(sheets);
    expect(packed).toHaveLength(sheets.length * BOARD_SHEET_STRIDE);
    const back = unpackBoardSheets(packed);
    for (const [n, sheet] of back.entries()) {
      for (const key of Object.keys(sheet) as (keyof typeof sheet)[]) expect(sheet[key]).toBeCloseTo(sheets[n][key], 4);
    }
  });
});

describe('what a turning board throws (`?snapSplash=on`)', () => {
  const RHO = 1025;
  type V = [number, number, number];
  const dot = (a: ArrayLike<number>, b: ArrayLike<number>) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  /** The hull over water that stands still: nose up by `trim`, its +x rail up by `roll`, going at `go` and swept round its own up by `sweep` degrees a second, its middle `sink` m under; then hull, water and all turned by `turn` (the water lies on a wall). */
  function pressed(o: { trim?: number; roll?: number; go: V; sweep?: number; sink?: number; turn?: (v: V) => V }): HullSprayBuffers {
    const { trim = 0, roll = 0, go, sweep = 200, sink = 0, turn = (v: V) => v } = o, hull = hullAt({ speed: 0, bank: roll * DEGREE, trim: trim * DEGREE }), n = layout.stations * layout.lanes, up = turn([0, 1, 0]);
    const X: V = [...hull.axisX] as V, Y: V = [...hull.axisY] as V, Z: V = [...hull.axisZ] as V;
    for (let k = 0; k < n; k += 1) {
      const x = layout.local[k * 3], z = layout.local[k * 3 + 2], at: V = [X[0] * x + Z[0] * z, X[1] * x + Z[1] * z - sink, X[2] * x + Z[2] * z];
      hull.point.set(turn(at), k * 3); hull.hull.set(turn([0, 1, 2].map((m) => go[m] + sweep * DEGREE * (z * X[m] - x * Z[m])) as V), k * 3); hull.normal.set(up, k * 3); hull.deep[k] = -at[1]; hull.depth[k] = -at[1] * up[1];
    }
    hull.axisX.set(turn(X)); hull.axisY.set(turn(Y)); hull.axisZ.set(turn(Z));
    return hull;
  }
  const push = (hull: HullSprayBuffers, newtons: number) => ({ x: hull.axisY[0] * newtons, y: hull.axisY[1] * newtons, z: hull.axisY[2] * newtons });
  const thrown = (hull: HullSprayBuffers, newtons = 700) => { const out = Array.from({ length: SPLASH_SHEETS }, createBoardSpraySheet); return out.slice(0, splashSheets(hull, push(hull, newtons), out)); };
  const own = (hull: HullSprayBuffers, newtons = 700) => thrown(hull, newtons).filter((s) => s.fan === 1);
  const speed = (s: { vx: number; vy: number; vz: number }) => Math.hypot(s.vx, s.vy, s.vz), kilos = (sheets: { flux: number }[]) => sheets.reduce((a, s) => a + s.flux, 0);

  it('leaves toward where the bottom pushes the water, as steeply as the bottom stands', () => {
    // Its -x rail up, sliding toward -x: the bottom faces -x and pushes the water there.
    const [s, ...rest] = own(pressed({ roll: -40, go: [-4, -2, 0] })), over = Math.atan2(s.vy, Math.hypot(s.vx, s.vz)) / DEGREE;
    expect(rest.length).toBeLessThan(2); expect(s.vx).toBeLessThan(-1); expect(Math.abs(s.vz)).toBeLessThan(0.2 * Math.abs(s.vx));
    expect(over).toBeCloseTo(40, 0);
    // 1.1 times as fast as the bottom goes through the water.
    expect(speed(s)).toBeGreaterThan(4.4); expect(speed(s)).toBeLessThan(6.5);
  });
  it('goes up over the crest off a wall, never into the water it comes from', () => {
    const [c, s] = [Math.cos(60 * DEGREE), Math.sin(60 * DEGREE)], turn = ([x, y, z]: V): V => [x, c * y - s * z, c * z + s * y], up = turn([0, 1, 0]);
    let seen = 0;
    for (const o of [{ trim: 30, go: [0, -2, 0] as V }, { trim: 30, go: [0, -1, 3] as V }, { trim: 20, roll: 30, go: [2, -2, 1] as V }, { roll: -35, go: [-3, -2, 0] as V }, { trim: -25, go: [0, -2, -2] as V }]) for (const q of own(pressed({ ...o, turn }))) {
      seen += 1; expect(Math.asin(Math.min(1, (q.vx * up[0] + q.vy * up[1] + q.vz * up[2]) / speed(q))) / DEGREE).toBeGreaterThan(THROWN.off - 1); expect(q.vy).toBeGreaterThan(0);
    }
    expect(seen).toBeGreaterThan(4);
  });
  it('never takes more than the push\'s momentum or its work with it, nor more water than the bottom pushes aside', () => {
    let most = 0;
    for (const trim of [0, 10, 25, 45, 60]) for (const roll of [0, 20, 50]) for (const sink of [-0.1, 0.05, 0.2]) for (const go of [[0, -2, 0], [0, -1, 5], [3, -0.5, 3], [0, 0.6, 5], [-4, -1, 1], [0, -0.01, 0]] as V[]) for (const N of [50, 700, 2500]) {
      const hull = pressed({ trim, roll, sink, go }), sheets = own(hull, N); if (!sheets.length) continue;
      let into = 0, aside = 0; for (let k = 0; k < layout.stations * layout.lanes; k += 1) { const v = -dot(hull.hull.subarray(k * 3, k * 3 + 3), hull.axisY); if (hull.depth[k] > 0 && v > 0) { into = Math.max(into, v); aside += RHO * hull.width[k] * hull.stationLength * v; } }
      const work = sheets.reduce((a, s) => a + 0.5 * s.flux * speed(s) ** 2, 0), carried = Math.hypot(...(['vx', 'vy', 'vz'] as const).map((k) => sheets.reduce((a, s) => a + s.flux * s[k], 0)));
      most = Math.max(most, carried / N); expect(work).toBeLessThanOrEqual(N * into * (1 + 1e-9)); expect(carried).toBeLessThanOrEqual(N * (1 + 1e-9)); expect(kilos(sheets)).toBeLessThanOrEqual(aside * (1 + 1e-9));
    }
    expect(most).toBeGreaterThan(0.5);
  });
  it('grows with how fast the board is swept round and how squarely it meets the water, and knows neither below', () => {
    const at = (sweep: number) => kilos(own(pressed({ roll: 35, go: [3, -2.5, 0], sweep })));
    expect(at(THROWN.sweeps[0] - 0.1)).toBe(0); expect(at(30)).toBeGreaterThan(0); expect(at(45)).toBeGreaterThan(at(30)); expect(at(THROWN.sweeps[1])).toBeGreaterThan(at(45));
    // A fast rail turn meets the water at a few degrees: today's jet alone.
    expect(own(pressed({ roll: 35, go: [0.5, -0.8, 10], sweep: 120 }))).toEqual([]);
  });
  describe('is the same water however the ride lies, on stored steps of two rides (`boardSpray.steps.json`)', () => {
    type Step = Omit<HullSprayBuffers, 'broad'> & { push: V };
    const stored = JSON.parse(readFileSync(new URL('./boardSpray.steps.json', import.meta.url), 'utf8')) as Record<string, Step>;
    /** The step with every place, direction and speed put through `turn`, and `drift` added to the hull's and the water's speed. */
    const moved = (q: Step, turn: (v: V) => V, drift: V = [0, 0, 0]) => {
      const each = (a: ArrayLike<number>, add: V = [0, 0, 0]) => Float64Array.from(Array.from({ length: a.length / 3 }, (_, k) => turn([a[k * 3], a[k * 3 + 1], a[k * 3 + 2]]).map((x, m) => x + add[m])).flat());
      const hull = { ...q, wind: 0, point: each(q.point), normal: each(q.normal), water: each(q.water, drift), hull: each(q.hull, drift), axisX: each(q.axisX), axisY: each(q.axisY), axisZ: each(q.axisZ) } as HullSprayBuffers;
      const [x, y, z] = turn(q.push), out = Array.from({ length: SPLASH_SHEETS }, createBoardSpraySheet);
      return out.slice(0, splashSheets(hull, { x, y, z }, out));
    };
    const same: (v: V) => V = (v) => v, near = (a: number, b: number) => expect(Math.abs(a - b)).toBeLessThan(1e-9 * Math.max(1, Math.abs(b)));
    for (const [name, step] of Object.entries(stored)) {
      const was = moved(step, same);
      it(`${name}: turned by 30, 60 and 90 deg about the vertical`, () => {
        expect(was.length).toBeGreaterThan(0); expect(was.some((s) => s.fan === 1)).toBe(true);
        for (const angle of [30, 60, 90]) {
          const [c, s] = [Math.cos(angle * DEGREE), Math.sin(angle * DEGREE)], turn = ([x, y, z]: V): V => [c * x + s * z, y, c * z - s * x], now = moved(step, turn);
          expect(now.map((q) => [q.fan, q.side])).toEqual(was.map((q) => [q.fan, q.side]));
          now.forEach((q, n) => {
            const b = was[n], v = turn([b.vx, b.vy, b.vz]), at = turn([b.x, b.y, b.z]), along = turn([b.alongX, 0, b.alongZ]);
            near(q.flux, b.flux); near(q.vx, v[0]); near(q.vy, v[1]); near(q.vz, v[2]); near(q.x, at[0]); near(q.y, at[1]); near(q.z, at[2]); near(q.length, b.length); near(q.alongX, along[0]); near(q.alongZ, along[2]);
          });
        }
      });
      it(`${name}: with 5 m/s more for hull and water alike`, () => {
        for (const drift of [[5, 0, 0], [0, 0, 5], [-3, 0, 4]] as V[]) {
          const now = moved(step, same, drift); expect(now).toHaveLength(was.length);
          now.forEach((q, n) => { const b = was[n]; near(q.flux, b.flux); near(q.vx, b.vx + drift[0]); near(q.vy, b.vy); near(q.vz, b.vz + drift[2]); near(q.x, b.x); near(q.y, b.y); near(q.z, b.z); });
        }
      });
    }
  });
  it('is nothing new for a hull whose path runs along the surface', () => {
    for (const bank of [0, 20, 33]) for (const drift of [0, 10]) for (const sink of [0.03, 0.06]) {
      const hull = hullAt({ speed: 10, bank: bank * DEGREE, drift: drift * DEGREE, sink }), was = sheetsOf(hull), now = thrown(hull, 1500);
      expect(now.filter((s) => s.fan === 1)).toEqual([]); expect(now).toEqual(was);
    }
    expect(BOARD_SHEETS).toBe(2);
  });
  it('throws nothing without a push, nothing out of the water, and hardly any off a bottom that stands still in it, however hard the hull is pushed', () => {
    const o = { trim: 35, go: [0, -3.5, 0] as V }; expect(kilos(own(pressed(o)))).toBeGreaterThan(5);
    expect(own(pressed(o), 0)).toEqual([]); expect(own(pressed({ ...o, go: [0, 4, 0] }))).toEqual([]); expect(own(pressed({ ...o, sink: -2 }))).toEqual([]);
    expect(kilos(own(pressed({ ...o, go: [0, -0.01, 0], sweep: THROWN.sweeps[1] }), 5000))).toBeLessThan(10);
  });
  it('throws no wall off a board that only stalls, however hard it is pushed: that is no sharp and fast movement', () => {
    for (const step of Object.values(JSON.parse(readFileSync(new URL('./boardSpray.steps.json', import.meta.url), 'utf8')) as Record<string, HullSprayBuffers & { push: V }>)) {
      // The same step with the hull going through the water at the share `slow` of its speed.
      const at = (slow: number) => {
        const hull = { ...step, wind: 0, hull: Float64Array.from(step.hull, (v, k) => step.water[k] + (v - step.water[k]) * slow) } as HullSprayBuffers, out = Array.from({ length: SPLASH_SHEETS }, createBoardSpraySheet);
        const all = out.slice(0, splashSheets(hull, { x: step.push[0], y: step.push[1], z: step.push[2] }, out)), mine = all.filter((s) => s.fan === 1), sum = kilos(mine);
        return { all, sum, pace: Math.hypot(...(['X', 'Y', 'Z'] as const).map((k) => mine.reduce((a, s) => a + s.flux * (s[`v${k.toLowerCase() as 'x'}`] - s[`water${k}`]), 0) / sum)), today: sheetsOf(hull) };
      };
      const whole = at(1), slowest = (THROWN.fast[0] - 0.3) / whole.pace;
      expect(whole.sum).toBeGreaterThan(50); expect(whole.pace).toBeGreaterThan(THROWN.fast[1]);
      // Still a throw a little slower; and today's water to the last drop where it stalls.
      expect(at((THROWN.fast[1] + 0.2) / whole.pace).sum).toBeGreaterThan(50);
      for (const slow of [slowest, slowest / 2]) { const { all, today } = at(slow); expect(all).toEqual(today); }
    }
  });
  it('throws the mirrored water off the mirrored board: a turn to the left as one to the right', () => {
    for (const step of Object.values(JSON.parse(readFileSync(new URL('./boardSpray.steps.json', import.meta.url), 'utf8')) as Record<string, HullSprayBuffers & { push: V }>)) {
      const { lanes, stations } = step, from = (p: number) => Math.floor(p / lanes) * lanes + (lanes - 1 - (p % lanes)), n = stations * lanes;
      const one = (a: ArrayLike<number>, sign = 1) => Float64Array.from({ length: n }, (_, p) => sign * a[from(p)]), three = (a: ArrayLike<number>) => Float64Array.from({ length: 3 * n }, (_, k) => (k % 3 ? 1 : -1) * a[3 * from(Math.floor(k / 3)) + (k % 3)]);
      const other = { ...step, wind: 0, width: one(step.width), across: one(step.across, -1), along: one(step.along), depth: one(step.depth), sea: one(step.sea), deep: one(step.deep), point: three(step.point), normal: three(step.normal), water: three(step.water), hull: three(step.hull),
        axisX: Float64Array.from(step.axisX, (v, k) => (k ? -v : v)), axisY: Float64Array.from(step.axisY, (v, k) => (k ? v : -v)), axisZ: Float64Array.from(step.axisZ, (v, k) => (k ? v : -v)) } as HullSprayBuffers;
      const thrownBy = (hull: HullSprayBuffers, x: number) => { const out = Array.from({ length: SPLASH_SHEETS }, createBoardSpraySheet); return out.slice(0, splashSheets(hull, { x, y: step.push[1], z: step.push[2] }, out)).filter((s) => s.fan === 1); };
      const right = thrownBy({ ...step, wind: 0 }, step.push[0]), left = thrownBy(other, -step.push[0]);
      expect(left).toHaveLength(right.length);
      left.forEach((s, k) => { const was = right[k]; for (const [a, b] of [[s.flux, was.flux], [-s.vx, was.vx], [s.vy, was.vy], [s.vz, was.vz], [-s.x, was.x], [s.z, was.z], [s.length, was.length]]) expect(Math.abs(a - b)).toBeLessThan(0.01 * Math.max(1, Math.abs(b))); });
    }
  });
  it('gives a snap of a ride a sheet as the clips have it: 4 to 9 m/s in a picture from the beach, 40 degrees up or more in it, over 50 kg a second', () => {
    const step = (JSON.parse(readFileSync(new URL('./boardSpray.steps.json', import.meta.url), 'utf8')) as Record<string, HullSprayBuffers & { push: V }>)['N-a3 at its highest nose'], out = Array.from({ length: SPLASH_SHEETS }, createBoardSpraySheet);
    const mine = out.slice(0, splashSheets({ ...step, wind: 0 }, { x: step.push[0], y: step.push[1], z: step.push[2] }, out)).filter((s) => s.fan === 1), most = mine.reduce((a, s) => (s.flux > a.flux ? s : a));
    expect(kilos(mine)).toBeGreaterThan(50); const seen = Math.hypot(most.vx, most.vy); expect(seen).toBeGreaterThan(4); expect(seen).toBeLessThan(9); expect(Math.asin(most.vy / seen) / DEGREE).toBeGreaterThan(40);
  });
  it('comes out of the wave: its root lies on the water from the first wet station of the pressed edge to the last, and no more water leaves than the bottom pushes aside', () => {
    const steps = JSON.parse(readFileSync(new URL('./boardSpray.steps.json', import.meta.url), 'utf8')) as Record<string, HullSprayBuffers & { push: V }>;
    for (const step of Object.values(steps)) {
      const { stations, lanes, stationLength, width, point, normal, deep, depth, sea, water, hull, axisY: Y } = step, out = Array.from({ length: SPLASH_SHEETS }, createBoardSpraySheet);
      const mine = out.slice(0, splashSheets({ ...step, wind: 0 }, { x: step.push[0], y: step.push[1], z: step.push[2] }, out)).filter((s) => s.fan === 1), wet = new Set<number>(); let aside = 0;
      for (let p = 0; p < stations * lanes; p += 1) {
        const into = -[0, 1, 2].reduce((a, m) => a + (hull[p * 3 + m] - water[p * 3 + m]) * Y[m], 0);
        if (depth[p] > 0 && sea[p] > 0 && into > 0) { wet.add(Math.floor(p / lanes)); aside += 1025 * width[p] * stationLength * into; }
      }
      // How far a place is over the water, square to it: over the patch nearest to it, whose own depth and direction are known.
      const over = (x: number, y: number, z: number) => { let least = Infinity, h = 0; for (let p = 0; p < stations * lanes; p += 1) { if (!(depth[p] > 0)) continue; const d = [x - point[p * 3], y - point[p * 3 + 1], z - point[p * 3 + 2]], far = Math.hypot(...d); if (far < least) { least = far; h = d[0] * normal![p * 3] + d[1] * normal![p * 3 + 1] + d[2] * normal![p * 3 + 2] - deep![p]; } } return h; };
      expect(mine.length).toBeGreaterThan(0);
      for (const s of mine) {
        expect(Math.hypot(s.alongX, s.rise, s.alongZ)).toBeCloseTo(1, 6);
        for (const at of [0, s.length]) expect(Math.abs(over(s.x + s.alongX * at, s.y + s.rise * at, s.z + s.alongZ * at))).toBeLessThan(0.12);
        expect(s.foot).toBeGreaterThan(0); expect(s.foot).toBeLessThanOrEqual(THROWN.foot * s.flux + 1e-9);
      }
      expect(mine.reduce((a, s) => a + s.length, 0)).toBeGreaterThan(0.75 * (wet.size - 1) * stationLength);
      expect(mine.reduce((a, s) => a + s.flux + s.foot, 0)).toBeLessThanOrEqual(aside + 1e-9);
    }
  });
  it('only reads the hull: asked again without the push it throws as ever', () => { const hull = pressed({ trim: 30, go: [0, -2, 4] }), was = JSON.stringify(sheetsOf(hull)); thrown(hull); expect(hull.broad).toBeUndefined(); expect(JSON.stringify(sheetsOf(hull))).toBe(was); });
});

describe('the spray sheet\'s curtain (spray-sheet)', () => {
  it('grows the sheet\'s flapping at Squire\'s rate: ρ_a U²/√(2σρh) for thin sheets, 0.22·U³ for thick ones', () => {
    expect(squireGrowth(0.002, 4)).toBeCloseTo((1.2 * 16) / Math.sqrt(2 * 0.072 * 1025 * 0.002), 6);
    expect(squireGrowth(0.04, 6)).toBeCloseTo(0.22 * 6 ** 3, -1);
    expect(squireGrowth(0.08, 6)).toBe(squireGrowth(0.04, 6));
  });

  it('is as thick as its water over the rail at its speed across it, and tears after 2.5 e-folds of the flapping', () => {
    // A compressed turn's sheet: 90 kg/s off 0.6 m of rail, 4 m/s across it, 6 m/s through the air.
    const curtain = sprayCurtain(90, 0.6, 4, 6, 7, 0.2, 1);
    expect(curtain.thickness).toBeCloseTo(90 / (1025 * 0.6 * 4), 6);
    expect(curtain.breakup).toBeCloseTo(CURTAIN_CLOCK.foldings / squireGrowth(curtain.thickness, 6), 6);
    expect(curtain.breakup).toBeGreaterThan(0.04);
    expect(curtain.breakup).toBeLessThan(0.06);
    // Its first drops (the wall jet's onset) never after the tear.
    expect(curtain.onset).toBeLessThanOrEqual(curtain.breakup);
    // Slow through the air it holds to the clamp; fast it tears at once (drops off the rail).
    expect(sprayCurtain(90, 0.6, 4, 2, 7, 0.2, 1).breakup).toBe(CURTAIN_CLOCK.longest);
    expect(sprayCurtain(90, 0.6, 4, 14, 14, 0.2, 1).breakup).toBe(0);
  });

  it('draws no curtain for the flat blister, under a millimetre, or still air', () => {
    expect(sprayCurtain(90, 0.6, 4, 6, 7, 0.2, 0.3).breakup).toBe(0);
    expect(sprayCurtain(1, 0.6, 4, 6, 7, 0.2, 1).breakup).toBe(0);
    expect(sprayCurtain(90, 0.6, 4, 0.2, 7, 0.2, 1).breakup).toBe(0);
  });
});
