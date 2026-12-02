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
 * Cuts the jet off a drawn profile (PROFILE_POINTS (x, y) pairs, in place): the root is the vertical through the throat
 * (as `ThrownLip`'s `rootMiddle`), and every point from its crossing with the outer surface to the throat is laid on that
 * vertical, top to throat, evenly by index, so the landmarks and the point count stand. Returns false, the profile
 * untouched, where there is no overhang (the tip not ahead of the throat) or its root's top lies behind the crest.
 */
export function cutJet(p: Float32Array): boolean {
  const xt = p[2 * LANDMARK.throat];
  const yt = p[2 * LANDMARK.throat + 1];
  let j0 = -1;
  for (let i = 0; i < LANDMARK.lip; i += 1) if ((p[2 * i] - xt) * (p[2 * i + 2] - xt) <= 0) j0 = i;
  if (j0 < LANDMARK.crest || !(p[2 * LANDMARK.lip] > xt)) return false;
  const x0 = p[2 * j0];
  const x1 = p[2 * j0 + 2];
  const t = x1 !== x0 ? (xt - x0) / (x1 - x0) : 0;
  const top = p[2 * j0 + 1] + t * (p[2 * j0 + 3] - p[2 * j0 + 1]);
  const span = LANDMARK.throat - j0;
  for (let i = j0 + 1; i < LANDMARK.throat; i += 1) {
    const s = (i - j0) / span;
    p[2 * i] = xt;
    p[2 * i + 1] = top + s * (yt - top);
  }
  return true;
}
