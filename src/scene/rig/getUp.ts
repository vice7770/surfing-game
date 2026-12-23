/**
 * **How the surfer gets up** (`?bodyMoves=clips`), from the clips (eight take-offs read on 2026-12-23, clip 52's three the measure) and
 * Borgonovo-Santos and others 2021 (23 surfers: push 0.71 s, reach 0.48 s, hands 0.46 m apart, knees about 100 degrees at the landing): the
 * hands go to the deck beside the chest; the chest and the head come up with the hips still down; the arms are straight; then the hips
 * leave, the shoulders over the hands, the back rounded; the legs swing under BETWEEN the arms while the hands STAY on the deck, at last on
 * the fingertips; the rear foot lands, then the front one just behind the hands, the surfer folded small, the hips no higher than the
 * shoulders; the hands leave and hang free ahead of the knees, the surfer still very low; only then the surfer rises.
 *
 * The times are the ride's (`PUSH_TIME`, then `LANDING_TIME`), s since the push began. Drawn only: until the hands leave, the hips go their
 * own way over the board (on a wave the ride's dart ahead and down as the feet come under, and on planted hands they can't); then they are
 * the ride's again. The feet end where the ride has them.
 */
export const GET_UP = {
  /** Each hand's place: `ribs` of the trunk's length ahead of the hips, `apart` m, `inboard` of the rail (the wrist: the little finger, 4 cm further out, is still on the deck), `above` the deck; there `by`, `over` m higher and `round` m further out on its way (clear of its own shoulder); it leaves at `leave`. */
  hands: { ribs: 1.24, apart: 0.46, inboard: 0.062, above: 0.036, by: 0.3, over: 0.03, round: 0.12, leave: 1.16 },
  /** The elbows, degrees, bent as the hands go down, open to `straight`; turned from their side in the stroke to beside the ribs by `turned`. */
  arms: { bent: 62, open: 172, from: 0.2, straight: 0.6, turned: 0.45 },
  /** The chest leaves how it lay as the hands go down (over `fade`, s), and is no lower than it lay, `lay` degrees over the deck, until the hips come up; then no lower than `low`. */
  chest: { fade: 0.24, lay: 14, low: -20 },
  /** The heel of the hand comes up onto the fingertips, m, the hand tilted, degrees; `long` m from the wrist to those. */
  tips: { from: 0.56, by: 0.88, up: 0.09, tilt: 39, long: 0.14 },
  /** The hips stay where they lay, then go `high` m up and `ahead` m along, so that the knees pass under them over the deck, and `sink` m down onto the feet as those land. */
  hips: { from: 0.32, by: 0.88, high: 0.46, ahead: 0.14, there: 1.05, sink: 0.06, lands: 0.9, low: 1.16 },
  /** The lower back's share of the chest's line over the deck while the hips are down: an arch; then a back rounded by `round` degrees from the seat to the shoulders (clip 52 at 39.4-39.6 s). */
  back: { arch: 0.5, whole: 1, from: 0.35, by: 0.85, round: 50, folds: 0.5, folded: 0.95 },
  /** The heels up behind, knees bent (degrees, the front leg's and the rear one's), in the last strokes and as the hands go down; down again as the hips leave, each foot `apart` m beside the hips' line. */
  heels: { front: 78, rear: 58, up: 0.2, from: 0.34, by: 0.66, apart: 0.155 },
  /** Each foot is on the deck at this share of the landing, up to `lift` m over its straight way, highest at the share `high` of it; it turns from how it lay to how it stands from the share `from` of its way to `by`, the toes trailing clear of the deck. */
  feet: { rear: 0.62, front: 0.78, lift: { rear: 0.14, front: 0.14 }, high: 0.4, from: 0.2, by: 0.9 },
  /** The front knee comes through between the arms, leaning `lean` degrees toward the toes' side (off the chest) from share `from` of the foot's way to `by`; the rear one goes `aside` (a share of forward) as it passes over the deck, and `stance` of the way to where the ride has it: clear of the arm on its side. */
  knees: { lean: 35, from: 0.35, by: 0.8, aside: 0.05, stance: 0.7 },
  /** From the hands' leaving, the trunk, the head and the hands go over to the stand's own movement (`MOVEMENTS.stand`) in `hands` s, the hips and the legs to where the ride has them in `body`: low for a while yet (clip 52: 0.15 to 0.6 s). A hand comes `lift` m up off the deck as it goes. */
  off: { hands: 0.2, body: 0.5, lift: 0.05 },
  /** The eyes no lower than `look` below the level, and the neck bent back no further than `neck`, degrees. */
  look: 8, neck: 82,
};

const share = (t: number, from: number, by: number): number => {
  const s = Math.max(0, Math.min(1, (t - from) / (by - from)));
  return s * s * s * (10 - 15 * s + 6 * s * s);
};

export interface GettingUp {
  /** How far each hand is on its way to the deck, 0 to 1, and how high on its arc (1 in the middle). */
  hands: number;
  arc: number;
  /** The elbows, degrees; and how far each has turned from its side in the stroke to beside the ribs, 0 to 1. */
  elbow: number;
  turned: number;
  /** How far the hand is up on its fingertips, the hips up off the deck, the heels up; 0 to 1. */
  tips: number;
  hips: number;
  /** How far the hips are over where they lay, and ahead of it, m. */
  over: number;
  ahead: number;
  heels: number;
  /** How far the legs have come down again to trail behind the hips, 0 to 1. */
  trail: number;
  /** The lower back's share of the chest's line, and how far the back is rounded, degrees. */
  arch: number;
  round: number;
}

/** The way up `t` s after the push began. */
export function gettingUp(t: number, out: GettingUp): GettingUp {
  const { hands, arms, tips, hips, back, heels } = GET_UP;
  const s = Math.max(0, Math.min(1, t / hands.by));
  out.hands = share(t, 0, hands.by);
  out.arc = 16 * s * s * (1 - s) * (1 - s);
  out.elbow = arms.bent + (arms.open - arms.bent) * share(t, arms.from, arms.straight);
  out.turned = share(t, 0, arms.turned);
  out.tips = share(t, tips.from, tips.by);
  out.hips = share(t, hips.from, hips.by);
  out.over = hips.high * out.hips - hips.sink * share(t, hips.lands, hips.low);
  out.ahead = hips.ahead * share(t, hips.from, hips.there);
  out.arch = back.arch + (back.whole - back.arch) * share(t, back.from, back.by);
  out.round = back.round * share(t, back.folds, back.folded);
  out.trail = share(t, heels.from, heels.by);
  out.heels = share(t, 0, heels.up) * (1 - out.trail);
  return out;
}

/** How high on its arc a stepping foot is `own` (0 to 1) of its time done, 0 to 1; and how far it has turned to how it stands. */
export function footArc(own: number): number {
  const { high } = GET_UP.feet;
  return own < high ? share(own, 0, high) : 1 - share(own, high, 1);
}
export function footTurned(own: number): number {
  const { from, by } = GET_UP.feet;
  const s = Math.max(0, Math.min(1, (own - from) / (by - from)));
  return s * s * (3 - 2 * s);
}
