/**
 * **The balance that knows how the water answers a rolled board** (the `?waterPicture=on|quick|tall|plan|face` dev switch;
 * `docs/research/stability/water-picture/BRIEF-2.md` to `BRIEF-6.md`, the evidence `docs/research/stability/recorded-sea/SEARCH.md` sections 9 to 19, 26, 29, 33 and 35,
 * and for `plan` and `face` `docs/research/stability/recorded-sea/measured/README.md` sections 8 to 21 and 28).
 *
 * Two balances run side by side on every tick:
 * - **today's**, the `PredictiveController` as it ships;
 * - **the water's** (`WaterBalance`): the same weights without the slow bias, the braced legs in its picture, and what the picture leaves out of
 *   the water (`waterLaw.ts`, a law for each stance) in its filter, its forecast and its aim. It reads its picture averaged over
 *   the speeds near the board's. Its gains are made again on each tick, by the balance's own rule and costs, for the picture with
 *   the law's slope at the aim. The lean it is asked is held to `waterLeanLimit`, less as the board slows.
 *   `quick` is the same with a cheaper trunk (`QUICK_COMMAND_SCALE`): it turns further and spends more speed.
 *   It learns no bias: that push is there for what a balance can't explain, and it goes on for about a second after the miss that
 *   taught it. On small waves it swung the surfer 13 degrees over to the other side after a 1 s turn.
 *
 * The command sent is today's, the water's, or a mix of the two, by the body's depth: the water's share is nothing up to
 * SHARE_FROM and all of it from SHARE_FULL, smooth between. It is over nothing only while a stance is held (Crouch,
 * Compress, Snap), and after one is let go until the body is back over SHARE_FROM: standing tall the knees give under load
 * and pass that depth for a moment, and the rider keeps today's balance there. Both balances are told the command that was sent.
 *
 * Two things take the water's share down again:
 * - **Snap** is ridden by today's balance. It is an action, the board tilted and swung round with the legs, and no law was fitted to
 *   it. Today's has the command as soon as Snap goes in, and the water's comes back over SNAP_BACK once it is let go.
 * - **Riding straight**, today's balance has the command under STRAIGHT_FROM m/s and the water's from STRAIGHT_FULL: the water's
 *   leans 1 to 4 degrees there, which a slow board can't hold. A surfer counts as turning from the stand on and at any lean
 *   over TURN_FROM degrees, until STRAIGHT_AFTER s without one, and then less and less over STRAIGHT_OVER s.
 *
 * `tall` is `on`, and standing tall too, in a turn alone (`inTurn`). There a second share begins with the lean asked, so with the stick
 * and not with a body that leans: the stand and a surfer going straight keep today's balance at any speed. It ends as a turn
 * ends above. It comes in from TALL_FROM m/s, all of it from TALL_FULL, and what has come in stays until the turn is over, however slow the
 * board gets. The larger of the two shares counts, and Snap stays today's. The lean asked standing tall is 35 degrees at most.
 *
 * `plan` is `tall` with another water's balance (`PlannedWaterBalance`): it leans the surfer in along a planned movement, no faster than his
 * feet can press the rail, and knows at once what he does himself. What surprises him past a margin (PAST) reaches it 0.1 s late; the part
 * inside it, so a light push, is felt at once.
 *
 * `face` is `plan` with the push of the face (`facePush`): on a sloping face something pushes the body back up that a picture of level water
 * doesn't know, and a turn back toward the foam started too slowly for it. The numbers come from the rides.
 *
 * Whoever reads the controller reads today's balance, with its forecast and its command before the clamps mixed by the same
 * share. Its aim, its gains, its bias and `ahead`'s model stay today's own.
 *
 * The arithmetic is the bench's (`recorded-sea/curved.ts`, `policy.ts`), sum for sum, so the rides are the bench's in every digit.
 */
import { flatGains } from './flatGains';
import { WATER } from './hullForces';
import {
  CONTROL_STEP, DEFAULT_WEIGHTS, N_SENSE, N_STATE, PredictiveController, SCHEDULE_DEPTHS, SCHEDULE_DEPTHS_DEEP, SCHEDULE_RAILS, SCHEDULE_SPEEDS, SCHEDULE_SPEEDS_FACE,
  FEET_STATION, railLimit, scheduledDesign, stanceAt, tableSpeedFor, type ControlLimits, type DesignWeights,
} from './predictiveBalance';
import { QUICK_COST, QUICK_LEAN } from './quickHands';
import { LAW_STATES, LAW_WEIGHTS, PLATE_LAWS, waterLawAt, waterMiss, waterSlope, type WaterLaws } from './waterLaw';
import { WOBBLE } from './wobbleKnobs';

const DEG = 180 / Math.PI;
/** The water's balance's cost of its two commands with `?waterPicture=quick`: the ankle's as today, the trunk's at 45 N·m in place of 30. */
export const QUICK_COMMAND_SCALE: readonly [number, number] = [0.09, 45];
const finite = (x: ArrayLike<number>): boolean => { for (let i = 0; i < x.length; i += 1) if (!Number.isFinite(x[i])) return false; return true; };
const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));
const part = (v: number, from: number, to: number): number => Math.max(0, Math.min(1, (v - from) / (to - from)));
/**
 * The most lean the water's balance is asked, rad, at a speed through the water, m/s, and a depth of the body, m. By the depth: 40
 * degrees down to Crouch, 45 from Compress. By the speed: 35 at 8.5 m/s and under, 45 at 10.5 and over, since a board that has slowed
 * in a turn can't bring the body up from as far over. The smaller of the two, each straight between. With `tall`, 35 standing tall, up to Crouch's 40.
 */
export function waterLeanLimit(speed: number, depth: number, tall = false): number {
  const deep = tall ? 35 + 5 * part(depth, 0, 0.195) + 5 * part(depth, 0.195, 0.3) : 40 + part(depth, 0.195, 0.3) * 5;
  return Math.min(deep / DEG, (35 + part(speed, 8.5, 10.5) * 10) / DEG);
}
/** The same with `plan`: `tall`'s by the depth, and by the speed 38 degrees at 8.5 m/s and under, since a planned way in spends less of it. */
export function plannedLeanLimit(speed: number, depth: number): number {
  const deep = 35 + 5 * part(depth, 0, 0.195) + 5 * part(depth, 0.195, 0.3);
  return Math.min(deep / DEG, (38 + part(speed, 8.5, 10.5) * 7) / DEG);
}
/** The body's depths below the riding stance, m, between which the water's balance takes over (Crouch is 0.195, Compress 0.30). */
export const SHARE_FROM = 0.05;
export const SHARE_FULL = 0.19;
/** The share of the water's balance at a depth, 0–1. */
export function waterShare(depth: number): number {
  const s = Math.max(0, Math.min(1, (depth - SHARE_FROM) / (SHARE_FULL - SHARE_FROM)));
  return s * s * (3 - 2 * s);
}
/** The time after Snap is let go in which the water's balance comes back, s. */
const SNAP_BACK = 0.5;
/** Riding straight: the speeds through the water, m/s, between which the water's balance takes over; the speed is followed by a PACE_TICKS-th of the difference a tick. */
const STRAIGHT_FROM = 8;
const STRAIGHT_FULL = 10;
const PACE_TICKS = 15;
/** A surfer who leans, or is asked to, under TURN_FROM degrees isn't turning; from TURN_FULL he is wholly. */
const TURN_FROM = 4;
const TURN_FULL = 12;
/** The time without any turning until he begins to count as riding straight, and the time that takes, s. */
const STRAIGHT_AFTER = 1;
const STRAIGHT_OVER = 0.5;
/** `tall`: the followed speeds, m/s, between which the water's balance takes over in a turn standing tall. */
const TALL_FROM = 6.5;
const TALL_FULL = 8;

/** `plan`: how many ticks late the speed through the water, what a surprise does and where his feet press reach him: the 0.1 s of ruling 29. */
const SURPRISE_LATE = 6;
/**
 * `plan`: how far a tick may go past the picture's word for it and still be felt at once, rad and rad/s, for each of the ten states. The slide and
 * the two lags aren't sensed and have no miss at all; how fast his head turns has a margin that no ride reaches.
 */
const PAST: readonly number[] = [0.4 / DEG, 20 / DEG, 0.1 / DEG, 3.5 / DEG, 5.5 / DEG, 9, 0.2 / DEG, 9, 9, 9];
/** `plan`: what the plan leans him in with: the lean's acceptable error times this, and these costs of the two commands, rad and N·m. */
const PLAN_LEAN = 0.5;
const PLAN_COMMAND_SCALE: readonly [number, number] = [0.18, 60];
/**
 * `plan`: past OVER_ASKED degrees deeper than the lean asked, or OTHER_SIDE degrees out on the other side from it, the plan goes by the
 * balance's own costs; mixed over the PLAN_MIX degrees before.
 */
const OVER_ASKED = 8;
const OTHER_SIDE = 5;
const PLAN_MIX = 4;
/** `plan`: upright again, the plan ends when every state is this near the aim's. */
const PLAN_DONE = 1e-3;
/**
 * A plan that leans past this, degrees, is dropped, and the next one starts upright. Its own gains can't always bring it back on a slow board: standing
 * tall at 3 to 4 m/s, with the stick thrown over every 1.25 s, it ran past this and never came back. In the rides the most was 52.5.
 */
const PLAN_LOST = 70;
/**
 * `plan`: the plan goes deeper at its full pace while his weight presses less than PRESS_FREE m from the board's middle line on the side he
 * leans to, and not at all from PRESS_FULL (the sole's edge is 0.13 m off). Feet that push with less than PUSH_LEAST of his weight can't press the rail.
 */
const PRESS_FREE = 0.1;
const PRESS_FULL = 0.125;
const PUSH_LEAST = 0.3;
/**
 * `turnForce`, a turn that leans as far as its force asks. The plan goes no deeper with SPARE_NONE of the capture point's margin left, 0 to 1, and slower over the SPARE_SLOWS above it: falling in quicker than the board
 * comes round is a fall. It goes no deeper with the board's rail at RAIL_STOP to the water, rad, and slower over the RAIL_SLOWS before: past it the ankles have no bite left to bring the surfer up with. And with the ride
 * nearer to the lean asked than the plan by ON_FROM, rad, it goes on from where the ride is: the water can bring the surfer up faster than the plan, which would throw them over the other side.
 */
const SPARE_NONE = 0.1;
const SPARE_SLOWS = 0.25;
/**
 * On a board faster than `aimTop` the plan goes over no faster than the feet can stop the body again. They press FEET_REACH m to a side at most, so with the body's middle h m over them they hold it up to an angle of atan(FEET_REACH / h), and one
 * that goes over is caught by them up to that angle times sqrt(g / h) a second: 30 degrees a second standing, 44 in Crouch, 56 in Compress. And it waits while the body is that angle ahead of the board's own line, slower over the last REACH_SLOWS
 * of it.
 */
const FEET_REACH = 0.13;
const REACH_SLOWS = 0.2;
const RAIL_STOP = 48 / DEG;
const RAIL_SLOWS = 10 / DEG;
const ON_FROM = 3 / DEG;

/**
 * **On a slow board, square to the water** (`?slowBoard=square`, with `face` alone; `docs/research/stability/slow-square/BRIEF.md`). A board that has lost the wave
 * runs on the flat, and there a small lean doesn't come back by itself. So with the stick centred the lean asked is no longer upright: it is the water's tilt across the board, SQUARE_MOST
 * rad at most, less the lean the surfer will have in SQUARE_AHEAD s at the rate it changes now, reached with a time constant of SQUARE_EASE s. All of it at SQUARE_FULL m/s through the water and under, none from
 * SQUARE_NONE; and none with the stick SQUARE_STICK of its way out. After a turn it waits until the surfer's lean has once been under SQUARE_READY, rad: let in at once, it stood them up out of the lean the
 * turn runs on with, and on small waves took 6 degrees of the turn. And it is for a board that has slowed: from the stand on it does nothing until the stick was out or the board was at SQUARE_NONE. About half
 * the boards are under that at the stand and still speeding up; a degree added there tipped over a first turn that lasts without it (`med:s2:w5:none:right`).
 */
export const SQUARE_MOST = 10 / DEG;
export const SQUARE_AHEAD = 0.2;
export const SQUARE_EASE = 0.08;
const SQUARE_FULL = 5;
const SQUARE_NONE = 6;
const SQUARE_STICK = 0.3;
const SQUARE_READY = 12 / DEG;

/**
 * `face`: how strongly the face pushes the body back up, rad/s² a rad of the water's tilt across the board, and over how much of the board's roll
 * on the water it goes from one side to the other, rad²: half way over at 3 degrees, its side from about 10. An empirical correction, measured on
 * 13 waves and true on 13 others. The pushes of the two sides add up where the board lies to the low side of the face, and cancel on the high one.
 */
const FACE_PUSH = 6.4;
const FACE_EASE = 0.0076;
/** The roll the push's slope is read over, either way, rad. */
const FACE_NUDGE = 0.01;
/** `face`: the water's tilt reaches him SURPRISE_LATE ticks late and is carried on by its rate, rad, by this at most. The rate is followed by FACE_FOLLOW of the difference a tick, over FACE_TICKS ticks. */
const FACE_AHEAD = 8 / DEG;
const FACE_FOLLOW = 0.3;
const FACE_TICKS = 3;
/** `face`: the rounds that let the push into the aim, the least share of a round, and the least part of the push that is tried at once. */
const LET_ROUNDS = 10;
const LET_ROUND_LEAST = 0.2;
const LET_LEAST = 0.1;
/**
 * `face`: what the face adds to the body's lean rate in one tick, rad/s, with the board rolled by `roll` and the water tilted by `tilt` across it,
 * both rad and in the balance's signs. It is large with the board on the low side of the face, half that with the board flat on the water, small on the high rail.
 */
export function facePush(roll: number, tilt: number): number {
  const rel = roll - tilt;
  const s = rel / Math.sqrt(rel * rel + FACE_EASE);
  return CONTROL_STEP * (-FACE_PUSH * tilt - FACE_PUSH * (Math.abs(tilt) * s));
}
/** How `facePush` changes with the board's roll, rad/s a rad. */
export function facePushSlope(roll: number, tilt: number): number {
  return (facePush(roll + FACE_NUDGE, tilt) - facePush(roll - FACE_NUDGE, tilt)) / 0.02;
}

const N = N_STATE;
/**
 * The aim's way up from straight running: the lean goes on by at most AIM_BY, rad, and by half as much where that place can't be
 * solved, down to AIM_LEAST. A place is solved when a round of Newton's rule moves no state by AIM_SETTLED (it stops at AIM_STOP, or
 * after AIM_ROUNDS), the board's roll went on in proportion to the lean (AIM_RISE) and its slide is under AIM_SLIP, rad.
 */
const AIM_BY = 5 / DEG;
const AIM_LEAST = 0.3 / DEG;
const AIM_ROUNDS = 8;
const AIM_STOP = 1e-6;
const AIM_SETTLED = 1e-4;
const AIM_RISE = [-0.5, 2.5] as const;
const AIM_SLIP = 12 / DEG;

/** The picture's average: the speeds on either side, m/s, and the weight of each, and the speed over which no row is read. */
const NEAR = [-1.5, -1, -0.5, 0, 0.5, 1, 1.5];
const NEAR_WEIGHT = [1 / 16, 2 / 16, 3 / 16, 4 / 16, 3 / 16, 2 / 16, 1 / 16];
const READ_TOP = 11;
/** On a board faster than `aimTop` the gains go over from those of the lean asked to those of the lean the surfer has within this much more speed, m/s. */
const GAINS_OVER = 0.5;

/**
 * What is read of a design on every tick, one matrix after the other, row after row: the model, its commands and the filter's gains.
 * The estimate's own matrices are the model's: without a bias its ten states are all there is of it.
 */
const PHI = 0;
const GAMMA = PHI + N * N;
const FILTER = GAMMA + N * 2;
const SIZE = FILTER + N * N_SENSE;

/**
 * `backFoot: 'press'`: the picture has one number for where along the board his push to the side works on it, the middle of his feet. With his weight further back its
 * designs are made a second time, for a push this much further back, m, and each tick reads between the two; past the second set by STATION_PAST of the way at most.
 */
const PLACE_BACK = 0.3;
const STATION_PAST = 1.2;

/**
 * The designs of a set of weights, by their place in the schedule, with their own gains apart (they are seldom read), the delay's steps and
 * the senses, which every design shares, and how far `ahead` has come. `back`: how far behind the middle of his feet his push works, m.
 */
interface Table { back: number; made: (Float64Array | undefined)[]; gains: Float64Array[]; steps: number; senses: Float64Array; ahead: number }
const tables = new Map<string, Table>();
/** The number in a table of a place of the schedule: its speed, m/s, and the numbers of its depth and its rail. */
const place = (speed: number, depth: number, rail: number): number => (speed * 2 * SCHEDULE_DEPTHS_DEEP.length + depth) * SCHEDULE_RAILS.length + rail;

/**
 * The order in which the designs are made while the rider lies on the board (`WaterPictureController.getReady`): the places of the
 * schedule that a ride can read, the likely speeds and depths first. How many of them a step makes, how many ticks
 * are rehearsed after them, and how many a step.
 */
const AHEAD_SPEEDS = [9, 9.5, 8.5, 10, 8, 10.5, 7.5, 11, 7, 6.5, 6, 5.5, 5, 4.5, 4];
const AHEAD_DEPTHS = [2, 1, 0, 3];
const AHEAD_RAILS = [0, 1, 2];
const AHEAD = AHEAD_DEPTHS.flatMap((d) => AHEAD_SPEEDS.flatMap((v) => AHEAD_RAILS.map((r) => [v, d, r] as const)));
const AHEAD_A_STEP = 1;
const REHEARSALS = 400;
const REHEARSALS_A_STEP = 4;
/** The ticks rehearsed on this page so far, each kind's apart: the planned balance runs code the water's never reaches, and with the face more still. */
const rehearsed = { water: 0, planned: 0, face: 0, press: 0 };
/** `backFoot: 'press'`: the designs of the second set made on one step, so that all are there before the earliest stand, and the ticks rehearsed with a press on once they are. */
const MOVED_A_STEP = 2;
const PRESS_REHEARSALS = 100;

/** The steady turn's own equations (`steadyTurn`): the states it leaves free and the two commands, a column each. */
const FREE = [0, 4, 5, 7, 8, 9];
const COLS = FREE.length + 2;
const columns = new Float64Array(N * COLS);
const upper = new Float64Array(COLS * COLS);
const right = new Float64Array(N);
const z = new Float64Array(COLS);
/** Scratch, filled before it is read on every tick. */
const design = new Float64Array(SIZE);
const oneDesign = new Float64Array(SIZE);
const oneGains = new Float64Array(2 * N);
const law = new Float64Array(LAW_WEIGHTS);
/**
 * `onPlates`: the leans of the body, rad, between which the weights of the board that carries like towed plates come in: none up to the first, all from the
 * second. That board is pushed back flat harder only when it lies steep to the flow: on boards slower than 9 m/s the weights of every board miss its roll by 0 to 5 rad/s²
 * under a body leaning less than 28 degrees and by 10 to 15 over it. And the first second after the stand, with the board dropping down the slope under legs that still
 * rise, belongs to the weights of every board: without this share the first turns fell within 1.4 s on one Big wave (`stability/plate-picture/README.md`).
 */
const PLATES_FROM = 20 / DEG;
const PLATES_FULL = 30 / DEG;
/**
 * And the speeds through the water, m/s, between which they go again: all of them up to the first, none from the second. In Crouch and Compress the weights of every
 * board are right from about 9.7 m/s on (0 and 2 rad/s² missed), and the others overshot there.
 */
const PLATES_ALL = 9;
const PLATES_NONE = 10.5;
const plates = new Float64Array(LAW_WEIGHTS);
/** The place the gains are worked out for on a board faster than `aimTop`. */
const gainsAt = new Float64Array(N);
/** The model the turn and the gains are worked out for: the picture's, or that with the law's slope. */
const phi = new Float64Array(N * N);
const gamma = new Float64Array(N * 2);
const made = new Float64Array(2 * N);
const slope = new Float64Array(4 * N);
const miss = new Float64Array(4);
const drive = new Float64Array(4);
const step = new Float64Array(N);
const innovation = new Float64Array(N_SENSE);
const next = new Float64Array(N);
const from = new Float64Array(N);
const turn = { x: new Float64Array(N), u: new Float64Array(2) };
/** `letIn`'s own: the place a round starts from, the steady turn there, the place it tries next and the turn there. */
const place0 = new Float64Array(N);
const turn0 = { x: new Float64Array(N), u: new Float64Array(2) };
const place1 = new Float64Array(N);
const turn1 = { x: new Float64Array(N), u: new Float64Array(2) };
/** The plan's quick gains, and what a surprise still hidden from him has done by now. */
const quick = new Float64Array(2 * N);
const hidden = new Float64Array(N);
const heard = new Array<number>(N_SENSE).fill(0);
/** The ten states a tick's senses say, with the slide and the two lags as the balance believes them. */
function tenOf(s: readonly number[], slide: number, ankle: number, twist: number): number[] {
  return [s[0] - s[5], s[1] - s[6], s[0], s[1], s[2] - s[4], slide, s[3], s[2], ankle, twist];
}

/**
 * `steadyTurn`, for the model `phi` and `gamma` with `drive` added to the law's four states: the state into `x`, the commands into `u`,
 * at a lean and a twist, rad. `solveSmall`'s own elimination.
 */
function steadyInto(x: Float64Array, u: Float64Array, bank: number, twist: number): void {
  for (let c = 0; c < FREE.length; c += 1) {
    const j = FREE[c];
    for (let i = 0; i < N; i += 1) columns[c * N + i] = phi[i * N + j];
    columns[c * N + j] -= 1;
  }
  for (let i = 0; i < N; i += 1) {
    columns[6 * N + i] = gamma[i * 2];
    columns[7 * N + i] = gamma[i * 2 + 1];
    right[i] = -((phi[i * N + 2] - (i === 2 ? 1 : 0)) * bank + (phi[i * N + 6] - (i === 6 ? 1 : 0)) * twist);
  }
  for (let q = 0; q < 4; q += 1) right[LAW_STATES[q]] -= drive[q];
  for (let a = 0; a < COLS; a += 1) {
    const k = a * N;
    const a0 = columns[k];
    const a1 = columns[k + 1];
    const a2 = columns[k + 2];
    const a3 = columns[k + 3];
    const a4 = columns[k + 4];
    const a5 = columns[k + 5];
    const a6 = columns[k + 6];
    const a7 = columns[k + 7];
    for (let b = a; b < COLS; b += 1) {
      const l = b * N;
      let s = a0 * columns[l] + a1 * columns[l + 1] + a2 * columns[l + 2] + a3 * columns[l + 3]
        + a4 * columns[l + 4] + a5 * columns[l + 5] + a6 * columns[l + 6] + a7 * columns[l + 7];
      // The last two rows are the two muscles' lags. Each has nothing but itself and its own command in it.
      if ((a === 4 || a === 6) && (b === 4 || b === 6)) s += columns[k + 8] * columns[l + 8];
      else if ((a === 5 || a === 7) && (b === 5 || b === 7)) s += columns[k + 9] * columns[l + 9];
      upper[a * COLS + b] = s;
      upper[b * COLS + a] = s;
    }
    z[a] = a0 * right[0] + a1 * right[1] + a2 * right[2] + a3 * right[3] + a4 * right[4] + a5 * right[5] + a6 * right[6] + a7 * right[7];
  }
  for (let c = 0; c < COLS; c += 1) {
    let p = c;
    for (let r = c + 1; r < COLS; r += 1) if (Math.abs(upper[r * COLS + c]) > Math.abs(upper[p * COLS + c])) p = r;
    if (p !== c) {
      for (let j = 0; j < COLS; j += 1) { const t = upper[p * COLS + j]; upper[p * COLS + j] = upper[c * COLS + j]; upper[c * COLS + j] = t; }
      const t = z[p]; z[p] = z[c]; z[c] = t;
    }
    const pivot = upper[c * COLS + c];
    if (Math.abs(pivot) < 1e-14) continue;
    for (let r = c + 1; r < COLS; r += 1) {
      const f = upper[r * COLS + c] / pivot;
      if (f === 0) continue;
      for (let k = c; k < COLS; k += 1) upper[r * COLS + k] -= f * upper[c * COLS + k];
      z[r] -= f * z[c];
    }
  }
  for (let r = COLS - 1; r >= 0; r -= 1) {
    let s = z[r];
    for (let k = r + 1; k < COLS; k += 1) s -= upper[r * COLS + k] * z[k];
    const d = upper[r * COLS + r];
    z[r] = Math.abs(d) < 1e-14 ? 0 : s / d;
  }
  x.fill(0);
  for (let c = 0; c < FREE.length; c += 1) x[FREE[c]] = z[c];
  x[2] = bank;
  x[6] = twist;
  u[0] = z[6];
  u[1] = z[7];
}
/** The most any of the ten states differs by. */
function apart(a: Float64Array, b: Float64Array): number {
  let off = 0;
  for (let i = 0; i < N; i += 1) off = Math.max(off, Math.abs(a[i] - b[i]));
  return off;
}
/** The picture's model into `phi`, with the law's slope added when it is given. */
function model(bent: boolean): void {
  for (let i = 0; i < N * N; i += 1) phi[i] = design[PHI + i];
  if (bent) for (let q = 0; q < 4; q += 1) for (let j = 0; j < N; j += 1) phi[LAW_STATES[q] * N + j] += slope[q * N + j];
}

/**
 * The balance with the water's law in it. Each tick: `feel` (the senses reach the filter), then, when its command counts,
 * `decide` (the forecast, the aim, the gains, the command), then `told` (the command that was sent). Its signs and its state's order
 * are the `PredictiveController`'s.
 */
export class WaterBalance {
  /** The forecast of the state now, the aim, and the command before and after the clamps, as `decide` left them. */
  readonly predicted = new Float64Array(N);
  readonly aim = { x: new Float64Array(N), u: new Float64Array(2) };
  readonly raw = new Float64Array(2);
  readonly sent = new Float64Array(2);
  protected readonly estimate = new Float64Array(N);
  /** The senses and the commands sent, newest last, at most the delay's steps and one of each. */
  private readonly senses: number[][] = [];
  protected readonly commands: number[][] = [];
  protected readonly stateCost: number[];
  private readonly commandCost: number[];
  private readonly key: string;
  /** Where the last tick's picture was read. */
  protected speed = 0;
  protected depth = 0;
  private rail = 0;
  /** The tilt of the water across the board whose push is in the picture, rad, the balance's sign. 0, and so no push, but with `face`. */
  protected tilt = 0;
  /** Where along the board his push works, as far as the picture is told, m from the middle of his feet (+ toward the nose); 0 but in a press of the back foot. */
  station = 0;
  /**
   * `turnForce`, in a turn: the speed through the water, m/s, over which the picture and its law are read at this speed. Without it, and on every slower board, at the board's own, and nothing of this runs. The surfers whose rides the
   * law was fitted to never leaned far on a faster board, and there it says the board hardly turns: standing tall at 12 m/s and 25 degrees 5 degrees a second, where the rides turn 12 to 19. So its deepest steady turn ended there at 28
   * degrees, and the surfer was never led further over, whatever the stick asked (`stability/turn-force/README.md`, section 15).
   */
  aimTop = Infinity;
  /**
   * A bench's: the law's weights for the board that carries like towed plates (`WaterPictureController.onPlates`); undefined, always so in the game: the ones fitted to the hull as it ships.
   * They come in with the lean the body has (`over`, rad; PLATES_FROM, PLATES_FULL) and go with the board's speed (PLATES_ALL, PLATES_NONE).
   */
  laws?: WaterLaws;
  protected over = 0;
  /** How much of the gains are those of the lean the surfer has and not of the one asked, 0 to 1 (GAINS_OVER). */
  protected own = 0;

  constructor(readonly weights: DesignWeights) {
    if (weights.bias.length > 0) throw new Error('waterPicture: the water\'s balance learns no bias');
    this.stateCost = weights.stateScale.map((s) => CONTROL_STEP / (s * s));
    while (this.stateCost.length < N) this.stateCost.push(0);
    this.commandCost = weights.commandScale.map((s) => (weights.rho * CONTROL_STEP) / s ** 2);
    this.key = JSON.stringify(weights);
  }

  reset(): void {
    this.estimate.fill(0);
    this.senses.length = 0;
    this.commands.length = 0;
  }

  /** How many ticks late the senses reach it: the delay its designs are made for. */
  protected late(): number {
    return this.table().steps;
  }

  /** The designs' table for these weights (shared by every rider of the page), for a push `back` m behind the middle of his feet. */
  private table(back = 0): Table {
    const key = (WOBBLE.designDelay < 0 ? this.key : `${this.key}|${WOBBLE.designDelay}`) + (back > 0 ? `|back${back}` : '');
    let t = tables.get(key);
    if (!t) {
      const d = scheduledDesign(SCHEDULE_SPEEDS[0], 0, 0, this.weights);
      t = { back, made: [], gains: [], steps: d.steps, senses: Float64Array.from(d.cE.flat()), ahead: 0 };
      tables.set(key, t);
    }
    return t;
  }

  /** `PredictiveController`'s own blend of the eight designs nearest to a speed, a depth and a rail, into `out`: what a tick reads of them, or their `gains`. */
  private blend(t: Table, speed: number, depth: number, rail: number, out: Float64Array, gains: boolean): void {
    const w = this.weights;
    const speeds = w.plantSpeed !== undefined ? SCHEDULE_SPEEDS_FACE : SCHEDULE_SPEEDS;
    const v = Math.max(speeds[0], Math.min(speeds[speeds.length - 1], speed));
    const v0 = Math.min(speeds[speeds.length - 2], Math.floor(v * 2) / 2);
    const fv = (v - v0) / 0.5;
    const knots = (w.stanceDeep ?? true) ? SCHEDULE_DEPTHS_DEEP : SCHEDULE_DEPTHS;
    const dp = Math.max(0, Math.min(knots[knots.length - 1], depth));
    let kd = 0;
    while (kd < knots.length - 2 && dp > knots[kd + 1]) kd += 1;
    const fd = (dp - knots[kd]) / (knots[kd + 1] - knots[kd]);
    const a = Math.max(0, Math.min(railLimit(tableSpeedFor(v, w)), Math.abs(rail)));
    let kr = 0;
    while (kr < SCHEDULE_RAILS.length - 2 && a > SCHEDULE_RAILS[kr + 1]) kr += 1;
    const fr = Math.max(0, Math.min(1, (a - SCHEDULE_RAILS[kr]) / (SCHEDULE_RAILS[kr + 1] - SCHEDULE_RAILS[kr])));
    out.fill(0);
    for (let q = 0; q < 8; q += 1) {
      const up = q & 1;
      const down = (q >> 1) & 1;
      const over = q >> 2;
      const share = (up ? fv : 1 - fv) * (down ? fd : 1 - fd) * (over ? fr : 1 - fr);
      if (share === 0) continue;
      const at = this.designAt(t, v0 + 0.5 * up, kd + down, kr + over);
      const m = gains ? t.gains[at] : t.made[at]!;
      for (let i = 0; i < out.length; i += 1) out[i] += share * m[i];
    }
  }
  /** The number in the table of a place of the schedule (`place`), its design made if this is the first time it is asked for. */
  private designAt(t: Table, speed: number, depth: number, rail: number): number {
    const at = place(speed, depth, rail);
    if (!t.made[at]) {
      const d = scheduledDesign(speed, SCHEDULE_DEPTHS_DEEP[depth], SCHEDULE_RAILS[rail], this.weights, t.back > 0 ? FEET_STATION - t.back : undefined);
      t.made[at] = Float64Array.from([...d.phi.flat(), ...d.gamma.flat(), ...d.l.flat()]);
      t.gains[at] = Float64Array.from(d.k.flat());
    }
    return at;
  }
  /**
   * The picture at a speed, into `out`: averaged over the speeds near it and never read over READ_TOP. Its rows were measured one speed
   * at a time, half a metre a second apart, and neighbours disagree by up to a third; the two over READ_TOP are off by twice what the others are.
   * With `gains`, its own gains in the same way. (Public for the tests.)
   */
  smoothed(speed: number, depth: number, rail: number, out: Float64Array, gains = false): void {
    out.fill(0);
    const far = this.station < 0 ? Math.min(STATION_PAST, -this.station / PLACE_BACK) : 0;
    this.near(this.table(), 1 - far, speed, depth, rail, out, gains);
    if (far > 0) this.near(this.table(PLACE_BACK), far, speed, depth, rail, out, gains);
  }
  /** Adds to `out` a share of one table's picture, averaged over the speeds near. */
  private near(t: Table, share: number, speed: number, depth: number, rail: number, out: Float64Array, gains: boolean): void {
    const one = gains ? oneGains : oneDesign;
    let read = Number.NaN;
    for (let n = 0; n < NEAR.length; n += 1) {
      const v = Math.min(READ_TOP, speed + NEAR[n]);
      if (v !== read) this.blend(t, v, depth, rail, one, gains);
      read = v;
      const w = NEAR_WEIGHT[n] * share;
      for (let i = 0; i < out.length; i += 1) out[i] += w * one[i];
    }
  }
  /** Makes the next of the designs a ride can need that are not there yet, at most `count`; with `moved`, those of the second set. Whether all of them were there. */
  ahead(count: number, moved = false): boolean {
    const t = this.table(moved ? PLACE_BACK : 0);
    let left = count;
    for (; t.ahead < AHEAD.length; t.ahead += 1) {
      if (left === 0) return false;
      const [v, d, r] = AHEAD[t.ahead];
      if (t.made[place(v, d, r)]) continue;
      this.designAt(t, v, d, r);
      left -= 1;
    }
    return left === count;
  }

  /** The senses now, at a speed through the water, m/s, the leg's depth, m, and the schedule's rail, rad: the estimate brought up to them. */
  feel(sense: readonly number[], speed: number, depth: number, rail: number): void {
    this.over = Math.abs(sense[0]);
    this.read(speed, depth, rail);
    this.filter(sense, this.speed);
  }
  /** The tick's picture and its law, for everything it works out. */
  protected read(speed: number, depth: number, rail: number): void {
    this.own = clamp01((speed - this.aimTop) / GAINS_OVER);
    speed = Math.min(speed, this.aimTop);
    this.smoothed(speed, depth, rail, design);
    this.speed = speed;
    this.depth = depth;
    this.rail = rail;
    waterLawAt(speed, depth, law);
    const share = this.laws ? clamp01((this.over - PLATES_FROM) / (PLATES_FULL - PLATES_FROM)) * clamp01((PLATES_NONE - speed) / (PLATES_NONE - PLATES_ALL)) : 0;
    if (share > 0) {
      waterLawAt(speed, depth, plates, this.laws);
      for (let i = 0; i < LAW_WEIGHTS; i += 1) law[i] += share * (plates[i] - law[i]);
    }
  }
  /** What the picture leaves out over one tick at a state, into `miss`: the law's part, and with it the face's push on the lean's rate. */
  protected left(x: ArrayLike<number>, speed: number): void {
    waterMiss(law, x, speed, miss);
    if (this.tilt !== 0) miss[1] += facePush(x[0], this.tilt);
  }
  /** The filter's step, with the senses and the command of `late` ticks ago. */
  protected filter(sense: readonly number[], speed: number): void {
    const t = this.table();
    const late = this.late();
    this.senses.push(sense.slice());
    if (this.senses.length > late + 1) this.senses.shift();
    if (this.senses.length <= late) return;
    const e = this.estimate;
    const sensed = this.senses[this.senses.length - 1 - late];
    const old = this.commands.length > late ? this.commands[this.commands.length - 1 - late] : undefined;
    const u0 = old ? old[0] : 0;
    const u1 = old ? old[1] : 0;
    this.left(e, speed);
    for (let i = 0; i < N; i += 1) {
      const g0 = design[GAMMA + i * 2];
      const g1 = design[GAMMA + i * 2 + 1];
      let s = g0 * u0 + g1 * u1;
      for (let j = 0; j < N; j += 1) s += design[PHI + i * N + j] * e[j];
      step[i] = s;
    }
    for (let q = 0; q < 4; q += 1) step[LAW_STATES[q]] += miss[q];
    for (let i = 0; i < N_SENSE; i += 1) {
      let s = sensed[i];
      for (let j = 0; j < N; j += 1) s -= t.senses[i * N + j] * step[j];
      innovation[i] = s;
    }
    for (let i = 0; i < N; i += 1) {
      let s = step[i];
      for (let j = 0; j < N_SENSE; j += 1) s += design[FILTER + i * N_SENSE + j] * innovation[j];
      e[i] = s;
    }
  }

  /** The command for the tick just felt, for a lean and a twist asked, rad, within `limits`. `planned` and `held` are the `PredictiveController`'s. */
  decide(speed: number, bank: number, twist: number, limits: ControlLimits, planned: readonly number[], held: readonly number[]): void {
    speed = Math.min(speed, this.aimTop);
    for (let i = 0; i < N * 2; i += 1) gamma[i] = design[GAMMA + i];
    this.forecast(speed);
    this.aimAt(speed, bank, twist);
    if (this.tilt !== 0 && Math.abs(bank) > 1e-6) this.letIn(speed, twist);
    // The gains for the picture with the law's slope at the aim, and the push's; the picture's own if the rule has no answer there.
    waterSlope(law, this.own > 0 ? this.gainsFor() : this.aim.x, speed, slope, miss);
    if (this.tilt !== 0) slope[N] += facePushSlope(this.aim.x[0], this.tilt);
    model(true);
    if (!flatGains(phi, gamma, this.stateCost, this.commandCost, made)) this.smoothed(speed, this.depth, this.rail, made, true);
    const to = this.reference(speed, bank, limits);
    for (let q = 0; q < 2; q += 1) {
      let s = to.u[q];
      for (let j = 0; j < N; j += 1) s -= made[q * N + j] * (this.predicted[j] - to.x[j]);
      if (planned[q] !== 0) s += planned[q];
      if (!Number.isNaN(held[q])) s = held[q];
      this.raw[q] = s;
    }
    const least = typeof limits.ankle === 'number' ? -limits.ankle : limits.ankle[0];
    const most = typeof limits.ankle === 'number' ? limits.ankle : limits.ankle[1];
    this.sent[0] = Math.max(least, Math.min(most, this.raw[0]));
    this.sent[1] = Math.max(-limits.twist, Math.min(limits.twist, this.raw[1]));
  }

  /**
   * On a board faster than `aimTop`: the aim, taken back toward the lean the surfer has. Standing tall the law bends hard with the lean: the ankles' gain on the board's roll is 0.4 at 30 degrees and 1.6 at 48, on its slide 1.5 and 5.7,
   * where in Crouch and Compress both hardly change. A surfer on the way in at 30 degrees to a turn of 48 was steered with four times the hand their lean needs: the ankles went to their stops one way and the other, and the board threw them.
   */
  private gainsFor(): Float64Array {
    const asked = this.aim.x[2], there = Math.abs(asked) > 1e-6 ? clamp01(this.predicted[2] / asked) : 1;
    for (let i = 0; i < N; i += 1) gainsAt[i] = this.aim.x[i] * (1 - this.own * (1 - there));
    return gainsAt;
  }

  /** What the command holds him to: the aim itself. Called with the tick's gains in `made` and the picture they were made for in `phi`. */
  protected reference(_speed: number, _bank: number, _limits: ControlLimits): { readonly x: Float64Array; readonly u: Float64Array } {
    return this.aim;
  }

  /** The command that was sent on this tick. */
  told(ankle: number, twist: number): void {
    this.commands.push([ankle, twist]);
    if (this.commands.length > this.late() + 1) this.commands.shift();
  }

  /** The state now: the estimate taken on by the picture and the law, a tick at a time, with the commands on their way. */
  private forecast(speed: number): void {
    const late = this.late();
    const e = this.estimate;
    const x = this.predicted;
    for (let i = 0; i < N; i += 1) x[i] = e[i];
    for (let k = 0; k < late; k += 1) {
      const c = this.commands.length >= late - k ? this.commands[this.commands.length - (late - k)] : undefined;
      const u0 = c ? c[0] : 0;
      const u1 = c ? c[1] : 0;
      this.left(x, speed);
      for (let i = 0; i < N; i += 1) {
        let s = gamma[i * 2] * u0 + gamma[i * 2 + 1] * u1;
        for (let j = 0; j < N; j += 1) s += design[PHI + i * N + j] * x[j];
        next[i] = s;
      }
      for (let q = 0; q < 4; q += 1) next[LAW_STATES[q]] += miss[q];
      x.set(next);
    }
  }

  /**
   * The steady turn of the picture with the law in it at the lean asked, or at the deepest lean under it that has one: followed up
   * from straight running (AIM_BY and its neighbours). Upright, the picture's own.
   */
  private aimAt(speed: number, bank: number, twist: number): void {
    const { x, u } = this.aim;
    drive.fill(0);
    if (Math.abs(bank) <= 1e-6) {
      model(false);
      steadyInto(x, u, bank, twist);
      return;
    }
    const side = Math.sign(bank);
    const most = Math.abs(bank);
    let lean = 0;
    let by = AIM_BY;
    x.fill(0);
    u.fill(0);
    while (lean < most - 1e-9 && by > AIM_LEAST) {
      const go = Math.min(most, lean + by);
      if (lean > 0) {
        const w = go / lean;
        for (let i = 0; i < N; i += 1) turn.x[i] = x[i] * w;
      } else {
        drive.fill(0);
        model(false);
        steadyInto(turn.x, turn.u, side * go, twist);
      }
      let off = 9;
      for (let k = 0; k < AIM_ROUNDS && off > AIM_STOP; k += 1) {
        from.set(turn.x);
        waterSlope(law, from, speed, slope, miss, true);
        model(true);
        for (let q = 0; q < 4; q += 1) {
          let s = miss[q];
          for (let j = 0; j < N; j += 1) s -= slope[q * N + j] * from[j];
          drive[q] = s;
        }
        steadyInto(turn.x, turn.u, side * go, twist);
        off = 0;
        for (let i = 0; i < N; i += 1) off = Math.max(off, Math.abs(turn.x[i] - from[i]));
      }
      const rise = (side * (turn.x[0] - x[0])) / (go - lean);
      if (off < AIM_SETTLED && rise > AIM_RISE[0] && rise < AIM_RISE[1] && Math.abs(turn.x[5]) < AIM_SLIP) {
        x.set(turn.x);
        u.set(turn.u);
        lean = go;
      } else by /= 2;
    }
  }

  /**
   * `face`: the push let into the aim that `aimAt` found on level water, **at that aim's own lean**: only the roll, the place on the deck and the two
   * commands answer to it. All of the push if that settles, or else by halves, and as much of it as settles with the board's slide under AIM_SLIP. A round that
   * brings the turn no nearer is taken half as far, since the push changes sides where the board lies flat on the water, and whole rounds jump to and
   * fro over that place.
   * Found in one with the lean, the aim went past the lean the law still has a steady turn at (standing tall at 12 m/s, 12 rides of 32 fell) or stuck at half of it.
   */
  private letIn(speed: number, twist: number): void {
    const { x, u } = this.aim;
    // Nothing to let in leaves the aim as it is, digit for digit.
    if (facePush(x[0], this.tilt) === 0) return;
    const lean = x[2];
    const [y, t, z, s] = [place0, turn0, place1, turn1];
    let within = 0;
    let by = 1;
    while (within < 1 && by > LET_LEAST) {
      const f = Math.min(1, within + by);
      y.set(x);
      this.turnWith(y, f, speed, lean, twist, t);
      let off = apart(t.x, y);
      for (let k = 0; k < LET_ROUNDS && off > AIM_STOP; k += 1) {
        let w = 1;
        z.set(t.x);
        this.turnWith(z, f, speed, lean, twist, s);
        let o = apart(s.x, z);
        while (o >= off && w > LET_ROUND_LEAST) {
          w /= 2;
          for (let i = 0; i < N; i += 1) z[i] = y[i] + w * (t.x[i] - y[i]);
          this.turnWith(z, f, speed, lean, twist, s);
          o = apart(s.x, z);
        }
        y.set(z);
        t.x.set(s.x);
        t.u.set(s.u);
        off = o;
      }
      if (off < AIM_SETTLED && Math.abs(t.x[5]) < AIM_SLIP) {
        x.set(t.x);
        u.set(t.u);
        within = f;
      } else by /= 2;
    }
  }
  /** The steady turn at a lean of the picture with the law, and `share` of the push, bent at the state `y`, into `out`. */
  private turnWith(y: Float64Array, share: number, speed: number, lean: number, twist: number, out: { x: Float64Array; u: Float64Array }): void {
    waterSlope(law, y, speed, slope, miss, true);
    miss[1] += share * facePush(y[0], this.tilt);
    slope[N] += share * facePushSlope(y[0], this.tilt);
    model(true);
    for (let q = 0; q < 4; q += 1) {
      let s = miss[q];
      for (let j = 0; j < N; j += 1) s -= slope[q * N + j] * y[j];
      drive[q] = s;
    }
    steadyInto(out.x, out.u, lean, twist);
  }
}

/**
 * The water's balance with a planned way into the lean (`?waterPicture=plan`, and `=face` with the push of the face). What it changes:
 * - **The senses come at once, except the surprises.** What a tick did past the picture's word for it, and past PAST, reaches him
 *   SURPRISE_LATE ticks later: until then the picture carries it on, and it is taken off his senses (`surprise`).
 * - **The estimate is the senses' own.** Seven of the ten states are read off them, the two muscles' lags are followed from the commands that were
 *   sent, and only the slide, which nothing senses, stays the filter's. With no delay there is nothing to forecast.
 * - **The plan.** The balance holds him to a movement toward the aim and not to the aim at once: the picture with its law, run on from
 *   the plan's own place by quicker gains, starting upright when a lean is first asked. The balance's own gains work on what the ride
 *   does differently from it.
 * - **His feet.** The body went into the lean faster than the feet could press the rail, his weight reached the edge of his soles and the
 *   board stayed behind. So the plan goes no deeper while his weight presses near that edge, as he felt it 0.1 s ago.
 * - **The face, with `face` alone.** Told the water's tilt across the board (`sloped`), it has the face's push (`facePush`) in the filter's step, the plan's run,
 *   the word, the gains and the aim (`letIn`). Never told one, it has none, and every number is `plan`'s.
 */
export class PlannedWaterBalance extends WaterBalance {
  /** The plan's place: the ten states it wants on this tick. Undefined while there is none. */
  at: Float64Array | undefined;
  /** How far the plan goes on at the last tick that reached his feet, 0–1. */
  go = 1;
  /** `turnForce`, in a turn: the board's rail to the water now, rad. Undefined without it. */
  railNow?: number;
  /** What each of the last ticks did past the picture's word and the margins, oldest first; the word for the tick to come; the two lags. */
  private readonly hits: number[][] = [];
  private readonly word = new Float64Array(N);
  private spoken = false;
  private readonly lags = [0, 0];
  /** Where his weight pressed, m, and how hard, body weights, oldest first. */
  private readonly feet: [number, number, number][] = [];
  /** `face`: the water's tilts across the board, oldest first, rad, and how fast the one that has reached him changes, rad/s. */
  private readonly tilts: number[] = [];
  private tiltRate = 0;
  /** The tick's senses as they came in. */
  private now: readonly number[] = [];
  private readonly quickCost: number[];
  private readonly quickCommandCost: number[];
  /** What the plan pays for being off the lean asked, today's (`quickHands` asks for more: `later`). */
  private readonly leanCost: number;
  private readonly held = { x: new Float64Array(N), u: new Float64Array(2) };
  /** This tick's senses left no finite estimate: there is no command to give. */
  private lost = false;

  constructor(weights: DesignWeights) {
    super(weights);
    this.quickCost = weights.stateScale.map((s, i) => { const z = i === 2 ? s * PLAN_LEAN : s; return CONTROL_STEP / (z * z); });
    while (this.quickCost.length < N) this.quickCost.push(0);
    this.quickCommandCost = PLAN_COMMAND_SCALE.map((s) => (weights.rho * CONTROL_STEP) / s ** 2);
    this.leanCost = this.quickCost[2];
  }

  /** `quickHands`: being late with the lean costs up to QUICK_COST times as much, by the share of the quick turn that holds now, 0 to 1. */
  hurried(share: number): void {
    this.quickCost[2] = share > 0 ? this.leanCost * (1 + (QUICK_COST - 1) * share) : this.leanCost;
  }

  override reset(): void {
    super.reset();
    this.again();
    this.lost = false;
    this.go = 1;
    this.feet.length = 0;
    this.tilts.length = 0;
    this.tiltRate = 0;
    this.tilt = 0;
  }
  /** The estimate, the command, the plan, the surprises and the word from the start again. */
  private again(): void {
    this.estimate.fill(0);
    this.predicted.fill(0);
    this.raw.fill(0);
    this.sent.fill(0);
    this.at = undefined;
    this.hits.length = 0;
    this.spoken = false;
    this.lags.fill(0);
  }
  protected override late(): number {
    return 0;
  }
  /** The surfer's lean in `ahead` s, rad, by the lean and its rate as the last tick left them in the estimate: what surprised the surfer in the last 0.1 s isn't in it yet. */
  leanIn(ahead: number): number { return this.estimate[2] + ahead * this.estimate[3]; }
  /** `face`: the water's tilt across the board as the surfer felt it on the last tick, rad (`sloped`). */
  get feltTilt(): number { return this.tilt; }

  /** Where his weight pressed on the deck over the step before, m toward the rider's +x, and how hard, body weights; before each tick's `feel`. */
  pressed(place: number, push: number, left = 1): void {
    this.feet.push([place, push, left]);
    if (this.feet.length > SURPRISE_LATE + 1) this.feet.shift();
  }

  /**
   * `face`: the water's tilt across the board now, rad, the balance's sign; on every tick, before `feel`. What he goes by is the tilt of SURPRISE_LATE ticks
   * ago, carried on by its rate, by FACE_AHEAD at most. A tilt that isn't a number counts as none.
   */
  sloped(tilt: number): void {
    const { tilts } = this;
    const now = Number.isFinite(tilt) ? tilt : 0;
    const keep = SURPRISE_LATE + 2 * FACE_TICKS;
    while (tilts.length < keep - 1) tilts.push(now);
    tilts.push(now);
    if (tilts.length > keep) tilts.shift();
    const a = tilts.length - 1 - SURPRISE_LATE;
    this.tiltRate += FACE_FOLLOW * ((tilts[a] - tilts[a - FACE_TICKS]) / (FACE_TICKS * CONTROL_STEP) - this.tiltRate);
    this.tilt = tilts[a] + Math.max(-FACE_AHEAD, Math.min(FACE_AHEAD, this.tiltRate * CONTROL_STEP * SURPRISE_LATE));
  }

  override feel(sense: readonly number[], speed: number, depth: number, rail: number): void {
    this.over = Math.abs(sense[0]);
    this.read(speed, depth, rail);
    this.now = sense.slice();
    this.surprise(sense);
    speed = this.speed;
    const old = this.commands.length > 0 ? this.commands[this.commands.length - 1] : undefined;
    this.filter(heard, speed);
    const e = this.estimate;
    const y = heard;
    e[0] = y[0] - y[5];
    e[1] = y[1] - y[6];
    e[2] = y[0];
    e[3] = y[1];
    e[4] = y[2] - y[4];
    e[6] = y[3];
    e[7] = y[2];
    for (let q = 0; q < 2; q += 1) {
      const i = 8 + q;
      this.lags[q] = design[PHI + i * N + i] * this.lags[q] + design[GAMMA + i * 2 + q] * (old ? old[q] : 0);
      e[i] = this.lags[q];
    }
    this.lost = !finite(e);
    if (this.lost) this.again();
  }
  /** With no finite command it gives none, 0 and 0, and starts again: nothing of it reaches today's balance, its history or the next tick. */
  override decide(speed: number, bank: number, twist: number, limits: ControlLimits, planned: readonly number[], held: readonly number[]): void {
    if (!this.lost) super.decide(speed, bank, twist, limits, planned, held);
    if (!this.lost && finite(this.raw) && finite(this.predicted)) return;
    this.again();
  }
  /** The tick's senses into `heard`, less what surprised him in the last SURPRISE_LATE ticks, carried on by the picture to now. */
  private surprise(s: readonly number[]): void {
    const has = tenOf(s, 0, 0, 0);
    this.hits.push(has.map((v, i) => {
      const miss = !this.spoken || i === 5 || i > 7 ? 0 : v - this.word[i];
      return Math.sign(miss) * Math.max(0, Math.abs(miss) - PAST[i]);
    }));
    if (this.hits.length > SURPRISE_LATE) this.hits.shift();
    hidden.fill(0);
    for (const hit of this.hits) {
      for (let i = 0; i < N; i += 1) {
        let v = hit[i];
        for (let j = 0; j < N; j += 1) v += design[PHI + i * N + j] * hidden[j];
        next[i] = v;
      }
      hidden.set(next);
    }
    const K = hidden;
    heard[0] = s[0] - K[2];
    heard[1] = s[1] - K[3];
    heard[2] = s[2] - K[7];
    heard[3] = s[3] - K[6];
    heard[4] = s[4] - (K[7] - K[4]);
    heard[5] = s[5] - (K[2] - K[0]);
    heard[6] = s[6] - (K[3] - K[1]);
  }

  /** The command that was sent, and with it the picture's word for the next tick: from what he has now to what he should have then. */
  override told(ankle: number, twist: number): void {
    super.told(ankle, twist);
    const e = this.estimate;
    this.onward(tenOf(this.now, e[5], e[8], e[9]), ankle, twist, this.speed, this.word);
    // A tick whose senses weren't numbers has no word for the next.
    this.spoken = finite(this.word);
  }
  /** One tick on from a state by the picture and its law, with two commands, into `out`. */
  private onward(x: ArrayLike<number>, u0: number, u1: number, speed: number, out: Float64Array): void {
    this.left(x, speed);
    for (let i = 0; i < N; i += 1) {
      let s = design[GAMMA + i * 2] * u0 + design[GAMMA + i * 2 + 1] * u1;
      for (let q = 0; q < 4; q += 1) if (LAW_STATES[q] === i) s += miss[q];
      for (let j = 0; j < N; j += 1) s += design[PHI + i * N + j] * x[j];
      out[i] = s;
    }
  }

  /** The plan's command at its place by the gains `k`: the aim's, less the gains on how far the place is from it. */
  private way(k: Float64Array, q: number, at: Float64Array): number {
    let s = this.aim.u[q];
    for (let j = 0; j < N; j += 1) s -= k[q * N + j] * (at[j] - this.aim.x[j]);
    return s;
  }

  /** The share of the plan's way over on this tick, `way` rad, that the feet can stop again, with the body `ahead` rad of the board's own line (FEET_REACH). */
  private caught(way: number, ahead: number): number {
    const high = stanceAt(this.depth, true).height, reach = Math.atan(FEET_REACH / high), most = reach * Math.sqrt(WATER.gravity / high) * CONTROL_STEP;
    return Math.min(way > most ? most / way : 1, clamp01((reach - ahead) / (REACH_SLOWS * reach)));
  }

  /** The least share the quick gains have of the plan's command, 0–1, wherever the plan is; the rider's word for this tick (0: on the way in alone). */
  quickLeast = 0;
  /** The plan's place and command on this tick, and the plan taken on to the next. With no plan, the aim. */
  protected override reference(speed: number, bank: number, limits: ControlLimits): { readonly x: Float64Array; readonly u: Float64Array } {
    const { aim, held } = this;
    const wanted = Math.abs(bank) > 1e-6;
    if (wanted && !this.at) this.at = new Float64Array(N);
    const at = this.at;
    if (!at) return aim;
    if (this.railNow !== undefined) {
      const way = Math.sign(aim.x[2] - at[2]), first = way * (this.predicted[2] - at[2]);
      if (first > ON_FROM && way * (aim.x[2] - this.predicted[2]) > -ON_FROM) at.set(this.predicted);
    }
    // The quick gains on the way in alone, and past it as far as the rider asks (`quickLeast`). Where the rule has no answer for them, the balance's own.
    const side = Math.sign(bank) || Math.sign(at[2]) || 1;
    const deep = side * at[2] * DEG;
    const ask = side * aim.x[2] * DEG;
    const answered = flatGains(phi, gamma, this.quickCost, this.quickCommandCost, quick);
    const share = answered ? Math.max(this.quickLeast, Math.min(clamp01((ask + OVER_ASKED - deep) / PLAN_MIX), clamp01((deep + OTHER_SIDE) / PLAN_MIX))) : 0;
    for (let q = 0; q < 2; q += 1) {
      let v = share > 0 ? this.way(quick, q, at) : 0;
      if (share < 1) { const own = this.way(made, q, at); v = own + share * (v - own); }
      held.u[q] = v;
    }
    const least = typeof limits.ankle === 'number' ? -limits.ankle : limits.ankle[0];
    const most = typeof limits.ankle === 'number' ? limits.ankle : limits.ankle[1];
    held.u[0] = Math.max(least, Math.min(most, held.u[0]));
    held.u[1] = Math.max(-limits.twist, Math.min(limits.twist, held.u[1]));
    held.x.set(at);
    this.onward(at, held.u[0], held.u[1], speed, next);
    if (wanted) {
      const [place, push, left] = this.feet.length > 0 ? this.feet[0] : [0, 1, 1];
      const out = -side * place;
      this.go = push < PUSH_LEAST ? 0 : clamp01((PRESS_FULL - out) / (PRESS_FULL - PRESS_FREE));
      if (this.railNow !== undefined) this.go = Math.min(this.go, clamp01((left - SPARE_NONE) / SPARE_SLOWS), clamp01((RAIL_STOP - Math.abs(this.railNow)) / RAIL_SLOWS));
      if (this.railNow !== undefined && this.own > 0) this.go = Math.min(this.go, 1 - this.own * (1 - this.caught(side * (next[2] - at[2]), side * (this.predicted[2] - this.predicted[0]))));
      // Slower along the same way: the place goes on by that share, and the two rates he is held to are that share of the plan's.
      if (this.go < 1 && side * (next[2] - at[2]) > 0) {
        for (let i = 0; i < N; i += 1) next[i] = at[i] + this.go * (next[i] - at[i]);
        held.x[1] *= this.go;
        held.x[3] *= this.go;
      }
    }
    at.set(next);
    if (!wanted && at.every((v, i) => Math.abs(v - aim.x[i]) < PLAN_DONE)) this.at = undefined;
    if (Math.abs(at[2]) * DEG > PLAN_LOST) this.at = undefined;
    return held;
  }
}

/** The weights the water's balance has no part for: each changes the model, the costs or the senses in a way the law was not fitted with. */
const NOT_WITH = ['heaveSense', 'faceTrim', 'waterHeel', 'holdLine', 'feetReach', 'captureScale', 'turnFree', 'twistLegsPart'] as const;

/** Today's balance and the water's beside it, in the place of today's alone. See the head of this file. */
export class WaterPictureController extends PredictiveController {
  /** The water's balance (read by the tests and the probes). */
  readonly water: WaterBalance;
  /** Whether the player holds a stance (Crouch, Compress or Snap) now; the rider sets it before each tick. */
  stanceHeld = false;
  /** How far Snap is held now, 0–1; the rider sets it with `stanceHeld`. */
  snapping = 0;
  /** `plan` and `face`: the least share of the plan's quick gains, 0–1 (`PlannedWaterBalance.quickLeast`); the rider sets it with `stanceHeld`. */
  quickLeast = 0;
  /** `quickHands`: how much of the quick turn's limits holds now, 0 to 1 (`QuickHands.leanAt`): the lean it goes for reaches toward QUICK_LEAN, and the plan is `hurried`. The rider sets it before each tick. */
  quickLean = 0;
  /** `turnForce`: the deepest lean the planned balance goes for now, rad, in place of `plannedLeanLimit`; undefined without it. */
  leanMost?: number;
  /** And once the stick has gone over to the other side (`TurnForce.back`): no less deep than `plannedLeanLimit`. */
  leanBack = false;
  /** `snapMove`: the lean its Snap asks for on this substep, rad, which the balance then goes for; 0 without one. */
  snapLean = 0;
  /** `turnForce`: the board's rail to the water in such a turn and as the surfer comes up out of it, rad (`PlannedWaterBalance.railNow`); undefined without one. */
  railNow?: number;
  /** The same: the speed over which the picture is read at this one, m/s (`WaterBalance.aimTop`); Infinity without one. */
  aimTop = Infinity;
  /** `backFoot: 'press'`, `plan` and `face`: a press can come, so `getReady` makes the second set of designs too; the rider says so as it is made. */
  presses = false;
  /** The same: where his push works on the board, m (`WaterBalance.station`); the rider sets it before each step. */
  station = 0;
  /** `plan`: where his weight pressed on the deck over the step before, m toward the rider's +x, and how hard, body weights; the rider sets them too. */
  pressPlace = 0;
  pressPush = 1;
  /** And how much of the capture point's margin was left then, 0 to 1, for `turnForce`. */
  pressLeft = 1;
  /** `face`: the tilt of the water across the board now, rad, the balance's sign (+ with the board's right side down); the rider sets it right before each tick. */
  waterTilt = 0;
  /** `slowBoard: 'square'`, with `face`: on a slow board the surfer stands square to the water (`squareUp`); the rider says so as it is made. */
  squares = false;
  /** The same: the stick, -1 to 1; the rider sets it right before each tick. */
  stick = 0;
  /** The same: what is added to the lean asked now, rad, the balance's sign. */
  square = 0;
  /** The same: since the stand the stick was out or the board was at SQUARE_NONE m/s. Until then the board still comes up to speed. */
  private squareBegun = false;
  /** The same: the last turn is over. The stick out ends it, and it comes, once `squareBegun`, when the surfer's lean is under SQUARE_READY. */
  private squareReady = false;
  /** The water's share of the last tick's command, 0–1. */
  share = 0;
  /** A stance is held, or the body is still on its way up from one. */
  private down = false;
  /** What is left of Snap, 0–1. */
  private carve = 0;
  /** What Snap has of the command on the last tick, 0–1: today's balance's part, all in Snap and gone SNAP_BACK after it (read by `balanceKnees: 'off'`). */
  get snapLeft(): number { return this.carve; }
  /** The speed through the water, followed, m/s; NaN before the first tick. */
  private pace = Number.NaN;
  /** The time without any turning, s, and how far the surfer counts as turning, 0–1. */
  private still = 0;
  private turning = 1;
  /** `tall`: how far a turn the stick began is under way, 0–1, the time since it last was, s, and how much of it the speed has let in, 0–1. */
  private round = 0;
  private quiet = 0;
  private inside = 0;
  /** `plan` and `face`: the same balance as `water`, and the last speeds through the water, oldest first, m/s. */
  private readonly planner?: PlannedWaterBalance;
  private readonly speeds: number[] = [];
  /** A balance like the water's that no rider has, for `getReady`. */
  private rehearsal?: WaterBalance;

  /**
   * `weights` are today's balance's own (`undefined` for the default), `value` the switch's, and `legDamp` the braced legs' damping share when the rider has one (`DesignWeights.twistLegDamp`).
   */
  constructor(weights: DesignWeights | undefined, turn: 'linear' | 'tan', private readonly value: 'on' | 'quick' | 'tall' | 'plan' | 'face', legDamp = 0) {
    super(weights, turn);
    const own = weights ?? DEFAULT_WEIGHTS;
    for (const k of NOT_WITH) if (own[k]) throw new Error(`waterPicture: the balance has ${k} on`);
    const its: DesignWeights = { ...own, twistLegs: 'braced', bias: [], ...(value === 'quick' ? { commandScale: [...QUICK_COMMAND_SCALE] } : {}), ...(legDamp > 0 ? { twistLegDamp: legDamp } : {}) };
    if (value === 'plan' || value === 'face') this.planner = new PlannedWaterBalance(its);
    this.water = this.planner ?? new WaterBalance(its);
  }
  /** For a bench alone: the picture reads the weights fitted to rides on the board whose bottom carries at steep angles what towed plates carry (`?wallGlide=on`). No address asks for them (`stability/plate-picture/README.md`). */
  onPlates(): void { this.water.laws = PLATE_LAWS; }

  override reset(): void {
    super.reset();
    this.water.reset();
    this.down = false;
    this.share = 0;
    this.carve = 0;
    this.pace = Number.NaN;
    this.still = 0;
    this.turning = 1;
    this.round = 0;
    this.quiet = 0;
    this.inside = 0;
    this.speeds.length = 0;
    this.square = 0;
    // A reset comes only before a stand: as the surfer gets on the board and while they land (`AttachedRider.resetBalance`), never in the middle of a ride.
    this.squareBegun = false;
    this.squareReady = false;
  }

  /** What Snap leaves of the water's share on this tick, 0–1. */
  private besideSnap(): number {
    this.carve = Math.max(this.snapping, this.carve - CONTROL_STEP / SNAP_BACK);
    return 1 - this.carve;
  }
  /** How far the surfer is turning now, 0–1, at a lean asked, rad: by that or by his own lean, the larger. It reads the last tick's forecast. */
  private turningNow(bankAsked: number): number {
    const lean = this.ticks > 0 ? this.predicted[2] : 0;
    return part(Math.max(Math.abs(bankAsked), Math.abs(lean)) * DEG, TURN_FROM, TURN_FULL);
  }
  /** What riding straight leaves of it, at a speed through the water, m/s, and `turningNow`. */
  private besideStraight(speed: number, now: number): number {
    this.pace = Number.isNaN(this.pace) ? speed : this.pace + (speed - this.pace) / PACE_TICKS;
    this.still = now > 0 ? 0 : this.still + CONTROL_STEP;
    this.turning = this.still < STRAIGHT_AFTER ? Math.max(this.turning, now) : Math.max(this.turning - CONTROL_STEP / STRAIGHT_OVER, now);
    return this.turning + (1 - this.turning) * part(this.pace, STRAIGHT_FROM, STRAIGHT_FULL);
  }
  /** `tall`: the share in a turn whatever the depth, at a lean asked, rad, and `turningNow`. After the other two, whose `carve` and `pace` it reads. */
  private inTurn(bankAsked: number, now: number): number {
    const go = this.round > 0 ? now : part(Math.abs(bankAsked) * DEG, TURN_FROM, TURN_FULL);
    this.quiet = go > 0 ? 0 : this.quiet + CONTROL_STEP;
    this.round = this.quiet < STRAIGHT_AFTER ? Math.max(this.round, go) : Math.max(this.round - CONTROL_STEP / STRAIGHT_OVER, go);
    // `turnForce`: a turn the stick asks for is ridden by this balance at every speed.
    this.inside = this.round === 0 ? 0 : this.leanMost !== undefined ? 1 : Math.max(this.inside, part(this.pace, TALL_FROM, TALL_FULL));
    return this.round * (1 - this.carve) * this.inside;
  }

  /**
   * What the water's balance needs before its first ride on the page, a little on each step while the rider is not standing yet: the
   * designs a ride can read (each takes about as long as ten ticks of the balance), then REHEARSALS ticks of a balance nobody rides
   * on, so that the browser has the code ready; then the same for a press of the back foot, if one can come. It changes no number of any ride. Once all is ready it does nothing.
   */
  getReady(): void {
    const kind = this.value === 'face' ? 'face' : this.planner ? 'planned' : 'water';
    if (!this.water.ahead(AHEAD_A_STEP)) return;
    // The second set and a press come last: only a press reads them.
    const pressed = rehearsed[kind] >= REHEARSALS;
    if (pressed && (!this.presses || !this.water.ahead(MOVED_A_STEP, true) || rehearsed.press >= PRESS_REHEARSALS)) return;
    const trial = (this.rehearsal ??= this.planner ? new PlannedWaterBalance(this.water.weights) : new WaterBalance(this.water.weights));
    for (let n = 0; n < REHEARSALS_A_STEP; n += 1) {
      const which = pressed ? 'press' : kind;
      const t = rehearsed[which] * CONTROL_STEP;
      rehearsed[which] += 1;
      if (pressed) trial.station = -0.06;
      const lean = 0.7 * Math.sin(2 * t);
      const speed = 9 + 2 * Math.sin(t);
      if (kind === 'face') (trial as PlannedWaterBalance).sloped(0.3 * Math.sin(1.3 * t));
      trial.feel([lean, 1.4 * Math.cos(2 * t), lean, 0, 0, 0, 0, 0, 0], speed, 0.2 + 0.1 * Math.sin(3 * t), Math.min(0.2, Math.abs(lean)));
      trial.decide(speed, lean, 0, { ankle: 0.25, twist: 40 }, [0, 0], [Number.NaN, Number.NaN]);
      trial.told(trial.sent[0], trial.sent[1]);
    }
  }

  /** `plan`: the speed through the water as it reaches the water's balance, SURPRISE_LATE ticks late once there are as many. */
  private speedFelt(speed: number): number {
    this.speeds.push(speed);
    if (this.speeds.length > SURPRISE_LATE + 1) this.speeds.shift();
    return this.speeds[0];
  }

  /**
   * `slowBoard: 'square'`: what stands the surfer square to the water on a slow board, added to the lean asked, rad (SQUARE_MOST and the lines after it), at the speed they feel on this tick, m/s. The
   * tilt and the surfer's own lean are the ones the last tick left, before this tick's senses come in. Nothing is wanted in Snap, nor until it has given back its command: call it after `besideSnap`.
   * Nor from the stand until the board has slowed or the surfer has turned (`squareBegun`), nor from the stick being out until their lean has once been under SQUARE_READY.
   */
  private squareUp(felt: number): number {
    const out = Math.abs(this.stick) >= SQUARE_STICK;
    if (out || felt >= SQUARE_NONE) this.squareBegun = true;
    if (out) this.squareReady = false;
    else if (this.squareBegun && Math.abs(this.planner!.leanIn(0)) < SQUARE_READY) this.squareReady = true;
    const slow = clamp01((SQUARE_NONE - felt) / (SQUARE_NONE - SQUARE_FULL));
    const free = this.carve > 0 || !this.squareReady ? 0 : slow * Math.max(0, 1 - Math.abs(this.stick) / SQUARE_STICK);
    const want = free * (Math.max(-SQUARE_MOST, Math.min(SQUARE_MOST, this.planner!.feltTilt)) - this.planner!.leanIn(SQUARE_AHEAD));
    this.square += ((Number.isFinite(want) ? want : 0) - this.square) * (1 - Math.exp(-CONTROL_STEP / SQUARE_EASE));
    return this.square;
  }

  override tick(sense: readonly number[], speed: number, depth: number, bankAsked: number, twistAsked: number, limits: ControlLimits, rail = 0): readonly number[] {
    const { water, planner } = this;
    const v = planner ? this.speedFelt(speed) : speed;
    if (this.stanceHeld) this.down = true;
    else if (depth < SHARE_FROM) this.down = false;
    let w = this.down ? waterShare(depth) : 0;
    w *= this.besideSnap();
    // Both balances are asked for it, and what the share goes by is the lean they are asked for.
    if (this.squares && this.value === 'face' && this.squareUp(v) !== 0) bankAsked += this.square;
    const now = this.turningNow(bankAsked);
    w *= this.besideStraight(speed, now);
    if (this.value === 'tall' || this.planner) w = Math.max(w, this.inTurn(bankAsked, now));
    this.share = w;
    super.tick(sense, speed, depth, bankAsked, twistAsked, limits, rail);
    if (planner) planner.pressed(this.pressPlace, this.pressPush, this.pressLeft);
    if (planner) { planner.railNow = this.railNow; planner.aimTop = this.aimTop; planner.quickLeast = this.quickLeast; planner.station = this.station; planner.hurried(this.quickLean); }
    if (planner && this.value === 'face') planner.sloped(this.waterTilt);
    water.feel(sense, v, depth, rail);
    let cap = planner ? plannedLeanLimit(v, depth) : waterLeanLimit(v, depth, this.value === 'tall');
    if (planner && this.quickLean > 0) cap += this.quickLean * (QUICK_LEAN - cap);
    if (this.leanMost !== undefined) cap = this.leanBack ? Math.max(cap, this.leanMost) : this.leanMost;
    if (this.snapLean > 0) cap = Math.max(cap, this.snapLean);
    const bank = Math.max(-cap, Math.min(cap, bankAsked));
    // With no share its command is thrown away, and nothing of it is kept for the next tick but a plan, which goes on with the ride: without one only
    // its filter runs.
    if (w > 0 || (planner && (planner.at || Math.abs(bank) > 1e-6))) water.decide(v, bank, twistAsked, limits, this.planned, this.held);
    if (w > 0) {
      const told = this.commands[this.commands.length - 1];
      for (let q = 0; q < 2; q += 1) {
        this.sent[q] += w * (water.sent[q] - this.sent[q]);
        told[q] = this.sent[q];
        this.raw[q] += w * (water.raw[q] - this.raw[q]);
      }
      for (let i = 0; i < N; i += 1) this.predicted[i] += w * (water.predicted[i] - this.predicted[i]);
    }
    water.told(this.sent[0], this.sent[1]);
    return this.sent;
  }
}
