/**
 * Writes down the Canyon's sea beside the reef, every step, nobody riding, so that the steep wall can be tried on it again and again (`sea.ts` reads it).
 *
 *   env ADDRESS=<file> [EXTRA=&swellForm=whole] SWELL=big SEED=118 FROM=50 TO=102 OUT=<path without extension> node record.mjs
 *
 * FROM, TO: the sea's own time, s. OUT.json: the grid, the still depths. OUT.bin: a step's heights at the drawn water's nodes (Int16, 0.1 mm), the breaking strength of
 * the cells (Uint8, 1/250) and the game's own lanes (Float32).
 */
import '../../../../scripts/stability-location';
import { closeSync, openSync, readFileSync, writeFileSync, writeSync } from 'node:fs';
import { configOf } from '../../../../scripts/timing-ride';
import { SurfZoneSimulation } from '../../../../src/wave/SurfZoneSimulation';
import { STEEP_FLOATS } from '../../../../src/wave/steepMap';

const E = process.env, OUT = E.OUT!, STEP = 1 / 60, FROM = Number(E.FROM ?? 50), TO = Number(E.TO ?? 100);
const config: any = configOf(readFileSync(E.ADDRESS!, 'utf8').trim() + (E.EXTRA ?? ''), (E.SWELL ?? 'big') as 'medium' | 'big', Number(E.SEED ?? 118));
const sim: any = new SurfZoneSimulation(config), s: any = sim.solver, { nx, dx, xCenters, zCenters } = s;
const X0 = -110, X1 = 130, Z0 = -238, Z1 = -14, W = X1 - X0 + 1, D = Z1 - Z0 + 1;
const still: number[] = [];
for (let k = 0; k < D; k += 1) for (let i = 0; i < W; i += 1) still.push(Math.round(1000 * (s.restLevel - s.sampleCentered(s.bed, X0 + i, Z0 + k))) / 1000);
const c0 = Math.max(0, Math.ceil((X0 - xCenters[0]) / dx)), c1 = Math.min(nx - 1, Math.floor((X1 - xCenters[0]) / dx)), r0 = s.rowBelow(Z0), r1 = s.rowBelow(-44), cols = c1 - c0 + 1, rows = r1 - r0 + 1;
const plain = W * D * 2 + cols * rows, lanesAt = plain + ((4 - (plain % 4)) % 4), buf = Buffer.alloc(lanesAt + STEEP_FLOATS * 4), H = new Int16Array(buf.buffer, buf.byteOffset, W * D), lanes = new Float32Array(buf.buffer, buf.byteOffset + lanesAt, STEEP_FLOATS);
const fd = openSync(`${OUT}.bin`, 'w'), times: number[] = [], began = Date.now();
let n = 0;
while (s.time < TO - 1e-9) {
  sim.step(STEP); n += 1;
  if (s.time < FROM) continue;
  for (let k = 0; k < D; k += 1) for (let i = 0; i < W; i += 1) H[k * W + i] = Math.max(-32767, Math.min(32767, Math.round(10000 * (s.sampleCentered(s.h, X0 + i, Z0 + k) + s.sampleCentered(s.bed, X0 + i, Z0 + k) - s.restLevel))));
  let o = W * D * 2; for (let r = r0; r <= r1; r += 1) for (let c = c0; c <= c1; c += 1) buf[o++] = Math.round(250 * Math.min(1, s.h[r * nx + c] > 0.05 ? s.breakingStrength[r * nx + c] : 0));
  if (sim.steep) lanes.set(sim.steep.lanes);
  writeSync(fd, buf);
  times.push(s.time);
}
closeSync(fd);
writeFileSync(`${OUT}.json`, JSON.stringify({ swell: E.SWELL, seed: config.seed, extra: E.EXTRA ?? '', rest: s.restLevel, x0: X0, z0: Z0, w: W, d: D, dx, cx0: xCenters[c0], cols, rowZ: Array.from({ length: rows }, (_, r) => zCenters[r0 + r]), bytes: buf.length, lanesAt, start: sim.spinUpSeconds, still, times }));
console.log(`${OUT.split('/').pop()}: ${times.length} steps from ${times[0]} to ${times.at(-1)} s, ${((Date.now() - began) / n).toFixed(1)} ms a step, ${n} steps, cells ${s.nx} x ${s.nz}`);
