/**
 * Writes down the Canyon's water over the whole map, nobody riding, for docs/research/whole-waves-2027-01-01: the surface every EVERY steps on columns 5 m apart, 1 m across shore (Int16,
 * 0.2 mm), and how hard it breaks (a byte); and the steep walls, lane by lane, every 6 steps. env ADDRESS (a file) SWELL SEED SECONDS OUT [EXTRA=&switch=] [CONFIG=<json laid over the sea's settings>]
 */
import './stability-location';
import { closeSync, openSync, readFileSync, writeFileSync, writeSync } from 'node:fs';
import { SurfZoneSimulation, rideLineupAlong, rideLineupOffset } from '../src/wave/SurfZoneSimulation';
import { STEEP_HEAD, STEEP_LANE_STRIDE, STEEP_SLOTS, STEEP_SLOT_FLOATS } from '../src/wave/steepMap';
import { configOf } from './timing-ride';
const E = process.env, OUT = E.OUT!, STEP = 1 / 60, EVERY = Number(E.EVERY ?? 12), SECONDS = Number(E.SECONDS ?? 150);
const config: any = configOf(readFileSync(E.ADDRESS!, 'utf8').trim() + (E.EXTRA ?? ''), (E.SWELL ?? 'big') as 'medium' | 'big', Number(E.SEED ?? 118));
if (E.CONFIG) Object.assign(config, JSON.parse(E.CONFIG));
const began = Date.now(), sim: any = new SurfZoneSimulation(config), s: any = sim.solver, focus = sim.breakPoint();
const start = { x: focus.x + rideLineupAlong(config), z: focus.z - rideLineupOffset(config) };
const XS: number[] = []; for (let x = -70; x <= 180; x += 5) XS.push(x);
const Z0 = -470, Z1 = -20, D = Z1 - Z0 + 1, W = XS.length;
const still = XS.map((x) => Array.from({ length: D }, (_, k) => Math.round(1000 * (s.restLevel - s.sampleCentered(s.bed, x, Z0 + k))) / 1000));
const fd = openSync(`${OUT}.bin`, 'w'), H = new Int16Array(W * D), B = new Uint8Array(W * D), times: number[] = [], first = s.time;
let tick = 0;
/** The steep walls as they stand: [s, the wave's number, the white's end x, then per lane with any of the shape x, crest z, height, share, step forward, the face's own length]. */
const walls: number[][] = [], r = (v: number) => Math.round(v * 100) / 100;
const look = () => {
  const now = sim.steep?.lanes;
  for (let slot = 0; now && slot < STEEP_SLOTS; slot += 1) {
    const at = slot * STEEP_SLOT_FLOATS, row: number[] = [];
    for (let n = 0; n < now[at + 1]; n += 1) { const o = at + STEEP_HEAD + n * STEEP_LANE_STRIDE; if (now[o + 6] > 0.02) row.push(r(now[at] + 2 * n), r(now[o] + now[o + 5]), r(now[o + 3] - now[o + 4]), r(now[o + 6]), r(now[o + 5]), r(now[o + 1])); }
    if (row.length) walls.push([r(s.time - first), now[at + 6], r(now[at + 4]), ...row]);
  }
};
const put = () => {
  for (let i = 0; i < W; i += 1) for (let k = 0; k < D; k += 1) {
    H[i * D + k] = Math.max(-32767, Math.min(32767, Math.round(10000 * (s.sampleCentered(s.h, XS[i], Z0 + k) + s.sampleCentered(s.bed, XS[i], Z0 + k) - s.restLevel) / 2)));
    B[i * D + k] = Math.round(250 * Math.min(1, Math.max(0, s.sampleCentered(s.breakingStrength, XS[i], Z0 + k))));
  }
  writeSync(fd, new Uint8Array(H.buffer)); writeSync(fd, B); times.push(Math.round(1000 * (s.time - first)) / 1000);
};
put();
while (s.time - first < SECONDS) { sim.step(STEP); tick += 1; if (tick % EVERY === 0) put(); if (tick % 6 === 0) look(); }
closeSync(fd);
writeFileSync(`${OUT}.json`, JSON.stringify({ swell: E.SWELL, seed: config.seed, height: config.significantHeight, period: config.peakPeriod, start, xs: XS, z0: Z0, depthCount: D, first, times, still, seconds: (Date.now() - began) / 1000, extra: E.EXTRA ?? null, dt: s.dt ?? null, grid: [s.nx, s.nz, s.dx], walls }));
console.log('done', OUT.split('/').pop(), 'grid', s.nx, s.nz, 'start', JSON.stringify(start), 'seconds', Math.round((Date.now() - began) / 1000));
