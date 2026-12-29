import { devParam } from '../devTools';

/**
 * `?lipThrow=steep` (canyon-bend, 2026-12-29), off by default: the spilling lip is thrown only off a face that is steep enough to throw one, and
 * its upper edge stands level with the crest, not over it. Until then every wave's front end drew the same lip, on a face of 12 to 29 degrees too:
 * 0.25 to 0.45 m over the crest along 6 to 9 m of the wave and 1.3 to 2.4 m ahead of it, seen from the beach as a hump of the wave toward the
 * surfer. A gentle face spills: its white starts at the crest, and the live foam's pieces draw that by themselves, so the switch is read only
 * where they do. Drawn only: the sea, its white and the pieces' births are as without it. Online rooms pin it absent (`src/main.ts`).
 */
export function lipThrowSwitch(search?: string): { lipThrow?: 'steep' } {
  return devParam('lipThrow', search)?.trim().toLowerCase() === 'steep' ? { lipThrow: 'steep' } : {};
}

/**
 * `from`, `whole`: no lip under the first angle, all of it from the second, degrees. A travelling wave that keeps its shape is never steeper than the
 * 30 degrees of the limiting (Stokes) wave: a face past that is on its way to pitch. `ahead`: how far before the crest the face is read, and `over`: the stretch
 * its slope is taken over, both in wave heights; `beside`: the share is evened out with its neighbours this far along the wave, m.
 */
export const LIP_THROW = { from: 30, whole: 42, ahead: 1.5, over: 0.4, beside: 2.5 } as const;

/** How much of the lip a face throws whose steepest stretch stands at `degrees`: 0 none, 1 whole, softly between. */
export function throwShare(degrees: number): number {
  const t = Math.min(1, Math.max(0, (degrees - LIP_THROW.from) / (LIP_THROW.whole - LIP_THROW.from)));
  return t * t * (3 - 2 * t);
}

const STEPS = 12;
const heights = new Float64Array(STEPS + 1);
/** The steepest stretch of the face before a crest, degrees: `face(a)` the water `a` m ahead of the crest, m, on a wave `height` m high. */
export function faceAngle(face: (a: number) => number, height: number): number {
  if (!(height > 0)) return 0;
  const step = (LIP_THROW.ahead * height) / STEPS, over = Math.round((LIP_THROW.over / LIP_THROW.ahead) * STEPS);
  let fall = 0;
  for (let k = 0; k <= STEPS; k += 1) {
    heights[k] = face(k * step);
    if (k >= over) fall = Math.max(fall, heights[k - over] - heights[k]);
  }
  return (Math.atan2(fall, over * step) * 180) / Math.PI;
}

/** The shares of one run of slices, evened out along the wave (`LIP_THROW.beside`): each its neighbours' mean, the near ones counting most. */
export function evenShares(shares: ArrayLike<number>, xs: ArrayLike<number>, first: number, last: number, out: Float64Array): void {
  for (let s = first; s <= last; s += 1) {
    let sum = 0, weight = 0;
    for (let q = first; q <= last; q += 1) {
      const w = 1 - Math.abs(xs[q] - xs[s]) / LIP_THROW.beside;
      if (w > 0) { sum += w * shares[q]; weight += w; }
    }
    out[s] = weight > 0 ? sum / weight : shares[s];
  }
}
