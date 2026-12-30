/**
 * Dev only: `SteepFace` with its steepness falling off along the crest, as beside the foam of clip 51 (`docs/research/stability/vertical-turn/README.md`, step 2). The steep strip runs along the crest at `peel`
 * m/s, and the whole surface goes with it, so somebody who travels with the strip sees nothing change.
 *
 * **The shape.** `s` is how far along from the foam a place is, m. Every `s` has `SteepFace`'s own cross-section for the top angle there (`STRIP`), the crest straight and the height the same.
 *
 * **The flow.** Seen from the strip the water comes at `speed` toward the face and at `peel` along the crest, and stays on the surface. Nothing pushes it along the crest, so that part stays as it is (in the
 * world: none). Across, its speed is `SteepFace`'s from the height, q² = c² − 2 g η, turned so that it follows the surface where that draws back or comes on along the crest.
 *
 * Everything is worked out once on a grid (5 cm across the wave and up, 25 cm along) and read between its points.
 */
import type { SurfWater, WaterSample } from '../../../../../../src/physics/SurfWater';
import { SteepFace, type FacePoint } from './SteepFace';

const G = 9.81;
/** The top angle, deg, by the distance from the foam, m: read from the clip up to 4 m, a guess past that. */
export const STRIP: readonly (readonly [number, number])[] = [[0, 80], [2, 70], [4, 55], [8, 30], [12, 22]];

/** A smooth way through the points, flat past both ends, with no hump between two of them (Fritsch and Carlson). */
export function topAt(s: number, points: readonly (readonly [number, number])[] = STRIP): number {
  const n = points.length;
  if (s <= points[0][0]) return points[0][1];
  if (s >= points[n - 1][0]) return points[n - 1][1];
  let i = 0;
  while (s > points[i + 1][0]) i += 1;
  const rise = (k: number): number => (points[k + 1][1] - points[k][1]) / (points[k + 1][0] - points[k][0]);
  const tilt = (k: number): number => {
    if (k === 0 || k === n - 1) return 0;
    const a = rise(k - 1), b = rise(k);
    return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
  };
  const w = points[i + 1][0] - points[i][0], t = (s - points[i][0]) / w;
  const m0 = tilt(i) * w, m1 = tilt(i + 1) * w, p0 = points[i][1], p1 = points[i + 1][1];
  return p0 + t * (m0 + t * (3 * (p1 - p0) - 2 * m0 - m1 + t * (2 * (p0 - p1) + m0 + m1)));
}

/** The fields of a grid point: the depth square to the surface (+ in the water), the outward normal, the water in the world and its own acceleration; each (s, y, d). */
const F = 10;
const DD = 0.05, DY = 0.05, DS = 0.25;
const D0 = -5, Y0 = -0.9, Y1 = 3.4;

export interface StripOptions { shape?: 'bend' | 'round'; height?: number; depth?: number; peel?: number; points?: readonly (readonly [number, number])[];
  /** How far from the foam the shape is worked out, m; it stays as it is there past that. None: 13. */
  reach?: number;
  /** How far behind the foam's line, where the wave is broken, m. None: 2. */
  behind?: number }
/** What the surface is at a point: how deep it is, and the outward normal, the flow and its acceleration there, along the crest (away from the foam), up and toward the beach. */
export interface StripPoint { deep: number; ns: number; ny: number; nd: number; us: number; uy: number; ud: number; as: number; ay: number; ad: number }

export class SteepStrip {
  readonly height: number;
  readonly depth: number;
  readonly speed: number;
  readonly peel: number;
  readonly foot: number;
  time = 0;
  /** Where the foam is at time 0, m along the crest from x = 0 (`FaceRide` sets it), and which way the strip runs in x. */
  foam = 0;
  side: 1 | -1 = 1;
  readonly faces: SteepFace[] = [];
  /** The first place along that is worked out, m from the foam. */
  private readonly s0: number;
  private readonly nd: number;
  private readonly ny: number;
  private readonly ns: number;
  private readonly grid: Float32Array;
  private readonly at: FacePoint = { d: 0, eta: 0, slope: 0, bend: 0, q: 0 };

  constructor(options: StripOptions = {}) {
    const points = options.points ?? STRIP;
    this.peel = options.peel ?? 6;
    const S0 = this.s0 = -(options.behind ?? 2);
    this.ns = Math.round(((options.reach ?? 13) - S0) / DS) + 1;
    for (let i = 0; i < this.ns; i += 1) this.faces.push(new SteepFace({ top: topAt(S0 + i * DS, points), shape: options.shape ?? 'bend', height: options.height, depth: options.depth }));
    const one = this.faces[0];
    this.height = one.height; this.depth = one.depth; this.speed = one.speed;
    this.foot = Math.max(...this.faces.map((f) => f.foot));
    this.nd = Math.ceil((this.foot + 1 - D0) / DD) + 1;
    this.ny = Math.round((Y1 - Y0) / DY) + 1;
    this.grid = new Float32Array(this.ns * this.ny * this.nd * F);
    this.fill();
  }

  crestAt(time: number): number { return this.speed * time; }
  /** How far along from the foam a place is at a time, m. */
  along(x: number, time: number): number { return this.side * x + this.foam - this.peel * time; }

  private fill(): void {
    const { grid, nd, ny, ns, faces, at, speed, peel, s0: S0 } = this;
    const feet = new Float32Array(ns * ny * nd * 3), index = (i: number, j: number, k: number): number => ((i * ny + j) * nd + k);
    const phi = new Float64Array(ns * ny * nd), tilt = new Float64Array(ns * ny * nd);
    for (let i = 0; i < ns; i += 1) for (let j = 0; j < ny; j += 1) for (let k = 0; k < nd; k += 1) {
      const n = index(i, j, k);
      phi[n] = faces[i].nearest(D0 + k * DD, Y0 + j * DY, at);
      tilt[n] = at.slope;
      feet[n * 3] = at.d; feet[n * 3 + 1] = at.eta;
    }
    for (let i = 0; i < ns; i += 1) for (let j = 0; j < ny; j += 1) for (let k = 0; k < nd; k += 1) {
      const n = index(i, j, k), o = n * F;
      const before = Math.max(0, i - 1), after = Math.min(ns - 1, i + 1);
      const along = (phi[index(after, j, k)] - phi[index(before, j, k)]) / ((after - before) * DS);
      const cos = 1 / Math.sqrt(1 + tilt[n] * tilt[n]), sin = -tilt[n] * cos, whole = 1 / Math.sqrt(1 + along * along);
      grid[o] = phi[n] * whole;
      grid[o + 1] = -along * whole; grid[o + 2] = cos * whole; grid[o + 3] = sin * whole;
      // Across the wave, seen from the strip: out of the cross-section's own plane of the surface by what the surface does along the crest, the rest up the face.
      const out = -peel * along, q2 = Math.max(0, speed * speed - 2 * G * feet[n * 3 + 1]), up = Math.sqrt(Math.max(0, q2 - out * out));
      grid[o + 4] = 0; grid[o + 5] = up * sin + out * cos; grid[o + 6] = speed - up * cos + out * sin;
    }
    // The water's own acceleration: how its way changes along its way, a hundredth of a second to either side of the nearest place on the surface.
    const T = 0.01, a = blank(), b = blank();
    for (let i = 0; i < ns; i += 1) for (let j = 0; j < ny; j += 1) for (let k = 0; k < nd; k += 1) {
      const n = index(i, j, k), o = n * F;
      if (Math.abs(phi[n]) > 1.2) continue;
      const d = feet[n * 3], y = feet[n * 3 + 1], s = S0 + i * DS, us = -peel, uy = grid[o + 5], ud = grid[o + 6] - speed;
      this.read(d + T * ud, y + T * uy, s + T * us, a); this.read(d - T * ud, y - T * uy, s - T * us, b);
      grid[o + 8] = (a.uy - b.uy) / (2 * T); grid[o + 9] = (a.ud - b.ud) / (2 * T);
    }
  }

  /** The fields at a point `d` m ahead of the crest, `y` up and `s` along from the foam. */
  read(d: number, y: number, s: number, out: StripPoint): StripPoint {
    const { grid, nd, ny, ns, s0: S0 } = this;
    const fk = Math.max(0, Math.min(nd - 1.001, (d - D0) / DD)), fj = Math.max(0, Math.min(ny - 1.001, (y - Y0) / DY)), fi = Math.max(0, Math.min(ns - 1.001, (s - S0) / DS));
    const k = Math.floor(fk), j = Math.floor(fj), i = Math.floor(fi), tk = fk - k, tj = fj - j, ti = fi - i;
    const v = this.sum; v.fill(0);
    for (let c = 0; c < 8; c += 1) {
      const w = (c & 1 ? tk : 1 - tk) * (c & 2 ? tj : 1 - tj) * (c & 4 ? ti : 1 - ti);
      if (w === 0) continue;
      const o = (((i + (c >> 2)) * ny + j + ((c >> 1) & 1)) * nd + k + (c & 1)) * F;
      for (let f = 0; f < F; f += 1) v[f] += w * grid[o + f];
    }
    const size = Math.hypot(v[1], v[2], v[3]) || 1;
    // Past the grid's own top and bottom the depth goes on with the height.
    out.deep = v[0] + (y < Y0 ? (Y0 - y) : y > Y1 ? (Y1 - y) : 0); out.ns = v[1] / size; out.ny = v[2] / size; out.nd = v[3] / size;
    out.us = v[4]; out.uy = v[5]; out.ud = v[6]; out.as = v[7]; out.ay = v[8]; out.ad = v[9];
    return out;
  }
  private readonly sum = new Float64Array(F);

  /** The surface straight above or below a place. */
  above(d: number, s: number): number {
    const f = Math.max(0, Math.min(this.ns - 1.001, (s - this.s0) / DS)), i = Math.floor(f), t = f - i;
    return (1 - t) * this.faces[i].above(d, this.at).eta + t * this.faces[i + 1].above(d, this.at).eta;
  }
}
export const blank = (): StripPoint => ({ deep: 0, ns: 0, ny: 1, nd: 0, us: 0, uy: 0, ud: 0, as: 0, ay: 0, ad: 0 });

/** The strip as a water to ride on, felt as `SteepFaceWater`'s `square`: from the nearest surface, with the upthrust and the acceleration the flow has. It takes no push from the board. */
export class SteepStripWater implements SurfWater {
  private offset = 0;
  private readonly at = blank();
  constructor(readonly face: SteepStrip) {}
  setSampleTime(offset: number): void { this.offset = offset; }
  addReaction(): void { /* The board rides the wave and doesn't change it. */ }
  surfaceAt(x: number, z: number): number { const t = this.face.time + this.offset; return this.face.above(z - this.face.crestAt(t), this.face.along(x, t)); }
  sampleAt(x: number, y: number, z: number, out: WaterSample): WaterSample {
    const { face, at } = this, t = face.time + this.offset;
    face.read(z - face.crestAt(t), y, face.along(x, t), at);
    const up = Math.max(0.05, at.ny);
    // The hull reads how much of its thickness is under in heights: deep times the normal's own rise.
    out.surfaceY = y + at.deep * up;
    out.stillDepth = face.depth; out.bedY = -face.depth; out.waterDepth = out.surfaceY + face.depth;
    out.wet = true; out.outsideDomain = false;
    out.normalX = face.side * at.ns; out.normalY = at.ny; out.normalZ = at.nd;
    out.slopeX = -out.normalX / up; out.slopeZ = -at.nd / up;
    out.flowX = face.side * at.us; out.flowY = at.uy; out.flowZ = at.ud;
    out.regime = 'profile'; out.breaking = 0; out.voidFraction = 0; out.turbulence = 0;
    out.bedNormalX = 0; out.bedNormalY = 1; out.bedNormalZ = 0;
    out.flowAccelX = face.side * at.as; out.flowAccelY = at.ay; out.flowAccelZ = at.ad;
    out.buoyancyNormal = Math.max(0, at.ny + (at.as * at.ns + at.ay * at.ny + at.ad * at.nd) / G);
    return out;
  }
}
