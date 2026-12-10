import { describe, expect, it } from 'vitest';
import { faceStreakPhaseKeep, faceStreakWaterPars } from './faceStreaks';

/** A seeded uniform generator, so the sample is the same on every run. */
function generator(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 2 ** 32;
  };
}

describe('faceStreaks: the two flow-map phases (round G8)', () => {
  it('draws a phase alone as before and lifts mid-cycle by sqrt 2', () => {
    expect(faceStreakPhaseKeep(0)).toBe(1);
    expect(faceStreakPhaseKeep(1)).toBe(1);
    expect(faceStreakPhaseKeep(0.5)).toBeCloseTo(Math.SQRT2, 12);
  });

  it('keeps the summed slopes at one contrast through the cycle (two unrelated phases)', () => {
    const random = generator(8);
    const n = 20000;
    const a = Array.from({ length: n }, () => random() * 2 - 1);
    const b = Array.from({ length: n }, () => random() * 2 - 1);
    const rms = (values: number[]) => Math.sqrt(values.reduce((sum, v) => sum + v * v, 0) / values.length);
    const one = rms(a);
    for (const w of [0, 0.1, 0.25, 0.5, 0.75, 0.9, 1]) {
      const linear = a.map((x, i) => w * x + (1 - w) * b[i]);
      const kept = linear.map((x) => x * faceStreakPhaseKeep(w));
      expect(rms(kept) / one, `w ${w}`).toBeGreaterThan(0.97);
      expect(rms(kept) / one, `w ${w}`).toBeLessThan(1.03);
    }
    // Before the fix the contrast fell to about 0.71 at mid-cycle and came back each half period.
    expect(rms(a.map((x, i) => 0.5 * x + 0.5 * b[i])) / one).toBeLessThan(0.74);
  });

  it('applies the factor to the slopes only in the program, not to their unresolved variance', () => {
    expect(faceStreakWaterPars).toContain('float keep = inversesqrt( w * w + ( 1.0 - w ) * ( 1.0 - w ) );');
    expect(faceStreakWaterPars).toContain('vec4 t = vec4( keep * ( w * ta.xy + ( 1.0 - w ) * tb.xy ), w * ta.zw + ( 1.0 - w ) * tb.zw );');
  });
});
