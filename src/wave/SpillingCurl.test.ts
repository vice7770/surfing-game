import { describe, expect, it } from 'vitest';
import { CANYON, CANYON_B, CANYON_BEACH, canyonArmAt, canyonBankJoin } from './Bathymetry';
import { overturn, overturnParameter, overturnSize } from './Overturn';
import {
  BAND_LOOK_FIELD, BAND_LOOK_OLD, BAND_LOOK_STRIDE, CURL_CAPACITY, CURL_FIELD, CURL_STRIDE, SPILLING_CURL, SpillingCurl, curlSize, curlStage,
  drawnReach, impactTime, reachShare, type CurlGrid,
} from './SpillingCurl';
import { SpillingFront } from './SpillingFront';
import { ROLLER_FIELD, ROLLER_SLOTS, ROLLER_STRIDE, type SpillingRoller } from './SpillingRoller';
import { SurfZoneSimulation } from './SurfZoneSimulation';

/**
 * A 1 m tank, 41 columns (x −20…20) by 61 rows (z −30…30, +z toward the beach), on a 1:30 bed 3 m deep at z = 0, with
 * one crest standing along shore at z = 0: a sech² hump 1 m high, its face toward the beach.
 */
function tank(): CurlGrid & { strength: Float64Array } {
  const nx = 41;
  const nz = 61;
  const xCenters = Float64Array.from({ length: nx }, (_, i) => i - 20);
  const zCenters = Float64Array.from({ length: nz }, (_, i) => i - 30);
  const h = new Float64Array(nx * nz);
  const bed = new Float64Array(nx * nz);
  const strength = new Float64Array(nx * nz);
  for (let iz = 0; iz < nz; iz += 1) {
    const z = zCenters[iz];
    const eta = 1 / Math.cosh(z / 3) ** 2;
    for (let ix = 0; ix < nx; ix += 1) {
      bed[iz * nx + ix] = -(3 - z / 30);
      h[iz * nx + ix] = eta - bed[iz * nx + ix];
      // The solver breaks the face, from just ahead of the crest 8 m toward the beach.
      if (z >= 1 && z <= 8) strength[iz * nx + ix] = 1;
    }
  }
  const sampleCentered = (field: ArrayLike<number>, x: number, z: number) => {
    const ix = Math.min(nx - 2, Math.max(0, Math.floor(x + 20)));
    const iz = Math.min(nz - 2, Math.max(0, Math.floor(z + 30)));
    const tx = Math.min(1, Math.max(0, x + 20 - ix));
    const tz = Math.min(1, Math.max(0, z + 30 - iz));
    const i = iz * nx + ix;
    return (field[i] * (1 - tx) + field[i + 1] * tx) * (1 - tz) + (field[i + nx] * (1 - tx) + field[i + nx + 1] * tx) * tz;
  };
  return { nx, nz, dx: 1, xCenters, zCenters, h, bed, restLevel: 0, strength, sampleCentered };
}

describe('the spilling lip\'s clock and reach', () => {
  it('lands at 0.6 √H s, and draws its white from the landing line down to the face\'s foot 2 s later', () => {
    expect(impactTime(1)).toBeCloseTo(0.6, 9);
    expect(impactTime(1.3)).toBeCloseTo(0.684, 3);
    const reach = { top: 0, bottom: 0 };
    // Before touchdown: nothing anywhere down the face.
    drawnReach(-0.01, 0.8, 5, reach);
    for (const below of [-1, 0, 0.8, 3, 5]) expect(reachShare(below, reach.top, reach.bottom)).toBe(0);
    // At touchdown: a white line where it lands, none at the crest or down at the foot.
    drawnReach(0, 0.8, 5, reach);
    expect(reachShare(0.8, reach.top, reach.bottom)).toBeGreaterThan(0.2);
    expect(reachShare(0, reach.top, reach.bottom)).toBe(0);
    expect(reachShare(2, reach.top, reach.bottom)).toBe(0);
    // Half a second on the void has filled to the crest; the toe is a quarter of the way down.
    drawnReach(0.5, 0.8, 5, reach);
    expect(reachShare(0, reach.top, reach.bottom)).toBe(1);
    expect(reach.bottom).toBeCloseTo(0.8 + (4.2 * 0.5) / 2, 9);
    // The toe reaches the foot 2 s after touchdown, not before.
    drawnReach(1.5, 0.8, 5, reach);
    expect(reachShare(5, reach.top, reach.bottom)).toBe(0);
    drawnReach(SPILLING_CURL.toeSeconds, 0.8, 5, reach);
    expect(reach.bottom).toBeCloseTo(5, 9);
    expect(reachShare(5 - SPILLING_CURL.soft / 2, reach.top, reach.bottom)).toBe(1);
  });

  it('grows its curl from nothing at the front to touchdown, then fills its void and whitens over half a second', () => {
    expect(curlStage(0, 0.6)).toEqual({ grown: 0, filled: 0, white: 0 });
    expect(curlStage(0.3, 0.6).grown).toBeCloseTo(0.5, 9);
    // Green until it lands.
    expect(curlStage(0.59, 0.6).white).toBe(0);
    expect(curlStage(0.85, 0.6)).toEqual({ grown: 1, filled: 0.5, white: 0.5 });
    expect(curlStage(1.1, 0.6).filled).toBe(1);
  });

  it('takes Pick & Feddersen\'s overturn: at 1:30 a 0.20 H² void, 0.88 H by 0.33 H at 47°, landing 0.60 H ahead', () => {
    // The fan face at about 1:30 under the Canyon's H0/h0 of 0.28 (the advisor's figures, 2026-10-11).
    const shape = overturn(overturnParameter(1 / 30, 0.28));
    expect(shape.area).toBeCloseTo(0.2, 2);
    expect(shape.jetArea).toBeCloseTo(0.071, 3);
    expect((shape.tilt * 180) / Math.PI).toBeCloseTo(47, 0);
    const size = curlSize(shape, 1);
    expect(size.length).toBeCloseTo(0.88, 2);
    expect(size.width).toBeCloseTo(0.33, 2);
    expect(size.ahead).toBeCloseTo(0.6, 2);
    // Its lip: the jet over the void's length, under a tenth of the wave (the advisor: about 0.05 H).
    expect(size.thickness).toBeGreaterThan(0.04);
    expect(size.thickness).toBeLessThan(0.1);
  });
});

describe('the spilling lip on a spilling front', () => {
  /** A front peeling from x = −15 at 2 m/s (a 90° peel), its crest broken in every column from there from t = 0. */
  function peel() {
    const grid = tank();
    const front = new SpillingFront(grid, { peelAngleDegrees: 90 });
    const plain = new SpillingFront(grid, { peelAngleDegrees: 90 });
    // The peak at x = −15, clear of the open edges' columns.
    for (let ix = 5; ix < grid.nx; ix += 1) {
      front.observeOnset(ix, 0, 1);
      plain.observeOnset(ix, 0, 1);
    }
    const curl = new SpillingCurl(grid, { breakerDepth: 2, breakerHeight: 1.56, nonlinearity: 0.28 });
    const size = grid.nx * grid.nz;
    const fields = () => ({ out: new Float64Array(size), felt: new Float64Array(size) });
    return { grid, front, plain, curl, mine: fields(), theirs: fields(), drawn: new Float64Array(size) };
  }

  it('clears the lace off the shoulder ahead of a front, up to where another wave breaks further along the crest', () => {
    const grid = tank();
    const { nx, nz, xCenters } = grid;
    const curl = new SpillingCurl(grid, { breakerDepth: 2, breakerHeight: 1.56, nonlinearity: 0.28 });
    // One crest at z = 0: a wave broken up to x = −10 (its front), and another broken along it from x = 2 to its front at
    // x = 10, the solver breaking it on to x = 18 (still withheld, its shoulder).
    const crestOf = (from: number, to: number) => Float64Array.from(xCenters, (x) => (x >= from && x <= to ? 0 : Number.NaN));
    const front = {
      waves: [
        { frontX: -10, crest: crestOf(-20, -10), reached: crestOf(-20, -10) },
        { frontX: 10, crest: crestOf(2, 18), reached: crestOf(2, 10) },
      ],
      options: { direction: 1 },
    } as unknown as SpillingFront;
    const foam = { dense: new Float64Array(nx * nz).fill(1), residual: new Float64Array(nx * nz).fill(0.5) };
    const drawn = new Float64Array(nx * nz).fill(1);
    for (let step = 0; step < 20; step += 1) curl.clearShoulder(foam, drawn, front, 0.1);
    const at = (x: number, z: number) => (z + 30) * nx + (x + 20);
    // Ahead of the first front, on its crest and the water its crest will run over: the lace gone, no new lace drawn.
    for (const x of [-4, 0, 1]) {
      expect(foam.dense[at(x, 2)]).toBeLessThan(0.01);
      expect(foam.residual[at(x, -1)]).toBeLessThan(0.01);
      expect(drawn[at(x, 8)]).toBe(0);
    }
    // Fading in over its first 3 m from the front; behind it, and far seaward of the crest, as it was.
    expect(foam.dense[at(-9, 2)]).toBeGreaterThan(0.01);
    expect(foam.dense[at(-14, 2)]).toBe(1);
    expect(foam.dense[at(-4, 25)]).toBe(1);
    // The other wave's broken stretch is its own whitewater: untouched; past its front, its own shoulder is cleared.
    for (const x of [2, 4, 10]) {
      expect(foam.dense[at(x, 2)]).toBe(1);
      expect(drawn[at(x, 2)]).toBe(1);
    }
    expect(foam.dense[at(16, 2)]).toBeLessThan(0.01);
    // Its air too (round 5): none drawn on the shoulder's band, all of it behind the front and off the band.
    for (const x of [-4, 0, 1]) {
      expect(curl.shoulderAir[at(x, 2)]).toBe(0);
      expect(curl.airShare(at(x, 2), 0)).toBe(0);
    }
    expect(curl.shoulderAir[at(-9, 2)]).toBeGreaterThan(0);
    expect(curl.shoulderAir[at(-9, 2)]).toBeLessThan(1);
    for (const [x, z] of [[-14, 2], [-4, 25], [4, 2]]) {
      expect(curl.shoulderAir[at(x, z)]).toBe(1);
      expect(curl.airShare(at(x, z), 0)).toBe(1);
    }
  });

  // canyon-straight (2026-12-23): the clearing ended at one x, and the old foam past it kept a ruler's edge.
  it('ends the clearing raggedly along the crest with `raggedShoulder`, its far end fading, and still clears the face', () => {
    const grid = tank();
    const { nx, nz, xCenters } = grid;
    const crest = Float64Array.from(xCenters, (x) => (x <= -10 ? 0 : Number.NaN));
    // One crest at z = 0, broken up to x = -10; the clearing runs on from there to the end of its reach or of the tank.
    const front = { waves: [{ frontX: -10, crest, reached: crest }], options: { direction: 1 } } as unknown as SpillingFront;
    const cleared = (raggedShoulder?: boolean) => {
      const curl = new SpillingCurl(grid, { breakerDepth: 2, breakerHeight: 1.56, nonlinearity: 0.28, ...(raggedShoulder ? { raggedShoulder } : {}) });
      const foam = { dense: new Float64Array(nx * nz).fill(1), residual: new Float64Array(nx * nz).fill(0.5) };
      const drawn = new Float64Array(nx * nz).fill(1);
      for (let step = 0; step < 20; step += 1) curl.clearShoulder(foam, drawn, front, 0.1, 40 + 0.1 * step);
      return { foam, drawn, curl };
    };
    const at = (x: number, z: number) => (z + 30) * nx + (x + 20);
    const plain = cleared(), ragged = cleared(true);
    // The far end: the last column cleared to half, row by row over the band ahead of the crest.
    const end = (dense: Float64Array, z: number) => { let x = -4; while (x < 19 && dense[at(x + 1, z)] < 0.5) x += 1; return x; };
    const rows = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    expect(new Set(rows.map((z) => end(plain.foam.dense, z))).size).toBe(1);
    const far = rows.map((z) => end(ragged.foam.dense, z));
    expect(Math.max(...far) - Math.min(...far)).toBeGreaterThanOrEqual(2);
    expect(Math.max(...far)).toBeLessThan(end(plain.foam.dense, 2));
    // Near the front it clears as before; behind the front, and off the band, nothing changes.
    expect(ragged.foam.dense[at(-4, 1)]).toBeLessThan(0.01);
    expect(ragged.drawn[at(-4, 1)]).toBeCloseTo(0, 6);
    expect(ragged.foam.dense[at(-14, 2)]).toBe(1);
    expect(ragged.foam.dense[at(-4, 25)]).toBe(1);
    // It never clears more than without it.
    for (let i = 0; i < nx * nz; i += 1) {
      expect(ragged.foam.dense[i]).toBeGreaterThanOrEqual(plain.foam.dense[i]);
      expect(ragged.drawn[i]).toBeGreaterThanOrEqual(plain.drawn[i]);
    }
  });

  it('draws none ahead of the front or before its curl lands, reaches the face\'s foot 2 s after, and changes nothing felt', () => {
    const { grid, front, plain, curl, mine, theirs, drawn } = peel();
    const { nx, nz, zCenters, strength } = grid;
    const column = (x: number) => x + 20;
    // The deepest row drawn in a column, as a distance down the face from its crest; −∞ with none drawn.
    const deepest = (c: number) => {
      let below = Number.NEGATIVE_INFINITY;
      for (let iz = 0; iz < nz; iz += 1) if (drawn[iz * nx + c] > 0) below = Math.max(below, zCenters[iz] - curl.crest[c]);
      return below;
    };
    const dt = 0.02;
    let checked = 0;
    let footChecked = 0;
    for (let step = 1; step <= 250; step += 1) {
      const time = step * dt;
      front.update(time, dt, 2, strength, mine.out, mine.felt, drawn, curl);
      plain.update(time, dt, 2, strength, theirs.out, theirs.felt);
      curl.update(time, dt, front, undefined, strength);
      // The front's own whitewater and the breaking felt are exactly as without the lip.
      for (let i = 0; i < drawn.length; i += 1) {
        expect(Object.is(mine.out[i], theirs.out[i])).toBe(true);
        expect(Object.is(mine.felt[i], theirs.felt[i])).toBe(true);
        expect(drawn[i]).toBeLessThanOrEqual(mine.out[i]);
      }
      const wave = front.waves[0];
      for (let c = 5; c < nx - 2; c += 1) {
        const reached = wave.reached[c];
        let any = 0;
        for (let iz = 0; iz < nz; iz += 1) any = Math.max(any, drawn[iz * nx + c]);
        // Ahead of the front, and before the column's curl lands, nothing is drawn.
        if (!(reached === reached)) {
          expect(any).toBe(0);
          continue;
        }
        const age = time - reached;
        if (age < curl.impact[c] - dt) {
          expect(any).toBe(0);
          checked += 1;
        }
        // The toe: from the landing line at touchdown (a 1 m row takes it in within a few tenths), down to the face's
        // foot 2 s later, within a row.
        const since = age - curl.impact[c];
        const toeAt = curl.landing[c] + ((curl.foot[c] - curl.landing[c]) * since) / SPILLING_CURL.toeSeconds;
        if (since > 0.2 && since < 0.4) expect(Math.abs(deepest(c) - toeAt)).toBeLessThanOrEqual(1);
        if (Math.abs(since - SPILLING_CURL.toeSeconds) < dt / 2 + 1e-9) {
          expect(Math.abs(deepest(c) - curl.foot[c])).toBeLessThanOrEqual(1);
          footChecked += 1;
        }
        if (since > 0.1 && since < SPILLING_CURL.toeSeconds - 0.5) expect(deepest(c)).toBeLessThan(curl.foot[c] - 0.5);
      }
    }
    expect(checked).toBeGreaterThan(100);
    expect(footChecked).toBeGreaterThan(2);
    // The crest the curl found: the hump's top, its height and touchdown; the foot is the section's toe.
    // x = −10, reached 2.5 s in: 2.5 s old at the end.
    const c = column(-10);
    expect(curl.crest[c]).toBeCloseTo(0, 1);
    expect(curl.height[c]).toBeGreaterThan(0.9);
    expect(curl.impact[c]).toBeCloseTo(impactTime(curl.height[c]), 9);
    expect(curl.foot[c]).toBeGreaterThan(curl.landing[c]);
  });

  it('writes a slice in each column whose curl still stands, and one at the front where it starts from nothing', () => {
    const { grid, front, curl, mine, drawn } = peel();
    const dt = 0.02;
    for (let step = 1; step <= 40; step += 1) {
      const time = step * dt;
      front.update(time, dt, 2, grid.strength, mine.out, mine.felt, drawn, curl);
      curl.update(time, dt, front, undefined, grid.strength);
    }
    const into = new Float32Array(CURL_CAPACITY * CURL_STRIDE);
    const count = curl.writeCurls(into, front, (_x, z) => 1 / Math.cosh(z / 3) ** 2);
    expect(count).toBeGreaterThan(1);
    const field = (s: number, f: number) => into[s * CURL_STRIDE + f];
    const frontX = front.waves[0].frontX;
    let start = 0;
    for (let s = 0; s < count; s += 1) {
      const age = field(s, CURL_FIELD.age);
      const height = field(s, CURL_FIELD.height);
      expect(age).toBeLessThanOrEqual(impactTime(height) + SPILLING_CURL.fillSeconds + 1e-6);
      // Its void stands about a quarter of the wave at full growth, less while it grows or fills.
      expect(field(s, CURL_FIELD.width)).toBeLessThanOrEqual(0.35 * height + 1e-6);
      expect(field(s, CURL_FIELD.white)).toBeCloseTo(curlStage(age, impactTime(height)).white, 5);
      if (field(s, CURL_FIELD.x) === Math.fround(frontX)) {
        start += 1;
        expect(field(s, CURL_FIELD.length)).toBe(0);
      }
    }
    expect(start).toBe(1);
  });
});

describe('the spilling lip beside a swept tube (the Canyon’s tube regime, 2026-10-22)', () => {
  it('draws no curl and no splash where a tube stands on its wave’s crest, and holds its white until the tube’s touchdown', () => {
    const grid = tank();
    const run = (withTube: boolean) => {
      const front = new SpillingFront(grid, { peelAngleDegrees: 90 });
      for (let ix = 5; ix < grid.nx; ix += 1) front.observeOnset(ix, 0, 1);
      const curl = new SpillingCurl(grid, { breakerDepth: 2, breakerHeight: 1.56, nonlinearity: 0.28 });
      const size = grid.nx * grid.nz;
      const [out, felt, drawn] = [new Float64Array(size), new Float64Array(size), new Float64Array(size)];
      // A tube on columns 6–8 (x −14 to −12, which the front reached 0.5–1.5 s in), its crest at z 0.5 (the curl's at
      // 0), touching down 3 s in.
      const touchdown = new Float64Array(grid.nx).fill(Number.NaN);
      const z = new Float64Array(grid.nx).fill(Number.NaN);
      for (let ix = 6; ix <= 8; ix += 1) {
        touchdown[ix] = 3;
        z[ix] = 0.5;
      }
      const dt = 0.02;
      let splashes = 0;
      const tubeSplashes: number[] = [];
      for (let step = 1; step <= 100; step += 1) {
        const time = step * dt;
        front.update(time, dt, 2, grid.strength, out, felt, drawn, curl);
        curl.update(time, dt, front, undefined, grid.strength, withTube ? { touchdown, z } : undefined);
        splashes += curl.splashes.length;
        for (const splash of curl.splashes) if (splash.x >= -14 && splash.x <= -12) tubeSplashes.push(splash.x);
      }
      const into = new Float32Array(CURL_CAPACITY * CURL_STRIDE);
      const count = curl.writeCurls(into, front, (_x, zz) => 1 / Math.cosh(zz / 3) ** 2);
      const xs = Array.from({ length: count }, (_, k) => into[k * CURL_STRIDE + CURL_FIELD.x]);
      return { curl, xs, splashes, tubeSplashes };
    };
    const plain = run(false);
    const tubed = run(true);
    // Without the tube the curl stands across x −14 to −12; with it, none there, the rest as before.
    expect(plain.xs.some((x) => x >= -14 && x <= -12)).toBe(true);
    expect(tubed.xs.some((x) => x >= -14 && x <= -12)).toBe(false);
    // The tube only takes slices away: every slice drawn beside it is drawn without it too.
    expect(tubed.xs.every((x) => plain.xs.includes(x))).toBe(true);
    expect(Array.from(tubed.curl.tube.subarray(6, 9)).every((v) => v === 1)).toBe(true);
    expect(tubed.curl.tube[10]).toBe(0);
    expect(plain.splashes).toBeGreaterThan(tubed.splashes);
    expect(tubed.tubeSplashes).toEqual([]);
    // At 2 s the tube has not landed: its columns draw none of their white yet, though the curl's own clock has.
    const column = 7;
    const age = tubed.curl.age[column];
    expect(plain.curl.share(column, age, 1)).toBeGreaterThan(0);
    expect(tubed.curl.share(column, age, 1)).toBe(0);
    expect(tubed.curl.impact[column]).toBeCloseTo(age + 1, 6);
  });
});

describe('the spilling lip\'s band', () => {
  it('draws no band before the curl lands, then a bright one from the landing line, growing to the lens\'s toe', () => {
    const grid = tank();
    const front = new SpillingFront(grid, { peelAngleDegrees: 90 });
    for (let ix = 5; ix < grid.nx; ix += 1) front.observeOnset(ix, 0, 1);
    const curl = new SpillingCurl(grid, { breakerDepth: 2, breakerHeight: 1.56, nonlinearity: 0.28 });
    const out = new Float64Array(grid.nx * grid.nz);
    // One lens in column 20 (x = 0), slot 0: the felt table's, faint (its scale still growing with its travel).
    const roller = {
      tableWave: (column: number, slot: number) => (column === 20 && slot === 0 ? front.waves[0].id : -1), lensOf: () => false,
    } as unknown as SpillingRoller;
    const felt = new Float32Array(ROLLER_SLOTS * grid.nx * ROLLER_STRIDE);
    const o = 20 * ROLLER_STRIDE;
    felt[o + ROLLER_FIELD.scale] = 0.2;
    felt[o + ROLLER_FIELD.crest] = 0;
    felt[o + ROLLER_FIELD.length] = 5;
    const drawn = new Float32Array(felt.length);
    const dt = 0.02;
    let before = 0;
    let after = 0;
    for (let step = 1; step <= 600; step += 1) {
      const time = step * dt;
      front.update(time, dt, 2, grid.strength, out);
      curl.update(time, dt, front, undefined, grid.strength);
      drawn.set(felt);
      curl.drawBand(drawn, front, roller, time);
      const reached = front.waves[0].reached[20];
      if (!(reached === reached)) continue;
      // Its age kept for the band's fray (where the lip lands, round 5); none in a column with no band.
      if (drawn[o + ROLLER_FIELD.scale] > 0) expect(curl.bandAge[20]).toBeCloseTo(time - reached, 9);
      expect(curl.bandAge[21]).toBeNaN();
      const since = time - reached - curl.impact[20];
      if (since < -dt) {
        expect(drawn[o + ROLLER_FIELD.scale]).toBe(0);
        before += 1;
      } else if (since > SPILLING_CURL.flashSeconds && since < SPILLING_CURL.toeSeconds) {
        // Landed: white at full scale from the landing line (then the crest) down toward the toe.
        expect(drawn[o + ROLLER_FIELD.scale]).toBe(1);
        expect(drawn[o + ROLLER_FIELD.crest] + drawn[o + ROLLER_FIELD.length]).toBeLessThanOrEqual(5 + 1e-6);
        if (since < 0.1 + SPILLING_CURL.flashSeconds) expect(drawn[o + ROLLER_FIELD.crest]).toBeGreaterThan(0.5 * curl.landing[20]);
        after += 1;
      }
    }
    expect(before).toBeGreaterThan(5);
    expect(after).toBeGreaterThan(20);
    // The felt table is never touched.
    expect(felt[o + ROLLER_FIELD.scale]).toBe(Math.fround(0.2));
  });
});

describe('the drawn band by crest: one lens\'s entry (G11, ?foamBody=band)', () => {
  it('cuts an entry as drawBand does, and with an older clock of its crest\'s white draws that white (phase 0d)', () => {
    const grid = tank();
    const front = new SpillingFront(grid, { peelAngleDegrees: 90 });
    for (let ix = 5; ix < grid.nx; ix += 1) front.observeOnset(ix, 0, 1);
    const curl = new SpillingCurl(grid, { breakerDepth: 2, breakerHeight: 1.56, nonlinearity: 0.28 });
    const out = new Float64Array(grid.nx * grid.nz);
    const id = () => front.waves[0].id;
    const roller = {
      tableWave: (column: number, slot: number) => (column === 20 && slot === 0 ? id() : -1), lensOf: () => false,
    } as unknown as SpillingRoller;
    const felt = new Float32Array(ROLLER_SLOTS * grid.nx * ROLLER_STRIDE);
    felt[20 * ROLLER_STRIDE + ROLLER_FIELD.scale] = 0.2;
    felt[20 * ROLLER_STRIDE + ROLLER_FIELD.length] = 5;
    const meta = { age: 0, since: 0, height: 0, direction: 1 };
    const dt = 0.02;
    let before = 0;
    let young = 0;
    for (let step = 1; step <= 600; step += 1) {
      const time = step * dt;
      front.update(time, dt, 2, grid.strength, out);
      curl.update(time, dt, front, undefined, grid.strength);
      const reached = front.waves[0].reached[20];
      if (!(reached === reached)) continue;
      // Without an older clock, the entry is drawBand's own, field for field.
      const table = Float32Array.from(felt);
      curl.drawBand(table, front, roller, time);
      const one = felt.slice(20 * ROLLER_STRIDE, 21 * ROLLER_STRIDE);
      expect(curl.drawEntry(one, 0, 20, id(), front, roller, time, meta)).toBe(false);
      expect(Array.from(one)).toEqual(Array.from(table.slice(20 * ROLLER_STRIDE, 21 * ROLLER_STRIDE)));
      const since = time - reached - curl.impact[20];
      if (!(since < SPILLING_CURL.toeSeconds)) continue;
      // A crest whose white landed 3 s ago, its front 3.2 s ago (inside the curl's span): drawn whole from the crest,
      // lit, with no strip at the landing line.
      const kept = felt.slice(20 * ROLLER_STRIDE, 21 * ROLLER_STRIDE);
      expect(3.2).toBeLessThan(curl.span);
      expect(curl.drawEntry(kept, 0, 20, id(), front, roller, time, meta, { since: 3, age: 3.2 })).toBe(true);
      expect(kept[ROLLER_FIELD.scale]).toBe(1);
      expect(kept[ROLLER_FIELD.crest]).toBe(0);
      expect(kept[ROLLER_FIELD.length]).toBe(5);
      expect(meta.since).toBe(3);
      // Older than the span: drawn as felt, as drawBand draws every entry that old.
      const old = felt.slice(20 * ROLLER_STRIDE, 21 * ROLLER_STRIDE);
      expect(curl.drawEntry(old, 0, 20, id(), front, roller, time, meta, { since: 4, age: curl.span + 0.5 })).toBe(true);
      expect(Array.from(old)).toEqual(Array.from(felt.slice(20 * ROLLER_STRIDE, 21 * ROLLER_STRIDE)));
      if (since < 0) before += 1;
      // A younger clock than its own changes nothing.
      const same = felt.slice(20 * ROLLER_STRIDE, 21 * ROLLER_STRIDE);
      expect(curl.drawEntry(same, 0, 20, id(), front, roller, time, meta, { since: since - 1, age: 0 })).toBe(false);
      expect(Array.from(same)).toEqual(Array.from(one));
      if (since >= 0) young += 1;
    }
    expect(before).toBeGreaterThan(5);
    expect(young).toBeGreaterThan(20);
  });
});

describe('the roller band\'s drawn look (the Canyon roller front)', () => {
  it.each([true, false])('writes beside the drawn table each entry\'s time since its curl landed and its wave\'s H, and leaves the table as without it (local %s)', (local) => {
    const grid = tank();
    const front = new SpillingFront(grid, { peelAngleDegrees: 90 });
    for (let ix = 5; ix < grid.nx; ix += 1) front.observeOnset(ix, 0, 1);
    const curl = new SpillingCurl(grid, { breakerDepth: 2, breakerHeight: 1.56, nonlinearity: 0.28, local });
    const out = new Float64Array(grid.nx * grid.nz);
    // Column 20's lens (slot 0) is the front wave's, its section 1.4 m high; column 22's (slot 1) a wave the front has dropped.
    const roller = {
      tableWave: (column: number, slot: number) => (column === 20 && slot === 0 ? front.waves[0].id : column === 22 && slot === 1 ? 999 : -1),
      lensOf: (column: number, id: number, view: { height: number }) => {
        if (column !== 20 || id !== front.waves[0].id) return false;
        view.height = 1.4;
        return true;
      },
    } as unknown as SpillingRoller;
    const felt = new Float32Array(ROLLER_SLOTS * grid.nx * ROLLER_STRIDE);
    for (const o of [20 * ROLLER_STRIDE, (grid.nx + 22) * ROLLER_STRIDE]) {
      felt[o + ROLLER_FIELD.scale] = 0.2;
      felt[o + ROLLER_FIELD.length] = 5;
    }
    const plain = new Float32Array(felt.length);
    const drawn = new Float32Array(felt.length);
    const look = new Float32Array(ROLLER_SLOTS * grid.nx * BAND_LOOK_STRIDE).fill(-7);
    const dt = 0.02;
    let landed = 0;
    for (let step = 1; step <= 600; step += 1) {
      const time = step * dt;
      front.update(time, dt, 2, grid.strength, out);
      curl.update(time, dt, front, undefined, grid.strength);
      plain.set(felt);
      curl.drawBand(plain, front, roller, time);
      drawn.set(felt);
      curl.drawBand(drawn, front, roller, time, look);
      expect(drawn).toEqual(plain);
      const reached = front.waves[0].reached[20];
      if (!(reached === reached)) continue;
      const own = 20 * BAND_LOOK_STRIDE;
      // Its own touchdown while its curl is the column's (younger than the look's span); after, its lens's H's (the local
      // wave's), or, as before canyon-curl-front, the nominal one's.
      const impact = time - reached < curl.span ? curl.impact[20] : impactTime(local ? 1.4 : SPILLING_CURL.nominalShare * 1.56);
      expect(look[own + BAND_LOOK_FIELD.since]).toBeCloseTo(time - reached - impact, 5);
      expect(look[own + BAND_LOOK_FIELD.height]).toBeCloseTo(1.4, 6);
      if (look[own + BAND_LOOK_FIELD.since] >= 0) landed += 1;
      // A dropped wave's: long landed, at the nominal H; an empty entry: no H.
      const dropped = (grid.nx + 22) * BAND_LOOK_STRIDE;
      expect(look[dropped + BAND_LOOK_FIELD.since]).toBe(BAND_LOOK_OLD);
      expect(look[dropped + BAND_LOOK_FIELD.height]).toBeCloseTo(SPILLING_CURL.nominalShare * 1.56, 5);
      expect(look[21 * BAND_LOOK_STRIDE + BAND_LOOK_FIELD.height]).toBe(0);
    }
    expect(landed).toBeGreaterThan(20);
  });
});

describe('the local wave\'s H where a column has none (canyon-curl-front)', () => {
  it.each([true, false])('draws a bridged gap\'s band at its run\'s lenses\' H, linear between them (local %s; else the nominal)', (local) => {
    const grid = tank();
    const front = new SpillingFront(grid, { peelAngleDegrees: 90 });
    for (let ix = 5; ix < grid.nx; ix += 1) front.observeOnset(ix, 0, 1);
    const curl = new SpillingCurl(grid, { breakerDepth: 2, breakerHeight: 1.56, nonlinearity: 0.28, local });
    const out = new Float64Array(grid.nx * grid.nz);
    // One run of the front wave's band over columns 18–22, slot 0: lenses at 18 (1.0 m) and 22 (2.0 m), a gap between.
    const lenses = new Map([[18, 1], [22, 2]]);
    const roller = {
      tableWave: (column: number, slot: number) => (slot === 0 && column >= 18 && column <= 22 ? front.waves[0].id : -1),
      lensOf: (column: number, _id: number, view: { height: number }) => {
        const height = lenses.get(column);
        if (height === undefined) return false;
        view.height = height;
        return true;
      },
    } as unknown as SpillingRoller;
    const drawn = new Float32Array(ROLLER_SLOTS * grid.nx * ROLLER_STRIDE);
    const look = new Float32Array(ROLLER_SLOTS * grid.nx * BAND_LOOK_STRIDE);
    for (let step = 1; step <= 50; step += 1) {
      const time = step * 0.02;
      front.update(time, 0.02, 2, grid.strength, out);
      curl.update(time, 0.02, front, undefined, grid.strength);
    }
    drawn.fill(0);
    for (let column = 18; column <= 22; column += 1) {
      drawn[column * ROLLER_STRIDE + ROLLER_FIELD.scale] = 1;
      drawn[column * ROLLER_STRIDE + ROLLER_FIELD.length] = 5;
    }
    curl.drawBand(drawn, front, roller, 1, look);
    const height = (column: number) => look[column * BAND_LOOK_STRIDE + BAND_LOOK_FIELD.height];
    expect(height(18)).toBeCloseTo(1, 6);
    expect(height(22)).toBeCloseTo(2, 6);
    const nominal = SPILLING_CURL.nominalShare * 1.56;
    for (const [column, between] of [[19, 1.25], [20, 1.5], [21, 1.75]]) expect(height(column)).toBeCloseTo(local ? between : nominal, 5);
  });
});

describe('the spilling lip\'s splash', () => {
  it('splashes once per column as its curl lands, on at the breaker celerity and down, for the drawn spray', () => {
    const grid = tank();
    const front = new SpillingFront(grid, { peelAngleDegrees: 90 });
    for (let ix = 5; ix < grid.nx; ix += 1) front.observeOnset(ix, 0, 1);
    const curl = new SpillingCurl(grid, { breakerDepth: 2, breakerHeight: 1.56, nonlinearity: 0.28 });
    const out = new Float64Array(grid.nx * grid.nz);
    const splashed = new Map<number, number>();
    const dt = 0.02;
    for (let step = 1; step <= 400; step += 1) {
      const time = step * dt;
      front.update(time, dt, 2, grid.strength, out);
      curl.update(time, dt, front, undefined, grid.strength);
      for (const splash of curl.splashes) {
        const column = Math.round(splash.x - grid.xCenters[0]);
        expect(splashed.has(column)).toBe(false);
        splashed.set(column, time);
        // At its touchdown, where its lip lands, a share of its jet, going on and down.
        const since = time - front.waves[0].reached[column] - curl.impact[column];
        expect(since).toBeGreaterThanOrEqual(0);
        expect(since).toBeLessThan(dt + 1e-9);
        expect(splash.z).toBeCloseTo(curl.crest[column] + curl.landing[column], 6);
        expect(splash.kind).toBe(1);
        expect(splash.vz).toBeCloseTo(Math.sqrt(9.81 * 2), 1);
        expect(splash.vy).toBe(-SPILLING_CURL.splashFall);
        const jet = curl.shapes[column].jetArea * curl.height[column] ** 2;
        expect(splash.volume).toBeCloseTo(SPILLING_CURL.splashShare * jet, 9);
      }
    }
    expect(splashed.size).toBeGreaterThan(10);
    // A sea taken over rebuilds the curl without a step: no splash.
    curl.update(8, 0, front, undefined, grid.strength);
    expect(curl.splashes).toHaveLength(0);
  });
});

describe('the spilling lip at the Canyon', () => {
  // The reef bed (2026-10-22): the span's steep end is the 1:23 face below the fan's hinge (1:30 and 0.35 H before), and the
  // owner's call (Q24) lets Pick & Feddersen size the curl on it, so near the peak it stands 0.40 H high. On the old layout
  // (`?canyonBed=old`) since canyon-b (2026-11-01), whose reef is gone.
  it('stands its curl a quarter to two fifths of the wave high (0.2–0.40 H) along the arm, highest by the peak', () => {
    const simulation = new SurfZoneSimulation({
      spot: 'canyon', seed: 1, significantHeight: 1.4, peakPeriod: 11, directionDegrees: 0, spreading: 150, tide: 0,
      componentCount: 8, alongShore: 160, dx: 1, fineSpacing: 1, coarseSpacing: 4, spinUpPeriods: 1, canyonBed: 'old',
    }, 'warm');
    const curl = simulation.curl!;
    const { xCenters, nx } = simulation.solver;
    let arm = 0;
    for (let column = 0; column < nx; column += 1) {
      if (!canyonArmAt(xCenters[column], CANYON_BEACH)) continue;
      arm += 1;
      for (const height of [0.6, 1, 1.4]) {
        const share = curl.size(column, height).width / height;
        expect(share).toBeGreaterThanOrEqual(0.2);
        expect(share).toBeLessThanOrEqual(0.4);
      }
      // The size is the overturn's (`overturnSize`) for the bed the column's crest climbs, held to the arm's span.
      expect(curl.size(column, 1).width).toBeCloseTo(overturnSize(curl.shapes[column], 1).width, 12);
      // Where the crest climbs the steep face by the peak, the curl grows past the old span's 0.35 H.
      if (xCenters[column] >= -41 && xCenters[column] <= -31) expect(curl.size(column, 1).width).toBeGreaterThan(0.39);
    }
    expect(arm).toBeGreaterThan(40);
  });

  // On the reef bed (2026-10-22); before it, held to 1:30, 0.58–0.83 m high, landing 1.5 m ahead, 0.13–0.15 m thick.
  it('scales the curl with H: at Big (H 2.5 m) 0.83–0.99 m high, landing 1.9 m ahead, its lip 0.15–0.21 m thick', () => {
    const simulation = new SurfZoneSimulation({
      spot: 'canyon', seed: 1, significantHeight: 2.4, peakPeriod: 14, directionDegrees: 0, spreading: 150, tide: 0,
      componentCount: 8, alongShore: 160, dx: 1, fineSpacing: 1, coarseSpacing: 4, spinUpPeriods: 1, canyonBed: 'old',
    }, 'warm');
    const curl = simulation.curl!;
    const { xCenters, nx } = simulation.solver;
    for (let column = 0; column < nx; column += 1) {
      if (!canyonArmAt(xCenters[column], CANYON_BEACH)) continue;
      for (const [height, high, ahead, thick] of [[2.5, [0.82, 0.995], 1.88, [0.148, 0.211]], [1.3, [0.43, 0.52], 0.98, [0.077, 0.11]]] as const) {
        const size = curl.size(column, height);
        expect(size.width).toBeGreaterThanOrEqual(high[0]);
        expect(size.width).toBeLessThanOrEqual(high[1]);
        expect(size.ahead).toBeCloseTo(ahead, 1);
        expect(size.thickness).toBeGreaterThanOrEqual(thick[0]);
        expect(size.thickness).toBeLessThanOrEqual(thick[1]);
      }
      // Its touchdown comes later on a bigger wave: about 0.95 s at Big.
      expect(impactTime(2.5)).toBeCloseTo(0.95, 2);
    }
  });

  // Version B (canyon-b, 2026-11-01): the up-coast peak's +x arm runs into a reef bowl. On the arm the curl is the bar's;
  // over the whole bowl it stands 0.40 H at Medium and at Big, whose waves the platform carries unbroken to the face (sized
  // at the sea's breaker depth, Big's would read the bar's 1:50 seaward of the platform).
  // Version B's since canyon-c (2026-11-03, `?canyonBed=b`).
  it('stands the curl 0.40 H over version B\'s whole reef bowl at Medium and Big, about a quarter of H on the arm before it', () => {
    const B = CANYON_B;
    for (const [significantHeight, peakPeriod] of [[1.4, 11], [2.4, 14]] as const) {
      const simulation = new SurfZoneSimulation({
        spot: 'canyon', seed: 1, significantHeight, peakPeriod, directionDegrees: 0, spreading: 150, tide: 0,
        componentCount: 8, dx: 1, fineSpacing: 1, coarseSpacing: 4, spinUpPeriods: 1, canyonBed: 'b',
      }, 'warm');
      const curl = simulation.curl!;
      const { xCenters, nx } = simulation.solver;
      let whole = 0;
      for (let column = 0; column < nx; column += 1) {
        const u = xCenters[column] - B.upPeakX;
        if (u >= B.bowlFrom + B.bowlRamp + 5 && u <= B.bowlEnd) {
          whole += 1;
          expect(curl.size(column, 1).width).toBeGreaterThan(0.39);
        }
        if (u >= 25 && u <= B.bowlFrom - 5) {
          expect(curl.size(column, 1).width).toBeGreaterThan(0.2);
          expect(curl.size(column, 1).width).toBeLessThan(0.27);
        }
      }
      expect(whole).toBeGreaterThan(8);
    }
  });

  // Version C (canyon-c, 2026-11-03): the same bowl, its planform flipped about its middle: the curl stands 0.40 H over
  // the whole bowl at Medium and Big, as B's, its columns mirrored.
  it('stands the curl 0.40 H over version C\'s whole flipped bowl at Medium and Big, as B\'s', () => {
    const middle = CANYON.upPeakX + 0.5 * (CANYON.bowlFrom + CANYON.bowlRamp + CANYON.bowlEnd);
    for (const [significantHeight, peakPeriod] of [[1.4, 11], [2.4, 14]] as const) {
      const build = (canyonBed?: 'b') => new SurfZoneSimulation({
        spot: 'canyon', seed: 1, significantHeight, peakPeriod, directionDegrees: 0, spreading: 150, tide: 0,
        componentCount: 8, dx: 1, fineSpacing: 1, coarseSpacing: 4, spinUpPeriods: 1, ...(canyonBed ? { canyonBed } : {}),
      }, 'warm');
      const c = build();
      const b = build('b');
      const { xCenters, nx } = c.solver;
      let whole = 0;
      for (let column = 0; column < nx; column += 1) {
        const x = xCenters[column];
        if (!(x <= canyonBankJoin().x - CANYON.bowlRamp - 5 && x >= middle - (CANYON.bowlEnd - CANYON.bowlFrom - CANYON.bowlRamp) / 2)) continue;
        whole += 1;
        expect(canyonArmAt(x)).toBe(true);
        expect(c.curl!.size(column, 1).width).toBeGreaterThan(0.39);
        const mirror = b.solver.xCenters.findIndex((bx) => Math.abs(bx - (2 * middle - x)) < 0.5);
        expect(c.curl!.size(column, 1).width).toBeCloseTo(b.curl!.size(mirror, 1).width, 2);
      }
      expect(whole).toBeGreaterThan(8);
    }
  });
});
