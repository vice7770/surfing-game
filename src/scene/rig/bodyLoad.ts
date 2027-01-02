/**
 * Where a surfer's body presses and how hard it works, from the places of the joints and the force under the feet: the numbers behind the
 * pressure map (`docs/research/pressure-map/README.md`). Pure functions, no drawing and no physics of the game: the live view, the film page
 * and the tool that paints a clip's stills all ask here, so the real surfer and ours are measured by one rule.
 *
 * The method is plain inverse dynamics: each segment (masses, centres and radii of gyration of de Leva 1996, the male sample) must get the force
 * and the turning force its movement needs; the legs are followed up from the soles, the arms and the trunk down from their free ends.
 *
 * Two feet on one board push against each other by an amount no movement shows (a squeeze along the line between them). It is taken as the one
 * that asks least of the legs, and never more than the feet's hold. So the map shows the LEAST a body must do: muscles that work
 * against each other, as in a braced leg, can't be seen in it.
 */

export type V = readonly [number, number, number];
type M = [number, number, number];

/** The places a body is measured by, m, all in one frame. The left and the right of a pair stand side by side. */
export const PLACES = [
  'hips', 'neck', 'head', 'shoulder left', 'shoulder right', 'elbow left', 'elbow right', 'hand left', 'hand right', 'knuckle left', 'knuckle right',
  'hip left', 'hip right', 'knee left', 'knee right', 'ankle left', 'ankle right', 'toe left', 'toe right',
] as const;
export type Place = (typeof PLACES)[number];
const HIPS = 0, NECK = 1, HEAD = 2, SHOULDER = 3, ELBOW = 5, HAND = 7, KNUCKLE = 9, HIP = 11, KNEE = 13, ANKLE = 15, TOE = 17;

/** The joints the map colours. */
export const WORKS = ['ankle left', 'ankle right', 'knee left', 'knee right', 'hip left', 'hip right', 'back', 'shoulder left', 'shoulder right'] as const;
export type Work = (typeof WORKS)[number];

/** Everything here is for one body of this mass, kg (the game's surfer); shares of the strength and body weights hold for others of the same build. */
export const BODY_MASS = 73;
export const GRAVITY = 9.81;
const WEIGHT = BODY_MASS * GRAVITY;

/** Mass share, place of the centre from the first end, radius of gyration across the length (de Leva 1996, male, as in `3.2/inertia.probe.ts`). */
const SEGMENT = {
  head: [0.0694, 1, 0.0], trunk: [0.4346, 0.4486, 0.36], upperArm: [0.0271, 0.5772, 0.277], forearm: [0.0162, 0.4574, 0.27], hand: [0.0061, 0.79, 0.57],
  thigh: [0.1416, 0.4095, 0.329], shank: [0.0433, 0.4395, 0.248], foot: [0.0137, 0.5, 0.25],
} as const;

/** The head's centre, over its lowest joint along the neck's line, m. */
const HEAD_UP = 0.07;
/** How far up from the hips' middle to the neck the lower back's joint (L4/L5) lies. */
const LUMBAR = 0.2;
/** The foot: its length, how far the ankle stands before the heel, and the sole's drop under the ankle joint, m. */
export const FOOT = { length: 0.25, heel: 0.055, drop: 0.085 };

/**
 * What a grown person can hold, N m. The sizes: Harbo, Brincks and Andersen 2012 (Eur J Appl Physiol 112:267), men under 30, table 5: knee straightening
 * 265 and hip bending 167 held still; knee bending 106, hip straightening 197 and sole pressing down 128 at a slow movement (what can be held still is
 * higher by a tenth to a fifth, so these three read a little too hard); toes lifting 44 and arm lifting 61 held still. The back straightening: 241, men,
 * upright (Anders et al. 2026, J Funct Morphol Kinesiol 11:212). LIKELY ONLY, no table read: the back bending forward 150, sideways 150, twisting 90;
 * the hip sideways 130 and turning 70.
 */
export const STRENGTH = { kneeOut: 265, kneeIn: 106, hipBack: 197, hipUp: 167, hipSide: 130, hipTurn: 70, soleDown: 128, toesUp: 44, backUp: 241, backDown: 150, backSide: 150, backTurn: 90, shoulder: 61 };

/**
 * How much of its most a joint has at an angle: cosines about the angle where it is strongest, in the form of Anderson, Madigan and Nussbaum 2007
 * (J Biomech 40:3105). Their numbers are as remembered, not read again. Never under 0.3: near the ends of a joint the bones and sinews hold too.
 */
const curve = (angle: number, width: number, best: number) => Math.max(0.3, Math.cos(width * (angle - best)));
/** Knee, bent by `bend` rad (0 straight). */
export const kneeStrength = (bend: number, straightens: boolean) => (straightens ? STRENGTH.kneeOut * curve(bend, 1.258, 1.133) : STRENGTH.kneeIn * curve(bend, 0.869, 0.522));
/** Hip, the thigh drawn up by `up` rad (0 in line with the trunk). Past a right angle the straightening keeps what it has there: the curve is not carried into folds nobody measured. */
export const hipStrength = (up: number, straightens: boolean) => (straightens ? STRENGTH.hipBack * curve(Math.min(up, Math.PI / 2), 0.958, 0.932) : STRENGTH.hipUp * curve(up, 0.738, -0.214));
/** Ankle, the shin tipped over the foot by `over` rad (0 square to it). */
export const ankleStrength = (over: number, presses: boolean) => (presses ? STRENGTH.soleDown * curve(over, 1.391, 0.408) : STRENGTH.toesUp * curve(over, 1.51, -0.187));

const at = (p: ArrayLike<number>, i: number): M => [p[i * 3], p[i * 3 + 1], p[i * 3 + 2]];
const add = (a: V, b: V): M => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a: V, b: V): M => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mul = (a: V, k: number): M => [a[0] * k, a[1] * k, a[2] * k];
const mix = (a: V, b: V, t: number): M => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V, b: V): M => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const len = (a: V) => Math.sqrt(dot(a, a));
const unit = (a: V): M => { const l = len(a); return l > 1e-9 ? mul(a, 1 / l) : [0, 0, 0]; };
const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));

/** What one segment asks for: its mass, its centre, the force that moves it (less its weight) and the turning force of its own spin. */
interface Part { c: M; f: M; h: M }
function part(seg: keyof typeof SEGMENT, a: V, b: V, aa: V, ab: V, gravity: V): Part {
  const [share, place, k] = SEGMENT[seg], m = share * BODY_MASS, c = mix(a, b, place), ac = mix(aa, ab, place);
  // A thin rod's own spin: I d × d̈ with d its unit direction; the spin about its own length is left out.
  const d = sub(b, a), l2 = dot(d, d), h = l2 > 1e-8 ? mul(cross(d, sub(ab, aa)), m * k * k) : [0, 0, 0] as M;
  return { c, f: [m * (ac[0] - gravity[0]), m * (ac[1] - gravity[1]), m * (ac[2] - gravity[2])], h };
}

export interface Press {
  /** The force on the feet, N, in the places' frame. */
  force: V;
  /** The front foot's share of it, 0–1. */
  front: number;
  /** Where along each foot it presses: 0 the heel, 1 the toes' tips; [front, rear]. */
  along: readonly [number, number];
}

export interface BodyLoads {
  /** The turning force at each of `WORKS`, N m, the share of what a grown person can hold there, and which way it works. */
  moment: Record<Work, number>;
  share: Record<Work, number>;
  way: Record<Work, string>;
  /** The load on the front and the rear foot, body weights, along the deck's normal. */
  feet: [number, number];
  /** All of it, body weights. */
  load: number;
  /** The squeeze between the feet, N: + they push apart. */
  squeeze: number;
  /** The body's centre of mass. */
  centre: M;
  /** How far the turning forces from below and from above miss each other at the lower back, N m: the pieces that don't fit (the engine's body is not the drawn one). */
  gap: number;
}

/** The body's centre of mass from its joints. */
export function bodyCentre(p: ArrayLike<number>): M {
  let m = 0; const c: M = [0, 0, 0];
  eachPart(p, p, [0, 0, 0], (q, seg) => { const w = SEGMENT[seg][0]; m += w; c[0] += w * q.c[0]; c[1] += w * q.c[1]; c[2] += w * q.c[2]; });
  return mul(c, 1 / m);
}
const headOf = (p: ArrayLike<number>): M => { const h = at(p, HEAD); return add(h, mul(unit(sub(h, at(p, NECK))), HEAD_UP)); };
function eachPart(p: ArrayLike<number>, a: ArrayLike<number>, g: V, take: (q: Part, seg: keyof typeof SEGMENT, side: number) => void) {
  const head = headOf(p), ah = at(a, HEAD);
  take(part('head', at(p, NECK), head, at(a, NECK), ah, g), 'head', 0);
  take(part('trunk', at(p, NECK), at(p, HIPS), at(a, NECK), at(a, HIPS), g), 'trunk', 0);
  for (let s = 0; s < 2; s += 1) {
    take(part('upperArm', at(p, SHOULDER + s), at(p, ELBOW + s), at(a, SHOULDER + s), at(a, ELBOW + s), g), 'upperArm', s);
    take(part('forearm', at(p, ELBOW + s), at(p, HAND + s), at(a, ELBOW + s), at(a, HAND + s), g), 'forearm', s);
    take(part('hand', at(p, HAND + s), at(p, KNUCKLE + s), at(a, HAND + s), at(a, KNUCKLE + s), g), 'hand', s);
    take(part('thigh', at(p, HIP + s), at(p, KNEE + s), at(a, HIP + s), at(a, KNEE + s), g), 'thigh', s);
    take(part('shank', at(p, KNEE + s), at(p, ANKLE + s), at(a, KNEE + s), at(a, ANKLE + s), g), 'shank', s);
    take(part('foot', at(p, ANKLE + s), at(p, TOE + s), at(a, ANKLE + s), at(a, TOE + s), g), 'foot', s);
  }
}

/** The line of a foot on the deck, and the place on its sole `along` of the way from heel to toes. */
export function soleAt(p: ArrayLike<number>, side: 0 | 1, up: V, along: number): { way: M; place: M } {
  const ankle = at(p, ANKLE + side), ball = sub(at(p, TOE + side), ankle), way = unit(sub(ball, mul(up, dot(ball, up))));
  return { way, place: add(add(ankle, mul(up, -FOOT.drop)), mul(way, along * FOOT.length - FOOT.heel)) };
}

/**
 * Smooths rows of numbers taken `dt` s apart and gives their second derivative too: a bell of `time` s (one usual width) laid over them, the
 * same before and after, so nothing comes late. For stored rides and clips; the live view has `LoadFilter`.
 */
export function smoothed(rows: readonly ArrayLike<number>[], dt: number, time = 0.05): { at: Float64Array[]; bend: Float64Array[] } {
  const n = rows.length, w = rows[0]?.length ?? 0, half = Math.max(1, Math.ceil((3 * time) / dt)), bell = Array.from({ length: 2 * half + 1 }, (_, k) => Math.exp(-0.5 * (((k - half) * dt) / time) ** 2));
  const out = rows.map((_, i) => {
    const r = new Float64Array(w); let sum = 0;
    // Near the ends the bell is cut the same on both sides, so that a straight way stays straight.
    const reach = Math.min(half, i, n - 1 - i);
    for (let k = -reach; k <= reach; k += 1) { const b = bell[k + half], q = rows[i + k]; sum += b; for (let j = 0; j < w; j += 1) r[j] += b * q[j]; }
    for (let j = 0; j < w; j += 1) r[j] /= sum;
    return r;
  });
  const bend = out.map((_, i) => { const r = new Float64Array(w), k = clamp(i, 1, n - 2); if (n > 2) for (let j = 0; j < w; j += 1) r[j] = (out[k + 1][j] - 2 * out[k][j] + out[k - 1][j]) / (dt * dt); return r; });
  return { at: out, bend };
}

/**
 * The live view's smoothing: each number follows through a critically damped spring, which hands over its second derivative as well. All
 * numbers come equally late (2 / RATE, about 0.07 s), so the joints, the force and the place of it still belong together.
 */
export class LoadFilter {
  static readonly RATE = 30;
  readonly at: Float64Array;
  readonly bend: Float64Array;
  private readonly go: Float64Array;
  /** The numbers as last handed in. */
  private readonly was: Float64Array;
  private fresh = true;
  constructor(size: number) { this.at = new Float64Array(size); this.bend = new Float64Array(size); this.go = new Float64Array(size); this.was = new Float64Array(size); }
  /** The next numbers are where it starts from. */
  reset(): void { this.fresh = true; }
  step(now: ArrayLike<number>, dt: number): void {
    const { at: x, go: v, bend: a, was } = this, w = LoadFilter.RATE;
    if (this.fresh || !(dt > 0) || dt > 0.25) {
      if (this.fresh || dt > 0) for (let i = 0; i < x.length; i += 1) { x[i] = now[i]; was[i] = now[i]; v[i] = 0; a[i] = 0; }
      this.fresh = false; return;
    }
    // The spring's own exact way over `dt`, the number going evenly from the last one to this one: the same at any picture rate.
    const e = Math.exp(-w * dt);
    for (let i = 0; i < x.length; i += 1) {
      const pace = (now[i] - was[i]) / dt, d = x[i] - was[i] + (2 * pace) / w, k = v[i] - pace + w * d;
      x[i] = now[i] - (2 * pace) / w + (d + k * dt) * e; v[i] = pace + (v[i] - pace - w * k * dt) * e; a[i] = w * w * (now[i] - x[i]) - 2 * w * v[i]; was[i] = now[i];
    }
  }
}

/** How much the feet hold sideways, a share of the load on them (wax and bare skin; the squeeze alone stays under it). */
const HOLD = 0.6;

/**
 * The loads of one moment. `p`: the places (`PLACES`, x y z each), `a`: their accelerations, both in one frame that does not turn; `up` the deck's normal,
 * `front` which foot is the front one (0 the left). `gravity` may take in what pushes on the whole body besides the feet (the water), per kg.
 */
export function bodyLoads(p: ArrayLike<number>, a: ArrayLike<number>, press: Press, up: V, front: 0 | 1, gravity: V = [0, -GRAVITY, 0]): BodyLoads {
  const parts: Record<string, Part> = {};
  let m = 0; const centre: M = [0, 0, 0];
  eachPart(p, a, gravity, (q, seg, s) => { parts[seg + s] = q; const w = SEGMENT[seg][0]; m += w; for (let i = 0; i < 3; i += 1) centre[i] += w * q.c[i]; });
  for (let i = 0; i < 3; i += 1) centre[i] /= m;
  const feet = [0, 1].map((s) => soleAt(p, s as 0 | 1, up, press.along[s === front ? 0 : 1])), share = [front === 0 ? press.front : 1 - press.front, front === 0 ? 1 - press.front : press.front];
  const line = unit(sub(feet[front].place, feet[1 - front].place));

  // Each leg from its sole up: the turning force at ankle, knee and hip without a squeeze, and what one newton of it adds.
  const legs = [0, 1].map((s) => {
    const ankle = at(p, ANKLE + s), knee = at(p, KNEE + s), hip = at(p, HIP + s), { way, place } = feet[s], force = mul(press.force, share[s]), push = mul(line, s === front ? 1 : -1);
    const chain = [parts[`foot${s}`], parts[`shank${s}`], parts[`thigh${s}`]];
    const need = (joint: V, n: number) => {
      let t: M = mul(cross(sub(place, joint), force), -1);
      for (let k = 0; k < n; k += 1) t = add(t, add(chain[k].h, cross(sub(chain[k].c, joint), chain[k].f)));
      return t;
    };
    const u = unit(sub(knee, hip)), v = unit(sub(ankle, knee));
    // The knee's hinge, by its own bend and, nearly straight, by the way the foot points: turning about it bends the knee.
    const hinge = unit(add(cross(u, v), mul(cross(way, v), 0.3)));
    const bend = Math.acos(clamp(dot(u, v), -1, 1)), over = Math.asin(clamp(-dot(v, way), -1, 1));
    const trunk = unit(sub(at(p, NECK), at(p, HIPS))), lifted = Math.atan2(-dot(cross(u, mul(trunk, -1)), mul(hinge, -1)), -dot(u, trunk));
    const side = unit(cross(hinge, u));
    return { ankle, knee, hip, push, hinge, u, side, bend, over, lifted, flat: unit(cross(up, way)), t: [need(ankle, 1), need(knee, 2), need(hip, 3)] as M[], d: [ankle, knee, hip].map((j) => mul(cross(sub(place, j), push), -1)) };
  });
  // The squeeze that asks least of both legs: the sum of squared shares of strength, a parabola in it.
  let over = 0, under = 0;
  const terms = legs.map((l) => {
    const sole = (t: V) => dot(t, mul(l.flat, 1)), kneeWay = (t: V) => -dot(t, l.hinge), hipWay = (t: V) => dot(t, l.hinge);
    const S = { ankle: ankleStrength(l.over, sole(l.t[0]) > 0), knee: kneeStrength(l.bend, kneeWay(l.t[1]) > 0), hip: hipStrength(l.lifted, hipWay(l.t[2]) > 0) };
    const pairs: [number, number, number][] = [
      [sole(l.t[0]), sole(l.d[0]), S.ankle], [kneeWay(l.t[1]), kneeWay(l.d[1]), S.knee], [hipWay(l.t[2]), hipWay(l.d[2]), S.hip],
      [dot(l.t[2], l.side), dot(l.d[2], l.side), STRENGTH.hipSide], [dot(l.t[2], l.u), dot(l.d[2], l.u), STRENGTH.hipTurn],
    ];
    for (const [t, d, s] of pairs) { over += (t * d) / (s * s); under += (d * d) / (s * s); }
    return pairs;
  });
  const normal = Math.max(0, dot(press.force, up)), most = HOLD * normal * Math.min(...share), squeeze = under > 0 ? clamp(-over / under, -most, most) : 0;

  const moment = {} as BodyLoads['moment'], shares = {} as BodyLoads['share'], way = {} as BodyLoads['way'];
  const SIDE = ['left', 'right'] as const;
  legs.forEach((l, s) => {
    const [sole, knee, hip, side, turn] = terms[s].map(([t, d]) => t + d * squeeze), name = SIDE[s];
    const put = (joint: 'ankle' | 'knee' | 'hip', t: number, e: number, w: string) => { const k = `${joint} ${name}` as Work; moment[k] = t; shares[k] = e; way[k] = w; };
    put('ankle', Math.abs(sole), Math.abs(sole) / ankleStrength(l.over, sole > 0), sole > 0 ? 'presses the toes down' : 'lifts the toes');
    put('knee', Math.abs(knee), Math.abs(knee) / kneeStrength(l.bend, knee > 0), knee > 0 ? 'straightens' : 'bends');
    const eh = hip / hipStrength(l.lifted, hip > 0), es = side / STRENGTH.hipSide, et = turn / STRENGTH.hipTurn;
    put('hip', Math.hypot(hip, side, turn), Math.hypot(eh, es, et), Math.abs(es) > Math.abs(eh) ? 'holds sideways' : hip > 0 ? 'straightens' : 'draws up');
  });
  // The arms and all that stands over the lower back, from the free ends down.
  const arm = [0, 1].map((s) => {
    const joint = at(p, SHOULDER + s); let t: M = [0, 0, 0];
    for (const seg of ['upperArm', 'forearm', 'hand']) { const q = parts[seg + s]; t = add(t, add(q.h, cross(sub(q.c, joint), q.f))); }
    return t;
  });
  arm.forEach((t, s) => { const k = `shoulder ${SIDE[s]}` as Work; moment[k] = len(t); shares[k] = len(t) / STRENGTH.shoulder; way[k] = 'holds the arm'; });
  const lumbar = mix(at(p, HIPS), at(p, NECK), LUMBAR), spine = unit(sub(at(p, NECK), at(p, HIPS)));
  // The trunk over the joint: all but the pelvis (0.1117 of the body), whose centre lies near the hips.
  const trunk = parts.trunk0, over5 = mix(at(p, HIPS), at(p, NECK), 0.714), kept = (0.4346 - 0.1117) / 0.4346;
  let t: M = add(trunk.h, cross(sub(over5, lumbar), mul(trunk.f, kept)));
  for (const k of ['head0', 'upperArm0', 'forearm0', 'hand0', 'upperArm1', 'forearm1', 'hand1']) { const q = parts[k]; t = add(t, add(q.h, cross(sub(q.c, lumbar), q.f))); }
  const left = unit(sub(at(p, HIP), at(p, HIP + 1))), flat = unit(sub(left, mul(spine, dot(left, spine)))), ahead = cross(flat, spine);
  const fold = dot(t, flat), lean = dot(t, ahead), twist = dot(t, spine);
  moment.back = Math.hypot(fold, lean, twist);
  shares.back = Math.hypot(fold / (fold < 0 ? STRENGTH.backUp : STRENGTH.backDown), lean / STRENGTH.backSide, twist / STRENGTH.backTurn);
  way.back = Math.abs(lean) / STRENGTH.backSide > Math.abs(fold) / STRENGTH.backUp ? 'holds sideways' : fold < 0 ? 'holds the trunk up' : 'pulls the trunk down';
  // What the legs bring to the same joint, with the pelvis, against it: a check.
  const pelvis: V = mix(at(p, HIPS), at(p, NECK), 0.08), pf = mul(trunk.f, 1 - kept); let below: M = cross(sub(pelvis, lumbar), pf);
  legs.forEach((_, s) => { below = add(below, mul(cross(sub(feet[s].place, lumbar), mul(press.force, share[s])), -1)); for (const seg of ['foot', 'shank', 'thigh']) { const q = parts[seg + s]; below = add(below, add(q.h, cross(sub(q.c, lumbar), q.f))); } });
  return { moment, share: shares, way, feet: [(normal * press.front) / WEIGHT, (normal * (1 - press.front)) / WEIGHT], load: len(press.force) / WEIGHT, squeeze, centre, gap: len(add(below, t)) };
}

/**
 * The same push, turned so that the drawn body stands on it. The engine carries a body of fifteen parts, and the drawn one's middle lies some
 * centimetres beside it; put under the drawn joints as it is, the push would throw that body over, and the hips and the back would seem to hold
 * it. The size of the push and its place under the feet stay the engine's; only its way is turned to what the drawn body's own movement needs.
 * `turned`: by how much, rad.
 */
export function settledForce(p: ArrayLike<number>, a: ArrayLike<number>, press: Press, up: V, front: 0 | 1): { force: M; turned: number } {
  const q = mix(soleAt(p, (1 - front) as 0 | 1, up, press.along[1]).place, soleAt(p, front, up, press.along[0]).place, press.front), size = len(press.force);
  const c = bodyCentre(p), ac = bodyCentreMove(p, a), r = sub(c, q);
  // The body's spin about its own middle, per moment: every part's turning force about it, without gravity (which has none there).
  let h: M = [0, 0, 0];
  eachPart(p, a, ac, (k) => { h = add(h, add(k.h, cross(sub(k.c, c), k.f))); });
  // The push F at q must give it: (q - c) x F = h. Square to r that fixes F; along r the size does.
  const r2 = Math.max(0.04, dot(r, r)), side = mul(cross(h, r), -1 / r2), most = 0.7 * size, k = len(side) > most ? most / len(side) : 1, flat = mul(side, k);
  const force = add(flat, mul(unit(r), Math.sqrt(Math.max(0, size * size - dot(flat, flat)))));
  return { force, turned: Math.acos(clamp(dot(unit(force), unit(press.force)), -1, 1)) };
}
/** How the body's middle is pulled, m/s². */
function bodyCentreMove(p: ArrayLike<number>, a: ArrayLike<number>): M {
  let m = 0; const f: M = [0, 0, 0];
  eachPart(p, a, [0, 0, 0], (q, seg) => { m += SEGMENT[seg][0] * BODY_MASS; f[0] += q.f[0]; f[1] += q.f[1]; f[2] += q.f[2]; });
  return mul(f, 1 / m);
}

/** Where along a foot (0 heel, 1 toes) a place on the deck lies, and how far it lies beyond the sole, m (0 on it). */
export function alongFoot(p: ArrayLike<number>, side: 0 | 1, up: V, across: V, offset: number, middle: V): { along: number; beyond: number } {
  // The place on the foot's own line that stands `offset` from the board's middle line.
  const { way, place } = soleAt(p, side, up, 0), run = dot(way, across), from = dot(sub(place, middle), across);
  const d = Math.abs(run) > 0.2 ? (offset - from) / run : FOOT.length / 2, along = clamp(d, 0.02, FOOT.length - 0.02);
  return { along: along / FOOT.length, beyond: d - along };
}
