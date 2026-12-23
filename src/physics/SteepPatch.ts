/**
 * The Canyon's steep face as a body feels it (`?canyonFace=steep`, step 3a; `docs/research/canyon-steep-2026-12-23/`): the
 * surface of `SteepMap`, the one that is drawn, and the water on it. It knows no sea of its own. What it needs of one is
 * `SteepUnder`: the simulated sea, or a recorded wave (`src/dev/steepWave.ts`).
 *
 * **The surface.** A place on it is a place of the sea's own water: at x, `u` m ahead of the wave's own crest. The map says
 * where that water stands. Its slope, its bend and its movement are all taken from that one blended surface, so they agree
 * with the picture wherever the shape is only partly there.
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
import { STEEP_AHEAD, STEEP_BACK, STEEP_HEAD, STEEP_LANE_SPACING, STEEP_LANE_STRIDE, STEEP_SLOTS, STEEP_SLOT_FLOATS, SteepCurve, SteepMap, emptyLane, smooth, type SteepLane } from '../wave/steepMap';
import type { WaterSample } from './SurfWater';

const G = 9.81;

/** The sea's own surface at one of its own places: its height, m, its tilt, and how fast it rises, m/s. */
export interface SteepUnderPoint { height: number; slopeX: number; slopeZ: number; rate: number }

/** The sea the wall stands in, at its own places and at the step's own moment. */
export interface SteepUnder {
  surface(x: number, z: number, out: SteepUnderPoint): void;
  /** The mean flow under the surface, m/s. */
  flow(x: number, z: number, out: { x: number; z: number }): void;
}

/** The contact's rules. */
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
  /** Its speed up the wall as the wave sees it, m/s, the wave's pace, m/s, and the wall's bend there, 1/m (+ where it is hollow). */
  up: number;
  pace: number;
  bend: number;
}

export const emptyTouch = (): SteepTouch => ({
  sourceX: 0, sourceZ: 0, share: 0, moved: 0, surfaceY: 0, sourceY: 0, y: 0, z: 0, deep: 0, normalX: 0, normalY: 1, normalZ: 0, moveY: 0, moveZ: 0, square: 0,
  flowX: 0, flowY: 0, flowZ: 0, accelX: 0, accelY: 0, accelZ: 0, buoyancy: 1, up: 0, pace: 0, bend: 0,
});

/** A place on the drawn surface with its slopes: along shore (the same water's; and along the crest, `level`), up and down the section, and with time. */
interface Place { u: number; y: number; z: number; yu: number; zu: number; yx: number; zx: number; levelY: number; levelZ: number; yt: number; zt: number }
const emptyPlace = (): Place => ({ u: 0, y: 0, z: 0, yu: 0, zu: 1, yx: 0, zx: 0, levelY: 0, levelZ: 0, yt: 0, zt: 0 });

/** Places of the section that a search starts from, as shares of the way: behind the crest, up the face, and ahead of the foot. */
const START_BACK = [-STEEP_BACK, -6, -3, -1.2, -0.4];
const START_FACE = [0, 0.02, 0.05, 0.1, 0.17, 0.25, 0.34, 0.44, 0.55, 0.67, 0.8, 0.92];
const START_AHEAD = [0, 1, 2.5, 5, 8, STEEP_AHEAD];
const STARTS = START_BACK.length + START_FACE.length + START_AHEAD.length;
interface Starts { u: Float64Array; y: Float64Array; z: Float64Array; yu: Float64Array; zu: Float64Array }
const emptyStarts = (): Starts => ({ u: new Float64Array(STARTS), y: new Float64Array(STARTS), z: new Float64Array(STARTS), yu: new Float64Array(STARTS), zu: new Float64Array(STARTS) });

export class SteepPatch {
  readonly map: SteepMap;
  private readonly now: Float64Array;
  private readonly before: Float64Array;
  private readonly was: SteepMap;
  private dt = 0;

  private readonly lane = emptyLane();
  private readonly along = emptyLane();
  private readonly rate = emptyLane();
  private readonly own = emptyLane();
  private readonly curve = new SteepCurve();
  private readonly other = new SteepCurve();
  private readonly sea: SteepUnderPoint = { height: 0, slopeX: 0, slopeZ: 0, rate: 0 };
  private readonly foot = { x: 0, z: 0 };
  private readonly at = emptyPlace();
  private readonly low = emptyPlace();
  /** The starting places of the section at hand: `u`, height, z from the own crest, and how the section runs there, up and forward, a metre of `u`. */
  private readonly start = emptyStarts();
  /** The sections of this step, one every half metre along the shore, by slot and place. */
  private readonly sections = new Map<number, { step: number; at: Starts }>();
  private steps = 0;
  private slot = 0;
  private offset = 0;
  /** What `shift` found, m per m or m/s. */
  private levelY = 0;
  private levelZ = 0;
  private changeY = 0;
  private changeZ = 0;
  /** What `nearest` found: `u`, and how far it is, m. */
  private by = 0;
  private away = 0;

  constructor(private readonly under: SteepUnder) {
    const floats = STEEP_SLOTS * STEEP_SLOT_FLOATS;
    this.now = new Float64Array(floats);
    this.before = new Float64Array(floats);
    this.map = new SteepMap(this.now);
    this.was = new SteepMap(this.before);
  }

  /** The lanes of a new step, `dt` s after the last one's. The first step, and one after a jump (`dt` 0), knows no change of shape. */
  step(lanes: ArrayLike<number>, dt: number): void {
    this.before.set(this.now);
    this.now.set(lanes as ArrayLike<number>);
    this.dt = dt;
    this.steps += 1;
    if (this.sections.size > 400) this.sections.clear();
  }

  /** The lanes `lanes` and how they stood `dt` s earlier, both given. */
  set(lanes: ArrayLike<number>, before: ArrayLike<number>, dt: number): void {
    this.now.set(lanes as ArrayLike<number>);
    this.before.set(before as ArrayLike<number>);
    this.dt = dt;
    this.steps += 1;
    if (this.sections.size > 400) this.sections.clear();
  }

  get live(): boolean { return this.map.live; }

  /** The wave's lane at x, how it changes along the shore and with time, moved on by `offset` s. */
  private laneAt(slot: number, x: number, offset: number): boolean {
    const { lane, along, rate, now, before, dt } = this;
    if (!this.map.laneAt(slot, x, lane, along) || !(lane.g > 0)) return false;
    let known = false;
    if (dt > 0) {
      const id = now[slot * STEEP_SLOT_FLOATS + 6];
      for (let s = 0; s < STEEP_SLOTS && !known; s += 1) if (before[s * STEEP_SLOT_FLOATS + 1] > 0 && before[s * STEEP_SLOT_FLOATS + 6] === id) known = this.was.laneAt(s, x, rate);
    }
    if (known) {
      rate.zc = (lane.zc - rate.zc) / dt;
      rate.L = (lane.L - rate.L) / dt;
      rate.m = (lane.m - rate.m) / dt;
      rate.top = (lane.top - rate.top) / dt;
      rate.low = (lane.low - rate.low) / dt;
      rate.d = (lane.d - rate.d) / dt;
      rate.g = (lane.g - rate.g) / dt;
    } else {
      rate.zc = lane.c;
      rate.L = rate.m = rate.top = rate.low = rate.d = rate.g = 0;
    }
    if (offset !== 0) {
      lane.zc += rate.zc * offset;
      lane.L += rate.L * offset;
      lane.m += rate.m * offset;
      lane.top += rate.top * offset;
      lane.low += rate.low * offset;
      lane.d += rate.d * offset;
      lane.g += rate.g * offset;
    }
    this.offset = offset;
    this.slot = slot;
    if (!(lane.g > 0)) return false;
    this.curve.set(lane);
    return true;
  }

  /** The water `u` m ahead of the own crest: where it stands, and how the section runs there. The sea is asked only where the height is partly its own. */
  private run(x: number, u: number, out: Place, curve = this.curve, lane = this.lane): void {
    const { sea } = this, { H } = curve;
    curve.at(u);
    const { w } = curve, own = lane.low + H * curve.q;
    out.u = u;
    out.z = lane.zc + curve.z;
    out.zu = curve.zu;
    if (w >= 1) { out.y = own; out.yu = H * curve.qu; return; }
    this.under.surface(x, lane.zc + u, sea);
    const height = sea.height + sea.rate * this.offset;
    out.y = height + w * (own - height);
    out.yu = (1 - w) * sea.slopeZ + w * H * curve.qu + curve.wu * (own - height);
  }

  /** `run`, with how the same water's place changes along the shore and with time. */
  private whole(x: number, u: number, out: Place): void {
    this.run(x, u, out);
    const { sea, curve } = this, w = curve.w;
    this.shift(this.along, w < 1 ? sea.slopeX : 0, out);
    out.yx = this.changeY; out.zx = this.changeZ;
    out.levelY = this.levelY; out.levelZ = this.levelZ;
    this.shift(this.rate, w < 1 ? sea.rate : 0, out);
    out.yt = this.changeY; out.zt = this.changeZ;
  }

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
    this.changeY = y - dz * at.yu;
    this.changeZ = this.levelZ - dz * at.zu;
  }

  /** Whether the map moves the water at the place z; and the search's starting places at x, straight between the two sections kept beside it. */
  private section(x: number, z: number): boolean {
    const { lane, start } = this;
    if (z <= lane.zc - STEEP_BACK || z >= lane.zc + lane.L + STEEP_AHEAD) return false;
    const n = Math.floor(2 * x), t = 2 * x - n, a = this.kept(n), b = this.kept(n + 1);
    const { u, y, z: zs, yu, zu } = start;
    for (let i = 0; i < STARTS; i += 1) {
      u[i] = a.u[i] + t * (b.u[i] - a.u[i]);
      y[i] = a.y[i] + t * (b.y[i] - a.y[i]);
      zs[i] = a.z[i] + t * (b.z[i] - a.z[i]);
      yu[i] = a.yu[i] + t * (b.yu[i] - a.yu[i]);
      zu[i] = a.zu[i] + t * (b.zu[i] - a.zu[i]);
    }
    return true;
  }

  /** The section at `n` half metres along the shore at the step's own moment, worked out once a step. */
  private kept(n: number): Starts {
    const { sections, own, other, low, offset } = this, key = n * STEEP_SLOTS + this.slot;
    let section = sections.get(key);
    if (!section) sections.set(key, (section = { step: -1, at: emptyStarts() }));
    const { at } = section;
    if (section.step === this.steps) return at;
    section.step = this.steps;
    // Beside the last lane there is none to ask: the one at hand stands in.
    if (!this.map.laneAt(this.slot, n / 2, own)) Object.assign(own, this.lane);
    other.set(own);
    this.offset = 0;
    let k = 0;
    for (const u of START_BACK) at.u[k++] = u;
    for (const s of START_FACE) at.u[k++] = s * own.L;
    for (const u of START_AHEAD) at.u[k++] = own.L + u;
    for (let i = 0; i < STARTS; i += 1) { this.run(n / 2, at.u[i], low, other, own); at.y[i] = low.y; at.z[i] = low.z - own.zc; at.yu[i] = low.yu; at.zu[i] = low.zu; }
    this.offset = offset;
    return at;
  }

  /** The water that stands straight above or below z: `u`. */
  private above(z: number): number {
    const { lane, curve, start: { u: startU, z: startZ } } = this, from = z - lane.zc;
    let i = 0;
    while (i < STARTS - 2 && startZ[i + 1] < from) i += 1;
    // The map keeps the order of the water, so one place is the only one: a slope at a time, held between two places it lies between.
    let a = -STEEP_BACK, b = lane.L + STEEP_AHEAD;
    let u = startU[i] + (startU[i + 1] - startU[i]) * Math.min(1, Math.max(0, (from - startZ[i]) / Math.max(1e-9, startZ[i + 1] - startZ[i])));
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

  /** The nearest water to (y, z) in the section: `u` into `by`, and how far it is, m. */
  private nearest(x: number, y: number, z: number): void {
    const { lane, low } = this, { u, y: ys, z: zs, yu, zu } = this.start, from = z - lane.zc;
    const way = (n: number): number => (ys[n] - y) * yu[n] + (zs[n] - from) * zu[n];
    let last = way(0);
    this.away = Infinity;
    this.by = last >= 0 ? u[0] : u[STARTS - 1];
    // Between two starting places the distance has a least where it falls at the first and grows at the second.
    for (let n = 0; n < STARTS - 1; n += 1) {
      const next = way(n + 1);
      if (last < 0 && next >= 0) {
        const at = this.least(x, y, z, n), away = Math.hypot(low.y - y, low.z - z);
        if (away < this.away) { this.away = away; this.by = at; }
      }
      last = next;
    }
    if (this.away === Infinity) { this.run(x, this.by, low); this.away = Math.hypot(low.y - y, low.z - z); }
  }

  /** The least distance near the starting place `n`: where the way to the point is square to the section. `low` is left there. */
  private least(x: number, y: number, z: number, n: number): number {
    const { start: { u: startU }, low } = this;
    const side = (u: number): number => { this.run(x, u, low); return (low.y - y) * low.yu + (low.z - z) * low.zu; };
    let l = n, r = n + 1, a = startU[l], b = startU[r], fa = side(a), fb = side(b);
    while (fa >= 0 && l > 0) { b = a; fb = fa; l -= 1; a = startU[l]; fa = side(a); }
    while (fb <= 0 && r < STARTS - 1) { a = b; fa = fb; r += 1; b = startU[r]; fb = side(b); }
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

  /** Whether anything of the wave in `slot` can reach the place z. */
  private reaches(slot: number, z: number): boolean {
    const { now } = this, head = slot * STEEP_SLOT_FLOATS;
    return now[head + 1] > 0 && z > now[head + 2] - 1 && z < now[head + 3] + 1;
  }

  /** Where the water at (x, z) stands in the sea's own field, z; the same place where the sea is its own. */
  sourceAt(x: number, z: number): number {
    for (let slot = 0; slot < STEEP_SLOTS; slot += 1) {
      if (this.reaches(slot, z) && this.laneAt(slot, x, 0) && this.section(x, z)) return this.lane.zc + this.above(z);
    }
    return z;
  }

  /** The surface at (x, z), m, `offset` s from the step's moment; NaN where the sea is its own. */
  heightAt(x: number, z: number, offset = 0): number {
    for (let slot = 0; slot < STEEP_SLOTS; slot += 1) {
      if (!this.reaches(slot, z) || !this.laneAt(slot, x, offset) || !this.section(x, z)) continue;
      this.run(x, this.above(z), this.at);
      return this.at.y;
    }
    return Number.NaN;
  }

  /** The wall as the point (x, y, z) finds it, `offset` s from the step's moment; false where the sea is its own. */
  touch(x: number, y: number, z: number, offset: number, out: SteepTouch): boolean {
    for (let slot = 0; slot < STEEP_SLOTS; slot += 1) {
      if (!this.reaches(slot, z) || !this.laneAt(slot, x, offset) || !this.section(x, z)) continue;
      this.fill(x, y, z, out);
      return true;
    }
    return false;
  }

  private fill(x: number, y: number, z: number, out: SteepTouch): void {
    const { lane, at, foot } = this, C = STEEP_CONTACT;
    const over = this.above(z);
    this.run(x, over, at);
    const straight = at.y;
    let share = smooth(lane.g / C.share), u = over;
    if (share > 0) {
      this.nearest(x, y, z);
      const { by, away } = this;
      const near = by + (over - by) * smooth((away / Math.max(1e-9, Math.abs(straight - y)) - C.square) / (C.up - C.square));
      share *= smooth(1 + near / C.behind) * smooth(1 - (near - lane.L) / C.ahead) * (1 - smooth((away - C.near) / C.far));
      u = over + share * (near - over);
    }
    this.whole(x, u, at);
    // Square to the surface: across its two tangents, (1, yx, zx) along the shore and (0, yu, zu) toward the beach.
    let nx = at.yu * at.zx - at.zu * at.yx, ny = at.zu, nz = -at.yu;
    const size = Math.hypot(nx, ny, nz);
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
    // The wall's own travel at this place along the shore. (The lane's `c` follows the middle of the face and lags where the wave speeds up: by 2 m/s on Big.)
    const c = Math.max(3, this.rate.zc);
    out.pace = c;
    // Along the crest, in the surface (always the same way ahead of it); and up the wall, square to that.
    const along = Math.hypot(1, at.levelY, at.levelZ), ex = 1 / along, ey = at.levelY / along, ez = at.levelZ / along;
    let tx = ny * ez - nz * ey, ty = nz * ex - nx * ez, tz = nx * ey - ny * ex;
    if (tz > 0) { tx = -tx; ty = -ty; tz = -tz; }
    // The water that comes at the foot, as the wave sees it.
    this.under.flow(x, lane.zc + lane.L, foot);
    const inX = foot.x, inZ = foot.z - c, slide = (inX * ex + inZ * ez) / Math.hypot(ex, ez);
    const q = Math.sqrt(Math.max((C.least * c) ** 2, inX * inX + inZ * inZ - slide * slide - 2 * G * (at.y - lane.low)));
    out.up = q;
    const extra = moves - c * nz;
    out.flowX = slide * ex + q * tx + extra * nx;
    out.flowY = slide * ey + q * ty + extra * ny;
    out.flowZ = c + slide * ez + q * tz + extra * nz;
    // The bend, over a hand's width up and down the section: how fast "square to it" turns on the way up.
    const h = 0.05 / Math.hypot(at.yu, at.zu), low = this.low;
    this.run(x, u + h, low);
    const s1 = Math.hypot(low.yu, low.zu), y1 = low.y, z1 = low.z, ny1 = low.zu / s1, nz1 = -low.yu / s1;
    this.run(x, u - h, low);
    const s2 = Math.hypot(low.yu, low.zu), ny2 = low.zu / s2, nz2 = -low.yu / s2;
    const way = (low.y - y1) * ty + (low.z - z1) * tz;
    const bend = way > 1e-6 ? -((ny2 - ny1) * ty + (nz2 - nz1) * tz) / way : 0;
    out.bend = bend;
    // Up the wall the water slows by gravity's part along it; square to it, it turns with the bend.
    const turn = q * q * bend;
    out.accelX = -G * ty * tx + turn * nx;
    out.accelY = -G * ty * ty + turn * ny;
    out.accelZ = -G * ty * tz + turn * nz;
    out.buoyancy = Math.max(0, ny + turn / G);
    // The sea's own height at the source, for whoever reads the sea there.
    this.under.surface(x, out.sourceZ, this.sea);
    out.sourceY = this.sea.height + this.sea.rate * this.offset;
  }

  /**
   * Puts what `touch` found into a sample that holds the sea's own water at the source, at the same depth under its surface.
   * Its bed, its air, its breaking and its depth stay as they are.
   */
  apply(touch: SteepTouch, out: WaterSample): void {
    const { share, normalX: nx, normalY: ny, normalZ: nz } = touch;
    out.waterDepth += touch.surfaceY - out.surfaceY;
    out.surfaceY = touch.surfaceY;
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
      out.flowAccelX = share * touch.accelX;
      out.flowAccelY = share * touch.accelY;
      out.flowAccelZ = share * touch.accelZ;
      // The sea holds a thing up along its tilt: 1 / ny along the surface's normal. The wall by what its water weighs.
      out.buoyancyNormal = (1 - share) / ny + share * touch.buoyancy;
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
