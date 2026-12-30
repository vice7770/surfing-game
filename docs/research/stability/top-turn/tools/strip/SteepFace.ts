/**
 * Dev only (`?testFace=<degrees>`): one straight-crested wave with a face as steep as asked, which travels without changing.
 *
 * The question it answers is what the surfer can do on a face like the one of clip 51 (`docs/research/stability/vertical-turn/README.md`). It isn't a wave the sea makes: a real face of 80 degrees is
 * on its way to throwing its lip. Here it stays as it is, so that every ride meets the same water.
 *
 * **The shape.** `top` is the steepest angle, deg. The face keeps it from 72 % of the height to 92 %, and rounds over into the crest above that. Its low third is a wide bend (0.44 of `top` at a third of
 * the height), its middle a tight one. For 80 degrees: about 25 in the middle of the low third, 57 half way up. Behind the crest it falls away over some 15 m.
 *
 * **The flow.** Seen by somebody who travels with the wave, nothing changes: the water comes at the face with the wave's speed `c`, runs up it along the surface and over the crest. Its speed there follows
 * from its height alone (Bernoulli, the same air pressure all along): q² = c² − 2 g η. In the world that is `c` toward the beach plus q up along the face.
 */
import type { SurfWater, WaterSample } from '../../../../../../src/physics/SurfWater';

const G = 9.81;
const RAD = Math.PI / 180;
const smooth = (t: number): number => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));

export interface SteepFaceOptions {
  /** The steepest angle of the face, deg from level. */
  top: number;
  /** Trough to crest, m. */
  height?: number;
  /** The still water's depth, m. */
  depth?: number;
  /** The wave's own speed, m/s; none: √(g (depth + height)). */
  speed?: number;
  /** Where the crest is at time 0, m (z). */
  crest?: number;
  /** `bend` (none given): the low third gentle and the turn upward tight, as read from the video. `round`: one even bend from the foot to the top, the kindest face with the same height and the same top. */
  shape?: 'bend' | 'round';
}

/** What the surface is at one place: its height, m; its tilt dη/dz; its bend, 1/m (+ where it is hollow); the water's own speed along it as the wave sees it, m/s. */
export interface FacePoint { d: number; eta: number; slope: number; bend: number; q: number }

/** Places every STEP m along the surface, from FRONT m ahead of the crest to BACK m behind. */
const STEP = 0.004;

export class SteepFace {
  readonly top: number;
  readonly height: number;
  readonly depth: number;
  readonly speed: number;
  readonly crest0: number;
  readonly round: boolean;
  time = 0;
  /** Along the surface from the foot of the face to far behind the crest: d (m ahead of the crest), the height, the tilt and the bend. */
  private readonly d: Float64Array;
  private readonly y: Float64Array;
  private readonly tilt: Float64Array;
  private readonly bendAt: Float64Array;
  /** From a place across the wave to the first of its rows. */
  private readonly rows: Int32Array;
  private readonly rowStep = 0.002;
  /** How far ahead of the crest the face begins, m. */
  readonly foot: number;
  readonly back: number;

  constructor(options: SteepFaceOptions) {
    this.top = options.top * RAD;
    this.height = options.height ?? 2.4;
    this.depth = options.depth ?? 3;
    this.speed = options.speed ?? Math.sqrt(G * (this.depth + this.height));
    this.crest0 = options.crest ?? 0;
    this.round = options.shape === 'round';
    const H = this.height;
    const d: number[] = [], y: number[] = [], a: number[] = [];
    // Up the face: the angle follows from the height reached. The first and the last millimetres are round, so the angle grows with the root of the height there.
    let at = 0, up = 1e-7;
    while (up < H * (1 - 3e-5)) {
      const angle = this.angleAt(up / H);
      d.push(at); y.push(up); a.push(angle);
      const mid = this.angleAt(Math.min(1, (up + 0.5 * STEP * Math.sin(angle)) / H));
      at -= STEP * Math.cos(mid);
      up += Math.max(1e-9, STEP * Math.sin(mid));
      if (d.length > 40000) throw new Error('the face has no end');
    }
    const n = d.length;
    const foot = -at;
    // The back: from the crest down to still water over BACK m, a smooth step.
    const BACK = 15;
    for (let s = STEP; s < BACK; s += STEP) {
      const t = s / BACK;
      d.push(at - s); y.push(H * (1 - smooth(t))); a.push(-Math.atan((H * 6 * t * (1 - t)) / BACK));
    }
    this.foot = foot;
    this.back = BACK;
    // d is measured from the crest, + toward the beach.
    this.d = Float64Array.from(d, (v) => v + foot);
    this.y = Float64Array.from(y);
    this.tilt = Float64Array.from(a, (v) => -Math.tan(v));
    this.bendAt = new Float64Array(d.length);
    for (let i = 1; i + 1 < d.length; i += 1) {
      const run = Math.hypot(d[i + 1] - d[i - 1], y[i + 1] - y[i - 1]);
      this.bendAt[i] = i === n ? 0 : (a[i + 1] - a[i - 1]) / run;
    }
    const span = foot + BACK;
    this.rows = new Int32Array(Math.ceil(span / this.rowStep) + 2);
    let row = 0;
    for (let k = 0; k < this.rows.length; k += 1) {
      const where = foot - k * this.rowStep;
      while (row + 1 < this.d.length && this.d[row + 1] > where) row += 1;
      this.rows[k] = row;
    }
  }

  /** The face's angle at a share of its height, rad. */
  private angleAt(s: number): number {
    if (this.round) {
      // A circle's arc that reaches the top angle at 92 % of the height, then the same round crest.
      const over = s > 0.92 ? Math.sqrt(Math.max(0, (1 - s) / 0.08)) : 1;
      return Math.acos(1 - Math.min(1, Math.max(0, s) / 0.92) * (1 - Math.cos(this.top))) * over;
    }
    const low = 0.4375 * Math.sqrt(3 * Math.max(0, s));
    const face = low + (1 - Math.min(1, low)) * smooth((s - 1 / 3) / (0.72 - 1 / 3));
    const cap = s > 0.92 ? Math.sqrt(Math.max(0, (1 - s) / 0.08)) : 1;
    return this.top * Math.min(1, face) * cap;
  }

  crestAt(time: number): number { return this.crest0 + this.speed * time; }

  private rowOf(d: number): number {
    const k = Math.floor((this.foot - d) / this.rowStep);
    let row = this.rows[Math.max(0, Math.min(this.rows.length - 1, k))];
    while (row + 1 < this.d.length && this.d[row + 1] > d) row += 1;
    return row;
  }

  private still(d: number, out: FacePoint): FacePoint {
    out.d = d; out.eta = 0; out.slope = 0; out.bend = 0; out.q = this.speed;
    return out;
  }

  private fill(row: number, t: number, d: number, out: FacePoint): FacePoint {
    const { y, tilt, bendAt } = this;
    const next = Math.min(row + 1, y.length - 1);
    out.d = d;
    out.eta = y[row] + t * (y[next] - y[row]);
    out.slope = tilt[row] + t * (tilt[next] - tilt[row]);
    out.bend = bendAt[row] + t * (bendAt[next] - bendAt[row]);
    out.q = Math.sqrt(Math.max(0, this.speed * this.speed - 2 * G * out.eta));
    return out;
  }

  /** The surface straight above or below a place `d` m ahead of the crest. */
  above(d: number, out: FacePoint): FacePoint {
    if (d >= this.foot || d <= -this.back + STEP) return this.still(d, out);
    const row = this.rowOf(d), next = Math.min(row + 1, this.d.length - 1), run = this.d[row] - this.d[next];
    return this.fill(row, run > 0 ? Math.min(1, Math.max(0, (this.d[row] - d) / run)) : 0, d, out);
  }

  /** The place on the surface nearest to a point `d` m ahead of the crest at height `y`; returns how deep the point is, m, square to the surface (+ in the water). */
  nearest(d: number, y: number, out: FacePoint): number {
    if (d >= this.foot + 0.6 || d <= -this.back + 0.6) { this.still(d, out); return -y; }
    const D = this.d, Y = this.y, last = D.length - 1;
    let row = d >= this.foot ? 0 : this.rowOf(d);
    const away = (i: number): number => (D[i] - d) ** 2 + (Y[i] - y) ** 2;
    let best = away(row);
    // Downhill in distance, in strides that shrink: the surface near a board bends one way at a time.
    for (let stride = 64; stride >= 1; stride >>= 1) {
      for (;;) {
        const fore = row + stride <= last ? away(row + stride) : Infinity, aft = row - stride >= 0 ? away(row - stride) : Infinity;
        if (fore < best && fore <= aft) { best = fore; row += stride; } else if (aft < best) { best = aft; row -= stride; } else break;
      }
    }
    if (row === 0 && d >= this.foot) { this.still(d, out); return -y; }
    // Between two rows: along the tangent.
    const cos = 1 / Math.sqrt(1 + this.tilt[row] ** 2), sin = -this.tilt[row] * cos;
    const along = -(d - D[row]) * cos + (y - Y[row]) * sin;
    const t = along / STEP;
    if (t >= 0) this.fill(row, Math.min(1, t), D[row], out);
    else if (row > 0) this.fill(row - 1, Math.max(0, 1 + t), D[row], out);
    else this.fill(row, 0, D[row], out);
    const c2 = 1 / Math.sqrt(1 + out.slope * out.slope);
    // The outward normal is (−slope, 1): + toward the beach on the face.
    const px = D[row] - along * cos, py = Y[row] + along * sin;
    out.d = px;
    return -((d - px) * -out.slope + (y - py)) * c2;
  }
}

/**
 * How a body finds the water on the face. `game`: as the game's own water does it, from the surface straight above or below each point, with the upthrust along its tilt.
 * `sea`: as `game`, and the flow is the sea's own reconstruction too (`PhysicalSurfWater` without `flowW`): the mean flow under the surface, c η / (h + η), and all of the surface's rise as upward flow.
 * `square`: from the nearest surface, how deep a point is measured square to it, and the upthrust and the water's own acceleration as the flow has them.
 */
export type FaceContact = 'game' | 'square' | 'sea';

/** The wave alone as a water to ride on, for a bench without a sea. It takes no push from the board. */
export class SteepFaceWater implements SurfWater {
  private offset = 0;
  private readonly at: FacePoint = { d: 0, eta: 0, slope: 0, bend: 0, q: 0 };
  constructor(readonly face: SteepFace, readonly contact: FaceContact = 'game') {}
  setSampleTime(offset: number): void { this.offset = offset; }
  addReaction(): void { /* The board rides the wave and doesn't change it. */ }
  surfaceAt(_x: number, z: number): number { return this.face.above(z - this.face.crestAt(this.face.time + this.offset), this.at).eta; }
  sampleAt(_x: number, y: number, z: number, out: WaterSample): WaterSample {
    const { face, at } = this;
    const d = z - face.crestAt(face.time + this.offset);
    return sampleFace(face, d, y, this.contact, at, out);
  }
}

export function sampleFace(face: SteepFace, d: number, y: number, contact: FaceContact, at: FacePoint, out: WaterSample): WaterSample {
  let surface: number;
  if (contact === 'square') {
    const deep = face.nearest(d, y, at);
    surface = y + deep / Math.sqrt(1 + at.slope * at.slope);
  } else surface = face.above(d, at).eta;
  const cos = 1 / Math.sqrt(1 + at.slope * at.slope);
  out.surfaceY = surface;
  out.stillDepth = face.depth;
  out.bedY = -face.depth;
  out.waterDepth = surface + face.depth;
  out.wet = true;
  out.outsideDomain = false;
  out.slopeX = 0;
  out.slopeZ = at.slope;
  out.normalX = 0;
  out.normalY = cos;
  out.normalZ = -at.slope * cos;
  out.flowX = 0;
  out.flowY = -at.slope * cos * at.q;
  out.flowZ = face.speed - cos * at.q;
  if (contact === 'sea') {
    const share = Math.min(1, Math.max(0, (y + face.depth) / (surface + face.depth)));
    out.flowZ = (face.speed * surface) / (surface + face.depth);
    out.flowY = -face.speed * at.slope * share;
  }
  out.regime = 'profile';
  out.breaking = 0;
  out.voidFraction = 0;
  out.turbulence = 0;
  out.bedNormalX = 0;
  out.bedNormalY = 1;
  out.bedNormalZ = 0;
  if (contact === 'square') {
    // Along the surface the water slows as it climbs, g sin; square to it, it turns with the bend, q² × bend.
    const sin = -at.slope * cos, turn = at.q * at.q * at.bend;
    out.flowAccelX = 0;
    out.flowAccelY = -G * sin * sin + turn * cos;
    out.flowAccelZ = G * sin * cos + turn * sin;
    out.buoyancyNormal = Math.max(0, cos + turn / G);
  }
  return out;
}
