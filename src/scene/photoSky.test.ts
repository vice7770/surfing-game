import { Texture, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { PhotoSky, REFERENCE_LIGHT, nearestSky, rotatedSun, skyExposure, skyRotation, sunElevationFromSlider, type PhotoSkyLoads, type SkyEntry } from './PhotoSky';

const sky = (id: string, timeOfDay: SkyEntry['timeOfDay'], elevation: number, irradiance: [number, number, number], skyIrradiance: number): SkyEntry => {
  const e = (elevation * Math.PI) / 180;
  return { id, timeOfDay, hdr: '', background: '', sun: { direction: [Math.cos(e) * 0.6, Math.sin(e), Math.cos(e) * 0.8], irradiance }, skyIrradiance };
};
// The committed skies' measured values.
const skies = [
  sky('sunrise', 'dawn', 2.1, [0.31, 0.03, 0], 3.4),
  sky('noon', 'midday', 47.9, [4.16, 4.22, 3.85], 1.69),
  sky('dusk', 'sunset', 6.1, [6.94, 2.38, 0.15], 2.34),
];

describe('photo sky loading', () => {
  /** Loads that finish when the test says, so their order can be reversed. */
  function controlledLoads() {
    const pending = new Map<string, () => void>();
    const disposed: string[] = [];
    const loads: PhotoSkyLoads = {
      manifest: async () => skies,
      sky: (entry) => new Promise((resolve) => {
        pending.set(entry.id, () => resolve({ environment: new Texture(), background: new Texture(), dispose: () => disposed.push(entry.id) }));
      }),
    };
    return { loads, disposed, started: (id: string) => pending.has(id), finish: (id: string) => pending.get(id)!() };
  }
  const settle = () => new Promise((resolve) => setTimeout(resolve, 0));

  it('keeps the latest request’s sky when an earlier, slower load finishes last', async () => {
    const { loads, disposed, started, finish } = controlledLoads();
    const sky = new PhotoSky(undefined as never, 'assets/', loads);
    const first = sky.select(48, 0);
    await settle();
    expect(started('noon')).toBe(true);
    const second = sky.select(2, 90);
    await settle();
    finish('sunrise');
    expect(await second).toBe(true);
    finish('noon');
    expect(await first).toBe(false);
    expect(disposed).toEqual(['noon']);
    expect(sky.timeOfDay).toBe('dawn');
    const a = (90 * Math.PI) / 180;
    expect(sky.sunDirection.x / Math.hypot(sky.sunDirection.x, sky.sunDirection.z)).toBeCloseTo(Math.sin(a), 6);
  });

  it('takes the sky fetched ahead, still on its way or there, and lets go of one no scene took', async () => {
    const { loads, disposed, started, finish } = controlledLoads();
    let asked = 0;
    const sky = new PhotoSky(undefined as never, 'assets/', { ...loads, sky: (entry) => { asked += 1; return loads.sky(entry); } });
    const ahead = sky.fetchAhead(48);
    await settle();
    expect([started('noon'), sky.ready]).toEqual([true, false]);
    const shown = sky.select(48, 0);
    await settle();
    await sky.fetchAhead(48);
    finish('noon');
    await ahead;
    expect([await shown, sky.ready, asked]).toEqual([true, true, 1]);
    // The sky that is shown is not fetched again, and one fetched for a scene that never came goes with the next.
    await sky.fetchAhead(48);
    expect(asked).toBe(1);
    const unused = sky.fetchAhead(2);
    await settle();
    finish('sunrise');
    await unused;
    sky.dispose();
    await settle();
    expect(disposed).toEqual(['noon', 'sunrise']);
  });

  it.each(['select', 'fetchAhead'] as const)('drops unused dawn on %s', async (ask) => {
    const { loads, disposed, finish } = controlledLoads();
    const sky = new PhotoSky(undefined as never, 'assets/', loads);
    const noon = sky.select(48, 0);
    await settle();
    finish('noon');
    await noon;
    const dawn = sky.fetchAhead(2);
    await settle();
    finish('sunrise');
    await dawn;
    await sky[ask](48, 90);
    await settle();
    expect(disposed).toEqual(['sunrise']);
    expect(sky.timeOfDay).toBe('midday');
  });

  it('releases its sky on dispose, and discards a load still under way when it finishes', async () => {
    const { loads, disposed, finish } = controlledLoads();
    const sky = new PhotoSky(undefined as never, 'assets/', loads);
    const first = sky.select(2, 0);
    await settle();
    finish('sunrise');
    await first;
    const second = sky.select(48, 0);
    await settle();
    sky.dispose();
    expect(disposed).toEqual(['sunrise']);
    expect(sky.ready).toBe(false);
    finish('noon');
    expect(await second).toBe(false);
    expect(disposed).toEqual(['sunrise', 'noon']);
    expect(sky.ready).toBe(false);
  });
});

describe('photo sky', () => {
  it('maps the Wave Lab slider to 0–60° of sun elevation', () => {
    expect(sunElevationFromSlider(0)).toBe(0);
    expect(sunElevationFromSlider(0.5)).toBe(30);
    expect(sunElevationFromSlider(1)).toBe(60);
    expect(sunElevationFromSlider(2)).toBe(60);
  });

  it('snaps to the photo whose sun is nearest in elevation, reaching all three', () => {
    expect(nearestSky(skies, sunElevationFromSlider(0)).id).toBe('sunrise');
    expect(nearestSky(skies, sunElevationFromSlider(0.35)).id).toBe('dusk');
    expect(nearestSky(skies, sunElevationFromSlider(0.9)).id).toBe('noon');
  });

  it('rotates the photo so its sun sits at the game’s azimuth (x = sin a, z = −cos a), keeping its elevation', () => {
    for (const azimuth of [-25, 0, 90, 180]) {
      const rotation = skyRotation(skies[1].sun.direction, azimuth);
      const sun = rotatedSun(skies[1].sun.direction, rotation, new Vector3());
      const a = (azimuth * Math.PI) / 180;
      const horizontal = Math.hypot(sun.x, sun.z);
      expect(sun.x / horizontal).toBeCloseTo(Math.sin(a), 6);
      expect(sun.z / horizontal).toBeCloseTo(-Math.cos(a), 6);
      expect(sun.y).toBeCloseTo(Math.sin((47.9 * Math.PI) / 180), 6);
    }
  });

  it('turns a direction about +y by the rotation, as three’s makeRotationY does', () => {
    const turned = rotatedSun([0, 0, 1], Math.PI / 2, new Vector3());
    expect(turned.x).toBeCloseTo(1, 9);
    expect(turned.z).toBeCloseTo(0, 9);
  });

  it('keeps each photo’s sun-to-sky balance and lights a high sun brighter than a low one', () => {
    const horizontal = (entry: SkyEntry) => {
      const e = skyExposure(entry);
      const [r, g, b] = entry.sun.irradiance;
      const peak = Math.max(r, g, b);
      const sunLuminance = (0.2126 * e.sunColor.r + 0.7152 * e.sunColor.g + 0.0722 * e.sunColor.b) * e.sun;
      expect(e.sun / e.environment).toBeCloseTo(peak, 9);
      return e.environment * entry.skyIrradiance + sunLuminance * entry.sun.direction[1];
    };
    const noon = horizontal(skies[1]);
    expect(noon).toBeGreaterThan(horizontal(skies[2]));
    expect(horizontal(skies[2])).toBeGreaterThan(horizontal(skies[0]));
    expect(noon).toBeLessThanOrEqual(REFERENCE_LIGHT + 1e-9);
    expect(skyExposure(skies[2]).sunColor.r).toBeGreaterThan(skyExposure(skies[2]).sunColor.b);
  });
});
