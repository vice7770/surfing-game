/**
 * The Canyon's steep pocket as a map (second pass, 2026-12-15): the water beside the foam is moved across shore, never
 * re-sampled. A point of the sea's own surface at (x, z) is drawn and felt at (x, z + s(x, z)), at its own height. The
 * shift s is a formula of z in each lane (a line across shore every `POCKET_LANE_SPACING` m along shore) and a cubic
 * B-spline between lanes, so the steep face is the sea's own smooth face squeezed toward its half-height point: its shape
 * does not depend on where the crest sits between two render nodes, which is what made the first pass flicker.
 *
 * One lane, with u = z − pivot:
 *   s(u) = −k · ( G(u) + up·B(u) − down·F(u) )
 * - G is u held between −up and down (smooth corners `EDGE_UP`, `EDGE_DOWN` wide): between them the face is squeezed
 *   about the pivot by the factor 1 − k, so every slope there grows by 1/(1 − k).
 * - B gives the crest's shift back just behind the crest, over `BACK` m (as near the crest as it can: the further back it
 *   is given, the more water the squeezed section loses), and F gives the trough's shift back over the flat water ahead
 *   (`AHEAD`).
 * ds/dz ≥ −k everywhere, and k < 1, so the map never folds.
 *
 * What is moved is the sea's surface a little smoothed: the cubic curve through one-metre nodes changes its slope by a few
 * per cent as a crest crosses a node (about ±0.6° on a 20° face, in the game without any pocket), and a squeezed face
 * shows it twice as large. So where a lane squeezes, the height is the mean of the curve a quarter of a metre seaward and a
 * quarter shoreward (`SMOOTH_HALF`), which cancels that ripple's first harmonic; `w` is that mean's share, 1 over the face
 * and fading out over `SMOOTH_FADE` m beyond it. It lowers a crest by a centimetre at most.
 *
 * The same numbers go to the worker's felt water, the page's own samplers and the water's shader (`pocketGlsl`).
 */

/** Runs drawn and felt at once (one per breaking crest and arm). */
export const POCKET_SLOTS = 6;
/** Lanes a run carries. */
export const POCKET_LANES = 18;
/** Metres along shore between two lanes. */
export const POCKET_LANE_SPACING = 2;
/** Floats per slot's head: lane 0's x, the number of lanes (0: none), the least and the greatest z the map moves. */
export const POCKET_HEAD = 4;
/** Floats per lane: pivot z, k, up, down. */
export const POCKET_LANE_STRIDE = 4;
export const POCKET_SLOT_FLOATS = POCKET_HEAD + POCKET_LANES * POCKET_LANE_STRIDE;
export const POCKET_FLOATS = POCKET_SLOTS * POCKET_SLOT_FLOATS;

/** The squeeze's smooth corners at the crest's end and at the trough's, m. */
export const EDGE_UP = 0.8;
export const EDGE_DOWN = 1.4;
/** Where the crest's shift is given back, m behind the squeeze. */
export const BACK = 3;
/** Where the trough's shift is given back, m ahead of the squeeze. */
export const AHEAD = 7;
/** The smoothed height: the mean of the sea's curve this far seaward and shoreward, m; its share fades out over `SMOOTH_FADE` m. */
export const SMOOTH_HALF = 0.25;
export const SMOOTH_FADE = 3;
/** The share is whole from this squeeze up. */
export const SMOOTH_FROM = 0.1;
/** The largest squeeze a lane may carry: the face never shorter than this share of the sea's own. */
export const MAX_K = 0.72;

const smooth = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
const smoothSlope = (t: number) => (t <= 0 || t >= 1 ? 0 : 6 * t * (1 - t));
/** ∫ smooth: 0 below 0, t − ½ above 1. */
const ramp = (t: number) => (t <= 0 ? 0 : t >= 1 ? t - 0.5 : t * t * t * (1 - 0.5 * t));

/** A lane's own shift, its slope across shore and its smoothing share, written to `out[0..2]`. */
export function laneShift(u: number, k: number, up: number, down: number, out: Float64Array | number[]): void {
  if (!(k > 0)) { out[0] = 0; out[1] = 0; out[2] = 0; return; }
  const a = (down - u) / EDGE_DOWN + 0.5;
  const b = (u + up) / EDGE_UP + 0.5;
  const held = down - EDGE_DOWN * ramp(a) - up + EDGE_UP * ramp(b) - u;
  const window = smooth(a) + smooth(b) - 1;
  const behind = -up - u;
  const back = smooth(behind / BACK);
  const backSlope = -smoothSlope(behind / BACK) / BACK;
  const front = smooth((u - down) / AHEAD);
  const frontSlope = smoothSlope((u - down) / AHEAD) / AHEAD;
  out[0] = -k * (held + up * back - down * front);
  out[1] = -k * (window + up * backSlope - down * frontSlope);
  out[2] = Math.min(1, k / SMOOTH_FROM) * smooth((u + up + 1 + SMOOTH_FADE) / SMOOTH_FADE) * smooth((down + 2 + SMOOTH_FADE - u) / SMOOTH_FADE);
}

/** How far across shore a lane's map reaches from its pivot: seaward and shoreward, m. */
export function laneReachBack(up: number): number { return up + Math.max(BACK, 1 + SMOOTH_FADE) + EDGE_UP; }
export function laneReachAhead(down: number): number { return down + AHEAD + EDGE_DOWN; }

/** The shift at a point, with its slopes: `out` = [s, ∂s/∂x, ∂s/∂z]. */
export interface PocketShift { s: number; sx: number; sz: number; w: number }

/**
 * The map over one set of lanes (`POCKET_FLOATS`, as `CanyonPocket` writes them). Everything is read from the array at
 * each call, so the same object serves the worker's live lanes and a snapshot's copy.
 */
export class PocketMap {
  private readonly pair = [0, 0, 0];
  private readonly result: PocketShift = { s: 0, sx: 0, sz: 0, w: 0 };

  constructor(readonly lanes: Float32Array | Float64Array) {}

  /** Whether any run is live. */
  get live(): boolean {
    for (let slot = 0; slot < POCKET_SLOTS; slot += 1) if (this.lanes[slot * POCKET_SLOT_FLOATS + 1] > 0) return true;
    return false;
  }

  /** The shift where the water at source (x, z) goes; the same object each call. */
  shiftAt(x: number, z: number): PocketShift {
    const { lanes, pair, result } = this;
    let s = 0, sx = 0, sz = 0, share = 0;
    for (let slot = 0; slot < POCKET_SLOTS; slot += 1) {
      const head = slot * POCKET_SLOT_FLOATS;
      const count = lanes[head + 1];
      if (!(count > 0) || z < lanes[head + 2] || z > lanes[head + 3]) continue;
      const g = (x - lanes[head]) / POCKET_LANE_SPACING;
      if (g <= -2 || g >= count + 1) continue;
      const i = Math.floor(g), t = g - i, t2 = t * t, t3 = t2 * t;
      for (let n = 0; n < 4; n += 1) {
        const lane = i - 1 + n;
        if (lane < 0 || lane >= count) continue;
        const o = head + POCKET_HEAD + lane * POCKET_LANE_STRIDE;
        const k = lanes[o + 1];
        if (!(k > 0)) continue;
        laneShift(z - lanes[o], k, lanes[o + 2], lanes[o + 3], pair);
        // The uniform cubic B-spline's weights and their slopes: never negative, so the blend never folds either.
        const w = n === 0 ? (1 - 3 * t + 3 * t2 - t3) / 6 : n === 1 ? (4 - 6 * t2 + 3 * t3) / 6 : n === 2 ? (1 + 3 * t + 3 * t2 - 3 * t3) / 6 : t3 / 6;
        const dw = n === 0 ? (-1 + 2 * t - t2) / 2 : n === 1 ? (-4 * t + 3 * t2) / 2 : n === 2 ? (1 + 2 * t - 3 * t2) / 2 : t2 / 2;
        s += w * pair[0];
        sz += w * pair[1];
        sx += (dw / POCKET_LANE_SPACING) * pair[0];
        share += w * pair[2];
      }
    }
    result.w = Math.min(1, share);
    result.s = s;
    result.sx = sx;
    result.sz = sz;
    return result;
  }

  /** Whether the map can move the water drawn at (x, z): a cheap box test (a metre spare each way across shore). */
  near(x: number, z: number): boolean {
    const { lanes } = this;
    for (let slot = 0; slot < POCKET_SLOTS; slot += 1) {
      const head = slot * POCKET_SLOT_FLOATS;
      const count = lanes[head + 1];
      if (!(count > 0) || z < lanes[head + 2] - 3 || z > lanes[head + 3] + 3) continue;
      const g = (x - lanes[head]) / POCKET_LANE_SPACING;
      if (g > -2 && g < count + 1) return true;
    }
    return false;
  }

  /**
   * Where the water drawn at (x, z) came from: the source z with z = source + s(x, source). The map is monotone
   * (∂/∂z ≥ 1 − `MAX_K`), so Newton's steps from z itself close on it; the result's shift is left in `shiftAt`'s object.
   */
  sourceZ(x: number, z: number): number {
    if (!this.near(x, z)) { this.result.s = this.result.sx = this.result.sz = this.result.w = 0; return z; }
    let source = z - this.shiftAt(x, z).s;
    for (let n = 0; n < 12; n += 1) {
      const shift = this.shiftAt(x, source);
      const miss = source + shift.s - z;
      if (Math.abs(miss) < 1e-9) break;
      source -= miss / (1 + shift.sz);
    }
    this.shiftAt(x, source);
    return source;
  }
}

/** A map over no lanes: every shift 0. */
export function emptyPocketLanes(): Float32Array {
  return new Float32Array(POCKET_FLOATS);
}
