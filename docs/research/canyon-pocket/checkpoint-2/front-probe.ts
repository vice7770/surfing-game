/**
 * The three fronts along an outer arm (read-only, the processor's sea, 1/60 s steps): the sea's own white, the drawn foam's
 * front, and the steep part's. Every `EVERY` steps, for the start peak's −x arm (group 1) and the far peak's +x arm (group 4),
 * on the newest crest that is white at the peak's tip:
 *   sea     how far along the arm the sea's white (the solver's breaking strength over 0.15, in water over 0.5 m deep at rest)
 *           runs from the tip, column by column along that crest (within 4 m across shore of the column before) through gaps of
 *           up to 6 m: the furthest column, x
 *   drawn   the furthest front of the foam front's pieces on that crest (`SpillingFront` waves of the arm's group whose crest at
 *           their front lies within 8 m of the sea's white there), x; and how many pieces the crest carries
 *   steep   the furthest front of the steep pocket's runs on that crest, x (none without the pocket)
 *   band    behind the drawn front, on that crest in the drawn band's table as the page gets it: how many metres back the first
 *           column with any foam lies, the first with a strength of 0.5 or more, and the first whose raised body is whole
 *           (a thickness of 0.2 m or more): where the white body starts behind the front
 *   curls   how many of the clear lip's slices (`writeCurls`) lie on that crest within 10 m behind the drawn front
 * One JSON line a reading and arm: { t, g, z (the crest at the tip), sea, drawn, pieces, steep, band: [any, half, body], curls }. Read with front.py.
 */
import '../../../../scripts/stability-location';
import { appendFileSync, writeFileSync } from 'node:fs';
import { surfZoneConfigFor } from '../../../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../../../src/game/SurfConditions';
import { CURL_CAPACITY, CURL_FIELD, CURL_STRIDE } from '../../../../src/wave/SpillingCurl';
import { ROLLER_FIELD, ROLLER_SLOTS, ROLLER_STRIDE } from '../../../../src/wave/SpillingRoller';
import { SurfZoneSimulation, type SurfZoneConfig } from '../../../../src/wave/SurfZoneSimulation';

type Any = any;
const E = process.env, SEED = Number(E.SEED ?? 1), SWELL = E.SWELL ?? 'practice', SECONDS = Number(E.SECONDS ?? 120), EVERY = Number(E.EVERY ?? 6), OUT = E.OUT!;
(globalThis as { location?: { search: string } }).location = { search: E.SEARCH! };
const settings = physicalSettingsFor('canyon', { swell: SWELL, tide: 'mid', wind: 'calm', time: 'midday' } as Any, { stage: 2, compute: 'auto' } as Any);
const config = { ...surfZoneConfigFor(settings as Any, SEED, true), compute: 'cpu' } as SurfZoneConfig & Record<string, unknown>;
const sim = new SurfZoneSimulation(config), solver = sim.solver as Any, spilling = (sim as Any).spilling, pocket = (sim as Any).pocket;
const { nx, nz, xCenters, zCenters, dx } = solver as { nx: number; nz: number; xCenters: Float64Array; zCenters: Float64Array; dx: number };
const r = (v: number, n = 1) => (Number.isFinite(v) ? Math.round(v * 10 ** n) / 10 ** n : null);
const column = (x: number) => Math.min(nx - 1, Math.max(0, Math.round((x - xCenters[0]) / dx)));
const firstRow: number = solver.rowBelow((sim as Any).tank.fineFrom);
const ARMS = [{ g: 1, tip: -112, way: -1 }, { g: 4, tip: 121, way: 1 }];
const curlSlices = new Float32Array(CURL_CAPACITY * CURL_STRIDE);
const rollerColumns = ((sim as Any).rollerColumns as number | undefined) ?? 0;
const table = new Float32Array(Math.max(1, rollerColumns) * ROLLER_SLOTS * ROLLER_STRIDE), look = new Float32Array(Math.max(1, rollerColumns) * ROLLER_SLOTS * 2);
writeFileSync(OUT, `${JSON.stringify({ kind: 'config', seed: SEED, swell: SWELL, line: (config as Any).canyonLine ?? null, hold: (config as Any).canyonHold ?? null, pocket: (config as Any).canyonPocket ?? null, t0: solver.time })}\n`);
/** The white rows of a column, z, most seaward first (strength over 0.15, wet, over 0.5 m deep at rest), from 190 m out to 25 m out. */
function whites(c: number): number[] {
  const out: number[] = [], s = solver.breakingStrength as Float64Array;
  for (let row = firstRow; row < nz; row += 1) {
    const i = row * nx + c, z = zCenters[row];
    if (z < -190) continue;
    if (z > -25) break;
    if (s[i] > 0.15 && solver.h[i] > 0.05 && solver.restLevel - solver.bed[i] > 0.5) out.push(z);
  }
  return out;
}
const end = solver.time + SECONDS; let n = 0;
while (solver.time < end) {
  sim.step(1 / 60); n += 1; if (n % EVERY) continue;
  if (rollerColumns > 0) sim.writeRoller(table, look);
  const curlCount = sim.writeCurls(curlSlices);
  for (const arm of ARMS) {
    // The newest crest at the tip: the most seaward white within 6 m of the tip along shore.
    let z0 = Number.NaN, c0 = -1;
    for (let k = -6; k <= 6; k += 1) { const c = column(arm.tip + k), w = whites(c); if (w.length && !(w[0] >= z0)) { z0 = w[0]; c0 = c; } }
    if (!(z0 === z0)) continue;
    // Along that crest, outward.
    const line = new Map<number, number>([[c0, z0]]);
    let sea = c0, z = z0;
    for (let c = c0 + arm.way; c >= 0 && c < nx; c += arm.way) {
      const near = whites(c).filter((w) => Math.abs(w - z) <= 4).sort((a, b) => Math.abs(a - z) - Math.abs(b - z))[0];
      if (near !== undefined) { sea = c; z = near; line.set(c, near); } else if (Math.abs(c - sea) > 6) break;
    }
    const crestNear = (c: number) => { let best = Number.NaN, d = Infinity; for (const [k, v] of line) if (Math.abs(k - c) < d) { d = Math.abs(k - c); best = v; } return best; };
    let drawn = Number.NaN, pieces = 0;
    const waves = spilling.waves as Any[];
    waves.forEach((wave, index) => {
      if (wave.group !== arm.g || !Number.isFinite(wave.frontX)) return;
      const cf = column(wave.frontX); let cz = Number.NaN;
      for (let k = 0; k < 12 && !(cz === cz); k += 1) cz = spilling.crestAt(index, cf - arm.way * k);
      if (!(cz === cz) || Math.abs(cz - crestNear(cf)) > 8) return;
      pieces += 1;
      if (!(drawn === drawn) || (wave.frontX - drawn) * arm.way > 0) drawn = wave.frontX;
    });
    let steep = Number.NaN;
    for (const run of ((pocket?.runs ?? []) as Any[])) {
      if (run.group !== arm.g || run.absorbed || !Number.isFinite(run.front) || Math.abs(run.z - crestNear(column(run.front))) > 8) continue;
      if (!(steep === steep) || (run.front - steep) * arm.way > 0) steep = run.front;
    }
    let curls = 0;
    if (drawn === drawn) for (let k = 0; k < curlCount; k += 1) {
      const x = curlSlices[k * CURL_STRIDE + CURL_FIELD.x], back = (drawn - x) * arm.way;
      if (back >= -1 && back <= 10 && Math.abs(curlSlices[k * CURL_STRIDE + CURL_FIELD.z] - crestNear(column(x))) <= 8) curls += 1;
    }
    // Behind the drawn front, in the drawn table: the first column with foam, with half strength, with its whole raised body.
    const band: (number | null)[] = [null, null, null];
    if (drawn === drawn && rollerColumns > 0) {
      const cf = column(drawn);
      for (let k = 0; k <= 16; k += 1) {
        const c = cf - arm.way * k;
        if (c < 0 || c >= nx) break;
        const zc = crestNear(c);
        let scale = 0, thick = 0;
        for (let slot = 0; slot < ROLLER_SLOTS; slot += 1) {
          const o = (slot * nx + c) * ROLLER_STRIDE;
          if (table[o + ROLLER_FIELD.scale] > scale && Math.abs(table[o + ROLLER_FIELD.crest] - zc) <= 8) { scale = table[o + ROLLER_FIELD.scale]; thick = table[o + ROLLER_FIELD.thickness]; }
        }
        if (scale > 0 && band[0] === null) band[0] = k;
        if (scale >= 0.5 && band[1] === null) band[1] = k;
        if (scale >= 0.5 && thick >= 0.2 && band[2] === null) band[2] = k;
      }
    }
    appendFileSync(OUT, `${JSON.stringify({ t: r(solver.time, 2), g: arm.g, z: r(z0), sea: xCenters[sea], drawn: r(drawn), pieces, steep: r(steep), band, curls })}\n`);
  }
}
appendFileSync(OUT, `${JSON.stringify({ kind: 'done', time: r(solver.time, 2) })}\n`);
