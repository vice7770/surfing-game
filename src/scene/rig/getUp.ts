import type { Vector3 } from 'three';
import { LANDING_TIME, PUSH_TIME } from '../../physics/AttachedRider';
import { FEET_DOWN, HANDS_RISE } from '../../physics/lyingBody';
import { POINT, type RiderVisualState } from './riderVisualState';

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
export function footTurned(own: number, { from, by }: { from: number; by: number } = GET_UP.feet): number {
  const s = Math.max(0, Math.min(1, (own - from) / (by - from)));
  return s * s * (3 - 2 * s);
}

/**
 * **A surfer with a body of their own** (`?lying=body`, `state.ownRise`) gets up by that body's moments, which are clip 52's: the hands on the deck just after 0.25 s, the feet on their way from 0.5 s, the rear
 * one down at 0.78 s and the front one at 0.88 s (`FEET_DOWN`), the hands off when that body lets go. The drawn way up (`GET_UP`) has the same moments later, as the older body's feet came later: this is when
 * each of them (`drawn`) comes on that body's clock (`own`), s after the pop.
 */
export const OWN = {
  own: [0, HANDS_RISE.down + 0.05, 0.42, FEET_DOWN.back, FEET_DOWN.front],
  drawn: [0, GET_UP.hands.by, PUSH_TIME, PUSH_TIME + GET_UP.feet.rear * LANDING_TIME, PUSH_TIME + GET_UP.feet.front * LANDING_TIME],
  /** The heels come down again over this much of that body's own time, s, as gently as `GET_UP.heels` has them. */
  heels: { from: 0.1, by: 0.56 },
  /**
   * Its hips are lower than the clips' as the legs come under. The middle of a knee stays `over` m over the deck: the knee goes round its leg to the toes' side as far as that takes, from where it lay over the first `off` s. Both go there of themselves, `front` and
   * `rear` degrees from straight under, from `from` to `by`; then back to the clips' way, the front one's lean (`GET_UP.knees`) and the rear one's stance, from `back` to `there`, s. Until `bend.to` a leg behind stays bent, at most `bend.reach` of its
   * length (from `bend.from` on). The deck's part ends from `stands.from` to `stands.by` s after the hands left.
   */
  knees: { over: 0.06, off: 0.3, front: 50, rear: 65, from: 0.28, by: 0.5, back: 0.68, there: 0.9, stands: { from: 0.4, by: 0.9 }, bend: { reach: 0.95, from: 0.12, to: 0.5 } },
  /**
   * The skin before the hips' joint is 11 to 13 cm thick on the five surfers, and that body's hips come down to 8 cm over the deck as the hands press: the drawn trunk rests on the deck with `hips` m under the joint, eased over
   * `band`, and comes there from how it lay over the first `in` s. Higher up it is where that body has it.
   */
  rests: { hips: 0.12, band: 0.01, in: 0.1 },
  /** Its feet pass lower under those hips, up to `lift` m over their straight way, the toes up sooner to clear the deck (as `GET_UP.feet`). */
  feet: { lift: { rear: 0.14, front: 0.08 }, from: 0.04, by: 0.52 },
  /** The elbows turn from behind the arms to `out` of the way out to the sides (`up` for each 1 out), from `from` to `by`, and back from `back` to `there`, s: the front knee comes through beside them. */
  elbows: { out: 0.9, up: 0.6, from: 0.05, by: 0.3, back: 0.85, there: 1.1 },
  /**
   * On a flat face that body leans on its hands lightly until 1.15 s, further up than an arm reaches, and they slid along the deck. From `from` s after the pop on the drawn hands come off it with the chest, `up` m and `ahead` m toward the nose
   * in `over` s; the rest of the way up keeps that body's time. Until then the palm is `palm` m higher than `GET_UP.hands` has it, and `lands.up` m more as it comes down, gone from `lands.from` to `lands.by`: its skin was
   * 2 cm in the deck, 3 as it landed.
   */
  hands: { palm: 0.006, lands: { up: 0.01, from: 0.27, by: 0.4 }, from: FEET_DOWN.front + 0.03, over: 0.3, up: 0.05, ahead: 0.14 },
  /**
   * That body stands upright in space over its feet, so on a wave its hips are as much further back over the board as the board points down, up to 60 cm behind the front ankle: too far for a knee over the foot. As in clip 52 (39.75 to
   * 40.33 s) the front knee is over it from the front foot's landing on, `behind` m behind the ankle at most and `lean` degrees to the toes' side (`knee`); for that the hips come forward along the board as far as that knee needs, and up by
   * `up` of it, the trunk pivoting `pivot` m from them, so that the back stays as low (`hips`), `most` m at most. A hip more than `astray.from` m to a side of that knee or `astray.under` m more below it, as in a fall, is let go, by `astray.by` altogether. Each from `from` to `by` s after the pop; both go from `stays` to `ends` s after the hands left, the trunk up by then.
   */
  frontKnee: { hips: { from: 0.6, by: 0.85 }, knee: { from: 0.72, by: 1 }, stays: 0.75, ends: 1.25, behind: 0.035, lean: 6, up: 0.65, pivot: 0.55, most: 0.28, astray: { from: 0.16, by: 0.3, under: 0.1 } },
  /**
   * The hands off, the trunk is that body's until `trunk.from` s after, and by `trunk.by` the ride's own (`MOVEMENTS`). It comes up no further than `folds` degrees from upright, about how the surfer rests, slower and slower
   * over the last `meets` degrees.
   */
  trunk: { from: 0.6, by: 1, folds: 45, meets: 12 },
};
/** The slope at each moment: the harmonic mean of the pieces beside it, so that the clock never turns back (Fritsch and Carlson 1980). */
const ownRates = () => OWN.own.map((_, i, at) => {
  const piece = (k: number): number => (OWN.drawn[k + 1] - OWN.drawn[k]) / (at[k + 1] - at[k]);
  if (i === 0) return piece(0);
  if (i === at.length - 1) return piece(i - 1);
  return 2 / (1 / piece(i - 1) + 1 / piece(i));
});

/** How long ago the pop was, s, and the hands' leaving (negative: they are still on the deck), at the picture drawn. */
export function ownTimes(state: RiderVisualState): { time: number; off: number } {
  const { began, left } = state.ownRise!;
  return { time: state.clock - began, off: state.clock >= left ? state.clock - left : -1 };
}

/** How far the front knee is held over the front foot (`OWN.frontKnee`): the hips' part and the knee's, 0 to 1. */
export function ownFrontKnee(state: RiderVisualState, out: { hips: number; knee: number }): void {
  const { hips, knee, stays, ends } = OWN.frontKnee;
  const { time, off } = ownTimes(state);
  const holds = 1 - share(off, stays, ends);
  out.hips = holds * share(time, hips.from, hips.by);
  out.knee = holds * share(time, knee.from, knee.by);
}

/** Where a planted hand of that body's is drawn, moved from its place `out` on the deck (board frame): `OWN.hands`. */
export function ownHandLifts(state: RiderVisualState, out: Vector3): Vector3 {
  const { palm, lands, from, over, up, ahead } = OWN.hands;
  const { time } = ownTimes(state);
  const off = share(time, from, from + over);
  out.y += palm + lands.up * (1 - share(time, lands.from, lands.by)) + up * off;
  out.z += ahead * off;
  return out;
}

/** How far on the drawn way up (`GET_UP`'s clock, s) a body of its own is, `time` s after the pop, its hands off the deck for `off` s (negative: still on it). */
export function ownWayUp(time: number, off: number): number {
  const { own, drawn } = OWN;
  const OWN_RATES = ownRates();
  const { leave } = GET_UP.hands;
  if (off >= 0) return leave + off;
  const last = own.length - 1;
  // Both feet down, the hands about to leave: nearer and nearer to it.
  if (time >= own[last]) return leave - (leave - drawn[last]) * Math.exp((-OWN_RATES[last] * (time - own[last])) / (leave - drawn[last]));
  let i = 0;
  while (time > own[i + 1]) i += 1;
  const long = own[i + 1] - own[i];
  const s = Math.max(0, (time - own[i]) / long);
  return (1 + 2 * s) * (1 - s) ** 2 * drawn[i] + s * (1 - s) ** 2 * long * OWN_RATES[i] + s * s * (3 - 2 * s) * drawn[i + 1] + s * s * (s - 1) * long * OWN_RATES[i + 1];
}

/** The way up of a body of its own: as `gettingUp` at the same place on the way, the heels on its own time. */
export function ownGettingUp(time: number, off: number, out: GettingUp): GettingUp {
  gettingUp(ownWayUp(time, off), out);
  out.trail = share(time, OWN.heels.from, OWN.heels.by);
  out.heels = share(time, 0, GET_UP.heels.up) * (1 - out.trail);
  return out;
}

/**
 * How far a knee goes round its leg from straight under it, rad, to stay off the deck: `least` is the share of its bend that must point up (below -1: it is clear of the deck anyway). It lets go along the tangent
 * at 0.6: to the letter the angle ends in no time, and as a foot passed under the hips the knee was thrown 30 cm in a picture.
 */
export function kneeRound(least: number): number {
  return least > -0.6 ? Math.acos(-Math.min(1, least)) : Math.max(0, Math.acos(0.6) + 1.25 * (least + 0.6));
}

/** Before anything is drawn from the state: with a body of its own the landing is drawn from when its feet set off, each foot point where that foot will stand. */
export function takeOwnRise(state: RiderVisualState): void {
  const { ownRise } = state;
  if (!ownRise || (state.phase !== 'push' && state.phase !== 'landing')) return;
  const { time, off } = ownTimes(state);
  const t = ownWayUp(time, off);
  state.phaseBegan = state.clock - t;
  if (t < PUSH_TIME) return;
  state.phase = 'landing';
  state.phaseBegan += PUSH_TIME;
  for (const [index, place] of [[POINT.leftFoot, ownRise.leftFoot], [POINT.rightFoot, ownRise.rightFoot]] as const) {
    state.points[index].fromArray(place).applyQuaternion(state.boardQuaternion).add(state.boardPosition);
  }
}
