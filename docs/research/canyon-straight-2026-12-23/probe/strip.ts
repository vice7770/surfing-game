/** The foam from above, and how far the drawn white reaches: the game's whole step (hold, foam), the drawn band written 30 times a second as the page's worker does (a row for every time a column's reach is over FAR m: column, crest, reach, scale), and once a second the breaking and the foam field between x X0..X1 and z Z0..0, a byte a square metre each (breaking, dense, residual). Env: SWELL, SEED, FROM, LONG, OUT (rows), FRAMES (the bytes), LINE, ADDRESS (a file). */
import '../../../../scripts/stability-location';
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { surfZoneConfigFor } from '../../../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../../../src/game/SurfConditions';
import { SurfZoneSimulation } from '../../../../src/wave/SurfZoneSimulation';
import { ROLLER_FIELD as R, ROLLER_SLOTS, ROLLER_STRIDE } from '../../../../src/wave/SpillingRoller';
import { BAND_LOOK_STRIDE } from '../../../../src/wave/SpillingCurl';
const E = process.env, OUT = E.OUT!, FRAMES = E.FRAMES!;
const address = readFileSync(E.ADDRESS!, 'utf8').trim();
(globalThis as any).location = { search: (E.LINE ?? 'reef') === 'reef' ? address.replace('canyonLine=straight', 'canyonLine=reef') : address };
const settings = physicalSettingsFor('canyon', { swell: E.SWELL ?? 'small', tide: 'mid', wind: 'calm', time: 'midday' } as any, { stage: 2, compute: 'auto' } as any);
const config: any = { ...surfZoneConfigFor(settings as any, Number(E.SEED ?? 1), true), compute: 'cpu', dx: 1 };
const sim: any = new SurfZoneSimulation(config), s = sim.solver;
const X0 = Number(E.X0 ?? -100), X1 = Number(E.X1 ?? 190), Z0 = Number(E.Z0 ?? -240);
const cols: number[] = [], rows: number[] = [];
for (let c = 0; c < s.nx; c += 1) if (s.xCenters[c] > X0 && s.xCenters[c] < X1) cols.push(c);
for (let z = Z0 + 0.5; z < 0; z += 1) rows.push(s.rowBelow(z));
writeFileSync(OUT, `${JSON.stringify({ kind: 'config', swell: E.SWELL ?? 'small', seed: config.seed, line: config.canyonLine, x0: s.xCenters[cols[0]], z0: s.zCenters[rows[0]], w: cols.length, h: rows.length, tp: config.peakPeriod })}\n`);
writeFileSync(FRAMES, '');
const FROM = Number(E.FROM ?? 10), TO = FROM + Number(E.LONG ?? 90); let next = FROM, steps = 0;
const table = new Float32Array(s.nx * ROLLER_SLOTS * ROLLER_STRIDE), look = new Float32Array(s.nx * ROLLER_SLOTS * BAND_LOOK_STRIDE), FAR = Number(E.FAR ?? 12), r1 = (v: number) => Number(v.toFixed(1));
while (s.time < TO) {
  sim.step(1 / 60);
  if (++steps % 2 === 0) {
    sim.writeRoller(table, look); const far: number[][] = []; let most = 0;
    for (let slot = 0; slot < ROLLER_SLOTS; slot += 1) for (let c = 0; c < s.nx; c += 1) { const o = (slot * s.nx + c) * ROLLER_STRIDE; if (!(table[o + R.scale] > 0)) continue; most = Math.max(most, table[o + R.length]); if (table[o + R.length] > FAR) far.push([r1(s.xCenters[c]), r1(table[o + R.crest]), r1(table[o + R.length]), Number(table[o + R.scale].toFixed(2))]); }
    if (s.time >= FROM && (far.length || steps % 60 === 0)) appendFileSync(OUT, `${JSON.stringify({ kind: 'band', t: Number(s.time.toFixed(2)), most: r1(most), far })}\n`);
  }
  if (s.time < next) continue; next += 1;
  const f = sim.foam, n = cols.length * rows.length, b = Buffer.alloc(n * 3);
  let k = 0; for (const field of [s.breakingStrength, f.dense, f.residual]) for (const row of rows) for (const c of cols) { b[k] = Math.max(0, Math.min(255, Math.round(255 * field[row * s.nx + c]))); k += 1; }
  appendFileSync(FRAMES, b); appendFileSync(OUT, `${JSON.stringify({ kind: 'frame', t: Number(s.time.toFixed(2)) })}\n`);
}
