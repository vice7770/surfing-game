import { describe, expect, it } from 'vitest';
import { BoussinesqSolver } from './BoussinesqSolver';
import { FarFieldProfile } from './FarFieldProfile';
import { FarWholeRows } from './FarWholeRows';
import { linearWaves } from './seaSets';
import { SeaStateBoundary } from './SeaStateBoundary';
import { stretchedEdges } from './ShallowWaterSolver';
import { edgeHeight, surfZoneSea, surfZoneWholeSea, tankLayout, wholeSeaOn, type SurfZoneConfig } from './SurfZoneSimulation';
import { solitaryShape, solitarySpeed } from './steadyWave';
import { WHOLE, seaAtPlace, shapeOf, shareOf } from './wholeSea';

const day = (significantHeight: number, peakPeriod: number, more: Partial<SurfZoneConfig> = {}): SurfZoneConfig => ({
  spot: 'canyon', seed: 118, significantHeight, peakPeriod, directionDegrees: 0, spreading: 6000, tide: 0, windSpeed: 0, stage: 2, canyonBed: 'b', canyonMiddle: 'shifted', canyonLine: 'reef',
  seaSets: 'on', swellForm: 'whole', ...more,
} as SurfZoneConfig);
const SIZES = { big: day(2.4, 14), medium: day(1.4, 11), small: day(0.9, 9) };

/** A strip one metre wide of the day's floor at the surfer's column, fed with its sea, and nothing breaks: the surface at each of `at`, twenty times a second. */
function strip(config: SurfZoneConfig, whole: boolean, seconds: number, at: number[]): { t: number[]; eta: number[][] } {
  const tank = tankLayout(config), sea = surfZoneSea(config), { whole: waves, depthAt, place } = surfZoneWholeSea(config, sea);
  const solver = new BoussinesqSolver({ nx: 1, xMin: -0.5, dx: 1, xBoundary: 'periodic', zEdges: stretchedEdges(tank.offshore, tank.shore, tank.fineFrom, 1, 4) }, (_x, z) => depthAt(z), { sharpCrests: true });
  // It begins as the first set's waves come in.
  const first = waves.waves.find((w, i) => w.height > 0.6 * config.significantHeight && waves.waves[i + 1]?.height > 0.6 * config.significantHeight)!, offset = first.at - 15;
  if (whole) waves.fill(solver, offset, depthAt, place.z);
  solver.addRelaxationZone(new SeaStateBoundary(solver, sea, solver.zoneWeightsAlongZ(tank.zoneInner, tank.offshore), offset, whole ? waves : undefined));
  const cells = at.map((z) => solver.zCenters.findIndex((c) => c >= z)), t: number[] = [], eta = at.map(() => [] as number[]);
  for (let n = 0; n < seconds * 20; n += 1) {
    solver.step(1 / 20);
    t.push(n / 20);
    cells.forEach((c, k) => eta[k].push(solver.surfaceAt(c)));
  }
  return { t, eta };
}

/** Of the waves of `good` m or more at a place (the highest crest within half a period), how many have another crest over `share` of their height within half a period. */
function split(t: number[], eta: number[], period: number, good: number, share: number): { good: number; split: number } {
  const tops: { t: number; top: number; low: number }[] = [];
  let low = eta[0], high = eta[0], at = 0, rising = false;
  for (let i = 1; i < t.length; i += 1) {
    if (!rising) { if (eta[i] < low) low = eta[i]; else if (eta[i] - low > 0.04) { rising = true; high = eta[i]; at = i; } } else if (eta[i] > high) { high = eta[i]; at = i; } else if (high - eta[i] > 0.04) { tops.push({ t: t[at], top: high, low }); rising = false; low = eta[i]; }
  }
  const out = { good: 0, split: 0 };
  for (const wave of tops) {
    const near = tops.filter((o) => o !== wave && Math.abs(o.t - wave.t) < period / 2);
    if (wave.top - wave.low < good || near.some((o) => o.top > wave.top)) continue;
    out.good += 1;
    if (near.some((o) => o.top - o.low > share * (wave.top - wave.low))) out.split += 1;
  }
  return out;
}

describe('a wave that keeps its form', () => {
  it('has the speed and the shape of the sea`s own equations: it runs 300 m over a level floor and is the same wave', () => {
    const depth = 5, form = solitaryShape(1.5, depth), solver = new BoussinesqSolver({ nx: 1, xMin: -0.5, dx: 1, xBoundary: 'periodic', zEdges: Float64Array.from({ length: 501 }, (_, i) => i) }, () => depth, { sharpCrests: true, manning: 0 });
    for (let i = 0; i < solver.nz; i += 1) {
      const off = Math.abs(solver.zCenters[i] - 100) / form.step, k = Math.floor(off);
      if (k + 1 >= form.eta.length) continue;
      const eta = form.eta[k] + (form.eta[k + 1] - form.eta[k]) * (off - k);
      solver.h[i] += eta;
      solver.qz[i] = form.speed * eta;
    }
    const seconds = 300 / form.speed;
    for (let n = 0; n < 400; n += 1) solver.step(seconds / 400);
    let top = 0;
    for (let i = 1; i < solver.nz; i += 1) if (solver.surfaceAt(i) > solver.surfaceAt(top)) top = i;
    expect(solver.zCenters[top]).toBeGreaterThan(395);
    expect(solver.zCenters[top]).toBeLessThan(405);
    expect(solver.surfaceAt(top)).toBeGreaterThan(1.4);
    expect(solitarySpeed(1e-9, depth)).toBeCloseTo(Math.sqrt(9.81 * depth), 1);
  });
});

describe('the Canyon in whole waves', () => {
  it('brings no water along with a wave, at any height and on a day between two sizes', () => {
    for (const [hs, pace] of [[0.9, 8.3], [1.15, 9.3], [1.4, 10.1], [2, 11.6], [2.4, 12.9], [3, 13]]) {
      for (const height of [0.1, 0.3, 0.8, 1, 1.6, 2.2]) {
        const shape = shapeOf(height * hs, hs, pace), most = Math.max(...shape.eta[0]);
        for (const list of [...shape.eta, ...shape.flux]) expect(Math.abs(list.reduce((sum, e) => sum + e, 0)) / list.length).toBeLessThan(1e-9);
        // Higher at the surfer is higher at the edge, and the crest is where its time says.
        expect(most).toBeGreaterThan(0.15 * height * hs);
        expect(most).toBeLessThan(height * hs);
        expect(Math.abs(shape.eta[0].indexOf(most) * shape.step - shape.before)).toBeLessThan(0.5);
        expect(shape.way).toBeGreaterThan(18);
        expect(shape.speed).toBeGreaterThan(7.5);
        expect(shape.speed).toBeLessThan(11.5);
      }
    }
  });

  it('takes the sea`s own waves one by one: each with the height and the time the linear sea gives it at the surfer, again after a cycle', () => {
    for (const [i, config] of [SIZES.small, SIZES.medium, SIZES.big].entries()) {
      const sea = surfZoneSea(config), { whole, depthAt, place } = surfZoneWholeSea(config, sea), tank = tankLayout(config);
      const parts = seaAtPlace(sea, depthAt, tank.zoneInner, place), linear = linearWaves(parts.omega, parts.amplitude, parts.phase, 0, whole.cycle);
      // A good wave with a higher one close by goes: two so near would run into each other.
      const near = (w: { crest: number; height: number }) => linear.some((o) => o !== w && Math.abs(o.crest - w.crest) < WHOLE.apart * config.peakPeriod && o.height >= w.height);
      const good = linear.filter((w) => w.height > 0.7 * config.significantHeight && w.crest > 60 && w.crest < whole.cycle - 60 && !near(w));
      expect(good.length).toBeGreaterThan(10);
      for (const wave of good) {
        const own = whole.waves.find((w) => Math.abs(((w.at + w.way + WHOLE.ahead[i] - wave.crest + 1.5 * whole.cycle) % whole.cycle) - 0.5 * whole.cycle) < 1e-6);
        expect(own?.height).toBeCloseTo(shareOf(wave.height / config.significantHeight) * wave.height, 6);
      }
      const here = { eta: 0, q: 0 }, at = whole.waves[5].at, now = whole.at(tank.zoneInner, at, here).eta;
      expect(now).toBeGreaterThan(0.1 * config.significantHeight);
      expect(whole.at(tank.zoneInner, at + whole.cycle, here).eta).toBeCloseTo(now, 9);
      expect(edgeHeight(config)).toBeGreaterThan(0);
    }
  });

  it('brings good waves to the surfer and over the shelf without a second crest, where the sea of sines falls apart', () => {
    const places = [-225, -170, -120], period = SIZES.big.peakPeriod, seas = [true, false].map((whole) => strip(SIZES.big, whole, 110, places));
    const [whole, sines] = seas.map(({ t, eta }) => places.map((_, k) => split(t, eta[k], period, 0.6 * 2.4, 0.2)));
    expect(Math.min(...whole.map((g) => g.good))).toBeGreaterThanOrEqual(4);
    expect(whole.reduce((sum, g) => sum + g.split, 0)).toBeLessThanOrEqual(1);
    expect(sines.reduce((sum, g) => sum + g.split, 0)).toBeGreaterThanOrEqual(6);
  }, 120_000);

  it('is the Canyon`s straight map alone, never the test wave`s, the pool`s or another`s', () => {
    expect(wholeSeaOn(SIZES.big)).toBe(true);
    expect(wholeSeaOn({ ...SIZES.big, swellForm: undefined })).toBe(false);
    expect(wholeSeaOn({ ...SIZES.big, spot: 'pool' })).toBe(false);
    expect(wholeSeaOn({ ...SIZES.big, testWave: 'ride' } as SurfZoneConfig)).toBe(false);
    expect(wholeSeaOn({ ...SIZES.big, canyonLine: undefined })).toBe(false);
    expect(wholeSeaOn({ ...SIZES.big, stage: 1 })).toBe(false);
  });

  it('draws the sea outside the tank as the water that is fed into it, without a step at the tank`s edge', () => {
    for (const config of Object.values(SIZES)) {
      const sea = surfZoneSea(config), { whole, depthAt } = surfZoneWholeSea(config, sea), tank = tankLayout(config);
      const profile = new FarFieldProfile(sea, { referenceZ: tank.offshore, shoreZ: tank.shore, offshoreZ: -1500, shoreSamples: 181, offshoreSamples: 391, offshoreDepth: (z) => tank.edgeDepth + Math.max(0, tank.offshore - z) * 0.02, leftDepth: depthAt, rightDepth: depthAt });
      const rows = new FarWholeRows(whole, profile, { inner: tank.zoneInner, offshore: tank.offshore }), t = whole.waves[4].at - 9, here = { eta: 0, q: 0 }, height = (side: number, j: number) => rows.texels[4 * (side * profile.samples + j)];
      let most = 0;
      for (let k = 0; k < 40; k += 1) {
        rows.update(t + k * 0.5);
        for (const side of [0, 1]) {
          for (let j = profile.shoreSamples - 1; j < profile.shoreSamples + 1; j += 1) most = Math.max(most, Math.abs(height(side, j) - whole.at(profile.zAt(j), t + k * 0.5, here).eta));
          for (let j = 1; j < profile.samples; j += 1) if (profile.zAt(j) < tank.zoneInner + 60) expect(Math.abs(height(side, j) - height(side, j - 1))).toBeLessThan(0.45 * config.significantHeight);
        }
      }
      expect(most).toBeLessThan(0.02 * config.significantHeight);
    }
  });
});
