import { describe, expect, it } from 'vitest';
import { createBoardSpraySheet, packBoardSheets, placeTear } from '../physics/boardSpray';
import { FAN, FAN_STRIDE, FanRing, dropDiameter, dropsOf, dropSpectrum, fallSpeed, fanPosition, landingTime, mistOf, throwFan } from './boardFan';
import { seededRandom } from './random';

const GRAVITY = 9.81;

describe('the boards\' spray fan (spray-rework)', () => {
  it('falls at Gunn & Kinzer\'s measured terminal speeds', () => {
    expect(fallSpeed(0.001)).toBeCloseTo(4.03, 2);
    expect(fallSpeed(0.003)).toBeCloseTo(8.06, 2);
    expect(fallSpeed(0.0015)).toBeGreaterThan(fallSpeed(0.001));
    expect(fallSpeed(0.01)).toBeCloseTo(9.17, 2);
  });

  it('flies each drop as the linear drag toward its terminal velocity does, stepped finely', () => {
    const tau = fallSpeed(0.002) / GRAVITY;
    const wind = 3;
    let x = 0; let y = 1; let z = 0; let vx = 4; let vy = 6; let vz = -2;
    const dt = 1e-4;
    for (let t = 0; t < 0.8 - dt / 2; t += dt) {
      vx += (-vx / tau) * dt;
      vy += (-GRAVITY - vy / tau) * dt;
      vz += (-(vz - wind) / tau) * dt;
      x += vx * dt; y += vy * dt; z += vz * dt;
    }
    const at = new Float64Array(6);
    fanPosition(0, 1, 0, 4, 6, -2, tau, wind, 0.8, at);
    expect(at[0]).toBeCloseTo(x, 2);
    expect(at[1]).toBeCloseTo(y, 2);
    expect(at[2]).toBeCloseTo(z, 2);
    expect(at[4]).toBeCloseTo(vy, 2);
  });

  it('lands each drop back on the water it left, after its apex', () => {
    const tau = fallSpeed(0.003) / GRAVITY;
    const life = landingTime(0.1, 5, tau, 0);
    const at = new Float64Array(6);
    fanPosition(0, 0.1, 0, 0, 5, 0, tau, 0, life, at);
    expect(at[1]).toBeCloseTo(0, 2);
    expect(at[4]).toBeLessThan(0);
    // In a vacuum it would fly 2 × 5 / g; the air brings it down sooner.
    expect(life).toBeLessThan((2 * 5) / GRAVITY + 0.05);
    expect(landingTime(0.1, 50, tau, 0)).toBeLessThanOrEqual(FAN.longest);
  });

  it('throws FAN.perKg streaks a kilogram at the setting\'s share, from the sheet, its mist born later on their flights', () => {
    const sheet = { ...createBoardSpraySheet(), x: 1, y: 0.05, z: 2, alongX: 0, alongZ: 1, length: 0.5, vx: 3, vy: 5, vz: 1, flux: 60, spread: 0.5 };
    const packed = packBoardSheets([sheet]);
    const streaks = new FanRing(4096);
    const mist = new FanRing(512);
    const random = seededRandom(1, 2);
    let thrown = 0;
    for (let n = 0; n < 60; n += 1) thrown += throwFan(packed, 1, n / 60, 1 / 60, 0.5, random, () => 0, 0, streaks, mist);
    // 60 kg/s for a second at half the share, less the mist's share; each streak then stands for twice the water.
    const expected = 60 * (1 - FAN.mistShare) * FAN.perKg * 0.5;
    expect(thrown).toBeGreaterThan(0.9 * expected);
    expect(thrown).toBeLessThan(1.1 * expected);
    expect(streaks.data[9]).toBeCloseTo(1 / (FAN.perKg * 0.5), 6);
    for (let k = 0; k < 200; k += 1) {
      const o = k * FAN_STRIDE;
      // From along the root, upward, landing within the longest flight.
      expect(streaks.data[o + 2]).toBeGreaterThanOrEqual(2 - 1e-6);
      expect(streaks.data[o + 2]).toBeLessThanOrEqual(2.5 + 1e-6);
      expect(streaks.data[o + 5]).toBeGreaterThan(0);
      expect(streaks.data[o + 10]).toBeGreaterThan(0.3);
      expect(streaks.data[o + 10]).toBeLessThanOrEqual(FAN.longest);
    }
    // The mist's water: its share of the whole, in puffs of FAN.mistMass (at this setting, twice it), born later on.
    let puffs = 0;
    let water = 0;
    for (let k = 0; k < mist.limit; k += 1) {
      const o = k * FAN_STRIDE;
      if (!(mist.data[o + 3] < 100)) continue;
      puffs += 1;
      water += mist.data[o + 9];
    }
    expect(puffs).toBeGreaterThan(0);
    expect(water).toBeGreaterThan(0.6 * 60 * FAN.mistShare);
    expect(water).toBeLessThan(1.4 * 60 * FAN.mistShare);
  });

  /** A sheet leaving at `past` m/s past a board that runs at 6 m/s, thrown for a second: its streaks and its mist. */
  const throwPast = (past: number, slowBare?: boolean, loose?: boolean) => {
    const sheet = { ...createBoardSpraySheet(), x: 1, y: 0.05, z: 2, alongX: 0, alongZ: 1, length: 0.5, vx: past * 0.8, vy: past * 0.6, vz: 6, boardZ: 6, flux: 80, spread: 0.5 };
    const streaks = new FanRing(8192);
    const mist = new FanRing(1024);
    const random = seededRandom(1, 2);
    for (let n = 0; n < 60; n += 1) throwFan(packBoardSheets([sheet]), 1, n / 60, 1 / 60, 1, random, () => 0, 0, streaks, mist, undefined, slowBare, loose);
    return { streaks: streaks.data, mist: mist.data, puffs: mist.head, next: random() };
  };

  it('makes the mist of water that leaves fast past the hull: none at 2.5 m/s, half at 3.5, all from 4.5 (the drops drawn one by one)', () => {
    expect([2.5, 3.5, 4.5, 6].map(mistOf)).toEqual([0, 0.5, 1, 1]);
    const [slow, middle, edge, fast] = [2.5, 3.5, 4.5, 6].map((past) => ({ today: throwPast(past), now: throwPast(past, true) }));
    expect(slow.now.puffs).toBe(0);
    expect(middle.now.puffs / middle.today.puffs).toBeGreaterThan(0.4);
    expect(middle.now.puffs / middle.today.puffs).toBeLessThan(0.6);
    for (const { today, now } of [edge, fast]) {
      expect(today.puffs).toBeGreaterThan(400);
      expect(now.mist).toEqual(today.mist);
    }
    // A puff left out moves nothing else: every drop is the same, and so are the random numbers after it.
    for (const { today, now } of [slow, middle, edge, fast]) {
      expect(now.streaks).toEqual(today.streaks);
      expect(now.next).toBe(today.next);
    }
  });

  it('makes no mist off a board that has lost its surfer, however fast its water leaves; its drops are the same', () => {
    for (const past of [2.5, 3.5, 6, 11]) {
      const ridden = throwPast(past, true), loose = throwPast(past, true, true);
      expect(loose.puffs).toBe(0);
      expect(loose.streaks).toEqual(ridden.streaks);
      expect(loose.next).toBe(ridden.next);
    }
    expect(throwPast(6, true).puffs).toBeGreaterThan(400);
  });

  it('makes no drops of the water a loose board or one with a lying surfer pushes aside slowly, and leaves a standing one\'s as they are (the drops drawn one by one)', () => {
    expect([[0.7, 1.9], [1.25, 5], [1.625, 1.625], [5, 2], [5.6, 3]].map(([past, over]) => dropsOf(past, over))).toEqual([0, 0, 0.5, 1, 1]);
    /** Thrown for a second off a board that runs at `board` m/s, its water leaving at `past` m/s to the side: the records, how many, the next random number. */
    const thrown = (board: number, past: number, slowBare: boolean, who: 'loose' | 'lying' | 'standing') => {
      const sheet = { ...createBoardSpraySheet(), x: 1, y: 0.05, z: 2, alongX: 0, alongZ: 1, length: 0.5, vx: past, vy: -0.2, vz: board, boardZ: board, flux: 40, spread: 0.1 };
      const streaks = new FanRing(8192), random = seededRandom(1, 2);
      let count = 0;
      for (let n = 0; n < 60; n += 1) count += throwFan(packBoardSheets([sheet]), 1, n / 60, 1 / 60, 1, random, () => 0, 0, streaks, new FanRing(1024), undefined, slowBare, who === 'loose', who === 'lying');
      return { data: streaks.data, count, next: random() };
    };
    // Let go, or lying under a climbing surfer: tens of kilos a second at walking pace.
    for (const [board, past, who] of [[0.5, 0.6, 'loose'], [0.5, 0.6, 'lying'], [4, 1.1, 'loose']] as const) {
      const today = thrown(board, past, false, who), now = thrown(board, past, true, who);
      expect(today.count).toBeGreaterThan(2000);
      expect(now.count).toBe(0);
      expect(now.next).toBe(today.next);
    }
    // Under a standing surfer nothing changes, however slow; nor while paddling in at 2.5 m/s and faster, nor where the water leaves fast.
    for (const [board, past, who] of [[0.5, 0.6, 'standing'], [7, 0.6, 'standing'], [2.5, 1.1, 'lying'], [1, 3, 'lying'], [1, 3, 'loose']] as const) {
      expect(thrown(board, past, true, who)).toEqual(thrown(board, past, false, who));
    }
  });

  it('throws a torn sheet\'s drops from where its curtain tears, the larger ones there, some shed on the way', () => {
    const sheet = { ...createBoardSpraySheet(), x: 5, y: 0.04, z: 20, alongX: 0, alongZ: 1, length: 0.6, vx: 6, vy: 5, vz: 2, flux: 80, spread: 0.3, onset: 0.03, breakup: 0.1 };
    placeTear(sheet, 5, 0.04, 20, 0, 1, 0.6, 6, 5, -6, 6, 5, 2, 0.1);
    const streaks = new FanRing(8192);
    throwFan(packBoardSheets([sheet]), 1, 0, 0.5, 1, seededRandom(3, 4), () => 0, 0, streaks, new FanRing(1024));
    let atTear = 0;
    let total = 0;
    let tearSize = 0;
    let shedSize = 0;
    for (let k = 0; k < streaks.limit; k += 1) {
      const o = k * FAN_STRIDE;
      if (!(streaks.data[o + 3] < 100)) continue;
      total += 1;
      if (streaks.data[o] > 5.4) {
        atTear += 1;
        tearSize += streaks.data[o + 8];
      } else {
        shedSize += streaks.data[o + 8];
      }
    }
    expect(atTear / total).toBeGreaterThan(0.7);
    expect(atTear / total).toBeLessThan(0.95);
    // The tear's drops the larger (the shed's are under the knee).
    expect(tearSize / atTear).toBeGreaterThan(shedSize / (total - atTear));
  });

  it('picks its drops by volume from the spectrum: half under the knee, none past the cap', () => {
    const knee = 0.001;
    const sizes = Array.from({ length: 4000 }, (_, k) => dropDiameter((k + 0.5) / 4000, knee, 0.006));
    const under = sizes.filter((d) => d < knee).length / sizes.length;
    expect(under).toBeGreaterThan(0.45);
    expect(under).toBeLessThan(0.55);
    expect(Math.min(...sizes)).toBeGreaterThanOrEqual(FAN.smallest);
    expect(Math.max(...sizes)).toBeLessThanOrEqual(0.006 + 1e-9);
    // The knee: 2 mm off slow sheets, 1 mm off fast; fast air caps the largest (12σ/ρ_a U²).
    expect(dropSpectrum(3).knee).toBeCloseTo(0.002, 6);
    expect(dropSpectrum(8).knee).toBeCloseTo(0.001, 6);
    expect(dropSpectrum(4).largest).toBeCloseTo(0.006, 6);
    expect(dropSpectrum(15).largest).toBeCloseTo((12 * 0.072) / (1.2 * 225), 6);
  });

  it('keeps to the front of its ring at a lower Particles setting', () => {
    const ring = new FanRing(100);
    ring.setLimit(25);
    for (let n = 0; n < 60; n += 1) expect(ring.claim()).toBeLessThan(25 * FAN_STRIDE);
    expect(ring.dirtyCount).toBe(25);
  });

  // Every graphics change hands the level over again (`SurfGame.applyGraphics`): the row of the big-wave light, turned in a paused turn, emptied the spray.
  it('keeps the drops in the air when the limit stays as it was, and starts empty at another', () => {
    const ring = new FanRing(100), born = () => ring.data[3] < Number.MAX_VALUE;
    ring.setLimit(25);
    ring.data[ring.claim() + 3] = 4;
    ring.setLimit(25);
    expect([born(), ring.head]).toEqual([true, 1]);
    ring.setLimit(50);
    expect([born(), ring.head]).toEqual([false, 0]);
  });
});
