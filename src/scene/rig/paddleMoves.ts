import type { PaddleStroke } from '../../physics/AttachedRider';
import { Follower } from './causeFilter';
import type { HandPose } from './surferHand';

/**
 * **How a paddler's body moves with the stroke** (`?bodyMoves=clips`): before, the trunk lay on the board as one plank, the
 * shoulders square to the deck, and the arms alone went round. Here each part has its own place in the stroke: the shoulders roll and
 * reach with the arms, the chest lifts with each pull, the hips answer, the hand leaves the water elbow first and goes in fingers first.
 * The cause is the ride's own stroke (`PaddleStroke`): nothing runs on a clock of its own, and with the arms at rest nothing moves.
 *
 * A stroke is told by its moment, 0 to 1: 0 the hand takes hold of the water, `LET_GO` it lets go, 1 it takes hold again. The ride's
 * arms pull for another share of their cycle (`strokeMoment`).
 */
export const LET_GO = 0.5;

/** A curve's slope where two stretches meet (Fritsch & Butland's mean): never so steep that it runs past a value, none where it turns round. */
function slopeBetween(s0: number, before: number, s1: number, after: number): number {
  if (s0 * s1 <= 0) return 0;
  const a = 2 * after + before;
  const b = after + 2 * before;
  return (a + b) / (a / s0 + b / s1);
}

/** A curve that runs round: values at moments of the stroke, joined without a corner and never past them. */
export class Loop {
  private readonly slopes: number[];

  constructor(private readonly keys: readonly (readonly [at: number, value: number])[]) {
    const n = keys.length;
    this.slopes = keys.map(([at, value], i) => {
      const [a, va] = keys[(i + n - 1) % n];
      const [b, vb] = keys[(i + 1) % n];
      const before = at - a + (i === 0 ? 1 : 0);
      const after = b - at + (i === n - 1 ? 1 : 0);
      const s0 = (value - va) / before;
      const s1 = (vb - value) / after;
      return slopeBetween(s0, before, s1, after);
    });
  }

  at(moment: number): number {
    const { keys, slopes } = this;
    const m = moment - Math.floor(moment);
    let i = keys.length - 1;
    while (i > 0 && keys[i][0] > m) i -= 1;
    if (keys[i][0] > m) i = keys.length - 1;
    const j = (i + 1) % keys.length;
    const span = j > i ? keys[j][0] - keys[i][0] : keys[j][0] + 1 - keys[i][0];
    const t = ((m - keys[i][0] + 1) % 1) / span;
    const [, a] = keys[i];
    const [, b] = keys[j];
    return a + (b - a) * t * t * (3 - 2 * t) + span * t * (1 - t) * ((1 - t) * slopes[i] - t * slopes[j]);
  }
}

/** The stroke's moment for an arm `phase` of its cycle on that pulls for `pull` of it: the same way round, without a corner. */
export function strokeMoment(phase: number, pull: number): number {
  const p = Math.max(0.05, Math.min(0.95, pull));
  const m = phase - Math.floor(phase);
  const s0 = LET_GO / p;
  const s1 = (1 - LET_GO) / (1 - p);
  const slope = slopeBetween(s1, 1 - p, s0, p);
  const pulling = m < p;
  const span = pulling ? p : 1 - p;
  const t = (pulling ? m : m - p) / span;
  const from = pulling ? 0 : LET_GO;
  const to = pulling ? LET_GO : 1;
  return from + (to - from) * t * t * (3 - 2 * t) + span * slope * t * (1 - t) * (1 - 2 * t);
}

/** One arm at a moment of its stroke. */
export interface PaddleArm {
  /** How far the hand is its own (forward over the water), 0 where the ride has it (in the water, at the rail) to 1. */
  free: number;
  /** Its own place from the shoulder, m: toward the nose, up from the deck, out to its side. */
  along: number;
  up: number;
  out: number;
  /** Which way the elbow points from the arm's line: out to its side, up, toward the nose. */
  elbow: { out: number; up: number; nose: number };
  /** Which way the back of the hand looks: out to its side, up, toward the nose; and the wrist and the fingers. */
  back: { out: number; up: number; nose: number };
  readonly hand: HandPose;
}

export interface PaddleBody {
  /** How far the stroke's movement is in, 0 to 1: it comes with the first stroke and goes with the last. */
  share: number;
  /** The shoulders: rolled, degrees (+ left side down), and the left one ahead of the right, degrees about the back. */
  roll: number;
  reach: number;
  /** The chest lifted with the pull, and held up all the time, over how it lies, degrees; the hips' roll, degrees (+ left side down). */
  lift: number;
  prop: number;
  hips: number;
  /** Each collarbone toward the head, degrees. */
  shrug: Record<'left' | 'right', number>;
  arms: Record<'left' | 'right', PaddleArm>;
}

/**
 * What each part does over a stroke, in twelfths of it (the clip reads of 2026-12-23: a paddler from the side at the water's level, and
 * two boards with a camera on the nose; order and shape read, most degrees between est.). Two ways to bring the arm forward were
 * seen; this is the wide, low one of the nose cameras. Of the whole body's movement each arm gives half, the other arm's the other way round.
 */
const K = 1 / 12;
/** The side of the hand that goes in dips at once and stays down through the pull; the side that comes forward is the higher one. */
const ROLL = new Loop([[0, 0.5], [K, 1], [2 * K, 1], [3 * K, 0.8], [4 * K, 0.4], [5 * K, 0], [6 * K, -0.5], [7 * K, -1], [8 * K, -1], [9 * K, -0.8], [10 * K, -0.4], [11 * K, 0]]);
/** The shoulder reaches with the hand that goes in, and is drawn back by the pull. */
const REACH = new Loop([[0, 1], [6 * K, -1]]);
/** Each pull lifts the chest: the trunk 17 over the deck as a hand goes in, 26 half way through the pull. */
const LIFT = new Loop([[0, 0], [K, 0.33], [2 * K, 0.78], [3 * K, 1], [4 * K, 0.78], [5 * K, 0.33], [6 * K, 0]]);
export const PADDLE = {
  /** The shoulders' roll each way against the board, their reach, the hips' roll; the chest held up, and its lift in a pull; a collarbone toward the head; degrees. */
  roll: 11, reach: 7, hips: 2.5, prop: 5, lift: 8, shrug: 14,
  /** The last strokes before a wave: a cycle under `from`, s, all the way by `full`. The chest and the chin come down to the deck: held so far up, lifted so far; the arm goes higher over the low shoulder, m. */
  quick: { from: 1.15, full: 0.85, prop: -6, lift: 5, over: 0.05 },
  /** The movement comes and goes at this rate, 1/s; the drawn arms are brought to the ride's over this, s. */
  rate: 9, after: 0.1,
};
/**
 * A free arm, from the shoulder (m): out by the hip, the elbow first, then wide and low over the water, nearly straight as it comes
 * ahead (elbow 110, 95, 120, 145, 165), and in ahead of the head. In the water the hand is the ride's.
 */
const FREE = new Loop([[0, 0.6], [K, 0], [6 * K, 0], [7 * K, 1], [11 * K, 1]]);
const ALONG = new Loop([[0, 0.5], [K, 0.5], [6 * K, -0.42], [7 * K, -0.33], [8 * K, -0.2], [9 * K, -0.03], [10 * K, 0.21], [11 * K, 0.42]]);
const UP = new Loop([[0, -0.17], [K, -0.26], [6 * K, -0.3], [7 * K, -0.15], [8 * K, -0.07], [9 * K, -0.05], [10 * K, -0.08], [11 * K, -0.13]]);
const OUT = new Loop([[0, 0.12], [K, 0.1], [6 * K, 0.14], [7 * K, 0.22], [8 * K, 0.32], [9 * K, 0.45], [10 * K, 0.45], [11 * K, 0.3]]);
/** The elbow: high and out in the pull, up and back at its end, and over the water ahead of a hand that trails. */
const ELBOW = {
  out: new Loop([[0, 0.7], [3 * K, 0.95], [5 * K, 0.8], [6 * K, 0.5], [8 * K, 0.3], [10 * K, 0.15], [11 * K, 0.45]]),
  up: new Loop([[0, 0.7], [3 * K, 0.35], [5 * K, 0.35], [6 * K, 0.8], [8 * K, 0.9], [10 * K, 0.95], [11 * K, 0.8]]),
  nose: new Loop([[0, 0.1], [3 * K, 0.2], [5 * K, -0.4], [6 * K, -0.2], [8 * K, 0.35], [10 * K, 0.2], [11 * K, 0]]),
};
/** The palm: down as the hand goes in, back in the pull, in toward the hip at its end, down again over the water. */
const BACK = {
  out: new Loop([[0, 0.1], [3 * K, 0], [6 * K, 0.7], [8 * K, 0.35], [10 * K, 0.1]]),
  up: new Loop([[0, 0.9], [3 * K, 0.1], [6 * K, 0.35], [8 * K, 0.9], [10 * K, 1]]),
  nose: new Loop([[0, 0.4], [3 * K, 1], [6 * K, 0.5], [8 * K, 0.2], [10 * K, 0.2]]),
};
/** The wrist, degrees toward the palm (− cocked back): flat as it goes in, held in the pull, cocked back at its end, loose over the water; the fingers soft and together. */
const DROP = new Loop([[0, 4], [2 * K, 12], [4 * K, -12], [5.5 * K, -30], [7 * K, 12], [8 * K, 28], [10 * K, 16], [11 * K, 2]]);
const CURL = new Loop([[0, 0.4], [3 * K, 0.4], [6 * K, 0.6], [8 * K, 1.1], [11 * K, 0.5]]);
const OPEN = new Loop([[0, 0], [3 * K, 0], [8 * K, 0.12], [11 * K, 0]]);

const wrap = (x: number) => x - Math.round(x);

/** The paddler's body, from where the ride's arms are in their stroke. */
export class PaddleMoves {
  readonly body: PaddleBody = {
    share: 0, roll: 0, reach: 0, lift: 0, prop: 0, hips: 0, shrug: { left: 0, right: 0 },
    arms: { left: freshArm(), right: freshArm() },
  };
  private clock = Number.NaN;
  /** Each arm's place in its cycle as drawn, and how far its stroke is in. */
  private readonly phase = { left: 0, right: 0 };
  private readonly hurry = new Follower(PADDLE.rate / 2);
  private readonly shares = { left: new Follower(PADDLE.rate), right: new Follower(PADDLE.rate) };

  reset(): void {
    this.clock = Number.NaN;
    this.body.share = 0;
  }

  /** `left`: how far the arms are left to the stroke, 0 to 1 (less with the hands on the rails in white water). */
  update(stroke: Readonly<PaddleStroke>, clock: number, left = 1): PaddleBody {
    const { body, phase } = this;
    const dt = clock - this.clock;
    const fresh = !(dt >= 0 && dt < 0.25);
    this.clock = clock;
    body.roll = body.reach = body.lift = body.hips = 0;
    body.share = 0;
    const { from, full } = PADDLE.quick;
    const hurry = stroke.strokes ? Math.max(0, Math.min(1, (from - stroke.cycle) / (from - full))) : this.hurry.value;
    const quick = fresh ? this.hurry.seed(hurry, clock) : this.hurry.follow(hurry, clock);
    for (const side of ['left', 'right'] as const) {
      const way = side === 'left' ? 1 : -1;
      const strokes = stroke.strokes && stroke[`${side}Effort`] > 0;
      // Between two steps of the ride the arm goes on at its own pace; what it is off by is made good softly.
      if (fresh || !strokes) phase[side] = stroke[side];
      else {
        phase[side] += dt / stroke.cycle;
        const off = wrap(stroke[side] - phase[side]);
        phase[side] += Math.abs(off) > 0.15 ? off : off * (1 - Math.exp(-dt / PADDLE.after));
      }
      const share = left * (fresh ? this.shares[side].seed(strokes ? 1 : 0, clock) : this.shares[side].follow(strokes ? 1 : 0, clock));
      const moment = strokeMoment(phase[side], stroke.pull);
      body.share = Math.max(body.share, share);
      // One arm's half of what both do together, half a stroke apart.
      body.roll += (way * share * PADDLE.roll * ROLL.at(moment)) / 2;
      body.reach += (way * share * PADDLE.reach * REACH.at(moment)) / 2;
      body.hips += (way * share * PADDLE.hips * ROLL.at(moment - 0.06)) / 2;
      body.lift += share * (PADDLE.lift + (PADDLE.quick.lift - PADDLE.lift) * quick) * LIFT.at(moment);
      body.shrug[side] = share * PADDLE.shrug * Math.max(0, REACH.at(moment));
      const arm = body.arms[side];
      arm.free = share * FREE.at(moment);
      arm.along = ALONG.at(moment);
      arm.up = UP.at(moment) + quick * PADDLE.quick.over;
      arm.out = OUT.at(moment);
      for (const key of ['out', 'up', 'nose'] as const) {
        arm.elbow[key] = ELBOW[key].at(moment);
        arm.back[key] = BACK[key].at(moment);
      }
      arm.hand.drop = DROP.at(moment);
      arm.hand.curl = CURL.at(moment);
      arm.hand.open = OPEN.at(moment);
    }
    body.prop = body.share * (PADDLE.prop + (PADDLE.quick.prop - PADDLE.prop) * quick);
    return body;
  }
}

function freshArm(): PaddleArm {
  return { free: 0, along: 0, up: 0, out: 0, elbow: { out: 1, up: 1, nose: 0 }, back: { out: 0, up: 1, nose: 0 }, hand: { drop: 0, side: 0, turn: 0, curl: 0.5, open: 0.1 } };
}
