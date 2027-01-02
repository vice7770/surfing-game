import { describe, expect, it } from 'vitest';
import { PoolWave } from '../pool/PoolWave';
import { tubeFloor } from '../pool/TubeRun';
import { heldFoam, massOf } from './foamBirths';
import { BREAK_LINE_FIELD as F, BREAK_LINE_STRIDE } from './breakLine';
import { TubeLine } from './tubeLine';
import { TubePower, tubeWaveOf } from './tubePower';
import { borePower, pileFresh, pileRow, pileToe, pileWhite, type PileThere } from './tubePile';

const focus = { x: 84, z: -213 };
const DT = 1 / 60;

describe.each([1.5, 1.8, 2])('the new tube\'s broken wave, %s m', (height) => {
  const wave = new PoolWave(focus, height, 'on'), run = wave.tube!, depth = tubeFloor(focus, height);
  const lands = (lane: number) => 5 + wave.release(lane) + run.flight(lane);
  /** The lane's power step by step from just before its landing, and the lane. */
  function follow(lane: number, seconds = 9) {
    const power = new TubePower(tubeWaveOf(wave), depth, { nx: 1, dx: 1, xCenters: new Float64Array([focus.x + lane]) });
    const steps: { since: number; lip: number; bore: number; stands: number; height: number; reach: number }[] = [];
    for (let n = -6; n < seconds * 60 * run.tau; n += 1) {
      power.step(lands(lane) + n * DT, DT);
      steps.push({ since: n * DT / run.tau, lip: power.lip[0], bore: power.pulse[0], stands: power.stands[0], height: power.now[0].height, reach: power.furthest[0] });
    }
    return { power, steps };
  }

  it('pays in an open lane what the written wave loses, with no gap', () => {
    for (const lane of [0, -30]) {
      const { power, steps } = follow(lane);
      const paid = steps.reduce((sum, s) => sum + (s.lip + s.bore) * DT, 0);
      // Over level water, all of its depth, a bore gives less than over a trough: 0.77 to 0.82 of it.
      expect(paid / power.loses[0]).toBeGreaterThan(0.7);
      expect(paid / power.loses[0]).toBeLessThan(1.1);
      const most = Math.max(...steps.map((s) => s.bore));
      for (const s of steps) {
        if (s.since < 0) expect(s.lip + s.bore).toBe(0);
        else if (s.since > 0.1 && s.since < 7) expect(s.lip + s.bore, `${s.since} s`).toBeGreaterThan(0.2 * most);
      }
      // Under the lip there is no bore yet, and it is whole when the lip has poured out.
      const at = (since: number) => steps.find((s) => s.since >= since)!;
      expect(at(0.3).bore).toBeLessThan(0.25 * most);
      expect(at(1.3).bore).toBeGreaterThan(0.9 * most);
    }
  });

  it('pays no more than the wave has in the last lanes before the beach, where the wave is let down sooner than a bore would be', () => {
    // Where the wave breaks so far off the shore, m, or the last that break whole.
    const { banks, taper } = run.spec, last = banks[0] + taper[0];
    for (const off of [80, 60, 50]) {
      let lane = 0;
      while (lane > last && focus.z + wave.skew * lane + wave.speed * wave.release(lane) < -off) lane -= 1;
      const { power, steps } = follow(lane);
      const paid = steps.reduce((sum, s) => sum + (s.lip + s.bore) * DT, 0);
      expect(paid).toBeGreaterThan(0);
      expect(paid / power.loses[0], String(lane)).toBeLessThan(1.1);
    }
  });

  it('carries its foam on its front, from the landing to the toe', () => {
    const { steps } = follow(-30), toe = pileToe(run), mass = { foam: 0, length: 0, thick: 0, eddies: 0, size: 0, life: 0 };
    for (const s of steps) {
      if (!(s.since > 0) || s.since > 7) continue;
      if (s.since < 0.3) expect(s.stands).toBeCloseTo(s.reach, 9);
      expect(s.stands).toBeGreaterThan(0.25 * toe);
      const most = massOf(heldFoam(1e6, run.speed, s.height, 1.5), run.speed, s.height, 1.5, mass).length;
      if (s.since > 1.2) expect(s.stands + most).toBeCloseTo(toe, 6);
      expect(s.stands).toBeLessThan(toe);
    }
    const line = new TubeLine(tubeWaveOf(wave), depth);
    line.step(lands(-30) + 2, DT);
    const c = Math.round((focus.x - 30 - line.columns.from) / line.columns.dx), { power } = line;
    const row = Array.from({ length: line.count }, (_, n) => line.rows.subarray(n * BREAK_LINE_STRIDE, (n + 1) * BREAK_LINE_STRIDE)).find((r) => r[F.x] === Math.fround(power.grid.xCenters[c]))!;
    // The water ahead of the wave lies level: its whole depth is there.
    expect(row[F.depth]).toBeCloseTo(depth(row[F.x], power.now[c].crest + power.now[c].front), 2);
    expect(row[F.z] - power.now[c].crest).toBeCloseTo(pileRow(run, 2, power.furthest[c], power.now[c].height), 1);
  });

  it('is white where and as long as the advisor says', () => {
    const { power } = follow(-30, 0.1), toe = pileToe(run), flight = run.flight(-30), home = run.stop - flight / 2;
    const reach = power.furthest[0];
    const there = (since: number): PileThere => {
      const filled = Math.max(0, Math.min(1, (since * run.tau + flight - run.stop) / flight)), closure = filled * filled * (3 - 2 * filled);
      return { since: since * run.tau, reach, back: reach * Math.max(0, 1 - 2 * closure), closed: Math.max(0, since * run.tau - home), open: 1 };
    };
    const white = (since: number, ahead: number) => pileWhite(run, there(since), ahead);
    expect(white(0, reach)).toBe(0);
    expect(white(0.2, reach)).toBeGreaterThan(0.95);
    // The tube is clean while it is open, and so is the water ahead of the toe, always.
    for (const since of [0.1, 0.2, 0.4]) for (const d of [-3, -1, 0, 1, 1.5]) expect(white(since, d * run.s), `${since} s, ${d} m`).toBe(0);
    for (let since = 0; since < 9; since += 0.1) for (const d of [1.01, 2, 5]) expect(white(since, toe + d * run.s)).toBe(0);
    // Closed from the toe to the crest from 1.0 s on, and to 1.5 m behind it from 1.2 s on, until 3 s.
    for (let since = 1; since < 3; since += 0.05) for (let d = 0; d < toe - 0.25 * run.s; d += 0.1) expect(white(since, d), `${since.toFixed(2)} s, ${d.toFixed(1)} m`).toBeGreaterThan(0.95);
    for (let since = 1.25; since < 3; since += 0.05) for (let d = -1.5 * run.s; d < 0; d += 0.1) expect(white(since, d)).toBeGreaterThan(0.95);
    // Then it opens from the toe up and keeps its upper half until 5 s; behind it the mat is closed for 2 m and lace at 9.
    expect(white(5, toe)).toBeLessThan(0.6);
    for (const since of [3, 4, 5]) for (let d = 0; d < 0.45 * toe; d += 0.1) expect(white(since, d)).toBeGreaterThan(0.95);
    const tau = run.tau * run.speed / 5.9;
    for (const torn of [0, 0.5, 1]) expect(pileWhite(run, there(4), -2 * tau, torn)).toBeGreaterThan(0.9);
    expect(white(4, -5 * tau)).toBeLessThan(0.9);
    expect(white(4, -9 * tau)).toBeLessThan(0.3);
    expect(white(4, -9 * tau)).toBeGreaterThan(0.03);
    expect(pileWhite(run, there(4), -6 * tau, 0) - pileWhite(run, there(4), -6 * tau, 1)).toBeGreaterThan(0.2);
    for (const torn of [0, 1]) expect(pileWhite(run, there(4), -15 * tau, torn)).toBe(0);
    // Fresh on the young front; the mat and the old front are a net with holes.
    expect(pileFresh(run, 1, run.tau, 2)).toBe(1);
    expect(pileFresh(run, 0.7, run.tau, -5)).toBeLessThan(0.4);
    expect(pileFresh(run, 0.9, 8 * run.tau, 2)).toBeLessThan(0.3);
    // Gone before the next wave breaks here, without a step.
    expect(white(8.7, 0)).toBe(0);
    for (let since = 0; since < 9; since += DT) for (let d = -24; d < 10; d += 0.5) expect(Math.abs(white(since + DT, d) - white(since, d)), `${since.toFixed(2)} s, ${d} m`).toBeLessThan(0.35);
  });
});

it('pays as a bore: by the cube of its height, more over shallow water, and nothing when there is none', () => {
  // 1.42 m over 1.5 m of water at 5.9 m/s: 14.6 kW a metre.
  expect(borePower(5.9, 1.42, 1.5) / 1000).toBeCloseTo((1025 * 9.81 * 5.9 * 1.42 ** 3) / (4 * 2.92) / 1000, 1);
  expect(borePower(5.9, 1.42, 1)).toBeGreaterThan(borePower(5.9, 1.42, 2));
  expect(borePower(5.9, 0, 0)).toBe(0);
  expect(borePower(5.9, 1, -1)).toBe(borePower(5.9, 1, 0));
});
