import { Vector3 } from 'three';

const smooth = (x: number) => { const s = Math.max(0, Math.min(1, x)); return s * s * (3 - 2 * s); };

/**
 * A hand that swings from one side of a bent leg to the other goes round the outside of its knee (clip 54 at 0.41 to 0.52 s: from inside the bend to 16 cm beyond the knee), not through it: in the leg's own plane it is
 * `beyond` m out past the kneecap as it crosses, less by `lead` of what it still has to go to that plane, so that it goes out as it comes and not at the last moment (a hand thrown out in two pictures is held back as a
 * jump, `BodyInertia`, and goes through all the same). Eased in over `band` m; let go again as it is between `past` m off the plane on the other side.
 * A leg with its knee less than `bent` m off the straight line has no outside.
 */
export const PAST_KNEE = { beyond: 0.12, lead: 0.7, past: [0.15, 0.45], band: 0.12, bent: [0.05, 0.12] } as const;

const axis = new Vector3();
const out = new Vector3();
const off = new Vector3();
const from = new Vector3();

/** How far `hand` has to go for that, as a way (m) in `push`; 0 for one far enough. `side`: the side it goes to, 1 the way of (the knee's way out) x (from the ankle to the hip), or -1. */
export function pastKnee(hip: Vector3, knee: Vector3, ankle: Vector3, hand: Vector3, side: 1 | -1, push: Vector3): Vector3 {
  push.set(0, 0, 0);
  axis.subVectors(hip, ankle);
  const long = axis.length();
  if (long < 1e-6) return push;
  axis.divideScalar(long);
  out.subVectors(knee, ankle);
  const shin = out.dot(axis);
  const bend = out.addScaledVector(axis, -shin).length();
  const { beyond, lead, past, band, bent } = PAST_KNEE;
  let share = smooth((bend - bent[0]) / (bent[1] - bent[0]));
  if (share === 0) return push;
  out.divideScalar(bend);
  off.crossVectors(out, axis);
  from.subVectors(hand, knee);
  const up = from.dot(axis);
  const aside = side * from.dot(off);
  share *= 1 - smooth((aside - past[0]) / (past[1] - past[0]));
  // How far out it has to clear at that height: the kneecap from the hip down (a hand comes down onto it), then the shin; over the hip less and less.
  const leg = up > 0 ? -Math.max(0, up - (long - shin)) : -bend * Math.min(1, -up / Math.max(0.05, shin));
  const short = leg + beyond - lead * Math.max(0, -aside) - from.dot(out);
  if (short <= -band || share === 0) return push;
  return push.copy(out).multiplyScalar(share * (short < band ? (short + band) ** 2 / (4 * band) : short));
}
