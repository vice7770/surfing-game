/**
 * Records what the page draws the surfer from: the rider's snapshot (`writeRiderSnapshot`), the board's pose, the head's look and the
 * input, every 1/60 s step, for several scripted riders on ONE Canyon sea (riders read the water and never push it, as in
 * `scripts/stability-ride.ts` `MODE=organic`, whose take-off drive this is). Changes nothing in the game.
 *
 *   ./node_modules/.bin/rolldown docs/research/new-rider/human-movement/tools/record-rides.ts -o dist/scripts/record-rides.mjs --format esm --platform node
 *   (`LEAD=8`: the paddling too, so many seconds before the pop-up; `STANCES=regular,goofy`: each script in both)
 *   (`LIE=10:180:paddle,20:0:rest`: at the first of `WAVES`, surfers who only lie there, so many m shoreward of the break, that heading in degrees, 0 to the beach)
 *   (`NEARER=0,12`: each script from so many m nearer the beach too, named `normal+12`)
 *   (`BODIES=today,own`: each script on today's body and on a surfer with a body of their own, `?lying=body`, named `own-normal`: the same waves)
 *   env ADDRESS=<file with the owner's switches> SWELL=medium SEED=1 PERIODS=6 OUT=<file.json> node --max-old-space-size=3200 dist/scripts/record-rides.mjs
 */
import '../../../../../scripts/stability-location';
import { whiteWaterAhead } from '../../../../../src/physics/whiteWaterAhead';
import { readFileSync, writeFileSync } from 'node:fs';
import { Vector3 } from 'three';
import { surfZoneConfigFor } from '../../../../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../../../../src/game/SurfConditions';
import { PhysicalSurfWater } from '../../../../../src/physics/PhysicalSurfWater';
import { RideSession } from '../../../../../src/physics/RideSession';
import { createWaterSample, type SurfWater } from '../../../../../src/physics/SurfWater';
import { inTakeOffWindow, playerCue, speedThroughWater } from '../../../../../src/physics/takeOffCue';
import { WaveFrameGauge } from '../../../../../src/physics/waveFrame';
import { RIDER_SNAPSHOT, writeRiderSnapshot } from '../../../../../src/wave/SurfZoneRunner';
import { SurfZoneSimulation, rideLineupAlong, rideLineupOffset, type SurfZoneConfig } from '../../../../../src/wave/SurfZoneSimulation';
import { SCRIPTS, type Script } from './scripts';

const STEP = 1 / 60;
const search = `?${readFileSync(process.env.ADDRESS!, 'utf8').trim().replace(/^.*?\?/, '')}${process.env.EXTRA ?? ''}`;
const SWELL = (process.env.SWELL ?? 'medium') as 'medium' | 'big';
const SEED = Number(process.env.SEED ?? 1);
const PERIODS = Number(process.env.PERIODS ?? 6);
const RIDE = Number(process.env.RIDE ?? 9);
const LEAD = Number(process.env.LEAD ?? 0);
/** Surfers in the way of the broken waves, who never get up: recorded from where they are put until 18 s later. */
const LIE = (process.env.LIE ?? '').split(',').filter(Boolean).map((text) => text.split(':'));
/** Where the surfers are put, m nearer the beach than the lineup. */
const NEARER = (process.env.NEARER ?? '0').split(',').map(Number);
/** The bodies that lie there and get up: the address's, or both, whatever it says. */
const BODIES = (process.env.BODIES ?? '').split(',').filter(Boolean) as ('today' | 'own')[];
const STANCES = (process.env.STANCES ?? '').split(',').filter(Boolean) as ('regular' | 'goofy')[];
/** Only these waves get riders (big, seed 1: 6, 9 and 11 can be ridden at the owner's address), so the sea alone runs for the others. */
const WAVES = process.env.WAVES?.split(',').map(Number);
/** The riders whose sea is stored too, for the strips: heights on a 5 m square about the board, every third step. */
const SEA = (name: string) => ['turn-left', 'turn-right', 'crouch', 'compress'].includes(name) || name.startsWith('round-');
const only = process.env.SCRIPTS?.split(',');
const scripts = SCRIPTS.filter((s) => !only || only.includes(s.name));
(globalThis as unknown as { location: { search: string } }).location = { search };
// The ride's options the session takes from the config: the stability report's own list, read from its source so the two can't disagree.
const keys = [...readFileSync('scripts/stability-ride.ts', 'utf8').match(/const RIDER_KEYS = \[([\s\S]*?)\] as const/)![1].replace(/\/\/.*$/gm, '').matchAll(/'([^']+)'/g)].map((m) => m[1]);

const settings = physicalSettingsFor('canyon', { swell: SWELL, tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'auto' });
const config = { ...surfZoneConfigFor(settings, SEED, true), compute: 'cpu' } as SurfZoneConfig & Record<string, unknown>;
const opts: Record<string, unknown> = {};
for (const key of keys) if (config[key] !== undefined) opts[key] = config[key];
const wall = Date.now();
const sim = new SurfZoneSimulation(config);
const physical = PhysicalSurfWater.forSimulation(sim, undefined, 1);
const water: SurfWater = {
  sampleAt: (x, y, z, o) => physical.sampleAt(x, y, z, o), surfaceAt: (x, z) => physical.surfaceAt(x, z),
  addReaction: () => {}, setSampleTime: (offset: number) => physical.setSampleTime(offset),
};
const focus = sim.breakPoint();
const startX = focus.x + rideLineupAlong(config);
const startZ = focus.z - rideLineupOffset(config);
const LATER = config.cueLater === 'on';
const sample = createWaterSample();
const point = new Vector3();
const direction = (config.directionDegrees * Math.PI) / 180;

/** One drawn-from frame: time since the stand (negative before it), the snapshot, the board, and what the page adds. */
interface Frame { t: number; rider: number[]; board: number[]; look: number; touch: [number, number]; input: Record<string, number>; reserve: number; speed: number; sea?: number[]; white?: number; line?: number[][]; breaking?: number; stroke?: unknown; stance?: string }
interface Rider {
  own: boolean; script: Script; stance?: 'regular' | 'goofy'; lies?: 'paddle' | 'rest'; wave: number; session: RideSession; gauge: WaveFrameGauge; sprinting: boolean; seen: boolean; done: boolean; placed: number;
  popAt?: number; standAt?: number; fellAt?: number; cause?: string; frames: Frame[]; trimmed: boolean;
}
const riders: Rider[] = [];
const round = (x: number) => (Number.isFinite(x) ? Number(x.toFixed(5)) : null) as number;

/** The water at the surface along the board's nose, each half metre from 6 behind to 8 ahead: air in it, breaking, depth, its flow toward the nose. */
function line(session: RideSession): number[][] {
  const { position: p, orientation: q } = session.board;
  point.set(0, 0, 1).applyQuaternion(q).setY(0).normalize();
  const { x, z } = point;
  return Array.from({ length: 29 }, (_, i) => {
    const [px, pz] = [p.x + (i / 2 - 6) * x, p.z + (i / 2 - 6) * z];
    water.sampleAt(px, water.surfaceAt(px, pz) - 0.05, pz, sample);
    return [sample.voidFraction ?? 0, sample.breaking, sample.surfaceY, sample.waterDepth, sample.flowX * x + sample.flowZ * z].map((v) => Number(v.toFixed(3)));
  });
}

function step(r: Rider, t: number): void {
  const { session } = r;
  const { board } = session;
  const frame = r.gauge.update(water, board.centerOfMass, board.velocity, STEP, 55);
  if (frame.valid && frame.aheadOfCrest > 3 && frame.crestSpeed > 2) r.seen = true;
  const closing = frame.crestSpeed - frame.speedShoreward;
  const toCrest = r.seen && frame.valid && frame.aheadOfCrest > 0 && closing > 0.5 ? frame.aheadOfCrest / closing : Infinity;
  const prone = session.phase === 'prone';
  const today = prone && (session.rider.popUpCue || inTakeOffWindow(frame));
  const cue = prone && playerCue(today, today && LATER ? speedThroughWater(board, water, sample) : 0, LATER);
  let pop = false;
  if (prone && r.popAt === undefined && r.seen && !r.lies) {
    if (toCrest <= 2) r.sprinting = true;
    if (cue) pop = true;
  }
  if (pop) r.popAt = t;
  const since = r.standAt === undefined ? -1 : t - r.standAt;
  const standing = session.phase === 'standing';
  const asked = r.standAt !== undefined && session.rider.attached ? r.script.input(since) : {};
  if (standing && !r.trimmed && speedThroughWater(board, water, sample) >= 4.4) r.trimmed = true;
  const input = {
    paddle: prone && !pop && r.popAt === undefined && r.lies !== 'rest', sprint: prone && r.sprinting && !pop, popUp: pop, steer: 0,
    ...(standing && !r.trimmed ? { trim: 1 } : {}), ...asked,
  };
  session.step(STEP, water, input);
  if (session.phase === 'standing' && r.standAt === undefined) r.standAt = t;
  if (!session.rider.attached && r.fellAt === undefined) { r.fellAt = t; r.cause = session.separation; }
  if (LEAD > 0 && !r.lies && r.popAt === undefined && r.frames.length >= LEAD * 60) r.frames.shift();
  if (r.popAt !== undefined || LEAD > 0 || r.lies) {
    const rider = new Float64Array(RIDER_SNAPSHOT.length);
    writeRiderSnapshot(session, false, rider, point);
    const { position: p, orientation: q } = board;
    r.frames.push({
      t, rider: [...rider].map(round), board: [p.x, p.y, p.z, q.x, q.y, q.z, q.w, 1].map(round),
      look: session.rider.attached ? round(session.rider.flowLook) : 0, touch: [round(session.rider.handTouch(0)), round(session.rider.handTouch(1))], input: { steer: input.steer, trim: 0, crouch: 0, compress: 0, ...asked, ...(LEAD > 0 || r.lies ? { paddle: input.paddle ? 1 : 0, sprint: input.sprint ? 1 : 0 } : {}) },
      ...((LEAD > 0 || r.lies) && session.rider.attached ? { stroke: { ...session.rider.paddleStroke } } : {}), ...(r.stance ? { stance: r.stance } : {}),
      ...(session.rider.attached ? { began: round(t - session.rider.inPhase) } : {}),
      ...(r.own ? { ownRise: session.rider.ownRiseAt(t) } : {}),
      reserve: round(session.rider.balanceReserve), speed: round(Math.hypot(board.velocity.x, board.velocity.z)),
      ...(r.lies ? { white: round(water.sampleAt(p.x, p.y, p.z, sample).voidFraction ?? 0), breaking: round(sample.breaking), line: line(session), near: whiteWaterAhead(water, board.position, board.velocity, point.set(Math.sin(session.heading), 0, Math.cos(session.heading)), sample, { time: Infinity, from: 0 }) } : {}),
      ...((r.lies || SEA(r.script.name)) && Math.round(t * 60) % 3 === 0 ? { sea: Array.from({ length: 121 }, (_, i) => Number(water.surfaceAt(p.x + ((i % 11) - 5) * 0.5, p.z + (Math.floor(i / 11) - 5) * 0.5).toFixed(3))) } : {}),
    });
  }
  if (r.fellAt !== undefined && t > r.fellAt + 0.5) r.done = true;
  if (r.standAt !== undefined && t - r.standAt >= RIDE) r.done = true;
  if (r.popAt === undefined && t - r.placed > 19) r.done = true;
  if (r.popAt !== undefined && r.standAt === undefined && t > r.popAt + 3) r.done = true;
}

const history: number[] = [];
const span = Math.round((0.5 * config.peakPeriod) / STEP);
let last = -Infinity;
let waves = 0;
const end = sim.solver.time + PERIODS * config.peakPeriod;
const placing = () => sim.solver.time < end && (!WAVES || waves < Math.max(...WAVES));
while (placing() || riders.some((r) => !r.done)) {
  sim.step(STEP);
  const t = sim.solver.time;
  if (placing()) {
    history.push(water.surfaceAt(startX, startZ - 36));
    if (history.length > span) history.shift();
    const n = history.length;
    if (n >= 3 && history[n - 2] > history[n - 3] && history[n - 2] >= history[n - 1] && history[n - 2] - Math.min(...history) >= 0.3 * config.significantHeight && t - last > 0.4 * config.peakPeriod) {
      last = t;
      waves += 1;
      console.log(`wave ${waves} at ${t.toFixed(1)}, ${((Date.now() - wall) / 1000).toFixed(0)} s`);
      if (waves === WAVES?.[0]) for (const [at, heading, lies] of LIE) {
        const session = new RideSession(opts as ConstructorParameters<typeof RideSession>[0]);
        session.place({ x: startX, z: focus.z + Number(at), heading: (Number(heading) * Math.PI) / 180, speed: 0, phase: 'prone' }, water);
        riders.push({ own: config.lying === 'body', script: { ...SCRIPTS[0], name: `${lies}-${heading}-${at}` }, lies: lies as 'paddle' | 'rest', wave: waves, session, gauge: new WaveFrameGauge({ directionX: Math.sin(direction), directionZ: Math.cos(direction) }), sprinting: false, seen: false, done: false, placed: t, frames: [], trimmed: false });
      }
      if (!(LIE.length && waves === WAVES?.[0]) && (!WAVES || WAVES.includes(waves))) for (const nearer of NEARER) for (const from of scripts) for (const stance of STANCES.length ? STANCES : [undefined]) for (const body of BODIES.length ? BODIES : [undefined]) {
        const own = body ? body === 'own' : config.lying === 'body';
        const script = { ...from, name: `${body === 'own' ? 'own-' : ''}${from.name}${nearer ? `+${nearer}` : ''}` };
        const session = new RideSession({ ...opts, ...(stance ? { stance } : {}), ...(body ? { lying: own ? 'body' : undefined } : {}) } as ConstructorParameters<typeof RideSession>[0]);
        session.place({ x: startX + nearer * Math.sin(direction), z: startZ + nearer * Math.cos(direction), heading: 0, speed: 0, phase: 'prone' }, water);
        riders.push({ own, script, stance, wave: waves, session, gauge: new WaveFrameGauge({ directionX: Math.sin(direction), directionZ: Math.cos(direction) }), sprinting: false, seen: false, done: false, placed: t, frames: [], trimmed: false });
      }
    }
  }
  for (const r of riders) if (!r.done) step(r, t);
}
writeFileSync(process.env.OUT!, JSON.stringify({
  search, swell: SWELL, seed: SEED, options: opts, wall: (Date.now() - wall) / 1000,
  rides: riders.filter((r) => r.standAt !== undefined || r.lies).map((r) => ({ script: r.stance === 'goofy' ? `${r.script.name}-goofy` : r.script.name, wave: r.wave, stand: r.standAt ?? r.placed, pop: r.popAt, fell: r.fellAt ?? null, cause: r.cause ?? null, frames: r.frames })),
}));
for (const r of riders) console.log(r.script.name.padEnd(14), 'wave', r.wave, 'stood', r.standAt?.toFixed(2) ?? '-', 'for', r.standAt === undefined ? '-' : ((r.fellAt ?? r.standAt + RIDE) - r.standAt).toFixed(2), r.fellAt === undefined ? '' : `fell (${r.cause})`);
console.log(`${((Date.now() - wall) / 1000).toFixed(0)} s`);
