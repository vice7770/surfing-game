import { describe, expect, it, vi } from 'vitest';
import { sampleSurfaceNormal } from '../scene/WaterSurface';
import { CanyonPocket } from '../wave/CanyonPocket';
import { POCKET_HEAD, POCKET_LANE_STRIDE } from '../wave/pocketMap';
import { waveNumber } from '../wave/dispersion';
import { ShallowWaterSolver, uniformEdges } from '../wave/ShallowWaterSolver';
import { SurfZoneSimulation, type SurfZoneConfig } from '../wave/SurfZoneSimulation';
import { reefCrestZ } from '../wave/Bathymetry';
import { FRONT_FIELD, FRONT_STRIDE } from '../wave/barrel/frontRecords';
import { ProfileLibrary } from '../wave/barrel/ProfileLibrary';
import { createContactHit, SweptContact } from '../wave/barrel/sweptContact';
import { tubeCase } from '../wave/barrel/toyCase';
import { LENS_DRAFT, SEAWATER_DENSITY, PhysicalSurfWater, catmullRomWeights, lensFill, lensFlowShare, lensVoidFraction } from './PhysicalSurfWater';
import { REFERENCE_BOARD, REFERENCE_RIDER } from './boardReference';
import { buildBoardShape } from './boardShape';
import { createWaterSample } from './SurfWater';
import { ROLLER_DEFAULTS, ROLLER_FIELD, ROLLER_STRIDE, SpillingRoller, createLensPoint, crestThickness } from '../wave/SpillingRoller';

const config: SurfZoneConfig = {
  spot: 'point', seed: 3, significantHeight: 1.4, peakPeriod: 10, directionDegrees: 20, spreading: 24, tide: 0,
  componentCount: 8, alongShore: 40, dx: 1, fineSpacing: 1, coarseSpacing: 4, spinUpPeriods: 1,
};

/** A flat 3 m channel with a steady 1 m/s current and nothing breaking. */
function channel(depth = 3, current = 1) {
  const solver = new ShallowWaterSolver({ nx: 20, xMin: -10, dx: 1, zEdges: uniformEdges(-10, 10, 20), xBoundary: 'open' }, () => depth);
  for (let i = 0; i < solver.h.length; i += 1) solver.qx[i] = solver.h[i] * current;
  const breaking = new Float64Array(solver.h.length);
  return { solver, breaking, water: new PhysicalSurfWater(solver, { peakPeriod: 10, breaking }) };
}

describe('Catmull-Rom weights', () => {
  it('interpolate the nodes, sum to one and reproduce a straight line', () => {
    catmullRomWeights(0).forEach((weight, i) => expect(weight).toBeCloseTo([0, 1, 0, 0][i], 12));
    for (const t of [0.13, 0.5, 0.87]) {
      const w = catmullRomWeights(t);
      expect(w.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 12);
      expect(w[0] * -1 + w[1] * 0 + w[2] * 1 + w[3] * 2).toBeCloseTo(t, 12);
    }
  });
});

describe('scoped surface-node cache', () => {
  it('reuses exact node heights without changing interpolation or clamped edge samples', () => {
    const { solver } = channel();
    for (let i = 0; i < solver.h.length; i += 1) solver.h[i] = 3 + 0.17 * Math.sin(i * 0.37);
    const water = new PhysicalSurfWater(solver, { peakPeriod: 10, nodeSpacing: 2 });
    const points = [[-9.9, -9.7], [-9.8, -9.6], [0.2, 0.3], [0.4, 0.5], [0.2, 0.3], [9.8, 9.9]];
    const reads = vi.spyOn(solver, 'sampleCentered');
    const sample = () => points.map(([x, z]) => water.plainSurfaceAt(x, z));
    const expected = sample();
    const eagerReads = reads.mock.calls.length;
    reads.mockClear();
    expect(water.withSurfaceNodeCache(sample)).toEqual(expected);
    expect(reads.mock.calls.length).toBeLessThan(eagerReads / 2);
  });

  it('invalidates mutable water explicitly, changed windows automatically, and every scope even after an error', () => {
    const { solver, water } = channel();
    for (let i = 0; i < solver.h.length; i += 1) solver.h[i] = 3 + 0.01 * i;
    const fresh = () => new PhysicalSurfWater(solver, { peakPeriod: 10 }).plainSurfaceAt(0.2, 0.3);
    water.withSurfaceNodeCache(() => {
      expect(water.plainSurfaceAt(0.2, 0.3)).toBe(fresh());
      solver.h.fill(4);
      water.invalidateSurfaceNodeCache();
      expect(water.plainSurfaceAt(0.2, 0.3)).toBe(fresh());
      solver.bed.fill(-2.7);
      water.invalidateSurfaceNodeCache();
      expect(water.plainSurfaceAt(0.2, 0.3)).toBe(fresh());
      for (let i = 0; i < solver.h.length; i += 1) solver.h[i] = 4 + 0.01 * i;
      water.invalidateSurfaceNodeCache();
      water.plainSurfaceAt(0.2, 0.3);
      solver.shiftAlongShore(1);
      expect(water.plainSurfaceAt(0.2, 0.3)).toBe(fresh());
    });
    solver.h.fill(5);
    expect(water.plainSurfaceAt(0.2, 0.3)).toBe(fresh());
    expect(water.withSurfaceNodeCache(() => water.plainSurfaceAt(0.2, 0.3))).toBe(fresh());
    expect(() => water.withSurfaceNodeCache(() => {
      water.plainSurfaceAt(0.2, 0.3);
      throw new Error('failed contact build');
    })).toThrow('failed contact build');
    solver.h.fill(6);
    expect(water.plainSurfaceAt(0.2, 0.3)).toBe(fresh());
  });

  it('builds identical contact geometry and query layers while eliminating repeated node sampling', () => {
    const { solver } = channel();
    for (let i = 0; i < solver.h.length; i += 1) solver.h[i] = 3 + 0.13 * Math.sin(i * 0.17);
    const library = new ProfileLibrary([tubeCase(0.3)]);
    const records = new Float32Array(17 * FRONT_STRIDE);
    for (let k = 0; k < 17; k += 1) {
      const o = k * FRONT_STRIDE;
      records[o + FRONT_FIELD.x] = k - 8;
      records[o + FRONT_FIELD.z] = 0.2 * Math.sin(k * 0.2);
      records[o + FRONT_FIELD.front] = 1;
      records[o + FRONT_FIELD.sigma] = k;
      records[o + FRONT_FIELD.tau] = 0.05 + 0.01 * Math.sin(k);
      records[o + FRONT_FIELD.footHeight] = 0.9;
      records[o + FRONT_FIELD.footDepth] = 3;
      records[o + FRONT_FIELD.pace] = Number.NaN;
    }
    const water = new PhysicalSurfWater(solver, { peakPeriod: 10, nodeSpacing: 2 });
    const plain = new SweptContact(library, 0.05), cached = new SweptContact(library, 0.05);
    const read = (x: number, z: number) => water.plainSurfaceAt(x, z);
    const reads = vi.spyOn(solver, 'sampleCentered');
    plain.update(records, 17, solver.restLevel, read);
    const eagerReads = reads.mock.calls.length;
    reads.mockClear();
    water.withSurfaceNodeCache(() => cached.update(records, 17, solver.restLevel, read));
    expect(reads.mock.calls.length).toBeLessThan(eagerReads / 20);
    const a = plain.last!, b = cached.last!;
    expect(b.sliceCount).toBe(a.sliceCount);
    expect(b.vertexCount).toBe(a.vertexCount);
    expect(b.indexCount).toBe(a.indexCount);
    for (const field of ['positions', 'normals', 'mask', 'lift'] as const) {
      const count = a.vertexCount * (field === 'positions' || field === 'normals' ? 3 : 1);
      expect(b[field].subarray(0, count)).toEqual(a[field].subarray(0, count));
    }
    for (const field of ['sliceJoined', 'sliceWeight', 'sliceLife', 'sliceRestHold', 'sliceRestEnd'] as const) {
      expect(b[field].subarray(0, a.sliceCount)).toEqual(a[field].subarray(0, a.sliceCount));
    }
    for (const x of [-8, -6.3, 0, 5.7, 8]) for (const z of [-3.5, 0, 2.2, 2.7, 4, 7.5]) {
      expect(cached.floorAt(x, z)).toBe(plain.floorAt(x, z));
      for (const y of [-0.5, 0.5, 1, 1.7, 3]) {
        const left = createContactHit(), right = createContactHit();
        expect(cached.query(x, y, z, right)).toBe(plain.query(x, y, z, left));
        expect(right).toEqual(left);
      }
    }
  });
});

describe('owned plain surface generations', () => {
  it('owns height, bed and shifted coordinates before deferred reads and invalidates cached nodes on capture', () => {
    const solver = new ShallowWaterSolver({
      nx: 7, xMin: 1_000_000.125, dx: 0.7,
      zEdges: new Float64Array([-7, -6.8, -5.4, -2, 0.1, 4, 11]),
    }, () => 3, { waterLevel: 0.375 });
    for (let i = 0; i < solver.h.length; i += 1) {
      solver.h[i] = [0, 0.01, 0.01000000001, 0.1, 2.345678901][i % 5];
      solver.bed[i] = -3.125 + 0.031 * Math.sin(i * 0.49);
    }
    const water = new PhysicalSurfWater(solver, { peakPeriod: 18, nodeSpacing: 0.9 });
    const reads = vi.spyOn(solver, 'sampleCentered');
    const owned = water.createOwnedPlainSurface();
    owned.capture();
    expect(Object.isFrozen(owned)).toBe(true);
    expect(Object.keys(owned).sort()).toEqual(['capture', 'heightAt']);
    const x = solver.xCenters[0] + 2.01, z = -3.125;
    const previous = water.plainSurfaceAt(x, z);
    reads.mockClear();

    // The captured provider has not sampled a node when the live fields/window change.
    solver.h.fill(13.125); solver.bed.fill(-8.375);
    for (let i = 0; i < solver.xCenters.length; i += 1) solver.xCenters[i] += 1.4;
    expect(Object.is(owned.heightAt(x, z), previous)).toBe(true);
    const firstReads = reads.mock.calls.length;
    expect(firstReads).toBeGreaterThan(0);
    expect(reads.mock.contexts.every((receiver) => receiver !== solver)).toBe(true);
    expect(Object.is(owned.heightAt(x, z), previous)).toBe(true);
    owned.heightAt(x + 0.001, z + 0.001); // Different cubic weights, same node stencil.
    expect(reads.mock.calls.length).toBe(firstReads);

    const current = water.plainSurfaceAt(x, z);
    expect(Object.is(current, previous)).toBe(false);
    owned.capture(); reads.mockClear();
    expect(Object.is(owned.heightAt(x, z), current)).toBe(true);
    expect(reads.mock.calls.length).toBeGreaterThan(0);
    const freshReads = reads.mock.calls.length;
    expect(Object.is(owned.heightAt(x, z), current)).toBe(true);
    expect(reads.mock.calls.length).toBe(freshReads);
  });
});

describe('PhysicalSurfWater', () => {
  it('tallies its own pushes on the water for the network, but not remote ones (spec N1)', () => {
    const { water } = channel();
    water.addReaction(2, 0, 0, 0, 0);
    water.addReaction(4, 0, 6, 0, 0);
    water.addReaction(-2, 0, 0, 5, 2);
    water.applyRemoteReaction(3, 0, 100, 100);
    const out = new Float64Array(4);
    water.drainReaction(out);
    // Weighted by the horizontal impulse: 6 at x = 4 and 2 at x = −2.
    expect(out[0]).toBeCloseTo((6 * 4 + 2 * -2) / 8, 9);
    expect(out[1]).toBeCloseTo(0, 9);
    expect(out[2]).toBeCloseTo(6, 9);
    expect(out[3]).toBeCloseTo(2, 9);
    water.drainReaction(out);
    expect([...out]).toEqual([0, 0, 0, 0]);
  });

  it('pushes the water with a remote board\'s reaction, conserving momentum', () => {
    const { solver, water } = channel();
    const momentum = () => {
      let sum = 0;
      for (let i = 0; i < solver.qx.length; i += 1) sum += solver.qx[i] * solver.dx * solver.dz[Math.floor(i / solver.nx)];
      return sum * SEAWATER_DENSITY;
    };
    const before = momentum();
    water.applyRemoteReaction(3, 0, 50, 0);
    expect(momentum() - before).toBeCloseTo(-50, 6);
  });

  it('agrees with the rendered surface and its shading normal at every render node', () => {
    const simulation = new SurfZoneSimulation(config);
    for (let step = 0; step < 120; step += 1) simulation.step(1 / 60);
    const water = PhysicalSurfWater.forSimulation(simulation);
    const grid = simulation.renderGrid(1);
    const render = new Float32Array(grid.nx * grid.nz * 2);
    simulation.writeUniformSurface(render, grid);
    const out = createWaterSample();
    let checked = 0;
    for (let r = 2; r < grid.nz - 2; r += 7) {
      for (let c = 2; c < grid.nx - 2; c += 5) {
        const x = grid.xMin + c * grid.spacing;
        const z = grid.zMin + r * grid.spacing;
        water.sampleAt(x, 0, z, out);
        expect(out.surfaceY).toBeCloseTo(render[(r * grid.nx + c) * 2], 5);
        const normal = sampleSurfaceNormal(render, grid, x, z);
        expect(out.normalX).toBeCloseTo(normal.x, 4);
        expect(out.normalZ).toBeCloseTo(normal.z, 4);
        checked += 1;
      }
    }
    expect(checked).toBeGreaterThan(200);
  });

  it('keeps the surface slope continuous across node lines, so contact forces do not jump', () => {
    const simulation = new SurfZoneSimulation(config);
    for (let step = 0; step < 120; step += 1) simulation.step(1 / 60);
    const water = PhysicalSurfWater.forSimulation(simulation);
    const out = createWaterSample();
    for (const [x, z] of [[3, -70.4], [-6, -100.2], [11, -40.7]]) {
      const left = water.sampleAt(x - 1e-7, 0, z, out).slopeX;
      const right = water.sampleAt(x + 1e-7, 0, z, out).slopeX;
      expect(Math.abs(right - left)).toBeLessThan(1e-5);
    }
  });

  // Plan §1.10: u(z)/ū = kh cosh k(z + h) / sinh kh, whose depth average is 1.
  it('reshapes the depth-averaged current with the linear profile, keeping its mean', () => {
    const { water, solver } = channel();
    const out = createWaterSample();
    const bed = solver.bed[0];
    let sum = 0;
    const layers = 400;
    for (let k = 0; k < layers; k += 1) sum += water.sampleAt(0.2, bed + ((k + 0.5) / layers) * 3, 0.3, out).flowX;
    expect(sum / layers).toBeCloseTo(1, 4);
    const kh = waveNumber((2 * Math.PI) / 10, 3) * 3;
    water.sampleAt(0.2, 5, 0.3, out);
    expect(out.regime).toBe('profile');
    expect(out.flowX).toBeCloseTo(kh / Math.tanh(kh), 9);
    expect(water.sampleAt(0.2, bed - 2, 0.3, out).flowX).toBeCloseTo(kh / Math.sinh(kh), 9);
    expect(out.flowY).toBe(0);
    expect(out.wet).toBe(true);
    expect(out.stillDepth).toBeCloseTo(3, 12);
    expect(out.bedY).toBeCloseTo(bed, 12);
  });

  it('keeps the depth-averaged current in bores and very shallow water, and none on dry land', () => {
    const { water, breaking, solver } = channel();
    const out = createWaterSample();
    breaking.fill(0.5);
    water.sampleAt(0.2, 0, 0.3, out);
    expect(out.regime).toBe('bore');
    expect(out.flowX).toBeCloseTo(1, 12);
    const shallow = channel(0.004 * 9.81 * 100 / (2 * Math.PI) ** 2 * 0.5).water;
    expect(shallow.sampleAt(0.2, 0, 0.3, out).regime).toBe('shallow');
    solver.h.fill(0.001);
    water.sampleAt(0.2, 0, 0.3, out);
    expect(out.wet).toBe(false);
    expect(out.regime).toBe('dry');
    expect([out.flowX, out.flowY, out.flowZ]).toEqual([0, 0, 0]);
    expect(Number.isFinite(out.surfaceY)).toBe(true);
    expect(out.bedY).toBeCloseTo(solver.bed[0], 12);
  });

  // The riding-the-wave spec (Task 4): Svendsen's surface roller rides a bore's front at about the bore's speed,
  // so broken water carries a board; below the roller the flow stays the depth-averaged current.
  it('carries the surface of a bore at about its speed, and nothing below the roller', () => {
    const { water, breaking, solver } = channel();
    // A 0.6 m bore over 3 m of still water, moving 1 m/s toward the beach (+z) depth-averaged, breaking fully.
    for (let i = 0; i < solver.h.length; i += 1) {
      solver.h[i] = 3.6;
      solver.qx[i] = 0;
      solver.qz[i] = 3.6;
    }
    breaking.fill(1);
    const out = createWaterSample();
    const surface = water.sampleAt(0.2, 5, 0.3, out).surfaceY;
    water.sampleAt(0.2, surface, 0.3, out);
    expect(out.regime).toBe('bore');
    expect(out.flowZ).toBeCloseTo(Math.sqrt(9.81 * 3.6), 1);
    expect(out.flowX).toBeCloseTo(0, 9);
    expect(water.sampleAt(0.2, surface - 1, 0.3, out).flowZ).toBeCloseTo(1, 9);
    breaking.fill(0.5);
    expect(water.sampleAt(0.2, surface, 0.3, out).flowZ).toBeCloseTo(0.5 * Math.sqrt(9.81 * 3.6), 1);
  });

  // Final review: the roller rides the bore's front toward the shore. A current running seaward (a rip, backwash)
  // or along the shore under breaking water carries no roller: boosted, it threw a board out to sea at about √(g d).
  it('carries only a shoreward current with the roller', () => {
    const { water, breaking, solver } = channel();
    breaking.fill(1);
    const out = createWaterSample();
    for (const [qx, qz] of [[0, -3.6], [3.6, 0], [3.6, 0.9]]) {
      for (let i = 0; i < solver.h.length; i += 1) {
        solver.h[i] = 3.6;
        solver.qx[i] = qx;
        solver.qz[i] = qz;
      }
      const surface = water.sampleAt(0.2, 5, 0.3, out).surfaceY;
      water.sampleAt(0.2, surface, 0.3, out);
      expect(Math.hypot(out.flowX, out.flowZ)).toBeLessThan(1.1);
    }
  });

  it('pushes nothing where nothing breaks, however high the water stands', () => {
    const { water, solver } = channel();
    for (let i = 0; i < solver.h.length; i += 1) {
      solver.h[i] = 3.6;
      solver.qx[i] = 3.6;
    }
    const out = createWaterSample();
    const surface = water.sampleAt(0.2, 5, 0.3, out).surfaceY;
    water.sampleAt(0.2, surface, 0.3, out);
    expect(out.regime).not.toBe('bore');
    expect(out.flowX).toBeLessThan(2);
  });

  it('reconstructs rising water from the flow converging on a point', () => {
    const { water, solver } = channel();
    // qx falls along +x at 0.2 m²/s per metre, so water piles up at 0.2 m/s.
    for (let iz = 0; iz < solver.nz; iz += 1) {
      for (let ix = 0; ix < solver.nx; ix += 1) solver.qx[iz * solver.nx + ix] = 3 - 0.2 * solver.xCenters[ix];
    }
    const out = createWaterSample();
    const surface = water.sampleAt(0.1, 5, 0.3, out).flowY;
    expect(surface).toBeCloseTo(0.2, 6);
    expect(water.sampleAt(0.1, solver.bed[0], 0.3, out).flowY).toBeCloseTo(0, 9);
  });

  // 3.9g (`flowW: 'kinematic'`, knowledge base 94b19159): the upward flow from both kinematic conditions, ∂η/∂t + u·∇η at
  // the surface and u·∇bed at the bed; without it ∂η/∂t alone, as before.
  describe('the kinematic upward flow (`flowW: \'kinematic\'`)', () => {
    /** A 3 m channel whose bed and depth vary along x, the current `u` uniform, in both the default and the kinematic water. */
    function sloped(depthAt: (x: number) => number, u: number) {
      const solver = new ShallowWaterSolver({ nx: 20, xMin: -10, dx: 1, zEdges: uniformEdges(-10, 10, 20), xBoundary: 'open' }, () => 3);
      for (let iz = 0; iz < solver.nz; iz += 1) {
        for (let ix = 0; ix < solver.nx; ix += 1) {
          const i = iz * solver.nx + ix;
          solver.h[i] = depthAt(solver.xCenters[ix]);
          solver.qx[i] = solver.h[i] * u;
        }
      }
      return {
        solver,
        today: new PhysicalSurfWater(solver, { peakPeriod: 10 }),
        kinematic: new PhysicalSurfWater(solver, { peakPeriod: 10, flowW: 'kinematic' }),
      };
    }
    const flowY = (water: PhysicalSurfWater, y: number) => water.sampleAt(0.1, y, 0.3, createWaterSample()).flowY;

    it('is zero in still water either way', () => {
      const { solver, today, kinematic } = sloped(() => 3, 0);
      for (const y of [-3, -1.5, 0, 2]) {
        expect(flowY(today, y)).toBe(0);
        expect(flowY(kinematic, y)).toBe(0);
      }
      expect(solver.bed[0]).toBe(-3);
    });

    it('carries a uniform current over a sloping surface on a flat bed without lifting it (today lifts it by −u·∇η)', () => {
      // Flat bed at −3, the surface rising 0.1 m per metre along +x, u = 1 m/s: ∂η/∂t = −∂(hu)/∂x = −0.1, u·∇η = +0.1.
      const { solver, today, kinematic } = sloped((x) => 3 + 0.1 * x, 1);
      for (let i = 0; i < solver.h.length; i += 1) solver.bed[i] = -3;
      const surface = today.sampleAt(0.1, 5, 0.3, createWaterSample()).surfaceY;
      expect(flowY(today, surface)).toBeCloseTo(-0.1, 9);
      for (const y of [-3, -2, surface - 0.5, surface, surface + 1]) expect(flowY(kinematic, y)).toBeCloseTo(0, 9);
    });

    it('follows a sloping bed: a uniform current up a 1 in 10 bed under a level surface rises 0.1 m/s at every height', () => {
      // The bed rising 0.1 m per metre along +x under a level surface at 0, u = 1 m/s: ∂η/∂t = −∂(hu)/∂x = +0.1 and
      // u·∇η = 0 at the surface; u·∇bed = +0.1 at the bed. Today 0 at the bed and +0.1 only at the surface.
      const { solver, today, kinematic } = sloped((x) => 3 - 0.1 * x, 1);
      for (let iz = 0; iz < solver.nz; iz += 1) {
        for (let ix = 0; ix < solver.nx; ix += 1) solver.bed[iz * solver.nx + ix] = -3 + 0.1 * solver.xCenters[ix];
      }
      const bottom = -3 + 0.1 * 0.1;
      expect(flowY(today, bottom)).toBeCloseTo(0, 9);
      expect(flowY(today, 0)).toBeCloseTo(0.1, 9);
      for (const y of [bottom, bottom + 1, bottom + 2, 0]) expect(flowY(kinematic, y)).toBeCloseTo(0.1, 9);
    });

    it('leaves today\'s water exactly as it was without the option', () => {
      const { solver, today } = sloped((x) => 3 + 0.05 * x + 0.02 * Math.sin(x), 1.3);
      const twin = new PhysicalSurfWater(solver, { peakPeriod: 10, flowW: undefined });
      for (const [x, y, z] of [[0.1, -1, 0.3], [-4.2, 0.1, 2.5], [6.7, -2.5, -3.1]]) {
        const a = today.sampleAt(x, y, z, createWaterSample());
        const b = twin.sampleAt(x, y, z, createWaterSample());
        expect(Object.is(a.flowY, b.flowY)).toBe(true);
        expect(a.flowY).not.toBe(0);
      }
    });
  });

  describe('the steep pocket material flow', () => {
    // A planar face travelling with a (1, 3) m/s current. The pocket moves at 3 m/s across shore
    // and doubles the across-shore slope, leaving the height along the current constant.
    function travellingFace(peakPeriod = 100, foam = false) {
      const { solver, roller } = rollerChannel();
      for (let i = 0; i < solver.h.length; i++) {
        solver.h[i] = 3 + 0.04 * solver.xCenters[i % solver.nx] - 0.2 * solver.zCenters[Math.floor(i / solver.nx)];
        solver.qx[i] = solver.h[i];
        solver.qz[i] = 3 * solver.h[i];
      }
      const pocket = new CanyonPocket({}, {}, [-10, 10]);
      const dt = 1 / 60;
      vi.spyOn(pocket, 'step', 'get').mockReturnValue(dt);
      for (const lanes of [pocket.lanes, pocket.before]) {
        lanes.set([-4, 5, -10, 10]);
        for (let i = 0; i < 5; i++) {
          lanes.set([lanes === pocket.lanes ? 0 : -3 * dt, 0.5, 2, 2], POCKET_HEAD + i * POCKET_LANE_STRIDE);
        }
      }
      const options = { peakPeriod, pocket, ...(foam ? { roller, foamLayer: 'steady' as const } : {}) };
      const original = new PhysicalSurfWater(solver, options);
      const corrected = new PhysicalSurfWater(solver, { ...options, flowW: 'pocket' });
      return { original, corrected, pocket, roller };
    }

    it('follows water moving down the compressed slope without changing height, slope or sample time', () => {
      const { original, corrected } = travellingFace();
      for (const t of [0, -1 / 60]) {
        original.setSampleTime(t);
        corrected.setSampleTime(t);
        for (const z of [-0.3, 0, 0.3]) {
          const fixed = original.sampleAt(0, 1, z, createWaterSample());
          const moving = corrected.sampleAt(0, 1, z, createWaterSample());
          if (z !== 0) {
            expect(fixed.slopeZ).toBeCloseTo(-0.4, 8);
            expect(fixed.flowY).toBeCloseTo(1.16, 6);
          }
          expect(moving.flowY).toBeCloseTo(0, 6);
          expect(moving).toEqual({ ...fixed, flowY: moving.flowY });
          expect(corrected.surfaceAt(0, z)).toBe(fixed.surfaceY);
        }
      }
    });

    it('uses the surface current and tapers the correction through the profile to zero at the bed', () => {
      const { original, corrected } = travellingFace(5);
      const top = corrected.sampleAt(0, 1, 0.3, createWaterSample());
      expect(top.regime).toBe('profile');
      const delta = top.slopeX * top.flowX + top.slopeZ * top.flowZ;
      const kh = waveNumber(2 * Math.PI / 5, top.waterDepth) * top.waterDepth;
      for (const fraction of [0, 0.5, 1]) {
        const y = top.bedY + fraction * top.waterDepth;
        const before = original.sampleAt(0, y, 0.3, createWaterSample());
        const after = corrected.sampleAt(0, y, 0.3, createWaterSample());
        expect(after.flowY - before.flowY).toBeCloseTo(delta * Math.sinh(kh * fraction) / Math.sinh(kh), 10);
      }
    });

    it('fades through thin foam without changing the underlying current profile', () => {
      const foam = travellingFace(5, true);
      for (let i = ROLLER_FIELD.thickness; i < foam.roller.table.length; i += ROLLER_STRIDE) {
        foam.roller.table[i] = 0.06;
      }
      // A roller also raises the surface. Compare on this same column with its own depth and slopes.
      const fixed = foam.original.sampleAt(0, -1.5, 0.3, createWaterSample());
      const moving = foam.corrected.sampleAt(0, -1.5, 0.3, createWaterSample());
      const thickness = fixed.lensThickness!;
      expect(thickness).toBeGreaterThan(0);
      expect(thickness).toBeLessThan(LENS_DRAFT);
      const k = waveNumber(2 * Math.PI / 5, fixed.waterDepth);
      const kh = k * fixed.waterDepth;
      const vertical = Math.sinh(k * (-1.5 - fixed.bedY)) / Math.sinh(kh);
      const clear = vertical * (kh / Math.tanh(kh)) * (fixed.slopeX + 3 * fixed.slopeZ);
      expect(moving.flowY - fixed.flowY).toBeCloseTo(clear * (1 - lensFill(thickness)), 10);
    });

    it('preserves ordinary water, the full roller and inactive pockets, including on a reused sample', () => {
      const { original, corrected, pocket } = travellingFace(100, true);
      const out = createWaterSample();
      expect(corrected.sampleAt(0, 1, 0.3, out).lensThickness).toBeGreaterThan(LENS_DRAFT);
      for (const [x, z] of [[0, 0.3], [9, 0.3], [0, 8]]) {
        expect(corrected.sampleAt(x, 1, z, out)).toEqual(original.sampleAt(x, 1, z, createWaterSample()));
      }
      pocket.reset();
      expect(corrected.sampleAt(0, 1, 3, out)).toEqual(original.sampleAt(0, 1, 3, createWaterSample()));
    });
  });

  // popup-moving-face (2026-10-29): the bodies integrate over the step that brought the water to its state, so a moving
  // face must be sampled where it was at each substep's time, not held at the step's end through it.
  it('moves its surface back through the step at its rise rate, to where the step found it, unless held (`surfaceMotion: \'old\'`)', () => {
    const depth = 2;
    const solver = new ShallowWaterSolver({ nx: 4, xMin: -2, dx: 1, zEdges: uniformEdges(-30, 30, 120), xBoundary: 'periodic' }, () => depth);
    // A hump 0.5 m high travelling shoreward at √(g d): its front face, 2.8 m ahead of its top, climbs ~0.5 m/s.
    const c = Math.sqrt(9.81 * depth);
    for (let iz = 0; iz < solver.nz; iz += 1) {
      const eta = 0.5 * Math.exp(-((solver.zCenters[iz] / 4) ** 2));
      for (let ix = 0; ix < solver.nx; ix += 1) {
        solver.h[iz * solver.nx + ix] = depth + eta;
        solver.qz[iz * solver.nx + ix] = c * eta;
      }
    }
    const water = new PhysicalSurfWater(solver, { peakPeriod: 10 });
    const held = new PhysicalSurfWater(solver, { peakPeriod: 10, surfaceMotion: 'old' });
    const out = createWaterSample();
    const dt = 1 / 60;
    for (const z of [2, 2.8, 4]) {
      const before = water.surfaceAt(0.3, z);
      solver.step(dt);
      const after = water.surfaceAt(0.3, z);
      expect(after - before, `z ${z}`).toBeGreaterThan(0.004);
      water.setSampleTime(-dt);
      held.setSampleTime(-dt);
      const moved = water.surfaceAt(0.3, z);
      // Within a tenth of the step's climb of where it was; the sample agrees with the height.
      expect(Math.abs(moved - before), `z ${z}`).toBeLessThan(0.1 * (after - before));
      expect(water.sampleAt(0.3, moved - 0.2, z, out).surfaceY, `z ${z}`).toBeCloseTo(moved, 12);
      expect(held.surfaceAt(0.3, z)).toBe(after);
      expect(held.sampleAt(0.3, after - 0.2, z, out).surfaceY).toBe(after);
      // Back at the water's own time, the state's surface.
      water.setSampleTime(0);
      expect(water.surfaceAt(0.3, z)).toBe(after);
      expect(water.sampleAt(0.3, after - 0.2, z, out).surfaceY).toBe(after);
    }
  });

  it('says when a point lies beyond the simulated window', () => {
    const { water } = channel();
    const out = createWaterSample();
    for (const [x, z] of [[-10.5, 0], [10.5, 0], [0, -10.5], [0, 10.5]]) {
      water.sampleAt(x, 0, z, out);
      expect(out.outsideDomain).toBe(true);
      expect(out.regime).toBe('outside');
      expect(out.bedY).toBe(-Infinity);
    }
    expect(water.sampleAt(0, 0, 0, out).outsideDomain).toBe(false);
  });

  it('gives the water the opposite of the body’s impulse, conserving momentum', () => {
    const { water, solver } = channel();
    const momentum = (values: Float64Array) => {
      let total = 0;
      for (let iz = 0; iz < solver.nz; iz += 1) for (let ix = 0; ix < solver.nx; ix += 1) total += values[iz * solver.nx + ix] * solver.dx * solver.dz[iz];
      return total * SEAWATER_DENSITY;
    };
    const before = { x: momentum(solver.qx), z: momentum(solver.qz) };
    water.addReaction(0.3, -2.7, 150, 900, -60);
    expect(momentum(solver.qx) - before.x).toBeCloseTo(-150, 6);
    expect(momentum(solver.qz) - before.z).toBeCloseTo(60, 6);
    expect(water.unappliedVerticalImpulse).toBe(900);
  });
});

// The wipeout spec, Part B: bodies in broken water feel its air (G9's plume).
describe('PhysicalSurfWater in a whitewater plume', () => {
  it('reports the plume\'s void fraction within its depth under the surface, and none below it or without one', () => {
    const { solver, breaking } = channel();
    const depth = new Float64Array(solver.h.length).fill(0.5);
    const plume = { voidFraction: () => 0.15, depth };
    const water = new PhysicalSurfWater(solver, { peakPeriod: 10, breaking, aeration: plume });
    const out = createWaterSample();
    const surface = water.sampleAt(0.2, 5, 0.3, out).surfaceY;
    expect(water.sampleAt(0.2, surface - 0.2, 0.3, out).voidFraction).toBeCloseTo(0.15, 9);
    expect(water.sampleAt(0.2, surface - 1, 0.3, out).voidFraction).toBe(0);
    const clear = channel().water;
    expect(clear.sampleAt(0.2, surface - 0.2, 0.3, out).voidFraction ?? 0).toBe(0);
  });
});

describe('PhysicalSurfWater\'s turbulence', () => {
  it('reports the plume\'s turbulence in the water column, strongest near the surface, and leaves the flow alone', () => {
    const { solver, breaking } = channel();
    const turbulence = new Float64Array(solver.h.length).fill(0.5);
    const plume = { voidFraction: () => 0, depth: new Float64Array(solver.h.length), turbulence };
    const water = new PhysicalSurfWater(solver, { peakPeriod: 10, breaking, aeration: plume });
    const clear = channel().water;
    const out = createWaterSample();
    const surface = water.sampleAt(0.2, 5, 0.3, out).surfaceY;
    const top = water.sampleAt(0.2, surface - 0.1, 0.3, out).turbulence ?? 0;
    expect(top).toBeGreaterThan(0.4);
    expect(water.sampleAt(0.2, -2.8, 0.3, out).turbulence ?? 0).toBeLessThan(top);
    const flow = water.sampleAt(0.2, surface - 0.1, 0.3, out).flowX;
    expect(flow).toBeCloseTo(clear.sampleAt(0.2, surface - 0.1, 0.3, out).flowX, 12);
  });
  it('gives each sample its bed\'s normal and material: reef on the Reef\'s ledge, sand elsewhere', () => {
    const simulation = new SurfZoneSimulation({ ...config, spot: 'reef' });
    const water = PhysicalSurfWater.forSimulation(simulation);
    const x = -10;
    const z = reefCrestZ(x) - 4; // on the ledge, seaward of the crest
    const sample = water.sampleAt(x, -1, z, createWaterSample());
    const step = 0.5;
    const gx = (simulation.bedAt(x + step, z) - simulation.bedAt(x - step, z)) / (2 * step);
    const gz = (simulation.bedAt(x, z + step) - simulation.bedAt(x, z - step)) / (2 * step);
    const norm = Math.hypot(gx, 1, gz);
    expect(sample.bedNormalX).toBeCloseTo(-gx / norm, 2);
    expect(sample.bedNormalY).toBeCloseTo(1 / norm, 2);
    expect(sample.bedNormalZ).toBeCloseTo(-gz / norm, 2);
    expect(sample.bedMaterial).toBe('reef');
    const beach = PhysicalSurfWater.forSimulation(new SurfZoneSimulation({ ...config, spot: 'beach' }));
    expect(beach.sampleAt(0, -1, -60, createWaterSample()).bedMaterial).toBe('sand');
  }, 240_000);
});

/** The toy tube (h0 3 m: foot crest 0.9 m at A0 0.3) on a straight front along +x at z = 0, thrown there, at τ `tau`, s. */
function sweptChannel(tau = 0.05, sweptUnion = false) {
  const { solver, breaking } = channel(3, 1);
  const library = new ProfileLibrary([tubeCase(0.3)]);
  const contact = new SweptContact(library, 0.05);
  const water = new PhysicalSurfWater(solver, { peakPeriod: 10, breaking, swept: contact, ...(sweptUnion ? { sweptUnion } : {}) });
  const n = 17;
  const records = new Float32Array(n * FRONT_STRIDE);
  for (let k = 0; k < n; k += 1) {
    const o = k * FRONT_STRIDE;
    records[o + FRONT_FIELD.x] = k - 8; records[o + FRONT_FIELD.z] = 0; records[o + FRONT_FIELD.front] = 1; records[o + FRONT_FIELD.sigma] = k;
    records[o + FRONT_FIELD.tau] = tau; records[o + FRONT_FIELD.footHeight] = 0.9; records[o + FRONT_FIELD.footDepth] = 3;
    records[o + FRONT_FIELD.throwZ] = 0;
  }
  contact.update(records, n, solver.restLevel, (x, z) => water.plainSurfaceAt(x, z));
  return { water, solver, contact, times: library.profileTimes({ slope: 0.05, footHeight: 0.9, footDepth: 3 }) };
}
// At x = 0.9 h0 = 2.7 m ahead (z 2.7): the flat below, the underside at 0.55 h0 and the top at 0.575 h0 over still
// water; the top crosses there at profile index 32 + 32 × 0.75, three quarters of the way to the tip.
const UNDER = 0.55 * 3;
const TOP = 0.575 * 3;

describe('the swept contact through the water (Padang Padang, Part B, PR 4)', () => {
  it('with the union (the surfable tube\'s step 3 ruling), never answers under the solver\'s surface', () => {
    const { water, solver, contact } = sweptChannel(0.05, true);
    const before = new PhysicalSurfWater(solver, { peakPeriod: 10, swept: contact });
    // The solver's water stands 0.3 m over the loft built on it: the loft's floor lies under it ahead of the face.
    for (let i = 0; i < solver.h.length; i += 1) solver.h[i] += 0.3;
    const plain = water.plainSurfaceAt(0, 2.7);
    expect(plain).toBeCloseTo(solver.restLevel + 0.3, 2);
    expect(before.surfaceAt(0, 2.7)).toBeCloseTo(solver.restLevel, 2);
    expect(water.surfaceAt(0, 2.7)).toBeCloseTo(plain, 6);
    // Under the solver's surface: its water, whatever the loft says.
    const under = water.sampleAt(0, plain - 0.1, 2.7, createWaterSample());
    expect(under.surfaceY).toBeCloseTo(plain, 6);
    expect(under.covered).toBe(false);
    expect(under.ceilingY).toBeUndefined();
    // In the tube's air over it: the floor raised to the solver's, the curl still over it.
    const air = water.sampleAt(0, solver.restLevel + 1, 2.7, createWaterSample());
    expect(air.surfaceY).toBeCloseTo(plain, 6);
    expect(air.ceilingY).toBeCloseTo(solver.restLevel + UNDER, 2);
    expect(air.covered).toBe(true);
  });

  it('answers the tube’s air with the face below and the curl above, covered and open', () => {
    const { water, solver } = sweptChannel();
    const sample = water.sampleAt(0, solver.restLevel + 1, 2.7, createWaterSample());
    expect(sample.surfaceY).toBeCloseTo(water.plainSurfaceAt(0, 2.7), 2);
    expect(sample.ceilingY).toBeCloseTo(solver.restLevel + UNDER, 2);
    expect(sample.ceilingTopY).toBeCloseTo(solver.restLevel + TOP, 2);
    expect(sample.clearance).toBeCloseTo(sample.ceilingY! - (solver.restLevel + 1), 6);
    expect(sample.covered).toBe(true);
    expect(sample.tube).toBe('open');
    expect(sample.waterFloorY).toBeUndefined();
    expect(water.surfaceAt(0, 2.7)).toBeCloseTo(sample.surfaceY, 4);
  });

  it('gives the curl’s water the lip’s flow across the crest, keeping the solver’s along it', () => {
    const { water, solver } = sweptChannel();
    const y = solver.restLevel + (UNDER + TOP) / 2;
    const sample = water.sampleAt(0, y, 2.7, createWaterSample());
    expect(sample.surfaceY).toBeCloseTo(solver.restLevel + TOP, 2);
    expect(sample.waterFloorY).toBeCloseTo(solver.restLevel + UNDER, 2);
    expect(sample.covered).toBe(false);
    const plain = new PhysicalSurfWater(solver, { peakPeriod: 10 }).sampleAt(0, y, 2.7, createWaterSample());
    // Along the crest (x) the solver's flow is kept; across it, 3/4 of the way to the tip's 0.9 √(g h0) shoreward, and down.
    expect(sample.flowX).toBeCloseTo(plain.flowX, 6);
    expect(sample.flowZ).toBeCloseTo(0.25 * plain.flowZ + 0.75 * 0.9 * Math.sqrt(9.81 * 3), 1);
    expect(sample.flowY).toBeLessThan(0);
  });

  it('holds a steep face’s slope at tan 60° along its own direction, keeping its normal (the advisor, 2026-09-30)', () => {
    const { water, solver } = sweptChannel();
    // In the tube's air at 0.733 h0 ahead (2.2 m), over the toy's face from the throat to the toe: 3 in 1, n_y 0.32.
    const sample = water.sampleAt(0, solver.restLevel + 1, 2.2, createWaterSample());
    expect(sample.ceilingY).toBeDefined();
    expect(sample.surfaceY).toBeCloseTo(solver.restLevel + 0.2 * 3, 2);
    expect(sample.normalY).toBeCloseTo(1 / Math.sqrt(10), 3);
    expect(sample.normalZ).toBeCloseTo(3 / Math.sqrt(10), 3);
    // Its slope, 3 unclamped, held at √3: buoyancy at most twice the support.
    expect(sample.slopeX).toBeCloseTo(0, 6);
    expect(sample.slopeZ).toBeCloseTo(-Math.sqrt(3), 6);
    // A gentle surface keeps its own slope: the flat under the lip.
    const flat = water.sampleAt(0, solver.restLevel + 0.5, 2.7, createWaterSample());
    expect(Math.hypot(flat.slopeX, flat.slopeZ)).toBeLessThan(0.1);
  });

  it('weighs the lip’s flow by the slices’ weight, as their shape: halfway through the collapse, half of it (the advisor, 2026-09-30)', () => {
    const probe = sweptChannel();
    const { water, solver } = sweptChannel(probe.times.touchdownSeconds + probe.times.collapseSeconds / 2);
    // The held lip lowered halfway toward the still water: its underside and top at half their heights.
    const y = solver.restLevel + (UNDER + TOP) / 4;
    const sample = water.sampleAt(0, y, 2.7, createWaterSample());
    expect(sample.surfaceY).toBeCloseTo(solver.restLevel + TOP / 2, 2);
    expect(sample.waterFloorY).toBeCloseTo(solver.restLevel + UNDER / 2, 2);
    const plain = new PhysicalSurfWater(solver, { peakPeriod: 10 }).sampleAt(0, y, 2.7, createWaterSample());
    // 3/4 of the way to the tip, at half weight: 3/8 of the tip's flow across the crest.
    expect(sample.flowX).toBeCloseTo(plain.flowX, 6);
    expect(sample.flowZ).toBeCloseTo((1 - 0.375) * plain.flowZ + 0.375 * 0.9 * Math.sqrt(9.81 * 3), 1);
    expect(sample.tube).toBe('closed');
  });

  it('leaves every field out where the loft is not, and clears them from a reused sample', () => {
    const { water, solver } = sweptChannel();
    const sample = water.sampleAt(0, solver.restLevel + 1, 2.7, createWaterSample());
    water.sampleAt(0, 0, 9.5, sample);
    expect(sample.ceilingY).toBeUndefined();
    expect(sample.clearance).toBeUndefined();
    expect(sample.covered).toBeUndefined();
    expect(sample.tube).toBeUndefined();
    expect(sample.surfaceY).toBe(water.plainSurfaceAt(0, 9.5));
  });
});

/**
 * The still 3 m channel with a roller lens along it (the Canyon roller lens, S3, Task 3): a hand-written table puts a
 * developed lens's crest at z = −2, 4 m long and 1.5 m high, its water moving at (0.5, 5) m/s, at scale `scale`.
 */
function rollerChannel(scale = 1, current = 1, foamLayer?: 'steady') {
  const { solver, breaking } = channel(3, current);
  const roller = new SpillingRoller(solver, { edgeColumns: 0 });
  const thickness = crestThickness(1.5, 4, ROLLER_DEFAULTS);
  for (let column = 0; column < solver.nx; column += 1) {
    const o = column * ROLLER_STRIDE;
    roller.table[o + ROLLER_FIELD.crest] = -2;
    roller.table[o + ROLLER_FIELD.length] = 4;
    roller.table[o + ROLLER_FIELD.scale] = scale;
    roller.table[o + ROLLER_FIELD.thickness] = thickness;
    roller.table[o + ROLLER_FIELD.flowX] = 0.5;
    roller.table[o + ROLLER_FIELD.flowZ] = 5;
  }
  // A whitewater plume 0.6 m deep at a void fraction of 0.15 everywhere.
  const aeration = { voidFraction: () => 0.15, depth: new Float64Array(solver.h.length).fill(0.6) };
  const water = new PhysicalSurfWater(solver, { peakPeriod: 10, breaking, roller, aeration, ...(foamLayer ? { foamLayer } : {}) });
  const plain = new PhysicalSurfWater(solver, { peakPeriod: 10, breaking, aeration });
  return { solver, breaking, roller, water, plain, thickness };
}

/** The lens at (x, z) in the channel: its top (the sampled surface), thickness and underside. */
function lensHere(water: PhysicalSurfWater, roller: SpillingRoller, x: number, z: number) {
  const lens = createLensPoint();
  expect(roller.lensAt(x, z, lens)).toBe(true);
  const top = water.sampleAt(x, 5, z, createWaterSample()).surfaceY;
  return { lens, top, underside: top - lens.thickness };
}

describe('PhysicalSurfWater with a roller lens (the Canyon roller lens, S3)', () => {
  it('stands the lens\'s top on the solver\'s surface at the render nodes, and samples the surface it draws', () => {
    const { solver, roller, water, thickness } = rollerChannel();
    const out = createWaterSample();
    for (let x = -8; x <= 8; x += 1) {
      for (let z = -3; z <= 3; z += 1) {
        const eta = solver.sampleCentered(solver.h, x, z) + solver.sampleCentered(solver.bed, x, z);
        expect(water.surfaceAt(x, z)).toBeCloseTo(eta + roller.riseAt(x, z), 12);
      }
    }
    expect(roller.riseAt(0, -2)).toBeCloseTo(0.25 * thickness, 12);
    expect(water.surfaceAt(0, -2) - water.surfaceAt(0, 5)).toBeCloseTo(0.25 * thickness, 12);
    for (const [x, z] of [[0.3, -1.7], [-2.6, 0.45], [4.1, -2.9]]) {
      expect(water.sampleAt(x, 0, z, out).surfaceY).toBe(water.surfaceAt(x, z));
    }
  });

  it('gives the lens\'s air by height, 0.9 ζ^2.6, the more of it and the plume\'s, and the plume\'s alone below it', () => {
    const { roller, water } = rollerChannel();
    const out = createWaterSample();
    const { lens, top, underside } = lensHere(water, roller, 0.3, -1);
    expect(lens.thickness).toBeGreaterThan(0.2);
    for (const zeta of [0.2, 0.5, 0.64, 0.8, 1]) {
      const air = water.sampleAt(0.3, underside + zeta * lens.thickness, -1, out).voidFraction!;
      expect(air).toBeCloseTo(Math.max(0.15, 0.9 * zeta ** 2.6), 12);
    }
    expect(water.sampleAt(0.3, underside - 0.05, -1, out).voidFraction).toBeCloseTo(0.15, 12);
    expect(water.sampleAt(0.3, top - 1, -1, out).voidFraction).toBe(0);
    // Above the plume's 0.2, nothing caps the lens's air: its top is 0.9.
    expect(water.sampleAt(0.3, top, -1, out).voidFraction).toBeCloseTo(0.9, 12);
  });

  it('floats nothing above 0.638 of the lens\'s height on a 30 L board (α > 0.28), and holds a mean void fraction of 0.25', () => {
    expect(lensVoidFraction(0.6375, 0.25)).toBeLessThan(0.28);
    expect(lensVoidFraction(0.6390, 0.25)).toBeGreaterThan(0.28);
    const steps = 100000;
    let sum = 0;
    for (let k = 0; k < steps; k += 1) sum += lensVoidFraction((k + 0.5) / steps, 0.25);
    expect(Math.abs(sum / steps - 0.25)).toBeLessThan(0.005);
    expect(lensVoidFraction(-0.1, 0.25)).toBe(0);
    expect(lensVoidFraction(1.2, 0.25)).toBeCloseTo(0.9, 12);
  });

  it('moves the lens\'s water at its speed above its shear layer and the current under it, keeping the vertical flow', () => {
    for (const scale of [1, 0.5]) {
      const { roller, water, plain, solver } = rollerChannel(scale);
      // Water piles up at 0.2 m/s: a vertical flow to keep.
      for (let iz = 0; iz < solver.nz; iz += 1) {
        for (let ix = 0; ix < solver.nx; ix += 1) solver.qx[iz * solver.nx + ix] = 3 - 0.2 * solver.xCenters[ix];
      }
      const x = 0.3;
      const z = -1;
      const current = solver.sampleCentered(solver.qx, x, z) / solver.sampleCentered(solver.h, x, z);
      const { lens, underside } = lensHere(water, roller, x, z);
      expect(lens.g).toBeCloseTo(scale, 12);
      const out = createWaterSample();
      for (const zeta of [0.3, 0.6, 1]) {
        const y = underside + zeta * lens.thickness;
        water.sampleAt(x, y, z, out);
        expect(out.regime).toBe('bore');
        expect(out.flowX).toBeCloseTo(current + scale * (0.5 - current), 9);
        expect(out.flowZ).toBeCloseTo(scale * 5, 9);
        expect(out.flowY).toBeCloseTo(plain.sampleAt(x, y, z, createWaterSample()).flowY, 12);
        expect(Math.abs(out.flowY)).toBeGreaterThan(0.05);
      }
      // The shear layer: half way at 0.15 of the lens's height, none at its underside.
      water.sampleAt(x, underside + 0.15 * lens.thickness, z, out);
      expect(out.flowZ).toBeCloseTo(0.5 * scale * 5, 9);
      for (const y of [underside, underside - 0.5, solver.bed[0] + 0.2]) {
        water.sampleAt(x, y, z, out);
        expect(out.flowX).toBeCloseTo(current, 9);
        expect(out.flowZ).toBeCloseTo(0, 9);
      }
      expect(lensFlowShare(0)).toBe(0);
      expect(lensFlowShare(0.3)).toBe(1);
    }
  });

  describe('with `foamLayer: \'steady\'`', () => {
    it('counts a lens in full from the depth the board and its rider float at', () => {
      const draft = (REFERENCE_RIDER.mass + REFERENCE_BOARD.mass) / (SEAWATER_DENSITY * buildBoardShape().planformArea);
      expect(LENS_DRAFT).toBeCloseTo(draft, 2);
      expect(lensFill(0)).toBe(0);
      expect(lensFill(LENS_DRAFT / 2)).toBeCloseTo(0.25, 12);
      expect(lensFill(LENS_DRAFT)).toBe(1);
      expect(lensFill(1)).toBe(1);
    });

    it('is the same water, value for value, where the lens is as thick as that draft', () => {
      const { roller, water } = rollerChannel(0.8);
      const steady = rollerChannel(0.8, 1, 'steady').water;
      const { lens, underside } = lensHere(water, roller, 0.3, -1);
      expect(lens.thickness).toBeGreaterThan(LENS_DRAFT);
      for (const zeta of [-1, 0.1, 0.2, 0.7, 1]) {
        const a = water.sampleAt(0.3, underside + zeta * lens.thickness, -1, createWaterSample());
        const b = steady.sampleAt(0.3, underside + zeta * lens.thickness, -1, createWaterSample());
        for (const key of ['flowX', 'flowZ', 'voidFraction', 'lensScale', 'lensReach', 'lensFlowX', 'lensFlowZ', 'lensThickness', 'lensGrip', 'surfaceY'] as const) {
          expect(b[key], `${key} at ${zeta}`).toBeCloseTo(a[key]!, 12);
        }
      }
    });

    it('goes over into the water without a lens at the thin end, evenly as the toe goes by', () => {
      const { water } = rollerChannel(1, 1, 'steady');
      const before = rollerChannel().water;
      const { plain } = rollerChannel();
      const at = (w: PhysicalSurfWater, z: number) => {
        const surface = w.sampleAt(0.3, 5, z, createWaterSample()).surfaceY;
        return w.sampleAt(0.3, surface - 0.01, z, createWaterSample());
      };
      // The lens's toe is at z = 2, its water 5 m/s shoreward over a current of none.
      expect(at(water, 2 - 1e-6).flowZ).toBeCloseTo(at(plain, 2 + 1e-6).flowZ, 3);
      expect(at(water, 2 - 1e-6).voidFraction!).toBeCloseTo(at(plain, 2 + 1e-6).voidFraction!, 3);
      let most = 0;
      let mostBefore = 0;
      for (let z = 1; z < 2.1; z += 0.05) {
        most = Math.max(most, Math.abs(at(water, z + 0.05).flowZ - at(water, z).flowZ));
        mostBefore = Math.max(mostBefore, Math.abs(at(before, z + 0.05).flowZ - at(before, z).flowZ));
      }
      expect(mostBefore).toBeGreaterThan(2);
      expect(most).toBeLessThan(mostBefore / 2);
    });
  });

  it('carries no P11 roller push outside the lenses where the water has a roller', () => {
    const { water, breaking, solver } = rollerChannel(0);
    // Test 277's bore: 0.6 m over 3 m of still water, 1 m/s shoreward depth-averaged, breaking fully.
    for (let i = 0; i < solver.h.length; i += 1) {
      solver.h[i] = 3.6;
      solver.qx[i] = 0;
      solver.qz[i] = 3.6;
    }
    breaking.fill(1);
    const out = createWaterSample();
    const surface = water.sampleAt(0.2, 5, 0.3, out).surfaceY;
    water.sampleAt(0.2, surface, 0.3, out);
    expect(out.regime).toBe('bore');
    expect(out.flowZ).toBeCloseTo(1, 9);
    expect(out.flowX).toBeCloseTo(0, 9);
  });
});

/** A Canyon sea, warm-started, with a lens written along its whole window: crest at z = −100, 5 m long, 0.4 m thick. */
function canyonWithLens(overrides: Partial<SurfZoneConfig> = {}) {
  const simulation = new SurfZoneSimulation({ ...config, spot: 'canyon', ...overrides }, 'warm');
  const roller = simulation.roller!;
  for (let column = 0; column < simulation.solver.nx; column += 1) {
    const o = column * ROLLER_STRIDE;
    roller.table[o + ROLLER_FIELD.crest] = -100;
    roller.table[o + ROLLER_FIELD.length] = 5;
    roller.table[o + ROLLER_FIELD.scale] = 1;
    roller.table[o + ROLLER_FIELD.thickness] = 0.4;
    roller.table[o + ROLLER_FIELD.flowZ] = 5;
  }
  return { simulation, roller };
}

describe('PhysicalSurfWater at the Canyon (the Canyon roller lens, S3)', () => {
  it('samples the node heights the snapshot draws, the lens\'s tops on them, at render spacings of 1 m and 2 m (Review Focus 5)', () => {
    const { simulation, roller } = canyonWithLens();
    for (const spacing of [1, 2]) {
      const water = PhysicalSurfWater.forSimulation(simulation, undefined, spacing);
      const grid = simulation.renderGrid(spacing);
      const render = new Float32Array(grid.nx * grid.nz * 2);
      simulation.writeUniformSurface(render, grid);
      let lifted = 0;
      for (let r = 0; r < grid.nz; r += 1) {
        const z = grid.zMin + r * spacing;
        if (z < -110 || z > -90) continue;
        for (let c = 0; c < grid.nx; c += 1) {
          const x = grid.xMin + c * spacing;
          expect(water.surfaceAt(x, z)).toBeCloseTo(render[(r * grid.nx + c) * 2], 5);
          if (roller.riseAt(x, z) > 0.05) lifted += 1;
        }
      }
      expect(lifted).toBeGreaterThan(10);
    }
  });

  it('brings the P11 roller push back with the Canyon\'s spilling front or roller off, and has none with its roller (Review Focus 4)', () => {
    const carry = (overrides: Partial<SurfZoneConfig>) => {
      const simulation = new SurfZoneSimulation({ ...config, spot: 'canyon', ...overrides }, 'warm');
      const { solver } = simulation;
      // Test 277's bore: 0.6 m over 3 m of still water, 1 m/s shoreward depth-averaged, breaking fully.
      solver.bed.fill(-3);
      solver.h.fill(3.6);
      solver.qx.fill(0);
      solver.qz.fill(3.6);
      simulation.breaking.strength.fill(1);
      const water = PhysicalSurfWater.forSimulation(simulation);
      const out = createWaterSample();
      const surface = water.sampleAt(0.2, 5, -60.3, out).surfaceY;
      water.sampleAt(0.2, surface, -60.3, out);
      expect(out.regime).toBe('bore');
      return out.flowZ;
    };
    expect(carry({ spillingFront: false })).toBeCloseTo(Math.sqrt(9.81 * 3.6), 1);
    expect(carry({ roller: false })).toBeCloseTo(Math.sqrt(9.81 * 3.6), 1);
    // On the solver's mask the rider feels the solver's B = 1 here, and no push outside a lens.
    expect(carry({ rollerMask: 'solver' })).toBeCloseTo(1, 9);
  });
});
