import { WATER } from './hullForces';

/**
 * **The rise after the stand as one path** (`?standRise=path`; `docs/research/stability/one-rise/README.md`).
 *
 * Two motions lie over each other after the pop-up: the pose goes up from the landing crouch, and a stance held folds the legs. Here the middle of the body goes one way, to the height
 * of the stance held now, and the push under the feet stays between `RISE_PATH.least` and `most` of the weight. Only a rise in which Crouch is held before the legs fold goes this way
 * (`AttachedRider.stepRisePath`): Compress alone gains nothing from it and gets low a quarter of a second later.
 *
 * The leg pushes with its load less stiffness x (body - pose - fold) and damping x (body's speed - pose's speed). So with the pose or with the fold it can be given any push. The path says on
 * every step, from where the body is, which push that is: the one that brings the body to the stance's height critically damped, as far as the band allows. The legs fold at their own pace as
 * long as the pose can make up the difference. When it can't (it doesn't go down again, and it slows as it comes to its end), the legs wait: their fold is what the path leaves.
 *
 * It has no end of its own. It carries the body until the stance held changes after the rise's own time (`late`), or the next phase begins (`reset`): with Crouch held on unchanged, to the end of
 * the ride. An end of its own came just before the load of the first turn, and the legs' own law, which is stiffer, threw the surfer off. What it needs for that is one limit (`acceleration`): a
 * board that sinks away can't carry the least push, and the body would go on up over the height held.
 *
 * Heights are over the landing crouch, m, along the leg. One step: `pose` before the legs' own law, `fold` after it.
 */
export const RISE_PATH = {
  /** The path is critically damped at these, 1/s: while the pose rises, and once it is up. */
  rising: 4,
  up: 8,
  /** The push under the feet, body weights; leaning, of the weight as the lean makes it. */
  least: 0.8,
  most: 1.25,
  /** The path may always take this much of the leg's load off it, or put it on top, whatever the band leaves: on light feet, or with a heavy turn on them, the surfer still gets to the stance held. */
  always: 0.05,
  /** The hardest the path brakes when the band leaves it no room to stop, or when the body is too far over the height held, body weights. */
  hardest: 0.5,
  /** The pose goes no faster than this times what is left of its way, 1/s. */
  last: 12,
  /** The pose is up when it has less than this to go, m. No path begins then. */
  near: 0.01,
  /** Legs that have folded this far, m, before a path has begun are on their way by their own law: none begins in that stand any more. */
  folded: 0.01,
  /** Two depths of a stance closer than this are one, m. */
  same: 0.01,
} as const;

/** The leg's spring and damper, N/m and N s/m, and the mass on it, kg. */
export interface PathLeg {
  stiffness: number;
  damping: number;
  mass: number;
}

/** What the path reads of the body on a step, all as the step before left it. */
export interface PathBody {
  /** The height of its middle, m, and its speed, m/s. */
  height: number;
  speed: number;
  /** The legs' fold, 0 or less, m, and its rate, m/s. */
  fold: number;
  foldRate: number;
  /** The leg's load over the mass, and how much of it the feet can do without, m/s^2. */
  load: number;
  spare: number;
  /** The body's lean, rad: balanced, it is carried by the weight over its cosine. */
  lean: number;
}

export class RisePath {
  /** The path carries the body. */
  live = false;
  /** The path has carried the body in this stand: the pose is this one's until the next stand, and no other path begins. */
  begun = false;
  /** The legs folded before a path had begun: this stand is the game's own to its end. */
  passed = false;
  /** The body's height and speed as the path has them after this step, a dip left out, and the acceleration that takes it there, m/s^2. */
  private y = 0;
  private v = 0;
  a = 0;
  /** The pose's height, m, and its rate, m/s. Until a path begins, whoever sets the pose writes them here. */
  height = 0;
  rate = 0;
  /** The path is over and the pose has less to go than anyone sees or feels: from now on it is the phase's own. */
  arrived = false;
  /** The pose couldn't make up the difference on this step: the legs wait. */
  waits = false;
  /** What of the legs' fold is a dip asked for on top of the stance held, m (0 or less), and its rate, m/s. */
  dip = 0;
  dipRate = 0;
  /** How far that dip has brought the body down through the leg's spring, m (0 or less), and how fast it goes, m/s. */
  private sunk = 0;
  private sinks = 0;
  /** The stance held as the rise's time ran out, m below the riding stance; NaN before. */
  private heldThen = Number.NaN;

  reset(): void {
    this.end();
    this.begun = false;
    this.passed = false;
    this.arrived = false;
    this.height = 0;
    this.rate = 0;
    this.heldThen = Number.NaN;
  }

  begin(): void {
    this.live = true;
    this.begun = true;
  }

  /** The path is over: from the next step on the legs' own law has the fold, and the pose only its last way. */
  end(): void {
    this.live = false;
    this.waits = false;
    this.dip = 0;
    this.dipRate = 0;
    this.sunk = 0;
    this.sinks = 0;
  }

  /** The rise's own time is over and the stance held is `depth`, m: the first change of it from now on ends the path, and nothing else does while the surfer stands. */
  late(depth: number): void {
    if (Number.isNaN(this.heldThen)) this.heldThen = depth;
    else if (Math.abs(depth - this.heldThen) > RISE_PATH.same) this.end();
  }

  /** One step of `h`, s: where the pose goes, for a body that goes to the stance held, `depth` m below the riding stance's `rise`. */
  pose(h: number, rise: number, depth: number, body: PathBody, leg: PathLeg): void {
    const most = Math.max(0, RISE_PATH.last * (rise - this.height));
    if (!this.live) {
      this.rate = most;
      this.height += this.rate * h;
      this.arrived = rise - this.height < 1e-5;
      return;
    }
    const y = body.height - this.sunk;
    const v = body.speed - this.sinks;
    this.a = this.acceleration(y, v, rise, depth, body, leg);
    this.v = v + this.a * h;
    this.y = y + this.v * h;
    // The fold as the legs' own law will leave it on this step, but for that law's change of its rate.
    const own = Math.min(0, body.fold - this.dip + (body.foldRate - this.dipRate) * h);
    const { stiffness: k, damping: c, mass: m } = leg;
    const needed = (c * this.v + k * (this.y - this.height - own) + m * this.a) / (c + 2 * h * k);
    this.rate = Math.max(0, Math.min(most, needed));
    this.waits = this.rate !== needed;
    this.height += this.rate * h;
  }

  /** Where the body goes from here, m/s^2: critically damped to the stance's height, with a push inside the band. */
  private acceleration(y: number, v: number, rise: number, depth: number, { load, spare, lean }: PathBody, leg: PathLeg): number {
    const g = WATER.gravity;
    const weight = g / Math.max(0.5, Math.cos(lean));
    const pace = rise - this.height < RISE_PATH.near ? RISE_PATH.up : RISE_PATH.rising;
    const wanted = pace * pace * (rise - depth - y) - 2 * pace * v;
    // The push is the leg's load and this acceleration together. Whatever the load is, the body goes neither over the riding stance nor through the stance held.
    const stop = (room: number): number => Math.min(RISE_PATH.hardest * g, (v * v) / (2 * Math.max(RISE_PATH.near, room)));
    let down = Math.max(RISE_PATH.always * load, load - RISE_PATH.least * weight);
    let up = Math.max(RISE_PATH.always * load, RISE_PATH.most * weight - load);
    // Once the rise's own time is over the body may go over the height held by what the leg's spring gives with the weight off it. Further up it is braked hard: the board is sinking away from under it.
    const gives = (leg.mass * g) / leg.stiffness;
    const tooHigh = !Number.isNaN(this.heldThen) && y - rise + depth > gives;
    if (v > 0) down = Math.max(down, tooHigh ? RISE_PATH.hardest * g : stop(rise - y));
    else {
      // Going down, it speeds up by no more than the feet can spare, as the legs' own law does.
      down = Math.min(down, Math.max(0, spare));
      up = Math.max(up, stop(y - rise + depth));
    }
    return Math.max(-down, Math.min(up, wanted));
  }

  /** What a dip asked for on top does to the body through the leg's spring on this step, as in any ride. */
  sink(h: number, leg: PathLeg): void {
    const { stiffness: k, damping: c, mass: m } = leg;
    const a = -(k * (this.sunk + h * this.sinks - this.dip) + c * this.sinks) / (m + h * c + h * h * k);
    this.sinks += a * h;
    this.sunk += this.sinks * h;
  }

  /** The fold that goes with this step's pose, m: with it the push is the path's, and the dip's on top. Where the legs don't wait it is the one that `pose` read ahead. */
  fold(h: number, leg: PathLeg): number {
    return Math.min(0, this.y - this.height - h * this.rate + (leg.damping * (this.v - this.rate) + leg.mass * this.a) / leg.stiffness);
  }

  /** How fast the waiting legs fold, m/s: the way of the body and the pose alone, without what the spring gives for a change of the push. */
  get foldRate(): number {
    return this.v - this.rate + this.dipRate;
  }
}
