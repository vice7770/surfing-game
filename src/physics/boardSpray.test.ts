import { describe, expect, it } from 'vitest';
import { buildBoardShape } from './boardShape';
import {
  BOARD_SHEET_STRIDE, CURTAIN_CLOCK, createBoardSpraySheet, createHullSprayBuffers, hullSprayLayout, hullSpraySheets, packBoardSheets,
  BOARD_SHEETS, SPLASH_SHEETS, pileUp, sheetDrops, splashSheets, sprayCurtain, squireGrowth, unpackBoardSheets, type HullSprayBuffers,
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

describe('what goes over a leading rail (`?snapSplash=on`)', () => {
  const push = (hull: HullSprayBuffers, newtons: number) => ({ x: hull.axisY[0] * newtons, y: hull.axisY[1] * newtons, z: hull.axisY[2] * newtons });
  const thrown = (hull: HullSprayBuffers, newtons = 700) => { const out = Array.from({ length: SPLASH_SHEETS }, createBoardSpraySheet); return out.slice(0, splashSheets(hull, push(hull, newtons), out)); };
  /** Both rails under water, the bottom facing the way it is pushed: the tail of a turn at the top. */
  const broadside = { speed: 6, bank: 20 * DEGREE, drift: 80 * DEGREE, sink: 0.3 };
  const momentum = (sheets: ReturnType<typeof thrown>) => Math.hypot(...(['vx', 'vy', 'vz'] as const).map((k) => sheets.reduce((s, q) => s + q.flux * q[k], 0)));

  it('throws over the leading rail when the hull goes broadside with both rails under, in the place of the flat blister', () => {
    const hull = hullAt(broadside), rail = thrown(hull).filter((s) => s.fan === 1);
    expect(rail).toHaveLength(1); expect(rail[0].side).toBe(1);
    // At 20 deg to its path: N tan(10 deg) / U = 20 kg/s at 700 N and 6 m/s, and away over the water at 2 U cos(10 deg), less the share of a real sheet.
    expect(rail[0].flux).toBeGreaterThan(12); expect(rail[0].flux).toBeLessThan(24);
    const speed = Math.hypot(rail[0].vx, rail[0].vy, rail[0].vz); expect(speed).toBeGreaterThan(8); expect(speed).toBeLessThan(12); expect(rail[0].vx).toBeGreaterThan(7); expect(rail[0].vy).toBeGreaterThan(2);
    // Every wetted station's water goes over the rail here, so none is left for the blister, which threw it lower on both sides.
    expect(thrown(hull)).toHaveLength(1); const blister = sheetsOf(hull); expect(blister).toHaveLength(2); for (const s of blister) expect(Math.hypot(s.vx, s.vy, s.vz)).toBeLessThan(0.8 * speed);
  });
  it('never carries more than the hull\'s own push', () => { for (const bank of [5, 20, 45, 70]) for (const newtons of [100, 700, 2500]) for (const drift of [20, 80]) expect(momentum(thrown(hullAt({ ...broadside, bank: bank * DEGREE, drift: drift * DEGREE }), newtons)), `${bank} ${drift} ${newtons}`).toBeLessThanOrEqual(newtons * (1 + 1e-9)); });
  it('throws the more the harder it is pushed, and nothing without a push', () => {
    const rail = (n: number) => thrown(hullAt(broadside), n).filter((s) => s.fan === 1).reduce((s, q) => s + q.flux, 0);
    expect(rail(1400)).toBeCloseTo(2 * rail(700), 6); expect(rail(0)).toBe(0);
  });
  it('lets the water close over a rail that goes slow for its depth, and keeps under what a rail dug in throws down', () => {
    const rail = (o: Parameters<typeof hullAt>[0]) => thrown(hullAt(o)).filter((s) => s.fan === 1).reduce((s, q) => s + q.flux, 0);
    expect(rail({ ...broadside, speed: 1.2 })).toBe(0);
    // Going toward the low rail the bottom has to be pushed into the water by the trim alone; 20 deg down is dug in.
    expect(rail({ ...broadside, drift: -80 * DEGREE, trim: 30 * DEGREE })).toBe(0);
  });
  it('is nothing new for a board that runs straight, and leaves the sheets that were there as they are', () => {
    for (const bank of [0, 33]) {
      const hull = hullAt({ speed: 10, bank: bank * DEGREE, sink: 0.04 }), was = sheetsOf(hull), now = thrown(hull);
      expect(now.filter((s) => s.fan === 1)).toEqual([]); expect(now.map((s) => s.flux)).toEqual(was.map((s) => s.flux)); expect(now.map((s) => s.vy)).toEqual(was.map((s) => s.vy));
    }
    expect(BOARD_SHEETS).toBe(2);
  });
  it('only reads the hull: asked again without the push it throws as ever', () => { const hull = hullAt(broadside), was = JSON.stringify(sheetsOf(hull)); thrown(hull); expect(hull.broad).toBeUndefined(); expect(JSON.stringify(sheetsOf(hull))).toBe(was); });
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
