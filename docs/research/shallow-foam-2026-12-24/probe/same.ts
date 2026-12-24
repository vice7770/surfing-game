/**
 * Nothing felt changes: the sea of `ADDRESS` (a file with the game's switches), its whole step (hold, foam, spray, readout) and after each step the drawn
 * roller's table, as the game writes it. A digest of every water, foam and breaking field once a second, to compare two builds of the game line by line (the
 * drawn table is timed, not in the digest: `OUT`.cost, one line a second with the step's and the table's median ms); with it the surfer's start and one surfer who reads that sea (paddles from the
 * game's start, up at its cue, Compress, the stick toward -x from 1 s on; again on the next wave when the last let go of him), his whole state each second and
 * when and where he stood. FELT=1: the digest leaves the drawn foam out (what the surfer feels alone); DRAWN=1: the drawn roller's table is in it too (a map the change must not touch); PLAIN=1: the straight map's drawn white without its wander and its ragged clearing. Env: ADDRESS (a file; empty: no switches), KEYS (a file: the ride's own switches), SWELL, SEED, LONG (s), OUT.
 */
import '../../../../scripts/stability-location';
import { createHash } from 'node:crypto';
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { surfZoneConfigFor } from '../../../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../../../src/game/SurfConditions';
import { PhysicalSurfWater } from '../../../../src/physics/PhysicalSurfWater';
import { RideSession } from '../../../../src/physics/RideSession';
import { createWaterSample, type SurfWater } from '../../../../src/physics/SurfWater';
import { inTakeOffWindow, playerCue, speedThroughWater } from '../../../../src/physics/takeOffCue';
import { WaveFrameGauge } from '../../../../src/physics/waveFrame';
import { ROLLER_SLOTS, ROLLER_STRIDE } from '../../../../src/wave/SpillingRoller';
import { BAND_LOOK_STRIDE } from '../../../../src/wave/SpillingCurl';
import { SurfZoneSimulation, alongShoreOf, rideLineupAlong, rideLineupOffset, tankLayout, tankRiderBounds } from '../../../../src/wave/SurfZoneSimulation';
const E = process.env;
(globalThis as any).location = { search: E.ADDRESS ? readFileSync(E.ADDRESS, 'utf8').trim() : '' };
const settings = physicalSettingsFor((E.SPOT ?? 'canyon') as any, { swell: E.SWELL ?? 'medium', tide: 'mid', wind: 'calm', time: 'midday' } as any, { stage: 2, compute: 'auto' } as any);
const config: any = { ...surfZoneConfigFor(settings as any, Number(E.SEED ?? 1), true), compute: 'cpu', ...(E.DX ? { dx: Number(E.DX) } : {}) };
const sim: any = new SurfZoneSimulation(config);
if (E.PLAIN && sim.curl) sim.curl.options.raggedShoulder = false;
writeFileSync(E.OUT!, `${JSON.stringify(config)}\n`);
const arrays = (o: any): [string, ArrayBufferView][] => Object.entries(o ?? {}).filter(([, v]) => ArrayBuffer.isView(v)).sort(([a], [b]) => (a < b ? -1 : 1)) as any;
const digest = () => {
  const hash = createHash('sha1');
  for (const part of [sim.solver, sim.breaking, ...(E.FELT ? [] : [sim.foam]), sim.aeration, sim.whitewater, sim.felt]) for (const [name, v] of arrays(part)) { hash.update(name); hash.update(new Uint8Array(v.buffer, v.byteOffset, v.byteLength)); }
  hash.update(JSON.stringify([sim.solver.time, sim.readoutPeaks?.(), sim.breakPoint(), sim.spilling?.waves?.map((w: any) => [w.id, w.group])]));
  if (E.DRAWN) for (const v of [table, look]) hash.update(new Uint8Array(v.buffer, v.byteOffset, v.byteLength));
  return hash.digest('hex').slice(0, 16);
};
const emit = (line: string) => appendFileSync(E.OUT!, `${line}\n`);
const focus = sim.breakPoint(), start = { x: focus.x + rideLineupAlong(config), z: focus.z - rideLineupOffset(config) };
emit(`start ${JSON.stringify({ focus, start, tank: tankLayout(config), along: alongShoreOf(config), bounds: tankRiderBounds(config) })}`);
// The surfer.
const opts: any = {}; for (const key of E.KEYS ? readFileSync(E.KEYS, 'utf8').split(',') : []) if (config[key] !== undefined) opts[key] = config[key];
const physical = PhysicalSurfWater.forSimulation(sim, undefined, 1), under = createWaterSample();
const water: SurfWater = { sampleAt: (x, y, z, o) => physical.sampleAt(x, y, z, o), surfaceAt: (x, z) => physical.surfaceAt(x, z), addReaction: () => {}, setSampleTime: (o: number) => physical.setSampleTime(o) };
let session: RideSession | undefined, gauge: WaveFrameGauge, seen = false, stoodAt: number | undefined, poppedAt: number | undefined, gone = 0, last = -1, before = -1;
const ride = () => {
  const t = sim.solver.time, far = water.surfaceAt(start.x, start.z - 36);
  if (!session) { // A crest of 0.3 Hs or more 36 m seaward of him: he is there, lying down.
    if (last > before && last >= far && last > 0.3 * config.significantHeight) {
      session = new RideSession(opts); session.place({ x: start.x, z: start.z, heading: 0, speed: 0, phase: 'prone' }, water);
      gauge = new WaveFrameGauge({ directionX: 0, directionZ: 1 }); seen = false; stoodAt = poppedAt = undefined; gone = 0; emit(`placed ${t}`);
    }
    before = last; last = far; return;
  }
  const { board } = session, f = gauge.update(water, board.centerOfMass, board.velocity, 1 / 60, 55), prone = session.phase === 'prone';
  if (f.valid && f.aheadOfCrest > 3 && f.crestSpeed > 2) seen = true;
  const today = prone && (session.rider.popUpCue || inTakeOffWindow(f));
  const pop = seen && poppedAt === undefined && prone && playerCue(today, today && config.cueLater === 'on' ? speedThroughWater(board, water, under) : 0, config.cueLater === 'on');
  if (pop) poppedAt = t;
  const since = stoodAt === undefined ? -1 : t - stoodAt;
  session.step(1 / 60, water, { paddle: prone && poppedAt === undefined, sprint: prone && seen && poppedAt === undefined, popUp: pop, steer: since >= 1 ? -1 : 0, ...(since >= 0.2 ? { compress: 1 } : {}) } as any);
  if (session.phase === 'standing' && stoodAt === undefined) { stoodAt = t; emit(`stood ${t} ${JSON.stringify([board.position, board.velocity])}`); }
  const passed = seen && f.valid && f.aheadOfCrest < -3; gone += passed || !session.rider.attached ? 1 / 60 : 0;
  if (gone > 1.5) { emit(`over ${t} ${session.separation ?? 'the wave went on'}`); session = undefined; last = before = -1; }
};
const rider = () => (session ? createHash('sha1').update(JSON.stringify([session.phase, session.board.position, session.board.orientation, session.board.velocity, session.board.angularVelocity, session.rider.position, session.rider.velocity])).digest('hex').slice(0, 16) : '-');
const table = new Float32Array(sim.rollerColumns * ROLLER_SLOTS * ROLLER_STRIDE), look = new Float32Array(sim.curl ? sim.rollerColumns * ROLLER_SLOTS * BAND_LOOK_STRIDE : 0);
const steps: number[] = [], tables: number[] = [], middle = (v: number[]) => [...v].sort((a, b) => a - b)[v.length >> 1];
writeFileSync(`${E.OUT!}.cost`, '');
emit(`0 ${digest()}`);
for (let second = 1; second <= Number(E.LONG ?? 60); second += 1) { for (let k = 0; k < 60; k += 1) { const a = performance.now(); sim.step(1 / 60); const b = performance.now(); sim.writeRoller(table, look); const c = performance.now(); steps.push(b - a); tables.push(c - b); ride(); } emit(`${second} ${digest()} ${rider()}`); appendFileSync(`${E.OUT!}.cost`, `${second} ${middle(steps.slice(-60)).toFixed(3)} ${middle(tables.slice(-60)).toFixed(4)} ${Math.min(...tables.slice(-60)).toFixed(4)}\n`); }
appendFileSync(`${E.OUT!}.cost`, `all: step ${middle(steps).toFixed(3)} ms, drawn table ${middle(tables).toFixed(4)} ms\n`);
