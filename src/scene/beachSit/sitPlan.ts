import { Quaternion, Vector3 } from 'three';
import { BONES, type Side } from '../rig/humanoidBones';
import { boardHeight, boardLying, boardPoint, boardTurn, type SandAt } from './boardOnSand';
import { reach, track, type Move } from './reach';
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
  board: { ahead: 0.34, beside: -0.42, turn: -2 },
  /** Where the hands have it, shares of its length from the tail: the left hand on the near rail, the right hand on the far one. */
  grip: { left: 0.56, right: 0.43 },
  /** The stoop as the board comes down: the hip joints over the ankles, the pelvis and the back. */
  stoop: { height: 0.54, tip: 48, bend: 42, turn: -24, twist: -36, side: 14, look: -48, nod: 50 },
  /** Half up again, the board let go. */
  half: { height: 0.68, tip: 34, bend: 26 },
  /** Seated: the seat behind the ankles, the pelvis rolled back and the back round over it. */
  seat: { behind: 0.67, beside: 0.02, tip: -26, bend: 46 },
  /** The board down; and the hands off it. */
  laid: 1.45,
  free: 1.85,
  /** The seat on the sand; all of it, the hands together on the knees. */
  sat: 3.9,
  down: 5.2,
  /** Getting up: squatting, the hands at the board; and all of it, the board under the arm. */
  squat: 2.3,
  up: 4.1,
};

/** One leg of a hand's way: from when to when, to where, and how far it goes round (`over`, at the middle of the way). */
interface Way { from: number; to: number; goal: (out: HandTarget) => void; over?: Vector3 }

const scratch = new Vector3();
const scratch2 = new Vector3();
const along = new Vector3();
const back = new Vector3();
const goal = createHand();
const q = new Quaternion();
const q2 = new Quaternion();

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

/**
 * Laying the board down from under the arm; run backward, picking it up. The left hand comes across to the rail that hangs lowest, the right hand goes up its bottom to the
 * other one, the surfer bends at the knees and the hips, turned to the board, and it comes down beside them, on its fins first, then its nose.
 */
class Lay {
  private readonly body: Tracks<Body>;
  private readonly board: Tracks<'held' | 'yaw' | 'pitch' | 'roll' | 'over'>;
  readonly lies: BoardAt = { position: new Vector3(), quaternion: new Quaternion() };
  private readonly grip: HandTarget = createHand();
  private readonly near = new Vector3();
  private readonly far = new Vector3();
  private readonly tail = new Vector3();

  /** `at` how far the feet are ahead of the sitting place, and `grip` where along the board the hands take it. */
  constructor(private readonly who: SitBody, private readonly standing: Standing, private readonly sand: SandAt, readonly at: number, firm: number,
    grip: { left: number; right: number }) {
    const leg = who.thigh + who.shank;
    const { hips, board, trunk } = standing;
    const { stoop } = SIT;
    const moves = (start: number, ...of: Move[]) => track(start, of);
    const to = (name: keyof Trunk, from: number, until: number, value: number) => moves(trunk[name], [from, until, value * DEG]);
    this.body = {
      y: moves(hips.y, [0.35, 1.4, who.ankleHeight + stoop.height * leg]),
      z: moves(hips.z, [0.3, 1.35, -0.26 * leg]),
      tip: to('tip', 0.3, 1.35, stoop.tip),
      bend: to('bend', 0.35, 1.45, stoop.bend),
      turn: to('turn', 0.15, 1.2, stoop.turn),
      twist: to('twist', 0.05, 1.15, stoop.twist),
      tilt: to('tilt', 0.3, 1.3, 0),
      side: to('side', 0.35, 1.4, stoop.side),
      look: to('look', 0, 0.6, stoop.look),
      nod: to('nod', 0.05, 0.9, stoop.nod),
      cant: to('cant', 0.2, 1.2, 0),
      knees: moves(4 * DEG, [0.3, 1.35, 13 * DEG]),
      round: moves(0, [0.05, 0.6, 0.15], [0.6, 1.4, 0.42]),
    };
    // The board as it is carried: which way its nose points, how far it is up, and its roll off its bottom.
    const nose = scratch.set(0, 0, 1).applyQuaternion(board.quaternion);
    const yaw = Math.atan2(nose.x, nose.z);
    const pitch = Math.asin(Math.max(-1, Math.min(1, nose.y)));
    const off = boardTurn(yaw, pitch, 0, q).invert().multiply(board.quaternion);
    const turn = 2 * Math.atan2(off.z, off.w);
    const roll = Math.atan2(Math.sin(turn), Math.cos(turn));
    boardLying(sand, SIT.board.beside, SIT.board.ahead, SIT.board.turn * DEG, firm, this.lies.position, this.lies.quaternion);
    this.tail.copy(boardPoint(0.05, 0, 0, scratch)).applyQuaternion(this.lies.quaternion).add(this.lies.position);
    this.board = {
      held: moves(0, [0.2, 1.05, 1]),
      yaw: moves(yaw, [0.3, 1.3, SIT.board.turn * DEG]),
      pitch: moves(pitch, [0.3, 1.1, 12 * DEG]),
      roll: moves(roll, [0.3, 1.2, 0]),
      over: moves(0.5, [0.35, 1.2, 0.015]),
    };
    // Each hand in the board's own frame: the right one as the walk has it under the lower rail, then both round their rails, the fingers under them.
    const undo = q.copy(board.quaternion).invert();
    this.grip.at.copy(standing.hands.right.at).sub(board.position).applyQuaternion(undo);
    this.grip.turn.copy(undo).multiply(standing.hands.right.turn);
    this.grip.elbow.copy(standing.hands.right.elbow);
    boardPoint(grip.left, 1, 0.5, this.near);
    boardPoint(grip.right, -1, 0.5, this.far);
  }

  /** The body and the board on its own way, `t` s in; the arms wait for `carry`. */
  moment(t: number, { pose, board }: Moment): void {
    const { body, standing, at } = this;
    for (const name of TRUNK) pose[name] = body[name](t);
    pose.hips.set(standing.hips.x, body.y(t), body.z(t) + at);
    for (const side of SIDES) {
      Object.assign(pose.feet[side], standing.feet[side]);
      pose.feet[side].z += at;
      pose.knees[side] = body.knees(t);
      pose.round[side] = body.round(t);
      pose.shrug[side] = 0;
      pose.curl[side] = 1.15;
      pose.open[side] = 0.1;
    }
    boardTurn(this.board.yaw(t), this.board.pitch(t), this.board.roll(t), board.quaternion);
    // Down over the place of its tail; then the nose comes down after it.
    const place = scratch.copy(boardPoint(0.05, 0, 0, scratch)).applyQuaternion(board.quaternion);
    board.position.set(this.tail.x - place.x, 0, this.tail.z - place.z);
    board.position.y = boardHeight(this.sand, board.position.x, board.position.z, board.quaternion, 0, 0) + this.board.over(t);
    const k = reach((t - 1.05) / (SIT.laid - 1.05));
    board.position.lerp(this.lies.position, k);
    board.quaternion.slerp(this.lies.quaternion, k);
  }

  /** The board while the chest still carries it, and both hands. The body must be drawn. */
  carry(t: number, out: Moment): void {
    const { who, standing, grip } = this;
    const { board, hands } = out;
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
    const x = Math.min(1, Math.max(0, (t - 0.02) / 0.43));
    this.onRail('left', board, goal);
    mixHand(left, goal, reach(x));
    left.at.z += 0.09 * (4 * x * (1 - x)) ** 2;
    // The right one from under that rail over the board's bottom to the other rail.
    right.at.copy(grip.at).applyQuaternion(board.quaternion).add(board.position);
    right.turn.copy(board.quaternion).multiply(grip.turn);
    right.elbow.copy(grip.elbow);
    const y = Math.min(1, Math.max(0, (t - 0.4) / 0.5));
    this.onRail('right', board, goal);
    mixHand(right, goal, reach(y));
    right.at.addScaledVector(scratch.set(-0.3, -1, 0).applyQuaternion(board.quaternion), 0.1 * (4 * y * (1 - y)) ** 2);
  }

  /** A hand round its rail, the fingers under it, the board where `board` has it. */
  private onRail(side: Side, { position, quaternion }: BoardAt, out: HandTarget): void {
    const way = side === 'left' ? 1 : -1;
    out.at.copy(side === 'left' ? this.near : this.far);
    out.at.x += way * 0.03;
    out.at.y += 0.06;
    out.at.applyQuaternion(quaternion).add(position);
    handTurn(along.set(-way * 0.45, -0.8, 0.3), back.set(way * 0.85, -0.45, 0), out.turn).premultiply(quaternion);
    out.elbow.set(way * 0.75, 0.1, -0.65).normalize();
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
  private readonly held = createMoment();
  private readonly com = new Vector3();
  private readonly d: Tracks<Body | 'x' | 'aim' | 'free'>;
  private readonly u: Tracks<Body | 'x' | 'aim' | 'free'>;

  /** `sinks` how deep the seat and a hand go into the sand, m. */
  constructor(private readonly body: SitBody, private readonly standing: Standing, private readonly sand: SandAt, firm: number, private readonly sinks: { seat: number; hand: number }) {
    const leg = body.thigh + body.shank;
    const { stoop, half, seat, grip, sat, down } = SIT;
    this.feetIn = 0.24 * leg;
    this.lay = new Lay(body, standing, sand, 0, firm, grip);
    this.pick = new Lay(body, standing, sand, -this.feetIn, firm, { left: grip.left - 0.09, right: grip.right - 0.09 });
    this.seat.set(seat.beside, 0, -seat.behind * leg);
    this.seat.y = sand(this.seat.x, this.seat.z) + body.seat - sinks.seat;
    const { hips } = standing;
    const moves = (start: number, ...of: Move[]) => track(start, of);
    const deg = (start: number, ...of: Move[]) => track(start * DEG, of.map(([from, to, value]): Move => [from, to, value * DEG]));
    const up = (share: number) => body.ankleHeight + share * leg;
    // Half up with the board let go, the hips back and down, the seat on the sand; then the back comes up and the arms go to the knees.
    this.d = {
      x: moves(hips.x, [2, 3.6, this.seat.x]),
      y: moves(up(stoop.height), [1.75, 2.45, up(half.height)], [2.35, sat, this.seat.y]),
      z: moves(-0.26 * leg, [1.75, 2.4, -0.2 * leg], [2.3, sat, this.seat.z]),
      tip: deg(stoop.tip, [1.8, 2.5, half.tip], [2.5, 3.2, 30], [3, 4.3, seat.tip]),
      bend: deg(stoop.bend, [1.8, 2.5, half.bend], [2.6, 3.9, 48], [3.9, 4.9, seat.bend]),
      turn: deg(stoop.turn, [1.75, 2.5, 0], [2.6, 3.4, 9], [3.9, 4.7, 0]),
      twist: deg(stoop.twist, [1.75, 2.5, 0], [2.5, 3.3, 15], [3.9, 4.8, 0]),
      side: deg(stoop.side, [1.75, 2.5, 0], [2.6, 3.4, -9], [3.9, 4.7, 0]),
      tilt: deg(0, [2.8, 3.6, -5], [3.8, 4.3, 0]),
      look: deg(stoop.look, [1.75, 2.3, 0], [2.5, 2.9, 14], [3.3, 3.9, 0]),
      nod: deg(stoop.nod, [1.75, 2.35, 12], [2.5, 2.9, 24], [3.3, 4, 2]),
      cant: deg(0),
      knees: deg(13, [2.3, 3.6, 10]),
      round: moves(0.42, [1.8, 2.4, 0.08], [4, down, 0.2]),
      aim: moves(0.06, [1.8, 2.4, 0.06], [2.5, 3.4, -0.02]),
      free: moves(0, [2.75, 3.35, 1]),
    };
    const inZ = -this.feetIn;
    this.u = {
      x: moves(this.seat.x, [1, 1.9, hips.x]),
      y: moves(this.seat.y, [1.05, 2.1, up(stoop.height)]),
      z: moves(this.seat.z, [0.85, 1.9, inZ - 0.26 * leg]),
      tip: deg(seat.tip, [0.35, 1.45, 44], [1.5, 2.2, stoop.tip]),
      bend: deg(seat.bend, [0.4, 1.2, 50], [1.4, 2.2, stoop.bend]),
      turn: deg(0, [0.3, 0.9, 8], [1.25, 2.1, stoop.turn]),
      twist: deg(0, [0.2, 0.8, 13], [1.2, 2.1, stoop.twist]),
      side: deg(0, [0.3, 0.9, -8], [1.25, 2.1, stoop.side]),
      tilt: deg(0, [0.7, 1.1, -4], [1.2, 1.8, 0]),
      look: deg(0, [0.05, 0.45, 18], [0.75, 1.15, 0], [1.3, 1.8, stoop.look]),
      nod: deg(2, [0.05, 0.5, 26], [0.8, 1.2, 14], [1.3, 1.9, stoop.nod]),
      cant: deg(0),
      knees: deg(10, [0.9, 1.7, 13]),
      round: moves(0.2, [0.1, 0.6, 0.08], [1.3, 2.1, 0.42]),
      aim: moves(-0.05, [1.1, 1.8, 0.06]),
      free: moves(1, [1.3, 1.9, 0]),
    };
  }

  /** From standing to sitting, `t` s in. */
  down(t: number, out: Moment): void {
    const v = this.d;
    if (t <= SIT.free) {
      this.lay.moment(t, out);
      if (t > 1.75) this.trunk(out.pose, v, t);
      this.settle(out, () => this.lay.carry(Math.min(t, SIT.laid), out), 0.06, reach(t / 0.8), 0);
      return;
    }
    this.lay.moment(SIT.laid, out);
    this.trunk(out.pose, v, t);
    this.settle(out, () => this.downHands(t, out), v.aim(t), 1 - v.free(t), 0);
  }

  private trunk(pose: SitPose, v: Tracks<Body | 'x'>, t: number): void {
    pose.hips.set(v.x(t), v.y(t), v.z(t));
    for (const name of TRUNK) pose[name] = v[name](t);
    for (const side of SIDES) {
      pose.knees[side] = v.knees(t);
      pose.round[side] = v.round(t);
    }
  }

  /** Draws the body and its arms; the hips move so that its weight, with the board's, stands `aim` ahead of the ankles (`feet`), as far as the feet alone carry it (`share`). */
  private settle(out: Moment, hands: () => void, aim: number, share: number, feet: number): void {
    const { body, com } = this;
    for (let i = 0; ; i += 1) {
      body.draw(out.pose);
      hands();
      for (const side of SIDES) body.drawArm(side, out.hands[side], out.pose.curl[side], out.pose.open[side]);
      if (i === 3 || share <= 0) return;
      body.weight(com, out.board.position, 0);
      out.pose.hips.z += (feet + aim - com.z) * share;
      out.pose.hips.x += (this.middle(out.pose) - com.x) * share;
    }
  }

  /** Between the feet, and as far toward the board as they carry it. */
  private middle({ feet, turn, twist }: SitPose): number {
    return (feet.left.x + feet.right.x) / 2 + 0.055 * Math.sin(Math.max(-1.2, Math.min(1.2, turn + twist)));
  }

  /** A hand flat on the sand, the fingers out to the side and a little back. */
  private onSand(x: number, z: number, out: HandTarget): void {
    out.at.set(x, this.sand(x, z) + 0.05 - this.sinks.hand, z);
    handTurn(along.set(0.88, -0.16, -0.25), Y, out.turn);
    out.elbow.set(0.35, 0.1, -1).normalize();
  }

  /** The forearms on the knees, the hands together in front: the left one round the right wrist. */
  onKnee(side: Side, out: HandTarget): void {
    const way = side === 'left' ? 1 : -1;
    const { body } = this;
    const near = body.at(BONES.leg[side], scratch);
    const far = body.at(BONES.leg[side === 'left' ? 'right' : 'left'], scratch2);
    const middle = (near.x + far.x) / 2;
    const top = Math.max(near.y, far.y);
    const ahead = Math.max(near.z, far.z);
    if (side === 'right') {
      out.at.set(middle - 0.035, top - 0.005, ahead + 0.125);
      handTurn(along.set(0.55, -0.7, 0.3), back.set(-0.15, 0.3, 0.95), out.turn);
    } else {
      out.at.set(middle + 0.055, top + 0.03, ahead + 0.135);
      handTurn(along.set(-0.72, -0.6, 0.25), back.set(0.05, 0.35, 0.93), out.turn);
    }
    out.elbow.set(way * 0.8, -0.6, 0).normalize();
  }

  /** The hands where the board still has them, for a way that starts or ends there. */
  private onBoard(lay: Lay, out: Moment): Record<Side, HandTarget> {
    const { held } = this;
    held.board.position.copy(out.board.position);
    held.board.quaternion.copy(out.board.quaternion);
    lay.carry(SIT.laid, held);
    return held.hands;
  }

  private downHands(t: number, out: Moment): void {
    const from = this.onBoard(this.lay, out);
    const { seat } = this;
    const thigh = (side: Side) => (hand: HandTarget) => this.byThigh(side, hand);
    follow((hand) => mixHand(hand, from.left, 1), [
      { from: SIT.free, to: 2.55, goal: thigh('left') },
      { from: 2.45, to: 3.2, over: new Vector3(0.08, 0.03, 0), goal: (hand) => this.onSand(seat.x + 0.3, seat.z - 0.02, hand) },
      { from: 4.05, to: 4.95, over: new Vector3(0.08, 0.1, 0), goal: (hand) => this.onKnee('left', hand) },
    ], t, out.hands.left);
    follow((hand) => mixHand(hand, from.right, 1), [
      { from: SIT.free, to: 2.55, over: new Vector3(0, 0.1, 0), goal: thigh('right') },
      { from: 2.9, to: 4.2, goal: (hand) => this.onKnee('right', hand) },
    ], t, out.hands.right);
  }

  /** A hand hanging by its knee as the hips go back. */
  private byThigh(side: Side, out: HandTarget): void {
    const way = side === 'left' ? 1 : -1;
    const knee = this.body.at(BONES.leg[side], scratch);
    out.at.set(knee.x + way * 0.13, knee.y + 0.02, knee.z + 0.03);
    handTurn(along.set(-way * 0.1, -0.9, 0.35), back.set(way * 0.9, 0, 0.3), out.turn);
    out.elbow.set(way * 0.7, 0, -0.7).normalize();
  }

  /** From sitting to standing, `t` s in. */
  up(t: number, out: Moment): void {
    const v = this.u;
    const { squat, up, laid } = SIT;
    if (t >= squat) {
      const picked = laid * (1 - (t - squat) / (up - squat));
      this.pick.moment(picked, out);
      this.settle(out, () => this.pick.carry(picked, out), 0.06, reach(picked / 0.8), -this.feetIn);
      return;
    }
    this.pick.moment(laid, out);
    this.trunk(out.pose, v, t);
    for (const [side, from] of [['right', 0.25], ['left', 0.6]] as const) {
      const foot = out.pose.feet[side];
      const x = Math.max(0, Math.min(1, (t - from) / 0.42));
      foot.z = this.standing.feet[side].z - this.feetIn * reach(x);
      foot.lift = 0.04 * (4 * x * (1 - x)) ** 1.5;
    }
    this.settle(out, () => this.upHands(t, out), v.aim(t), 1 - v.free(t), -this.feetIn);
  }

  private upHands(t: number, out: Moment): void {
    const { seat } = this;
    const to = this.onBoard(this.pick, out);
    follow((hand) => this.onKnee('left', hand), [
      { from: 0.1, to: 0.7, over: new Vector3(0.1, 0.06, 0), goal: (hand) => this.onSand(seat.x + 0.3, seat.z + 0.02, hand) },
      { from: 1.5, to: 2.25, over: new Vector3(0, 0.12, 0.05), goal: (hand) => mixHand(hand, to.left, 1) },
    ], t, out.hands.left);
    follow((hand) => this.onKnee('right', hand), [
      { from: 0.3, to: 1.1, over: new Vector3(-0.05, 0.05, 0), goal: (hand) => this.byThigh('right', hand) },
      { from: 1.2, to: 2.2, over: new Vector3(-0.05, 0.12, 0), goal: (hand) => mixHand(hand, to.right, 1) },
    ], t, out.hands.right);
  }
}
