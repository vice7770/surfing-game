import { readFileSync, writeFileSync } from 'node:fs';
import { inflateSync } from 'node:zlib';
import { describe, it } from 'vitest';
import { ROLLER_FIELD, ROLLER_SLOTS, ROLLER_STRIDE, createLensView } from '../SpillingRoller';
import { BAND_LOOK_STRIDE } from '../SpillingCurl';
import { SurfZoneSimulation, type SurfZoneConfig } from '../SurfZoneSimulation';
import { decodeSurfZoneState } from '../surfZoneState';
import { DRAWN_BAND } from '../drawnBand';

/**
 * G14 (docs/research/foam-edge-g14): where `?foamBody=band` draws past the water's edge. A sea exported from the stills
 * page (`exportState`, deflated) is restored here and stepped 1/60 s, the drawn band built every step as the game builds
 * it (the spray reads it each step). Every SAMPLE s, each drawn entry (scale 0.2 or more) is read as round W4's
 * comb scan reads the page's: its toe (crest + length), and the water's edge in its column (the first point from its
 * crest shoreward, by half metres, where the water is under 2 cm deep). A "finger" reaches 5 m or more past that edge.
 * For each finger, the pieces the band was built from in its column: each live lens's entry as felt, after its curl's
 * cut, and after a remembered crest's white (`applyClock`), with the clock it took.
 *
 * With DUMP=1, every drawn entry of each sample (slot, column, crest, length, scale, roughness), for a before/after pin;
 * with NOCLIP=1, the build without the water's-edge cut (`clipToWater`), to tell its changes from the memory's.
 * LONG (m, default 20): entries longer than this are read out with their felt entries and pieces. PROFILE=t,x0,x1: at
 * that sample, the solver's depth along each column from z −14 to 14 (`<OUT>.profile.json`). Note: in zsh, SECONDS is
 * the shell's own clock and passes on as a whole number.
 *
 * Opt-in: PROBE=1 SEA=<file> CONFIG=<json file> [SECONDS] [SAMPLE] [LONG] [DUMP=1] [NOCLIP=1] [BANDREACH=lens] [PROFILE] [OUT: JSON].
 */
describe.runIf(process.env.PROBE && process.env.SEA)('the foam-edge probe', () => {
  it.skipIf(process.env.FLICKER)('finds the band past the water\'s edge and the pieces it came from', () => {
    const parsed = JSON.parse(readFileSync(process.env.CONFIG!, 'utf8'));
    const config = (typeof parsed === 'string' ? JSON.parse(parsed) : parsed) as SurfZoneConfig;
    if (process.env.NOCLIP) (DRAWN_BAND as unknown as { dryDepth: number }).dryDepth = Number.NEGATIVE_INFINITY;
    // BANDREACH=lens: G14's `?bandReach=lens` (the remembered reach from the crest's own lens).
    const simulation = new SurfZoneSimulation({ ...config, compute: 'cpu', ...(process.env.BANDREACH === 'lens' ? { bandReach: 'lens' } : {}) } as SurfZoneConfig, 'warm');
    simulation.importState(decodeSurfZoneState(new Uint8Array(inflateSync(readFileSync(process.env.SEA!)))));
    const { solver } = simulation;
    const roller = simulation.roller!;
    const curl = (simulation as unknown as { curl: { drawEntry: (...args: unknown[]) => boolean } }).curl;
    const sim = simulation as unknown as { bandClock: { since: number; age: number; scale: number; reach: number } };
    const { nx, xCenters } = solver;
    const view = createLensView();
    // Each piece of this build, per column: as felt, after the cut, whether it took a remembered clock and that clock.
    const pieces: { column: number; id: number; felt: number[]; normalZ: number; cut: number[]; inherited: boolean; clockReach: number; clockScale: number }[] = [];
    const draw = curl.drawEntry.bind(curl);
    curl.drawEntry = (entry: unknown, o: unknown, column: unknown, id: unknown, ...rest: unknown[]) => {
      const e = entry as Float32Array;
      const felt = Array.from(e.subarray(0, 3)).map((v) => +v.toFixed(2));
      const inherited = draw(entry, o, column, id, ...rest);
      roller.lensOf(column as number, id as number, view);
      const clock = rest[rest.length - 1] as { reach: number; scale: number } | undefined;
      pieces.push({
        column: column as number, id: id as number, felt, normalZ: +view.normalZ.toFixed(3), cut: Array.from(e.subarray(0, 3)).map((v) => +v.toFixed(2)),
        inherited, clockReach: clock ? +clock.reach.toFixed(2) : Number.NaN, clockScale: clock ? +clock.scale.toFixed(2) : Number.NaN,
      });
      return inherited;
    };
    void sim;
    const table = new Float32Array(ROLLER_SLOTS * nx * ROLLER_STRIDE);
    const look = new Float32Array(ROLLER_SLOTS * nx * BAND_LOOK_STRIDE);
    const seconds = Number(process.env.SECONDS ?? 5);
    const sample = Math.max(1, Math.round(Number(process.env.SAMPLE ?? 0.2) * 60));
    const depth = (x: number, z: number) => simulation.heightAt(x, z) - simulation.bedAt(x, z);
    const samples: unknown[] = [];
    let withFinger = 0;
    let longest = { t: 0, x: 0, length: 0, past: 0 };
    const steps = Math.round(seconds * 60);
    // An entry longer than this, m, is read out whether it reaches the sand or not (the felt lenses run to about 15 m).
    const LONG = Number(process.env.LONG ?? 20);
    for (let k = 1; k <= steps; k += 1) {
      simulation.step(1 / 60);
      pieces.length = 0;
      simulation.writeRoller(table, look);
      if (k % sample) continue;
      const fingers: unknown[] = [];
      const longs: unknown[] = [];
      const entries: number[][] = [];
      for (let column = 0; column < nx; column += 1) {
        const x = xCenters[column];
        for (let slot = 0; slot < ROLLER_SLOTS; slot += 1) {
          const o = (slot * nx + column) * ROLLER_STRIDE;
          const scale = table[o + ROLLER_FIELD.scale];
          if (!(scale > 0)) continue;
          const crest = table[o + ROLLER_FIELD.crest];
          const length = table[o + ROLLER_FIELD.length];
          const toe = crest + length;
          const onSand = toe > 0 || depth(x, toe) < 0.05;
          let edge = toe;
          if (onSand) for (let z = crest; z < toe; z += 0.5) if (!(depth(x, z) >= 0.02)) { edge = z; break; }
          const past = toe - edge;
          // slot, column, crest, length, scale, roughness, how far past the water's edge its toe lies (m), the still water's
          // depth at its crest (m: negative above the still line) and the water's depth at its toe (m)
          if (process.env.DUMP) entries.push([slot, column, +crest.toFixed(3), +length.toFixed(3), +scale.toFixed(3), +table[o + ROLLER_FIELD.roughness].toFixed(3), +past.toFixed(2), +(solver.restLevel - simulation.bedAt(x, crest)).toFixed(2), +depth(x, toe).toFixed(3)]);
          if (!(scale >= 0.2)) continue;
          if (length > LONG) {
            const felt: number[][] = [];
            for (let k = 0; k < ROLLER_SLOTS; k += 1) {
              const f = (k * nx + column) * ROLLER_STRIDE;
              if (roller.table[f + ROLLER_FIELD.scale] > 0) felt.push([k, +roller.table[f].toFixed(2), +roller.table[f + 1].toFixed(2), +roller.table[f + 2].toFixed(3)]);
            }
            longs.push({ x, slot, crest: +crest.toFixed(2), length: +length.toFixed(2), scale: +scale.toFixed(2), onSand, felt, pieces: pieces.filter((p) => p.column === column) });
          }
          if (!onSand) continue;
          if (past < 5) continue;
          if (past > longest.past) longest = { t: solver.time, x, length, past };
          fingers.push({
            x, slot, crest: +crest.toFixed(2), length: +length.toFixed(2), scale: +scale.toFixed(2), edge: +edge.toFixed(1), past: +past.toFixed(1),
            pieces: pieces.filter((p) => p.column === column),
          });
        }
      }
      // PROFILE=t,x0,x1: at that sample, the solver's water depth along each column from 12 m seaward of the shoreline on.
      if (process.env.PROFILE) {
        const [pt, px0, px1] = process.env.PROFILE.split(',').map(Number);
        if (Math.abs(solver.time - pt) < 0.01) {
          const rows: unknown[] = [];
          for (let column = 0; column < nx; column += 1) {
            const x = xCenters[column];
            if (x < px0 || x > px1) continue;
            const depths: number[] = [];
            for (let iz = 0; iz < solver.nz; iz += 1) if (solver.zCenters[iz] >= -14 && solver.zCenters[iz] <= 14) depths.push(+solver.h[iz * nx + column].toFixed(3));
            rows.push({ x, z: solver.zCenters.filter((z) => z >= -14 && z <= 14).map((z) => +z.toFixed(1)), depths });
          }
          writeFileSync(`${process.env.OUT ?? 'foam-edge.json'}.profile.json`, JSON.stringify(rows));
        }
      }
      if (fingers.length) withFinger += 1;
      samples.push({ t: +solver.time.toFixed(3), fingers, longs, ...(process.env.DUMP ? { entries } : {}) });
    }
    const out = { sea: process.env.SEA, seconds, samples: samples.length, withFinger, longest, list: samples };
    writeFileSync(process.env.OUT ?? 'foam-edge.json', JSON.stringify(out, null, 1));
    console.log(`samples ${samples.length}, with a finger ${withFinger}, longest ${JSON.stringify(longest)}`);
  }, 1_800_000);

  /**
   * FLICKER=1 (G14, the coordinator's refinement 1): does the water's-edge cut flicker as the swash's edge moves step to
   * step? WARM s of the restored sea first (the band's memory starts empty), then every step for SECONDS. Each drawn entry
   * (scale 0.2 or more) is matched to the step before's in its column by the nearest crest within MATCH m. Per step:
   * - toggles: entries drawn this step with no match the step before, plus the reverse, split by whether the crest lies
   *   within 3 m of the column's first cell under `dryDepth` shoreward of it ("edge") or not ("water");
   * - cut toes (toe at the cut, `clipToWater`'s face): the step-to-step change of the toe where it was cut at either
   *   step, and how often it turns back by a cell or more right after moving a cell or more the other way.
   * NOCLIP=1 and BANDREACH=lens as above. OUT: JSON.
   */
  it.runIf(process.env.FLICKER)('counts the band at the water\'s edge blinking or jumping step to step', () => {
    const parsed = JSON.parse(readFileSync(process.env.SEA!.replace(/\.bin$/, '.config.json'), 'utf8'));
    const config = (typeof parsed === 'string' ? JSON.parse(parsed) : parsed) as SurfZoneConfig;
    if (process.env.NOCLIP) (DRAWN_BAND as unknown as { dryDepth: number }).dryDepth = Number.NEGATIVE_INFINITY;
    const dry = 0.02;
    const simulation = new SurfZoneSimulation({ ...config, compute: 'cpu', ...(process.env.BANDREACH === 'lens' ? { bandReach: 'lens' } : {}) } as SurfZoneConfig, 'warm');
    simulation.importState(decodeSurfZoneState(new Uint8Array(inflateSync(readFileSync(process.env.SEA!)))));
    const { solver } = simulation;
    const { nx, nz, zCenters } = solver;
    // The grid's spacing across the shore where z lies (the grid is finer toward the beach).
    const cellAt = (z: number) => { let iz = 1; while (iz < nz - 1 && zCenters[iz] < z) iz += 1; return zCenters[iz] - zCenters[iz - 1]; };
    const cells: number[] = [];
    const table = new Float32Array(ROLLER_SLOTS * nx * ROLLER_STRIDE);
    const look = new Float32Array(ROLLER_SLOTS * nx * BAND_LOOK_STRIDE);
    const MATCH = Number(process.env.MATCH ?? 0.6);
    // The first cell under 2 cm shoreward of z in a column, as the cut finds it (its face), or +Infinity.
    const edgeFrom = (column: number, z: number) => {
      let iz = 0;
      while (iz < nz && zCenters[iz] < z) iz += 1;
      for (; iz < nz; iz += 1) if (!(solver.h[iz * nx + column] >= dry)) return iz > 0 ? Math.max(z, 0.5 * (zCenters[iz - 1] + zCenters[iz])) : z;
      return Number.POSITIVE_INFINITY;
    };
    type E = { crest: number; toe: number; cut: boolean; edge: boolean; matched: boolean; dz: number };
    const read = () => {
      const cols: E[][] = [];
      for (let column = 0; column < nx; column += 1) {
        const list: E[] = [];
        for (let slot = 0; slot < ROLLER_SLOTS; slot += 1) {
          const o = (slot * nx + column) * ROLLER_STRIDE;
          if (!(table[o + ROLLER_FIELD.scale] >= 0.2)) continue;
          const crest = table[o + ROLLER_FIELD.crest];
          const toe = crest + table[o + ROLLER_FIELD.length];
          const at = edgeFrom(column, crest);
          list.push({ crest, toe, cut: Math.abs(toe - at) < 1e-3, edge: at - crest <= 3, matched: false, dz: Number.NaN });
        }
        cols.push(list);
      }
      return cols;
    };
    const warm = Math.round(Number(process.env.WARM ?? 1) * 60);
    const steps = Math.round(Number(process.env.SECONDS ?? 3) * 60);
    for (let k = 0; k < warm; k += 1) { simulation.step(1 / 60); simulation.writeRoller(table, look); }
    let before = read();
    const perStep: { edgeDrawn: number; waterDrawn: number; edgeToggles: number; waterToggles: number; cut: number }[] = [];
    const jumps: number[] = [];
    let turnsBack = 0;
    let cutTracks = 0;
    for (let k = 0; k < steps; k += 1) {
      simulation.step(1 / 60);
      simulation.writeRoller(table, look);
      const now = read();
      const row = { edgeDrawn: 0, waterDrawn: 0, edgeToggles: 0, waterToggles: 0, cut: 0 };
      for (let column = 0; column < nx; column += 1) {
        for (const e of now[column]) {
          if (e.edge) row.edgeDrawn += 1; else row.waterDrawn += 1;
          if (e.cut) row.cut += 1;
          let best: E | undefined;
          for (const p of before[column]) if (!p.matched && Math.abs(p.crest - e.crest) <= MATCH && (!best || Math.abs(p.crest - e.crest) < Math.abs(best.crest - e.crest))) best = p;
          if (!best) { if (e.edge) row.edgeToggles += 1; else row.waterToggles += 1; continue; }
          best.matched = true;
          e.dz = e.toe - best.toe;
          if (e.cut || best.cut) {
            jumps.push(Math.abs(e.dz));
            cutTracks += 1;
            const cell = cellAt(e.toe);
            cells.push(cell);
            if (Math.abs(e.dz) >= cell && Math.abs(best.dz) >= cell && Math.sign(e.dz) !== Math.sign(best.dz)) turnsBack += 1;
          }
        }
        for (const p of before[column]) if (!p.matched) { if (p.edge) row.edgeToggles += 1; else row.waterToggles += 1; }
      }
      perStep.push(row);
      before = now;
    }
    const q = (v: number[], p: number) => { const s = [...v].sort((a, b) => a - b); return s.length ? +s[Math.min(s.length - 1, Math.floor(p * s.length))].toFixed(3) : null; };
    const sum = (f: (r: (typeof perStep)[number]) => number) => perStep.reduce((t, r) => t + f(r), 0);
    const out = {
      sea: process.env.SEA!.split('/').pop(), arm: process.env.NOCLIP ? 'noclip' : process.env.BANDREACH === 'lens' ? 'lens' : 'fix', steps, cellAtCutToes: q(cells, 0.5),
      edge: { drawnPerStep: +(sum((r) => r.edgeDrawn) / steps).toFixed(1), togglesPerStep: +(sum((r) => r.edgeToggles) / steps).toFixed(2), togglesMaxStep: Math.max(...perStep.map((r) => r.edgeToggles)) },
      water: { drawnPerStep: +(sum((r) => r.waterDrawn) / steps).toFixed(1), togglesPerStep: +(sum((r) => r.waterToggles) / steps).toFixed(2), togglesMaxStep: Math.max(...perStep.map((r) => r.waterToggles)) },
      cutPerStep: +(sum((r) => r.cut) / steps).toFixed(1),
      cutToe: { tracks: cutTracks, jumpP50: q(jumps, 0.5), jumpP95: q(jumps, 0.95), jumpP99: q(jumps, 0.99), jumpMax: q(jumps, 1), turnsBackByACell: turnsBack },
    };
    writeFileSync(process.env.OUT ?? 'foam-edge-flicker.json', JSON.stringify({ ...out, perStep }, null, 1));
    console.log(`FLICKER ${JSON.stringify(out)}`);
  }, 1_800_000);
});
