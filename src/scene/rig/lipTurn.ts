import { Follower } from './causeFilter';
import type { ArmPose, BodyPose } from './bodyMoves';
import { RIG_SWITCHES } from './stanceBlend';

const DEG = Math.PI / 180;
const smooth = (x: number) => { const s = Math.max(0, Math.min(1, x)); return s * s * (3 - 2 * s); };
const mix = (a: number, b: number, share: number) => a + (b - a) * share;
/** `x`, eased to a stop at `most` over the last `band` before it and after. */
const under = (x: number, most: number, band = 12) => (x <= most - band ? x : x >= most + band ? most : x - (x - most + band) ** 2 / (4 * band));
const over = (x: number, least: number, band = 12) => -under(-x, -least, band);

/** What the board and the body on it do now, by the ride, the wave coming in along +z. */
export interface BoardNow {
  /** How fast it goes up, m/s. */
  climb: number;
  /** Where its nose points on the level, rad: 0 at the beach, growing toward its left. */
  heading: number;
  /** Where the nose itself points, seen from above, rad. On a board standing up and rolled over the two differ (`levelHeading`). */
  points: number;
  /** Its nose above the level, and how far it leans toward the heels, degrees. */
  nose: number;
  lean: number;
  /** How far the hips are out over the heel side from the middle of the feet, m; and how far from the feet, a share of the legs' length. */
  out: number;
  legs: number;
  /** The line from the middle of the feet to the hips, degrees from upright out over the toe side (`DropTurn`). */
  hang: number;
  /** The physics' shoulders ahead of its hips toward the heels, degrees (`?topBody=on`). */
  twist?: number;
}

/**
 * **Up out of the low turn and round at the top, toward the heels** (`?bodyMoves=clips`; clips 52 and 53, three turns traced in poses/POSES.md). The body stays where it was in the world and
 * the board comes round underneath it: so the whole shape is held here against the WAVE, not against the board, and what the board turns is what the shoulders and the head stay behind.
 *
 * There is no clock in it. How fast the board climbs brings it in, the stick begins the turn, how far the board has come round takes it on; and what the body does picks the shape:
 * - **flat** (the nose 11 to 17 up; clip 52, ride 4): the rear arm out behind, the front one from ahead round before the chest;
 * - **folded** (the hips over the board, the knees bent, the nose 40 up and more; clip 53): the rear arm up over the head behind, the front hand low, pointing along the wave where the turn goes;
 * - **laid out** (the hips out beyond the board, the legs long; clip 52, ride 1, and clip 53's second turn): the front arm up over the head, the rear hand low by the water.
 *
 * How high the arms go is the board's too: as fast as it comes round (`LIP.swing`), and down again with it; a board that hardly turns leaves them as in riding.
 */
export const LIP = {
  /** The board goes up the wave: none of it at `from` m/s, whole at `whole`; followed at `rate` rad/s. Est. (the game's climbs 0.3 to 2.8 m/s, 20 rides; the clips' about 2.) */
  climb: { from: 0.25, whole: 1.1, rate: 30 },
  /** With the stick back in the middle it is the way up out of a turn toward the toes for so long, s; and with R2 still held the body stays low: this share of it less, followed at `presses` rad/s. */
  after: 2.5, held: 0.35, presses: 10,
  /** The nose up, degrees: flat till `from`, folded from `whole`; hips out and long legs: laid out. Kept to the end of the turn: the nose is down again long before the arms are. */
  stands: { from: 17, whole: 40, rate: 25 },
  laid: { out: [0.41, 0.66], legs: [0.8, 0.95], rate: 30 },
  /** Laid out and leaning this far, degrees, the front arm begins to go up, and all the way (52's turns leaned 61 and 88; its arm level at 41, 129 up at 68, 159 at 88). */
  raised: { from: 45, whole: 85, rate: 40 },
  /** Toward the heels the board turns away from the wave from headings between these, degrees from the beach (the wave 180 behind it), over `band`; the other way round it turns up it, the low turn. */
  headings: { from: -230, to: -40, band: 20 },
  /** How far up a hand is taken on a long way round, a share of the arm (`armToward`). Est. */
  clear: 0.55,
  /**
   * The arms go up with the board, by how fast it comes round toward the heels, degrees a second: none of it at `from`, all from `whole`, or from `laid` with the body laid out; under that they
   * stay as in riding. (Clip 53's board comes round at up to 450; clip 52's at 57 to 228 laid out, the front arm going up all the while, and at 120 flat; most of the game's hardly at all.)
   * Its turning is followed at `rate` rad/s; each arm goes up with it at its own `up`, rad/s (the front one takes a third of a second in clip 52), and comes down as it ends, at `down`; so do the
   * arms of the way up as the climb ends.
   */
  swing: { from: 60, whole: 240, laid: 160, rate: 40, up: { front: 10, rear: 40 }, down: 8 },
  /**
   * The stick begins their way, before the board does (in clip 53 the rear arm is level as the board has come round by 2): over on a climb with the nose coming up from the one to the other, degrees, they go by `share`
   * of it (the hand is then about a third of its way up), at `up` rad/s, and wait for the board: the first of its turning lifts them then (`swing`, instead of `LIP.swing`'s). If it hasn't begun to come round within `waits` s, they come down again as after any turn.
   */
  asks: { nose: [24, 32], share: 0.5, waits: 0.3, up: 28, turns: 0.1, swing: [30, 170] },
  /**
   * On the way up the trunk is still folded over the toes, by `most` degrees from upright, and comes up as the board goes over onto its heel side, from `from` degrees to `whole`, followed at `rate`: in clip 53
   * 38 over it flat, 30 at 18, 15 at 24 and 4 at 28 degrees; in clip 52's two turns 25 and 33 about flat, 6 at 24 and 2 at 30.
   */
  fold: { most: 36, from: 4, whole: 34, rate: 30 },
  /** The stick's own middle, a share of what holds a turn: a thumb that trembles there asks for nothing; a turn begins `out` past it. Est. */
  stick: { dead: 0.2, out: 0.1 },
  /** A turn is one at the top or an ordinary one, by the most the board went up (`climb`) as it began: hardly ever half of each, an arm half way between the two hangs nowhere. Est. */
  chosen: { from: 0.3, whole: 0.75, rate: 14 },
  /** The board going up before it has come round by this, degrees, it is a turn at the top. Est. */
  begins: 25,
  /**
   * `?topBody=on`: with the Snap's button held too, a turn that began with the nose up from the one to the other, degrees, is this one and not the Snap's own shape: that one is clip 49's coming round flat, the board 15 to 45 over. The game's
   * go up 20 to 25 (turn-top7), an ordinary wave's Snaps 8 to 14. And folded from its heel edge `edge` degrees over, whatever the nose: clip 53's lean 24 with the nose highest and 70 level, the game's 34 and 83.
   */
  steep: [14, 20], edge: [12, 32], opens: 20,
  /**
   * There the board comes round by going over as much as by turning on the level, and the body goes by what the nose has come down from its highest, `falls` times the root of it, where that is more: clips 53 and 39 came round by 40 and 28 degrees as
   * it was 8 down, by 88 and 66 at 33. The shoulders are ahead of the hips by the physics' own turn (`BoardNow.twist`: 53 degrees at the highest nose, gone 0.3 s later; the clips' 25 to 33, gone at 0.24 to 0.39 s). And the head goes `head` degrees off
   * the nose, into the turn, and stays behind the board by that share of what it comes round; and looks down, from the one to the other by the share. Traced (clip 53).
   */
  falls: 15.4, head: { ahead: -22, behind: 0.42 }, down: { from: 4, share: 0.18, most: 27 },
} as const;

type Shape = { trunk: { nose: number; toes: number; lean: number }; chest: number; hips: number; head: number; down: number; front: ArmPose; rear: ArmPose };
/** Where a turn stands: the nose's `heading`, degrees from the beach (`LIP.headings`); how far it has come `round` since the stick went out; how far that has begun (`into`); which shape; how far the board is `over` on its heel side (`LIP.fold`). */
export interface LipState { heading: number; round: number; into: number; stands: number; laid: number; raised: number; over: number; /** `?topBody=on` (`LIP.steep`): how far it is such a turn, 0 to 1; how far the nose has come down from its highest, degrees; and the physics' `twist`. */ steep?: number; fallen?: number; twist?: number }

/** A direction in the world, `way` degrees as headings are and `up` from hanging, as an arm's swing off a nose at `heading`. */
export const swingAt = (heading: number, way: number, up: number) => ({ nose: up * Math.cos((heading - way) * DEG), toes: up * Math.sin((heading - way) * DEG) });
/** The elbow's side, `up` degrees over the level. */
export const elbowAt = (heading: number, way: number, up: number) => ({ nose: Math.cos(up * DEG) * Math.cos((heading - way) * DEG), up: Math.sin(up * DEG), toes: Math.cos(up * DEG) * Math.sin((heading - way) * DEG) });

/** An arm turned about the plumb line by so many degrees, from the nose toward the toes, its elbow with it. In place. */
function withChest(arm: ArmPose, degrees: number): void {
  const [c, k] = [Math.cos(degrees * DEG), Math.sin(degrees * DEG)];
  for (const of of [arm, arm.elbow]) [of.nose, of.toes] = [of.nose * c - of.toes * k, of.nose * k + of.toes * c];
}

/** The whole upper body there. Ways are the wave's: -90 along it the way the ride goes, 90 back along it, 180 into it, 0 the beach. Traced, but where it says est. */
export function lipPose({ heading, round, into, stands, laid, raised, over: side, steep = 0, fallen = 0, twist = 0 }: LipState): Shape {
  const come = Math.max(0, round) * into;
  const across = laid * raised;
  // How far a small turn, or a laid out one, has gone: 52's came round by 30 and by 80.
  const share = Math.min(1, come / mix(24, 62, across));
  const gone = smooth(share);
  // The shoulders into the wave as the turn begins, 15 off a board that points straight up it; and round again only by half of what the board turns, after it.
  const turned = under(under(over(heading - come + 195, 15), mix(62, 70, laid)) + 0.45 * come * smooth(come / 60), mix(90, 100, laid));
  const hips = mix(mix(60, 48, stands), 72, laid) + mix(30, 36, stands) * smooth((come - mix(60, 30, laid)) / mix(110, 50, laid));
  // The eyes along the wave, where the turn goes (laid out, up at the lip): fixed there while the board turns under them, as far as the neck goes; round a big turn they go on by half.
  const eyes = heading + mix(115, 150, laid);
  const chest = mix(turned, hips - twist, steep);
  const along = over(under(over(eyes > 0 ? eyes * mix(mix(0.75, 0.45, stands), 0.85, laid) : eyes, -20), mix(45, 100, laid)), chest - 60);
  const head = mix(along, over(under(LIP.head.ahead + LIP.head.behind * come, 45), chest - 60), steep);
  // How far the board has come round, or the nose down.
  const went = mix(come, Math.max(come, LIP.falls * Math.sqrt(Math.max(0, fallen)) * into), steep);
  // Folded, the trunk hangs back, then over the drop as the board goes down; the flat ones' nearly upright, a little back at the top.
  const drop = swingAt(heading, 73 - 60 * smooth(went / 45) - 52 * smooth((went - 45) / 120), 31 - 12 * smooth(went / 40) + 19 * smooth((went - 40) / 90));
  const front: ArmPose = {
    ...swingAt(heading, mix(-130, -168, gone), mix(70, 92, gone)), reach: mix(0.98, 0.95, gone), elbow: elbowAt(heading, -50, mix(20, -55, gone)),
    hand: { drop: -10, side: -5, turn: 0, curl: 0.7, open: 0.35 },
  };
  armToward(front, {
    ...swingAt(heading, -140 + 50 * smooth(come / 35), 84 - 33 * smooth(come / 35) + 24 * smooth((come - 70) / 65) - 30 * smooth((come - 148) / 32)),
    reach: mix(0.97, 0.87, smooth((come - 95) / 45)), elbow: elbowAt(heading, 25, -42), hand: { drop: -6, side: -5, turn: 0, curl: 0.8, open: 0.3 },
  }, stands);
  armToward(front, {
    ...swingAt(heading, mix(-122, -158, gone), mix(mix(68, 92, gone), 165, raised)), reach: 0.98, elbow: elbowAt(heading, mix(0, -50, gone), mix(15, -30, gone * (1 - raised))),
    hand: { drop: -10, side: -5, turn: 0, curl: 0.7, open: mix(0.35, 0.55, raised) },
  }, laid);
  const rear: ArmPose = {
    ...swingAt(heading, mix(88, 100, gone), mix(56, 50, gone)), reach: 0.97, elbow: elbowAt(heading, 20, 12), hand: { drop: 8, side: -5, turn: 0, curl: 0.8, open: 0.3 },
  };
  armToward(rear, {
    ...swingAt(heading, 130 + 50 * smooth(come / 35) + 28 * smooth((come - 150) / 30), 100 + 24 * smooth(come / 35) - 20 * smooth((come - 100) / 60) + 20 * smooth((come - 150) / 30)), reach: mix(0.84, 0.96, smooth((come - 45) / 50)),
    elbow: elbowAt(heading, 90, mix(-32, 12, smooth(come / 40))), hand: { drop: 2, side: -5, turn: 0, curl: 0.7, open: 0.45 },
  }, stands);
  armToward(rear, { ...swingAt(heading, mix(90, 128, gone), mix(62, mix(50, 28, raised), gone)), reach: 0.97, elbow: elbowAt(heading, 20, 5), hand: { drop: 8, side: -5, turn: 0, curl: 0.8, open: 0.3 } }, laid);
  // Turned by the ride's own twist and not by the clip's, the chest takes the rear arm round with it: left where the clip has it in the world, it stood far behind the shoulders (`TOP_BODY.behind`).
  if (steep > 0) withChest(rear, chest - turned);
  const folded = stands * (1 - laid);
  return {
    trunk: {
      nose: mix(mix(-6, 6, gone) - 10 * into * Math.sin(Math.PI * share), drop.nose, folded),
      toes: mix(LIP.fold.most * (1 - side), drop.toes, folded), lean: mix(mix(0.5, 0.6, into), 0, folded),
    },
    chest, hips, head, down: under(LIP.down.from + LIP.down.share * went, LIP.down.most, 4), front, rear,
  };
}

/** Degrees between two directions; and from `a` to `b` by `share` over the ball. */
const turned = (a: number[], b: number[]) => Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]))) / DEG;
const round = (a: number[], b: number[], share: number) => {
  const angle = Math.min(turned(a, b), 170) * DEG;
  const [p, q] = angle < 1e-4 ? [1 - share, share] : [Math.sin((1 - share) * angle) / Math.sin(angle), Math.sin(share * angle) / Math.sin(angle)];
  return a.map((x, i) => p * x + q * b[i]);
};

/**
 * `out` moved toward `to` by `share`, the hand the short way round over the shoulder's ball and not through what lies between two pairs of numbers.
 * `clear`: a long way round goes out in front and not down past the hip, where a bent knee is (from across the chest back to riding, 40 lower).
 * `by`: where the short way runs down past the leg, or half round (from straight up to hanging any way is as short, and which it is would flip with a hair's difference), it goes by this side of the body (toward the nose, up, toward the toes).
 */
export function armToward(out: ArmPose, to: ArmPose, share: number, clear = 0, by?: readonly number[]): void {
  if (share <= 0) return;
  const way = ({ nose, toes }: ArmPose) => { const a = Math.hypot(nose, toes); const s = a < 1e-6 ? 0 : Math.sin(a * DEG) / a; return [nose * s, -Math.cos(a * DEG), toes * s]; };
  const [a, b] = [way(out), way(to)];
  const angle = turned(a, b);
  let v = round(a, b, share);
  // How far down the middle of the short way is: 1 straight down.
  const low = -(a[1] + b[1]) / Math.max(1e-6, Math.hypot(a[0] + b[0], a[1] + b[1], a[2] + b[2]));
  const far = by === undefined ? 0 : Math.max(smooth((angle - 135) / 30), smooth((angle - 80) / 40) * smooth((low - 0.4) / 0.4));
  if (far > 0) {
    const [from, on] = [round(a, [...by!], share), round([...by!], b, share)];
    v = v.map((x, i) => mix(x, mix(from[i], on[i], share), far));
  }
  v[1] += clear * (1 - far) * smooth((angle - 60) / 50) * Math.sin(Math.PI * share);
  const level = Math.hypot(v[0], v[2]);
  const up = Math.atan2(level, -v[1]) / DEG;
  out.nose = level < 1e-9 ? 0 : (up * v[0]) / level;
  out.toes = level < 1e-9 ? 0 : (up * v[2]) / level;
  out.reach = mix(out.reach, to.reach, share);
  for (const k of ['nose', 'up', 'toes'] as const) out.elbow[k] = mix(out.elbow[k], to.elbow[k], share);
  for (const k of ['drop', 'side', 'turn', 'curl', 'open'] as const) out.hand[k] = mix(out.hand[k], to.hand[k], share);
  out.deep = (out.deep ?? 0) * (1 - share);
}

/** The parts, in the order they go: how fast each follows, rad/s; half way in about 1.7 of one over it. The head goes with the front arm. */
const RATE = { front: 15, body: 13, rear: 12 };
/** Let go, they come out of it slower: the clips' hands are half a second on their way back. */
const LEAVES = { front: 9, body: 11, rear: 8 };
/** The way an arm goes between up and hanging: the front one ahead of the body, at the hips' height, the rear one out over the toe side (clip 53 at 1.1-1.4 s: forward round the side, and down). */
const PAST = { front: [0.8, -0.6, 0], rear: [0, 0, 1] } as const;
type Part = keyof typeof RATE;
const PARTS = Object.keys(RATE) as Part[];
const followers = (rate: Record<Part, number>): Record<Part, Follower> => ({ front: new Follower(rate.front), body: new Follower(rate.body), rear: new Follower(rate.rear) });
const between = (x: number, [from, to]: readonly [number, number]) => smooth((x - from) / (to - from));

/** How fast a heading comes round, degrees a second, followed. */
class Turning {
  readonly follower = new Follower(LIP.swing.rate);
  private last = 0;
  private round = 0;
  follow(heading: number, now: number): number {
    this.round += ((((heading - this.last + 180) % 360) + 360) % 360) - 180;
    this.last = heading;
    this.follower.follow(this.round, now);
    return this.follower.rate;
  }
}

/** Up with what lifts it at `up` rad/s, and from the most of it down at its own pace. */
class Lift {
  value = 0;
  private readonly up: Follower;
  private readonly down = new Follower(LIP.swing.down);
  constructor(up: number) { this.up = new Follower(up); }
  reset(clock: number): void {
    this.value = this.up.seed(0, clock);
    this.down.seed(0, clock);
  }
  follow(input: number, now: number): void {
    const up = this.up.follow(input, now);
    this.down.follow(input, now);
    if (up > this.down.value) {
      this.down.value = up;
      this.down.rate = 0;
    }
    this.value = this.down.value;
  }
}

export class LipTurn {
  /** How far the board runs up the wave, 0 to 1; how far the turn under way is one at the top (kept through it); how far the board has come round in it, degrees. */
  up = 0;
  top = 0;
  round = 0;
  private heading = 0;
  /** The two headings all the way round, no seam in them, and how fast they come round. */
  private readonly turning = [new Turning(), new Turning()] as const;
  /** How much of each arm's lift the board's turning brings in (`LIP.swing`), and of the way up's arms its climb. */
  private readonly swing = { front: new Lift(LIP.swing.up.front), rear: new Lift(LIP.swing.up.rear) };
  /** How much of it the stick alone brings in (`LIP.asks`), and since when. */
  private readonly asks = new Lift(LIP.asks.up);
  private asked = Number.NaN;
  private readonly rises = new Lift(LIP.climb.rate);
  private readonly climbs = new Follower(LIP.climb.rate);
  /** Which shape (`LIP`): the most of each in the turn, followed. */
  private readonly most = { top: 0, steep: 0, stands: 0, laid: 0, raised: 0, over: 0 };
  private readonly chosen = new Follower(LIP.chosen.rate);
  private readonly stands = new Follower(LIP.stands.rate);
  private readonly laid = new Follower(LIP.laid.rate);
  private readonly raised = new Follower(LIP.raised.rate);
  private readonly over = new Follower(LIP.fold.rate);
  /** Not while the Snap's button is held, but on a board that stands on its tail. */
  private readonly free = new Follower(20);
  /** How far this turn is one steeply up the wave (`LIP.steep`), and how high its nose was. */
  private readonly steepness = new Follower(LIP.opens);
  private highest = -90;
  private fallen = 0;
  private twist = 0;
  /** How far R2 is held, followed: pressed on the way up it doesn't drop the arms in one picture. */
  private readonly held = new Follower(LIP.presses);
  /** For each part: how far it has left the turn toward the toes, and come into the one toward the heels. */
  private readonly left = followers(RATE);
  private readonly into = followers(RATE);
  private readonly stays = followers(LEAVES);
  private began = Number.NaN;

  reset(clock: number): void {
    for (const turning of this.turning) turning.follower.reset();
    for (const lift of [this.swing.front, this.swing.rear, this.asks, this.rises]) lift.reset(clock);
    for (const follower of [this.held, this.steepness, this.climbs, this.stands, this.laid, this.raised, this.over, ...PARTS.flatMap((part) => [this.into[part], this.stays[part]])]) follower.seed(0, clock);
    for (const follower of [this.free, ...PARTS.map((part) => this.left[part])]) follower.seed(1, clock);
    this.up = this.top = this.round = 0;
    this.chosen.seed(0, clock);
    this.most.top = this.most.steep = this.most.stands = this.most.laid = this.most.raised = this.most.over = 0;
    this.began = this.asked = Number.NaN;
  }

  /** `stick` the turn asked for, + toward the toes; `sinceToes` s since it was last held that way in a turn; `steep` how far the board stands on its tail; `snap` the Snap's button held: its own shape on any other board; `low` how far R2 is held. */
  update(now: number, board: BoardNow, stick: number, sinceToes: number, steep: number, snap: number, low: number): void {
    const { most } = this;
    // From the wave's far side on: no turn there goes over the seam.
    const least = LIP.headings.from - LIP.headings.band;
    const heading = least + (((board.heading / DEG - least) % 360) + 360) % 360;
    this.heading = heading;
    // The slower of the two is what the board turns: rolled over by 60 the level heading came round by 40 where the nose did by 11; standing on its tail the nose swings by 45 where the board turns by 12.
    const [level, points] = this.turning;
    const { keen } = this;
    const swing = between(Math.min(level.follow(board.heading / DEG, now), points.follow(board.points / DEG, now)), [
      mix(LIP.swing.from, LIP.asks.swing[0], keen), mix(mix(LIP.swing.whole, LIP.swing.laid, Math.max(0, Math.min(1, this.laid.value))), LIP.asks.swing[1], keen),
    ]);
    this.swing.front.follow(swing, now);
    this.swing.rear.follow(swing, now);
    const climbs = this.climbs.follow(Math.max(steep, smooth((board.climb - LIP.climb.from) / (LIP.climb.whole - LIP.climb.from))), now) * this.away(heading);
    this.held.follow(low, now);
    // The way up: out of a turn toward the toes, for a while.
    this.up = climbs * (1 - smooth((sinceToes - LIP.after + 0.6) / 0.6));
    this.rises.follow(this.up, now);
    const asks = (way: number) => Math.min(1, Math.max(0, (way * stick - LIP.stick.dead) / (1 - LIP.stick.dead)));
    const [toes, heels] = [asks(1), asks(-1)];
    for (const part of PARTS) {
      this.left[part].follow(1 - toes, now);
      this.into[part].follow(heels, now);
      this.stays[part].follow(heels, now);
    }
    if (heels > LIP.stick.out || (Number.isFinite(this.began) && heels > 0)) {
      if (!Number.isFinite(this.began)) {
        this.began = heading;
        // From how far the way up has the body, unless the last turn is still going out.
        if (this.stays.body.value < 0.1) this.chosen.seed(this.up, now);
        this.round = most.top = most.steep = most.stands = most.laid = most.raised = most.over = 0;
      }
      // From where the nose turns back: it may go on up into the wave a little after the stick has gone over.
      if (this.round < 1) this.began = Math.min(this.began, heading);
      // One that begins as the board goes up.
      if (this.round < LIP.begins) {
        most.top = Math.max(most.top, between(climbs, [LIP.chosen.from, LIP.chosen.whole]));
        if (RIG_SWITCHES.topBody === 'on') most.steep = Math.max(most.steep, between(board.nose, LIP.steep));
      }
      this.round = Math.max(this.round, heading - this.began);
    } else {
      this.began = Number.NaN;
      if (this.stays.rear.value < 0.02) most.steep = most.stands = most.laid = most.raised = 0;
    }
    this.free.follow(Math.max(steep, 1 - snap), now);
    this.highest = most.steep > 0 && Number.isFinite(this.began) ? Math.max(this.highest, board.nose) : board.nose;
    this.fallen = this.highest - board.nose;
    this.twist = board.twist ?? 0;
    // The nose so high it is one, and needn't wait to be seen climbing.
    this.top = Math.max(this.chosen.follow(most.top, now), this.steepness.follow(most.steep, now));
    const ask = Number.isFinite(this.began) ? heels * between(board.nose, LIP.asks.nose) : 0;
    if (!Number.isFinite(this.began)) this.asked = Number.NaN;
    else if (Number.isNaN(this.asked) && ask > 0.5) this.asked = now;
    this.asks.follow(now - this.asked < LIP.asks.waits || swing > LIP.asks.turns ? LIP.asks.share * ask : 0, now);
    most.stands = Math.max(most.stands, between(board.nose, [LIP.stands.from, LIP.stands.whole]), most.steep * between(board.lean, LIP.edge));
    most.laid = Math.max(most.laid, between(board.out, LIP.laid.out) * between(board.legs, LIP.laid.legs));
    most.raised = Math.max(most.raised, between(board.lean, [LIP.raised.from, LIP.raised.whole]));
    // Up once in a turn, the trunk doesn't fold again as the board lies down.
    const over = between(board.lean, [LIP.fold.from, LIP.fold.whole]);
    most.over = this.stays.body.value < 0.02 ? over : Math.max(most.over, over);
    this.over.follow(most.over, now);
    this.stands.follow(most.stands, now);
    this.laid.follow(most.laid, now);
    this.raised.follow(most.raised, now);
  }

  /** `?topBody=on`: how far this is a turn steeply up the wave, 0 to 1 (`LIP.steep`); 0 in any other. */
  get steep(): number {
    return Math.max(0, Math.min(1, this.steepness.value));
  }

  /** How far the turn under way is this one, before the body has come into it. */
  get takes(): number {
    return Math.max(this.top, this.steep, this.most.top, this.most.steep);
  }

  /** Whether a turn toward the heels from this heading goes away from the wave. */
  private away(heading: number): number {
    const { from, to, band } = LIP.headings;
    return smooth((heading - from) / band) * smooth((to - heading) / band);
  }

  /** How far the stick has asked for the arms, 0 to 1 (`LIP.asks`). */
  private get keen(): number {
    return Math.max(0, Math.min(1, this.asks.value / LIP.asks.share));
  }

  /** `pose` moved toward the shape there, each part as far as it has come into it, by what the long turn back `leaves` of it (`StretchTurn.quiets`). In place. How much of the trunk is so. */
  apply(pose: BodyPose, leaves = 1): number {
    const stays = 1 - LIP.held * this.held.value;
    const before = this.up * stays;
    // Let go, the body stays in it till the turn underneath is over (its `side`), then stands as the stance has it.
    const sides = { body: pose.trunk.side ?? 0, front: pose.front.side ?? 0, rear: pose.rear.side ?? 0 };
    const into = (part: Part) => Math.max(0, Math.min(1, Math.max(this.into[part].value, this.stays[part].value, -sides[part])));
    const clip = (x: number) => Math.max(0, Math.min(1, x));
    // A turn steeply up the wave comes in by its own share, beside what the Snap's button leaves of any other.
    const steep = clip(this.steepness.value), chosen = this.chosen.value;
    const free = (part: Part) => this.left[part].value * this.free.value;
    const share = (part: Part) => leaves * clip(Math.max((before + (chosen - before) * into(part)) * free(part), steep * into(part) * this.left[part].value));
    const [body, head] = [share('body'), share('front')];
    // The arms go on from the way up as far as the board comes round, and back as it ends: toward the turn's own whole shape, not toward half a shape by half.
    const rise = (part: Part) => leaves * clip(this.rises.value * stays * Math.max(free(part), this.left[part].value * steep));
    const turn = (part: 'front' | 'rear') => {
      const asked = Math.max(into(part), this.keen), swung = 1 - (1 - this.swing[part].value) * (1 - this.asks.value);
      return leaves * clip(Math.max(chosen * asked * swung * free(part), steep * asked * swung * this.left[part].value));
    };
    if (body + head + rise('front') + rise('rear') + turn('front') + turn('rear') < 1e-6) return 0;
    // Its shape, by its part of what there is.
    const only = steep > 0 ? steep / Math.max(steep, chosen * this.free.value) : 0;
    const state = { heading: this.heading, round: this.round, stands: clip(this.stands.value), laid: clip(this.laid.value), raised: clip(this.raised.value), over: clip(this.over.value), steep: only, fallen: this.fallen, twist: this.twist };
    const to = lipPose({ ...state, into: into('body') });
    pose.trunk.nose = mix(pose.trunk.nose, to.trunk.nose, body);
    pose.trunk.toes = mix(pose.trunk.toes, to.trunk.toes, body);
    pose.trunk.lean = mix(pose.trunk.lean, to.trunk.lean, body);
    pose.trunk.alone = Math.max(pose.trunk.alone ?? 0, body);
    pose.chest = mix(pose.chest, to.chest, body);
    pose.hips = mix(pose.hips, to.hips, body);
    const ahead = lipPose({ ...state, into: into('front') });
    // Out of the low turn the head may be up the wave already (`LowTurn`): this one takes it over as it comes.
    const other = (pose.look?.share ?? 0) * (1 - head);
    pose.look = { yaw: mix(pose.look?.yaw ?? 0, ahead.head, other > 0 ? head / (other + head) : 1), share: head + other, ...(only > 0 ? { down: ahead.down, deep: only } : {}) };
    const climb = lipPose({ ...state, into: 0, stands: 0, raised: 0 });
    armToward(pose.front, climb.front, rise('front'), LIP.clear, PAST.front);
    armToward(pose.rear, climb.rear, rise('rear'), 0, PAST.rear);
    armToward(pose.front, ahead.front, turn('front'), LIP.clear, PAST.front);
    armToward(pose.rear, lipPose({ ...state, into: into('rear') }).rear, turn('rear'), 0, PAST.rear);
    return body;
  }
}
