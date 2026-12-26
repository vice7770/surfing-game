/**
 * What the breaking line asks of the live foam, from the numbers of its door (`breakLine.ts`) and nothing else
 * (docs/superpowers/handoffs/2026-12-23-foam-engine-part-5-live-particles.md, 3.2; the laws: docs/research/foam-engine/LAWS.md).
 * It knows no wave by name and holds no number of one: a break is its power, its height, its pace and the depth it runs into.
 *
 * **The rolling mass is not born here.** The power says how much foam a front carries, so each row of the door becomes one of
 * `front` (four texels, `FOAM_FRONT_FIELD`): how much foam has to lie there, how long and how deep. The pieces are born on the
 * card where some of it is missing.
 *
 * A front takes up foam and loses it by one law, the surface roller's: water A comes at P / ρc² and goes at A gβ / c. So it holds
 * A = P / ρgcβ while its power lasts, fades by e in c / gβ when it ends, and over its life is given just the foam its
 * energy pays for. A landing lip brings its own water, already at the wave's pace: what isn't thrown up starts the mass at once. What it holds belongs to the place: a section that changes its number, splits or runs into another takes
 * over what lay there.
 *
 * **What is thrown is born here**, a row of eight numbers each (`FOAM_BIRTH_FIELD`): a lip's landing, drops, a thin crest's
 * spray, mist. A piece is born only when its whole volume is there, so the volume is kept, far from the eye in larger and fewer pieces.
 *
 * It goes by sea time in even steps and draws its chances from the section's number and the step: the same sea and the same path
 * of the eye give the same foam.
 */
import { GRAVITY } from '../dispersion';
import { SEA_WATER_DENSITY } from './breakingPower';
import { BREAK_LINE_FIELD as F, BREAK_LINE_STRIDE, type BreakingLine } from './breakLine';

export const FOAM_PIECE = { clump: 0, crumb: 1, strand: 2, drop: 3, mist: 4 } as const;

/** A thrown piece's floats: its place, m; its radius, m; its speed, m/s; its kind (whole part) and its own chance (fraction). */
export const FOAM_BIRTH_STRIDE = 8;
export const FOAM_BIRTH_FIELD = { x: 0, y: 1, z: 2, radius: 3, vx: 4, vy: 5, vz: 6, kind: 7 } as const;
/** The most thrown pieces in one step. */
export const FOAM_BIRTH_CAPACITY = 512;

/** Floats of a row of the front: the four texels of `foamFront` (RGBA32F), one after the other. */
export const FOAM_FRONT_STRIDE = 16;
export const FOAM_FRONT_FIELD = {
  /** Texel 0: its crest, m, and the way it runs, flat, a unit vector. */
  x: 0, z: 1, normalX: 2, normalZ: 3,
  /** Texel 1: the metres of crest it stands for, its pace, m/s, its crest over the water ahead and that water's depth, m. */
  width: 4, pace: 5, height: 6, depth: 7,
  /** Texel 2: the foam that should lie there, m³ a metre, the mass's length and mean depth, m, its eddies' speed, m/s. */
  foam: 8, length: 9, thick: 10, eddies: 11,
  /** Texel 3: a steady chance, 0 to 1; seconds since its landing (negative: to come); its eddies' size, m, and life, s. */
  chance: 12, since: 13, size: 14, life: 15,
} as const;

/** The laws from power to foam, for every wave (LAWS.md). (A) measured or sourced, (B) from sourced laws, (C) inferred. */
export const FOAM_LAWS = {
  /**
   * β, the slope a front carries its foam on (B: 0.3 to 0.1 are inside what was measured, for up to three times the foam). It stands only here.
   * 0.15: the owner chose the thicker foam between two films, 23 December 2026. `?foamSlope=0.3` is the thinner one.
   */
  slope: 0.15,
  /** The most water a front carries, in H² (A), and the share of water in its foam (B). */
  carried: 0.35,
  water: 0.45,
  /** The mass's length, times the root of its foam (A). */
  length: 3.3,
  /** Its eddies' size, in H (B). */
  eddies: 0.3,
  /** The share of a landing lip's water that is thrown up as foam (C: nobody's measurement), and the share of water in that. */
  splashed: 0.3,
  splashWater: 0.15,
  /** The mist's share of that foam (C). */
  mist: 0.05,
  /** Forward speed off a landing over the ground, in paces: slowest, and at the splash's foot (A). */
  landed: [0.8, 1.33],
  /**
   * What is thrown together flies together, in bundles: one every so many H along the crest and so many seconds, each with a speed
   * and a place of its own; how far a piece keeps to itself, 0 to 1 (C).
   */
  bundle: [0.25, 0.1],
  alone: 0.4,
  /** Drops: the share of the foam's water that leaves a rolling front as drops (A), their speed up and forward, in paces (B). */
  drops: 1e-4,
  dropsUp: [0.12, 0.4],
  dropsForward: [1.05, 1.5],
  /** A thin crest's spray: the share of the thrown water, and its speed up over √(gH) (B). */
  crest: 2.5e-4,
  crestUp: 1.06,
  /** Pieces across: the smallest and largest, m, and the largest over the mass's mean depth. Each doubling covers the same area: their number goes as width⁻³ (B). */
  least: 0.035,
  most: 0.35,
  largest: 1.3,
} as const;

export const FOAM_BIRTHS = {
  /** The smallest piece grows with its distance from the eye: this wide a metre, and never under so many pixels. */
  farther: 0.0039,
  pixels: 4.5,
  /** What is waiting goes as one smaller piece after this long, s: the last of a splash too. */
  longest: 0.5,
  /** Less than the smallest piece goes on to the next metre of crest, if that is no further than this, m. */
  hands: 4,
  /** A section takes over the foam of one this near, along its way, m, and along the crest, in widths. */
  reach: 2.5,
  beside: 0.75,
  /** A front that holds less than this asks for nothing, and is forgotten when its section is gone, m³ a metre. */
  gone: 0.004,
} as const;

/** The mass a front holds, and the pieces' mean width in it. */
export interface FoamMass { foam: number; length: number; thick: number; eddies: number; size: number; life: number }

/** The pace the laws go by, m/s: no slower than a long wave over the water ahead, or a crest whose pace is lost for a moment piles up a mountain. */
export const lawPace = (pace: number, depth: number): number => Math.sqrt(Math.max(1, pace * pace, GRAVITY * depth));

/** The foam a front holds while it loses `power` W a metre, m³ a metre. */
export function heldFoam(power: number, pace: number, height: number, depth: number): number {
  const L = FOAM_LAWS;
  return Math.min(power / (SEA_WATER_DENSITY * GRAVITY * lawPace(pace, depth) * L.slope), L.carried * height * height) / L.water;
}

/** The loose foam `power` W a metre pays for, m³ a second a metre: still water brought up to the wave's pace. */
export function paidFoam(power: number, pace: number, depth: number): number {
  return power / (FOAM_LAWS.water * SEA_WATER_DENSITY * lawPace(pace, depth) ** 2);
}

/** What a front holding `foam` m³ a metre looks like. */
export function massOf(foam: number, pace: number, height: number, depth: number, into: FoamMass): FoamMass {
  const L = FOAM_LAWS;
  const H = Math.max(0.05, height);
  into.foam = foam;
  into.length = L.length * Math.sqrt(foam);
  into.thick = foam > 0 ? foam / into.length : 0;
  into.size = L.eddies * H;
  // The power that this much foam sliding down the front costs.
  const power = foam * L.water * SEA_WATER_DENSITY * GRAVITY * lawPace(pace, depth) * L.slope;
  into.eddies = foam > 0 ? Math.cbrt((2 * power * into.size) / (SEA_WATER_DENSITY * into.length * H)) : 0;
  into.life = into.eddies > 0 ? into.size / into.eddies : 0;
  return into;
}

const BALL = (4 / 3) * Math.PI;

/** Where the picture is taken from, m, and the angle one of its pixels spans, rad. */
export interface FoamEye { readonly x: number; readonly y: number; readonly z: number; readonly pixel: number }

/** The drawn water. `height`: its surface at a place, m; NaN over dry sand. */
export interface FoamWater { height(x: number, z: number): number }

/** Kept for each section: its row of the front, then what it holds, its number, for how long it has carried foam, s, and three streams of thrown foam. */
const HOLDS = FOAM_FRONT_STRIDE, ID = HOLDS + 1, CARRIES = HOLDS + 2, STREAMS = HOLDS + 3;
/** A stream: the foam that waits, the next piece's volume, m³, the seconds since the last one; and of a splash's next piece where along the crest it leaves, and how fast up, both 0 to 1. */
const WAITS = 0, NEXT = 1, QUIET = 2, ALONG = 3, RISES = 4, STREAM = 5;
const SPLASH = 0, DROPS = 1, SPRAY = 2;
const KEPT = STREAMS + 3 * STREAM;

const WHOLE = 2 ** 32;

/** A whole number under 2³² from two. */
function hash(a: number, b: number): number {
  let h = Math.imul(a | 0, 0x9e3779b1) ^ Math.imul(b | 0, 0x85ebca77);
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d);
  h = Math.imul(h ^ (h >>> 12), 0x297a2d39);
  return (h ^ (h >>> 15)) >>> 0;
}

const between = (range: readonly [number, number], t: number) => range[0] + (range[1] - range[0]) * t;

export class FoamBirths {
  /** The front, `fronts` rows of `FOAM_FRONT_STRIDE`: `foamFront`'s data, four texels a row. */
  readonly front: Float32Array;
  fronts = 0;
  /** For each row of `front`: for how long it has carried foam, s. Counted from its landing, or before that from its first foam where it starts on the crest. */
  readonly carried: Float32Array;
  /** Loose foam the rolling power paid for and landing lips brought, and that the crest had no room to carry, m³. */
  paid = 0;
  over = 0;
  /** Foam thrown up, born as pieces, and lost because its place was dry, m³: thrown = born + dry + `waiting()`. */
  thrown = 0;
  born = 0;
  dry = 0;
  /** Pieces thrown in all, and steps that ran out of room for them. */
  pieces = 0;
  full = 0;
  /** Throw the drops of a rolling front (`FOAM_LAWS.drops`). Off for whoever makes them out of the front's foam: the same water must not fly twice. */
  drops = true;
  /** How fast what is thrown goes on over the ground, over the door's own speed: the slowest and the splash's foot. */
  landed: readonly [number, number] = FOAM_LAWS.landed as [number, number];
  /** How fast a splash goes up, over the speed its lip comes down with: its thick, slowest part and its thin top. */
  rises: readonly [number, number] = [0, 1];
  /** How much larger than asked thrown pieces are now, so that a long line landing at once fits the step; and what they were asked for, a step. */
  larger = 1;
  private asked = 0;
  /** Too little for a piece, on its way to the next metre of crest: its foam by stream, and where it comes from. */
  private readonly handed = { foam: new Float64Array(3), slot: -1 };

  private readonly v: Float64Array;
  private readonly slotOf = new Map<number, number>();
  private readonly free: number[] = [];
  /** Slots in the line of this step, and those known before it. */
  private readonly live: Uint8Array;
  private readonly mass: FoamMass = { foam: 0, length: 0, thick: 0, eddies: 0, size: 0, life: 0 };
  private state = 0;
  /** The sea's time of this step, s. */
  private now = 0;

  constructor(readonly capacity: number) {
    this.front = new Float32Array(2 * capacity * FOAM_FRONT_STRIDE);
    this.carried = new Float32Array(2 * capacity);
    this.v = new Float64Array(2 * capacity * KEPT);
    this.live = new Uint8Array(2 * capacity);
    this.reset();
  }

  /** Another sea. */
  reset(): void {
    this.slotOf.clear();
    this.free.length = 0;
    for (let slot = 2 * this.capacity - 1; slot >= 0; slot -= 1) this.free.push(slot);
    this.live.fill(0);
    this.larger = 1;
    this.asked = this.fronts = this.paid = this.over = this.thrown = this.born = this.dry = this.pieces = this.full = 0;
  }

  /** Foam thrown and not yet born, m³. */
  waiting(): number {
    let sum = 0;
    for (const slot of this.slotOf.values()) for (let s = 0; s < 3; s += 1) sum += this.v[slot * KEPT + STREAMS + s * STREAM + WAITS];
    return sum;
  }

  /** Foam all fronts hold, m³. */
  held(): number {
    let sum = 0;
    for (const slot of this.slotOf.values()) sum += this.v[slot * KEPT + HOLDS] * this.v[slot * KEPT + FOAM_FRONT_FIELD.width];
    return sum;
  }

  /**
   * The `dt` s of sea that end at `time`: fills `front` as it stands then and writes what is thrown into `out`; returns how
   * many. The line may be a state or two old: its crests are carried on at their own pace.
   */
  step(line: BreakingLine, time: number, dt: number, eye: FoamEye, water: FoamWater, out: Float32Array): number {
    const { v, live, slotOf } = this;
    const R = FOAM_FRONT_FIELD;
    const { rows } = line;
    const tick = Math.round(time / dt);
    this.now = time;
    // Everything known runs on with its crest; then the line says where its sections really are.
    for (const slot of slotOf.values()) {
      const k = slot * KEPT;
      live[slot] = 0;
      v[k + R.x] += v[k + R.normalX] * v[k + R.pace] * dt;
      v[k + R.z] += v[k + R.normalZ] * v[k + R.pace] * dt;
      v[k + R.since] += dt;
    }
    for (let row = 0; row < line.count; row += 1) {
      const slot = slotOf.get(rows[row * BREAK_LINE_STRIDE + F.id]);
      if (slot !== undefined) live[slot] = 1;
    }
    const most = Math.min(FOAM_BIRTH_CAPACITY, Math.floor(out.length / FOAM_BIRTH_STRIDE));
    let n = 0;
    this.larger = Math.cbrt(Math.max(1, this.asked / (0.7 * most)));
    this.asked = 0;
    this.handed.slot = -1;
    for (let row = 0; row < line.count; row += 1) {
      const o = row * BREAK_LINE_STRIDE;
      const id = rows[o + F.id];
      const on = rows[o + F.pace] * (time - line.time);
      const x = rows[o + F.x] + rows[o + F.normalX] * on;
      const z = rows[o + F.z] + rows[o + F.normalZ] * on;
      const slot = slotOf.get(id) ?? this.enter(id, x, z, rows[o + F.normalX], rows[o + F.normalZ], rows[o + F.width]);
      if (slot < 0) continue;
      const k = slot * KEPT;
      const pace = rows[o + F.pace];
      const height = Math.max(0, rows[o + F.height]);
      const depth = rows[o + F.depth];
      const width = rows[o + F.width];
      v[k + R.x] = x;
      v[k + R.z] = z;
      v[k + R.normalX] = rows[o + F.normalX];
      v[k + R.normalZ] = rows[o + F.normalZ];
      v[k + R.width] = width;
      v[k + R.pace] = pace;
      v[k + R.height] = height;
      v[k + R.depth] = depth;
      v[k + R.since] = rows[o + F.since] + (time - line.time);
      const L = FOAM_LAWS;
      const rolled = paidFoam(rows[o + F.rolling], pace, depth) * dt;
      const paid = rolled + (((1 - L.splashed) * rows[o + F.lip]) / L.water) * dt;
      this.hold(k, paid, height, dt);
      this.paid += paid * width;

      // What is thrown: the lip's splash, the front's drops, the crest's spray.
      const splash = (L.splashed / L.splashWater) * rows[o + F.lip] * width * dt;
      const drops = this.drops ? L.drops * L.water * rolled * width : 0;
      const spray = L.crest * rows[o + F.thrown] * width * dt;
      const s = k + STREAMS;
      v[s + SPLASH * STREAM + WAITS] += splash;
      v[s + DROPS * STREAM + WAITS] += drops;
      v[s + SPRAY * STREAM + WAITS] += spray;
      this.thrown += splash + drops + spray;
      this.take(k);
      if (!(v[s + WAITS] + v[s + STREAM + WAITS] + v[s + 2 * STREAM + WAITS] > 0)) continue;
      this.state = hash(id, tick);
      n = this.throw(k, dt, rows[o + F.ahead], rows[o + F.down], rows[o + F.forward], splash, eye, water, out, n, most);
    }
    if (this.handed.slot >= 0) this.take(this.handed.slot);
    this.leave(dt, tick, water);
    this.pieces += n;
    if (n >= most) this.full += 1;
    this.write(dt);
    return n;
  }

  /** One step of what a front holds: what its power pays for comes, what it carries slides off; no more than its crest can carry. */
  private hold(k: number, paid: number, height: number, dt: number): void {
    const { v } = this;
    const L = FOAM_LAWS;
    const rate = (GRAVITY * L.slope) / lawPace(v[k + FOAM_FRONT_FIELD.pace], v[k + FOAM_FRONT_FIELD.depth]);
    const kept = Math.exp(-rate * dt);
    const foam = v[k + HOLDS] * kept + (paid / (rate * dt)) * (1 - kept);
    const room = (L.carried * height * height) / L.water;
    // A crest that sinks lets its foam go by the same slope, not at once.
    v[k + HOLDS] = Math.min(foam, Math.max(room, v[k + HOLDS] * kept));
    this.over += (foam - v[k + HOLDS]) * v[k + FOAM_FRONT_FIELD.width];
  }

  /** A section seen for the first time: it takes over the foam that lies where it stands, or starts with none. Its slot, −1 when full. */
  private enter(id: number, x: number, z: number, normalX: number, normalZ: number, width: number): number {
    const { v, live, slotOf } = this;
    const R = FOAM_FRONT_FIELD;
    let from = -1;
    let best = Number.POSITIVE_INFINITY;
    for (const slot of slotOf.values()) {
      const k = slot * KEPT;
      const dx = v[k + R.x] - x;
      const dz = v[k + R.z] - z;
      const on = Math.abs(dx * normalX + dz * normalZ);
      const beside = Math.abs(dx * normalZ - dz * normalX);
      if (on > FOAM_BIRTHS.reach || beside > FOAM_BIRTHS.beside * width || v[k + R.normalX] * normalX + v[k + R.normalZ] * normalZ < 0.5) continue;
      // One whose section is gone first: this is that front under a new number. Else the front has split.
      const far = on + beside + (live[slot] ? FOAM_BIRTHS.reach : 0);
      if (far < best) { best = far; from = slot; }
    }
    if (from >= 0 && !live[from]) {
      slotOf.delete(v[from * KEPT + ID]);
      slotOf.set(id, from);
      v[from * KEPT + ID] = id;
      live[from] = 1;
      return from;
    }
    const slot = this.free.pop();
    if (slot === undefined) return -1;
    const k = slot * KEPT;
    v.fill(0, k, k + KEPT);
    v[k + ID] = id;
    v[k + R.chance] = from >= 0 ? v[from * KEPT + R.chance] : hash(id, 1) / WHOLE;
    if (from >= 0) v[k + HOLDS] = v[from * KEPT + HOLDS];
    slotOf.set(id, slot);
    live[slot] = 1;
    return slot;
  }

  /** Fronts whose sections are gone: they fade as they run on, to the sand at most, and one that lies on a living front has become part of it. */
  private leave(dt: number, tick: number, water: FoamWater): void {
    const { v, live, slotOf } = this;
    const R = FOAM_FRONT_FIELD;
    for (const [id, slot] of slotOf) {
      if (live[slot]) continue;
      const k = slot * KEPT;
      this.hold(k, 0, v[k + R.height], dt);
      let into = -1;
      // Looked for ten times a second, a sixth of them each step: until then both lie there and the larger counts.
      if ((slot + tick) % 6 === 0) for (const other of slotOf.values()) {
        if (!live[other]) continue;
        const q = other * KEPT;
        const dx = v[q + R.x] - v[k + R.x];
        const dz = v[q + R.z] - v[k + R.z];
        if (Math.abs(dx * v[k + R.normalX] + dz * v[k + R.normalZ]) <= FOAM_BIRTHS.reach && Math.abs(dx * v[k + R.normalZ] - dz * v[k + R.normalX]) <= FOAM_BIRTHS.beside * v[k + R.width]) { into = q; break; }
      }
      if (into < 0 && v[k + HOLDS] > FOAM_BIRTHS.gone && !Number.isNaN(water.height(v[k + R.x], v[k + R.z]))) continue;
      if (into >= 0) v[into + HOLDS] = Math.max(v[into + HOLDS], v[k + HOLDS]);
      for (let s = STREAMS; s < KEPT; s += STREAM) {
        if (into >= 0) v[into + s + WAITS] += v[k + s + WAITS];
        else this.dry += v[k + s + WAITS];
      }
      slotOf.delete(id);
      this.free.push(slot);
    }
  }

  private write(dt: number): void {
    const { v, front, mass } = this;
    const R = FOAM_FRONT_FIELD;
    let n = 0;
    for (const slot of this.slotOf.values()) {
      const k = slot * KEPT;
      const foam = v[k + HOLDS];
      if (!(foam > FOAM_BIRTHS.gone)) { v[k + CARRIES] = 0; continue; }
      v[k + CARRIES] += dt;
      this.carried[n] = Math.max(v[k + CARRIES], v[k + R.since]);
      const o = n * FOAM_FRONT_STRIDE;
      massOf(foam, v[k + R.pace], v[k + R.height], v[k + R.depth], mass);
      for (let q = 0; q < FOAM_FRONT_STRIDE; q += 1) front[o + q] = v[k + q];
      front[o + R.foam] = foam;
      front[o + R.length] = mass.length;
      front[o + R.thick] = mass.thick;
      front[o + R.eddies] = mass.eddies;
      front[o + R.size] = mass.size;
      front[o + R.life] = mass.life;
      n += 1;
    }
    this.fronts = n;
  }

  /** What the last metre of crest could make no piece of comes to this one, if it lies beside it; else it stays where it was. */
  private take(k: number): void {
    const { v, handed } = this;
    if (handed.slot < 0) return;
    const R = FOAM_FRONT_FIELD;
    const from = handed.slot;
    const to = Math.hypot(v[k + R.x] - v[from + R.x], v[k + R.z] - v[from + R.z]) <= FOAM_BIRTHS.hands ? k : from;
    for (let stream = 0; stream < 3; stream += 1) {
      v[to + STREAMS + stream * STREAM + WAITS] += handed.foam[stream];
      handed.foam[stream] = 0;
    }
    handed.slot = -1;
  }

  /** What a section throws this step, in whole pieces. */
  private throw(k: number, dt: number, ahead: number, down: number, forward: number, splash: number, eye: FoamEye, water: FoamWater, out: Float32Array, n: number, most: number): number {
    const { v } = this;
    const R = FOAM_FRONT_FIELD;
    const L = FOAM_LAWS;
    const far = Math.hypot(v[k + R.x] - eye.x, eye.y, v[k + R.z] - eye.z);
    const natural = Math.min(L.most, Math.max(L.least, FOAM_BIRTHS.farther * far, FOAM_BIRTHS.pixels * eye.pixel * far));
    const least = Math.min(L.most, natural * this.larger);
    const smallest = (BALL / 8) * least ** 3;
    const height = v[k + R.height];
    // A splash's largest pieces are those of the mass it falls on, or of one a third of the crest high while there is none.
    const thick = Math.max(massOf(v[k + HOLDS], v[k + R.pace], height, v[k + R.depth], this.mass).thick, 0.15 * height);
    // The thin of a splash is fast and tears into small bits, the thick of it hardly leaves the pile: what goes up at this share of the lip's fall is no larger than this (C).
    const largestAt = (rises: number, small: number) => Math.min(L.most, Math.max(1.3 * small, Math.min(L.largest * thick, small / Math.max(0.01, rises * rises))));
    // The mean volume of the pieces there.
    const meanAt = (rises: number, small: number) => { const wide = largestAt(rises, small); return wide > small ? (BALL / 8) * (2 * (wide - small)) / (small ** -2 - wide ** -2) : (BALL / 8) * small ** 3; };
    // How many pieces a splash makes at their natural size: every height gets as much foam.
    if (splash > 0) for (let n = 0; n < 5; n += 1) this.asked += splash / 5 / meanAt(0.1 + 0.2 * n, natural);
    const nx = v[k + R.normalX], nz = v[k + R.normalZ];
    for (let stream = 0; stream < 3; stream += 1) {
      const s = k + STREAMS + stream * STREAM;
      if (!(v[s + WAITS] > 0)) continue;
      v[s + QUIET] += dt;
      const size = () => {
        if (stream === SPLASH) {
          // A height whose pieces are small comes up the more often, so that it gets as much foam as the others.
          for (let tries = 0; tries < 8; tries += 1) {
            v[s + ALONG] = this.chance();
            const along = v[k + R.width] * (v[s + ALONG] - 0.5);
            v[s + RISES] = this.own(this.bundle(Math.abs(nz) >= Math.abs(nx) ? v[k + R.x] + nz * along : v[k + R.z] - nx * along, height)());
            if (this.chance() * meanAt(v[s + RISES], least) < meanAt(1, least)) break;
          }
        }
        const largest = largestAt(v[s + RISES], least);
        const d = stream === SPLASH ? (least ** -2 - this.chance() * (least ** -2 - largest ** -2)) ** -0.5 : Math.min(L.most, least * (1 + 0.5 * this.chance() ** 3));
        return (BALL / 8) * d ** 3;
      };
      // The first piece comes somewhere within its volume, so that neighbours don't beat as one.
      if (v[s + NEXT] === 0) v[s + NEXT] = Math.max(smallest, size() * this.chance());
      while (n < most) {
        let volume = v[s + NEXT];
        if (v[s + WAITS] < volume) {
          if (v[s + QUIET] < FOAM_BIRTHS.longest) break;
          if (v[s + WAITS] < smallest) {
            this.handed.foam[stream] = v[s + WAITS];
            this.handed.slot = k;
            v[s + WAITS] = 0;
            break;
          }
          volume = v[s + WAITS];
        }
        v[s + WAITS] -= volume;
        v[s + QUIET] = 0;
        if (this.piece(k, stream, volume, least, ahead, down, forward, water, out, n)) n += 1;
        v[s + NEXT] = size();
      }
    }
    return n;
  }

  /** Write one thrown piece; false where there is no water to be born on. */
  private piece(k: number, stream: number, volume: number, least: number, landing: number, down: number, forward: number, water: FoamWater, out: Float32Array, n: number): boolean {
    const { v } = this;
    const R = FOAM_FRONT_FIELD;
    const L = FOAM_LAWS;
    const nx = v[k + R.normalX];
    const nz = v[k + R.normalZ];
    const pace = v[k + R.pace];
    const height = v[k + R.height];
    const radius = Math.cbrt(volume / BALL);
    let kind: number = FOAM_PIECE.drop;
    const s = k + STREAMS + stream * STREAM;
    const along = v[k + R.width] * ((stream === SPLASH ? v[s + ALONG] : this.chance()) - 0.5);
    const cx = v[k + R.x] + nz * along;
    const cz = v[k + R.z] - nx * along;
    let ahead: number;
    let on: number;
    let up: number;
    let aside = this.chance() + this.chance() - 1;
    if (stream === SPLASH) {
      const bundle = this.bundle(Math.abs(nz) >= Math.abs(nx) ? cx : cz, height);
      up = down * between(this.rises, v[s + RISES]);
      bundle();
      const far = this.own(bundle());
      const c = this.chance();
      kind = c < L.mist ? FOAM_PIECE.mist : c < L.mist + 0.12 ? FOAM_PIECE.strand : 2 * radius < 1.4 * least ? FOAM_PIECE.crumb : FOAM_PIECE.clump;
      ahead = landing + (far - 0.5) * 0.5 * height;
      aside += (2 * bundle() - 1 - aside) * (1 - L.alone);
      // The fastest leave at the splash's foot, furthest ahead and lowest.
      on = forward * between(this.landed, 0.6 * far + 0.4 * (1 - up / Math.max(0.1, down)));
    } else if (stream === DROPS) {
      ahead = this.chance() ** 2 * L.length * Math.sqrt(v[k + HOLDS]);
      up = pace * between(L.dropsUp, this.chance());
      on = pace * between(L.dropsForward, this.chance());
    } else {
      ahead = 0;
      up = L.crestUp * Math.sqrt(GRAVITY * height) * (0.5 + 0.5 * this.chance());
      on = forward * between(this.landed, this.chance());
    }
    const sideways = 0.3 * up * aside;
    const own = this.chance();
    // Over dry sand: nearer the crest, where there is water.
    let y = Number.NaN;
    for (let tries = 0; tries < 3 && !(y === y); tries += 1) {
      if (tries > 0) ahead = tries < 2 ? 0.5 * ahead : 0;
      y = water.height(cx + nx * ahead, cz + nz * ahead);
    }
    if (!(y === y)) { this.dry += volume; return false; }
    const o = n * FOAM_BIRTH_STRIDE;
    out[o] = cx + nx * ahead;
    out[o + 1] = y + 0.5 * radius;
    out[o + 2] = cz + nz * ahead;
    out[o + 3] = radius;
    out[o + 4] = nx * on + nz * sideways;
    out[o + 5] = up;
    out[o + 6] = nz * on - nx * sideways;
    out[o + 7] = kind + Math.min(0.999, own);
    this.born += volume;
    return true;
  }

  /** The chances that all pieces thrown here and now have in common, one after the other: `at`, m along the crest. A bundle begins when the last one here ends, not at the same moment everywhere. */
  private bundle(at: number, height: number): () => number {
    // By whole doublings of the height, or every bundle of a crest that grows would move along it.
    const cell = Math.floor(at / (FOAM_LAWS.bundle[0] * 2 ** Math.round(Math.log2(Math.max(0.3, height)))));
    let own = hash(cell, 7);
    own = hash(own, Math.floor(this.now / FOAM_LAWS.bundle[1] + own / WHOLE));
    return () => { own = hash(own, 13); return own / WHOLE; };
  }

  /** A piece's share of what its bundle does, and a little of its own. */
  private own(share: number): number { return share + (this.chance() - share) * FOAM_LAWS.alone; }

  /** The next chance, 0 to 1. */
  private chance(): number {
    this.state = (this.state + 0x6d2b79f5) | 0;
    let h = Math.imul(this.state ^ (this.state >>> 15), this.state | 1);
    h ^= h + Math.imul(h ^ (h >>> 7), h | 61);
    return ((h ^ (h >>> 14)) >>> 0) / WHOLE;
  }
}
