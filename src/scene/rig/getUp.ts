/**
 * **How the surfer gets up** (`?bodyMoves=clips`), from the clips (five take-offs read on 2026-12-23) and Borgonovo-Santos and others
 * 2021 (23 surfers: push 0.71 s, reach 0.48 s, hands 0.46 m apart): the hands go to the deck beside the chest; the chest and the head
 * come up with the hips still down; the arms are straight; then the hips leave, the shoulders staying over the hands; the legs swing
 * under while the hands STAY on the deck, at last on the fingertips; the rear foot lands, then the front one; the hands leave, the
 * surfer rises. Before, the hips rose and came forward over the planted hands with the chest high, so the straight arms lifted the
 * hands off the deck a quarter second before a foot was there, and the surfer knelt.
 *
 * The times are the ride's (`PUSH_TIME`, then `LANDING_TIME`), s since the push began. Drawn only: the hips and the feet end where
 * the ride has them.
 */
export const GET_UP = {
  /** Each hand's place: `ribs` of the trunk's length ahead of the hips, `apart` m, `inboard` of the rail, `above` the deck; there `by`, `over` m higher and `round` m further out on its way (clear of its own shoulder); it leaves at `leave`. */
  hands: { ribs: 0.78, apart: 0.46, inboard: 0.02, above: 0.03, by: 0.28, over: 0.03, round: 0.12, leave: 1.08 },
  /** The elbows, degrees, bent as the hands go down, open to `straight`. */
  arms: { bent: 62, open: 172, from: 0.2, straight: 0.6 },
  /** The chest leaves how it lay as the hands go down (over `fade`, s), and is no lower than it lay, `lay` degrees over the deck, until the hips come up; then down to `low`. */
  chest: { fade: 0.24, lay: 14, low: -12 },
  /** The heel of the hand comes up onto the fingertips, m, the hand tilted, degrees. */
  tips: { from: 0.68, by: 0.98, up: 0.07, tilt: 28 },
  /** The hips stay where they lay, then go the ride's way, `pike` m over it while the legs pass under them (between `clear` and `over`). */
  hips: { from: 0.32, by: 0.92, pike: 0.09, clear: 0.62, over: 1.06 },
  /**
   * On a wave the board bucks as the feet come under and the ride's hips dart ahead and down for a tenth of a second. On planted hands they
   * can't: they stay `behind` m behind the hands and `high` m over where they lay (each eased over `ease`), until the last `free` s before the hands leave.
   */
  hold: { behind: 0.1, high: 0.24, ease: 0.06, free: 0.16 },
  /** The lower back's share of the chest's line over the deck: an arch while the hips are down, then a flat back. */
  back: { arch: 0.5, flat: 1, from: 0.35, by: 0.85 },
  /** The heels up behind, knees bent (degrees, the front leg's and the rear one's), in the last strokes and as the hands go down; down again as the hips leave. */
  heels: { front: 78, rear: 58, up: 0.2, from: 0.34, by: 0.66 },
  /** Each foot is on the deck at this share of the landing. */
  feet: { rear: 0.6, front: 0.9 },
  /** The knees go out to the sides as they pass over the deck, a share of forward. */
  knees: 0.8,
  /** The hands' leaving: the arm is the stand's own after this, s. */
  off: 0.2,
  /** The eyes no lower than `look` below the level, and the neck bent back no further than `neck`, degrees. */
  look: 8, neck: 62,
};

const share = (t: number, from: number, by: number): number => {
  const s = Math.max(0, Math.min(1, (t - from) / (by - from)));
  return s * s * s * (10 - 15 * s + 6 * s * s);
};

export interface GettingUp {
  /** How far each hand is on its way to the deck, 0 to 1, and how high on its arc (1 in the middle). */
  hands: number;
  arc: number;
  /** The elbows, degrees. */
  elbow: number;
  /** How far the hand is up on its fingertips, the hips on the ride's way, the heels up; 0 to 1. */
  tips: number;
  hips: number;
  /** How far the hips are over the ride's, m. */
  pike: number;
  heels: number;
  /** The lower back's share of the chest's line. */
  arch: number;
}

/** The way up `t` s after the push began. */
export function gettingUp(t: number, out: GettingUp): GettingUp {
  const { hands, arms, tips, hips, back, heels } = GET_UP;
  const s = Math.max(0, Math.min(1, t / hands.by));
  out.hands = share(t, 0, hands.by);
  out.arc = 16 * s * s * (1 - s) * (1 - s);
  out.elbow = arms.bent + (arms.open - arms.bent) * share(t, arms.from, arms.straight);
  out.tips = share(t, tips.from, tips.by);
  out.hips = share(t, hips.from, hips.by);
  const over = Math.max(0, Math.min(1, (t - hips.clear) / (hips.over - hips.clear)));
  out.pike = hips.pike * 16 * over * over * (1 - over) * (1 - over);
  out.arch = back.arch + (back.flat - back.arch) * share(t, back.from, back.by);
  out.heels = share(t, 0, heels.up) * (1 - share(t, heels.from, heels.by));
  return out;
}
