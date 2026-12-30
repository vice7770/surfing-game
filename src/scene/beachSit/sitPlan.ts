import { Quaternion, Vector3 } from 'three';
import { BONES, type Side } from '../rig/humanoidBones';
import { BoardPlace, boardPoint, boardTurn, type SandAt } from './boardOnSand';
import { reach, track, type Move } from './reach';
import type { RestPose } from './sitRest';
import { BEDDING } from '../sand/sandStamps';
import { createHand, createSitPose, handTurn, SIDES, SitBody, type HandTarget, type SitFoot, type SitPose } from './SitBody';

const DEG = Math.PI / 180;
const Y = new Vector3(0, 1, 0);

/** The board's place in the sitting place's frame. */
export interface BoardAt { position: Vector3; quaternion: Quaternion }

/** Everything drawn at one moment. */
export interface Moment {
  pose: SitPose;
  hands: Record<Side, HandTarget>;
  board: BoardAt;
}

export function createMoment(): Moment {
  return { pose: createSitPose(), hands: { left: createHand(), right: createHand() }, board: { position: new Vector3(), quaternion: new Quaternion() } };
}

/** The trunk's and the head's angles, as `SitPose` has them. */
const TRUNK = ['tip', 'turn', 'tilt', 'bend', 'side', 'twist', 'look', 'nod', 'cant'] as const;
type Trunk = Record<(typeof TRUNK)[number], number>;

/** The surfer as they stand with the board under the arm, read off the walk's own pose. */
export interface Standing {
  hips: Vector3;
  trunk: Trunk;
  feet: Record<Side, SitFoot>;
  board: BoardAt;
  /** The chest that carries the board, the left shoulder, and the two hands. */
  chest: { position: Vector3; quaternion: Quaternion };
  shoulder: Vector3;
  hands: Record<Side, HandTarget>;
}

/** The figures of the movement: times in s, angles in degrees, `leg` a share of the leg (hip joint to ankle), the rest in m. */
export const SIT = {
  /** The board as it lies: its middle ahead of the ankles and beside the middle of the feet, and its nose off the surfer's own way (+ to their left). */
  board: { ahead: 0.17, beside: -0.41, turn: 0 },
  /** Where the hands have it, shares of its length from the tail, laying it down and picking it up: the left hand on the near rail, the right hand on the far one. */
  grip: { left: 0.57, right: 0.39 },
  picked: { left: 0.48, right: 0.34 },
  /** Where the palms press it. */
  pressed: { left: 0.58, right: 0.37 },
  /** How far the nose is up as the tail touches the sand. */
  nose: 21,
  /** The stoop as the board comes down: the hip joints over the ankles, the pelvis and the back. */
  stoop: { height: 0.52, behind: 0.24, tip: 53, bend: 58, turn: -33, twist: -5, side: -16, look: -40, nod: 62, knees: 2 },
  /** Half up again, the board let go. */
  half: { height: 0.68, behind: 0.2, tip: 34, bend: 26 },
  /** Deep down on both feet, the weight going over to the hand beside the seat: on the way to sit, and to get up with the feet drawn in. */
  low: { height: 0.25, behind: 0.21, x: 0.06, tip: 5, bend: 48, turn: 14, twist: 14, side: -21, tilt: -10, knees: 13 },
  rise: { height: 0.24, behind: 0.23, x: 0.06, tip: 5, bend: 48, turn: 10, twist: 5, side: -20, tilt: -9, knees: 14 },
  /** Seated: the seat behind the ankles, the pelvis rolled back and the back round over it. */
  seat: { behind: 0.67, beside: 0.02, tip: -26, bend: 46 },
  /** The hand on the sand: its wrist beside the middle of the seat, and ahead of it, sitting down and getting up. */
  prop: { beside: 0.31, down: 0.17, up: 0.1 },
  /** The board down, the palms on it; shoved into its bed; and the hands off it. */
  laid: 1.5,
  bedded: 1.9,
  free: 2,
  /** The seat on the sand; all of it, the hands together on the knees. */
  sat: 3.9,
  down: 5.2,
  /** Getting up: how far the feet come in; stooped over the board with the hands at it; and all of it, the board under the arm. */
  feetIn: 0.29,
  squat: 2.45,
  up: 4.2,
};

/** How far the weight goes over the board as the arms press it into the sand, m: with 47 % of it on the hands, 0.4 m beside the feet, and the rest on the near foot. */
const LEANS = 0.1;

/** A hip folds no further than this, rad: heels down, people squat with 95 to 130 (Hemmerich and others 2006). */
const FOLD = 126 * DEG;

/** A hand on the sand: the wrist's and the fingertips' middle over it, from the one to the other, how far the wrist rises with the fingertips still down, m, and how its line dips lying flat, rad. */
export const PALM = { wrist: 0.05, tips: 0.018, long: 0.165, up: 0.1, lies: Math.asin((0.05 - 0.018) / 0.165) };

/** From when each hand goes from its rail to the deck, and how long it takes, s: the tail's first, the other eases the nose down. */
const PALMS = { right: 1, left: 1.2, long: 0.3 };
/** Pressing, they shove the board this far toward its nose, m, from when and how long, s: small and firm, and it goes from how it was laid into its bed. */
const SHOVE = { by: BEDDING.way, from: 1.55, long: BEDDING.seconds };
/** The body goes with the shove: the weight this far toward the hands and the hips up on pushing legs, m, the shoulders down over the hands by the pelvis, rad; and back again within this long, s. */
const PUSHES = { ahead: 0.035, legs: 0.035, tip: 8 * DEG, back: 0.45 };
/** Fingers that go under a rail dig into the sand no further than this, m; the hand takes hold higher until the rail comes up. */
const DIGS = 0.012;
/** The near knee goes out for a moment, to make room for the arm that reaches past it to the board, rad, from when to when and how long it takes, s. */
const ROOM = { turn: 9 * DEG, from: 0.35, to: 0.95, long: 0.4 };
/** How far the fingers are bent: round a rail, and flat on the deck. */
const GRIP = 1.15;
const FLAT = 0.25;

/** One leg of a hand's way: from when to when, to where, and how far it goes round (`over`, at the middle of the way). */
interface Way { from: number; to: number; goal: (out: HandTarget) => void; over?: Vector3 }

const scratch = new Vector3();
const scratch2 = new Vector3();
const along = new Vector3();
const back = new Vector3();
const goal = createHand();
const sandHand = createHand();
const RESTED = ['bend', 'side', 'tilt', 'twist', 'look', 'nod'] as const;
const q = new Quaternion();
const q2 = new Quaternion();

/** `x` over 0 and nothing under it, going over within about `width`: no corner in it. */
const soft = (x: number, width: number) => width * Math.log1p(Math.exp(Math.min(40, x / width)));

export function mixHand(out: HandTarget, to: HandTarget, k: number): void {
  if (k <= 0) return;
  out.at.lerp(to.at, k);
  out.turn.slerp(to.turn, k);
  out.elbow.lerp(to.elbow, k).normalize();
}

function follow(start: (out: HandTarget) => void, ways: readonly Way[], t: number, out: HandTarget): void {
  start(out);
  for (const { from, to, goal: aim, over } of ways) {
    if (t <= from) break;
    const x = Math.min(1, (t - from) / (to - from));
    aim(goal);
    mixHand(out, goal, reach(x));
    if (over && x < 1) out.at.addScaledVector(over, (4 * x * (1 - x)) ** 2);
  }
}

type Tracks<K extends string> = Record<K, (t: number) => number>;
type Body = keyof Trunk | 'y' | 'z' | 'knees' | 'round';
type Whole = Body | 'x' | 'reach' | 'aim' | 'free';

/**
 * Laying the board down from under the arm; run backward, picking it up. The left hand comes across to the rail that hangs lowest, the right hand goes up its bottom to the
 * other one, the surfer bends at the knees and the hips, turned to the board, and it comes down beside them, on its fins first, then its nose.
 */
class Lay {
  private readonly body: Tracks<Body>;
  private readonly board: Tracks<'held' | 'placed' | 'yaw' | 'pitch' | 'roll'>;
  private readonly grip: HandTarget = createHand();
  private readonly near = new Vector3();
  private readonly far = new Vector3();
  private readonly tail = new Vector3();
  private under = 0;
  private readonly spot: BoardAt = { position: new Vector3(), quaternion: new Quaternion() };
  /** How the board lies at the end of its way: under the palms, or in the bed they made. */
  private readonly lies: BoardPlace['bed'];

  /** `at` how far the feet are ahead of the sitting place, m; `free` when the free hand goes to its rail, s, and how long it takes. */
  constructor(private readonly who: SitBody, private readonly standing: Standing, private readonly place: BoardPlace, readonly at: number,
    private readonly free: { from: number; long: number }, private readonly presses: boolean) {
    const leg = who.thigh + who.shank;
    const { hips, board, trunk } = standing;
    const { stoop } = SIT;
    const moves = (start: number, ...of: Move[]) => track(start, of);
    const to = (name: keyof Trunk, from: number, until: number, value: number) => moves(trunk[name], [from, until, value * DEG]);
    this.body = {
      y: moves(hips.y, [0.3, 1.3, (standing.feet.left.ground + standing.feet.right.ground) / 2 + who.ankleHeight + stoop.height * leg]),
      z: moves(hips.z, [0.25, 1.25, -stoop.behind * leg]),
      tip: to('tip', 0.25, 1.25, stoop.tip),
      bend: to('bend', 0.3, 1.3, stoop.bend),
      turn: to('turn', 0.1, 1.05, stoop.turn),
      twist: to('twist', 0.05, 1, stoop.twist),
      tilt: to('tilt', 0.3, 1.3, 0),
      side: to('side', 0.3, 1.3, stoop.side),
      look: to('look', 0, 0.6, stoop.look),
      nod: to('nod', 0.05, 0.9, stoop.nod),
      cant: to('cant', 0.2, 1.2, 0),
      knees: moves(4 * DEG, [0.3, 1.25, stoop.knees * DEG]),
      round: moves(0, [0.05, 0.6, 0.2], [0.5, 1.2, 0.46]),
    };
    // The board as it is carried: which way its nose points, how far it is up, and its roll off its bottom.
    const nose = scratch.set(0, 0, 1).applyQuaternion(board.quaternion);
    const yaw = Math.atan2(nose.x, nose.z);
    const pitch = Math.asin(Math.max(-1, Math.min(1, nose.y)));
    const off = boardTurn(yaw, pitch, 0, q).invert().multiply(board.quaternion);
    const turn = 2 * Math.atan2(off.z, off.w);
    const roll = Math.atan2(Math.sin(turn), Math.cos(turn));
    const { beside, ahead } = SIT.board;
    const way = SIT.board.turn * DEG;
    this.lies = presses ? place.laid : place.bed;
    place.bedded(1, q);
    this.tail.copy(boardPoint(0.05, 0, 0, scratch)).applyQuaternion(q).add(scratch2.set(beside, 0, ahead));
    // Tail first: the nose stays up until the tail is on the sand, then the board rolls down onto its belly.
    this.board = {
      held: moves(0, [0.05, 0.65, 1]),
      yaw: moves(yaw, [0.25, 1.05, way]),
      pitch: moves(pitch, [0.2, 0.85, SIT.nose * DEG], [0.85, SIT.laid, this.lies.pitch]),
      roll: moves(roll, [0.3, 1.12, 0]),
      placed: moves(0, [0.65, 1.15, 1]),
    };
    // Each hand in the board's own frame: the right one as the walk has it under the lower rail, then both round their rails, the fingers under them.
    const undo = q.copy(board.quaternion).invert();
    this.grip.at.copy(standing.hands.right.at).sub(board.position).applyQuaternion(undo);
    this.grip.turn.copy(undo).multiply(standing.hands.right.turn);
    this.grip.elbow.copy(standing.hands.right.elbow);
    const grip = presses ? SIT.grip : SIT.picked;
    boardPoint(grip.left, 1, 0.5, this.near);
    boardPoint(grip.right, -1, 0.5, this.far);
  }

  /** The body and the board on its own way, `t` s in; the arms wait for `carry`. */
  moment(t: number, { pose }: Moment): void {
    const { body, standing, at } = this;
    for (const name of TRUNK) pose[name] = body[name](t);
    pose.hips.set(standing.hips.x, body.y(t), body.z(t) + at);
    for (const side of SIDES) {
      Object.assign(pose.feet[side], standing.feet[side]);
      pose.feet[side].z += at;
      pose.knees[side] = body.knees(t);
      pose.round[side] = body.round(t);
      pose.shrug[side] = 0;
      pose.curl[side] = GRIP;
      pose.open[side] = 0.1;
    }
  }

  /** How far under the shoulders both hands hold the board: as in the stoop that lays it down. Asked once, the body drawn in that stoop. */
  hangs(): void {
    this.lying(SIT.laid, this.spot);
    this.under = this.shoulders() - this.spot.position.y;
  }

  /** The board on its way down over the place of its tail, turned as the hands turn it, then rolled onto its bottom. */
  lying(t: number, { position, quaternion }: BoardAt): void {
    if (this.presses && t > SIT.laid) {
      const k = reach((t - SHOVE.from) / SHOVE.long);
      position.y = this.place.bedded(k, quaternion);
      this.byTail(position, quaternion, SHOVE.by * (1 - k));
      return;
    }
    const pitch = this.board.pitch(t);
    position.y = this.presses ? this.place.comesDown(pitch, quaternion) : this.place.comesUp(pitch, quaternion);
    boardTurn(this.board.yaw(t), pitch, this.board.roll(t), q);
    quaternion.slerp(q, 1 - reach((t - 1.05) / 0.12));
    this.byTail(position, quaternion, this.presses ? SHOVE.by : 0);
  }

  /** Its tail over its place, or `short` of it along the board, m. */
  private byTail(position: Vector3, quaternion: Quaternion, short: number): void {
    const tail = boardPoint(0.05, 0, 0, scratch).applyQuaternion(quaternion);
    const way = SIT.board.turn * DEG;
    position.x = this.tail.x - tail.x - Math.sin(way) * short;
    position.z = this.tail.z - tail.z - Math.cos(way) * short;
  }

  /** How much of the push is on the board, 0 to 1. */
  leans(t: number): number {
    return this.presses ? reach((t - 1.2) / 0.35) - reach((t - 1.8) / 0.4) : 0;
  }

  /** How far the body is into the shove, 0 to 1. */
  shoves(t: number): number {
    return this.presses ? reach((t - SHOVE.from) / SHOVE.long) - reach((t - SHOVE.from - SHOVE.long) / PUSHES.back) : 0;
  }

  /** The height of the shoulders, m. */
  private shoulders(): number {
    return (this.who.shoulder('left', scratch).y + this.who.shoulder('right', scratch2).y) / 2;
  }

  /** The board, carried by the chest, then by both hands, then on the sand; and the hands. The body must be drawn. */
  carry(t: number, out: Moment): void {
    const { who, standing, grip } = this;
    const { board, hands } = out;
    this.lying(t, board);
    const laid = this.board.placed(t);
    // It stays beside the legs all the way: its near rail never comes over them.
    if (laid < 1) board.position.y += (this.shoulders() - this.under - board.position.y) * (1 - laid);
    const chest = q.copy(who.chestTurn).multiply(q2.copy(standing.chest.quaternion).invert());
    const k = this.board.held(t);
    if (k < 1) {
      const at = scratch.copy(standing.board.position).sub(standing.chest.position).applyQuaternion(chest).add(who.at(BONES.spine[2], scratch2));
      board.position.lerp(at, 1 - k);
      board.quaternion.slerp(q2.copy(chest).multiply(standing.board.quaternion), 1 - k);
    }
    // The left hand from where it hangs across to the rail that hangs lowest.
    const { left, right } = hands;
    const start = standing.hands.left;
    left.at.copy(start.at).sub(standing.shoulder).applyQuaternion(chest).add(who.shoulder('left', scratch2));
    left.turn.copy(chest).multiply(start.turn);
    left.elbow.copy(start.elbow).applyQuaternion(chest);
    const x = Math.min(1, Math.max(0, (t - this.free.from) / this.free.long));
    this.onRail('left', board, goal);
    mixHand(left, goal, reach(x));
    // Round the front of the knees.
    left.at.addScaledVector(scratch.set(0.02, 0.07, 0.17), (4 * x * (1 - x)) ** 2);
    // The right one from under that rail over the board's bottom to the other rail.
    right.at.copy(grip.at).applyQuaternion(board.quaternion).add(board.position);
    right.turn.copy(board.quaternion).multiply(grip.turn);
    right.elbow.copy(grip.elbow);
    const y = Math.min(1, Math.max(0, (t - 0.3) / 0.45));
    this.onRail('right', board, goal);
    mixHand(right, goal, reach(y));
    right.at.addScaledVector(scratch.set(-0.3, -1, 0).applyQuaternion(board.quaternion), 0.1 * (4 * y * (1 - y)) ** 2);
    if (!this.presses) return;
    // The board down, the palms go onto the deck to press.
    for (const side of SIDES) {
      if (t <= PALMS[side]) continue;
      this.onDeck(side, board, goal);
      mixHand(hands[side], goal, reach((t - PALMS[side]) / PALMS.long));
    }
  }

  /** A palm on the deck, inside its rail. */
  private onDeck(side: Side, { position, quaternion }: BoardAt, out: HandTarget): void {
    const way = side === 'left' ? 1 : -1;
    boardPoint(SIT.pressed[side], 0.6 * way, 1, out.at);
    out.at.y += PALM.wrist;
    out.at.applyQuaternion(quaternion).add(position);
    handTurn(along.set(-0.45, -PALM.lies, 0.85), Y, out.turn).premultiply(quaternion);
    out.elbow.set(0.75 * way, 0.1, -0.65).normalize();
  }

  /** A hand on its rail, the board where `board` has it: the left one from the outside with its fingers under it, the right one over the deck and round the far edge. */
  private onRail(side: Side, { position, quaternion }: BoardAt, out: HandTarget): void {
    if (side === 'left') {
      out.at.copy(this.near).add(scratch.set(0.03, 0.06, 0));
      handTurn(along.set(-0.35, -0.9, 0.2), back.set(0.9, -0.3, 0), out.turn);
    } else {
      out.at.copy(this.far).add(scratch.set(0.075, 0.095, 0));
      handTurn(along.set(-0.72, -0.65, 0.15), back.set(-0.6, 0.78, 0), out.turn);
    }
    out.at.applyQuaternion(quaternion).add(position);
    out.turn.premultiply(quaternion);
    const tips = out.at.y + along.set(0, 0, 1).applyQuaternion(out.turn).y * PALM.long - PALM.tips;
    out.at.y += soft(this.place.ground - DIGS - tips, 0.004);
    out.elbow.set(side === 'left' ? 0.75 : -0.75, 0.1, -0.65).normalize();
  }
}

/** The whole movement for a body, a place and the way the surfer stood there. */
export class SitPlan {
  private readonly lay: Lay;
  /** Picking the board up again, from where the feet have come in to. */
  private readonly pick: Lay;
  /** How far the feet come in to get up, m (toward the seat). */
  readonly feetIn: number;
  private readonly seat = new Vector3();
  /** Where the hand goes that takes the weight, beside the seat, seen from above. */
  private rest?: RestPose;
  /** How much of `rest` is in the pose. */
  private still = 0;
  private readonly propX: number;
  /** How deep each foot stands in the sand now, m. */
  readonly sunk: Record<Side, number> = { left: 0, right: 0 };
  private readonly held = createMoment();
  private readonly com = new Vector3();
  private readonly d: Tracks<Whole>;
  private readonly u: Tracks<Whole>;

  /** `sinks` how deep the seat and a hand go into the sand, m. */
  constructor(private readonly body: SitBody, private readonly standing: Standing, private readonly sand: SandAt, firm: number, private readonly sinks: { seat: number; hand: number }) {
    for (const side of SIDES) this.sunk[side] = sand(standing.feet[side].x, standing.feet[side].z) - standing.feet[side].ground;
    const leg = body.thigh + body.shank;
    const { stoop, half, low, rise, seat, sat, down } = SIT;
    this.feetIn = SIT.feetIn * leg;
    const place = new BoardPlace(sand, SIT.board.beside, SIT.board.ahead, SIT.board.turn * DEG, firm);
    const across = { from: 0.15, long: 0.95 };
    this.lay = new Lay(body, standing, place, 0, across, true);
    this.pick = new Lay(body, standing, place, -this.feetIn, across, false);
    for (const lay of [this.lay, this.pick]) {
      lay.moment(SIT.laid, this.held);
      this.settle(this.held, () => {}, 0.06, 1, lay.at, 0);
      lay.hangs();
    }
    this.seat.set(seat.beside, 0, -seat.behind * leg);
    this.propX = seat.beside + SIT.prop.beside;
    this.seat.y = sand(this.seat.x, this.seat.z) + body.seat - sinks.seat;
    const { hips } = standing;
    const moves = (start: number, ...of: Move[]) => track(start, of);
    const deg = (start: number, ...of: Move[]) => track(start * DEG, of.map(([from, to, value]): Move => [from, to, value * DEG]));
    const up = (share: number) => (standing.feet.left.ground + standing.feet.right.ground) / 2 + body.ankleHeight + share * leg;
    // Half up with the board let go, the hips back and down, the seat on the sand; then the back comes up and the arms go to the knees.
    this.d = {
      x: moves(hips.x, [2.1, 3.1, low.x], [3.15, sat, this.seat.x]),
      y: moves(up(stoop.height), [1.86, 2.45, up(half.height)], [2.25, 3.15, up(low.height)], [3.1, sat, this.seat.y]),
      z: moves(-stoop.behind * leg, [1.86, 2.4, -half.behind * leg], [2.3, 3.1, -low.behind * leg], [3.1, sat - 0.05, this.seat.z]),
      tip: deg(stoop.tip, [1.88, 2.5, half.tip], [2.35, 3.1, low.tip], [3.2, 4.3, seat.tip]),
      bend: deg(stoop.bend, [1.88, 2.5, half.bend], [2.4, 3.1, low.bend], [3.9, 4.9, seat.bend]),
      turn: deg(stoop.turn, [1.86, 2.5, 0], [2.4, 3.1, low.turn], [3.7, 4.7, 0]),
      twist: deg(stoop.twist, [1.86, 2.5, 0], [2.35, 3.1, low.twist], [3.8, 4.8, 0]),
      side: deg(stoop.side, [1.86, 2.5, 0], [2.4, 3.1, low.side], [3.6, 4.7, 0]),
      tilt: deg(0, [2.4, 3.1, low.tilt], [3.2, 3.9, 0]),
      look: deg(stoop.look, [1.86, 2.3, 0], [2.4, 2.85, 16], [3.2, 3.9, 0]),
      nod: deg(stoop.nod, [1.86, 2.35, 12], [2.4, 2.85, 22], [3.2, 4, 2]),
      cant: deg(0),
      knees: deg(stoop.knees, [2.3, 3.2, low.knees], [3.3, 4, 9]),
      round: moves(0.46, [1.8, 2.4, 0.05], [4, down, 0.2]),
      reach: moves(0, [2.4, 3.1, 1], [3.6, 4.6, 0]),
      aim: moves(0.06, [2.4, 3.1, -0.04]),
      free: moves(0, [2.1, 2.7, 1]),
    };
    const inZ = -this.feetIn;
    // Up: the feet drawn in, one hand to the sand, the trunk forward; the hand and the legs lift the seat, it comes over the feet, and out of that squat they reach for the board.
    this.u = {
      x: moves(this.seat.x, [0.8, 1.6, rise.x], [1.7, 2.3, hips.x]),
      y: moves(this.seat.y, [1, 1.75, up(rise.height)], [1.6, 2.2, up(stoop.height)]),
      z: moves(this.seat.z, [0.8, 1.6, inZ - rise.behind * leg], [1.65, 2.35, inZ - stoop.behind * leg]),
      tip: deg(seat.tip, [0.5, 1.6, rise.tip], [1.75, 2.35, stoop.tip]),
      bend: deg(seat.bend, [0.3, 1, rise.bend], [1.75, 2.35, stoop.bend]),
      turn: deg(0, [0.2, 0.9, rise.turn], [1.7, 2.3, stoop.turn]),
      twist: deg(0, [0.1, 0.8, rise.twist], [1.5, 2.1, stoop.twist]),
      side: deg(0, [0.15, 0.9, rise.side], [1.6, 2.2, stoop.side]),
      tilt: deg(0, [0.6, 1.4, rise.tilt], [1.6, 2.1, 0]),
      look: deg(0, [0.05, 0.4, 14], [0.6, 1, 0], [1.5, 2, stoop.look]),
      nod: deg(2, [0.05, 0.4, 20], [0.6, 1, 6], [1.5, 2.2, stoop.nod]),
      cant: deg(0),
      knees: deg(9, [0.9, 1.6, rise.knees], [1.7, 2.3, stoop.knees]),
      round: moves(0.2, [0.1, 0.6, 0.05], [1.6, 2.3, 0.46]),
      reach: moves(0, [0.6, 1.4, 1], [1.6, 2, 0]),
      aim: moves(-0.035, [1.65, 2.3, 0.06]),
      free: moves(1, [1.55, 2.1, 0]),
    };
  }

  /** From standing to sitting, `t` s in. */
  down(t: number, out: Moment): void {
    const v = this.d;
    if (t < SIT.down) this.still = 0;
    const shoves = this.lay.shoves(t);
    if (t <= SIT.free) {
      this.lay.moment(t, out);
      this.flatHands(t, out.pose);
      if (t > 1.75) this.trunk(out.pose, v, t);
      this.push(out.pose, shoves, t);
      this.settle(out, () => this.lay.carry(t, out), 0.06 + PUSHES.ahead * shoves, reach(t / 0.8), 0, this.lay.leans(t));
      return;
    }
    this.lay.moment(SIT.free, out);
    this.flatHands(t, out.pose);
    this.lay.lying(SIT.free, out.board);
    this.trunk(out.pose, v, t);
    this.push(out.pose, shoves, t);
    this.settle(out, () => this.downHands(t, out), v.aim(t) + PUSHES.ahead * shoves, 1 - v.free(t), 0, this.lay.leans(t));
  }

  /** What the pose adds for the arms while they lay and shove the board. */
  private push(pose: SitPose, shoves: number, t: number): void {
    pose.knees.left += ROOM.turn * (reach((t - ROOM.from) / ROOM.long) - reach((t - ROOM.to) / ROOM.long));
    pose.tip += PUSHES.tip * shoves;
    pose.hips.y += PUSHES.legs * shoves;
  }

  /** The fingers flat while the palms press the board. */
  private flatHands(t: number, { curl }: SitPose): void {
    for (const side of SIDES) curl[side] = GRIP + (FLAT - GRIP) * (reach((t - PALMS[side]) / PALMS.long) - reach((t - SIT.free) / PALMS.long));
  }

  private trunk(pose: SitPose, v: Tracks<Whole>, t: number): void {
    pose.hips.set(v.x(t), v.y(t), v.z(t));
    for (const name of TRUNK) pose[name] = v[name](t);
    for (const side of SIDES) {
      pose.knees[side] = v.knees(t);
      pose.round[side] = v.round(t);
    }
    // The shoulder over the hand on the sand comes down.
    pose.shrug.left = -0.12 * v.reach(t);
    const { rest, still } = this;
    if (!rest || still <= 0) return;
    for (const name of RESTED) pose[name] += rest[name] * still;
    for (const side of SIDES) pose.shrug[side] += rest.shrug * still;
  }

  /** The hands of one who sits still: both on the knees, or the left one leaned on beside the hip. */
  private restHand(side: Side, out: HandTarget): void {
    const { rest, still } = this;
    this.onKnee(side, out);
    if (!rest || still <= 0) return;
    out.at.y -= (side === 'left' ? 0.012 : 0.03) * rest.grip * still;
    out.at.z -= 0.012 * rest.grip * still;
    if (side === 'right' || rest.lean <= 0) return;
    this.onSand(SIT.prop.up, sandHand);
    mixHand(out, sandHand, rest.lean);
    out.at.addScaledVector(scratch.set(0.09, 0.1, 0), (4 * rest.lean * (1 - rest.lean)) ** 2);
  }

  /** Sitting still, with what `rest` does. */
  seated(rest: RestPose, out: Moment): void {
    this.rest = rest;
    this.still = 1;
    this.down(SIT.down, out);
  }

  /** Draws the body and its arms; the hips move so that its weight, with the board's, stands `aim` ahead of the ankles (`feet`), as far as the feet alone carry it (`share`), and over the board as they lean on it (`leans`). */
  private settle(out: Moment, hands: () => void, aim: number, share: number, feet: number, leans: number): void {
    const { body, com } = this;
    for (const side of SIDES) {
      const foot = out.pose.feet[side];
      foot.ground = this.sand(foot.x, foot.z) - this.sunk[side];
    }
    for (let i = 0; ; i += 1) {
      body.draw(out.pose);
      hands();
      for (const side of SIDES) body.drawArm(side, out.hands[side], out.pose.curl[side], out.pose.open[side]);
      if (i === 3) return;
      for (const side of SIDES) out.pose.tip -= soft(body.fold(side) - FOLD, 2 * DEG) * 0.6;
      body.weight(com, out.board.position, 0);
      out.pose.hips.z += (feet + aim - com.z) * share;
      out.pose.hips.x += (this.middle(out.pose) - LEANS * leans - com.x) * share;
    }
  }

  /** Between the feet, and turned to the board nearly over the foot beside it: the hands on the board carry some. */
  private middle({ feet, turn, twist }: SitPose): number {
    return (feet.left.x + feet.right.x) / 2 + 0.19 * Math.sin(Math.max(-0.6, Math.min(0.6, turn + twist)));
  }

  /**
   * The left hand on the sand at a place of its own, the fingers out to the side and a little back. Its fingertips stay where they are: as far as the arm doesn't
   * reach, the heel of the hand is off the sand, so it comes down fingers first and leaves the sand fingers last.
   */
  private onSand(ahead: number, out: HandTarget): void {
    const [x, z] = [this.propX, this.seat.z + ahead];
    const ground = this.sand(x, z) - this.sinks.hand;
    const { upperArm, foreArm } = this.body;
    const shoulder = this.body.shoulder('left', scratch);
    const past = out.at.set(x, ground + PALM.wrist, z).distanceTo(shoulder) - 0.95 * (upperArm + foreArm);
    const raised = PALM.up * (1 - Math.exp(-soft(past, 0.012) * 1.5 / PALM.up));
    const n = (PALM.wrist - PALM.tips + raised) / PALM.long;
    const flat = Math.sqrt(1 - n * n);
    along.set(0.96 * flat, -n, -0.28 * flat);
    out.at.y += raised;
    out.at.addScaledVector(scratch2.set(along.x - 0.96, 0, along.z + 0.28), -PALM.long);
    handTurn(along, Y, out.turn);
    out.elbow.set(0.35, 0.1, -1).normalize();
  }

  /** The forearms on the knees, the hands together in front: the left one round the right wrist. */
  onKnee(side: Side, out: HandTarget): void {
    const way = side === 'left' ? 1 : -1;
    const { body } = this;
    const near = body.at(BONES.leg[side], scratch);
    const other = body.at(BONES.leg[side === 'left' ? 'right' : 'left'], scratch2);
    const middle = (near.x + other.x) / 2;
    const top = Math.max(near.y, other.y);
    const ahead = Math.max(near.z, other.z);
    // The arms long over the knees, however long they are.
    const far = 0.185 + body.upperArm + body.foreArm - 0.467;
    if (side === 'right') {
      out.at.set(middle - 0.035, top, ahead + far - 0.01);
      handTurn(along.set(0.55, -0.7, 0.3), back.set(-0.15, 0.3, 0.95), out.turn);
    } else {
      out.at.set(middle + 0.055, top + 0.035, ahead + far);
      handTurn(along.set(-0.72, -0.6, 0.25), back.set(0.05, 0.35, 0.93), out.turn);
    }
    out.elbow.set(way, -0.15, 0).normalize();
  }

  /** The hands where the board still has them, for a way that starts or ends there. */
  private onBoard(lay: Lay, t: number, out: Moment): Record<Side, HandTarget> {
    const { held } = this;
    held.board.position.copy(out.board.position);
    held.board.quaternion.copy(out.board.quaternion);
    lay.carry(t, held);
    return held.hands;
  }

  private downHands(t: number, out: Moment): void {
    const from = this.onBoard(this.lay, SIT.free, out);
    follow((hand) => mixHand(hand, from.left, 1), [
      { from: SIT.free, to: 2.55, over: new Vector3(0, 0.05, 0.14), goal: (hand) => this.byThigh('left', hand) },
      { from: 2.4, to: 3.1, over: new Vector3(0.08, 0.03, 0), goal: (hand) => this.onSand(SIT.prop.down, hand) },
      { from: 4.05, to: 4.95, over: new Vector3(0.14, 0.16, 0.05), goal: (hand) => this.restHand('left', hand) },
    ], t, out.hands.left);
    follow((hand) => mixHand(hand, from.right, 1), [
      { from: SIT.free, to: 3.1, over: new Vector3(-0.05, 0.1, 0), goal: (hand) => this.overKnee('right', hand) },
      { from: 3.85, to: 4.75, over: new Vector3(0, 0.06, 0), goal: (hand) => this.restHand('right', hand) },
    ], t, out.hands.right);
  }

  /** A hand on its own knee, leaning on it. */
  private overKnee(side: Side, out: HandTarget): void {
    const way = side === 'left' ? 1 : -1;
    const knee = this.body.at(BONES.leg[side], scratch);
    out.at.set(knee.x + way * 0.03, knee.y + 0.078, knee.z - 0.06);
    handTurn(along.set(-way * 0.25, -0.25, 0.85), back.set(way * 0.1, 0.9, 0.3), out.turn);
    out.elbow.set(way * 0.9, 0.05, -0.4).normalize();
  }

  /** A hand hanging by its knee as the hips go back. */
  private byThigh(side: Side, out: HandTarget): void {
    const way = side === 'left' ? 1 : -1;
    const knee = this.body.at(BONES.leg[side], scratch);
    out.at.set(knee.x + way * 0.13, knee.y + 0.02, knee.z + 0.03);
    handTurn(along.set(-way * 0.1, -0.9, 0.35), back.set(way * 0.9, 0, 0.3), out.turn);
    out.elbow.set(way * 0.7, 0, -0.7).normalize();
  }

  /** The left hand outside its knee and ahead of it. */
  private pastKnee(out: HandTarget): void {
    const knee = this.body.at(BONES.leg.left, scratch);
    out.at.set(knee.x + 0.18, knee.y - 0.04, knee.z + 0.16);
    handTurn(along.set(-0.1, -0.75, 0.65), back.set(0.9, 0, 0.2), out.turn);
    out.elbow.set(0.9, 0.1, -0.4).normalize();
  }

  /** From sitting to standing, `t` s in. */
  up(t: number, out: Moment): void {
    const v = this.u;
    const { squat, up, laid } = SIT;
    if (t >= squat) {
      const picked = laid * (1 - (t - squat) / (up - squat));
      this.pick.moment(picked, out);
      this.settle(out, () => this.pick.carry(picked, out), 0.06, reach(picked / 0.8), -this.feetIn, 0);
      return;
    }
    this.pick.moment(laid, out);
    this.lay.lying(SIT.free, out.board);
    this.still = 1 - reach(t / 0.8);
    this.trunk(out.pose, v, t);
    for (const [side, from] of [['right', 0.12], ['left', 0.48]] as const) {
      const foot = out.pose.feet[side];
      const x = Math.max(0, Math.min(1, (t - from) / 0.4));
      foot.z = this.standing.feet[side].z - this.feetIn * reach(x);
      foot.lift = 0.04 * (4 * x * (1 - x)) ** 1.5;
    }
    this.settle(out, () => this.upHands(t, out), v.aim(t), 1 - v.free(t), -this.feetIn, 0);
  }

  private upHands(t: number, out: Moment): void {
    const to = this.onBoard(this.pick, SIT.laid, out);
    follow((hand) => this.restHand('left', hand), [
      { from: 0.05, to: 0.65, over: new Vector3(0.14, 0.1, 0.02), goal: (hand) => this.onSand(SIT.prop.up, hand) },
      // Along the outside of the knee until the shoulder is ahead of it, then across to the board.
      { from: 1.65, to: 2.2, over: new Vector3(0.05, 0.05, 0), goal: (hand) => this.pastKnee(hand) },
      { from: 2, to: SIT.squat, over: new Vector3(0, 0.2, 0.2), goal: (hand) => mixHand(hand, to.left, 1) },
    ], t, out.hands.left);
    follow((hand) => this.restHand('right', hand), [
      { from: 0.05, to: 0.75, over: new Vector3(-0.08, 0.1, 0), goal: (hand) => this.overKnee('right', hand) },
      { from: 1.35, to: 2.3, over: new Vector3(-0.05, 0.12, 0), goal: (hand) => mixHand(hand, to.right, 1) },
    ], t, out.hands.right);
  }
}
