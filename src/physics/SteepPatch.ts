/**
 * The Canyon's steep face as a body feels it (`?canyonFace=steep`, step 3a; `docs/research/canyon-steep-2026-12-23/`): the
 * surface of `SteepMap`, the one that is drawn, and the water on it. It knows no sea of its own. What it needs of one is
 * `SteepUnder`: the simulated sea, or a recorded wave (`src/dev/steepWave.ts`).
 *
 * **The surface.** A place on it is a place of the sea's own water: at x, `u` m ahead of the wave's own crest. The map says
 * where that water stands. Its slope, its bend and its movement are all taken from that one blended surface, so they agree
 * with the picture wherever the shape is only partly there.
 *
 * Where two waves' strips lie over each other the one furthest in lies on top (`SteepStack`): what it finds under itself, where its own height is not the
 * lane's alone, is the surface of the one behind it (`below`), and a body that it does not hold itself is held by that one (`SteepTouch.rear`).
 *
 * **The contact.** On a wall "how deep" is measured square to the nearest surface, not straight up. Where the shape fades
 * (`share`), the contact goes over into the sea's own: the surface straight above or below the point.
 *
 * **The water.** Seen by somebody who travels with the wave, the water comes at the foot, runs up the wall and slows with the
 * height it wins: q² = q0² − 2 g h, and what runs along the crest stays as it is. In the world that is the wave's own pace
 * toward the beach plus q up along the wall. Square to the surface the water always moves as the surface itself does, with
 * its travel and with the growing and fading of the wall.
 *
 * With none of the new shape at a place nothing is touched (`touch` returns false).
 */
import { LANE_HEIGHT_FROM, STEEP_AHEAD, STEEP_BACK, STEEP_HEAD, STEEP_LANES, STEEP_LANE_SPACING, STEEP_LANE_STRIDE, STEEP_SLOTS, STEEP_SLOT_FLOATS, STEEP_TOP_HEIGHTS, SHOULDER, SteepCurve, SteepMap, emptyLane, smooth, smoothSlope, type SteepLane } from '../wave/steepMap';
import { settleNumbers } from './settleNumbers';
import type { WaterSample } from './SurfWater';

const G = 9.81;

/** The sea's own surface at one of its own places: its height, m, its tilt, and how fast it rises, m/s. */
export interface SteepUnderPoint { height: number; slopeX: number; slopeZ: number; rate: number }

/** The sea the wall stands in, at its own places and at the step's own moment. */
export interface SteepUnder {
  surface(x: number, z: number, out: SteepUnderPoint): void;
  /** The mean flow under the surface, m/s. */
  flow(x: number, z: number, out: { x: number; z: number }): void;
  /** How high the floor stands there, m, counted as the surface is. */
  bed(x: number, z: number): number;
}

/** The contact's rules. */
/** Over how long the travel of the wall's half height is read (`SteepPatch.halfPace`), s. */
export const STEEP_HALF_PACE = 0.2;

export const STEEP_CONTACT = {
  /** From this share of the shape on, the contact is the wall's own; under it, it goes over into the sea's. */
  share: 0.3,
  /** Metres of water behind the crest and ahead of the foot over which it does so too. */
  behind: 2,
  ahead: 3,
  /** Farther from the surface than this it goes back to straight above or below, over `far` more, m: nobody is touched there, and a hollow has no nearest place. */
  near: 0.9,
  far: 0.6,
  /**
   * Under the crest the nearest surface changes sides, from the wall to the top. There both are about as far as the one straight above, so the
   * contact goes over to that one as the nearest is hardly nearer: wholly the nearest at `square` of the way straight up, wholly straight up at `up` of it.
   * (On an even slope the two give the same contact.)
   */
  square: 0.6,
  up: 0.92,
  /** The water up the wall never comes to rest: at least this share of the wave's pace. */
  least: 0.1,
  /**
   * The same with `halfPace`, of the half height's pace. In a wave that breaks the water mostly has too little speed to reach the top of its wall (in five
   * real breakers in four of five pictures): there it goes nearly with the wall. The water adviser's number, 2026-12-23.
   */
  leastHalf: 0.17,
} as const;

/** What a point finds of the wall. */
export interface SteepTouch {
  /** Where the water there stands in the sea's own field, m. */
  sourceX: number;
  sourceZ: number;
  /** How far the contact is the wall's own, 0 to 1. */
  share: number;
  /** How far the map moves the water here, 0 (not at all: the strip's edges) to 1. */
  moved: number;
  /** The surface's height that a body measures its depth from, m (`WaterSample.surfaceY`), and the sea's own height at the source. */
  surfaceY: number;
  sourceY: number;
  /** The nearest surface: its place, m, and how deep the point lies under it, m, square to it. */
  y: number;
  z: number;
  deep: number;
  normalX: number;
  normalY: number;
  normalZ: number;
  /** The surface's own movement at one and the same water, m/s, and its size square to the surface. */
  moveY: number;
  moveZ: number;
  square: number;
  /** The wall's own water, m/s, its acceleration, m/s², and how many times its weight a thing floats there, square to the wall. */
  flowX: number;
  flowY: number;
  flowZ: number;
  accelX: number;
  accelY: number;
  accelZ: number;
  buoyancy: number;
  /**
   * Its speed up the wall as the wave sees it, m/s; how fast the wall itself travels there, m/s, and the pace its water is reckoned from
   * (`SteepPatch.halfPace`); and the wall's bend, 1/m (+ where it is hollow).
   */
  up: number;
  pace: number;
  runs: number;
  /** The least speed up the wall that the water has there, m/s. */
  least: number;
  bend: number;
  /** The square of that speed as its height leaves it, m²/s²: under nothing where the water would not get so high (`up` is held over nothing). */
  energy: number;
  /** Straight up the wall, along the section; and how far the water there stands apart in the sea's own field, m for each metre up the wall. */
  upX: number;
  upY: number;
  upZ: number;
  apart: number;
  /** The bend of the hand's width above the place, and of that below: they differ at the foot, where the wall goes over into the flat. */
  bendUp: number;
  bendDown: number;
  /** How fast the wall turns there toward `up`, rad/s, as it goes with the wave. */
  turns01: number;
  /** The way along the crest, in the surface; how fast "square to it" turns toward it on that way, 1/m, and on the way up (the same as toward `up` on the way along). */
  alongX: number;
  alongY: number;
  alongZ: number;
  round: number;
  twist: number;
  /** How the wall's own movement square to itself changes on the way along the crest, 1/s: it grows faster in one place than in the next. */
  squares: number;
  /** How the water changes on the way along the crest, 1/s: the crest does not run in at one pace everywhere, nor does the sea in front of it stand still. */
  flowXs: number;
  flowYs: number;
  flowZs: number;
  /**
   * How the bend changes on the way along the crest, 1/m for each metre. And what changes in time at one place of the wall, as it goes with the wave: its bend, 1/m a second; `energy`, m²/s³ (the wall grows, and the sea at its foot is another);
   * how fast the water slides along the crest, m/s²; and how fast the wall moves square to itself, m/s². Small in a step, but always the same way: a board feels their sum.
   */
  bendsOn: number;
  bends: number;
  energies: number;
  slides: number;
  speeds: number;
  /** By how much "along the crest" turns toward up the wall, rad for each metre up the wall, for each on along the crest, and a second. */
  veers: number;
  veersOn: number;
  veersIn: number;
  /** The water's speed along the crest, m/s, and by how much it is more where that way turns toward up the wall, and where it turns out of the water, m/s for each rad. */
  slide: number;
  slideUp: number;
  slideOut: number;
  /** How much of the place found is the one straight above the point, not the nearest, 0..1; and how far up the wall it lies from the point, m. */
  above: number;
  aside: number;
  /** The sea's own tilt at the source, and how fast it rises there, m/s. */
  sourceSlopeX: number;
  sourceSlopeZ: number;
  sourceRate: number;
  /** Whether the nearest surface is just going over from the wall to the water straight above, and does so within centimetres, as close under the crest. */
  turns: boolean;
  /**
   * How far up the wall the place found goes, m for each metre of the point's way as the wave sees it, and for each second: whichever it is, the nearest one, the one straight above
   * or one that goes over from the one to the other (`SteepPatch.goes`). How far it goes along the crest follows from that: it stays at the point's own place along the shore.
   */
  climbX: number;
  climbY: number;
  climbZ: number;
  climbT: number;
  /**
   * Where that goes over: how far up the wall the whole of it leads, m, and how much of it has been done (`overs`). It hangs on how far off the nearest is, m, beside how far the one straight
   * above or below is (`high`); and how both change, that one on a curve: `arch` is how the surface bends there across the shore, 1/m.
   */
  mixes: number;
  overs: number;
  away: number;
  awayX: number;
  awayY: number;
  awayZ: number;
  awayT: number;
  high: number;
  highX: number;
  highY: number;
  highZ: number;
  highT: number;
  arch: number;
  /** How far toward the beach and out to sea the point may go, m, before the one straight above is another part of the wall, where the place hangs on that. */
  inTo: number;
  outTo: number;
  /**
   * Whether `share` or `moved` change around it: `share` is `whole` but for what the depth takes from it (`away`). How those change, for each metre of that way and each second.
   */
  fades: boolean;
  whole: number;
  shareX: number;
  shareY: number;
  shareZ: number;
  shareT: number;
  movedX: number;
  movedY: number;
  movedZ: number;
  movedT: number;
  /** By how much the surface straight above the point is higher than the plane that touches it at the place found, m, and how that changes; nothing where that place is the one straight above. */
  over: number;
  overX: number;
  overY: number;
  overZ: number;
  overT: number;
  /**
   * How far this can be carried on. Up the wall and down it, m, as far as the wall bends as it does here: to the round shoulder, to the crest from behind it, to the foot. And how far
   * the point itself may go, as the wave sees it, m² (its square).
   */
  upTo: number;
  downTo: number;
  sideTo: number;
  within: number;
  /** How far along the crest the place found lies from the point, m; and by how much more than `pace` the water there goes in, m/s. */
  asideOn: number;
  drifts: number;
  /** Whether the place is within a hand's width of the round shoulder at the top, where the wall turns by three degrees a centimetre. */
  shoulder: boolean;
  /** Whether a wave further out moves the water here too. Then the source is a place on that one's surface, and `rear` is what the body finds of it there. */
  stacked: boolean;
  rear?: SteepTouch;
  /** How far in the water stands in the sea's own field for each metre along the crest. */
  besides: number;
  /** How much of that one's tilt this surface has along the shore, and across it; and how far in the shape moves the same water on the way along the shore, m for each metre. */
  lentX: number;
  lentZ: number;
  shears: number;
}

/** How `place` found the water of a point: the height straight above it, m, and how far over the point that is; how much of the place is the nearest one's; how far off the nearest is, m, and how far `u` is from there to the water straight above; and as `SteepTouch`. */
interface Found { straight: number; high: number; share: number; away: number; way: number; above: number; over: number; by: number; up: number }

export const emptyTouch = (): SteepTouch => ({
  sourceX: 0, sourceZ: 0, share: 0, moved: 0, surfaceY: 0, sourceY: 0, y: 0, z: 0, deep: 0, normalX: 0, normalY: 1, normalZ: 0, moveY: 0, moveZ: 0, square: 0,
  flowX: 0, flowY: 0, flowZ: 0, accelX: 0, accelY: 0, accelZ: 0, buoyancy: 1, up: 0, pace: 0, runs: 0, least: 0, bend: 0, energy: 0,
  upX: 0, upY: 0, upZ: -1, apart: 1, bendUp: 0, bendDown: 0, turns01: 0, alongX: 1, alongY: 0, alongZ: 0, round: 0, twist: 0, squares: 0, flowXs: 0, flowYs: 0, flowZs: 0, bendsOn: 0, bends: 0, energies: 0, slides: 0, speeds: 0, veers: 0, veersOn: 0, veersIn: 0, slide: 0, slideUp: 0, slideOut: 0, above: 0, aside: 0, sourceSlopeX: 0, sourceSlopeZ: 0, sourceRate: 0, turns: false, climbX: 0, climbY: 0, climbZ: 0, climbT: 0, mixes: 0, overs: 0, away: 0, awayX: 0, awayY: 0, awayZ: 0, awayT: 0, high: 0, highX: 0, highY: 0, highZ: 0, highT: 0, arch: 0, inTo: 0, outTo: 0, fades: false, whole: 0, shareX: 0, shareY: 0, shareZ: 0, shareT: 0, movedX: 0, movedY: 0, movedZ: 0, movedT: 0, over: 0, overX: 0, overY: 0, overZ: 0, overT: 0, upTo: 0, downTo: 0, sideTo: 0, within: 0, asideOn: 0, drifts: 0, shoulder: false, stacked: false, besides: 0, lentX: 0, lentZ: 0, shears: 0,
});

/**
 * How much of a place is asked for: all of it, for whoever goes on from there (`carryTouch`); what a sample takes of it (`apply`), which leaves out how the wall
 * and its water change on the way along; or its height alone. Each holds all that the next one does, with the same digits.
 */
const ALL = 0, HERE = 1, HEIGHT = 2;
type Asked = typeof ALL | typeof HERE | typeof HEIGHT;

/** What `whole` tells beside the place: how it changes along the shore and with time, along the shore alone, or with time alone. */
const BOTH = 0, ALONG = 1, RISES = 2;
type Changes = typeof BOTH | typeof ALONG | typeof RISES;

/** Half a hand's width, m: the bend is taken this far up the wall and down. */
const HAND = 0.05;
/** Further than this from the place it was worked out for nothing is carried on, m; and so high over the water nothing of it is felt, m. */
const FAR = 0.35, DRY = 0.15;
/** The same where the place hangs on more than one even wall: on two waves, on a share or a height that is only partly the wall's, or on one that goes over to the water straight above. */
const NEAR = 0.12;
/** And no further than the wall turns by this on the way, rad: from there on it is another one than its bend tells. */
const TURN = 0.25;
/** From this share of its shape on a wave has begun: under it, it lifts the water by a thousandth of its height at the most, and how that grows can't be told from there (`SteepPatch.lends`). */
const BEGUN = 0.005;
/** By how much the contact may turn within a hand's width as it goes over to the water straight above, and still be carried on (`goes`), rad. */
const OVER = 0.0175;

/**
 * Whether what a point found can be carried on to the places near it (`carryTouch`): not at the wall's round shoulder, nor where the nearest surface goes over from the wall
 * to the top, but for a point more than `high` m over the water. Of a wave behind only where the body feels it: nothing where the contact is wholly the front one's own.
 */
export function carries(touch: SteepTouch, high: number): boolean {
  if ((touch.turns || touch.shoulder) && touch.deep > -high) return false;
  return !touch.stacked || (touch.share >= 1 && !(touch.lentX > 0)) || carries(touch.rear!, high);
}

/**
 * How far the contact has gone over to the water straight above, `high` m off, where the nearest is `away` m off (`STEEP_CONTACT.up`), 0 to 1. Both are carried, and both are nothing where
 * the point goes through the surface: within `blur` m of that they say little of the one beside the other, and that stays as it was at the first place.
 */
function goneOver(from: SteepTouch, away: number, high: number, blur: number): number {
  const beside = (Math.abs(away * high) + (blur * blur * from.away) / Math.max(1e-9, Math.abs(from.high))) / Math.max(1e-18, high * high + blur * blur);
  return smooth((beside - STEEP_CONTACT.square) / (STEEP_CONTACT.up - STEEP_CONTACT.square));
}

/**
 * What `touch` found, carried to a place (dx, dy, dz) m and `dt` s on from there: by the wall's tilt, its bend and its movement. Good within a hand's width
 * of it, but not where the contact `turns`. The nearest place itself (`y`, `z`) goes on with the wall and with the way along it. A wave behind goes on by its
 * own: what the body finds of it at the water that this place's comes from, as deep under it as here.
 *
 * False where the place is further off than that can be told for (`SteepPatch.room`), as the wave sees it at the moment asked for: then `out` says nothing, and the place is to be worked
 * out for itself. `carries` knows only the first place, and between that and this one the wave has run on.
 */
export function carryTouch(from: SteepTouch, dx: number, dy: number, dz: number, dt: number, out: SteepTouch): boolean {
  const { normalX: nx, normalY: ny, normalZ: nz, upX, upY, upZ, alongX: ex, alongY: ey, alongZ: ez, bend, pace, round, twist } = from, inZ = dz - pace * dt;
  // How far the wall itself comes out, square to it, and how far the point does beside that.
  const still = (from.square - pace * nz + 0.5 * from.speeds * dt) * dt, out0 = nx * dx + ny * dy + nz * inZ - still;
  // How far up the wall the place found goes, as the wave sees it (`SteepPatch.goes`), and how far along the crest: it stays at the point's own place along the shore.
  let up = from.climbX * dx + from.climbY * dy + from.climbZ * inZ + from.climbT * dt;
  let away = 0;
  if (from.mixes !== 0 || from.fades) away = from.away + from.awayX * dx + from.awayY * dy + from.awayZ * inZ + from.awayT * dt;
  const across = inZ - (ez / ex) * dx, went = dx * dx + dy * dy + inZ * inZ;
  if (from.mixes !== 0) {
    const { arch } = from, high = from.high + from.highX * dx + from.highY * dy + from.highZ * inZ + from.highT * dt + 0.5 * arch * across * across;
    up += from.mixes * (goneOver(from, away, high, 0.5 * (1 + Math.abs(arch)) * went) - from.overs);
  }
  const beside = (dx - up * upX - still * nx) / ex;
  if (!(up <= from.upTo && -up <= from.downTo && Math.abs(beside) <= from.sideTo && across <= from.inTo && -across <= from.outTo && went <= from.within)) return false;
  // By how much the surface has turned on that way, and along the crest, and since.
  const aside = from.turns01 * dt - twist * beside, way = up > 0 ? from.bendUp : from.bendDown, turn = aside - way * up, over = -round * beside - twist * up - from.squares * dt, much = turn * turn + over * over, even = 1 / Math.sqrt(1 + much);
  // The place found does not lie square over the point but where the contact goes over to the one straight above, nor on a wall that slants: there its turning tells too.
  const deeper = -out0 + (0.5 * way * up - aside) * up + (0.5 * round * beside + from.squares * dt) * beside + turn * (from.aside + up - dx * upX - dy * upY - inZ * upZ) + over * (from.asideOn + beside - dx * ex - dy * ey - inZ * ez) - 0.5 * much * from.deep;
  const deep = out.deep = from.deep + deeper;
  out.normalX = (nx + turn * upX + over * ex) * even;
  const upright = out.normalY = (ny + turn * upY + over * ey) * even;
  out.normalZ = (nz + turn * upZ + over * ez) * even;
  let { share, moved } = from;
  if (from.fades) {
    share = Math.min(1, Math.max(0, from.whole + from.shareX * dx + from.shareY * dy + from.shareZ * inZ + from.shareT * dt));
    share *= 1 - smooth((away - STEEP_CONTACT.near) / STEEP_CONTACT.far);
    moved = Math.min(1, Math.max(0, moved + from.movedX * dx + from.movedY * dy + from.movedZ * inZ + from.movedT * dt));
  }
  out.share = share; out.moved = moved;
  // How far the surface is over the point, straight up and square to it: each by its share, as `fill` has it.
  const high = (deep / upright + from.over + from.overX * dx + from.overY * dy + from.overZ * inZ + from.overT * dt) * (1 - share) + share * deep * upright;
  // By the round shoulder it was carried on only as a point well over the water (`SteepPatch.room`): what comes out near the water after all, or in it, says that the wall turns too fast there.
  if ((from.shoulder || from.turns) && Math.max(deep, high) > -DRY) return false;
  out.surfaceY = from.surfaceY + dy + high - ((from.deep / ny + from.over) * (1 - from.share) + from.share * from.deep * ny);
  out.y = from.y + up * upY + beside * ey + still * ny;
  out.z = from.z + up * upZ + beside * ez + still * nz + pace * dt;
  // As the wave sees it the water turns with the surface, and slows by what it climbs: its energy goes on, for near the top it has little speed left to lose.
  // (The crest's way turns too, and the water runs along it by how it then lies to what comes in.)
  const { slide } = from, veer = from.veers * up + from.veersOn * beside + from.veersIn * dt, slides = veer * from.slideUp - over * from.slideOut;
  const energy = from.energy + from.energies * dt - 2 * (G * (upY * up + 0.5 * bend * up * up * ny) + slide * slides), q = Math.sqrt(Math.max(from.least ** 2, energy));
  const tx = (upX - turn * nx) * even, ty = (upY - turn * ny) * even, tz = (upZ - turn * nz) * even;
  // Square to it the water moves as the surface does there.
  const square = from.square + from.speeds * dt + pace * (out.normalZ - nz) - from.turns01 * up + from.squares * beside, was = from.square - from.runs * nz, is = square - from.runs * out.normalZ, slid = from.slides * dt + slides - q * veer, lifts = slide * veer, leaves = slide * over;
  out.flowX = from.flowX + q * tx - from.up * upX + is * out.normalX - was * nx + from.flowXs * beside + slid * ex + lifts * upX - leaves * nx;
  out.flowY = from.flowY + q * ty - from.up * upY + is * upright - was * ny + from.flowYs * beside + slid * ey + lifts * upY - leaves * ny;
  out.flowZ = from.flowZ + q * tz - from.up * upZ + is * out.normalZ - was * nz + from.flowZs * beside + slid * ez + lifts * upZ - leaves * nz;
  out.stacked = from.stacked;
  out.square = square;
  // Its acceleration as `fill` has it: gravity's part along the wall, and the bend's square to it.
  const there = bend + from.bends * dt + from.bendsOn * beside + Math.max(-0.5, Math.min(0.5, up / (2 * HAND))) * (from.bendUp - from.bendDown), curl = q * q * there;
  out.accelX = -G * ty * tx + curl * out.normalX;
  out.accelY = -G * ty * ty + curl * upright;
  out.accelZ = -G * ty * tz + curl * out.normalZ;
  out.buoyancy = Math.max(0, upright + curl / G);
  out.bend = there;
  const apart = up * from.apart + beside * from.besides + (pace + from.drifts) * dt;
  out.sourceX = from.sourceX + dx;
  out.sourceZ = from.sourceZ + apart;
  out.sourceY = from.sourceY + from.sourceSlopeX * dx + from.sourceSlopeZ * apart + from.sourceRate * dt;
  return !from.stacked || carryRear(from, out, dx, dy, dt, apart);
}

/**
 * The wave behind, carried on with the one in front: by the way of the water that the body stands on there, `apart` m further in, and as deep under it as here. A steep face rises
 * two metres in one, so that way must be right to the millimetre.
 */
function carryRear(from: SteepTouch, out: SteepTouch, dx: number, dy: number, dt: number, apart: number): boolean {
  const { normalY: ny, upX, alongX: ex, lentX, lentZ } = from, { share } = out, rear = from.rear!, on = (out.rear ??= emptyTouch());
  const rises = from.sourceSlopeX * dx + from.sourceSlopeZ * apart + from.sourceRate * dt;
  const tiltX = -rear.normalX / rear.normalY, tiltZ = -rear.normalZ / rear.normalY, rate = rear.square / rear.normalY;
  if (lentX > 0) {
    // This surface's height is partly that one's, and was carried by that one's tilt where it holds the body: here is what it rises by at the water itself.
    const more = lentX * (rises - tiltX * dx - tiltZ * apart - rate * dt);
    out.deep += more * ny;
    out.surfaceY += more * (1 - share + share * ny * ny);
  }
  if (!carryTouch(rear, dx, dy + rises - (out.surfaceY - from.surfaceY), apart, dt, on)) return false;
  if (lentX > 0) {
    // And as that one has turned on the way, and rises faster, so does this one. (`runs`: how fast the water itself goes in under a place that stands still.)
    const turned = -on.normalZ / on.normalY - tiltZ, slopeZ = lentZ * turned, slopeX = lentX * (-on.normalX / on.normalY - tiltX) - slopeZ * from.shears;
    const runs = from.pace * (1 + (ex * from.apart - upX * from.besides) / ny), faster = lentX * (on.square / on.normalY - rate + turned * runs);
    const x = out.normalX - slopeX * out.normalY, z = out.normalZ - slopeZ * out.normalY, size = 1 / Math.sqrt(x * x + out.normalY * out.normalY + z * z);
    out.square = (out.square + faster * out.normalY) * size;
    out.surfaceY += share * out.deep * out.normalY * (size - 1);
    out.normalX = x * size;
    out.normalY *= size;
    out.normalZ = z * size;
  }
  return true;
}

/** A place on the drawn surface with its slopes: along shore (the same water's; and along the crest, `level`, with `levelU` in the sea's own field), up and down the section, and with time. */
interface Place { u: number; y: number; z: number; yu: number; zu: number; yx: number; zx: number; levelY: number; levelZ: number; levelU: number; yt: number; zt: number; levelYt: number; levelZt: number }
const emptyPlace = (): Place => ({ u: 0, y: 0, z: 0, yu: 0, zu: 1, yx: 0, zx: 0, levelY: 0, levelZ: 0, levelU: 0, yt: 0, zt: 0, levelYt: 0, levelZt: 0 });

/** Places of the section that a search starts from, as shares of the way: behind the crest, up the face, and ahead of the foot. */
const START_BACK = [-STEEP_BACK, -6, -3, -1.2, -0.4];
const START_FACE = [0, 0.02, 0.05, 0.1, 0.17, 0.25, 0.34, 0.44, 0.55, 0.67, 0.8, 0.92];
const START_AHEAD = [0, 1, 2.5, 5, 8, STEEP_AHEAD];
const STARTS = START_BACK.length + START_FACE.length + START_AHEAD.length;
/** The starting places are taken straight between two sections half a metre apart: the one at hand may stand this much beside them, m. */
const SPARE = 0.1;
/** A section at one place along the shore. Where its height is partly the sea's own (`w` under 1) that is asked only when a search comes there: `waits`. */
class Starts {
  readonly u = new Float64Array(STARTS);
  readonly y = new Float64Array(STARTS);
  /** From the own crest. */
  readonly z = new Float64Array(STARTS);
  readonly yu = new Float64Array(STARTS);
  readonly zu = new Float64Array(STARTS);
  readonly w = new Float64Array(STARTS);
  readonly wu = new Float64Array(STARTS);
  readonly waits = new Uint8Array(STARTS);
  /** Whether every place stands ahead of the one before it, as the map has it. */
  inOrder = false;
  x = 0;
  zc = 0;
}

/** How wide a strip of the top is kept, m along the shore; and when in the step its sections are taken: in the middle, s. */
const TOP = 0.2, TOP_AT = -1 / 120;
/** The kept places of a section: metres behind the crest, how many on the round shoulder, and about how many metres further down the wall. */
const TOP_BACK = [2, 1.4, 1, 0.7, 0.45, 0.25, 0.12], TOP_ROUND = 6, TOP_FACE = [0.1, 0.2, 0.3, 0.42, 0.56, 0.75, 1, 1.3, 1.6];
const TOP_CREST = TOP_BACK.length, TOP_END = TOP_CREST + TOP_ROUND, TOP_KEPT = TOP_END + 1 + TOP_FACE.length;
/** Between which of them a point is asked of the strip before any cell (`touchTop`, `only`). */
const TOP_FROM = TOP_CREST - 3, TOP_TO = TOP_END + 1;
/** A kept place of a section: its water, where it stands, how the section runs up to it and on from it (at the crest that is not the same pace); how that water's place changes along the shore and with time; the sea at its source. */
const enum Side { u, y, z, yu, zu, onY, onZ, ux, yx, zx, ut, yt, zt, ytt, ztt, sea, seaU, seaT, floats }
/** A kept place in the middle of a strip: the same, how all that changes along the shore, and by how much more than the shore's own share of the way (`less`). */
const enum Mid { u, y, z, yu, zu, onY, onZ, ux, yx, zx, yxx, zxx, yxxx, zxxx, ut, yt, zt, ytt, ztt, yxt, zxt, less, lessX, sea, seaU, seaX, seaT, floats }
/** What of it does not run straight from one kept place to the next: how the place changes along the shore, by how much more than the share of the way, and with time. */
const BOWED = [Mid.yx, Mid.zx, Mid.less, Mid.yt, Mid.zt];
/** The way from a kept place to the next, in the middle of the strip: how the section runs at both ends beside the straight line, for the whole way; and by how much each of `BOWED` bows in, over the share of the way times the rest of it. */
const enum Way { fromY, toY, fromZ, toZ, bows, floats = bows + 5 }
/** A kept place at the moment asked for: its water and how that goes along the shore; and y and z there, by the powers of the metres along it. */
const enum Now { u, ux, y, y1, y2, y3, z, z1, z2, z3, floats }
/** What a lane tells of the whole section: its crest, length, share and foot, and the pace the water is reckoned from. */
const enum Own { zc, L, g, low, runs, floats }

/** The top of the wall on one section across the shore, in the middle of the step: worked out place by place, as they are asked for. */
class TopSide {
  step = -1;
  slot = 0;
  x = 0;
  /** Whether the wave stands there, and no other one moves the water of its top; and on which side of a crease of its wall, through the whole step. */
  there = false;
  turning = 0;
  /** How far the water goes on for a metre down the wall at the shoulder's end. */
  stretch = 0;
  readonly has = new Uint8Array(TOP_KEPT);
  readonly kept = new Float64Array(TOP_KEPT * Side.floats);
  readonly own = new Float64Array(Own.floats);
  readonly ownT = new Float64Array(Own.floats);
  /** The water that comes at the foot at the moment `when`: it does not go on straight while the foot runs over the sea's cells, and near the crest, where it is slow, that would tell. */
  when = Number.NaN;
  readonly foot = { x: 0, z: 0 };
  /** The lane as it will stand at the step's end, and its curve. */
  readonly later = emptyLane();
  readonly bent = new SteepCurve();
}

/**
 * The top of the wall between two such sections. Where the contact can't be carried on from one place, at the round shoulder and where the nearest surface goes over from the wall
 * to the top, a point is worked out by the very rules of `SteepPatch.touch` on a smooth curve through the kept places, and neither a lane nor the sea is asked. One of them lies at
 * the crest and one at the shoulder's end, where the wall changes its bend at once.
 */
class TopStrip {
  step = -1;
  /** Whether there is one: not beside a wave's last lanes, nor over a crease of the wall. */
  there = false;
  /** Which one along the shore, and the middle of it. */
  n = 0;
  x = 0;
  a?: TopSide;
  b?: TopSide;
  readonly has = new Uint8Array(TOP_KEPT);
  readonly kept = new Float64Array(TOP_KEPT * Mid.floats);
  readonly hasWay = new Uint8Array(TOP_KEPT);
  readonly ways = new Float64Array(TOP_KEPT * Way.floats);
  /** The moment `now` and the water at the foot are told for, s from the middle of the step: a board asks all its places at one and the same. */
  when = Number.NaN;
  readonly hasNow = new Uint8Array(TOP_KEPT);
  readonly now = new Float64Array(TOP_KEPT * Now.floats);
  footX = 0;
  footZ = 0;
  /** How that changes for each metre along the shore. */
  footXx = 0;
  footZx = 0;
  readonly own = new Float64Array(Own.floats);
  readonly ownX = new Float64Array(Own.floats);
  readonly ownXX = new Float64Array(Own.floats);
  readonly ownT = new Float64Array(Own.floats);
}

/** By how much the way along the crest at another place of the wall, (1, y, z), is turned toward up the wall from that at `of`, rad. */
const veer = (y: number, z: number, of: SteepTouch): number => (of.upX + y * of.upY + z * of.upZ) / Math.sqrt(1 + y * y + z * z);

export class SteepPatch {
  /**
   * `?steepPace=half`: the wall's water comes at the pace of its half height. At the reef's edge the crest runs forward over its own face for about a
   * second, up to 9 m/s on a wave that comes in at 7; read as the wave's own pace that sent too much water through the crest.
   */
  halfPace = false;
  /**
   * `?steepPace=face`, with `halfPace`: and never faster than a real face runs, the flow at its foot and the root of g times all the water under its crest. Once the crest
   * stands more than 0.8 of the still depth over still water the solver runs it in as a bore, at half its height by 1 to 2 m/s too fast, and so much more water climbed the
   * wall (the water adviser, 2026-12-26: two computed waves over 1.70 m keep to this within 0.3 m/s up to 0.9 of the height). The wall itself travels as it did, and
   * square to it the water goes exactly as the wall does with either pace: the switch changes only how fast the water runs along the wall.
   */
  facePace = false;
  readonly map: SteepMap;
  private readonly now: Float64Array;
  private readonly before: Float64Array;
  private readonly was: SteepMap;
  /** How fast every lane's numbers change, a second, in the lanes' own layout. */
  private readonly rates: Float64Array;
  private dt = 0;

  readonly lane = emptyLane();
  private readonly along = emptyLane();
  private readonly rate = emptyLane();
  /** For a lane asked for in between, its pace, and how it runs along the shore: nothing remembers what stands on these. */
  private readonly own = emptyLane();
  private readonly ownRate = emptyLane();
  private readonly ownAlong = emptyLane();
  private readonly curve = new SteepCurve();
  private readonly other = new SteepCurve();
  private readonly sea: SteepUnderPoint = { height: 0, slopeX: 0, slopeZ: 0, rate: 0 };
  private readonly foot = { x: 0, z: 0 };
  private readonly turning = emptyLane();
  private readonly rateAlong = emptyLane();
  private readonly found: Found = { straight: 0, high: 0, share: 0, away: 0, way: 0, above: 1, over: 0, by: 0, up: 0 };
  private readonly at = emptyPlace();
  private readonly low = emptyPlace();
  /** The two sections kept beside the place at hand, and how far it is from the first to the second: a search starts from places straight between them (`first`). */
  private near = new Starts();
  private next = new Starts();
  private between01 = 0;
  /** The sections of this step, one every half metre along the shore, by slot and place. */
  private readonly sections = new Map<number, { step: number; at: Starts }>();
  private keptAt = Number.NaN;
  private keptStep = -1;
  private steps = 0;
  /** Whose the wave at hand is: the one on top where the last point was. */
  slot = 0;
  private offset = 0;
  /** What `shift` found, m per m or m/s. */
  private levelY = 0;
  private levelZ = 0;
  private levelU = 0;
  private changeY = 0;
  private changeZ = 0;
  /** The starting place that `above` came from. */
  private under0 = 0;
  /** What `nearest` found: `u`, how far it is, m, and where. */
  private by = 0;
  private away = 0;
  private nearY = 0;
  private nearZ = 0;

  /** Whether the reach of any two waves meets in this step: only then can two of them move the same water. */
  private meets = false;
  /** The same waves for the one that lies under the wave at hand (`below`); the one that is asked from outside, which knows the step. */
  private rear?: SteepPatch;
  private readonly root: SteepPatch;
  /** While a place is worked out: what holds the body there under this wave, whose surface it lies along. */
  private held?: SteepTouch;
  private readonly asked: SteepTouch = emptyTouch();
  /** After `stands`: the sea's own water that the waves there can bring, z from and to. */
  reachFrom = 0;
  reachTo = 0;

  /** How long the step before `now` was, s. */
  get span(): number { return this.dt; }

  constructor(private readonly under: SteepUnder, over?: SteepPatch) {
    const floats = STEEP_SLOTS * STEEP_SLOT_FLOATS;
    this.root = over?.root ?? this;
    this.now = over?.now ?? new Float64Array(floats);
    this.before = over?.before ?? new Float64Array(floats);
    this.map = over?.map ?? new SteepMap(this.now);
    this.was = over?.was ?? new SteepMap(this.before);
    this.rates = over?.rates ?? new Float64Array(floats);
    settleNumbers(this);
  }

  /** The lanes of a new step, `dt` s after the last one's. The first step, and one after a jump (`dt` 0), knows no change of shape. */
  step(lanes: ArrayLike<number>, dt: number): void {
    this.before.set(this.now);
    this.now.set(lanes as ArrayLike<number>);
    this.begin(dt);
  }

  /**
   * The lanes `lanes` and how they stood `dt` s earlier, both given; for `halfPace` also how they stood `past` s earlier, about `STEEP_HALF_PACE`. From
   * one step to the next the middle of the face shakes more than the crest; over that time it does not.
   */
  set(lanes: ArrayLike<number>, before: ArrayLike<number>, dt: number, earlier?: ArrayLike<number>, past = 0): void {
    this.now.set(lanes as ArrayLike<number>);
    this.before.set(before as ArrayLike<number>);
    this.begin(dt);
    if (this.halfPace) this.halves(past > 0 ? earlier : undefined, past);
  }

  /** By which what is kept of a step is known: it is over with the step, and once a body has pushed the water (`pushed`). */
  get turn(): number { return this.root.steps; }

  /**
   * A body has pushed the water in the middle of the step: its flow is another there, and so are how fast it rises and what comes at the wall's foot. Nothing that was kept of it
   * holds any longer, neither the sections and the strips here nor what others keep by `turn`. The lanes stay as they are.
   */
  pushed(): void { this.steps += 1; }

  /** How fast each lane's half height comes in, with `facePace` no faster than a real face, put where the change of its pace `c` would stand, which nothing asks for. */
  private halves(earlier: ArrayLike<number> | undefined, past: number): void {
    const { now, rates } = this;
    for (let head = 0; head < now.length; head += STEEP_SLOT_FLOATS) {
      let old = -1;
      if (earlier) for (let o = 0; o < now.length; o += STEEP_SLOT_FLOATS) if (earlier[o + 1] > 0 && earlier[o + 6] === now[head + 6]) old = o;
      for (let n = 0; n < now[head + 1]; n += 1) {
        const o = head + STEEP_HEAD + n * STEEP_LANE_STRIDE, k = old < 0 ? -1 : n + Math.round((now[head] - earlier![old]) / STEEP_LANE_SPACING), from = old + STEEP_HEAD + k * STEEP_LANE_STRIDE;
        rates[o + 7] = k >= 0 && k < earlier![old + 1] ? (now[o] + now[o + 2] - earlier![from] - earlier![from + 2]) / past : rates[o] + rates[o + 2];
        if (this.facePace) rates[o + 7] = Math.min(rates[o + 7], this.faceRuns(head / STEEP_SLOT_FLOATS, now[head] + n * STEEP_LANE_SPACING, o));
      }
    }
  }

  /** How fast a real face runs in at x, m/s, with the crest and the foot of the lane at `o` of the wave in `slot`: the water at its foot as `fill` asks for it. */
  private faceRuns(slot: number, x: number, o: number): number {
    const { now, foot } = this;
    this.slot = slot;
    this.flowAt(x, now[o] + now[o + 1], foot);
    return foot.z + Math.sqrt(G * Math.max(0, now[o + 3] - this.under.bed(x, now[o])));
  }

  /** The step's own numbers: how fast each lane changes against the same wave's lane there `dt` s ago; one that is new only runs in. */
  private begin(dt: number): void {
    const { now, before, rates } = this;
    this.dt = dt;
    this.steps += 1;
    this.meets = false;
    for (let a = 0; a < now.length; a += STEEP_SLOT_FLOATS) for (let b = 0; b < a; b += STEEP_SLOT_FLOATS) {
      if (now[a + 1] > 0 && now[b + 1] > 0 && now[a + 2] < now[b + 3] && now[b + 2] < now[a + 3] && Math.abs(now[a] - now[b]) < STEEP_LANE_SPACING * STEEP_LANES) this.meets = true;
    }
    if (this.sections.size > 400) this.sections.clear();
    for (let head = 0; head < now.length; head += STEEP_SLOT_FLOATS) {
      for (let i = 0; i < STEEP_HEAD; i += 1) rates[head + i] = now[head + i];
      let old = -1;
      if (dt > 0) for (let o = 0; o < now.length; o += STEEP_SLOT_FLOATS) if (before[o + 1] > 0 && before[o + 6] === now[head + 6]) old = o;
      for (let n = 0; n < now[head + 1]; n += 1) {
        const o = head + STEEP_HEAD + n * STEEP_LANE_STRIDE, k = old < 0 ? -1 : n + Math.round((now[head] - before[old]) / STEEP_LANE_SPACING), known = k >= 0 && k < before[old + 1];
        for (let i = 0; i < STEEP_LANE_STRIDE; i += 1) rates[o + i] = known ? (now[o + i] - before[old + STEEP_HEAD + k * STEEP_LANE_STRIDE + i]) / dt : i === 0 ? now[o + 7] : 0;
      }
    }
  }

  get live(): boolean { return this.map.live; }

  /**
   * The lane at hand: whose it is, where, when and how much of it was asked for; from where to where it moves the water, as it stands at the step's moment; and
   * whether it is moved on by its offset. One place asks the wave behind for the same lane at many places across the shore. `lanes` counts them.
   */
  private readonly had: { step: number; slot: number; x: number; offset: number; asked: Asked; from: number; to: number; moved: boolean } = { step: -1, slot: 0, x: 0, offset: 0, asked: ALL, from: 0, to: 0, moved: false };
  private lanes = 0;
  /** The wave's lane at x, how it changes along the shore and with time, as it stands at the step's moment; false where it moves nothing, with `within` also at the place `within` across the shore. */
  private laneAt(slot: number, x: number, offset: number, asked: Asked, within = Number.NaN): boolean {
    const { lane, had } = this, { steps } = this.root;
    if (had.step !== steps || had.slot !== slot || had.x !== x || had.offset !== offset || had.asked > asked) {
      const only = asked === HEIGHT;
      // More of the same lane has the same numbers: what was found on it still holds.
      if (had.step !== steps || had.slot !== slot || had.x !== x || had.offset !== offset) this.lanes += 1;
      had.step = -1;
      this.stood = Number.NaN;
      if (!this.map.laneAt(slot, x, lane, only ? undefined : this.along, only && offset === 0 ? undefined : this.rates, this.rate,
        asked === ALL ? this.turning : undefined, asked === ALL || (asked === HERE && offset !== 0) ? this.rateAlong : undefined) || !(lane.g > 0)) return false;
      had.step = steps; had.slot = slot; had.x = x; had.offset = offset; had.asked = asked;
      had.from = lane.zc - STEEP_BACK;
      had.to = lane.zc + lane.L + STEEP_AHEAD;
      had.moved = false;
    }
    return !(within <= had.from || within >= had.to);
  }

  /** The lane `laneAt` found, moved on by its offset: from here on the wave it belongs to is the one at hand. False where it moves nothing by then. */
  private onLane(): boolean {
    const { lane, rate, had } = this, { offset } = had, only = had.asked === HEIGHT;
    this.offset = offset;
    this.slot = had.slot;
    if (had.moved) return true;
    if (offset !== 0) {
      lane.zc += rate.zc * offset;
      lane.L += rate.L * offset;
      lane.m += rate.m * offset;
      lane.top += rate.top * offset;
      lane.low += rate.low * offset;
      lane.d += rate.d * offset;
      lane.g += rate.g * offset;
      if (!only) {
        const { along, rateAlong } = this;
        along.zc += rateAlong.zc * offset;
        along.L += rateAlong.L * offset;
        along.m += rateAlong.m * offset;
        along.top += rateAlong.top * offset;
        along.low += rateAlong.low * offset;
        along.d += rateAlong.d * offset;
        along.g += rateAlong.g * offset;
      }
    }
    if (!(lane.g > 0)) { had.step = -1; return false; }
    this.curve.set(lane);
    return had.moved = true;
  }

  /**
   * What lies under the wave at hand at z, `offset` s from the step's moment: the surface of the one behind it that moves the water there, or the sea's own.
   * Its height is told so that `rate` over the offset brings it to that moment's. `level`: how it runs along the shore is not asked for (`slopeX` stays as it was).
   */
  private below(x: number, z: number, offset: number, out: SteepUnderPoint, level = false): void {
    if (this.root.meets) {
      const rear = (this.rear ??= new SteepPatch(this.under, this)), { at } = rear;
      if (rear.top(x, z, offset, HERE, this.slot)) {
        const u = rear.above(z);
        if (rear.stood !== u) rear.whole(x, u, at, level ? RISES : BOTH);
        out.slopeZ = at.yu / at.zu;
        if (!level) out.slopeX = at.yx - out.slopeZ * at.zx;
        out.rate = at.yt - out.slopeZ * at.zt;
        out.height = at.y - out.rate * offset;
        return;
      }
    }
    this.under.surface(x, z, out);
  }

  /** The sea's mean flow under the place z of what lies under the wave at hand. */
  private flowAt(x: number, z: number, out: { x: number; z: number }, slot = this.slot): void {
    this.under.flow(x, this.root.meets ? (this.rear ??= new SteepPatch(this.under, this)).sourceAt(x, z, slot) : z, out);
  }

  /**
   * The water `u` m ahead of the own crest: where it stands, and how the section runs there. The sea is asked only where the height is partly its own; `level`: without
   * how it runs along the shore; `known`: it was asked for this place just now, and is at hand.
   */
  private run(x: number, u: number, out: Place, level = true, known = false): void {
    const { sea, curve, lane } = this, { H } = curve;
    this.stood = Number.NaN;
    curve.at(u);
    const { w } = curve, own = lane.low + H * curve.q;
    out.u = u;
    out.z = lane.zc + curve.z;
    out.zu = curve.zu;
    if (w >= 1) { out.y = own; out.yu = H * curve.qu; return; }
    const { held } = this;
    if (!known) this.below(x, lane.zc + u, this.offset, sea, level || held !== undefined);
    const height = sea.height + sea.rate * this.offset;
    // Under a body that a wave behind holds, the surface lies as that one's does where it holds it.
    if (held) { sea.slopeX = -held.normalX / held.normalY; sea.slopeZ = -held.normalZ / held.normalY; }
    out.y = height + w * (own - height);
    out.yu = (1 - w) * sea.slopeZ + w * H * curve.qu + curve.wu * (own - height);
  }

  /** `run`, with how the same water's place changes along the shore and with time; or with one of the two alone (`Changes`). */
  private whole(x: number, u: number, out: Place, changes: Changes = BOTH, known = false): void {
    this.run(x, u, out, changes === RISES, known);
    const { sea, curve } = this, w = curve.w;
    if (changes !== RISES) {
      this.shift(this.along, w < 1 ? sea.slopeX : 0, out);
      out.yx = this.changeY; out.zx = this.changeZ;
      out.levelY = this.levelY; out.levelZ = this.levelZ; out.levelU = this.levelU;
    }
    if (changes === ALONG) return;
    this.shift(this.rate, w < 1 ? (this.held ? this.held.square / this.held.normalY : sea.rate) : 0, out);
    out.yt = this.changeY; out.zt = this.changeZ;
    out.levelYt = this.levelY; out.levelZt = this.levelZ;
    if (changes === BOTH && out === this.at && !this.held) this.stood = u;
  }
  /** Which water `at` holds with all of `whole`, `sea` what lies under it and `curve` its place on the lane at hand: `u`; NaN where one of them holds something else. */
  private stood = Number.NaN;

  /**
   * How the place `run` last found changes with the lane's numbers (`by`, a change of each) and the sea's own height (`rise`). First at the same
   * share of the way from the crest to the foot, so that neither end moves past it (`level`); then, by how the section runs, for one and the same
   * water (`change`).
   */
  private shift(by: SteepLane, rise: number, at: Place): void {
    const { lane, curve, sea } = this, { q, w, H } = curve;
    const dz = by.zc + curve.change(by);
    let y = w * (by.low + (by.top - by.low) * q + H * curve.dq);
    if (w < 1) {
      const height = sea.height + sea.rate * this.offset;
      y += (1 - w) * (rise + sea.slopeZ * dz) + curve.dw * (lane.low + H * q - height);
    }
    this.levelY = y;
    this.levelZ = by.zc + curve.dz;
    this.levelU = dz;
    this.changeY = y - dz * at.yu;
    this.changeZ = this.levelZ - dz * at.zu;
  }

  /**
   * Whether the map moves the water at the place z; and which two sections beside x a search starts between. They are worked out when one does (`starts`):
   * who only asks whether the wall stands there needs none.
   */
  private section(x: number, z: number): boolean {
    const { lane } = this;
    if (z <= lane.zc - STEEP_BACK || z >= lane.zc + lane.L + STEEP_AHEAD) return false;
    const n = Math.floor(2 * x), key = n * STEEP_SLOTS + this.slot;
    this.between01 = 2 * x - n;
    this.beside = n;
    if (key === this.keptAt && this.keptStep === this.root.steps) return true;
    this.keptAt = Number.NaN;
    // Beside the wave's last lane the one at hand stands in for a section (`kept`): that one is taken now, while it is at hand.
    if (n / 2 < this.map.from(this.slot) + 1 || n / 2 > this.map.to(this.slot) - 1.5) this.starts();
    return true;
  }
  private beside = 0;

  /** The two sections, for a search that begins. */
  private starts(): void {
    if (this.keptAt === this.keptAt) return;
    const { beside: n } = this;
    this.near = this.kept(n);
    this.next = this.kept(n + 1);
    this.keptAt = n * STEEP_SLOTS + this.slot;
    this.keptStep = this.root.steps;
  }

  /** The section at `n` half metres along the shore at the step's own moment, worked out once a step. */
  private kept(n: number): Starts {
    const { sections, own, other } = this, { steps } = this.root, key = n * STEEP_SLOTS + this.slot;
    let section = sections.get(key);
    if (!section) sections.set(key, (section = { step: -1, at: new Starts() }));
    const { at } = section;
    if (section.step === steps) return at;
    section.step = steps;
    // Beside the last lane there is none to ask: the one at hand stands in.
    if (!this.map.laneAt(this.slot, n / 2, own)) Object.assign(own, this.lane);
    other.set(own);
    at.x = n / 2;
    at.zc = own.zc;
    let k = 0;
    for (const u of START_BACK) at.u[k++] = u;
    for (const s of START_FACE) at.u[k++] = s * own.L;
    for (const u of START_AHEAD) at.u[k++] = own.L + u;
    for (let i = 0; i < STARTS; i += 1) {
      other.at(at.u[i]);
      const { w } = other;
      at.z[i] = own.zc + other.z - own.zc;
      at.zu[i] = other.zu;
      at.y[i] = own.low + other.H * other.q;
      at.yu[i] = w >= 1 ? other.H * other.qu : w * other.H * other.qu;
      at.w[i] = w;
      at.wu[i] = other.wu;
      at.waits[i] = w >= 1 ? 0 : 1;
    }
    at.inOrder = true;
    for (let i = 1; i < STARTS; i += 1) if (!(at.z[i] >= at.z[i - 1])) at.inOrder = false;
    return at;
  }

  /** The height of a kept section's place `i` and how it runs there, with the sea's own share. */
  private settle(at: Starts, i: number): void {
    const { sea } = this, w = at.w[i], own = at.y[i];
    at.waits[i] = 0;
    this.stood = Number.NaN;
    this.below(at.x, at.zc + at.u[i], 0, sea, true);
    const height = sea.height + sea.rate * 0;
    at.y[i] = height + w * (own - height);
    at.yu[i] = (1 - w) * sea.slopeZ + at.yu[i] + at.wu[i] * (own - height);
  }

  /** The water that stands straight above or below z: `u`; and the one found last, on which lane and where. */
  private above(z: number): number {
    const { over } = this;
    if (over.lane === this.lanes && over.z === z) return over.u;
    over.lane = this.lanes;
    over.z = z;
    return over.u = this.findAbove(z);
  }
  private readonly over = { lane: -1, z: 0, u: 0 };

  private findAbove(z: number): number {
    this.stood = Number.NaN;
    this.starts();
    const { lane, curve, between01: s } = this, { u: u0, z: z0 } = this.near, { u: u1, z: z1 } = this.next, from = z - lane.zc;
    // The first starting place whose next is not short of it: they stand in the order of the water.
    let i = 0, end = STARTS - 2;
    while (i < end) { const middle = (i + end) >> 1; if (z0[middle + 1] + s * (z1[middle + 1] - z0[middle + 1]) < from) i = middle + 1; else end = middle; }
    this.under0 = i;
    const ua = u0[i] + s * (u1[i] - u0[i]), ub = u0[i + 1] + s * (u1[i + 1] - u0[i + 1]), za = z0[i] + s * (z1[i] - z0[i]), zb = z0[i + 1] + s * (z1[i + 1] - z0[i + 1]);
    // The map keeps the order of the water, so one place is the only one: a slope at a time, held between two places it lies between.
    let a = -STEEP_BACK, b = lane.L + STEEP_AHEAD;
    let u = ua + (ub - ua) * Math.min(1, Math.max(0, (from - za) / Math.max(1e-9, zb - za)));
    for (let n = 0; n < 40; n += 1) {
      curve.at(u);
      const miss = curve.z - from;
      if (Math.abs(miss) < 1e-7) break;
      if (miss > 0) b = u; else a = u;
      const next = u - miss / curve.zu;
      u = next > a && next < b ? next : 0.5 * (a + b);
    }
    return u;
  }

  /** How fast the distance to (y, `from` m ahead of the own crest) falls (under nothing) or grows at the starting place `n`, on the way ahead. */
  private way(n: number, y: number, from: number): number {
    const { near, next, between01: t } = this;
    if (near.waits[n]) this.settle(near, n);
    if (next.waits[n]) this.settle(next, n);
    return (near.y[n] + t * (next.y[n] - near.y[n]) - y) * (near.yu[n] + t * (next.yu[n] - near.yu[n]))
      + (near.z[n] + t * (next.z[n] - near.z[n]) - from) * (near.zu[n] + t * (next.zu[n] - near.zu[n]));
  }

  /** At least how far the section between the starting places `n` and `n + 1` is from (y, `from`), m: it stays between their heights and between their places. */
  private apart(n: number, y: number, from: number): number {
    const { near, next, between01: t } = this;
    const z0 = near.z[n] + t * (next.z[n] - near.z[n]), z1 = near.z[n + 1] + t * (next.z[n + 1] - near.z[n + 1]);
    const dz = from < z0 ? z0 - from : from > z1 ? from - z1 : 0;
    if (near.waits[n] || next.waits[n] || near.waits[n + 1] || next.waits[n + 1] || near.w[n] < 1 || near.w[n + 1] < 1 || next.w[n] < 1 || next.w[n + 1] < 1) return dz;
    const y0 = near.y[n] + t * (next.y[n] - near.y[n]), y1 = near.y[n + 1] + t * (next.y[n + 1] - near.y[n + 1]);
    return Math.max(dz, y > y0 ? y - y0 : y < y1 ? y1 - y : 0);
  }

  /** The nearest water to (y, z) in the section: `u` into `by`, and how far it is, m. `above` has been there: the search begins where the water stands straight above or below. */
  private nearest(x: number, y: number, z: number): void {
    const { low, near, next: after, between01: t } = this, from = z - this.lane.zc, even = near.inOrder && after.inOrder;
    this.away = Infinity;
    for (let k = 0, left = STARTS - 1, ahead = true, behind = true; left > 0; k += 1) {
      // From there outward, one ahead and one behind in turn.
      const side = k % 2, n = this.under0 + (side ? (k + 1) >> 1 : -(k >> 1));
      if (n < 0 || n > STARTS - 2) { if (!ahead && !behind) break; continue; }
      left -= 1;
      if (side ? !ahead : !behind) { if (!ahead && !behind) break; continue; }
      // Once a stretch lies farther off across the shore than what is found, so do all beyond it: the places stand in the order of the water.
      if (even && k > 0) {
        const m = side ? n : n + 1, place = near.z[m] + t * (after.z[m] - near.z[m]);
        if ((side ? place - from : from - place) - SPARE > this.away + 1e-6) { if (side) ahead = false; else behind = false; continue; }
      }
      // Between two starting places the distance has a least where it falls at the first and grows at the second. One that can't be nearer than what is found is left out.
      if (this.apart(n, y, from) - SPARE > this.away) continue;
      const last = this.way(n, y, from), next = this.way(n + 1, y, from);
      if (last < 0 && next >= 0) {
        const at = this.least(x, y, z, n, last, next), away = Math.sqrt((low.y - y) ** 2 + (low.z - z) ** 2);
        if (away < this.away) { this.away = away; this.by = at; this.nearY = low.y; this.nearZ = low.z; }
      }
    }
    if (this.away === Infinity) { this.by = this.first(this.way(0, y, from) >= 0 ? 0 : STARTS - 1); this.run(x, this.by, low); this.away = Math.sqrt((low.y - y) ** 2 + (low.z - z) ** 2); this.nearY = low.y; this.nearZ = low.z; }
  }

  /** The starting place `n`: `u`. */
  private first(n: number): number { const { u } = this.near; return u[n] + this.between01 * (this.next.u[n] - u[n]); }

  /** The least distance near the starting place `n`: where the way to the point is square to the section. `low` is left there. */
  private least(x: number, y: number, z: number, n: number, before: number, after: number): number {
    const { low } = this, u0 = this.first(n), u1 = this.first(n + 1), first = u0 - 0.5 * (u1 - u0), end = u1 + 0.5 * (u1 - u0);
    // The starting places know where within a few centimetres. From there by the section's own run, then by how the last step changed it: three or four places in all.
    let u = u0 + ((u1 - u0) * before) / (before - after), was = 0, step = 0;
    for (let k = 0; k < 12; k += 1) {
      this.run(x, u, low);
      const side = (low.y - y) * low.yu + (low.z - z) * low.zu, even = low.yu * low.yu + low.zu * low.zu;
      const steep = k > 0 ? (side - was) / step : even;
      was = side;
      step = -side / (steep > 0.2 * even && steep < 5 * even ? steep : even);
      if (u + step < first || u + step > end) return this.between(x, y, z, n);
      if (Math.abs(step) < 1e-5) return u;
      u += step;
    }
    return this.between(x, y, z, n);
  }

  /** The same between two places it is known to lie between, where the quick way leaves them or does not settle. */
  private between(x: number, y: number, z: number, n: number): number {
    const { low } = this;
    const side = (u: number): number => { this.run(x, u, low); return (low.y - y) * low.yu + (low.z - z) * low.zu; };
    let l = n, r = n + 1, a = this.first(l), b = this.first(r), fa = side(a), fb = side(b);
    while (fa >= 0 && l > 0) { b = a; fb = fa; l -= 1; a = this.first(l); fa = side(a); }
    while (fb <= 0 && r < STARTS - 1) { a = b; fa = fb; r += 1; b = this.first(r); fb = side(b); }
    if (fa >= 0) { side(a); return a; }
    if (fb <= 0) { side(b); return b; }
    let u = a, held = 0;
    for (let k = 0; k < 60 && b - a > 1e-6; k += 1) {
      // False position, kept from sticking to one end (Illinois), with a halving where it is slow.
      u = k % 6 === 5 ? 0.5 * (a + b) : (a * fb - b * fa) / (fb - fa);
      const f = side(u);
      if (Math.abs(f) < 1e-7) break;
      if (f > 0) { b = u; fb = f; if (held > 0) fa *= 0.5; held = 1; } else { a = u; fa = f; if (held < 0) fb *= 0.5; held = -1; }
    }
    return u;
  }

  /**
   * Which waves have begun at x, `offset` s from the step's moment, and on which side of a crease of its wall each of them stands (`SteepCurve.turning`), as one number. What was found of the
   * wall where that was one number can't be carried to where it is another. `begins`: whether it can be another one within `FAR` along the shore in this step.
   */
  standing(x: number, offset: number): number {
    const { now, map, rates, dt, own, ownRate, ownAlong } = this;
    let all = 0;
    this.begins = false;
    /** Whether `v`, that grows by `rate` a second and by `along` a metre, is over `edge`: 1 or 0. */
    const over = (v: number, rate: number, along: number, edge: number): number => {
      const far = FAR * Math.abs(along), first = v - dt * rate;
      if (Math.min(v, first) - far <= edge && Math.max(v, first) + far > edge) this.begins = true;
      return v + offset * rate > edge ? 1 : 0;
    };
    for (let slot = 0; slot < STEEP_SLOTS; slot += 1) {
      all <<= 3;
      if (!(now[slot * STEEP_SLOT_FLOATS + 1] > 0) || !map.laneAt(slot, x, own, ownAlong, rates, ownRate) || !(own.g > 0)) continue;
      if (over(own.g, ownRate.g, ownAlong.g, BEGUN)) all += 1;
      else if (!this.begins) continue;
      const high = own.top - own.low, rises = ownRate.top - ownRate.low, along = ownAlong.top - ownAlong.low;
      for (const edge of STEEP_TOP_HEIGHTS) all += 2 * over(high, rises, along, edge);
    }
    return all;
  }
  /** What `standing` said last: whether that changes near there within the step. */
  begins = false;

  /** Whether anything of the wave in `slot` can reach the place z. */
  private reaches(slot: number, z: number): boolean {
    const { now } = this, head = slot * STEEP_SLOT_FLOATS;
    return now[head + 1] > 0 && z > now[head + 2] - 1 && z < now[head + 3] + 1;
  }

  /** The wave that lies on top at (x, z), of those behind the one in the slot `front` if that is given: its lane into `lane`. False where none moves the water. */
  private top(x: number, z: number, offset: number, asked: Asked, front = -1): boolean {
    if (!this.root.meets) {
      for (let slot = 0; slot < STEEP_SLOTS; slot += 1) if (this.reaches(slot, z) && this.laneAt(slot, x, offset, asked) && this.onLane() && this.section(x, z)) return true;
      return false;
    }
    // Who lies under a wave is asked for its height, held, and asked for its height again: the lane found for that place is still at hand.
    const { last } = this, { steps } = this.root;
    if (last.step === steps && last.x === x && last.z === z && last.offset === offset && last.front === front && last.asked <= asked) return last.found;
    last.step = -1;
    const found = this.topOf(x, z, offset, asked, front);
    last.step = steps; last.x = x; last.z = z; last.offset = offset; last.front = front; last.asked = asked; last.found = found;
    return found;
  }
  private readonly last: { step: number; x: number; z: number; offset: number; front: number; asked: Asked; found: boolean } = { step: -1, x: 0, z: 0, offset: 0, front: -1, asked: ALL, found: false };

  /** `top` where the reach of two waves meets. */
  private topOf(x: number, z: number, offset: number, asked: Asked, front: number): boolean {
    // As `SteepStack` has them: by their rank, one for a wave's whole length. The first of them, from the one furthest in, that moves the water there is the one.
    const { map } = this;
    for (let before = front < 0 ? Infinity : map.rank(front); ;) {
      let on = -1, most = -Infinity;
      for (let slot = 0; slot < STEEP_SLOTS; slot += 1) {
        const rank = map.rank(slot);
        if (!(rank < most) && !(rank >= before) && this.reaches(slot, z)) { on = slot; most = rank; }
      }
      if (on < 0) return false;
      // One that is only just born, or as good as gone, may have no share yet at a part-step's moment: then the ones behind it are asked, as anywhere else it isn't.
      if (this.laneAt(on, x, offset, asked, z) && this.onLane() && this.section(x, z)) return true;
      before = most;
    }
  }

  /** Where the water at (x, z) stands in the sea's own field, z; the same place where the sea is its own. `front`: only of the waves behind that slot's. */
  sourceAt(x: number, z: number, front = -1): number {
    if (!this.top(x, z, 0, HEIGHT, front)) return z;
    const own = this.lane.zc + this.above(z);
    return this.root.meets ? (this.rear ??= new SteepPatch(this.under, this)).sourceAt(x, own, this.slot) : own;
  }

  /** The surface at (x, z), m, `offset` s from the step's moment; NaN where the sea is its own. */
  heightAt(x: number, z: number, offset = 0): number {
    if (!this.top(x, z, offset, HEIGHT)) return Number.NaN;
    this.run(x, this.above(z), this.at);
    return this.at.y;
  }

  /**
   * The wall as the point (x, y, z) finds it, `offset` s from the step's moment; false where the sea is its own. `here`: what a sample at that very point
   * takes of it (`apply`), the same digits, and the rest of `out` is not told: it can't be carried on.
   */
  touch(x: number, y: number, z: number, offset: number, out: SteepTouch, here = false): boolean {
    if (!this.top(x, z, offset, here ? HERE : ALL)) return false;
    this.fill(x, y, z, out, here);
    return true;
  }

  /** Whether the wall stands over (x, z), `offset` s from the step's moment; then `sourceOf` can be asked, and the water there is from between `reachFrom` and `reachTo`. */
  stands(x: number, z: number, offset: number): boolean {
    if (!this.top(x, z, offset, HEIGHT)) return false;
    const { lane, own } = this;
    this.reachFrom = lane.zc - STEEP_BACK;
    this.reachTo = lane.zc + lane.L + STEEP_AHEAD;
    if (this.root.meets) for (let slot = 0; slot < STEEP_SLOTS; slot += 1) if (slot !== this.slot && this.map.laneAt(slot, x, own) && own.g > 0) {
      this.reachFrom = Math.min(this.reachFrom, own.zc - STEEP_BACK);
      this.reachTo = Math.max(this.reachTo, own.zc + own.L + STEEP_AHEAD);
    }
    return true;
  }

  /** Where the water that the point (x, y, z) finds stands in the sea's own field, z: `touch`'s own `sourceZ`, right after `stands`. */
  sourceOf(x: number, y: number, z: number): number {
    if (!this.root.meets) return this.lane.zc + this.place(x, y, z, this.found);
    let from = this.asked;
    if (!this.touch(x, y, z, this.offset, from, true)) return z;
    while (from.stacked) from = from.rear!;
    return from.sourceZ;
  }

  /** The place of the section that the point (x, y, z) finds: `u`; and how it was found. `here`: for a sample alone. */
  private place(x: number, y: number, z: number, out: Found, here = true): number {
    const { lane, at } = this, C = STEEP_CONTACT;
    const over = this.above(z), behind = over < -C.behind - 0.01, past = behind || over > lane.L + C.ahead + 0.01;
    if (this.stood !== over) this.run(x, over, at, !past);
    const straight = out.straight = at.y;
    let share = smooth(lane.g / C.share), u = over;
    out.high = straight - y;
    out.away = out.way = out.up = 0;
    out.above = 1;
    out.over = out.by = over;
    // Far behind the crest and far ahead of the foot nothing of the contact is the wall's own (the line below that takes it from `share`). The nearest water is found no further
    // off across the shore than the water straight above is high: where that way does not lead back to the wall either, it need not be looked for.
    if (here && past && share > 0) {
      const back = this.curve.off(behind ? -C.behind : lane.L + C.ahead) - (z - lane.zc), high = Math.abs(straight - y) + 0.01;
      if (behind ? back > high : back < -high) {
        share = 0;
        if (this.stood !== over) this.whole(x, over, at, BOTH, true);
      }
    }
    if (share > 0) {
      this.nearest(x, y, z);
      const { by, away } = this;
      const up = smooth((away / Math.max(1e-9, Math.abs(straight - y)) - C.square) / (C.up - C.square)), near = by + (over - by) * up;
      out.away = away;
      out.way = over - by;
      out.by = by;
      out.up = up;
      share *= smooth(1 + near / C.behind) * smooth(1 - (near - lane.L) / C.ahead) * (1 - smooth((away - C.near) / C.far));
      u = over + share * (near - over);
      out.above = 1 - share * (1 - up);
    }
    out.share = share;
    return u;
  }

  private fill(x: number, y: number, z: number, out: SteepTouch, here: boolean): void {
    const { lane, at, foot, found } = this, C = STEEP_CONTACT;
    const u = this.place(x, y, z, found, here), { straight, share } = found;
    out.turns = false;
    out.above = found.above;
    if (this.stood !== u) this.whole(x, u, at);
    // What lies under the wave there, for whoever reads the sea at the source: asked just now if the height is partly its own.
    const known = this.curve.w < 1;
    if (known) this.source(out);
    if (!here) this.drawn(at);
    out.stacked = this.root.meets && this.hold(x, y, z, u, found, out, here, known);
    out.lentX = known ? 1 - this.curve.w : 0;
    out.lentZ = out.lentX / at.zu;
    out.shears = at.zx;
    out.shoulder = lane.g > 0.02 && u > -0.25 && u < 0.5 * lane.L && at.y > lane.top - 0.1 * (lane.top - lane.low) - 0.15;
    // Square to the surface: across its two tangents, (1, yx, zx) along the shore and (0, yu, zu) toward the beach.
    let nx = at.yu * at.zx - at.zu * at.yx, ny = at.zu, nz = -at.yu;
    const size = Math.sqrt(nx * nx + ny * ny + nz * nz);
    nx /= size; ny /= size; nz /= size;
    const moves = at.yt * ny + at.zt * nz;
    out.sourceX = x;
    out.sourceZ = lane.zc + u;
    out.share = share;
    out.moved = smooth(lane.g / 0.1) * smooth((u + STEEP_BACK) / 3) * smooth((lane.L + STEEP_AHEAD - u) / 4);
    out.y = at.y;
    out.z = at.z;
    out.deep = (at.y - y) * ny + (at.z - z) * nz;
    // A body reads its depth straight up. The sea says how far the surface is above it; the wall, how far a body that lies along it is under.
    out.surfaceY = y + (1 - share) * (straight - y) + share * out.deep * ny;
    out.normalX = nx;
    out.normalY = ny;
    out.normalZ = nz;
    out.moveY = at.yt;
    out.moveZ = at.zt;
    out.square = moves;
    if (here && share === 0) { this.close(out, known); return; }
    // The wall's own travel at this place along the shore. (The lane's `c` follows the middle of the face and lags where the wave speeds up: by 2 m/s on Big.)
    out.pace = Math.max(3, this.rate.zc);
    // What the water is reckoned from: that, or the travel of the wall's half height, over whose water the crest then runs at its own speed.
    const { halfPace } = this.root, c = halfPace ? Math.max(3, this.rate.c) : out.pace;
    out.runs = c;
    out.least = (halfPace ? C.leastHalf : C.least) * c;
    // Along the crest, in the surface (always the same way ahead of it); and up the wall, square to that.
    const along = Math.sqrt(1 + at.levelY * at.levelY + at.levelZ * at.levelZ), ex = 1 / along, ey = at.levelY / along, ez = at.levelZ / along;
    let tx = ny * ez - nz * ey, ty = nz * ex - nx * ez, tz = nx * ey - ny * ex;
    if (tz > 0) { tx = -tx; ty = -ty; tz = -tz; }
    // The water that comes at the foot, as the wave sees it.
    this.flowAt(x, lane.zc + lane.L, foot);
    const inX = foot.x, inZ = foot.z - c, wide = Math.sqrt(ex * ex + ez * ez), slide = (inX * ex + inZ * ez) / wide;
    const energy = inX * inX + inZ * inZ - slide * slide - 2 * G * (at.y - lane.low), q = Math.sqrt(Math.max(out.least ** 2, energy));
    out.energy = energy;
    out.up = q;
    out.slide = slide;
    out.slideUp = (inX * tx + inZ * tz + (slide * ey * ty) / wide) / wide;
    out.slideOut = (inX * nx + inZ * nz + (slide * ey * ny) / wide) / wide;
    out.upX = tx; out.upY = ty; out.upZ = tz;
    out.aside = (at.y - y) * ty + (at.z - z) * tz;
    out.asideOn = (at.y - y) * ey + (at.z - z) * ez;
    const extra = moves - c * nz;
    out.flowX = slide * ex + q * tx + extra * nx;
    out.flowY = slide * ey + q * ty + extra * ny;
    out.flowZ = c + slide * ez + q * tz + extra * nz;
    out.alongX = ex; out.alongY = ey; out.alongZ = ez;
    if (!here) {
      out.apart = (at.yu * (ty - at.yx * tx) + at.zu * (tz - at.zx * tx)) / (at.yu * at.yu + at.zu * at.zu);
      out.besides = at.levelU / along;
      // How the water changes that way: with the pace of the wave, the sea's own water at the foot, and the height over it.
      const own = this.along, inAtX = foot.x, inAtZ = foot.z, h0 = 0.2;
      this.flowAt(x + h0, lane.zc + lane.L + h0 * (own.zc + own.L), foot);
      const inXs = (foot.x - inAtX) / h0, inZs = (foot.z - inAtZ) / h0 - own.c, slides = (inXs * ex + inZs * ez) / wide;
      const ups = energy > out.least ** 2 ? (inX * inXs + inZ * inZs - slide * slides - G * (at.levelY - own.low)) / q : 0;
      out.flowXs = (slides * ex + ups * tx) / along; out.flowYs = (slides * ey + ups * ty) / along; out.flowZs = (own.c + slides * ez + ups * tz) / along;
      this.shift(this.rateAlong, 0, at);
      out.squares = (this.levelY * ny + this.levelZ * nz) / along;
      this.shift(this.turning, 0, at);
      out.round = (this.levelY * ny + this.levelZ * nz) / (along * along);
      // And in time, at one place of the wall: the foot goes on over the sea, and the place rises with the wall.
      const own1 = this.rate, dt = 1 / 60;
      this.flowAt(x, lane.zc + lane.L + dt * (own1.zc + own1.L), foot);
      const inXt = (foot.x - inAtX) / dt, inZt = (foot.z - inAtZ) / dt;
      out.slides = (inXt * ex + inZt * ez) / wide;
      // Where the height is partly that of the wave behind, the lanes' numbers say too how much of it, and that goes on by a curve of its own.
      out.speeds = 0;
      if (out.stacked && known && lane.g < LANE_HEIGHT_FROM) this.lends(u, ny, along, out);
      out.energies = 2 * (inX * inXt + inZ * inZt - slide * out.slides - G * ((moves - out.pace * nz) * ny - own1.low));
    }
    this.bend(x, u, tx, ty, tz, q, out, here);
    if (!here) {
      // (What moves square to the wall is told of the crest's own places, and they turn on the way: `squares` is what moves square to it at each.)
      const wayY = at.levelYt, wayZ = at.levelZt - out.pace;
      out.squares -= out.round * (wayY * ey + wayZ * ez) + out.twist * (wayY * ty + wayZ * tz);
      this.sideways(x, u, known, out);
      this.goes(x, y, z, u, out);
      this.room(z, u, out);
    }
    this.close(out, known);
  }

  /**
   * How the wall turns on the way along the crest (`round`), and how what moves square to it changes there (`squares`): by the same water's place on the section five
   * centimetres on, that the lanes give there; on the other side where the wall has a crease in between (`SteepCurve.turning`). From how the lanes' numbers run alone (`fill`) both came out wrong, `round` even in its sign: the shape hangs on several of them
   * at once. Where the height is partly another wave's that remains: there the tilt is what the body feels of that one, not the drawn one's.
   */
  private sideways(x: number, u: number, known: boolean, out: SteepTouch): void {
    const { at, curve: { turning } } = this, { normalX: nx, normalY: ny, normalZ: nz, upX: tx, upY: ty, upZ: tz, alongX: ex, alongY: ey, alongZ: ez, pace, stacked } = out;
    out.veersOn = out.veersIn = out.bendsOn = 0;
    if (stacked && known) { this.askew(out, out.round); return; }
    const other = (this.nextTo ??= new SteepPatch(this.under, this)), { low } = other;
    let side = HAND;
    if (!other.laneAt(this.slot, x + side, this.offset, HERE) || !other.onLane()) { this.askew(out, out.round); return; }
    if (other.curve.turning !== turning) { side = -HAND; if (!other.laneAt(this.slot, x + side, this.offset, HERE) || !other.onLane()) { this.askew(out, out.round); return; } }
    // (`levelU` is told in the sea's own field, and `u` from the crest, that slants too.)
    const beside = u + side * (at.levelU - this.along.zc);
    other.whole(x + side, beside, low);
    if (stacked && other.curve.w < 1) { this.askew(out, out.round); return; }
    let mx = low.yu * low.zx - low.zu * low.yx, my = low.zu, mz = -low.yu;
    const one = 1 / Math.sqrt(mx * mx + my * my + mz * mz);
    mx *= one; my *= one; mz *= one;
    const wayY = low.y - at.y, wayZ = low.z - at.z, on = side * ex + wayY * ey + wayZ * ez, up = side * tx + wayY * ty + wayZ * tz;
    this.askew(out, -((mx - nx) * ex + (my - ny) * ey + (mz - nz) * ez + out.twist * up) / (on * Math.max(0.3, 1 - (this.leans * up) / on)));
    const square = out.square - pace * nz;
    out.squares = (low.yt * my + (low.zt - pace) * mz - square + out.turns01 * up) / on;
    out.veersOn = (veer(low.levelY, low.levelZ, out) - out.veers * up) / on;
    // The sections' own bend at both places, and how much of it is the wall's: they lie across the shore, not square to the crest.
    const long = at.yu * at.yu + at.zu * at.zu, leans = at.yu * ty + at.zu * tz, h = HAND / Math.sqrt(long), sharper = other.sharp(x + side, beside, h) - this.sharp(x, u, h);
    out.bendsOn = (sharper * (at.zu * ny - at.yu * nz) * Math.sqrt(long)) / (leans * leans * on) - ((out.bendUp - out.bendDown) * up) / (HAND * on);
    // And in time.
    let dt = 1 / 120;
    if (!other.laneAt(this.slot, x, this.offset + dt, HERE) || !other.onLane()) return;
    if (other.curve.turning !== turning) { dt = -dt; if (!other.laneAt(this.slot, x, this.offset + dt, HERE) || !other.onLane()) return; }
    other.whole(x, u, low);
    if (stacked && other.curve.w < 1) return;
    mx = low.yu * low.zx - low.zu * low.yx; my = low.zu; mz = -low.yu;
    const two = 1 / Math.sqrt(mx * mx + my * my + mz * mz);
    mx *= two; my *= two; mz *= two;
    const inY = low.y - at.y, inZ = low.z - at.z - pace * dt, far = inY * ty + inZ * tz, aside = inY * ey + inZ * ez;
    out.turns01 = ((mx - nx) * tx + (my - ny) * ty + (mz - nz) * tz + this.bent * far + out.twist * aside) / dt;
    out.speeds = (low.yt * my + (low.zt - pace) * mz - square + out.turns01 * far - out.squares * aside) / dt;
    out.veersIn = (veer(low.levelY, low.levelZ, out) - out.veers * far - out.veersOn * aside) / dt;
  }
  private nextTo?: SteepPatch;

  /**
   * The section lies across the shore, and where the crest slants not square to it: whoever goes up the section goes along the crest too (`leans`, m for each metre up the wall). So what `bend`
   * told of how the wall turns up there holds a part of how it turns along the crest, `round`, which is known only now. That part comes out again. For the carry alone: `bend` itself stays, and
   * with it what holds a body up.
   */
  private askew(out: SteepTouch, round: number): void {
    const { at, leans } = this, less = -leans * round, more = -leans * less, wayY = at.yt, wayZ = at.zt - out.pace;
    const up = wayY * out.upY + wayZ * out.upZ, on = wayY * out.alongY + wayZ * out.alongZ;
    out.round = round;
    out.twist += less;
    out.bendUp += more; out.bendDown += more;
    this.bent = out.bend + more;
    out.squares -= less * up;
    out.turns01 += more * up + less * on + leans * (out.squares + round * on + out.twist * up);
  }
  private leans = 0;
  /** How much the wall bends up there without that part, 1/m. */
  private bent = 0;

  /**
   * What `round`, `squares` and `speeds` leave out where the wall's height is partly the wave's behind it: how much of it is (`SteepCurve.w`) goes with the share, by the metre along the crest and
   * by the second, on a curve; and the two heights part or meet on that way.
   */
  private lends(u: number, ny: number, along: number, out: SteepTouch): void {
    const { at, lane, rate, along: on } = this, w = 1 - out.lentX, t = lane.g / LANE_HEIGHT_FROM, part = smooth(t);
    if (!(w > 1e-3) || !(part > 1e-3)) return;
    const rear = out.rear!, tiltX = -rear.normalX / rear.normalY, tiltZ = -rear.normalZ / rear.normalY, rises = rear.square / rear.normalY, edge = w / part;
    const first = (smoothSlope(t) * edge) / LANE_HEIGHT_FROM, second = (6 * (1 - 2 * t) * edge) / LANE_HEIGHT_FROM ** 2, apart = (at.y - out.sourceY) / w;
    const inX = at.levelU, inT = rate.zc + (u <= 0 ? 0 : u < lane.L ? (u * rate.L) / lane.L : rate.L);
    const partsX = (at.levelY - first * on.g * apart - tiltX - tiltZ * inX) / w, partsT = (at.levelYt - first * rate.g * apart - rises - tiltZ * inT) / w;
    out.round += ((2 * first * on.g * partsX + second * on.g * on.g * apart) * ny) / (along * along);
    out.squares += ((first * (on.g * partsT + rate.g * partsX) + second * on.g * rate.g * apart) * ny) / along;
    out.speeds = (2 * first * rate.g * partsT + second * rate.g * rate.g * apart) * ny;
  }

  /** How much the section of the lane at hand bends at `u`, over `h` m up and down it, 1/m (+ where it is hollow). */
  private sharp(x: number, u: number, h: number): number {
    const { low } = this;
    this.run(x, u + h, low, false);
    const { yu, zu, y, z } = low;
    this.run(x, u - h, low, false);
    return (yu * low.zu - zu * low.yu) / Math.sqrt((yu * yu + zu * zu) * (low.yu * low.yu + low.zu * low.zu) * ((low.y - y) ** 2 + (low.z - z) ** 2));
  }

  /** How the section and the water on it run at a place, as `whole` found it: up and down, along the shore and with time. */
  private drawn({ yu, zu, yx, zx, yt, zt }: Place, out = this.runs): void { out.yu = yu; out.zu = zu; out.yx = yx; out.zx = zx; out.yt = yt; out.zt = zt; }
  private readonly runs = emptyPlace();
  /** The same at the water straight above, and at the nearest. */
  private readonly runsOver = emptyPlace();
  private readonly runsBy = emptyPlace();

  /**
   * How the place found goes on with the point (`climbX` and so on), and what hangs on where it is: `share`, `moved`, and the surface straight above. The one straight above keeps the point's
   * place, and so does the nearest but for the bend of the section; between them the place goes over from the one to the other (`STEEP_CONTACT.up`), as the nearest is hardly nearer. Along the
   * crest, at one level of the wall, that stays. Where it would turn the contact by more than `OVER` within a hand's width it can't be carried on: `turns`.
   */
  private goes(x: number, y: number, z: number, u: number, out: SteepTouch): void {
    const { at, lane, along, rate, runs, found: { straight, share, away, way, above, over, by, up } } = this, C = STEEP_CONTACT, { pace } = out;
    // The two places, where the one found lies between them.
    let { runsOver: top, runsBy: near } = this;
    // (Both were looked for on the drawn surface, not on the one that a wave behind holds the body by.)
    const { held } = this;
    this.held = undefined;
    if (over === u) top = runs; else if (above > 0 || share < 1 || away + FAR > C.square * (Math.abs(straight - y) - FAR)) { this.whole(x, over, this.low); this.drawn(this.low, top); } else top = runs;
    // (What the depth takes of the contact is told by how far off the nearest is, also where that is not the place found.)
    const faint = away > 1e-6 ? (away - C.near) / C.far : -2, fades = faint > -FAR / C.far;
    if (by === u) near = runs; else if (share > 0 || fades) { this.whole(x, by, this.low); this.drawn(this.low, near); } else near = runs;
    this.held = held;
    // Which water is straight above, on the point's way: how far in it stands in the sea, m for each metre and each second; and its height.
    const oX = -top.zx / top.zu, oZ = 1 / top.zu, oT = -top.zt / top.zu, sX = top.yx + top.yu * oX, sZ = top.yu * oZ, sT = top.yt + top.yu * oT;
    // And the nearest: its way to the point stays square to the section.
    const own = away > 0, offY = (own ? this.nearY : at.y) - y, offZ = (own ? this.nearZ : at.z) - z, { yu, zu } = near, even = yu * yu + zu * zu, { yuu, zuu, yux, zux, yut, zut } = this.bends, D = even + offY * yuu + offZ * zuu;
    let bX = oX, bY = 0, bZ = oZ, bT = oT;
    out.turns = false;
    if (above < 1) {
      const d = Math.max(0.3 * even, D);
      bX = -(near.yx * yu + near.zx * zu + offY * yux + offZ * zux) / d; bY = yu / d; bZ = zu / d; bT = -(near.yt * yu + near.zt * zu + offY * yut + offZ * zut) / d;
    }
    let uX = above * oX + (1 - above) * bX, uY = (1 - above) * bY, uZ = above * oZ + (1 - above) * bZ, uT = above * oT + (1 - above) * bT;
    const high = Math.abs(straight - y);
    // How far off the two are goes on by how their places do.
    let pX = 0, pY = 0, pZ = 0, pT = 0, r = 2, fast = 0;
    const near1 = away > 1e-6 ? 1 / away : 0, aX = near1 * (offY * near.yx + offZ * near.zx), aY = -near1 * offY, aZ = -near1 * offZ, aT = near1 * (offY * near.yt + offZ * near.zt);
    out.away = away; out.awayX = aX; out.awayY = aY; out.awayZ = aZ; out.awayT = aT + pace * aZ;
    out.high = straight - y; out.highX = sX; out.highY = -1; out.highZ = sZ; out.highT = sT + pace * sZ;
    if (share > 0 && away > 1e-6 && high > 1e-6) {
      const wide = C.up - C.square, ratio = away / high, side = straight > y ? ratio : -ratio, by = 1 / (wide * high);
      const rX = by * (aX - side * sX), rY = by * (aY + side), rZ = by * (aZ - side * sZ), rT = by * (aT - side * sT);
      r = (ratio - C.square) / wide;
      fast = Math.sqrt(rX * rX + rY * rY + rZ * rZ);
      const far = share * way * Math.sqrt(at.yu * at.yu + at.zu * at.zu);
      out.turns = Math.abs((smooth(r + HAND * fast) - smooth(r - HAND * fast)) * far) * Math.max(Math.abs(out.bendUp), Math.abs(out.bendDown)) > OVER;
      const p = smoothSlope(r);
      pX = p * rX; pY = p * rY; pZ = p * rZ; pT = p * rT;
    }
    // How far the contact is the wall's own (`place`), and how far the map moves the water (`fill`).
    const nearU = by + (over - by) * up, g = lane.g / C.share, a = smooth(g), b = smooth(1 + nearU / C.behind), c = smooth(1 - (nearU - lane.L) / C.ahead), f = 1 - smooth(faint);
    const byG = (smoothSlope(g) / C.share) * b * c, byU = a * ((smoothSlope(1 + nearU / C.behind) / C.behind) * c - (b * smoothSlope(1 - (nearU - lane.L) / C.ahead)) / C.ahead), byL = (a * b * smoothSlope(1 - (nearU - lane.L) / C.ahead)) / C.ahead;
    let hX = 0, hY = 0, hZ = 0, hT = 0;
    if (byG !== 0 || byU !== 0 || byL !== 0) {
      const n = byU * (1 - up), o = byU * up, w = byU * way;
      hX = byG * along.g + byL * along.L - byU * along.zc + n * bX + o * oX + w * pX;
      hY = n * bY + w * pY;
      hZ = n * bZ + o * oZ + w * pZ;
      hT = byG * rate.g + byL * rate.L - byU * rate.zc + n * bT + o * oT + w * pT;
    }
    out.whole = a * b * c;
    if (way !== 0) {
      const v = way * (1 - up), k = (-a * b * c * smoothSlope(faint)) / C.far;
      uX -= v * (f * hX + k * aX); uY -= v * (f * hY + k * aY); uZ -= v * (f * hZ + k * aZ); uT -= v * (f * hT + k * aT);
    }
    const m = lane.g / 0.1, m1 = smooth(m), m2 = smooth((u + STEEP_BACK) / 3), m3 = smooth((lane.L + STEEP_AHEAD - u) / 4), byM = 10 * smoothSlope(m) * m2 * m3, end = (m1 * m2 * smoothSlope((lane.L + STEEP_AHEAD - u) / 4)) / 4, byEnd = (m1 * smoothSlope((u + STEEP_BACK) / 3) * m3) / 3 - end;
    out.shareX = hX; out.shareY = hY; out.shareZ = hZ; out.shareT = hT + pace * hZ;
    out.movedX = byM * along.g + end * along.L + byEnd * (uX - along.zc); out.movedY = byEnd * uY; out.movedZ = byEnd * uZ; out.movedT = byM * rate.g + end * rate.L + byEnd * (uT - rate.zc) + pace * out.movedZ;
    out.fades = hX !== 0 || hY !== 0 || hZ !== 0 || hT !== 0 || fades || byM !== 0 || byEnd !== 0 || end !== 0;
    // Up the wall, as the wave sees it.
    const { upX: tx, upY: ty, upZ: tz, normalX: nx, normalY: ny, normalZ: nz, alongX: ex, alongY: ey } = out, climbs = at.yu * ty + at.zu * tz;
    const cX = (out.climbX = tx + at.yx * ty + at.zx * tz + climbs * uX), cY = (out.climbY = climbs * uY), cZ = (out.climbZ = climbs * uZ), cT = (out.climbT = at.yt * ty + (at.zt - pace) * tz + climbs * (uT + pace * uZ));
    // Where the place goes over, that comes on top: it begins and ends within centimetres.
    const still = out.square - pace * nz;
    out.overs = smooth(r);
    this.leads = climbs * way * share;
    out.mixes = way !== 0 && r > -FAR * fast && r < 1 + FAR * fast ? this.leads : 0;
    out.arch = 0;
    if (out.mixes !== 0) {
      this.held = undefined;
      const slope = top.yu / top.zu, long = 1 + slope * slope;
      out.arch = this.sharp(x, over, HAND / (Math.sqrt(long) * top.zu)) * long * Math.sqrt(long);
      this.held = held;
    }
    out.drifts = uT + pace * uZ - pace - cT * out.apart + ((cT * tx + still * nx) / ex) * out.besides;
    out.over = out.overX = out.overY = out.overZ = out.overT = 0;
    if (u !== over && share < 1) {
      // By how much that surface leaves the plane at the place found: its own way, less that of the plane as it goes on and turns.
      const { deep, aside, asideOn, turns01, bend, twist, round, squares } = out, w = climbs * way * share;
      const leaves = (n: number, c: number, s: number, t: number): number => { const turn = turns01 * t - twist * s - bend * c, on = -round * s - twist * c - squares * t; return (n - turn * aside - on * asideOn + (deep * (turn * ty + on * ey)) / ny) / ny; };
      out.over = straight - y - deep / ny;
      out.overX = sX + leaves(nx, cX + w * pX, (1 - (cX + w * pX) * tx) / ex, 0);
      out.overY = -1 + leaves(ny, cY + w * pY, (-(cY + w * pY) * tx) / ex, 0);
      out.overZ = sZ + leaves(nz, cZ + w * pZ, (-(cZ + w * pZ) * tx) / ex, 0);
      out.overT = sT + pace * sZ + leaves(-still, cT + w * (pT + pace * pZ), (-(cT + w * (pT + pace * pZ)) * tx - still * nx) / ex, 1);
    }
  }
  /** How far up the wall the going-over leads in all, m. */
  private leads = 0;

  /** How far `out` can be carried on. The places a hand's width up and down that tell the bend must stay on their side of the round shoulder, of the crest and of the foot. */
  private room(z: number, u: number, out: SteepTouch): void {
    // (The foot runs over the wall's water as the face grows longer or shorter, within the step and along the shore.)
    const { at, lane, curve } = this, off = at.z - lane.zc - curve.off(lane.L), edge = HAND + Math.abs(this.rate.L) / 60 + 0.07 * Math.abs(this.along.L);
    out.upTo = out.downTo = Infinity;
    if (lane.g > 0.02) {
      if (u <= 0) out.downTo = -u - HAND;
      else if (u < lane.L) { out.upTo = lane.top - SHOULDER * (lane.top - lane.low) - at.y - HAND; out.downTo = -off - edge; }
      else out.upTo = off - edge;
    }
    out.inTo = out.outTo = Infinity;
    // Where the one straight above has a say, it must stay on its side of them too.
    if (lane.g > 0.02 && (out.over !== 0 || Math.abs(this.leads) > 0.01)) {
      const { over } = this.found, from = z - lane.zc, foot = curve.off(lane.L);
      if (over <= 0) out.inTo = lane.d - from;
      else if (over < lane.L) { curve.at(curve.shoulderEnd); out.outTo = from - curve.z; out.inTo = foot - from; }
      else out.outTo = from - foot;
    }
    const near = Math.min(out.fades || out.mixes !== 0 || out.lentX > 0 || (out.stacked && out.share < 1) ? NEAR : FAR, TURN / Math.max(1e-3, Math.abs(out.bend), Math.abs(out.round), Math.abs(out.twist)));
    // (Where it stands on the round shoulder already, or so near it that its bend is not its own, it can't be told how it goes on; nor can this surface's height, where that is partly the height of a wave behind which has its shoulder there.)
    const onShoulder = (of: SteepTouch): boolean => of.inTo < 0.5 * HAND || of.outTo < 0.5 * HAND;
    out.within = out.upTo < 0 || out.downTo < 0 || ((out.mixes !== 0 || out.over !== 0) && onShoulder(out)) || (out.stacked && out.lentX > 0 && onShoulder(out.rear!)) ? 0 : near * near;
    out.sideTo = near;
    // Under the top the nearest place may be on the face at once: no nearer than the straight line down from the shoulder's end, for the face is hollow. While that one is no nearer than what
    // sends the contact to the water straight above, nothing of it is felt. Each comes nearer by no more than the point goes.
    const { by, away, straight } = this.found, end = curve.shoulderEnd;
    if (lane.g > 0.02 && away > 0 && by < end) {
      curve.at(end);
      const slope = (curve.H * curve.qu) / curve.zu, off = z - lane.zc - curve.z, down = lane.low + curve.H * curve.q - (straight - this.found.high);
      const far = (down + slope * off) / Math.sqrt(1 + slope * slope), free = Math.max(0, 0.5 * (far - Math.min(away, STEEP_CONTACT.up * Math.abs(this.found.high))));
      out.within = Math.min(out.within, free * free);
    }
    out.upTo = Math.min(out.upTo, near); out.downTo = Math.min(out.downTo, near);
    // At the round shoulder and where the contact turns, only so far that the point stays well over the water: there nothing of it is felt.
    if (out.turns || out.shoulder) { const over = Math.min(FAR, Math.max(0, -out.deep - DRY)); out.within = over * over; out.upTo = out.downTo = out.sideTo = out.inTo = out.outTo = Infinity; }
  }
  /** How that way changes a hand's width up and down the section, for each metre of water: what `bend` found there. */
  private readonly bends = { yuu: 0, zuu: 0, yux: 0, zux: 0, yut: 0, zut: 0 };

  /** The strips of the top kept in this step (for each wave 64 of them, 13 m of shore: a body is not that long) and the sections between them, by slot and place; and the walls these are worked out on, the odd ones and the even. */
  private readonly strips: (TopStrip | undefined)[] = new Array(64 * STEEP_SLOTS).fill(undefined);
  private readonly sides = new Map<number, TopSide>();
  private oddSide?: SteepPatch;
  private evenSide?: SteepPatch;

  /** The wall at a section, at hand. */
  private atSide(side: TopSide, n: number): SteepPatch | undefined {
    const wall = n & 1 ? (this.oddSide ??= new SteepPatch(this.under, this)) : (this.evenSide ??= new SteepPatch(this.under, this));
    return wall.laneAt(side.slot, side.x, TOP_AT, HERE) && wall.onLane() ? wall : undefined;
  }

  /** The section `n` strips along of the wave in `slot`, for this step. */
  private side(slot: number, n: number): TopSide {
    const { sides, steps } = this, key = n * STEEP_SLOTS + slot;
    let side = sides.get(key);
    if (!side) { if (sides.size > 400) sides.clear(); sides.set(key, (side = new TopSide())); }
    if (side.step === steps) return side;
    side.step = steps; side.slot = slot; side.x = n * TOP; side.stretch = 0;
    side.has.fill(0);
    const wall = this.atSide(side, n);
    side.there = wall !== undefined && this.standsAlone(wall, side);
    if (!wall || !side.there) return side;
    side.turning = wall.curve.turning;
    const { own, ownT } = side, { lane, rate } = wall;
    // A wall that comes to a crease within the step is another one before it and after.
    const high = lane.top - lane.low, rises = TOP_AT * (rate.top - rate.low);
    if (STEEP_TOP_HEIGHTS.some((edge) => high - rises > edge !== high + rises > edge)) { side.there = false; return side; }
    own[Own.zc] = lane.zc; own[Own.L] = lane.L; own[Own.g] = lane.g; own[Own.low] = lane.low;
    ownT[Own.zc] = rate.zc; ownT[Own.L] = rate.L; ownT[Own.g] = rate.g; ownT[Own.low] = rate.low;
    own[Own.runs] = Math.max(3, this.halfPace ? rate.c : rate.zc);
    ownT[Own.runs] = 0;
    for (const key of ['L', 'm', 'top', 'low', 'd', 'g'] as const) side.later[key] = lane[key] - TOP_AT * rate[key];
    side.bent.set(side.later);
    side.when = Number.NaN;
    return side;
  }

  /** The water at the foot of a section, `when` s from the middle of the step. */
  private footAt(side: TopSide, when: number): { x: number; z: number } {
    const { own, ownT, foot } = side;
    if (side.when !== when) { side.when = when; this.evenSide!.flowAt(side.x, own[Own.zc] + own[Own.L] + when * (ownT[Own.zc] + ownT[Own.L]), foot, side.slot); }
    return foot;
  }

  /** Whether no other wave moves the water that the kept places come from: where one does, the body is held by both. */
  private standsAlone({ lane, curve }: SteepPatch, { slot, x }: TopSide): boolean {
    const { own } = this, from = lane.zc - TOP_BACK[0] - 0.5, to = lane.zc + curve.shoulderEnd + lane.L;
    if (this.meets) for (let other = 0; other < STEEP_SLOTS; other += 1) {
      if (other !== slot && this.map.laneAt(other, x, own) && own.g > 0 && own.zc - STEEP_BACK < to && own.zc + own.L + STEEP_AHEAD > from) return false;
    }
    return true;
  }

  /** Works out the kept place `k` of the section `n`. */
  private keepSide(side: TopSide, n: number, k: number): void {
    if (side.has[k]) return;
    if (k > TOP_END) this.keepSide(side, n, TOP_END);
    side.has[k] = 1;
    const wall = this.atSide(side, n)!, { at, along, rate, lane, curve } = wall, end = curve.shoulderEnd, { kept } = side, o = k * Side.floats;
    // Behind the crest by metres, on the shoulder by the share of the way, and down the wall about by metres.
    const u = k < TOP_CREST ? -TOP_BACK[k] : k <= TOP_END ? ((k - TOP_CREST) / TOP_ROUND) * end : end + TOP_FACE[k - TOP_END - 1] * side.stretch;
    if (k === TOP_CREST) wall.run(side.x, 1e-4 * end, at, false);
    const { yu: onY, zu: onZ } = at;
    wall.whole(side.x, u, at);
    kept[o + Side.onY] = k === TOP_CREST ? onY : at.yu; kept[o + Side.onZ] = k === TOP_CREST ? onZ : at.zu;
    // (No further than to the foot, which a low wave has within that way: there the wall bends at once.)
    if (k === TOP_END) side.stretch = Math.min(1 / Math.sqrt(at.yu * at.yu + at.zu * at.zu), (0.999 * (lane.L - end)) / TOP_FACE[TOP_FACE.length - 1]);
    kept[o + Side.u] = u; kept[o + Side.y] = at.y; kept[o + Side.z] = at.z; kept[o + Side.yu] = at.yu; kept[o + Side.zu] = at.zu;
    kept[o + Side.ux] = at.levelU - along.zc; kept[o + Side.yx] = at.levelY; kept[o + Side.zx] = at.levelZ;
    kept[o + Side.yt] = at.levelYt; kept[o + Side.zt] = at.levelZt;
    // Where the same share of the way stands at the step's end: it does not go on quite straight, by 0.1 mm where the wave grows fast. (Where the height is partly the sea's own: as that rises.)
    const { later, bent } = side;
    bent.at(u <= 0 ? u : u < lane.L ? (u * later.L) / lane.L : u + later.L - lane.L);
    kept[o + Side.ytt] = curve.w < 1 ? 0 : (2 * (later.low + bent.H * bent.q - at.y + TOP_AT * at.levelYt)) / (TOP_AT * TOP_AT);
    kept[o + Side.ztt] = (2 * (bent.z - curve.z + TOP_AT * (at.levelZt - rate.zc))) / (TOP_AT * TOP_AT);
    // (`shift` told last how the same share of the way goes on with time.)
    kept[o + Side.ut] = wall.levelU - rate.zc;
    const { sea } = wall;
    if (curve.w >= 1) wall.below(side.x, lane.zc + u, wall.offset, sea);
    kept[o + Side.sea] = sea.height + sea.rate * wall.offset;
    kept[o + Side.seaU] = sea.slopeZ;
    kept[o + Side.seaT] = sea.rate + sea.slopeZ * wall.levelU;
  }

  /** The strip of the wave in `slot` at x, for this step. */
  private strip(slot: number, x: number): TopStrip {
    const { strips, steps } = this, n = Math.floor(x / TOP), strip = (strips[(n & 63) * STEEP_SLOTS + slot] ??= new TopStrip());
    if (strip.step === steps && strip.n === n) return strip;
    strip.n = n;
    const a = strip.a = this.side(slot, n), b = strip.b = this.side(slot, n + 1);
    strip.step = steps; strip.x = (n + 0.5) * TOP;
    strip.has.fill(0);
    strip.hasWay.fill(0);
    strip.when = Number.NaN;
    // (Under a newborn wave and one that is all but gone the top is more than half the sea's own, which bends as it likes between the kept places.)
    const least = (side: TopSide): number => side.own[Own.g] - Math.abs(TOP_AT * side.ownT[Own.g]);
    strip.there = a.there && b.there && a.turning === b.turning && Math.min(least(a), least(b)) >= 0.5 * LANE_HEIGHT_FROM;
    for (let k = 0; k < Own.floats; k += 1) {
      strip.own[k] = 0.5 * (a.own[k] + b.own[k]);
      strip.ownX[k] = (b.own[k] - a.own[k]) / TOP;
      strip.ownXX[k] = 0;
      strip.ownT[k] = 0.5 * (a.ownT[k] + b.ownT[k]);
    }
    // The lane's own numbers bend between the two: as it stands in the middle. (On sheets of its own: the lane at hand and its pace are remembered, `had`.)
    const { own: lane, ownRate: rate } = this;
    if (strip.there && this.map.laneAt(slot, strip.x, lane, undefined, this.rates, rate)) {
      const { own: mid } = strip, bends = (k: Own, v: number): void => { strip.ownXX[k] = (8 * (mid[k] - v)) / (TOP * TOP); mid[k] = v; };
      bends(Own.zc, lane.zc + TOP_AT * rate.zc);
      bends(Own.L, lane.L + TOP_AT * rate.L);
      bends(Own.g, lane.g + TOP_AT * rate.g);
      bends(Own.low, lane.low + TOP_AT * rate.low);
      bends(Own.runs, Math.max(3, this.halfPace ? rate.c : rate.zc));
    }
    return strip;
  }

  /** The kept place `k` in the middle of a strip, from those of its two sections. */
  private keep(strip: TopStrip, k: number): void {
    const a = strip.a!, b = strip.b!, { n, kept } = strip, { kept: p } = a, { kept: q } = b, i = k * Side.floats, o = k * Mid.floats;
    this.keepSide(a, n, k);
    this.keepSide(b, n + 1, k);
    strip.has[k] = 1;
    // How each moves on the way from the one side to the other: as the same share of the way does, and by what it goes along the section beside that.
    const on = (q[i + Side.u] - p[i + Side.u]) / TOP, moreA = on - p[i + Side.ux], moreB = on - q[i + Side.ux];
    const yxa = p[i + Side.yx] + p[i + Side.yu] * moreA, zxa = p[i + Side.zx] + p[i + Side.zu] * moreA, yxb = q[i + Side.yx] + q[i + Side.yu] * moreB, zxb = q[i + Side.zx] + q[i + Side.zu] * moreB;
    kept[o + Mid.u] = 0.5 * (p[i + Side.u] + q[i + Side.u]);
    kept[o + Mid.ux] = on;
    kept[o + Mid.y] = 0.5 * (p[i + Side.y] + q[i + Side.y]) + (TOP / 8) * (yxa - yxb);
    kept[o + Mid.z] = 0.5 * (p[i + Side.z] + q[i + Side.z]) + (TOP / 8) * (zxa - zxb);
    kept[o + Mid.yx] = (1.5 * (q[i + Side.y] - p[i + Side.y])) / TOP - 0.25 * (yxa + yxb);
    kept[o + Mid.zx] = (1.5 * (q[i + Side.z] - p[i + Side.z])) / TOP - 0.25 * (zxa + zxb);
    kept[o + Mid.yxx] = (yxb - yxa) / TOP;
    kept[o + Mid.zxx] = (zxb - zxa) / TOP;
    kept[o + Mid.yxxx] = (6 / (TOP * TOP)) * (yxa + yxb - (2 * (q[i + Side.y] - p[i + Side.y])) / TOP);
    kept[o + Mid.zxxx] = (6 / (TOP * TOP)) * (zxa + zxb - (2 * (q[i + Side.z] - p[i + Side.z])) / TOP);
    kept[o + Mid.yu] = 0.5 * (p[i + Side.yu] + q[i + Side.yu]);
    kept[o + Mid.zu] = 0.5 * (p[i + Side.zu] + q[i + Side.zu]);
    kept[o + Mid.onY] = 0.5 * (p[i + Side.onY] + q[i + Side.onY]);
    kept[o + Mid.onZ] = 0.5 * (p[i + Side.onZ] + q[i + Side.onZ]);
    kept[o + Mid.ut] = 0.5 * (p[i + Side.ut] + q[i + Side.ut]);
    kept[o + Mid.yt] = 0.5 * (p[i + Side.yt] + q[i + Side.yt]);
    kept[o + Mid.zt] = 0.5 * (p[i + Side.zt] + q[i + Side.zt]);
    kept[o + Mid.ytt] = 0.5 * (p[i + Side.ytt] + q[i + Side.ytt]);
    kept[o + Mid.ztt] = 0.5 * (p[i + Side.ztt] + q[i + Side.ztt]);
    kept[o + Mid.yxt] = (q[i + Side.yt] - p[i + Side.yt]) / TOP;
    kept[o + Mid.zxt] = (q[i + Side.zt] - p[i + Side.zt]) / TOP;
    kept[o + Mid.less] = 0.5 * (moreA + moreB);
    kept[o + Mid.lessX] = (moreB - moreA) / TOP;
    kept[o + Mid.sea] = 0.5 * (p[i + Side.sea] + q[i + Side.sea]);
    kept[o + Mid.seaU] = 0.5 * (p[i + Side.seaU] + q[i + Side.seaU]);
    kept[o + Mid.seaX] = (q[i + Side.sea] - p[i + Side.sea]) / TOP;
    kept[o + Mid.seaT] = 0.5 * (p[i + Side.seaT] + q[i + Side.seaT]);
  }

  /** The way from the kept place `k` to the next. What bows, over a third place beside the two, but not over the crest nor the shoulder's end. */
  private keepWay(strip: TopStrip, k: number): void {
    const { kept, ways, has } = strip, first = k < TOP_CREST ? 0 : k < TOP_END ? TOP_CREST : TOP_END, last = k < TOP_CREST ? TOP_CREST : k < TOP_END ? TOP_END : TOP_KEPT - 1;
    const third = k > first ? k - 1 : Math.min(k + 2, last), a = k * Mid.floats, b = a + Mid.floats, c = third * Mid.floats, o = k * Way.floats;
    strip.hasWay[k] = 1;
    if (!has[k]) this.keep(strip, k);
    if (!has[k + 1]) this.keep(strip, k + 1);
    if (!has[third]) this.keep(strip, third);
    const wide = kept[b + Mid.u] - kept[a + Mid.u], onA = kept[c + Mid.u] - kept[a + Mid.u], onB = kept[c + Mid.u] - kept[b + Mid.u], y = kept[b + Mid.y] - kept[a + Mid.y], z = kept[b + Mid.z] - kept[a + Mid.z];
    ways[o + Way.fromY] = wide * kept[a + Mid.onY] - y; ways[o + Way.toY] = wide * kept[b + Mid.yu] - y;
    ways[o + Way.fromZ] = wide * kept[a + Mid.onZ] - z; ways[o + Way.toZ] = wide * kept[b + Mid.zu] - z;
    for (let n = 0; n < BOWED.length; n += 1) { const f = BOWED[n]; ways[o + Way.bows + n] = ((wide * (kept[c + f] - kept[b + f])) / onB - kept[b + f] + kept[a + f]) * (wide / onA); }
  }

  /** The kept place `k` at the strip's moment. */
  private keepNow(strip: TopStrip, k: number): void {
    if (!strip.has[k]) this.keep(strip, k);
    const { kept, now, when: t } = strip, m = k * Mid.floats, o = k * Now.floats;
    strip.hasNow[k] = 1;
    now[o + Now.u] = kept[m + Mid.u] + t * kept[m + Mid.ut];
    now[o + Now.ux] = kept[m + Mid.ux];
    now[o + Now.y] = kept[m + Mid.y] + t * (kept[m + Mid.yt] + 0.5 * t * kept[m + Mid.ytt]);
    now[o + Now.y1] = kept[m + Mid.yx] + t * kept[m + Mid.yxt];
    now[o + Now.y2] = 0.5 * kept[m + Mid.yxx];
    now[o + Now.y3] = kept[m + Mid.yxxx] / 6;
    now[o + Now.z] = kept[m + Mid.z] + t * (kept[m + Mid.zt] + 0.5 * t * kept[m + Mid.ztt]);
    now[o + Now.z1] = kept[m + Mid.zx] + t * kept[m + Mid.zxt];
    now[o + Now.z2] = 0.5 * kept[m + Mid.zxx];
    now[o + Now.z3] = kept[m + Mid.zxxx] / 6;
  }

  /** The question at hand: its strip, how far along the shore it lies from the middle of that, and which kept places have been moved there for it. */
  private question = 0;
  private dx = 0;
  private strip0 = new TopStrip();
  private readonly nodeFor = new Float64Array(TOP_KEPT);
  private readonly partFor = new Float64Array(TOP_KEPT);
  /** Of each such place: its water, and where it stands, y and z. */
  private readonly nodes = new Float64Array(TOP_KEPT * 3);
  /** The curve from it to the next: y and z, each by the powers of the share of the way. */
  private readonly parts = new Float64Array(TOP_KEPT * 8);
  private node(k: number): number {
    const o = k * 3, { question, nodeFor } = this;
    if (nodeFor[k] === question) return o;
    nodeFor[k] = question;
    const { strip0: strip, nodes, dx } = this;
    if (!strip.hasNow[k]) this.keepNow(strip, k);
    const { now } = strip, m = k * Now.floats;
    nodes[o] = now[m] + dx * now[m + 1];
    nodes[o + 1] = now[m + 2] + dx * (now[m + 3] + dx * (now[m + 4] + dx * now[m + 5]));
    nodes[o + 2] = now[m + 6] + dx * (now[m + 7] + dx * (now[m + 8] + dx * now[m + 9]));
    return o;
  }
  private part(k: number): number {
    const o = k * 8, { question, partFor } = this;
    if (partFor[k] === question) return o;
    partFor[k] = question;
    const a = this.node(k), b = this.node(k + 1), { strip0: strip, nodes, parts, dx } = this;
    if (!strip.hasWay[k]) this.keepWay(strip, k);
    // How the section runs at both ends was taken in the middle of the strip; the ends' own ways since are shared out evenly between them.
    const { ways, when } = strip, w = k * Way.floats, y0 = nodes[a + 1], z0 = nodes[a + 2], byY = nodes[b + 1] - y0, byZ = nodes[b + 2] - z0;
    const fromY = ways[w + Way.fromY], toY = ways[w + Way.toY], fromZ = ways[w + Way.fromZ], toZ = ways[w + Way.toZ], bowY = dx * ways[w + Way.bows] + when * ways[w + Way.bows + 3], bowZ = dx * ways[w + Way.bows + 1] + when * ways[w + Way.bows + 4];
    parts[o] = y0; parts[o + 1] = byY + fromY - bowY; parts[o + 2] = bowY - 2 * fromY - toY; parts[o + 3] = fromY + toY;
    parts[o + 4] = z0; parts[o + 5] = byZ + fromZ - bowZ; parts[o + 6] = bowZ - 2 * fromZ - toZ; parts[o + 7] = fromZ + toZ;
    return o;
  }
  /** How the place `s` of the way from the kept place `k` to the next changes along the shore, into `asideY` and `asideZ`. */
  private aside(k: number, s: number): void {
    const { strip0: { now, ways }, dx } = this, a = k * Now.floats, b = a + Now.floats, w = k * Way.floats + Way.bows, bow = s * (1 - s), two = 2 * dx, three = 3 * dx * dx;
    const fromY = now[a + Now.y1] + two * now[a + Now.y2] + three * now[a + Now.y3], toY = now[b + Now.y1] + two * now[b + Now.y2] + three * now[b + Now.y3];
    const fromZ = now[a + Now.z1] + two * now[a + Now.z2] + three * now[a + Now.z3], toZ = now[b + Now.z1] + two * now[b + Now.z2] + three * now[b + Now.z3];
    this.asideY = fromY + s * (toY - fromY) - bow * ways[w];
    this.asideZ = fromZ + s * (toZ - fromZ) - bow * ways[w + 1];
  }
  private asideY = 0;
  private asideZ = 0;

  /** Between which kept places the water `u` stands, from `k` on; -1 where the strip doesn't reach. And into `lower` or `upper`: square to the surface there, and where it is. */
  private partOf(u: number, k: number): number {
    const { nodes } = this;
    while (u < nodes[this.node(k)]) if ((k -= 1) < 0) return -1;
    while (u > nodes[this.node(k + 1)]) if ((k += 1) + 1 === TOP_KEPT) return -1;
    return k;
  }
  private squareTo(u: number, k: number, out: { x: number; y: number; z: number; atY: number; atZ: number }): boolean {
    k = this.partOf(u, k);
    if (k < 0) return false;
    const { nodes, parts } = this, o = this.part(k), a = 3 * k, s = (u - nodes[a]) / (nodes[a + 3] - nodes[a]);
    const runY = parts[o + 1] + s * (2 * parts[o + 2] + 3 * s * parts[o + 3]), runZ = parts[o + 5] + s * (2 * parts[o + 6] + 3 * s * parts[o + 7]);
    this.aside(k, s);
    const x = runY * this.asideZ - runZ * this.asideY, size = 1 / Math.sqrt(x * x + runY * runY + runZ * runZ);
    out.x = x * size; out.y = runZ * size; out.z = -runY * size;
    out.atY = parts[o] + s * (parts[o + 1] + s * (parts[o + 2] + s * parts[o + 3]));
    out.atZ = parts[o + 4] + s * (parts[o + 5] + s * (parts[o + 6] + s * parts[o + 7]));
    return true;
  }
  private readonly lower = { x: 0, y: 0, z: 0, atY: 0, atZ: 0 };
  private readonly upper = { x: 0, y: 0, z: 0, atY: 0, atZ: 0 };
  /** The part of the curve the last question was over: the next one is mostly there too. */
  private lastPart = TOP_CREST;

  /**
   * `touch` with `here`, on the kept strip of the wave in `slot` at x; false where the strip doesn't reach far enough to say. `only`: only at the top itself,
   * from half a metre behind the crest to a hand's width below the round shoulder.
   */
  touchTop(slot: number, x: number, y: number, z: number, offset: number, out: SteepTouch, only = false): boolean {
    const strip = this.strip(slot, x);
    if (!strip.there) return false;
    const { nodes, parts } = this, { kept, own, ownX, ownXX, ownT } = strip, C = STEEP_CONTACT, dx = this.dx = x - strip.x, ds = offset - TOP_AT, dxx = 0.5 * dx * dx;
    if (strip.when !== ds) {
      strip.when = ds;
      strip.hasNow.fill(0);
      const a = this.footAt(strip.a!, ds), b = this.footAt(strip.b!, ds);
      strip.footX = 0.5 * (a.x + b.x); strip.footXx = (b.x - a.x) / TOP;
      strip.footZ = 0.5 * (a.z + b.z); strip.footZx = (b.z - a.z) / TOP;
    }
    if (only) {
      const { now, hasNow } = strip, a = TOP_FROM * Now.floats + Now.z, b = TOP_TO * Now.floats + Now.z;
      if (!hasNow[TOP_FROM]) this.keepNow(strip, TOP_FROM);
      if (!hasNow[TOP_TO]) this.keepNow(strip, TOP_TO);
      if (z < now[a] + dx * now[a + 1] || z > now[b] + dx * now[b + 1]) return false;
    }
    this.strip0 = strip;
    this.question += 1;
    // The water straight above or below: the places stand in its order.
    let n = this.lastPart;
    while (z < nodes[this.node(n) + 2]) if ((n -= 1) < 0) return false;
    while (z > nodes[this.node(n + 1) + 2]) if ((n += 1) + 1 === TOP_KEPT) return false;
    this.lastPart = n;
    let o = this.part(n), s = (z - parts[o + 4]) / (nodes[n * 3 + 5] - parts[o + 4]);
    for (let k = 0; k < 8; k += 1) {
      const step = (z - parts[o + 4] - s * (parts[o + 5] + s * (parts[o + 6] + s * parts[o + 7]))) / (parts[o + 5] + s * (2 * parts[o + 6] + 3 * s * parts[o + 7]));
      s = Math.min(1, Math.max(0, s + step));
      if (Math.abs(step) < 1e-4) break;
    }
    const over = nodes[n * 3] + s * (nodes[n * 3 + 3] - nodes[n * 3]), straight = parts[o] + s * (parts[o + 1] + s * (parts[o + 2] + s * parts[o + 3])), high = Math.abs(straight - y);
    // The nearest: from there on both ways, as long as one can be nearer.
    let by = over, least = high * high;
    for (let way = 1; way >= -1; way -= 2) {
      for (let m = way > 0 ? n : n - 1; ; m += way) {
        const from = way > 0 ? m : m + 1;
        let off = 0;
        if (from !== n || way < 0) {
          off = Math.max(0, way * (nodes[this.node(from) + 2] - z));
          if (off * off > least) break;
          const under = y - nodes[from * 3 + 1];
          if (way > 0 && under > 0 && under * under > least) break;
        }
        if (m < 0 || m + 1 >= TOP_KEPT) return false;
        // The whole of this part is as far off as its nearer end stands above or below the point, but for the 5 mm that it can bow past its ends.
        const y1st = nodes[this.node(m) + 1], y2nd = nodes[this.node(m + 1) + 1], apart = Math.max(Math.min(y1st, y2nd) - y, y - Math.max(y1st, y2nd)) - 0.005;
        if (apart > 0 && apart * apart + off * off > least) continue;
        o = this.part(m);
        const y0 = y - parts[o], y1 = parts[o + 1], y2 = parts[o + 2], y3 = parts[o + 3], z0 = z - parts[o + 4], z1 = parts[o + 5], z2 = parts[o + 6], z3 = parts[o + 7];
        const f0 = y0 * y1 + z0 * z1, f1 = (y0 - y1 - y2 - y3) * (y1 + 2 * y2 + 3 * y3) + (z0 - z1 - z2 - z3) * (z1 + 2 * z2 + 3 * z3);
        let t = f0 > 0 ? 1 : 0;
        if (f0 > 0 && f1 < 0) {
          let low = 0, up = 1;
          t = f0 / (f0 - f1);
          for (let k = 0; k < 12; k += 1) {
            const offY = y0 - t * (y1 + t * (y2 + t * y3)), offZ = z0 - t * (z1 + t * (z2 + t * z3)), runY = y1 + t * (2 * y2 + 3 * t * y3), runZ = z1 + t * (2 * z2 + 3 * t * z3), f = offY * runY + offZ * runZ;
            if (f > 0) low = t; else up = t;
            const slope = offY * (2 * y2 + 6 * t * y3) + offZ * (2 * z2 + 6 * t * z3) - runY * runY - runZ * runZ, next = t - f / slope, was = t;
            t = next > low && next < up ? next : 0.5 * (low + up);
            if (Math.abs(t - was) < 1e-4) break;
          }
        }
        const offY = y0 - t * (y1 + t * (y2 + t * y3)), offZ = z0 - t * (z1 + t * (z2 + t * z3)), far = offY * offY + offZ * offZ;
        if (far < least) { least = far; by = nodes[m * 3] + t * (nodes[m * 3 + 3] - nodes[m * 3]); }
      }
    }
    // From here on as `place` and `fill` have it.
    const away = Math.sqrt(least), g = own[Own.g] + ownX[Own.g] * dx + ownXX[Own.g] * dxx + ownT[Own.g] * ds, L = own[Own.L] + ownX[Own.L] * dx + ownXX[Own.L] * dxx + ownT[Own.L] * ds;
    const up = smooth((away / Math.max(1e-9, high) - C.square) / (C.up - C.square)), near = by + (over - by) * up;
    const share = smooth(g / C.share) * smooth(1 + near / C.behind) * smooth(1 - (near - L) / C.ahead) * (1 - smooth((away - C.near) / C.far)), u = over + share * (near - over);
    const m = this.partOf(u, n);
    if (m < 0) return false;
    o = this.part(m);
    const a = this.node(m), b = this.node(m + 1), i = m * Mid.floats, j = i + Mid.floats, wide = nodes[b] - nodes[a], r = (u - nodes[a]) / wide, q = 1 - r;
    const runY = parts[o + 1] + r * (2 * parts[o + 2] + 3 * r * parts[o + 3]), runZ = parts[o + 5] + r * (2 * parts[o + 6] + 3 * r * parts[o + 7]);
    const placeY = parts[o] + r * (parts[o + 1] + r * (parts[o + 2] + r * parts[o + 3])), placeZ = parts[o + 4] + r * (parts[o + 5] + r * (parts[o + 6] + r * parts[o + 7]));
    const { ways } = strip, bow = r * q, w = m * Way.floats + Way.bows;
    this.aside(m, r);
    const { asideY: besideY, asideZ: besideZ } = this;
    let nx = runY * besideZ - runZ * besideY, ny = runZ, nz = -runY;
    const size = 1 / Math.sqrt(nx * nx + ny * ny + nz * nz);
    nx *= size; ny *= size; nz *= size;
    const square = (q * (kept[i + Mid.yt] + dx * kept[i + Mid.yxt] + ds * kept[i + Mid.ytt]) + r * (kept[j + Mid.yt] + dx * kept[j + Mid.yxt] + ds * kept[j + Mid.ytt]) - bow * ways[w + 3]) * ny + (q * (kept[i + Mid.zt] + dx * kept[i + Mid.zxt] + ds * kept[i + Mid.ztt]) + r * (kept[j + Mid.zt] + dx * kept[j + Mid.zxt] + ds * kept[j + Mid.ztt]) - bow * ways[w + 4]) * nz;
    out.stacked = false;
    out.above = 1 - share * (1 - up);
    out.sourceX = x;
    out.sourceZ = own[Own.zc] + ownX[Own.zc] * dx + ownXX[Own.zc] * dxx + ownT[Own.zc] * ds + u;
    out.sourceY = q * q * (1 + 2 * r) * kept[i + Mid.sea] + r * r * (3 - 2 * r) * kept[j + Mid.sea] + r * q * (kept[j + Mid.u] - kept[i + Mid.u]) * (q * kept[i + Mid.seaU] - r * kept[j + Mid.seaU])
      + dx * (q * kept[i + Mid.seaX] + r * kept[j + Mid.seaX]) + ds * (q * kept[i + Mid.seaT] + r * kept[j + Mid.seaT]);
    out.share = share;
    out.moved = smooth(g / 0.1) * smooth((u + STEEP_BACK) / 3) * smooth((L + STEEP_AHEAD - u) / 4);
    out.y = placeY;
    out.z = placeZ;
    const deep = out.deep = (placeY - y) * ny + (placeZ - z) * nz;
    out.surfaceY = y + (1 - share) * (straight - y) + share * deep * ny;
    out.normalX = nx; out.normalY = ny; out.normalZ = nz;
    out.square = square;
    // Along the crest, by the same share of the way; and up the wall, square to that.
    const less = (q * (kept[i + Mid.less] + dx * kept[i + Mid.lessX]) + r * (kept[j + Mid.less] + dx * kept[j + Mid.lessX]) - bow * ways[w + 2]) / wide, levelY = besideY - runY * less, levelZ = besideZ - runZ * less, along = Math.sqrt(1 + levelY * levelY + levelZ * levelZ), ex = 1 / along, ey = levelY / along, ez = levelZ / along;
    let tx = ny * ez - nz * ey, ty = nz * ex - nx * ez, tz = nx * ey - ny * ex;
    if (tz > 0) { tx = -tx; ty = -ty; tz = -tz; }
    const c = own[Own.runs] + ownX[Own.runs] * dx + ownXX[Own.runs] * dxx, inX = strip.footX + strip.footXx * dx, inZ = strip.footZ + strip.footZx * dx - c;
    const flat = Math.sqrt(ex * ex + ez * ez), slide = (inX * ex + inZ * ez) / flat, slowest = (this.halfPace ? C.leastHalf : C.least) * c;
    const energy = inX * inX + inZ * inZ - slide * slide - 2 * G * (placeY - own[Own.low] - ownX[Own.low] * dx - ownXX[Own.low] * dxx - ownT[Own.low] * ds), climbs = Math.sqrt(Math.max(slowest * slowest, energy)), extra = square - c * nz;
    out.flowX = slide * ex + climbs * tx + extra * nx;
    out.flowY = slide * ey + climbs * ty + extra * ny;
    out.flowZ = c + slide * ez + climbs * tz + extra * nz;
    // The bend, over the same water a hand's width down and up.
    const { lower, upper } = this, hand = (HAND * wide) / Math.sqrt(runY * runY + runZ * runZ);
    if (!this.squareTo(u + hand, m, lower) || !this.squareTo(u - hand, m, upper)) return false;
    const bx = upper.x - lower.x, bendY = upper.y - lower.y, bz = upper.z - lower.z, wayY = upper.atY - lower.atY, wayZ = upper.atZ - lower.atZ, way = wayY * ty + wayZ * tz;
    const bend = way > 1e-6 ? -(bx * tx + bendY * ty + bz * tz - ((bx * ex + bendY * ey + bz * ez) * (wayY * ey + wayZ * ez)) / way) / way : 0, turn = climbs * climbs * bend;
    out.bend = bend;
    out.accelX = -G * ty * tx + turn * nx;
    out.accelY = -G * ty * ty + turn * ny;
    out.accelZ = -G * ty * tz + turn * nz;
    out.buoyancy = Math.max(0, ny + turn / G);
    return true;
  }

  /** The end of `fill`: the sea at the source, where it is not known yet. */
  private close(out: SteepTouch, known: boolean): void {
    this.held = undefined;
    if (known || out.stacked) return;
    this.below(out.sourceX, out.sourceZ, this.offset, this.sea);
    this.source(out);
  }

  /** What `below` just told, as the sea at the source. */
  private source(out: SteepTouch): void {
    const { sea } = this;
    out.sourceY = sea.height + sea.rate * this.offset;
    out.sourceSlopeX = sea.slopeX; out.sourceSlopeZ = sea.slopeZ; out.sourceRate = sea.rate;
  }

  /** The wall's bend at the place `at`, and what follows from it: `fill`'s last part. (tx, ty, tz) is up the wall, `q` the water's speed that way. */
  private bend(x: number, u: number, tx: number, ty: number, tz: number, q: number, out: SteepTouch, here: boolean): void {
    // Over a hand's width up and down the section: how fast "square to it" turns on the way up the wall, on both and on each. The section lies
    // across the shore and the crest not along it: the two ends stand a little apart along the crest too, and that part of the turn is not the bend's.
    const { at, low } = this, { normalX: nx, normalY: ny, normalZ: nz, alongX: ex, alongY: ey, alongZ: ez } = out, h = HAND / Math.sqrt(at.yu * at.yu + at.zu * at.zu);
    this.whole(x, u + h, low, here ? ALONG : BOTH);
    let mx = low.yu * low.zx - low.zu * low.yx, one = 1 / Math.sqrt(mx * mx + low.zu * low.zu + low.yu * low.yu);
    const x1 = mx * one, up1 = low.zu * one, on1 = -low.yu * one, y1 = low.y, z1 = low.z, yt1 = low.yt, zt1 = low.zt, levelY1 = low.levelY, levelZ1 = low.levelZ, yu1 = low.yu, zu1 = low.zu, yx1 = low.yx, zx1 = low.zx;
    this.whole(x, u - h, low, here ? ALONG : BOTH);
    if (!here) {
      const { bends } = this, by = 0.5 / h;
      bends.yuu = by * (yu1 - low.yu); bends.zuu = by * (zu1 - low.zu); bends.yux = by * (yx1 - low.yx); bends.zux = by * (zx1 - low.zx); bends.yut = by * (yt1 - low.yt); bends.zut = by * (zt1 - low.zt);
    }
    mx = low.yu * low.zx - low.zu * low.yx; one = 1 / Math.sqrt(mx * mx + low.zu * low.zu + low.yu * low.yu);
    const dx = mx * one - x1, dy = low.zu * one - up1, dz = -low.yu * one - on1, wayY = low.y - y1, wayZ = low.z - z1, way = wayY * ty + wayZ * tz;
    let bend = 0;
    out.bendUp = out.bendDown = out.turns01 = out.twist = out.bends = out.veers = 0;
    this.leans = way > 1e-6 ? (wayY * ey + wayZ * ez) / way : 0;
    if (way > 1e-6) {
      const twist = out.twist = -(dx * ex + dy * ey + dz * ez) / way, first = (at.y - y1) * ty + (at.z - z1) * tz;
      bend = -(dx * tx + dy * ty + dz * tz + twist * (wayY * ey + wayZ * ez)) / way;
      out.bendUp = out.bendDown = bend;
      if (first > 0.2 * way && first < 0.8 * way) {
        out.bendDown = -((nx - x1) * tx + (ny - up1) * ty + (nz - on1) * tz + twist * ((at.y - y1) * ey + (at.z - z1) * ez)) / first;
        out.bendUp = (bend * way - out.bendDown * first) / (way - first);
      }
      // At one place of the wall, not at one and the same water: that slides along it, and meets another tilt where the wall bends.
      if (!here) {
        out.veers = (veer(low.levelY, low.levelZ, out) - veer(levelY1, levelZ1, out)) / way;
        const { pace } = out, inZ = at.zt - pace;
        out.turns01 = bend * (at.yt * ty + inZ * tz) + twist * (at.yt * ey + inZ * ez) - ((low.yt - yt1) * ny + (low.zt - zt1) * nz) / way;
        // Its bend changes as the three places move square to the wall, each at its own speed.
        const square = at.yt * ny + inZ * nz, below = yt1 * up1 + (zt1 - pace) * on1, over = low.yt * low.zu * one - (low.zt - pace) * low.yu * one;
        if (first > 0.2 * way && first < 0.8 * way) out.bends = (2 * ((over - square) / (way - first) - (square - below) / first)) / way + bend * bend * square;
      }
    }
    out.bend = bend;
    // Up the wall the water slows by gravity's part along it; square to it, it turns with the bend.
    const turn = q * q * bend;
    out.accelX = -G * ty * tx + turn * nx;
    out.accelY = -G * ty * ty + turn * ny;
    out.accelZ = -G * ty * tz + turn * nz;
    out.buoyancy = Math.max(0, ny + turn / G);
  }

  /**
   * What the wave behind says to the body whose water is `u` m ahead of the crest at hand, as deep under its surface there as here: into `out.rear`. Where there
   * is one, the place `at` is worked out again as that one's surface lies under the body: what is held square to a wall must not be held level a step further on.
   * `known`: what lies under the place is at hand (`fill`), for its height is partly that one's; else it is asked here, and nothing of the place hangs on it.
   */
  private hold(x: number, y: number, z: number, u: number, { straight, share }: Found, out: SteepTouch, here: boolean, known: boolean): boolean {
    const { at, sea, offset } = this, from = this.lane.zc + u, rear = (this.rear ??= new SteepPatch(this.under, this));
    if (!rear.top(x, from, offset, here ? HERE : ALL, this.slot)) return false;
    const nx = at.yu * at.zx - at.zu * at.yx, size = Math.sqrt(nx * nx + at.zu * at.zu + at.yu * at.yu), ny = at.zu / size;
    const deep = (at.y - y) * ny - ((at.z - z) * at.yu) / size;
    if (!known) { this.below(x, from, offset, sea); this.source(out); }
    // (The wave behind is at that place itself: asking for the height has left it there.)
    rear.fill(x, out.sourceY - (1 - share) * (straight - y) - share * deep * ny, from, (out.rear ??= emptyTouch()), here);
    this.held = out.rear;
    if (known) this.whole(x, u, at, BOTH, true);
    return true;
  }

  /**
   * Puts what `touch` found into a sample that holds the sea's own water at the source, at the same depth under its surface.
   * Its bed, its air, its breaking and its depth stay as they are.
   */
  apply(touch: SteepTouch, out: WaterSample): void {
    const { share, normalX: nx, normalY: ny, normalZ: nz, stacked } = touch;
    // The wave behind first, then this one over it: by its share it holds the body, and the rest is held as it was.
    if (stacked) this.apply(touch.rear!, out);
    const surfaceY = stacked ? touch.surfaceY + (1 - share) * (out.surfaceY - touch.sourceY) : touch.surfaceY;
    out.waterDepth += surfaceY - out.surfaceY;
    out.surfaceY = surfaceY;
    out.normalX = nx;
    out.normalY = ny;
    out.normalZ = nz;
    out.slopeX = -nx / ny;
    out.slopeZ = -nz / ny;
    // The sea's own flow, turned so that square to the moved surface it moves as the surface does; then the wall's.
    const miss = (touch.square - (out.flowX * nx + out.flowY * ny + out.flowZ * nz)) * touch.moved;
    out.flowX += miss * nx + share * (touch.flowX - out.flowX - miss * nx);
    out.flowY += miss * ny + share * (touch.flowY - out.flowY - miss * ny);
    out.flowZ += miss * nz + share * (touch.flowZ - out.flowZ - miss * nz);
    if (share > 0) {
      const rest = stacked && out.flowAccelX !== undefined ? 1 - share : 0;
      out.flowAccelX = share * touch.accelX + (rest && rest * out.flowAccelX!);
      out.flowAccelY = share * touch.accelY + (rest && rest * out.flowAccelY!);
      out.flowAccelZ = share * touch.accelZ + (rest && rest * out.flowAccelZ!);
      // The sea holds a thing up along its tilt: 1 / ny along the surface's normal. The wall by what its water weighs.
      out.buoyancyNormal = (stacked && out.buoyancyNormal !== undefined ? (1 - share) * out.buoyancyNormal : (1 - share) / ny) + share * touch.buoyancy;
    }
  }

  /**
   * The lanes `seconds` from now, as a surfer can know them: every lane's numbers go on as they go now, its place with the wall's own
   * travel, and its share as the white runs. Into `out` (`STEEP_FLOATS`).
   */
  ahead(seconds: number, out: Float64Array): Float64Array {
    const { now, before, dt } = this, lane = emptyLane();
    out.set(now);
    for (let slot = 0; slot < STEEP_SLOTS; slot += 1) {
      const count = this.map.count(slot), head = slot * STEEP_SLOT_FLOATS;
      if (!(count > 0)) continue;
      let old = -1;
      if (dt > 0) for (let s = 0; s < STEEP_SLOTS; s += 1) if (this.was.count(s) > 0 && before[s * STEEP_SLOT_FLOATS + 6] === now[head + 6]) old = s * STEEP_SLOT_FLOATS;
      const speed = old < 0 ? 0 : (now[head + 4] - before[old + 4]) / dt, move = speed * seconds;
      let from = Infinity, to = -Infinity;
      for (let n = 0; n < count; n += 1) {
        const o = head + STEEP_HEAD + n * STEEP_LANE_STRIDE, x = now[head] + STEEP_LANE_SPACING * n, k = old < 0 ? -1 : Math.round((x - before[old]) / STEEP_LANE_SPACING);
        if (k >= 0 && k < before[old + 1]) for (let i = 0; i < STEEP_LANE_STRIDE; i += 1) out[o + i] += ((now[o + i] - before[old + STEEP_HEAD + k * STEEP_LANE_STRIDE + i]) / dt) * seconds;
        else out[o] += now[o + 7] * seconds;
        out[o + 6] = this.map.laneAt(slot, x - move, lane) ? lane.g : 0;
        from = Math.min(from, out[o]);
        to = Math.max(to, out[o] + out[o + 1]);
      }
      out[head + 2] = from - STEEP_BACK;
      out[head + 3] = to + STEEP_AHEAD;
      out[head + 4] += move;
    }
    return out;
  }
}
