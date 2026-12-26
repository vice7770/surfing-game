import { Matrix3, Quaternion, Vector3 } from 'three';

/**
 * The muscles of a fallen body (`?fallBody=muscles`; `docs/superpowers/specs/2026-12-24-fall-and-swim-design.md`, step 3).
 *
 * The body is the same seven mass points as before. A posture says where each would be in the body's own frame if nothing pulled on it;
 * the muscles pull each part toward its place there with a limited force. The pulls are inside the body: together they have no force and no
 * couple, so a surfer can fold or stretch in the air but never turn or move by it, as in life, and spins faster folded. How hard they
 * pull and toward what follows what the body feels: thrown off, the arms go out and then to the head; hit by the water, everything gives way;
 * in strong water a loose ball; in calmer water open, on the way up; the head out, afloat; swimming, stretched out.
 */

/** A part's place in the body's frame, m: x to the left, y up the spine, z where the chest faces; seven parts in the body's order. */
export type Places = Float64Array;

interface Shape {
  /** Degrees: each hip bent toward the chest, each knee, the legs apart, the trunk curled forward, the neck on from it. */
  hip: number; knee: number; apart: number; trunk: number; neck: number;
  /** A hand from its shoulder, m: out to its side, up the spine, forward; `right` where the right one differs. */
  hand: readonly [number, number, number];
  right?: readonly [number, number, number];
}
const DEG = Math.PI / 180;
/** Lengths of the seven-point body, m: hips to chest, chest to head, the shoulders over the chest's centre and apart, the hip joints, thigh and shin. */
const BODY = { trunk: 0.35, neck: 0.39, shoulderUp: 0.14, shoulderOut: 0.18, hipOut: 0.09, hipDown: 0.07, thigh: 0.43, shin: 0.44 } as const;
const MASSES = [20, 23, 5, 5, 5, 7.5, 7.5], TOTAL = 73;

/** The places of a shape, about the body's centre of mass. A limb's point is the middle between its root and its end, as the fallen body's always was. */
export function placesOf(shape: Shape): Places {
  const out = new Float64Array(21);
  const put = (i: number, x: number, y: number, z: number) => { out[i * 3] = x; out[i * 3 + 1] = y; out[i * 3 + 2] = z; };
  const [half, curl, look] = [0.5 * shape.trunk * DEG, shape.trunk * DEG, (shape.trunk + shape.neck) * DEG];
  const chest = [BODY.trunk * Math.cos(half), BODY.trunk * Math.sin(half)];
  put(1, 0, chest[0], chest[1]);
  put(2, 0, chest[0] + BODY.neck * Math.cos(look), chest[1] + BODY.neck * Math.sin(look));
  const apart = shape.apart * DEG, thigh = shape.hip * DEG, shin = (shape.hip - shape.knee) * DEG;
  for (const [arm, leg, side] of [[3, 5, 1], [4, 6, -1]] as const) {
    const [ahead, up, front] = side < 0 && shape.right ? shape.right : shape.hand;
    // The hand is given along the curled chest.
    put(arm, side * (BODY.shoulderOut + ahead / 2),
      chest[0] + (BODY.shoulderUp + up / 2) * Math.cos(curl) - (front / 2) * Math.sin(curl),
      chest[1] + (BODY.shoulderUp + up / 2) * Math.sin(curl) + (front / 2) * Math.cos(curl));
    put(leg, side * (BODY.hipOut + 0.5 * (BODY.thigh + BODY.shin) * Math.sin(apart)),
      -BODY.hipDown - 0.5 * Math.cos(apart) * (BODY.thigh * Math.cos(thigh) + BODY.shin * Math.cos(shin)),
      0.5 * (BODY.thigh * Math.sin(thigh) + BODY.shin * Math.sin(shin)));
  }
  for (let k = 0; k < 3; k += 1) {
    let middle = 0;
    for (let i = 0; i < 7; i += 1) middle += (MASSES[i] / TOTAL) * out[i * 3 + k];
    for (let i = 0; i < 7; i += 1) out[i * 3 + k] -= middle;
  }
  return out;
}

/**
 * The first moment, on the side the body falls to: that hand reaches down for the water, the other is thrown up, the trunk folds over the hips (seen in clip 40, two falls: the
 * low hand 0.59 m over the deck, the high one 0.85 to 0.90 m, the trunk 40° over).
 */
const LOW = [0.3, -0.38, 0.3] as const, HIGH = [0.28, 0.46, 0.14] as const, REACH = { hip: 58, knee: 60, apart: 14, trunk: 22, neck: 0 } as const;
const THROWN = { left: placesOf({ ...REACH, hand: LOW, right: HIGH }), right: placesOf({ ...REACH, hand: HIGH, right: LOW }) } as const;

/** Opening, a hand from its shoulder, m; the reaching one's arm this long, straight up as far as a shoulder goes: no further across the chest, down or back than this share of it. */
const OPEN_HAND = [0.2, 0.1, 0.36] as const;
const REACHING = { arm: 0.56, across: -0.3, down: -0.1, back: 0.02 } as const;

/** What a body does in a fall. Provisional postures but for the first (`THROWN`): general knowledge of falls and swimming, not measured. */
export const POSTURES = {
  thrown: THROWN.left,
  /** The forearms before the face and over the head, the knees up. */
  guard: placesOf({ hip: 75, knee: 90, apart: 8, trunk: 25, neck: 20, hand: [-0.1, 0.32, 0.24] }),
  /** Rolled in strong water: a loose ball. */
  ball: placesOf({ hip: 118, knee: 130, apart: 8, trunk: 45, neck: 30, hand: [-0.1, 0.28, 0.26] }),
  /** Calmer water: opening, the hands out in front; the one nearer the light reaches up for it (`REACHING`). */
  open: placesOf({ hip: 22, knee: 35, apart: 8, trunk: 0, neck: -8, hand: OPEN_HAND }),
  /** The head out: the legs under the body, the hands low in front. */
  afloat: placesOf({ hip: 32, knee: 45, apart: 12, trunk: 5, neck: -8, hand: [0.12, -0.12, 0.36] }),
  /** Swimming: stretched out flat, the arms ahead, the head up to look where it goes. */
  crawl: placesOf({ hip: 5, knee: 15, apart: 5, trunk: 0, neck: -30, hand: [-0.05, 0.42, 0.05] }),
} as const;
type Name = keyof typeof POSTURES;
const NAMES = Object.keys(POSTURES) as Name[];

/**
 * The most a muscle pulls a part, N, in the body's order: a leg's point 0.45 m from the hip with a hip's 150 N·m, an arm's 0.36 m from the shoulder with
 * 70 N·m (typical adult strengths, provisional). `reach`, s: how soon a part would be at its place at the speed it is pulled to; `grip`, s: how soon it has that speed.
 */
export const MUSCLE = {
  most: [600, 600, 150, 200, 200, 330, 330], reach: 0.16, grip: 0.05, fastest: 5,
  /** The first muscles act this long after the feet leave, s, and are whole by `whole`; the arms are at the head by `guard`. */
  onset: 0.06, whole: 0.14, guard: [0.28, 0.48],
  /** The share of their strength the muscles use: thrown, guarding, just hit, in strong water, in calm water. */
  thrown: 0.8, guarding: 0.8, hit: 0.12, strong: 0.35, calm: 0.5,
  /** Hit: this much new push from the water, in body weights, and how long the body gives way, s. */
  blow: 1.2, limp: 0.22,
  /** White water, by its air: with less than the first the body opens when it can, with more than the second it stays a ball. */
  white: [0.05, 0.11],
  /** How fast the posture asked for changes, 1/s: the first moment's, and after `guard` begins. */
  startle: 16, change: 8,
} as const;

/** What the body feels this step. */
export interface Feeling {
  /** Seconds since the feet left. */
  since: number;
  /** The share of the body in water, 0 to 1. */
  wet: number;
  /** The water's push on it (drag alone), in body weights. */
  push: number;
  /** How well it could swim, 0 to 1 (`DetachedSurfer.controlGain`). */
  calm: number;
  /** The share of air in the water round it, 0 to 1: white water. */
  white: number;
  /** The player asks for the way up (the get-up button), or the hands hold the board: the body opens whatever the water does. */
  opens: boolean;
  /** The player swims. */
  swims: boolean;
  headOut: boolean;
}

interface Part { readonly mass: number; readonly position: Vector3; readonly velocity: Vector3 }

const smooth = (x: number): number => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t); };

export class FallMuscles {
  /** The body's own frame now: x to its left, y up its spine, z where the chest faces. */
  readonly turn = new Quaternion();
  /** How much of each posture is asked for, and the muscles' share of their strength, 0 to 1. */
  readonly share: Record<Name, number> = { thrown: 0, guard: 0, ball: 0, open: 0, afloat: 0, crawl: 0 };
  strength = 0;
  /** The side the body falls to, whose hand reaches for the water. */
  side: 'left' | 'right' = 'left';
  /** The hand that reaches up for the light as the body opens: the one on the higher side as that begins. */
  reaching: 'left' | 'right' = 'left';
  private hitAt = -Infinity;
  private pushed = 0;
  private outFor = 0;
  private readonly places = new Float64Array(21);
  private readonly pull = Array.from({ length: 7 }, () => new Vector3());
  private readonly arm = Array.from({ length: 7 }, () => new Vector3());
  private readonly centre = new Vector3();
  private readonly drift = new Vector3();
  private readonly spin = new Vector3();
  private readonly toLight = new Vector3();
  private readonly a = new Vector3();
  private readonly b = new Vector3();
  private readonly columns = [new Vector3(), new Vector3(), new Vector3()];
  private readonly axes = [new Vector3(), new Vector3(), new Vector3()];
  private readonly step1 = new Quaternion();
  private readonly inertia = new Matrix3();

  /** The body as the fall finds it: its frame from the trunk and from which arm and leg are the left ones; its posture its own. */
  start(parts: readonly Part[]): void {
    const { a, b } = this, up = this.axes[1].subVectors(parts[1].position, parts[0].position).normalize();
    a.subVectors(parts[3].position, parts[4].position).add(b.subVectors(parts[5].position, parts[6].position));
    a.addScaledVector(up, -a.dot(up));
    if (a.lengthSq() < 1e-6) a.set(up.y, -up.x, 0);
    if (a.lengthSq() < 1e-6) a.set(1, 0, 0);
    const left = this.axes[0].copy(a).normalize(), front = this.axes[2].crossVectors(left, up);
    const m = [left, up, front];
    const e = this.inertia.set(m[0].x, m[1].x, m[2].x, m[0].y, m[1].y, m[2].y, m[0].z, m[1].z, m[2].z).elements;
    this.fromMatrix(e);
    // The side that is lower, or sinking: a third of a second on, lower by its speed too.
    a.subVectors(parts[1].velocity, parts[0].velocity).multiplyScalar(0.33).add(b.subVectors(parts[1].position, parts[0].position)).setY(0);
    this.side = left.y * 0.5 - a.dot(left) < 0 ? 'left' : 'right';
    this.measure(parts);
    // The posture starts as the body is, so the muscles hold what they find and move on from it.
    const back = this.step1.copy(this.turn).invert();
    parts.forEach((_, i) => a.copy(this.arm[i]).applyQuaternion(back).toArray(this.places, i * 3));
    for (const name of NAMES) this.share[name] = 0;
    this.strength = 0; this.hitAt = -Infinity; this.pushed = 0; this.outFor = 0;
  }

  /** One step of the muscles: the parts' speeds changed by pulls that sum to nothing. */
  step(dt: number, parts: readonly Part[], feels: Feeling): void {
    this.ask(dt, feels);
    this.measure(parts);
    this.fit(parts);
    const { pull, arm, places, drift, spin, a } = this;
    let any = false;
    for (let i = 0; i < 7; i += 1) {
      const want = pull[i].fromArray(places, i * 3).applyQuaternion(this.turn).sub(arm[i]).divideScalar(MUSCLE.reach);
      if (want.length() > MUSCLE.fastest) want.setLength(MUSCLE.fastest);
      want.sub(a.subVectors(parts[i].velocity, drift).sub(this.b.crossVectors(spin, arm[i]))).multiplyScalar(parts[i].mass * Math.min(1, dt / MUSCLE.grip));
      const most = MUSCLE.most[i] * this.strength * dt;
      if (want.length() > most) want.setLength(most);
      any ||= most > 0;
    }
    if (!any) return;
    this.inside(parts);
    for (let i = 0; i < 7; i += 1) parts[i].velocity.addScaledVector(pull[i], 1 / parts[i].mass);
  }

  /** What the body feels turned into a posture and a strength. */
  private ask(dt: number, feels: Feeling): void {
    const M = MUSCLE, { since } = feels, awake = smooth((since - M.onset) / (M.whole - M.onset));
    // A blow: the water's push grows by more than `blow` body weights over what it was.
    if (feels.push > this.pushed + M.blow && since > 0.05) this.hitAt = since;
    this.pushed += (feels.push - this.pushed) * Math.min(1, dt * 6);
    this.outFor = feels.headOut ? this.outFor + dt : 0;
    const under = smooth((feels.wet - 0.3) / 0.4), calm = smooth(feels.calm / 0.6) * (feels.opens ? 1 : 1 - smooth((feels.white - M.white[0]) / (M.white[1] - M.white[0]))), out = smooth((this.outFor - 0.15) / 0.4) * calm, guard = smooth((since - M.guard[0]) / (M.guard[1] - M.guard[0]));
    const limp = 1 - smooth((since - this.hitAt - 0.6 * M.limp) / (0.8 * M.limp));
    const want: Record<Name, number> = { thrown: (1 - under) * (1 - guard), guard: (1 - under) * guard, ball: under * (1 - calm), open: feels.swims ? 0 : under * calm * (1 - out), afloat: feels.swims ? 0 : under * calm * out, crawl: feels.swims ? under * calm : 0 };
    const rate = 1 - Math.exp(-dt * (since < M.guard[0] ? M.startle : M.change));
    for (const name of NAMES) this.share[name] += (want[name] - this.share[name]) * (since < dt * 1.5 ? 0 : rate);
    let sum = 0;
    for (const name of NAMES) sum += this.share[name];
    const s = this.share, own = (s.thrown * M.thrown + s.guard * M.guarding + s.ball * M.strong + (s.open + s.afloat + s.crawl) * M.calm) / Math.max(1e-6, sum);
    this.strength = awake * (own + (M.hit - own) * limp);
    this.reach();
    // The places asked for: the postures' mixture, coming in from the body's own as the shares grow to one.
    for (let k = 0; k < 21; k += 1) {
      let place = 0;
      for (const name of NAMES) place += s[name] * (name === 'thrown' ? THROWN[this.side] : POSTURES[name])[k];
      this.places[k] += ((place + s.open * this.light(k)) / Math.max(1e-6, sum) - this.places[k]) * (sum > 1e-6 ? rate : 0);
    }
  }

  /** How much further than the opening posture has it the reaching arm's point is, in the body's frame. */
  private light(k: number): number {
    const arm = this.reaching === 'left' ? 3 : 4;
    return k >= arm * 3 && k < arm * 3 + 3 ? this.toLight.getComponent(k - arm * 3) : 0;
  }

  private reach(): void {
    const R = REACHING, up = this.toLight.set(0, 1, 0).applyQuaternion(this.step1.copy(this.turn).invert());
    if (this.share.open < 0.1) this.reaching = up.x >= 0 ? 'left' : 'right';
    const side = this.reaching === 'left' ? 1 : -1;
    up.set(side * Math.max(R.across, side * up.x), Math.max(R.down, up.y), Math.max(R.back, up.z)).setLength(R.arm);
    // The arm's point is its middle.
    up.x -= side * OPEN_HAND[0]; up.y -= OPEN_HAND[1]; up.z -= OPEN_HAND[2];
    up.multiplyScalar(0.5);
  }

  /** The body's middle, speed, spin (rad/s) and each part's arm from the middle. */
  private measure(parts: readonly Part[]): void {
    const { centre, drift, spin, arm, a } = this;
    let total = 0;
    centre.set(0, 0, 0); drift.set(0, 0, 0); spin.set(0, 0, 0);
    for (const part of parts) { total += part.mass; centre.addScaledVector(part.position, part.mass); drift.addScaledVector(part.velocity, part.mass); }
    centre.divideScalar(total); drift.divideScalar(total);
    parts.forEach((part, i) => { arm[i].subVectors(part.position, centre); spin.add(a.crossVectors(arm[i], part.velocity).multiplyScalar(part.mass)); });
    this.unspin(parts, spin);
  }

  /** An angular momentum about the middle turned into the spin that has it. */
  private unspin(parts: readonly Part[], out: Vector3): void {
    let xx = 1e-6, yy = 1e-6, zz = 1e-6, xy = 0, xz = 0, yz = 0;
    parts.forEach(({ mass }, i) => {
      const { x, y, z } = this.arm[i];
      xx += mass * (y * y + z * z); yy += mass * (x * x + z * z); zz += mass * (x * x + y * y);
      xy -= mass * x * y; xz -= mass * x * z; yz -= mass * y * z;
    });
    out.applyMatrix3(this.inertia.set(xx, xy, xz, xy, yy, yz, xz, yz, zz).invert());
  }

  /** The pulls made to have no force and no couple together: what they had goes back over the whole body as one. */
  private inside(parts: readonly Part[]): void {
    const { pull, arm, a, b } = this, force = this.axes[0].set(0, 0, 0), couple = this.axes[1].set(0, 0, 0);
    let total = 0;
    for (let i = 0; i < 7; i += 1) { total += parts[i].mass; force.add(pull[i]); couple.add(a.crossVectors(arm[i], pull[i])); }
    this.unspin(parts, couple);
    for (let i = 0; i < 7; i += 1) pull[i].addScaledVector(force, -parts[i].mass / total).addScaledVector(b.crossVectors(couple, arm[i]), -parts[i].mass);
  }

  /**
   * The body's frame turned to where the asked posture fits the seven parts best (shape matching: Müller et al. 2005; the turn found from
   * the last step's, Müller et al. 2016): then the places and the parts have no turn left between them.
   */
  private fit(parts: readonly Part[]): void {
    const { columns, axes, places, a, turn } = this;
    for (const c of columns) c.set(0, 0, 0);
    for (let i = 0; i < 7; i += 1) for (let k = 0; k < 3; k += 1) columns[k].addScaledVector(this.arm[i], parts[i].mass * places[i * 3 + k]);
    for (let n = 0; n < 8; n += 1) {
      axes[0].set(1, 0, 0).applyQuaternion(turn); axes[1].set(0, 1, 0).applyQuaternion(turn); axes[2].set(0, 0, 1).applyQuaternion(turn);
      a.set(0, 0, 0);
      let along = 1e-9;
      for (let k = 0; k < 3; k += 1) { a.add(this.b.crossVectors(axes[k], columns[k])); along += axes[k].dot(columns[k]); }
      a.divideScalar(Math.abs(along));
      const angle = a.length();
      if (angle < 1e-6) break;
      turn.premultiply(this.step1.setFromAxisAngle(a.divideScalar(angle), Math.min(angle, 0.5))).normalize();
    }
  }

  private fromMatrix(e: ArrayLike<number>): void {
    // Columns: left, up, front.
    const [m00, m10, m20, m01, m11, m21, m02, m12, m22] = Array.from(e), trace = m00 + m11 + m22, q = this.turn;
    if (trace > 0) { const s = 0.5 / Math.sqrt(trace + 1); q.set((m21 - m12) * s, (m02 - m20) * s, (m10 - m01) * s, 0.25 / s); }
    else if (m00 > m11 && m00 > m22) { const s = 2 * Math.sqrt(1 + m00 - m11 - m22); q.set(0.25 * s, (m01 + m10) / s, (m02 + m20) / s, (m21 - m12) / s); }
    else if (m11 > m22) { const s = 2 * Math.sqrt(1 + m11 - m00 - m22); q.set((m01 + m10) / s, 0.25 * s, (m12 + m21) / s, (m02 - m20) / s); }
    else { const s = 2 * Math.sqrt(1 + m22 - m00 - m11); q.set((m02 + m20) / s, (m12 + m21) / s, 0.25 * s, (m10 - m01) / s); }
    q.normalize();
  }
}
