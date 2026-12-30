/**
 * The Canyon's steep wall at the reef's corner, wave by wave: how steep it stands, along how many metres, when and where, and how fast the crest and the half height run in there.
 * The sea alone, from its first second, made as the stability report makes it (`stability-ride.ts`, `MODE=organic`), so its waves are the ones the report's surfers ride: `placed` tells each wave's moment as the report's rows do.
 *
 *   node_modules/.bin/rolldown scripts/reef-corner.ts -o /tmp/reef-corner.mjs --format esm --platform node
 *   env ADDRESS=address.txt EXTRA='&waterSteps=one' SWELL=big SEED=1 TO=218 SEA_TOUCH=two OUT=out.jsonl node /tmp/reef-corner.mjs        (EXTRA, SEA_TOUCH as in the report's rides)
 *
 * Twenty looks a second. A row a wave that has lanes (`steepMap.ts`): `columns` names the numbers of each metre along it, from 6 m behind the white's leading end to 24 m ahead. `deg`: the steepest metre across shore,
 * on the water the surfers ride (the wall laid over the sea), as `top-turn/tools/faces.ts` counts it, half a metre from one height to the next; at every second look, up to 16 m ahead of the white. `edge`: how far the crest is past the reef's edge, m (under 0: before it).
 */
import './stability-location';
import { ADDRESS_FILE, readAddress } from './stability-address';
import { appendFileSync, writeFileSync } from 'node:fs';
import { surfZoneConfigFor } from '../src/game/PhysicalMode';
import { physicalSettingsFor } from '../src/game/SurfConditions';
import { PhysicalSurfWater } from '../src/physics/PhysicalSurfWater';
import { canyonReefEdgeZ } from '../src/wave/Bathymetry';
import { STEEP_SLOTS, STEEP_SLOT_FLOATS, SteepMap, emptyLane, steepFoot } from '../src/wave/steepMap';
import { SurfZoneSimulation, rideLineupAlong, rideLineupOffset, type SurfZoneConfig } from '../src/wave/SurfZoneSimulation';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const E = process.env, STEP = 1 / 60, DEG = 180 / Math.PI, OUT = E.OUT!, SEED = Number(E.SEED ?? 1), TO = Number(E.TO ?? 218), FROM = Number(E.FROM ?? 0), CREST_PROBE = 36;
const search = readAddress(E.ADDRESS ?? ADDRESS_FILE, E.EXTRA ?? '');
(globalThis as { location?: { search: string } }).location = { search };
const settings = physicalSettingsFor('canyon', { swell: (E.SWELL ?? 'big') as 'medium' | 'big', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'auto' });
const config = { ...surfZoneConfigFor(settings, SEED, true), compute: 'cpu' } as SurfZoneConfig & Record<string, unknown>;
const sim = new SurfZoneSimulation(config) as Any, { solver } = sim, physical = PhysicalSurfWater.forSimulation(sim, undefined, 1);
if (E.SEA_TOUCH === 'two') { const own = solver.stepParts; solver.stepParts = (dt: number): number => Math.max(2, own.call(solver, dt)); } else if (E.SEA_TOUCH) throw new Error(`SEA_TOUCH=two, not ${E.SEA_TOUCH}`);
const focus = sim.breakPoint(), startX = focus.x + rideLineupAlong(config), startZ = focus.z - rideLineupOffset(config);
writeFileSync(OUT, '');
const emit = (o: unknown): void => appendFileSync(OUT, `${JSON.stringify(o)}\n`), r = (v: number, n = 2) => Number(v.toFixed(n));
emit({ kind: 'control', swell: E.SWELL ?? 'big', seed: SEED, hs: config.significantHeight, tp: config.peakPeriod, startX: r(startX), startZ: r(startZ), waterSteps: config.waterSteps ?? null, touch: E.SEA_TOUCH ?? null, columns: ['x', 'crest', 'half', 'forward', 'share', 'height', 'edge', 'deg'] });
// The report's own eye for a wave: a crest 36 m out from the start.
const span = Math.round((0.5 * (config.peakPeriod as number)) / STEP), minRise = 0.3 * (config.significantHeight as number), history: number[] = [];
let last = Number.NEGATIVE_INFINITY, waves = 0, steps = 0;
const began = Date.now(), lane = emptyLane(), y: number[] = [], HALF = 0.5;
while (solver.time < TO) {
  sim.step(STEP);
  const t = solver.time as number;
  history.push(physical.surfaceAt(startX, startZ - CREST_PROBE));
  if (history.length > span) history.shift();
  const n = history.length;
  if (n >= 3 && history[n - 2] > history[n - 3] && history[n - 2] >= history[n - 1] && history[n - 2] - Math.min(...history) >= minRise && t - last > 0.4 * (config.peakPeriod as number)) { last = t; waves += 1; emit({ kind: 'placed', wave: waves, placed: r(t, 4) }); }
  steps += 1;
  if (t < FROM || steps % 3 !== 0 || !sim.steep?.live) continue;
  const map = new SteepMap(sim.steep.lanes), full = steps % 6 === 0;
  for (let slot = 0; slot < STEEP_SLOTS; slot += 1) {
    if (!(map.count(slot) > 0)) continue;
    const o = slot * STEEP_SLOT_FLOATS, white = map.data[o + 4], way = map.data[o + 5], columns: (number | null)[][] = [];
    let most = 0;
    for (let x = way > 0 ? Math.ceil(white - 6) : Math.floor(white + 6); way * (x - white) <= 24; x += way) {
      if (!map.laneAt(slot, x, lane)) continue;
      const { zc, m, d, g, top, low } = lane;
      most = Math.max(most, g);
      let deg: number | null = null;
      if (full && g > 0 && way * (x - white) <= 16 && way * (x - white) >= -2) {
        const from = zc + d - 1, count = Math.ceil((steepFoot(lane) + 3) / HALF);
        y.length = 0;
        for (let k = 0; k <= count; k += 1) y.push(physical.surfaceAt(x, from + k * HALF));
        let metre = 0;
        for (let k = 0; k + 2 <= count; k += 1) metre = Math.max(metre, y[k] - y[k + 2]);
        deg = r(Math.atan(metre) * DEG, 1);
      }
      columns.push([x, r(zc, 3), r(zc + m, 3), r(d), r(g), r(top - low), r(zc - canyonReefEdgeZ(x)), deg]);
    }
    if (columns.length > 0) emit({ kind: 'look', t: r(t, 4), slot, id: map.data[o + 6], white: r(white), way, most: r(most), full, at: columns });
  }
}
emit({ kind: 'done', waves, steps, seconds: r((Date.now() - began) / 1000, 1) });
console.log(`sea ${SEED}: ${steps} steps in ${r((Date.now() - began) / 1000, 1)} s, ${waves} waves`);
