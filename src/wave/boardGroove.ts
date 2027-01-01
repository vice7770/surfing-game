import { devParam } from '../devTools';
import { TRANSOM, HOLLOW } from '../physics/deckHollow';
import { createHullSprayBuffers, type HullSprayBuffers, type HullSprayState } from '../physics/boardSpray';

/**
 * The groove a board cuts into the water (`?boardGroove=on`; the design: `docs/research/board-splash-2026-12-23/DESIGN.md`).
 * Drawn only: it reads the hull (`HullSprayState`) and changes nothing of the ride.
 *
 * A slice stands across the board's path. Every wetted section of the hull that has passed it pushed the water down to its
 * bottom, so the slice holds the lowest line they left (`sweep`): in a turn the sections pass beside one another and
 * the groove is wider than the board. Once the tail has gone by, the water rises back as gravity waves do.
 *
 * `LIVE` slices lie along the wetted hull, from where it enters to the tail; `MARKS` older ones are left in the water at
 * the tail, one every `every` s, and drift with it. Both are made on the ride's own steps, so the picture's rate changes nothing.
 */
export const GROOVE = {
  live: 6,
  marks: 24,
  every: 1 / 24,
  /** The groove is faded to nothing between these ages, s. */
  fade: { from: 0.6, to: 1 },
  /**
   * The closing (`grooveSlice`), in two parts, after the tail: the depth d comes up as −d cos ωt, ω = `rate`·√(πg/width),
   * and is spent by T = `last`·√width; the push w goes on down first, as −(w/ω) sin ωt behind a flat board. In a turn no
   * water is pressed up beside the cut: the push goes as −`turnPush`·w·tₚ·x·e^((1 − x²)/2), x = t/tₚ, tₚ = `turnTime`·√width: it lasts longer and makes no hump.
   * All fitted to the design's linear waves in the slice, which its tables come from. (The design's own short form,
   * 0.87 and e^(−t/0.35 s), misses those tables: at 5 m/s its hump is 7 cm where they say 15.) The shallow wide cuts of a fast turn, 7 to
   * 11 cm deep, still close about 0.1 s sooner than the tables say.
   */
  rate: 0.775,
  last: 0.84,
  turnPush: 0.67,
  turnTime: 0.4,
  /** The share of the bottom's downward speed the water keeps, w = `push`·V·sin(nose-up angle). */
  push: 0.5,
  /** A turn counts in full from this tight, 1/m (a radius of 17 m). */
  tight: 0.06,
  /** Each edge moves out at this speed as the groove closes, m/s. The water near an edge comes up later than the middle by `lag`. */
  widen: 0.9,
  lag: 1.2,
  /** The hollows beside the hump sink away in about this time, s. */
  sides: 0.45,
  /**
   * A groove closes and never becomes a hill: what comes up again behind the board stands up to `free` m as the waves say, and
   * from there eases toward `most` m. Left to itself a slow board with its nose up raised a ridge of 15 cm, more in shallow water.
   * Nor does its middle run ahead of its sides by more than `ahead` m, eased over `soft` m: 23 cm deep, it stood 18 cm over the two
   * hollows beside it and looked like a hill all the same. A cut that is `deep` (m) and hardly turns (`turn`) may only have `even` m:
   * at 6 cm a slow board's still read as a smooth tongue. A fast straight cut and most turns are too shallow for this to touch.
   */
  hump: { free: 0.02, most: 0.03, ahead: 0.06, even: 0.015, deep: { from: 0.06, to: 0.12 }, turn: { from: 0.3, to: 0.8 }, soft: 0.02 },
  /** The wall's width just outside the board, m. */
  wall: 0.06,
  /** The water standing at the edges: spread over `spread` of the width (at least `least` m), `outside` of it beyond a turn, never over half the depth or `most` m, gone in about `gone` s. */
  edge: { spread: 0.6, least: 0.12, outside: 0.7, most: 0.12, gone: 0.12 },
  /** Depth, width and edges are smoothed over this time, s. */
  smooth: 0.05,
  /** Never deeper than this share of the water; none in less than `shallow` m of it. */
  ofWater: 0.6,
  shallow: 0.1,
  /** A board that moves further than this in one step starts anew, m. */
  jump: 2,
  /**
   * The sine of the angle the nose or a rail stands to the water: the cut goes from full at the first to none at the second (65 and
   * 75 degrees). The hardest turn of the design leans 60; in 24,947 recorded rides the board rolled under 45 degrees to the water in
   * 99.9 % of all moments a second or more before the end.
   */
  tipped: { from: 0.906, to: 0.966 },
  /** A board that has lost its surfer cuts no more: the cut runs out to nothing within this time, s (by `smooth`), and then ends. */
  letGo: 0.2,
} as const;

/**
 * `?grooveBank=on`: the wave's own water a turn pushes aside. A hard turn pushes far more water than it throws; what neither flies nor stands at the foot
 * of the thrown wall (`GrooveWater.flies`) stands up beside the cut, on the side the bottom pushes it to, as a low shoulder that the wall rises out of.
 * A slice holds its section, m² (`GrooveSlice.bank`); `grooveBank` is its shape. Drawn only, as the groove is.
 */
export const GROOVE_BANK = {
  /** How much of the push goes across the path (0 on a flat board, 0.5 leaned over by 30 degrees): no bank up to the first, all of it from the second. */
  across: { from: 0.12, to: 0.4 },
  /** The path counts as at least this fast, m/s: a board that stands still would pile a hill. The largest section, m². */
  slowest: 2,
  most: 0.35,
  /** As it is left at the tail: so many times the root of its section high, and never over `high` m. */
  rises: 0.6,
  high: 0.3,
  /** Its crest lies along the cut's outer edge and goes out with it (`GROOVE.widen`). Its inner side runs down into the cut over `inner` m, no farther than the cut's middle, and `closes` m more each second. */
  inner: 0.2,
  closes: 0.6,
  /** Its outer side is s = 0 to 5 lengths long, as (1 + s) e^−s; the length grows by this, m/s, and is no less than `least` m. So it sinks. */
  spread: 0.65,
  least: 0.06,
  /** The rest runs back in and away as waves: half of the water is left in it after this time, s. (Spread and share: from linear waves in the slice, `docs/research/board-splash-2026-12-23/DESIGN.md`, "The bank".) */
  half: 0.55,
  /** Beside a board that comes up out of the water it sinks within this time, s. */
  leaves: 0.15,
} as const;

/** `?boardGroove=on`, and with it `?grooveWall=broken`, `?grooveFold=out`, `?grooveBank=on`, `?grooveAir=top`, `?grooveRim=torn`, `?grooveDark=once` and `?grooveTrail=melts`, as a sea's config spreads them (`SurfZoneConfig`): absent when off and anywhere but the Canyon. */
export function boardGrooveConfig(spot: string, search?: string): { boardGroove?: 'on'; grooveWall?: 'broken'; grooveFold?: 'out'; grooveBank?: 'on'; grooveAir?: 'top'; grooveRim?: 'torn'; grooveDark?: 'once'; grooveTrail?: 'melts' } {
  if (spot !== 'canyon' || devParam('boardGroove', search)?.trim().toLowerCase() !== 'on') return {};
  const says = (name: string, value: string) => devParam(name, search)?.trim().toLowerCase() === value;
  return { boardGroove: 'on', ...(says('grooveWall', 'broken') ? { grooveWall: 'broken' as const } : {}), ...(says('grooveFold', 'out') ? { grooveFold: 'out' as const } : {}), ...(says('grooveBank', 'on') ? { grooveBank: 'on' as const } : {}), ...(says('grooveAir', 'top') ? { grooveAir: 'top' as const } : {}), ...(says('grooveRim', 'torn') ? { grooveRim: 'torn' as const } : {}), ...(says('grooveDark', 'once') ? { grooveDark: 'once' as const } : {}), ...(says('grooveTrail', 'melts') ? { grooveTrail: 'melts' as const } : {}) };
}

const GRAVITY = 9.81;
const WATER_DENSITY = 1025;
/** A slice ends where the bottom lies this deep, m. */
const RIM = 0.005;
const BINS = 64;

/** The most slices a groove has, and the floats each is packed in (`pack`). */
export const GROOVE_SLICES = GROOVE.live + GROOVE.marks + 1;
export const GROOVE_STRIDE = 12;
/** `?grooveBank=on`: where the banks' sections stand in what `pack` writes, one float a slice. */
export const GROOVE_BANK_AT = GROOVE_SLICES * GROOVE_STRIDE;
/** How long that is, in floats. */
export const grooveFloats = (bank: boolean): number => GROOVE_BANK_AT + (bank ? GROOVE_SLICES : 0);

export interface GrooveSlice {
  /** The groove's middle (world, m) and the board's path over the water there (level, unit). */
  x: number;
  z: number;
  dirX: number;
  dirZ: number;
  /** Depth at the left (+x board side) and right edge, m under the surface, and the width between them, m. */
  left: number;
  right: number;
  width: number;
  /** The water's downward speed as the tail leaves it, m/s. */
  sink: number;
  /** How high the water stands at each edge, m. */
  edgeLeft: number;
  edgeRight: number;
  /** How much of a turn's cut it is, 0 straight to 1 (`GROOVE.tight`). */
  turn: number;
  /** Time since the tail passed, s (0 along the hull). */
  age: number;
  /** Whether the groove runs on from here to the next newer slice. */
  linked: boolean;
  /** On the steep face (`GrooveTilt`) the direction, the depths and the width are the wall's own, and a level way d is there d + s (s · d) long. Absent: 0. */
  tiltX?: number;
  tiltZ?: number;
  /** A mark in a sea with the steep face: the sea's own place, z, of its water (`GrooveWall`). */
  own?: number;
  /** `?grooveBank=on`: the section of the water pushed up beside the cut, m²: over 0 to the left, under 0 to the right. Absent: none. */
  bank?: number;
}

export function createGrooveSlice(): GrooveSlice {
  return { x: 0, z: 0, dirX: 0, dirZ: 1, left: 0, right: 0, width: 0.4, sink: 0, edgeLeft: 0, edgeRight: 0, turn: 0, age: 0, linked: true };
}

function smoothstep(from: number, to: number, x: number): number {
  const t = Math.min(1, Math.max(0, (x - from) / (to - from)));
  return t * t * (3 - 2 * t);
}

/** How much of the groove `age` s after the tail is still drawn. */
export function grooveFade(age: number): number {
  return 1 - smoothstep(GROOVE.fade.from, GROOVE.fade.to, age);
}

/** The middle's height, no further over its sides' hollow (at `sides`) than `GROOVE.hump` lets `slice`, and over the water no higher than `most`. */
function lowHump(middle: number, sides: number, slice: GrooveSlice): number {
  const { free, most, ahead, even, deep, turn, soft } = GROOVE.hump;
  const plain = smoothstep(deep.from, deep.to, Math.max(slice.left, slice.right)) * (1 - smoothstep(turn.from, turn.to, slice.turn));
  const limit = sides + ahead - (ahead - even) * plain;
  const near = Math.max(0, 1 - Math.abs(limit - middle) / soft);
  const height = Math.min(limit, middle) - near * near * soft / 4;
  return height <= free ? height : most - (most - free) * Math.exp(-(height - free) / (most - free));
}

/**
 * The water's height over the wave's own surface, m, `across` m to the left of `slice`'s middle, at its age: under 0 in
 * the groove, over it on the hump and at the edges. The drawing's program (`boardGrooveGlsl.ts`) holds the same law.
 * `free`: as the waves alone would have it, without `GROOVE.hump`.
 */
export function grooveSlice(slice: GrooveSlice, across: number, free = false): number {
  const width = Math.max(0.05, slice.width);
  const t = Math.max(0, slice.age);
  const edge = width / 2 + GROOVE.widen * t;
  const place = Math.min(1, Math.max(-1, across / edge));
  const depth = slice.right + (slice.left - slice.right) * (place + 1) / 2;
  const omega = GROOVE.rate * Math.sqrt((GRAVITY * Math.PI) / width);
  // The middle comes up first; toward the edges the same wave runs later, and its hollow sinks away slowly.
  const early = Math.max(0, 1 - GROOVE.lag * place * place);
  const phase = omega * t * early;
  const inside = Math.exp(-(((t * early) / (GROOVE.last * Math.sqrt(width))) ** 8));
  const beside = 1 / (1 + (t / GROOVE.sides) ** 2);
  const peak = GROOVE.turnTime * Math.sqrt(width);
  const x = (t * early) / peak;
  const flat = (Math.sin(phase) / omega) * inside;
  const push = flat + (GROOVE.turnPush * peak * x * Math.exp((1 - x * x) / 2) - flat) * slice.turn;
  const waves = -(depth * Math.cos(phase) * inside + slice.sink * push) * (beside + (1 - beside) * early);
  const bottom = free ? waves : lowHump(waves, -depth * beside, slice);
  // The wall stands outside the board's edge, and spreads as the edge moves out.
  const slack = 0.6 * GROOVE.widen * t;
  const out = smoothstep(edge - slack, edge + GROOVE.wall, Math.abs(across));
  const spread = Math.max(GROOVE.edge.least, GROOVE.edge.spread * width);
  const stand = (across > 0 ? slice.edgeLeft : slice.edgeRight) * Math.exp(-Math.max(0, Math.abs(across) - edge) / spread) * Math.exp(-((t / GROOVE.edge.gone) ** 2));
  return (bottom * (1 - out) + stand * out) * grooveFade(t);
}

/** How long the outer side of a bank of `section` m² beside a cut `width` m wide is, m, `age` s after the tail (`GROOVE_BANK`). */
export function grooveBankLength(section: number, width: number, age: number): number {
  const { rises, high, inner, spread, least } = GROOVE_BANK, size = Math.abs(section);
  return (size > 0 ? Math.max(least, (size / Math.min(high, rises * Math.sqrt(size)) - Math.min(inner, width / 2) / 2) / 2) : least) + spread * Math.max(0, age);
}

/** `?grooveBank=on`: how high the water pushed aside stands `across` m to the left of `slice`'s middle, m. The drawing's program holds the same law. */
export function grooveBank(slice: GrooveSlice, across: number): number {
  const section = slice.bank ?? 0;
  if (!(across * section > 0)) return 0;
  const width = Math.max(0.05, slice.width), t = Math.max(0, slice.age), edge = width / 2 + GROOVE.widen * t;
  const inner = Math.min(edge, GROOVE_BANK.inner + GROOVE_BANK.closes * t), outer = grooveBankLength(section, width, t);
  const crest = Math.abs(section) / (1 + (t / GROOVE_BANK.half) ** 2) / (2 * outer + inner / 2), s = Math.abs(across) - edge;
  return crest * (s > 0 ? (1 + s / outer) * Math.exp(-s / outer) : 1 - smoothstep(0, inner, -s)) * grooveFade(t);
}

/**
 * Whether two neighbours turn over each other: the newer one's middle or one of its edges lies behind the older one's, or it points the
 * other way. A board knocked round in a fall leaves such a pair; the piece between them would be a crumpled sheet.
 */
export function grooveFolds(newer: GrooveSlice, older: GrooveSlice): boolean {
  const dirX = newer.dirX + older.dirX;
  const dirZ = newer.dirZ + older.dirZ;
  if (newer.dirX * older.dirX + newer.dirZ * older.dirZ < 0) return true;
  const x = newer.x - older.x, z = newer.z - older.z, { tiltX = 0, tiltZ = 0 } = newer, along = tiltX * x + tiltZ * z;
  const apart = (x + tiltX * along) * dirX + (z + tiltZ * along) * dirZ;
  const half = (slice: GrooveSlice) => slice.width / 2 + GROOVE.widen * slice.age + GROOVE.wall;
  // An edge lies `half` to the left (dirZ, −dirX) or as far to the right.
  const side = half(newer) * (newer.dirZ * dirX - newer.dirX * dirZ) - half(older) * (older.dirZ * dirX - older.dirX * dirZ);
  return apart - Math.abs(side) < -0.01;
}

const between = createGrooveSlice();
function mix(older: GrooveSlice, newer: GrooveSlice, u: number, out: GrooveSlice): void {
  out.left = older.left + (newer.left - older.left) * u;
  out.right = older.right + (newer.right - older.right) * u;
  out.width = older.width + (newer.width - older.width) * u;
  out.sink = older.sink + (newer.sink - older.sink) * u;
  out.edgeLeft = older.edgeLeft + (newer.edgeLeft - older.edgeLeft) * u;
  out.edgeRight = older.edgeRight + (newer.edgeRight - older.edgeRight) * u;
  out.turn = older.turn + (newer.turn - older.turn) * u;
  out.age = older.age + (newer.age - older.age) * u;
  if (older.bank !== undefined || newer.bank !== undefined) out.bank = (older.bank ?? 0) + ((newer.bank ?? 0) - (older.bank ?? 0)) * u;
  else if (out.bank !== undefined) out.bank = undefined;
}

/**
 * The groove at (x, z), m over the wave's surface. `slices` run from the newest to the oldest. A place belongs between
 * two slices when it lies behind the newer one's line and ahead of the older one's; where the groove crosses itself the
 * deeper hollow and the higher edge count, never their sum; so of the bank (`grooveBank`), which stands on them.
 * A link cut for a fold leaves the bank whole: a path folds on its inner side and the bank stands on the outer, where a missing piece was a slit in it.
 */
export function grooveAt(slices: readonly GrooveSlice[], count: number, x: number, z: number): number {
  let low = 0;
  let high = 0;
  let bank = 0;
  for (let i = 1; i < count; i += 1) {
    const newer = slices[i - 1];
    const older = slices[i];
    if (!older.linked && !older.bank && !newer.bank) continue;
    const nx = x - newer.x;
    const nz = z - newer.z;
    const ox = x - older.x;
    const oz = z - older.z;
    const behind = nx * newer.dirX + nz * newer.dirZ;
    const ahead = ox * older.dirX + oz * older.dirZ;
    if (behind > 0 || ahead < 0 || !(ahead - behind > 1e-6)) continue;
    const u = ahead / (ahead - behind);
    mix(older, newer, u, between);
    const left = (nx * newer.dirZ - nz * newer.dirX) * u + (ox * older.dirZ - oz * older.dirX) * (1 - u);
    if (between.bank) bank = Math.max(bank, grooveBank(between, left));
    if (!older.linked) continue;
    const h = grooveSlice(between, left);
    low = Math.min(low, h);
    high = Math.max(high, h);
  }
  return low + high + bank;
}

/** What the groove needs beside the hull each step: the water at the tail (its depth and its surface's normal), and what the hull throws, kg/s. */
export interface GrooveWater {
  depth: number;
  normalX: number;
  normalY: number;
  normalZ: number;
  thrown: number;
  /** `?grooveBank=on`: what flies and what stands at the thrown wall's foot (`throwPressed`), kg/s. Left out: what the hull throws. */
  flies?: number;
  /** Whether a surfer lies or stands on the board (left out: yes). A loose board tumbles, and its slices would turn over each other. */
  ridden?: boolean;
  /** Where the water can be the Canyon's steep face (`GrooveTilt`). */
  wall?: GrooveSea;
}

/**
 * Which of the sea's own water the wall is drawn from (`SteepStack`). A mark goes with that water, as the wall's own foam does, and is drawn where the wall
 * has it: left to drift along the drawn wall, two marks 5 cm apart across shore stood 30 cm apart in height, and an old groove became a saw.
 */
export interface GrooveSea {
  /** The sea's own place, z, of the water drawn at (x, z). */
  own(x: number, z: number): number;
  /** Where the sea's own water at (x, z) is drawn, z. */
  drawn(x: number, z: number): number;
}

/**
 * The Canyon's steep face (`?canyonFace=steep`): the cut is taken in the wall's own plane, turned level about the line across its dip. Measured level and
 * upright, a board on a face of 75 degrees left a cut four times as deep as the hull goes in, and one that ran straight up left none, for it has
 * hardly a level way. The sea's own faces, up to `from` (tangent), stay as they were; from `to` on it is all turned.
 */
export const GROOVE_TILT = { from: 0.6, to: 1 } as const;

export class GrooveTilt {
  /** Down the dip, level and unit; the angle turned, as cosine and sine. */
  private ex = 0;
  private ez = 0;
  private cos = 1;
  private sin = 0;
  /** `GrooveSlice.tiltX`, `tiltZ`. */
  private tiltX = 0;
  private tiltZ = 0;
  private readonly at = [0, 0, 0];
  private readonly v = [0, 0, 0];
  private buffers?: HullSprayBuffers;

  /** For water with this normal; false where nothing is turned. */
  set(x: number, y: number, z: number): boolean {
    const level = Math.hypot(x, z);
    const angle = Math.atan2(level, y) * smoothstep(GROOVE_TILT.from, GROOVE_TILT.to, level / Math.max(1e-3, y));
    this.ex = level > 1e-6 ? x / level : 0;
    this.ez = level > 1e-6 ? z / level : 0;
    this.cos = Math.max(0.1, Math.cos(angle));
    this.sin = Math.sqrt(1 - this.cos * this.cos);
    const s = Math.sqrt(1 / this.cos - 1);
    this.tiltX = this.ex * s;
    this.tiltZ = this.ez * s;
    return angle > 1e-3;
  }

  /** A way in the world as the wall has it, level = along it: into `this.v`. */
  private turn(x: number, y: number, z: number): number[] {
    const { ex, ez, cos, sin, v } = this, down = x * ex + z * ez, on = down * cos - y * sin;
    v[0] = x + ex * (on - down);
    v[1] = down * sin + y * cos;
    v[2] = z + ez * (on - down);
    return v;
  }

  /** The hull, turned about its first point. */
  hull(from: HullSprayState): HullSprayState {
    const { stations, lanes } = from, n = stations * lanes, { at } = this;
    const b = this.buffers?.depth.length === n ? this.buffers : (this.buffers = createHullSprayBuffers(stations, lanes, from.stationLength));
    for (let k = 0; k < 3; k += 1) at[k] = from.point[k];
    for (let i = 0; i < n; i += 1) {
      const o = i * 3;
      const p = this.turn(from.point[o] - at[0], from.point[o + 1] - at[1], from.point[o + 2] - at[2]);
      for (let k = 0; k < 3; k += 1) b.point[o + k] = p[k] + at[k];
      for (const key of ['water', 'hull'] as const) b[key].set(this.turn(from[key][o], from[key][o + 1], from[key][o + 2]), o);
      b.depth[i] = from.depth[i] * this.cos;
    }
    for (const key of ['axisX', 'axisY', 'axisZ'] as const) b[key].set(this.turn(from[key][0], from[key][1], from[key][2]));
    return { ...from, point: b.point, water: b.water, hull: b.hull, depth: b.depth, axisX: b.axisX, axisY: b.axisY, axisZ: b.axisZ };
  }

  water(water: GrooveWater): GrooveWater {
    const [normalX, normalY, normalZ] = this.turn(water.normalX, water.normalY, water.normalZ);
    return { ...water, normalX, normalY, normalZ };
  }

  /** A slice of the turned hull, over which the water stands at `level`, back where it lies in the world. */
  back(slice: GrooveSlice, level: number): void {
    const { ex, ez, cos, sin, at } = this, on = (slice.x - at[0]) * ex + (slice.z - at[2]) * ez, down = on * cos + (level - at[1]) * sin;
    slice.x += ex * (down - on);
    slice.z += ez * (down - on);
    slice.tiltX = this.tiltX;
    slice.tiltZ = this.tiltZ;
  }
}

/** One wetted section seen along the path: its edges across it and along it, their depths. */
interface Section {
  z: number;
  /** Bottom's middle (world). */
  x: number; wz: number;
  /** The water's height over it, m. */
  over: number;
  leftAcross: number; rightAcross: number;
  leftDepth: number; rightDepth: number;
  middleAcross: number;
  /** The way to the left of the path here (world, level). */
  leftX: number; leftZ: number;
}
const createSection = (): Section => ({ z: 0, x: 0, wz: 0, over: 0, leftAcross: 0, rightAcross: 0, leftDepth: 0, rightDepth: 0, middleAcross: 0, leftX: 1, leftZ: 0 });

/** The lowest line left by the sections: its middle across the path, width and edge depths. */
interface Cut { middle: number; width: number; left: number; right: number; area: number }

export class BoardGroove {
  /** The slices now, newest first: the first `count` of them. */
  readonly slices: GrooveSlice[] = Array.from({ length: GROOVE_SLICES }, createGrooveSlice);
  count = 0;
  private readonly live: GrooveSlice[] = Array.from({ length: GROOVE.live }, createGrooveSlice);
  private readonly before = createGrooveSlice();
  private liveCount = 0;
  private marks: GrooveSlice[] = [];
  private since = 0;
  /** How long the board has been without its surfer, s. */
  private loose = 0;
  private lastX = Number.NaN;
  private lastZ = Number.NaN;
  private sections: Section[] = [];
  private readonly bins = new Float64Array(BINS);
  private readonly cut: Cut = { middle: 0, width: 0, left: 0, right: 0, area: 0 };
  /** Each live slice's middle across the path, smoothed. */
  private readonly middles = new Float64Array(GROOVE.live);
  /** The water's height at each live slice, m, as `readLevel` left it. */
  private readonly levels = new Float64Array(GROOVE.live);
  private readonly tilt = new GrooveTilt();
  /** `?grooveBank=on`: what each station pushes aside, kg/s, tail first. */
  private readonly aside: number[] = [];
  /** How much of a turn's push goes to the left (over 0) or to the right (under 0) of the path, −1 to 1: the cut's own small edge there goes over into the bank. */
  private toBank = 0;
  /** What stood beside the hull as the board came up, front first, and how much then: only the bank of it is left (`GROOVE_BANK.leaves`). */
  private readonly wake: { slice: GrooveSlice; bank: number }[] = [];

  /** `bank`: with the water pushed up beside the cut (`GROOVE_BANK`). */
  constructor(private readonly bank = false) {}

  /** Forget everything: a new ride, or a board that jumped. */
  clear(): void {
    this.marks = [];
    this.wake.length = 0;
    this.liveCount = 0;
    this.count = 0;
    this.since = 0;
    this.loose = 0;
    this.lastX = Number.NaN;
    this.lastZ = Number.NaN;
  }

  /**
   * One step of the ride. `hull` as `BoardBody.spraySheets` left it (undefined: no board), `flowAt` the water's level
   * velocity at a mark (into `out`: x, z), which the marks drift with: in a sea with the steep face, at the sea's own place.
   */
  step(dt: number, hull: HullSprayState | undefined, water: GrooveWater, flowAt?: (x: number, z: number, out: { x: number; z: number }) => void): void {
    for (const { slice, bank } of this.wake) slice.bank = bank * (1 - smoothstep(0, GROOVE_BANK.leaves, slice.age + dt));
    for (const mark of this.wake.length ? [...this.wake.map(({ slice }) => slice), ...this.marks] : this.marks) {
      mark.age += dt;
      if (!flowAt) continue;
      const { wall } = water;
      flowAt(mark.x, wall ? mark.own! : mark.z, this.flow);
      mark.x += this.flow.x * dt;
      if (wall) mark.z = wall.drawn(mark.x, mark.own! += this.flow.z * dt);
      else mark.z += this.flow.z * dt;
    }
    while (this.marks.length && this.marks[this.marks.length - 1].age >= GROOVE.fade.to) this.marks.pop();
    if (this.wake.length && this.wake[0].slice.age >= GROOVE_BANK.leaves) this.wake.length = 0;
    if (hull) {
      const x = hull.point[0];
      const z = hull.point[2];
      if (Math.hypot(x - this.lastX, z - this.lastZ) > GROOVE.jump) this.clear();
      this.lastX = x;
      this.lastZ = z;
    }
    this.loose = water.ridden === false ? this.loose + dt : 0;
    const had = this.liveCount > 0;
    if (had) Object.assign(this.before, this.live[this.liveCount - 1]);
    const cuts = this.loose === 0 || (had && this.loose < GROOVE.letGo);
    if (!hull || !cuts || !this.read(hull, water, had ? 1 - Math.exp(-dt / GROOVE.smooth) : 1)) {
      // Out of the water, or long enough without its surfer: the groove ends where the tail left it.
      if (had) {
        this.leave(this.before, dt, this.marks.length > 0);
        if (this.bank) this.wake.splice(0, Infinity, ...this.live.slice(0, GROOVE.live - 1).map((slice) => ({ slice: { ...slice, left: 0, right: 0, sink: 0, edgeLeft: 0, edgeRight: 0, age: dt, linked: true }, bank: slice.bank ?? 0 })));
      }
      this.liveCount = 0;
      this.since = 0;
      this.settle(water.wall);
      this.collect();
      return;
    }
    this.wake.length = 0;
    const tail = this.live[this.liveCount - 1];
    if (!had) {
      this.leave(tail, 0, false);
      this.since = 0;
    } else {
      this.since += dt;
      while (this.since >= GROOVE.every - 1e-9) {
        this.since -= GROOVE.every;
        // Where the tail was at the mark's own moment, between the last step and this one.
        const u = 1 - Math.min(1, this.since / dt);
        const mark = this.leave(tail, this.since, true);
        mix(this.before, tail, u, mark);
        mark.x = this.before.x + (tail.x - this.before.x) * u;
        mark.z = this.before.z + (tail.z - this.before.z) * u;
        mark.dirX = this.before.dirX + (tail.dirX - this.before.dirX) * u;
        mark.dirZ = this.before.dirZ + (tail.dirZ - this.before.dirZ) * u;
        const level = Math.hypot(mark.dirX, mark.dirZ) || 1;
        mark.dirX /= level;
        mark.dirZ /= level;
        mark.age = this.since;
      }
    }
    this.settle(water.wall);
    this.collect();
  }

  /** The marks this step has left, on the sea's own water. */
  private settle(wall?: GrooveSea): void {
    if (!wall) return;
    for (const mark of this.marks) if (mark.own === undefined) mark.own = wall.own(mark.x, mark.z);
    for (const { slice } of this.wake) if (slice.own === undefined) slice.own = wall.own(slice.x, slice.z);
  }

  private readonly flow = { x: 0, z: 0 };

  /** A copy of `slice` left in the water, the newest mark. `linked`: the mark before it belongs to the same groove. */
  private leave(slice: GrooveSlice, age: number, linked: boolean): GrooveSlice {
    const mark = { ...slice, age, linked: true };
    // The flag sits on the older slice: whether the groove runs on from it.
    if (this.marks.length) this.marks[0].linked = linked && this.marks[0].linked;
    this.marks.unshift(mark);
    if (this.marks.length > GROOVE.marks + 1) this.marks.pop();
    return mark;
  }

  private collect(): void {
    let n = 0;
    for (let i = 0; i < this.liveCount; i += 1) Object.assign(this.slices[n++], this.live[i]);
    for (const { slice } of this.wake) Object.assign(this.slices[n++], slice);
    for (const mark of this.marks) if (n < GROOVE_SLICES) Object.assign(this.slices[n++], mark);
    for (let i = 1; i < n; i += 1) if (this.slices[i].linked && grooveFolds(this.slices[i - 1], this.slices[i])) this.slices[i].linked = false;
    // With no board in the water nothing runs on from the newest mark.
    this.count = n;
  }

  /** `readLevel`, on the steep face in the wall's own plane. */
  private read(hull: HullSprayState, water: GrooveWater, blend: number): boolean {
    if (!water.wall) return this.readLevel(hull, water, blend);
    const { tilt } = this, turned = tilt.set(water.normalX, water.normalY, water.normalZ);
    if (!this.readLevel(turned ? tilt.hull(hull) : hull, turned ? tilt.water(water) : water, blend)) return false;
    for (let n = 0; n < GROOVE.live; n += 1) {
      if (turned) tilt.back(this.live[n], this.levels[n]);
      else this.live[n].tiltX = this.live[n].tiltZ = 0;
    }
    return true;
  }

  /** The hull's live slices from its sections, smoothed by `blend`; false with no wetted hull moving through the water. */
  private readLevel(hull: HullSprayState, water: GrooveWater, blend: number): boolean {
    const { stations, lanes, stationLength, across, along, point, depth, width, axisX, axisY, axisZ, sea } = hull;
    // The tail's own velocity through the water, level, and the turn's rate about the upright.
    let wet = 0;
    const velocity = (i: number, k: number): number => {
      let sum = 0;
      for (let j = 0; j < lanes; j += 1) sum += hull.hull[(i * lanes + j) * 3 + k] - hull.water[(i * lanes + j) * 3 + k];
      return sum / lanes;
    };
    const vx = velocity(0, 0);
    const vy = velocity(0, 1);
    const vz = velocity(0, 2);
    const level = Math.hypot(vx, vz);
    const speed = Math.hypot(level, vy);
    if (!(level > 0.5)) return false;
    const dirX = vx / level;
    const dirZ = vz / level;
    // Only a board that runs nose first cuts a groove behind its tail.
    if (dirX * axisZ[0] + dirZ * axisZ[2] < 0.3) return false;
    const last = (stations - 1) * lanes;
    const span = (point[last * 3] - point[0]) * dirX + (point[last * 3 + 2] - point[2]) * dirZ;
    const turned = (hull.hull[last * 3] - hull.hull[0]) * dirZ - (hull.hull[last * 3 + 2] - hull.hull[2]) * dirX;
    const q = span > 0.1 ? turned / span / level : 0;
    // The sections, tail first, the first at the tail's very end.
    const list = this.sections;
    while (list.length < stations + 1) list.push(createSection());
    let tailX = 0;
    let tailZ = 0;
    for (let i = 0; i < stations; i += 1) {
      let sx = 0; let sd = 0; let sxx = 0; let sxd = 0; let beam = 0; let mx = 0; let my = 0; let mz = 0;
      for (let j = 0; j < lanes; j += 1) {
        const k = i * lanes + j;
        sx += across[k]; sd += depth[k]; sxx += across[k] * across[k]; sxd += across[k] * depth[k];
        beam += width[k];
        mx += point[k * 3] / lanes;
        my += point[k * 3 + 1] / lanes;
        mz += point[k * 3 + 2] / lanes;
        if (depth[k] > 0 && sea[k] > 0) wet += 1;
      }
      const slope = (lanes * sxd - sx * sd) / (lanes * sxx - sx * sx || 1);
      const middle = (sd - slope * sx) / lanes;
      const s = list[i + 1];
      s.z = along[i * lanes];
      s.x = mx;
      s.wz = mz;
      s.over = my + sd / lanes;
      s.leftDepth = middle + slope * beam / 2;
      s.rightDepth = middle - slope * beam / 2;
      // Half the beam's reach over the level water, for the edges below.
      s.leftAcross = beam / 2;
    }
    if (wet === 0) return false;
    // The tail's end: half a station behind the last one.
    const end = list[0];
    const [, first, second] = list;
    end.z = first.z - stationLength / 2;
    end.x = first.x - (second.x - first.x) / 2;
    end.wz = first.wz - (second.wz - first.wz) / 2;
    end.over = first.over - (second.over - first.over) / 2;
    end.leftDepth = first.leftDepth - (second.leftDepth - first.leftDepth) / 2;
    end.rightDepth = first.rightDepth - (second.rightDepth - first.rightDepth) / 2;
    end.leftAcross = Math.max(0.02, first.leftAcross - (second.leftAcross - first.leftAcross) / 2);
    tailX = end.x;
    tailZ = end.wz;
    // Each point's place across the path as it passes the tail's line: on the turn's circle, or straight on.
    const passes = (x: number, z: number): number => {
      const a = (x - tailX) * dirX + (z - tailZ) * dirZ;
      const c = (x - tailX) * dirZ - (z - tailZ) * dirX;
      const r = a * a + c * c;
      return (2 * c - r * q) / (1 + Math.sqrt(Math.max(0, 1 - (2 * c * q - r * q * q))));
    };
    let entry = 0;
    for (let i = 0; i <= stations; i += 1) {
      const s = list[i];
      const half = s.leftAcross;
      s.leftAcross = passes(s.x + axisX[0] * half, s.wz + axisX[2] * half);
      s.rightAcross = passes(s.x - axisX[0] * half, s.wz - axisX[2] * half);
      s.middleAcross = passes(s.x, s.wz);
      const a = (s.x - tailX) * dirX + (s.wz - tailZ) * dirZ;
      const c = (s.x - tailX) * dirZ - (s.wz - tailZ) * dirX;
      const lx = -a * q;
      const ly = 1 - c * q;
      const n = Math.hypot(lx, ly) || 1;
      s.leftX = (lx * dirX + ly * dirZ) / n;
      s.leftZ = (lx * dirZ - ly * dirX) / n;
      if (Math.max(s.leftDepth, s.rightDepth) > RIM) entry = i;
    }
    // How far forward the water reaches: past the last wetted section, toward the dry one ahead of it.
    let reach = entry;
    if (entry < stations) {
      const here = Math.max(list[entry].leftDepth, list[entry].rightDepth);
      const next = Math.max(list[entry + 1].leftDepth, list[entry + 1].rightDepth);
      reach = entry + (here - RIM) / Math.max(1e-6, here - next);
    }
    // Air stands over the deck and behind the tail only above the two speeds of `deckHollow.ts`; bottom down; deep enough water.
    const tailLow = Math.max(end.leftDepth, end.rightDepth);
    const tailHigh = Math.min(end.leftDepth, end.rightDepth);
    let deepest = 0;
    for (let i = 0; i <= entry; i += 1) deepest = Math.max(deepest, list[i].leftDepth, list[i].rightDepth);
    if (!(deepest > RIM)) return false;
    const over = (froude: number, d: number) => (d > 0 ? smoothstep(0.92, 1.08, speed / (froude * Math.sqrt(GRAVITY * d))) : 1);
    const vented = Math.max(over(TRANSOM.froude, tailLow), smoothstep(0.01, -0.01, tailHigh));
    // The nose-up angle, from the water's own surface, and the rails'.
    const rise = axisZ[0] * water.normalX + axisZ[1] * water.normalY + axisZ[2] * water.normalZ;
    const roll = axisX[0] * water.normalX + axisX[1] * water.normalY + axisX[2] * water.normalZ;
    const shown = this.loose > 0 ? 0 : over(HOLLOW.planing, deepest) * vented * smoothstep(0, 0.342, axisY[1])
      * smoothstep(GROOVE.tipped.to, GROOVE.tipped.from, Math.max(Math.abs(rise), Math.abs(roll)))
      * smoothstep(GROOVE.shallow, 2 * GROOVE.shallow, water.depth) * Math.min(1, (GROOVE.ofWater * Math.max(0, water.depth)) / deepest);
    const bend = Math.min(1, Math.abs(q) / GROOVE.tight);
    const sink = GROOVE.push * speed * Math.min(0.5, Math.max(0, rise));
    const was = this.liveCount > 0;
    this.liveCount = GROOVE.live;
    const beside = this.bank ? this.pushed(hull, water, dirX, dirZ, level) : undefined;
    for (let n = 0; n < GROOVE.live; n += 1) {
      const at = reach * (1 - n / (GROOVE.live - 1));
      this.sweep(at, reach, bend);
      const { cut } = this;
      const slice = this.live[n];
      const b = was ? blend : 1;
      const ease = (from: number, to: number) => from + (to - from) * b;
      const deep = Math.max(cut.left, cut.right);
      slice.left = ease(slice.left, cut.left * shown);
      slice.right = ease(slice.right, cut.right * shown);
      slice.width = ease(slice.width, cut.width);
      slice.sink = ease(slice.sink, sink * shown);
      // The water pushed aside that isn't thrown stands at the edges: most of it beyond the turn, on the shallow side.
      const spread = Math.max(GROOVE.edge.least, GROOVE.edge.spread * cut.width);
      const left = Math.max(0, cut.area - water.thrown / (WATER_DENSITY * speed)) / spread;
      const turn = deep > 0 ? Math.min(1, Math.abs(cut.left - cut.right) / deep / 0.5) : 0;
      const outer = 0.5 + (GROOVE.edge.outside - 0.5) * turn;
      const most = Math.min(GROOVE.edge.most, deep / 2);
      const beyond = Math.min(most, outer * left) * shown;
      const within = Math.min(most, (1 - outer) * left) * shown;
      const { toBank } = this;
      slice.edgeLeft = ease(slice.edgeLeft, (cut.left > cut.right ? within : beyond) * (1 - Math.max(0, toBank)));
      slice.edgeRight = ease(slice.edgeRight, (cut.left > cut.right ? beyond : within) * (1 + Math.min(0, toBank)));
      if (beside !== undefined) this.pile(slice, at, beside, was ? ease : () => 0, q);
      slice.turn = ease(slice.turn, bend);
      slice.age = 0;
      slice.linked = true;
      // On the hull's own section, moved across the path to the cut's middle.
      const i = Math.min(stations - 1, Math.floor(at));
      const u = at - i;
      const from = list[i];
      const to = list[i + 1];
      const lx = from.leftX + (to.leftX - from.leftX) * u;
      const lz = from.leftZ + (to.leftZ - from.leftZ) * u;
      const size = Math.hypot(lx, lz) || 1;
      const offset = cut.middle - (from.middleAcross + (to.middleAcross - from.middleAcross) * u);
      this.middles[n] = was ? this.middles[n] + (offset - this.middles[n]) * blend : offset;
      this.levels[n] = from.over + (to.over - from.over) * u;
      slice.x = from.x + (to.x - from.x) * u + (lx / size) * this.middles[n];
      slice.z = from.wz + (to.wz - from.wz) * u + (lz / size) * this.middles[n];
      slice.dirX = -lz / size;
      slice.dirZ = lx / size;
    }
    return true;
  }

  /**
   * `?grooveBank=on`: into `aside` what each wet station pushes out of its way, kg/s (its area times its speed into the water, square to the bottom); and
   * the section of what is left of all of it for the bank, m²: over 0 to the left of the path, under 0 to the right, where the bottom pushes it.
   */
  private pushed(hull: HullSprayState, water: GrooveWater, dirX: number, dirZ: number, speed: number): number {
    const { stations, lanes, stationLength, width, depth, sea, axisY } = hull, { aside } = this;
    let all = 0;
    for (let i = 0; i < stations; i += 1) {
      aside[i] = 0;
      for (let k = i * lanes; k < (i + 1) * lanes; k += 1) {
        if (!(depth[k] > 0) || !(sea[k] > 0)) continue;
        const o = k * 3, into = (hull.water[o] - hull.hull[o]) * axisY[0] + (hull.water[o + 1] - hull.hull[o + 1]) * axisY[1] + (hull.water[o + 2] - hull.hull[o + 2]) * axisY[2];
        if (into > 0) aside[i] += WATER_DENSITY * width[k] * stationLength * into;
      }
      all += aside[i];
    }
    this.toBank = 0;
    if (!(all > 0) || this.loose > 0) return 0;
    const { across: { from, to }, slowest, most } = GROOVE_BANK, left = axisY[2] * dirX - axisY[0] * dirZ;
    const section = Math.min(most, Math.max(0, all - (water.flies ?? water.thrown)) / (WATER_DENSITY * Math.max(slowest, speed)));
    this.toBank = Math.sign(left) * smoothstep(from, to, Math.abs(left)) * smoothstep(GROOVE.shallow, 2 * GROOVE.shallow, water.depth);
    return this.toBank * section;
  }

  /** The bank at the live slice at `at`: it rises as the edge passes (from nothing where the board comes down), as high as the share of its water that the stations ahead of there have pushed aside. */
  private pile(slice: GrooveSlice, at: number, section: number, ease: (from: number, to: number) => number, curve: number): void {
    let sum = 0, all = 0;
    for (let i = 0; i < this.aside.length; i += 1) { all += this.aside[i]; sum += this.aside[i] * Math.min(1, Math.max(0, i + 1.5 - at)); }
    section *= all > 0 ? (sum / all) ** 2 : 0;
    const side = Math.sign(section);
    // Beyond a bend a metre of the path is more than a metre of the bank.
    const beyond = 1 - side * curve * (slice.width / 2 + 1.5 * grooveBankLength(section, slice.width, 0));
    slice.bank = ease(slice.bank ?? 0, section / Math.min(3, Math.max(0.7, beyond)));
  }

  /** The lowest line left by the sections from `at` (a place in the list) forward to `reach`, into `cut`: as wide and as lopsided as it takes to hold its water. */
  private sweep(at: number, reach: number, bend: number): void {
    const { sections, bins, cut } = this;
    let low = Infinity;
    let high = -Infinity;
    const each = (use: (rightAcross: number, leftAcross: number, right: number, left: number) => void): void => {
      const from = Math.ceil(at - 1e-9);
      for (let i = from - 1; i <= Math.ceil(reach); i += 1) {
        const p = Math.min(reach, Math.max(at, i));
        const a = Math.min(sections.length - 2, Math.max(0, Math.floor(p)));
        const u = p - a;
        const f = sections[a];
        const g = sections[a + 1];
        use(f.rightAcross + (g.rightAcross - f.rightAcross) * u, f.leftAcross + (g.leftAcross - f.leftAcross) * u,
          f.rightDepth + (g.rightDepth - f.rightDepth) * u, f.leftDepth + (g.leftDepth - f.leftDepth) * u);
      }
    };
    each((ra, la, r, l) => {
      if (Math.max(r, l) <= RIM) return;
      // Where the bottom's line crosses the rim.
      const cross = (r - RIM) / (r - l || 1);
      low = Math.min(low, r > RIM ? ra : ra + (la - ra) * cross);
      high = Math.max(high, l > RIM ? la : ra + (la - ra) * cross);
    });
    const wide = high - low;
    if (!(wide > 1e-4)) {
      const i = Math.min(sections.length - 2, Math.floor(at));
      const f = sections[i];
      const g = sections[i + 1];
      cut.middle = f.middleAcross + (g.middleAcross - f.middleAcross) * (at - i);
      cut.width = 0.05;
      cut.left = 0;
      cut.right = 0;
      cut.area = 0;
      return;
    }
    bins.fill(0);
    each((ra, la, r, l) => {
      const step = (la - ra) || 1e-6;
      for (let b = 0; b < BINS; b += 1) {
        const u = (low + (b + 0.5) * wide / BINS - ra) / step;
        if (u >= 0 && u <= 1) bins[b] = Math.max(bins[b], r + (l - r) * u);
      }
    });
    let sum = 0;
    let moment = 0;
    let deep = 0;
    for (let b = 0; b < BINS; b += 1) {
      sum += bins[b];
      moment += bins[b] * ((b + 0.5) / BINS - 0.5);
      deep = Math.max(deep, bins[b]);
    }
    const area = (sum / BINS) * wide;
    // A straight-sided shape with the same depth, the same water and the same lean to one side.
    const lean = sum > 0 ? Math.min(1 / 6, Math.max(-1 / 6, moment / sum)) : 0;
    const even = (deep * (1 - 6 * Math.abs(lean))) / (1 + 6 * Math.abs(lean));
    const narrow = Math.min(wide, (2 * area) / Math.max(1e-6, deep + even));
    // In a turn the sections pass beside one another: the cut reaches as far as they did, its shallow side the shallower.
    cut.width = narrow + (wide - narrow) * 0.75 * bend;
    const other = Math.min(even, Math.max(0, (2 * area) / cut.width - deep));
    cut.left = lean >= 0 ? deep : other;
    cut.right = lean >= 0 ? other : deep;
    cut.middle = low + wide / 2 + lean * (wide - cut.width);
    cut.area = area;
  }

  /** The slices as plain numbers (`GROOVE_STRIDE` each) into `out`; how many. The banks' sections follow behind all of them, one each (`GROOVE_BANK_AT`). */
  pack(out: Float32Array<ArrayBufferLike>): number {
    const count = Math.min(this.count, Math.floor(out.length / GROOVE_STRIDE));
    if (this.bank) for (let i = 0; i < count; i += 1) out[GROOVE_BANK_AT + i] = this.slices[i].bank ?? 0;
    for (let i = 0; i < count; i += 1) {
      const s = this.slices[i];
      const o = i * GROOVE_STRIDE;
      out[o] = s.x; out[o + 1] = s.z; out[o + 2] = s.dirX; out[o + 3] = s.dirZ;
      out[o + 4] = s.left; out[o + 5] = s.right;
      // A groove that doesn't run on from here says so by its width's sign.
      out[o + 6] = s.linked ? s.width : -s.width;
      out[o + 7] = s.sink;
      // Along the hull there is no age: −1.
      out[o + 8] = s.edgeLeft; out[o + 9] = s.edgeRight; out[o + 10] = s.turn; out[o + 11] = i < this.liveCount ? -1 : s.age;
    }
    return count;
  }
}
