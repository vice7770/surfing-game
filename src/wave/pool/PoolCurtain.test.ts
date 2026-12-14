import { describe, expect, it } from 'vitest';
import { Vector3 } from 'three';
import { LIP_CONTACT, LIP_QUERY_MARGIN } from '../../physics/DetachedSurfer';
import { GRAVITY } from '../dispersion';
import { curlFeed, curlFlight, curlFlux, curlImpactY, curlReach, curlSpeed, curlStop, curlVolume, POOL_CURL_ROWS, PoolCurtain, type PoolSection } from './PoolCurtain';

const rows = POOL_CURL_ROWS;
const section = (x: number, age = 1, height = 1.8, id = 1): PoolSection =>
  ({ id, x, y: height - 0.4, z: 5 + 0.18 * x, height, speed: 5, age });

function mesh(sheet: PoolCurtain, maxPoints = 8192, maxTriangles = 16384) {
  const points = new Float32Array(4 * maxPoints);
  const triangles = new Uint32Array(3 * maxTriangles);
  const size = sheet.writeSheet(points, triangles);
  return {
    vertices: points.subarray(0, 4 * size.points),
    indices: triangles.subarray(0, 3 * size.triangles),
  };
}

describe('analytic pool curtain', () => {
  it.each([1.5, 1.8])('extends under gravity from the moving crest to the trough at %s m', (height) => {
    const sheet = new PoolCurtain();
    const flight = curlFlight(height);
    const reach = curlReach(height);
    expect(reach).toBeCloseTo(3 * Math.sqrt(height), 8);
    const ys: number[] = [];
    for (const f of [0.25, 0.5, 0.75, 1]) {
      const age = f * flight;
      const root = section(0, age, height);
      root.z += age * root.speed;
      sheet.update(age, [root, { ...root, x: 0.24 }]);
      const { vertices, indices } = mesh(sheet);
      expect(vertices).toHaveLength(2 * rows * 4);
      expect(indices).toHaveLength((rows - 1) * 6);
      expect([...indices.slice(0, 6)]).toEqual([0, rows, 1, rows, rows + 1, 1]);
      expect(vertices[2] - root.z).toBeCloseTo(f * 0.9 * reach, 5);
      expect(vertices[(rows - 1) * 4 + 1]).toBeCloseTo(root.y, 5);
      expect(vertices[(rows - 1) * 4 + 2]).toBeCloseTo(root.z, 5);
      ys.push(vertices[1]);
    }
    expect((ys[0] - 2 * ys[1] + ys[2]) / (flight / 4) ** 2).toBeCloseTo(-GRAVITY, 4);
    expect(ys[3]).toBeCloseTo(-0.4, 5);
    expect(curlReach(0)).toBe(0);
    expect(curlFlight(0)).toBe(0);
  });

  it.each([1.5, 1.8])('accounts for the water in flight per metre of crest at %s m', (height) => {
    const sheet = new PoolCurtain();
    const flight = curlFlight(height);
    for (const age of [0.2, flight, 1, 1.6]) {
      sheet.update(age, [section(0, age, height), section(0.24, age, height)]);
      const { vertices: p } = mesh(sheet);
      let volume = 0;
      for (let j = 0; j < rows - 1; j++) {
        const i = j * 4;
        const ds = Math.hypot(p[i + 1] - p[i + 5], p[i + 2] - p[i + 6]);
        volume += ds * (p[i + 3] + p[i + 7]) / 2;
      }
      expect(volume).toBeCloseTo(curlVolume(height, age), 6);
      // Independently integrate what entered the sheet and has yet to land.
      const start = Math.max(0, age - flight);
      const dt = (Math.min(age, curlStop(height)) - start) / 1000;
      let supplied = 0;
      for (let k = 0; k < 1000; k++) {
        const release = start + (k + 0.5) * dt;
        supplied += curlFlux(height) * curlFeed(curlStop(height) - release) * dt;
      }
      expect(volume).toBeCloseTo(supplied, 6);
    }
    expect(curlVolume(height, 0)).toBe(0);
    expect(curlVolume(height, 2.6)).toBe(0);
    expect(curlImpactY(height)).toBeLessThan(0);
    const launch = curlImpactY(height) + GRAVITY * flight;
    expect(curlImpactY(height) ** 2 - launch ** 2).toBeCloseTo(2 * GRAVITY * height, 8);
  });

  it.each([1.5, 1.8])('closes the %s m pocket into the face without a second mouth', (h) => {
    const sheet = new PoolCurtain();
    const stop = curlStop(h);
    const flight = curlFlight(h);
    const front = 1.5;
    const drop = (d: number) => {
      const u = Math.min(1, d / front);
      return h * u * u * (3 - 2 * u);
    };
    let previous = Infinity;
    for (const phase of [0, 0.25, 0.5, 0.75, 0.9, 0.99]) {
      const age = stop + flight * phase;
      const root = { ...section(0, age, h), front };
      sheet.update(age, [root, { ...root, x: 0.24 }]);
      const { vertices: p } = mesh(sheet);
      expect(p[1]).toBeCloseTo(-0.4, 5);
      expect(p[4 * (rows - 1) + 1]).toBeCloseTo(root.y, 5);
      expect(p[4 * (rows - 1) + 2]).toBeCloseTo(root.z, 5);
      let gap = 0;
      for (let j = 0; j < rows; j++) {
        const clearance = p[4 * j + 1] - root.y + drop(p[4 * j + 2] - root.z);
        expect(clearance).toBeGreaterThan(-1e-5);
        gap = Math.max(gap, clearance);
      }
      expect(gap).toBeLessThan(previous);
      previous = gap;
      expect(sheet.covers(0.1, 0, root.z + front)).toBe(phase <= 0.5);
    }
    expect(previous).toBeLessThan(0.001);
    const end = Math.max(stop, curlStop(h, 0.24)) + flight + 0.001;
    sheet.update(end, [section(0, end, h), section(0.24, end, h)]);
    expect(mesh(sheet).vertices.length).toBe(0);
    expect(curlVolume(h, end)).toBe(0);
  });

  it('lands on the actual smooth face even where the jet tapers to a short throw', () => {
    const sheet = new PoolCurtain();
    for (const height of [0.01, 0.1, 0.5, 1.5]) {
      for (const front of [1.5, 4, 6.5]) {
        const lane = 0.37;
        const faceHeight = 1.5;
        const root = { ...section(0, 1, height), lane, faceHeight, front, nominalHeight: 1.5 };
        sheet.update(1, [root, { ...root, x: 0.24, lane: lane + 0.24 }]);
        const { vertices: p } = mesh(sheet);
        const reach = p[2] - root.z;
        const maxReach = curlReach(height, lane, faceHeight, front);
        expect(reach).toBeLessThanOrEqual(maxReach + 1e-6);
        if (maxReach < front) expect(reach).toBeCloseTo(maxReach, 5);
        expect(curlImpactY(height, lane, faceHeight, front)).toBeLessThan(0);
        const drop = (d: number) => {
          const s = Math.min(1, d / front);
          return faceHeight * s * s * (3 - 2 * s);
        };
        expect(p[1]).toBeCloseTo(root.y - drop(reach), 5);
        for (let j = 1; j < rows - 1; j++) {
          expect(p[j * 4 + 1]).toBeGreaterThan(root.y - drop(p[j * 4 + 2] - root.z));
        }
      }
    }
    expect(curlSpeed(0.37)).toBeGreaterThan(curlSpeed(0));
    expect(curlSpeed(0.37) / curlSpeed(0)).toBeLessThan(1.012);
  });

  it.each([1.5, 1.8])('rounds the %s m rim without folding back through the contact surface', (height) => {
    const sheet = new PoolCurtain();
    const flight = curlFlight(height);
    for (let f = 1; f < 120; f++) {
      const t = f / 60;
      sheet.update(t, [section(0, t, height), section(0.24, t, height)]);
      const { vertices: p } = mesh(sheet);
      if (t >= curlStop(height) + flight) continue;
      for (let i = 0; i < 4 * (rows - 1); i += 4) {
        expect(p[i + 2]).toBeGreaterThan(p[i + 6]);
        expect(p[i + 3]).toBeGreaterThan(0);
        expect(p[i + 3]).toBeLessThan(0.25 * height);
      }
    }
    sheet.update(flight, [section(0, flight, height)]);
    const { vertices: p } = mesh(sheet);
    // The lip is steeper at impact than a sheet with one release speed.
    const tipSlope = (p[5] - p[1]) / (p[2] - p[6]);
    expect(tipSlope).toBeGreaterThan(-curlImpactY(height) / curlSpeed());
  });

  it('checks both halves of each sloping quad against the exact rendered vertices', () => {
    const sheet = new PoolCurtain();
    sheet.update(1, [section(0, 0.65), section(0.24, 0.8)]);
    const { vertices: p, indices } = mesh(sheet);
    for (let k = 0; k < indices.length; k += 3) {
      const a = 4 * indices[k], b = 4 * indices[k + 1], c = 4 * indices[k + 2];
      const centroid = (j: number) => (p[a + j] + p[b + j] + p[c + j]) / 3;
      const bottom = centroid(1) - 0.5 * centroid(3);
      expect(sheet.covers(centroid(0), bottom - 0.001, centroid(2))).toBe(true);
      expect(sheet.covers(centroid(0), bottom + 0.001, centroid(2))).toBe(false);
    }
    expect(sheet.covers(-0.005, -1, 6)).toBe(false);
    expect(sheet.covers(0.1, -1, 5)).toBe(false);
    expect(sheet.covers(0.1, -1, 9)).toBe(false);
  });

  it('leaves dry gaps and separates overlapping wave trains through their growth and collapse', () => {
    const sheet = new PoolCurtain();
    const next = (x: number) => ({ ...section(x), id: 2, z: 35 });
    sheet.update(2, [section(0), next(0), section(0.24), next(0.24), section(0.72), section(0.96, 0)]);
    expect(mesh(sheet).indices.length).toBe(2 * (rows - 1) * 6);
    expect(sheet.covers(0.12, 0, 6)).toBe(true);
    expect(sheet.covers(0.12, 0, 36)).toBe(true);
    expect(sheet.covers(0.12, 0, 20)).toBe(false);
    expect(sheet.covers(0.48, 0, 6)).toBe(false);
    sheet.update(2.4, [section(0, 2.4, 0.3), section(0.24, 2.4, 0.3)]);
    expect(mesh(sheet).vertices.length).toBe(0);
    sheet.update(2.6, [section(0, 2.6), section(0.24, 2.6)]);
    expect(mesh(sheet).vertices.length).toBe(0);
    expect(sheet.covers(0.12, -1, 5.5)).toBe(false);
  });

  it('sweeps the falling water in world space and returns the precise change of momentum once', () => {
    const impulse = new Vector3();
    const sheet = new PoolCurtain((_x, _z, jx, jy, jz) => impulse.add(new Vector3(jx, jy, jz)));
    const dt = 1 / 60;
    const sections = [section(0), section(0.24)];
    sheet.update(1 - dt, sections);
    sheet.update(1, sections);
    const { vertices: p } = mesh(sheet);
    const center = new Vector3().fromArray(p, 0);
    let touches = 0, mass = 0, firstId: number | undefined;
    sheet.forEachContactNear(center, LIP_QUERY_MARGIN + 0.15, parcel => {
      firstId ??= parcel.id;
      if (parcel.id !== firstId) return;
      expect(parcel.position.distanceTo(center)).toBeLessThan(1e-6);
      expect(parcel.velocity.z).toBeCloseTo(5 + (p[2] - sections[0].z) / curlFlight(1.8), 5);
      expect(parcel.velocity.y).toBeLessThan(0);
      expect(parcel.previousPosition.z).toBeCloseTo(parcel.position.z - parcel.velocity.z * dt, 5);
      expect(parcel.previousPosition.y).toBeCloseTo(parcel.position.y - parcel.velocity.y * dt - 0.5 * GRAVITY * dt ** 2, 5);
      mass = LIP_CONTACT.density * parcel.volume;
      expect(parcel.struckMass).toBeGreaterThan(0);
      expect(parcel.struckMass).toBeLessThanOrEqual(mass);
      parcel.velocity.add(new Vector3(1, -2, 3));
      touches++;
    });
    expect(touches).toBe(1);
    expect(impulse.distanceTo(new Vector3(mass, -2 * mass, 3 * mass))).toBeLessThan(1e-8);
    sheet.forEachContactNear(center, 0.7, parcel => {
      if (parcel.id === firstId) expect(parcel.velocity.x).toBe(1);
    });
    sheet.forEachContactNear(new Vector3(10, 0, 0), 0.7, () => { throw new Error('Distant lip'); });
    sheet.update(1 + dt, sections);
    sheet.forEachContactNear(center, 0.7, parcel => expect(parcel.velocity.x).toBe(0));
  });

  it('tracks the release interval across row movement and station reindexing', () => {
    const sheet = new PoolCurtain();
    const dt = curlFlight(1.8) / (rows - 1);
    const idAt = (age: number, row: number, extra: boolean) => {
      const strip = [section(0, age), section(0.24, age)];
      if (extra) strip.unshift(section(-0.24, age));
      sheet.update(age, strip);
      const { vertices: p } = mesh(sheet);
      const start = 4 * (row + (extra ? rows : 0));
      const center = new Vector3().fromArray(p, start)
        .add(new Vector3().fromArray(p, start + rows * 4))
        .add(new Vector3().fromArray(p, start + 4)).divideScalar(3);
      let id = NaN;
      sheet.forEachContactNear(center, 0.1, parcel => {
        if (parcel.position.distanceTo(center) < 1e-5) id = parcel.id;
      });
      expect(Number.isFinite(id)).toBe(true);
      return id;
    };
    const id = idAt(0.9, 8, false);
    expect(idAt(0.9 + dt, 7, true)).toEqual(id);
    expect(idAt(0.9 + dt, 8, true)).not.toEqual(id);
  });

  it('never sends incomplete quads or indices beyond the available vertices', () => {
    const sheet = new PoolCurtain();
    sheet.update(1, Array.from({ length: 400 }, (_, i) => section(i * 0.24)));
    for (const { vertices, indices } of [mesh(sheet), mesh(sheet, 3 * rows - 1), mesh(sheet, 4 * rows, 5)]) {
      expect(vertices.length % (4 * rows)).toBe(0);
      expect(indices.length % 6).toBe(0);
      expect(Math.max(...indices)).toBeLessThan(vertices.length / 4);
    }
  });
});
