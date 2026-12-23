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

/** An arm from its shoulder: how far it is swung from hanging straight down, toward the nose and toward the toes (90 is level); the share of its length the hand is at; and its elbow, 0 hanging down, 1 up and back. */
export interface ArmPose { nose: number; toes: number; reach: number; elbow: number }

/** One held shape of the upper body. */
export interface BodyPose {
  /** The trunk from the world's upright: `nose` toward the nose; `toes` past the ride's own lean across, toward the toes. */
  trunk: { nose: number; toes: number };
  /** How far the head, the shoulders and the hips are turned into the turn, shares of `RIG_DETAIL.turnBody`, + toward the toes' side. */
  head: number;
  chest: number;
  hips: number;
  front: ArmPose;
  rear: ArmPose;
}

const still = { head: 0, chest: 0, hips: 0 };
/**
 * **The shapes.** Each number with the clip it is from (owner clips by number; `reads/` and TIMING.md in
 * docs/research/new-rider/human-movement). "est." is read off a picture by eye until its traced pose comes.
 */
export const POSES = {
  // Nothing held. Trunk 5-13 deg standing tall (clip 9), 35-39 low and ready (clip 17): the tall one; front arm low, a
  // little ahead; rear arm low, bent a little more, no mirror of the front one (MOVES.md, rules 5 and 6). Arms est.
  normal: { trunk: { nose: 12, toes: 8 }, ...still, front: { nose: 35, toes: 25, reach: 0.86, elbow: 0 }, rear: { nose: -14, toes: 30, reach: 0.78, elbow: 0 } },
  // L2. Trunk 40 deg over the front knee, both hands loose ahead of it (clip 42, 13.6-14.1 s: trunk 41-51). Arms est.
  crouch: { trunk: { nose: 38, toes: 8 }, ...still, front: { nose: 42, toes: 14, reach: 0.88, elbow: 0 }, rear: { nose: 46, toes: 22, reach: 0.84, elbow: 0 } },
  // R2. Trunk 50-56 deg (clip 43, 4.2 and 5.2 s; clip 42, 13.3 s: 57), the front arm hanging straight to the deck beside the
  // front foot (clip 43), the rear hand ahead with it (clip 42). Arms est.
  compress: { trunk: { nose: 54, toes: 6 }, ...still, front: { nose: 14, toes: 10, reach: 0.96, elbow: 0 }, rear: { nose: 42, toes: 18, reach: 0.88, elbow: 0 } },
  // R2 and the stick toward the toes: the chest far out over the toe side, about level with the water with the ride's own 45 deg
  // of lean (clip 35, 70.5-70.7 s: 65-75 from upright), the back long; the rear hand hanging to the water, the front arm
  // back behind the body. Arms est.
  toesDeep: { trunk: { nose: 32, toes: 20 }, head: 1, chest: 1, hips: 1, front: { nose: -55, toes: -12, reach: 0.9, elbow: 0 }, rear: { nose: 0, toes: 8, reach: 0.97, elbow: 0 } },
  // L2 and the stick toward the toes: the chest down on the front thigh (clip 42, 14.3-14.5 s: 74-95 deg), the front hand to
  // the front rail, the rear arm out behind, palm open. Arms est.
  toesLow: { trunk: { nose: 58, toes: 10 }, head: 1, chest: 1, hips: 1, front: { nose: 24, toes: 26, reach: 0.97, elbow: 0 }, rear: { nose: -82, toes: -14, reach: 0.95, elbow: 0 } },
  // The stick toward the heels: a fold of 40-55 deg toward the nose and none away from the turn (MOVES.md 5a), the front arm to
  // the water inside, the rear arm out behind.
  heels: { trunk: { nose: 46, toes: -2 }, head: -1, chest: -1, hips: -1, front: { nose: 12, toes: -42, reach: 0.95, elbow: 0 }, rear: { nose: -72, toes: 4, reach: 0.93, elbow: 0 } },
} satisfies Record<string, BodyPose>;

/** Arms on their way (`Step.through`): shapes passed, not held. */
const THROUGH = {
  // Going down, the rear elbow goes up and back (clip 43, 3.6-4.2 s). Est.
  elbowBack: { nose: -28, toes: 22, reach: 0.55, elbow: 1 },
  // Coming out of a turn, the rear arm stretched out at shoulder height: through to where the board goes (clip 35, 71.1 s), or
  // out behind (clip 42, 14.9-15.1 s). Est.
  leads: { nose: 48, toes: 72, reach: 0.96, elbow: 0 },
  behind: { nose: -88, toes: -8, reach: 0.96, elbow: 0 },
} satisfies Record<string, ArmPose>;

/** One step: starts `at` s after the movement's zero and lasts `lasts` s for a way of `way` degrees (`lastingFor`). */
interface Step {
  at: number;
  lasts: number;
  /** Not the goal itself but this share of the way to it, or this arm on the way (scaled by the movement's size). */
  part?: number;
  through?: keyof typeof THROUGH;
}
interface Movement {
  /** From the button to the movement's zero, s. */
  zero: number;
  parts: Record<BodyPart, readonly Step[]>;
}

/** How long after the button the ride's hips are on their way (10 %): R2 down 0.27 s, up 0.23; L2 down 0.23, up 0.18 (TODAY.md), and they leave some hundredths before. */
const HIPS_LEAVE = 0.18;

/**
 * **The times** (TIMING.md, seconds from the hips' start; its spread over the clips in brackets). An arm takes no less
 * than 0.24 s for a long way: faster, the body's own inertia (`BodyInertia`) takes it for a jump.
 */
export const MOVEMENTS = {
  // Going down (TIMING.md, "down": clips 35, 42, 43).
  down: {
    zero: HIPS_LEAVE,
    parts: {
      trunk: [{ at: 0.04, lasts: 0.48 }], // starts -0.07-0.20, lasts 0.20-0.77, ends 0.2-0.3 after the hips
      head: [{ at: 0, lasts: 0.3 }], // starts -0.03-0.07, lasts 0.30-0.70
      chest: [{ at: 0.02, lasts: 0.45 }], // with the trunk
      hips: [{ at: 0, lasts: 0.45 }], // 0, lasts 0.37-0.55
      front: [{ at: -0.12, lasts: 0.45 }], // starts -0.20-0, lasts 0.37-0.50
      rear: [{ at: 0, lasts: 0.4, through: 'elbowBack' }, { at: 0.75, lasts: 0.55 }], // the elbow up and back with the hips (clip 43), ahead again while held (clip 42)
    },
  },
  // Coming up (TIMING.md, "up"): the legs, the chest after them, the arms last (clip 43, 4.4-4.6 s).
  up: {
    zero: HIPS_LEAVE,
    parts: {
      trunk: [{ at: 0.05, lasts: 0.3 }], // starts 0, lasts 0.20-0.30, half way 0.07-0.17 after the hips are
      head: [{ at: -0.02, lasts: 0.24 }], // starts -0.03-0, lasts 0.13-0.27
      chest: [{ at: 0.03, lasts: 0.3 }],
      hips: [{ at: 0, lasts: 0.3 }], // 0, lasts 0.07-0.20 (0.35-0.40 in clip 9)
      front: [{ at: -0.05, lasts: 0.4 }], // starts -0.07--0.03, lasts 0.27-0.28; opens last (clip 43)
      rear: [{ at: 0.08, lasts: 0.4 }], // last
    },
  },
  // Into a turn (TIMING.md, "start of a turn"): zero is the stick; the ride's board is on its way 0.2 s after it, as in the clips (0.29-0.33).
  turn: {
    zero: 0,
    parts: {
      trunk: [{ at: 0.06, lasts: 0.5 }], // starts 0-0.13, lasts 0.33-0.67
      head: [{ at: 0.02, lasts: 0.2 }], // starts 0.02-0.13, lasts 0.10 (slower here: from one side to the other in 0.1 s is a jump)
      chest: [{ at: 0.05, lasts: 0.42 }], // shoulders -0.08-0.05 (heels), with the trunk (toes)
      hips: [{ at: 0, lasts: 0.4 }], // 0, lasts 0.22-0.55
      front: [{ at: 0.02, lasts: 0.38 }], // hands start -0.03-0.27, last 0.33-0.40
      rear: [{ at: 0.1, lasts: 0.38 }],
    },
  },
  // The rear arm that ends out behind leaves later, once the chest is down (clip 42, 14.5-14.8 s).
  turnBehind: { rear: [{ at: 0.34, lasts: 0.32 }] },
  // Standing up out of a turn (TIMING.md): zero is the stick let go. The trunk to about half and a short wait, then upright.
  out: {
    zero: 0.02,
    parts: {
      trunk: [{ at: 0.02, lasts: 0.28, part: 0.55 }, { at: 0.38, lasts: 0.38 }], // opens 0, 0.16-0.60; to 40 deg, waits, then upright
      head: [{ at: 0, lasts: 0.3 }],
      chest: [{ at: 0, lasts: 0.4 }],
      hips: [{ at: 0, lasts: 0.4 }], // with the trunk
      front: [{ at: 0.04, lasts: 0.4 }],
      rear: [{ at: 0.24, lasts: 0.26, through: 'leads' }, { at: 0.66, lasts: 0.5 }], // 0.24-0.40 after the trunk, lasts 0.07-0.13, held at shoulder height to the end
    },
  },
} satisfies { down: Movement; up: Movement; turn: Movement; out: Movement; turnBehind: Partial<Movement['parts']> };

/** The way a step's time is for, degrees (the trunk; an arm), and how a shorter one is quicker: 0.3 s for 27 deg, 0.7 s for 50, 1 s for 70 (TIMING.md), about in proportion. */
const WAY = { trunk: 42, head: 30, chest: 20, hips: 12, front: 45, rear: 60 };
const QUICKEST = 0.6;
const SLOWEST = 1.2;
/** No arm step of a long way in less than this, s (see `MOVEMENTS`). */
const ARM_LEAST = 0.24;

/** The channels: every number of `BodyPose`, in a row. */
const CHANNELS = ['trunk.nose', 'trunk.toes', 'head', 'chest', 'hips', 'front.nose', 'front.toes', 'front.reach', 'front.elbow', 'rear.nose', 'rear.toes', 'rear.reach', 'rear.elbow'] as const;
const OWN = Object.fromEntries(PARTS.map((part) => [part, CHANNELS.map((_, i) => i).filter((i) => CHANNELS[i].split('.')[0] === part)])) as Record<BodyPart, number[]>;
const REAR = CHANNELS.indexOf('rear.nose');
/** A rear arm swung further back than this, degrees, is out behind. */
const BEHIND = -40;
/** What a full share is in degrees, for a step's way (`WAY`). */
const DEGREES = CHANNELS.map((name) => ({ head: 35, chest: 24, hips: 14 } as Record<string, number>)[name] ?? (name.endsWith('reach') || name.endsWith('elbow') ? 0 : 1));
/** A shape as its channels in a row (`BodyMoves.take`). */
export const channelsOf = (pose: BodyPose): number[] => [
  pose.trunk.nose, pose.trunk.toes, pose.head, pose.chest, pose.hips,
  pose.front.nose, pose.front.toes, pose.front.reach, pose.front.elbow, pose.rear.nose, pose.rear.toes, pose.rear.reach, pose.rear.elbow,
];
const FLAT = Object.fromEntries(Object.entries(POSES).map(([name, pose]) => [name, channelsOf(pose)])) as Record<keyof typeof POSES, number[]>;
const arm = (pose: ArmPose) => [pose.nose, pose.toes, pose.reach, pose.elbow];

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

type MovementName = 'down' | 'up' | 'turn' | 'out';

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

/** How long a step of `way` degrees takes, s: its table's time for `usual` degrees, shorter ways quicker about in proportion. */
const lastingFor = (lasts: number, way: number, usual: number, least: number) => Math.max(least, lasts * Math.max(QUICKEST, Math.min(SLOWEST, way / usual)));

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
    const movement: Movement = MOVEMENTS[name];
    const steps: readonly Step[] = part === 'rear' && name === 'turn' && wanted[REAR] < BEHIND ? MOVEMENTS.turnBehind.rear : movement.parts[part];
    const size = name === 'out' ? this.turned : name === 'turn' ? turnSize(this.last) : Math.min(1, Math.max(depthOf(this.last), 0));
    const at = own.map((i) => from[i]);
    const plan: ClockStep[][] = own.map(() => []);
    for (const step of steps) {
      const passed = step.through && THROUGH[step.through === 'leads' && !this.through ? 'behind' : step.through];
      const to = own.map((i, n) => {
        if (step.part !== undefined) return from[i] + (wanted[i] - from[i]) * step.part;
        return passed ? wanted[i] + (arm(passed)[n] - wanted[i]) * size : wanted[i];
      });
      const way = Math.hypot(...own.map((i, n) => (to[n] - at[n]) * DEGREES[i]));
      const lasts = lastingFor(step.lasts, way, WAY[part], part === 'front' || part === 'rear' ? ARM_LEAST : 0);
      own.forEach((_, n) => {
        plan[n].push({ at: this.since + movement.zero + step.at, goal: to[n], lasts });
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
    pose.head = v(2);
    pose.chest = v(3);
    pose.hips = v(4);
    for (const [a, i] of [[pose.front, 5], [pose.rear, REAR]] as const) {
      a.nose = v(i);
      a.toes = v(i + 1);
      a.reach = v(i + 2);
      a.elbow = v(i + 3);
    }
    return pose;
  }
}
