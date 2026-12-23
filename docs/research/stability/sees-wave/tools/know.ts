import { Vector3 } from 'three';
import { PhysicalSurfWater } from '../../../../../src/physics/PhysicalSurfWater';
import { createWaterSample } from '../../../../../src/physics/SurfWater';
import { CONTROL_STEP } from '../../../../../src/physics/predictiveBalance';
import { SurfZoneSimulation } from '../../../../../src/wave/SurfZoneSimulation';
import type { SeaReplay } from './seaRecord';

/**
 * Dev only: the trial of `src/dev/knowWall.ts` (`claude/vertical-turn`) on the Canyon's own sea, put on the surfer from outside. No file of the ride is changed.
 *
 * The balance is told which way "square to the water" will be AHEAD s from now, at the place the board is about to be, and takes that for its upright: in the lean and the roll it senses, in the water's
 * tilt it is given, and so in the lean it is asked. It comes in over some degrees of the steepest water between now and then (`wall`), or of how much steeper that is than the water now (`rise`, `quick`).
 *
 * **The eyes are perfect.** A second sea, the same to the last bit, runs AHEAD_STEPS steps in front of the ridden one and is read there. On the Canyon's rides the surfers read the water and never push
 * it, so the second sea is the first one's future; that is checked on every step (`sameSea`). On the test wave a surfer does push the water, and `drift` says by how much the two part.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
export const AHEAD_STEPS = 18;
export const AHEAD = AHEAD_STEPS / 60;
const STEP = 1 / 60;
const DEG = 180 / Math.PI;

/** `pace: false` moves only the place of upright and doesn't tell the balance how fast it moves. */
export interface Know { from: number; full: number; rise?: boolean; share?: number; pace?: boolean }
/** What the trial did on the last tick: how far it was in, 0-1; what it moved upright by, rad, the balance's sign; the steepness now and then, deg; and the tilt across the board now and then, rad. */
export interface Said { weight: number; by: number; here: number; there: number; tilt: number; tiltThere: number }

/** The sea in front of the ridden one, how far the two have parted, and the reads outside a recording's window. */
export const front: { sea?: SurfZoneSimulation; water?: PhysicalSurfWater; steps: number; drift: number; missed: number } = { steps: 0, drift: 0, missed: 0 };
const kept: Float64Array[] = [];
const heights = (sea: SurfZoneSimulation): Float64Array => Float64Array.from((sea.solver as Any).h as ArrayLike<number>);
/** The sea's own step, before `arms-patch.ts` puts its own in the place of it. */
export const step = SurfZoneSimulation.prototype.step;

/** The sea ahead of `sea`, which has just been made or restored: built from the same config, spun up as it was and, if `sea` was restored, given its state too, then run ahead.
 * From here on it steps whenever `sea` does. (A sea only warm-started and given the state is NOT the same: the held break isn't handed over, and the heights part by up to 1 m.) */
export function runAhead(sea: SurfZoneSimulation, water: PhysicalSurfWater, restored: boolean): void {
  const ahead = new SurfZoneSimulation(sea.config);
  if (restored) ahead.importState(sea.exportState());
  if (ahead.solver.time !== sea.solver.time) throw new Error('the sea ahead starts at another time');
  kept.length = 0;
  for (let n = 0; n < AHEAD_STEPS; n += 1) { step.call(ahead, STEP); kept.push(heights(ahead)); }
  front.sea = ahead;
  front.water = PhysicalSurfWater.forSimulation(ahead, undefined, 1);
  const at = water.setSampleTime.bind(water);
  water.setSampleTime = (offset: number): void => { at(offset); front.water!.setSampleTime(offset); };
  sea.step = (dt: number): void => {
    step.call(sea, dt);
    const was = kept.shift()!;
    const now = (sea.solver as Any).h as ArrayLike<number>;
    front.steps += 1;
    for (let i = 0; i < was.length; i += 1) front.drift = Math.max(front.drift, Math.abs(was[i] - now[i]));
    step.call(ahead, dt);
    kept.push(heights(ahead));
  };
}

/** The same on a recorded sea: `apply` puts a step's water in the ridden one, and AHEAD_STEPS steps further in the one ahead. */
export function readAhead(sea: SurfZoneSimulation, water: PhysicalSurfWater, make: (sim: SurfZoneSimulation) => SeaReplay): (i: number) => void {
  const ahead = new SurfZoneSimulation(sea.config, 'warm'), now = make(sea), then = make(ahead), frames = now.head.frames.length;
  front.sea = ahead;
  front.water = PhysicalSurfWater.forSimulation(ahead, undefined, 1);
  const at = water.setSampleTime.bind(water);
  water.setSampleTime = (offset: number): void => { at(offset); front.water!.setSampleTime(offset); };
  // Every read is checked against the recorded window (`missed`).
  const checked = (w: PhysicalSurfWater, r: SeaReplay): void => {
    const sample = w.sampleAt.bind(w), surface = w.surfaceAt.bind(w);
    w.sampleAt = (x, y, z, out) => { if (!r.inside(x, z)) front.missed += 1; return sample(x, y, z, out); };
    w.surfaceAt = (x, z) => { if (!r.inside(x, z)) front.missed += 1; return surface(x, z); };
  };
  checked(water, now);
  checked(front.water, then);
  return (i: number): void => {
    if (i >= frames) throw new Error(`the recording ends at step ${frames}`);
    now.apply(i);
    then.apply(Math.min(frames - 1, i + AHEAD_STEPS));
    front.steps += 1;
  };
}

/** Any surface that can be asked for its water at a place: the sea, its recording, or another one in its place. */
export interface Surface { sampleAt(x: number, y: number, z: number, out: Any): Any }
/** The trial on one surfer. `water` is the ridden water, `later` gives the same water AHEAD s from now, at any moment it is asked. */
export function know(rider: Any, board: Any, water: Surface, later: () => Surface, k: Know): Said {
  const own = rider.predictor.tick.bind(rider.predictor), sample = createWaterSample(), at = new Vector3();
  const said: Said = { weight: 0, by: 0, here: 0, there: 0, tilt: 0, tiltThere: 0 };
  let last: number | undefined, rate = 0, held = 0;
  /** The steepness of the last seconds' places ahead: half of AHEAD ago, that place was where the board comes in half of it from now. */
  const between: number[] = [];
  const middle = Math.round(AHEAD / 2 / CONTROL_STEP);
  const look = (from: Any, t: number): { steep: number; tilt: number } => {
    at.copy(board.position).addScaledVector(board.velocity, t);
    from.sampleAt(at.x, at.y, at.z, sample);
    if (!sample.wet || sample.outsideDomain || !(sample.normalY > 0)) return { steep: 0, tilt: 0 };
    const y = 2 * Math.atan2(rider.heading.y, rider.heading.w);
    return { steep: Math.acos(Math.min(1, sample.normalY)) * DEG, tilt: -Math.atan2(sample.normalX * Math.cos(y) - sample.normalZ * Math.sin(y), Math.max(0.02, sample.normalY)) };
  };
  rider.predictor.tick = (sense: number[], ...rest: unknown[]): unknown => {
    const now = look(water, 0), then = look(later(), AHEAD);
    between.push(then.steep);
    if (between.length > middle + 1) between.shift();
    const steep = Math.max(now.steep, then.steep, between.length > middle ? between[0] : 0);
    const x = Math.max(0, Math.min(1, ((k.rise ? steep - now.steep : steep) - k.from) / (k.full - k.from))), ease = x * x * (3 - 2 * x);
    held = k.rise ? Math.max(ease, held * Math.exp(-CONTROL_STEP / 0.6)) : ease;
    const weight = (k.share ?? 1) * (held < 1e-3 ? 0 : held), by = weight * Math.max(-1.4, Math.min(1.4, then.tilt));
    Object.assign(said, { weight, by, here: now.steep, there: then.steep, tilt: now.tilt, tiltThere: then.tilt });
    if (weight > 0 || (last ?? 0) !== 0) {
      rate += (((by - (last ?? by)) / CONTROL_STEP) - rate) * (1 - Math.exp(-CONTROL_STEP / 0.04));
      sense[0] -= by;
      if (k.pace !== false) sense[1] -= rate;
      if (rider.waterBalance) rider.waterBalance.waterTilt -= by;
    }
    last = by;
    return own(sense, ...rest);
  };
  return said;
}
