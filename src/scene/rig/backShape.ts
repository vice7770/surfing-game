import { Quaternion } from 'three';

/**
 * The curve of the drawn back (`?backShape=human`, `RIG_SWITCHES.backShape`).
 *
 * As a body folds, the pelvis stays behind and the back rounds, most of it low down. Read from the outline of the back
 * in twenty side views of the owner's clips 42, 52, 53 and 54, riding, folded 61 to 143°, on our own man's skin bent
 * until the outlines met: the back's bend is 0.37 of the fold, within 9° (one standard deviation). It rests on few
 * people: one surfer in each clip, so four at most; thirteen of the views, and all of those going straight in a normal
 * stance (folded 61 to 66°: 28, 40 and 25°), are clip 52's. Pushing up onto the feet (four more views of that clip) the
 * back is flatter, 17° where the rule has 30; that is not in here.
 */
export const BACK = {
  /** The back's share of the fold, degrees between the trunk's line and the thighs' beyond a straight stand; the hips do the rest. */
  share: 0.37,
  /** Its whole share only this far folded, degrees: a body all but upright stands in its own curve. */
  ease: 10,
  /** No rounder than this, degrees, eased over the last `band` (clip 54, folded 143°: 58). */
  most: 62,
  band: 14,
  /** How much of the bend is done past each of the back's three joints, from the lowest up: 62 %, 28 %, 10 % (the clips: 79, 26 and −4, their shoulder blades' outline in it). */
  spread: [0.62, 0.9, 1] as const,
  /** The turn of the chest over the hips goes the other way about: the low back hardly turns, the ribs do. */
  turn: [0.2, 0.55, 1] as const,
  /** Tipping back, the pelvis takes the spine's base and the shoulders with it: the trunk leans this much further at most, degrees, and the hips go so far, m, to hold the neck where it was. */
  lean: 1.6,
  shift: 0.022,
};

/** How round the back is, degrees from its curve standing upright, with the trunk folded `fold`° on the thighs. */
export function backBend(fold: number): number {
  const { share, ease, most, band } = BACK;
  const past = Math.max(0, fold);
  const bend = share * (past < ease ? past ** 2 / (2 * ease) : past - ease / 2);
  if (bend <= most - band) return bend;
  return most - band * Math.exp(-(bend - (most - band)) / band);
}

/** The neck and the head together (`HumanoidRig.shareLook`), degrees from how they stand on the chest at rest: turned, bent back, down and to a side no further, eased over the last `band`; and the neck's share of it. */
export const NECK = { twist: 80, back: 60, down: 60, side: 40, band: 15, neck: 0.5 };

const DEG = Math.PI / 180;
/** `x` up to `most - band`, then on more and more slowly, never past `most`. */
const eased = (x: number, most: number, band: number): number => (x <= most - band ? x : most - band * Math.exp(-(x - most + band) / band));

/** Brings `look`, how the head is turned from the chest in the body's own axes (left, up, forward), within what the neck and the head can (`NECK`). In place; `twist` is scratch. */
export function neckLook(look: Quaternion, twist: Quaternion): Quaternion {
  const { band } = NECK;
  const size = Math.hypot(look.y, look.w);
  if (size < 1e-6) twist.identity();
  else twist.set(0, look.y / size, 0, look.w / size);
  // What is left is the bend: about the body's left, forward +, and about its forward, to the right +.
  look.multiply(twist.conjugate());
  twist.conjugate();
  const turned = 2 * Math.atan2(twist.y, twist.w);
  const to = Math.sign(turned) * eased(Math.abs(turned) / DEG, NECK.twist, band) * DEG;
  const bent = 2 * Math.atan2(Math.hypot(look.x, look.z), look.w);
  const along = Math.hypot(look.x, look.z);
  if (along > 1e-9 && bent > 0) {
    const down = ((look.x / along) * bent) / DEG;
    const side = ((look.z / along) * bent) / DEG;
    const x = Math.sign(down) * eased(Math.abs(down), down < 0 ? NECK.back : NECK.down, band) * DEG;
    const z = Math.sign(side) * eased(Math.abs(side), NECK.side, band) * DEG;
    const by = Math.hypot(x, z);
    look.set((x / by) * Math.sin(by / 2), 0, (z / by) * Math.sin(by / 2), Math.cos(by / 2));
  }
  return look.multiply(twist.set(0, Math.sin(to / 2), 0, Math.cos(to / 2)));
}
