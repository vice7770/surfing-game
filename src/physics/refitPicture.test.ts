import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { DEFAULT_WEIGHTS, SCHEDULE_DEPTHS_DEEP, SCHEDULE_RAILS, scheduledDesign, type DesignWeights } from './predictiveBalance';
import { REFIT_KEYS, REFIT_R1, deepPictureMultipliers, refitFade } from './refitPicture';

// Step 3.6t (docs/research/stability/deep-picture/README.md): R1 is 3.6n's frozen set, entry for entry; the fade is
// 3.6r's; with the switch the shallow knots and the knots from the cap on are today's designs, bit for bit.
const FITS = join(__dirname, '../../docs/research/stability/physical-refit/results/fit');
const HIS: DesignWeights = { ...DEFAULT_WEIGHTS, riderBody: 'two', plantFloor: 6 };
const DEEP: DesignWeights = { ...HIS, picture: 'deep' };

describe('the deep picture (3.6t)', () => {
  it('is 3.6n\'s R1 for Compress and the tuck, entry for entry', () => {
    for (const [stance, file] of [['compress', 'fit-Compress.json'], ['tuck', 'fit-tuck.json']] as const) {
      const fit = JSON.parse(readFileSync(join(FITS, file), 'utf8'));
      expect(REFIT_R1[stance].edges).toEqual(fit.edges);
      expect(REFIT_R1[stance].bins.length).toBe(fit.bins.length);
      fit.bins.forEach((b: { R1: { mult: Record<string, number> } }, i: number) => {
        expect(REFIT_R1[stance].bins[i]).toEqual(b.R1.mult);
      });
      expect(fit.held).toEqual(['Ix', 'Iz', 'J', 'lower', 'upper']);
    }
  });

  it('is R1 at rail 0, every multiplier 1 from the 12° cap, and nothing shallower than 0.30 m', () => {
    expect(deepPictureMultipliers(7, 0, 0)).toBeUndefined();
    expect(deepPictureMultipliers(7, 0.195, 0)).toBeUndefined();
    const c = deepPictureMultipliers(7, 0.3, 0)!;
    for (const k of REFIT_KEYS) expect(c[k]).toBe(REFIT_R1.compress.bins[0][k]);
    expect([c.Ix, c.Iz, c.J, c.lower, c.upper]).toEqual([1, 1, 1, 1, 1]);
    const t = deepPictureMultipliers(9.5, 0.45, 0)!;
    for (const k of REFIT_KEYS) expect(t[k]).toBe(REFIT_R1.tuck.bins[1][k]);
    const cap = deepPictureMultipliers(9.5, 0.45, (15 * Math.PI) / 180)!;
    for (const k of REFIT_KEYS) expect(cap[k]).toBe(1);
    expect(refitFade((12 * Math.PI) / 180)).toBe(1);
    const f = refitFade(SCHEDULE_RAILS[1]);
    expect(f).toBeCloseTo(10 / 12, 12);
    const r = deepPictureMultipliers(6, 0.3, SCHEDULE_RAILS[1])!;
    const m = REFIT_R1.compress.bins[0];
    expect(r.slipN).toBe(m.slipN + f * (1 - m.slipN));
    expect(r.kt).toBe(Math.exp((1 - f) * Math.log(m.kt)));
  });

  it('leaves the shallow knots, and every knot from the cap on, today\'s designs bit for bit', () => {
    for (const v of [6, 8, 9.5]) {
      for (const d of SCHEDULE_DEPTHS_DEEP) {
        for (const r of SCHEDULE_RAILS) {
          if (d >= 0.3 && r < (12 * Math.PI) / 180) continue;
          const a = scheduledDesign(v, d, r, DEEP), b = scheduledDesign(v, d, r, HIS);
          expect(a.phi).toEqual(b.phi);
          expect(a.k).toEqual(b.k);
          expect(a.l).toEqual(b.l);
        }
      }
    }
    const a = scheduledDesign(7, 0.3, 0, DEEP), b = scheduledDesign(7, 0.3, 0, HIS);
    expect(a.k).not.toEqual(b.k);
  });
});
