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
/** Lanes a wave sends: from 16 m behind the white's leading end to 18 m ahead of it, the outer two on each side always share 0. */
export const STEEP_LANES = 18;
/** Floats per slot's head: lane 0's x, the number of lanes (0: none), the least and the greatest z the map moves, the white's leading end, which way it runs, the wave's number, spare. */
export const STEEP_HEAD = 8;
/** Floats per lane: `SteepLane`'s, in its order. */
export const STEEP_LANE_STRIDE = 8;
export const STEEP_SLOT_FLOATS = STEEP_HEAD + STEEP_LANES * STEEP_LANE_STRIDE;
export const STEEP_FLOATS = STEEP_SLOTS * STEEP_SLOT_FLOATS;

/**
 * The target is two arcs that meet in one tangent: an even hollow bend from the flat water up to `STEEPEST`, and a small
 * round shoulder over the crest that takes `SHOULDER` of the height. An even bend is the kindest foot that a height and a
 * steepness allow: its radius is 1.11 heights.
 */
export const STEEPEST = (80 * Math.PI) / 180;
export const SHOULDER = 0.08;
const RISE = 1 - Math.cos(STEEPEST);
/** The shoulder's radius, the hollow bend's, and the crest's distance from the foot, all in heights. */
export const SHOULDER_RADIUS = SHOULDER / RISE;
export const HOLLOW_RADIUS = (1 - SHOULDER) / RISE;
export const TARGET_LENGTH = (HOLLOW_RADIUS + SHOULDER_RADIUS) * Math.sin(STEEPEST);

/** Where the crest's step forward is given back behind the crest, and the foot's ahead of the foot, m. */
export const STEEP_BACK = 10;
export const STEEP_AHEAD = 12;
/** A face lower than this stays the sea's own, m. */
export const STEEP_LEAST = 0.05;
/** The face's height is taken from the lane (and not from the sea) from this share up, */
export const LANE_HEIGHT_FROM = 0.25;
/** …fading out over these shares of the own face's length at the crest and at the foot, where the sea's own height joins it. */
export const LANE_HEIGHT_CREST = 0.16;
export const LANE_HEIGHT_FOOT = 0.12;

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

/** The target's distance ahead of its crest, m, at a share `p` of the height under the crest, on a face `H` m high. */
export function steepTarget(p: number, H: number): number {
  if (p <= SHOULDER) {
    const c = SHOULDER_RADIUS - p;
    return Math.max(1e-6, H * Math.sqrt(Math.max(0, SHOULDER_RADIUS * SHOULDER_RADIUS - c * c)));
  }
  const c = HOLLOW_RADIUS - (1 - p);
  return H * (TARGET_LENGTH - Math.sqrt(Math.max(0, HOLLOW_RADIUS * HOLLOW_RADIUS - c * c)));
}

/** The own face as its length and its half-way place know it: the share of the height left `u` m ahead of the crest. */
export function ownShare(u: number, L: number, m: number): number {
  if (u <= 0) return 1;
  if (u >= L) return 0;
  return 1 - smooth((u / L) ** (Math.log(0.5) / Math.log(m / L)));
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
    out.w = 0;
  } else if (u >= L) {
    out.z = zc + u + (d + steepTarget(1, H) ** g * L ** (1 - g) - L) * (1 - smooth((u - L) / STEEP_AHEAD));
    out.q = 0;
    out.w = 0;
  } else {
    const q = ownShare(u, L, m);
    out.z = zc + d + steepTarget(1 - q, H) ** g * u ** (1 - g);
    out.q = q;
    out.w = smooth(g / LANE_HEIGHT_FROM) * smooth(u / (LANE_HEIGHT_CREST * L)) * smooth((L - u) / (LANE_HEIGHT_FOOT * L));
  }
  return out;
}

/** How far ahead of the crest's step a lane's face stands at its foot, m: `zc + d +` this is where the flat water begins. */
export function steepFoot(lane: SteepLane): number {
  return steepTarget(1, Math.max(STEEP_LEAST, lane.top - lane.low)) ** lane.g * lane.L ** (1 - lane.g);
}

/**
 * The crest's step forward that puts `keep` of what the new shape takes from the face into the crest: all of it (1) would
 * push the crest up to 5 m, none would make the wave visibly thinner.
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

/** How much of the new shape by metres ahead of the white (negative: behind its leading end, under the foam). */
export function steepReach(ahead: number): number {
  if (ahead < 0) return smooth((ahead + 12) / 7);
  const t = Math.min(1, Math.max(0, (ahead - 1) / 13));
  return 1 - (0.55 * smooth(t) + 0.45 * t);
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

  get live(): boolean {
    for (let slot = 0; slot < STEEP_SLOTS; slot += 1) if (this.count(slot) > 0) return true;
    return false;
  }

  /** Where along shore the wave in `slot` can move anything, x: between its second lane and its last but one. */
  from(slot: number): number { return this.data[slot * STEEP_SLOT_FLOATS] + STEEP_LANE_SPACING; }
  to(slot: number): number { return this.data[slot * STEEP_SLOT_FLOATS] + (this.count(slot) - 2) * STEEP_LANE_SPACING; }

  /** The wave's lane at x, blended from the four round it; false where it has none. */
  laneAt(slot: number, x: number, out: SteepLane): boolean {
    const { data } = this;
    const head = slot * STEEP_SLOT_FLOATS;
    const count = data[head + 1];
    const s = (x - data[head]) / STEEP_LANE_SPACING;
    // At the last lane but one itself: the four end there.
    const i = Math.min(Math.floor(s), count - 3), t = s - i;
    if (!(count >= 4) || i < 1 || t > 1) return false;
    const t2 = t * t, t3 = t2 * t;
    const a = (1 - 3 * t + 3 * t2 - t3) / 6, b = (4 - 6 * t2 + 3 * t3) / 6, c = (1 + 3 * t + 3 * t2 - 3 * t3) / 6, e = t3 / 6;
    const o = head + STEEP_HEAD + (i - 1) * STEEP_LANE_STRIDE;
    const mix = (n: number) => a * data[o + n] + b * data[o + n + STEEP_LANE_STRIDE] + c * data[o + n + 2 * STEEP_LANE_STRIDE] + e * data[o + n + 3 * STEEP_LANE_STRIDE];
    out.zc = mix(0);
    out.L = mix(1);
    out.m = mix(2);
    out.top = mix(3);
    out.low = mix(4);
    out.d = mix(5);
    out.g = mix(6);
    out.c = mix(7);
    return true;
  }
}

/** The height of a mapped point, m: the lane's share of it and the sea's own at its own place. */
export function steepHeight(lane: SteepLane, point: SteepPoint, sea: number): number {
  return sea + point.w * (lane.low + (lane.top - lane.low) * point.q - sea);
}
