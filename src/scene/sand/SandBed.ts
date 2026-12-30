/**
 * The sand's own memory (`?beachSand=deep`): how far every point near the tracks lies under or over the untouched beach. Pieces of `PIECE` points a side
 * are made where a foot has been and lie fixed in the world. A foot presses sand down, part of it goes up beside the foot, and loose sand slides until it
 * rests. Drawing and light come after (`DeepSand.ts`); nothing here knows them, and nothing of the sea or the walk reads it.
 */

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
  /** Nothing pressed since a wave went over it. */
  flat: boolean;
}

/** A rectangle of points, in the world's own count, ends left out. */
export interface Points { x0: number; x1: number; z0: number; z1: number }

const REACH = 38;
const SPAN = 2 * REACH;
/** How far from the sole's edge the raised sand lies, m. */
const RIM = 0.017;
/** A wave's work: the time a print needs to go, s (`BeachFootprints`' own, so the wash looks as today), and the depth it takes, m. */
const WASH_TIME = 1.65;
const WASH_DEPTH = 0.012;

const smooth = (t: number) => { const c = t < 0 ? 0 : t > 1 ? 1 : t; return c * c * (3 - 2 * c); };

export class SandBed {
  readonly pieces = new Map<number, SandPiece>();
  /** What changed since `takeChanged`, a rectangle a foot or a washed piece. */
  private changed: Points[] = [];
  private clock = 0;
  private asked = 0;
  private wetting = false;
  // A foot's surroundings, worked on in one block.
  private readonly h = new Float32Array(SPAN * SPAN);
  private readonly was = new Float32Array(SPAN * SPAN);
  private readonly top = new Float32Array(SPAN * SPAN);
  private readonly far = new Float32Array(SPAN * SPAN);

  /** `most` pieces are kept; the ones longest untouched go first. */
  constructor(readonly most = 480) {}

  clear(): void {
    this.pieces.clear();
    this.changed = [];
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
      piece = { i, j, height: new Float32Array(PIECE * PIECE), ripples: new Float32Array(PIECE * PIECE).fill(1), used: 0, washed: new Float32Array(25), flat: true };
      this.pieces.set(key, piece);
    }
    piece.used = ++this.clock;
    if (piece.flat) { piece.flat = false; piece.washed.fill(0); }
    return piece;
  }

  /** Height over the untouched beach at a point of the world's count, m. */
  heightOf(ix: number, iz: number): number {
    const i = Math.floor(ix / PIECE), j = Math.floor(iz / PIECE);
    return this.piece(i, j)?.height[(iz - j * PIECE) * PIECE + ix - i * PIECE] ?? 0;
  }

  takeChanged(): Points[] {
    const { changed } = this;
    this.changed = [];
    return changed;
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
  private slide(h: Float32Array, top: Float32Array, drop: number, times: number, i0: number, i1: number, j0: number, j1: number): void {
    const slant = drop * Math.SQRT2;
    for (let n = 0; n < times; n += 1) {
      let any = false;
      for (let j = j0; j < j1; j += 1) for (let i = i0; i < i1; i += 1) {
        const at = j * SPAN + i;
        // Right, down and the two slants down: every pair once.
        for (let k = 0; k < 4; k += 1) {
          const to = at + (k === 0 ? 1 : k === 1 ? SPAN : k === 2 ? SPAN + 1 : SPAN - 1);
          const most = k < 2 ? drop : slant;
          const d = h[at] - h[to];
          if (d > most) {
            const q = Math.min((d - most) * 0.3, Math.max(0, top[to] - h[to]));
            if (q > 1e-7) { h[at] -= q; h[to] += q; any = true; }
          } else if (d < -most) {
            const q = Math.min((-d - most) * 0.3, Math.max(0, top[at] - h[at]));
            if (q > 1e-7) { h[at] += q; h[to] -= q; any = true; }
          }
        }
      }
      if (!any) return;
    }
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
    // A wave stays over a place for a second or more: a piece is asked for its water each eighth time, and all of them as soon as one has got wet, so that
    // the corners two pieces share go together.
    this.asked = (this.asked + 1) % 8;
    const all = this.wetting;
    this.wetting = false;
    let n = 0;
    for (const piece of this.pieces.values()) {
      n += 1;
      if (piece.flat || (!all && n % 8 !== this.asked && piece.washed.every((w) => w <= 0))) continue;
      let any = false, done = true;
      for (let b = 0; b < 5; b += 1) for (let a = 0; a < 5; a += 1) {
        const k = b * 5 + a;
        if (piece.washed[k] <= 0) {
          const x = (piece.i + a / 4) * PIECE * CELL, z = (piece.j + b / 4) * PIECE * CELL;
          if (depthAt(x, z) > WASH_DEPTH) { piece.washed[k] = 1e-6; this.wetting = true; }
        }
        if (piece.washed[k] > 0) { piece.washed[k] = Math.min(1, piece.washed[k] + dt / WASH_TIME); any = true; }
        if (piece.washed[k] < 1) done = false;
      }
      if (!any) continue;
      if (done) { this.level(piece); continue; }
      for (let j = 0; j < PIECE; j += 1) {
        const v = j * 4 / PIECE, b = Math.floor(v), fv = v - b;
        for (let i = 0; i < PIECE; i += 1) {
          const u = i * 4 / PIECE, a = Math.floor(u), fu = u - a, k = b * 5 + a, w = piece.washed;
          const t = (w[k] * (1 - fu) + w[k + 1] * fu) * (1 - fv) + (w[k + 5] * (1 - fu) + w[k + 6] * fu) * fv;
          if (t <= 0) continue;
          // Falls to nothing at t = 1 as (1 − t)², whatever the step.
          const keep = Math.max(0, 1 - 2 * dt / WASH_TIME / Math.max(dt / WASH_TIME, 1 - t + dt / WASH_TIME));
          const at = j * PIECE + i;
          piece.height[at] *= keep;
          piece.ripples[at] = Math.min(piece.ripples[at], 1 - t);
        }
      }
      this.touch(piece);
    }
  }

  private level(piece: SandPiece): void {
    piece.height.fill(0);
    piece.ripples.fill(0);
    piece.flat = true;
    this.touch(piece);
  }

  private touch(piece: SandPiece): void {
    this.changed.push({ x0: piece.i * PIECE, x1: (piece.i + 1) * PIECE, z0: piece.j * PIECE, z1: (piece.j + 1) * PIECE });
  }
}
