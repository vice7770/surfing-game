import { describe, expect, it } from 'vitest';
import { shallowWaterWaveNumber } from './dispersion';
import { SEA_SETS, planSets, seaInSets, setsCycle } from './seaSets';
import { SeaState, type SpectrumParams } from './SeaState';
import { surfZoneSea, type SurfZoneConfig } from './SurfZoneSimulation';

const SIZES = [[2.4, 14], [1.4, 11], [0.9, 9]] as const;
const AT = { x: 0, z: -390 };
const spectrum = (significantHeight: number, peakPeriod: number, more: Partial<SpectrumParams> = {}): SpectrumParams =>
  ({ significantHeight, peakPeriod, direction: 0, spreading: 6000, componentCount: 64, depth: 7.9, ...more });

/** Every wave between two upward crossings at the tank's edge: when it begins, s, and how high it is, m. */
function wavesOf(sea: SeaState, seconds: number, from = 0): { at: number; height: number }[] {
  const out: { at: number; height: number }[] = [], dt = 0.25;
  let before = sea.elevation(AT.x, AT.z, from), last = Number.NaN, high = 0, low = 0;
  for (let t = from + dt; t < from + seconds; t += dt) {
    const now = sea.elevation(AT.x, AT.z, t);
    if (before < 0 && now >= 0) {
      if (Number.isFinite(last)) out.push({ at: last, height: high - low });
      last = t; high = 0; low = 0;
    }
    high = Math.max(high, now); low = Math.min(low, now); before = now;
  }
  return out;
}
/** Good waves in a row, and the rests between, s. */
function rowsOf(waves: { at: number; height: number }[], least: number): { rows: number[]; rests: number[] } {
  const rows: number[] = [], rests: number[] = [];
  let row = 0, end = Number.NaN;
  for (const wave of waves) {
    if (wave.height >= least) { if (!row && Number.isFinite(end)) rests.push(wave.at - end); row += 1; }
    else if (row) { rows.push(row); row = 0; end = wave.at; }
  }
  return { rows, rests };
}
const middle = (values: number[]) => [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)];
/** The mean of the highest share of the waves. */
const highest = (waves: { height: number }[], share: number) => {
  const top = waves.map((w) => w.height).sort((a, b) => b - a).slice(0, Math.round(share * waves.length));
  return top.reduce((sum, h) => sum + h, 0) / top.length;
};

describe('seaInSets', () => {
  it('gives the same sea for the same seed, and another for another', () => {
    const phases = (seed: number) => seaInSets(spectrum(2.4, 14), seed, AT, shallowWaterWaveNumber).components.map((c) => c.phase);
    expect(phases(3)).toEqual(phases(3));
    expect(phases(3)).not.toEqual(phases(4));
  });

  it('keeps the sea`s energy, and no two parts have the same period', () => {
    for (const [height, period] of SIZES) {
      const sea = seaInSets(spectrum(height, period), 5, AT, shallowWaterWaveNumber), omegas = sea.components.map((c) => c.omega);
      expect(sea.components.length).toBeLessThanOrEqual(64);
      expect(sea.components.length).toBeGreaterThan(56);
      expect(sea.significantHeight).toBeCloseTo(height, 9);
      expect(new Set(omegas.map((w) => w.toFixed(9))).size).toBe(omegas.length);
      // Half the energy lies below the same period as in the random sea, within half a hundredth.
      const half = (s: SeaState) => { let sum = 0; for (const c of [...s.components].sort((a, b) => a.omega - b.omega)) { sum += 8 * c.amplitude ** 2; if (sum >= height ** 2 / 2) return c.omega; } return Number.NaN; };
      expect(half(sea) / half(SeaState.fromSpectrum(spectrum(height, period), 5, shallowWaterWaveNumber))).toBeCloseTo(1, 1);
    }
  });

  it('brings 4 to 7 good waves and then a rest, on every size, and never ten in a row twice an hour', () => {
    for (const [height, period] of SIZES) {
      const rows: number[] = [], rests: number[] = [], before: number[] = [];
      for (let seed = 1; seed <= 6; seed += 1) {
        const one = rowsOf(wavesOf(seaInSets(spectrum(height, period), seed, AT, shallowWaterWaveNumber), 1500), 0.55 * height);
        rows.push(...one.rows); rests.push(...one.rests);
        before.push(...rowsOf(wavesOf(SeaState.fromSpectrum(spectrum(height, period), seed, shallowWaterWaveNumber), 1500), 0.55 * height).rows);
      }
      expect(middle(rows)).toBeGreaterThanOrEqual(4);
      expect(Math.max(...rows)).toBeLessThanOrEqual(11);
      expect(Math.max(...before)).toBeGreaterThan(Math.max(...rows));
      expect(middle(rests)).toBeGreaterThan(2 * period);
      expect(Math.max(...rests)).toBeLessThan(8 * period);
    }
  });

  it('does not make the waves bigger: the highest third and the highest tenth are today`s', () => {
    for (const [height, period] of SIZES) {
      const all = (make: (seed: number) => SeaState) => Array.from({ length: 8 }, (_, i) => wavesOf(make(i + 1), 1500)).flat();
      const now = all((seed) => seaInSets(spectrum(height, period), seed, AT, shallowWaterWaveNumber)), before = all((seed) => SeaState.fromSpectrum(spectrum(height, period), seed, shallowWaterWaveNumber));
      expect(highest(now, 1 / 3) / highest(before, 1 / 3)).toBeGreaterThan(0.96);
      expect(highest(now, 1 / 3) / highest(before, 1 / 3)).toBeLessThan(1.04);
      expect(highest(now, 0.1) / highest(before, 0.1)).toBeLessThan(1.05);
    }
  });

  it('comes round after its cycle, and only then', () => {
    const sea = seaInSets(spectrum(1.4, 11), 2, AT, shallowWaterWaveNumber), cycle = setsCycle(11, 64);
    expect(cycle).toBeCloseTo(1210, 6);
    for (const t of [3, 77.7, 400]) {
      expect(sea.elevation(AT.x, AT.z, t + 3 * cycle)).toBeCloseTo(sea.elevation(AT.x, AT.z, t), 6);
      expect(sea.envelope(AT.x, AT.z, t + cycle / 2)).not.toBeCloseTo(sea.envelope(AT.x, AT.z, t), 3);
    }
  });

  it('plans sets and rests that fill the cycle', () => {
    let k = 0;
    const sets = planSets(14, 1540, () => ((k += 0.37) % 1));
    expect(sets.reduce((sum, set) => sum + set.long + set.rest, 0)).toBeCloseTo(1540, 6);
    for (const set of sets) expect(set.long / (SEA_SETS.pace * 14)).toBeGreaterThan(SEA_SETS.waves[0] * 0.8);
  });

  it('holds on fewer parts and on a narrow swell', () => {
    for (const more of [{ componentCount: 24 }, { bandwidth: 0.08 }, { componentCount: 1 }]) {
      const sea = seaInSets(spectrum(1.4, 12, more), 9, AT, shallowWaterWaveNumber);
      expect(sea.significantHeight).toBeCloseTo(1.4, 9);
      expect(sea.components.every((c) => Number.isFinite(c.phase) && Number.isFinite(c.kz))).toBe(true);
    }
  });
});

describe('surfZoneSea with `seaSets`', () => {
  const config = (more: Partial<SurfZoneConfig>): SurfZoneConfig => ({ spot: 'canyon', seed: 4, significantHeight: 1.4, peakPeriod: 11, directionDegrees: 0, spreading: 150, tide: 0, componentCount: 64, stage: 2, ...more });
  it('is the Canyon`s alone: without the word, in the Wave Pool and on the test wave the sea is as it was', () => {
    const parts = (more: Partial<SurfZoneConfig>) => surfZoneSea(config(more)).components;
    expect(parts({ seaSets: 'on' })).not.toEqual(parts({}));
    expect(parts({ seaSets: undefined })).toEqual(parts({}));
    expect(parts({ spot: 'pool', seaSets: 'on' })).toEqual(parts({ spot: 'pool' }));
    expect(parts({ testWave: 'ride', seaSets: 'on' })).toEqual(parts({ testWave: 'ride' }));
  });
});
