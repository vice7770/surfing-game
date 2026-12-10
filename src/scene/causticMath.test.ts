import { describe, expect, it } from 'vitest';
import { bedHit, causticProfile, causticWeight, crestFocalDepth, fresnelTransmission, refract } from './causticMath';
import { WATER_IOR } from './waterOptics';

const overhead = { x: 0, y: 1, z: 0 };

describe('caustics from the real surface', () => {
  it("refracts by Snell's law and passes a vertical ray straight through flat water", () => {
    const incident = { x: Math.sin(0.6), y: -Math.cos(0.6), z: 0 };
    const ray = refract(incident, overhead, 1 / WATER_IOR)!;
    expect(Math.hypot(ray.x, ray.y, ray.z)).toBeCloseTo(1, 12);
    expect(Math.sin(0.6)).toBeCloseTo(WATER_IOR * ray.x, 12);
    expect(bedHit(3, 4, 2, overhead, overhead)).toEqual({ x: 3, z: 4 });
  });

  it('lights a bed under flat water evenly', () => {
    const light = causticProfile(() => 0, 3, { x: 0.3, y: 1, z: 0 }, 0, 20, 400, 40);
    for (const value of light) expect(value).toBeCloseTo(1, 9);
  });

  it('focuses sunlight under crests, doubling it at half the focal depth, and conserves it over a wave', () => {
    const amplitude = 0.05;
    const wavelength = 10;
    const k = (2 * Math.PI) / wavelength;
    const focus = crestFocalDepth(amplitude, k);
    const light = causticProfile((x) => -amplitude * k * Math.sin(k * x), focus / 2, overhead, -wavelength / 2, wavelength / 2, 20000, 200);
    const mean = light.reduce((a, b) => a + b, 0) / light.length;
    expect(mean).toBeCloseTo(1, 3);
    // The crest is at x = 0, the middle bin; the trough at the ends.
    expect(light[100]).toBeGreaterThan(1.9);
    expect(light[100]).toBeLessThan(2.1);
    expect(light[0]).toBeLessThan(1);
  });

  describe("with the sun's share (round G4, `?causticSun=on`)", () => {
    const sech2 = (u: number) => 1 / Math.cosh(u) ** 2;
    // A crest at x = 0 with a gentle back (seaward, −x) and a steep face (shoreward, +x): sech² halves.
    const wave = (height: number, back: number, face: number) => (x: number) => {
      const length = x < 0 ? back : face;
      return ((-2 * height) / length) * sech2(x / length) * Math.tanh(x / length);
    };
    const sunAt = (degrees: number) => ({ x: -Math.cos((degrees * Math.PI) / 180), y: Math.sin((degrees * Math.PI) / 180), z: 0 });
    const oneMetrePeak = (light: Float64Array, perBin: number) => {
      const width = Math.round(1 / perBin);
      let best = 0;
      for (let i = 0; i + width <= light.length; i += 1) {
        let sum = 0;
        for (let k = 0; k < width; k += 1) sum += light[i + k];
        best = Math.max(best, sum / width);
      }
      return best;
    };

    it('transmits by the exact Fresnel equations, and nothing through a facet turned from the sun', () => {
      expect(fresnelTransmission(1)).toBeCloseTo(1 - ((WATER_IOR - 1) / (WATER_IOR + 1)) ** 2, 9);
      expect(fresnelTransmission(0)).toBe(0);
      // The advisor's table: 0.48 at the 6.1° sunset sun, 0.97 at the 47.9° midday sun.
      expect(fresnelTransmission(Math.sin((6.1 * Math.PI) / 180))).toBeCloseTo(0.48, 2);
      expect(fresnelTransmission(Math.sin((47.9 * Math.PI) / 180))).toBeCloseTo(0.97, 2);
      expect(causticWeight(overhead, sunAt(6))).toBeCloseTo(1, 12);
      // A 25° face shoreward of the crest, the sun 6° up behind the wave (seaward): N·L < 0.
      const face = { x: Math.sin((25 * Math.PI) / 180), y: Math.cos((25 * Math.PI) / 180), z: 0 };
      expect(causticWeight(face, sunAt(6))).toBe(0);
      // A face just short of the sun's elevation passes a sliver: no step at the terminator.
      const grazing = { x: Math.sin((5.9 * Math.PI) / 180), y: Math.cos((5.9 * Math.PI) / 180), z: 0 };
      expect(causticWeight(grazing, sunAt(6))).toBeGreaterThan(0);
      expect(causticWeight(grazing, sunAt(6))).toBeLessThan(0.05);
    });

    it("keeps a 6° sun's fold under 2× flat over 1 m, and the 48° profile within 5 %", () => {
      const perBin = 0.2;
      for (const [height, back, face, depth] of [[1.5, 8, 2.8, 1], [2, 10, 3, 1.5], [2.5, 12, 4, 1.2], [2, 10, 2.5, 0.8]]) {
        const slope = wave(height, back, face);
        const profile = (degrees: number, weighted: boolean) => causticProfile(slope, depth, sunAt(degrees), -40, 40, 80000, 400, weighted);
        // Today's map at 6°: a fold above 2.9× per bin.
        expect(Math.max(...profile(6, false))).toBeGreaterThan(2.9);
        expect(oneMetrePeak(profile(6, true), perBin)).toBeLessThan(2);
        const today = profile(48, false);
        const weighted = profile(48, true);
        expect(Math.abs(oneMetrePeak(weighted, perBin) / oneMetrePeak(today, perBin) - 1)).toBeLessThan(0.05);
        let difference = 0;
        let size = 0;
        for (let i = 0; i < today.length; i += 1) {
          difference += (today[i] - weighted[i]) ** 2;
          size += today[i] ** 2;
        }
        expect(Math.sqrt(difference / size)).toBeLessThan(0.05);
      }
    });
  });
});
