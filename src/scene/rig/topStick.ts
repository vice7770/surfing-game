import { Follower } from './causeFilter';
import type { BoardNow } from './lipTurn';

const DEG = Math.PI / 180;
const smooth = (x: number) => { const s = Math.max(0, Math.min(1, x)); return s * s * (3 - 2 * s); };
const between = (x: number, [from, to]: readonly [number, number]) => smooth((x - from) / (to - from));

/**
 * When a turn at the top has begun, whatever the stick says: the nose up and the climb (degrees, m/s, as `DROP`'s) at least half way between these, and the hips `crossed` degrees over to the drop's side, both taken
 * `ahead` s on, followed at `rate` rad/s. On three rides over the top they cross at 1.97 to 2.05 s, where the nose turns back 0.15 s later. Over as they are less than `back` out again, themselves.
 */
export const TOP_STICK = { nose: [10, 28], climb: [0.8, 2.2], crossed: 2, back: 8, ahead: 0.06, rate: 40, headings: { from: 40, to: 175, band: 25 } } as const;

/**
 * **The stick the body follows at the top.** On a steep climb the board comes round because the body falls out over the drop, not because of the stick: a player holds it up the wave all the way over, or lets it go. As the
 * hips cross to the drop's side the turn is that one, whole; from where the player's own stick goes over, or the hips are back, it is the player's again.
 */
export class TopStick {
  private readonly lifts = new Follower(TOP_STICK.rate);
  private readonly tips = new Follower(TOP_STICK.rate);
  /** The side the board turns to, + the toes; 0: the stick has the word. */
  private way = 0;
  /** The player has turned this one. */
  private own = false;

  reset(): void {
    this.lifts.reset();
    this.tips.reset();
    this.way = 0;
    this.own = false;
  }

  /** `board` as for Regular; `stick` the turn asked for, + toward the toes. The one the body follows. */
  update(now: number, board: BoardNow, stick: number): number {
    const { headings: { from, to, band }, ahead, rate, crossed, back } = TOP_STICK;
    const on = (follower: Follower, x: number) => follower.follow(x, now) + (ahead + 2 / rate) * follower.rate;
    const nose = on(this.lifts, board.nose);
    const hang = on(this.tips, board.hang);
    const heading = Math.atan2(Math.sin(board.points), Math.cos(board.points)) / DEG;
    // The drop is on the toes' side with the back to the wave, on the heels' with the chest to it.
    const side = heading < 0 ? -1 : 1;
    const climbs = smooth((side * heading - from) / band) * smooth((to - side * heading) / band) * between(nose, TOP_STICK.nose) * between(board.climb, TOP_STICK.climb);
    // Back by where they are, not by where they are going: they dip for a moment as the legs take the weight again.
    if (this.way !== 0 && this.way * this.tips.value < back) this.way = 0;
    if (climbs < 0.1) this.own = false;
    if (climbs > 0.5 && side * hang > crossed && this.way === 0 && !this.own) this.way = side;
    if (this.way !== 0 && stick * this.way > 0) {
      this.way = 0;
      this.own = true;
    }
    return this.way === 0 ? stick : this.way;
  }
}
