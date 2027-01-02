import { Follower } from './causeFilter';
import { armToward, type BoardNow } from './lipTurn';
import type { ArmPose, BodyPose } from './bodyMoves';

const DEG = Math.PI / 180;
const smooth = (x: number) => { const s = Math.max(0, Math.min(1, x)); return s * s * (3 - 2 * s); };
const between = (x: number, [from, to]: readonly [number, number]) => smooth((x - from) / (to - from));
const mix = (a: number, b: number, share: number) => a + (b - a) * share;
const clip = (x: number) => Math.max(0, Math.min(1, x));

/**
 * **The long turn back, the body stretched** (`?turnStretch=long`, with `?bodyMoves=clips`; clips 61 and 62, three turns traced, and clip 63 read by eye: docs/research/new-rider/human-movement/STRETCH.md).
 * From along the wave, or pointing up it, round past the beach and back to the white water. It is a way through the clips' moments and not one shape held:
 * - **toward the heels**: the rear arm goes up and over the head while the front one reaches down and out to the water on the inside, the body laid out in one line (`reach`); then, with the nose about at the beach,
 *   the rear arm comes down across the front and the front one is thrown out long and level to where the board goes (`throw`); and on the way back both hands come low, the rear elbow out to the side (`home`);
 * - **toward the toes**: both arms long, the front one level ahead and the rear one straight down to the water (`reach`), then the front one up and out on the other side (`throw`), and down again ahead (`home`).
 *
 * The stick begins the arms, whole, before the board goes over (0.1 to 0.3 s in the clips); how far the board is over and how fast it comes round make the rest as big as the turn; where the nose points takes it from
 * the one to the other, and it goes home as the board comes flat. The one clock in it is how long the stick has been out: a tap of it is no turn.
 */
export const STRETCH = {
  /** A turn back: it began with the nose further from the beach than this, degrees, and it is over past the other side of it. Headings are counted in the turn's own way: -90 along the wave, 0 the beach, 90 back along it. */
  begins: -35, from: [-178, -165], over: [130, 160],
  /**
   * The stick, a share of the whole way: a gentle turn asks for nothing, `least` begins one. What it brings of the arms by itself, before the board goes over, once it has been out from the one to the other of `sure`, s; and for how long: a board that doesn't follow gets no more.
   * Not on a board still over the other way (`against`, degrees), but one on its way back (`comes`, degrees a second).
   */
  asks: { stick: [0.55, 0.95], least: 0.2, sure: [0.04, 0.24], waits: 0.8, against: [4, 18], comes: [30, 90] },
  /**
   * The wave lifts the board in this turn too, and by that alone `LipTurn` took it for one at the top (the owner's turn of 1 January, its nose 9 up and then 17 down). It is one at the top with the nose up from the one to the
   * other, degrees, before the board has come round by `till` (clip 53's 40 and more, the game's own 13 to 25), or further up at any time in it (`later`).
   */
  steep: { nose: [10, 13], till: 25, later: [17, 23] },
  /** How far the board is over, degrees, for none of it and all; the same with the stick let go, when it goes home with the board; and how fast it comes round, degrees a second, for that to count. */
  leans: [6, 24], turns: [5, 20],
  /** So far over it is a long turn back whatever the stick asks for, and goes on though the board comes round no further, degrees. */
  deep: [32, 44],
  /** The trunk and the arms are as far over as the board: whole at this lean, degrees (the clips' boards are 46 to 55 over, today's 36 to 44), no more than `most` of it. */
  laid: { whole: 42, most: 1.15 },
  /** From the one half to the other, and home, as the nose comes from here to there, seen `ahead` s on. */
  throws: { heels: [-34, 8], toes: [-62, -4] }, homes: { heels: [0, 48], toes: [28, 62] }, ahead: 0.06,
  /** Toward the heels the front arm is long ahead of the body first, clear of the front knee, and goes down and out to the water on the inside as the board begins to come round: from here to there, degrees. */
  sweeps: [-76, -62],
  /** How fast each part follows, rad/s, in and out of it. The arms go first, the head with them, the trunk last. */
  rate: { rear: 20, front: 18, head: 15, chest: 16, trunk: 12 }, leaves: 7, swings: 20, rolls: 25,
} as const;

type Side = 'heels' | 'toes';
type Shape = { /** The arms before the front one goes to the water. */ first?: { front: ArmPose; rear: ArmPose }; trunk: { nose: number; toes: number }; chest: number; hips: number; look: number; down: number; front: ArmPose; rear: ArmPose };
/** A long arm is asked for past its length, and the rig, which eases every arm over the last of it (`BACK.arms.soft`), does so over this share less. */
const LONG = 1.06;
export const LONG_ARMS = 0.75;
const soft = { drop: -6, side: -4, turn: 0, curl: 0.45, open: 0.4 };
const low = { drop: 6, side: -5, turn: 0, curl: 0.55, open: 0.35 };
const spread = { drop: 2, side: -3, turn: 0, curl: 0.25, open: 0.7 };

/** The fitted moments (STRETCH.md has each picture's numbers). Trunk, chest and head degrees as in `BodyPose`; the trunk for a board `STRETCH.laid.whole` over. */
const SHAPES: Record<Side, { reach: Shape; throw: Shape; /** The arms alone. */ home: Pick<Shape, 'front' | 'rear'> }> = {
  heels: {
    // Clip 61, 19.65-19.95 and 17.35-17.65.
    reach: {
      trunk: { nose: 16, toes: -27 }, chest: 39, hips: 51, look: 12, down: 8,
      first: {
        front: { nose: 58, toes: -34, reach: LONG, elbow: { nose: -0.5, up: 0.2, toes: -0.85 }, hand: spread },
        rear: { nose: 104, toes: 98, reach: 0.95, elbow: { nose: -0.7, up: 0.55, toes: 0.4 }, hand: soft },
      },
      front: { nose: -8, toes: -44, reach: LONG, elbow: { nose: -0.5, up: 0, toes: -0.85 }, hand: spread },
      rear: { nose: 101, toes: 78, reach: 0.93, elbow: { nose: -0.7, up: 0.55, toes: 0.4 }, hand: soft },
    },
    // 20.15-20.25 and 17.85-18.05. The rear arm further out than the fit has it, here and on the way home: toward the camera the trace tells least, and in the pictures the hand hangs clear of the trunk, outside it.
    throw: {
      trunk: { nose: 17, toes: -21 }, chest: 18, hips: 42, look: 6, down: 24,
      front: { nose: 12, toes: -86, reach: LONG, elbow: { nose: -0.6, up: 0.75, toes: -0.2 }, hand: { ...soft, open: 0.5 } },
      rear: { nose: 42, toes: 46, reach: 0.88, elbow: { nose: -0.75, up: 0.3, toes: 0.6 }, hand: low },
    },
    // 20.35-20.45 and 18.05-18.15.
    home: {
      front: { nose: 42, toes: -62, reach: 0.96, elbow: { nose: -0.2, up: 0.7, toes: -0.7 }, hand: soft },
      rear: { nose: -8, toes: 61, reach: 0.94, elbow: { nose: -0.85, up: 0.5, toes: 0.1 }, hand: low },
    },
  },
  toes: {
    // Clip 62, 3.50-3.70.
    reach: {
      trunk: { nose: 16, toes: 32 }, chest: 30, hips: 33, look: 50, down: 7,
      front: { nose: 82, toes: -24, reach: 0.95, elbow: { nose: -0.3, up: -0.4, toes: -0.85 }, hand: soft },
      rear: { nose: 15, toes: 12, reach: LONG, elbow: { nose: -0.95, up: -0.2, toes: 0.25 }, hand: spread },
    },
    // 3.86-4.10.
    throw: {
      trunk: { nose: 31, toes: 32 }, chest: -6, hips: 19, look: -24, down: 2,
      front: { nose: 8, toes: -116, reach: LONG, elbow: { nose: -0.85, up: 0.45, toes: 0.25 }, hand: { ...soft, open: 0.5 } },
      rear: { nose: 13, toes: 18, reach: LONG, elbow: { nose: -0.65, up: 0.1, toes: 0.75 }, hand: spread },
    },
    // 4.18-4.34, the front hand a little lower: under the face.
    home: {
      front: { nose: 60, toes: -44, reach: 0.95, elbow: { nose: -0.5, up: 0.3, toes: -0.8 }, hand: soft },
      rear: { nose: 22, toes: 12, reach: 0.97, elbow: { nose: -0.75, up: -0.15, toes: 0.6 }, hand: low },
    },
  },
};

/**
 * How much further from the feet the hips are drawn in it, a share of the legs' length: with the longer leg (`legs`, the same share from hip to ankle) nearly long already they push out till it is as in the clips (the front knee 170,
 * the rear one 112 to 130, where the owner's turn has 135 and 106), by `most` at the longest; a stance that is held low stays low.
 */
export const legsOut = (legs: number): number => between(legs, LEGS.tall) * Math.min(LEGS.most, Math.max(0, LEGS.whole - legs));
const LEGS = { tall: [0.72, 0.88], whole: 0.975, most: 0.07 } as const;

/** Where an arm goes on a long way round: the front one ahead of the body, the rear one out over the toe side. */
const PAST = { front: [0.8, -0.6, 0], rear: [0.5, 0, 0.87] } as const;
const PARTS = ['rear', 'front', 'head', 'chest', 'trunk'] as const;
type Part = (typeof PARTS)[number];

/** One way round, its headings counted in its own way. */
class Way {
  /** How much of each part has it, 0 to 1. */
  readonly share: Record<Part, number> = { rear: 0, front: 0, head: 0, chest: 0, trunk: 0 };
  private readonly parts = Object.fromEntries(PARTS.map((part) => [part, new Follower(STRETCH.rate[part])])) as Record<Part, Follower>;
  private readonly thrown = new Follower(STRETCH.swings);
  private readonly homed = new Follower(STRETCH.swings);
  private readonly swept = new Follower(STRETCH.swings);
  private readonly lean = new Follower(STRETCH.rolls);
  private readonly heading = new Follower(STRETCH.rolls);
  private last = 0;
  private round = 0;
  /** A turn back is under way; since when the stick has asked for it; the furthest it has come. */
  private on = false;
  private asked = Number.NaN;
  private most = 0;
  private back = 0;
  private down = 0;
  /** The highest the nose stood as it began, and the heading it began at. */
  private stood = 0;
  private began = 0;
  /** The highest the nose has stood in all of it. */
  private steepest = 0;
  /** Its turn went over to another movement before its end. */
  given = false;
  /** The most the stick has asked for in it. */
  private stuck = 0;

  constructor(private readonly side: Side) {}

  reset(clock: number): void {
    for (const part of PARTS) this.share[part] = this.parts[part].seed(0, clock);
    this.thrown.seed(0, clock);
    this.homed.seed(0, clock);
    this.swept.seed(0, clock);
    this.lean.reset();
    this.heading.reset();
    this.on = this.given = false;
    this.asked = Number.NaN;
    this.most = this.back = this.down = this.stuck = 0;
  }

  /** `stick` toward this side; `leaves` how much another movement leaves of the body; `top` how far `LipTurn` takes it for its own. */
  update(now: number, board: BoardNow, stick: number, free: number, top: number): void {
    const way = this.side === 'heels' ? 1 : -1;
    const seen = (way * board.heading) / DEG;
    // Without a seam, for its speed.
    this.round += ((((seen - this.last + 180) % 360) + 360) % 360) - 180;
    this.last = seen;
    this.heading.follow(this.round, now);
    const turning = this.heading.rate;
    const at = ((((seen + 190) % 360) + 360) % 360) - 190;
    const over = this.lean.follow(way * board.lean, now);
    const asks = between(stick, STRETCH.asks.stick);
    const faces = between(at, STRETCH.from) * (1 - between(at, STRETCH.over));
    // A turn at the top that is under way already keeps the steepest it has stood.
    if (!this.on) [this.stood, this.began] = [top > 0.5 ? Math.max(this.stood, board.nose) : board.nose, this.round];
    else if (this.round - this.began < STRETCH.steep.till) this.stood = Math.max(this.stood, board.nose);
    this.steepest = this.on ? Math.max(this.steepest, board.nose) : board.nose;
    const leaves = free * (1 - top * Math.max(between(this.stood, STRETCH.steep.nose), between(this.steepest, STRETCH.steep.later)));
    if (this.on) this.given = leaves < 0.5;
    if (!this.on && at < STRETCH.begins && faces > 0 && leaves > 0.5 && stick > STRETCH.asks.least) {
      this.on = true;
      this.asked = Number.NaN;
      this.stuck = 0;
    } else if (this.on && (leaves < 0.5 || (stick <= STRETCH.asks.least && over < STRETCH.leans[0]))) this.on = false;
    if (asks === 0) this.asked = Number.NaN;
    else if (Number.isNaN(this.asked)) this.asked = now;
    if (this.on) this.stuck = Math.max(this.stuck, asks);
    const early = this.on && now - this.asked < STRETCH.asks.waits ? asks * between(now - this.asked, STRETCH.asks.sure) * Math.max(1 - between(-over, STRETCH.asks.against), between(this.lean.rate, STRETCH.asks.comes)) : 0;
    const big = this.on ? between(over, STRETCH.leans) * Math.max(this.stuck, between(over, STRETCH.deep)) * Math.max(asks, between(turning, STRETCH.turns), between(over, STRETCH.deep)) : 0;
    const goal = Math.max(early, big) * faces * leaves;
    for (const part of PARTS) {
      const follower = this.parts[part];
      follower.omega = goal >= follower.value ? STRETCH.rate[part] : STRETCH.leaves;
      // The last of its going out is nothing.
      this.share[part] = clip((follower.follow(part === 'trunk' || part === 'chest' ? big * faces * leaves : goal, now) - 0.004) / 0.996);
    }
    const thrown = between(at + STRETCH.ahead * turning, STRETCH.throws[this.side]);
    // Once thrown it doesn't come back in the same turn.
    this.most = this.on || this.share.rear > 0.02 ? Math.max(this.most, thrown) : thrown;
    this.thrown.follow(this.most, now);
    const sweep = between(at + STRETCH.ahead * turning, STRETCH.sweeps);
    this.down = this.on || this.share.rear > 0.02 ? Math.max(this.down, sweep) : sweep;
    this.swept.follow(this.down, now);
    const home = between(at, STRETCH.homes[this.side]);
    this.back = this.on || this.share.rear > 0.02 ? Math.max(this.back, home) : home;
    this.homed.follow(this.back, now);
  }

  /** A turn back is under way. */
  get under(): boolean {
    return this.on;
  }

  get any(): number {
    return Math.max(...PARTS.map((part) => this.share[part]));
  }

  /** How far this arm has its own way, off the water the ride's hand may be at: the outside one all through, the inside one as it is thrown out. */
  lets(arm: 'front' | 'rear'): number {
    const inside = this.side === 'heels' ? 'front' : 'rear';
    return this.share[arm] * (arm !== inside ? 1 : this.side === 'heels' ? clip(this.thrown.value) : 0);
  }

  apply(pose: BodyPose): void {
    if (this.any < 1e-6) return;
    const { reach, throw: out, home } = SHAPES[this.side];
    const { share } = this;
    const t = clip(this.thrown.value);
    const laid = Math.max(0, Math.min(STRETCH.laid.most, this.lean.value / STRETCH.laid.whole));
    const { trunk } = pose;
    trunk.nose = mix(trunk.nose, mix(reach.trunk.nose, out.trunk.nose, t), share.trunk);
    trunk.toes = mix(trunk.toes, mix(reach.trunk.toes, out.trunk.toes, t) * laid, share.trunk);
    trunk.lean = mix(trunk.lean, 0, share.trunk);
    trunk.alone = Math.max(trunk.alone ?? 0, share.trunk);
    pose.fold = (pose.fold ?? 0) * (1 - share.trunk);
    pose.sink = (pose.sink ?? 0) * (1 - share.trunk);
    pose.chest = mix(pose.chest, mix(reach.chest, out.chest, t), share.chest);
    pose.hips = mix(pose.hips, mix(reach.hips, out.hips, t), share.chest);
    const other = (pose.look?.share ?? 0) * (1 - share.head);
    const yaw = mix(reach.look, out.look, t);
    pose.look = { ...pose.look, yaw: other > 0 ? mix(pose.look!.yaw, yaw, share.head / (share.head + other)) : yaw, share: share.head + other, down: mix(reach.down, out.down, t) };
    for (const part of ['front', 'rear'] as const) {
      const to: ArmPose = structuredClone((reach.first ?? reach)[part]);
      if (reach.first) armToward(to, reach[part], clip(this.swept.value));
      armToward(to, out[part], t, 0, PAST[part]);
      armToward(to, home[part], clip(this.homed.value), 0, PAST[part]);
      armToward(pose[part], to, share[part], 0, PAST[part]);
    }
  }
}

export class StretchTurn {
  private readonly heels = new Way('heels');
  private readonly toes = new Way('toes');
  /** How far it has had the turn under way, kept till that is over. */
  private readonly quiet = new Follower(STRETCH.rate.front);
  private had = 0;

  reset(clock: number): void {
    this.heels.reset(clock);
    this.toes.reset(clock);
    this.quiet.seed(0, clock);
    this.had = 0;
  }

  /** `board` as for Regular; `stick` the turn held, + toward the toes, 1 the whole way; `leaves` what the Snap and the turns on a standing board leave of the body; `top` how far `LipTurn` takes the turn for one at the top. */
  update(now: number, board: BoardNow, stick: number, leaves: number, top = 0): void {
    this.heels.update(now, board, -stick, leaves, top);
    this.toes.update(now, board, stick, leaves, top);
    const { share } = this;
    // Another turn of the stick, and `LipTurn` has its own again.
    const given = this.heels.given || this.toes.given;
    this.had = given ? share : this.heels.under || this.toes.under || share > 0 || (top > 0 && Math.abs(stick) <= STRETCH.asks.least) ? Math.max(this.had, share) : 0;
    this.quiet.follow(this.had, now);
  }

  /** How far `LipTurn` has nothing of the body: all through a long turn back, and after it till the stick goes out again. */
  get quiets(): number {
    return this.quiet.value < 1e-3 ? 0 : clip(this.quiet.value);
  }

  /** How much of the trunk and the hips has it, 0 to 1. */
  get body(): number {
    return Math.max(this.heels.share.trunk, this.toes.share.trunk);
  }

  /** How much of the body has it, 0 to 1. */
  get share(): number {
    return Math.max(this.heels.any, this.toes.any);
  }

  /** How much of this arm has it, 0 to 1. */
  arm(which: 'front' | 'rear'): number {
    return Math.max(this.heels.share[which], this.toes.share[which]);
  }

  /** How far a hand is led by it and not by the ride's hand at the water, 0 to 1. */
  lets(arm: 'front' | 'rear'): number {
    return Math.max(this.heels.lets(arm), this.toes.lets(arm));
  }

  /** `pose` moved toward the shape there. In place. */
  apply(pose: BodyPose): void {
    this.heels.apply(pose);
    this.toes.apply(pose);
  }
}
