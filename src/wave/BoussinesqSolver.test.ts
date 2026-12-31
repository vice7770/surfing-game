import { describe, expect, it, vi } from 'vitest';
import { createSpot } from './Bathymetry';
import { BoussinesqSolver, HELD_JOIN, HELD_ONSET, madsenSorensenCelerity, madsenSorensenWaveNumber } from './BoussinesqSolver';
import { GRAVITY } from './dispersion';
import { ShallowWaterSolver, cflSubsteps, uniformEdges, type WaterTarget } from './ShallowWaterSolver';
import { SeaFields } from './kernels/SeaFields';
import { calmTarget, longWaveTarget, meanLag, upCrossings } from './shallowWaterTestSupport';

/** Airy wavenumber for ω at depth d (Newton on ω² = g k tanh kd). */
function airyWavenumber(omega: number, depth: number): number {
  let k = omega / Math.sqrt(GRAVITY * depth);
  for (let i = 0; i < 50; i += 1) {
    const t = Math.tanh(k * depth);
    k -= (GRAVITY * k * t - omega * omega) / (GRAVITY * (t + k * depth * (1 - t * t)));
  }
  return k;
}

/** Airy group speed for ω at depth d. */
function airyGroupSpeed(omega: number, depth: number): number {
  const k = airyWavenumber(omega, depth);
  return 0.5 * (omega / k) * (1 + (2 * k * depth) / Math.sinh(2 * k * depth));
}

/** A small Airy wave travelling at `angle` from +z: η = a cos(k·x − ωt), with its depth-integrated flux (ω/k) η. */
function airyTarget(amplitude: number, period: number, depth: number, angle = 0) {
  const omega = (2 * Math.PI) / period;
  const k = airyWavenumber(omega, depth);
  const kx = k * Math.sin(angle);
  const kz = k * Math.cos(angle);
  return (x: number, z: number, t: number, out: WaterTarget): void => {
    const eta = amplitude * Math.cos(kx * x + kz * z - omega * t);
    out.eta = eta;
    out.qx = (omega / k) * eta * Math.sin(angle);
    out.qz = (omega / k) * eta * Math.cos(angle);
  };
}

/** A small linear wave η = a cos(kz − ωt), with the flux that carries it, P = (ω/k) η. */
function linearTarget(amplitude: number, omega: number, k: number) {
  return (_x: number, z: number, t: number, out: WaterTarget): void => {
    out.eta = amplitude * Math.cos(k * z - omega * t);
    out.qx = 0;
    out.qz = (omega / k) * out.eta;
  };
}

/**
 * Wavenumber measured from the phase of the surface along a stretch of channel:
 * each row's complex amplitude at ω over whole periods, unwrapped and fitted
 * against z (reflections average out over several wavelengths).
 */
class PhaseFit {
  private readonly cos: Float64Array;
  private readonly sin: Float64Array;
  constructor(private readonly solver: ShallowWaterSolver, private readonly rows: number[], private readonly omega: number) {
    this.cos = new Float64Array(rows.length);
    this.sin = new Float64Array(rows.length);
  }
  sample(): void {
    const { solver } = this;
    const phase = this.omega * solver.time;
    this.rows.forEach((row, n) => {
      const eta = solver.surfaceAt(row * solver.nx);
      this.cos[n] += eta * Math.cos(phase);
      this.sin[n] += eta * Math.sin(phase);
    });
  }
  wavenumber(): number {
    const zs = this.rows.map((row) => this.solver.zCenters[row]);
    const phases: number[] = [];
    let previous = 0;
    this.rows.forEach((_, n) => {
      let phase = Math.atan2(this.sin[n], this.cos[n]);
      if (n > 0) phase += 2 * Math.PI * Math.round((previous - phase) / (2 * Math.PI));
      phases.push(phase);
      previous = phase;
    });
    const meanZ = zs.reduce((a, b) => a + b, 0) / zs.length;
    const meanP = phases.reduce((a, b) => a + b, 0) / phases.length;
    let szz = 0;
    let szp = 0;
    zs.forEach((z, n) => {
      szz += (z - meanZ) ** 2;
      szp += (z - meanZ) * (phases[n] - meanP);
    });
    return Math.abs(szp / szz);
  }
}

/** The Madsen–Sørensen phase speed at wavenumber k: √(g d (1 + B(kd)²)/(1 + (B + 1/3)(kd)²)). */
function modelCelerityAt(k: number, depth: number): number {
  const s = (k * depth) ** 2;
  return Math.sqrt((GRAVITY * depth * (1 + s / 15)) / (1 + (1 / 15 + 1 / 3) * s));
}

/** Phase speed of a small wave driven at the model's own kh in a flat channel of depth `depth`, 40 cells per wavelength. */
function measuredCelerity(kh: number, depth: number): { measured: number; omega: number } {
  const kModel = kh / depth;
  const omega = kModel * modelCelerityAt(kModel, depth);
  const wavelength = (2 * Math.PI) / kModel;
  const cells = 40 * 12;
  const length = 12 * wavelength;
  const solver = new BoussinesqSolver(
    { nx: 2, xMin: 0, dx: 1, zEdges: uniformEdges(0, length, cells), xBoundary: 'periodic' }, () => depth, { manning: 0, breaking: false },
  );
  solver.addRelaxationZone({ weights: solver.zoneWeightsAlongZ(2 * wavelength, 0), target: linearTarget(0.001 * depth, omega, kModel) });
  solver.addRelaxationZone({ weights: solver.zoneWeightsAlongZ(8 * wavelength, length), target: calmTarget });
  const rows: number[] = [];
  for (let iz = 0; iz < solver.nz; iz += 1) {
    const z = solver.zCenters[iz];
    if (z > 3 * wavelength && z < 7 * wavelength) rows.push(iz);
  }
  const period = (2 * Math.PI) / omega;
  const groupTime = length / (0.4 * Math.sqrt(GRAVITY * depth));
  const settle = groupTime + 5 * period;
  const fit = new PhaseFit(solver, rows, omega);
  const step = period / 40;
  while (solver.time < settle - 1e-9) solver.step(step);
  const end = settle + 10 * period;
  while (solver.time < end - 1e-9) {
    solver.step(step);
    fit.sample();
  }
  return { measured: omega / fit.wavenumber(), omega };
}

describe('Boussinesq dispersion', () => {
  it('gives the wave number of its own dispersion (wave sizes)', () => {
    const omega = (2 * Math.PI) / 10;
    expect(madsenSorensenWaveNumber(omega, 12)).toBeCloseTo(omega / madsenSorensenCelerity(omega, 12), 12);
  });

  for (const kh of [0.5, 1, 2, 3]) {
    it(`carries a small wave at the phase speed its equations predict, at kh = ${kh}`, () => {
      const depth = 2;
      const { measured, omega } = measuredCelerity(kh, depth);
      expect(Math.abs(measured / madsenSorensenCelerity(omega, depth) - 1)).toBeLessThan(0.01);
    }, 60_000);
  }

  // The Hancock predictor must see the dispersive acceleration: with shallow-water rates alone it
  // lost 8 % of a kh = 1.5 wave's height per wavelength at this resolution.
  it('carries a short dispersive wave without numerical decay', () => {
    const depth = 2;
    const k = 1.5 / depth;
    const omega = k * modelCelerityAt(k, depth);
    const wavelength = (2 * Math.PI) / k;
    const length = 16 * wavelength;
    const solver = new BoussinesqSolver(
      { nx: 2, xMin: 0, dx: 1, zEdges: uniformEdges(0, length, 16 * 40), xBoundary: 'periodic' }, () => depth, { manning: 0, breaking: false },
    );
    solver.addRelaxationZone({ weights: solver.zoneWeightsAlongZ(2 * wavelength, 0), target: linearTarget(0.002, omega, k) });
    solver.addRelaxationZone({ weights: solver.zoneWeightsAlongZ(13 * wavelength, length), target: calmTarget });
    const period = (2 * Math.PI) / omega;
    const settle = (13 * wavelength) / (0.45 * modelCelerityAt(k, depth)) + 3 * period;
    const near = solver.cellIndex(0.5, 3 * wavelength);
    const far = solver.cellIndex(0.5, 12 * wavelength);
    let nearEnvelope = 0;
    let farEnvelope = 0;
    while (solver.time < settle + 4 * period) {
      solver.step(period / 40);
      if (solver.time < settle) continue;
      nearEnvelope = Math.max(nearEnvelope, Math.abs(solver.surfaceAt(near)));
      farEnvelope = Math.max(farEnvelope, Math.abs(solver.surfaceAt(far)));
    }
    expect(1 - Math.pow(farEnvelope / nearEnvelope, 1 / 9)).toBeLessThan(0.005);
  }, 60_000);

  // A trough draining a reef ledge left 0.07 m over 4 m of still depth, and its full-depth dispersive terms ran the
  // backwash away (the Teahupo'o Reef's Big swell): the weakly nonlinear terms fail in a trough as deep as the
  // Tonelli–Petti crest is high, so both switch to shallow water.
  it('turns dispersion off in a trough drained below a fifth of its still depth, as at a crest above the Tonelli–Petti ratio', () => {
    const grid = { nx: 12, xMin: 0, dx: 1, zEdges: uniformEdges(0, 40, 40), xBoundary: 'open' as const };
    const solver = new BoussinesqSolver(grid, () => 4, { manning: 0, breaking: false });
    const middle = 20 * solver.nx + 6;
    const cell = (iz: number, ix: number) => iz * solver.nx + ix;
    for (let iz = 18; iz <= 22; iz += 1) for (let ix = 4; ix <= 8; ix += 1) solver.h[cell(iz, ix)] = 0.5;
    const normal = cell(10, 6);
    solver.step(1e-4);
    expect(solver.mask[normal]).toBe(1);
    expect(solver.mask[middle]).toBe(0);
  });

  // The Reef's Big set breaking on its ledge by the open −x edge: a dispersive cell beside the shallow-water bore kept
  // the bore's flux through the implicit recovery while the bore's outflow drained it, from 19 m/s at Froude 4 to NaN;
  // and a Big trough drawn down over the ledge where the window cuts it pumped the edge's inflow to 40 m/s, then NaN.
  it('turns dispersion off where the water runs faster than twice the long-wave speed', () => {
    const grid = { nx: 12, xMin: 0, dx: 1, zEdges: uniformEdges(0, 40, 40), xBoundary: 'open' as const };
    const solver = new BoussinesqSolver(grid, () => 4, { manning: 0, breaking: false });
    const critical = 2 * 4 * Math.sqrt(GRAVITY * 4);
    const slow = 20 * solver.nx + 6;
    const fast = 10 * solver.nx + 6;
    solver.qz[slow] = 0.9 * critical;
    solver.qz[fast] = 1.1 * critical;
    solver.step(1e-4);
    expect(solver.mask[slow]).toBe(1);
    expect(solver.mask[fast]).toBe(0);
  });

  // A thick lip landing on the Reef's drained crest piled 0.4 m of water to 1.5 m, and the dispersive terms, still on
  // across that bore, drained it at 23.5 m/s (Teahupo'o Reef Part B): where a jet lands the water is shallow water.
  it('holds a plunging jet\'s roller in shallow water for Kennedy\'s T*, then disperses again', () => {
    const grid = { nx: 12, xMin: 0, dx: 1, zEdges: uniformEdges(0, 40, 40), xBoundary: 'open' as const };
    const solver = new BoussinesqSolver(grid, () => 4, { manning: 0, breaking: false });
    const cell = (x: number, z: number) => solver.cellIndex(x, z);
    // A jet 2 m high lands at (6.5, 20.5), travelling toward +z.
    solver.holdPlunge(6.5, 20.5, 0, 1, 2);
    solver.step(1e-4);
    for (const [x, z] of [[6.5, 20.5], [6.5, 19.5], [6.5, 23.5], [5.5, 20.5], [7.5, 22.5]]) expect(solver.mask[cell(x, z)]).toBe(0);
    // Not along the crest past where it landed, not far ahead, and not far behind.
    for (const [x, z] of [[4.5, 20.5], [8.5, 20.5], [6.5, 25.5], [6.5, 16.5]]) expect(solver.mask[cell(x, z)]).toBe(1);
    const hold = 5 * Math.sqrt(4 / GRAVITY);
    while (solver.time < 0.9 * hold) solver.step(0.05);
    expect(solver.mask[cell(6.5, 20.5)]).toBe(0);
    while (solver.time < 1.1 * hold) solver.step(0.05);
    expect(solver.mask[cell(6.5, 20.5)]).toBe(1);
  });

  // The predictor is the dispersive acceleration of the step before: in the Reef's Big swell (25°) it reached
  // −702 m²/s² in a cell that had just switched to shallow water, and pushed that cell's half step all the same.
  it('gives a cell held in shallow water none of the step before\'s dispersive push in its half step', () => {
    const grid = { nx: 12, xMin: 0, dx: 1, zEdges: uniformEdges(0, 40, 40), xBoundary: 'open' as const };
    const held = new BoussinesqSolver(grid, () => 4, { manning: 0, breaking: false });
    const free = new BoussinesqSolver(grid, () => 4, { manning: 0, breaking: false });
    held.holdPlunge(6.5, 20.5, 0, 1, 2);
    const cell = held.cellIndex(6.5, 20.5);
    // A lake at rest, with the push of the trace left in the predictor of one cell.
    for (const solver of [held, free]) {
      solver.predictor!.x[cell] = -700;
      solver.step(0.01);
    }
    const moved = (solver: BoussinesqSolver) => Math.max(...Array.from(solver.h, (h) => Math.abs(h - 4)));
    expect(free.mask[cell]).toBe(1);
    expect(moved(free)).toBeGreaterThan(1e-3);
    expect(held.mask[cell]).toBe(0);
    expect(moved(held)).toBeLessThan(1e-12);
    expect(Math.max(...Array.from(held.qx, Math.abs))).toBeLessThan(1e-12);
  });

  it('never holds a plunge zone behind where its jet left the crest: the void\'s face keeps its dispersion', () => {
    const grid = { nx: 12, xMin: 0, dx: 1, zEdges: uniformEdges(0, 40, 40), xBoundary: 'open' as const };
    const solver = new BoussinesqSolver(grid, () => 4, { manning: 0, breaking: false });
    const cell = (x: number, z: number) => solver.cellIndex(x, z);
    // From a wave 4 m high, half its height behind is 2 m; this jet left the crest only 0.4 m back.
    solver.holdPlunge(6.5, 20.5, 0, 1, 4, 0.4);
    expect(solver.plungeHold[cell(6.5, 19.5)]).toBeGreaterThan(0);
    expect(solver.plungeHold[cell(6.5, 18.5)]).toBe(0);
    expect(solver.plungeHold[cell(6.5, 26.5)]).toBeGreaterThan(0);
  });

  it('reduces exactly to the shallow-water solver with dispersion off', () => {
    const grid = { nx: 3, xMin: 0, dx: 1, zEdges: uniformEdges(0, 200, 200), xBoundary: 'open' as const };
    const depthAt = (_x: number, z: number) => 4 - 0.015 * z;
    const plain = new ShallowWaterSolver(grid, depthAt);
    const off = new BoussinesqSolver(grid, depthAt, { dispersion: false, breaking: false });
    for (const solver of [plain, off]) solver.addRelaxationZone({ weights: solver.zoneWeightsAlongZ(40, 0), target: longWaveTarget(0.2, 8, 4) });
    for (let i = 0; i < 200; i += 1) {
      plain.step(1 / 30);
      off.step(1 / 30);
    }
    expect(Array.from(off.h)).toEqual(Array.from(plain.h));
    expect(Array.from(off.qz)).toEqual(Array.from(plain.qz));
  });

  it('keeps a lake at rest over a sloping bed and a dry beach', () => {
    const solver = new BoussinesqSolver(
      { nx: 6, xMin: 0, dx: 1, zEdges: uniformEdges(0, 120, 120), xBoundary: 'open' },
      (x, z) => 3 - 0.04 * z + 0.2 * Math.sin(x), { breaking: false },
    );
    let fastest = 0;
    for (let i = 0; i < 600; i += 1) {
      solver.step(1 / 30);
      for (let c = 0; c < solver.h.length; c += 1) {
        if (solver.h[c] > 1e-3) fastest = Math.max(fastest, Math.hypot(solver.qx[c], solver.qz[c]) / solver.h[c]);
      }
    }
    expect(fastest).toBeLessThan(1e-9);
  });

  it('gives the wave number of its own dispersion', () => {
    const omega = (2 * Math.PI) / 10;
    expect(madsenSorensenWaveNumber(omega, 12)).toBeCloseTo(omega / madsenSorensenCelerity(omega, 12), 12);
  });

  // Plan §1.8's table: the phase speed at a given kh is within 2.5 % of Airy up to kh = 3 (2.4 % there).
  it('has phase speeds within 2.5 % of Airy to kh = 3, and the shallow-water speed in the long-wave limit', () => {
    const depth = 3;
    expect(madsenSorensenCelerity(0.01, depth) / Math.sqrt(GRAVITY * depth)).toBeCloseTo(1, 4);
    for (const kh of [0.5, 1, 2, 3]) {
      const k = kh / depth;
      const model = modelCelerityAt(k, depth);
      expect(madsenSorensenCelerity(k * model, depth)).toBeCloseTo(model, 10);
      const airy = Math.sqrt((GRAVITY * Math.tanh(kh)) / k);
      expect(Math.abs(model / airy - 1)).toBeLessThan(0.025);
    }
  });
});

describe('Boussinesq shoaling, refraction and groups', () => {
  it('shoals a dispersive wave by linear theory, √(c_g0 / c_g), on a gentle slope', () => {
    const depthAt = (_x: number, z: number) => (z < 200 ? 6 : z > 1100 ? 1.5 : 6 - (4.5 * (z - 200)) / 900);
    const period = 8;
    const solver = new BoussinesqSolver(
      { nx: 2, xMin: 0, dx: 1, zEdges: uniformEdges(0, 1400, 1400), xBoundary: 'periodic' }, depthAt, { manning: 0, breaking: false },
    );
    solver.addRelaxationZone({ weights: solver.zoneWeightsAlongZ(150, 0), target: airyTarget(0.015, period, 6) });
    solver.addRelaxationZone({ weights: solver.zoneWeightsAlongZ(1200, 1400), target: calmTarget });
    const deepGauge = solver.cellIndex(0.5, 250.5);
    const shallowGauge = solver.cellIndex(0.5, 1050.5);
    let deepEnvelope = 0;
    let shallowEnvelope = 0;
    while (solver.time < 360) {
      solver.step(0.1);
      if (solver.time < 290) continue;
      deepEnvelope = Math.max(deepEnvelope, Math.abs(solver.surfaceAt(deepGauge)));
      shallowEnvelope = Math.max(shallowEnvelope, Math.abs(solver.surfaceAt(shallowGauge)));
    }
    const omega = (2 * Math.PI) / period;
    const expected = Math.sqrt(airyGroupSpeed(omega, depthAt(0, 250.5)) / airyGroupSpeed(omega, depthAt(0, 1050.5)));
    expect(Math.abs(shallowEnvelope / deepEnvelope / expected - 1)).toBeLessThan(0.1);
  }, 120_000);

  it("refracts an oblique wave by Snell's law over a sloping bed", () => {
    const nx = 89;
    const dx = 4;
    const period = 20;
    const omega = (2 * Math.PI) / period;
    const deep = 8;
    const shallow = 2;
    const depthAt = (_x: number, z: number) => (z < 150 ? deep : z > 350 ? shallow : deep + ((shallow - deep) * (z - 150)) / 200);
    const kx = (2 * Math.PI) / (nx * dx);
    const incident = Math.asin(kx / airyWavenumber(omega, deep));
    const solver = new BoussinesqSolver(
      { nx, xMin: 0, dx, zEdges: uniformEdges(0, 500, 125), xBoundary: 'periodic' }, depthAt, { manning: 0, breaking: false },
    );
    solver.addRelaxationZone({ weights: solver.zoneWeightsAlongZ(100, 0), target: airyTarget(0.02, period, deep, incident) });
    solver.addRelaxationZone({ weights: solver.zoneWeightsAlongZ(430, 500), target: calmTarget });
    const gaugeA = solver.cellIndex(solver.xCenters[0], 370);
    const gaugeB = solver.cellIndex(solver.xCenters[0], 410);
    const times: number[] = [];
    const seriesA: number[] = [];
    const seriesB: number[] = [];
    while (solver.time < 160) {
      solver.step(0.1);
      if (solver.time < 110) continue;
      times.push(solver.time);
      seriesA.push(solver.surfaceAt(gaugeA));
      seriesB.push(solver.surfaceAt(gaugeB));
    }
    const kz = (omega * meanLag(upCrossings(times, seriesA), upCrossings(times, seriesB))) / 40;
    const measured = (Math.atan2(kx, kz) * 180) / Math.PI;
    const expected = (Math.asin(kx / airyWavenumber(omega, shallow)) * 180) / Math.PI;
    expect(Math.abs(measured - expected)).toBeLessThan(2);
  }, 120_000);

  it('moves a wave packet at the group speed of its equations, dω/dk', () => {
    const depth = 2;
    const kh = 1.5;
    const k = kh / depth;
    const omega = k * modelCelerityAt(k, depth);
    const step = 1e-4;
    const group = ((k + step) * modelCelerityAt(k + step, depth) - (k - step) * modelCelerityAt(k - step, depth)) / (2 * step);
    const wavelength = (2 * Math.PI) / k;
    const length = 30 * wavelength;
    const solver = new BoussinesqSolver(
      { nx: 2, xMin: 0, dx: 1, zEdges: uniformEdges(0, length, 30 * 40), xBoundary: 'periodic' }, () => depth, { manning: 0, breaking: false },
    );
    const period = (2 * Math.PI) / omega;
    const peak = 6 * period;
    const width = 2.5 * period;
    solver.addRelaxationZone({
      weights: solver.zoneWeightsAlongZ(2 * wavelength, 0),
      target: (_x, z, t, out) => {
        const eta = 0.001 * depth * Math.exp(-(((t - peak) / width) ** 2)) * Math.cos(k * z - omega * t);
        out.eta = eta;
        out.qx = 0;
        out.qz = (omega / k) * eta;
      },
    });
    solver.addRelaxationZone({ weights: solver.zoneWeightsAlongZ(26 * wavelength, length), target: calmTarget });
    const near = solver.cellIndex(0.5, 6 * wavelength);
    const far = solver.cellIndex(0.5, 18 * wavelength);
    const arrival = [0, 0];
    const energy = [0, 0];
    while (solver.time < peak + (22 * wavelength) / group + 3 * width) {
      solver.step(period / 40);
      [near, far].forEach((gauge, n) => {
        const e = solver.surfaceAt(gauge) ** 2;
        arrival[n] += e * solver.time;
        energy[n] += e;
      });
    }
    const measured = (12 * wavelength) / (arrival[1] / energy[1] - arrival[0] / energy[0]);
    expect(Math.abs(measured / group - 1)).toBeLessThan(0.05);
  }, 120_000);

  it('carries a solitary wave at about √(g(d + A)) without losing its height', () => {
    const depth = 1;
    const height = 0.1;
    const speed = Math.sqrt(GRAVITY * (depth + height));
    const solver = new BoussinesqSolver(
      { nx: 2, xMin: 0, dx: 1, zEdges: uniformEdges(0, 60, 600), xBoundary: 'periodic' }, () => depth, { manning: 0, breaking: false },
    );
    const kappa = Math.sqrt((3 * height) / (4 * depth ** 3));
    for (let iz = 0; iz < solver.nz; iz += 1) {
      const eta = height / Math.cosh(kappa * (solver.zCenters[iz] - 10)) ** 2;
      for (let ix = 0; ix < solver.nx; ix += 1) {
        const i = iz * solver.nx + ix;
        solver.h[i] = depth + eta;
        solver.qz[i] = speed * eta;
      }
    }
    const crest = () => {
      let best = 0;
      for (let iz = 1; iz < solver.nz; iz += 1) if (solver.h[iz * 2] > solver.h[best * 2]) best = iz;
      const [a, b, c] = [solver.h[(best - 1) * 2], solver.h[best * 2], solver.h[(best + 1) * 2]];
      const shift = (0.5 * (a - c)) / (a - 2 * b + c);
      return { z: solver.zCenters[best] + shift * 0.1, height: b - depth };
    };
    while (solver.time < 2) solver.step(0.02);
    const start = { time: solver.time, ...crest() };
    while (solver.time < 2 + 20 / speed) solver.step(0.02);
    const end = crest();
    expect(Math.abs((end.z - start.z) / (solver.time - start.time) / speed - 1)).toBeLessThan(0.03);
    expect(Math.abs(end.height / height - 1)).toBeLessThan(0.05);
  }, 120_000);
});

describe('Boussinesq breaking', () => {
  /** A 10 s, 0.6 m wave from 5 m of water up a 1:40 plane beach, with Kennedy breaking at the plain-slope onset. */
  function planeBeach() {
    const depthAt = (_x: number, z: number) => (z < 60 ? 5 : 5 - (z - 60) / 40);
    const solver = new BoussinesqSolver(
      { nx: 2, xMin: 0, dx: 1, zEdges: uniformEdges(0, 280, 560), xBoundary: 'periodic' }, depthAt, { breaking: { onset: 0.65 } },
    );
    solver.addRelaxationZone({ weights: solver.zoneWeightsAlongZ(50, 0), target: airyTarget(0.3, 10, 5) });
    return { solver, depthAt };
  }

  it('breaks a shoaling wave where its height reaches 0.6–1.0 of the depth, never steeper than Miche before it breaks', () => {
    const { solver, depthAt } = planeBeach();
    const rows = solver.nz;
    const high = new Float64Array(rows).fill(-Infinity);
    const low = new Float64Array(rows).fill(Infinity);
    const broke = new Float64Array(rows);
    const touched = new Float64Array(rows);
    let finite = true;
    while (solver.time < 160) {
      solver.step(0.05);
      if (solver.time < 110) continue;
      for (let iz = 0; iz < rows; iz += 1) {
        const i = iz * solver.nx;
        const surface = solver.surfaceAt(i);
        finite &&= Number.isFinite(surface);
        high[iz] = Math.max(high[iz], surface);
        low[iz] = Math.min(low[iz], surface);
        if (solver.breakingStrength[i] > 0.3) broke[iz] = 1;
        // Breaking by eddy viscosity, or a crest high enough to switch to shallow water (a shock-captured front).
        if (solver.breakingStrength[i] > 0 || (solver.h[i] > 0.05 && solver.mask[i] === 0)) touched[iz] = 1;
      }
    }
    expect(finite).toBe(true);
    let onset = -1;
    for (let iz = 0; iz < rows; iz += 1) {
      if (solver.zCenters[iz] > 60 && broke[iz] > 0) {
        onset = iz;
        break;
      }
    }
    expect(onset).toBeGreaterThan(0);
    const depth = depthAt(0, solver.zCenters[onset]);
    expect((high[onset] - low[onset]) / depth).toBeGreaterThan(0.6);
    expect((high[onset] - low[onset]) / depth).toBeLessThan(1.0);
    const omega = (2 * Math.PI) / 10;
    for (let iz = 0; iz < onset; iz += 1) {
      if (touched[iz] > 0) continue;
      const d = depthAt(0, solver.zCenters[iz]);
      const k = airyWavenumber(omega, d);
      const limit = (0.142 * Math.tanh(k * d) * 2 * Math.PI) / k;
      expect(high[iz] - low[iz]).toBeLessThan(1.1 * limit);
    }
  }, 120_000);

  // The onset over the bed (canyon-beach-break, `KennedyOptions.onsetAt`): where it equals the solver's onset every cell
  // breaks exactly as without it; where it is lower the wave starts breaking seaward, deeper, on a gentler face.
  it('breaks exactly as before where the onset over the bed agrees, and further out where it is lower', () => {
    const run = (onsetAt?: (x: number, z: number) => number) => {
      const depthAt = (_x: number, z: number) => (z < 60 ? 5 : 5 - (z - 60) / 40);
      const solver = new BoussinesqSolver(
        { nx: 2, xMin: 0, dx: 1, zEdges: uniformEdges(0, 280, 560), xBoundary: 'periodic' }, depthAt, { breaking: { onset: 0.65, ...(onsetAt ? { onsetAt } : {}) } },
      );
      solver.addRelaxationZone({ weights: solver.zoneWeightsAlongZ(50, 0), target: airyTarget(0.3, 10, 5) });
      let outer = Infinity;
      while (solver.time < 120) {
        solver.step(0.05);
        if (solver.time < 80) continue;
        for (let iz = 0; iz < solver.nz; iz += 1) if (solver.breakingStrength[iz * solver.nx] > 0.3 && solver.zCenters[iz] > 60) outer = Math.min(outer, solver.zCenters[iz]);
      }
      return { solver, outer };
    };
    const plain = run();
    const same = run(() => 0.65);
    expect(Array.from(same.solver.h)).toEqual(Array.from(plain.solver.h));
    expect(Array.from(same.solver.breakingStrength)).toEqual(Array.from(plain.solver.breakingStrength));
    const lower = run(() => 0.45);
    expect(lower.outer).toBeLessThan(plain.outer - 5);
  }, 120_000);

  // The held break (canyon-hold, 2026-12-16, `holdBreak`): a held cell's onset is out of reach and no breaking age passes
  // into it from the side; freed, it is as it was. A device sends the changed cells' two fields.
  it('holds a cell\'s break and frees it again: the two fields rewritten, the cells listed once for a device, nothing without the fields', () => {
    const depthAt = () => 3;
    const grid = { nx: 6, xMin: 0, dx: 1, zEdges: uniformEdges(0, 8, 8), xBoundary: 'periodic' as const };
    const solver = new BoussinesqSolver(grid, depthAt, { breaking: { onset: 0.65, onsetAt: (x) => (x < 3 ? 0.65 : 0.4), joinAt: () => 0.5 } });
    const fields = solver.deviceLayout().breaking!;
    const onset = fields.onsetFactor!, join = fields.joinField!;
    const before = [Array.from(onset), Array.from(join)];
    expect([solver.breakHoldVersion, solver.breakChangedCount, solver.breakIsHeld(7)]).toEqual([0, 0, false]);
    solver.holdBreak(7, true);
    solver.holdBreak(10, true);
    solver.holdBreak(7, true);
    expect([solver.breakHoldVersion, Array.from(solver.breakChangedCells), solver.breakIsHeld(7), solver.breakIsHeld(8)]).toEqual([2, [7, 10], true, false]);
    // Its onset 20 times its own, and no less than the solver's; its join past any rise.
    expect([onset[7], onset[10], join[7], join[10]]).toEqual([HELD_ONSET, HELD_ONSET, HELD_JOIN, HELD_JOIN]);
    expect(before[0][10]).toBeCloseTo(0.4 / 0.65, 12);
    for (let i = 0; i < onset.length; i += 1) if (i !== 7 && i !== 10) expect([onset[i], join[i]]).toEqual([before[0][i], before[1][i]]);
    // A device takes them: the list is empty, and a cell changed again is listed again.
    solver.breakHoldTaken();
    expect([solver.breakChangedCount, solver.breakChangedOverflow]).toEqual([0, false]);
    solver.holdBreak(7, false);
    solver.holdBreak(7, false);
    expect([solver.breakHoldVersion, Array.from(solver.breakChangedCells), onset[7], join[7], solver.breakIsHeld(7)]).toEqual([3, [7], before[0][7], before[1][7], false]);
    solver.holdBreak(10, false);
    expect([Array.from(onset), Array.from(join)]).toEqual(before);
    // A sea without the two fields has no cell to hold.
    const plain = new BoussinesqSolver(grid, depthAt, { breaking: { onset: 0.65 } });
    plain.holdBreak(7, true);
    expect([plain.breakHoldVersion, plain.breakIsHeld(7)]).toEqual([0, false]);
  });

  it('keeps a held stretch of bed from breaking by itself, and breaks as before once it is freed', () => {
    const depthAt = (_x: number, z: number) => (z < 60 ? 5 : 5 - (z - 60) / 40);
    const solver = new BoussinesqSolver(
      { nx: 2, xMin: 0, dx: 1, zEdges: uniformEdges(0, 280, 560), xBoundary: 'periodic' }, depthAt, { breaking: { onset: 0.65, onsetAt: () => 0.65, joinAt: () => 0.5 } },
    );
    solver.addRelaxationZone({ weights: solver.zoneWeightsAlongZ(50, 0), target: airyTarget(0.3, 10, 5) });
    // Held from 60 m in to where the water is half a metre deep.
    const hold = (held: boolean) => { for (let iz = 0; iz < solver.nz; iz += 1) if (solver.zCenters[iz] > 60 && depthAt(0, solver.zCenters[iz]) > 0.5) for (let ix = 0; ix < solver.nx; ix += 1) solver.holdBreak(iz * solver.nx + ix, held); };
    const outer = (until: number) => {
      let out = Infinity;
      while (solver.time < until) {
        solver.step(0.05);
        for (let iz = 0; iz < solver.nz; iz += 1) if (solver.breakingStrength[iz * solver.nx] > 0.3 && solver.zCenters[iz] > 60 && depthAt(0, solver.zCenters[iz]) > 0.5) out = Math.min(out, solver.zCenters[iz]);
      }
      return out;
    };
    hold(true);
    expect(outer(100)).toBe(Infinity);
    hold(false);
    const freed = outer(130);
    expect(freed).toBeGreaterThan(60);
    expect(freed).toBeLessThan(240);
  }, 120_000);

  // A long straight crest breaks along its whole length at once, oblique or not: its parents behind the face carry the
  // same age as the cells beside it, so carrying the age from behind the face (breakingAge.ts) leaves it as it was.
  for (const degrees of [20, 40]) {
    it(`breaks an oblique shoaling wave at ${degrees}° where its height reaches 0.6–1.0 of the depth`, () => {
      const period = 10;
      const omega = (2 * Math.PI) / period;
      const angle = (degrees * Math.PI) / 180;
      // One along-shore wavelength wide in 50 columns (about 4 m at 20°, 2 m at 40°: at 4 m a 40° crest was too coarse to
      // steepen), so the periodic window holds an endless straight crest.
      const nx = 50;
      const dx = (2 * Math.PI) / (airyWavenumber(omega, 5) * Math.sin(angle)) / nx;
      const incident = angle;
      const depthAt = (_x: number, z: number) => (z < 60 ? 5 : 5 - (z - 60) / 40);
      const solver = new BoussinesqSolver(
        { nx, xMin: 0, dx, zEdges: uniformEdges(0, 280, 560), xBoundary: 'periodic' }, depthAt, { breaking: { onset: 0.65 } },
      );
      solver.addRelaxationZone({ weights: solver.zoneWeightsAlongZ(50, 0), target: airyTarget(0.3, period, 5, incident) });
      const rows = solver.nz;
      const high = new Float64Array(rows).fill(-Infinity);
      const low = new Float64Array(rows).fill(Infinity);
      const broke = new Float64Array(rows);
      let finite = true;
      while (solver.time < 160) {
        solver.step(0.05);
        if (solver.time < 110) continue;
        for (let iz = 0; iz < rows; iz += 1) {
          const i = iz * solver.nx;
          const surface = solver.surfaceAt(i);
          finite &&= Number.isFinite(surface);
          high[iz] = Math.max(high[iz], surface);
          low[iz] = Math.min(low[iz], surface);
          if (solver.breakingStrength[i] > 0.3) broke[iz] = 1;
        }
      }
      expect(finite).toBe(true);
      const onset = solver.zCenters.findIndex((z, iz) => z > 60 && broke[iz] > 0);
      expect(onset).toBeGreaterThan(0);
      const depth = depthAt(0, solver.zCenters[onset]);
      expect((high[onset] - low[onset]) / depth).toBeGreaterThan(0.6);
      expect((high[onset] - low[onset]) / depth).toBeLessThan(1.0);
    }, 900_000);
  }

  // A breaking event is carried with its wave (Kennedy et al. 2000: the age of the breaking event), from behind its front
  // face, never along its crest (breakingAge.ts): inherited from any neighbour, breaking ran along a crest as a fuse at
  // the grid's speed (the Padang Padang probes: about 90 % of a reef's onsets were inherited; it peeled at 2–5 times
  // phase matching). The face's downslope sets the way, not the flux, which runs seaward in a trough and in backwash.
  it('carries a breaking age from behind its front face to the cells ahead, never along its crest', () => {
    const depth = 3;
    const solver = new BoussinesqSolver({ nx: 20, xMin: 0, dx: 1, zEdges: uniformEdges(0, 40, 40), xBoundary: 'open' }, () => depth, { breaking: { onset: 0.65 } });
    const state = solver as unknown as {
      breakingStrength: Float64Array; breakingAge: Float64Array; rateH: Float64Array; halfEta: Float64Array; qx: Float64Array; qz: Float64Array;
      still: Float64Array; breakingTerms(dt: number): void;
    };
    // The still depth a step would have refreshed.
    state.still.fill(depth);
    /** One old breaking cell on a face sloping up toward (upX, upZ), every cell rising at 0.4 √(g h): past the end threshold (0.15), short of the onset (0.65). */
    const run = (upX: number, upZ: number, flowX = 0, flowZ = 0) => {
      state.rateH.fill(0.4 * Math.sqrt(GRAVITY * depth));
      for (let i = 0; i < state.halfEta.length; i += 1) {
        state.halfEta[i] = 0.05 * (upX * solver.xCenters[i % solver.nx] + upZ * solver.zCenters[Math.floor(i / solver.nx)]);
      }
      state.qx.fill(flowX);
      state.qz.fill(flowZ);
      state.breakingStrength.fill(0);
      state.breakingAge.fill(0);
      const centre = 20 * solver.nx + 10;
      state.breakingStrength[centre] = 1;
      state.breakingAge[centre] = 10;
      state.breakingTerms(0.01);
      return (dx: number, dz: number) => state.breakingStrength[centre + dz * solver.nx + dx];
    };
    // Running +z (the face sloping up toward −z): the cells ahead, and diagonally ahead, carry the event on.
    const shoreward = run(0, -1);
    expect(shoreward(0, 0)).toBeGreaterThan(0);
    expect(shoreward(0, 1)).toBeGreaterThan(0);
    expect(shoreward(-1, 1)).toBeGreaterThan(0);
    expect(shoreward(1, 1)).toBeGreaterThan(0);
    // Beside it along the crest, and behind it, nothing.
    expect(shoreward(-1, 0)).toBe(0);
    expect(shoreward(1, 0)).toBe(0);
    expect(shoreward(0, -1)).toBe(0);
    // The same face in backwash (the flux seaward): the face, not the flux, sets the way.
    const backwash = run(0, -1, 0, -1.5);
    expect(backwash(0, 1)).toBeGreaterThan(0);
    expect(backwash(0, -1)).toBe(0);
    expect(backwash(1, 0)).toBe(0);
    // Running −x (the face sloping up toward +x): along z is along the crest.
    const alongShore = run(1, 0);
    expect(alongShore(-1, 0)).toBeGreaterThan(0);
    expect(alongShore(1, 0)).toBe(0);
    expect(alongShore(0, 1)).toBe(0);
    expect(alongShore(0, -1)).toBe(0);
    // No face, no parent: only the breaking cell itself carries on.
    const flat = run(0, 0);
    expect(flat(0, 0)).toBeGreaterThan(0);
    expect(flat(0, 1)).toBe(0);
    expect(flat(1, 0)).toBe(0);
  });

  it('runs a breaking wave up a dry beach without negative depth or non-finite state', () => {
    const depthAt = (_x: number, z: number) => (z < 0 ? 4 : 4 - 0.05 * z);
    const solver = new BoussinesqSolver(
      { nx: 2, xMin: 0, dx: 1, zEdges: uniformEdges(-60, 120, 180), xBoundary: 'periodic' }, depthAt, { breaking: { onset: 0.65 } },
    );
    solver.addRelaxationZone({ weights: solver.zoneWeightsAlongZ(-20, -60), target: longWaveTarget(0.3, 10, 4) });
    let shallowest = Infinity;
    let highestWetZ = -Infinity;
    let finite = true;
    while (solver.time < 60) {
      solver.step(1 / 30);
      for (let i = 0; i < solver.h.length; i += 1) {
        finite &&= Number.isFinite(solver.h[i]) && Number.isFinite(solver.qz[i]);
        shallowest = Math.min(shallowest, solver.h[i]);
        if (solver.h[i] > 0.01) highestWetZ = Math.max(highestWetZ, solver.zCenters[Math.floor(i / solver.nx)]);
      }
    }
    expect(finite).toBe(true);
    expect(shallowest).toBeGreaterThanOrEqual(0);
    expect(highestWetZ).toBeGreaterThan(80);
  }, 60_000);

  it('never gains energy in a closed basin', () => {
    const depth = 2;
    const solver = new BoussinesqSolver(
      { nx: 2, xMin: 0, dx: 1, zEdges: uniformEdges(0, 40, 200), xBoundary: 'periodic' }, () => depth, { breaking: { onset: 0.65 } },
    );
    for (let iz = 0; iz < solver.nz; iz += 1) {
      for (let ix = 0; ix < solver.nx; ix += 1) solver.h[iz * solver.nx + ix] = depth + 0.3 * Math.cos((3 * Math.PI * solver.zCenters[iz]) / 40);
    }
    const start = solver.totalEnergy();
    let largest = start;
    while (solver.time < 60) {
      solver.step(1 / 30);
      largest = Math.max(largest, solver.totalEnergy());
    }
    expect(largest / start).toBeLessThan(1.005);
    expect(solver.totalEnergy()).toBeLessThan(start);
  }, 60_000);
});

// canyon-reef (2026-12-23): the faces across shore to third order (`SolverOptions.sharpCrests`), unlimited where the water
// disperses. Off by default; the straight Canyon map alone turns it on.
describe('the third-order faces across shore (sharpCrests)', () => {
  /** A steep solitary wave, 1 m high in 2.2 m of water, run `metres` on cells of `size` m: its height at the end, m, and its place. */
  const solitary = (size: number, sharpCrests: boolean | undefined, metres = 100) => {
    const depth = 2.2, height = 1, speed = Math.sqrt(GRAVITY * (depth + height));
    const solver = new BoussinesqSolver({ nx: 2, xMin: 0, dx: 1, zEdges: uniformEdges(0, 200, 200 / size), xBoundary: 'periodic' }, () => depth, { manning: 0, breaking: false, sharpCrests });
    const kappa = Math.sqrt((3 * height) / (4 * depth ** 3));
    for (let i = 0; i < solver.h.length; i += 1) {
      const eta = height / Math.cosh(kappa * (solver.zCenters[Math.floor(i / 2)] - 40)) ** 2;
      solver.h[i] = depth + eta;
      solver.qz[i] = speed * eta;
    }
    while (solver.time < metres / speed) solver.step(1 / 60);
    let best = 0;
    for (let row = 1; row < solver.nz; row += 1) if (solver.h[row * 2] > solver.h[best * 2]) best = row;
    return { height: solver.h[best * 2] - depth, z: solver.zCenters[best] };
  };

  it('keeps a steep crest that the limited faces cut down on the same cells, and moves it as fast', () => {
    const limited = solitary(1, undefined), sharp = solitary(1, true), fine = solitary(0.25, undefined);
    expect(solitary(1, false)).toEqual(limited);
    // The same wave on cells four times finer is what both are after; the third-order faces come closer to it
    // (over 100 m: 6.7 cm short of it with the limited faces, 4.3 cm with these).
    expect(fine.height - sharp.height).toBeLessThan(0.7 * (fine.height - limited.height));
    expect(sharp.height).toBeGreaterThan(limited.height + 0.02);
    expect(sharp.height).toBeLessThan(fine.height + 0.02);
    expect(Math.abs(sharp.z - fine.z)).toBeLessThan(1.5);
  }, 120_000);

  it('keeps a lake at rest over the straight Canyon map, dry shoreline included', () => {
    for (const canyonHeight of [1.4, 2.4]) {
      const spot = createSpot('canyon', 1, { canyonBed: 'b', canyonLine: 'reef', canyonHeight });
      const solver = new BoussinesqSolver({ nx: 40, xMin: -80, dx: 4, zEdges: uniformEdges(-300, 30, 110) }, spot.depthAt, { waterLevel: 0.3, breaking: { onset: 0.65 }, sharpCrests: true });
      const before = Float64Array.from(solver.h);
      for (let frame = 0; frame < 120; frame += 1) solver.step(1 / 15);
      let worst = 0;
      for (let i = 0; i < solver.h.length; i += 1) worst = Math.max(worst, Math.abs(solver.qx[i]), Math.abs(solver.qz[i]), Math.abs(solver.h[i] - before[i]));
      expect(worst).toBeLessThan(1e-9);
    }
  });

  it('runs a breaking wave up a dry beach without negative depth, non-finite state or a gain of energy at rest', () => {
    const solver = new BoussinesqSolver(
      { nx: 2, xMin: 0, dx: 1, zEdges: uniformEdges(-60, 120, 180), xBoundary: 'periodic' }, (_x, z) => (z < 0 ? 4 : 4 - 0.05 * z), { breaking: { onset: 0.32 }, sharpCrests: true },
    );
    solver.addRelaxationZone({ weights: solver.zoneWeightsAlongZ(-20, -60), target: longWaveTarget(0.5, 10, 4) });
    let shallowest = Infinity, finite = true, highest = 0;
    while (solver.time < 60) {
      solver.step(1 / 30);
      for (let i = 0; i < solver.h.length; i += 1) {
        finite &&= Number.isFinite(solver.h[i]) && Number.isFinite(solver.qz[i]);
        shallowest = Math.min(shallowest, solver.h[i]);
        highest = Math.max(highest, solver.h[i] + solver.bed[i] - solver.restLevel);
      }
    }
    expect(finite).toBe(true);
    expect(shallowest).toBeGreaterThanOrEqual(0);
    expect(highest).toBeLessThan(3);
    const basin = new BoussinesqSolver({ nx: 2, xMin: 0, dx: 1, zEdges: uniformEdges(0, 40, 200), xBoundary: 'periodic' }, () => 2, { breaking: { onset: 0.65 }, sharpCrests: true });
    for (let i = 0; i < basin.h.length; i += 1) basin.h[i] = 2 + 0.3 * Math.cos((3 * Math.PI * basin.zCenters[Math.floor(i / 2)]) / 40);
    const start = basin.totalEnergy();
    let largest = start;
    while (basin.time < 60) { basin.step(1 / 30); largest = Math.max(largest, basin.totalEnergy()); }
    expect(largest / start).toBeLessThan(1.005);
  }, 60_000);
});

describe('Boussinesq surf zone beds', () => {
  it('keeps a lake at rest over every spot, dry shoreline included, with breaking on', () => {
    const beds = {
      canyon: createSpot('canyon', 1), 'canyon with sandbars': createSpot('canyon', 1, { canyonBed: 'b' }), 'canyon of October': createSpot('canyon', 1, { canyonBed: 'old' }),
      pool: createSpot('pool', 1), 'pool with the straight reef': createSpot('pool', 1, { poolWaves: 'barrel' }),
    };
    for (const [name, spot] of Object.entries(beds)) {
      const solver = new BoussinesqSolver(
        { nx: 40, xMin: -80, dx: 4, zEdges: uniformEdges(-300, 30, 110) }, spot.depthAt, { waterLevel: 0.3, breaking: { onset: 0.65 } },
      );
      const initialDepth = Float64Array.from(solver.h);
      for (let frame = 0; frame < 120; frame += 1) solver.step(1 / 15);
      let largestFlow = 0;
      let depthChange = 0;
      for (let i = 0; i < solver.h.length; i += 1) {
        largestFlow = Math.max(largestFlow, Math.abs(solver.qx[i]), Math.abs(solver.qz[i]));
        depthChange = Math.max(depthChange, Math.abs(solver.h[i] - initialDepth[i]));
      }
      expect(largestFlow, name).toBeLessThan(1e-9);
      expect(depthChange, name).toBeLessThan(1e-9);
    }
  });

  it('follows the bed as the window slides across the Canyon\'s sandbars', () => {
    const spot = createSpot('canyon', 1, { canyonBed: 'b' });
    const solver = new BoussinesqSolver(
      { nx: 30, xMin: -200, dx: 4, zEdges: uniformEdges(-200, 20, 55), xBoundary: 'open' }, spot.depthAt, { waterLevel: 0.2, breaking: { onset: 0.65 } },
    );
    for (let move = 0; move < 40; move += 1) {
      solver.step(1 / 15);
      solver.shiftAlongShore(move % 3 === 2 ? -1 : 3);
    }
    solver.step(1 / 15);
    let largestFlow = 0;
    let stillError = 0;
    for (let i = 0; i < solver.h.length; i += 1) {
      largestFlow = Math.max(largestFlow, Math.abs(solver.qx[i]), Math.abs(solver.qz[i]));
      stillError = Math.max(stillError, Math.abs(solver.still[i] - Math.max(0, 0.2 - solver.bed[i])));
    }
    expect(solver.xCenters[0]).toBeGreaterThan(0);
    expect(largestFlow).toBeLessThan(1e-9);
    expect(stillError).toBe(0);
  });

  it('carries its breaking and predictor state with the water when the window slides', () => {
    const solver = new BoussinesqSolver(
      { nx: 20, xMin: 0, dx: 1, zEdges: uniformEdges(0, 40, 40), xBoundary: 'open' }, () => 3, { breaking: { onset: 0.65 } },
    );
    const state = solver as unknown as { breakingStrength: Float64Array; breakingAge: Float64Array; predictorX: Float64Array; predictorZ: Float64Array };
    for (let i = 0; i < solver.h.length; i += 1) {
      const column = i % solver.nx;
      state.breakingStrength[i] = column / 20;
      state.breakingAge[i] = column;
      state.predictorX[i] = column * 2;
      state.predictorZ[i] = column * 3;
    }
    solver.shiftAlongShore(3);
    const row = 5 * solver.nx;
    // The column that was 3 is now column 0, and so on; new columns start quiet.
    expect(state.breakingAge[row]).toBe(3);
    expect(state.breakingStrength[row + 4]).toBeCloseTo(7 / 20, 12);
    expect(state.predictorX[row + 10]).toBe(26);
    expect(state.predictorZ[row + 16]).toBe(57);
    expect(state.breakingAge[row + 19]).toBe(0);
    expect(state.predictorX[row + 17]).toBe(0);
  });

  it('moves a plunge zone with the water when the window slides', () => {
    const solver = new BoussinesqSolver({ nx: 20, xMin: 0, dx: 1, zEdges: uniformEdges(0, 40, 40), xBoundary: 'open' }, () => 3);
    solver.holdPlunge(10.5, 20.5, 0, 1, 0);
    const row = 20 * solver.nx;
    expect(solver.plungeHold[row + 10]).toBeGreaterThan(0);
    solver.shiftAlongShore(3);
    // The column that was 10 is now column 7.
    expect(solver.plungeHold[row + 7]).toBeGreaterThan(0);
    expect(solver.plungeHold[row + 10]).toBe(0);
  });
});


describe('Boussinesq open along-shore edges', () => {
  /** The Canyon's wall across both open edges, each 30 m (one half-width) from the axis: 8.2 m deep and a 0.34 slope there. */
  const canyonWalls = (x: number) => 3 + 14 * Math.exp(-(((x - 30) / 30) ** 2));
  const grid = { nx: 60, xMin: 0, dx: 1, zEdges: uniformEdges(0, 200, 50), xBoundary: 'open' as const };

  it('keeps a lake at rest over a bed sloping steeply across the open edges', () => {
    const solver = new BoussinesqSolver(grid, canyonWalls, { breaking: { onset: 0.65 } });
    const initialDepth = Float64Array.from(solver.h);
    for (let frame = 0; frame < 300; frame += 1) solver.step(1 / 30);
    let largestFlow = 0;
    let depthChange = 0;
    for (let i = 0; i < solver.h.length; i += 1) {
      largestFlow = Math.max(largestFlow, Math.abs(solver.qx[i]), Math.abs(solver.qz[i]));
      depthChange = Math.max(depthChange, Math.abs(solver.h[i] - initialDepth[i]));
    }
    expect(largestFlow).toBeLessThan(1e-9);
    expect(depthChange).toBeLessThan(1e-9);
  });

  it('stays bounded for 90 s while an oblique wave train leaves across a bed sloping steeply across the open edges', () => {
    const solver = new BoussinesqSolver(grid, canyonWalls, { breaking: false });
    const edgeDepth = canyonWalls(0);
    solver.addRelaxationZone({ weights: solver.zoneWeightsAlongZ(40, 0), target: longWaveTarget(0.5, 10, edgeDepth, (10 * Math.PI) / 180) });
    solver.addRelaxationZone({ weights: solver.zoneWeightsAlongZ(160, 200), target: calmTarget });
    // Twice the linear orbital speed a √(g/d) at the edges.
    const bound = 2 * 0.5 * Math.sqrt(GRAVITY / edgeDepth);
    let fastest = 0;
    while (solver.time < 90 && fastest < bound) {
      solver.step(1 / 30);
      for (let i = 0; i < solver.h.length; i += 1) {
        const speed = Math.hypot(solver.qx[i], solver.qz[i]) / solver.h[i];
        if (!(speed <= fastest)) fastest = speed;
      }
    }
    expect(fastest).toBeLessThan(bound);
    expect(solver.time).toBeGreaterThan(90 - 1e-9);
  }, 60_000);
});

describe('Boussinesq stability guards', () => {
  // The Reef's biggest seas pinned a thin dispersing cell's flux to its held neighbours' through the P/Q recovery,
  // and u = P/h ran away (hundreds of m/s in 0.5–3 m of water). FUNWAVE-TVD caps the Froude number where it
  // recovers the velocity (FroudeCap, 5–10; Shi et al. 2011, CACR-11-04).
  it('caps a wet cell\'s speed at ten times its shallow-water wave speed', () => {
    const grid = { nx: 12, xMin: 0, dx: 1, zEdges: uniformEdges(0, 40, 40), xBoundary: 'open' as const };
    const solver = new BoussinesqSolver(grid, () => 4, { manning: 0, breaking: false });
    const cell = solver.cellIndex(6.5, 20.5);
    // 100 m/s in 4 m of water, where ten wave speeds are 62.6 m/s.
    solver.qx[cell] = 4 * 100;
    solver.step(1e-4);
    const limit = 10 * Math.sqrt(GRAVITY * solver.h[cell]);
    expect(Math.hypot(solver.qx[cell], solver.qz[cell]) / solver.h[cell]).toBeLessThanOrEqual(limit * (1 + 1e-9));
    expect(solver.froudeCaps).toBe(1);
  });

  // FUNWAVE-TVD's cap never sees a cell under its 1 cm wet depth (MinDepth); the solver's friction governs those.
  it('leaves water under a centimetre deep uncapped', () => {
    const grid = { nx: 12, xMin: 0, dx: 1, zEdges: uniformEdges(0, 40, 40), xBoundary: 'open' as const };
    const solver = new BoussinesqSolver(grid, () => 0.005, { manning: 0, breaking: false });
    const cell = solver.cellIndex(6.5, 20.5);
    // 20 m/s in 5 mm of water: nine times the cap of 2.2 m/s, but too thin to count.
    solver.qx[cell] = 0.005 * 20;
    solver.step(1e-6);
    expect(solver.froudeCaps).toBe(0);
  });
});

// 2026-12-27: `viscosity` and `plungeHold` lay outside the kernels' memory, so their cells above 0 were looked for one by one in JavaScript, in every step, and nothing said so.
describe('the list of the cells above 0 (listPositive)', () => {
  /** A step on the processor and one that a device took, with white water and a plunge zone in both; what `listPositive` was asked for and what it answered. */
  const stepped = (fields: SeaFields | undefined) => {
    const solver = new BoussinesqSolver({ nx: 24, xMin: 0, dx: 1, zEdges: uniformEdges(0, 50, 50), xBoundary: 'periodic' }, () => 2, { breaking: { onset: 0.35 }, fields });
    const asked = vi.spyOn(solver as unknown as { listPositive(field: Float64Array): number | undefined }, 'listPositive');
    solver.holdPlunge(12, 20, 0, 1, 1.5);
    const zone = [...solver.plungeHold];
    solver.step(1 / 60);
    [3, 400, 401, 1199].forEach((cell, n) => { solver.viscosity[cell] = 1.5 + n; });
    solver.adoptDeviceStep(1 / 60);
    return { solver, zone, calls: asked.mock.calls.map(([field], n) => ({ field, answer: asked.mock.results[n].value as number | undefined })) };
  };

  it('is the kernels\' for every field asked for, and changes no digit', () => {
    const fields = SeaFields.for(24 * 50)!, fast = stepped(fields), plain = stepped(undefined);
    expect(new Set(fast.calls.map(({ field }) => field))).toEqual(new Set([fast.solver.viscosity, fast.solver.plungeHold]));
    for (const { field, answer } of fast.calls) {
      expect(fields.hold(field)).toBe(true);
      expect(answer).toBeGreaterThan(0);
    }
    expect(plain.calls.map(({ answer }) => answer)).toEqual(fast.calls.map(() => undefined));
    expect(fast.zone.some((hold) => hold > 0)).toBe(true);
    expect(fast.solver.maxStableStep()).toBe(plain.solver.maxStableStep());
    expect(fast.solver.plungeVersion).toBe(plain.solver.plungeVersion);
    for (const field of ['h', 'qx', 'qz', 'viscosity', 'plungeHold'] as const) expect([...fast.solver[field]]).toEqual([...plain.solver[field]]);
  });
});

// One water a step (2026-12-27, docs/research/m1-30fps-2026-12-25/ONE-WATER.md): in Big waves the friction of the deep white water, and of the row beside the tank's seaward wall, had the whole sea
// stepped in two parts, though the slow water there leaves the shortest ripple room for far more.
describe('the parts of a step (frictionByCell)', () => {
  const STEP = 1 / 60;
  /** The eddy viscosity of which one step of 1/60 s over 1 m bears `share` times the old limit. */
  const eddy = (share: number) => (share * 0.2) / STEP;
  /** Rows 3.9 m deep and columns 1 m wide, as at the Canyon tank's seaward end, 7.9 m deep; the zone over the first 60 m writes `target` over the water. */
  const tank = (frictionByCell: boolean, target: (x: number, z: number, t: number, out: WaterTarget) => void = calmTarget, depth: (x: number, z: number) => number = () => 7.9) => {
    const solver = new BoussinesqSolver({ nx: 24, xMin: 0, dx: 1, zEdges: uniformEdges(0, 195, 50), xBoundary: 'periodic' }, depth, { breaking: { onset: 0.35 }, frictionByCell });
    solver.addRelaxationZone({ weights: solver.zoneWeightsAlongZ(60, 0), target });
    return solver;
  };
  const both = () => [tank(false), tank(true)];
  /** The parts each takes with one white cell, (`row`, 12), `depth` m deep with a current of `speed` m/s along shore, its friction `share` of the old limit until now. */
  const parts = (solvers: BoussinesqSolver[], { share, depth, speed = 0, row = 25 }: { share: number; depth: number; speed?: number; row?: number }) => solvers.map((solver) => {
    const cell = row * solver.nx + 12;
    solver.h.fill(5);
    solver.qx.fill(0);
    solver.h[cell] = depth;
    solver.qx[cell] = speed * depth;
    for (const field of [solver.viscosity, solver.breakingStrength]) field.fill(0);
    solver.breakingStrength[cell] = share > 0 ? 0.5 : 0;
    solver.viscosity[cell] = eddy(share);
    solver.adoptDeviceStep(0);
    return solver.stepParts(STEP);
  });
  /** Courant x + Courant z + 2 x the friction number in water `depth` m deep with that current and the most friction there can be, 0.3 h √(g h) m²/s. */
  const most = (depth: number, speed: number) => { const c = Math.sqrt(GRAVITY * depth); return ((speed + c) / 1 + c / 3.9 + 2 * 0.3 * depth * c) * STEP; };

  it('takes one part where a white cell bears the most friction its depth allows, in the open and beside the wall, whatever it had until now', () => {
    const solvers = both();
    for (const row of [25, 0]) for (const speed of [0, 5]) {
      // How deep a white cell may be: 7.7 m at rest, 7.1 m in a current of 5 m/s.
      let depth = 5;
      while (most(depth, speed) < 0.85) depth += 0.01;
      expect(depth).toBeGreaterThan(speed ? 7 : 7.6);
      expect(depth).toBeLessThan(speed ? 7.3 : 7.8);
      for (const share of [1.01, 1.6]) {
        expect(parts(solvers, { share, depth: depth - 0.02, speed, row })).toEqual([2, 1]);
        expect(parts(solvers, { share, depth: depth + 0.02, speed, row })).toEqual([2, 2]);
      }
      // What needs one part today isn't looked at, and none gets more than today.
      expect(parts(solvers, { share: 0.99, depth: 9, speed, row })).toEqual([1, 1]);
      expect(parts(solvers, { share: 4.5, depth: 9, speed, row })).toEqual([5, 2]);
      expect(parts(solvers, { share: 1.01, depth: 20, speed, row })).toEqual([2, 2]);
    }
    // Down to 5.46 m the most there is stays within the old limit: one part, however fast the water.
    expect(0.3 * 5.45 * Math.sqrt(GRAVITY * 5.45) * STEP).toBeLessThan(0.2);
    expect(parts(solvers, { share: 1.01, depth: 5.4, speed: 18 })).toEqual([2, 1]);
  });

  it('counts the water beside a white cell, whose age it may take over, and water rising towards its own onset, but none that is calm', () => {
    const solver = tank(true), { nx } = solver, cell = 25 * nx + 12;
    /** The parts with a white cell in 5 m of water that asks for two today, and `water` done to the rest. */
    const asked = (water: () => void) => {
      solver.h.fill(5); solver.qx.fill(0); solver.qz.fill(0);
      solver.breakingStrength.fill(0); solver.viscosity.fill(0);
      solver.breakingStrength[cell] = 0.5; solver.viscosity[cell] = eddy(1.1);
      water();
      solver.adoptDeviceStep(0);
      return solver.stepParts(STEP);
    };
    expect(asked(() => {})).toBe(1);
    // A hole in the bed, 3.5 m deeper than the 4.4 m all round, under a level surface: beside the white cell, and two cells from it.
    const hole = (cells: number): number => {
      const row = 25 + Math.round(cells / nx), column = 12 + cells - nx * Math.round(cells / nx), dug = tank(true, calmTarget, (x, z) => (Math.floor(z / 3.9) === row && Math.floor(x) === column ? 7.9 : 4.4));
      for (let i = 0; i < dug.h.length; i += 1) dug.h[i] = 0.6 - dug.bed[i];
      dug.breakingStrength[cell] = 0.5; dug.viscosity[cell] = eddy(1.1);
      dug.adoptDeviceStep(0);
      expect(dug.h[cell + cells]).toBeCloseTo(8.5, 9);
      return dug.stepParts(STEP);
    };
    for (const beside of [1, -1, nx, -nx, nx + 1, nx - 1, 1 - nx, -1 - nx]) expect(hole(beside), `${beside}`).toBe(2);
    for (const further of [2, -2, 2 * nx, -2 * nx]) expect(hole(further), `${further}`).toBe(1);
    // Far from it the water deepens evenly to 8.5 m, over a bed 7.9 m down, and there the flow alone makes it rise, at `share` of its onset, 0.35 √(g 7.9) m/s, over eight rows. At 1.4 times the
    // onset the friction it gives itself is too much for one part; well under it, or falling, it isn't.
    const deepens = () => { for (let i = 0; i < solver.h.length; i += 1) { const on = Math.max(0, Math.min(1, (Math.floor(i / nx) - 27) / 12)); if (on > 0) solver.h[i] = 5 + 3.5 * on * on * (3 - 2 * on); } };
    const rising = (share: number) => () => { deepens(); for (let i = 27 * nx; i < solver.h.length; i += 1) solver.qz[i] = share * 0.35 * Math.sqrt(GRAVITY * 7.9) * 3.9 * Math.max(0, Math.min(8, 48 - Math.floor(i / nx))); };
    expect(asked(deepens)).toBe(1);
    expect(asked(rising(0.6))).toBe(1);
    expect(asked(rising(1.4))).toBe(2);
    expect(asked(rising(-1.4))).toBe(1);
    // Of its own accord water fills a trough, too: one column 1 m lower than those beside it, in the middle or where the columns wrap.
    for (const column of [12, 0, 1, nx - 1]) expect(asked(() => { deepens(); for (const beside of [1, 2, nx - 1, nx - 2]) solver.h[44 * nx + ((column + beside) % nx)] += 1; }), `${column}`).toBe(2);
  });

  it('keeps its parts where the water\'s own speed asks for them, and never takes more than before', () => {
    const solvers = both();
    // 40 m/s over 1 m: a Courant number of 0.78 where 0.45 is allowed.
    expect(parts(solvers, { share: 2, depth: 5, speed: 40 })).toEqual([2, 2]);
    expect(parts(solvers, { share: 0, depth: 5, speed: 40 })).toEqual([2, 2]);
  });

  /**
   * `steps` sixtieths of a second of a sea 8 x 20 m on 1 m cells: for each the parts the old rule asks for, those it takes, and the largest sum of Courant x + Courant z + 2 x friction in it with the
   * friction it worked out for itself (none: every cell's friction stayed within the old limit). `elsewhere`: the friction, m²/s, of white water in the rest of a larger sea in the step before.
   */
  const followed = (still: number, onset: number, water: (row: number) => { h: number; qz: number }, steps: number, elsewhere = 0) => {
    const solver = new BoussinesqSolver({ nx: 8, xMin: 0, dx: 1, zEdges: uniformEdges(0, 20, 20), xBoundary: 'periodic' }, () => still, { breaking: { onset }, frictionByCell: true, sharpCrests: true });
    for (let i = 0; i < solver.h.length; i += 1) ({ h: solver.h[i], qz: solver.qz[i] } = water(i >> 3));
    solver.viscosityPeak = elsewhere;
    return Array.from({ length: steps }, () => {
      const asked = cflSubsteps(STEP, solver.maxStableStep()), taken = solver.stepParts(STEP), h = solver.h.slice(), qx = solver.qx.slice(), qz = solver.qz.slice();
      solver.step(STEP);
      let sum = 0;
      for (let i = 0; i < h.length; i += 1) {
        if (!(solver.viscosity[i] * STEP > 0.2)) continue;
        sum = Math.max(sum, (2 * Math.sqrt(GRAVITY * h[i]) + (Math.abs(qx[i]) + Math.abs(qz[i])) / h[i] + 2 * solver.viscosity[i]) * STEP);
      }
      return { asked, taken, sum };
    });
  };
  /** How many steps went through in one part where the old rule asks for more; none of them may have passed the limit inside. */
  const through = (steps: ReturnType<typeof followed>, name: string): number => steps.reduce((count, { asked, taken, sum }, k) => {
    if (asked === 1 || taken > 1) return count;
    expect(sum, `${name}, step ${k}`).toBeLessThanOrEqual(0.85);
    return count + 1;
  }, 0);
  /** A bore `step` m high over `depth` - `step` m of water, its front `wide` m long, its water at `speed` m/s; `led`: the water behind it slackens to nothing over four rows. */
  const bore = ({ depth, step, wide, speed, onset, led = false }: { depth: number; step: number; wide: number; speed: number; onset: number; led?: boolean }, steps: number) =>
    followed(depth - step, onset, (row) => { const behind = Math.max(0, Math.min(1, (10 - row) / wide)), h = depth - step + behind * step; return { h, qz: h * behind * speed * (led ? [1, 0, 0.3, 0.6][row] ?? 1 : 1) }; }, steps);
  /** White water at the seaward wall, which asks for two parts; far from it row 14 stands `lower` m under the two rows on either side, and their water runs away from it at `apart` m²/s, or towards it from the rows beyond at `further`. */
  const trough = ({ lower, apart, further }: { lower: number; apart: number; further: number }, steps: number) =>
    followed(4, 0.65, (row) => {
      const side = row - 14;
      if (Math.abs(side) <= 2) return { h: 8.3 + (side ? lower : 0), qz: Math.sign(side) * (Math.abs(side) === 1 ? apart : further) };
      return { h: row < 5 ? 6 : row < 10 ? 6 + (row - 4) * 0.46 : 8.3, qz: row < 3 ? -9 : 0 };
    }, steps);

  // Codex, 2026-12-31 (review-repairs-astra.md, finding 4): the parts were chosen by the friction of the part before, 0.78 in its fourth step; the step's own rise took row 8's viscosity from 7.6 to
  // 20.1 m²/s and its sum to 1.0005.
  // What a bore holds is how white water and the cells beside it count: it passes as well with the rise of all other cells left out, which the three tests after it catch.
  it('lets no bore through whose own friction passes the limit where the old rule asks for two parts', () => {
    const fourth = bore({ depth: 7.6, step: 3.7, wide: 2, speed: 3, onset: 0.65, led: true }, 4)[3];
    expect(fourth.asked).toBe(2);
    expect(fourth.taken).toBe(2);
    let let1 = 0;
    for (const onset of [0.2, 0.32, 0.65]) for (const depth of [6, 7, 7.6, 8.5]) for (const step of [1.5, 3.7]) for (const speed of [1.5, 3]) for (const wide of [1, 2, 4]) let1 += through(bore({ depth, step, wide, speed, onset }, 24), JSON.stringify({ onset, depth, step, speed, wide }));
    // And it still lets many through.
    expect(let1).toBeGreaterThan(140);
  });

  // Codex, 2026-12-31 (cures-look, finding 3): the row was falling at 5.6 m/s by its flow, the step's own flux filled it at 5.7 m/s, and it turned white with a sum of 1.06 in a step taken in one part.
  it('nor a trough that fills within the step, though its water runs apart when the parts are chosen', () => {
    const second = trough({ lower: 1.2, apart: 6, further: -6 }, 2)[1];
    expect(second.asked).toBe(2);
    expect(second.taken).toBe(2);
    let let1 = 0;
    for (const lower of [0.1, 0.4, 0.8, 1.2, 1.6]) for (const apart of [-3, 0, 3, 6]) for (const further of [-6, 0, 6]) let1 += through(trough({ lower, apart, further }, 8), JSON.stringify({ lower, apart, further }));
    expect(let1).toBeGreaterThan(20);
  });

  it('nor level water whose flow turns sharply from row to row', () => {
    const jets = (flows: number[]) => followed(4, 0.65, (row) => ({ h: 9, qz: flows[row - 12] ?? 0 }), 1, 13)[0];
    // In one part each would pass 1 (1.04 to 1.17): by its flow the row that turns white rises at 4.0 m/s, just under its onset; the step makes it 5.3 to 5.8.
    for (const flows of [[0, -4, -8, -8, -10], [-4, -8, -8, -2, -7], [3, 3, -1, -5, -5], [0, 8, 9, 8, 3]]) expect(jets(flows), `${flows}`).toMatchObject({ asked: 2, taken: 2 });
    for (const flows of [[0, 0, 0, 0, 0], [1, 2, 2, 1, 0], [-1, 0, 1, 2, 2]]) expect(jets(flows), `${flows}`).toMatchObject({ asked: 2, taken: 1, sum: 0 });
  });

  it('nor water that runs against a wall; what only runs along beside one costs nothing', () => {
    // By its flow the wall's row rises at 6.0 m/s, 1.15 times its onset, and bears that; the step makes it 6.7, and its sum 1.1.
    expect(followed(6.6, 0.65, () => ({ h: 9, qz: -6 }), 1, 13)[0]).toMatchObject({ asked: 2, taken: 2 });
    // The first four rows of a Big wave at the Canyon tank's seaward wall (second 14 of Big 2, 31 December): row 1 rises at 1.1 m/s, a third of its onset.
    const solver = tank(true), rows = [[9.27, 11.7], [9.1, 10.2], [8.85, 8.1], [8.56, 5.6], [8.25, 3.2], [7.9, 0]];
    for (let i = 0; i < solver.h.length; i += 1) [solver.h[i], solver.qz[i]] = rows[Math.min(5, Math.floor(i / solver.nx))];
    solver.viscosityPeak = eddy(1.1);
    expect(cflSubsteps(STEP, solver.maxStableStep())).toBe(2);
    expect(solver.stepParts(STEP)).toBe(1);
  });

  it('steps a Big swell past the seaward wall in one part, where its troughs asked for two, and no ripple grows there', () => {
    const swell = longWaveTarget(2, 14, 7.9);
    const run = (frictionByCell: boolean) => {
      const solver = tank(frictionByCell, swell);
      // It dies away before it steepens towards breaking, which would ask for two parts by itself.
      solver.addRelaxationZone({ weights: solver.zoneWeightsAlongZ(60, 120), target: calmTarget });
      // A ripple of up to 1 mm in every cell, from chance.
      let chance = 7;
      for (let i = 0; i < solver.h.length; i += 1) solver.h[i] += 1e-3 * ((chance = (Math.imul(chance, 1664525) + 1013904223) >>> 0) / 2 ** 31 - 1);
      let twice = 0, hardest = 0;
      while (solver.time < 70 - 1e-9) {
        if (solver.stepParts(STEP) > 1) twice += 1;
        solver.step(STEP);
        for (let ix = 0; ix < solver.nx; ix += 1) hardest = Math.max(hardest, solver.viscosity[ix] * STEP);
      }
      let ripple = 0;
      for (let iz = 0; iz < solver.nz; iz += 1) for (let ix = 0; ix < solver.nx; ix += 1) ripple = Math.max(ripple, Math.abs(solver.h[iz * solver.nx + ix] - solver.h[iz * solver.nx]));
      return { solver, twice, hardest, ripple };
    };
    const old = run(false);
    const one = run(true);
    // The first row's friction really is over the old limit, trough after trough.
    expect(old.hardest).toBeGreaterThan(0.22);
    expect(one.hardest).toBeGreaterThan(0.22);
    expect(old.twice).toBeGreaterThan(100);
    expect(one.twice).toBe(0);
    expect(one.ripple).toBeLessThan(1e-4);
    let apart = 0;
    for (let i = 0; i < one.solver.h.length; i += 1) apart = Math.max(apart, Math.abs(one.solver.h[i] - old.solver.h[i]));
    expect(apart).toBeLessThan(0.1);
  }, 120_000);
});
