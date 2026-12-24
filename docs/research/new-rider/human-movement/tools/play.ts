/** One recorded frame (`record-rides.ts`) put into the drawing's state as the page does it (`PhysicalMode`), for the tools that draw rides. */
import type { RiderMotion } from '../../../../../src/scene/rig/riderMotion';
import { NO_STROKE, NO_WHITE, readRiderSnapshot, type RiderVisualState } from '../../../../../src/scene/rig/riderVisualState';
import { RIG_SWITCHES } from '../../../../../src/scene/rig/stanceBlend';
import { RIDER_SNAPSHOT } from '../../../../../src/wave/SurfZoneRunner';
import { SETTLE_TIME, standRiseTime } from '../../../../../src/physics/AttachedRider';

/** The owner's switches of the rig, and `body` `'clips'` for `?bodyMoves=clips`. */
export function setSwitches(body?: string): void {
  Object.assign(RIG_SWITCHES, { twistHips: 'whole', turnLead: 'on', turnTrunk: 'into', bodyMoves: body === 'clips' ? 'clips' : undefined });
}

export function setRise(state: RiderVisualState, search: string): void {
  const gentle = new URLSearchParams(search).get('standRise') === 'gentle';
  state.stance = 'regular';
  state.rise = gentle ? standRiseTime('gentle') : SETTLE_TIME;
  state.riseGentle = gentle;
}

/** When the ride's step `f` began its phase, s, as recorded (`began`); in rides recorded before, the first step of the unbroken run of that phase it is in; not known without all the ride's `frames`. */
function phaseBegan(f: any, frames?: any[]): number {
  if (Number.isFinite(f.began)) return f.began;
  if (!frames) return Number.NaN;
  let i = frames.findLastIndex((step) => step.t <= f.t + 1e-6);
  const phase = f.rider[RIDER_SNAPSHOT.phase];
  if (i < 0 || frames[i].rider[RIDER_SNAPSHOT.phase] !== phase) return Number.NaN;
  while (i > 0 && frames[i - 1].rider[RIDER_SNAPSHOT.phase] === phase) i -= 1;
  return i > 0 ? frames[i].t : Number.NaN;
}

/** `frames`: the ride's steps, where the picture isn't one of them (`between`): the page is told when a phase began, whatever picture it draws. */
export function play(state: RiderVisualState, motion: RiderMotion, f: any, frames?: any[]): void {
  readRiderSnapshot(f.rider.map((x: number | null) => x ?? Number.NaN), f.board, state);
  state.stance = 'regular';
  state.look = state.steer = f.look;
  Object.assign(state.held, { stick: f.input.steer ?? 0, crouch: f.input.crouch ?? 0, compress: f.input.compress ?? 0 });
  if (f.stance) state.stance = f.stance;
  // Rides recorded before the touch was stored: nothing known, so drawn as before.
  state.touch[0] = f.touch?.[0] ?? Number.NaN;
  state.touch[1] = f.touch?.[1] ?? Number.NaN;
  // Lying, an arm pulls while the player paddles (`PhysicalMode`); rides recorded without it: none, as before.
  state.stroking = f.input.paddle && state.phase === 'prone' ? 1 : 0;
  Object.assign(state.stroke, f.stroke ?? NO_STROKE);
  // A body of its own getting up (`?lying=body`), as the page hands it on; JSON has no NaN.
  state.ownRise = f.ownRise && RIG_SWITCHES.bodyMoves === 'clips' ? { ...f.ownRise, left: f.ownRise.left ?? Number.NaN } : undefined;
  // White water on its way to the board; no time (JSON has no infinity): none in sight.
  Object.assign(state.white, f.near?.from ? f.near : NO_WHITE);
  if ('phaseBegan' in state) state.phaseBegan = phaseBegan(f, frames);
  motion.update(state, f.t);
  state.clock = f.t;
}

const POINTS = (i: number) => i >= RIDER_SNAPSHOT.points && i < RIDER_SNAPSHOT.points + 21;
const RUNNING = new Set<number>([RIDER_SNAPSHOT.heading, RIDER_SNAPSHOT.twist, RIDER_SNAPSHOT.weight]);
const lerp = (a: number | null, b: number | null, s: number) => (a === null || b === null ? a : a + (b - a) * s);
/** The ride at `time` between two of its steps, as a display between two of them draws it (points and places straight, turns the short way). */
export function between(frames: any[], time: number): any {
  let low = 0;
  let high = frames.length - 1;
  while (high - low > 1) { const mid = (low + high) >> 1; if (frames[mid].t <= time + 1e-6) low = mid; else high = mid; }
  const a = frames[time >= frames[high].t - 1e-6 ? high : low];
  const b = frames[high];
  // The latest sea stored (every third step), and where it lay.
  let from = frames.indexOf(a);
  while (from > 0 && !frames[from].sea) from -= 1;
  const sea = frames[from].sea ? { sea: frames[from].sea, seaAt: frames[from].board } : {};
  if (a === b || time <= a.t) return { ...a, ...sea };
  const s = (time - a.t) / (b.t - a.t);
  const flip = a.board[3] * b.board[3] + a.board[4] * b.board[4] + a.board[5] * b.board[5] + a.board[6] * b.board[6] < 0 ? -1 : 1;
  const board = a.board.map((x: number, i: number) => (i < 3 ? x + (b.board[i] - x) * s : i < 7 ? x + (flip * b.board[i] - x) * s : x));
  const size = Math.hypot(board[3], board[4], board[5], board[6]);
  for (let i = 3; i < 7; i += 1) board[i] /= size;
  // The phase, the bits and the like stay the earlier step's; the seven points, and the numbers that run, go between.
  const rider = a.rider.map((x: number | null, i: number) => (POINTS(i) || RUNNING.has(i) ? lerp(x, b.rider[i], s) : x));
  return { ...a, ...sea, t: time, board, rider, look: a.look + (b.look - a.look) * s };
}
