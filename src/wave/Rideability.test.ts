import { describe, expect, it } from 'vitest';
import { FASTEST_SURFER, measureRideability, rideability } from './Rideability';

describe('rideability', () => {
  it('reports the share of clean waves that outrun the fastest measured surfer', () => {
    const stats = rideability([
      { angleDegrees: 35, fit: 0.9, peelSpeed: 10 },
      { angleDegrees: 25, fit: 0.9, peelSpeed: 14 },
      { angleDegrees: 30, fit: 0.9, peelSpeed: 13 },
      { angleDegrees: 20, fit: 0.1, peelSpeed: 40 },
    ]);
    expect(FASTEST_SURFER).toBe(12.5);
    expect(stats.fastShare).toBeCloseTo(2 / 3, 12);
    expect(rideability([{ angleDegrees: 35, fit: 0.9 }]).fastShare).toBeNaN();
  });

  it('shares the measured waves among close-outs, mixed peaks and each skill level', () => {
    const stats = rideability([
      { angleDegrees: 5, fit: 0.9 },
      { angleDegrees: 20, fit: 0.9 },
      { angleDegrees: 28, fit: 0.9 },
      { angleDegrees: 35, fit: 0.9 },
      { angleDegrees: 45, fit: 0.9 },
      { angleDegrees: 70, fit: 0.9 },
      { angleDegrees: 50, fit: 0.1 },
      undefined,
    ]);
    expect(stats.samples).toBe(8);
    expect(stats.waves).toBe(7);
    expect(stats.mixed).toBeCloseTo(1 / 7, 12);
    expect(stats.closeout).toBeCloseTo(2 / 7, 12);
    // Makeable shares are cumulative: a wave a beginner can make, a professional can too.
    expect(stats.makeable.professional).toBeCloseTo(4 / 7, 12);
    expect(stats.makeable.advanced).toBeCloseTo(3 / 7, 12);
    expect(stats.makeable.intermediate).toBeCloseTo(2 / 7, 12);
    expect(stats.makeable.beginner).toBeCloseTo(1 / 7, 12);
    // Angles of mixed peaks mean little, so the histogram and median use the clean waves only.
    expect(stats.histogram).toEqual([1, 0, 2, 1, 1, 0, 0, 1, 0]);
    expect(stats.medianAngle).toBe(31.5);
  });

  it('reports no waves without a single break', () => {
    const stats = rideability([undefined, undefined]);
    expect(stats.waves).toBe(0);
    expect(stats.closeout).toBe(0);
    expect(stats.makeable.professional).toBe(0);
    expect(Number.isNaN(stats.medianAngle)).toBe(true);
  });

  it('reports the median peel speed of clean waves', () => {
    const stats = rideability([
      { angleDegrees: 30, fit: 0.9, peelSpeed: 11 },
      { angleDegrees: 35, fit: 0.9, peelSpeed: 12 },
      { angleDegrees: 20, fit: 0.1, peelSpeed: 40 },
      undefined,
    ]);
    expect(stats.medianPeelSpeed).toBeCloseTo(11.5, 12);
  });
});

describe('measureRideability', () => {
  it('samples the running surf zone once per peak period', () => {
    const result = measureRideability({
      spot: 'canyon', seed: 3, significantHeight: 1.4, peakPeriod: 9, directionDegrees: 20, spreading: 24, tide: 0,
      componentCount: 12, alongShore: 40, dx: 1, fineSpacing: 1, coarseSpacing: 4, spinUpPeriods: 1,
    }, { periods: 3, step: 1 / 30 });
    expect(result.samples).toHaveLength(3);
    expect(result.stats.samples).toBe(3);
    expect(result.simulatedSeconds).toBeCloseTo(27, 6);
  });
});
