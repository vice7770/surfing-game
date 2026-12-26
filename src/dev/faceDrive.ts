/** Dev only: a player's sticks and buttons on the steep test face (`scripts/vertical-turn.ts`, `vertical-turn.html`): full stick up the wave, the stick centred once the nose is straight up it, full stick back near the top. */
import { Vector3 } from 'three';

export interface FacePlan {
  /** Seconds standing before the stick goes over. */
  start: number;
  /** How far the stick goes over on the way up, 1 for full (none: full). */
  push?: number;
  /** The heading at which the stick is centred, deg from straight in (180: the nose straight up the wave). */
  up: number;
  /** The share of the wave's height at which the stick goes back, 0 to 1. */
  high: number;
  /** R2 held, L2 held, none, or R2 let go with the stick on the way up. */
  stance: 'R2' | 'L2' | 'tall' | 'R2 then up';
  /** At the turn back: nothing, Snap (R1) for a quarter of a second or held through the turn, or the press of the back foot for half a second. */
  button: 'none' | 'snap' | 'snap held' | 'foot';
  two?: TwoTurns;
  /** The stance from the moment the stick is centred on the way up (none: `stance` goes on). */
  climb?: 'R2' | 'L2' | 'tall';
  lip?: AtTheLip;
  /** The plan's own clock is so many seconds ahead: a ride that begins in the middle of another one. */
  late?: number;
  /** What the hands do later on, in place of all of the above: from so many seconds of the ride on the stick is there (+ toward the wave) and this stance is held, one after the other; the fourth, where there is one, is the trim (+ weight to the front foot). */
  then?: [number, number, 'R2' | 'L2' | 'tall', number?][];
}

/**
 * What the hands do about the light moment at the lip, in place of the stick's plan from the first of these times on. All times are seconds from `light`, the moment the feet go light in the same ride without any of this
 * (− before it): the stick's places one after another (+ up the wave, − back), and R2 pressed from `fold` until `open`.
 */
export interface AtTheLip { light: number; stick: [number, number][]; fold?: number; open?: number }

/**
 * Two turns with a pause, as a player rides them: from `at` s the stick goes over (+ up the wave) by `push` until the nose has turned `turn` deg; after `rest` s, or once the board is `high` up the wave
 * (whichever comes last), full stick back for `back` deg.
 */
export interface TwoTurns { at: number; push: number; turn: number; rest: number; high: number; back: number }

const STEP = 1 / 60, DEG = 180 / Math.PI;
const nose = new Vector3();

export class FaceDrive {
  /** 0 waits, 1 turns up, 2 goes up with the stick centred, 3 turns back, 4 rides on. */
  stage = 0;
  /** The nose's way round without jumps, deg from straight in. */
  turned: number;
  private rate = 0;
  private back = 0;
  private mark = 0;
  private markAt = 0;
  /** `side` −1: the wave runs the other way along the crest, and everything is seen in a mirror. */
  constructor(readonly plan: FacePlan, heading: number, readonly side: 1 | -1 = 1) { this.turned = heading; }

  next(t: number, board: { orientation: import('three').Quaternion }, high: number): { paddle: false; popUp: false; steer: number; compress?: number; crouch?: number; snap?: number; backFoot?: boolean; trim?: number } {
    const P = this.plan; t += P.late ?? 0;
    if (P.then && t >= P.then[0][0] - 1e-6) {
      let now = P.then[0]; for (const q of P.then) if (t >= q[0] - 1e-6) now = q;
      return { paddle: false, popUp: false, steer: this.side * now[1], ...(now[2] === 'R2' ? { compress: 1 } : now[2] === 'L2' ? { crouch: 1 } : {}), ...(now[3] ? { trim: now[3] } : {}) };
    }
    nose.set(0, 0, 1).applyQuaternion(board.orientation);
    nose.x *= this.side;
    // Straight up a steep face the nose's compass bearing is worth little: over 85 deg it keeps its last value.
    if (Math.hypot(nose.x, nose.z) > 0.09) {
      const step = Math.atan2(nose.x, nose.z) * DEG - this.turned, moved = step - 360 * Math.round(step / 360);
      this.turned += moved;
      this.rate += (moved / STEP - this.rate) * (1 - Math.exp(-STEP / 0.05));
    }
    const soon = this.turned + 0.1 * this.rate;
    if (P.two) {
      const T = P.two;
      if (this.stage === 0 && t >= T.at) { this.stage = 1; this.mark = this.turned; }
      if (this.stage === 1 && soon - this.mark >= T.turn) { this.stage = 2; this.markAt = t; }
      if (this.stage === 2 && t - this.markAt >= T.rest && high >= T.high) { this.stage = 3; this.back = t; this.mark = this.turned; }
      if (this.stage === 3 && this.mark - soon >= T.back) this.stage = 4;
    } else {
      if (this.stage === 0 && t >= P.start) this.stage = 1;
      if (this.stage === 1 && soon >= P.up) this.stage = 2;
      if ((this.stage === 1 || this.stage === 2) && high >= P.high && this.turned >= 100) { this.stage = 3; this.back = t; }
      if (this.stage === 3 && soon <= 45) this.stage = 4;
    }
    const held = t >= 0.2, stance = P.climb && this.stage >= 2 ? P.climb : P.stance, since = t - this.back;
    let way = [0, P.two?.push ?? P.push ?? 1, 0, -1, 0][this.stage], fold = false;
    if (P.lip) {
      const near = t - P.lip.light;
      for (const [from, value] of P.lip.stick) if (near >= from) way = value;
      fold = P.lip.fold !== undefined && near >= P.lip.fold && near < (P.lip.open ?? Infinity);
    }
    const steer = this.side * way;
    const snap = P.button === 'snap' ? this.stage >= 3 && since < 0.25 : P.button === 'snap held' && this.stage === 3;
    const squeeze = fold || (stance === 'R2' && !(P.lip?.open !== undefined && t - P.lip.light >= P.lip.open)) || (stance === 'R2 then up' && this.stage < 2);
    return { paddle: false, popUp: false, steer, ...(held && squeeze ? { compress: 1 } : {}), ...(held && !fold && stance === 'L2' ? { crouch: 1 } : {}), ...(snap ? { snap: 1 } : {}), ...(P.button === 'foot' && this.stage >= 3 && since < 0.5 ? { backFoot: true } : {}) };
  }
}
