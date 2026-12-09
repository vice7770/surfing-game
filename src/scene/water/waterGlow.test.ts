import { describe, expect, it } from 'vitest';
import { SPOT_OPTICS, diffuseAttenuation } from '../waterOptics';
import { GLOW_ATTENUATION, faceGlowGeometry, glowPhase, refract3 } from './waterGlow';

const deg = Math.PI / 180;
const direction = (elevation: number, towardZ: number) => ({ x: 0, y: Math.sin(elevation * deg), z: towardZ * Math.cos(elevation * deg) });
/** A crest travelling +z: its top at z = 0, height `top`; the front falls at `front`°, the back at `back`°. */
const wedge = (front: number, back: number, top = 2) => (_x: number, z: number) =>
  z >= 0 ? Math.max(0, top - Math.tan(front * deg) * z) : Math.max(0, top + Math.tan(back * deg) * z);
/** HSV hue and saturation of the sRGB-encoded colour, normalised to its brightest channel (the advisor's §1a). */
function hueSaturation(linear: number[]): [number, number] {
  const [r, g, b] = linear.map((c) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055));
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  let h = 0;
  if (d > 0) h = max === r ? 60 * (((g - b) / d) % 6) : max === g ? 60 * ((b - r) / d + 2) : 60 * ((r - g) / d + 4);
  return [(h + 360) % 360, max > 0 ? d / max : 0];
}

describe("the face glow's model (round G2, the advisor's read)", () => {
  it('refracts as GLSL does, and stops past the critical angle', () => {
    const r = refract3({ x: 0, y: -Math.SQRT1_2, z: -Math.SQRT1_2 }, { x: 0, y: 1, z: 0 }, 1 / 1.333);
    expect(Math.asin(-r.z) / deg).toBeCloseTo(32.0, 0);
    // From the water out, 50° off the normal is past 48.6°.
    expect(refract3({ x: Math.sin(50 * deg), y: Math.cos(50 * deg), z: 0 }, { x: 0, y: -1, z: 0 }, 1.333)).toEqual({ x: 0, y: 0, z: 0 });
  });

  it('takes the forward-scattering lobe of g = 0.924', () => {
    expect(glowPhase(Math.cos(10 * deg))).toBeCloseTo(1.87, 1);
    expect(glowPhase(Math.cos(20 * deg))).toBeCloseTo(0.29, 2);
    expect(glowPhase(Math.cos(45 * deg))).toBeCloseTo(0.029, 3);
    expect(glowPhase(1)).toBe(5);
  });

  it('leaves a swell dark from any camera: no window, no lobe', () => {
    // a = 0.5 m, L = 54 m (the advisor's §4 test), its sun low behind it.
    const swell = (_x: number, z: number) => 0.5 * Math.cos((2 * Math.PI * z) / 54);
    for (const elevation of [-30, -15, -5, 0, 10]) {
      for (let z = -13; z <= 13; z += 0.5) {
        const glow = faceGlowGeometry(swell, { x: 0, z }, direction(-elevation, 1), direction(10, -1));
        expect(glow.open * glow.face, `${elevation}° at ${z}`).toBe(0);
        expect(glow.phase * glow.face, `${elevation}° at ${z}`).toBe(0);
      }
    }
  });

  it('lights a pitching crest from the sun behind it, more as it steepens, never from the sun behind the eye', () => {
    const lobe = (front: number, back: number, eyeElevation: number, sun: ReturnType<typeof direction>) => {
      let most = 0;
      for (let below = 0.1; below <= 1.5; below += 0.1) {
        const g = faceGlowGeometry(wedge(front, back), { x: 0, z: below / Math.tan(front * deg) }, direction(-eyeElevation, 1), sun);
        most = Math.max(most, g.phase * g.face);
        expect(g.open, `${front}/${back} ${below} m`).toBe(0);
      }
      return most;
    };
    const behind = direction(10, -1);
    // Seen level from the beach, the sun 10° up behind it: θ ≈ 30–50°, so a faint lobe (0.02–0.15 sr⁻¹).
    const pitching = lobe(60, 25, 0, behind);
    const vertical = lobe(89, 30, 0, behind);
    const steepening = lobe(33, 20, 0, behind);
    expect(pitching).toBeGreaterThan(0.05);
    expect(vertical).toBeGreaterThan(pitching);
    expect(steepening).toBeLessThan(0.03);
    // The sun behind the eye: its light enters through the face in view, the body's own colour, not this lobe.
    expect(lobe(60, 25, 0, direction(10, 1))).toBe(0);
    // No window seen level (θb + δ = 25° − 8° is short of 41.4°, as above); from the water looking up 20° at a crest
    // whose back stands at 35°, θb + δ passes it and the window opens at the top.
    const up = faceGlowGeometry(wedge(60, 35), { x: 0, z: 0.1 / Math.tan(60 * deg) }, direction(-20, 1), behind);
    expect(up.open).toBeGreaterThan(0);
  });

  it('tints pale sea-green at the Canyon and pale aqua in the pool, over 2 m, never deep blue', () => {
    const through = (k: readonly number[]) => k.map((c) => Math.exp(-c * 2));
    const [canyonHue, canyonSat] = hueSaturation(through(GLOW_ATTENUATION.canyon!));
    const [poolHue, poolSat] = hueSaturation(through(diffuseAttenuation(SPOT_OPTICS.pool)));
    expect(canyonHue).toBeGreaterThan(160);
    expect(canyonHue).toBeLessThan(175);
    expect(poolHue).toBeGreaterThan(180);
    expect(poolHue).toBeLessThan(195);
    for (const saturation of [canyonSat, poolSat]) expect(saturation).toBeLessThan(0.45);
  });
});
