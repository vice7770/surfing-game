import { describe, expect, it } from 'vitest';
import { SteepFaceTracker, type SteepSea } from '../SteepFaceTracker';
import { STEEP_HEAD, STEEP_LANES, STEEP_LANE_STRIDE, SteepStack, emptyLane, smooth } from '../steepMap';
import { LIP_ROWS, LIP_RUNS, LIP_TIP, lipLands, lipOutline } from './lipTable';
import { LIP_STATIONS, NOTE_FLOATS, SHEET_ROWS, TUBE, TubeLip, emptyNote, lipLasts, lipThrown, noteAt } from './tubeLip';

/** A wave made by hand, as in `SteepFaceTracker.test.ts`: 2 m high over `depth` m of still water, its crest at an angle to the shore, its white running toward −x at 7 m/s. */
function wave(depth = 1.6, tube = true) {
  const sea = { time: 0, front: 66 };
  const crest = (x: number) => -140 + 6 * sea.time - 0.5 * (x - 60);
  const eta = (x: number, z: number) => { const u = z - crest(x); return 2 * (1 - (u < 0 ? smooth(-u / 14) : smooth((u / 8) ** 0.9))); };
  const source: SteepSea = {
    nodeZ: -300,
    column: (x, z, into) => { for (let k = 0; k < into.length; k += 1) into[k] = eta(x, z + k); },
    stillDepthAt: (x, z) => Math.max(0.2, depth - (z - crest(x)) / 20),
    whites: (visit) => { for (let x = 71.5; x >= sea.front; x -= 1) visit(x, crest(x) + 1); },
  };
  const tracker = new SteepFaceTracker(-1, { from: 40, reef: 67, to: -70 });
  tracker.tube = tube;
  const run = (seconds: number, each?: () => void) => {
    for (let n = 0; n < Math.round(seconds * 60); n += 1) {
      sea.time += 1 / 60;
      sea.front -= 7 / 60;
      tracker.update(source, sea.time, 1 / 60);
      each?.();
    }
  };
  return { sea, eta, tracker, run };
}
const at = (lip: TubeLip, n: number, row: number) => Array.from(lip.place.subarray(3 * (n * SHEET_ROWS + row), 3 * (n * SHEET_ROWS + row) + 3));

describe('the runs\' lip', () => {
  it('lies on the wall while it is upright, reaches further ahead the longer it falls, and ends lower than it began', () => {
    const out = new Float64Array(2 * LIP_ROWS);
    for (const { over, lands } of LIP_RUNS) {
      let before = 0;
      for (let part = 0.2; part <= lands; part += 0.05) {
        lipOutline(over, part, out);
        expect(out[2 * LIP_TIP]).toBeGreaterThan(before - 0.01);
        before = out[2 * LIP_TIP];
        expect(out[0]).toBeCloseTo(0, 1);
        expect(out[1]).toBeCloseTo(1, 1);
      }
      expect(lipLands(over)).toBeCloseTo(lands, 6);
    }
    // 2.11 m over 1.5 times its depth: 0.93 s and 1.8 m (TUBE.md).
    expect(lipLasts(1.5, 2.11)).toBeCloseTo(0.95, 1);
  });

  it('is thrown by high waves on the near end alone, by none under 0.8 of the depth and by no wall that does not stand', () => {
    expect(lipThrown(1.2, 1, 35, -1)).toBe(1);
    expect(lipThrown(0.8, 1, 35, -1)).toBe(0);
    expect(lipThrown(1.2, 1, 22, -1)).toBe(0);
    expect(lipThrown(1.2, 0.7, 35, -1)).toBe(0);
    expect(lipThrown(1.2, 1, 35, 1)).toBe(0);
  });
});

describe('the lip on the steep wall', () => {
  const { sea, eta, tracker, run } = wave(), lip = new TubeLip(), stack = new SteepStack(), spot = { z: 0, y: 0 };
  run(5);
  const shown = lip.set(tracker.map, tracker.notes, 0, eta), [reading] = tracker.read();
  /** How far (z, y) is from the drawn wall on the line x, m. */
  const off = (x: number, z: number, y: number) => {
    stack.at(tracker.map, x);
    const { zc } = stack.lanes[0];
    let near = Infinity, was: [number, number] | undefined;
    for (let q = -60; q <= 700; q += 1) {
      const own = zc + (q < 0 ? -0.6 * (q / 60) ** 2 : 8 * (q / 700) ** 3);
      stack.put(own, eta(x, own), spot);
      if (was) {
        const [az, ay] = was, ez = spot.z - az, ey = spot.y - ay, long = ez * ez + ey * ey, t = long > 0 ? Math.min(1, Math.max(0, ((z - az) * ez + (y - ay) * ey) / long)) : 0;
        near = Math.min(near, Math.hypot(az + t * ez - z, ay + t * ey - y));
      }
      was = [spot.z, spot.y];
    }
    return near;
  };

  it('hangs from the white\'s end back to where it lands, as far as the white runs while it falls, and is lying down behind that', () => {
    expect(shown).toBe(true);
    expect(Math.abs(lip.from - reading.front)).toBeLessThan(0.01);
    const fallen = emptyNote();
    noteAt(tracker.notes, tracker.map, 0, lip.lands, fallen);
    expect(fallen.falls).toBeGreaterThan(0.7);
    expect(Math.abs(lip.lands - reading.front - 7 * fallen.falls)).toBeLessThan(0.7);
    expect(lip.to).toBeGreaterThan(lip.lands + 2);
    expect(Math.max(...lip.shows)).toBeGreaterThan(0.98);
  });

  it('ends on the wall with both its edges, and lies on it at both ends of its length', () => {
    for (let n = 0; n < LIP_STATIONS; n += 1) {
      const rows = [2, SHEET_ROWS - 2];
      if (lip.shows[n] < 0.005) for (let row = 2; row < SHEET_ROWS - 1; row += 3) rows.push(row);
      for (const row of rows) { const [x, y, z] = at(lip, n, row); expect(off(x, z, y), `station ${n}, row ${row}`).toBeLessThan(0.021); }
    }
    expect(lip.shows[0]).toBeLessThan(0.005);
    expect(lip.shows[LIP_STATIONS - 1]).toBeLessThan(0.005);
  });

  it('has the runs\' outline at each place, on a wave of that height, to 2 cm', () => {
    const lane = emptyLane(), note = emptyNote(), out = new Float64Array(2 * LIP_ROWS);
    let seen = 0;
    for (let n = 0; n < LIP_STATIONS; n += 1) {
      if (lip.shows[n] < 0.999) continue;
      const [x, crestY, crestZ] = at(lip, n, 2), H = (tracker.map.laneAt(0, x, lane), lane.top - lane.low);
      noteAt(tracker.notes, tracker.map, 0, x, note);
      lipOutline(note.over, (note.age / note.falls) * lipLands(note.over), out);
      // Its upper side down to the tip; the underside is brought on to the drawn wall.
      for (let row = 1; row <= LIP_TIP; row += 1) {
        const [, y, z] = at(lip, n, 2 + row);
        expect(Math.hypot(z - crestZ - H * out[2 * row], y - (lane.low + H * out[2 * row + 1])), `station ${n}, row ${row}`).toBeLessThan(0.02);
      }
      expect(crestY).toBeCloseTo(lane.top, 1);
      seen += 1;
    }
    expect(seen).toBeGreaterThan(10);
  });

  it('bends by a decimetre at most between places 0.25 m apart, along its length', () => {
    const step = (lip.to - lip.from) / (LIP_STATIONS - 1);
    for (let n = 1; n < LIP_STATIONS - 1; n += 1) for (let row = 2; row < SHEET_ROWS - 1; row += 1) {
      const [a, b, c] = [at(lip, n - 1, row), at(lip, n, row), at(lip, n + 1, row)];
      if (Math.max(lip.shows[n - 1], lip.shows[n], lip.shows[n + 1]) < 0.02) continue;
      for (const k of [1, 2]) expect(Math.abs(a[k] - 2 * b[k] + c[k]) * (0.25 / step) ** 2, `station ${n}, row ${row}`).toBeLessThan(0.1);
    }
  });

  it('looks up on its upper side and down under its tip', () => {
    const n = lip.shows.indexOf(Math.max(...lip.shows)), face = (row: number) => lip.faces[3 * (n * SHEET_ROWS + row) + 1];
    expect(face(3)).toBeGreaterThan(0.5);
    expect(face(2 + LIP_TIP + 4)).toBeLessThan(0);
  });

  it('holds the wall under it until it has landed, and lets it go behind that', () => {
    const lane = emptyLane(), { map } = tracker;
    map.laneAt(0, lip.lands, lane);
    expect(lane.g).toBeGreaterThan(0.9);
    map.laneAt(0, lip.lands + 7 * (TUBE.past + TUBE.leaves) + 3, lane);
    expect(lane.g).toBeLessThan(0.1);
    for (const n of [0, 1, STEEP_LANES - 2, STEEP_LANES - 1]) expect(tracker.lanes[STEEP_HEAD + n * STEEP_LANE_STRIDE + 6]).toBe(0);
  });

  it('moves without a jump, from its beginning until the white has left the near end', () => {
    const other = wave(), one = new TubeLip(), was = new Map<number, number>();
    let most = 0, seen = 0;
    other.run(8, () => {
      const on = one.set(other.tracker.map, other.tracker.notes, 0, other.eta);
      const now = new Map<number, number>();
      if (on) for (let n = 0; n < LIP_STATIONS; n += 1) now.set(n, one.shows[n]);
      // How much of it shows, on places of the reef that stand still.
      const share = (x: number) => { if (!on || x < one.from || x > one.to) return 0; const s = ((x - one.from) / (one.to - one.from)) * (LIP_STATIONS - 1), i = Math.min(LIP_STATIONS - 2, Math.floor(s)); return one.shows[i] * (i + 1 - s) + one.shows[i + 1] * (s - i); };
      for (let x = 20; x < 60; x += 2) { const v = share(x); most = Math.max(most, Math.abs(v - (was.get(x) ?? 0))); was.set(x, v); if (v > 0.9) seen += 1; }
    });
    expect(seen).toBeGreaterThan(200);
    expect(most).toBeLessThan(0.2);
    expect(other.sea.front).toBeLessThan(12);
    expect(one.set(other.tracker.map, other.tracker.notes, 0, other.eta)).toBe(false);
  });

  it('is nowhere over deep water, and notes nothing with the switch off', () => {
    const [deep, off] = [wave(3), wave(1.6, false)];
    deep.run(5); off.run(5);
    expect(new TubeLip().set(deep.tracker.map, deep.tracker.notes, 0, deep.eta)).toBe(false);
    expect(off.tracker.notes).toEqual(new Float32Array(NOTE_FLOATS));
    expect(sea.time).toBeCloseTo(5, 6);
  });
});
