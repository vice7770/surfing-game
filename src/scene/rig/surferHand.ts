import { type Bone, Quaternion, Vector3 } from 'three';
import { BONES } from './humanoidBones';
import { orientBone } from './orientBone';

/**
 * **A hand of its own** (`?bodyMoves=clips`): before, every hand lay in line with its forearm, its back to the deck's normal
 * whatever the arm did, and every joint of its spread fingers bent the same 12 degrees. Here the palm starts from the arm's own
 * neutral turn (square to the elbow's plane, as in the poses traced from the owner's clips), the wrist bends by the pose
 * held, the hand comes after its forearm while the arm is on its way and settles after it, and the fingers are together
 * and soft. Nothing in it is random: all its movement comes from the arm's and from what the player holds.
 */
export interface HandPose {
  /** The wrist, degrees from the forearm's line: toward the palm (− cocked back), and toward the little finger (− toward the thumb). */
  drop: number;
  side: number;
  /** The palm turned from the elbow's own plane, degrees: + forward and up (the arm hanging, from the body to the front), − back and down. */
  turn: number;
  /** How far the fingers are bent: 0 straight, 1 a hand at rest (`FINGERS`), 2 half closed. */
  curl: number;
  /** How far the fingers are apart and the thumb out: 0 together, 1 spread wide. */
  open: number;
}

/** How far a wrist goes, degrees: toward the palm and back, toward the thumb and the little finger (the usual ranges are 80, 70, 20 and 30-35; a loose hand uses less). */
export const HAND_LIMITS = { palm: 60, back: 60, thumb: 18, little: 28, turn: 80 };
/** Flat on the deck a wrist goes back this far, degrees. */
const PRESSED = 75;
/** From a wrist to the ends of its fingers, m; and how far over the deck they stay, m. */
const TIPS = 0.17;
const OVER_DECK = 0.012;
/** From this far over touching it the hand gets ready for the deck, m. */
const NEAR = 0.15;

/**
 * The fingers of a hand at rest, thumb first: how far each lies from the hand's line toward the thumb, and what its three
 * joints bend toward the palm, degrees, and how far further it goes spread wide. Each finger bends a little more than the one before it,
 * the little finger most (20 of the 35 clip hands where it could be seen; soft and together or nearly in most of the 121 read, spread
 * only low at the water, on the deck and out at the sides: hands-L). The degrees est.: the clips' hands are 25 to 40 source pixels.
 */
export const FINGERS = [
  { out: [44, 27, 18], bend: [4, 6, 8], wide: 16 },
  { out: 1.5, bend: [16, 20, 10], wide: 11 },
  { out: 0, bend: [21, 26, 12], wide: 2 },
  { out: -1.5, bend: [25, 30, 14], wide: -7 },
  { out: -3, bend: [28, 33, 15], wide: -17 },
] as const;
/** The thumb lies in front of the palm by this share of the way it lies out. */
const THUMB_IN = 0.55;

const DEG = Math.PI / 180;
/** The deck bends a wrist no faster than this, degrees a second (est.; the quickest read in the clips is 900, clip 43 at 3.45-3.55 s). */
const WRIST = 400;
/** A forearm turns its palm no faster than this, rad/s; and an elbow this far off the arm's line, m, has a side (`keepBack`). */
const PALM = 7;
/** And no further than this off how its forearm lies, rad (`HandPlace.withArm`). */
const TWIST = 75 * (Math.PI / 180);
const BENT = 0.04;
/**
 * The wrist as a spring: a share of the damping that stops it dead (less swings further past; the clips' hands go "a little past", hands-K
 * 6: 43 at 5.25-5.35 s). A hand coming round to its arm at `round` rad/s or more opens its fingers all the way `END` gives, in about
 * `opens` s, and closes them again in `closes` (42 at 15.28 s, 39 at 300.47-300.50, 301.42-301.55).
 */
const SPRING = { damping: 0.55, round: 5, opens: 0.05, closes: 0.35 };
/** What the end of a swing does to the fingers: straighter and further apart by this much. */
const END = { curl: -0.5, open: 0.45 };
const smooth = (x: number) => { const t = Math.max(0, Math.min(1, x)); return t * t * (3 - 2 * t); };
/** `x` as it is over most of the way to its limit, then slowing toward it, never past it. */
const limited = (x: number, most: number) => {
  const free = 0.7 * most;
  const size = Math.abs(x);
  return size <= free ? x : Math.sign(x) * (free + (most - free) * (1 - Math.exp((free - size) / (most - free))));
};

interface Joint {
  bone: Bone;
  /** Its turn with a straight finger beside the others, and the axis it bends about, both in its own frame; at `curl` 1 by `bend`, rad. */
  straight: Quaternion;
  axis: Vector3;
  bend: number;
  /** A finger's first joint also goes apart from the others about this axis, rad at `open` 1. */
  apart?: { axis: Vector3; wide: number };
}

export interface HandPlace {
  /** The forearm, elbow to wrist, and which way the elbow bends out from the arm's line, both in the world. */
  forearm: Vector3;
  bend: Vector3;
  /** The board's heading frame, levelled (up is the world's). */
  nose: Vector3;
  toes: Vector3;
  clock: number;
  /** How much of the hand is this one's, 0 (as already drawn) to 1. */
  share: number;
  /** How long the hand comes after its forearm, s. */
  late: number;
  /** How far the hand is in the water, 0 to 1: the fingers trail and hang. */
  touch: number;
  /** The palm goes round the way its forearm goes there, not its own shorter way (`keepBack`). */
  withArm?: boolean;
  /** The fingers stay together as a swing ends (a paddler's). */
  together?: boolean;
  /** The deck under the hand: its normal, the wrist's height over it, m, and how much of the hand is over it, 0 to 1. */
  deck?: { up: Vector3; high: number; over: number };
}

export class SurferHand {
  /** The wrist as last drawn, degrees (`HandPose`'s, the spring's and the deck's own bends in). */
  readonly now = { drop: 0, side: 0 };
  private readonly bone: Bone;
  private readonly along: Vector3;
  private readonly back: Vector3;
  /** Its back with the wrist straight, in the forearm's own frame. */
  private readonly straight: Vector3;
  private readonly joints: Joint[] = [];
  /** 1 for the left hand: a mirror turns the thumb's side over. */
  private readonly way: number;
  private clock = Number.NaN;
  /** The forearm's line at the last solve, and the hand's as it follows on its spring, in the heading frame (nose, up, toes). */
  private readonly was = new Vector3();
  private readonly far = new Vector3();
  private readonly farRate = new Vector3();
  /** Fingers opening as a swing ends, 0 to 1. */
  private arrives = 0;
  /** The palm's neutral back at the last solve, in the heading frame, and the time since, s (0 the same moment, less than 0 a fresh start). */
  private readonly kept = new Vector3();
  private step = -1;
  /** How far the deck has bent the wrist off its own drop, degrees. */
  private guard = 0;
  private readonly line = new Vector3();
  private readonly B = new Vector3();
  private readonly T = new Vector3();
  private readonly M = new Vector3();
  private readonly late = new Vector3();
  private readonly line2 = new Vector3();
  private readonly drawn = new Quaternion();
  private readonly turn = new Quaternion();
  private readonly fan = new Quaternion();
  /** Coming in or going out, the turn from the hand as drawn before to its own (axis times angle, rad), and whether the last solve was mixed too. */
  private readonly apart = new Vector3();
  private mixed = false;

  constructor(bones: ReadonlyMap<string, Bone>, side: 'left' | 'right') {
    const way = (this.way = side === 'left' ? 1 : -1);
    const bone = (this.bone = bones.get(BONES.hand[side])!);
    const at = (b: Bone) => b.getWorldPosition(new Vector3());
    const wrist = at(bone);
    const chains = BONES.fingers[side].map((names) => names.map((name) => bones.get(name)).filter((b): b is Bone => b !== undefined));
    const knuckle = (n: number) => (chains[n][0] ? at(chains[n][0]).sub(wrist) : new Vector3());
    // The hand's own frame at rest: along it to the middle knuckle, its back, and the thumb's side.
    const M = knuckle(2).normalize();
    const B = knuckle(1).cross(knuckle(4)).multiplyScalar(way);
    if (B.lengthSq() < 1e-12) B.set(0, 1, 0); // a skeleton without fingers (the tests')
    B.addScaledVector(M, -B.dot(M)).normalize();
    const T = new Vector3().crossVectors(M, B).multiplyScalar(way);
    const inverse = bone.getWorldQuaternion(new Quaternion()).invert();
    this.along = M.clone().applyQuaternion(inverse);
    this.back = B.clone().applyQuaternion(inverse);
    this.straight = B.clone().applyQuaternion(bone.parent!.getWorldQuaternion(new Quaternion()).invert());
    chains.forEach((chain, n) => {
      const { out, bend, wide } = FINGERS[n];
      const thumb = n === 0;
      let parent = bone.getWorldQuaternion(new Quaternion());
      let line = new Vector3();
      chain.forEach((joint, i) => {
        // Each bone straight along its finger's line by the shortest turn from rest, so its skin keeps its own roll.
        if (chain[i + 1]) line = at(chain[i + 1]).sub(at(joint)).normalize();
        else if (i === 0) line.set(0, 1, 0).applyQuaternion(joint.getWorldQuaternion(new Quaternion()));
        else line = line.clone().applyQuaternion(chain[i - 1].getWorldQuaternion(new Quaternion()).invert()).applyQuaternion(joint.getWorldQuaternion(new Quaternion()));
        const off = (typeof out === 'number' ? out : out[i]) * DEG;
        const side = thumb ? T.clone().addScaledVector(B, -THUMB_IN).normalize() : T;
        const want = M.clone().multiplyScalar(Math.cos(off)).addScaledVector(side, Math.sin(off));
        // Toward the palm: about the finger's own cross axis.
        const about = new Vector3().crossVectors(want, B).normalize().negate();
        const world = new Quaternion().setFromUnitVectors(line, want).multiply(joint.getWorldQuaternion(new Quaternion()));
        const straight = parent.clone().invert().multiply(world);
        const own = world.clone().invert();
        // Toward the thumb's side, about the line square to the finger and to that side.
        const apart = i === 0 ? { axis: new Vector3().crossVectors(want, side).normalize().applyQuaternion(own), wide: wide * DEG } : undefined;
        this.joints.push({ bone: joint, straight, axis: about.applyQuaternion(own), bend: bend[i] * DEG, apart });
        parent = world;
      });
    });
  }

  /** Forgets the past: the next hand is where its arm puts it. */
  reset(): void {
    this.clock = Number.NaN;
  }

  /** Draws the hand and its fingers after the arm's bones; `share` of them, over how they are drawn already. */
  solve(place: HandPlace, pose: HandPose): void {
    const { forearm: F, nose, toes, share } = place;
    this.follow(place);
    if (share <= 0 || share >= 1 || this.step < 0) this.mixed = false;
    if (share <= 0) return;
    const { B, T, M, late, way } = this;
    // The palm's own turn: its back square to the elbow's plane, the thumb's side the way the elbow bends the arm.
    B.crossVectors(F, place.bend).multiplyScalar(way);
    if (B.lengthSq() < 1e-10) B.set(0, 1, 0).addScaledVector(F, -F.y);
    this.keepBack(B.normalize(), place).applyAxisAngle(F, -way * limited(pose.turn, HAND_LIMITS.turn) * DEG);
    T.crossVectors(F, B).multiplyScalar(way);
    this.set(pose.drop * DEG, pose.side * DEG, F);
    // Late: turned back by as much as the forearm's line has gone on since (`far`), then held to what the wrist can do.
    late.copy(nose).multiplyScalar(this.far.x).addScaledVector(toes, this.far.z);
    late.y += this.far.y;
    late.normalize();
    M.applyQuaternion(this.turn.setFromUnitVectors(F, late));
    if (place.touch > 0) {
      M.addScaledVector(nose, -0.5 * place.touch);
      M.y -= 0.5 * place.touch;
      M.normalize();
    }
    let drop = Math.atan2(-M.dot(B), M.dot(F)) / DEG;
    drop = limited(drop, drop > 0 ? HAND_LIMITS.palm : HAND_LIMITS.back);
    let side = Math.asin(Math.max(-1, Math.min(1, -M.dot(T)))) / DEG;
    side = limited(side, side > 0 ? HAND_LIMITS.little : HAND_LIMITS.thumb);
    const arrives = place.together ? 0 : this.arrives;
    let curl = Math.max(0, pose.curl + END.curl * arrives);
    let open = Math.min(1, pose.open + END.open * arrives);
    open += (1 - open) * 0.8 * place.touch;
    const flat = place.deck && place.deck.over > 0 ? this.offDeck(place.deck, F, drop, side) - drop : 0;
    const most = this.step < 0 ? Infinity : WRIST * this.step;
    this.guard += Math.max(-most, Math.min(most, flat - this.guard));
    if (this.guard !== 0) {
      // Pressed on it the fingers lie flat and apart (clip 43, 5.02-5.32 s: back 45 to 60, straight, spread, the thumb out).
      const pressed = Math.min(1, Math.abs(this.guard) / 40);
      curl *= 1 - 0.7 * pressed;
      open += Math.max(0, 0.9 - open) * pressed;
      drop = Math.max(-PRESSED, Math.min(HAND_LIMITS.palm, drop + this.guard));
    }
    this.now.drop = drop;
    this.now.side = side;
    this.set(drop * DEG, side * DEG, F);
    const { bone, drawn } = this;
    drawn.copy(bone.quaternion);
    // The back after the wrist's bend.
    const hint = this.late.copy(B).multiplyScalar(Math.cos(drop * DEG)).addScaledVector(F, Math.sin(drop * DEG));
    orientBone(bone, this.along, this.back, M, hint);
    if (share < 1) this.mix(drawn, share);
    this.bend(curl, open, share);
  }

  /** The fingers alone, for a hand the rig turns itself: bent as at rest by `curl` and apart by `open` (`HandPose`), `share` of the way from how they were drawn before. */
  fingers(curl: number, open: number, share = 1): void {
    this.bend(curl, open, share);
  }

  private bend(curl: number, open: number, share: number): void {
    for (const joint of this.joints) {
      const { quaternion } = joint.bone;
      const want = this.turn.setFromAxisAngle(joint.axis, joint.bend * curl);
      if (joint.apart) want.premultiply(this.fan.setFromAxisAngle(joint.apart.axis, joint.apart.wide * open));
      want.premultiply(joint.straight);
      if (share < 1) quaternion.slerp(want, share);
      else quaternion.copy(want);
    }
    this.bone.updateMatrixWorld(true);
  }

  /**
   * The hand `share` of the way from how it was drawn before (`from`) to its own, round the side it began on: about half a turn
   * apart the shorter way round changes sides, and the hand went over in a picture.
   */
  private mix(from: Quaternion, share: number): void {
    const { apart, bone, turn } = this;
    turn.copy(from).invert().multiply(bone.quaternion);
    if (turn.w < 0) turn.set(-turn.x, -turn.y, -turn.z, -turn.w);
    const sin = Math.hypot(turn.x, turn.y, turn.z);
    const angle = 2 * Math.atan2(sin, turn.w);
    const now = this.late.set(turn.x, turn.y, turn.z).multiplyScalar(sin < 1e-9 ? 2 : angle / sin);
    if (this.mixed && angle > 1e-6) {
      const long = this.line2.copy(now).multiplyScalar((angle - 2 * Math.PI) / angle);
      if (long.distanceToSquared(apart) < now.distanceToSquared(apart)) now.copy(long);
    }
    apart.copy(now);
    this.mixed = true;
    const size = now.length();
    bone.quaternion.copy(from);
    if (size > 1e-9) bone.quaternion.multiply(turn.setFromAxisAngle(now.divideScalar(size), size * share));
  }

  /**
   * The palm's neutral carried on from the last solve, about the forearm no faster than `PALM` rad/s, and slower still with the arm nearly
   * straight: there the elbow has no side, and the palm turned over with it in a frame. `withArm`, it goes round the way its forearm goes
   * there, no more than `TWIST` off it: each by its own shorter way, about half a turn from the elbow's new side, they went round opposite ways
   * and the wrist to 178 degrees.
   */
  private keepBack(back: Vector3, { forearm: F, bend, nose, toes, withArm }: HandPlace): Vector3 {
    const { kept } = this;
    if (this.step > 0 && kept.lengthSq() > 0) {
      const from = this.late.copy(nose).multiplyScalar(kept.x).addScaledVector(toes, kept.z);
      from.y += kept.y;
      from.addScaledVector(F, -from.dot(F));
      if (from.lengthSq() > 1e-4) {
        const round = (a: Vector3, b: Vector3) => Math.atan2(this.T.crossVectors(a, b).dot(F), a.dot(b));
        let angle = round(from.normalize(), back);
        const most = PALM * this.step * Math.min(1, bend.length() / BENT);
        let on = 0;
        if (withArm) {
          const lies = this.line2.copy(this.straight).applyQuaternion(this.bone.parent!.getWorldQuaternion(this.turn));
          lies.addScaledVector(F, -lies.dot(F));
          const off = round(from, lies);
          if (Math.abs(off + round(lies, back)) > Math.PI + 1e-6) angle -= Math.sign(angle) * 2 * Math.PI;
          // Further from its forearm than a wrist lets it, the palm goes along with that.
          const over = off - Math.max(-most, Math.min(most, angle));
          on = Math.sign(over) * Math.min(2 * PALM * this.step, Math.max(0, Math.abs(over) - TWIST));
        }
        back.copy(from).applyAxisAngle(F, Math.max(-most, Math.min(most, angle)) + on);
      }
    }
    if (this.step !== 0) kept.set(back.dot(nose), back.y, back.dot(toes));
    return back;
  }

  /** The hand's line `M` for a wrist bent so far toward the palm and toward the little finger, rad. */
  private set(drop: number, side: number, F: Vector3): void {
    this.M.copy(F).multiplyScalar(Math.cos(drop)).addScaledVector(this.B, -Math.sin(drop)).multiplyScalar(Math.cos(side)).addScaledVector(this.T, -Math.sin(side));
  }

  /**
   * The drop, degrees, that keeps the fingers' ends over the deck: cocked back, the palm toward it, and already on that side of
   * straight down as it comes near (`NEAR`), so it never has to go over to the other side of it. Only a palm turned up goes the other way.
   */
  private offDeck({ up, high, over }: { up: Vector3; high: number; over: number }, F: Vector3, drop: number, side: number): number {
    const s = side * DEG;
    // How steeply down the hand may point: its ends no lower than the deck. Along the bend, it is up most at `most`, and down most opposite.
    const least = Math.max(-1, -(high - OVER_DECK) / TIPS);
    const a = Math.cos(s) * F.dot(up);
    const b = -Math.cos(s) * this.B.dot(up);
    const c = least + Math.sin(s) * this.T.dot(up);
    const size = Math.max(1e-6, Math.hypot(a, b));
    const most = Math.atan2(b, a) / DEG;
    const down = most > 0 ? most - 180 : most + 180;
    const half = Math.acos(Math.max(-1, Math.min(1, c / size))) / DEG;
    const palmDown = smooth((this.B.dot(up) + 0.5) / 0.4);
    const near = smooth((TIPS + OVER_DECK + NEAR - high) / NEAR) * over;
    const ready = drop + (Math.min(drop, down - 8) - drop) * near * palmDown;
    if (a * Math.cos(ready * DEG) + b * Math.sin(ready * DEG) >= c) return ready;
    const out = 180 - half;
    const back = Math.max(-PRESSED, Math.min(ready, down - out));
    const palm = Math.min(HAND_LIMITS.palm, Math.max(ready, down + out));
    return ready + (palm + (back - palm) * palmDown - ready) * over;
  }

  /**
   * The hand on its wrist as on a soft spring (`SPRING`): `late` s behind a forearm that turns evenly, so further behind in a quick swing
   * than in a slow one, and a little past it as the arm stops. Exact for a line that moves evenly between two solves.
   */
  private follow({ forearm, nose, toes, clock, late }: HandPlace): void {
    const { line, was, far, farRate } = this;
    line.set(forearm.dot(nose), forearm.y, forearm.dot(toes));
    const dt = clock - this.clock;
    this.step = dt === 0 ? 0 : dt > 0 && dt < 0.25 ? dt : -1;
    if (dt === 0) return;
    this.clock = clock;
    if (this.step < 0 || late <= 0) {
      was.copy(line);
      far.copy(line);
      farRate.set(0, 0, 0);
      this.arrives = 0;
      return;
    }
    const w = (2 * SPRING.damping) / late;
    const slow = SPRING.damping * w;
    const swing = w * Math.sqrt(1 - SPRING.damping ** 2);
    const fall = Math.exp(-slow * dt);
    const c = Math.cos(swing * dt);
    const s = Math.sin(swing * dt);
    const before = far.angleTo(was);
    for (const k of ['x', 'y', 'z'] as const) {
      const rate = (line[k] - was[k]) / dt;
      // Behind an even turn by `late`: about that, the spring swings out.
      const off = far[k] - (was[k] - rate * late);
      const offRate = farRate[k] - rate;
      const turn = (offRate + slow * off) / swing;
      far[k] = line[k] - rate * late + fall * (off * c + turn * s);
      farRate[k] = rate + fall * (offRate * c - ((slow * offRate + w * w * off) / swing) * s);
    }
    was.copy(line);
    // Coming round to its arm: the swing ends.
    const round = Math.min(1, Math.max(0, (before - far.angleTo(line)) / dt / SPRING.round));
    this.arrives += (round - this.arrives) * (1 - Math.exp(-dt / (round > this.arrives ? SPRING.opens : SPRING.closes)));
  }
}
