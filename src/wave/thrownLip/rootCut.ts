import { GRAVITY } from '../dispersion';
import { LANDMARK } from '../barrel/ProfileLibrary';
import { RELEASE_BIG } from './releaseTable';

/**
 * The thrown lip's cut of the drawn case (`TubeFace.thrown`; docs/research/thrown-lip): once a slice's rows start to
 * leave its root, the case's jet beyond the root is the thrown sheet's water, not the case's. So the loft, which both the
 * drawing and the rider's contact read, keeps only the root and the face, and the sheet alone is drawn and struck there.
 */

/** When a slice's first row leaves its root, s from its throw, at a case drawn at `scale` (h0, m): the release table's first time, Froude-scaled. */
export function releaseStart(scale: number): number {
  return RELEASE_BIG[0] * Math.sqrt(Math.max(0, scale) / GRAVITY);
}

/**
 * The rounded root's radius (`cutJet`'s `round`; docs/research/thrown-lip/look, the consult's B): a share of the cut
 * root's height, from the outer surface's crossing down to the throat.
 */
export const ROOT_ROUND = 1 / 3;

/** The rounded corner's samples (`roundTop`): a quadratic curve, before the even respacing by arc length. */
const ROUND_SAMPLES = 24;

/**
 * Cuts the jet off a drawn profile (PROFILE_POINTS (x, y) pairs, in place): the root is the vertical through the throat
 * (as `ThrownLip`'s `rootMiddle`), and every point from its crossing with the outer surface to the throat is laid on that
 * vertical, top to throat, evenly by index, so the landmarks and the point count stand. Returns false, the profile
 * untouched, where there is no overhang (the tip not ahead of the throat) or its root's top lies behind the crest.
 *
 * `round` (`?thrownSheet=smooth`): the root's top corner, where the outer surface meets the vertical, is rounded inside
 * the cut (`roundTop`), by `ROOT_ROUND` of the root's height. It only removes drawn water, and the vertical's middle,
 * where the rows leave, stays drawn.
 */
export function cutJet(p: Float32Array, round = false): boolean {
  const xt = p[2 * LANDMARK.throat];
  const yt = p[2 * LANDMARK.throat + 1];
  let j0 = -1;
  for (let i = 0; i < LANDMARK.lip; i += 1) if ((p[2 * i] - xt) * (p[2 * i + 2] - xt) <= 0) j0 = i;
  if (j0 < LANDMARK.crest || !(p[2 * LANDMARK.lip] > xt)) return false;
  const x0 = p[2 * j0];
  const x1 = p[2 * j0 + 2];
  const t = x1 !== x0 ? (xt - x0) / (x1 - x0) : 0;
  const top = p[2 * j0 + 1] + t * (p[2 * j0 + 3] - p[2 * j0 + 1]);
  if (round && roundTop(p, j0, xt, top, yt)) return true;
  const span = LANDMARK.throat - j0;
  for (let i = j0 + 1; i < LANDMARK.throat; i += 1) {
    const s = (i - j0) / span;
    p[2 * i] = xt;
    p[2 * i + 1] = top + s * (yt - top);
  }
  return true;
}

/**
 * The cut with its top corner rounded (`cutJet`'s `round`). The corner C = (xt, top) is replaced by a quadratic curve
 * from P1, on the outer surface `r` behind C along it (never behind the crest's landmark), to P2 = (xt, top − r) on the
 * vertical, with C as its control point, so it leaves the outer surface and joins the vertical along their own
 * directions; r = `ROOT_ROUND` × the root's height. Every point of the curve is kept on or under the outer surface and on
 * or behind the vertical, so it only removes drawn water. The points from P1 to the throat are then laid along the curve
 * and the vertical, evenly by arc length, the throat and the points before P1 untouched, so the landmarks and the point
 * count stand. The vertical's middle, where the rows leave (`rootMiddle`), stays on the drawn vertical (r < half the
 * height). False, the profile untouched, where the root has no height.
 */
function roundTop(p: Float32Array, j0: number, xt: number, top: number, yt: number): boolean {
  const height = top - yt;
  if (!(height > 0)) return false;
  const want = ROOT_ROUND * height;
  // P1: back along the outer surface from C, segment by segment, at most to the crest's landmark.
  let k1 = j0;
  let ax = xt;
  let ay = top;
  let walked = 0;
  let p1x = xt;
  let p1y = top;
  for (;;) {
    const bx = p[2 * k1];
    const by = p[2 * k1 + 1];
    const length = Math.hypot(ax - bx, ay - by);
    if (walked + length >= want) {
      const f = length > 0 ? (want - walked) / length : 0;
      p1x = ax + f * (bx - ax);
      p1y = ay + f * (by - ay);
      walked = want;
      break;
    }
    walked += length;
    p1x = bx;
    p1y = by;
    if (k1 <= LANDMARK.crest) break;
    ax = bx;
    ay = by;
    k1 -= 1;
  }
  // P1 lies on the segment from point k1 to the next (or on point k1 itself, at the crest); points k1 + 1 on are laid anew.
  const r = Math.min(walked, want);
  if (!(r > 0)) return false;
  const first = p1x === p[2 * k1] && p1y === p[2 * k1 + 1] ? k1 : k1 + 1;
  // The outer surface's height at x, from its own segments between P1 and C (the cut's top), for the clamp.
  const surfaceAt = (x: number): number => {
    for (let i = k1; i <= j0; i += 1) {
      const xa = p[2 * i];
      const xb = p[2 * i + 2];
      if ((xa - x) * (xb - x) <= 0 && xa !== xb) return p[2 * i + 1] + ((x - xa) / (xb - xa)) * (p[2 * i + 3] - p[2 * i + 1]);
    }
    return top;
  };
  // The path: the curve P1 → P2 (control C), then the vertical down to the throat.
  const px: number[] = [];
  const py: number[] = [];
  const p2y = top - r;
  for (let k = 0; k <= ROUND_SAMPLES; k += 1) {
    const s = k / ROUND_SAMPLES;
    const u = 1 - s;
    let x = u * u * p1x + 2 * u * s * xt + s * s * xt;
    let y = u * u * p1y + 2 * u * s * top + s * s * p2y;
    if (k > 0 && k < ROUND_SAMPLES) {
      x = Math.min(x, xt);
      y = Math.min(y, surfaceAt(x));
    }
    px.push(x);
    py.push(y);
  }
  px.push(xt);
  py.push(yt);
  const along = [0];
  for (let k = 1; k < px.length; k += 1) along.push(along[k - 1] + Math.hypot(px[k] - px[k - 1], py[k] - py[k - 1]));
  const total = along[along.length - 1];
  const count = LANDMARK.throat - first;
  let seg = 0;
  for (let i = first; i < LANDMARK.throat; i += 1) {
    const d = ((i - first) / count) * total;
    while (seg + 1 < along.length - 1 && along[seg + 1] < d) seg += 1;
    const span = along[seg + 1] - along[seg];
    const f = span > 0 ? Math.min(1, Math.max(0, (d - along[seg]) / span)) : 0;
    p[2 * i] = px[seg] + f * (px[seg + 1] - px[seg]);
    p[2 * i + 1] = py[seg] + f * (py[seg + 1] - py[seg]);
  }
  return true;
}
