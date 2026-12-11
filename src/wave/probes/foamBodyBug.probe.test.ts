import { readFileSync, writeFileSync } from 'node:fs';
import { inflateSync } from 'node:zlib';
import { describe, it } from 'vitest';
import { ROLLER_FIELD, ROLLER_SLOTS, ROLLER_STRIDE, createLensView } from '../SpillingRoller';
import { BAND_LOOK_STRIDE } from '../SpillingCurl';
import { SurfZoneSimulation, type SurfZoneConfig } from '../SurfZoneSimulation';
import { decodeSurfZoneState } from '../surfZoneState';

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
});
