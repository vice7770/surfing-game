import { describe, expect, it } from 'vitest';
import { arrivingWater, fourier, wavesOf } from './arrivingWaves';
import { BoussinesqSolver } from './BoussinesqSolver';
import { FarFieldProfile } from './FarFieldProfile';
import { FarWholeRows } from './FarWholeRows';
import { SeaStateBoundary } from './SeaStateBoundary';
import { stretchedEdges } from './ShallowWaterSolver';
import { edgeHeight, surfZoneSea, surfZoneWholeSea, tankLayout, wholeSeaOn, SurfZoneSimulation, type SurfZoneConfig } from './SurfZoneSimulation';
import { solitaryShape, solitarySpeed } from './steadyWave';
import { WHOLE, shapeOf } from './wholeSea';

const day = (significantHeight: number, peakPeriod: number, more: Partial<SurfZoneConfig> = {}): SurfZoneConfig => ({
  spot: 'canyon', seed: 118, significantHeight, peakPeriod, directionDegrees: 0, spreading: 6000, tide: 0, windSpeed: 0, stage: 2, canyonBed: 'b', canyonMiddle: 'shifted', canyonLine: 'reef',
  seaSets: 'on', swellForm: 'whole', ...more,
} as SurfZoneConfig);
const SIZES = { big: day(2.4, 14), medium: day(1.4, 11), small: day(0.9, 9) };

/** A strip one metre wide of the day's floor at the surfer's column, fed with its sea, and nothing breaks: the surface at each of `at`, twenty times a second. */
function strip(config: SurfZoneConfig, whole: boolean, seconds: number, at: number[]): { t: number[]; eta: number[][]; offset: number } {
  const tank = tankLayout(config), sea = surfZoneSea(config), { whole: waves, depthAt } = surfZoneWholeSea(config, sea);
  const solver = new BoussinesqSolver({ nx: 1, xMin: -0.5, dx: 1, xBoundary: 'periodic', zEdges: stretchedEdges(tank.offshore, tank.shore, tank.fineFrom, 1, 4) }, (_x, z) => depthAt(z), { sharpCrests: true });
  // It begins as the first set's waves come in.
  const first = waves.waves.find((w, i) => w.height > 0.6 * config.significantHeight && waves.waves[i + 1]?.height > 0.6 * config.significantHeight)!, offset = first.at - 15;
  if (whole) waves.fill(solver, sea, offset, depthAt);
  solver.addRelaxationZone(new SeaStateBoundary(solver, sea, solver.zoneWeightsAlongZ(tank.zoneInner, tank.offshore), offset, whole ? waves : undefined));
  const cells = at.map((z) => solver.zCenters.findIndex((c) => c >= z)), t: number[] = [], eta = at.map(() => [] as number[]);
  for (let n = 0; n < seconds * 20; n += 1) {
    solver.step(1 / 20);
    t.push(n / 20);
    cells.forEach((c, k) => eta[k].push(solver.surfaceAt(c)));
  }
  return { t, eta, offset };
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

/** The sea outside the tank: on the left of the window the day's floor, on the right one a little deeper. */
function outside(config: SurfZoneConfig) {
  const sea = surfZoneSea(config), { whole, depthAt, place } = surfZoneWholeSea(config, sea), tank = tankLayout(config);
  const profile = new FarFieldProfile(sea, {
    referenceZ: tank.offshore, shoreZ: tank.shore, offshoreZ: -1500, shoreSamples: 181, offshoreSamples: 391,
    offshoreDepth: (z) => tank.edgeDepth + Math.max(0, tank.offshore - z) * 0.02, leftDepth: depthAt, rightDepth: (z) => 1.15 * depthAt(z),
  });
  const rows = new FarWholeRows(whole, profile, { inner: tank.zoneInner, offshore: tank.offshore, place: place.z });
  return { whole, tank, profile, rows, place, height: (side: number, j: number) => rows.texels[4 * (side * profile.samples + j)] };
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

describe('the sea of sines told on paper', () => {
  it('turns a list into its beats and back', () => {
    const re = Float64Array.from({ length: 64 }, (_, i) => Math.cos((2 * Math.PI * 5 * i) / 64) + 0.5 * Math.sin((2 * Math.PI * 9 * i) / 64)), im = new Float64Array(64), before = re.slice();
    fourier(re, im);
    expect(re[5]).toBeCloseTo(32, 9);
    expect(im[9]).toBeCloseTo(-16, 9);
    expect(Math.hypot(re[7], im[7])).toBeLessThan(1e-9);
    fourier(re, im, true);
    re.forEach((v, i) => expect(v).toBeCloseTo(before[i], 12));
  });

  it('has the good waves of the tank`s own water at the surfer, each within a third and half of them within a tenth', () => {
    for (const [i, config] of [SIZES.small, SIZES.medium, SIZES.big].entries()) {
      const { depthAt, place } = surfZoneWholeSea(config), sea = surfZoneSea(config), tank = tankLayout(config), T = config.peakPeriod, cycle = surfZoneWholeSea(config).whole.cycle;
      const told = wavesOf(arrivingWater(sea, depthAt, tank.zoneInner, place, cycle), cycle, WHOLE.apart * T, T / 2, 0.1 * config.significantHeight);
      const { t, eta, offset } = strip(config, false, 200, [place.z]), water = Float64Array.from(eta[0]), own = wavesOf(water, t.length / 20, WHOLE.apart * T, T / 2, 0.6 * config.significantHeight).filter((w) => w.crest > 40 && w.crest < t.length / 20 - T);
      expect(own.length).toBeGreaterThanOrEqual(3);
      const off = own.map((w) => {
        const since = (k: { crest: number }) => ((((k.crest - offset - w.crest) % cycle) + 1.5 * cycle) % cycle) - 0.5 * cycle, near = told.reduce((a, b) => (Math.abs(since(b)) < Math.abs(since(a)) ? b : a));
        expect(Math.abs(since(near))).toBeLessThan(2);
        return Math.abs((WHOLE.told[i] * near.height) / w.height - 1);
      }).sort((a, b) => a - b);
      expect(off[off.length - 1]).toBeLessThan(1 / 3);
      expect(off[Math.floor(off.length / 2)]).toBeLessThan(0.1);
    }
  }, 60_000);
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

  it('takes the sea`s own waves one by one: each with the height and the time the sum of sines has at the surfer, again after a cycle', () => {
    for (const [i, config] of [SIZES.small, SIZES.medium, SIZES.big].entries()) {
      const sea = surfZoneSea(config), { whole, depthAt, place } = surfZoneWholeSea(config, sea), tank = tankLayout(config), T = config.peakPeriod;
      const water = arrivingWater(sea, depthAt, tank.zoneInner, place, whole.cycle), come = wavesOf(water, whole.cycle, WHOLE.apart * T, T / 2, WHOLE.least * config.significantHeight);
      expect(whole.waves.length).toBe(come.length);
      expect(come.filter((w) => w.height > config.significantHeight).length).toBeGreaterThanOrEqual(8);
      come.forEach((wave, k) => {
        expect(whole.waves[k].at + whole.waves[k].way).toBeCloseTo(wave.crest, 6);
        expect(whole.waves[k].height).toBeCloseTo(WHOLE.told[i] * wave.height, 6);
        expect((come[(k + 1) % come.length].crest - wave.crest + whole.cycle) % whole.cycle).toBeGreaterThan(WHOLE.apart * T - 1e-6);
      });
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

  it('comes to the surfer as high as it was told, and at that moment', () => {
    for (const config of [SIZES.medium, SIZES.big]) {
      const { whole, place } = surfZoneWholeSea(config), { t, eta, offset } = strip(config, true, 130, [place.z]), T = config.peakPeriod;
      const come = wavesOf(Float64Array.from(eta[0]), t.length / 20, WHOLE.apart * T, T / 2, 0.6 * config.significantHeight).filter((w) => w.crest > 30 && w.crest < t.length / 20 - T);
      expect(come.length).toBeGreaterThanOrEqual(4);
      const late: number[] = [], off = come.map((w) => {
        const told = whole.waves.map((o) => ({ late: w.crest + offset - o.at - o.way, height: o.height })).reduce((a, b) => (Math.abs(b.late) < Math.abs(a.late) ? b : a));
        expect(Math.abs(told.late)).toBeLessThan(1);
        late.push(told.late);
        return w.height / told.height - 1;
      }).sort((a, b) => a - b);
      expect(Math.abs(off[Math.floor(off.length / 2)])).toBeLessThan(0.1);
      expect(Math.max(-off[0], off[off.length - 1])).toBeLessThan(0.3);
      expect(Math.abs(late.reduce((sum, v) => sum + v, 0) / late.length)).toBeLessThan(0.3);
    }
  }, 60_000);

  it('finds its waves in the tank at the start as if they had run in', () => {
    const config = SIZES.big, tank = tankLayout(config), sea = surfZoneSea(config), { whole, depthAt } = surfZoneWholeSea(config, sea), at = whole.waves.reduce((a, b) => (b.height > a.height ? b : a)).at + 12;
    const filled = (time: number) => {
      const solver = new BoussinesqSolver({ nx: 2, xMin: 0, dx: 1, xBoundary: 'periodic', zEdges: stretchedEdges(tank.offshore, tank.shore, tank.fineFrom, 1, 4) }, (_x, z) => depthAt(z), { sharpCrests: true });
      whole.fill(solver, sea, time, depthAt);
      solver.addRelaxationZone(new SeaStateBoundary(solver, sea, solver.zoneWeightsAlongZ(tank.zoneInner, tank.offshore), time, whole));
      return solver;
    };
    const now = filled(at), ran = filled(at - 30);
    for (let n = 0; n < 600; n += 1) ran.step(1 / 20);
    let most = 0, off = 0;
    for (let i = 0; i < now.nz; i += 1) if (now.zCenters[i] < -215) { most = Math.max(most, now.surfaceAt(2 * i + 1)); off = Math.max(off, Math.abs(now.surfaceAt(2 * i + 1) - ran.surfaceAt(2 * i + 1))); }
    expect(most).toBeGreaterThan(1.5);
    expect(off / most).toBeLessThan(0.08);
  }, 60_000);

  it('begins a ride 10 to 20 s before the first good wave: where the sines` start does, and somewhere else where its waves come too low or too late', () => {
    for (const [seed, stays] of [[3, true], [4, true], [5, false], [6, false]] as const) {
      const config = day(1.4, 11, { seed, alongShore: 40, dx: 4, fineSpacing: 2, coarseSpacing: 4 }), { whole } = surfZoneWholeSea(config);
      const [start, sines] = [config, { ...config, swellForm: undefined }].map((c) => new SurfZoneSimulation(c, 'warm').plan.handOverSeaTime);
      const first = (from: number) => whole.arriving(from, from + 60).find((w) => w.height > 0.66 * config.significantHeight)!.crest - from;
      expect(first(start)).toBeGreaterThan(10);
      expect(first(start)).toBeLessThan(20);
      if (stays) expect(start).toBe(sines);
      else expect(Math.abs(first(sines) - 15)).toBeGreaterThan(5);
    }
  }, 60_000);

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
      const { whole, tank, profile, rows, height } = outside(config), t = whole.waves[4].at - 9, here = { eta: 0, q: 0 };
      for (const side of [0, 1]) for (let j = 0; j < profile.samples; j += 1) expect(rows.texels[4 * (side * profile.samples + j) + 3]).toBeCloseTo(profile.depthAt(side, profile.zAt(j)), 5);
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

  it('lets no wave begin or end with a step outside the tank', () => {
    // Where a wave that was cut 15 s before its crest began 0.25 m high, at the tank's edge.
    const { whole, rows } = outside(SIZES.medium), from = whole.waves[1].at + 160;
    let most = 0, before: Float32Array | undefined;
    for (let n = 0; n < 10 * 30; n += 1) {
      rows.update(from + n / 30);
      if (before) for (let i = 0; i < before.length; i += 4) most = Math.max(most, Math.abs(rows.texels[i] - before[i]));
      before = rows.texels.slice();
    }
    // The steepest front that runs by rises 0.10 m from one picture to the next.
    expect(most).toBeLessThan(0.13);
  });

  it('has every wave on both sides of the window at the surfer`s line when it is told there in the tank', () => {
    for (const config of Object.values(SIZES)) {
      const { whole, profile, rows, place, height } = outside(config), line = Math.round(profile.rowFor(place.z));
      for (const wave of whole.waves.slice(3, 7)) {
        const top = [0, 0], high = [-1, -1];
        for (let off = -5; off <= 5; off += 0.1) {
          rows.update(wave.at + wave.way + off);
          for (const side of [0, 1]) if (height(side, line) > high[side]) [high[side], top[side]] = [height(side, line), off];
        }
        for (const off of top) expect(Math.abs(off)).toBeLessThan(0.25);
      }
    }
  });
});
