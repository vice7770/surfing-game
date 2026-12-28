/**
 * Records what the page draws a surfer from, every 1/60 s: the rider's snapshot, the board, the buttons and the little the ride
 * tells beside them, for many scripted surfers, Regular and Goofy, on ONE Canyon sea (they read the water and never push it). Each
 * ride goes on through its fall, the swim and the climb back on the board. `src/dev/peopleRides.ts` draws them. Changes nothing in the game.
 *
 *   ./node_modules/.bin/rolldown scripts/assets/people/moves/record.ts -o dist/scripts/record-people.mjs --format esm --platform node
 *   env ADDRESS=<file with the switches> SWELL=big SEED=1 WAVES=3,4 OUT=dist/people-moves node --max-old-space-size=3200 dist/scripts/record-people.mjs
 */
import '../../../stability-location';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { Vector3 } from 'three';
import { surfZoneConfigFor } from '../../../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../../../src/game/SurfConditions';
import { HoldReading } from '../../../../src/game/holdReading';
import { PhysicalSurfWater } from '../../../../src/physics/PhysicalSurfWater';
import { RideSession, type RideInput } from '../../../../src/physics/RideSession';
import { createWaterSample, type SurfWater } from '../../../../src/physics/SurfWater';
import { inTakeOffWindow, playerCue, speedThroughWater } from '../../../../src/physics/takeOffCue';
import { WaveFrameGauge } from '../../../../src/physics/waveFrame';
import { whiteWaterAhead } from '../../../../src/physics/whiteWaterAhead';
import { RIDER_SNAPSHOT, frontPumpSwingNow, writeRiderSnapshot } from '../../../../src/wave/SurfZoneRunner';
import { SurfZoneSimulation, rideLineupAlong, rideLineupOffset, type SurfZoneConfig } from '../../../../src/wave/SurfZoneSimulation';
import { LYING, SCRIPTS, type Script } from './scripts';

const STEP = 1 / 60;
const search = `?${readFileSync(process.env.ADDRESS!, 'utf8').trim().replace(/^.*?\?/, '')}`;
const SWELL = (process.env.SWELL ?? 'big') as 'medium' | 'big';
const SEED = Number(process.env.SEED ?? 1);
const WAVES = (process.env.WAVES ?? '3').split(',').map(Number);
const OUT = process.env.OUT ?? 'dist/people-moves';
const only = process.env.ONLY?.split(',');
/** Kept from before the pop-up, ridden at most, and kept after a fall and after the surfer lies on the board again, s. */
const LEAD = 5, RIDE = 12, AFTER = 22, AGAIN = 3;
(globalThis as unknown as { location: { search: string } }).location = { search };
// The ride's options, by the stability report's own list, read from its source.
const keys = [...readFileSync('scripts/stability-ride.ts', 'utf8').match(/const RIDER_KEYS = \[([\s\S]*?)\] as const/)![1].replace(/\/\/.*$/gm, '').matchAll(/'([^']+)'/g)].map((m) => m[1]);
const settings = physicalSettingsFor('canyon', { swell: SWELL, tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'auto' });
const config = { ...surfZoneConfigFor(settings, SEED, true), compute: 'cpu' } as SurfZoneConfig & Record<string, unknown>;
const options: Record<string, unknown> = {};
for (const key of keys) if (config[key] !== undefined) options[key] = config[key];

const sim = new SurfZoneSimulation(config);
const physical = PhysicalSurfWater.forSimulation(sim, undefined, 1);
const water: SurfWater = {
  sampleAt: (x, y, z, o) => physical.sampleAt(x, y, z, o), surfaceAt: (x, z) => physical.surfaceAt(x, z),
  addReaction: () => {}, setSampleTime: (offset: number) => physical.setSampleTime(offset),
};
const focus = sim.breakPoint();
const startX = focus.x + rideLineupAlong(config), startZ = focus.z - rideLineupOffset(config);
const LATER = config.cueLater === 'on';
const direction = (config.directionDegrees * Math.PI) / 180;
const sample = createWaterSample();
const point = new Vector3(), chest = new Vector3();
const round = (x: number, n = 5) => (Number.isFinite(x) ? Number(x.toFixed(n)) : null) as number;

interface Rider {
  script: Script; stance: 'regular' | 'goofy'; lies: boolean; wave: number; session: RideSession; gauge: WaveFrameGauge; hold: HoldReading; placed: number; done: boolean;
  seen: boolean; sprinting: boolean; trimmed: boolean; popAt?: number; standAt?: number; fellAt?: number; againAt?: number; cause?: string; down: boolean; held?: number; again: boolean; frames: unknown[];
}
const riders: Rider[] = [];
const put = (script: Script, stance: 'regular' | 'goofy', wave: number, lies: boolean): void => {
  const session = new RideSession({ ...options, stance } as ConstructorParameters<typeof RideSession>[0]);
  const at = script.at ?? { x: 0, z: 0, heading: 0 };
  session.place({ x: startX + at.x, z: (lies ? focus.z : startZ) + at.z, heading: at.heading, speed: 0, phase: 'prone' }, water);
  riders.push({
    script, stance, lies, wave, session, gauge: new WaveFrameGauge({ directionX: Math.sin(direction), directionZ: Math.cos(direction) }), hold: new HoldReading(), placed: sim.solver.time,
    done: false, seen: false, sprinting: false, trimmed: false, down: false, again: false, frames: [],
  });
};

/** The buttons of this step. */
function buttons(r: Rider, t: number): RideInput {
  const { session } = r, { board } = session;
  const input: RideInput = { paddle: false, sprint: false, popUp: false, steer: 0 };
  if (r.fellAt !== undefined && !session.rider.attached) {
    // Back to the board: reel it in, let go, take hold of it.
    const since = t - r.fellAt;
    if (since < 1.5) return input;
    if (session.recovery.state === 'free') { input.popUp = !r.down; input.reel = true; r.down = true; r.held = undefined; r.again = false; }
    else { r.down = false; r.held ??= since; if (!r.again && since - r.held >= 0.2) { r.again = true; input.popUp = true; } }
    return input;
  }
  if (r.fellAt !== undefined) return input;
  if (r.lies) return { ...input, ...r.script.input(t - r.placed, 0) };
  const frame = r.gauge.update(water, board.centerOfMass, board.velocity, STEP, 55);
  if (session.phase === 'prone') {
    if (frame.valid && frame.aheadOfCrest > 3 && frame.crestSpeed > 2) r.seen = true;
    const closing = frame.crestSpeed - frame.speedShoreward;
    const toCrest = r.seen && frame.valid && frame.aheadOfCrest > 0 && closing > 0.5 ? frame.aheadOfCrest / closing : Infinity;
    const today = session.rider.popUpCue || inTakeOffWindow(frame);
    const cue = playerCue(today, today && LATER ? speedThroughWater(board, water, sample) : 0, LATER);
    if (r.popAt === undefined && r.seen && toCrest <= 2) r.sprinting = true;
    if (r.popAt === undefined && r.seen && cue) { r.popAt = t; input.popUp = true; } else input.paddle = r.popAt === undefined;
    input.sprint = r.sprinting && input.paddle;
    return input;
  }
  if (session.phase === 'standing') {
    const q = board.orientation;
    const off = Math.atan2(2 * (q.x * q.z + q.w * q.y), 1 - 2 * (q.x * q.x + q.y * q.y)) * 180 / Math.PI;
    if (speedThroughWater(board, water, sample) >= 4.4) r.trimmed = true;
    // The owner trims forward from the stand until the board runs.
    return { ...input, ...(r.trimmed ? {} : { trim: 1 }), ...r.script.input(t - (r.standAt ?? t), off) };
  }
  return input;
}

function step(r: Rider, t: number): void {
  const { session } = r, { board } = session;
  const input = buttons(r, t);
  const free = session.surfer.active && session.recovery.state === 'free' && session.recovery.inReach(board);
  session.step(STEP, water, input);
  if (session.phase === 'standing' && r.standAt === undefined) r.standAt = t;
  if (!session.rider.attached && r.fellAt === undefined) { r.fellAt = t; r.cause = session.separation; }
  if (r.fellAt !== undefined && r.againAt === undefined && session.rider.attached && session.rider.phase === 'prone' && !session.rider.climbingOn) r.againAt = t;
  const rider = new Float64Array(RIDER_SNAPSHOT.length);
  writeRiderSnapshot(session, false, rider, point);
  chest.fromArray(rider, RIDER_SNAPSHOT.points + 3);
  const { position: p, orientation: q } = board, on = session.rider.attached;
  const holding = r.hold.update({ fallen: session.phase === 'fallen', asked: Boolean(input.popUp || input.reel), diving: false, status: { boardInReach: free }, chest, board: p, turn: q });
  const n = r.frames.length;
  // A body of its own getting up (`?lying=body`).
  const own = on ? session.rider.ownRiseAt(t) : undefined;
  r.frames.push({
    t: round(t), rider: [...rider].map((x) => round(x)), board: [p.x, p.y, p.z, q.x, q.y, q.z, q.w].map((x) => round(x)),
    held: [round(input.steer), round(input.crouch ?? 0), round(input.compress ?? 0)], ...(input.snap ? { snap: 1 } : {}), ...(input.paddle && session.phase === 'prone' ? { paddle: input.sprint ? 2 : 1 } : {}),
    ...(on ? { look: round(session.rider.flowLook), began: round(t - session.rider.inPhase), stroke: { ...session.rider.paddleStroke }, swing: round(frontPumpSwingNow(session.rider)), ...(own ? { own } : {}) } : {}),
    touch: [round(session.rider.handTouch(0)), round(session.rider.handTouch(1))],
    ...(on && session.phase === 'prone' ? { white: whiteWaterAhead(water, p, board.velocity, point.set(Math.sin(session.heading), 0, Math.cos(session.heading)).clone(), sample, { time: Infinity, from: 0 }) } : {}),
    ...(holding ? { holding: 1 } : {}), ...(session.separation ? { cause: session.separation } : {}),
    speed: round(Math.hypot(board.velocity.x, board.velocity.z), 2), air: round(water.sampleAt(chest.x, chest.y, chest.z, sample).voidFraction ?? 0, 2),
    // The sea's surface about the body, 6 m across, every third step.
    ...(n % 3 === 0 ? { sea: Array.from({ length: 169 }, (_, i) => round(water.surfaceAt(chest.x + ((i % 13) - 6) * 0.5, chest.z + (Math.floor(i / 13) - 6) * 0.5), 3)), seaAt: [round(chest.x, 3), round(chest.z, 3)] } : {}),
  });
  if (r.popAt === undefined && !r.lies && r.fellAt === undefined && n >= LEAD * 60 + 2) r.frames.splice(0, 3);
  if (r.againAt !== undefined ? t > r.againAt + AGAIN : r.fellAt !== undefined && t > r.fellAt + AFTER) r.done = true;
  if (r.fellAt === undefined && (r.standAt !== undefined ? t - r.standAt >= RIDE : t - r.placed > (r.lies ? 24 : 21) || (r.popAt !== undefined && t > r.popAt + 3))) r.done = true;
}

const wall = Date.now();
const history: number[] = [];
const span = Math.round((0.5 * config.peakPeriod) / STEP);
let last = -Infinity, waves = 0;
const placing = () => waves < Math.max(...WAVES);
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
      if (WAVES.includes(waves)) for (const stance of ['regular', 'goofy'] as const) {
        for (const script of SCRIPTS) if (!only || only.includes(script.name)) put(script, stance, waves, false);
        for (const script of LYING) if (!only || only.includes(script.name)) put(script, stance, waves, true);
      }
    }
  }
  for (const r of riders) if (!r.done) step(r, t);
}
mkdirSync(OUT, { recursive: true });
const list = riders.filter((r) => r.standAt !== undefined || r.lies || r.fellAt !== undefined).map((r) => {
  const zero = r.standAt ?? r.placed;
  const file = `${SWELL}${SEED}-${r.wave}-${r.script.name}-${r.stance}.json`;
  const facts = { file, script: r.script.name, stance: r.stance, wave: r.wave, zero, pop: r.popAt ?? null, fell: r.fellAt === undefined ? null : round(r.fellAt - zero, 2), cause: r.cause ?? null, again: r.againAt === undefined ? null : round(r.againAt - zero, 2) };
  writeFileSync(`${OUT}/${file}`, JSON.stringify({ ...facts, gentle: config.standRise === 'gentle', rise: config.standRise, frames: r.frames }));
  return facts;
});
writeFileSync(`${OUT}/${SWELL}${SEED}-${WAVES.join('_')}.list.json`, JSON.stringify(list, null, 1));
for (const r of list) console.log(r.file.padEnd(44), 'fell', r.fell ?? '-', r.cause ?? '', 'lay again', r.again ?? '-');
console.log(`${riders.length} surfers, ${((Date.now() - wall) / 1000).toFixed(0)} s`);
