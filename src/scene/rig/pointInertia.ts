import { Quaternion, Vector3 } from 'three';
import { LatePicture, jumped, shorten } from './latePicture';
import { POINT, type RiderVisualState } from './riderVisualState';
import { RIG_SWITCHES } from './stanceBlend';

/**
 * A drawn point's jump decays with this half-life, s (Holden's critically
 * damped decay), and no faster than this, m/s: the landing's feet (about 0.85 m
 * from the lying legs to the stance) come under the body over about half a
 * second, as the pop-up's reach does (Borgonovo-Santos et al. 2021: 0.48 s).
 */
export const POINT_INERTIA_HALF_LIFE = 0.05;
export const POINT_INERTIA_TRAVEL = 2;
/**
 * A point leaving the path its motion predicts faster than this, m/s, has
 * jumped. A limb turning back is no jump: a hand reverses by about 1.2 m/s
 * within a step in a rail change, and an online surfer's poses, joined every
 * 50 ms, turn the hand by as much; the pops are 15–50 m/s.
 */
const JUMP = 3;
/**
 * A jump drawn between physics steps spreads over the display frames between
 * them: it may carry on this many frames after it began (a step over three
 * frames at 144 Hz), then the point's rate is learned again from its motion.
 */
const JUMP_SPREAD = 2;
/** The picture after a late one (`?bodyMoves=clips`): what the point did in that one was a mean, so its rate is learned anew, and only a pop, faster than this from it, m/s, is a jump. */
const AFTER_LATE = JUMP_SPREAD + 2;
const POP = 10;
/** Riding with `?bodyMoves=clips`: a picture as long as a physics step, s, takes a jump in whole, so it carries on only in shorter ones, and only while the point still goes that fast. */
const STEP_LONG = 1 / 60;
/** The pelvis point this far, m, from the last frame's: a teleport, drawn at once. */
const TELEPORT = 3;
/**
 * A jump that would carry a point further than this, m, starts over instead
 * (a retry from the water back onto a board nearby): the landing's feet, the
 * farthest a switch moves one, come about 0.85 m.
 */
const FARTHEST = 1.5;
/** A frame longer than this, s (or none), starts over. */
const LONGEST_FRAME = 0.25;
const LN2 = Math.log(2);

interface Track {
  goal: Vector3;
  goalRate: Vector3;
  drawn: Vector3;
  drawnRate: Vector3;
  offset: Vector3;
  offsetRate: Vector3;
  decay: number;
  /** The physics' place in the world last frame, and its rate, m/s. */
  place: Vector3;
  placeRate: Vector3;
  /** Frames since the point jumped, while its jump may carry on; 0 otherwise. */
  spread: number;
}

const scratch = new Vector3();
const scratch2 = new Vector3();
const inverse = new Quaternion();

/** Holden's critically damped decay of an offset `x` with velocity `v` over `dt` at a decay rate `y`, in place. */
function decay(x: Vector3, v: Vector3, y: number, dt: number): void {
  const j = scratch2.copy(x).multiplyScalar(y).add(v);
  const e = Math.exp(-y * dt);
  x.addScaledVector(j, dt).multiplyScalar(e);
  v.addScaledVector(j, -y * dt).multiplyScalar(e);
}

/**
 * The physics' drawn points blended where they jump (the riding-body plan,
 * step 1): the landing's feet coming off the lying legs, a hand going to the
 * water, a posture's shift mid-transition. Before the rig solves, each of the
 * seven points that left its predicted path (or all of them at a phase change)
 * keeps the jump as an offset that decays, on the board while riding (where a
 * standing body is still) and in the world once fallen (the fall carries over).
 * A point moving smoothly is left as it is; a teleport, or a jump that would
 * carry the body across the sea, starts over. The landing's feet are not
 * blended: the rig swings them onto the deck (the animation-realism plan's
 * phase 3), nor are the feet climbing back on (phase 4: swung over the rail).
 * On the board a point has jumped only if it left its path in the world too (`?bodyMoves=clips`, `BodyInertia`): a board that jerks under a
 * body going steadily on is no jump of the body.
 */
export class PointInertia {
  private readonly tracks: Track[] = Array.from({ length: 7 }, () => ({
    goal: new Vector3(), goalRate: new Vector3(), drawn: new Vector3(), drawnRate: new Vector3(),
    offset: new Vector3(), offsetRate: new Vector3(), decay: 0, place: new Vector3(), placeRate: new Vector3(), spread: 0,
  }));
  private clock = Number.NaN;
  private phase = '';
  private fallen = false;
  private learning = false;
  private readonly pelvis = new Vector3();
  /** The board as it was in the picture before. */
  private readonly boardWas = { position: new Vector3(), quaternion: new Quaternion() };
  private readonly pictures = new LatePicture();

  reset(): void {
    this.clock = Number.NaN;
  }

  /**
   * Moves the tracks from the board's frame into the world's (`toWorld`), by the board as it was when they were drawn (it may turn by 40 degrees a
   * picture under a surfer who falls), or back, onto the board as it is now; with its motion.
   */
  private changeFrame(state: RiderVisualState, toWorld: boolean): void {
    const { boardVelocity } = state;
    const position = toWorld ? this.boardWas.position : state.boardPosition;
    const quaternion = toWorld ? this.boardWas.quaternion : state.boardQuaternion;
    for (const track of this.tracks) {
      for (const place of [track.goal, track.drawn]) {
        if (toWorld) place.applyQuaternion(quaternion).add(position);
        else place.sub(position).applyQuaternion(inverse);
      }
      for (const rate of [track.goalRate, track.drawnRate]) {
        if (toWorld) rate.applyQuaternion(quaternion).add(boardVelocity);
        else rate.sub(boardVelocity).applyQuaternion(inverse);
      }
    }
  }

  /** Blends the jumps out of `state.points`, in place, over the time since the last frame (`state.clock`). */
  apply(state: RiderVisualState): void {
    const dt = state.clock - this.clock;
    const lateBy = this.pictures.by(dt);
    // Climbing back on from the water (swim-back), the board slides under the body: its jumps blend in the world, as the
    // swimmer's did, until it lies on the board and moves with it. So they do in the two-body duck-dive (duck-drawn): the
    // body is its own, the board moving under its hands.
    const fallen = state.phase === 'fallen' || state.swim.climbing || state.swim.ducking;
    let fresh = !(dt >= 0 && dt <= LONGEST_FRAME) || state.points[POINT.pelvis].distanceTo(this.pelvis) > TELEPORT;
    this.pelvis.copy(state.points[POINT.pelvis]);
    this.clock = state.clock;
    // Riding, the points on the board; fallen, in the world.
    inverse.copy(state.boardQuaternion).invert();
    // The body leaving the board (or climbing back on): what was drawn carries over into the other frame, moving on
    // with the board's motion, so the fall blends like any other switch.
    if (!fresh && fallen !== this.fallen) this.changeFrame(state, fallen);
    this.boardWas.position.copy(state.boardPosition);
    this.boardWas.quaternion.copy(state.boardQuaternion);
    const climbedOn = this.fallen && !fallen;
    this.fallen = fallen;
    const switched = state.phase !== this.phase;
    this.phase = state.phase;
    const toFrame = (point: Vector3, out: Vector3) => (fallen ? out.copy(point) : out.copy(point).sub(state.boardPosition).applyQuaternion(inverse));
    const fromFrame = (point: Vector3, out: Vector3) => (fallen ? out.copy(point) : out.copy(point).applyQuaternion(state.boardQuaternion).add(state.boardPosition));
    // Carried on from where it was drawn, a point would land this far from the physics' place: too far is no switch.
    if (!fresh && dt > 0 && !this.learning) {
      fresh = state.points.some((point, i) => {
        const track = this.tracks[i];
        return scratch2.copy(track.drawn).addScaledVector(track.drawnRate, dt).distanceTo(toFrame(point, scratch)) > FARTHEST;
      });
    }
    if (fresh) {
      this.learning = true;
      state.points.forEach((point, i) => {
        const track = this.tracks[i];
        toFrame(point, track.goal);
        track.place.copy(point);
        track.placeRate.set(0, 0, 0);
        track.drawn.copy(track.goal);
        track.goalRate.set(0, 0, 0);
        track.drawnRate.set(0, 0, 0);
        track.offset.set(0, 0, 0);
        track.offsetRate.set(0, 0, 0);
        track.decay = 0;
        track.spread = 0;
      });
      return;
    }
    if (dt === 0) {
      state.points.forEach((point, i) => fromFrame(this.tracks[i].drawn, point));
      return;
    }
    if (this.learning) {
      this.learning = false;
      state.points.forEach((point, i) => {
        const track = this.tracks[i];
        const goal = toFrame(point, scratch);
        track.goalRate.copy(goal).sub(track.goal).divideScalar(dt);
        track.placeRate.copy(point).sub(track.place).divideScalar(dt);
        track.place.copy(point);
        track.drawnRate.copy(track.goalRate);
        track.goal.copy(goal);
        track.drawn.copy(goal);
      });
      return;
    }
    const base = (2 * LN2) / POINT_INERTIA_HALF_LIFE;
    const clips = RIG_SWITCHES.bodyMoves === 'clips';
    const own = clips && state.phase === 'standing' && !switched;
    // On the board a jump has to be one in the world too.
    const both = clips && !fallen;
    // A late picture, landing and standing: how late, s. What the ride did in the pictures not seen is no jump, and its rate is learned from
    // the next one (`BodyInertia.apply`).
    const late = clips && (state.phase === 'landing' || state.phase === 'standing') ? lateBy : 0;
    const { ago, missed } = jumped(late, switched ? state.clock - state.phaseBegan : Number.NaN);
    state.points.forEach((point, i) => {
      const track = this.tracks[i];
      const goal = toFrame(point, scratch);
      const goalRate = new Vector3().copy(goal).sub(track.goal).divideScalar(dt);
      const onBoard = new Vector3().copy(track.goal).addScaledVector(track.goalRate, dt).distanceTo(goal);
      const placeRate = new Vector3().copy(point).sub(track.place).divideScalar(dt);
      const changed = placeRate.distanceTo(track.placeRate);
      const off = both ? Math.min(onBoard, changed * dt) : onBoard;
      track.place.copy(point);
      // Just after a jump its rate is the jump's: the jump may carry on (drawn over the frames between two steps),
      // else the point's rate is learned again from its motion.
      const after = track.spread > 0;
      const continuing = after && track.spread <= JUMP_SPREAD && (!both || changed > JUMP) && (own ? goalRate.length() > JUMP && dt < 0.95 * STEP_LONG : goalRate.distanceTo(track.goalRate) > JUMP);
      const popped = track.spread === AFTER_LATE && goalRate.distanceTo(track.goalRate) > POP && (!both || changed > POP);
      track.spread = continuing ? track.spread + 1 : 0;
      // The landing's feet are the rig's to swing (`HumanoidRig.swingFeet`, the animation-realism plan's phase 3: they
      // plant, not slide): taken as they are, at rest on the board, so none of the jump glides on into standing.
      // So are the feet back on the board after a climb (the animation-realism plan's phase 4: the rig swings them on
      // over the rail from where they were).
      const planted = switched && (state.phase === 'landing' || climbedOn) && (i === POINT.leftFoot || i === POINT.rightFoot);
      if (planted) {
        goalRate.set(0, 0, 0);
        track.offset.set(0, 0, 0);
        track.offsetRate.set(0, 0, 0);
        track.decay = 0;
        track.spread = 0;
      } else if (switched || continuing || popped || (!after && off > JUMP * dt)) {
        goalRate.copy(track.goalRate);
        placeRate.copy(track.placeRate);
        // A slow picture takes in several steps, the jump at any of them: as if at the middle one.
        const settled = own ? Math.max(0, dt - STEP_LONG) / 2 : ago;
        track.offset.copy(track.drawn).addScaledVector(track.drawnRate, dt - settled).sub(goal);
        if (late > 0) shorten(track.offset, POINT_INERTIA_TRAVEL * missed, off);
        track.offsetRate.copy(track.drawnRate).sub(goalRate);
        track.decay = Math.min(base, (Math.E * POINT_INERTIA_TRAVEL) / Math.max(1e-6, track.offset.length()));
        if (settled > 0) decay(track.offset, track.offsetRate, track.decay, settled);
        if (!continuing) track.spread = 1;
      } else {
        decay(track.offset, track.offsetRate, track.decay || base, dt);
      }
      if (late > 0) track.spread = AFTER_LATE;
      track.goal.copy(goal);
      track.goalRate.copy(goalRate);
      track.placeRate.copy(placeRate);
      const drawn = goalRate.copy(goal).add(track.offset);
      if (planted) track.drawnRate.set(0, 0, 0);
      else track.drawnRate.copy(drawn).sub(track.drawn).divideScalar(dt);
      track.drawn.copy(drawn);
      fromFrame(drawn, point);
    });
  }
}
