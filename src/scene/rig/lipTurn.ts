import { Follower } from './causeFilter';
import type { ArmPose, BodyPose } from './bodyMoves';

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
  /** Its nose above the level, and how far it leans toward the heels, degrees. */
  nose: number;
  lean: number;
  /** How far the hips are out over the heel side from the middle of the feet, m; and how far from the feet, a share of the legs' length. */
  out: number;
  legs: number;
}

/**
 * **Up out of the low turn and round at the top, toward the heels** (`?bodyMoves=clips`; clips 52 and 53, three turns traced in poses/POSES.md). The body stays where it was in the world and
 * the board comes round underneath it: so the whole shape is held here against the WAVE, not against the board, and what the board turns is what the shoulders and the head stay behind.
 *
 * There is no clock in it. How fast the board climbs brings it in, the stick begins the turn, how far the board has come round takes it on; and what the body does picks the shape:
 * - **flat** (the nose 11 to 17 up; clip 52, ride 4): the rear arm out behind, the front one from ahead round before the chest;
 * - **folded** (the hips over the board, the knees bent, the nose 40 up and more; clip 53): the rear arm up over the head behind, the front hand low, pointing along the wave where the turn goes;
 * - **laid out** (the hips out beyond the board, the legs long; clip 52, ride 1, and clip 53's second turn): the front arm up over the head, the rear hand low by the water.
 */
export const LIP = {
  /** The board goes up the wave: none of it at `from` m/s, whole at `whole`; followed at `rate` rad/s. Est. (the game's climbs 0.3 to 2.8 m/s, 20 rides; the clips' about 2.) */
  climb: { from: 0.25, whole: 1.1, rate: 30 },
  /** With the stick back in the middle it is the way up out of a turn toward the toes for so long, s; and with R2 still held the body stays low: this share of it less. */
  after: 2.5, held: 0.35,
  /** The nose up, degrees: flat till `from`, folded from `whole`; hips out and long legs: laid out. Kept to the end of the turn: the nose is down again long before the arms are. */
  stands: { from: 17, whole: 40, rate: 25 },
  laid: { out: [0.41, 0.66], legs: [0.8, 0.95], rate: 30 },
  /** Laid out and leaning this far, degrees, the front arm begins to go up, and all the way (52's turns leaned 61 and 88); it comes down again as the board lies down, from ten more to `down`. */
  raised: { from: 45, whole: 85, down: 30, rate: 40 },
  /** Toward the heels the board turns away from the wave from headings between these, degrees from the beach (the wave 180 behind it), over `band`; the other way round it turns up it, the low turn. */
  headings: { from: -230, to: -40, band: 20 },
  /** How far up a hand is taken on a long way round, a share of the arm (`armToward`). Est. */
  clear: 0.55,
  /** The stick's own middle, a share of what holds a turn: a thumb that trembles there asks for nothing; a turn begins `out` past it. Est. */
  stick: { dead: 0.2, out: 0.1 },
  /** A turn is one at the top or an ordinary one, by the most the board went up (`climb`) as it began: hardly ever half of each, an arm half way between the two hangs nowhere. Est. */
  chosen: { from: 0.3, whole: 0.75, rate: 14 },
  /** The board going up before it has come round by this, degrees, it is a turn at the top. Est. */
  begins: 25,
} as const;

type Shape = { trunk: { nose: number; toes: number; lean: number }; chest: number; hips: number; head: number; front: ArmPose; rear: ArmPose };
/** Where a turn stands: the nose's `heading`, degrees from the beach (`LIP.headings`); how far it has come `round` since the stick went out; how far that has begun (`into`); which shape. */
export interface LipState { heading: number; round: number; into: number; stands: number; laid: number; raised: number }

/** A direction in the world, `way` degrees as headings are and `up` from hanging, as an arm's swing off a nose at `heading`. */
const swingAt = (heading: number, way: number, up: number) => ({ nose: up * Math.cos((heading - way) * DEG), toes: up * Math.sin((heading - way) * DEG) });
/** The elbow's side, `up` degrees over the level. */
const elbowAt = (heading: number, way: number, up: number) => ({ nose: Math.cos(up * DEG) * Math.cos((heading - way) * DEG), up: Math.sin(up * DEG), toes: Math.cos(up * DEG) * Math.sin((heading - way) * DEG) });

/** The whole upper body there. Ways are the wave's: -90 along it the way the ride goes, 90 back along it, 180 into it, 0 the beach. Traced, but where it says est. */
export function lipPose({ heading, round, into, stands, laid, raised }: LipState): Shape {
  const come = Math.max(0, round) * into;
  const across = laid * raised;
  // How far a small turn, or a laid out one, has gone: 52's came round by 30 and by 80.
  const share = Math.min(1, come / mix(24, 62, across));
  const gone = smooth(share);
  // The shoulders into the wave as the turn begins, 15 off a board that points straight up it; and round again only by half of what the board turns, after it.
  const chest = under(under(over(heading - come + 195, 15), mix(62, 70, laid)) + 0.45 * come * smooth(come / 60), mix(90, 100, laid));
  const hips = mix(mix(60, 48, stands), 72, laid) + mix(30, 36, stands) * smooth((come - mix(60, 30, laid)) / mix(110, 50, laid));
  // The eyes along the wave, where the turn goes (laid out, up at the lip): fixed there while the board turns under them, as far as the neck goes; round a big turn they go on by half.
  const eyes = heading + mix(115, 150, laid);
  const head = over(under(over(eyes > 0 ? eyes * mix(mix(0.75, 0.45, stands), 0.85, laid) : eyes, -20), mix(45, 100, laid)), chest - 60);
  // Folded, the trunk hangs back, then over the drop as the board goes down; the flat ones' nearly upright, a little back at the top.
  const drop = swingAt(heading, 73 - 60 * smooth(come / 45) - 52 * smooth((come - 45) / 120), 31 - 12 * smooth(come / 40) + 19 * smooth((come - 40) / 90));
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
  const folded = stands * (1 - laid);
  return {
    trunk: {
      nose: mix(mix(-6, 6, gone) - 10 * into * Math.sin(Math.PI * share), drop.nose, folded),
      toes: mix(mix(10, 0, into), drop.toes, folded), lean: mix(mix(1, 0.6, into), 0, folded),
    },
    chest, hips, head, front, rear,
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
 * `by`: from straight up to hanging any way round is as short, and which it is would flip with a hair's difference: it goes by ahead of the body (1) or behind it (-1).
 */
export function armToward(out: ArmPose, to: ArmPose, share: number, clear = 0, by = 0): void {
  if (share <= 0) return;
  const way = ({ nose, toes }: ArmPose) => { const a = Math.hypot(nose, toes); const s = a < 1e-6 ? 0 : Math.sin(a * DEG) / a; return [nose * s, -Math.cos(a * DEG), toes * s]; };
  const [a, b] = [way(out), way(to)];
  const angle = turned(a, b);
  let v = round(a, b, share);
  const far = by === 0 ? 0 : smooth((angle - 100) / 40) * smooth((b[1] - 0.15) / 0.25);
  if (far > 0) {
    const past = [by, 0, 0];
    const [from, on] = [round(a, past, share), round(past, b, share)];
    v = v.map((x, i) => mix(x, mix(from[i], on[i], share), far));
  }
  v[1] += clear * smooth((angle - 60) / 50) * Math.sin(Math.PI * share);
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
type Part = keyof typeof RATE;
const PARTS = Object.keys(RATE) as Part[];
const followers = (rate: Record<Part, number>): Record<Part, Follower> => ({ front: new Follower(rate.front), body: new Follower(rate.body), rear: new Follower(rate.rear) });
const between = (x: number, [from, to]: readonly [number, number]) => smooth((x - from) / (to - from));

export class LipTurn {
  /** How far the board runs up the wave, 0 to 1; how far the turn under way is one at the top (kept through it); how far the board has come round in it, degrees. */
  up = 0;
  top = 0;
  round = 0;
  private heading = 0;
  private readonly climbs = new Follower(LIP.climb.rate);
  /** Which shape (`LIP`): the most of each in the turn, followed. */
  private readonly most = { top: 0, stands: 0, laid: 0, raised: 0 };
  private readonly chosen = new Follower(LIP.chosen.rate);
  private readonly stands = new Follower(LIP.stands.rate);
  private readonly laid = new Follower(LIP.laid.rate);
  private readonly raised = new Follower(LIP.raised.rate);
  /** Not while the Snap's button is held, but on a board that stands on its tail. */
  private readonly free = new Follower(20);
  /** For each part: how far it has left the turn toward the toes, and come into the one toward the heels. */
  private readonly left = followers(RATE);
  private readonly into = followers(RATE);
  private readonly stays = followers(LEAVES);
  private began = Number.NaN;

  reset(clock: number): void {
    for (const follower of [this.climbs, this.stands, this.laid, this.raised, ...PARTS.flatMap((part) => [this.into[part], this.stays[part]])]) follower.seed(0, clock);
    for (const follower of [this.free, ...PARTS.map((part) => this.left[part])]) follower.seed(1, clock);
    this.up = this.top = this.round = 0;
    this.chosen.seed(0, clock);
    this.most.top = this.most.stands = this.most.laid = this.most.raised = 0;
    this.began = Number.NaN;
  }

  /** `stick` the turn asked for, + toward the toes; `sinceToes` s since it was last held that way in a turn; `steep` how far the board stands on its tail; `snap` the Snap's button held: its own shape on any other board. */
  update(now: number, board: BoardNow, stick: number, sinceToes: number, steep: number, snap: number): void {
    const { most } = this;
    // From the wave's far side on: no turn there goes over the seam.
    const least = LIP.headings.from - LIP.headings.band;
    const heading = least + (((board.heading / DEG - least) % 360) + 360) % 360;
    this.heading = heading;
    const climbs = this.climbs.follow(Math.max(steep, smooth((board.climb - LIP.climb.from) / (LIP.climb.whole - LIP.climb.from))), now) * this.away(heading);
    this.free.follow(Math.max(steep, 1 - snap), now);
    // The way up: out of a turn toward the toes, for a while.
    this.up = climbs * (1 - smooth((sinceToes - LIP.after + 0.6) / 0.6));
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
        this.round = most.top = most.stands = most.laid = most.raised = 0;
      }
      // From where the nose turns back: it may go on up into the wave a little after the stick has gone over.
      if (this.round < 1) this.began = Math.min(this.began, heading);
      // One that begins as the board goes up.
      if (this.round < LIP.begins) most.top = Math.max(most.top, between(climbs, [LIP.chosen.from, LIP.chosen.whole]));
      this.round = Math.max(this.round, heading - this.began);
    } else {
      this.began = Number.NaN;
      if (this.stays.rear.value < 0.02) most.stands = most.laid = most.raised = 0;
    }
    this.top = this.chosen.follow(most.top, now);
    most.stands = Math.max(most.stands, between(board.nose, [LIP.stands.from, LIP.stands.whole]));
    most.laid = Math.max(most.laid, between(board.out, LIP.laid.out) * between(board.legs, LIP.laid.legs));
    most.raised = Math.max(most.raised, between(board.lean, [LIP.raised.from, LIP.raised.whole]));
    this.stands.follow(most.stands, now);
    this.laid.follow(most.laid, now);
    this.raised.follow(most.raised * between(board.lean, [LIP.raised.down, LIP.raised.from + 10]), now);
  }

  /** Whether a turn toward the heels from this heading goes away from the wave. */
  private away(heading: number): number {
    const { from, to, band } = LIP.headings;
    return smooth((heading - from) / band) * smooth((to - heading) / band);
  }

  /** `pose` moved toward the shape there, each part as far as it has come into it; `low` how far R2 is held. In place. How much of the trunk is so. */
  apply(pose: BodyPose, low: number): number {
    const before = this.up * (1 - LIP.held * low);
    // Let go, the body stays in it till the turn underneath is over (its `side`), then stands as the stance has it.
    const sides = { body: pose.trunk.side ?? 0, front: pose.front.side ?? 0, rear: pose.rear.side ?? 0 };
    const into = (part: Part) => Math.max(0, Math.min(1, Math.max(this.into[part].value, this.stays[part].value, -sides[part])));
    const share = (part: Part) => Math.max(0, Math.min(1, (before + (this.top - before) * into(part)) * this.left[part].value * this.free.value));
    const [body, front, rear] = [share('body'), share('front'), share('rear')];
    if (body + front + rear < 1e-6) return 0;
    const clip = (x: number) => Math.max(0, Math.min(1, x));
    const of = (part: Part) => lipPose({ heading: this.heading, round: this.round, into: into(part), stands: clip(this.stands.value), laid: clip(this.laid.value), raised: clip(this.raised.value) });
    const to = of('body');
    pose.trunk.nose = mix(pose.trunk.nose, to.trunk.nose, body);
    pose.trunk.toes = mix(pose.trunk.toes, to.trunk.toes, body);
    pose.trunk.lean = mix(pose.trunk.lean, to.trunk.lean, body);
    pose.trunk.alone = Math.max(pose.trunk.alone ?? 0, body);
    pose.chest = mix(pose.chest, to.chest, body);
    pose.hips = mix(pose.hips, to.hips, body);
    const ahead = of('front');
    pose.look = { yaw: ahead.head, share: front };
    armToward(pose.front, ahead.front, front, LIP.clear, 1);
    armToward(pose.rear, of('rear').rear, rear, 0, -1);
    return body;
  }
}
