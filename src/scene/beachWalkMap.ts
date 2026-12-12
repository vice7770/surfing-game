import map from './beachWalkMapFrames.json';

/**
 * Walk-map round 1 (`?beachWalk=full`): one gait cycle of whole-body angles taken from two walking videos, as
 * Fourier series over the cycle's phase (0 = left heel strike, 1 = the next). Made by
 * docs/research/new-rider/beach/walk-map/pose-tool/extract.mjs; what each channel is and which picture it comes
 * from is in docs/research/new-rider/beach/2026-12-11-board-carry-walk.md. Angles are radians in the walker's frame
 * (X its left, Y up, Z forward): pitch is forward from straight down (from straight up for the trunk), roll toward
 * the walker's left, yaw a left-pointing line's left end ahead. Sway is in leg lengths.
 */
export type WalkMapChannel = keyof typeof map.channels;
/** The videos' gait events on the cycle (Ross's clip; 0 = his left heel strike). */
export const WALK_MAP_EVENTS = map.events;
/** The chest's standing twist against the pelvis while carrying (rad, + = left shoulder ahead). */
export const CARRY_TWIST = map.carryTwist;

const CHANNELS = Object.keys(map.channels) as WalkMapChannel[];
const HARMONICS = map.harmonics;
const trig = new Float64Array(2 * HARMONICS + 1);

export type WalkMapSample = Record<WalkMapChannel, number>;

export function createWalkMapSample(): WalkMapSample {
  return Object.fromEntries(CHANNELS.map((name) => [name, 0])) as WalkMapSample;
}

/** Every channel at one phase. */
export function sampleWalkMap(phase: number, out: WalkMapSample): WalkMapSample {
  trig[0] = 1;
  for (let k = 1; k <= HARMONICS; k += 1) {
    trig[2 * k - 1] = Math.cos(2 * Math.PI * k * phase);
    trig[2 * k] = Math.sin(2 * Math.PI * k * phase);
  }
  for (const name of CHANNELS) {
    const c = map.channels[name];
    let value = 0;
    for (let i = 0; i < c.length; i += 1) value += c[i] * trig[i];
    out[name] = value;
  }
  return out;
}

/** A channel's mean over the cycle (its standing value before the walk's amplitude is applied). */
export function walkMapMean(name: WalkMapChannel): number {
  return map.channels[name][0];
}

/**
 * The left leg is the right leg half a cycle on (an even gait): Ross's left leg is hidden behind his right in every
 * stride, so only his right is used.
 */
export const LEFT_LEG_SHIFT = 0.5;

/**
 * The game's gait events: Ross's right leg's, and the left's half a cycle on. His own left heel strike came 0.021
 * of a cycle (1.5 frames) later than the even gait puts it.
 */
export const GAIT_EVENTS = {
  rightOff: WALK_MAP_EVENTS.rightOff,
  rightDown: WALK_MAP_EVENTS.rightDown,
  leftOff: WALK_MAP_EVENTS.rightOff + 0.5,
  leftDown: WALK_MAP_EVENTS.rightDown + 0.5,
};

const scratch = createWalkMapSample();

/** A leg's dimensions: thigh and shin, m. */
export interface LegLengths {
  upper: number;
  lower: number;
}

/**
 * The step from the heel strike: at the right heel strike, `lead` is how far the leading right ankle is ahead of its
 * hip joint, and the trailing left one is behind its own, from the mapped thigh and shin pitches. One step is the
 * two together; the hips travel two steps a cycle (`sweep`), m.
 */
export function stanceLine(leg: LegLengths, amplitude: number, out = { lead: 0, sweep: 0 }): typeof out {
  const reach = (phase: number) => {
    sampleWalkMap(phase, scratch);
    const pitch = (name: 'thighPitch' | 'shinPitch') => walkMapMean(name) + (scratch[name] - walkMapMean(name)) * amplitude;
    return leg.upper * Math.sin(pitch('thighPitch')) + leg.lower * Math.sin(pitch('shinPitch'));
  };
  out.lead = reach(GAIT_EVENTS.rightDown);
  out.sweep = 2 * (out.lead - reach(GAIT_EVENTS.leftDown % 1));
  return out;
}

/**
 * The videos' cadence, steps a second. Ross's clip plays one stride (two steps) in 71 frames at 29.97 fps, 0.84
 * steps/s: too slow for a walk whose swing knee reaches 70 deg. It is taken as 2x slow motion (filmed at 60 fps,
 * delivered at 30), giving 1.69 steps/s (101 a minute), a normal walking cadence. Odintsov's clip (0.43 steps/s)
 * matches it at 4x. The factor is an assumption: the clips carry no frame-rate record.
 */
export const VIDEO_CADENCE = 2 * 2 * 29.97 / 71;

export interface WalkGait {
  /** m/s. */
  speed: number;
  /** One step, m. */
  stepLength: number;
  /** One step, s. */
  stepTime: number;
  /** How much of the videos' swing of every angle plays, 0 standing to 1 at the videos' pace. */
  amplitude: number;
  /** Where the leading ankle lands, ahead of its hip joint, m. */
  lead: number;
}

/** The slowest cadence the walk takes before it stops stepping, steps a second. */
const MIN_CADENCE = 0.9;

/**
 * Speed drives the gait, from standing to the videos' pace. In human walking both step length and cadence grow
 * with speed, roughly as its square root each, so a walk at a quarter of the videos' speed takes about half their
 * step at half their cadence; the joints' swings scale with the step. Below the slowest cadence the swings shrink
 * further instead, so the speed still follows the stick.
 */
export function walkGait(stick: number, leg: LegLengths, out: WalkGait): WalkGait {
  const s = Math.max(0, Math.min(1, stick));
  const root = Math.sqrt(s);
  const cadence = Math.max(MIN_CADENCE, VIDEO_CADENCE * root);
  out.stepTime = 1 / cadence;
  out.amplitude = Math.min(1, s * VIDEO_CADENCE / cadence);
  const line = stanceLine(leg, out.amplitude, lineScratch);
  out.lead = line.lead;
  out.stepLength = line.sweep / 2;
  out.speed = out.stepLength * cadence;
  return out;
}

const lineScratch = { lead: 0, sweep: 0 };
