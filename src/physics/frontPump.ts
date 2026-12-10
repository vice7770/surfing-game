/**
 * **Step 3.9o: the front pump** (`?frontPump=on`, opt-in, off by default and pinned off online;
 * `docs/research/stability/front-pump/`). Vicente's move on a button (2026-12-09): "a fast move up and down on straight
 * line", separate from pumping through turns, which stays passive physics (the movement-flow spec of 2026-09-30). Surfers
 * call it bouncing, or weighting and unweighting; the footage series calls it the trim pump.
 *
 * One press is one pump: the legs drop for FRONT_PUMP_DOWN, then extend for FRONT_PUMP_UP, through the physical legs
 * (`AttachedRider.prepareLeg`). Over the up half a forward force on the board, along its heading, gives the rider and the
 * board together an impulse worth FRONT_PUMP_DV × the stance's share × the speed's fade. It is a set rule, not the legs'
 * own physics: on today's water a straight-line up-and-down costs speed (`Autopilot.ts:259–260`), and his words allow it
 * ("not related to pumping mechanics"). The balance only judges: the pump's legs go through the same balance as any leg
 * move. Every value here is provisional; his feel decides.
 */

/** The legs' drop, then their extension, s: about 0.5 s a pump, so at most two pumps a second. */
export const FRONT_PUMP_DOWN = 0.25;
export const FRONT_PUMP_UP = 0.25;
export const FRONT_PUMP_TIME = FRONT_PUMP_DOWN + FRONT_PUMP_UP;
/** The push's worth in the normal stance below FRONT_PUMP_FULL_SPEED: the rider's and the board's speed change, m/s. */
export const FRONT_PUMP_DV = 0.3;
/** The push's share by the stance held at the press (his words: Compress gives less than the normal stance; the rest of the table is the brief's, provisional). */
export const FRONT_PUMP_SHARE = { normal: 1, crouch: 0.65, compress: 0.35, snap: 0 } as const;
/** The speed through the water below which the push is whole, and at which it is gone, m/s (linear between). */
export const FRONT_PUMP_FULL_SPEED = 6;
export const FRONT_PUMP_NO_SPEED = 10;
/**
 * The legs' drop asked in the normal stance, m below the stance held, scaled by the stance's share; never past
 * MANUAL_CROUCH_DEPTH (0.45 m, the tuck's own travel). **0: the push alone**, since the bench after his "Fix the dip
 * first" (2026-12-09, `docs/research/stability/front-pump/REGISTRATION.md` §10): on the Canyon right after the stand a
 * square-step drop of 0.15 m lost 8 of 15 rides in the normal stance, 0.08 m 8 and 0.05 m 2; the push alone lost none.
 * `frontPumpDip` and its path stay for a smoother dip later (the probe knob `frontPumpDrop` still asks one).
 */
export const FRONT_PUMP_DROP = 0;
/** A press's stance values at or under this count as not held. */
const HELD = 0.05;

export type FrontPumpStance = keyof typeof FRONT_PUMP_SHARE;

/**
 * The stance held at the press, by the input that holds it (not by its depth): Snap wins over Compress and the crouch, as
 * in the game (`AttachedRider.snapping`); of Compress and the crouch, the one asked further (Compress on a tie); none held,
 * the normal stance. Inputs 0–1 as the ride receives them (`RideInput`).
 */
export function frontPumpStance(crouch: number, compress: number, snap: number): FrontPumpStance {
  if (snap > HELD) return 'snap';
  if (compress <= HELD && crouch <= HELD) return 'normal';
  return compress >= crouch ? 'compress' : 'crouch';
}

/**
 * The push's share at the press: the held stance's share, reached by its input's travel from the normal stance's (a pad's
 * trigger pulled part way asks part of the stance), so a key or a full trigger gives the table's value exactly. Snap
 * scales whatever is under it by (1 − snap): a full Snap gives nothing.
 */
export function frontPumpShare(crouch: number, compress: number, snap: number): number {
  const c = Math.max(0, Math.min(1, crouch));
  const k = Math.max(0, Math.min(1, compress));
  const s = Math.max(0, Math.min(1, snap));
  const under = frontPumpStance(c, k, 0);
  const value = under === 'compress' ? k : under === 'crouch' ? c : 0;
  const base = 1 - value * (1 - FRONT_PUMP_SHARE[under]);
  return s > HELD ? base * (1 - s) : base;
}

/** The speed's fade on the push, 0–1: whole below FRONT_PUMP_FULL_SPEED, none from FRONT_PUMP_NO_SPEED, linear between. */
export function frontPumpFade(speed: number): number {
  return Math.max(0, Math.min(1, (FRONT_PUMP_NO_SPEED - speed) / (FRONT_PUMP_NO_SPEED - FRONT_PUMP_FULL_SPEED)));
}

/**
 * The force along the board's heading during the up half, N, for the rider and board of `mass` kg together: an impulse of
 * `mass` × FRONT_PUMP_DV × `share` × `fade` spread evenly over FRONT_PUMP_UP.
 */
export function frontPumpForce(mass: number, share: number, fade: number): number {
  return (mass * FRONT_PUMP_DV * share * fade) / FRONT_PUMP_UP;
}

/**
 * The legs' drop asked at `clock` s into a pump, m (positive down): the stance's drop through the down half, then nothing
 * through the up half, a square step as the crouch key asks (round 3.5's leg-rate bench drove the legs the same way); the
 * legs' own follower (`prepareLeg`: its frequency, accelerations and speeds) shapes the motion. Never deeper than `room` m
 * (the room left above the tuck's depth).
 */
export function frontPumpDip(clock: number, share: number, room: number, drop = FRONT_PUMP_DROP): number {
  if (clock < 0 || clock >= FRONT_PUMP_DOWN) return 0;
  return Math.max(0, Math.min(drop * share, room));
}

/**
 * The hands' swing with each pump, drawn only (the physics' arm parts do not move): the arms take turns, as in clip 30
 * (10–12 s): each pump one hand swings forward along the board by up to FRONT_PUMP_ARM_REACH and up by FRONT_PUMP_ARM_LIFT,
 * the other back by FRONT_PUMP_ARM_BACK of that reach, on sin(π × the pump's share of its time).
 */
export const FRONT_PUMP_ARM_REACH = 0.25;
export const FRONT_PUMP_ARM_LIFT = 0.12;
export const FRONT_PUMP_ARM_BACK = 0.5;

/** The swing's size at `clock` s into a pump, 0–1. */
export function frontPumpSwing(clock: number): number {
  if (clock < 0 || clock >= FRONT_PUMP_TIME) return 0;
  return Math.sin((Math.PI * clock) / FRONT_PUMP_TIME);
}

/**
 * **Step 3.9p: the leg-driven press** (`?frontPump=legs`, opt-in, off by default and pinned off online;
 * `docs/research/stability/front-pump-legs/`). His words after riding the push alone (2026-12-10): "the surfer doesnt push
 * the board down like surfer", and "it should be driven by legs". 3.9o's square-step drop lost 8 of 15 rides at 0.15 m:
 * every lost ride ended in a drop that unloaded the feet below the capture load, started while the body was still rising
 * (REGISTRATION.md §1). So the legs follow a smooth dip, a raised cosine of depth D × the room left above the tuck over T,
 * fed forward into the legs' own follower within all its bounds; a press waits at a gate while the body or the legs still
 * rise; and the forward drive comes from the press itself: FRONT_PUMP_DRIVE × the press's own work, the feet's load × the
 * legs' rate of extension capped at the dip's own return (REGISTRATION.md §9: the load above the board's own read the
 * board's motion; §10: an uncapped extension counted a Compress let go under a press).
 * D, T, the gate and the drive are provisional, waiting for his answers (depth, tempo, the board, the timing).
 */
/** The dip's depth in the normal stance, m (provisional; probe knob `frontPumpDepth`). */
export const FRONT_PUMP_LEGS_DEPTH = 0.05;
/** One press's period, s: down and back up (provisional; probe knob `frontPumpPeriod`). Clip 30 pumps every 0.52–0.67 s. */
export const FRONT_PUMP_LEGS_PERIOD = 0.6;
/** A press starts its dip only once neither the body (relative to the deck) nor the legs' rest rise faster than this, m/s (REGISTRATION.md §1.3, §9). */
export const FRONT_PUMP_GATE_RISE = 0.2;
/** How long a press waits at the gate, s; past it, it is dropped. */
export const FRONT_PUMP_GATE_WAIT = 0.25;
/**
 * The forward impulse per unit of the extension's work, N·s per J (s/m; probe knob `frontPumpPush` scales it): a press of
 * D = 0.05 m under the body's weight (716 N) does about 36 J, so about 21 N·s, 0.29 m/s of the rider and board together
 * (3.9o's push alone: 0.3 m/s), more with the press's own load.
 */
export const FRONT_PUMP_DRIVE = 0.6;
/** The tuck's depth below the riding stance, m (MANUAL_CROUCH_DEPTH): the room's bottom. */
const ROOM_DEPTH = 0.45;

/** The share of the dip a stance leaves, 0–1: the room left above the tuck, (0.45 − held) / 0.45; Snap held leaves none. */
export function frontPumpRoom(heldDepth: number, snapping = false): number {
  if (snapping) return 0;
  const room = (ROOM_DEPTH - Math.max(0, heldDepth)) / ROOM_DEPTH;
  // At the tuck the held depth is 0.45 m to rounding: no room.
  return room < 1e-9 ? 0 : Math.min(1, room);
}

/**
 * The dip at `clock` s into a press of period `period`, depth `depth` m (positive down): the depth, its rate (m/s, + going
 * down) and its acceleration (m/s², + down), a raised cosine D × ½(1 − cos 2πτ/T); all 0 outside the press.
 */
export function frontPumpProfile(clock: number, depth: number, period: number, out = { dip: 0, rate: 0, acc: 0 }): { dip: number; rate: number; acc: number } {
  if (!(clock >= 0) || clock >= period || !(depth > 0)) {
    out.dip = 0; out.rate = 0; out.acc = 0;
    return out;
  }
  const w = (2 * Math.PI) / period;
  out.dip = depth * 0.5 * (1 - Math.cos(w * clock));
  out.rate = depth * 0.5 * w * Math.sin(w * clock);
  out.acc = depth * 0.5 * w * w * Math.cos(w * clock);
  return out;
}

/** The profile's peak acceleration, m/s²: 2π² D / T² (the legs go down at most 6 m/s², CROUCH_ACCELERATION). */
export function frontPumpPeakAcceleration(depth: number, period: number): number {
  return (2 * Math.PI * Math.PI * depth) / (period * period);
}

/** The drive along the heading, N: FRONT_PUMP_DRIVE × the press's power (the feet's load, N, × the press's own rate of extension, m/s, each only pushing) × the fade. */
export function frontPumpPressForce(feet: number, extension: number, fade: number, drive = FRONT_PUMP_DRIVE): number {
  return drive * Math.max(0, feet) * Math.max(0, extension) * fade;
}

