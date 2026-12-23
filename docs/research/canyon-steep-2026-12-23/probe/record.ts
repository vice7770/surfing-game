/**
 * Records the straight Canyon's sea (`?canyonLine=reef`) as the page draws it, every step, for trying the steep face on it: the game's own
 * simulation, nothing drawn. Env: SWELL, SEED, FROM, TO (s), OUT (path without extension), EXTRA (more of the address).
 * OUT.json: the grid, the still depth at its nodes; a line of the foam front's waves a step. OUT.bin: each step's heights (nodes, Int16, 0.1 mm)
 * and breaking strength (cells, Uint8, 1/250).
 */
import '../../../../scripts/stability-location';
import { closeSync, openSync, writeFileSync, writeSync } from 'node:fs';
import { surfZoneConfigFor } from '../../../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../../../src/game/SurfConditions';
import { SurfZoneSimulation } from '../../../../src/wave/SurfZoneSimulation';

const E = process.env, OUT = E.OUT!, STEP = 1 / 60;
(globalThis as any).location = { search: `?canyonLine=reef&foamLayer=steady&foamBody=band&bandReach=lens${E.EXTRA ?? ''}` };
const settings = physicalSettingsFor('canyon', { swell: E.SWELL ?? 'medium', tide: 'mid', wind: 'calm', time: 'midday' } as any, { stage: 2, compute: 'auto' } as any);
const config: any = { ...surfZoneConfigFor(settings as any, Number(E.SEED ?? 1), true), compute: 'cpu', dx: Number(E.DX ?? 1) };
const sim: any = new SurfZoneSimulation(config, 'warm');
const s: any = sim.solver, { nx, dx, xCenters, zCenters } = s;
// LINE: until the game's hold goes by place, STEEP.md's trial of it (metres over the reef's edge): a column opens toward the beach of one line on the map.
if (E.LINE) {
  const over = Number(E.LINE), own = sim.hold, startZ = -210, edge = -150 + over;
  for (let c = 0; c < nx; c += 1) for (let r = s.rowBelow(-260); r < s.nz; r += 1) s.holdBreak(r * nx + c, false);
  const told = new Map<number, boolean>();
  sim.hold = { pace: own.pace, line: over, reset() {}, update() {
    if (told.size) return;
    for (let c = 0; c < nx; c += 1) {
      const x = xCenters[c], u = -x, start = Math.abs(x - 135) <= 9.01, run = !start && x < 135 && x >= -60;
      const line = start ? startZ : u < -55 ? startZ + ((edge - startZ) * (u + 135)) / 80 : edge + 0.9004 * (u + 55);
      for (let r = s.rowBelow(-260); r < s.nz; r += 1) { const cell = r * nx + c, still = s.restLevel - s.bed[cell], held = start || run ? zCenters[r] < line && still > 0.5 : still > 1.6; told.set(cell, held); s.holdBreak(cell, held); }
    }
  } };
  sim.hold.update();
}
const Tp = config.peakPeriod, FROM = Number(E.FROM ?? 24), TO = Number(E.TO ?? 50);
const X0 = -92, X1 = 160, Z0 = -238, Z1 = -14, W = X1 - X0 + 1, D = Z1 - Z0 + 1;
const heightAt = (x: number, z: number) => s.sampleCentered(s.h, x, z) + s.sampleCentered(s.bed, x, z);
const still: number[] = [];
for (let k = 0; k < D; k += 1) for (let i = 0; i < W; i += 1) still.push(Math.round(1000 * (s.restLevel - s.sampleCentered(s.bed, X0 + i, Z0 + k))) / 1000);
// The cells the white is read in: every column (dx) whose centre is in the window, every row.
const c0 = Math.max(0, Math.ceil((X0 - xCenters[0]) / dx)), c1 = Math.min(nx - 1, Math.floor((X1 - xCenters[0]) / dx)), r0 = s.rowBelow(Z0), r1 = s.rowBelow(Z1);
const cols = c1 - c0 + 1, rows = r1 - r0 + 1;
const fd = openSync(`${OUT}.bin`, 'w'), buf = Buffer.alloc(W * D * 2 + cols * rows), H = new Int16Array(buf.buffer, buf.byteOffset, W * D);
const steps: any[] = [];
const began = Date.now(); let n = 0;
while (s.time < TO - 1e-9) {
  const dt = s.time < 2 * Tp && s.time < FROM - 1 ? Math.min(s.maxStableStep(), STEP * 2) : STEP;
  sim.step(dt); n += 1;
  if (s.time < FROM) continue;
  for (let k = 0; k < D; k += 1) for (let i = 0; i < W; i += 1) H[k * W + i] = Math.max(-32767, Math.min(32767, Math.round(10000 * (heightAt(X0 + i, Z0 + k) - s.restLevel))));
  let o = W * D * 2; for (let r = r0; r <= r1; r += 1) for (let c = c0; c <= c1; c += 1) buf[o++] = Math.round(250 * Math.min(1, s.h[r * nx + c] > 0.05 ? s.breakingStrength[r * nx + c] : 0));
  writeSync(fd, buf);
  steps.push([Math.round(s.time * 1e4) / 1e4, sim.spilling.waves.map((w: any) => [w.id, w.group, w.direction, Math.round(100 * w.frontX) / 100])]);
}
closeSync(fd);
writeFileSync(`${OUT}.json`, JSON.stringify({ swell: E.SWELL ?? 'medium', seed: config.seed, hold: sim.hold?.line !== undefined ? `line ${sim.hold.line}` : sim.hold?.constructor?.name, pace: sim.hold?.pace, rest: s.restLevel, x0: X0, z0: Z0, w: W, d: D, dx, cx0: xCenters[c0], cols, rowZ: Array.from({ length: rows }, (_, r) => zCenters[r0 + r]), still, steps }));
console.log(`${OUT}: ${steps.length} steps from ${steps[0]?.[0]} to ${steps.at(-1)?.[0]} s, ${((Date.now() - began) / n).toFixed(1)} ms a step, ${n} steps`);
