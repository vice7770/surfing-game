import { Follower } from './causeFilter';
import { armToward, elbowAt, swingAt, type BoardNow } from './lipTurn';
import type { ArmPose, BodyPose } from './bodyMoves';

const DEG = Math.PI / 180;
const smooth = (x: number) => { const s = Math.max(0, Math.min(1, x)); return s * s * (3 - 2 * s); };
const between = (x: number, [from, to]: readonly [number, number]) => smooth((x - from) / (to - from));
const mix = (a: number, b: number, share: number) => a + (b - a) * share;
const clip = (x: number) => Math.max(0, Math.min(1, x));

/**
 * **Round at the top with the back to the wave, toward the toes** (`?bodyMoves=clips`; clip 54, traced in poses/POSES.md). The board goes straight up, the body falls out over the drop beside it
 * until the hips are as low as the board, and folds right over: the trunk 126 from upright, the head hanging below the hips; the front arm, thrown up into the wave on the climb, comes down
 * beside the face, the rear one swings through under the shoulder and out behind, into the wave. The board comes round underneath, and the body comes up again as it lands.
 *
 * No clock in it, but for how long the head may hang (`DROP.hung`): the board going up steeply brings it in; how far the hips hang out over the drop (`BoardNow.hang`) folds it, and with the stick toward the toes how far the board has come round; where the nose points takes it round.
 * A small one stays small.
 */
export const DROP = {
  /**
   * The nose up, degrees, and the climb, m/s: where the surfer's movement begins, `rate` rad/s in and `leaves` out of it. Taken `ahead` s on by how fast the nose comes up (followed at `lifts` rad/s): in clip 54
   * the front arm is level as the nose is 14 up, and at its highest as it is at 35, a tenth of a second later.
   */
  nose: [10, 28], climb: [0.8, 2.2], lifts: 40, ahead: 0.15, rate: 28, leaves: 6.5,
  /** It stays while the board stands or the hips hang out by so much, degrees: more than in an ordinary turn on the toes. */
  stays: { nose: [20, 45], hang: [28, 50] },
  /** The hips' line from the feet, degrees from upright out over the toe side: the fold begins, and is whole (clip 54: 0 at 0.33 s, 38 at 0.41, 63 at 0.48); followed at `folds` rad/s, and up again at `rises`. */
  hang: [-5, 55], folds: 30, rises: 7,
  /**
   * It hangs there `most` s at the longest, and no longer than `level` s after the nose has come down to the level, then comes up over `lets` s, though the hips still hang out: in clip 54 the head begins to rise 0.1 s after
   * the level and is over the hips again 0.45 s after it; a slow turn left it hanging twice as long.
   */
  hung: { most: 0.5, level: 0.12, lets: 0.25 },
  /** The arms go before the trunk: the front one down again and the rear one through as the nose comes up from the one to the other, degrees, followed at `sweeps` rad/s. */
  sweep: [36, 62], sweeps: 30,
  /** From the beginning of that way the front hand is led round the outside of its own knee (`pastKnee`), followed at `passes` rad/s. */
  passes: 18,
  /** The board come round under a stick toward the toes, degrees: with the hips still over it the body folds by that, to the level (100 from upright, clip 51). */
  round: [10, 60], level: 100,
  /** The nose seen from above points along the wave, back to it, between these, degrees from the beach; over `band`. */
  headings: { from: 40, to: 175, band: 25 },
  /** Where the nose points, as the body takes it, followed at this, rad/s; the nose further up than this, degrees, it says nothing any more: kept as it was, and so is how far the hips hang out beside it. */
  sure: [70, 78],
  points: 28,
  /** The head begins to go down as the nose comes up from the one to the other, degrees (taken `ahead`), and then after the trunk, followed at `bows` rad/s; up again at `rises`. */
  bow: [55, 95], bows: 14,
  /** The rear knee is kept off the deck (`kneeLift`) with it, and let down again at `lowered` rad/s; how far it is turned is followed at `lifts`. */
  knee: { lowered: 2, lifts: 14 },
} as const;

/** Where it stands: the board's level `heading`, and where the nose `points`, degrees from the beach; its nose up; how far the body is folded over the drop, 0 to 1. */
export interface DropState { heading: number; points: number; nose: number; over: number; /** How much of that the hips hang out for. */ hangs: number; /** How far the arms have come down and through, and the head with the trunk. */ swept: number; bowed: number }

/** The whole upper body there, held against the world (`lipPose`). Ways are degrees from the beach: 180 into the wave. Traced. */
export function dropPose({ heading, points, nose, over, hangs, swept, bowed }: DropState): { trunk: { nose: number; toes: number; lean: number }; chest: number; hips: number; look: number; down: number; front: ArmPose; rear: ArmPose } {
  // The fold: with the nose on the climb, 23 at 14 up and 64 at 55; out over the drop 126. It falls straight toward the beach and goes round by half of what the board does.
  const fold = mix(23 + 45 * between(nose, [14, 80]), mix(DROP.level, 126, hangs), over);
  const trunk = swingAt(heading, -5 - 0.5 * Math.max(0, 83 - points), fold);
  // Where the shoulders and the hips face, as from upright: open on the climb, both round over the drop.
  const faces = points - mix(15, 70, over);
  const rounds = between(83 - points, [20, 70]);
  const front: ArmPose = {
    ...swingAt(heading, 172, 75 + 42 * between(nose, [12, 34])), reach: 0.97, elbow: elbowAt(heading, points + 180, 45), hand: { drop: -8, side: -5, turn: 0, curl: 0.7, open: 0.4 },
  };
  armToward(front, { ...swingAt(heading, points + 60, 62), reach: mix(0.84, 0.95, rounds), elbow: elbowAt(heading, points + 18, 53), hand: { drop: 4, side: -5, turn: 0, curl: 0.9, open: 0.3 } }, swept);
  const rear: ArmPose = {
    ...swingAt(heading, 58, 60 - 45 * between(nose, [12, 48])), reach: 0.95, elbow: elbowAt(heading, points - 153, -25), hand: { drop: 6, side: -5, turn: 0, curl: 0.9, open: 0.25 },
  };
  armToward(rear, {
    ...swingAt(heading, 205 - 30 * between(points, [10, -20]), 95 - 45 * rounds), reach: mix(0.9, 0.95, rounds), elbow: elbowAt(heading, points + 150, mix(80, 40, rounds)), hand: { drop: -4, side: -5, turn: 0, curl: 0.8, open: 0.35 },
  }, (swept + over) / 2);
  return {
    trunk: { ...trunk, lean: 0 }, chest: heading - faces, hips: heading - points + mix(46, 69, over), look: heading - mix(points + 4, faces, bowed),
    // The eyes level on the climb and down as the body begins to fall (17 at 0.33 s, 33 at 0.37, 45 at 0.41); then the head hangs with the trunk, a little past it.
    down: 1.1 * fold * bowed, front, rear,
  };
}

export class DropTurn {
  /** How much of the upper body has it, 0 to 1. */
  share = 0;
  private heading = 0;
  /** Where the nose points, degrees from the beach, and how far the hips hang out beside it, while that can be told (`DROP.sure`). */
  private at = Number.NaN;
  private hang = 0;
  private nose = 0;
  private readonly lifts = new Follower(DROP.lifts);
  private readonly in = new Follower(DROP.rate);
  private readonly over = new Follower(DROP.folds);
  private readonly hangs = new Follower(DROP.folds);
  private readonly bowed = new Follower(DROP.bows);
  private readonly swept = new Follower(DROP.sweeps);
  private readonly points = new Follower(DROP.points);
  private readonly passes = new Follower(DROP.passes);
  private readonly knee = new Follower(DROP.rate);
  /** It began with the back to the wave, and goes on till the hips are over the feet again. */
  private most = 0;
  /** The furthest into the wave the nose has pointed in it. */
  private furthest = 0;
  /** Since when it hangs there, and the nose is down at the level (`DROP.hung`). */
  private hung = Number.NaN;
  private level = Number.NaN;
  /** The most the arms have been swept in it. */
  private stood = 0;

  reset(clock: number): void {
    this.lifts.reset();
    this.in.seed(0, clock);
    this.over.seed(0, clock);
    this.hangs.seed(0, clock);
    this.swept.seed(0, clock);
    this.bowed.seed(0, clock);
    this.passes.seed(0, clock);
    this.points.reset();
    this.knee.seed(0, clock);
    this.at = Number.NaN;
    this.hang = 0;
    this.share = this.most = this.furthest = this.stood = 0;
    this.hung = this.level = Number.NaN;
  }

  /** `board` as for Regular; `stick` the turn asked for, + toward the toes; `steep` how far it stands on its tail. */
  update(now: number, board: BoardNow, stick: number, steep: number): void {
    const { from, to, band } = DROP.headings;
    const seen = board.points / DEG;
    const sure = 1 - between(board.nose, DROP.sure);
    if (Number.isNaN(this.at)) this.at = ((((seen + 90) % 360) + 360) % 360) - 90;
    // The short way round, and with the turn over from the wave's far side on: no seam where it matters.
    this.at += sure * ((((seen - this.at + 180) % 360) + 360) % 360 - 180);
    if (this.share < 0.01) this.at = ((((this.at + 90) % 360) + 360) % 360) - 90;
    this.hang += sure * (board.hang - this.hang);
    this.heading = board.heading / DEG;
    const nose = this.lifts.follow(board.nose, now) + (DROP.ahead + 2 / DROP.lifts) * this.lifts.rate;
    const back = smooth((this.at - from) / band) * smooth((to - this.at) / band);
    // With the stick still toward the heels it is the low turn, till the board stands.
    const begins = back * between(nose, DROP.nose) * between(board.climb, DROP.climb) * (1 - clip(-stick) * (1 - steep));
    this.most = Math.max(begins, Math.min(this.most, Math.max(back * between(board.nose, DROP.stays.nose), between(this.hang, DROP.stays.hang))));
    this.in.omega = this.most >= this.in.value ? DROP.rate : DROP.leaves;
    this.share = clip(this.in.follow(this.most, now));
    // The way up doesn't run backwards as the nose comes down: from its highest the body goes on over the drop, or lets go.
    this.nose = this.share > 0.01 ? Math.max(this.nose, nose) : nose;
    const at = this.points.follow(this.share > 0.01 ? this.at : this.points.seed(this.at, now), now);
    this.furthest = this.share > 0.01 ? Math.max(this.furthest, at) : at;
    // Nothing of an ordinary ride's hips is kept for later.
    const stays = this.most > 0 ? this.stays(now, board.nose) : 0;
    const hangs = stays * between(this.hang, DROP.hang);
    const over = Math.max(hangs, stays * Math.max(0, stick) * between(this.furthest - at, DROP.round));
    this.over.omega = over >= this.over.value ? DROP.folds : DROP.rises;
    this.over.follow(over, now);
    this.hangs.omega = this.over.omega;
    this.hangs.follow(hangs, now);
    const bows = Math.max(over, this.share > 0.01 ? 0.4 * back * between(nose, DROP.bow) : 0);
    this.bowed.omega = bows >= this.bowed.value ? DROP.bows : DROP.rises;
    this.bowed.follow(bows, now);
    // Once down they stay so till it is over.
    this.stood = this.share > 0.01 ? Math.max(this.stood, over, back * between(board.nose, DROP.sweep)) : 0;
    this.swept.follow(this.stood, now);
    this.passes.follow(smooth(this.stood / 0.25), now);
    this.knee.omega = this.most >= this.knee.value ? DROP.rate : DROP.knee.lowered;
    this.knee.follow(this.most, now);
  }

  /** How much of the fold it may still have, 1 to 0 (`DROP.hung`). */
  private stays(now: number, nose: number): number {
    const { most, level, lets } = DROP.hung;
    if (this.share < 0.01) this.hung = this.level = Number.NaN;
    else if (Number.isNaN(this.hung)) this.hung = this.over.value > 0.5 ? now : Number.NaN;
    else if (Number.isNaN(this.level) && nose < 0) this.level = now;
    if (Number.isNaN(this.hung)) return 1;
    return 1 - smooth((now - Math.min(this.hung + most, Number.isNaN(this.level) ? Infinity : this.level + level)) / lets);
  }

  /** How far the front hand is led round the outside of the front knee on its way down (`pastKnee`), 0 to 1. */
  get rounding(): number {
    return this.share < 1e-6 ? 0 : this.share * clip(this.passes.value);
  }

  /** How far the rear knee is kept off the deck, 0 to 1. */
  get kneeUp(): number {
    const { value } = this.knee;
    return value < 1e-3 ? 0 : clip(value);
  }

  /** `pose` moved toward the shape there. In place. How much of it is so. */
  apply(pose: BodyPose): number {
    const { share } = this;
    if (share < 1e-6) return 0;
    const to = dropPose({ heading: this.heading, points: this.points.value, nose: this.nose, over: clip(this.over.value), hangs: clip(this.hangs.value), swept: clip(this.swept.value), bowed: clip(this.bowed.value) });
    pose.trunk.nose = mix(pose.trunk.nose, to.trunk.nose, share);
    pose.trunk.toes = mix(pose.trunk.toes, to.trunk.toes, share);
    pose.trunk.lean = mix(pose.trunk.lean, 0, share);
    pose.trunk.alone = Math.max(pose.trunk.alone ?? 0, share);
    // So far over the hips take nearly all of it (the back rounded by 21 to 26 in the clip).
    pose.trunk.straight = share * clip(this.over.value);
    pose.chest = turnedTo(pose.chest, to.chest, share);
    pose.hips = turnedTo(pose.hips, to.hips, share);
    const other = pose.look?.share ?? 0;
    pose.look = { yaw: turnedTo(pose.look?.yaw ?? to.look, to.look, share / (share + other)), share: Math.max(share, other), down: to.down };
    armToward(pose.front, to.front, share);
    armToward(pose.rear, to.rear, share);
    return share;
  }
}

/** From one yaw to another the short way round. */
const turnedTo = (a: number, b: number, share: number) => a + ((((b - a + 180) % 360) + 360) % 360 - 180) * share;
