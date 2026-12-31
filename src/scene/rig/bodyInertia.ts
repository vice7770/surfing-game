import { Bone, Quaternion, Vector3, type Object3D } from 'three';
import { BoardSpin } from './boardSpin';
import { BONES, type Side } from './humanoidBones';
import { LatePicture, jumped, shorten } from './latePicture';
import { POINT, type RiderVisualState } from './riderVisualState';
import { RIG_SWITCHES } from './stanceBlend';

/**
 * A switch's jump decays with this half-life, s (Holden's critically damped
 * decay): a small one settles in about 0.2 s.
 */
export const INERTIA_HALF_LIFE = 0.05;
/**
 * A large jump decays no faster than a limb can turn, rad/s, and the hips no
 * faster than they travel, m/s: the landing's legs (about 2 rad) swing under
 * the body over about 0.3 s, as the pop-up's reach does (Borgonovo-Santos et
 * al. 2021: 0.48 s), not in a frame.
 */
export const INERTIA_TURN = 6;
export const INERTIA_TRAVEL = 2;
const PACE = { halfLife: INERTIA_HALF_LIFE, turn: INERTIA_TURN, travel: INERTIA_TRAVEL };
/**
 * `?fallStart=slow`: the same in the first `for` s after the feet left the board. Riding, the drawn body stands off the physics' (its shape is the clips',
 * its weight over the feet: the head about 0.3 m over the physics' one, up to 0.6 m); fallen it is drawn on it. Taken out at the pace above, the
 * drawn head came down 0.14 m lower than in free fall in the first 0.1 s and 0.27 m in 0.2 s: the surfer dropped into a heap. At this pace the drawn
 * body falls on from how it rode; its head is still 0.4 m off the physics' one after 0.5 s, where it was 0.1 m
 * (docs/research/fall-body-2026-12-24, "The start of a fall").
 */
export const FALL_START = { for: 0.3, halfLife: 0.45, turn: 2, travel: 0.7 };
/**
 * A bone leaving the path its motion predicts faster than this, rad/s (0.1 rad
 * in a 60 Hz frame: the Compress hand's arm kicked 0.2 rad in a frame), has
 * jumped; the hips faster than this, m/s. Rates, so a display's frame rate does
 * not change what counts as a jump. A steady motion is predicted exactly.
 */
const JUMP_TURN = 6;
const JUMP_TRAVEL = 3;
/**
 * A jump drawn between physics steps spreads over the display frames between
 * them: it may carry on this many frames after it began (a step over three
 * frames at 144 Hz), then the rig's rate is learned again from its motion.
 */
const JUMP_SPREAD = 2;
/**
 * Just after a jump the bone's rate is learned again from its motion; faster than this, rad/s, it isn't motion but a second
 * jump (the quickest arm of the recorded rides turns at 18; `?bodyMoves=clips`).
 */
const SECOND_JUMP = 30;
/**
 * The same for the hips, and what hangs on them, in the water (`?turnOver=together`): the legs go round with the hips there, so a jump taken
 * for the hips' motion threw the feet 2 m round the body in four pictures. Without a jump the hips of the recorded falls turn at 13 at most.
 */
const SECOND_TURN = 15;
/** The body's pelvis point this far, m, from the last frame's: a teleport (a retry, a placement), drawn at once. */
const TELEPORT = 3;
/** A jump that would carry the hips further than this, m, starts over instead (a retry from the water onto a board nearby). */
const FARTHEST = 1.5;
/** A frame shorter than this, s, shows no motion of its own: the rates are measured over the frames since the last measure once those add up to it (`?bodyMoves=clips`). */
const BRIEF = 0.002;
/** A frame longer than this, s (or none), starts over: nothing to blend from. */
const LONGEST_FRAME = 0.25;

const SIDES: readonly Side[] = ['left', 'right'];
/** The bones the rig drives and the inertia blends, parents first: the trunk, the neck and head, and the limbs. */
const BLENDED = [
  BONES.hips, ...BONES.spine, BONES.neck, BONES.head,
  ...SIDES.flatMap((side) => [
    BONES.shoulder[side], BONES.arm[side], BONES.foreArm[side], BONES.hand[side], BONES.upLeg[side], BONES.leg[side], BONES.foot[side], BONES.toe[side],
  ]),
];
const LN2 = Math.log(2);

/** A rotation's vector (axis times angle, rad), the shorter way round. */
function toVector(q: Quaternion, out: Vector3): Vector3 {
  const w = q.w < 0 ? -q.w : q.w;
  const sign = q.w < 0 ? -1 : 1;
  const s = Math.sqrt(Math.max(0, 1 - w * w));
  const angle = 2 * Math.atan2(s, w);
  return s < 1e-9 ? out.set(2 * sign * q.x, 2 * sign * q.y, 2 * sign * q.z) : out.set(q.x, q.y, q.z).multiplyScalar((sign * angle) / s);
}

/** The rotation a vector stands for. */
function fromVector(v: Vector3, out: Quaternion): Quaternion {
  const angle = v.length();
  if (angle < 1e-12) return out.set(v.x / 2, v.y / 2, v.z / 2, 1).normalize();
  const s = Math.sin(angle / 2) / angle;
  return out.set(v.x * s, v.y * s, v.z * s, Math.cos(angle / 2));
}

/**
 * Holden's critically damped decay of an offset `x` with velocity `v` over `dt`
 * at a decay rate `y` (half the damping), in place.
 */
function decay(x: Vector3, v: Vector3, y: number, dt: number): void {
  const j = x.clone().multiplyScalar(y).add(v);
  const e = Math.exp(-y * dt);
  x.addScaledVector(j, dt).multiplyScalar(e);
  v.addScaledVector(j, -y * dt).multiplyScalar(e);
}

interface Track {
  bone: Bone;
  /** A leg's bone; an arm's. */
  leg: boolean;
  arm: boolean;
  /** A joint of the trunk or a leg (`JOINTS`); and the blended bone above: for a joint the one it hangs on, for a limb's the limb's bone above or the hips. */
  joint: boolean;
  above?: Track;
  /** Whether this bone's drawn world rotation is set this frame (a child's walk up to its parent reads it). */
  blended: boolean;
  /** The rig's rotation for the bone this frame (on the board while riding, in the world once fallen), and last frame, and its rate, rad/s. */
  target: Quaternion;
  goal: Quaternion;
  goalRate: Vector3;
  /** The rotation drawn last frame, and its rate. */
  drawn: Quaternion;
  drawnRate: Vector3;
  /** The rig's rotation and the drawn one when the rates were last measured (`BRIEF`). */
  goalMark: Quaternion;
  drawnMark: Quaternion;
  /** The drawn rotation in the world, this frame. */
  world: Quaternion;
  /** The offset from the rig's world rotation to the drawn one (a rotation vector), its rate, and how fast it decays, 1/s. */
  offset: Vector3;
  offsetRate: Vector3;
  decay: number;
  /** Frames since the bone jumped, while its jump may carry on; 0 otherwise. */
  spread: number;
}

const ARMS = new Set<string>([BONES.shoulder, BONES.arm, BONES.foreArm, BONES.hand].flatMap((of) => [of.left, of.right]));
const LEGS = new Set<string>([BONES.upLeg, BONES.leg, BONES.foot, BONES.toe].flatMap((of) => [of.left, of.right]));

/** `?turnOver=together`: in the water these blend against the bone above, not in the world (`BodyInertia`'s `jointed`). */
const JOINTS = new Set<string>([...BONES.spine, BONES.neck, BONES.head, BONES.shoulder.left, BONES.shoulder.right, ...LEGS]);

const scratchQ = new Quaternion();
const scratchQ2 = new Quaternion();
const drawnQ = new Quaternion();
const parentQ = new Quaternion();
const scratchV = new Vector3();
const scratchV2 = new Vector3();
const placeV = new Vector3();
/** How much faster the chest turns than in the picture before, rad/s (`apply`'s `'board'`). */
const kickV = new Vector3();
/** The frame the body blends in this frame: the board's pose while riding, the world's once fallen. */
const frameQ = new Quaternion();
const frameInverse = new Quaternion();
const frameP = new Vector3();
const boardInverse = new Quaternion();

/**
 * The drawn body's switches blended out (the riding-body plan, step 1;
 * Bollo's inertialization, GDC 2018, and Holden's dead blending). After the
 * rig solves, each blended bone that jumped (off the path its last motion
 * predicts, or at a phase change) keeps the jump as an offset that decays, so
 * the drawn bone moves on from where it was; a bone moving smoothly is drawn
 * exactly as the rig solved it. A teleport, or a jump that would carry the
 * body across the sea, starts over. The bones blend whole, not against their
 * parents (an arm's switch decaying joint by joint added up to a forearm
 * turning three times a limb's pace), and on the board while riding, so a
 * board that turns or jumps (a retry nearby, an online surfer corrected) keeps
 * the body standing on it; once fallen, in the world, the fall carried over.
 */
export class BodyInertia {
  private readonly tracks: Track[];
  private readonly byBone = new Map<Bone, Track>();
  private readonly hips: Bone;
  private readonly hipsGoal = new Vector3();
  private readonly hipsGoalRate = new Vector3();
  private readonly hipsDrawn = new Vector3();
  private readonly hipsDrawnRate = new Vector3();
  private readonly hipsOffset = new Vector3();
  private readonly hipsOffsetRate = new Vector3();
  private hipsDecay = 0;
  private hipsSpread = 0;
  private readonly pelvis = new Vector3();
  /** The board as it was in the picture before. */
  private readonly boardWas = { position: new Vector3(), quaternion: new Quaternion() };
  private readonly hipsWorld = new Vector3();
  private readonly hipsGoalMark = new Vector3();
  private readonly hipsDrawnMark = new Vector3();
  private clock = Number.NaN;
  private readonly pictures = new LatePicture();
  /** The time since the rates were last measured, before this frame, s (`BRIEF`). */
  private unmeasured = 0;
  /** A second jump is looked for until then, s (`SECOND_JUMP`): `?bodyMoves=clips`, and a second after it is switched off, as today's arms come back. */
  private secondUntil = -Infinity;
  private phase = '';
  private fallen = false;
  /** In the two-body duck-dive, or climbing back on straight after one (`apply`'s `own`). */
  private diving = false;
  /**
   * `?turnOver=together`, in the water: the trunk's joints and the legs' are kept against the bone above, so a body that rolls
   * over (the hips jump by about half a turn) takes its chest, its head and its legs along. Blended each in the world, bone by bone the shorter
   * way round, the hips and the chest turned over in opposite directions: the waist wrung by up to 180 degrees for up to
   * 0.6 s after a fall and climbing back on, the thighs round in their sockets, the shins round on the knees.
   */
  private jointed = false;
  /** `?fallStart=slow`: when the feet left the board, s, and whether the next picture is the first to show how the fallen body moves. */
  private fellAt = -Infinity;
  private leaving = false;
  private readonly spin = new BoardSpin();
  /** Just started over: the next frame only learns how the pose moves (a jump is measured against that motion). */
  private learning = false;

  constructor(bones: Map<string, Bone>) {
    this.hips = bones.get(BONES.hips)!;
    this.tracks = BLENDED.map((name) => ({
      bone: bones.get(name)!, leg: LEGS.has(name), arm: ARMS.has(name), joint: JOINTS.has(name), blended: false, target: new Quaternion(), goal: new Quaternion(), goalRate: new Vector3(),
      drawn: new Quaternion(), drawnRate: new Vector3(), goalMark: new Quaternion(), drawnMark: new Quaternion(), world: new Quaternion(), offset: new Vector3(), offsetRate: new Vector3(), decay: 0, spread: 0,
    }));
    for (const track of this.tracks) this.byBone.set(track.bone, track);
    for (const track of this.tracks) {
      for (let node = track.bone.parent; node instanceof Bone && !track.above; node = node.parent) {
        const above = this.byBone.get(node);
        if (above && (track.joint || !above.joint)) track.above = above;
      }
    }
  }

  /** Forgets the past: the next frame is drawn as the rig solves it. */
  reset(): void {
    this.clock = Number.NaN;
    this.secondUntil = -Infinity;
  }

  /**
   * After the rig's solve: blends the bones' jumps out, over the time since the last frame (from `state.clock`). `gettingUp`: the rig draws
   * the whole body, or the hips and the legs, on a clock of its own from start to end (`HumanoidRig.gettingUp`): nothing there is a jump,
   * however fast a leg swings under and however slow the pictures come; what was being blended settles. `'board'`: the board is thrown round under a
   * standing surfer (`TopBody.carries`): nor is there one in the hips, the trunk or the legs, and an arm's is what it does off the chest's way.
   */
  apply(state: RiderVisualState, gettingUp?: 'body' | 'legs' | 'board'): void {
    const dt = state.clock - this.clock;
    const lateBy = this.pictures.by(dt);
    // Climbing back on from the water (swim-back), the board slides under the body: its jumps blend in the world, as the
    // swimmer's did, until it lies on the board and moves with it. So they do in the two-body duck-dive (duck-drawn): the
    // body is its own, the board moving under its hands.
    const fallen = state.phase === 'fallen' || state.swim.climbing || state.swim.ducking;
    let fresh = !(dt >= 0 && dt <= LONGEST_FRAME) || state.points[POINT.pelvis].distanceTo(this.pelvis) > TELEPORT;
    this.pelvis.copy(state.points[POINT.pelvis]);
    this.clock = state.clock;
    if (fallen) {
      frameQ.identity();
      frameP.set(0, 0, 0);
    } else {
      frameQ.copy(state.boardQuaternion);
      frameP.copy(state.boardPosition);
    }
    frameInverse.copy(frameQ).invert();
    // The body leaving the board (or climbing back on): what was drawn carries over into the other frame.
    if (!fresh && this.jointed && !fallen) this.changeJoints(false);
    if (!fresh && fallen !== this.fallen) this.changeFrame(state, fallen);
    if (dt > 0) this.spin.turned(state.boardQuaternion, this.boardWas.quaternion, dt);
    this.boardWas.position.copy(state.boardPosition);
    this.boardWas.quaternion.copy(state.boardQuaternion);
    this.fallen = fallen;
    const together = RIG_SWITCHES.turnOver === 'together';
    const jointed = together && fallen;
    if (!fresh && jointed && !this.jointed) this.changeJoints(true);
    this.jointed = jointed;
    // The rig's pose in the frame: the hips' place (the skeleton's parent may be scaled) and every bone's rotation.
    const goal = this.worldHips(this.hipsWorld).sub(frameP).applyQuaternion(frameInverse);
    this.hips.updateMatrixWorld(true);
    for (const track of this.tracks) track.bone.getWorldQuaternion(track.target).premultiply(frameInverse);
    if (jointed) for (let i = this.tracks.length - 1; i >= 0; i -= 1) {
      const { joint, above, target } = this.tracks[i];
      if (joint && above) target.premultiply(scratchQ.copy(above.target).invert());
    }
    const switched = state.phase !== this.phase && !gettingUp;
    this.phase = state.phase;
    // Carried on from where they were drawn, the hips would land this far from the rig's: too far is no switch.
    if (!fresh && dt > 0 && !this.learning) fresh = scratchV.copy(this.hipsDrawn).addScaledVector(this.hipsDrawnRate, dt).distanceTo(goal) > FARTHEST;
    if (fresh) {
      this.start(goal);
      return;
    }
    if (dt === 0) {
      // The clock stands still: draw what was drawn.
      this.draw(this.hipsDrawn);
      return;
    }
    if (this.learning) {
      this.learn(goal, dt);
      return;
    }
    const clips = RIG_SWITCHES.bodyMoves === 'clips';
    if (clips) this.secondUntil = state.clock + 1;
    // A picture that comes this soon after the last shows no motion of its own: a rate over it is noise, and the ones before go on, until
    // the pictures since they were measured add up to enough.
    const span = this.unmeasured + dt;
    const brief = clips && span < BRIEF;
    this.unmeasured = brief ? span : 0;
    // A jump carries on for the same time whatever the pictures' rate, not for as many of them.
    const spreads = clips ? Math.max(1, Math.round(JUMP_SPREAD / 60 / dt)) : JUMP_SPREAD;
    // How far off its path a bone, and the hips, may be before they have jumped.
    const least = clips ? Math.max(dt, BRIEF) : dt;
    if (switched) this.fellAt = state.phase === 'fallen' && RIG_SWITCHES.fallStart === 'slow' ? state.clock : -Infinity;
    const pace = state.clock - this.fellAt < FALL_START.for ? FALL_START : PACE;
    // The picture after the feet left: what was drawn goes on at its own speed against the fallen body's, which only now shows.
    const leaves = this.leaving && !switched && !brief;
    if (switched || leaves) this.leaving = switched && pace === FALL_START;
    const base = (2 * LN2) / pace.halfLife;
    // A late picture, landing and standing: how late, s. What the pose did in the pictures not seen is no jump, and what is left of one began
    // among them, `ago`. Over so long a time the pose's rate is a mean: it is learned from the next picture.
    const late = clips && (state.phase === 'landing' || state.phase === 'standing') ? lateBy : 0;
    const { ago, missed } = jumped(late, Number.NaN);
    // A new phase among them began so long ago, s.
    const begun = switched ? jumped(late, state.clock - state.phaseBegan).ago : 0;
    // The two-body duck-dive draws its own hand-overs (`DIVE_DRAWN`, duck-drawn): its bones follow the physics' body as it
    // moves against the board its hands hold, and none of that is a jump (taken for jumps, the arms' turns as the chest
    // drew down to the hands held them off the rails); nor is the climb back on straight after it, which the rig draws
    // from the dive (the body stops against the board as it joins it, and carried on, the arms swung on past the rails).
    // What was being blended still settles.
    this.diving = state.swim.ducking || (this.diving && state.swim.climbing);
    const own = this.diving || gettingUp === 'body';
    const carried = gettingUp === 'board';
    kickV.set(0, 0, 0);
    for (const track of this.tracks) {
      const { target } = track;
      if (carried && track.arm) for (const rate of [track.goalRate, track.drawnRate]) rate.add(kickV);
      const goalRate = brief ? scratchV.copy(track.goalRate) : toVector(scratchQ.copy(target).multiply(scratchQ2.copy(track.goalMark).invert()), scratchV).divideScalar(span);
      if (carried && !brief && track.bone.name === BONES.spine[2]) kickV.copy(goalRate).sub(track.goalRate);
      // Where the rig's pose would be had it kept its motion: a bone far off that path jumped.
      const predicted = fromVector(scratchV2.copy(track.goalRate).multiplyScalar(dt), scratchQ).multiply(track.goal);
      const off = 2 * Math.acos(Math.min(1, Math.abs(predicted.dot(target))));
      // Just after a jump its rate is the jump's: the jump may carry on (drawn over the frames between two steps),
      // else the rig's rate is learned again from its motion.
      const after = track.spread > 0;
      const continuing = after && track.spread <= spreads && goalRate.distanceTo(track.goalRate) > JUMP_TURN;
      // Taken for its motion, a second jump (an arm thrown over and back as the surfer falls) was carried on: three pictures of
      // an arm there and back again. A rate kept from before that is as fast is none to keep: against it a pose standing still would jump
      // again every third picture, and the chest spun on for seconds.
      const jump = jointed && (track.joint || track.bone === this.hips) ? SECOND_TURN : SECOND_JUMP;
      const second = after && !continuing && state.clock < this.secondUntil && goalRate.distanceTo(track.goalRate) > jump && track.goalRate.length() < jump;
      if (!brief) track.spread = continuing ? track.spread + 1 : 0;
      // Late, and no further off its path than it may have gone unseen: it has not jumped, and goes on as it did (a foot still swinging in).
      const unseen = late > 0 && off <= INERTIA_TURN * missed;
      if (!own && !(gettingUp && !carried && track.leg) && !(carried && !track.arm && off <= SECOND_JUMP * least) && !unseen && (switched || leaves || continuing || second || (!after && off > JUMP_TURN * least))) {
        // The drawn bone carries on from where it was: the offset takes the jump. A jump breaks the pose, not its
        // motion: the rig's pose keeps the rate it had (this frame's rate is the jump itself).
        if (!leaves || goalRate.length() > JUMP_TURN) goalRate.copy(track.goalRate);
        const onward = fromVector(scratchV2.copy(track.drawnRate).multiplyScalar(dt - ago), scratchQ).multiply(track.drawn);
        toVector(onward.multiply(scratchQ2.copy(target).invert()), track.offset);
        if (together && !track.joint) this.wayRound(track);
        if (late > 0) shorten(track.offset, INERTIA_TURN * missed, off);
        track.offsetRate.copy(track.drawnRate).sub(goalRate);
        track.decay = Math.min(base, (Math.E * pace.turn) / Math.max(1e-6, track.offset.length()));
        if (!continuing) track.spread = 1;
      } else {
        decay(track.offset, track.offsetRate, track.decay || base, dt - begun);
        // As on time: a new phase sets the pace of what is left anew.
        if (begun > 0) {
          track.decay = Math.min(base, (Math.E * pace.turn) / Math.max(1e-6, track.offset.length()));
          decay(track.offset, track.offsetRate, track.decay, begun);
        }
      }
      if (late > 0) track.spread = spreads + 1;
      track.goal.copy(target);
      track.goalRate.copy(goalRate);
      const drawn = fromVector(track.offset, drawnQ).multiply(target);
      track.drawn.copy(drawn);
      if (brief) continue;
      toVector(scratchQ.copy(drawn).multiply(scratchQ2.copy(track.drawnMark).invert()), track.drawnRate).divideScalar(span);
      track.goalMark.copy(target);
      track.drawnMark.copy(drawn);
    }
    const goalRate = brief ? scratchV.copy(this.hipsGoalRate) : scratchV.copy(goal).sub(this.hipsGoalMark).divideScalar(span);
    const off = scratchV2.copy(this.hipsGoal).addScaledVector(this.hipsGoalRate, dt).distanceTo(goal);
    const after = this.hipsSpread > 0;
    const continuing = after && this.hipsSpread <= spreads && goalRate.distanceTo(this.hipsGoalRate) > JUMP_TRAVEL;
    if (!brief) this.hipsSpread = continuing ? this.hipsSpread + 1 : 0;
    if (!own && !gettingUp && (switched || leaves || continuing || (!after && off > JUMP_TRAVEL * least))) {
      if (!leaves) goalRate.copy(this.hipsGoalRate);
      this.hipsOffset.copy(this.hipsDrawn).addScaledVector(this.hipsDrawnRate, dt - ago).sub(goal);
      if (late > 0) shorten(this.hipsOffset, INERTIA_TRAVEL * missed, off);
      this.hipsOffsetRate.copy(this.hipsDrawnRate).sub(goalRate);
      this.hipsDecay = Math.min(base, (Math.E * pace.travel) / Math.max(1e-6, this.hipsOffset.length()));
      if (!continuing) this.hipsSpread = 1;
    } else {
      decay(this.hipsOffset, this.hipsOffsetRate, this.hipsDecay || base, dt);
    }
    if (late > 0) this.hipsSpread = spreads + 1;
    this.hipsGoal.copy(goal);
    this.hipsGoalRate.copy(goalRate);
    const drawn = scratchV2.copy(goal).add(this.hipsOffset);
    if (!brief) {
      this.hipsDrawnRate.copy(drawn).sub(this.hipsDrawnMark).divideScalar(span);
      this.hipsGoalMark.copy(goal);
      this.hipsDrawnMark.copy(drawn);
    }
    this.hipsDrawn.copy(drawn);
    this.draw(drawn);
  }

  /** `?turnOver=together`: a limb that jumped by about half a turn goes round the way the hips (or the limb's bone above) went. */
  private wayRound(track: Track): void {
    const angle = track.offset.length();
    if (!track.above || angle < 1e-3) return;
    const other = scratchV2.copy(track.offset).multiplyScalar(1 - (2 * Math.PI) / angle);
    if (other.distanceToSquared(track.above.offset) < track.offset.distanceToSquared(track.above.offset)) track.offset.copy(other);
  }

  /** The joints from the frame onto the bone above (`on`), or back: where they were drawn and how they turned carry over. */
  private changeJoints(on: boolean): void {
    const order = on ? [...this.tracks].reverse() : this.tracks;
    for (const track of order) {
      const { above } = track;
      if (!track.joint || !above) continue;
      for (const [of, by] of [[track.goalRate, above.goalRate], [track.drawnRate, above.drawnRate]] as const) {
        const turn = scratchQ.copy(of === track.goalRate ? above.goal : above.drawn);
        if (on) of.sub(by).applyQuaternion(turn.invert());
        else of.applyQuaternion(turn).add(by);
      }
      for (const key of ['goal', 'drawn', 'goalMark', 'drawnMark'] as const) {
        const turn = scratchQ.copy(above[key]);
        track[key].premultiply(on ? turn.invert() : turn);
      }
      toVector(scratchQ.copy(track.drawn).multiply(scratchQ2.copy(track.goal).invert()), track.offset);
      track.offsetRate.copy(track.drawnRate).sub(track.goalRate);
      track.decay = Math.min((2 * LN2) / INERTIA_HALF_LIFE, (Math.E * INERTIA_TURN) / Math.max(1e-6, track.offset.length()));
    }
  }

  /**
   * Poses the skeleton as drawn: the hips at `hips` in the frame, and each
   * blended bone at its drawn rotation, parents first; a bone between (a
   * clavicle) keeps the rig's turn against its drawn parent.
   */
  private draw(hips: Vector3): void {
    for (const track of this.tracks) track.blended = false;
    for (const track of this.tracks) {
      track.world.copy(this.jointed && track.joint && track.above ? track.above.world : frameQ).multiply(track.drawn);
      this.drawnWorld(track.bone.parent, parentQ);
      track.bone.quaternion.copy(parentQ.invert().multiply(track.world));
      track.blended = true;
    }
    this.placeHips(placeV.copy(hips).applyQuaternion(frameQ).add(frameP));
  }

  /**
   * Moves the tracks from the board's frame into the world's (`toWorld`), by the
   * board as it was when they were drawn (it may turn by 40 degrees a picture
   * under a surfer who falls), or back, onto the board as it is now; with its
   * motion (its turn left out, except by `?fallStart=slow` as the feet leave: at 5 to 10 rad/s under a surfer who hardly moved, it threw the drawn body round).
   */
  private changeFrame(state: RiderVisualState, toWorld: boolean): void {
    const position = toWorld ? this.boardWas.position : state.boardPosition;
    const board = toWorld ? this.boardWas.quaternion : state.boardQuaternion;
    boardInverse.copy(board).invert();
    const turn = toWorld ? board : boardInverse;
    for (const track of this.tracks) {
      for (const of of [track.goal, track.drawn, track.goalMark, track.drawnMark]) of.premultiply(turn);
      for (const vector of [track.goalRate, track.drawnRate, track.offset, track.offsetRate]) vector.applyQuaternion(turn);
    }
    for (const place of [this.hipsGoal, this.hipsDrawn, this.hipsGoalMark, this.hipsDrawnMark]) {
      if (toWorld) place.applyQuaternion(board).add(position);
      else place.sub(position).applyQuaternion(boardInverse);
    }
    if (toWorld && state.phase === 'fallen' && RIG_SWITCHES.fallStart === 'slow') {
      // What rode on a turning board turned with it, and went round with it.
      for (const track of this.tracks) for (const rate of [track.goalRate, track.drawnRate]) rate.add(this.spin.rate);
      for (const [place, rate] of [[this.hipsGoal, this.hipsGoalRate], [this.hipsDrawn, this.hipsDrawnRate]]) this.spin.carry(place, position, rate, board);
    }
    for (const rate of [this.hipsGoalRate, this.hipsDrawnRate]) {
      if (toWorld) rate.applyQuaternion(board).add(state.boardVelocity);
      else rate.sub(state.boardVelocity).applyQuaternion(boardInverse);
    }
    this.hipsOffset.applyQuaternion(turn);
    this.hipsOffsetRate.applyQuaternion(turn);
  }

  /** A node's world rotation as drawn this frame: a blended bone's own, or the rig's turn on its drawn parent. */
  private drawnWorld(node: Object3D | null, out: Quaternion): Quaternion {
    if (!node) return out.identity();
    const track = node instanceof Bone ? this.byBone.get(node) : undefined;
    if (track?.blended) return out.copy(track.world);
    if (!(node instanceof Bone) || !(node.parent instanceof Bone)) return node.getWorldQuaternion(out);
    return this.drawnWorld(node.parent, out).multiply(node.quaternion);
  }

  /** The hips' place in the world, as the rig set it. */
  private worldHips(out: Vector3): Vector3 {
    out.copy(this.hips.position);
    if (this.hips.parent) {
      this.hips.parent.updateMatrixWorld(true);
      this.hips.parent.localToWorld(out);
    }
    return out;
  }

  /** Puts the hips at a place in the world, and the skeleton under them. */
  private placeHips(world: Vector3): void {
    this.hips.position.copy(world);
    if (this.hips.parent) this.hips.parent.worldToLocal(this.hips.position);
    this.hips.updateMatrixWorld(true);
  }

  /** Draws the rig's pose as it is, and learns its motion from the frame before. */
  private learn(hips: Vector3, dt: number): void {
    this.learning = false;
    for (const track of this.tracks) {
      toVector(scratchQ.copy(track.target).multiply(scratchQ2.copy(track.goal).invert()), track.goalRate).divideScalar(dt);
      track.drawnRate.copy(track.goalRate);
      for (const of of [track.goal, track.drawn, track.goalMark, track.drawnMark]) of.copy(track.target);
    }
    this.hipsGoalRate.copy(hips).sub(this.hipsGoal).divideScalar(dt);
    this.hipsDrawnRate.copy(this.hipsGoalRate);
    this.unmeasured = 0;
    for (const of of [this.hipsGoal, this.hipsDrawn, this.hipsGoalMark, this.hipsDrawnMark]) of.copy(hips);
  }

  /** Draws the rig's pose as it is; the next frame learns its motion. */
  private start(hips: Vector3): void {
    this.learning = true;
    this.fellAt = -Infinity;
    this.leaving = false;
    for (const track of this.tracks) {
      for (const of of [track.goal, track.drawn, track.goalMark, track.drawnMark]) of.copy(track.target);
      track.goalRate.set(0, 0, 0);
      track.drawnRate.set(0, 0, 0);
      track.offset.set(0, 0, 0);
      track.offsetRate.set(0, 0, 0);
      track.decay = 0;
      track.spread = 0;
    }
    this.hipsSpread = 0;
    this.unmeasured = 0;
    for (const of of [this.hipsGoal, this.hipsDrawn, this.hipsGoalMark, this.hipsDrawnMark]) of.copy(hips);
    this.hipsGoalRate.set(0, 0, 0);
    this.hipsDrawnRate.set(0, 0, 0);
    this.hipsOffset.set(0, 0, 0);
    this.hipsOffsetRate.set(0, 0, 0);
    this.hipsDecay = 0;
  }
}
