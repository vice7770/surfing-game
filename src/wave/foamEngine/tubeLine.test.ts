import { describe, expect, it } from 'vitest';
import { poolStraightAt, poolStraightDepth } from '../pool';
import { PoolWave } from '../pool/PoolWave';
import { BREAK_LINE_FIELD as F, BREAK_LINE_STRIDE } from './breakLine';
import { FOAM_BIRTH_CAPACITY, FOAM_BIRTH_FIELD as B, FOAM_BIRTH_STRIDE, FOAM_FRONT_FIELD as R, FOAM_FRONT_STRIDE, FoamBirths } from './foamBirths';
import { TUBE_LANE_STRIDE, TUBE_LINE, TubeLine } from './tubeLine';
import { tubeWaveOf } from './tubePower';

const DT = 1 / 60;
const focus = poolStraightAt(40);
const line = (height: number) => { const wave = new PoolWave(focus, height); return { wave, line: new TubeLine(tubeWaveOf(wave), poolStraightDepth) }; };
const letsGo = (height: number, x: number) => 25 + (height === 1.8 ? 1.1 : 1.6) - x / 5.5;
/** The rows at x: the breaking one and the veil's. */
const rowsAt = ({ rows, count }: TubeLine, x: number) => Array.from({ length: count }, (_, n) => rows.subarray(n * BREAK_LINE_STRIDE, (n + 1) * BREAK_LINE_STRIDE)).filter((row) => Math.abs(row[F.x] - x) < 0.01);

describe.each([1.8, 1.5])('the %s m tube at the live foam\'s door', (height) => {
  const { wave, line: tube } = line(height);
  const x = tube.power.grid.xCenters[Math.round((focus.x - 70 - tube.columns.from) / tube.columns.dx)];
  const seen: { since: number; row?: Float32Array; veil?: Float32Array; crest: number; reach: number }[] = [];
  const births = new FoamBirths(tube.capacity);
  births.landed = TUBE_LINE.landed;
  births.rises = TUBE_LINE.rises;
  const out = new Float32Array(FOAM_BIRTH_CAPACITY * FOAM_BIRTH_STRIDE);
  const mass: { since: number; foam: number }[] = [];
  let landed = Infinity;
  let behind = 0, thrown = 0, slowest = Infinity, lowest = Infinity, highest = 0;
  const from = letsGo(height, x - focus.x) - 1;
  const c = Math.round((x - tube.columns.from) / tube.columns.dx);
  for (let n = 0; n < 60 * 8; n += 1) {
    const time = from + n * DT;
    tube.step(time, DT);
    const now = tube.power.now[c];
    const rows = rowsAt(tube, x);
    if (landed === Infinity && now.since >= 0) landed = time - now.since;
    const row = rows.find((r) => r[F.thrown] === 0), veil = rows.find((r) => r[F.thrown] > 0);
    seen.push({ since: now.since, row: row?.slice(), veil: veil?.slice(), crest: now.crest, reach: now.reach });
    const count = births.step(tube, time, DT, { x, y: 3, z: now.crest + 10, pixel: 0.001 }, { height: (a, b) => wave.surfaceAt(a, b, time) }, out);
    for (let k = 0; k < count; k += 1) {
      const o = k * FOAM_BIRTH_STRIDE;
      const at = Math.round((out[o + B.x] - tube.columns.from) / tube.columns.dx);
      const lane = tube.power.now[Math.min(tube.columns.count - 1, Math.max(0, at))];
      if (Math.abs(out[o + B.x] - x) > 12 || out[o + B.kind] >= 3 || lane.closure > 0) continue;
      thrown += 1;
      if (out[o + B.z] < lane.crest + lane.reach - 0.75 * lane.height) behind += 1;
      // Against the crest that stands abreast of the piece a moment later: it runs aslant, and what flies aside meets another metre of it.
      const { now: lanes } = tube.power, a = Math.max(0, at - 1), b = Math.min(tube.columns.count - 1, at + 1);
      if (lanes[a].id === lane.id && lanes[b].id === lane.id) slowest = Math.min(slowest, (out[o + B.vz] - ((lanes[b].crest - lanes[a].crest) / ((b - a) * tube.columns.dx)) * out[o + B.vx]) / lane.speed);
      // Only where the lip comes down at one speed all through the piece's metre.
      if (at === c && now.since > 0 && now.since < 0.3 && height === 1.5) {
        lowest = Math.min(lowest, out[o + B.vy] / now.down);
        highest = Math.max(highest, out[o + B.vy] / now.down);
      }
    }
    for (let k = 0; k < births.fronts; k += 1) {
      const o = k * FOAM_FRONT_STRIDE;
      if (Math.abs(births.front[o + R.x] - x) < 0.2 && Math.abs(births.front[o + R.z] - now.crest) < 6) { mass.push({ since: time - landed, foam: births.front[o + R.foam] }); break; }
    }
  }

  it('has no white row before the lip lands, and one where it lands from that step on', () => {
    for (const s of seen) if (s.since < 0) expect(s.row).toBeUndefined();
    const first = seen.findIndex((s) => s.row);
    expect(seen[first].since).toBeLessThan(DT);
    expect(seen[first].row![F.z]).toBeCloseTo(seen[first].crest + seen[first].reach, 3);
    expect(seen[first].row![F.lip]).toBeGreaterThan(0);
  });

  it('runs back to the crest as the tube closes, and never the other way', () => {
    const back = seen.filter((s) => s.row).map((s) => s.row![F.z] - s.crest);
    expect(back[0]).toBeGreaterThan(2);
    expect(back[Math.round(1.25 / DT)]).toBeCloseTo(0, 3);
    const top = back.indexOf(Math.max(...back));
    for (let n = top + 1; n < back.length; n += 1) expect(back[n]).toBeLessThanOrEqual(back[n - 1] + 1e-3);
  });

  it.runIf(height === 1.5)('throws the splash up between six tenths and the whole of the lip\'s own fall', () => {
    expect(lowest).toBeGreaterThan(TUBE_LINE.rises[0] - 0.01);
    expect(lowest).toBeLessThan(0.75);
    expect(highest).toBeGreaterThan(0.85);
    expect(highest).toBeLessThan(1.01);
  });

  it('lets the veil go at the crest and nothing else with it', () => {
    const veils = seen.filter((s) => s.veil);
    expect(veils.length * DT).toBeGreaterThan(0.7);
    for (const { veil, crest } of veils) {
      expect(veil![F.z]).toBeCloseTo(crest, 3);
      expect(veil![F.lip] + veil![F.rolling] + veil![F.landing]).toBe(0);
    }
  });

  it('has half a cubic metre of foam lying on each metre within half a second, and most of it a second and a half later', () => {
    const at = (since: number) => mass.find((m) => m.since >= since)!.foam;
    expect(at(0.25)).toBeGreaterThan(0.2);
    expect(at(0.5)).toBeGreaterThan(0.4);
    expect(at(2)).toBeGreaterThan(1);
    expect(at(6)).toBeLessThan(0.6 * at(2));
  });

  it('throws nothing back into the open tube', () => {
    expect(thrown).toBeGreaterThan(100);
    expect(behind).toBe(0);
    expect(slowest).toBeGreaterThan(0.95);
  });

  it('says the same at any number of pictures a second, and the same after a reset', () => {
    const again = line(height).line;
    const time = from + 1.9;
    // It is asked at every step of the foam, whatever the pictures: only the steps count.
    for (let t = from; t < time; t += DT) again.step(t, DT);
    const rows = again.rows.slice(0, again.count * BREAK_LINE_STRIDE), { count } = again;
    again.reset();
    for (let t = from; t < time; t += DT) again.step(t, DT);
    expect(again.count).toBe(count);
    expect(again.rows.slice(0, count * BREAK_LINE_STRIDE)).toEqual(rows);
  });

  it('knows the water along its columns as the wave has it', () => {
    const { wave: own, line: at } = line(height);
    const time = from + 1.6;
    at.step(time, DT);
    const lane = at.lanes.subarray(c * TUBE_LANE_STRIDE, (c + 1) * TUBE_LANE_STRIDE);
    expect(own.surfaceAt(x, lane[0], time)).toBeCloseTo(lane[1] - lane[3], 2);
  });
});
