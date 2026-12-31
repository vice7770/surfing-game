import { reach } from './reach';
import { BREATH } from '../rig/breathing';

const DEG = Math.PI / 180;
/** What one who sits still does to the pose: angles in rad on top of it, and how far the left hand is on the sand beside them (0 on the knees, 1 leaned on). */
export type RestPose = Record<'bend' | 'side' | 'tilt' | 'twist' | 'look' | 'nod' | 'shrug' | 'lean' | 'grip', number>;

/** One value that goes from place to place, each time in one smooth move. */
class Drift {
  value = 0;
  private from = 0;
  private to = 0;
  private t = 1;
  private long = 1;

  go(to: number, long: number): void {
    this.from = this.value;
    this.to = to;
    this.t = 0;
    this.long = long;
  }

  step(dt: number): number {
    this.t += dt;
    return (this.value = this.from + (this.to - this.from) * reach(Math.min(1, this.t / this.long)));
  }
}

/** The figures, my choices where no source is named: angles in degrees, times in s. */
const REST = {
  /** The head looks this far to either side, turns about this fast, and follows a wave along this slowly, for so long. */
  look: { wide: 30, pace: 55, along: [3, 6], long: [2.5, 6], still: [2.5, 6.5] },
  /** Of a turn of the head, the chest does this share, later. */
  chest: 0.16,
  /** A shift of the weight on the seat: how far, how long, how often. */
  shift: { side: 2.6, bend: 3, tilt: 1.4, long: [1.1, 1.7], every: [13, 27] },
  /** The hands: every so often they take hold anew, or one goes to the sand beside the hip for a while. */
  hand: { every: [16, 34], lean: [8, 16], long: 1.1 },
  /** A breath's rise of the sternum turns the upper back this far over its lever, m; and lifts the shoulders by a share of it. */
  lever: 0.28,
};

/**
 * Sitting still: breathing (quicker and deeper after a run, settling over half a minute: `BREATH`), the eyes and the head on the waves, now and then a shift
 * of the weight or a hand that moves. All of it by chance from one seed, each move a smooth one, so no stretch of it comes back.
 */
export class SitRest {
  readonly pose: RestPose = { bend: 0, side: 0, tilt: 0, twist: 0, look: 0, nod: 0, shrug: 0, lean: 0, grip: 0 };
  private seed: number;
  private time = 0;
  private breath = 0;
  private readonly look = new Drift();
  private readonly nod = new Drift();
  private readonly chest = new Drift();
  private readonly side = new Drift();
  private readonly bend = new Drift();
  private readonly tilt = new Drift();
  private readonly lean = new Drift();
  private readonly grip = new Drift();
  private follows = false;
  private nextLook: number;
  private nextShift: number;
  private nextHand: number;

  /** `work` 0 (came standing) to 1 (out of a full run). */
  constructor(seed: number, private readonly work: number) {
    this.seed = (Math.abs(Math.round(seed * 7919)) % 2147483646) + 1;
    this.nextLook = this.between([3, 5]);
    this.nextShift = this.between([11, 20]);
    this.nextHand = this.between([14, 26]);
  }

  private chance(): number {
    this.seed = (this.seed * 16807) % 2147483647;
    return this.seed / 2147483647;
  }

  private between([low, high]: readonly number[]): number {
    return low + (high - low) * this.chance();
  }

  step(dt: number): RestPose {
    this.time += dt;
    const { time, pose } = this;
    if (time > this.nextLook) this.turnHead();
    if (time > this.nextShift) {
      const { side, bend, tilt, long, every } = REST.shift;
      const over = this.between(long);
      const way = this.side.value > 0 ? -1 : 1;
      this.side.go(way * side * DEG * this.between([0.3, 1]), over);
      this.tilt.go(-way * tilt * DEG * this.between([0.3, 1]), over);
      this.bend.go(bend * DEG * this.between([-1, 1]), over * 1.15);
      this.nextShift = time + this.between(every);
    }
    if (time > this.nextHand) {
      const { every, lean, long } = REST.hand;
      const leant = this.lean.value > 0.5;
      const leans = !leant && this.chance() < 0.55;
      if (leant || leans) this.lean.go(leans ? 1 : 0, long);
      else this.grip.go(this.grip.value > 0.5 ? 0 : 1, long);
      this.nextHand = time + this.between(leans ? lean : every);
    }
    const spent = this.work * Math.exp(-time / BREATH.ease);
    this.breath += ((BREATH.restRate + (BREATH.fullRate - BREATH.restRate) * spent) / 60) * dt;
    const rise = (((BREATH.quiet + (BREATH.deep - BREATH.quiet) * spent * 0.5) * BREATH.chestDepth) / REST.lever) * (0.5 - 0.5 * Math.cos(2 * Math.PI * this.breath));
    const leans = this.lean.step(dt);
    pose.look = this.look.step(dt);
    pose.nod = this.nod.step(dt);
    pose.twist = this.chest.step(dt) + 4 * DEG * leans;
    // Leaned on a hand the back is straighter and tips a little to it.
    pose.side = this.side.step(dt) - 6 * DEG * leans;
    pose.bend = this.bend.step(dt) - 7 * DEG * leans - rise;
    pose.tilt = this.tilt.step(dt) - 2 * DEG * leans;
    pose.shrug = rise * 0.8;
    pose.lean = leans;
    pose.grip = this.grip.step(dt);
    return pose;
  }

  /** To a place on the water, then along with it as a wave runs, then still; then to another. */
  private turnHead(): void {
    const { wide, pace, along, long, still } = REST.look;
    if (this.follows) {
      const over = this.between(long);
      const way = this.look.value > 0 ? -1 : 1;
      this.look.go(this.look.value + way * this.between(along) * over * DEG, over);
      this.nextLook = this.time + over + this.between(still);
    } else {
      const to = this.between([-wide, wide]) * DEG;
      const over = 0.45 + Math.abs(to - this.look.value) / (pace * DEG);
      this.look.go(to, over);
      this.nod.go(this.between([-2, 4]) * DEG, over);
      this.chest.go(to * REST.chest, over * 1.5);
      this.nextLook = this.time + over + (this.chance() < 0.6 ? 0.15 : this.between(still));
    }
    this.follows = !this.follows;
  }
}
