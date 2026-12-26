import type { Vector3 } from 'three';

/** A picture on time, s: the ride's own step. */
const STEP = 1 / 60;

/**
 * Tells a late picture from one on time (`?bodyMoves=clips`): one that took longer than the two before it. A display that is slow all the time has none.
 */
export class LatePicture {
  private before = STEP;
  private last = STEP;

  /** How much longer than usual this picture took, `dt`, s; on time, 0. */
  by(dt: number): number {
    if (!(dt > 0)) return 0;
    const usual = Math.max(STEP, Math.min(this.before, this.last));
    this.before = this.last;
    this.last = dt;
    return dt > 1.1 * usual ? dt - usual : 0;
  }
}

/**
 * The jump of a picture `late` s late: how long ago it came, s, and how far the body may have gone unseen, in seconds times the speed that is a jump in one
 * picture. A new phase's jump came as that began, `since` s ago (NaN: no new phase, or the ride doesn't tell), and the body has moved since then. Any
 * other came in one of the pictures not seen, as if in the middle one; and each of them might have left the last one's path and set a new one, so it is
 * one, two, three times as much with each.
 */
export function jumped(late: number, since: number): { ago: number; missed: number } {
  if (late > 0 && since >= 0 && since < late + STEP) return { ago: Math.min(late, since), missed: Math.min(late, since) };
  return { ago: late / 2, missed: (late * (late / STEP + 1)) / 2 };
}

/**
 * What is left of a jump, `offset`, after a late picture: less by what the body may have done unseen (`missed`), but by no more than the ride or the rig
 * has it off its own path (`off`). A foot still swinging in to a place that stands still has missed nothing, and swings on as it did.
 */
export const shorten = (offset: Vector3, missed: number, off: number): Vector3 => offset.setLength(Math.max(0, offset.length() - Math.min(missed, off)));
