import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { buildBoardShape } from './boardShape';
import {
  BOARD_SHEET_STRIDE, CURTAIN_CLOCK, createBoardSpraySheet, createHullSprayBuffers, hullSprayLayout, hullSpraySheets, packBoardSheets,
  BOARD_SHEETS, SPLASH_SHEETS, growing, pileUp, pressedSheet, sheetDrops, splashSheets, sprayCurtain, squireGrowth, unpackBoardSheets, type HullSprayBuffers,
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
        all.push(...packBoardSheets(sheetsOf(hull)));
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

describe('what a bottom pressed into the water throws (`?snapSplash=on`)', () => {
  const RHO = 1025;
  type V = [number, number, number];
  const dot = (a: ArrayLike<number>, b: ArrayLike<number>) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  /** The hull over water that stands still: nose up by `trim`, its +x rail up by `roll`, going at `go`, its middle `sink` m under; then hull, water and all turned by `turn` (the water lies on a wall). */
  function pressed(o: { trim?: number; roll?: number; go: V; sink?: number; turn?: (v: V) => V }): HullSprayBuffers {
    const { trim = 0, roll = 0, go, sink = 0, turn = (v: V) => v } = o, hull = hullAt({ speed: 0, bank: roll * DEGREE, trim: trim * DEGREE }), n = layout.stations * layout.lanes, up = turn([0, 1, 0]);
    const X: V = [...hull.axisX] as V, Y: V = [...hull.axisY] as V, Z: V = [...hull.axisZ] as V;
    for (let k = 0; k < n; k += 1) {
      const x = layout.local[k * 3], z = layout.local[k * 3 + 2], at: V = [X[0] * x + Z[0] * z, X[1] * x + Z[1] * z - sink, X[2] * x + Z[2] * z];
      hull.point.set(turn(at), k * 3); hull.hull.set(turn(go), k * 3); hull.normal.set(up, k * 3); hull.deep[k] = -at[1]; hull.depth[k] = -at[1] * up[1];
    }
    hull.axisX.set(turn(X)); hull.axisY.set(turn(Y)); hull.axisZ.set(turn(Z));
    return hull;
  }
  const push = (hull: HullSprayBuffers, newtons: number) => ({ x: hull.axisY[0] * newtons, y: hull.axisY[1] * newtons, z: hull.axisY[2] * newtons });
  const thrown = (hull: HullSprayBuffers, newtons = 700) => { const out = Array.from({ length: SPLASH_SHEETS }, createBoardSpraySheet); return out.slice(0, splashSheets(hull, push(hull, newtons), out)); };
  const own = (hull: HullSprayBuffers, newtons = 700) => thrown(hull, newtons).filter((s) => s.fan === 1);
  const speed = (s: { vx: number; vy: number; vz: number }) => Math.hypot(s.vx, s.vy, s.vz), kilos = (sheets: { flux: number }[]) => sheets.reduce((a, s) => a + s.flux, 0);

  it('is the planing plate\'s own for a path along the surface: N tan(tau / 2) / U at 2 U cos(tau / 2), its work the push\'s and its momentum the push\'s along the plate', () => {
    for (const tau of [6, 15, 30, 45].map((d) => d * DEGREE)) {
      const N = 700, U = 5, into = U * Math.sin(tau), { k, front } = growing(1, tau), s = pressedSheet(N, into, tau, k);
      expect(k).toBe(1); expect(front).toBe(1);
      expect(s.flux).toBeCloseTo((N * Math.tan(tau / 2)) / U, 9); expect(s.speed).toBeCloseTo(2 * U * Math.cos(tau / 2), 9);
      expect(0.5 * s.flux * s.speed ** 2).toBeCloseTo(N * into, 6);
      // It leaves half the angle over the surface, forward: level it carries what the plate drags, N sin(tau).
      expect(s.flux * s.speed * Math.cos(tau / 2)).toBeCloseTo(N * Math.sin(tau), 6);
    }
  });
  it('gives the known jet of what is pressed straight in: Zhao & Faltinsen\'s wedge of 20 deg, and the free plate\'s limits', () => {
    // Their wedge: water piled up to 1.51 V t (the table), the highest pressure 17.774 of rho V^2 / 2, which is the root's speed squared; the force 42.485 rho V^3 t on both sides.
    const beta = 20 * DEGREE, V = 1, into = V * Math.cos(beta), N = 42.485 / 2 / Math.cos(beta) * RHO, s = pressedSheet(N / 2, into, beta, pileUp(beta));
    expect(s.speed / 2 / Math.cos(beta / 2)).toBeCloseTo(Math.sqrt(17.774), 0); expect(Math.abs(s.speed / (2 * Math.sqrt(17.774)) - 1)).toBeLessThan(0.05);
    // Half of the push's work goes to its jet (Cointe and others): 0.32 rho V^2 t a side, and the file's own jet has 0.40.
    expect(s.flux / RHO).toBeGreaterThan(0.28); expect(s.flux / RHO).toBeLessThan(pileUp(beta) / (4 * Math.cos(beta)));
    // A plate whose back edge is free: 4/3 and one half by hand, and from there evenly to the steady one.
    expect(growing(0, 0).k).toBeCloseTo(4 / 3, 2); expect(growing(0, 0).front).toBeCloseTo(0.5, 2); expect(growing(-1, 0)).toEqual(growing(0, 0)); expect(growing(2, 0)).toEqual(growing(1, 0));
    let last = growing(0, 0.4); for (let r = 0.05; r <= 1; r += 0.05) { const g = growing(r, 0.4); expect(g.k).toBeLessThanOrEqual(last.k); expect(g.front).toBeGreaterThanOrEqual(last.front); last = g; }
  });
  it('throws the water up off the surface, half the bottom\'s angle over it, the way the bottom rises', () => {
    const [s, ...rest] = own(pressed({ trim: 40, go: [0, -2, 0] }));
    expect(rest).toEqual([]); expect(s.vz).toBeGreaterThan(0); expect(Math.abs(s.vx)).toBeLessThan(1e-9); expect(Math.atan2(s.vy, s.vz) / DEGREE).toBeCloseTo(20, 6);
    // Its root crosses the board from rail to rail.
    expect(Math.abs(s.alongX)).toBeCloseTo(1, 6); expect(s.length).toBeGreaterThan(0.2); expect(s.length).toBeLessThan(0.6);
    // Rolled as well, it goes to the raised rail's side; with the rail alone raised, straight over it, and more of it: the root is long and the way to it short.
    expect(own(pressed({ trim: 40, roll: 30, go: [0, -2, 0] }))[0].vx).toBeGreaterThan(1);
    const rail = own(pressed({ roll: 40, go: [0, -2, 0] })); expect(rail[0].vx).toBeGreaterThan(Math.abs(rail[0].vz)); expect(rail[0].length).toBeGreaterThan(1); expect(kilos(rail)).toBeGreaterThan(1.5 * s.flux);
  });
  it('never takes more than the push\'s work or its momentum with it', () => {
    let most = 0;
    for (const trim of [0, 10, 25, 45, 60]) for (const roll of [0, 20, 50]) for (const sink of [-0.1, 0.05, 0.2]) for (const go of [[0, -2, 0], [0, -1, 5], [3, -0.5, 3], [0, 0.6, 5], [-4, -1, 1]] as V[]) for (const N of [50, 700, 2500]) {
      const hull = pressed({ trim, roll, sink, go }), sheets = own(hull, N), into = -dot(go, hull.axisY); if (!sheets.length) continue;
      const work = sheets.reduce((a, s) => a + 0.5 * s.flux * speed(s) ** 2, 0), carried = Math.hypot(...(['vx', 'vy', 'vz'] as const).map((k) => sheets.reduce((a, s) => a + s.flux * s[k], 0)));
      expect(into).toBeGreaterThan(0); most = Math.max(most, work / (N * into)); expect(work).toBeLessThanOrEqual(N * into * (1 + 1e-9)); expect(carried).toBeLessThanOrEqual(N * (1 + 1e-9));
    }
    expect(most).toBeGreaterThan(0.2);
  });
  it('knows no up and down: on a wall it is the same water, turned with the wall', () => {
    const [c, s] = [Math.cos(55 * DEGREE), Math.sin(55 * DEGREE)], turn = ([x, y, z]: V): V => [x, c * y + s * z, c * z - s * y];
    // Poses without today's jet, which reads its depth straight up.
    for (const o of [{ trim: 35, roll: 20, go: [0, -1.6, 0] as V, sink: 0.05 }, { trim: 35, go: [0, -1.6, 1.4] as V, sink: 0.05 }]) {
      const flat = own(pressed(o)), wall = own(pressed({ ...o, turn }));
      expect(flat.length).toBeGreaterThan(0); expect(wall).toHaveLength(flat.length);
      flat.forEach((a, n) => { const v = turn([a.vx, a.vy, a.vz]), b = wall[n]; expect(b.flux).toBeCloseTo(a.flux, 9); expect(b.vx).toBeCloseTo(v[0], 9); expect(b.vy).toBeCloseTo(v[1], 9); expect(b.vz).toBeCloseTo(v[2], 9); });
    }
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
  it('throws the more the harder it is pushed, nothing without a push, nothing out of the water, and nothing with every edge deep under it', () => {
    const o = { trim: 35, go: [0, -2, 0] as V };
    expect(kilos(own(pressed(o), 1400))).toBeCloseTo(2 * kilos(own(pressed(o))), 6); expect(own(pressed(o), 0)).toEqual([]);
    expect(own(pressed({ ...o, go: [0, 2, 0] }))).toEqual([]); expect(own(pressed({ ...o, sink: -2 }))).toEqual([]); expect(own(pressed({ ...o, sink: 1.5 }))).toEqual([]);
  });
  it('throws nothing off a waterline that stands still, however hard the hull is pushed: seen from the root no pressure is higher than half rho (k W)^2', () => {
    const at = (v: number) => kilos(own(pressed({ trim: 35, go: [0, -v, 0] }), 700));
    // One body weight at 1 cm/s was 1.8 tonnes a second: a push divided by a speed near nothing (`eown`, 0.68 s before its highest nose).
    expect(at(0.01)).toBeLessThan(0.5); expect(at(0.1)).toBeLessThan(5); expect(at(0.1)).toBeGreaterThan(5 * at(0.01));
    // Pressed in fast the push is all there, as ever.
    expect(at(3)).toBeGreaterThan(1);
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
