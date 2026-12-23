import '../../../../../scripts/stability-location';
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { PhysicalSurfWater } from '../../../../../src/physics/PhysicalSurfWater';
import { RideSession } from '../../../../../src/physics/RideSession';
import { createWaterSample } from '../../../../../src/physics/SurfWater';
import { speedThroughWater } from '../../../../../src/physics/takeOffCue';
import { SurfZoneSimulation } from '../../../../../src/wave/SurfZoneSimulation';
import { front, know, readAhead, runAhead, step as seaStep, type Know, type Said } from './know';
import { SeaRecorder, SeaReplay } from './seaRecord';

/**
 * Several surfers of the stability report's ride script in one sea, each with its own arm and its own hands, after `turn-legs/tools/arms-patch.ts` (`claude/turn-legs`). A script is
 * `compress:left:plain:quick`: the stance and the side of the ride script, what the hands do, and the arm. Riders on the Canyon read the water and never push it, so the arms of one wave ride the same water.
 *
 * **The arms:** `off`, today's game; `wall`, the coming slope from 10 degrees on, all of it at 25; `quick`, water that gets 6 to 18 degrees steeper in 0.3 s. More in ARMS, a JSON object.
 *
 * **The hands** (s after the stand; the stance is held from 0.2 s): `plain`, the ride script's own, the stick over from 1.0 to 2.0 s; `m`, two turns, from 1.0 to 1.7 s and from 3.5 to 4.7 s the other way;
 * `his`, as the report's `hisway`: no stick, the weight forward from the stand until 4.4 m/s through the water.
 *
 * On the test wave (MODE=tw) the script is the report's own and the arm is ARM.
 *
 * **The recorded sea** (`seaRecord.ts`, from `claude/recorded-sea`): `REC=<folder>` keeps every step of the sea and TAIL (500) more, in a window round the riders; `SEA=<folder>` rides what was kept, with no
 * sea stepped, and the sea ahead is the same recording 18 steps on. The ride script runs unchanged on it. A surfer that reads outside the window is named in `<OUT>.out` and is not counted.
 *
 * `<OUT>.sees`: of each surfer one line a frame: wave, script, frame after the stand, how far the trial is in, what it moved upright by, the steepness now and 0.3 s ahead, the tilt across the board now and ahead (deg).
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const DEG = 180 / Math.PI;
const ORGANIC = process.env.MODE === 'organic';
const ARMS: Record<string, Know | undefined> = { off: undefined, wall: { from: 10, full: 25 }, quick: { from: 6, full: 18, rise: true }, ...(JSON.parse(process.env.ARMS ?? '{}') as Record<string, Know>) };
const SCRIPTS = (process.env.SCRIPTS ?? process.env.SCRIPT ?? '').split(',').filter(Boolean).map((s) => s.trim());
const words = SCRIPTS.map((s) => {
  const [, way, hands = 'plain', arm = 'off'] = ORGANIC ? s.split(':') : [...s.split(':').slice(0, 2), 'plain', process.env.ARM ?? 'off'];
  if (!['plain', 'm', 'his'].includes(hands) || !(arm in ARMS)) throw new Error(`not a script of these: ${s}`);
  return { side: way === 'left' ? 1 : way === 'right' ? -1 : 0, hands, arm };
});
const SIDE = process.env.OUT ? `${process.env.OUT}.sees` : undefined;
if (SIDE) writeFileSync(SIDE, '');

const { REC, SEA } = process.env;
interface About { start: number; steps: number; search: string }
let sea: SurfZoneSimulation | undefined, water: PhysicalSurfWater | undefined, recorder: SeaRecorder | undefined, apply: ((i: number) => void) | undefined, frame = 0;
const about = SEA ? (JSON.parse(readFileSync(`${SEA}/about.json`, 'utf8')) as About) : undefined;
if (REC || SEA) {
  SurfZoneSimulation.prototype.step = function (this: SurfZoneSimulation, dt: number): void {
    const self = this as Any;
    if (self.spinUpLeft() > 0) {
      if (about) this.solver.time = about.start; else seaStep.call(this, dt);
      return;
    }
    if (apply) { apply(frame); frame += 1; return; }
    seaStep.call(this, dt);
    keep();
  };
}
/** The window: from 20 m behind the furthest a surfer looks back to the beach, and as far along the wave as 8 s of riding go. */
const START_X = -122;
const keep = (): void => { recorder?.frame(START_X - 95, START_X + 95, process.env.SWELL === 'medium' ? -215 : -265, 40); };
const make = PhysicalSurfWater.forSimulation;
PhysicalSurfWater.forSimulation = (...args: Parameters<typeof make>): PhysicalSurfWater => {
  const made = make(...args);
  if (sea === undefined) {
    [sea, water] = [args[0], made];
    if (REC) {
      writeFileSync(`${REC}/about.json`, JSON.stringify({ start: sea.solver.time, steps: 0, search: process.env.EXTRA ?? '' }));
      recorder = new SeaRecorder(sea, REC, { seed: Number(process.env.SEED), wave: 0, placed: sea.solver.time, startX: START_X, startZ: 0 });
    } else if (SEA) apply = readAhead(sea, made, (sim) => new SeaReplay(sim, SEA, 0));
    else if (ORGANIC) { runAhead(sea, made, false); process.stderr.write(`the sea ahead is ${front.sea!.solver.time - sea.solver.time} s in front\n`); }
  }
  return made;
};
if (!ORGANIC) {
  // The test wave: the ride script restores the sea's state once, right before the ride.
  const restore = SurfZoneSimulation.prototype.importState;
  let done = false;
  SurfZoneSimulation.prototype.importState = function (this: SurfZoneSimulation, ...args: Parameters<typeof restore>) {
    restore.apply(this, args);
    if (this === sea && !done) { done = true; runAhead(this, water!, true); }
  };
}

interface Kept { i: number; n: number; missed?: boolean; said?: Said; trimmed: boolean; lines: string[] }
const kept = new WeakMap<object, Kept>();
let placed = 0;
const place = RideSession.prototype.place;
RideSession.prototype.place = function (this: RideSession, ...args: Parameters<RideSession['place']>) {
  // The ride script places one surfer after the other, in the order of its scripts, wave by wave.
  if (!kept.has(this)) kept.set(this, { i: placed++, n: -1, trimmed: false, lines: [] });
  return place.apply(this, args);
};
const over = createWaterSample();
const step = RideSession.prototype.step;
RideSession.prototype.step = function (this: RideSession, ...args: Parameters<RideSession['step']>) {
  const k = kept.get(this)!, w = words[k.i % words.length], ridden = args[1], rider = this.rider as Any;
  const arm = ARMS[w.arm];
  if (arm && !k.said) k.said = know(rider, this.board, ridden, arm);
  if (k.n >= 0) k.n += 1;
  const t = k.n / 60 + 1e-9;
  if (k.n >= 0 && this.phase === 'standing' && w.hands !== 'plain') {
    const input: Any = { ...args[2] };
    if (w.hands === 'm') input.steer = t >= 1 && t < 1.7 ? w.side : t >= 3.5 && t < 4.7 ? -w.side : 0;
    if (w.hands === 'his' && !k.trimmed) {
      if (speedThroughWater(this.board, ridden, over) >= 4.4) k.trimmed = true;
      else input.trim = 1;
    }
    args[2] = input;
  }
  const before = front.missed;
  const out = step.apply(this, args);
  if (front.missed > before && !k.missed) {
    k.missed = true;
    if (process.env.OUT) appendFileSync(`${process.env.OUT}.out`, `${Math.floor(k.i / words.length) + 1} ${SCRIPTS[k.i % words.length]} ${k.n} ${this.board.position.x.toFixed(1)} ${this.board.position.z.toFixed(1)}\n`);
  }
  if (k.n < 0 && this.phase === 'standing') k.n = 0;
  if (SIDE && k.said && k.n >= 0 && rider.attached && this.phase === 'standing') {
    const s = k.said, d = (x: number): string => (x * DEG).toFixed(1);
    k.lines.push(`${Math.floor(k.i / words.length) + 1} ${SCRIPTS[k.i % words.length]} ${k.n} ${s.weight.toFixed(3)} ${d(s.by)} ${s.here.toFixed(1)} ${s.there.toFixed(1)} ${d(s.tilt)} ${d(s.tiltThere)}\n`);
    if (k.lines.length >= 60) { appendFileSync(SIDE, k.lines.join('')); k.lines.length = 0; }
  } else if (SIDE && k.lines.length > 0) { appendFileSync(SIDE, k.lines.join('')); k.lines.length = 0; }
  return out;
};
process.on('exit', () => {
  if (!recorder || !sea) return;
  for (let n = 0; n < Number(process.env.TAIL ?? 500); n += 1) sea.step(1 / 60);
  recorder.close(0);
  process.stderr.write(`recorded ${recorder.frames} steps\n`);
});
process.on('exit', () => { process.stderr.write(`the sea ahead against the ridden one: ${front.steps} steps, ${front.drift} m apart at the most\n`); });
