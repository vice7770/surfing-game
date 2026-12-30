import { Quaternion, Vector3 } from 'three';
import { BEACH_BOARD_SHAPE as BOARD } from '../board/beachBoardShape';
import { BONES, type Side } from '../rig/humanoidBones';
import { boardHeight, boardPoint, LAID, TAIL, type SandAt } from './boardOnSand';
import { reach, track, type Move } from './reach';
import { createHand, createSitPose, handTurn, SIDES, SitBody, type HandTarget, type SitFoot, type SitPose } from './SitBody';

const DEG = Math.PI / 180;
const X = new Vector3(1, 0, 0);
const Y = new Vector3(0, 1, 0);
const Z = new Vector3(0, 0, 1);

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

const FEET = ['x', 'z', 'ground', 'heading', 'pitch', 'lift', 'slope'] as const;
const TRUNK = ['tip', 'turn', 'tilt', 'bend', 'side', 'twist', 'look', 'nod', 'cant'] as const;
const PAIRS = ['shrug', 'round', 'knees', 'curl', 'open'] as const;

/** Takes `out` the share `k` of the way to `to`. */
export function mixPose(out: SitPose, to: SitPose, k: number): void {
  if (k <= 0) return;
  out.hips.lerp(to.hips, k);
  for (const name of TRUNK) out[name] += (to[name] - out[name]) * k;
  for (const side of SIDES) {
    for (const name of PAIRS) out[name][side] += (to[name][side] - out[name][side]) * k;
    for (const name of FEET) out.feet[side][name] += (to.feet[side][name] - out.feet[side][name]) * k;
  }
}

export function mixHand(out: HandTarget, to: HandTarget, k: number): void {
  if (k <= 0) return;
  out.at.lerp(to.at, k);
  out.turn.slerp(to.turn, k);
  out.elbow.lerp(to.elbow, k).normalize();
}

export function mixBoard(out: BoardAt, to: BoardAt, k: number): void {
  if (k <= 0) return;
  out.position.lerp(to.position, k);
  out.quaternion.slerp(to.quaternion, k);
}

/** What the surfer is like as they stand with the board under the arm: read off the walk's own standing pose. */
export interface Standing {
  hips: Vector3;
  feet: Record<Side, SitFoot>;
  board: BoardAt;
  /** The board as the chest carries it, and the hands as the chest and the board have them. */
  chest: { position: Vector3; quaternion: Quaternion };
  hands: Record<Side, HandTarget>;
}

/** The figures of the movement: times in s, angles in degrees, lengths in shares of the leg (hip joint to ankle) or in m. */
export const SIT = {
  /** Where the board lies: the tail end behind the feet and the middle line beside them, m, and which way its nose points from the surfer's own way (+ to their left). */
  board: { tail: -0.98, beside: -0.47, turn: -3 },
  /** Seated: the seat behind the ankles (a knee bent about 90), and where the back is. */
  seat: { behind: 0.69, beside: 0.03, tip: -24, bend: 38 },
  /** How long laying the board takes until the seat goes down, and all of it. */
  laid: 1.6,
  down: 3.9,
  up: 4.1,
};

/** One leg of a hand's way: from when to when, to where, and how far it goes round (`over`, at the middle of the way). */
interface Way { from: number; to: number; goal: (out: HandTarget, t: number) => void; over?: Vector3 }

const scratch = new Vector3();
const scratch2 = new Vector3();
const along = new Vector3();
const back = new Vector3();
const goal = createHand();

function follow(start: (out: HandTarget) => void, ways: readonly Way[], t: number, out: HandTarget): void {
  start(out);
  for (const { from, to, goal: aim, over } of ways) {
    if (t <= from) break;
    const x = Math.min(1, (t - from) / (to - from));
    aim(goal, t);
    mixHand(out, goal, reach(x));
    if (over && x < 1) out.at.addScaledVector(over, (4 * x * (1 - x)) ** 2);
  }
}

/**
 * Laying the board down from under the arm, and, run backward, picking it up: the body stoops over the place beside it, the nose comes up and the tail goes to
 * the sand first, the board turns onto its bottom and its nose is let down, both hands on its rails.
 */
export class Lay {
  private readonly tracks: Record<'y' | 'z' | 'tip' | 'turn' | 'bend' | 'twist' | 'side' | 'look' | 'nod' | 'knees' | 'held' | 'yaw' | 'pitch' | 'roll' | 'drop' | 'fins' | 'shrug', (t: number) => number>;
  private readonly start = { yaw: 0, pitch: 0, roll: 0 };
  private readonly free = new Vector3();
  private readonly q = new Quaternion();
  private readonly held: BoardAt = { position: new Vector3(), quaternion: new Quaternion() };
  private readonly grip: HandTarget;
  private readonly ways: Record<Side, Way[]>;

  /**
   * `at` the feet's middle in the sitting place's frame, `tail` where the board's tail stands on the sand; `hold` the stations the two hands have the rails at.
   */
  constructor(private readonly body: SitBody, private readonly standing: Standing, private readonly sand: SandAt, readonly at: Vector3, readonly tail: Vector3,
    readonly nose: number, private readonly firm: number, hold: { left: number; right: number }) {
    const leg = body.thigh + body.shank;
    const { hips, board } = standing;
    // The board as it is carried: its nose's way, how far it is up, and its roll from lying on its bottom.
    const way = scratch.set(0, 0, 1).applyQuaternion(board.quaternion);
    this.start.yaw = Math.atan2(way.x, way.z);
    this.start.pitch = Math.asin(Math.max(-1, Math.min(1, way.y)));
    this.turn(this.start.yaw, this.start.pitch, 0, this.q);
    const off = this.q.invert().multiply(board.quaternion);
    this.start.roll = 2 * Math.atan2(off.z, off.w);
    if (this.start.roll > Math.PI) this.start.roll -= 2 * Math.PI;
    if (this.start.roll < -Math.PI) this.start.roll += 2 * Math.PI;
    // The hand under the lower rail, in the board's own frame.
    this.grip = this.onBoard(standing.hands.right, board);
    const moves = (start: number, ...of: Move[]) => track(start, of);
    this.tracks = {
      y: moves(hips.y, [0.2, 1.35, body.ankleHeight + 0.6 * leg]),
      z: moves(hips.z, [0.15, 1.3, -0.26 * leg]),
      tip: moves(0, [0.15, 1.3, 50 * DEG]),
      bend: moves(0, [0.3, 1.4, 40 * DEG]),
      turn: moves(0, [0.05, 1.1, -16 * DEG]),
      twist: moves(0, [0, 1, -26 * DEG]),
      side: moves(0, [0.3, 1.3, 10 * DEG]),
      look: moves(0, [0, 0.7, -38 * DEG]),
      nod: moves(0, [0, 0.9, 42 * DEG]),
      knees: moves(4 * DEG, [0.2, 1.3, 14 * DEG]),
      shrug: moves(0, [0.2, 1.2, 1]),
      held: moves(0, [0.15, 0.85, 1]),
      yaw: moves(this.start.yaw, [0.2, 1.2, nose]),
      pitch: moves(this.start.pitch, [0.15, 0.85, 33 * DEG], [0.9, SIT.laid, 0]),
      roll: moves(this.start.roll, [0.4, 1.4, 0]),
      drop: moves(0.3, [0.15, 0.9, 0]),
      fins: moves(0.012, [0.85, SIT.laid, 0.045]),
    };
    // The rail that hung lowest comes to lie nearest: the left hand takes it from the start; the right hand goes over to the other one.
    const railLeft = boardPoint(hold.left, 1, 0.6, new Vector3());
    const railRight = boardPoint(hold.right, -1, 0.6, new Vector3());
    const left: Way = { from: 0.05, to: 0.6, over: new Vector3(0.02, 0.06, 0.08), goal: (out) => this.fromBoard(out, railLeft.x - 0.015, railLeft.y + 0.075, railLeft.z, 0.55, 0.3) };
    const right: Way = { from: 0.5, to: 1.05, goal: (out) => this.fromBoard(out, railRight.x + 0.015, railRight.y + 0.075, railRight.z, -0.55, 0.3) };
    this.ways = { left: [left], right: [right] };
  }

  /** The board's turn by its nose's way, how far its nose is up, and its roll. */
  private turn(yaw: number, pitch: number, roll: number, out: Quaternion): Quaternion {
    return out.setFromAxisAngle(Y, yaw).multiply(new Quaternion().setFromAxisAngle(X, -pitch)).multiply(new Quaternion().setFromAxisAngle(Z, roll));
  }

  private onBoard(hand: HandTarget, board: BoardAt): HandTarget {
    const out = createHand();
    const back = board.quaternion.clone().invert();
    out.at.copy(hand.at).sub(board.position).applyQuaternion(back);
    out.turn.copy(back).multiply(hand.turn);
    out.elbow.copy(hand.elbow);
    return out;
  }

  private board!: BoardAt;
  /** A hand over a rail from above, at a place in the board's frame: `out` which way the fingers go over the edge. */
  private fromBoard(out: HandTarget, x: number, y: number, z: number, side: number, forward: number): void {
    const { position, quaternion } = this.board;
    out.at.set(x, y, z).applyQuaternion(quaternion).add(position);
    along.set(side, -0.8, forward).normalize();
    back.set(side > 0 ? 0.8 : -0.8, 0.6, 0.1);
    handTurn(along, back, out.turn).premultiply(quaternion);
    out.elbow.set(side > 0 ? 0.85 : -0.85, 0.1, -0.5).normalize();
  }

  /** How the board lies when it is down, for its nose and its slope: found once, on the sand as it is. */
  resting(out: BoardAt, fins: number): void {
    const hull = LAID.hull.dry + (LAID.hull.firm - LAID.hull.dry) * this.firm;
    // The nose down as far as the fins hold the tail up: the pitch at which the bottom and the fins' ends are both as deep as they go.
    const slope = (dz: number, dx: number) => (this.sand(this.tail.x + dx, this.tail.z + dz + 1.4) - this.sand(this.tail.x + dx, this.tail.z + dz)) / 1.4;
    const up = Math.atan(slope(0, 0));
    const across = Math.atan((this.sand(this.tail.x + 0.2, this.tail.z + 0.8) - this.sand(this.tail.x - 0.2, this.tail.z + 0.8)) / 0.4);
    let lo = -8 * DEG;
    let hi = 6 * DEG;
    const height = (pitch: number, f: number, h: number) => {
      this.turn(this.nose, up + pitch, across, out.quaternion);
      this.place(out.quaternion, out.position);
      return boardHeight(this.sand, out.position.x, out.position.z, out.quaternion, h, f);
    };
    for (let i = 0; i < 24; i += 1) {
      const mid = (lo + hi) / 2;
      // Tail up: the fins carry; tail down: the bottom does. Where both do, it rests.
      if (height(mid, fins, 10) < height(mid, 10, hull)) hi = mid; else lo = mid;
    }
    const y = height((lo + hi) / 2, fins, hull);
    out.position.y = y;
  }

  /** The board's origin, seen from above, when its tail stands at its place. */
  private place(turn: Quaternion, out: Vector3): void {
    scratch.copy(TAIL).applyQuaternion(turn);
    out.set(this.tail.x - scratch.x, 0, this.tail.z - scratch.z);
  }

  /** The movement at `t` (0 standing with the board under the arm, `SIT.laid` the board down), the hands' targets once the body is drawn. */
  moment(t: number, out: Moment, pushed = 0): void {
    const { pose, board } = out;
    const { standing, at } = this;
    const v = this.tracks;
    pose.hips.set(standing.hips.x, v.y(t), v.z(t)).add(at);
    pose.tip = v.tip(t);
    pose.turn = v.turn(t);
    pose.tilt = 0;
    pose.bend = v.bend(t);
    pose.side = v.side(t);
    pose.twist = v.twist(t);
    pose.look = v.look(t);
    pose.nod = v.nod(t);
    pose.cant = 0;
    for (const side of SIDES) {
      Object.assign(pose.feet[side], standing.feet[side]);
      pose.feet[side].x += at.x;
      pose.feet[side].z += at.z;
      pose.knees[side] = v.knees(t);
      pose.shrug[side] = 0;
      pose.round[side] = 0.3 * v.shrug(t);
      pose.curl[side] = 1.1;
      pose.open[side] = 0.15;
    }
    // The board on its own way: turned, and let down on its tail.
    const resting = this.rested(pushed);
    const k = reach((t - 0.9) / (SIT.laid - 0.9));
    this.turn(v.yaw(t), v.pitch(t), v.roll(t), board.quaternion);
    if (k > 0) board.quaternion.slerp(resting.quaternion, k);
    this.place(board.quaternion, board.position);
    const hull = LAID.hull.dry + (LAID.hull.firm - LAID.hull.dry) * this.firm;
    board.position.y = boardHeight(this.sand, board.position.x, board.position.z, board.quaternion, hull, v.fins(t) + pushed) + v.drop(t);
  }

  private readonly restCache = new Map<number, BoardAt>();
  private rested(pushed: number): BoardAt {
    const key = Math.round(pushed * 2000);
    let known = this.restCache.get(key);
    if (!known) {
      known = { position: new Vector3(), quaternion: new Quaternion() };
      this.resting(known, 0.045 + key / 2000);
      this.restCache.set(key, known);
    }
    return known;
  }

  /** The board while the chest still carries it, mixed in; then the hands. The body must be drawn. */
  carry(t: number, out: Moment): void {
    const k = this.tracks.held(t);
    if (k < 1) {
      const { body, standing, held } = this;
      const turn = this.q.copy(body.chestTurn).multiply(scratchTurn.copy(standing.chest.quaternion).invert());
      held.quaternion.copy(turn).multiply(standing.board.quaternion);
      body.at(BONES.spine[2], this.free);
      held.position.copy(standing.board.position).sub(standing.chest.position).applyQuaternion(turn).add(this.free);
      // (In place, `out.board` being where it goes.)
      held.position.lerp(out.board.position, k);
      held.quaternion.slerp(out.board.quaternion, k);
      out.board.position.copy(held.position);
      out.board.quaternion.copy(held.quaternion);
    }
    this.hands(t, out);
  }

  private hands(t: number, out: Moment): void {
    this.board = out.board;
    const { body, standing } = this;
    follow((hand) => {
      // The free arm hangs from the chest as it did.
      const start = standing.hands.left;
      const turn = this.q.copy(body.chestTurn).multiply(scratchTurn.copy(standing.chest.quaternion).invert());
      body.shoulder('left', scratch2);
      hand.at.copy(start.at).sub(this.leftShoulder).applyQuaternion(turn).add(scratch2);
      hand.turn.copy(turn).multiply(start.turn);
      hand.elbow.copy(start.elbow).applyQuaternion(turn);
    }, this.ways.left, t, out.hands.left);
    follow((hand) => {
      const { position, quaternion } = out.board;
      hand.at.copy(this.grip.at).applyQuaternion(quaternion).add(position);
      hand.turn.copy(quaternion).multiply(this.grip.turn);
      hand.elbow.copy(this.grip.elbow);
    }, this.ways.right, t, out.hands.right);
    // Going over from the lower rail to the other, the right hand goes round the board's bottom, not through it.
    const x = (t - 0.5) / 0.55;
    if (x > 0 && x < 1) out.hands.right.at.addScaledVector(scratch.set(-0.35, -0.9, 0).applyQuaternion(out.board.quaternion), 0.12 * (4 * x * (1 - x)) ** 2);
  }

  /** Where the left shoulder was as the surfer stood. */
  readonly leftShoulder = new Vector3();
}

const scratchTurn = new Quaternion();

/** The sitting body's own place: hips, feet and back, from which the way down ends and the way up begins. */
export class SitPlan {
  readonly lay: Lay;
  /** Picking the board up again, from where the feet have come in to. */
  readonly pick: Lay;
  /** How far the feet come in to get up, m (toward the seat). */
  readonly feetIn: number;
  private readonly seat = new Vector3();
  private readonly other = createMoment();
  private readonly com = new Vector3();
  /** The fins' last few centimetres: how much a hand on the tail pushes them in, m. */
  private readonly push: number;
  private readonly d: Record<string, (t: number) => number>;
  private readonly u: Record<string, (t: number) => number>;

  constructor(private readonly body: SitBody, private readonly standing: Standing, private readonly sand: SandAt, readonly firm: number) {
    const leg = body.thigh + body.shank;
    this.feetIn = 0.26 * leg;
    const tail = new Vector3(SIT.board.beside, 0, SIT.board.tail);
    const nose = SIT.board.turn * DEG;
    this.lay = new Lay(body, standing, sand, new Vector3(), tail, nose, firm, { left: 0.67, right: 0.56 });
    this.pick = new Lay(body, standing, sand, new Vector3(0, 0, -this.feetIn), tail, nose, firm, { left: 0.67 - this.feetIn / BOARD.length, right: 0.56 - this.feetIn / BOARD.length });
    body.at(BONES.arm.left, this.lay.leftShoulder);
    this.pick.leftShoulder.copy(this.lay.leftShoulder);
    this.push = LAID.fins.dry + (LAID.fins.firm - LAID.fins.dry) * firm - 0.045;
    this.seat.set(SIT.seat.beside, 0, -SIT.seat.behind * leg);
    this.seat.y = sand(this.seat.x, this.seat.z) + body.seat - 0.008 * (1 - firm);
    const { hips } = standing;
    const moves = (start: number, ...of: Move[]) => track(start, of);
    const low = body.ankleHeight + 0.6 * leg;
    // The way down, from the board laid on (its first `SIT.laid` s are `Lay`'s): the seat goes back and down as the left hand goes back to the sand.
    this.d = {
      y: moves(low, [1.6, 2.72, this.seat.y]),
      z: moves(-0.26 * leg, [1.6, 2.7, this.seat.z]),
      x: moves(hips.x, [1.6, 2.6, this.seat.x]),
      tip: moves(50 * DEG, [1.7, 2.75, SIT.seat.tip * DEG]),
      bend: moves(40 * DEG, [1.9, 2.8, 34 * DEG], [2.8, 3.7, SIT.seat.bend * DEG]),
      turn: moves(-16 * DEG, [1.6, 2.5, 6 * DEG], [2.8, 3.6, 0]),
      twist: moves(-26 * DEG, [1.6, 2.4, 14 * DEG], [2.8, 3.7, 0]),
      side: moves(10 * DEG, [1.6, 2.4, -7 * DEG], [2.75, 3.6, 0]),
      look: moves(-38 * DEG, [1.6, 2.1, 30 * DEG], [2.5, 3.2, 0]),
      nod: moves(42 * DEG, [1.7, 2.3, 34 * DEG], [2.5, 3.3, 3 * DEG]),
      knees: moves(14 * DEG, [1.7, 2.6, 9 * DEG]),
      push: moves(0, [2.25, 2.7, 1]),
      free: moves(0, [1.65, 2.35, 1]),
      weight: moves(0.055, [1.6, 2.3, -0.12]),
    };
    // The way up.
    const inZ = -this.feetIn;
    this.u = {
      y: moves(this.seat.y, [0.95, 1.75, low]),
      z: moves(this.seat.z, [0.75, 1.65, inZ - 0.26 * leg]),
      x: moves(this.seat.x, [0.8, 1.6, hips.x]),
      tip: moves(SIT.seat.tip * DEG, [0.3, 1.3, 46 * DEG], [1.3, 1.9, 50 * DEG]),
      bend: moves(SIT.seat.bend * DEG, [0.2, 1.1, 44 * DEG], [1.3, 1.9, 40 * DEG]),
      turn: moves(0, [0.3, 1, 6 * DEG], [1.1, 1.8, -16 * DEG]),
      twist: moves(0, [0.3, 0.9, 12 * DEG], [1.05, 1.75, -26 * DEG]),
      side: moves(0, [0.3, 0.9, -5 * DEG], [1.1, 1.8, 10 * DEG]),
      look: moves(0, [0.15, 0.6, 20 * DEG], [0.9, 1.5, -38 * DEG]),
      nod: moves(3 * DEG, [0.15, 0.7, 30 * DEG], [1, 1.6, 42 * DEG]),
      knees: moves(9 * DEG, [0.7, 1.5, 14 * DEG]),
      free: moves(1, [1.1, 1.6, 0]),
      weight: moves(-0.12, [0.9, 1.5, 0.055]),
    };
  }

  /** From standing to sitting, `t` s in. */
  down(t: number, out: Moment): void {
    const { body } = this;
    if (t <= SIT.laid) {
      this.lay.moment(t, out);
      this.settle(out, (moment) => this.lay.carry(t, moment), 0.055, 1);
      return;
    }
    const v = this.d;
    this.lay.moment(SIT.laid, out, this.push * v.push(t));
    this.trunk(out.pose, v, t);
    const relax = reach((t - 2.7) / 0.9);
    for (const side of SIDES) { out.pose.round[side] = 0.3 * (1 - reach((t - 1.6) / 0.8)) + 0.12 * relax; }
    this.settle(out, () => this.downHands(t, out), v.weight(t), 1 - v.free(t));
  }

  private trunk(pose: SitPose, v: Record<string, (t: number) => number>, t: number): void {
    pose.hips.set(v.x(t), v.y(t), v.z(t));
    pose.tip = v.tip(t);
    pose.turn = v.turn(t);
    pose.bend = v.bend(t);
    pose.twist = v.twist(t);
    pose.side = v.side(t);
    pose.look = v.look(t);
    pose.nod = v.nod(t);
    for (const side of SIDES) pose.knees[side] = v.knees(t);
  }

  /** Draws the body, its hands' targets and its arms, the hips moved so that its weight stands where it should (`at` ahead of the feet's ankles, m; `share` how much of that counts). */
  private settle(out: Moment, hands: (out: Moment) => void, at: number, share: number, feet = 0): void {
    const { body, com } = this;
    for (let i = 0; ; i += 1) {
      body.draw(out.pose);
      hands(out);
      for (const side of SIDES) body.drawArm(side, out.hands[side], out.pose.curl[side], out.pose.open[side]);
      if (i === 3 || share <= 0) return;
      body.weight(com, out.board.position, 0.04 * share);
      out.pose.hips.z += (feet + at - com.z) * share * 1.15;
      out.pose.hips.x += (0 - com.x) * share * 1.15;
    }
  }

  private readonly sandHand = (x: number, z: number, out: HandTarget): void => {
    out.at.set(x, this.sand(x, z) + 0.045, z);
    handTurn(along.set(0.85, -0.08, 0.3), Y, out.turn);
    out.elbow.set(0.3, 0.2, -1).normalize();
  };

  /** Both forearms on the knees, the left hand round the right wrist. */
  private readonly onKnee: Record<Side, (out: HandTarget) => void> = {
    right: (out) => {
      const { body } = this;
      const near = body.at(BONES.leg.right, scratch);
      const far = body.at(BONES.leg.left, scratch2);
      out.at.set((near.x + far.x) / 2 - 0.01, (near.y + far.y) / 2 + 0.03, Math.max(near.z, far.z) + 0.15);
      handTurn(along.set(0.55, -0.75, 0.35), back.set(-0.25, 0.25, 0.9), out.turn);
      out.elbow.set(-0.9, -0.5, 0.1).normalize();
    },
    left: (out) => {
      const { body } = this;
      const near = body.at(BONES.leg.left, scratch);
      const far = body.at(BONES.leg.right, scratch2);
      out.at.set((near.x + far.x) / 2 + 0.05, (near.y + far.y) / 2 + 0.05, Math.max(near.z, far.z) + 0.11);
      handTurn(along.set(-0.8, -0.35, 0.45), back.set(0.1, 0.5, 0.85), out.turn);
      out.elbow.set(0.9, -0.5, 0.1).normalize();
    },
  };

  /** The right hand on the board's tail, pushing it down. */
  private readonly onTail = (out: HandTarget, board: BoardAt): void => {
    boardPoint(0.2, 0.25, 1, out.at).applyQuaternion(board.quaternion).add(board.position);
    out.at.y += 0.05;
    handTurn(along.set(-0.35, -0.1, -0.9), Y, out.turn);
    out.elbow.set(-0.7, 0.2, 0.6).normalize();
  };

  private downHands(t: number, out: Moment): void {
    const { seat } = this;
    this.lay.carry(SIT.laid, this.keep(out));
    const from = this.other.hands;
    const left: Way[] = [
      { from: 1.6, to: 2.38, over: new Vector3(0.14, 0.2, 0.12), goal: (hand) => this.sandHand(seat.x + 0.29, seat.z - 0.03, hand) },
      { from: 2.95, to: 3.75, over: new Vector3(0.1, 0.12, 0), goal: (hand) => this.onKnee.left(hand) },
    ];
    const right: Way[] = [
      { from: 1.62, to: 2.4, over: new Vector3(-0.05, 0.15, 0), goal: (hand) => this.onTail(hand, out.board) },
      { from: 2.8, to: 3.55, over: new Vector3(-0.08, 0.14, 0), goal: (hand) => this.onKnee.right(hand) },
    ];
    follow((hand) => { mixHand(hand, from.left, 1); }, left, t, out.hands.left);
    follow((hand) => { mixHand(hand, from.right, 1); }, right, t, out.hands.right);
  }

  /** The board of `out` in a moment of our own, for the hands that still have it. */
  private keep(out: Moment): Moment {
    this.other.board.position.copy(out.board.position);
    this.other.board.quaternion.copy(out.board.quaternion);
    return this.other;
  }

  /** From sitting to standing, `t` s in. */
  up(t: number, out: Moment): void {
    const v = this.u;
    const picked = this.pickTime(t);
    this.pick.moment(Math.min(picked, SIT.laid), out, this.push * reach((picked - 1.2) / 0.4));
    if (t >= 1.95) {
      this.settle(out, (moment) => this.pick.carry(picked, moment), 0.055, 1, -this.feetIn);
      return;
    }
    this.trunk(out.pose, v, t);
    for (const [side, from] of [['right', 0.2], ['left', 0.55]] as const) {
      const foot = out.pose.feet[side];
      const x = Math.max(0, Math.min(1, (t - from) / 0.45));
      foot.z = this.standing.feet[side].z - this.feetIn * reach(x);
      foot.lift = 0.045 * (4 * x * (1 - x)) ** 1.5;
      foot.pitch = 0;
      out.pose.round[side] = 0.12 + 0.18 * reach((t - 1.1) / 0.7);
    }
    this.settle(out, () => this.upHands(t, out), v.weight(t), 1 - v.free(t), -this.feetIn);
  }

  /** The board's way up is its way down run backward, a little calmer. */
  pickTime(t: number): number {
    return Math.max(0, SIT.laid - Math.max(0, t - 1.95) * (SIT.laid / (SIT.up - 1.95)));
  }

  private upHands(t: number, out: Moment): void {
    const { seat } = this;
    this.pick.carry(SIT.laid, this.keep(out));
    const to = this.other.hands;
    const left: Way[] = [
      { from: 0.2, to: 0.75, over: new Vector3(0.1, 0.08, 0), goal: (hand) => this.sandHand(seat.x + 0.29, seat.z + 0.05, hand) },
      { from: 1.15, to: 1.85, over: new Vector3(0.05, 0.12, 0.1), goal: (hand) => { mixHand(hand, to.left, 1); } },
    ];
    const right: Way[] = [
      { from: 0.1, to: 0.8, over: new Vector3(-0.05, 0.08, 0), goal: (hand) => this.onKnee.right(hand) },
      { from: 0.9, to: 1.75, over: new Vector3(-0.05, 0.08, 0), goal: (hand) => { mixHand(hand, to.right, 1); } },
    ];
    follow(this.onKnee.left, left, t, out.hands.left);
    follow(this.onKnee.right, right, t, out.hands.right);
  }
}
