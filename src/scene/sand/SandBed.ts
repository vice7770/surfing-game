/**
 * The sand's own memory (`?beachSand=deep`): how far every point near the tracks lies under or over the untouched beach. Pieces of `PIECE` points a side
 * are made where a foot has been and lie fixed in the world. A foot presses sand down, part of it goes up beside the foot, and loose sand slides until it
 * rests. Drawing and light come after (`DeepSand.ts`); nothing here knows them, and nothing of the sea or the walk reads it.
 */

import type { Stamp } from './sandStamps';

/** A point's size, m, and a piece's points a side. */
export const CELL = 1 / 120;
export const PIECE = 64;

/** The bare sole seen from above, heel to toes, in the foot's own lengths: middle across and along, half width and half length, how hard it presses. */
export const SOLE: readonly (readonly [number, number, number, number, number])[] = [
  [-0.018, 0.185, 0.245, 0.165, 0.95], [-0.085, 0.31, 0.195, 0.16, 0.76],
  [-0.178, 0.435, 0.147, 0.22, 0.63], [-0.16, 0.57, 0.203, 0.173, 0.73],
  [-0.024, 0.625, 0.349, 0.148, 0.86], [0.149, 0.674, 0.215, 0.111, 0.94],
  [0.265, 0.892, 0.111, 0.094, 0.88], [0.069, 0.903, 0.074, 0.072, 0.78],
  [-0.082, 0.879, 0.067, 0.068, 0.74], [-0.218, 0.834, 0.057, 0.061, 0.68],
  [-0.333, 0.783, 0.05, 0.051, 0.57],
];
/** The sole's width beside its length: `SOLE`'s numbers across are of this. */
const SOLE_WIDTH = 0.53;
/** `SOLE` as one row of numbers: middle, one over the half sizes, the press, and the shorter half size in the foot's lengths. */
const PADS = Float64Array.from(SOLE.flatMap(([a, l, ra, rl, p]) => [a, l, 1 / ra, 1 / rl, p, Math.min(ra * SOLE_WIDTH, rl)]));

/** How sand behaves by its water: dry 0, damp and firm 1; `soaked` under a film of water. */
export const SAND = {
  /** Tangent of the slope it slides to: dry about 33 degrees; damp stands steep; soaked slumps (Glover 1995's table: dry 34, wet 45, water-filled 15 to 30; that a damp firm wall stands steeper still over a centimetre is a choice). */
  rest: { dry: 0.65, damp: 2.2, soaked: 0.42 },
  /** The share of the pressed sand that comes up beside the foot; the rest is packed closer. No source for the split: under 1, and little on firm sand. */
  raised: { dry: 0.5, damp: 0.22 },
};

/** One foot in the sand this picture. */
export interface SoleInSand {
  side: 'left' | 'right';
  /** The heel's back end on the ground, m, and the foot's heading, rad. */
  x: number;
  z: number;
  heading: number;
  length: number;
  /** How far under the untouched beach the sole's heel and its toes stand, m (less than 0: in the air). */
  heel: number;
  toes: number;
  /** 0 dry, 1 damp and firm; soaked under a film of water. */
  damp: number;
  soaked: number;
  /** How hard the toes push sand backward this picture, 0 to 1. */
  push: number;
  /** The foot has let go and is on its way out. */
  leaving?: boolean;
  /** The walker's speed, m/s. */
  speed?: number;
}

export interface SandPiece {
  /** The piece's place, in pieces. */
  i: number;
  j: number;
  /** Metres over (+) or under (−) the untouched beach. */
  height: Float32Array;
  /** The share of the wind's ripples still there, 1 untouched. */
  ripples: Float32Array;
  /** When it was last pressed, for letting the oldest go. */
  used: number;
  /** 5 by 5 corners' share of a wave's work this step, and whether a wave is over it. */
  washed: Float32Array;
  wet: boolean;
  /** Nothing pressed since a wave went over it. */
  flat: boolean;
  /** The part of it that was ever changed, in its own points: all a wave has to level. */
  box: Points;
}

interface Place { x: number; y: number; z: number }
interface Loose extends Points { drop: number; left: number }

/** A rectangle of points, in the world's own count, ends left out. */
export interface Points { x0: number; x1: number; z0: number; z1: number }

const REACH = 38;
/** Points round a body where its rim and its slides lie, and how long a left print goes on sliding at the most, s (a choice). */
const AROUND = 7;
const TRICKLE = 1.5;
/** How far the ripples' crests stand over the level the heights count from, m (`RIPPLES.height` in `sandRipples.ts`, a good half of it). */
const CREST = 0.0044;
const SPAN = 2 * REACH;
/** How far from the sole's edge the raised sand lies, m. */
const RIM = 0.017;
/** A wave's work: the time a print needs to go, s (`BeachFootprints`' own, so the wash looks as today), and the depth it takes, m. */
const WASH_TIME = 1.65;
const WASH_DEPTH = 0.012;

const smooth = (t: number) => { const c = t < 0 ? 0 : t > 1 ? 1 : t; return c * c * (3 - 2 * c); };

/** How the rim round a body breaks up: patches of some 5 cm fixed in the world, 0.4 to 1.6. */
const broken = (x: number, z: number) => {
  const u = x / 6, v = z / 6, i = Math.floor(u), j = Math.floor(v), a = smooth(u - i), b = smooth(v - j);
  const at = (p: number, q: number) => { const n = Math.imul(p * 374761393 + q * 668265263, 1274126177); return ((n ^ (n >>> 15)) >>> 0) / 4294967296; };
  return 0.4 + 1.2 * ((at(i, j) * (1 - a) + at(i + 1, j) * a) * (1 - b) + (at(i, j + 1) * (1 - a) + at(i + 1, j + 1) * a) * b);
};

export class SandBed {
  readonly pieces = new Map<number, SandPiece>();
  /** What changed since `takeChanged`, a rectangle a foot or a washed piece. */
  private changed: Points[] = [];
  private readonly waiting = new Map<number, Points>();
  /** Prints a body has just left: their walls go on sliding for a moment. */
  private loose: Loose[] = [];
  private clock = 0;
  private asked = 0;
  private wetting = false;
  // A foot's surroundings, worked on in one block.
  private readonly h = new Float32Array(SPAN * SPAN);
  private readonly was = new Float32Array(SPAN * SPAN);
  private readonly top = new Float32Array(SPAN * SPAN);
  private readonly far = new Float32Array(SPAN * SPAN);
  /** The same for larger bodies, as big as the largest one yet. */
  private readonly wide = { h: new Float32Array(0), was: new Float32Array(0), top: new Float32Array(0), far: new Float32Array(0) };

  /** `most` pieces are kept; the ones longest untouched go first. */
  constructor(readonly most = 480) {}

  clear(): void {
    this.pieces.clear();
    this.changed = [];
    this.waiting.clear();
    this.loose = [];
  }

  private static key(i: number, j: number): number {
    return (i + 32768) * 65536 + (j + 32768);
  }

  piece(i: number, j: number): SandPiece | undefined {
    return this.pieces.get(SandBed.key(i, j));
  }

  private take(i: number, j: number): SandPiece {
    const key = SandBed.key(i, j);
    let piece = this.pieces.get(key);
    if (!piece) {
      if (this.pieces.size >= this.most) {
        let oldest: number | undefined, used = Infinity;
        for (const [k, p] of this.pieces) if (p.used < used) { used = p.used; oldest = k; }
        if (oldest !== undefined) this.pieces.delete(oldest);
      }
      piece = { i, j, height: new Float32Array(PIECE * PIECE), ripples: new Float32Array(PIECE * PIECE).fill(1), used: 0, washed: new Float32Array(25), flat: true, wet: false, box: { x0: PIECE, x1: 0, z0: PIECE, z1: 0 } };
      this.pieces.set(key, piece);
    }
    piece.used = ++this.clock;
    if (piece.flat) { piece.flat = piece.wet = false; piece.washed.fill(0); }
    return piece;
  }

  /** Height over the untouched beach at a point of the world's count, m. */
  heightOf(ix: number, iz: number): number {
    const i = Math.floor(ix / PIECE), j = Math.floor(iz / PIECE);
    return this.piece(i, j)?.height[(iz - j * PIECE) * PIECE + ix - i * PIECE] ?? 0;
  }

  /** Every rectangle that changed since the last call. */
  takeChanged(): Points[] {
    const all = this.waiting.size ? [...this.changed, ...this.waiting.values()] : this.changed;
    this.changed = [];
    this.waiting.clear();
    return all;
  }

  /** A changed rectangle inside piece `i`, `j` (points of the world's count) joins what waits to be lit. */
  private wait(i: number, j: number, x0: number, x1: number, z0: number, z1: number): void {
    const key = SandBed.key(i, j), old = this.waiting.get(key);
    if (!old) { this.waiting.set(key, { x0, x1, z0, z1 }); return; }
    old.x0 = Math.min(old.x0, x0); old.x1 = Math.max(old.x1, x1);
    old.z0 = Math.min(old.z0, z0); old.z1 = Math.max(old.z1, z1);
  }

  /** A piece's changed part grows by a run of points in one of its rows, or by a rectangle of them. */
  private grow({ box }: SandPiece, x0: number, x1: number, z0: number, z1: number): void {
    if (x0 < box.x0) box.x0 = x0;
    if (x1 > box.x1) box.x1 = x1;
    if (z0 < box.z0) box.z0 = z0;
    if (z1 > box.z1) box.z1 = z1;
  }

  /**
   * One foot's work this picture: the sole goes down to where it stands, what it pushes away goes up beside it (behind it when the toes push), and the
   * loose sand slides, also in under a foot that lifts.
   */
  press(sole: SoleInSand, slides = 8): void {
    const { h, was, top, far } = this;
    const { length, heading, damp, soaked } = sole;
    const fx = Math.sin(heading), fz = Math.cos(heading);
    const cx = Math.round((sole.x + fx * length * 0.5) / CELL), cz = Math.round((sole.z + fz * length * 0.5) / CELL);
    const x0 = cx - REACH, z0 = cz - REACH;
    this.read(x0, z0, h);
    was.set(h);
    top.fill(Infinity);
    far.fill(1e3);
    const wide = length * SOLE_WIDTH, mirror = sole.side === 'left' ? -1 : 1;
    // The part of the block round the sole, wide enough for its rim and what slides.
    const ri = Math.min(REACH - 1, Math.ceil((Math.abs(fx) * length * 0.5 + Math.abs(fz) * wide * 0.5 + 0.09) / CELL));
    const rj = Math.min(REACH - 1, Math.ceil((Math.abs(fz) * length * 0.5 + Math.abs(fx) * wide * 0.5 + 0.09) / CELL));
    const i0 = REACH - ri, i1 = REACH + ri, j0 = REACH - rj, j1 = REACH + rj;
    // Firm sand keeps the sole's edge; dry sand rounds it at once.
    const soft = 0.3 - 0.14 * damp;
    let moved = 0, ring = 0;
    for (let j = j0; j < j1; j += 1) {
      const wz = (z0 + j + 0.5) * CELL - sole.z;
      for (let i = i0; i < i1; i += 1) {
        const wx = (x0 + i + 0.5) * CELL - sole.x;
        const along = (wx * fx + wz * fz) / length;
        // Facing +z the walker's left lies on +x; SOLE is a right foot, its big toe on the inner side.
        const across = (wx * fz - wz * fx) / wide * mirror;
        const at = j * SPAN + i;
        // Too far from the sole for its rim.
        if (along < -0.25 || along > 1.25 || across < -0.95 || across > 0.95) continue;
        let cover = 0, press = 0, edge = 1e3;
        for (let k = 0; k < PADS.length; k += 6) {
          const da = (across - PADS[k]) * PADS[k + 2], dl = (along - PADS[k + 1]) * PADS[k + 3], rr = da * da + dl * dl;
          const short = PADS[k + 5] * length, most = 1 + 0.05 / short;
          if (rr > most * most) continue;
          const r = Math.sqrt(rr), out = (r - 1) * short;
          if (out < edge) edge = out;
          if (r >= 1.1) continue;
          const c = smooth((1.1 - r) / soft);
          if (c > cover) cover = c;
          if (c * PADS[k + 4] > press) press = c * PADS[k + 4];
        }
        far[at] = edge;
        if (cover <= 0.02) continue;
        // The sole's underside: from the heel's depth to the toes', the arch a little higher, its rim rounded up.
        const deep = sole.heel + (sole.toes - sole.heel) * smooth((along - 0.12) / 0.6);
        const under = -deep + 0.006 * (1 - press) + 0.012 * (1 - cover);
        top[at] = under;
        if (h[at] > under) { moved += h[at] - under; h[at] = under; }
      }
    }
    // What was pushed away: part of it is packed closer, part comes up beside the sole, behind it when the toes push.
    if (moved > 0) {
      const raise = moved * (SAND.raised.dry + (SAND.raised.damp - SAND.raised.dry) * damp);
      const weigh = (at: number, i: number, j: number) => {
        const e = far[at];
        if (e < 0 || e > 0.05) return 0;
        const wx = (x0 + i + 0.5) * CELL - sole.x, wz = (z0 + j + 0.5) * CELL - sole.z;
        const along = (wx * fx + wz * fz) / length;
        const back = sole.push > 0 ? 1 + 2.5 * sole.push * smooth((0.62 - along) / 0.3) : 1;
        return back * Math.exp(-((e - 0.5 * RIM) ** 2) / (RIM * RIM));
      };
      for (let j = j0; j < j1; j += 1) for (let i = i0; i < i1; i += 1) if (top[j * SPAN + i] === Infinity) ring += weigh(j * SPAN + i, i, j);
      if (ring > 0) for (let j = j0; j < j1; j += 1) for (let i = i0; i < i1; i += 1) {
        const at = j * SPAN + i;
        if (top[at] === Infinity) h[at] += raise * weigh(at, i, j) / ring;
      }
    }
    const rest = SAND.rest.dry + (SAND.rest.damp - SAND.rest.dry) * smooth(damp);
    this.slide(h, top, (rest + (SAND.rest.soaked - rest) * soaked) * CELL, moved > 0 ? slides : 4, i0, i1, j0, j1);
    this.write(x0, z0, h, was, i0, i1, j0, j1);
  }

  /** Lets sand slide wherever it stands steeper than `drop` from point to point, never into a foot (`top`: the most a point can hold). Nothing is lost. */
  private slide(h: Float32Array, top: Float32Array, drop: number, times: number, i0: number, i1: number, j0: number, j1: number, span = SPAN): boolean {
    const slant = drop * Math.SQRT2;
    // Right, down and the two slants down: every pair once.
    const ways = [1, span, span + 1, span - 1];
    let a0 = i0, a1 = i1, b0 = j0, b1 = j1;
    for (let n = 0; n < times; n += 1) {
      let iMin = span, iMax = -1, jMin = 1e9, jMax = -1;
      for (let j = b0; j < b1; j += 1) for (let i = a0, at = j * span + a0; i < a1; i += 1, at += 1) {
        const here = h[at];
        let slid = false;
        for (let k = 0; k < 4; k += 1) {
          const to = at + ways[k], most = k < 2 ? drop : slant, d = h[at] - h[to];
          if (d <= most && d >= -most) continue;
          if (d > most) {
            const q = Math.min((d - most) * 0.3, Math.max(0, top[to] - h[to]));
            if (q > 1e-7) { h[at] -= q; h[to] += q; slid = true; }
          } else {
            const q = Math.min((-d - most) * 0.3, Math.max(0, top[at] - h[at]));
            if (q > 1e-7) { h[at] += q; h[to] -= q; slid = true; }
          }
        }
        if (!slid && h[at] === here) continue;
        if (i < iMin) iMin = i;
        if (i > iMax) iMax = i;
        if (j < jMin) jMin = j;
        jMax = j;
      }
      if (iMax < 0) return n > 0;
      // Next only where something slid, and round it.
      a0 = Math.max(i0, iMin - 2); a1 = Math.min(i1, iMax + 3); b0 = Math.max(j0, jMin - 2); b1 = Math.min(j1, jMax + 3);
    }
    return true;
  }

  /**
   * Any body on the sand this picture: `at` is its frame's middle over the untouched beach (m, world), `ax`, `up`, `ahead` its frame's axes. What it touches goes
   * down to its underside and loses its ripples, a part comes up round it (more on the side it is dragged to, `way`), loose sand slides up to it. Returns the
   * part of the beach it touched, nothing if it hangs in the air.
   */
  lay(stamp: Stamp, at: Place, ax: Place, up: Place, ahead: Place, size: number, damp: number, soaked: number, way?: { x: number; z: number }, slides = 6): Points | undefined {
    const { y, nx, nz } = stamp, det = ax.x * ahead.z - ahead.x * ax.z;
    if (Math.abs(det) < 0.12) return undefined;
    // The frame's rectangle on the ground, and a rim's width round it.
    const left = (stamp.x0 - CELL) * size, right = (stamp.x0 + nx * CELL) * size, back = (stamp.z0 - CELL) * size, front = (stamp.z0 + nz * CELL) * size;
    let xMin = Infinity, xMax = -Infinity, zMin = Infinity, zMax = -Infinity;
    for (const a of [left, right]) for (const l of [back, front]) {
      const x = at.x + a * ax.x + l * ahead.x, z = at.z + a * ax.z + l * ahead.z;
      xMin = Math.min(xMin, x); xMax = Math.max(xMax, x); zMin = Math.min(zMin, z); zMax = Math.max(zMax, z);
    }
    const x0 = Math.floor(xMin / CELL) - AROUND, z0 = Math.floor(zMin / CELL) - AROUND;
    const span = Math.ceil(xMax / CELL) + AROUND - x0, rows = Math.ceil(zMax / CELL) + AROUND - z0, count = span * rows;
    if (count > this.wide.h.length) for (const key of ['h', 'was', 'top', 'far'] as const) this.wide[key] = new Float32Array(count);
    const { h, was, top, far } = this.wide;
    this.block(x0, z0, span, rows, h);
    was.set(h.subarray(0, count));
    top.fill(Infinity, 0, count);
    const per = 1 / det, one = 1 / (CELL * size);
    let i0 = span, i1 = -1, j0 = rows, j1 = -1, moved = 0;
    for (let j = AROUND; j < rows - AROUND; j += 1) for (let i = AROUND; i < span - AROUND; i += 1) {
      const dx = (x0 + i + 0.5) * CELL - at.x, dz = (z0 + j + 0.5) * CELL - at.z;
      let a = (dx * ahead.z - ahead.x * dz) * per, l = (ax.x * dz - ax.z * dx) * per, low = NaN;
      // Where the body leans, the underside's own height moves the place looked at: once more with it.
      for (let n = up.y > 0.995 ? 1 : 0; n < 2; n += 1) {
        const u = a * one - stamp.x0 / CELL, v = l * one - stamp.z0 / CELL, ui = Math.floor(u), vi = Math.floor(v);
        if (ui < 0 || vi < 0 || ui >= nx - 1 || vi >= nz - 1) { low = NaN; break; }
        const k = vi * nx + ui, fu = u - ui, fv = v - vi, p = y[k], q = y[k + 1], r = y[k + nx], s = y[k + nx + 1];
        if (p > 10 || q > 10 || r > 10 || s > 10) { low = NaN; break; }
        low = ((p * (1 - fu) + q * fu) * (1 - fv) + (r * (1 - fu) + s * fu) * fv) * size;
        if (n === 0) { const ex = dx - up.x * low, ez = dz - up.z * low; a = (ex * ahead.z - ahead.x * ez) * per; l = (ax.x * ez - ax.z * ex) * per; }
      }
      if (Number.isNaN(low)) continue;
      const under = at.y + a * ax.y + l * ahead.y + low * up.y, k = j * span + i;
      top[k] = under;
      if (h[k] < under - CREST) continue;
      if (h[k] > under) { moved += h[k] - under; h[k] = under; }
      if (i < i0) i0 = i;
      if (i > i1) i1 = i;
      if (j < j0) j0 = j;
      j1 = j;
    }
    if (i1 < 0) return undefined;
    i0 -= AROUND - 1; i1 += AROUND; j0 -= AROUND - 1; j1 += AROUND;
    if (moved > 0) this.rim(moved * (stamp.rim ?? 1) * (SAND.raised.dry + (SAND.raised.damp - SAND.raised.dry) * damp), h, top, far, x0, z0, span, i0, i1, j0, j1, stamp.back ? { x: -ahead.x, z: -ahead.z } : way, stamp.most, stamp.dragged);
    const rest = SAND.rest.dry + (SAND.rest.damp - SAND.rest.dry) * smooth(damp);
    this.slide(h, top, (rest + (SAND.rest.soaked - rest) * soaked) * CELL, moved > 0 ? slides : 2, i0, i1, j0, j1, span);
    this.keep(x0, z0, h, was, top, span, i0 - 1, i1 + 1, j0 - 1, j1 + 1);
    return { x0: x0 + i0, x1: x0 + i1, z0: z0 + j0, z1: z0 + j1 };
  }

  /** `raise` (m, summed over the points) comes up round what is pressed, up to `AROUND` points from its edge, never into the body. */
  private rim(raise: number, h: Float32Array, top: Float32Array, far: Float32Array, x0: number, z0: number, span: number, i0: number, i1: number, j0: number, j1: number, way?: { x: number; z: number }, most = Infinity, dragged = 2): void {
    // How far every point is from the pressed part, in points: there and back over the rows.
    let mx = 0, mz = 0, pressed = 0;
    for (let j = j0; j < j1; j += 1) for (let i = i0; i < i1; i += 1) {
      const at = j * span + i, on = h[at] >= top[at] - 1e-6;
      far[at] = on ? 0 : 99;
      if (on) { mx += i; mz += j; pressed += 1; }
    }
    const from = (at: number, to: number, d: number) => { if (far[to] + d < far[at]) far[at] = far[to] + d; };
    for (let j = j0 + 1; j < j1; j += 1) for (let i = i0 + 1; i < i1 - 1; i += 1) { const at = j * span + i; if (far[at] > 0) { from(at, at - 1, 1); from(at, at - span, 1); from(at, at - span - 1, 1.41); from(at, at - span + 1, 1.41); } }
    for (let j = j1 - 2; j >= j0; j -= 1) for (let i = i1 - 2; i > i0; i -= 1) { const at = j * span + i; if (far[at] > 0) { from(at, at + 1, 1); from(at, at + span, 1); from(at, at + span + 1, 1.41); from(at, at + span - 1, 1.41); } }
    mx /= Math.max(1, pressed); mz /= Math.max(1, pressed);
    const wx = way?.x ?? 0, wz = way?.z ?? 0;
    const weigh = (at: number, i: number, j: number) => {
      const e = far[at] * CELL;
      if (e <= 0 || e > AROUND * CELL) return 0;
      const ahead = wx || wz ? Math.max(0.15, 1 + dragged * ((i - mx) * wx + (j - mz) * wz) / Math.max(1, Math.hypot(i - mx, j - mz))) : 1;
      return Math.max(0, 1 - Math.max(0, h[at]) / most) * ahead * broken(x0 + i, z0 + j) * Math.exp(-((e - 0.5 * RIM) ** 2) / (RIM * RIM));
    };
    let ring = 0;
    for (let j = j0; j < j1; j += 1) for (let i = i0; i < i1; i += 1) ring += weigh(j * span + i, i, j);
    if (!(ring > 0)) return;
    for (let j = j0; j < j1; j += 1) for (let i = i0; i < i1; i += 1) {
      const at = j * span + i, w = weigh(at, i, j);
      if (w > 0) h[at] = Math.max(h[at], Math.min(top[at], h[at] + raise * w / ring));
    }
  }

  /** Writes back what moved, piece by piece; where the body touches (`top`) or sand moved the ripples go. */
  private keep(x0: number, z0: number, h: Float32Array, was: Float32Array, top: Float32Array | undefined, span: number, i0: number, i1: number, j0: number, j1: number): void {
    const a0 = Math.floor((x0 + i0) / PIECE), a1 = Math.floor((x0 + i1 - 1) / PIECE), b0 = Math.floor((z0 + j0) / PIECE), b1 = Math.floor((z0 + j1 - 1) / PIECE);
    for (let b = b0; b <= b1; b += 1) for (let a = a0; a <= a1; a += 1) {
      const xs = Math.max(x0 + i0, a * PIECE), xe = Math.min(x0 + i1, (a + 1) * PIECE), zs = Math.max(z0 + j0, b * PIECE), ze = Math.min(z0 + j1, (b + 1) * PIECE);
      let piece = this.piece(a, b), taken = false, xa = xe, xb = xs - 1, za = ze, zb = zs - 1;
      for (let z = zs; z < ze; z += 1) for (let x = xs; x < xe; x += 1) {
        const k = (z - z0) * span + x - x0, d = Math.abs(h[k] - was[k]), gap = top ? top[k] - h[k] : CREST;
        if (d < 1e-6 && gap >= CREST) continue;
        const to = (z - b * PIECE) * PIECE + x - a * PIECE, left = piece ? piece.ripples[to] : 1;
        // A body that only skims the beach takes the ripples' crests off.
        const now = Math.min(Math.max(0, left - d / 0.0025), Math.max(0, gap - 1e-6) / CREST);
        if (d < 1e-6 && now === left) continue;
        if (!taken) { piece = this.take(a, b); taken = true; }
        piece!.height[to] = h[k];
        piece!.ripples[to] = now;
        if (x < xa) xa = x;
        if (x > xb) xb = x;
        if (z < za) za = z;
        zb = z;
      }
      if (taken) { this.wait(a, b, xa, xb + 1, za, zb + 1); this.grow(piece!, xa - a * PIECE, xb + 1 - a * PIECE, za - b * PIECE, zb + 1 - b * PIECE); }
    }
  }

  /** The body that made this print is gone: its walls slide on for a moment, down to where sand rests. */
  loosen(area: Points, damp: number, soaked: number): void {
    // Sand that has begun to slide stops lower than the slope it began at (some 3 to 5 degrees, from memory).
    const rest = (SAND.rest.dry + (SAND.rest.damp - SAND.rest.dry) * smooth(damp)) * 0.85;
    this.loose.push({ ...area, drop: (rest + (SAND.rest.soaked - rest) * soaked) * CELL, left: TRICKLE });
  }

  /** The sliding of the prints a body has left, a little each picture. */
  settle(dt: number): void {
    if (!this.loose.length) return;
    const { wide } = this;
    this.loose = this.loose.filter((area) => {
      const x0 = area.x0 - 2, z0 = area.z0 - 2, span = area.x1 + 2 - x0, rows = area.z1 + 2 - z0, count = span * rows;
      if (count > wide.h.length) for (const key of ['h', 'was', 'top', 'far'] as const) wide[key] = new Float32Array(count);
      const { h, was, top } = wide;
      this.block(x0, z0, span, rows, h);
      was.set(h.subarray(0, count));
      top.fill(Infinity, 0, count);
      const went = this.slide(h, top, area.drop, 1, 1, span - 1, 1, rows - 1, span);
      if (went) this.keep(x0, z0, h, was, undefined, span, 0, span, 0, rows);
      area.left -= dt;
      return went && area.left > 0;
    });
  }

  private read(x0: number, z0: number, out: Float32Array): void {
    this.block(x0, z0, SPAN, SPAN, out);
  }

  /** The heights, and the ripples left, of a rectangle of points. False when no foot was ever there. */
  block(x0: number, z0: number, nx: number, nz: number, heights: Float32Array, ripples?: Float32Array): boolean {
    let any = false;
    this.each(x0, z0, nx, nz, false, (piece, from, at, count) => {
      if (piece) {
        any = true;
        heights.set(piece.height.subarray(from, from + count), at);
        ripples?.set(piece.ripples.subarray(from, from + count), at);
      } else {
        heights.fill(0, at, at + count);
        ripples?.fill(1, at, at + count);
      }
    });
    return any;
  }

  /** Writes back the part of the block that moved; a point that moved loses its ripples. */
  private write(x0: number, z0: number, h: Float32Array, was: Float32Array, fromI: number, toI: number, fromJ: number, toJ: number): void {
    let i0 = SPAN, i1 = -1, j0 = SPAN, j1 = -1;
    for (let j = fromJ; j <= toJ; j += 1) for (let i = fromI - 1; i <= toI; i += 1) {
      const k = j * SPAN + i, d = h[k] - was[k];
      if (d < 1e-6 && d > -1e-6) continue;
      if (i < i0) i0 = i;
      if (i > i1) i1 = i;
      if (j < j0) j0 = j;
      j1 = j;
    }
    if (i1 < 0) return;
    const area = { x0: x0 + i0, x1: x0 + i1 + 1, z0: z0 + j0, z1: z0 + j1 + 1 };
    this.changed.push(area);
    this.each(area.x0, area.z0, area.x1 - area.x0, area.z1 - area.z0, true, (piece, from, run, count) => {
      this.grow(piece!, from % PIECE, from % PIECE + count, Math.floor(from / PIECE), Math.floor(from / PIECE) + 1);
      // `run` counts in the part that moved: back into the block.
      const wide = area.x1 - area.x0, at = (j0 + Math.floor(run / wide)) * SPAN + i0 + run % wide;
      for (let k = 0; k < count; k += 1) {
        piece!.height[from + k] = h[at + k];
        const worn = Math.abs(h[at + k] - was[at + k]) / 0.0025;
        if (worn > 0) piece!.ripples[from + k] = Math.max(0, piece!.ripples[from + k] - worn);
      }
    });
  }

  /** Row by row over a rectangle: the piece it lies in, where the run starts in the piece and in the rectangle, and how long it is. */
  private each(x0: number, z0: number, nx: number, nz: number, make: boolean, run: (piece: SandPiece | undefined, from: number, at: number, count: number) => void): void {
    for (let j = 0; j < nz; j += 1) {
      const z = z0 + j, pj = Math.floor(z / PIECE), row = (z - pj * PIECE) * PIECE;
      for (let i = 0; i < nx;) {
        const x = x0 + i, pi = Math.floor(x / PIECE), start = x - pi * PIECE, count = Math.min(nx - i, PIECE - start);
        run(make ? this.take(pi, pj) : this.piece(pi, pj), row + start, j * nx + i, count);
        i += count;
      }
    }
  }

  /** A wave over the tracks takes them within `WASH_TIME`, also when it has already run back. */
  wash(dt: number, depthAt: (x: number, z: number) => number): void {
    if (!(dt > 0)) return;
    // A wave stays over a place for a second or more: a piece is asked for the water on its side toward the sea each eighth time, and every corner of all
    // of them as soon as one has got wet, so that the corners two pieces share go together.
    this.asked = (this.asked + 1) % 8;
    const all = this.wetting;
    this.wetting = false;
    let n = 0;
    for (const piece of this.pieces.values()) {
      n += 1;
      if (piece.flat || (!all && !piece.wet && n % 8 !== this.asked)) continue;
      let any = false, done = true, going = false;
      for (let b = 0; b < (all || piece.wet ? 5 : 1); b += 1) for (let a = 0; a < 5; a += 1) {
        const k = b * 5 + a;
        if (piece.washed[k] <= 0) {
          const x = (piece.i + a / 4) * PIECE * CELL, z = (piece.j + b / 4) * PIECE * CELL;
          if (depthAt(x, z) > WASH_DEPTH) { piece.washed[k] = 1e-6; piece.wet = this.wetting = true; }
        }
        if (piece.washed[k] > 0) { piece.washed[k] = Math.min(1, piece.washed[k] + dt / WASH_TIME); any = true; }
        if (piece.washed[k] < 1) { done = false; going ||= piece.washed[k] > 0; }
      }
      if (!any) continue;
      if (done) { this.level(piece); continue; }
      const { box } = piece;
      let moved = 0;
      for (let j = box.z0; j < box.z1; j += 1) {
        const v = j * 4 / PIECE, b = Math.floor(v), fv = v - b;
        for (let i = box.x0; i < box.x1; i += 1) {
          const u = i * 4 / PIECE, a = Math.floor(u), fu = u - a, k = b * 5 + a, w = piece.washed;
          const t = (w[k] * (1 - fu) + w[k + 1] * fu) * (1 - fv) + (w[k + 5] * (1 - fu) + w[k + 6] * fu) * fv;
          if (t <= 0) continue;
          // Falls to nothing at t = 1 as (1 − t)², whatever the step.
          const keep = Math.max(0, 1 - 2 * dt / WASH_TIME / Math.max(dt / WASH_TIME, 1 - t + dt / WASH_TIME));
          const at = j * PIECE + i, h = piece.height[at];
          moved = Math.max(moved, Math.abs(h) * (1 - keep), (piece.ripples[at] - 1 + t) * 1e-3);
          piece.height[at] = h * keep;
          piece.ripples[at] = Math.min(piece.ripples[at], 1 - t);
        }
      }
      if (moved > 1e-5) this.touch(piece);
      // The wave reached only a part of it and has done its work there: the next print here waits for the next water.
      if (!going) { piece.washed.fill(0); piece.wet = false; }
    }
  }

  private level(piece: SandPiece): void {
    piece.height.fill(0);
    piece.ripples.fill(0);
    piece.flat = true;
    this.touch(piece);
    piece.box = { x0: PIECE, x1: 0, z0: PIECE, z1: 0 };
  }

  private touch({ i, j, box }: SandPiece): void {
    if (box.x1 > box.x0) this.wait(i, j, i * PIECE + box.x0, i * PIECE + box.x1, j * PIECE + box.z0, j * PIECE + box.z1);
  }
}
