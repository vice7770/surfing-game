import type { ArmPose, BodyPose } from './bodyMoves';
import { Follower } from './causeFilter';
import { armToward, type BoardNow } from './lipTurn';

const DEG = Math.PI / 180;
const smooth = (x: number) => { const s = Math.max(0, Math.min(1, x)); return s * s * (3 - 2 * s); };
const between = (x: number, [from, to]: readonly [number, number]) => smooth((x - from) / (to - from));
const mix = (a: number, b: number, share: number) => a + (b - a) * share;

/**
 * **The way out of the low turn** (`?bodyMoves=clips`; clip 52, its first and fourth ride traced, poses/POSES.md): as the board comes back from under the surfer, before it is level, the rear arm goes back to the tail and
 * the front one level ahead, both as wide as they go and the shoulders in line with them; the trunk comes up over the back foot, and the head stays up the wave, where the next turn is.
 *
 * It begins with the board and not with the stick, and there is no clock in it: how far the board has come back of the most it leaned (`back`), while it is still on its way (`comes`, degrees a second), opens the arms;
 * they come in again at their own pace. The board is seen `ahead` s on: in the clip the rear arm goes 0.09 s before it.
 */
export const OPENS = {
  /** How far the board leaned toward the toes, degrees: nothing out of a turn of the one, all of it from the other. And how long that is remembered, s, a turn held flatter. */
  leans: [12, 30], keeps: 1,
  /** The toes' side faces the wave with the nose between these headings, degrees from the beach (the wave 180 behind it), over `band`. */
  headings: { from: -230, to: -15, band: 25 },
  back: [0.1, 0.45], comes: [15, 60],
  ahead: 0.05, rate: 30,
  /** Up with it and down again, rad/s; and with a turn at the top on, that much sooner. */
  up: 20, down: 4, over: 12,
  /** The stick back toward the toes ends it, and one toward the heels has the head: how fast each part hears it, rad/s. */
  hears: 14,
  trunk: { nose: -8, toes: 20, lean: 0.5 }, chest: 76, hips: 74, look: 40,
  front: { nose: 69, toes: 5, reach: 0.98, elbow: { nose: 0.25, up: 0.75, toes: -0.5 }, hand: { drop: -10, side: -5, turn: 0, curl: 0.7, open: 0.35 } } as ArmPose,
  rear: { nose: -64, toes: 16, reach: 0.97, elbow: { nose: -0.6, up: 0.6, toes: -0.45 }, hand: { drop: 8, side: -5, turn: 0, curl: 0.8, open: 0.3 } } as ArmPose,
} as const;

export class LowTurn {
  private readonly leans = new Follower(OPENS.rate);
  private readonly rises = new Follower(OPENS.up);
  private readonly falls = new Follower(OPENS.down);
  /** How far the stick is out of the turn, and into the next one. */
  private readonly left = new Follower(OPENS.hears);
  private readonly into = new Follower(OPENS.hears);
  /** The most the board leaned toward the toes. */
  private most = 0;
  private last = Number.NaN;
  /** Whether it was one, by how far the board leaned and where it points. */
  private was = 0;

  reset(clock: number): void {
    this.leans.reset();
    for (const follower of [this.rises, this.falls, this.into]) follower.seed(0, clock);
    this.left.seed(1, clock);
    this.most = this.was = 0;
    this.last = clock;
  }

  /** How far the toes' side of a board with this heading, rad, faces the wave (`OPENS.headings`). */
  static faces(heading: number): number {
    const { from, to, band } = OPENS.headings;
    const h = ((((heading / DEG - from) % 360) + 360) % 360) + from;
    return smooth((h - from) / band) * smooth((to - h) / band);
  }

  /** `board` as for Regular; `stick` the turn asked for, + toward the toes; `top`, how far a turn at the top has the body (`LipTurn`). */
  update(now: number, board: BoardNow, stick: number, top = 0): void {
    const { leans, back, comes, ahead, rate, keeps } = OPENS;
    const lean = this.leans.follow(-board.lean, now);
    const goes = this.leans.rate;
    const dt = Math.max(0, now - this.last);
    this.last = now;
    this.most = Math.max(lean, lean + (this.most - lean) * Math.exp(-dt / keeps), 0);
    const toes = Math.max(0, Math.min(1, stick));
    this.left.follow(1 - toes, now);
    this.into.follow(Math.max(0, Math.min(1, -stick)), now);
    const seen = lean + (ahead + 2 / rate) * goes;
    this.was = between(this.most, leans) * LowTurn.faces(board.heading);
    const opens = lean > 0 && this.most > 0 ? this.was * between((this.most - seen) / this.most, back) * between(-goes, comes) * (1 - toes) : 0;
    const up = this.rises.follow(opens, now) * Math.max(0, 1 - top);
    this.falls.follow(opens, now);
    this.falls.value *= Math.exp(-dt * OPENS.over * top);
    if (up > this.falls.value) {
      this.falls.value = up;
      this.falls.rate = 0;
    }
  }

  /** How far the arms are open, 0 to 1, the trunk and the shoulders with them; and the head. */
  get arms(): number {
    return Math.max(0, Math.min(1, this.falls.value * this.left.value));
  }

  /** How far a hand at the water has left it: with the turn let go, before the board is back (in the clip the rear arm is on its way 0.09 s before it). */
  get lets(): number {
    return Math.max(this.arms, Math.max(0, Math.min(1, this.was * this.left.value)));
  }

  get head(): number {
    return this.arms * Math.max(0, 1 - this.into.value);
  }

  /** `pose` moved toward the shape there, as far as it has opened. In place. */
  apply(pose: BodyPose): void {
    const share = this.arms;
    if (share < 1e-6) return;
    const { trunk, chest, hips, look, front, rear } = OPENS;
    pose.trunk.nose = mix(pose.trunk.nose, trunk.nose, share);
    pose.trunk.toes = mix(pose.trunk.toes, trunk.toes, share);
    pose.trunk.lean = mix(pose.trunk.lean, trunk.lean, share);
    pose.trunk.alone = Math.max(pose.trunk.alone ?? 0, share);
    pose.chest = mix(pose.chest, chest, share);
    pose.hips = mix(pose.hips, hips, share);
    pose.look = { yaw: look, share: this.head };
    armToward(pose.front, front, share);
    armToward(pose.rear, rear, share);
  }
}
