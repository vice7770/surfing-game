/** Dev only (scratch): the bench's steep Snap as a player's inputs (`recorded-sea/snap/steep`, `hisway:surf<t0>-<deg>-1.5Rc1.5n4-60-20`): up the face, let go, back down once the face is steep, R1 tapped, the stick centred. */
import { Vector3 } from 'three';
import type { WaveFrame } from '../physics/waveFrame';

export interface SnapPlan {
  /** The way round, +1 toward +x and -1 toward -x; the bottom turn's start, s standing; its heading, deg; the face to turn back on, deg. */
  dir: 1 | -1; t0: number; deg: number; slope: number;
  /** R2 let go in the glide until the crest is this near, m (the bench: 4.01); 0 keeps it held, as the owner's instructions say. */
  rest: number;
  /** The stance before the turn back: R2 (none given), L2, or standing tall. */
  stance?: 'L2' | 'tall';
  /** The stick in the first turn, 1 for full. */
  push?: number;
  /** After the first turn a thumb holds this heading, deg, with small moves of the stick that come 0.2 s late; none: the stick stays centred. */
  thumb?: number;
  /**
   * After the first turn the surfer weaves, as a player does: the stick toward the beach once the crest is nearer than `near`, m, until the nose is `low` deg round;
   * toward the wave once it is further than `far` and the board does `pace` m/s or more, until the nose is `high` deg round; else centred. He sees it all 0.2 s late.
   * With `wait` and `span` he turns back by the beat instead: `wait` s after he let a turn along the wave go, for `span` s.
   */
  weave?: { low: number; high: number; near: number; far: number; pace: number; much?: number; wait?: number; span?: number };
  /**
   * After the first turn, once the board does `under` m/s over the ground or less and points more than `low` + 10 deg along the wave, the stick goes `much` of its way
   * (+ toward the beach, - toward the wave) until the nose is `low` deg round or for `span` s; again after `rest` s. The surfer sees the speed and the nose 0.2 s late.
   */
  slowly?: { under: number; much: number; low: number; span?: number; rest?: number };
  /** Seconds after the stand from which the stance is held; none: 0.2. */
  from?: number;
  /** The owner's pump over the stance held: R2 from this many seconds after the stand to 1.2, then 1.0 s of every 1.3 from 1.5 on. */
  pump?: number;
  /** R2 in these spans only, over the stance held: seconds after the stand, from and to. */
  presses?: readonly (readonly [number, number])[];
  /** The first turn waits, going straight, until white water is this near along the wave, m, on the side the surfer turns away from, and not before `t0`; none: it starts at `t0`. */
  foam?: number;
  /** Bench only: when the balance that knows the water has the command besides what the game gives it (`WaterPictureController.charge`). */
  charge?: 'across' | 'always';
  /** The right stick while the first turn goes on, + forward and - back; none: at rest. */
  trim?: number;
  /** The stick by the clock instead: from each time on, s standing, this much (+ the way round first given, - back the other way); no turn back, no R1. */
  sticks?: readonly (readonly [number, number])[];
  /** Set on the copies made as the wave catches the surfer up again after the first turn: what the player does then. */
  meet?: SnapMeet;
}
/** The stick (+ into the wave, - toward the beach) until the nose is `until` deg round or for `span` s, whichever comes first, then centred; and the stance from then on. */
export interface SnapMeet { id: string; stick: number; until?: number; span?: number; stance: 'R2' | 'L2' | 'tall' }
export interface SnapTap { id: string; /** Steps after the order. */ from: number; span: number; centre: number; /** The help the copy goes on with; none: the surfer's own. */ face?: 'catch' | 'coil' | 'keep' | 'plain' }
export interface Face { valid: boolean; zdeg: number; slope: number }

const STEP = 1 / 60, DEG = 180 / Math.PI;
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
const nose = new Vector3();
/* eslint-disable-next-line @typescript-eslint/no-explicit-any */
export const headingOf = (board: any): number => { nose.set(0, 0, 1).applyQuaternion(board.orientation); return Math.atan2(nose.x, nose.z); };

export class SnapDrive {
  backAt = -1; mode = 0; h = Number.NaN; rate = 0; released = -1; k = -1; seen: number[] = []; met = 0; way = 0; views: [number, number, number][] = [];
  constructor(public plan: SnapPlan, public tap?: SnapTap) {}

  private squeeze(since: number, held: boolean): number {
    const P = this.plan;
    if (P.presses) return held && P.presses.some(([from, to]) => since >= from - 1e-9 && since < to - 1e-9) ? 1 : 0;
    if (P.pump === undefined) return held && !P.stance ? 1 : 0;
    return held && ((since >= P.pump - 1e-9 && since < 1.2 - 1e-9) || (since >= 1.5 - 1e-9 && (since - 1.5 + 1e-9) % 1.3 < 1)) ? 1 : 0;
  }

  /** Called once a standing step, before it. `k` is 0 on the step that turns back. */
  next(since: number, board: unknown, frame: WaveFrame, face: () => Face, white?: () => number): { steer: number; compress: number; crouch: number; snap: number } {
    const P = this.plan, h = P.dir * wrap(headingOf(board) - Math.atan2(frame.directionX, frame.directionZ));
    if (Number.isFinite(this.h)) this.rate += (wrap(h - this.h) / STEP - this.rate) * (1 - Math.exp(-STEP / 0.1));
    this.h = h;
    if (P.sticks) {
      let stick = 0;
      for (const [at, much] of P.sticks) if (since >= at - 1e-9) stick = much;
      const held = since >= (P.from ?? 0.2);
      return { steer: P.dir * stick, compress: this.squeeze(since, held), crouch: held && P.stance === 'L2' ? 1 : 0, snap: 0 };
    }
    const soon = h + 0.4 * this.rate, aoc = frame.valid ? frame.aheadOfCrest : Number.NaN;
    if (this.mode < 4 && this.ready(aoc)) {
      const at = face();
      if (at.valid && at.zdeg > 0 && at.slope >= P.slope) this.mode = 4;
    }
    if (this.mode >= 4) {
      this.k += 1;
      const tap = this.tap;
      return { steer: this.k < (tap?.centre ?? 80) ? -P.dir : 0, compress: 1, crouch: 0, snap: tap && this.k >= tap.from && this.k < tap.from + tap.span ? 1 : 0 };
    }
    if (P.meet) {
      const m = P.meet;
      if (this.met >= 0) this.met = this.met / 60 >= (m.span ?? 1e9) || (m.until !== undefined && (m.stick < 0 ? h * DEG <= m.until : h * DEG >= m.until)) ? -1 : this.met + 1;
      return { steer: this.met > 0 ? P.dir * m.stick : 0, compress: m.stance === 'R2' ? 1 : 0, crouch: m.stance === 'L2' ? 1 : 0, snap: 0 };
    }
    if (this.mode === 0 && since >= P.t0 - 1e-9 && (P.foam === undefined || (white?.() ?? Infinity) <= P.foam)) this.mode = 1;
    else if (this.mode === 1 && soon >= P.deg / DEG) { this.mode = 3; this.released = since; }
    const held = since >= (P.from ?? 0.2) && !(this.mode === 3 && P.rest > 0 && !(aoc <= P.rest));
    let steer = this.mode === 1 ? P.dir * (P.push ?? 1) : 0;
    if (this.mode === 3 && P.thumb !== undefined) {
      this.seen.push(P.thumb - soon * DEG); if (this.seen.length > 13) this.seen.shift();
      const e = this.seen.length === 13 ? this.seen[0] : 0;
      steer = P.dir * Math.max(-0.6, Math.min(0.6, Math.abs(e) < 3 ? 0 : (e - 3 * Math.sign(e)) / 25));
    }
    if (P.weave) {
      const W = P.weave, v = (board as { velocity: { x: number; z: number } }).velocity;
      this.views.push([soon * DEG, aoc, Math.hypot(v.x, v.z)]); if (this.views.length > 13) this.views.shift();
      if (this.mode === 3) {
        const [at, ahead, pace] = this.views[0];
        const beat = W.wait !== undefined && W.span !== undefined;
        if (this.way === 0 && (beat ? this.backAt < 0 && since - this.released >= W.wait! : ahead < W.near && at > W.low + 10)) { this.way = -1; this.backAt = since; }
        else if (this.way === 0 && ahead > W.far && at < W.high - 10 && pace >= W.pace) this.way = 1;
        else if (this.way < 0 && (beat ? since - this.backAt >= W.span! : at <= W.low)) this.way = 0;
        else if (this.way > 0 && at >= W.high) { this.way = 0; this.released = since; this.backAt = -1; }
        steer = P.dir * this.way * (W.much ?? 1);
      }
    }
    if (P.slowly && this.mode === 3) {
      const S = P.slowly, v = (board as { velocity: { x: number; z: number } }).velocity;
      this.views.push([soon * DEG, aoc, Math.hypot(v.x, v.z)]); if (this.views.length > 13) this.views.shift();
      const [at, , pace] = this.views[0];
      if (this.way === 0 && pace <= S.under && at > S.low + 10 && (this.backAt < 0 || since - this.backAt >= (S.rest ?? 0))) { this.way = -1; this.backAt = since; }
      else if (this.way < 0 && (at <= S.low || since - this.backAt >= (S.span ?? 1e9))) { this.way = 0; this.backAt = since; }
      steer = P.dir * this.way * S.much;
    }
    return { steer, compress: this.squeeze(since, held), crouch: held && P.stance === 'L2' ? 1 : 0, snap: 0 };
  }

  /** Pointing 45 deg or more along the wave, ahead of its crest: a turn back may begin. */
  ready(aoc: number): boolean { return (this.mode === 1 || this.mode === 3) && aoc >= 0 && this.h * DEG >= 45; }
}
