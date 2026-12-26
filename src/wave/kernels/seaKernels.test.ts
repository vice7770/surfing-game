import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { AdvectionStencil } from '../AdvectionStencil';
import { AerationField } from '../AerationField';
import { FoamField } from '../FoamField';
import { ShallowWaterSolver, stretchedEdges } from '../ShallowWaterSolver';
import { SeaFields, type SeaKernels } from './SeaFields';
import { SEA_KERNELS, SEA_KERNELS_BUILD } from './seaKernelsWasm';

/** A small deterministic generator, so a failure repeats. */
function random(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

/** The first place two arrays' bits part, or −1 (any NaN is a NaN: no reader tells one from another). */
function parts(a: ArrayLike<number>, b: ArrayLike<number>): number {
  if (a.length !== b.length) return 0;
  for (let i = 0; i < a.length; i += 1) if (!Object.is(a[i], b[i])) return i;
  return -1;
}

/** The smallest number there is above 0. */
const DENORMAL = 5e-324;

/** Whether the module has a function its C has: a new one is missing until scripts/build-sea-kernels.mjs has run, and its tests wait. */
const has = (...names: (keyof SeaKernels)[]) => { const kernels = SeaFields.for(16)?.kernels; return kernels !== undefined && names.every((name) => kernels[name] !== undefined); };
/** The same memory without these functions, as in a module that does not have them yet. */
const without = (fields: SeaFields, ...names: (keyof SeaKernels)[]) => Object.assign(fields, { kernels: { ...fields.kernels, ...Object.fromEntries(names.map((name) => [name, undefined])) } });

/** The same water with the foam and air carried on it: in the kernels' memory, or in ordinary arrays. */
function sea(nx: number, fields?: SeaFields) {
  const solver = new ShallowWaterSolver({ nx, xMin: -20, dx: 1.5, zEdges: stretchedEdges(-60, 30, -20, 1, 4), xBoundary: 'open' }, (_x, z) => 3 - z / 12, fields ? { fields } : {});
  const foam = new FoamField(solver, { dense: 4, residual: 6 });
  const air = new AerationField(solver, { period: 12 });
  return { solver, foam, air, stencil: new AdvectionStencil() };
}

// docs/research/sea-step-2026-12-24: the kernels do the TypeScript's arithmetic two cells at a time. The surfer reads the air
// and the page draws the foam, so neither may move by a bit: both are stepped on the same scrambled water, with dry and almost
// dry cells, currents that cross several rows a step, ±0, rows with and without foam, breaking and drift, and water that is not
// finite, on an even and an odd number of columns (an odd row's last pair is its last cell and the one before it again).
describe('the sea\'s kernels', () => {
  for (const nx of [24, 25]) {
    for (const [drifts, swept] of [[false, true], [true, true], [true, false]] as const) {
      it.skipIf(swept && !has('foam_sweep', 'air_sweep'))(`carry the foam and the air, and scan the water, to the bit (${nx} columns, ${drifts ? 'drifting foam' : 'no drift'}, ${swept ? 'in one sweep' : 'row by row'})`, () => {
        const size = nx * (stretchedEdges(-60, 30, -20, 1, 4).length - 1);
        const fields = SeaFields.for(size)!;
        if (!swept) without(fields, 'foam_sweep', 'air_sweep');
        const [plain, fast] = [sea(nx), sea(nx, fields)];
        const { nz } = plain.solver;
        expect(fast.solver.nz * nx).toBe(size);
        expect(fields.hold(fast.solver.h, fast.foam.dense, fast.air.air)).toBe(true);
        const next = random(nx + (drifts ? 100 : 0));
        const strengths = [new Float64Array(size), fields.f64(size)];
        const drawn = new Float64Array(size);
        const drift = [new Float64Array(size), fields.f64(size)];
        for (let i = 0; i < size; i += 1) drift[0][i] = drift[1][i] = [0, -0.2, Number.NaN, 0.4, 30][Math.floor(next() * 5)] * (i < size / 2 ? 1 : 0.1);
        if (drifts) [plain, fast].forEach((s, k) => s.foam.setDrift(drift[k]));
        let carriedRows = 0;
        for (let step = 0; step < 60; step += 1) {
          const wild = step % 20 === 19;
          for (let i = 0; i < size; i += 1) {
            const roll = next();
            const speed = step % 3 === 0 ? 120 : 3;
            const h = roll < 0.1 ? 0 : roll < 0.13 ? 0.01 : roll < 0.16 ? 0.012 : 0.05 + 3 * next();
            const row = Math.floor(i / nx);
            const breaks = (row + step) % 5 === 0 && next() < 0.3 ? next() : 0;
            const odd = next();
            const values = { h: wild && roll > 0.999 ? Number.NaN : h, qx: roll < 0.3 ? -0 : odd < 0.05 ? DENORMAL : (next() - 0.5) * speed, qz: wild && roll > 0.998 ? Infinity : (next() - 0.5) * speed };
            for (const { solver } of [plain, fast]) {
              solver.h[i] = values.h;
              solver.qx[i] = values.qx;
              solver.qz[i] = values.qz;
            }
            // Breaking so weak that its foam is a denormal, or none at all.
            strengths[0][i] = strengths[1][i] = breaks > 0 && odd < 0.1 ? DENORMAL : breaks === 0 && odd < 0.1 ? -0 : wild && odd > 0.999 ? Number.NaN : breaks;
            drawn[i] = next() < 0.5 ? breaks : breaks * next();
            if (odd > 0.98 && step % 7 === 3) {
              for (const { foam, air } of [plain, fast]) {
                foam.residual[i] = odd > 0.99 ? DENORMAL : -0;
                air.turbulence[i] = air.air[i] = odd > 0.99 ? DENORMAL : -0;
              }
            }
          }
          const splash = Math.floor(next() * size);
          const dt = [1 / 60, 0.01, 0.2][step % 3];
          [plain, fast].forEach(({ solver, foam, air, stencil }, k) => {
            foam.addSplash(solver.xCenters[splash % nx], solver.zCenters[Math.floor(splash / nx)], 0.05);
            // Now and then the air finds its own departures, and now and then all of it has gone.
            foam.update(dt, strengths[k], step % 4 === 3 ? undefined : stencil, step % 2 === 0 ? drawn : undefined);
            for (let n = 0; n < foam.breakingCount; n += 1) {
              const cell = foam.breakingCells[n];
              air.addBore(cell, foam.dissipation[cell], solver.h[cell] * 0.4, dt);
              if (n % 2 === 0) air.stir(cell, strengths[k][cell], dt);
            }
            air.update(dt, stencil);
          });
          expect(plain.solver.maxStableStep(), `step ${step}`).toBe(fast.solver.maxStableStep());
          expect([fast.foam.sourceCount, fast.foam.breakingCount]).toEqual([plain.foam.sourceCount, plain.foam.breakingCount]);
          for (const name of ['dense', 'residual', 'source', 'dissipation'] as const) expect(parts(fast.foam[name], plain.foam[name]), `${name} at step ${step}`).toBe(-1);
          for (const name of ['sourceCells', 'breakingCells'] as const) expect(parts(fast.foam[name], plain.foam[name]), `${name} at step ${step}`).toBe(-1);
          for (const name of ['air', 'depth', 'turbulence'] as const) expect(parts(fast.air[name], plain.air[name]), `${name} at step ${step}`).toBe(-1);
          for (let row = 0; row < nz; row += 1) if (plain.foam.dense.subarray(row * nx, (row + 1) * nx).some((v) => v > 0)) carriedRows += 1;
          if (wild) {
            for (const { foam, air } of [plain, fast]) for (const field of [foam.dense, foam.residual, air.air, air.depth, air.turbulence]) field.fill(0);
          }
        }
        expect(fields.ran).toEqual({ water: 60, foam: 60, air: 60, snapshot: 0 });
        // The case is worth something: foam in some rows and none in others.
        expect(carriedRows).toBeGreaterThan(60);
        expect(carriedRows).toBeLessThan(60 * nz);
      });
    }
  }

  // The sweeps leave out the columns nothing can reach. Foam and air in patches on a wide sea: rows worked in part, rows left out, and
  // rows worked whole because some cell far from the patch departs too far to be sure, now and then right out of the patch.
  for (const nx of [61, 64]) {
    it.skipIf(!has('foam_sweep', 'air_sweep'))(`carry foam and air in patches to the bit, working only the columns they can reach (${nx} columns)`, () => {
      const size = nx * (stretchedEdges(-60, 30, -20, 1, 4).length - 1);
      const [plain, fast] = [sea(nx), sea(nx, SeaFields.for(size)!)];
      const { nz } = plain.solver;
      const next = random(nx);
      const drift = [new Float64Array(size), fast.solver.fields!.f64(size)];
      const [strength, fastStrength] = [new Float64Array(size), fast.solver.fields!.f64(size)];
      const rows = { part: 0, none: 0, whole: 0 };
      let far = 0;
      for (let step = 0; step < 80; step += 1) {
        const dt = step % 4 === 3 ? 0.05 : 1 / 60;
        // The patch: some columns from `left` on, at either edge now and then, over a third of the rows.
        const left = [0, nx - 6, Math.floor(next() * nx)][step % 3];
        const low = Math.floor(next() * nz);
        for (let i = 0; i < size; i += 1) {
          const roll = next();
          const [column, row] = [i % nx, Math.floor(i / nx)];
          const h = roll < 0.05 ? 0 : roll < 0.07 ? 0.01 : 0.5 + 3 * next();
          let [qx, qz] = [(next() - 0.5) * 8 * h, (next() - 0.5) * 8 * h];
          // Far too fast for the row's quick test, straight out of the patch; or water that is not finite.
          if (roll > 0.9995 && h > 0.01) { qx = ((column - left) * 1.5 * h) / dt; qz = 0; if (Math.abs(column - left) > 12) far += 1; }
          if (roll > 0.9993 && roll < 0.9995 && step % 5 === 0) [qx, qz] = [[Number.NaN, qz], [qx, Infinity], [Infinity, qz]][Math.floor(next() * 3)];
          const patch = column >= left && column < left + 6 && row >= low && row < low + nz / 3;
          const breaks = patch && next() < 0.3 ? next() : next() < 0.0005 ? DENORMAL * (next() < 0.5 ? 1 : 2 ** 1000) : 0;
          const drifts = [0, -0.3, Number.NaN, 0.8, 2][Math.floor(next() * 5)];
          for (const { solver } of [plain, fast]) { solver.h[i] = h; solver.qx[i] = qx; solver.qz[i] = qz; }
          strength[i] = fastStrength[i] = breaks;
          drift[0][i] = drift[1][i] = drifts;
        }
        [plain, fast].forEach(({ solver, foam, air, stencil }, k) => {
          foam.setDrift(step % 2 === 0 ? drift[k] : undefined);
          if (step % 8 === 0) for (const field of [foam.dense, foam.residual, air.air, air.depth, air.turbulence]) field.fill(0);
          if (step % 8 === 1) foam.residual[Math.floor(size / 2)] = air.air[Math.floor(size / 3)] = -0;
          foam.update(dt, k === 0 ? strength : fastStrength, stencil);
          for (let n = 0; n < foam.breakingCount; n += 1) {
            const cell = foam.breakingCells[n];
            air.addBore(cell, foam.dissipation[cell], solver.h[cell] * 0.4, dt);
            if (n % 2 === 0) air.stir(cell, 0.5, dt);
          }
          air.update(dt, stencil);
        });
        for (const name of ['dense', 'residual', 'source'] as const) expect(parts(fast.foam[name], plain.foam[name]), `${name} at step ${step}`).toBe(-1);
        for (const name of ['air', 'depth', 'turbulence'] as const) expect(parts(fast.air[name], plain.air[name]), `${name} at step ${step}`).toBe(-1);
        for (const { spans } of [fast.foam, fast.air] as unknown as { spans: Int32Array }[]) for (let row = 0; row < nz; row += 1) {
          const width = spans[(nz + row) * 2 + 1] - spans[(nz + row) * 2];
          rows[width === 0 ? 'none' : width === nx ? 'whole' : 'part'] += 1;
        }
      }
      expect(Math.min(rows.part, rows.none, rows.whole), JSON.stringify(rows)).toBeGreaterThan(200);
      expect(far).toBeGreaterThan(20);
    });
  }

  it.skipIf(!has('foam_sweep', 'air_sweep'))('are what their C builds to: change seaKernels.c and run scripts/build-sea-kernels.mjs', () => {
    const sha = (data: Uint8Array) => createHash('sha256').update(data).digest('hex');
    expect(sha(readFileSync(new URL('./seaKernels.c', import.meta.url)))).toBe(SEA_KERNELS_BUILD.source);
    expect(sha(Buffer.from(SEA_KERNELS, 'base64'))).toBe(SEA_KERNELS_BUILD.module);
  });

  it('find the same longest stable step, whichever way the fastest water runs', () => {
    const next = random(5);
    const size = 25 * (stretchedEdges(-60, 30, -20, 1, 4).length - 1);
    const [plain, fast] = [sea(25).solver, sea(25, SeaFields.for(size)).solver];
    for (let draw = 0; draw < 300; draw += 1) {
      for (let i = 0; i < size; i += 1) {
        plain.h[i] = fast.h[i] = next() < 0.1 ? 0 : 0.2 + 3 * next();
        plain.qx[i] = fast.qx[i] = draw % 3 === 0 ? 0 : (next() - 0.5) * 20;
        plain.qz[i] = fast.qz[i] = draw % 3 === 1 ? 0 : (next() - 0.5) * 20;
      }
      expect(fast.maxStableStep()).toBe(plain.maxStableStep());
    }
  });

  it('list the cells that break, and count them', () => {
    const fields = SeaFields.for(100)!;
    const next = random(3);
    for (const n of [1, 7, 8, 33, 100]) {
      const [values, h, cells, counts] = [fields.f64(n), fields.f64(n), fields.u32(n), fields.i32(2)];
      for (let i = 0; i < n; i += 1) {
        values[i] = [0, -0, -1, Number.NaN, next(), next()][Math.floor(next() * 6)];
        h[i] = [0, 0.01, next(), 2][Math.floor(next() * 4)];
      }
      const count = fields.kernels.positive(values.byteOffset, n, cells.byteOffset);
      expect([...cells.subarray(0, count)]).toEqual([...values.keys()].filter((i) => values[i] > 0));
      fields.kernels.count_breaking(n, h.byteOffset, values.byteOffset, 0.3, counts.byteOffset);
      const wet = [...h.keys()].filter((i) => !(h[i] <= 0.01));
      expect([...counts]).toEqual([wet.length, wet.filter((i) => values[i] > 0.3).length]);
    }
  });

  it('are asked for a snapshot only when its arrays share no byte with one another or with the memory', () => {
    const fields = SeaFields.for(16)!;
    const buffer = new ArrayBuffer(256);
    const [first, next, across] = [new Float32Array(buffer, 0, 16), new Float32Array(buffer, 64, 16), new Float32Array(buffer, 60, 16)];
    expect(fields.apart(first, next, new Float32Array(16))).toBe(true);
    expect(fields.apart(first, new Float32Array(16), first)).toBe(false);
    expect(fields.apart(first, across)).toBe(false);
    expect(fields.apart(across, first)).toBe(false);
    expect(fields.apart(new Float32Array(16), new Float32Array(16), fields.f32(16))).toBe(false);
  });

  it('leave an array they have no room for an ordinary one', () => {
    const fields = SeaFields.for(16)!;
    const big = fields.f64(10_000_000);
    expect(big.length).toBe(10_000_000);
    expect(fields.hold(big)).toBe(false);
    expect(fields.hold(fields.f64(16))).toBe(true);
  });
});
