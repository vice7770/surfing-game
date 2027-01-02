/**
 * The Canyon's steep face as a map (`?canyonFace=steep`; canyon-steep, 2026-12-23; the water-physics advisor's design,
 * `docs/research/canyon-reef-2026-12-23/STEEP.md`). The solver keeps one height for each place, on one-metre cells, so
 * its own face stands at 17 to 32 degrees. Beside the white the points of that face are moved across shore, each at its
 * own height, toward a target that stands at 80 degrees near the top. The solver is never written to.
 *
 * One lane (a line across shore every `STEEP_LANE_SPACING` m along it) carries eight numbers, all read from the sea
 * (`SteepFaceTracker`). Between lanes the numbers are blended by a cubic B-spline, never outside what the lanes hold and
 * smooth to the second slope, and then the formula below is worked out once. A point of the sea's own face `u` m ahead of
 * its crest (toward the beach) goes to
 *
 *   crest + forward + target(its height)^share · u^(1 − share)
 *
 * so with share 0 it stays where it is, to the last digit. Behind the crest the step forward is given back over
 * `STEEP_BACK` m, ahead of the foot over `STEEP_AHEAD` m of flat water; outside that nothing moves.
 *
 * The same numbers go to the page's strip (`steepGlsl`), which draws the face from this formula.
 */

/** Waves that can carry a steep face at once. */
export const STEEP_SLOTS = 3;
/** Metres along shore between two lanes: every lane lies on the drawn water's own nodes. */
export const STEEP_LANE_SPACING = 2;
/** Lanes that a wall asks for: from 18 m behind the white's leading end to 26 m ahead of it, the outer three on each side always share 0. */
export const WALL_LANES = 23;
/** Lanes a wave sends: the wall's, and with `?reefLine=<metres>` as many more ahead of it as its straight line asks for (`setSteepLanes`). */
export let STEEP_LANES = WALL_LANES;
/** Floats per slot's head: lane 0's x, the number of lanes (0: none), the least and the greatest z the map moves, the white's leading end, which way it runs, the wave's number, its rank. */
export const STEEP_HEAD = 8;
/** Floats per lane: `SteepLane`'s, in its order. */
export const STEEP_LANE_STRIDE = 8;
export let STEEP_SLOT_FLOATS = STEEP_HEAD + STEEP_LANES * STEEP_LANE_STRIDE;
export let STEEP_FLOATS = STEEP_SLOTS * STEEP_SLOT_FLOATS;
/** The map's size, one for the page and its sea (`SurfZoneConfig.steepLanes`): set before either is built. */
export function setSteepLanes(lanes = WALL_LANES): void {
  STEEP_LANES = lanes;
  STEEP_SLOT_FLOATS = STEEP_HEAD + lanes * STEEP_LANE_STRIDE;
  STEEP_FLOATS = STEEP_SLOTS * STEEP_SLOT_FLOATS;
}
/** Lanes for a straight line that reaches `reach` m ahead of the white: 10 m more than that, in which it is let go. None: the wall's own. */
export function lanesFor(reach = 0): number { return reach > 0 ? Math.max(WALL_LANES, Math.ceil((18 + reach + 10) / STEEP_LANE_SPACING) + 1) : WALL_LANES; }

/**
 * The target is two arcs that meet in one tangent: an even hollow bend from the flat water up to its steepest angle, and a
 * small round shoulder over the crest that takes `SHOULDER` of the height. An even bend is the kindest foot that a height
 * and a steepness allow: its radius is 1.11 heights at 80 degrees.
 */
export const SHOULDER = 0.08;
/**
 * The steepest angle by the face's height, degrees: `low` up to `STEEP_TOP_HEIGHTS[0]` m, `high` from `STEEP_TOP_HEIGHTS[1]` m, a straight line
 * between. At 80 degrees a face of 1.2 m has a foot of 0.9 m radius, too tight for a board; at 65 it has 1.3. The two are
 * settings of the sea (`canyonFaceTop`), the same for what is drawn and what is ridden. Set before a sea begins: what a wall found on a lane it keeps for the step
 * (`SteepPatch`).
 */
export const STEEP_TOP_HEIGHTS = [1.2, 1.8] as const;
export const STEEP_TOP = { low: 65, high: 80 } as const;
export const steepTop: { low: number; high: number } = { ...STEEP_TOP };
export function setSteepTop(top?: readonly [number, number]): void { [steepTop.low, steepTop.high] = top ?? [STEEP_TOP.low, STEEP_TOP.high]; }

/** The target on a face of one height: the hollow bend's radius, the shoulder's, and the crest's distance from the foot, all in heights. */
export interface TargetShape { hollow: number; shoulder: number; length: number }
export function targetShape(H: number, out: TargetShape = { hollow: 0, shoulder: 0, length: 0 }): TargetShape {
  const [from, full] = STEEP_TOP_HEIGHTS;
  const angle = ((steepTop.low + (steepTop.high - steepTop.low) * Math.min(1, Math.max(0, (H - from) / (full - from)))) * Math.PI) / 180;
  // The angle is all it depends on, and on a face over 1.8 m or under 1.2 that is one number.
  if (angle !== lastAngle) {
    const rise = 1 - Math.cos(angle);
    lastShape.hollow = (1 - SHOULDER) / rise;
    lastShape.shoulder = SHOULDER / rise;
    lastShape.length = Math.sin(angle) / rise;
    lastAngle = angle;
  }
  out.hollow = lastShape.hollow;
  out.shoulder = lastShape.shoulder;
  out.length = lastShape.length;
  return out;
}
let lastAngle = Number.NaN;
const lastShape: TargetShape = { hollow: 0, shoulder: 0, length: 0 };

/** Where the crest's step forward is given back behind the crest, and the foot's ahead of the foot, m. */
export const STEEP_BACK = 10;
export const STEEP_AHEAD = 12;
/** A face lower than this stays the sea's own, m. */
export const STEEP_LEAST = 0.05;
/** The face's height is taken from the lane (and not from the sea) from this share up, */
export const LANE_HEIGHT_FROM = 0.25;
/**
 * …fading out over this many metres of water behind the crest and ahead of the foot, where the sea's own height joins it.
 * Not on the face: its water stands so close together that any height the sea still wins or loses there is a step. Under the crest,
 * where the sea's own highest point lies half a metre further in, that was a crease 4 cm high along the top of the wall;
 * at the foot, where a small wave stands that the big one runs up on, a second wall.
 */
export const LANE_HEIGHT_BEHIND = 3;
export const LANE_HEIGHT_AHEAD = 7;

/** What a lane knows of the sea's own face, and what is asked of it. */
export interface SteepLane {
  /** The own crest, z, m. */
  zc: number;
  /** The own face's length, and where it has half its height, m ahead of the crest. */
  L: number;
  m: number;
  /** The crest's and the foot's levels, m. */
  top: number;
  low: number;
  /** The crest's step forward (toward the beach), m. */
  d: number;
  /** The share of the target, 0 (the sea's own face) to 1. */
  g: number;
  /** How fast the wave runs in, m/s. */
  c: number;
}

export const emptyLane = (): SteepLane => ({ zc: 0, L: 0, m: 0, top: 0, low: 0, d: 0, g: 0, c: 0 });

/** Where a point of the sea's own surface goes (`steepPlace`). */
export interface SteepPoint {
  /** Its place across shore, m. */
  z: number;
  /** Its share of the face's height, 1 at the crest, 0 at the foot. */
  q: number;
  /** How far its height is the lane's (`low` + q · height) and not the sea's own at its own place: 0 to 1. */
  w: number;
}

export const smooth = (t: number): number => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));

const shapeHere: TargetShape = { hollow: 0, shoulder: 0, length: 0 };
/** The target's distance ahead of its crest, m, at a share `p` of the height under the crest, on a face `H` m high. */
export function steepTarget(p: number, H: number, shape = targetShape(H, shapeHere)): number {
  if (p <= SHOULDER) return H * Math.sqrt(Math.max(1e-12, p * (2 * shape.shoulder - p)));
  const q = Math.max(0, 1 - p);
  return H * (shape.length - Math.sqrt(q * (2 * shape.hollow - q)));
}

/**
 * How far down the own face the water `u` m ahead of its crest is, 0 to 1 and a half at `m`. Even at both ends: as a power of `u / L` it gave a crest
 * whose slope turned by 5 degrees within a centimetre where half the height lies near the crest.
 */
const along = (u: number, L: number, m: number): number => u / (u + (m / (L - m)) * (L - u));

/** The own face as its length and its half-way place know it: the share of the height left `u` m ahead of the crest. */
export function ownShare(u: number, L: number, m: number): number {
  if (u <= 0) return 1;
  if (u >= L) return 0;
  return 1 - smooth(along(u, L, m));
}

/** Where the point `u` m ahead of the lane's own crest goes. */
export function steepPlace(lane: SteepLane, u: number, out: SteepPoint): SteepPoint {
  const { zc, L, m, d, g } = lane;
  const H = lane.top - lane.low;
  if (!(g > 0) || !(H > STEEP_LEAST)) {
    out.z = zc + u;
    out.q = ownShare(u, L, m);
    out.w = 0;
  } else if (u <= 0) {
    out.z = zc + u + d * smooth(1 + u / STEEP_BACK);
    out.q = 1;
    out.w = smooth(g / LANE_HEIGHT_FROM) * smooth(1 + u / LANE_HEIGHT_BEHIND);
  } else if (u >= L) {
    out.z = zc + u + (d + steepTarget(1, H) ** g * L ** (1 - g) - L) * (1 - smooth((u - L) / STEEP_AHEAD));
    out.q = 0;
    out.w = smooth(g / LANE_HEIGHT_FROM) * (1 - smooth((u - L) / LANE_HEIGHT_AHEAD));
  } else {
    const q = ownShare(u, L, m);
    out.z = zc + d + steepTarget(1 - q, H) ** g * u ** (1 - g);
    out.q = q;
    out.w = smooth(g / LANE_HEIGHT_FROM);
  }
  return out;
}

/** How a mapped point changes with its own place, per metre of the sea's own water across shore: its place, its share of the height, and how far its height is the lane's. */
export interface SteepSlope { z: number; q: number; w: number }

const smoothSlope = (t: number): number => (t <= 0 || t >= 1 ? 0 : 6 * t * (1 - t));

/** `steepPlace`'s slope at `u`, worked out and not differenced. */
export function steepSlope(lane: SteepLane, u: number, out: SteepSlope): SteepSlope {
  const { L, m, d, g } = lane;
  const H = lane.top - lane.low;
  if (!(g > 0) || !(H > STEEP_LEAST)) {
    out.z = 1; out.q = 0; out.w = 0;
  } else if (u <= 0) {
    out.z = 1 + (d * smoothSlope(1 + u / STEEP_BACK)) / STEEP_BACK;
    out.q = 0;
    out.w = (smooth(g / LANE_HEIGHT_FROM) * smoothSlope(1 + u / LANE_HEIGHT_BEHIND)) / LANE_HEIGHT_BEHIND;
  } else if (u >= L) {
    out.z = 1 - ((d + steepTarget(1, H) ** g * L ** (1 - g) - L) * smoothSlope((u - L) / STEEP_AHEAD)) / STEEP_AHEAD;
    out.q = 0;
    out.w = (-smooth(g / LANE_HEIGHT_FROM) * smoothSlope((u - L) / LANE_HEIGHT_AHEAD)) / LANE_HEIGHT_AHEAD;
  } else {
    const b = m / (L - m), t = along(u, L, m), p = smooth(t);
    const run = (smoothSlope(t) * b * L) / (u + b * (L - u)) ** 2;
    const shape = targetShape(H, shapeHere), target = steepTarget(p, H, shape), q = 1 - p;
    // How the target's distance grows with the share of the height under the crest: an arc's, round the shoulder and up the hollow.
    const turn = p <= SHOULDER
      ? (H * (shape.shoulder - p)) / Math.sqrt(Math.max(1e-12, p * (2 * shape.shoulder - p)))
      : (H * (shape.hollow - q)) / Math.sqrt(Math.max(1e-12, q * (2 * shape.hollow - q)));
    out.z = target ** g * u ** (1 - g) * ((g * turn * run) / target + (1 - g) / u);
    out.q = -run;
    out.w = 0;
  }
  return out;
}

/**
 * One lane's face with its constants worked out once: `steepPlace` and `steepSlope` in one, and how a place changes with the lane's own numbers.
 * The same formula within a hundredth of a millimetre, for a body that asks many places of one lane. `z` is measured from the own crest.
 */
export class SteepCurve {
  z = 0;
  q = 1;
  w = 0;
  /** Per metre of the sea's own water across shore. */
  zu = 1;
  qu = 0;
  wu = 0;
  /** With a change of the lane's numbers (`change`). */
  dz = 0;
  dq = 0;
  dw = 0;
  /** The face's height, m. */
  H = 0;
  private still = true;
  private L = 1;
  private logL = 0;
  private m = 1;
  private d = 0;
  private g = 0;
  /** What puts half the height at `m` (`along`). */
  private b = 1;
  private readonly shape: TargetShape = { hollow: 0, shoulder: 0, length: 0 };
  private turning = 0;
  private rise = 1;
  private full = 0;
  private fullSlope = 0;
  /** The foot's distance from the crest's step, m. */
  private foot = 0;
  /** On the face, as `at` left them: the logarithm of u, what t is divided by, t, p, the root under the arc, and the target. */
  private u = 0;
  private logU = 0;
  private den = 1;
  private t = 0;
  private p = 0;
  private root = 1;
  private target = 1;
  /** The logarithms of the target, and of the foot's own. */
  private logTarget = 0;
  private logWhole = 0;

  set(lane: SteepLane): this {
    const { L, m, d, g } = lane, H = lane.top - lane.low;
    this.H = H;
    this.u = Number.NaN;
    this.still = !(g > 0) || !(H > STEEP_LEAST);
    this.L = L;
    this.m = m;
    this.d = d;
    this.g = g;
    this.logL = Math.log(L);
    this.b = m / (L - m);
    targetShape(H, this.shape);
    // How the shape turns with the height: the steepest angle's change, radians a metre.
    const [from, to] = STEEP_TOP_HEIGHTS;
    this.turning = H > from && H < to ? ((steepTop.high - steepTop.low) * Math.PI) / (180 * (to - from)) : 0;
    this.rise = (1 - SHOULDER) / this.shape.hollow;
    this.full = smooth(g / LANE_HEIGHT_FROM);
    this.fullSlope = smoothSlope(g / LANE_HEIGHT_FROM) / LANE_HEIGHT_FROM;
    if (this.still) this.foot = L;
    else {
      this.logWhole = Math.log(H * this.shape.length);
      this.foot = Math.exp(g * this.logWhole + (1 - g) * this.logL);
    }
    return this;
  }

  at(u: number): void {
    // The place asked for last, still there: a search ends at the one it is then asked about.
    if (u === this.u && u !== 0) return;
    const { L, d, g, H } = this;
    this.u = u;
    if (this.still) {
      this.z = u; this.zu = 1;
      this.w = 0; this.wu = 0;
      if (u <= 0 || u >= L) { this.q = u <= 0 ? 1 : 0; this.qu = 0; return; }
      this.q = 1 - smooth(u / (u + this.b * (L - u)));
      this.qu = 0;
      return;
    }
    if (u <= 0) {
      this.z = u + d * smooth(1 + u / STEEP_BACK);
      this.zu = 1 + (d * smoothSlope(1 + u / STEEP_BACK)) / STEEP_BACK;
      this.q = 1; this.qu = 0;
      this.w = this.full * smooth(1 + u / LANE_HEIGHT_BEHIND);
      this.wu = (this.full * smoothSlope(1 + u / LANE_HEIGHT_BEHIND)) / LANE_HEIGHT_BEHIND;
      return;
    }
    if (u >= L) {
      const v = u - L, back = d + this.foot - L;
      this.z = u + back * (1 - smooth(v / STEEP_AHEAD));
      this.zu = 1 - (back * smoothSlope(v / STEEP_AHEAD)) / STEEP_AHEAD;
      this.q = 0; this.qu = 0;
      this.w = this.full * (1 - smooth(v / LANE_HEIGHT_AHEAD));
      this.wu = (-this.full * smoothSlope(v / LANE_HEIGHT_AHEAD)) / LANE_HEIGHT_AHEAD;
      return;
    }
    const { shape } = this;
    const logU = this.logU = Math.log(u), den = this.den = u + this.b * (L - u), t = this.t = u / den, p = this.p = smooth(t), q = 1 - p;
    const run = (6 * t * (1 - t) * this.b * L) / (den * den);
    let turn: number;
    if (p <= SHOULDER) {
      // With no floor that a place can reach: under one of 1e-12, met 6 thousandths of a millimetre from the crest, the slope `zu` grew without end.
      this.root = Math.sqrt(Math.max(1e-300, p * (2 * shape.shoulder - p)));
      this.target = H * this.root;
      turn = (H * (shape.shoulder - p)) / this.root;
    } else {
      this.root = Math.sqrt(Math.max(1e-12, q * (2 * shape.hollow - q)));
      this.target = H * (shape.length - this.root);
      turn = (H * (shape.hollow - q)) / this.root;
    }
    const logTarget = this.logTarget = Math.log(this.target), far = Math.exp(g * logTarget + (1 - g) * logU);
    this.z = d + far;
    this.zu = far * ((g * turn * run) / this.target + (1 - g) / u);
    this.q = q;
    this.qu = -run;
    this.w = this.full;
    this.wu = 0;
  }

  /** Where the water `u` m ahead of the own crest stands, behind the crest or ahead of the foot: `at`'s own `z`, and what `at` found last is left as it is. */
  off(u: number): number {
    if (this.still) return u;
    return u <= 0 ? u + this.d * smooth(1 + u / STEEP_BACK) : u + (this.d + this.foot - this.L) * (1 - smooth((u - this.L) / STEEP_AHEAD));
  }

  /**
   * How the place `at` last found changes with the lane's numbers, at the same share of the way from the crest to the foot (the same metres behind
   * the one or ahead of the other): `dz`, `dq`, `dw` for the change `by`. Answers how far that place's own `u` moves.
   */
  change(by: SteepLane): number {
    const { u, L, d, g, H } = this;
    const du = u <= 0 ? 0 : u < L ? (u * by.L) / L : by.L;
    if (this.still) { this.dz = du; this.dq = 0; this.dw = 0; return du; }
    const { shape } = this, dH = by.top - by.low, turned = this.turning * dH;
    if (u <= 0) {
      this.dz = by.d * smooth(1 + u / STEEP_BACK);
      this.dq = 0;
      this.dw = this.fullSlope * by.g * smooth(1 + u / LANE_HEIGHT_BEHIND);
      return du;
    }
    const dLength = -turned / this.rise;
    if (u >= L) {
      const whole = H * shape.length, dFoot = this.foot * ((g * (dH * shape.length + H * dLength)) / whole + by.g * (this.logWhole - this.logL) + ((1 - g) * by.L) / L), v = u - L;
      this.dz = by.L + (by.d + dFoot - by.L) * (1 - smooth(v / STEEP_AHEAD));
      this.dq = 0;
      this.dw = this.fullSlope * by.g * (1 - smooth(v / LANE_HEIGHT_AHEAD));
      return du;
    }
    const { t, p, root, target, logTarget, logU, den, b } = this, q = 1 - p;
    const db = b * (1 + b) * (by.m / this.m - by.L / L), dp = (-6 * t * (1 - t) * u * (L - u) * db) / (den * den);
    // The arcs' radii with the steepest angle: both are a share over 1 − cos.
    const sine = shape.length * this.rise, wider = (-sine * turned) / this.rise;
    const dTarget = (target / H) * dH + (p <= SHOULDER
      ? (H * ((shape.shoulder - p) * dp + p * shape.shoulder * wider)) / root
      : H * (dLength - (-(shape.hollow - q) * dp + q * shape.hollow * wider) / root));
    this.dz = by.d + (this.z - d) * ((g * dTarget) / target + by.g * (logTarget - logU) + ((1 - g) * by.L) / L);
    this.dq = -dp;
    this.dw = this.fullSlope * by.g;
    return du;
  }
}

/** How far ahead of the crest's step a lane's face stands at its foot, m: `zc + d +` this is where the flat water begins. */
export function steepFoot(lane: SteepLane): number {
  return steepTarget(1, Math.max(STEEP_LEAST, lane.top - lane.low)) ** lane.g * lane.L ** (1 - lane.g);
}

/**
 * The crest's step forward that puts `keep` of what the new shape takes from the face into the crest. All of it (1) leaves the face where it was, in the mean over
 * its height; none would make the wave visibly thinner, and its body draw back from the wave's beside it.
 */
export function steepForward(lane: SteepLane, keep: number): number {
  const { L, m, g } = lane;
  const H = lane.top - lane.low;
  if (!(g > 0) || !(H > STEEP_LEAST)) return 0;
  const parts = 8;
  let gap = 0;
  for (let j = 0; j < parts; j += 1) {
    const u = (L * (j + 0.5)) / parts;
    const share = ownShare((L * j) / parts, L, m) - ownShare((L * (j + 1)) / parts, L, m);
    gap += share * (u - steepTarget(1 - ownShare(u, L, m), H) ** g * u ** (1 - g));
  }
  return keep * gap;
}

/** The shape is whole this far ahead of the white, m: a surfer who goes up, turns at the top and stays ahead of the white needs 65 degrees 5 to 6 m ahead of it on Big. */
export const STEEP_WHOLE_AHEAD = 4.3;

/**
 * How much of the new shape by metres ahead of the white (negative: behind its leading end, under the foam). Its square root falls evenly to nothing
 * 20.5 m ahead: so the foot of the wall comes back to the sea's own foot by about the same step for each metre along the shore. Gone at 14 m, as it was
 * first, it came back by 0.9 m a metre at 8 to 12 m, a crease that turned across the face.
 */
export function steepReach(ahead: number): number {
  if (ahead < 0) return smooth((ahead + 12) / 7);
  return (1 - Math.min(1, Math.max(0, (ahead - STEEP_WHOLE_AHEAD) / (20.5 - STEEP_WHOLE_AHEAD)))) ** 2;
}

/** A lane as `SteepMap` reads it from its eight floats at `o`. */
export function readLane(data: ArrayLike<number>, o: number, out: SteepLane): SteepLane {
  out.zc = data[o];
  out.L = data[o + 1];
  out.m = data[o + 2];
  out.top = data[o + 3];
  out.low = data[o + 4];
  out.d = data[o + 5];
  out.g = data[o + 6];
  out.c = data[o + 7];
  return out;
}

export function writeLane(data: Float32Array | Float64Array, o: number, lane: SteepLane): void {
  data[o] = lane.zc;
  data[o + 1] = lane.L;
  data[o + 2] = lane.m;
  data[o + 3] = lane.top;
  data[o + 4] = lane.low;
  data[o + 5] = lane.d;
  data[o + 6] = lane.g;
  data[o + 7] = lane.c;
}

/** The map over one set of lanes (`STEEP_FLOATS`, as `SteepFaceTracker` writes them), read from the array at each call. */
export class SteepMap {
  constructor(readonly data: Float32Array | Float64Array) {}

  /** Lanes of the wave in `slot` (0: none). */
  count(slot: number): number { return this.data[slot * STEEP_SLOT_FLOATS + 1]; }

  /**
   * The rank of the wave in `slot` among the waves, 0 the one furthest out: its shape is laid first (`SteepStack`). One number for its whole length, told by
   * `SteepOrder`: asked lane by lane, two waves on one crest changed places somewhere along it, and the water stood in a step there of up to 0.47 m.
   */
  rank(slot: number): number { return this.data[slot * STEEP_SLOT_FLOATS + 7]; }

  get live(): boolean {
    for (let slot = 0; slot < STEEP_SLOTS; slot += 1) if (this.count(slot) > 0) return true;
    return false;
  }

  /** Where along shore the wave in `slot` can move anything, x: between its second lane and its last but one. */
  from(slot: number): number { return this.data[slot * STEEP_SLOT_FLOATS] + STEEP_LANE_SPACING; }
  to(slot: number): number { return this.data[slot * STEEP_SLOT_FLOATS] + (this.count(slot) - 2) * STEEP_LANE_SPACING; }

  /**
   * The wave's lane at x, blended from the four round it; false where it has none. `along`: how it changes, per metre along shore. `others`: a second
   * table of the same lanes (how fast each number changes), blended the same way into `other`. `turns`: how `along` itself changes, per metre more. `otherAlong`: how `other` changes, per metre.
   */
  laneAt(slot: number, x: number, out: SteepLane, along?: SteepLane, others?: Float64Array, other?: SteepLane, turns?: SteepLane, otherAlong?: SteepLane): boolean {
    const { data } = this;
    const head = slot * STEEP_SLOT_FLOATS;
    const count = data[head + 1];
    const s = (x - data[head]) / STEEP_LANE_SPACING;
    // At the last lane but one itself: the four end there.
    const i = Math.min(Math.floor(s), count - 3), t = s - i;
    if (!(count >= 4) || i < 1 || t > 1) return false;
    const t2 = t * t, t3 = t2 * t;
    const a = (1 - 3 * t + 3 * t2 - t3) / 6, b = (4 - 6 * t2 + 3 * t3) / 6, c = (1 + 3 * t + 3 * t2 - 3 * t3) / 6, e = t3 / 6;
    // Eight numbers a lane (`STEEP_LANE_STRIDE`), four lanes; written out, for a board asks this some hundred times a step.
    const o = head + STEEP_HEAD + (i - 1) * STEEP_LANE_STRIDE;
    out.zc = a * data[o] + b * data[o + 8] + c * data[o + 16] + e * data[o + 24];
    out.L = a * data[o + 1] + b * data[o + 9] + c * data[o + 17] + e * data[o + 25];
    out.m = a * data[o + 2] + b * data[o + 10] + c * data[o + 18] + e * data[o + 26];
    out.top = a * data[o + 3] + b * data[o + 11] + c * data[o + 19] + e * data[o + 27];
    out.low = a * data[o + 4] + b * data[o + 12] + c * data[o + 20] + e * data[o + 28];
    out.d = a * data[o + 5] + b * data[o + 13] + c * data[o + 21] + e * data[o + 29];
    out.g = a * data[o + 6] + b * data[o + 14] + c * data[o + 22] + e * data[o + 30];
    out.c = a * data[o + 7] + b * data[o + 15] + c * data[o + 23] + e * data[o + 31];
    if (along) {
      const n = 0.5 / STEEP_LANE_SPACING;
      const da = n * (2 * t - 1 - t2), db = n * (3 * t2 - 4 * t), dc = n * (1 + 2 * t - 3 * t2), de = n * t2;
      along.zc = da * data[o] + db * data[o + 8] + dc * data[o + 16] + de * data[o + 24];
      along.L = da * data[o + 1] + db * data[o + 9] + dc * data[o + 17] + de * data[o + 25];
      along.m = da * data[o + 2] + db * data[o + 10] + dc * data[o + 18] + de * data[o + 26];
      along.top = da * data[o + 3] + db * data[o + 11] + dc * data[o + 19] + de * data[o + 27];
      along.low = da * data[o + 4] + db * data[o + 12] + dc * data[o + 20] + de * data[o + 28];
      along.d = da * data[o + 5] + db * data[o + 13] + dc * data[o + 21] + de * data[o + 29];
      along.g = da * data[o + 6] + db * data[o + 14] + dc * data[o + 22] + de * data[o + 30];
      along.c = da * data[o + 7] + db * data[o + 15] + dc * data[o + 23] + de * data[o + 31];
    }
    if (others && other) {
      other.zc = a * others[o] + b * others[o + 8] + c * others[o + 16] + e * others[o + 24];
      other.L = a * others[o + 1] + b * others[o + 9] + c * others[o + 17] + e * others[o + 25];
      other.m = a * others[o + 2] + b * others[o + 10] + c * others[o + 18] + e * others[o + 26];
      other.top = a * others[o + 3] + b * others[o + 11] + c * others[o + 19] + e * others[o + 27];
      other.low = a * others[o + 4] + b * others[o + 12] + c * others[o + 20] + e * others[o + 28];
      other.d = a * others[o + 5] + b * others[o + 13] + c * others[o + 21] + e * others[o + 29];
      other.g = a * others[o + 6] + b * others[o + 14] + c * others[o + 22] + e * others[o + 30];
      other.c = a * others[o + 7] + b * others[o + 15] + c * others[o + 23] + e * others[o + 31];
    }
    if (others && otherAlong) {
      const n = 0.5 / STEEP_LANE_SPACING, da = n * (2 * t - 1 - t2), db = n * (3 * t2 - 4 * t), dc = n * (1 + 2 * t - 3 * t2), de = n * t2;
      otherAlong.zc = da * others[o] + db * others[o + 8] + dc * others[o + 16] + de * others[o + 24];
      otherAlong.L = da * others[o + 1] + db * others[o + 9] + dc * others[o + 17] + de * others[o + 25];
      otherAlong.m = da * others[o + 2] + db * others[o + 10] + dc * others[o + 18] + de * others[o + 26];
      otherAlong.top = da * others[o + 3] + db * others[o + 11] + dc * others[o + 19] + de * others[o + 27];
      otherAlong.low = da * others[o + 4] + db * others[o + 12] + dc * others[o + 20] + de * others[o + 28];
      otherAlong.d = da * others[o + 5] + db * others[o + 13] + dc * others[o + 21] + de * others[o + 29];
      otherAlong.g = da * others[o + 6] + db * others[o + 14] + dc * others[o + 22] + de * others[o + 30];
    }
    if (turns) {
      const n = 1 / STEEP_LANE_SPACING ** 2, da = n * (1 - t), db = n * (3 * t - 2), dc = n * (1 - 3 * t), de = n * t;
      turns.zc = da * data[o] + db * data[o + 8] + dc * data[o + 16] + de * data[o + 24];
      turns.L = da * data[o + 1] + db * data[o + 9] + dc * data[o + 17] + de * data[o + 25];
      turns.m = da * data[o + 2] + db * data[o + 10] + dc * data[o + 18] + de * data[o + 26];
      turns.top = da * data[o + 3] + db * data[o + 11] + dc * data[o + 19] + de * data[o + 27];
      turns.low = da * data[o + 4] + db * data[o + 12] + dc * data[o + 20] + de * data[o + 28];
      turns.d = da * data[o + 5] + db * data[o + 13] + dc * data[o + 21] + de * data[o + 29];
      turns.g = da * data[o + 6] + db * data[o + 14] + dc * data[o + 22] + de * data[o + 30];
    }
    return true;
  }
}

/** Which water stands z m across shore on this lane as it is drawn: how far ahead of its own crest it is, m; NaN where the map moves nothing. By halving, to a millimetre. */
export function steepOwn(lane: SteepLane, z: number): number {
  let near = -STEEP_BACK, far = lane.L + STEEP_AHEAD;
  if (!(lane.g > 0) || !(z > lane.zc + near) || !(z < lane.zc + far)) return Number.NaN;
  for (let i = 0; i < 15; i += 1) { const half = 0.5 * (near + far); if (steepPlace(lane, half, ownPoint).z < z) near = half; else far = half; }
  return 0.5 * (near + far);
}
const ownPoint: SteepPoint = { z: 0, q: 0, w: 0 };

/** The height of a mapped point, m: the lane's share of it and the sea's own at its own place. */
export function steepHeight(lane: SteepLane, point: SteepPoint, sea: number): number {
  return sea + point.w * (lane.low + (lane.top - lane.low) * point.q - sea);
}

/** How near a wave's face the water `u` m ahead of its crest is: its share on the face itself, less and less behind the crest and ahead of the foot. */
export const steepNear = (lane: SteepLane, u: number): number => lane.g * (1 - Math.max(0, -u / STEEP_BACK, (u - lane.L) / STEEP_AHEAD));

/** Where a point of the drawn surface is: across shore, z, and its height, m. */
export interface SteepSpot { z: number; y: number }

/**
 * All the waves' shapes at one place along the shore, as one surface. A strip reaches 10 m behind its crest and some 21 m ahead of it, and waves come
 * closer together than that: then two of them move the same water. Each by itself put it in another place, and where the picture went over from the one
 * to the other the water was torn open. So one shape is laid on the other's result, the wave furthest out first and the one in front of it on top (`SteepMap.rank`): no
 * shape folds the water, so all of them together do not, and where only one has a share it is that one to the last digit. The front wave's own wall
 * stands as if it were alone; the one behind it is moved with the front one's back.
 *
 * The page's twin is `steepPut` (`steepGlsl`). Whoever asks where the wall is asks this.
 */
export class SteepStack {
  /** The waves with a share here by their rank, the one furthest out first: `count` of them, their lanes and their slots. */
  readonly lanes: SteepLane[] = Array.from({ length: STEEP_SLOTS }, emptyLane);
  readonly slots = new Int8Array(STEEP_SLOTS);
  count = 0;
  /** How far ahead of its wave's crest the water is that `nearest` was asked about, m. */
  ahead = 0;
  private readonly point: SteepPoint = { z: 0, q: 0, w: 0 };

  /** Those at x; answers how many. */
  at(map: SteepMap, x: number): number {
    const { lanes, slots } = this;
    this.count = 0;
    for (let slot = 0; slot < STEEP_SLOTS; slot += 1) {
      const lane = lanes[this.count];
      if (!map.laneAt(slot, x, lane) || !(lane.g > 0)) continue;
      const rank = map.rank(slot);
      let k = this.count++;
      for (; k > 0 && map.rank(slots[k - 1]) > rank; k -= 1) { lanes[k] = lanes[k - 1]; slots[k] = slots[k - 1]; }
      lanes[k] = lane;
      slots[k] = slot;
    }
    return this.count;
  }

  /** Where the sea's own water at z, `sea` m high, stands; `from`: only the shapes from the `from`-th on, for a place the ones behind them have moved already. */
  put(z: number, sea: number, out: SteepSpot, from = 0): SteepSpot {
    const { lanes, point } = this;
    out.z = z;
    out.y = sea;
    for (let k = from; k < this.count; k += 1) {
      const lane = lanes[k], u = out.z - lane.zc;
      if (!(u > -STEEP_BACK) || !(u < lane.L + STEEP_AHEAD)) continue;
      out.z = steepPlace(lane, u, point).z;
      out.y = steepHeight(lane, point, out.y);
    }
    return out;
  }

  /** Of the waves that move the sea's own water at z the one whose face is nearest to it: its place in `lanes`, -1 where none does. */
  nearest(z: number): number {
    const { lanes, point } = this;
    let wave = -1, most = 0;
    for (let k = 0; k < this.count; k += 1) {
      const lane = lanes[k], u = z - lane.zc;
      if (!(u > -STEEP_BACK) || !(u < lane.L + STEEP_AHEAD)) continue;
      const near = steepNear(lane, u);
      if (near > most) { most = near; wave = k; this.ahead = u; }
      z = steepPlace(lane, u, point).z;
    }
    return wave;
  }

  /** How far a crest that the sea has at z, or what hangs before it, is taken toward the beach, m: with its own wave's step, and with the back of one in front of it. */
  crestMove(z: number): number {
    let by = 0;
    for (let k = 0; k < this.count; k += 1) {
      const lane = this.lanes[k], u = z + by - lane.zc;
      if (u >= -STEEP_BACK && u <= lane.L) by += lane.d * smooth(1 + Math.min(0, u) / STEEP_BACK);
    }
    return by;
  }

  /** The sea's own place, z, of the water that stands at z: `put` the other way round, to some millimetres. */
  own(z: number): number {
    for (let k = this.count - 1; k >= 0; k -= 1) {
      const u = steepOwn(this.lanes[k], z);
      if (u === u) z = this.lanes[k].zc + u;
    }
    return z;
  }
}
