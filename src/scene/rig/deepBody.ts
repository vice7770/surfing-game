import { type Bone, Quaternion, Vector3 } from 'three';
import { BONES, MIDDLE_FINGER, type Side } from './humanoidBones';
import type { RiderVisualState } from './riderVisualState';
import { POINT } from './riderVisualState';
import { solveTwoBone } from './twoBoneIk';

/**
 * **In a deep turn the water is where it is** (`?deepBody=on`). The drawn body is laid out from the ride's own points and the clips' shapes, and neither knows how high the water stands beside the board: past about 45 degrees of
 * lean the inside arm went through it to the elbow, and the rear knee after it. In the owner's photos and clips (P5 to P7; 52, 57, 59) the inside hand skims the surface with its fingers or hangs over it, the elbow is well clear, and the
 * knees are out. Here, last of all, over the body as drawn:
 * - **The hand** comes up along the water's own normal till its palm is `over` the surface, or, by as much as the ride's own hand is at the water (`touch`: in Low, where it brakes), on it: never deeper than the ride's. The elbow bends for it, its
 *   side kept, and the arm goes out from under the shoulder where the water leaves it no room to hang (`folds`). The hand stays in line with its forearm as it was.
 * - **The elbow** goes round the line from the shoulder to the hand till it is out (`elbow`).
 * - **A knee** goes round the line from the hip to the ankle, no further than a hip turns (`knee`); hip and foot stay where they are. Where that isn't enough it stays in the water by the rest.
 * Nothing moves where nothing is near the water, and nothing on a body that stands up. No force, no point of the ride and no camera reads any of it.
 */
export const DEEP_BODY = {
  /** All of it from the second lean of the body on (feet to hips from plumb, degrees), none under the first. */
  lean: [25, 38],
  /** Where the middle of the palm stays over the water, m: the fingers hang about 8 cm further, so they skim it (P6, P7); and where it is on it, the ride's hand touching: half a hand's thickness. */
  over: 0.05, on: 0.01,
  /** From so far before that the arm begins to give way, m: no kink as it comes to the water. Est. */
  band: 0.05,
  /** With the hips so far over the water, m, all of it, and nothing any more at the first: that body is going in, and its hand with it. Est.: in the deepest turns ridden to their end the hips stay 0.3 over. */
  goesIn: [0.05, 0.2],
  /** The hand comes no nearer to its shoulder than this share of the arm (the elbow bent by some 65 degrees): from there on the arm goes out to the side over the water, as in P5 to P7, and doesn't fold up under the shoulder. */
  folds: 0.85,
  /** The elbow's and the knee's middle over the water, m: the joint's own half thickness and a little. */
  elbow: 0.07, knee: 0.07,
  /** A joint is turned round its limb only as far as that lifts it: nothing on a limb that stands square to the water up to the first (the share of the turn's way that goes up), all of it from the second. Est. */
  lifts: [0.45, 0.7],
  /** All of the turn from so many degrees on beside the lowest place under the limb's line, none in it. Est. */
  beside: 25,
  /** A knee goes no further round than this, degrees: a bent hip turns 35 to 45 either way (AAOS joint ranges, recalled). */
  turns: 35,
  /** The water is heard with this on the way up, rad/s (ripples a board crosses in a few hundredths of a second don't shake the arm), and an arm or a leg let down again with this: as the body comes up the water falls away under the hand within a tenth of a second, and an arm that followed it would drop. Est. */
  hears: [30, 9],
} as const;

const DEG = Math.PI / 180;
const smooth = (x: number) => { const s = Math.max(0, Math.min(1, x)); return s * s * (3 - 2 * s); };
/** `value` where it is over nothing by more than `band`, 0 below that, with no kink between. */
const softOver = (value: number, band: number) => (value >= band ? value : value <= -band ? 0 : (value + band) ** 2 / (4 * band));

type Water = (x: number, z: number) => number;
interface Limb { upper: Bone; lower: Bone; end: Bone }

export class DeepBody {
  /** How far each hand and each knee was moved in the last picture, m (left, right): for the tests and the measuring tools. */
  readonly moved = { hands: [0, 0] as [number, number], knees: [0, 0] as [number, number] };
  /** How far the body is in such a turn, 0 to 1. */
  share = 0;
  private readonly lift = [new Heard(), new Heard()];
  /** How far round each elbow and each knee is, rad, signed. */
  private readonly rounds = { hands: [new Heard(), new Heard()], knees: [new Heard(), new Heard()] };
  private readonly arms: readonly [Limb, Limb];
  private readonly legs: readonly [Limb, Limb];
  private readonly knuckle: readonly [Bone, Bone];
  private readonly chest: Bone;
  private readonly s = {
    root: new Vector3(), mid: new Vector3(), end: new Vector3(), palm: new Vector3(), normal: new Vector3(), pole: new Vector3(), to: new Vector3(), out: new Vector3(), elbow: new Vector3(), wrist: new Vector3(),
    fore: new Vector3(), now: new Vector3(), axis: new Vector3(), top: new Vector3(), side: new Vector3(), a: new Vector3(), b: new Vector3(), turn: new Quaternion(), kept: new Quaternion(),
  };

  constructor(private readonly bones: ReadonlyMap<string, Bone>) {
    const of = (name: string) => bones.get(name)!;
    const both = (f: (side: Side) => Limb) => [f('left'), f('right')] as const;
    this.arms = both((side) => ({ upper: of(BONES.arm[side]), lower: of(BONES.foreArm[side]), end: of(BONES.hand[side]) }));
    this.legs = both((side) => ({ upper: of(BONES.upLeg[side]), lower: of(BONES.leg[side]), end: of(BONES.foot[side]) }));
    this.knuckle = [of(BONES.fingers.left[MIDDLE_FINGER][0]), of(BONES.fingers.right[MIDDLE_FINGER][0])];
    this.chest = of(BONES.spine[2]);
  }

  reset(): void {
    this.share = 0;
    for (const of of [this.moved.hands, this.moved.knees]) of.fill(0);
    for (const heard of [...this.lift, ...this.rounds.hands, ...this.rounds.knees]) heard.reset();
  }

  apply(state: RiderVisualState): void {
    const { water } = state;
    // Without a drawn water to ask, nothing; in a fall what is left of it runs out.
    if (!water) {
      if (this.share > 0 || this.moved.hands[0] + this.moved.hands[1] > 0) this.reset();
      return;
    }
    const { a, b } = this.s, { points } = state, { lean, goesIn } = DEEP_BODY;
    a.copy(points[POINT.leftFoot]).add(points[POINT.rightFoot]).multiplyScalar(0.5);
    const leans = b.copy(points[POINT.pelvis]).sub(a).normalize().y;
    const { x, y, z } = points[POINT.pelvis];
    this.share = state.phase !== 'standing' ? 0 : state.standingBlend * smooth((Math.acos(Math.max(-1, Math.min(1, leans))) / DEG - lean[0]) / (lean[1] - lean[0])) * smooth((y - water(x, z) - goesIn[0]) / (goesIn[1] - goesIn[0]));
    if (this.share <= 0 && ![this.lift, this.rounds.hands, this.rounds.knees].some((of) => of.some((it) => it.on))) {
      if (this.moved.hands[0] + this.moved.hands[1] + this.moved.knees[0] + this.moved.knees[1] > 0) this.reset();
      return;
    }
    this.bones.get(BONES.hips)!.updateWorldMatrix(true, true);
    for (const i of [0, 1] as const) {
      this.moved.knees[i] = this.knee(state, water, i);
      this.moved.hands[i] = this.hand(state, water, i);
    }
  }

  /** The hand and its elbow out of the water. How far the wrist went, m. */
  private hand(state: RiderVisualState, water: Water, i: 0 | 1): number {
    const { root, mid, end, palm, normal, pole, to, out, elbow, wrist, fore, now, turn, a } = this.s;
    const { upper, lower, end: hand } = this.arms[i];
    const { over, on, band, folds } = DEEP_BODY;
    at(upper, root); at(lower, mid); at(hand, end); at(this.knuckle[i], palm);
    square(water, end, normal);
    // As deep as the ride's own hand, as far as that is at the water; over it otherwise.
    const touch = Number.isFinite(state.touch[i]) ? Math.max(0, Math.min(1, state.touch[i])) : 0;
    const rides = touch > 0 ? Math.max(0, under(water, state.points[i === 0 ? POINT.leftHand : POINT.rightHand], normal)) : 0;
    const allowed = -over + (rides + over - on) * touch;
    const deep = Math.max(under(water, palm, normal), under(water, end, normal)) - allowed;
    const [long, short] = [mid.distanceTo(root), end.distanceTo(mid)];
    fore.copy(end).sub(mid).normalize();
    palm.sub(end);
    now.copy(end).sub(root).normalize();
    pole.copy(mid).sub(root);
    pole.addScaledVector(now, -pole.dot(now)).normalize();
    // Out from under the shoulder: away from the chest, on the water.
    out.copy(root).sub(at(this.chest, a));
    out.addScaledVector(normal, -out.dot(normal)).normalize();
    // An arm bent further than that already is not stretched out by it.
    const near = Math.min(folds * (long + short), end.distanceTo(root)), far = (long + short) * 0.985;
    let lift = softOver(deep, band);
    // The hand goes with its forearm, so how deep it is depends on how the arm lies: a few looks settle it.
    for (let look = 0; look < 4 && lift > 0; look += 1) {
      this.place(root, end, normal, out, lift, near, far, to);
      solveTwoBone(root, long, short, to, pole, elbow, wrist);
      turn.setFromUnitVectors(fore, now.copy(wrist).sub(elbow).normalize());
      now.copy(palm).applyQuaternion(turn).add(wrist);
      lift = Math.max(0, softOver(lift + Math.max(under(water, now, normal), under(water, wrist, normal)) - allowed, band));
    }
    const gone = this.lift[i].follow(this.share * lift, state.clock);
    if (gone > 1e-5) this.place(root, end, normal, out, gone, near, far, to);
    else to.copy(end);
    solveTwoBone(root, long, short, to, pole, elbow, wrist);
    const rounds = this.clear(water, root, wrist, elbow, normal, DEEP_BODY.elbow, 180, 'hands', i, state.clock);
    if (gone <= 1e-5 && Math.abs(rounds) <= 1e-4) return 0;
    aim(upper, mid.sub(root), now.copy(elbow).sub(root));
    aim(lower, at(hand, a).sub(at(lower, mid)), now.copy(wrist).sub(mid));
    return to.distanceTo(end);
  }

  /** Where the wrist goes, lifted by `lift` along the water's normal: no nearer to the shoulder than `least`, out along the water where it would be, and no further than `most`. */
  private place(root: Vector3, end: Vector3, normal: Vector3, away: Vector3, lift: number, least: number, most: number, to: Vector3): void {
    const { side, a, b } = this.s;
    to.copy(end).addScaledVector(normal, lift).sub(root);
    const high = to.dot(normal);
    b.copy(to).addScaledVector(normal, -high);
    const level = b.length();
    // The way out: where the hand is out already, there; straight under the shoulder, away from the chest.
    side.copy(b).addScaledVector(away, Math.max(0, 0.15 - level)).normalize();
    const far = Math.sqrt(Math.max(0, least * least - high * high));
    const goes = far + softOver(level - far, 0.03);
    // Its way along the water changes with the lift, in length and in direction: a hand that passes under its shoulder, hardly lifted, stays on its own.
    to.copy(b).lerp(side.multiplyScalar(goes), smooth(lift / 0.05)).add(a.copy(normal).multiplyScalar(high));
    if (to.length() > most) to.setLength(most);
    to.add(root);
  }

  /**
   * The middle joint taken round the line from `root` to `end` till it is `clear` over the water, by `most` degrees at most, the shorter way round. Followed softly. How far round it is, rad.
   */
  private clear(water: Water, root: Vector3, end: Vector3, mid: Vector3, normal: Vector3, clear: number, most: number, of: 'hands' | 'knees', i: 0 | 1, clock: number): number {
    const { axis, turn } = this.s, heard = this.rounds[of][i];
    axis.copy(end).sub(root).normalize();
    const round = heard.follow(this.asks(water, root, mid, normal, clear, most), clock);
    if (Math.abs(round) > 1e-4) mid.sub(root).applyQuaternion(turn.setFromAxisAngle(axis, -round)).add(root);
    return round;
  }

  /** How far round `clear` asks for, rad, about `axis`: signed as the joint lies to one side of straight up or the other. */
  private asks(water: Water, root: Vector3, mid: Vector3, normal: Vector3, clear: number, most: number): number {
    const { axis, top, side, a } = this.s;
    const rise = this.share * softOver(under(water, mid, normal) + clear, DEEP_BODY.band);
    if (rise <= 0) return 0;
    a.copy(mid).sub(root);
    a.addScaledVector(axis, -a.dot(axis));
    const off = a.length();
    top.copy(normal).addScaledVector(axis, -normal.dot(axis));
    const steep = top.length();
    const lifts = smooth((steep - DEEP_BODY.lifts[0]) / (DEEP_BODY.lifts[1] - DEEP_BODY.lifts[0]));
    if (off < 0.01 || lifts <= 0) return 0;
    top.divideScalar(steep);
    side.crossVectors(axis, top);
    const [up, across] = [a.dot(top) / off, a.dot(side) / off];
    const angle = Math.atan2(across, up);
    const goal = Math.acos(Math.max(-1, Math.min(1, up + rise / (off * steep))));
    // Hanging straight under the line it would go round to one side in this picture and to the other in the next, and gain little by either: it comes in with the angle.
    const beside = smooth((Math.PI - Math.abs(angle)) / (DEEP_BODY.beside * DEG));
    return Math.sign(angle) * Math.max(0, Math.min(most * DEG, Math.abs(angle) - goal)) * lifts * beside;
  }

  /** A knee out of the water as far as its hip turns: hip and foot stay. How far it went, m. */
  private knee(state: RiderVisualState, water: Water, i: 0 | 1): number {
    const { root, mid, end, normal, now, elbow, kept, a } = this.s;
    const { upper, lower, end: foot } = this.legs[i];
    at(upper, root); at(lower, mid); at(foot, end);
    square(water, mid, normal);
    elbow.copy(mid);
    if (Math.abs(this.clear(water, root, end, elbow, normal, DEEP_BODY.knee, DEEP_BODY.turns, 'knees', i, state.clock)) <= 1e-4) return 0;
    foot.getWorldQuaternion(kept);
    aim(upper, a.copy(mid).sub(root), now.copy(elbow).sub(root));
    aim(lower, at(foot, a).sub(at(lower, root)), now.copy(end).sub(root));
    setTurn(foot, kept);
    return elbow.distanceTo(mid);
  }
}

/** A number heard softly in time (one pole, `DEEP_BODY.hears`: quicker up than down), starting at what it finds. */
class Heard {
  private value = 0;
  private clock = Number.NaN;
  reset(): void { this.value = 0; this.clock = Number.NaN; }
  /** Not all the way down again yet. */
  get on(): boolean { return Math.abs(this.value) > 1e-4; }
  follow(value: number, clock: number): number {
    const dt = clock - this.clock;
    this.clock = clock;
    if (dt > 0 && dt < 0.25) this.value += (value - this.value) * (1 - Math.exp(-DEEP_BODY.hears[Math.abs(value) > Math.abs(this.value) ? 0 : 1] * dt));
    else if (dt !== 0) this.value = value;
    return this.value;
  }
}

const at = (bone: Bone, out: Vector3) => out.setFromMatrixPosition(bone.matrixWorld);
/** The water's normal under a place, over 0.15 m each way: what a hand feels, not a ripple. */
function square(water: Water, p: Vector3, out: Vector3): Vector3 {
  const d = 0.15;
  return out.set((water(p.x - d, p.z) - water(p.x + d, p.z)) / (2 * d), 1, (water(p.x, p.z - d) - water(p.x, p.z + d)) / (2 * d)).normalize();
}
/** How far a place is under the water, m, along its normal. */
const under = (water: Water, p: Vector3, normal: Vector3) => (water(p.x, p.z) - p.y) * normal.y;

const world = new Quaternion();
const parent = new Quaternion();
const by = new Quaternion();
function setTurn(bone: Bone, turn: Quaternion): void {
  bone.parent!.getWorldQuaternion(parent).invert();
  bone.quaternion.copy(parent.multiply(turn));
  bone.updateMatrixWorld(true);
}
/** Turns a bone so that what pointed along `from` points along `to`, in the world. */
function aim(bone: Bone, from: Vector3, to: Vector3): void {
  bone.getWorldQuaternion(world).premultiply(by.setFromUnitVectors(from.normalize(), to.normalize()));
  setTurn(bone, world);
}
