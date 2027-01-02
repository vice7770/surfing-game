import { Quaternion, Vector3 } from 'three';
import { CROUCH_DEPTH } from '../../physics/AttachedRider';
import type { StanceName } from '../../physics/riderPosture';
import { STANDING_PELVIS, pelvisOverDeck } from './posturePoints';
import { POINT, type RiderVisualState } from './riderVisualState';

/**
 * The weight goes onto the back foot as the pelvis, level, sits from SNAP_FROM
 * to SNAP_FULL of the stance behind its middle (the snap; the top-turn plan):
 * the body rides upright, so riding level it sits over the middle, with the
 * weight fully back (S) 31 % behind, and climbing the face nose-up it sits
 * back over the tail whatever the weight (read along the pitched board).
 */
export const SNAP_FROM = -0.05;
export const SNAP_FULL = -0.3;
/**
 * The drawing's dev switches, set once by the page (`PhysicalMode`): every rider drawn on this page reads them alike,
 * the player's and other players'. `snapArms: 'old'` (`?snapArms=old`): Snap drawn as before snap-carve (its arms, and
 * the tube's pose for a deep Snap: `HumanoidRig`'s `RIG_DETAIL.snapArms`, `StageBlend`'s tube).
 */
export const RIG_SWITCHES: RigSwitches = {};
/**
 * `snapArms: 'old'` as above. The turning body (2026-11-10, the owner's "the movement of the surfer is very off"; the
 * study in docs/research/turn-body-2026-11-10), each opt-in and drawn only:
 * - `turnTrunk: 'lean'` (`?turnTrunk=lean`): in a turn the trunk leans with the physics' lean line, not folded over the toes.
 *   `'into'` (set by `?flows=three` only): the same, from the stick's look (`turnLead`) before the board turns, and in
 *   the deep Crouch too (see `HumanoidRig`'s `turnBody`).
 * - `turnLead: 'on'` (`?turnLead=on`): the stick (`RiderVisualState.steer`) turns the head, then the chest, then the hips,
 *   and starts the turn's pose, before the board comes round. Another player's stick is not on the wire (0): as before.
 * - `cutbackHand: 'back'` (`?cutbackHand=back`): in a frontside cutback the back hand reaches for the water, the front arm
 *   points where the board goes.
 * `?turnBody=on` sets all three (`turnBodySwitches`).
 * - `twistHips: 'whole'` (set with `?rider=new`, the new surfer's step 3.2e): the hips turn against the board by the whole
 *   twist, as the chest does: the physics' twist is the pelvis, trunk, arms and head turning as one on the legs.
 * - `trunk: 'mass'` (set by `?trunk=mass` **with** `?rider=new`, step 3.5h): standing, the rig adds **no fold of its
 *   own**. The physics' hip rotor folds the trunk and moves its mass with it (`AttachedRiderOptions.trunk`), and the
 *   pelvis, torso and head of `state.points` already carry that fold into `up` and `chestUp` - so the drawn trunk is
 *   the physical trunk, one angle read by both, and `poseHinge`'s `backForMass` never fires, which leaves exactly one
 *   mass-position correction and one owner of it. Without `?rider=new` there is no rotor to read, so the switch is
 *   not set and the drawing is unchanged.
 * - `bodyMoves: 'clips'` (`?bodyMoves=clips`): standing, the player's own drawn upper body moves as the surfers in the
 *   owner's clips do (docs/superpowers/specs/2026-12-23-human-movement-design.md): a resting hand never pulls the trunk
 *   (`RiderVisualState.touch`). Drawn only; another player's surfer, whose buttons aren't on the wire, as before.
 * - `restPose: 'tall'` (`?restPose=tall`, to compare): with `bodyMoves`, the surfer rests as before 2026-12-25, tall and nearly upright (`bodyMoves.ts`'s `POSES.normal`), not folded over the
 *   feet with the knees bent (`POSES.rest`).
 * - `fallUp: 'on'` (`?fallUp=on`): fallen, the body is drawn with its head where the physics' head is. The trunk is drawn turned toward upright over
 *   a physics' body that floats flat, about the pelvis: the head stood up to 0.4 m over the one that breathes. Thrown off
 *   with the hands on the deck, they let go with the body.
 * - `fallBody: 'muscles'` (`?fallBody=muscles`): fallen, the drawn limbs follow the physics' parts, bent as they are bent, the chest facing where theirs
 *   does; the reflexes drawn over a body without muscles (the shield, the tuck, the ball, the arms overhead) rest, the muscles do them.
 * - `backShape: 'human'` (`?backShape=human`): the back keeps the surfer's own curve, where every pose had laid its joints
 *   on one straight line, and rounds as the body folds (`backShape.ts`). Drawn only; every surfer this page draws.
 * - `duckDrawn: 'trail'` (`?duckDrawn=trail`): the player's duck-dive drawn as a surfer does it, the free leg trailing, the palms on the
 *   rails (`diveTrail.ts`), where the drawing had pointed each limb at the physics' loose points. Drawn only.
 * - `fallStart: 'slow'` (`?fallStart=slow`): as the feet leave the board the drawn body falls on from how it rode and comes onto the physics' body over about a
 *   second (`BodyInertia`'s `FALL_START`), not pulled down onto it in 0.15 s. Drawn only; every surfer this page draws.
 * - `turnOver: 'together'` (`?turnOver=together`, and with `?surfers=new` unless `?turnOver=old`): fallen or climbing back
 *   on, a body that rolls over is blended the same way round in every bone (`BodyInertia`): the hips and the chest turned
 *   over in opposite directions. Drawn only; every surfer this page draws.
 * - `topBody: 'on'` (`?topBody=on`): in a turn whose board has gone steeply up the wave, 14 to 20 degrees and more, the drawn hips go with the physics' own, where the
 *   motion filter had left them behind, the feet stay on the board (`topBody.ts`), and the body takes clip 53's shape with the Snap's button held too (`lipTurn.ts`). Drawn only; every surfer this page draws.
 * - `deepBody: 'on'` (`?deepBody=on`): in a deep turn the drawn inside hand and its elbow stay out of the water beside the board, on it where the ride's own hand is, and the knees as far as the hips turn (`deepBody.ts`).
 *   Drawn only; the page's own surfer, whose water it knows (`RiderVisualState.water`).
 * - `turnStretch: 'long'` (`?turnStretch=long`, with `bodyMoves`): in a long turn back the drawn body is laid out in one line with both arms long, and the front arm thrown out to where the board goes, by the board's own turn (`stretchTurn.ts`).
 *   Drawn only.
 */
export interface RigSwitches { turnStretch?: 'long'; deepBody?: 'on'; topBody?: 'on'; fallStart?: 'slow'; bodyMoves?: 'clips'; restPose?: 'tall'; backShape?: 'human'; turnOver?: 'together'; fallUp?: 'on'; fallBody?: 'muscles'; snapArms?: 'old'; turnTrunk?: 'lean' | 'into'; turnLead?: 'on'; cutbackHand?: 'back'; twistHips?: 'whole'; trunk?: 'mass'; duckDrawn?: 'trail' }

/** The turning body's switches from a page's address (`RIG_SWITCHES`); `enabled` false (the dev tools off), none. */
export function turnBodySwitches(search: string, enabled = true): Pick<RigSwitches, 'turnTrunk' | 'turnLead' | 'cutbackHand'> {
  if (!enabled) return {};
  const params = new URLSearchParams(search);
  const is = (name: string, value: string) => params.get(name)?.trim().toLowerCase() === value;
  const all = is('turnBody', 'on');
  return {
    ...(all || is('turnTrunk', 'lean') ? { turnTrunk: 'lean' as const } : {}),
    ...(all || is('turnLead', 'on') ? { turnLead: 'on' as const } : {}),
    ...(all || is('cutbackHand', 'back') ? { cutbackHand: 'back' as const } : {}),
  };
}
/** `?bodyMoves=clips` from a page's address (`RIG_SWITCHES.bodyMoves`); `enabled` false (the dev tools off), none. */
export function bodyMovesSwitch(search: string, enabled = true): Pick<RigSwitches, 'bodyMoves'> {
  return enabled && new URLSearchParams(search).get('bodyMoves')?.trim().toLowerCase() === 'clips' ? { bodyMoves: 'clips' } : {};
}
/** `?restPose=tall` from a page's address (`RIG_SWITCHES.restPose`); `enabled` false (the dev tools off), none. */
export function restPoseSwitch(search: string, enabled = true): Pick<RigSwitches, 'restPose'> {
  return enabled && new URLSearchParams(search).get('restPose')?.trim().toLowerCase() === 'tall' ? { restPose: 'tall' } : {};
}
/** `?backShape=human` from a page's address (`RIG_SWITCHES.backShape`); `enabled` false (the dev tools off), none. */
export function backShapeSwitch(search: string, enabled = true): Pick<RigSwitches, 'backShape'> {
  return enabled && new URLSearchParams(search).get('backShape')?.trim().toLowerCase() === 'human' ? { backShape: 'human' } : {};
}
/** `?duckDrawn=trail` from a page's address (`RIG_SWITCHES.duckDrawn`; its `old` is `PhysicalMode`'s own); `enabled` false (the dev tools off), none. */
export function duckDrawnSwitch(search: string, enabled = true): Pick<RigSwitches, 'duckDrawn'> {
  return enabled && new URLSearchParams(search).get('duckDrawn')?.trim().toLowerCase() === 'trail' ? { duckDrawn: 'trail' } : {};
}
/** `?fallStart=slow` from a page's address (`RIG_SWITCHES.fallStart`); `enabled` false (the dev tools off), none. */
export function fallStartSwitch(search: string, enabled = true): Pick<RigSwitches, 'fallStart'> {
  return enabled && new URLSearchParams(search).get('fallStart')?.trim().toLowerCase() === 'slow' ? { fallStart: 'slow' } : {};
}
/** `?turnOver=together`, or `?surfers=new` without `?turnOver=old` (`RIG_SWITCHES.turnOver`); `enabled` false (the dev tools off), none. */
export function turnOverSwitch(search: string, enabled = true): Pick<RigSwitches, 'turnOver'> {
  if (!enabled) return {};
  const params = new URLSearchParams(search);
  const asked = params.get('turnOver')?.trim().toLowerCase();
  return asked === 'together' || (asked !== 'old' && params.get('surfers')?.trim().toLowerCase() === 'new') ? { turnOver: 'together' } : {};
}
/** `?topBody=on` from a page's address (`RIG_SWITCHES.topBody`); `enabled` false (the dev tools off), none. */
export function topBodySwitch(search: string, enabled = true): Pick<RigSwitches, 'topBody'> {
  return enabled && new URLSearchParams(search).get('topBody')?.trim().toLowerCase() === 'on' ? { topBody: 'on' } : {};
}
/** `?deepBody=on` from a page's address (`RIG_SWITCHES.deepBody`); `enabled` false (the dev tools off), none. */
export function deepBodySwitch(search: string, enabled = true): Pick<RigSwitches, 'deepBody'> {
  return enabled && new URLSearchParams(search).get('deepBody')?.trim().toLowerCase() === 'on' ? { deepBody: 'on' } : {};
}
/** `?turnStretch=long` from a page's address (`RIG_SWITCHES.turnStretch`); `enabled` false (the dev tools off), none. */
export function turnStretchSwitch(search: string, enabled = true): Pick<RigSwitches, 'turnStretch'> {
  return enabled && new URLSearchParams(search).get('turnStretch')?.trim().toLowerCase() === 'long' ? { turnStretch: 'long' } : {};
}
/** A turn this fast, rad/s, is a full one for the stance's shapes (Part B's leading arm). */
export const TURN_FULL = 1.5;

/** What the stance's shape follows in the physics' state (the riding-body plan, step 3). */
export interface StanceBlend {
  /** Regular (the left foot forward) or Goofy, read from the feet. */
  stance: StanceName;
  /** How deep the crouch is: 0 standing tall, 1 at its full depth (Compress's). */
  depth: number;
  /** How hard the board turns, −1 to 1: + onto the toes' rail (frontside), − onto the heels'. */
  turn: number;
  /** How far the weight is back, 0 to 1 (the snap). */
  back: number;
}

const inverse = new Quaternion();
const forward = new Vector3();
const scratch = new Vector3();

/** The stance's blend from the physics' drawn state: its crouch, its turn and its weight. */
export function stanceBlend(state: RiderVisualState, out: StanceBlend = { stance: 'regular', depth: 0, turn: 0, back: 0 }): StanceBlend {
  const p = state.points;
  inverse.copy(state.boardQuaternion).invert();
  const along = (point: Vector3) => scratch.copy(point).sub(state.boardPosition).applyQuaternion(inverse).z;
  out.stance = along(p[POINT.leftFoot]) >= along(p[POINT.rightFoot]) ? 'regular' : 'goofy';
  out.depth = Math.max(0, Math.min(1, (STANDING_PELVIS - pelvisOverDeck(state)) / CROUCH_DEPTH));
  // Regular faces the −x rail: turning onto the toes swings the nose toward −x, the heading falling.
  const toes = out.stance === 'regular' ? -1 : 1;
  out.turn = Math.max(-1, Math.min(1, (toes * state.yawRate) / TURN_FULL));
  out.back = weightBack(state);
  return out;
}

/**
 * How far into Snap the drawn state is, 0 to 1 (snap-carve): the weight back (`weightBack`) with the shoulders wound
 * (`state.twist`, Snap's aim, full at SNAP_TWIST, TWIST_RANGE). Either alone is not Snap: a tube's backside crouch sits
 * the pelvis back on a pitched board, and the pad's rotation stick winds the shoulders.
 */
export function snapShare(state: RiderVisualState): number {
  // Snap held where the drawing knows it (snap-arms-gate): Compress alone is no Snap, however far back and wound.
  if (state.snap === 0) return 0;
  return weightBack(state) * Math.min(1, Math.abs(state.twist) / SNAP_TWIST);
}
const SNAP_TWIST = (45 * Math.PI) / 180;

/** How far the weight is back, 0 to 1: where the pelvis sits over the stance, level. */
export function weightBack(state: RiderVisualState): number {
  const p = state.points;
  forward.set(0, 0, 1).applyQuaternion(state.boardQuaternion).setY(0);
  if (forward.lengthSq() < 1e-8) return 0;
  forward.normalize();
  const left = p[POINT.leftFoot].dot(forward);
  const right = p[POINT.rightFoot].dot(forward);
  const span = Math.abs(left - right);
  if (span < 1e-3) return 0;
  const ahead = (p[POINT.pelvis].dot(forward) - (left + right) / 2) / span;
  return Math.max(0, Math.min(1, (SNAP_FROM - ahead) / (SNAP_FROM - SNAP_FULL)));
}
