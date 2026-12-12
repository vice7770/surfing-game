import { readFileSync, writeFileSync } from 'node:fs';
import { inflateSync } from 'node:zlib';
import { describe, it } from 'vitest';
import { ROLLER_FIELD, ROLLER_SLOTS, ROLLER_STRIDE, createLensView } from '../SpillingRoller';
import { BAND_LOOK_STRIDE } from '../SpillingCurl';
import { SurfZoneSimulation, type SurfZoneConfig } from '../SurfZoneSimulation';
import { decodeSurfZoneState } from '../surfZoneState';
import { DRAWN_BAND, applyClock, type DrawnBandBuilder } from '../drawnBand';

/**
 * G11 phase 0b (the foam he reported cut across the face): a sea exported from the stills page (`exportState`, deflated)
 * restored here, and per column along one crest, what the solver breaks, what the front has reached, what the roller's
 * felt table holds and what its drawn copy (`writeRoller`) draws. Opt-in: PROBE=1 SEA=<file> CONFIG=<json file>
 * [X0, X1, Z0, Z1: the crest's columns and face rows] [STEPS: steps of 1/60 s before the read] [OUT: JSON].
 */
describe.runIf(process.env.PROBE && process.env.SEA)('the foam-body bug probe', () => {
  it('reads one crest column by column', () => {
    const raw = readFileSync(process.env.SEA!);
    const bytes = new Uint8Array(inflateSync(raw));
    const parsed = JSON.parse(readFileSync(process.env.CONFIG!, 'utf8'));
    const config = (typeof parsed === 'string' ? JSON.parse(parsed) : parsed) as SurfZoneConfig;
    const simulation = new SurfZoneSimulation({ ...config, compute: 'cpu' } as SurfZoneConfig, 'warm');
    simulation.importState(decodeSurfZoneState(bytes));
    const steps = Number(process.env.STEPS ?? 1);
    for (let k = 0; k < steps; k += 1) simulation.step(1 / 60);
    const { solver } = simulation;
    const roller = simulation.roller!;
    const front = simulation.spilling!;
    const { nx, nz, xCenters, zCenters } = solver;
    const x0 = Number(process.env.X0 ?? -125);
    const x1 = Number(process.env.X1 ?? -55);
    const z0 = Number(process.env.Z0 ?? -140);
    const z1 = Number(process.env.Z1 ?? -118);
    const strength = simulation.breaking.strength;
    const sim = simulation as unknown as { whitewater: Float64Array; drawnWhitewater: Float64Array };
    const drawnTable = new Float32Array(ROLLER_SLOTS * nx * ROLLER_STRIDE);
    const look = new Float32Array(ROLLER_SLOTS * nx * BAND_LOOK_STRIDE);
    simulation.writeRoller(drawnTable, look);
    const felt = roller.table;
    const view = createLensView();
    const r = roller as unknown as { state: Uint8Array; wave: Int32Array; scale: Float64Array; length: Float64Array; crest: Float64Array; found: Uint8Array };
    const rows: unknown[] = [];
    for (let c = 0; c < nx; c += 1) {
      const x = xCenters[c];
      if (x < x0 || x > x1) continue;
      let bMax = 0;
      let bAt = Number.NaN;
      let felt0 = 0;
      let drawn0 = 0;
      let foamMax = 0;
      let crestZ = Number.NaN;
      let crestEta = -Infinity;
      for (let iz = 0; iz < nz; iz += 1) {
        const z = zCenters[iz];
        if (z < z0 || z > z1) continue;
        const i = iz * nx + c;
        const eta = solver.h[i] + solver.bed[i];
        if (eta > crestEta) { crestEta = eta; crestZ = z; }
        if (strength[i] > bMax) { bMax = strength[i]; bAt = z; }
        felt0 = Math.max(felt0, sim.whitewater?.[i] ?? 0);
        drawn0 = Math.max(drawn0, sim.drawnWhitewater?.[i] ?? 0);
        foamMax = Math.max(foamMax, simulation.foam.totalAt(i));
      }
      const waves = front.waves.map((w) => ({ id: w.id, reached: w.reached[c], joined: w.joinedAt[c], crest: w.crest[c] }))
        .filter((w) => (w.crest === w.crest && w.crest >= z0 - 5 && w.crest <= z1) || (w.reached === w.reached && w.crest === w.crest));
      const slots = [];
      for (let slot = 0; slot < ROLLER_SLOTS; slot += 1) {
        const lens = slot * nx + c;
        const o = lens * ROLLER_STRIDE;
        const l = lens * BAND_LOOK_STRIDE;
        slots.push({
          lens: { state: r.state[lens], wave: r.wave[lens], scale: +r.scale[lens].toFixed(3), length: +r.length[lens].toFixed(2), crest: +r.crest[lens].toFixed(2), found: r.found[lens] },
          felt: felt[o + ROLLER_FIELD.scale] > 0 ? { crest: +felt[o].toFixed(2), length: +felt[o + 1].toFixed(2), scale: +felt[o + 2].toFixed(3), wave: roller.tableWave(c, slot) } : null,
          drawn: drawnTable[o + ROLLER_FIELD.scale] > 0 ? { crest: +drawnTable[o].toFixed(2), length: +drawnTable[o + 1].toFixed(2), scale: +drawnTable[o + 2].toFixed(3), since: +look[l].toFixed(2) } : null,
        });
      }
      rows.push({ x, crestZ, crestEta: +crestEta.toFixed(2), bMax: +bMax.toFixed(3), bAt, felt: +felt0.toFixed(3), drawn: +drawn0.toFixed(3), foam: +foamMax.toFixed(3), waves, slots });
    }
    void view;
    const out = { time: solver.time, counts: roller.counts, waves: front.waves.map((w) => ({ id: w.id, onset: w.onset, startX: w.startX, startZ: w.startZ, direction: w.direction, frontX: w.frontX, tipX: w.tipX, backX: w.backX })), rows };
    writeFileSync(process.env.OUT ?? 'foam-body-bug.json', JSON.stringify(out, null, 1));
  }, 600_000);

  /**
   * Over SECONDS of sea from the restored state, every 0.25 s: of the face cells the felt whitewater covers (≥ 0.1), the
   * share the drawn band covers (≥ 0.5, the shader's rule without its toe noise and holes), and for the rest, why:
   * no live lens there at all; a live lens the felt table has no seat for (crowded, or a short run dropped); or a felt
   * band the drawn copy (`writeRoller`: the curl's landing, its young strip, the fray) has cut.
   */
  it.runIf(process.env.STATS)('counts the breaking face the drawn band leaves bare', () => {
    const raw = readFileSync(process.env.SEA!);
    const parsed = JSON.parse(readFileSync(process.env.CONFIG!, 'utf8'));
    const config = (typeof parsed === 'string' ? JSON.parse(parsed) : parsed) as SurfZoneConfig;
    const simulation = new SurfZoneSimulation({ ...config, compute: 'cpu' } as SurfZoneConfig, 'warm');
    simulation.importState(decodeSurfZoneState(new Uint8Array(inflateSync(raw))));
    const { solver } = simulation;
    const roller = simulation.roller!;
    const { nx, nz, zCenters } = solver;
    const sim = simulation as unknown as { whitewater: Float64Array; drawnWhitewater: Float64Array };
    const r = roller as unknown as { state: Uint8Array; length: Float64Array; crest: Float64Array; normalZ: Float64Array };
    const drawnTable = new Float32Array(ROLLER_SLOTS * nx * ROLLER_STRIDE);
    const look = new Float32Array(ROLLER_SLOTS * nx * BAND_LOOK_STRIDE);
    const smooth = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    const bandAt = (table: ArrayLike<number>, column: number, z: number) => {
      let best = 0;
      for (let slot = 0; slot < ROLLER_SLOTS; slot += 1) {
        const o = (slot * nx + column) * ROLLER_STRIDE;
        const g = table[o + ROLLER_FIELD.scale];
        const length = table[o + ROLLER_FIELD.length];
        if (!(g > 0) || !(length > 0)) continue;
        const xi = (z - table[o + ROLLER_FIELD.crest]) / length;
        const band = xi < 0 ? smooth(-0.3, 0, xi) : 1 - smooth(0.75, 1, xi);
        best = Math.max(best, g * band);
      }
      return best;
    };
    const lensAt = (column: number, z: number) => {
      for (let slot = 0; slot < ROLLER_SLOTS; slot += 1) {
        const lens = slot * nx + column;
        if (!r.state[lens] || !(r.length[lens] > 0)) continue;
        const xi = ((z - r.crest[lens]) * r.normalZ[lens]) / r.length[lens];
        if (xi >= -0.3 && xi <= 1) return true;
      }
      return false;
    };
    const seconds = Number(process.env.SECONDS ?? 10);
    const tally = { face: 0, drawn: 0, felt: 0, lens: 0, field: 0, bare: { noLens: 0, unseated: 0, cutByDraw: 0 } };
    const samples: { t: number; face: number; drawn: number; crowded: number }[] = [];
    const every = 15;
    const steps = Math.round(seconds * 60);
    for (let k = 1; k <= steps; k += 1) {
      simulation.step(1 / 60);
      if (k % every) continue;
      simulation.writeRoller(drawnTable, look);
      const felt = roller.table;
      let face = 0;
      let drawn = 0;
      for (let iz = 0; iz < nz; iz += 1) {
        const z = zCenters[iz];
        for (let c = 0; c < nx; c += 1) {
          const i = iz * nx + c;
          if (!(sim.whitewater[i] >= 0.1)) continue;
          face += 1;
          const d = bandAt(drawnTable, c, z) >= 0.5;
          if (d) { drawn += 1; continue; }
          if (simulation.foam.totalAt(i) >= 0.5) tally.field += 1;
          if (bandAt(felt, c, z) >= 0.5) tally.bare.cutByDraw += 1;
          else if (lensAt(c, z)) tally.bare.unseated += 1;
          else tally.bare.noLens += 1;
        }
      }
      tally.face += face;
      tally.drawn += drawn;
      samples.push({ t: +solver.time.toFixed(2), face, drawn, crowded: roller.counts.crowded });
    }
    const out = { seconds, counts: roller.counts, tally, share: { drawn: tally.drawn / tally.face, noLens: tally.bare.noLens / tally.face, unseated: tally.bare.unseated / tally.face, cutByDraw: tally.bare.cutByDraw / tally.face, bareButFieldFoam: tally.field / tally.face }, samples };
    writeFileSync(process.env.OUT ?? 'foam-body-stats.json', JSON.stringify(out, null, 1));
  }, 1_800_000);

  /**
   * G11 phase 0c: the same sea twice, `?foamBody` off and `band`, stepped together over SECONDS. Every step, the felt
   * roller table, the water, the felt whitewater and the foam field must be bitwise equal (only the drawn copy may
   * change). Every 0.25 s, both drawn copies' cover of the breaking face (as `STATS`), and with the switch on why a
   * breaking cell is still bare. Over the first MOTION seconds, every step, the drawn band's change frame to frame.
   */
  it.runIf(process.env.PAIR)('draws the band by crest and leaves everything felt as it was', () => {
    const raw = readFileSync(process.env.SEA!);
    const parsed = JSON.parse(readFileSync(process.env.CONFIG!, 'utf8'));
    const config = (typeof parsed === 'string' ? JSON.parse(parsed) : parsed) as SurfZoneConfig;
    const state = decodeSurfZoneState(new Uint8Array(inflateSync(raw)));
    // NOMEMORY=1: phase 0c's band, without the memory of a crest's white (phase 0d), for the same count.
    if (process.env.NOMEMORY) (DRAWN_BAND as { memoryHold: number }).memoryHold = -1;
    const off = new SurfZoneSimulation({ ...config, compute: 'cpu', foamBody: undefined } as SurfZoneConfig, 'warm');
    // BANDREACH=lens: round G14's `?bandReach=lens` on the band's side.
    const on = new SurfZoneSimulation({ ...config, compute: 'cpu', foamBody: 'band', ...(process.env.BANDREACH === 'lens' ? { bandReach: 'lens' } : {}) } as SurfZoneConfig, 'warm');
    off.importState(state);
    on.importState(decodeSurfZoneState(new Uint8Array(inflateSync(raw))));
    const { nx, nz, zCenters } = off.solver;
    const smooth = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    const entryBand = (table: ArrayLike<number>, o: number, z: number) => {
      const g = table[o + ROLLER_FIELD.scale];
      const length = table[o + ROLLER_FIELD.length];
      if (!(g > 0) || !(length > 0)) return 0;
      const xi = (z - table[o + ROLLER_FIELD.crest]) / length;
      return g * (xi < 0 ? smooth(-0.3, 0, xi) : 1 - smooth(0.75, 1, xi));
    };
    const bandAt = (table: ArrayLike<number>, column: number, z: number) => {
      let best = 0;
      for (let slot = 0; slot < ROLLER_SLOTS; slot += 1) best = Math.max(best, entryBand(table, (slot * nx + column) * ROLLER_STRIDE, z));
      return best;
    };
    const steps = Math.round(Number(process.env.SECONDS ?? 20) * 60);
    const motionSteps = Math.round(Number(process.env.MOTION ?? 2) * 60);
    const every = 15;
    const tables = { off: new Float32Array(ROLLER_SLOTS * nx * ROLLER_STRIDE), on: new Float32Array(ROLLER_SLOTS * nx * ROLLER_STRIDE) };
    const looks = { off: new Float32Array(ROLLER_SLOTS * nx * BAND_LOOK_STRIDE), on: new Float32Array(ROLLER_SLOTS * nx * BAND_LOOK_STRIDE) };
    const previous = { off: new Float32Array(nx * nz), on: new Float32Array(nx * nz) };
    const motion = { off: { cells: 0, sum: 0, pops: 0, ups: 0, steps: 0 }, on: { cells: 0, sum: 0, pops: 0, ups: 0, steps: 0 } };
    const builder = () => (on as unknown as { bandBuilder?: DrawnBandBuilder }).bandBuilder;
    const clk = { since: 0, age: 0, scale: 0, reach: 0 };
    let inherited = 0;
    const scratch = new Float32Array(ROLLER_STRIDE);
    const meta = { age: 0, since: 0, height: 0, direction: 1 };
    const tally = {
      face: 0, off: { drawn: 0, field: 0 }, on: { drawn: 0, field: 0 },
      bareOff: { noLens: 0, unseated: 0, cutByDraw: 0 },
      bareOn: { noLens: 0, notLanded: 0, outsideWhite: 0, lostInBuild: 0, faint: 0 },
      // The bare cells with no lens (switch on), by whether a wave of the front has reached the column with its crest
      // within 12 m seaward of the cell (a bore its lens has left or never grew on) or none has (the solver breaks where
      // no front wave owns the crest).
      noLensBy: { waveOwns: 0, noWave: 0 },
    };
    const liveLensAt = (c: number, z: number) => {
      for (let slot = 0; slot < ROLLER_SLOTS; slot += 1) {
        const at = slot * nx + c;
        if (!r.state[at] || !(r.length[at] > 0)) continue;
        const xi = ((z - r.crest[at]) * r.normalZ[at]) / r.length[at];
        if (xi >= -0.3 && xi <= 1) return true;
      }
      return false;
    };
    const waveOwns = (c: number, z: number) => on.spilling!.waves.some((w) => w.reached[c] === w.reached[c] && w.crest[c] <= z + 1 && w.crest[c] >= z - 12);
    let mismatches = 0;
    let firstMismatch = '';
    const equal = (a: ArrayLike<number>, b: ArrayLike<number>, name: string, k: number) => {
      for (let i = 0; i < a.length; i += 1) {
        if (Object.is(a[i], b[i])) continue;
        mismatches += 1;
        if (!firstMismatch) firstMismatch = `${name}[${i}] at step ${k}: ${a[i]} vs ${b[i]}`;
        return;
      }
    };
    const onRoller = on.roller!;
    const onCurl = on.curl!;
    const r = onRoller as unknown as { state: Uint8Array; length: Float64Array; crest: Float64Array; normalZ: Float64Array };
    const samples: { t: number; face: number; off: number; on: number; crowded: number; on_counts: unknown }[] = [];
    for (let k = 1; k <= steps; k += 1) {
      off.step(1 / 60);
      on.step(1 / 60);
      const sample = k % every === 0;
      const moving = k <= motionSteps;
      if (sample || moving) {
        off.writeRoller(tables.off, looks.off);
        on.writeRoller(tables.on, looks.on);
      }
      // Felt: identical, step for step (after the drawn copies are written, which must not touch them).
      const a = off as unknown as { whitewater: Float64Array };
      const b = on as unknown as { whitewater: Float64Array };
      equal(off.roller!.table, onRoller.table, 'roller.table', k);
      equal(off.solver.h, on.solver.h, 'h', k);
      equal(off.solver.qx, on.solver.qx, 'qx', k);
      equal(off.solver.qz, on.solver.qz, 'qz', k);
      equal(a.whitewater, b.whitewater, 'whitewater', k);
      equal(off.breaking.strength, on.breaking.strength, 'strength', k);
      equal(off.foam.dense, on.foam.dense, 'foam.dense', k);
      if (moving) {
        for (const key of ['off', 'on'] as const) {
          const prev = previous[key];
          let changed = 0;
          let ups = 0;
          for (let iz = 0; iz < nz; iz += 1) {
            for (let c = 0; c < nx; c += 1) {
              const i = iz * nx + c;
              const now = bandAt(tables[key], c, zCenters[iz]);
              if (k > 1 && (now > 0 || prev[i] > 0)) {
                const d = Math.abs(now - prev[i]);
                motion[key].cells += 1;
                motion[key].sum += d;
                if (d >= 0.5) changed += 1;
                if (now - prev[i] >= 0.5) ups += 1;
              }
              prev[i] = now;
            }
          }
          if (k > 1) { motion[key].pops += changed; motion[key].ups += ups; motion[key].steps += 1; }
        }
      }
      if (!sample) continue;
      let face = 0;
      let drawnOff = 0;
      let drawnOn = 0;
      for (let iz = 0; iz < nz; iz += 1) {
        const z = zCenters[iz];
        for (let c = 0; c < nx; c += 1) {
          const i = iz * nx + c;
          if (!(b.whitewater[i] >= 0.1)) continue;
          face += 1;
          const field = on.foam.totalAt(i) >= 0.5;
          if (bandAt(tables.off, c, z) >= 0.5) drawnOff += 1;
          else {
            if (field) tally.off.field += 1;
            if (bandAt(onRoller.table, c, z) >= 0.5) tally.bareOff.cutByDraw += 1;
            else if (liveLensAt(c, z)) tally.bareOff.unseated += 1;
            else tally.bareOff.noLens += 1;
          }
          if (bandAt(tables.on, c, z) >= 0.5) { drawnOn += 1; continue; }
          if (field) tally.on.field += 1;
          // Why bare with the switch on: each live lens over the cell, cut to its white as the build cuts it.
          let lens = false;
          let landed = false;
          let covers = false;
          let bright = false;
          for (let slot = 0; slot < ROLLER_SLOTS; slot += 1) {
            const at = slot * nx + c;
            if (!r.state[at] || !(r.length[at] > 0)) continue;
            const xi = ((z - r.crest[at]) * r.normalZ[at]) / r.length[at];
            if (!(xi >= -0.3 && xi <= 1)) continue;
            const id = onRoller.lensEntry(c, slot, scratch, 0);
            if (id < 0) continue;
            lens = true;
            const base = scratch[ROLLER_FIELD.crest];
            const older = builder()?.clock(c, base, on.solver.time, clk) ? clk : undefined;
            if (onCurl.drawEntry(scratch, 0, c, id, on.spilling!, onRoller, on.solver.time, meta, older)) applyClock(scratch, 0, base, clk);
            if (!(scratch[ROLLER_FIELD.scale] > 0)) continue;
            landed = true;
            const value = entryBand(scratch, 0, z);
            if (value > 0) covers = true;
            if (value >= 0.5) bright = true;
          }
          if (!lens) {
            tally.bareOn.noLens += 1;
            if (waveOwns(c, z)) tally.noLensBy.waveOwns += 1; else tally.noLensBy.noWave += 1;
          }
          else if (!landed) tally.bareOn.notLanded += 1;
          else if (!covers) tally.bareOn.outsideWhite += 1;
          else if (bright) tally.bareOn.lostInBuild += 1;
          else tally.bareOn.faint += 1;
        }
      }
      tally.face += face;
      tally.off.drawn += drawnOff;
      tally.on.drawn += drawnOn;
      inherited += on.bandCounts?.inherited ?? 0;
      samples.push({ t: +on.solver.time.toFixed(2), face, off: drawnOff, on: drawnOn, crowded: onRoller.counts.crowded, on_counts: { ...on.bandCounts } });
    }
    const share = (n: number) => +(n / tally.face).toFixed(4);
    const out = {
      seconds: steps / 60, memory: !process.env.NOMEMORY, mismatches, firstMismatch, tally, inheritedPieces: inherited,
      share: {
        off: { covered: share(tally.off.drawn), bare: share(tally.face - tally.off.drawn), bareButField: share(tally.off.field) },
        on: { covered: share(tally.on.drawn), bare: share(tally.face - tally.on.drawn), bareButField: share(tally.on.field) },
        bareOff: Object.fromEntries(Object.entries(tally.bareOff).map(([key, n]) => [key, share(n)])),
        bareOn: Object.fromEntries(Object.entries(tally.bareOn).map(([key, n]) => [key, share(n)])),
        noLensBy: Object.fromEntries(Object.entries(tally.noLensBy).map(([key, n]) => [key, share(n)])),
      },
      motion: Object.fromEntries((['off', 'on'] as const).map((key) => [key, {
        steps: motion[key].steps, meanChange: +(motion[key].sum / Math.max(1, motion[key].cells)).toFixed(4),
        popsPerStep: +(motion[key].pops / Math.max(1, motion[key].steps)).toFixed(2), upsPerStep: +(motion[key].ups / Math.max(1, motion[key].steps)).toFixed(2), cellsPerStep: +(motion[key].cells / Math.max(1, motion[key].steps)).toFixed(1),
      }])),
      samples,
    };
    writeFileSync(process.env.OUT ?? 'foam-body-pair.json', JSON.stringify(out, null, 1));
    if (mismatches) throw new Error(`felt differs: ${firstMismatch}`);
  }, 3_600_000);

  /**
   * G11 phase 0c, report only: the field foam's own gaps along the crest seen from 70 m (`phase0b/top-without-band.jpg`),
   * column by column from X0 to X1 at the restored moment: the crest (the highest water from Z0 to Z1), the field foam's
   * cover about it, the solver's breaking and the felt and drawn whitewater on its face, and the front wave that owns it.
   */
  it.runIf(process.env.GAPS)('reads the field foam\'s gaps along the crest', () => {
    const raw = readFileSync(process.env.SEA!);
    const parsed = JSON.parse(readFileSync(process.env.CONFIG!, 'utf8'));
    const config = (typeof parsed === 'string' ? JSON.parse(parsed) : parsed) as SurfZoneConfig;
    const simulation = new SurfZoneSimulation({ ...config, compute: 'cpu' } as SurfZoneConfig, 'warm');
    simulation.importState(decodeSurfZoneState(new Uint8Array(inflateSync(raw))));
    simulation.step(1 / 60);
    const { solver } = simulation;
    const { nx, nz, xCenters, zCenters } = solver;
    const front = simulation.spilling!;
    const curl = simulation.curl!;
    const sim = simulation as unknown as { whitewater: Float64Array; drawnWhitewater: Float64Array };
    const x0 = Number(process.env.X0 ?? -183);
    const x1 = Number(process.env.X1 ?? -39);
    const z0 = Number(process.env.Z0 ?? -145);
    const z1 = Number(process.env.Z1 ?? -118);
    const rows: Record<string, unknown>[] = [];
    for (let c = 0; c < nx; c += 1) {
      const x = xCenters[c];
      if (x < x0 || x > x1) continue;
      let crest = Number.NaN;
      let top = -Infinity;
      for (let iz = 0; iz < nz; iz += 1) {
        const z = zCenters[iz];
        if (z < z0 || z > z1) continue;
        const eta = solver.h[iz * nx + c] + solver.bed[iz * nx + c];
        if (eta > top) { top = eta; crest = z; }
      }
      let cover = 0;
      let b = 0;
      let felt = 0;
      let drawn = 0;
      for (let iz = 0; iz < nz; iz += 1) {
        const z = zCenters[iz];
        const i = iz * nx + c;
        if (z >= crest - 4 && z <= crest + 4) cover = Math.max(cover, simulation.foam.totalAt(i));
        if (z >= crest - 2 && z <= crest + 8) {
          b = Math.max(b, simulation.breaking.strength[i]);
          felt = Math.max(felt, sim.whitewater[i]);
          drawn = Math.max(drawn, sim.drawnWhitewater[i]);
        }
      }
      const owner = front.waves.find((w) => w.reached[c] === w.reached[c] && Math.abs(w.crest[c] - crest) < 3);
      const age = owner ? solver.time - owner.reached[c] : Number.NaN;
      rows.push({
        x, crest, eta: +top.toFixed(2), cover: +cover.toFixed(2), b: +b.toFixed(2), felt: +felt.toFixed(2), drawn: +drawn.toFixed(2),
        wave: owner?.id ?? -1, age: +age.toFixed(2), impact: +curl.impact[c].toFixed(2), curlAge: +curl.age[c].toFixed(2), curlWave: curl.wave[c],
        shoulderAir: +Math.min(...Array.from({ length: 11 }, (_, k) => {
          const iz = zCenters.findIndex((z) => z >= crest - 2 + k);
          return iz >= 0 ? curl.shoulderAir[iz * nx + c] : 1;
        })).toFixed(2),
      });
    }
    writeFileSync(process.env.OUT ?? 'foam-body-gaps.json', JSON.stringify({ time: solver.time, rows }, null, 1));
  }, 600_000);
});
