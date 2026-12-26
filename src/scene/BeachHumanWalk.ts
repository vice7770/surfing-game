import type { SurferSex } from '../game/SurferChoice';
import { REF_SPEED, smoother, WALK_HUMAN_TUNING as TUNING } from './walkGaitRef';

/**
 * Walk round 8 (`?walkGait=human`): a person's upper body on `smooth`'s legs, from footage of surfers carrying a board
 * and of free walkers (`WALK_HUMAN_TUNING` names the source of each figure). The stepper asks it once a frame and puts
 * the answer in the run pose; the rig and the board's hold read it from there. Everything is a smooth function of the
 * stride's clock, the speed and a few slow followers, so nothing here can jump, and nothing is random: strides differ by
 * a short fixed list, and the head's looks follow another.
 */
export interface HumanPose {
  /** How much of this body is on: 1 at a walk, 0 at a jog and a run (and always 0 without the switch). */
  on: number;
  /** The free arm: the upper arm's swing from hanging (+ ahead), the elbow's bend, how far the upper arm stands out from the body and how far the forearm leans in toward the midline, rad. */
  upper: number;
  elbow: number;
  out: number;
  across: number;
  /** The free palm's turn from facing the thigh (0) toward facing back (90 deg), and the hand's bend from the forearm's line in the swing's plane (+ ahead), rad. */
  palm: number;
  hand: number;
  /** The carried board's nose down from level, rad. */
  board: number;
  /** The board's sideways turn with the shoulders (+ its nose to the left, toward the body's middle), rad. */
  nose: number;
  /** The shoulders' turn (+ the left one ahead) and the chest's tilt (+ the board side higher), rad. */
  turn: number;
  tilt: number;
  /** Where the head looks from the way the walker faces (+ to its left), rad. */
  gaze: number;
  /** Walk round 9: the toes' own bend from the foot once off the sand (+ up), rad, and the height over the sand of the joint each foot rolls up about, m. */
  toes: Record<'left' | 'right', number>;
  hinge: Record<'left' | 'right', number>;
  /** How far each foot is turned out from the way the walker goes (+ to its left), rad. */
  toeOut: Record<'left' | 'right', number>;
}

export function createHumanPose(): HumanPose {
  return { on: 0, upper: 0, elbow: 0, out: 0, across: 0, palm: 0, hand: 0, board: 0, nose: 0, turn: 0, tilt: 0, gaze: 0, toes: { left: 0, right: 0 }, hinge: { left: 0, right: 0 }, toeOut: { left: 0, right: 0 } };
}

/** What the stepper knows this frame. */
export interface HumanInput {
  /** The left foot's place in its stride (0 its landing), and whether the clock stands (the walker does). */
  phase: number;
  idle: boolean;
  /** The walk's weight against the jog's (0-1), the speed and the speed asked for, m/s. */
  weight: number;
  speed: number;
  wanted: number;
  /** The turn still to make to where the stick points, and how fast the walker turns, rad and rad/s (+ to its left). */
  error: number;
  turning: number;
  /** The way the walker faces, and the way to the sea (headings), rad. */
  heading: number;
  sea: number;
}

/** A value that follows its target critically damped: no jump in its speed whatever the target does. */
class Follow {
  x = 0;
  v = 0;
  to(target: number, tau: number, dt: number): number {
    // Exact for a target that holds over the frame, so a long frame cannot overshoot.
    const d = this.x - target;
    const c = this.v + d / tau;
    const e = Math.exp(-dt / tau);
    this.x = target + (d + c * dt) * e;
    this.v = (this.v - c * dt / tau) * e;
    return this.x;
  }
  set(x: number): void { this.x = x; this.v = 0; }
}

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const limit = (x: number, most: number) => Math.max(-most, Math.min(most, x));
const angleTo = (from: number, to: number) => Math.atan2(Math.sin(to - from), Math.cos(to - from));
const wrap = (x: number) => x - Math.floor(x);

/** Once a stride, 1 at `share` 0 and near 0 for about 40 % of the stride: the free arm goes ahead quickly, comes back slower, and waits. */
export function armShape(share: number): number {
  const a = 2 * Math.PI * share;
  const c = (1 + Math.cos(a - TUNING.armSkew * (1 - Math.cos(a)))) / 2;
  return c * c;
}

/** A figure that differs from stride to stride by a fixed list, changing while the arm waits (the list's value at `place` strides). */
function varied(list: readonly number[], place: number): number {
  // The arm waits, and the board is level, about the left heel's contact (a whole number of strides).
  const at = place + 0.12;
  const n = Math.floor(at);
  const of = (k: number) => list[((k % list.length) + list.length) % list.length];
  return mix(of(n - 1), of(n), smoother((at - n) / 0.24));
}

/** Walk round 9: where a swinging foot's toes go, at its share of its stride: a little curled as it trails, up for the landing. */
function toesAt(share: number): number {
  return share < TUNING.toeUpFrom ? -TUNING.toeCurl : TUNING.toeUp;
}

export class BeachHumanWalk {
  /** The speed as the upper body feels it, and how far it has come to life from a stand (0-1). */
  private readonly pace = new Follow();
  private gain = 0;
  /** From a stroll (0) to the walk at REF_SPEED (1). */
  private walk = 0;
  /**
   * The upper body's own place in the walk, strides from the first (whole at the left heel's contacts). It is the legs'
   * clock, but where the legs start again from another place in the stride it catches up over a few tenths of a second.
   */
  private strides = 0;
  private readonly behind = new Follow();
  private phase = 0;
  private still = true;
  /** The look the head is at in the list or waits for, whether it is there, the time left of that, and which way it looks (a heading). */
  private next = 0;
  private looking = false;
  private left = TUNING.looks[0].ahead;
  private to = 0;
  private readonly lookA = new Follow();
  private readonly lookB = new Follow();
  private readonly lead = new Follow();

  constructor(private readonly sex: SurferSex) {}

  reset(): void {
    this.pace.set(0);
    this.gain = 0;
    this.walk = 0;
    this.strides = 0;
    this.behind.set(0);
    this.phase = 0;
    this.still = true;
    this.next = 0;
    this.looking = false;
    this.left = TUNING.looks[0].ahead;
    for (const follow of [this.lookA, this.lookB, this.lead]) follow.set(0);
  }

  update(dt: number, now: HumanInput, out: HumanPose): void {
    const speed = this.pace.to(now.speed, TUNING.paceTau, dt);
    this.gain = smoother(speed / TUNING.stroll);
    this.walk = smoother((speed - TUNING.stroll + 0.15) / (REF_SPEED - TUNING.stroll + 0.3));
    out.on = Math.max(0, Math.min(1, now.weight));

    const moved = wrap(now.phase - this.phase + 0.5) - 0.5;
    if (this.still && !now.idle) this.behind.x -= moved;
    this.strides += moved;
    this.phase = now.phase;
    this.still = now.idle;
    const place = this.strides + this.behind.to(0, TUNING.catchUp, dt);

    const arm = this.arm(place);
    const late = this.arm(place - TUNING.handLag);
    const front = this.gain * armShape(place - 0.5 - TUNING.armPeak - TUNING.elbowLag);
    out.upper = arm.upper;
    out.elbow = arm.elbow;
    out.out = mix(TUNING.outHang, TUNING.outFront, front);
    out.across = mix(TUNING.acrossHang, TUNING.acrossFront[this.sex], front);
    out.palm = mix(TUNING.palmHang, TUNING.palmFront, front);
    const dip = (1 + Math.cos(2 * Math.PI * (place - 0.5 - TUNING.boardPeak))) / 2;
    const rock = mix(TUNING.boardLevel, TUNING.boardDip * varied(TUNING.boardVaries, place), dip);
    out.board = mix(TUNING.boardStand, rock, this.gain);
    // The hips turn first, then the chest, the upper arm, the forearm and the hand, each a little after the one before.
    const chest = 2 * Math.PI * (place - 0.5 - TUNING.chestLag);
    const look = this.look(dt, now);
    out.gaze = look + this.lead.to(limit(now.error * TUNING.leadShare, TUNING.lead), TUNING.leadTau, dt);
    const shoulders = this.gain * mix(TUNING.shoulderTurn[0], TUNING.shoulderTurn[1], this.walk);
    out.turn = shoulders * Math.cos(chest) - TUNING.chestLook * look;
    out.nose = -TUNING.boardTurn * shoulders * Math.cos(chest - 2 * Math.PI * TUNING.boardLag);
    out.tilt = mix(TUNING.tiltStand, TUNING.tilt - TUNING.tiltSwing * Math.cos(chest), this.gain);
    out.toes.left = now.idle ? 0 : toesAt(now.phase);
    out.toes.right = now.idle ? 0 : toesAt(wrap(now.phase + 0.5));
    out.hand = late.upper + late.elbow - arm.upper - arm.elbow - TUNING.handDroop * front;
  }

  /** The head's own looks: long ones at the sea and along the beach, by a fixed list, none in a turn or a start. */
  private look(dt: number, now: HumanInput): number {
    const busy = Math.abs(now.error) > TUNING.lookTurn || Math.abs(now.turning) > TUNING.lookTurning
      || now.speed < TUNING.lookUnderWay * now.wanted || now.weight < 0.95;
    const { to, turn, hold } = TUNING.looks[this.next];
    this.left -= dt;
    if (this.looking && (busy || this.left <= 0)) {
      this.looking = false;
      this.next = (this.next + 1) % TUNING.looks.length;
      this.left = TUNING.looks[this.next].ahead;
    } else if (!this.looking) {
      if (busy) this.left = Math.max(this.left, TUNING.lookAfter);
      else if (this.left <= 0) {
        this.looking = true;
        this.left = hold;
        this.to = this.sight(to, now);
      }
    }
    const target = this.looking ? limit(angleTo(now.heading, this.to), turn) : 0;
    return this.lookB.to(this.lookA.to(target, TUNING.lookTau, dt), TUNING.lookTau, dt);
  }

  /**
   * Which way a look goes (a heading). At the sea, unless the walker faces it or has it behind; else along the beach, to
   * either side in turn. Walking along the beach, a look along it goes to the breaking waves ahead, half way to the sea.
   */
  private sight(to: 'sea' | 'beach', { heading, sea }: HumanInput): number {
    const off = angleTo(heading, sea);
    const beside = Math.abs(off) > Math.PI / 6 && Math.abs(off) < Math.PI * 0.7;
    if (beside) return to === 'sea' ? sea : heading + off / 2;
    return sea + (this.next % 2 === 0 ? 1 : -1) * Math.PI / 2;
  }

  /** The free arm's swing and elbow at a place in the walk. */
  private arm(place: number): { upper: number; elbow: number } {
    const at = (pair: readonly number[]) => mix(pair[0], pair[1], this.walk);
    const share = place - 0.5 - TUNING.armPeak;
    const reach = varied(TUNING.armVaries, place);
    const upper = mix(at(TUNING.armBack), at(TUNING.armFront) * reach, armShape(share));
    const elbow = mix(at(TUNING.elbowBack), at(TUNING.elbowFront) * reach, armShape(share - TUNING.elbowLag));
    return { upper: mix(TUNING.armStand, upper, this.gain), elbow: mix(TUNING.elbowStand, elbow, this.gain) };
  }
}
