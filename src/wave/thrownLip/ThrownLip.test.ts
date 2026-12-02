import { Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { LANDMARK, PROFILE_POINTS, type ProfileLibrary } from '../barrel/ProfileLibrary';
import { LIP_CONTACT, type LipContactParcel } from '../../physics/DetachedSurfer';
import { ThrownLip, THROWN_SHEET_STRIDE } from './ThrownLip';
import { cutJet, releaseStart } from './rootCut';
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

  it('leaves a profile with no overhang as it is, and cuts from the first row\'s release', () => {
    const flat = new Float32Array(2 * PROFILE_POINTS);
    for (let i = 0; i < PROFILE_POINTS; i += 1) flat[2 * i] = i;
    const copy = flat.slice();
    expect(cutJet(flat)).toBe(false);
    expect(flat).toEqual(copy);
    expect(releaseStart(4.5)).toBeCloseTo(RELEASE_BIG[0] * Math.sqrt(4.5 / 9.81), 3);
  });
});
