import { Quaternion, Vector3 } from 'three';
import { DUCK_BODY } from '../../physics/duckingBody';
import { BOARD_CENTRE, BOARD_LENGTH, deckAt, drawnDeckAt, railHalfWidth } from './boardDeck';
import { Follower } from './causeFilter';
import type { Side } from './humanoidBones';
import type { RiderVisualState } from './riderVisualState';
import { RIG_SWITCHES } from './stanceBlend';

const smooth = (x: number) => { const s = Math.max(0, Math.min(1, x)); return s * s * (3 - 2 * s); };
const mix = (a: number, b: number, share: number) => a + (b - a) * share;
/** `x` itself while small, and never past `most` either way: a push of the physics shows, however far it goes. */
const bounded = (x: number, most: number) => most * Math.tanh(x / most);
const DEG = Math.PI / 180;

/**
 * **The duck-dive drawn as a surfer does it** (`?duckDrawn=trail`; drawn only, the player's own surfer).
 *
 * The physics' ducking body is seven points: the hands roped to the rails, one leg's point sprung to the tail, and the other leg on a 0.5 m link that nothing
 * holds. It swings to 80 degrees out to the side of the trunk, or forward past the hips, and the drawing pointed the leg at it. The trunk itself is pushed up to
 * 0.3 m across the board and turned 40 degrees over it, and any way round while the board comes up.
 *
 * So the dive has a shape of its own (metres and degrees on the board, `[let go, pressing]`): the hips low toward the tail, the chest over the board between nearly
 * straight arms, the palms on the rails with the fingers round them, the back knee on the tail, the free leg trailing in the trunk's line, high and close to the
 * other. The trunk is pushed toward it from where the physics has it, by `most` at the most, while the board is pressed; as it is let go the trunk is the physics'
 * again (`ease`). The legs hang from the drawn trunk and never from the loose point: that only sways the free one a little.
 *
 * On the way up (`up`) the physics' trunk lies any way over the board, across it or on its head, and legs in its line made a handstand of that. There the legs
 * leave its line for the board's own, toward the end of the board that is nearer, the body rolled a little so that the hips fold forward for it.
 */
export const DIVE_TRAIL = {
  /** Pressing, where the hips and the top of the chest are drawn toward: over the deck (the chest by the length of the surfer's arms), and along the board from its middle. */
  hips: { over: 0.27, along: -0.32 },
  chest: { over: 0.82, along: 0.2 },
  /** The drawn trunk is this far from the physics' at most, m; pushed there, and given back, in `ease` s. */
  most: 0.15,
  ease: 0.35,
  /** The head is drawn no further off the trunk's line than this, to the side and up or down; pressing, the arms push the chest up by `pressed` (sines). */
  bend: { aside: 0.2, arch: 0.35, pressed: 0.42 },
  /** The free leg behind the hip: lifted off the trunk's line, out to its own side; the physics' leg moves it by `sway` at most (a sine), at `pace`; the leg keeps to the trunk's line and off the deck at `keep` (`Follower`). */
  free: { lift: [3, 10], out: 3, sway: 0.1, pace: 10, keep: 40, reach: 0.98 },
  /** A trailing leg is kept so far over the drawn deck, m, where it is over the board, or `beside` m off it. */
  clear: { over: 0.08, beside: 0.16 },
  /** The knee on the tail: its middle over the drawn deck, across from the board's middle; the shin's lift off the deck. */
  knee: { over: 0.05, across: 0.07, shin: 14 },
  /** The hand on the rail: where the fingers point (out over the rail, down it, toward the nose), and the palm's middle from the wrist: along the hand, and under it. */
  hand: { out: 0.72, down: 0.55, ahead: 0.42, along: 0.065, under: 0.028 },
  /** A hand this far short of its rail, m, lies flat on the deck instead, its wrist `over` it. */
  short: { from: 0.02, to: 0.07, over: 0.045 },
  /** The arms are on the rails so long after the dive begins, s. */
  arms: 0.42,
  /**
   * Coming up, a hand further than `off` m short of its rail lets go in `ease` s: the arm floats, `out` of its reach long, turned `aside` from the way to the rail
   * (up off the deck and out over its side). It takes the rail again once that is within `back` m, and changes its mind no sooner than in `wait` s.
   */
  loose: { off: 0.02, back: 0.004, ease: 0.32, wait: 0.5, out: 0.78, aside: [0.7, 0.6] },
  /**
   * The way up, in `ease` s from the press's end (degrees). A trunk within `from` of the board's long line keeps its legs as they are; past it they stay `left` off
   * that line at most, folding at the hips `fold` forward, `back` backward and `side` to the side at most, the knees bent `knee`, `over` m clear of the deck. The
   * legs go toward the nose instead of the tail (or back) once the trunk points `turn` past square across the board. The body rolls `roll` at most toward the
   * fold. They turn after the trunk at `pace` (1/s) and no faster than `most` (rad/s).
   */
  up: { ease: 0.4, from: 14, left: 18, fold: 88, back: 14, side: 28, knee: 20, over: 0.085, turn: 20, roll: 65, pace: 12, most: 6 },
} as const;

/** Whether this surfer's dive is drawn so: the switch, and a player whose stroke the page knows (another's body, sent in few numbers, is drawn as it was). */
export const divesTrailing = (state: RiderVisualState): boolean => RIG_SWITCHES.duckDrawn === 'trail' && Number.isFinite(state.stroke.left);

/** One surfer's dive: how far its trunk is drawn from the physics', and how its limbs lay before it. */
export class DiveTrail {
  /** The hips' and the chest's push, on the board, m. */
  private readonly off = [new Vector3(), new Vector3()] as const;
  private readonly inverse = new Quaternion();
  private readonly a = new Vector3();
  private readonly b = new Vector3();
  private readonly out = new Vector3();
  private readonly behind = new Vector3();
  private readonly line = new Vector3();
  private readonly sway = { left: swaying(), right: swaying() };
  /** How each limb was drawn lying, on the board: its elbow's or knee's side, the hand's line and its back. */
  private readonly laid = { left: laidLimbs(), right: laidLimbs() };
  /** Where the chest faced, on the board. */
  private readonly faced = new Vector3();
  /** How much of the push, and of the head's straightening, is drawn, 0 to 1 (before their easing), and when that was, s. */
  private pushed = 0;
  private held = 0;
  private clock = Number.NaN;
  /** The way up: whether the board was pressed, how much of it is drawn, which end the legs go to (-1 the tail), the body's roll, rad, and the legs' line. */
  private wasPressed = false;
  private rises = 0;
  private toward = -1;
  private rolled = 0;
  private readonly legs = new Vector3();
  private readonly front = { left: new Vector3(), right: new Vector3() };

  reset(): void {
    this.wasPressed = false;
    this.rises = this.rolled = 0;
    this.toward = -1;
    this.legs.set(0, 0, 0);
    for (const hand of [this.hands.left, this.hands.right]) Object.assign(hand, { off: false, share: 0, since: 1 });
    this.pushed = 0;
    this.held = 0;
    this.clock = Number.NaN;
    this.faced.set(0, 0, 0);
    for (const sway of [this.sway.left, this.sway.right]) for (const one of Object.values(sway)) one.reset();
    for (const limbs of [this.laid.left, this.laid.right]) for (const way of Object.values(limbs)) way.set(0, 0, 0);
  }

  /**
   * The hips and the chest pushed toward the dive's shape (`DIVE_TRAIL.most`) while `pressing`, and given back after, whatever comes then (climbing back on, a
   * fall). The push is on the board's own axes, so what is left of it turns with the board. The head, as loose in the physics as the leg, is kept in the trunk's
   * line for the whole of the dive (`straighten`): the drawn back bends toward it.
   */
  trunk(state: RiderVisualState, diving: boolean, pressing: boolean, arm: number): void {
    const { hips, chest, most, ease } = DIVE_TRAIL;
    const { points } = state;
    const dt = state.clock - this.clock;
    this.clock = state.clock;
    // A late picture takes no more than three of them.
    const step = dt >= 0 && dt < LONGEST ? Math.min(dt, 0.05) / ease : 1;
    this.pushed = Math.max(0, Math.min(1, this.pushed + (pressing ? step : -step)));
    this.held = Math.max(0, Math.min(1, this.held + (diving ? step : -step)));
    this.comeUp(state, diving, pressing, dt >= 0 && dt < LONGEST ? dt : LONGEST);
    if (this.held === 0 && this.pushed === 0) return;
    const [pelvis, torso] = this.off;
    if (pressing) {
      pelvis.set(0, deckAt(hips.along) + hips.over, hips.along);
      torso.set(0, deckAt(chest.along) + chest.over * arm, chest.along);
      for (const [i, off] of this.off.entries()) {
        off.sub(this.toBoard(state, points[i], this.a));
        const far = off.length();
        if (far > 1e-6) off.multiplyScalar(bounded(far, most) / far);
      }
    }
    const share = smooth(this.pushed);
    for (const [i, off] of this.off.entries()) points[i].addScaledVector(this.a.copy(off).applyQuaternion(state.boardQuaternion), share);
    this.straighten(state, smooth(this.held), share);
  }

  /** The head's point `share` of the way into the trunk's line, no further off it to the side and to the back or front than `DIVE_TRAIL.bend`. */
  private straighten(state: RiderVisualState, share: number, pressed: number): void {
    const [pelvis, torso, head] = state.points;
    const { bend } = DIVE_TRAIL;
    const up = this.a.subVectors(torso, pelvis).normalize();
    const own = this.b.subVectors(head, torso);
    const long = own.length();
    const side = this.out.set(0, 1, 0).applyQuaternion(state.boardQuaternion).cross(up);
    if (side.lengthSq() < 1e-4 || long < 1e-6) return;
    own.divideScalar(long);
    const over = this.behind.crossVectors(up, side.normalize());
    const aside = bounded(own.dot(side), bend.aside);
    const arch = mix(bounded(own.dot(over), bend.arch), bend.pressed, pressed);
    own.copy(up).multiplyScalar(Math.sqrt(1 - aside * aside - arch * arch)).addScaledVector(side, aside).addScaledVector(over, arch);
    head.lerp(own.multiplyScalar(long).add(torso), share);
  }

  /** The way up's legs and roll, `dt` s on: worked in steps, so that a late picture goes as far as the ones it stands for. */
  private comeUp(state: RiderVisualState, diving: boolean, pressing: boolean, dt: number): void {
    const { up } = DIVE_TRAIL;
    this.passed = dt;
    this.presses = pressing;
    if (!diving) {
      // Climbing on, the body rolls back to lie as the hands come back (rolled still, they passed close by their own shoulders), and one that had let go comes too.
      this.rolled -= Math.sign(this.rolled) * Math.min(Math.abs(this.rolled), up.most * Math.min(dt, 0.05));
      for (const hand of [this.hands.left, this.hands.right]) hand.share = Math.max(0, hand.share - dt / DIVE_TRAIL.loose.ease);
      this.wasPressed = false;
      this.rises = 0;
      return;
    }
    if (pressing) this.wasPressed = true;
    if (!this.wasPressed) {
      for (const hand of [this.hands.left, this.hands.right]) Object.assign(hand, { off: false, share: 0, since: 1 });
      this.rolled = 0;
      return;
    }
    this.rises = Math.max(0, Math.min(1, this.rises + (pressing ? -dt : dt) / up.ease));
    const spine = this.a.subVectors(state.points[1], state.points[0]).applyQuaternion(this.inverse.copy(state.boardQuaternion).invert()).normalize();
    if (this.rises === 0) {
      this.toward = -1;
      this.legs.copy(spine).negate();
      this.rolled = 0;
      return;
    }
    if (spine.z * this.toward > Math.sin(up.turn * DEG)) this.toward = -this.toward;
    // How far the trunk's line is off the board's, and the way there from it, square to the spine.
    const off = Math.acos(Math.max(-1, Math.min(1, -spine.z * this.toward)));
    const share = smooth(this.rises);
    const fold = Math.max(0, off - eased(off, up.from * DEG, up.left * DEG)) * share;
    const way = this.b.set(0, 0, this.toward).addScaledVector(spine, -this.toward * spine.z);
    const wish = this.out.copy(spine).negate();
    let roll = 0;
    if (way.lengthSq() > 1e-6) {
      way.normalize();
      wish.multiplyScalar(Math.cos(fold)).addScaledVector(way, Math.sin(fold));
      // Rolled about the spine toward the fold, from facing the deck; a fold straight back over it rolls nobody round.
      this.faceDeck(spine, this.behind);
      const round = Math.atan2(this.line.crossVectors(this.behind, way).dot(spine), this.behind.dot(way));
      roll = Math.sign(round) * Math.min(Math.abs(round), up.roll * DEG) * smooth(fold / (45 * DEG)) * smooth((170 * DEG - Math.abs(round)) / (50 * DEG));
    }
    for (let left = Math.min(dt, LONGEST); left > 1e-6; left -= STEP) {
      const step = Math.min(left, STEP);
      const go = 1 - Math.exp(-up.pace * step);
      const angle = this.legs.angleTo(wish);
      if (angle > 1e-4) turn(this.legs, wish, Math.min(go, (up.most * step) / angle));
      this.legs.normalize();
      this.rolled += Math.max(-up.most * step, Math.min(up.most * step, go * (roll - this.rolled)));
    }
  }

  /** The way up's leg from the hip at `root` (on the board): the ankle into `ankle` and the knee's side into `pole`, `share` of the way from what they are. */
  private legUp(side: Side, root: Vector3, spine: Vector3, left: Vector3, thigh: number, shin: number, share: number, ankle: Vector3, pole: Vector3): void {
    const { up, clear } = DIVE_TRAIL;
    // The hips' fold, within what they give: forward and to the side, about the drawn trunk.
    left.addScaledVector(spine, -left.dot(spine)).normalize();
    const front = this.front[side].crossVectors(left, spine);
    const line = this.line.copy(this.legs);
    const bend = Math.acos(Math.max(-1, Math.min(1, -line.dot(spine))));
    const out = this.b.copy(line).addScaledVector(spine, -line.dot(spine));
    let ahead = 0;
    if (out.lengthSq() > 1e-8) {
      out.normalize();
      ahead = Math.max(-up.back * DEG, Math.min(up.fold * DEG, bend * out.dot(front)));
      const aside = bounded(bend * out.dot(left), up.side * DEG);
      const angle = Math.hypot(ahead, aside);
      if (angle > 1e-6) line.copy(spine).multiplyScalar(-Math.cos(angle)).addScaledVector(front, (Math.sin(angle) * ahead) / angle).addScaledVector(left, (Math.sin(angle) * aside) / angle);
    }
    // Which way the front of the thigh faces, folded so far; the shin bends away from it.
    front.multiplyScalar(Math.cos(ahead)).addScaledVector(spine, Math.sin(ahead));
    front.addScaledVector(line, -front.dot(line)).normalize();
    const over = (p: Vector3) => smooth(Math.min(railHalfWidth(p.z) - Math.abs(p.x), BOARD_LENGTH / 2 - Math.abs(p.z)) / clear.beside + 1);
    // Lifted off the deck, where it is over it: the thigh, then the foot.
    for (let i = 0; i < 3; i += 1) for (const at of [0.5, 1]) {
      const p = this.b.copy(root).addScaledVector(line, at * thigh);
      const short = (drawnDeckAt(p.x, p.z) + up.over - p.y) * over(p);
      if (short > 0) { line.y += short / (at * thigh); line.normalize(); }
    }
    const knee = this.b.copy(root).addScaledVector(line, thigh);
    const foot = this.behind.copy(line).multiplyScalar(Math.cos(up.knee * DEG)).addScaledVector(front, -Math.sin(up.knee * DEG)).multiplyScalar(shin).add(knee);
    foot.y += Math.max(0, drawnDeckAt(foot.x, foot.z) + up.over - foot.y) * over(foot);
    ankle.lerp(foot, share);
    turn(pole.normalize(), front, share);
  }

  /** Coming up, the way a leg's front faces, in the world, into `out` (the chest's, given): the foot's back goes with it. */
  shows(state: RiderVisualState, side: Side, out: Vector3): Vector3 {
    turn(out.normalize(), this.a.copy(this.front[side]).applyQuaternion(state.boardQuaternion), this.legsUp);
    return out;
  }
  private legsUp = 0;

  /** Where the chest faces, unit and square to the spine `up`: the deck, however the body lies over it; with the spine near upright on it, where it faced last. */
  facing(state: RiderVisualState, up: Vector3, out: Vector3): Vector3 {
    this.inverse.copy(state.boardQuaternion).invert();
    const line = this.a.copy(up).applyQuaternion(this.inverse);
    this.faceDeck(line, this.faced);
    out.copy(this.faced);
    if (this.rolled !== 0) out.applyAxisAngle(line, this.rolled);
    return out.applyQuaternion(state.boardQuaternion);
  }

  /** `faced` carried on to the spine `line` (on the board): the deck's down square to it, into `out`. */
  private faceDeck(line: Vector3, out: Vector3): Vector3 {
    const down = across.set(0, -1, 0).addScaledVector(line, line.y);
    out.copy(this.faced).addScaledVector(line, -this.faced.dot(line));
    const clear = smooth((down.length() - 0.2) / 0.3);
    if (out.lengthSq() > 1e-4) out.normalize().multiplyScalar(1 - clear).addScaledVector(down.normalize(), clear);
    else out.copy(down);
    return out.normalize();
  }

  /**
   * A leg's ankle and knee, `kneel` (0 to 1) of the way onto the tail (the back leg's): the ankle into `ankle`, the knee's side into `pole` (as the rig's
   * solver takes them). `centre` is the physics' leg point, `up` and `left` the drawn trunk's line and its left, `thigh` and `shin` the surfer's own lengths.
   */
  leg(state: RiderVisualState, side: Side, hip: Vector3, centre: Vector3, up: Vector3, left: Vector3, press: number, kneel: number, thigh: number, shin: number, ankle: Vector3, pole: Vector3): void {
    const { free, clear, knee } = DIVE_TRAIL;
    const way = side === 'left' ? 1 : -1;
    const long = free.reach * (thigh + shin);
    this.inverse.copy(state.boardQuaternion).invert();
    const root = this.toBoard(state, hip, this.a);
    const follow = this.sway[side];
    // The trunk's line, followed: knocked by the board it shakes, and the leg out behind it is long.
    const spine = follow.spine.follow(this.b.copy(up).applyQuaternion(this.inverse), state.clock).normalize();
    const out = this.out.copy(left).applyQuaternion(this.inverse).addScaledVector(spine, -this.out.dot(spine)).normalize();
    const behind = this.behind.crossVectors(spine, out);
    const own = this.line.subVectors(centre, hip).applyQuaternion(this.inverse).normalize();
    const aside = way * Math.sin(free.out * DEG) + follow.across.follow(bounded(own.dot(out), free.sway), state.clock);
    const kick = follow.up.follow(bounded(own.dot(behind), free.sway), state.clock) / 2;
    const wanted = mix(free.lift[0], free.lift[1], smooth(press)) * DEG + kick;
    // Trailing: back along the trunk's line, turned about the hips up off it, as far as the deck needs where the leg is over the board.
    const line = this.line;
    // Not quite straight, the knee hangs under the line.
    const sags = 0.5 * (thigh + shin) * Math.sqrt(1 - free.reach * free.reach);
    let turned = wanted;
    for (let i = 0; i < 2; i += 1) {
      line.copy(spine).multiplyScalar(-Math.cos(turned)).addScaledVector(behind, Math.sin(turned));
      let most = wanted;
      for (const share of [0.25, 0.5, 1]) {
        const x = root.x + share * long * line.x;
        const z = root.z + share * long * line.z;
        const over = smooth(Math.min(railHalfWidth(z) - Math.abs(x), BOARD_LENGTH / 2 - Math.abs(z)) / clear.beside + 1);
        const rise = (drawnDeckAt(x, z) + clear.over + (1 - Math.abs(2 * share - 1)) * sags - root.y) / (share * long);
        most = Math.max(most, wanted + over * (Math.asin(Math.max(-1, Math.min(1, rise))) + Math.asin(Math.max(-1, Math.min(1, spine.y))) - wanted));
      }
      turned = most;
    }
    turned = follow.lift.follow(turned, state.clock);
    line.copy(spine).multiplyScalar(-Math.cos(turned)).addScaledVector(behind, Math.sin(turned)).addScaledVector(out, aside).normalize();
    pole.set(0, -1, 0.35);
    const from = root;
    ankle.copy(from).addScaledVector(line, long);
    // The press over, the knee leaves the tail with the hips that go up from it.
    kneel *= 1 - smooth(this.rises / 0.6);
    if (kneel > 0) {
      // On the tail where the thigh reaches the deck, under its own hip: the deck's height is read where the knee comes to be.
      const at = this.b.set(way * knee.across, 0, DUCK_BODY.kneeAt);
      for (let i = 0; i < 4; i += 1) {
        at.y = drawnDeckAt(at.x, at.z) + knee.over;
        const level = thigh * thigh - (from.x - at.x) ** 2 - (from.y - at.y) ** 2;
        at.z = Math.max(-BOARD_LENGTH / 2 + 0.08, from.z - Math.sqrt(Math.max(0, level)));
      }
      const middle = this.out.copy(from);
      from.copy(at);
      from.y += shin * Math.sin(knee.shin * DEG);
      from.z -= shin * Math.cos(knee.shin * DEG);
      ankle.lerp(from, kneel);
      at.sub(middle.lerp(from, 0.5)).normalize();
      pole.normalize().lerp(at, kneel);
    }
    if (this.rises > 0) {
      const own = spineOf.copy(up).applyQuaternion(this.inverse);
      const off = Math.acos(Math.min(1, Math.abs(own.z))) / DEG;
      this.legsUp = smooth(this.rises) * Math.max(smooth((off - 12) / 14), Math.min(1, this.legs.angleTo(this.b.copy(own).negate()) / (20 * DEG)));
      if (this.legsUp > 0) this.legUp(side, this.toBoard(state, hip, rootOf), own, leftOf.copy(left).applyQuaternion(this.inverse), thigh, shin, this.legsUp, ankle, pole);
    } else this.legsUp = 0;
    pole.normalize().applyQuaternion(state.boardQuaternion);
    ankle.sub(BOARD_CENTRE).applyQuaternion(state.boardQuaternion).add(state.boardPosition);
  }

  /** The wrist of the hand holding its rail `z` m along the board, on the board as the rig keeps it (about its centre), into `out`. */
  wrist(side: Side, z: number, out: Vector3): Vector3 {
    const { hand } = DIVE_TRAIL;
    this.fingers(side, this.a);
    this.handBack(side, this.b);
    const half = railHalfWidth(z);
    return out.set((side === 'left' ? 1 : -1) * half, drawnDeckAt(half, z), z).addScaledVector(this.a, -hand.along).addScaledVector(this.b, hand.under).sub(BOARD_CENTRE);
  }

  /**
   * The rail out of the arm's reach (the body hangs off the other side, or lies the other way round): `held` is where the hand was meant to be, `wrist` where the
   * arm has it, kept over the deck. How far it does hold, 0 to 1, is `holding`.
   */
  reach(state: RiderVisualState, side: Side, shoulder: Vector3, arm: number, held: Vector3, wrist: Vector3): void {
    const { short } = DIVE_TRAIL;
    const gone = this.letGo(side, wrist.distanceTo(held));
    if (gone > 0) {
      const { loose } = DIVE_TRAIL;
      const float = this.b.subVectors(wrist, shoulder).normalize().addScaledVector(this.a.set((side === 'left' ? 1 : -1) * loose.aside[1], loose.aside[0], 0).applyQuaternion(state.boardQuaternion), 1);
      wrist.lerp(float.setLength(loose.out * arm).add(shoulder), gone);
    }
    this.holding[side] = 1 - smooth((wrist.distanceTo(held) - short.from) / (short.to - short.from));
    const own = this.toBoard(state, wrist, this.a);
    const inside = Math.min(railHalfWidth(own.z) - Math.abs(own.x), BOARD_LENGTH / 2 - Math.abs(own.z));
    const rise = drawnDeckAt(own.x, own.z) + short.over - own.y;
    if (rise > 0) wrist.addScaledVector(this.b.set(0, 1, 0).applyQuaternion(state.boardQuaternion), rise * (1 - this.holding[side]) * smooth(inside / 0.05 + 1));
  }
  readonly holding = { left: 1, right: 1 };

  /** How far a hand `short` m of its rail has let go, 0 to 1: on the way up only. */
  private letGo(side: Side, short: number): number {
    const { loose } = DIVE_TRAIL;
    const hand = this.hands[side];
    hand.since += this.passed;
    const off = this.rises > 0 && !this.presses && short > (hand.off ? loose.back : loose.off);
    if (off !== hand.off && (hand.since > loose.wait || !this.wasPressed || this.presses)) {
      hand.off = off;
      hand.since = 0;
    }
    hand.share = Math.max(0, Math.min(1, hand.share + (hand.off ? this.passed : -this.passed) / loose.ease));
    return smooth(hand.share);
  }
  /** How much of the grip a hand still has. */
  grips(side: Side): number {
    return 1 - smooth(this.hands[side].share);
  }
  private readonly hands = { left: { off: false, share: 0, since: 1 }, right: { off: false, share: 0, since: 1 } };
  /** The time since the last picture, s, and whether the board is pressed. */
  private passed = 0;
  private presses = false;

  /** Where the holding hand's fingers point, on the board; short of the rail, along the deck. */
  private fingers(side: Side, out: Vector3): Vector3 {
    const { hand } = DIVE_TRAIL;
    return out.set((side === 'left' ? 1 : -1) * hand.out, -hand.down * this.holding[side], hand.ahead).normalize();
  }

  /** Where its back faces: up and out, off the rail. */
  private handBack(side: Side, out: Vector3): Vector3 {
    const { hand } = DIVE_TRAIL;
    return out.set((side === 'left' ? 1 : -1) * hand.down * this.holding[side], hand.out, 0).normalize();
  }

  /** Lying, how a limb is drawn (a way in the world): the dive takes it on from there. */
  lay(state: RiderVisualState, side: Side, limb: keyof LaidLimbs, way: Vector3): void {
    this.laid[side][limb].copy(way).applyQuaternion(this.inverse.copy(state.boardQuaternion).invert()).normalize();
  }

  /** Coming into the dive, `share` of it: `way` from how the limb lay. */
  from(state: RiderVisualState, side: Side, limb: keyof LaidLimbs, share: number, way: Vector3): void {
    const laid = this.laid[side][limb];
    if (share >= 1 || laid.lengthSq() < 0.5) return;
    turn(way.normalize(), this.a.copy(laid).applyQuaternion(state.boardQuaternion), 1 - share);
  }

  /** The hand's line and its back, in the world, `share` of the way from the arm's own (`line`, `back`) to the grip's. */
  grip(state: RiderVisualState, side: Side, share: number, line: Vector3, back: Vector3): void {
    turn(line.normalize(), this.fingers(side, this.a).applyQuaternion(state.boardQuaternion), share);
    turn(back.normalize(), this.handBack(side, this.a).applyQuaternion(state.boardQuaternion), share);
  }

  /**
   * A hand's or a foot's `back`, or a knee's front, round its `line` (both in the world), `held` no faster than `ROUND` rad/s from how the last picture had it: as a wave
   * throws the body about, what it faces by may turn right over or lie along the line itself.
   */
  keepBack(state: RiderVisualState, part: 'hand' | 'foot' | 'knee', side: Side, held: boolean, line: Vector3, back: Vector3): void {
    const last = this.backs[part][side];
    const own = this.a.copy(last).applyQuaternion(state.boardQuaternion);
    own.addScaledVector(line, -own.dot(line));
    back.addScaledVector(line, -back.dot(line));
    if (held && own.lengthSq() > 1e-4 && back.lengthSq() > 1e-8) {
      own.normalize();
      back.normalize();
      const angle = Math.atan2(this.b.crossVectors(own, back).dot(line), own.dot(back));
      const most = ROUND * Math.min(this.passed, 0.05);
      if (Math.abs(angle) > most) back.copy(own).applyAxisAngle(line, Math.sign(angle) * most);
    }
    last.copy(back).normalize().applyQuaternion(this.inverse.copy(state.boardQuaternion).invert());
  }
  private readonly backs = { hand: { left: new Vector3(), right: new Vector3() }, foot: { left: new Vector3(), right: new Vector3() }, knee: { left: new Vector3(), right: new Vector3() } };

  /** Climbing back on: where a leg points as the dive ends (`ankle` from `hip`), before the climb's first picture. */
  leave(state: RiderVisualState, side: Side, hip: Vector3, ankle: Vector3): void {
    const own = this.a.subVectors(ankle, hip).applyQuaternion(this.inverse.copy(state.boardQuaternion).invert());
    const from = this.left[side];
    from.round = Math.atan2(own.x, -own.z);
    from.up = Math.atan2(own.y, Math.hypot(own.x, own.z));
    from.long = own.length();
  }

  /**
   * Climbing back on, `s` (0 to 1, eased) of the way: a leg swings round its hip from where the dive left it to where it lies (`ankle`), lifted `lift` m on the way.
   * Carried over in a straight line, the foot of a body the wrong way round on the board went through its own hip.
   */
  swing(state: RiderVisualState, side: Side, hip: Vector3, s: number, lift: number, ankle: Vector3): void {
    const from = this.left[side];
    const own = this.a.subVectors(ankle, hip).applyQuaternion(this.inverse.copy(state.boardQuaternion).invert());
    const round = mix(from.round, Math.atan2(own.x, -own.z), s);
    const up = mix(from.up, Math.atan2(own.y, Math.hypot(own.x, own.z)), s);
    const long = mix(from.long, own.length(), s);
    own.set(Math.sin(round) * Math.cos(up), Math.sin(up), -Math.cos(round) * Math.cos(up)).multiplyScalar(long);
    own.y += lift;
    ankle.copy(own.applyQuaternion(state.boardQuaternion)).add(hip);
  }
  private readonly left = { left: { round: 0, up: 0, long: 0 }, right: { round: 0, up: 0, long: 0 } };

  private toBoard(state: RiderVisualState, p: Vector3, out: Vector3): Vector3 {
    return out.copy(p).sub(state.boardPosition).applyQuaternion(this.inverse.copy(state.boardQuaternion).invert()).add(BOARD_CENTRE);
  }
}

/** After a picture longer than this, s, nothing is carried on. */
const LONGEST = 0.25;
const { pace, keep } = DIVE_TRAIL.free;
const swaying = () => ({ across: new Follower(pace), up: new Follower(pace), lift: new Follower(keep), spine: new LineFollower() });

/** A line followed as a `Follower` does a number. */
class LineFollower {
  private readonly parts = [new Follower(keep), new Follower(keep), new Follower(keep)];
  reset(): void {
    for (const part of this.parts) part.reset();
  }
  follow(line: Vector3, clock: number): Vector3 {
    return line.set(this.parts[0].follow(line.x, clock), this.parts[1].follow(line.y, clock), this.parts[2].follow(line.z, clock));
  }
}
interface LaidLimbs { elbow: Vector3; knee: Vector3; line: Vector3; back: Vector3 }
const laidLimbs = (): LaidLimbs => ({ elbow: new Vector3(), knee: new Vector3(), line: new Vector3(), back: new Vector3() });

/** `x` itself up to `from`, and eased from there to `most` at the most. */
const eased = (x: number, from: number, most: number) => (x <= from ? x : from + (most - from) * Math.tanh((x - from) / (most - from)));
const ROUND = 10;
/** The ride's own step, s. */
const STEP = 1 / 60;
const spineOf = new Vector3();
const leftOf = new Vector3();
const rootOf = new Vector3();
const across = new Vector3();
/** `v` turned toward `to` by `share` of the angle between them (both unit). */
function turn(v: Vector3, to: Vector3, share: number): void {
  if (share <= 0) return;
  const angle = Math.acos(Math.max(-1, Math.min(1, v.dot(to))));
  across.crossVectors(v, to);
  if (angle < 1e-4 || across.lengthSq() < 1e-10) { v.lerp(to, share).normalize(); return; }
  v.applyAxisAngle(across.normalize(), angle * Math.min(1, share));
}
