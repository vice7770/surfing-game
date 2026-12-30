/** A player's hands as a list of places: the stick (+ toward the wave), Crouch (`l2`) and Compress (`r2`), each `[from s after the stand, to, in s]`, gently from one place to the next (least jerk). */
import { AxisRamp, KEY_TURN, keyTurn } from '../../../../../src/game/InputAxes';
import { STEP, type Any } from './sea';

export type Move = [from: number, to: number, time: number];
export interface Plan {
  name: string; stick?: Move[]; l2?: Move[]; r2?: Move[];
  /** Instead of `stick`: one turn after the other by how far the board has come round, as a player who watches it does. */
  turns?: Turn[];
  /** The turns by a held key with the game's own ramp: today's, one that stays at three quarters, one that grows to the full when held on (`keyTurn`), or that and from the throw at the top on today's (`over`, as built). */
  key?: 'today' | 'stays' | 'grows' | 'over';
  /** Leans forward until the board runs 4.4 m/s through the water, as the owner does. */
  trims?: boolean;
  /** How long the ride is followed, s after the stand. */
  ends: number;
  /** What is set on this surfer alone. */
  set?: Any;
  /** A player who watches the bar: with the reserve under `below` the stick goes to `to` of what the hand wants, `late` s later, until it is over `over`. */
  eases?: { below: number; to: number; late: number; over: number };
  /** Rows are kept (default) or only the count. */
  rows?: boolean;
}
/** A turn by the board: `after` s from the stand (or from the end of the turn before) the stick goes to `stick` until the nose has come `deg` degrees round, `most` s at the longest; Compress is let go `legs` s into it and pressed again as it ends. */
export interface Turn { after: number; stick: number; deg: number; most: number; legs?: number;
  /** The Snap button is held for this long from the turn's begin, s. */
  snap?: number;
  /** Or the legs are let go when the nose has come this many degrees round; and they stay so for `free` s after the turn. */
  legsAt?: number; free?: number;
  /** The stick is let go `react` s (0.25) after the player's balance bar first falls under this in the turn. */
  bar?: number; react?: number }
export class Axis {
  private from = 0; private to = 0; private begun = 0; private over = 0; now = 0;
  constructor(private readonly moves: Move[] = []) {}
  at(t: number, most = 1): number {
    let to = 0, time = 0.1;
    for (const [from, place, long] of this.moves) if (t >= from - 1e-9) { to = place; time = long; }
    to *= most;
    if (to !== this.to) { this.from = this.now; this.to = to; this.begun = t; this.over = Math.max(STEP, time); }
    const x = Math.max(0, Math.min(1, (t - this.begun + STEP) / this.over));
    this.now = this.from + (this.to - this.from) * x ** 3 * (10 - 15 * x + 6 * x * x);
    return this.now;
  }
}
const gentle = (x: number): number => x ** 3 * (10 - 15 * x + 6 * x * x);
/** The hands of a list of `Turn`s: the stick, and how much of Compress is held, 0 to 1. */
export class Turns {
  private next = 0; private free = 0; private loose = -1; private begun = Number.NaN; private from = 0; private turned = 0; private last = Number.NaN; private low = Number.NaN;
  private axis = { from: 0, to: 0, at: 0, now: 0 }; private legs = { from: 1, to: 1, at: 0, now: 1 };
  constructor(private readonly list: readonly Turn[], private readonly quick = 0.1, private readonly key?: Plan['key']) {}
  private readonly ramp = new AxisRamp(); private heldFor = 0;
  private keyed(way: number, back: boolean): number { const s = this.key === 'today' || (this.key === 'over' && back) ? 1 : this.key === 'stays' ? KEY_TURN.share : keyTurn(this.heldFor); this.heldFor = way !== 0 ? this.heldFor + STEP : 0; return this.ramp.update(way * s, STEP); }
  private static ease(a: { from: number; to: number; at: number; now: number }, to: number, t: number, over: number): number {
    if (to !== a.to) { a.from = a.now; a.to = to; a.at = t; }
    a.now = a.from + (a.to - a.from) * gentle(Math.max(0, Math.min(1, (t - a.at + STEP) / over)));
    return a.now;
  }
  /** `t` s after the stand, with the nose at `nose` degrees. */
  at(t: number, nose: number, most = 1, back = false, bar = 1): { stick: number; compress: number; snap: number } {
    if (!Number.isNaN(this.last)) this.turned += ((nose - this.last + 540) % 360) - 180;
    this.last = nose;
    let turn: Turn | undefined = this.list[this.next];
    if (turn && Number.isNaN(this.begun) && t - this.free >= turn.after - 1e-9) { this.begun = t; this.from = this.turned; this.low = Number.NaN; }
    if (turn?.bar !== undefined && !Number.isNaN(this.begun) && Number.isNaN(this.low) && bar < turn.bar) this.low = t;
    if (turn && !Number.isNaN(this.begun) && (Math.abs(this.turned - this.from) >= turn.deg || t - this.begun >= turn.most || t - this.low >= (turn.react ?? 0.25) - 1e-9)) { this.begun = Number.NaN; this.free = t; this.next += 1; turn = undefined; }
    const on = turn !== undefined && !Number.isNaN(this.begun);
    if (on && ((turn!.legs !== undefined && t - this.begun >= turn!.legs - 1e-9) || (turn!.legsAt !== undefined && Math.abs(this.turned - this.from) >= turn!.legsAt))) this.loose = t + (turn!.free ?? 0);
    else if (!on && this.next > 0 && this.list[this.next - 1].legsAt === this.list[this.next - 1].deg && t === this.free) this.loose = t + (this.list[this.next - 1].free ?? 0);
    return {
      stick: this.key ? this.keyed(on ? Math.sign(turn!.stick) : 0, back) : Turns.ease(this.axis, on ? turn!.stick * most : 0, t, this.quick),
      snap: on && turn!.snap !== undefined && t - this.begun < turn!.snap ? 1 : 0,
      compress: Turns.ease(this.legs, t <= this.loose + 1e-9 ? 0 : 1, t, this.quick),
    };
  }
}
