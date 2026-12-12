import { Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { LANDMARK, PROFILE_POINTS, type ProfileLibrary } from '../barrel/ProfileLibrary';
import { LIP_CONTACT, type LipContactParcel } from '../../physics/DetachedSurfer';
import { ThrownLip, THROWN_SHEET_STRIDE } from './ThrownLip';
import { ROOT_ROUND, cutJet, releaseStart } from './rootCut';
import { RELEASE_BIG } from './releaseTable';

/** A thrown lip with points placed by hand: two neighbouring stations, `rows` rows each, 0.25 m apart either way. */
function handSheet(rows = 3): ThrownLip {
  const lip = new ThrownLip({} as ProfileLibrary, 0.1);
  const add = (lip as unknown as { add(): number }).add.bind(lip);
  for (let station = 0; station < 2; station += 1) {
    for (let r = 0; r < rows; r += 1) {
      const i = add();
      lip.x[i] = 0.25 * station;
      lip.y[i] = 1 + 0.1 * r;
      lip.z[i] = 0.25 * r;
      lip.px[i] = lip.x[i];
      lip.py[i] = lip.y[i];
      lip.pz[i] = lip.z[i] - 0.05;
      lip.vx[i] = 0;
      lip.vy[i] = -1;
      lip.vz[i] = 5;
      lip.volume[i] = 0.002 * (1 + station + r);
      lip.rowOf[i] = r;
      lip.stationNum[i] = station;
      lip.stationOf[i] = `s${station}`;
    }
  }
  (lip as unknown as { nextOf: Map<number, number> }).nextOf.set(0, 1);
  return lip;
}

describe('the thrown lip sheet', () => {
  it('only offers tuck cover below a wet triangle, including its thickness', () => {
    const lip = handSheet();
    expect(lip.covers(0.1, 0.6, 0.1)).toBe(true);
    expect(lip.covers(0.1, 1.039, 0.1)).toBe(false);
    expect(lip.covers(0.1, 1.5, 0.1)).toBe(false);
    expect(lip.covers(0.26, 0.6, 0.1)).toBe(false);
    expect(lip.covers(0.1, 0.6, 0.51)).toBe(false);
    expect(handSheet(0).covers(0.1, 0.6, 0.1)).toBe(false);
  });

  it('joins neighbouring stations row to row into triangles that carry all their points\' water, with stable ids no parcel has', () => {
    const lip = handSheet();
    const sheet = lip.sheet();
    expect(sheet.count).toBe(4);
    let water = 0;
    for (let n = 0; n < sheet.count; n += 1) {
      water += sheet.water[n];
      expect(Number.isInteger(sheet.id[n])).toBe(false);
      expect(sheet.id[n]).toBeLessThan(0);
      expect(sheet.thickness[n]).toBeCloseTo(sheet.water[n] / sheet.area[n], 12);
    }
    let volume = 0;
    for (let i = 0; i < lip.count; i += 1) volume += lip.volume[i];
    expect(water).toBeCloseTo(volume, 12);
    expect(new Set(Array.from(sheet.id.subarray(0, sheet.count))).size).toBe(4);
    // The page gets the very same triangles.
    const points = new Float32Array(16 * THROWN_SHEET_STRIDE);
    const triangles = new Uint32Array(16 * 3);
    expect(lip.writeSheet(points, triangles)).toEqual({ points: 6, triangles: 4 });
    expect(Array.from(triangles.subarray(0, 3))).toEqual([sheet.a[0], sheet.b[0], sheet.c[0]]);
  });

  it('offers a triangle with the water the part intercepts as its struck mass, and keeps its change of momentum in its points exactly', () => {
    const lip = handSheet();
    const center = new Vector3(0.12, 1.08, 0.2);
    const before = { x: 0, y: 0, z: 0 };
    for (let i = 0; i < lip.count; i += 1) {
      before.x += lip.volume[i] * lip.vx[i];
      before.y += lip.volume[i] * lip.vy[i];
      before.z += lip.volume[i] * lip.vz[i];
    }
    const seen: { id: number; volume: number; struck: number; thickness: number }[] = [];
    let given = new Vector3();
    lip.forEachContactNear(center, 0.3 + 0.5, (parcel: LipContactParcel) => {
      const sheet = lip.sheet();
      const n = Array.from(sheet.id.subarray(0, sheet.count)).indexOf(parcel.id);
      seen.push({ id: parcel.id, volume: parcel.volume, struck: parcel.struckMass ?? Number.NaN, thickness: sheet.thickness[n] });
      // A strike: the body takes J, the triangle −J (as `resolveLipContact` does).
      const impulse = new Vector3(0, 0, 30);
      parcel.velocity.addScaledVector(impulse, -1 / (LIP_CONTACT.density * parcel.volume));
      given = given.add(impulse);
    });
    expect(seen.length).toBeGreaterThan(0);
    for (const s of seen) expect(s.struck).toBeCloseTo(LIP_CONTACT.density * Math.min(s.volume, s.thickness * Math.PI * 0.3 * 0.3), 9);
    const after = { x: 0, y: 0, z: 0 };
    for (let i = 0; i < lip.count; i += 1) {
      after.x += lip.volume[i] * lip.vx[i];
      after.y += lip.volume[i] * lip.vy[i];
      after.z += lip.volume[i] * lip.vz[i];
    }
    // The sheet's change is the bodies' impulse back, to round-off (m⁴/s × the contact's density = N·s).
    expect(LIP_CONTACT.density * (after.z - before.z)).toBeCloseTo(-given.z, 9);
    expect(after.x - before.x).toBeCloseTo(0, 12);
    expect(after.y - before.y).toBeCloseTo(0, 12);
    expect(lip.ledger.strikes).toBe(seen.length);
    expect(lip.ledger.worstStrike).toBeLessThan(1e-12);
  });
});

/**
 * A smooth thrown lip (`?thrownSheet=smooth`) with points placed by hand: `stations` neighbouring stations, rows 0 to
 * `rows` − 1 of the release table each (their release times and blocks as `release` sets them), 0.25 m apart across and
 * 0.05 m along the flow, joined in a line.
 */
function handBlockSheet(rows = 12, stations = 3): ThrownLip {
  const lip = new ThrownLip({} as ProfileLibrary, 0.1, undefined, 'smooth');
  const add = (lip as unknown as { add(): number }).add.bind(lip);
  for (let station = 0; station < stations; station += 1) {
    for (let r = 0; r < rows; r += 1) {
      const i = add();
      lip.x[i] = 0.25 * station;
      lip.y[i] = 1 + 0.01 * r;
      lip.z[i] = -0.05 * r;
      lip.px[i] = lip.x[i];
      lip.py[i] = lip.y[i];
      lip.pz[i] = lip.z[i] - 0.05;
      lip.vx[i] = 0;
      lip.vy[i] = -1;
      lip.vz[i] = 5;
      lip.volume[i] = 0.001 * (1 + station + 0.1 * r);
      lip.rowOf[i] = r;
      lip.releaseTau[i] = RELEASE_BIG[r * 6];
      lip.blockOf[i] = r === 0 ? 0 : 1 + Math.floor((RELEASE_BIG[r * 6] - RELEASE_BIG[6]) / 0.1 + 1e-6);
      lip.stationNum[i] = station;
      lip.stationOf[i] = `s${station}`;
    }
  }
  for (let station = 0; station + 1 < stations; station += 1) (lip as unknown as { nextOf: Map<number, number> }).nextOf.set(station, station + 1);
  return lip;
}

describe('the smooth thrown lip sheet (?thrownSheet=smooth)', () => {
  it('builds the triangles on blocks of rows, a block a strip, with stable ids, and gives them all the water of their blocks', () => {
    const lip = handBlockSheet();
    expect(lip.parts).toEqual({ times: true, blocks: true, joins: true });
    const sheet = lip.sheet();
    // Rows 0..11: block 0 (row 0), 1 (rows 1-4), 2 (rows 5-8) and 3 (rows 9-11, three rows: not young): four strips,
    // two joins, two triangles a quad.
    expect(sheet.count).toBe(4 * 2 * 2);
    const used = new Set<number>();
    for (let n = 0; n < sheet.count; n += 1) for (const p of [sheet.a[n], sheet.b[n], sheet.c[n]]) used.add(lip.rowOf[p]);
    expect([...used].sort((p, q) => p - q)).toEqual([0, 1, 5, 9, 11]);
    let water = 0;
    for (let n = 0; n < sheet.count; n += 1) {
      water += sheet.water[n];
      expect(Number.isInteger(sheet.id[n])).toBe(false);
      expect(sheet.id[n]).toBeLessThan(0);
      expect(sheet.thickness[n]).toBeCloseTo(sheet.water[n] / sheet.area[n], 12);
    }
    let volume = 0;
    for (let i = 0; i < lip.count; i += 1) volume += lip.volume[i];
    expect(water).toBeCloseTo(volume, 12);
    expect(new Set(Array.from(sheet.id.subarray(0, sheet.count))).size).toBe(sheet.count);
    // The ids are the blocks', not the rows': a row landing inside a block keeps them.
    const ids = Array.from(sheet.id.subarray(0, sheet.count)).sort();
    (lip as unknown as { remove(i: number): void }).remove(1);
    (lip as unknown as { sheetStale: boolean }).sheetStale = true;
    const after = lip.sheet();
    expect(Array.from(after.id.subarray(0, after.count)).sort()).toEqual(ids);
    // The page gets the very same triangles.
    const points = new Float32Array(64 * THROWN_SHEET_STRIDE);
    const triangles = new Uint32Array(64 * 3);
    expect(lip.writeSheet(points, triangles).triangles).toBe(after.count);
  });

  it('folds a young newest block into the strip before it', () => {
    // Rows 0..9: block 3 holds row 9 alone, under half a block: strip 2 runs on to row 9, and block 3 draws no strip.
    const lip = handBlockSheet(10, 2);
    const sheet = lip.sheet();
    expect(sheet.count).toBe(3 * 2);
    let water = 0;
    for (let n = 0; n < sheet.count; n += 1) water += sheet.water[n];
    let volume = 0;
    for (let i = 0; i < lip.count; i += 1) volume += lip.volume[i];
    expect(water).toBeCloseTo(volume, 12);
  });

  it('keeps a strike\'s change of momentum in the blocks\' rows exactly', () => {
    const lip = handBlockSheet();
    const center = new Vector3(0.12, 1.05, -0.2);
    const sum = () => {
      const m = { x: 0, y: 0, z: 0 };
      for (let i = 0; i < lip.count; i += 1) {
        m.x += lip.volume[i] * lip.vx[i];
        m.y += lip.volume[i] * lip.vy[i];
        m.z += lip.volume[i] * lip.vz[i];
      }
      return m;
    };
    const before = sum();
    let given = new Vector3();
    let seen = 0;
    lip.forEachContactNear(center, 0.3 + 0.5, (parcel: LipContactParcel) => {
      seen += 1;
      const impulse = new Vector3(0.5, 2, 30);
      parcel.velocity.addScaledVector(impulse, -1 / (LIP_CONTACT.density * parcel.volume));
      given = given.add(impulse);
    });
    expect(seen).toBeGreaterThan(0);
    const after = sum();
    expect(LIP_CONTACT.density * (after.x - before.x)).toBeCloseTo(-given.x, 9);
    expect(LIP_CONTACT.density * (after.y - before.y)).toBeCloseTo(-given.y, 9);
    expect(LIP_CONTACT.density * (after.z - before.z)).toBeCloseTo(-given.z, 9);
    expect(lip.ledger.worstStrike).toBeLessThan(1e-12);
  });

  it('leaves out a join whose stations threw far apart', () => {
    const lip = handBlockSheet(12, 2);
    const throws = (lip as unknown as { stationThrow: Map<number, { x: number; z: number; width: number }> }).stationThrow;
    throws.set(0, { x: 0, z: 0, width: 0.3 });
    throws.set(1, { x: 0.7, z: 0, width: 0.3 });
    expect(lip.sheet().count).toBeGreaterThan(0);
    throws.set(1, { x: 0.8, z: 0, width: 0.3 });
    (lip as unknown as { sheetStale: boolean }).sheetStale = true;
    expect(lip.sheet().count).toBe(0);
    expect(lip.joinsDropped).toBe(1);
  });

  it('is off without the switch', () => {
    expect(new ThrownLip({} as ProfileLibrary, 0.1).parts).toEqual({ times: false, blocks: false, joins: false });
  });
});

describe('the root cut', () => {
  /** A profile with an overhang: the outer surface up over the crest and out to a tip, back under it to a throat, down the face. */
  function overturned(): Float32Array {
    const p = new Float32Array(2 * PROFILE_POINTS);
    const set = (i: number, x: number, y: number) => { p[2 * i] = x; p[2 * i + 1] = y; };
    for (let i = 0; i <= LANDMARK.crest; i += 1) set(i, -4 + (4 * i) / LANDMARK.crest, (1.5 * i) / LANDMARK.crest);
    for (let i = LANDMARK.crest; i <= LANDMARK.lip; i += 1) { const s = (i - LANDMARK.crest) / (LANDMARK.lip - LANDMARK.crest); set(i, 2 * s, 1.5 - 0.7 * s * s); }
    for (let i = LANDMARK.lip; i <= LANDMARK.throat; i += 1) { const s = (i - LANDMARK.lip) / (LANDMARK.throat - LANDMARK.lip); set(i, 2 - 1.2 * s, 0.8 + 0.1 * s); }
    for (let i = LANDMARK.throat; i < PROFILE_POINTS; i += 1) { const s = (i - LANDMARK.throat) / (PROFILE_POINTS - 1 - LANDMARK.throat); set(i, 0.8 + 3 * s, 0.9 - 0.9 * s); }
    return p;
  }

  it('lays the jet beyond the root on the vertical through the throat, and keeps the root, the crest and the face', () => {
    const p = overturned();
    const before = p.slice();
    expect(cutJet(p)).toBe(true);
    const xt = before[2 * LANDMARK.throat];
    let changed = 0;
    for (let i = 0; i < PROFILE_POINTS; i += 1) {
      if (p[2 * i] !== before[2 * i] || p[2 * i + 1] !== before[2 * i + 1]) {
        changed += 1;
        expect(i).toBeGreaterThan(LANDMARK.crest);
        expect(i).toBeLessThan(LANDMARK.throat);
        expect(p[2 * i]).toBeCloseTo(xt, 6);
      }
    }
    expect(changed).toBeGreaterThan(0);
    for (let i = LANDMARK.throat; i < PROFILE_POINTS; i += 1) expect(p[2 * i]).toBe(before[2 * i]);
    // Down the vertical, top to throat.
    for (let i = LANDMARK.lip; i < LANDMARK.throat; i += 1) expect(p[2 * i + 3]).toBeLessThanOrEqual(p[2 * i + 1] + 1e-6);
  });

  it('rounds the root\'s top corner inside the cut, removing water only, the vertical\'s middle still drawn', () => {
    const plain = overturned();
    const round = overturned();
    const raw = overturned();
    expect(cutJet(plain)).toBe(true);
    expect(cutJet(round, true)).toBe(true);
    const xt = raw[2 * LANDMARK.throat];
    const yt = raw[2 * LANDMARK.throat + 1];
    // The outer surface's height at x, from the uncut profile (back to the lip).
    const outer = (x: number) => {
      let y = Number.NaN;
      for (let i = 0; i < LANDMARK.lip; i += 1) {
        const x0 = raw[2 * i];
        const x1 = raw[2 * i + 2];
        if ((x0 - x) * (x1 - x) <= 0 && x0 !== x1) y = raw[2 * i + 1] + ((x - x0) / (x1 - x0)) * (raw[2 * i + 3] - raw[2 * i + 1]);
      }
      return y;
    };
    const top = outer(xt);
    // Every point of the cut on or behind the vertical and on or under the outer surface; the crest, the throat and the face kept.
    for (let i = LANDMARK.crest; i < LANDMARK.throat; i += 1) {
      expect(round[2 * i]).toBeLessThanOrEqual(xt + 1e-6);
      expect(round[2 * i + 1]).toBeLessThanOrEqual(outer(round[2 * i]) + 1e-5);
    }
    for (let i = 0; i <= LANDMARK.crest; i += 1) expect([round[2 * i], round[2 * i + 1]]).toEqual([raw[2 * i], raw[2 * i + 1]]);
    for (let i = LANDMARK.throat; i < PROFILE_POINTS; i += 1) expect([round[2 * i], round[2 * i + 1]]).toEqual([plain[2 * i], plain[2 * i + 1]]);
    // Less water than the plain cut (the polygon's signed area, closed along the bottom).
    const area = (p: Float32Array) => {
      let a = 0;
      for (let i = 0; i < PROFILE_POINTS; i += 1) {
        const j = (i + 1) % PROFILE_POINTS;
        a += p[2 * i] * p[2 * j + 1] - p[2 * j] * p[2 * i + 1];
      }
      return Math.abs(0.5 * a);
    };
    expect(area(round)).toBeLessThan(area(plain));
    // The corner is gone: no point at (xt, top); the vertical below top − r is drawn, its middle on it.
    const r = ROOT_ROUND * (top - yt);
    let onVertical = 0;
    for (let i = LANDMARK.crest; i < LANDMARK.throat; i += 1) {
      expect(Math.hypot(round[2 * i] - xt, round[2 * i + 1] - top)).toBeGreaterThan(0.2 * r);
      if (Math.abs(round[2 * i] - xt) < 1e-6 && round[2 * i + 1] <= top - r + 1e-6) onVertical += 1;
    }
    expect(onVertical).toBeGreaterThan(5);
    const middle = 0.5 * (top + yt);
    let crossed = false;
    for (let i = LANDMARK.crest; i < LANDMARK.throat; i += 1) {
      if (Math.abs(round[2 * i] - xt) < 1e-6 && Math.abs(round[2 * i + 2] - xt) < 1e-6 && (round[2 * i + 1] - middle) * (round[2 * i + 3] - middle) <= 0) crossed = true;
    }
    expect(crossed).toBe(true);
  });

  it('leaves a profile with no overhang as it is, and cuts from the first row\'s release', () => {
    const flat = new Float32Array(2 * PROFILE_POINTS);
    for (let i = 0; i < PROFILE_POINTS; i += 1) flat[2 * i] = i;
    const copy = flat.slice();
    expect(cutJet(flat)).toBe(false);
    expect(flat).toEqual(copy);
    expect(cutJet(flat, true)).toBe(false);
    expect(flat).toEqual(copy);
    expect(releaseStart(4.5)).toBeCloseTo(RELEASE_BIG[0] * Math.sqrt(4.5 / 9.81), 3);
  });
});
