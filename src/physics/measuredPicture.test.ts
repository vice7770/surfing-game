import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { MEASURED_LOG, MEASURED_ONES, MEASURED_PICTURE, MEASURED_WATER, measuredBin, measuredMultipliers } from './measuredPicture';
import { DEFAULT_WEIGHTS, continuousPlant, design, discretise, measuredPlantAt, plantAt, scheduledDesign, type DesignWeights } from './predictiveBalance';

// Step 3.6m (docs/research/stability/measured-picture/README.md §0.1): the table is 3.6e's set (c), entry for entry, and
// with every multiplier 1 the measured picture is the shipped one, bit for bit.
const FITS = join(__dirname, '../../docs/research/stability/board-fit/results');
const SOURCES = { tall: 'fit/fit-tall.json', compress: 'fit/fit-Compress.json', tuck: 'fit-ltv/fit-tuck.json' } as const;
const HIS: DesignWeights = { ...DEFAULT_WEIGHTS, riderBody: 'two', plantFloor: 6 };

describe('the measured picture (3.6m)', () => {
  it('is 3.6e\'s set (c) of the chosen fits, entry for entry', () => {
    for (const [stance, file] of Object.entries(SOURCES) as [keyof typeof SOURCES, string][]) {
      const fit = JSON.parse(readFileSync(join(FITS, file), 'utf8'));
      const mine = MEASURED_PICTURE[stance];
      expect(mine.edges).toEqual(fit.edges);
      expect(mine.bins.length).toBe(fit.bins.length);
      fit.bins.forEach((b: { nested: { c: { mult: Record<string, number> } } }, i: number) => {
        expect(mine.bins[i]).toEqual(b.nested.c.mult);
      });
    }
    expect(MEASURED_PICTURE.tuck.fit).toBe('speed-following');
    expect(MEASURED_PICTURE.tuck.bins.every((b) => b.Iz === undefined)).toBe(true);
  });

  it('takes the stance\'s own bin and interpolates between the stances in 3.6e\'s parameter space', () => {
    expect(measuredBin(3, [8.7, 10.1])).toBe(0);
    expect(measuredBin(8.7, [8.7, 10.1])).toBe(1);
    expect(measuredBin(10.1, [8.7, 10.1])).toBe(2);
    const at = (v: number, d: number) => measuredMultipliers(v, d);
    expect(at(6, 0).rollK).toBe(MEASURED_PICTURE.tall.bins[0].rollK);
    expect(at(9.5, 0.3).Iz).toBe(MEASURED_PICTURE.compress.bins[1].Iz);
    expect(at(9.5, 0.45).Iz).toBe(1);
    const mid = at(6, 0.195);
    const a = MEASURED_PICTURE.tall.bins[0], b = MEASURED_PICTURE.compress.bins[0];
    const f = 0.195 / 0.3;
    expect(mid.slipN).toBeCloseTo(a.slipN! + f * (b.slipN! - a.slipN!), 12);
    expect(mid.J).toBeCloseTo(Math.exp((1 - f) * Math.log(a.J!) + f * Math.log(b.J!)), 12);
    expect(mid.Ix).toBe(0); // tall's lowest bin has the board's roll inertia at its bound, 0
    for (const k of [...MEASURED_WATER, ...MEASURED_LOG]) expect(Number.isNaN(at(11, 0.195)[k])).toBe(false);
  });

  it('with every multiplier 1 builds the shipped plant and the shipped designs, bit for bit', () => {
    for (const depth of [0, 0.195, 0.3, 0.45]) for (const speed of [4, 6, 8.5, 9.5, 12]) for (const rail of [0, (12 * Math.PI) / 180]) {
      const a = measuredPlantAt(speed, depth, { rail, body: true, plantFloor: 6, stanceDeep: true }, MEASURED_ONES);
      const b = plantAt(speed, depth, { rail, body: true, plantFloor: 6, stanceDeep: true });
      const da = continuousPlant(a.y, a.t), db = continuousPlant(b.y, b.t);
      expect(da.a).toEqual(db.a);
      expect(da.b).toEqual(db.b);
    }
    for (const [speed, depth] of [[6, 0], [9.5, 0.3], [7, 0.45]]) {
      const p = measuredPlantAt(speed, depth, { rail: 0, body: true, plantFloor: 6, stanceDeep: true }, MEASURED_ONES);
      const d = design(p.y, p.t, HIS);
      const s = scheduledDesign(speed, depth, 0, HIS);
      expect(d.k).toEqual(s.k);
      expect(d.l).toEqual(s.l);
      expect(d.phiN).toEqual(s.phiN);
    }
  });

  it('is read by scheduledDesign only when the weights ask for it', () => {
    const m = scheduledDesign(6, 0.3, 0, { ...HIS, picture: 'measured' });
    const p = measuredPlantAt(6, 0.3, { rail: 0, body: true, plantFloor: 6, stanceDeep: true });
    const { a, b } = continuousPlant(p.y, p.t);
    expect(m.phi).toEqual(discretise(a, b, 1 / 60).phi);
    expect(scheduledDesign(6, 0.3, 0, HIS).phi).not.toEqual(m.phi);
  });
});
