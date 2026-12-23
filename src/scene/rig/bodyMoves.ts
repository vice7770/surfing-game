import type { StanceName } from '../../physics/riderPosture';
import { BodyClock, type ClockStep } from './bodyClock';

/**
 * **How the surfer's upper body moves** (`?bodyMoves=clips`, docs/superpowers/specs/2026-12-23-human-movement-design.md): the
 * trunk, the shoulders and the hips' turn, the head and both arms, each on its own clock (`BodyClock`), going down and
 * coming up, into a turn and standing up out of it, at the times and to the shapes measured in the owner's clips
 * (docs/research/new-rider/human-movement/TIMING.md, `POSES` and `MOVEMENTS` below). What the player holds starts and sizes a
 * movement; the ride's own lean, hips and feet come after, in the rig (`HumanoidRig.clipsTrunk`). Nothing waits for a
 * movement to end, nothing is random, and nothing here is read by the ride.
 *
 * Angles are degrees in the board's heading frame, levelled: toward the nose and toward the toes. So the same numbers do
 * for both stances.
 */
export const PARTS = ['trunk', 'head', 'chest', 'hips', 'front', 'rear'] as const;
export type BodyPart = (typeof PARTS)[number];

/** An arm from its shoulder: how far it is swung from hanging straight down, toward the nose and toward the toes (90 is level, 180 straight up); and the share of its length the hand is at. */
export interface ArmPose { nose: number; toes: number; reach: number }

/** One held shape of the upper body. */
export interface BodyPose {
  /** The trunk, turned over from the world's upright: toward the nose, and toward the toes past `lean`, a share of the ride's own lean across. */
  trunk: { nose: number; toes: number; lean: number };
  /** How far the head, the shoulders and the hips are turned into the turn, shares of `RIG_DETAIL.turnBody`, + toward the toes' side. */
  head: number;
  chest: number;
  hips: number;
  front: ArmPose;
  rear: ArmPose;
  /** How much of the way from shoulder height to over the head the rear arm goes in a turn toward the heels, by how far the ride leans (`RAISED`): 0 or 1 held. */
  raised: number;
}

const still = { head: 0, chest: 0, hips: 0, raised: 0 };
/**
 * **The shapes**, each from the clip named: "traced" is a pose fitted to that clip picture by picture (poses/POSES.md and
 * its tables, docs/research/new-rider/human-movement; trunk and arms as the turn from up, or from down, in its two parts),
 * "est." read off the picture by eye until its traced pose comes.
 */
export const POSES = {
  // Nothing held: tall and nearly upright, 5-13 deg toward the nose in clip 9. The arms low, no mirror of each other: the
  // front one between clip 43 standing (18/-3) and clip 42 (19/10), the rear one clip 43's at its tallest (4.62 s: -41/20 at 0.86). Traced; the trunk by reading.
  normal: { trunk: { nose: 10, toes: 12, lean: 1 }, ...still, front: { nose: 28, toes: 8, reach: 0.9 }, rear: { nose: -36, toes: 24, reach: 0.86 } },
  // L2, the hips at 34 % of the body's height. Clip 42 there (14.0-14.1 s, 36-39 %): trunk 22/25 to 21/39, front arm 9/11 to 14/4 at 0.88, rear arm 11/25 to 11/13 at 0.96. Traced.
  crouch: { trunk: { nose: 22, toes: 32, lean: 1 }, ...still, front: { nose: 14, toes: 8, reach: 0.88 }, rear: { nose: 13, toes: 24, reach: 0.95 } },
  // R2, the hips at 28 %. Clip 43 there (4.22 s): trunk 31/44, front arm hanging to the deck, -1/-15 at 0.99; clip 42 there (13.32 s): trunk 26/43, front 10/-3 at 0.97, rear hand down in front too, -7/7. Traced.
  compress: { trunk: { nose: 29, toes: 44, lean: 1 }, ...still, front: { nose: 7, toes: -5, reach: 0.96 }, rear: { nose: 0, toes: 12, reach: 0.96 } },
  // R2 and the stick toward the toes: the chest far out over the toe side, level with the water with the ride's own lean (clip
  // 35, 70.5-70.7 s: 65-75 from upright; clip 42: 80-87); the rear hand hanging to the water, the front arm back behind the body (clip 35). Est.
  toesDeep: { trunk: { nose: 26, toes: 34, lean: 1 }, head: 1, chest: 1, hips: 1, raised: 0, front: { nose: -48, toes: -18, reach: 0.9 }, rear: { nose: 0, toes: 6, reach: 0.97 } },
  // L2 and the stick toward the toes. Clip 42 at the bottom (14.52 s): trunk 26/79, 87 from upright; front hand to the front rail, 44/-22 at 0.94 (14.32 s); then the rear arm out behind to shoulder height, -55/41 at 0.96 (14.65 s). Traced.
  toesLow: { trunk: { nose: 26, toes: 40, lean: 1 }, head: 1, chest: 1, hips: 1, raised: 0, front: { nose: 42, toes: -24, reach: 0.95 }, rear: { nose: -58, toes: 40, reach: 0.96 } },
  // The stick toward the heels: the chest opens and the trunk comes up, 10-30 deg from upright and never
  // away from the turn: less than half of the ride's own lean (45 deg); the front hand down beside the hips to the water, the rear arm out behind at shoulder height, and high over
  // the head as the ride leans deep (`RAISED`; clips 38, 49 and 40 at 259.6 s, 40 at 253.5 the shallow one). Est.
  heels: { trunk: { nose: 5, toes: 0, lean: 0.45 }, head: -1, chest: -1.6, hips: -1, raised: 1, front: { nose: -8, toes: -38, reach: 0.96 }, rear: { nose: -84, toes: 8, reach: 0.88 } },
} satisfies Record<string, BodyPose>;

/** The rear arm raised further by this at a lean of `whole` degrees, from none at `from` (est.: clip 40's shallow turn at 253.5 s keeps it at the chest's height, the deep ones of 38 and 49 take it over the head). */
export const RAISED = { by: -54, from: 12, whole: 38 };

/** Arms on their way (`Step.through`): shapes passed, not held. */
const THROUGH = {
  // Going down the rear elbow goes up and back, the hand at the hip: clip 43 at 4.15-4.28 s, -32/29 to -40/17 at 0.76. Traced.
  elbowBack: { nose: -34, toes: 24, reach: 0.76 },
  // Coming out of a turn toward the toes the rear arm swings through at shoulder height: 0/70 at 0.97 (clip 42, 14.79 s, traced); toward where the board goes in clip 35 (71.1 s).
  leads: { nose: 14, toes: 76, reach: 0.97 },
  // Out of one toward the heels it comes down behind. Est.
  behind: { nose: -86, toes: 14, reach: 0.95 },
} satisfies Record<string, ArmPose>;

/** One step of a part, in seconds after the button: when it is half way, and how long from a tenth to nine tenths of its way (as POSES.md gives them). */
interface Step {
  half: number;
  span: number;
  /** Not the goal itself but this share of the way to it. */
  part?: number;
  /** Or this arm on the way, by the movement's size. */
  through?: keyof typeof THROUGH;
  /** The trunk this much further toward the turn than its goal, degrees, by the turn's size: it goes before the ride's own lean does. */
  ahead?: number;
}
type Movement = Record<BodyPart, readonly Step[]>;

/**
 * **The times.** The clips' are against the hips (down, up) or the board's roll (turns), so each is set against when the ride's own
 * are half way (48 recorded rides): the hips 0.44 s after R2 is pressed (0.23 to 0.66) and 0.38 after L2; 0.44 and 0.29 after they
 * are let go; the board's roll 0.42 after the stick (0.20 to 0.78), and 0.34 after it is let go (0.25 to 0.47), the legs opening
 * only at 0.8. Spreads over the clips are TIMING.md's.
 */
export const MOVEMENTS = {
  // Clip 43, 3.61 s on (POSES.md): hips half way at 0.28, trunk 0.35 (0.53 from a tenth to nine tenths), front hand 0.25 (0.47),
  // chest 0.43 (0.38), rear elbow with them (0.25). In three clips the trunk starts -0.07 to 0.20 after the hips, the front hand up to 0.20 before.
  down: {
    trunk: [{ half: 0.5, span: 0.48 }],
    head: [{ half: 0.45, span: 0.3 }],
    chest: [{ half: 0.56, span: 0.38 }],
    hips: [{ half: 0.46, span: 0.4 }],
    front: [{ half: 0.36, span: 0.42 }],
    rear: [{ half: 0.4, span: 0.38, through: 'elbowBack' }, { half: 1.25, span: 0.4 }], // then in front of the front knee while held (clip 42)
  },
  // Clip 43, 4.21 s on: hips 0.25 (0.21), trunk 0.29 (0.21), front hand 0.26 (0.21). The arms open last (4.4-4.6 s).
  up: {
    trunk: [{ half: 0.44, span: 0.28 }],
    head: [{ half: 0.38, span: 0.2 }],
    chest: [{ half: 0.44, span: 0.28 }],
    hips: [{ half: 0.4, span: 0.25 }],
    front: [{ half: 0.42, span: 0.28 }],
    rear: [{ half: 0.48, span: 0.28 }],
  },
  // Clip 42, 13.85 s on: the board half way at 0.41 (0.33), both hands 0.32 (0.38), trunk 0.38 (0.37). The head within 0.13 s of the start, in 0.10 (TIMING.md).
  turn: {
    trunk: [{ half: 0.27, span: 0.26, ahead: 14 }, { half: 0.62, span: 0.3 }],
    head: [{ half: 0.12, span: 0.12 }],
    chest: [{ half: 0.26, span: 0.24 }], // before the board (clip 40 at 253.4-253.8: chest and head first, the board 0.2 s later)
    hips: [{ half: 0.3, span: 0.28 }],
    front: [{ half: 0.33, span: 0.34 }],
    rear: [{ half: 0.36, span: 0.36 }],
  },
  // Clip 42, 14.51 s on: rear arm 0.15 (0.19), hips 0.18, front knee 0.28, trunk 0.34 with the board's roll. The trunk to about 40 deg, a wait
  // while the legs open, then upright; the rear arm out at shoulder height to the end (TIMING.md).
  out: {
    trunk: [{ half: 0.36, span: 0.26, part: 0.45 }, { half: 0.82, span: 0.36 }],
    head: [{ half: 0.3, span: 0.24 }],
    chest: [{ half: 0.34, span: 0.26 }],
    hips: [{ half: 0.36, span: 0.26 }],
    front: [{ half: 0.42, span: 0.34 }],
    rear: [{ half: 0.22, span: 0.2, through: 'leads' }, { half: 1.02, span: 0.42 }],
  },
} satisfies Record<string, Movement>;
type MovementName = keyof typeof MOVEMENTS;
/** Toward the toes with no hand at the water the rear hand hangs in front until the chest is down, then swings out behind: half way 0.75 s after the start of clip 42's turn, the board at 0.41 (0.2 s long). */
const BEHIND_LATER: readonly Step[] = [{ half: 0.66, span: 0.24 }];

/** A least-jerk move is a tenth of its way at this share of its time, and nine tenths at the rest. */
const TENTH = 0.2466;
/** The way a step's time is for, degrees, and how a shorter one is quicker: 0.3 s for 27 deg, 0.7 s for 50, 1 s for 70 (TIMING.md), about in proportion; an arm's by less. */
const WAY = { trunk: 30, head: 30, chest: 20, hips: 12, front: 35, rear: 45 };
const QUICKEST = 0.7;
const SLOWEST = 1.25;
/** No arm step in less than this, s, all of it: faster, a long one is the bone's own inertia's (`BodyInertia` takes it for a jump). */
const ARM_LEAST = 0.3;

/** The channels: every number of `BodyPose`, in a row. */
const CHANNELS = ['trunk.nose', 'trunk.toes', 'head', 'chest', 'hips', 'front.nose', 'front.toes', 'front.reach', 'rear.nose', 'rear.toes', 'rear.reach', 'trunk.lean', 'rear.raised'] as const;
const OWN = Object.fromEntries(PARTS.map((part) => [part, CHANNELS.map((_, i) => i).filter((i) => CHANNELS[i].split('.')[0] === part)])) as Record<BodyPart, number[]>;
const REAR = CHANNELS.indexOf('rear.nose');
const TRUNK_TOES = CHANNELS.indexOf('trunk.toes');
const LEAN = CHANNELS.indexOf('trunk.lean');
/** A rear arm swung further back than this, degrees, is out behind. */
const BEHIND = -40;
/** What a full share is in degrees, for a step's way (`WAY`). */
const DEGREES = CHANNELS.map((name) => ({ head: 35, chest: 24, hips: 14 } as Record<string, number>)[name] ?? (name.endsWith('reach') ? 0 : name.endsWith('lean') ? 45 : name.endsWith('raised') ? 54 : 1));
/** A shape as its channels in a row (`BodyMoves.take`). */
export const channelsOf = (pose: BodyPose): number[] => [
  pose.trunk.nose, pose.trunk.toes, pose.head, pose.chest, pose.hips,
  pose.front.nose, pose.front.toes, pose.front.reach, pose.rear.nose, pose.rear.toes, pose.rear.reach, pose.trunk.lean, pose.raised,
];
const FLAT = Object.fromEntries(Object.entries(POSES).map(([name, pose]) => [name, channelsOf(pose)])) as Record<keyof typeof POSES, number[]>;
const arm = (pose: ArmPose) => [pose.nose, pose.toes, pose.reach, 0];

/** What the player holds (`RiderVisualState.held`). */
export interface HeldInput { stick: number; crouch: number; compress: number }

/** A button or the stick moved by this much is a change; quiet for `QUIET` s, the next change is a new movement; and buttons and stick within `TOGETHER` s are one. */
const CHANGE = 0.02;
const QUIET = 0.12;
const TOGETHER = 0.2;
/** How far down each button takes the ride's body, for which way a change goes (`HumanoidRig`'s own depth: Crouch 0.6 of Compress). */
const depthOf = (held: HeldInput) => Math.max(0.6 * held.crouch, held.compress);
/** A turn standing tall is this much of a deep one's shape (est.: the ride leans as far, the clips' tall turns fold less). */
const TALL_TURN = 0.45;
/** Taken over from another drawing (the landing), the first shape is reached in this, s. */
const TAKEN = 0.45;

/** Which side the stick turns to: 1 toward the toes, −1 toward the heels (+ stick turns the board to its left: Regular's heels). */
const toesWay = (stick: number, stance: StanceName) => Math.sign(stick) * (stance === 'regular' ? -1 : 1) || 0;
/** How much of a turn's shape the stick and the depth ask for: half the stick, half the fold. */
const turnSize = (held: HeldInput) => Math.min(1, Math.abs(held.stick)) * (TALL_TURN + (1 - TALL_TURN) * Math.min(1, Math.max(held.crouch, held.compress)));

/** The shape for what is held, every channel, into `out`: the stance by how far its button is pressed, and the turn over it by its size. */
function shape(held: HeldInput, stance: StanceName, out: number[]): number[] {
  const deep = Math.max(0, Math.min(1, held.compress));
  const low = Math.max(0, Math.min(1, held.crouch)) * (1 - deep);
  const way = toesWay(held.stick, stance);
  const size = turnSize(held);
  const lowTurn = low + deep > 0 ? low / (low + deep) : 0;
  for (let i = 0; i < CHANNELS.length; i += 1) {
    const hold = FLAT.normal[i] * (1 - low - deep) + FLAT.crouch[i] * low + FLAT.compress[i] * deep;
    const turn = way < 0 ? FLAT.heels[i] : FLAT.toesDeep[i] + (FLAT.toesLow[i] - FLAT.toesDeep[i]) * lowTurn;
    out[i] = hold + (turn - hold) * size;
  }
  return out;
}

/** A step as a curve in time: its start and its whole length about its half way, never before the button; a shorter way quicker. */
function timed(step: Step, way: number, usual: number, least: number): { at: number; lasts: number } {
  const lasts = Math.max(least, Math.min(2 * step.half, (step.span / (1 - 2 * TENTH)) * Math.max(QUICKEST, Math.min(SLOWEST, way / usual))));
  return { at: Math.max(0, step.half - lasts / 2), lasts };
}

export class BodyMoves {
  /** The upper body now. */
  readonly pose: BodyPose = structuredClone(POSES.normal);
  /** The movement last begun, and when. */
  movement: MovementName | 'none' = 'none';
  since = Number.NaN;
  private readonly clocks = CHANNELS.map(() => new BodyClock());
  /** The shape held, and where every channel was as the movement began. */
  private readonly goals = CHANNELS.map(() => 0);
  private readonly from = CHANNELS.map(() => 0);
  private readonly wanted = CHANNELS.map(() => 0);
  private clock = Number.NaN;
  private readonly last: HeldInput = { stick: 0, crouch: 0, compress: 0 };
  private stickKind: 'turn' | 'out' = 'out';
  private stickAt = Number.NEGATIVE_INFINITY;
  private depthKind: 'down' | 'up' = 'up';
  private depthAt = Number.NEGATIVE_INFINITY;
  /** The size of the turn let go, and whether its rear hand was down at the water (it swings through ahead) rather than out behind. */
  private turned = 0;
  private through = false;
  private stance: StanceName = 'regular';

  /** Forgets everything: the next update starts at rest in the shape held. */
  reset(): void {
    this.clock = Number.NaN;
  }

  /** Whether the last update was only a moment before `now` (otherwise the next one starts afresh). */
  running(now: number): boolean {
    return now >= this.clock && now - this.clock < 0.25;
  }

  /** Starts at `now` from a body drawn another way, at `from` and moving at `speed` a second (every channel, as `channelsOf`), to the shape held. */
  take(now: number, held: HeldInput, stance: StanceName, from: readonly number[], speed: readonly number[]): BodyPose {
    this.start(now, held, stance);
    this.clocks.forEach((clock, i) => clock.take(from[i], speed[i], this.goals[i], TAKEN, now));
    return this.write();
  }

  /** The upper body at `now` for what is held. */
  update(now: number, held: HeldInput, stance: StanceName): BodyPose {
    this.stance = stance;
    if (!this.running(now)) {
      this.start(now, held, stance);
      this.clocks.forEach((clock, i) => clock.seed(this.goals[i], now));
    } else if (now > this.clock) {
      for (const clock of this.clocks) clock.at(now);
      this.hear(now, held, stance);
      this.clock = now;
    }
    return this.write();
  }

  private start(now: number, held: HeldInput, stance: StanceName): void {
    this.clock = now;
    Object.assign(this.last, held);
    this.stickKind = held.stick === 0 ? 'out' : 'turn';
    this.depthKind = depthOf(held) > 0 ? 'down' : 'up';
    this.stickAt = this.depthAt = Number.NEGATIVE_INFINITY;
    this.movement = 'none';
    this.since = now;
    this.turned = 0;
    shape(held, stance, this.goals);
  }

  /** What changed in what is held: a new movement, or the one under way changed. */
  private hear(now: number, held: HeldInput, stance: StanceName): void {
    const { last } = this;
    const stick = Math.abs(held.stick - last.stick) > CHANGE || (held.stick === 0) !== (last.stick === 0);
    const change = depthOf(held) - depthOf(last);
    const depth = Math.abs(held.crouch - last.crouch) > CHANGE || Math.abs(held.compress - last.compress) > CHANGE;
    if (!stick && !depth) return;
    let begins: MovementName | undefined;
    if (depth) {
      const kind = change > 0 ? 'down' : change < 0 ? 'up' : this.depthKind;
      // Within the start or the end of a turn, the buttons are part of it: the player's hands aren't together to the frame.
      if ((kind !== this.depthKind || now - this.depthAt > QUIET) && now - this.stickAt > TOGETHER) begins = kind;
      this.depthKind = kind;
      this.depthAt = now;
    }
    if (stick) {
      const over = held.stick * last.stick < 0;
      const kind = over || Math.abs(held.stick) > Math.abs(last.stick) ? 'turn' : 'out';
      if (over || kind !== this.stickKind || now - this.stickAt > QUIET) {
        begins = kind;
        if (kind === 'out') {
          this.turned = turnSize(last);
          this.through = toesWay(last.stick, stance) > 0 && this.clocks[REAR].value > BEHIND;
        }
      }
      this.stickKind = kind;
      this.stickAt = now;
    }
    Object.assign(last, held);
    shape(held, stance, this.wanted);
    if (begins) {
      this.movement = begins;
      this.since = now;
      this.clocks.forEach((clock, i) => { this.from[i] = clock.value; });
    }
    for (const part of PARTS) this.plan(part, begins !== undefined);
    this.wanted.forEach((value, i) => { this.goals[i] = value; });
  }

  /** The part's steps to the shape wanted, in the movement under way. */
  private plan(part: BodyPart, begins: boolean): void {
    if (this.movement === 'none') this.movement = this.stickKind === 'turn' ? 'turn' : this.depthKind;
    const { wanted, goals, from, movement: name } = this;
    const own = OWN[part];
    // Going nowhere new, a part keeps what it is doing.
    if (own.every((i) => Math.abs(wanted[i] - goals[i]) < 1e-6)) return;
    const steps: readonly Step[] = part === 'rear' && name === 'turn' && wanted[REAR] < BEHIND && toesWay(this.last.stick, this.stance) > 0 ? BEHIND_LATER : (MOVEMENTS[name] as Movement)[part];
    const size = name === 'out' ? this.turned : name === 'turn' ? turnSize(this.last) : Math.min(1, depthOf(this.last));
    const at = own.map((i) => from[i]);
    const plan: ClockStep[][] = own.map(() => []);
    for (const step of steps) {
      const passed = step.through && THROUGH[step.through === 'leads' && !this.through ? 'behind' : step.through];
      const to = own.map((i, n) => {
        if (step.part !== undefined) return from[i] + (wanted[i] - from[i]) * step.part;
        if (passed) return wanted[i] + (arm(passed)[n] - wanted[i]) * size;
        return i === TRUNK_TOES && step.ahead ? wanted[i] + step.ahead * size * toesWay(this.last.stick, this.stance) : wanted[i];
      });
      const way = Math.hypot(...own.map((i, n) => (to[n] - at[n]) * DEGREES[i]));
      const { at: starts, lasts } = timed(step, way, WAY[part], part === 'front' || part === 'rear' ? ARM_LEAST : 0);
      own.forEach((_, n) => {
        plan[n].push({ at: this.since + starts, goal: to[n], lasts });
        at[n] = to[n];
      });
    }
    own.forEach((i, n) => (begins ? this.clocks[i].move(plan[n]) : this.clocks[i].change(plan[n])));
  }

  private write(): BodyPose {
    const { pose } = this;
    const v = (i: number) => this.clocks[i].value;
    pose.trunk.nose = v(0);
    pose.trunk.toes = v(1);
    pose.trunk.lean = v(LEAN);
    pose.raised = v(LEAN + 1);
    pose.head = v(2);
    pose.chest = v(3);
    pose.hips = v(4);
    for (const [a, i] of [[pose.front, 5], [pose.rear, REAR]] as const) {
      a.nose = v(i);
      a.toes = v(i + 1);
      a.reach = v(i + 2);
    }
    return pose;
  }
}
