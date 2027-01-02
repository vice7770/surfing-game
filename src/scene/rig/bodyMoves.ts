import type { StanceName } from '../../physics/riderPosture';
import { BodyClock, type ClockStep } from './bodyClock';
import { LipTurn, type BoardNow } from './lipTurn';
import { DropTurn } from './dropTurn';
import { LowTurn } from './lowTurn';
import { KneeTurn } from './rearKnee';
import { StretchTurn } from './stretchTurn';
import type { HandPose } from './surferHand';
import { RIG_SWITCHES } from './stanceBlend';
import { TopStick } from './topStick';

/**
 * **How the surfer's upper body moves** (`?bodyMoves=clips`, docs/superpowers/specs/2026-12-23-human-movement-design.md): the
 * trunk, the shoulders and the hips' turn, the head and both arms, each on its own clock (`BodyClock`), going down and
 * coming up, into a turn and standing up out of it, at the times and to the shapes measured in the owner's clips
 * (docs/research/new-rider/human-movement/TIMING.md, `POSES` and `MOVEMENTS` below). What the player holds starts and sizes a
 * movement; the ride's own lean, hips and feet come after, in the rig (`HumanoidRig.clipsTrunk`). Nothing waits for a
 * movement to end, nothing is random, and nothing here is read by the ride.
 *
 * Angles are degrees in the board's heading frame, levelled: toward the nose and toward the toes. So the same numbers do
 * for both stances.
 */
export const PARTS = ['trunk', 'head', 'chest', 'hips', 'front', 'rear', 'frontHand', 'rearHand'] as const;
export type BodyPart = (typeof PARTS)[number];

/** An arm from its shoulder: how far it is swung from hanging straight down, toward the nose and toward the toes (90 is level, 180 straight up); and the share of its length the hand is at. */
export interface ArmPose {
  nose: number;
  toes: number;
  reach: number;
  /** Which side of the arm its elbow is on: toward the nose, up and toward the toes. It turns the palm too. */
  elbow: { nose: number; up: number; toes: number };
  /** Its hand's own pose against the forearm (`SurferHand`). */
  hand: HandPose;
  /** How much of `DEEP` it goes with the ride's own lean, 0 or 1 held. */
  deep?: number;
  /** How far into a turn it has come: 1 toward the toes, -1 toward the heels (`TOP`). */
  side?: number;
}

/** One held shape of the upper body. */
export interface BodyPose {
  /** The trunk, turned over from the world's upright: toward the nose, and toward the toes past `lean`, a share of the ride's own lean across. */
  trunk: { nose: number; toes: number; lean: number; side?: number; /** How much of it is as given, whatever the ride leans (`TOP`, `STOOD`). */ alone?: number; /** How far the back is straight, the hips taking the fold (`DropTurn`). */ straight?: number };
  /** How far the head is turned into the turn, a share of `RIG_DETAIL.turnBody.head`, + toward the toes' side. */
  head: number;
  /** Where the eyes go instead, degrees from the nose toward the toes, by `share` (`LipTurn`). */
  look?: { yaw: number; share: number; /** And how far the head goes down with it, degrees from upright (`DropTurn`); not given, as it hangs in any fold; `deep`: this share of it. */ down?: number; deep?: number };
  /** Where the shoulders and the hips face before the trunk is turned over, degrees from the nose toward the toes. */
  chest: number;
  hips: number;
  /** How far the hips go down under the ride's own, m. */
  sink?: number;
  /** How much of the resting fold the trunk has on top of its own, 0 to 1 (`REST_FOLD`). */
  fold?: number;
  front: ArmPose;
  rear: ArmPose;
}

/**
 * **The shapes**, each from the clip named: "traced" is a pose fitted to that clip picture by picture (poses/POSES.md and
 * its tables, docs/research/new-rider/human-movement; trunk and arms as the turn from up, or from down, in its two parts,
 * the elbow's side of the arm, chest and hips with that turn taken off), "est." read off the picture by eye.
 *
 * The hands are two readers' (hands-K and hands-L, 264 close-ups in ten clips, the wrist good to 10-15 degrees), the front one and the
 * rear one each its own: riding, front back 20 to toward the palm 10, rear toward the palm 10 to 60, soft, together (43 at
 * 4.3-4.9 s, 40 at 254.4-254.9); Crouch, front straight, rear palm 15-20, soft, a little apart (42 at 13.75-14.05); Compress, front
 * back 10-20 and flat on the deck (`SurferHand.offDeck`), rear palm 10-15 (43 at 4.22, 42 at 13.45-13.65); toward the
 * toes, the rear hand at the water back 30-40 (35 at 70.55-70.63) and spread (51), the front one palm 15, half closed (35 at 69.9-70.2),
 * out behind palm 10-25 (42 at 14.68-14.95); toward the heels, front back 20-40, the fingers apart (40 at 253.61, 39 at
 * 301.2-301.5), rear straight to palm 20 (40 at 253.4-253.6). `side` -6 is the model's own straight hand.
 */
export const POSES = {
  // Nothing held: the trunk over the feet by `REST_FOLD` more than standing tall, the hips `sink` lower than the ride's, the knees bent by that. Clips 7, 9, 43 and 52
  // ride along with the trunk 45 to 55 from upright on a level board. The front arm further ahead and the rear one further back, bent, as the chest is lower. The
  // shape the owner chose by its picture (2026-12-25); Crouch and Compress go on from it.
  rest: { trunk: { nose: 10, toes: 12, lean: 1 }, head: 0, chest: 60, hips: 64, sink: 0.06, fold: 1, front: { nose: 39, toes: 1.6, reach: 0.807, elbow: { nose: -0.2, up: -0.05, toes: -1 }, hand: { drop: -10, side: -6, turn: 0, curl: 1, open: 0.15 } }, rear: { nose: -41.9, toes: 23.8, reach: 0.806, elbow: { nose: -0.9, up: 0.25, toes: -0.35 }, hand: { drop: 16, side: -6, turn: 0, curl: 1.2, open: 0 } } },
  // Standing tall: what the surfer rested in before (`?restPose=tall`), and what the pump rises toward. Nearly upright, 5-13 deg toward the nose in clip 9. The arms low, no mirror of each other: the
  // front one between clip 43 standing (18/-3) and clip 42 (19/10), the rear one clip 43's at its tallest (4.62 s: -41/20
  // at 0.86); chest and hips clips 43 (66/65), 39 (65/71) and 42 (50/55). Traced; the trunk by reading.
  normal: { trunk: { nose: 10, toes: 12, lean: 1 }, head: 0, chest: 60, hips: 64, front: { nose: 28, toes: 8, reach: 0.9, elbow: { nose: -0.2, up: -0.05, toes: -1 }, hand: { drop: -10, side: -6, turn: 0, curl: 1, open: 0.15 } }, rear: { nose: -36, toes: 24, reach: 0.86, elbow: { nose: -0.9, up: 0.25, toes: -0.35 }, hand: { drop: 16, side: -6, turn: 0, curl: 1.2, open: 0 } } },
  // L2, the hips at 34 % of the body's height. Clip 42 there (14.0-14.1 s, 36-39 %): trunk 22/25 to 21/39, front arm 9/11
  // to 14/4 at 0.88, rear arm 11/25 to 11/13 at 0.96, chest and hips 46/52; clip 43 there 59/64. Traced.
  crouch: { trunk: { nose: 22, toes: 32, lean: 1 }, head: 0, chest: 52, hips: 58, front: { nose: 14, toes: 8, reach: 0.88, elbow: { nose: -0.2, up: -0.15, toes: -0.95 }, hand: { drop: 0, side: -6, turn: 0, curl: 1, open: 0.25 } }, rear: { nose: 13, toes: 24, reach: 0.95, elbow: { nose: -0.9, up: 0.1, toes: 0.3 }, hand: { drop: 18, side: -6, turn: 0, curl: 1.1, open: 0.2 } } },
  // R2, the hips at 28 %. Clip 43 there (4.22 s): trunk 31/44, front arm hanging to the deck, -1/-15 at 0.99, chest and
  // hips 75/71; clip 42 there (13.32 s): trunk 26/43, front 10/-3 at 0.97, rear hand down in front too, -7/7, 63/62. Traced. The ride's
  // hips are 20-25 cm further back over the tail than theirs, so the front arm reaches that much forward to the same place
  // before the front foot and beside it (10 to 20 cm toward the nose, 2 to 17 toward the toes, clip 43 at 4.0-5.3 s).
  compress: { trunk: { nose: 29, toes: 44, lean: 1 }, head: 0, chest: 72, hips: 70, front: { nose: 24, toes: -12, reach: 0.96, elbow: { nose: 0.1, up: 0.1, toes: -1 }, hand: { drop: -12, side: -6, turn: 0, curl: 0.9, open: 0.25 } }, rear: { nose: 0, toes: 12, reach: 0.96, elbow: { nose: -0.9, up: 0.1, toes: -0.4 }, hand: { drop: 12, side: -6, turn: 0, curl: 1.2, open: 0.05 } } },
  // R2 and the stick toward the toes: the chest far out over the toe side with the ride's own lean (45 deg). Clip 35: trunk
  // 60 from upright traced, 65-75 by two readers, toward the toes and a little to the tail; clip 42 26/79. The rear hand
  // hangs to the water, 17/6 to 0/38 at 0.9; chest and hips 62/62. Traced. Both arms at the deepest are clip 52's (3.88 and 28.6 s): the
  // front one ahead over the toes, 52/-33 and 63/-49, its hand 31 % of the body's height over the deck; the rear one under its shoulder and a
  // little back, -24/-14 and 6/-44, its hand 25 and 31 % out over the toes. Clip 35 carries the front one bent beside the trunk instead: not used.
  toesDeep: { trunk: { nose: 14, toes: 29, lean: 1, side: 1 }, head: 1, chest: 62, hips: 62, front: { nose: 58, toes: -35, reach: 0.95, side: 1, elbow: { nose: 0.3, up: 0.6, toes: -0.7 }, hand: { drop: 4, side: -6, turn: 0, curl: 1, open: 0.2 } }, rear: { nose: -14, toes: -6, reach: 0.94, side: 1, elbow: { nose: -0.9, up: 0.1, toes: -0.2 }, hand: { drop: -30, side: -6, turn: 0, curl: 0.6, open: 0.5 } } },
  // L2 and the stick toward the toes. Clip 42 at the bottom (14.52 s): trunk 26/79, 87 from upright; chest and hips 60/60.
  // Traced. The arms as above, the front one between that and clip 42's (44/-22 at 14.32 s), the rear one further back to the tail (-55/41 at 14.65 s).
  toesLow: { trunk: { nose: 26, toes: 40, lean: 1, side: 1 }, head: 1, chest: 60, hips: 60, front: { nose: 54, toes: -32, reach: 0.95, side: 1, elbow: { nose: 0.2, up: 0.6, toes: -0.8 }, hand: { drop: 4, side: -6, turn: 0, curl: 1, open: 0.2 } }, rear: { nose: -40, toes: 2, reach: 0.96, side: 1, elbow: { nose: -0.5, up: 0.8, toes: 0 }, hand: { drop: 10, side: -6, turn: 0, curl: 0.9, open: 0.25 } } },
  // The stick toward the heels: the trunk comes up and leans into the turn by less than half of the ride's lean (clip 38
  // deep 3/-24 to 3/-29, 41 3/-19, 49 2/-12, 40 quick 9/10), the chest opens (40 quick 4-19/33, 38 deep 40/52). Chest, hips and arms as in the
  // quick one, both out to the sides at the chest's height (40 at 253.5 s: front 14/-79, rear 75/53); `DEEP` with the lean. Traced.
  heels: { trunk: { nose: 5, toes: 0, lean: 0.45, side: -1 }, head: -0.7, chest: 10, hips: 33, front: { nose: 12, toes: -58, reach: 0.95, side: -1, deep: 1, elbow: { nose: -1, up: -0.1, toes: -0.1 }, hand: { drop: -20, side: -6, turn: 0, curl: 0.7, open: 0.35 } }, rear: { nose: 72, toes: 50, reach: 0.96, side: -1, deep: 1, elbow: { nose: -0.6, up: 0.25, toes: 0.8 }, hand: { drop: 8, side: -6, turn: 0, curl: 0.7, open: 0.15 } } },
} satisfies Record<string, BodyPose>;

/**
 * **The resting fold** (`POSES.rest`): the trunk so much further over than standing tall, degrees toward the nose and the toes. In a turn toward the toes it goes into the turn's
 * own with the stick; toward the heels it goes as the board leans that way under the surfer, none of it from `from` degrees and all at `whole` (`HumanoidRig.clipsTrunk`). Let go
 * with the stick instead, the head came up 13 cm before the board had moved, and down again.
 */
export const REST_FOLD = { nose: 2.5, toes: 23, from: 4, whole: 28 };

/**
 * Toward the heels the ride's own lean, past what the game's turns do (22 to 45 degrees; the clip's board near 70), takes the arms on to the deep turn's, from none at `from` degrees to all at `whole`: the
 * front hand down beside the hips to the water, the rear arm up over the head (clip 38, 25.4-25.6 s: 1/11 at 1 and 135/15
 * at 0.96, traced; the front one a little further out, as our hips are less far out: est.).
 */
export const DEEP = {
  from: 44, whole: 66,
  // The deep turns keep the chest and hips further round to the toe side (38: 40/52, 49: 43/54).
  chest: 30, hips: 19,
  front: { nose: -14, toes: 38, reach: 0.03, elbow: { nose: 0.6, up: -0.1, toes: -0.8 }, hand: { drop: 6, side: 0, open: 0.1 } },
  rear: { nose: 62, toes: -34, reach: 0, elbow: { nose: -0.1, up: 0.45, toes: -0.6 }, hand: { drop: -24, side: 0, open: 0.4 } },
};

/**
 * **A turn toward the heels that goes on** (the cutback; the stick held that way for `WIDE_AT` s): the shoulders and hips stay behind,
 * facing the toe side while the board goes round, the front hand low at the inside rail, the rear arm swung over to the toe side and up
 * against the turn. Clip 51 at 4.16-4.56 s: trunk 23/2 to 15/-11 over a board rolled 51 to 55; shoulders 57 to 66, hips 58 to 61, the head 40
 * nearer the nose; front arm 9/1 to 15/-12 at 1, rear arm 5/106 to -27/125 at 0.93 to 0.99; the front hand back 8 to 24, the rear one
 * straight. Traced. The long turns of clips 38 and 49 keep them back too (40/52, 43/54); the quick one of 40 opens them, and is over by then (`POSES.heels`).
 */
export const WIDE: BodyPose = { trunk: { nose: 19, toes: 4, lean: 0.3, side: -1 }, head: 1, chest: 61, hips: 60, front: { nose: 12, toes: -12, reach: 0.99, side: -1, deep: 0, elbow: { nose: 0.1, up: 0.1, toes: -1 }, hand: { drop: -14, side: -6, turn: 0, curl: 0.7, open: 0.35 } }, rear: { nose: -14, toes: 110, reach: 0.95, side: -1, deep: 0, elbow: { nose: -0.7, up: 0.6, toes: -0.3 }, hand: { drop: 4, side: -5, turn: 0, curl: 0.8, open: 0.3 } } };

/**
 * **The Snap toward the heels** (its button and the stick): the trunk stays upright over hips sunk low while the board is kicked round under
 * it, so the shoulders end up facing the toe side; the front arm low and bent across the front, the rear one high on the toe side.
 * Clip 49 at 0.17-0.3 s: trunk 10/-6 to 14/14 over a board rolled 48 to 29; shoulders 56 to 76, hips 59 to 72; front arm 35/35 to 16/52 at
 * 0.85 to 0.9, rear arm 73/76 to 6/92 at 0.89 to 0.93. Traced. No clip of ours has one toward the toes: there it is the deep turn (`toesDeep`).
 */
const SNAP: BodyPose = { trunk: { nose: 13, toes: 6, lean: 0.15, alone: 1 }, head: 2, chest: 70, hips: 67, front: { nose: 24, toes: 47, reach: 0.88, elbow: { nose: 0.4, up: -0.6, toes: -0.65 }, hand: { drop: 6, side: -5, turn: 0, curl: 0.9, open: 0.25 } }, rear: { nose: 26, toes: 92, reach: 0.92, elbow: { nose: -0.9, up: 0.35, toes: 0.25 }, hand: { drop: 0, side: -5, turn: 0, curl: 0.8, open: 0.35 } } };

/**
 * Just up, still low over both feet: clip 35 at 68.73-68.87 s, 0.2 to 0.3 s after its front foot landed (`MOVEMENTS.stand`). The trunk's
 * own, whatever the ride leans (`alone`): 12/31 to 19/26; shoulders 74 to 58, hips 75 to 71; the front hand low ahead, the rear one
 * before the waist, its elbow out behind. Traced.
 */
const STOOD: BodyPose = { trunk: { nose: 16, toes: 29, lean: 0, alone: 1 }, head: 0, chest: 66, hips: 72, front: { nose: 38, toes: 13, reach: 0.89, elbow: { nose: 0.3, up: 0, toes: -0.95 }, hand: { drop: -2, side: -5, turn: 0, curl: 0.9, open: 0.3 } }, rear: { nose: 8, toes: 50, reach: 0.73, elbow: { nose: -1, up: -0.2, toes: -0.05 }, hand: { drop: -6, side: -10, turn: 0, curl: 1, open: 0.15 } } };

/**
 * **Riding along**: nothing pressed or let go for a while, the body settles, and takes a new slow shape as the board tips the other way
 * (`HeldInput.slope`): down the face lower and the arms low, up it or slowing taller and the arms open, each on its own. What is
 * given is the way from the stance held, whole for Normal and `held` of it for Crouch and Compress.
 *
 * `down`: the trunk folds further, 15 degrees in clip 11, the front hand low and forward over the deck (16 at 9.33-9.5 s), the rear
 * one low at the back (43 at 4.88 s: -18/12). `up`: clip 43 at 3.42-3.55 s, tall: front 28/-10 to 44/-5 at 0.97, rear -62/16 to -39/68
 * at 0.85, but lower, its elbow under the shoulder and the hand out past it, as climbing in clips 11 and 16. `still`: clip 7's one slow
 * drift, the hands most. The front arm at `up` traced, the rest by reading; the sizes est.
 */
export const RIDING = {
  held: 0.5,
  down: { trunk: { nose: 15, toes: 9 }, chest: 6, front: { nose: 14, toes: -2, reach: 0.04, elbowNose: 0, elbowUp: 0, drop: 8, open: 0 }, rear: { nose: 22, toes: 0, reach: 0.07, elbowNose: 0, elbowUp: 0, drop: -4, open: 0.1 } },
  still: { trunk: { nose: 1, toes: 1 }, chest: 0, front: { nose: -5, toes: 0, reach: 0.02, elbowNose: 0, elbowUp: 0, drop: 4, open: 0 }, rear: { nose: 5, toes: -3, reach: 0.02, elbowNose: 0, elbowUp: 0, drop: 0, open: 0.05 } },
  up: { trunk: { nose: -5, toes: -5 }, chest: -8, front: { nose: 26, toes: 10, reach: 0.04, elbowNose: 0, elbowUp: 0, drop: -4, open: 0.2 }, rear: { nose: -16, toes: 8, reach: 0.06, elbowNose: 0.7, elbowUp: -0.6, drop: -8, open: 0.2 } },
} satisfies Record<string, number | Riding>;
/** The same from the resting shape: the trunk folds less on the way down, being folded already, and opens toward the nose up the face; `still` as above. */
const RIDING_REST: Pick<typeof RIDING, 'down' | 'still' | 'up'> = {
  down: { ...RIDING.down, trunk: { nose: 5, toes: 3 } },
  still: RIDING.still,
  up: { ...RIDING.up, trunk: { nose: 11.1, toes: -11.2 }, front: { ...RIDING.up.front, nose: 19.4, toes: 3.4 }, rear: { ...RIDING.up.rear, nose: -26, toes: -16.5 } },
};
const OF_ARM = ['nose', 'toes', 'reach', 'elbowNose', 'elbowUp', 'drop', 'open'] as const;
interface Riding { trunk: { nose: number; toes: number }; chest: number; front: Record<(typeof OF_ARM)[number], number>; rear: Record<(typeof OF_ARM)[number], number> }
/** A new shape once the board tips by this much more or less (`HeldInput.slope`), and no sooner than so long after the last movement began, s: a shape every 0.5 to 1 s (clips 16, 17). */
const TIPS = 0.35;
const RESTS = { riding: 0.7, stand: 1.8, other: 1.2 };

/**
 * **The turn off the top**: with the stick out and the board standing on its tail (its nose up from none at `from` degrees to all at
 * `whole`), the turn's shape is this one, and goes back to the plain turn's as the board comes round and lies down again. Toward the
 * heels it is `LipTurn`'s.
 *
 * Toward the toes, clip 51 at 5.6-5.72 s: the trunk level over the drop, 90 to 101 from upright, a little toward the tail; the
 * shoulders 107 to 119 round to the toe side (from 7 at 5.24 s: 110 degrees before the board follows), the hips 87 to 90; the front
 * arm low ahead, 45/18 to 34/-8 at 0.82; the rear arm up behind, -5/-97 to -3/-116 at 0.9. Traced. Both hands nearly straight (bend within 11).
 */
export const TOP = {
  from: 30, whole: 55,
  toes: { trunk: { nose: -36, toes: 86, lean: 0 }, head: 1, chest: 112, hips: 88, front: { nose: 38, toes: 3, reach: 0.82, elbow: { nose: 0.8, up: 0.6, toes: 0.1 }, hand: { drop: 4, side: -4, turn: 0, curl: 1, open: 0.2 } }, rear: { nose: -4, toes: -106, reach: 0.9, elbow: { nose: -0.5, up: 0.8, toes: 0.25 }, hand: { drop: 0, side: -4, turn: 0, curl: 0.8, open: 0.3 } } },
} satisfies Record<string, BodyPose | number>;

/**
 * **Coming round off the top**: the board has lain down again and the turn goes on, the body still low over it.
 *
 * Toward the toes, clip 51 at 6.0-6.3 s: the trunk 54/65 with the board rolled 37, 43/45 at 19: toward the toes about 34 and a part of
 * the lean; shoulders 74 to 79, hips 64 to 71; the front arm hanging, -6/6 to -27/28 at 0.9, the rear one back, -48/20 to -51/19 at 0.97. Traced.
 */
export const ROUND = {
  toes: { trunk: { nose: 45, toes: 34, lean: 0.6 }, head: 1, chest: 76, hips: 66, front: { nose: -14, toes: 16, reach: 0.9, elbow: { nose: 0.8, up: -0.3, toes: -0.5 }, hand: { drop: -8, side: -4, turn: 0, curl: 1, open: 0.2 } }, rear: { nose: -48, toes: 21, reach: 0.97, elbow: { nose: -0.7, up: 0.7, toes: -0.1 }, hand: { drop: 2, side: -4, turn: 0, curl: 0.8, open: 0.3 } } },
} satisfies Record<'toes', BodyPose>;
/** The body comes out of the turn off the top into the plain turn over this, s, the stick still out (clip 51: still low at 0.7, est.); into another turn over `next`. */
const COMES_ROUND = { lasts: 1.1, next: 0.2 };

const mix = (a: number, b: number, share: number) => a + (b - a) * share;
/** `out` moved toward `to` by `share`, an arm and its hand. */
function mixArm(out: ArmPose, to: ArmPose, share: number): void {
  for (const k of ['nose', 'toes', 'reach'] as const) out[k] = mix(out[k], to[k], share);
  for (const k of ['nose', 'up', 'toes'] as const) out.elbow[k] = mix(out.elbow[k], to.elbow[k], share);
  for (const k of ['drop', 'side', 'turn', 'curl', 'open'] as const) out.hand[k] = mix(out.hand[k], to.hand[k], share);
  out.deep = (out.deep ?? 0) * (1 - share);
}
/** `pose` moved to the turn off the top toward the toes by how far the board stands (`steep`, 0 to 1) and to the shape it comes round in by `round`: each part as far as it has come into the turn. In place. */
function overTop(pose: BodyPose, steep: number, round: number): void {
  const side = Math.max(0, pose.trunk.side ?? 0);
  let alone = 0;
  for (const [{ toes: body }, share] of [[ROUND, round], [TOP, steep]] as const) {
    const s = share * side;
    pose.trunk.nose = mix(pose.trunk.nose, body.trunk.nose, s);
    pose.trunk.toes = mix(pose.trunk.toes, body.trunk.toes, s);
    pose.trunk.lean = mix(pose.trunk.lean, body.trunk.lean, s);
    pose.head = mix(pose.head, body.head, s);
    pose.chest = mix(pose.chest, body.chest, s);
    pose.hips = mix(pose.hips, body.hips, s);
    pose.sink = (pose.sink ?? 0) * (1 - s);
    pose.fold = (pose.fold ?? 0) * (1 - s);
    for (const which of ['front', 'rear'] as const) mixArm(pose[which], body[which], share * Math.max(0, pose[which].side ?? 0));
    alone = s;
  }
  pose.trunk.alone = Math.max(alone, pose.trunk.alone ?? 0);
}

/**
 * How long a hand comes after its forearm, s: the wrist bends while the arm is on its way (`SurferHand`), and the hand's own
 * change of pose is this much later than the arm's. In the clips 15 to 30 degrees behind in a moderate swing, 30 to 60 in a big one, in
 * line again 0.05 to 0.1 s after the arm arrives (hands-K 6, hands-L); the fitted hands say no more than that (poses/POSES.md, "Hands").
 */
export const HAND_LATE = 0.06;

/** Arms on their way (`Step.through`): shapes passed, not held. */
const THROUGH = {
  // Going down the rear elbow goes up and back, the hand at the hip: clip 43 at 4.15-4.28 s, -32/29 to -40/17 at 0.76. Traced.
  elbowBack: { nose: -34, toes: 24, reach: 0.76, elbow: { nose: -0.9, up: 0.3, toes: -0.3 }, hand: { drop: -10, side: -6, turn: 0, curl: 0.8, open: 0 } },
  // Just up, the rear hand goes on from before the waist down ahead of the rear knee: 27/57 at 0.69 to 31/19 at 0.88 (clip 35, 68.87-69.07 s). Traced.
  lowered: { nose: 31, toes: 22, reach: 0.87, elbow: { nose: -0.8, up: -0.4, toes: 0.4 }, hand: { drop: 4, side: -8, turn: 0, curl: 1, open: 0.2 } },
  // Off the deck both arms hang from the level chest, low and free, a hand's length ahead of the knees (clip 52 at 0.42-0.55, 14.38-14.96 and
  // 39.75-40.0 s). Traced.
  hanging: { nose: 18, toes: -4, reach: 0.95, elbow: { nose: -0.8, up: 0, toes: -0.6 }, hand: { drop: 4, side: -6, turn: 0, curl: 1, open: 0.2 } },
  hangingRear: { nose: 24, toes: 14, reach: 0.95, elbow: { nose: -0.8, up: 0, toes: 0.6 }, hand: { drop: 4, side: -6, turn: 0, curl: 1, open: 0.2 } },
  // Off the top toward the toes the front arm is thrown up beside the head, out on the heel side and so clear of the front knee, and comes over
  // before it reaches down ahead: 85/-69 at 0.82 to 108/25 at 0.79 (clip 51, 5.40-5.48 s). Traced.
  thrown: { nose: 70, toes: -98, reach: 0.82, side: 0, elbow: { nose: -0.2, up: 0, toes: -0.95 }, hand: { drop: -6, side: -4, turn: 0, curl: 0.8, open: 0.3 } },
  over: { nose: 104, toes: 25, reach: 0.79, side: 0.3, elbow: { nose: 0.1, up: 0.3, toes: -0.95 }, hand: { drop: 0, side: -4, turn: 0, curl: 0.9, open: 0.2 } },
  // Coming out of a turn the rear arm comes through out to the toe side at shoulder height, whichever way the turn went: 0/70
  // at 0.97 (clip 42, 14.79 s), -29/98 at 1 (clip 35, 71.1 s), 9/71 at 0.94 (clip 40 coming out of its heel turn, 253.65 s). Traced.
  // The pump's rise: both arms swing out, the rear one to the shoulder's height, clip 43 at 3.55-3.62 s: front 44/-5 at 0.96, rear -39/68 to -13/74 at
  // 0.78 to 0.72, by about two thirds, as the game's legs open less. Traced; the share est.
  raised: { nose: -18, toes: 56, reach: 0.82, elbow: { nose: -0.85, up: -0.25, toes: -0.35 }, hand: { drop: 6, side: -6, turn: 0, curl: 0.8, open: 0.3 } },
  forward: { nose: 35, toes: 0, reach: 0.94, elbow: { nose: -0.3, up: -0.2, toes: -0.9 }, hand: { drop: -6, side: -6, turn: 0, curl: 0.9, open: 0.3 } },
  // Kicking the board round in a Snap the rear arm goes up and forward first, past the head: 77/81 to 81/71 at 0.88 (clip 49, 0.07-0.13 s). Traced.
  wound: { nose: 78, toes: 74, reach: 0.88, elbow: { nose: -0.75, up: 0.3, toes: 0.6 }, hand: { drop: 0, side: -5, turn: 0, curl: 0.8, open: 0.4 } },
  // Out of a turn that went on (`WIDE`) it comes over from behind the toe side, forward past the head: 48/104 to 68/78 at 0.99 (clip 51, 4.92-5.04 s). Traced.
  past: { nose: 60, toes: 90, reach: 0.97, elbow: { nose: -0.7, up: 0.65, toes: 0.3 }, hand: { drop: 2, side: -5, turn: 0, curl: 0.8, open: 0.3 } },
  across: { nose: 6, toes: 76, reach: 0.96, elbow: { nose: -0.9, up: 0.3, toes: 0.2 }, hand: { drop: 5, side: -6, turn: 0, curl: 0.7, open: 0.15 } },
} satisfies Record<string, ArmPose>;

/** One step of a part, in seconds after the button: when it is half way, and how long from a tenth to nine tenths of its way (as POSES.md gives them). */
interface Step {
  half: number;
  span: number;
  /** Not the goal itself but this share of the way to it. */
  part?: number;
  /** Or this arm on the way, by the movement's size. */
  through?: keyof typeof THROUGH;
  /** Or a held shape on the way: just up, this turn's off the top, the Snap's, the shoulders to the nose (`AHEAD`, `WIND`), or half way up to standing. */
  to?: 'stood' | 'top' | 'ahead' | 'wind' | 'snap' | 'tall';
  /** The trunk this much further toward the turn than its goal, degrees, by the turn's size: it goes before the ride's own lean does. */
  ahead?: number;
}
type Movement = Record<Exclude<BodyPart, 'frontHand' | 'rearHand'>, readonly Step[]>;

/**
 * **The times.** The clips' are against the hips (down, up) or the board's roll (turns), so each is set against when the ride's own
 * are half way (48 recorded rides): the hips 0.44 s after R2 is pressed (0.23 to 0.66) and 0.38 after L2; 0.44 and 0.29 after they
 * are let go; the board's roll 0.42 after the stick (0.20 to 0.78), and 0.34 after it is let go (0.25 to 0.47), the legs opening
 * only at 0.8. Spreads over the clips are TIMING.md's.
 */
export const MOVEMENTS = {
  // Clip 43, 3.61 s on (POSES.md): hips half way at 0.28, trunk 0.35 (0.53 from a tenth to nine tenths), front hand 0.25 (0.47),
  // chest 0.43 (0.38), rear elbow with them (0.25). In three clips the trunk starts -0.07 to 0.20 after the hips, the front hand up to 0.20 before.
  down: {
    trunk: [{ half: 0.5, span: 0.48 }],
    head: [{ half: 0.45, span: 0.3 }],
    chest: [{ half: 0.56, span: 0.38 }],
    hips: [{ half: 0.46, span: 0.4 }],
    front: [{ half: 0.36, span: 0.42 }],
    rear: [{ half: 0.4, span: 0.38, through: 'elbowBack' }, { half: 1.25, span: 0.4 }], // then in front of the front knee while held (clip 42)
  },
  // Clip 43, 4.21 s on: hips 0.25 (0.21), trunk 0.29 (0.21), front hand 0.26 (0.21). The arms open last (4.4-4.6 s).
  up: {
    trunk: [{ half: 0.44, span: 0.28 }],
    head: [{ half: 0.38, span: 0.2 }],
    chest: [{ half: 0.44, span: 0.28 }],
    hips: [{ half: 0.4, span: 0.25 }],
    front: [{ half: 0.42, span: 0.28 }],
    rear: [{ half: 0.48, span: 0.28 }],
  },
  // The pump's rise: R2 let go with L2 still held, soon after it was pressed. As `up`, but taller and the arms out wide on the way, until R2 goes down again; no
  // press, they come in again (clip 43 at 3.4-3.75 s: the hips up half way at 3.45, the rear hand 3.5, coming in at 3.65).
  rise: {
    trunk: [{ half: 0.4, span: 0.26, to: 'tall' }, { half: 1, span: 0.4 }],
    head: [{ half: 0.38, span: 0.2 }],
    chest: [{ half: 0.4, span: 0.28 }],
    hips: [{ half: 0.4, span: 0.25 }],
    front: [{ half: 0.38, span: 0.28, through: 'forward' }, { half: 0.95, span: 0.4 }],
    rear: [{ half: 0.4, span: 0.28, through: 'raised' }, { half: 1, span: 0.4 }],
  },
  // Clip 42, 13.85 s on: the board half way at 0.41 (0.33), both hands 0.32 (0.38), trunk 0.38 (0.37). The head within 0.13 s of the start, in 0.10 (TIMING.md).
  turn: {
    trunk: [{ half: 0.27, span: 0.26, ahead: 14 }, { half: 0.62, span: 0.3 }],
    head: [{ half: 0.12, span: 0.12 }],
    chest: [{ half: 0.26, span: 0.24 }], // before the board (clip 40 at 253.4-253.8: chest and head first, the board 0.2 s later)
    hips: [{ half: 0.3, span: 0.28 }],
    front: [{ half: 0.33, span: 0.34 }],
    rear: [{ half: 0.36, span: 0.36 }],
  },
  // Toward the heels. Clip 38: the head 0.15 s before the board, the chest with it, trunk and both arms 0.03 to 0.05 s after
  // it; clip 40: the chest 0.18 s before it. So the chest first, and the trunk comes up as the board goes over.
  heels: {
    trunk: [{ half: 0.34, span: 0.34 }],
    head: [{ half: 0.14, span: 0.14 }],
    chest: [{ half: 0.27, span: 0.28 }],
    hips: [{ half: 0.32, span: 0.3 }],
    front: [{ half: 0.36, span: 0.36 }],
    rear: [{ half: 0.38, span: 0.36 }],
  },
  // The turn toward the heels goes on (`WIDE`). Clip 51, from the board's start at 3.52 s: the front hand down first, half way at 3.75, the shoulders 3.88
  // (0.4 long), the hips 3.75, the rear arm 3.82 (0.35) and settling to 4.3. Set later and slower, after `WIDE_AT`, as the game's boards
  // take as long to turn 60 degrees as that one 150 (est.). From the moment it has gone on.
  wide: {
    trunk: [{ half: 0.48, span: 0.45 }],
    head: [{ half: 0.3, span: 0.3 }],
    chest: [{ half: 0.46, span: 0.45 }],
    hips: [{ half: 0.42, span: 0.42 }],
    front: [{ half: 0.36, span: 0.4 }],
    rear: [{ half: 0.44, span: 0.45 }],
  },
  // The Snap toward the heels (`SNAP`). Clip 41's order: the hips sink first (0 to 0.33 s), the head, the arms and the shoulders turn at 0.58 to 0.62, the
  // board after them at 0.71; clip 49's shapes. The game's board rolls half way 0.9 s after the button (6 rides).
  snap: {
    trunk: [{ half: 0.5, span: 0.4 }],
    head: [{ half: 0.4, span: 0.2, part: 0.6 }, { half: 0.9, span: 0.3 }], // 10 to 18 over the toe side at first, 41 to 46 by 0.3 s (clip 49)
    chest: [{ half: 0.46, span: 0.3, to: 'wind' }, { half: 0.92, span: 0.36 }],
    hips: [{ half: 0.6, span: 0.4 }],
    front: [{ half: 0.62, span: 0.34 }],
    rear: [{ half: 0.52, span: 0.34, through: 'wound' }, { half: 0.98, span: 0.3 }],
  },
  // Up out of it, the board still coming round: the arms come down in front (3/64 to 14/37 at 0.4-0.5 s), the trunk folds a little, then up (clip 49).
  outSnap: {
    trunk: [{ half: 0.6, span: 0.4, part: 0.5 }, { half: 1.1, span: 0.36 }],
    head: [{ half: 0.95, span: 0.4 }], // still 32 to 41 there half a second after the board lies flat (clip 49)
    chest: [{ half: 0.3, span: 0.3, to: 'snap' }, { half: 0.95, span: 0.36 }],
    hips: [{ half: 0.6, span: 0.36 }],
    front: [{ half: 0.55, span: 0.36 }],
    rear: [{ half: 0.3, span: 0.26, to: 'snap' }, { half: 0.8, span: 0.34, through: 'lowered' }, { half: 1.3, span: 0.4 }],
  },
  // Standing up, from the first moment the feet leave the deck (they are down at 0.3 and 0.37 s, the hands leave at 0.44, the stand is 0.48).
  // Clip 52, from the last hand's leaving at 39.71 and 0.25 s: very low, the trunk 0 to 20 over the level for 0.15 to 0.6 s, both arms hanging
  // free ahead of the knees; then up in one: 20 over the level at 0.37 s, 40 at 0.54, 65 at 0.71; 30 at 0.3 and tall at 0.6 to 0.8 in the
  // other one. The hands last, to how it rides along (`RIDING`).
  stand: {
    trunk: [{ half: 0.9, span: 0.44, to: 'stood' }, { half: 1.35, span: 0.4 }],
    head: [{ half: 0.62, span: 0.4 }],
    chest: [{ half: 0.8, span: 0.44, to: 'stood' }, { half: 1.35, span: 0.4 }],
    hips: [{ half: 0.72, span: 0.44, to: 'stood' }, { half: 1.32, span: 0.4 }],
    front: [{ half: 0.54, span: 0.22, through: 'hanging' }, { half: 1.15, span: 0.6 }],
    rear: [{ half: 0.57, span: 0.24, through: 'hangingRear' }, { half: 1.3, span: 0.6 }],
  },
  // Riding along (`RIDING`), clip 7 at 10.02-11.6 s: hands and shoulders first, head and trunk 0.1 s later, hips last, one way, over a second.
  riding: {
    trunk: [{ half: 0.62, span: 0.7 }],
    head: [{ half: 0.6, span: 0.6 }],
    chest: [{ half: 0.55, span: 0.7 }],
    hips: [{ half: 0.66, span: 0.7 }],
    front: [{ half: 0.5, span: 0.7 }],
    rear: [{ half: 0.6, span: 0.8 }],
  },
  // Off the top toward the toes, clip 51, 5.28 s on: the front arm up half way at 0.12 and over at 0.3 (5.40-5.56 s), the trunk
  // 0.21 (0.3), the shoulders 0.24 (0.28), the rear arm up behind 0.3 (0.24); the board comes 0.25 s after the shoulders.
  top: {
    trunk: [{ half: 0.23, span: 0.3 }],
    head: [{ half: 0.12, span: 0.12 }],
    chest: [{ half: 0.25, span: 0.28 }],
    hips: [{ half: 0.28, span: 0.28 }],
    front: [{ half: 0.18, span: 0.15, through: 'thrown' }, { half: 0.38, span: 0.14, through: 'over' }, { half: 0.56, span: 0.15 }],
    rear: [{ half: 0.32, span: 0.26 }],
  },
  // Clip 42, 14.51 s on: rear arm 0.15 (0.19), hips 0.18, front knee 0.28, trunk 0.34 with the board's roll. The trunk to about 40 deg, a wait
  // while the legs open, then upright; the rear arm out at shoulder height to the end (TIMING.md).
  out: {
    trunk: [{ half: 0.36, span: 0.26, part: 0.45 }, { half: 0.82, span: 0.36 }],
    head: [{ half: 0.3, span: 0.24 }],
    chest: [{ half: 0.34, span: 0.26 }],
    hips: [{ half: 0.36, span: 0.26 }],
    front: [{ half: 0.42, span: 0.34 }],
    rear: [{ half: 0.22, span: 0.2, through: 'across' }, { half: 1.02, span: 0.42 }],
  },
  // The same with the toes to the wave, the low turn: the arms and the head go on with the board (`LowTurn`, clip 52), and this is only what they come in to again. The rear arm straight back to the tail, on its
  // way before the board is; the trunk in one; the front arm and the head wait for it.
  outLow: {
    trunk: [{ half: 0.42, span: 0.34 }],
    head: [{ half: 0.8, span: 0.4 }],
    chest: [{ half: 0.36, span: 0.3 }],
    hips: [{ half: 0.38, span: 0.3 }],
    front: [{ half: 0.72, span: 0.4 }],
    rear: [{ half: 0.2, span: 0.24 }],
  },
  // Up out of that turn: the shoulders swing round to the nose first, 43 to 6 in 0.3 s (clip 51, 4.76-5.04 s), the rear arm with them over
  // forward, and then both to how the surfer stands.
  outWide: {
    trunk: [{ half: 0.36, span: 0.26, part: 0.45 }, { half: 0.82, span: 0.36 }],
    head: [{ half: 0.2, span: 0.24 }],
    chest: [{ half: 0.3, span: 0.28, to: 'ahead' }, { half: 0.96, span: 0.4 }],
    hips: [{ half: 0.38, span: 0.3 }],
    front: [{ half: 0.42, span: 0.34 }],
    rear: [{ half: 0.34, span: 0.3, through: 'past' }, { half: 1.1, span: 0.5 }],
  },
} satisfies Record<string, Movement>;
type MovementName = Exclude<keyof typeof MOVEMENTS, 'heels' | 'top' | 'outWide' | 'outLow' | 'snap' | 'outSnap'>;
/** Held toward the heels by at least `WIDE_STICK` of the stick for so long, s, a turn is one that goes on (`WIDE`). */
const WIDE_AT = 1;
/**
 * Straight out of a turn toward the toes of `BACK_AFTER` s or more it is a cutback from the start, and goes on sooner, s: in clip 51 the
 * rear arm is half way over 0.2 s after the board has rolled half way, and the game's board has done so 0.85 s after the stick goes over (2 rides).
 */
const WIDE_BACK = 0.6;
const BACK_AFTER = 0.4;
/** The stick through the middle in no more than this, s, is straight out of it. */
const BACK_WITHIN = 0.3;
const WIDE_STICK = 0.4;
/** Let go sooner than this after that, s, it is a quick one's way out. */
const WIDE_IN = 0.35;
/** The shoulders turned ahead of the board into a Snap, degrees from the nose (45 in clip 49 at 0.07 s). */
const WIND = 46;
/** The shoulders coming out of it, degrees from the nose (6 in clip 51 at 5.04 s, the top turn next; not so far here: est.). */
const AHEAD = 20;
/** Toward the toes with no hand at the water the rear hand hangs in front until the chest is down, then swings out behind: half way 0.75 s after the start of clip 42's turn, the board at 0.41 (0.2 s long). */
const BEHIND_LATER: readonly Step[] = [{ half: 0.66, span: 0.24 }];

/** A least-jerk move is a tenth of its way at this share of its time, and nine tenths at the rest. */
const TENTH = 0.2466;
/** The way a step's time is for, degrees, and how a shorter one is quicker: 0.3 s for 27 deg, 0.7 s for 50, 1 s for 70 (TIMING.md), about in proportion; an arm's by less. */
const WAY = { trunk: 30, head: 30, chest: 20, hips: 12, front: 35, rear: 45, frontHand: 20, rearHand: 20 };
const QUICKEST = 0.7;
const SLOWEST = 1.25;
/** No arm step in less than this, s, all of it: faster, a long one is the bone's own inertia's (`BodyInertia` takes it for a jump). */
const ARM_LEAST = 0.3;

/** The channels: every number of `BodyPose`, in a row. */
const CHANNELS = ['trunk.nose', 'trunk.toes', 'head', 'chest', 'hips', 'front.nose', 'front.toes', 'front.reach', 'rear.nose', 'rear.toes', 'rear.reach', 'trunk.lean', 'front.deep', 'rear.deep',
  'frontHand.drop', 'frontHand.side', 'frontHand.turn', 'frontHand.curl', 'frontHand.open', 'rearHand.drop', 'rearHand.side', 'rearHand.turn', 'rearHand.curl', 'rearHand.open',
  'front.elbowNose', 'front.elbowUp', 'front.elbowToes', 'rear.elbowNose', 'rear.elbowUp', 'rear.elbowToes', 'hips.sink', 'trunk.fold',
  'trunk.side', 'front.side', 'rear.side', 'trunk.alone'] as const;
const OWN = Object.fromEntries(PARTS.map((part) => [part, CHANNELS.map((_, i) => i).filter((i) => CHANNELS[i].split('.')[0] === part)])) as Record<BodyPart, number[]>;
const REAR = CHANNELS.indexOf('rear.nose');
const TRUNK_TOES = CHANNELS.indexOf('trunk.toes');
/** Where `OF_ARM`'s numbers are. */
const ARM_AT = { front: OF_ARM.map((k) => CHANNELS.findIndex((name) => name === `front.${k}` || name === `frontHand.${k}`)), rear: OF_ARM.map((k) => CHANNELS.findIndex((name) => name === `rear.${k}` || name === `rearHand.${k}`)) };
const LEAN = CHANNELS.indexOf('trunk.lean');
const HANDS = CHANNELS.indexOf('frontHand.drop');
const ELBOWS = CHANNELS.indexOf('front.elbowNose');
const SIDES_AT = CHANNELS.indexOf('trunk.side');
const ALONE = CHANNELS.indexOf('trunk.alone');
const SINK = CHANNELS.indexOf('hips.sink');
const FOLD = CHANNELS.indexOf('trunk.fold');
/** A rear arm swung further back than this, degrees, is out behind. */
const BEHIND = -30;
/** The rear arm hangs under its shoulder only as the board goes over toward the toes: flat or still over the other way the trunk isn't out over them, and the hand would hang in the thigh. So much further ahead and out then, degrees, less and less to `over` degrees of the board's lean. */
const CLEAR = { nose: 16, toes: 20, over: 20 };
/** What a full share is in degrees, for a step's way (`WAY`). */
const DEGREES = CHANNELS.map((name) => name === 'head' ? 35 : name.endsWith('reach') || name.includes('elbow') || /^(trunk|front|rear)\.(side|alone)$/.test(name) ? 0 : name === 'hips.sink' ? 200 : name === 'trunk.fold' ? 23 : name === 'trunk.lean' ? 45 : name === 'front.deep' ? 40 : name === 'rear.deep' ? 70 : name.endsWith('curl') || name.endsWith('open') ? 25 : 1);
const elbowOf = ({ elbow: { nose, up, toes } }: ArmPose) => [nose, up, toes];
const handOf = ({ hand: { drop, side, turn, curl, open } }: ArmPose) => [drop, side, turn, curl, open];
/** A shape as its channels in a row (`BodyMoves.take`). */
export const channelsOf = (pose: BodyPose): number[] => [
  pose.trunk.nose, pose.trunk.toes, pose.head, pose.chest, pose.hips,
  pose.front.nose, pose.front.toes, pose.front.reach, pose.rear.nose, pose.rear.toes, pose.rear.reach, pose.trunk.lean, pose.front.deep ?? 0, pose.rear.deep ?? 0,
  ...handOf(pose.front), ...handOf(pose.rear), ...elbowOf(pose.front), ...elbowOf(pose.rear), pose.sink ?? 0, pose.fold ?? 0,
  pose.trunk.side ?? 0, pose.front.side ?? 0, pose.rear.side ?? 0, pose.trunk.alone ?? 0,
];
const FLAT = Object.fromEntries(Object.entries(POSES).map(([name, pose]) => [name, channelsOf(pose)])) as Record<keyof typeof POSES, number[]>;
/** The shape with nothing held: `POSES.rest`, or the older one (`?restPose=tall`). */
const restFlat = () => (RIG_SWITCHES.restPose === 'tall' ? FLAT.normal : FLAT.rest);
const STOOD_FLAT = channelsOf(STOOD);
const WIDE_FLAT = channelsOf(WIDE);
const SNAP_FLAT = channelsOf(SNAP);
const TOP_FLAT = channelsOf(TOP.toes);
/** An arm on its way, its channels in `CHANNELS`' order; how far it is into the turn (`side`) goes on by itself unless given. */
const arm = (pose: ArmPose) => [pose.nose, pose.toes, pose.reach, pose.deep ?? 0, ...elbowOf(pose), pose.side];

/** What the player holds (`RiderVisualState.held`). */
export interface HeldInput {
  stick: number;
  crouch: number;
  compress: number;
  /** The Snap's button (`RiderVisualState.snap`); none, or not known, 0. */
  snap?: number;
  /** How far the board stands on its tail (`TOP`), 0 to 1: which way a turn begins. */
  steep?: number;
  /** How the board lies along its way: -1 down the face, 0 level, 1 up it (`RIDING`); not known, the body holds still. */
  slope?: number;
  /** What the board does (`LipTurn`); not known, no turn toward the heels is one at the top. */
  board?: BoardNow;
}

/** A button or the stick moved by this much is a change; and buttons and stick within `TOGETHER` s are one. */
const CHANGE = 0.02;
const TOGETHER = 0.2;
/**
 * A trigger or a stick under a finger is never quite still: pressed, it is let go once it is back under `HALF` of the most it was, a
 * trigger also `EASED` under it (R2 let go with L2 still held); and moved on from where it had rested for `QUIET` s, it is a new
 * movement only by `STEP` or more. Less only changes the shape held.
 */
const QUIET = 0.12;
const HALF = 0.5;
const STEP = 0.2;
const EASED = 0.3;
/** R2 let go within this of its press, s, L2 held, is a pump (one takes 1 to 1.1 s in clip 43). */
const PUMPS = 0.7;
class Press {
  constructor(private readonly eased = 1) {}

  kind: 'in' | 'out' = 'out';
  /** When the movement it is in began. */
  began = Number.NEGATIVE_INFINITY;
  private value = 0;
  private at = Number.NEGATIVE_INFINITY;
  /** Where it last rested, the most it was since it was pressed, and the least since it was let go. */
  private rest = 0;
  private most = 0;
  private least = 0;

  start(value: number): void {
    this.kind = value > 0 ? 'in' : 'out';
    this.began = this.at = Number.NEGATIVE_INFINITY;
    this.value = this.rest = this.most = this.least = value;
  }

  /** What `value` (0 to 1) at `now` begins, if anything; `over`, the stick has gone over to the other side. */
  hear(value: number, now: number, over = false): 'in' | 'out' | undefined {
    if (now - this.at > QUIET) this.rest = this.value;
    this.at = now;
    this.value = value;
    this.most = over ? value : Math.max(this.most, value);
    this.least = Math.min(this.least, value);
    let begins: 'in' | 'out' | undefined;
    if (this.kind === 'in') begins = value === 0 || value < HALF * this.most || value < this.most - this.eased ? 'out' : over || value - this.rest > STEP ? 'in' : undefined;
    else begins = over || value - this.least > (this.least === 0 ? CHANGE : STEP) ? 'in' : this.rest - value > STEP ? 'out' : undefined;
    if (begins) {
      this.kind = begins;
      this.began = now;
      this.most = this.least = value;
      // The rest of the same press is no new one.
      this.rest = begins === 'in' ? 1 : 0;
    }
    return begins;
  }
}
/** How far down each button takes the ride's body, for which way a change goes (`HumanoidRig`'s own depth: Crouch 0.6 of Compress). */
const depthOf = (held: HeldInput) => Math.max(0.6 * held.crouch, deepOf(held));
/** The Snap loads the legs as Compress does. */
const deepOf = (held: HeldInput) => Math.max(held.compress, held.snap ?? 0);
/** A turn standing tall is this much of a deep one's shape (est.: the ride leans as far, the clips' tall turns fold less). */
const TALL_TURN = 0.45;
/** Standing up, the feet are down this long after they left, s (the physics' `LANDING_TIME`). */
const UP_AT = 0.48;
/** Taken over from another drawing (the landing), the first shape is reached in this, s. */
const TAKEN = 0.45;

/** A board as for Regular, under a Goofy surfer. */
const mirrored = (board: BoardNow): BoardNow => ({ ...board, heading: -board.heading, points: -board.points });

/** Which side the stick turns to: 1 toward the toes, −1 toward the heels (+ stick turns the board to its left: Regular's heels). */
const toesWay = (stick: number, stance: StanceName) => Math.sign(stick) * (stance === 'regular' ? -1 : 1) || 0;
/** How much of a turn's shape the stick and the depth ask for: half the stick, half the fold. */
const turnSize = (held: HeldInput) => Math.min(1, Math.abs(held.stick)) * (TALL_TURN + (1 - TALL_TURN) * Math.min(1, Math.max(held.crouch, deepOf(held))));

/** The shape for what is held, every channel, into `out`: the stance by how far its button is pressed, and the turn over it by its size (`wide`, one toward the heels that has gone on). */
function shape(held: HeldInput, stance: StanceName, out: number[], wide = false): number[] {
  const deep = Math.max(0, Math.min(1, deepOf(held)));
  const low = Math.max(0, Math.min(1, held.crouch)) * (1 - deep);
  const way = toesWay(held.stick, stance);
  const size = turnSize(held);
  const lowTurn = low + deep > 0 ? low / (low + deep) : 0;
  const snap = way < 0 ? Math.min(1, held.snap ?? 0) : 0;
  const rest = restFlat();
  for (let i = 0; i < CHANNELS.length; i += 1) {
    const hold = rest[i] * (1 - low - deep) + FLAT.crouch[i] * low + FLAT.compress[i] * deep;
    const turn = snap > 0 ? SNAP_FLAT[i] : way < 0 ? (wide ? WIDE_FLAT : FLAT.heels)[i] : FLAT.toesDeep[i] + (FLAT.toesLow[i] - FLAT.toesDeep[i]) * lowTurn;
    // Off the top a turn is the same standing tall: how far into it a part is goes by the stick alone.
    // The hips stay as low as they were into the turn, and toward the heels the fold goes with the board's lean, not the stick (`REST_FOLD`).
    const stays = snap === 0 && (i === SINK || (i === FOLD && way < 0));
    out[i] = stays ? hold : i === ALONE ? snap * size : i >= SIDES_AT ? (snap > 0 ? 0 : way * Math.min(1, Math.abs(held.stick))) : hold + (turn - hold) * size;
  }
  return out;
}

/** `out`, a stance's shape, moved on to how the body rides along on a board that lies so (`RIDING`). */
function tipped(slope: number, held: HeldInput, out: number[]): void {
  const low = Math.min(1, Math.max(held.crouch, held.compress));
  const share = Math.min(1, Math.abs(slope));
  // The resting shape has its own way down and up; Crouch and Compress keep theirs.
  const ways = RIG_SWITCHES.restPose === 'tall' ? ([[RIDING, mix(1, RIDING.held, low)]] as const) : ([[RIDING_REST, 1 - low], [RIDING, RIDING.held * low]] as const);
  for (const [of, whole] of ways) {
    const { still } = of;
    const to = slope < 0 ? of.down : of.up;
    const add = (i: number, a: number, b: number) => { out[i] += mix(a, b, share) * whole; };
    add(0, still.trunk.nose, to.trunk.nose);
    add(1, still.trunk.toes, to.trunk.toes);
    add(3, still.chest, to.chest);
    for (const which of ['front', 'rear'] as const) OF_ARM.forEach((k, n) => add(ARM_AT[which][n], still[which][k], to[which][k]));
  }
}

/** A step as a curve in time: its start and its whole length about its half way, never before the button; a shorter way quicker. */
function timed(step: Step, way: number, usual: number, least: number): { at: number; lasts: number } {
  const lasts = Math.max(least, Math.min(2 * step.half, (step.span / (1 - 2 * TENTH)) * Math.max(QUICKEST, Math.min(SLOWEST, way / usual))));
  return { at: Math.max(0, step.half - lasts / 2), lasts };
}

export class BodyMoves {
  /** The upper body now. */
  readonly pose: BodyPose = structuredClone(POSES.normal);
  /** The movement last begun, and when. */
  movement: MovementName | 'none' = 'none';
  since = Number.NaN;
  /** How far the body is over a standing board or coming round off the top, 0 to 1. */
  offTop = 0;
  /** The way up out of the low turn and the turn at the top toward the heels (clips 52 and 53), and how much of the body it has now, 0 to 1. */
  readonly lip = new LipTurn();
  /** The turn at the top toward the toes, the back to the wave (clip 54). */
  readonly drop = new DropTurn();
  /** The way out of the low turn (clip 52), and whether the turn let go was one: the toes to the wave. */
  readonly low = new LowTurn();
  /** `?turnStretch=long`: the long turn back, stretched (clips 61 and 62). */
  readonly stretch = new StretchTurn();
  /** How far the surfer is in a turn, for the rear knee. */
  readonly kneeTurn = new KneeTurn();
  private wasLow = false;
  /** Which way a turn at the top goes, whatever the stick says. */
  private readonly top = new TopStick();
  atLip = 0;
  /** `?topBody=on`: how far this is a turn steeply up the wave (`LipTurn.steep`). */
  upWave = 0;
  /** How far the drawn hips are the ride's own, wherever the trunk goes: round at the top, and in the long turn back. */
  get ownHips(): number {
    return Math.max(this.atLip, this.stretch.body);
  }
  private readonly clocks = CHANNELS.map(() => new BodyClock());
  /** The shape held, and where every channel was as the movement began. */
  private readonly goals = CHANNELS.map(() => 0);
  private readonly from = CHANNELS.map(() => 0);
  private readonly wanted = CHANNELS.map(() => 0);
  private clock = Number.NaN;
  private readonly last: HeldInput = { stick: 0, crouch: 0, compress: 0 };
  private readonly stick = new Press();
  private readonly depth = new Press(EASED);
  /** The size of the turn let go; and of the one held, before anything last changed at `changed`. */
  private turned = 0;
  private full = 0;
  private changed = Number.NEGATIVE_INFINITY;
  /**
   * Since when the stick has been held toward the heels, how long that has to be before the turn goes on, s (`WIDE_AT`, `WIDE_BACK`), and
   * since when and until when it was held toward the toes before; whether that turn has gone on (`WIDE`), and whether the one let go had.
   */
  private heelsAt = Number.NaN;
  private wideAfter = WIDE_AT;
  private toesAt = Number.NaN;
  private toesTill = Number.NaN;
  private wide = false;
  private wasWide = false;
  /** Whether the turn let go was a Snap toward the heels. */
  private snapped = false;
  /** How the board lay when the body last settled (`rideAlong`). */
  private slope = 0;
  /** A movement asked for before the feet were down (`stand`). */
  private waits: MovementName | undefined;
  private stance: StanceName = 'regular';
  /** How far the board stood as the movement began. */
  private steep = 0;
  /** How far the body is still in the turn off the top, the board lying down again: as far as the board stood, and going (`COMES_ROUND`). */
  private round = 0;
  /** The turn begun last began on a board not standing so far: the one before is over. */
  private over = true;

  /** Forgets everything: the next update starts at rest in the shape held. */
  reset(): void {
    this.clock = Number.NaN;
  }

  /** Whether the last update was only a moment before `now` (otherwise the next one starts afresh). */
  running(now: number): boolean {
    return now >= this.clock && now - this.clock < 0.25;
  }

  /** Starts at `now` from a body drawn another way, at `from` and moving at `speed` a second (every channel, as `channelsOf`), to the shape held. */
  take(now: number, held: HeldInput, stance: StanceName, from: readonly number[], speed: readonly number[]): BodyPose {
    this.start(now, held, stance);
    this.clocks.forEach((clock, i) => clock.take(from[i], speed[i], this.goals[i], TAKEN, now));
    return this.write(held);
  }

  /** Standing up, off the deck since `since`: from a body drawn another way, the hands still at the deck, through `MOVEMENTS.stand` to the shape held. */
  stand(now: number, since: number, held: HeldInput, stance: StanceName, from: readonly number[]): BodyPose {
    this.stance = stance;
    this.start(now, held, stance);
    this.movement = 'stand';
    this.since = since;
    this.waits = held.stick !== 0 ? 'turn' : depthOf(held) > 0 ? 'down' : undefined;
    // Up to how it rides along on the face, not to a stance first.
    if (!this.waits && held.slope !== undefined) tipped((this.slope = held.slope), held, this.goals);
    this.clocks.forEach((clock, i) => {
      clock.seed(from[i], now);
      this.from[i] = from[i];
      this.wanted[i] = this.goals[i];
      this.goals[i] = Number.NaN;
    });
    for (const part of PARTS) this.plan(part, true);
    this.wanted.forEach((value, i) => { this.goals[i] = value; });
    return this.write(held);
  }

  /** The upper body at `now` for what is held. */
  update(now: number, input: HeldInput, stance: StanceName): BodyPose {
    this.stance = stance;
    const starts = !this.running(now);
    if (starts) this.top.reset();
    const held = this.atTop(now, input);
    if (starts) {
      this.start(now, held, stance);
      this.clocks.forEach((clock, i) => clock.seed(this.goals[i], now));
    } else if (now > this.clock) {
      for (const clock of this.clocks) clock.at(now);
      this.hear(now, held, stance);
      this.rideAlong(now, held, stance);
      this.goOn(now, held, stance);
      this.round = Math.max(0, this.round - (now - this.clock) / (this.over ? COMES_ROUND.next : COMES_ROUND.lasts));
      this.clock = now;
    }
    return this.write(held);
  }

  /** What is held, with the stick the body follows at the top (`TopStick`). */
  private atTop(now: number, held: HeldInput): HeldInput {
    if (!held.board) return held;
    const toes = this.stance === 'regular' ? -1 : 1;
    const asked = toes * held.stick;
    const way = this.top.update(now, this.stance === 'regular' ? held.board : mirrored(held.board), asked);
    return way === asked ? held : { ...held, stick: toes * way };
  }

  private start(now: number, held: HeldInput, stance: StanceName): void {
    this.clock = now;
    Object.assign(this.last, held);
    this.stick.start(Math.abs(held.stick));
    this.depth.start(depthOf(held));
    this.changed = Number.NEGATIVE_INFINITY;
    this.movement = 'none';
    this.since = now;
    this.turned = this.full = 0;
    this.waits = undefined;
    this.heelsAt = this.toesAt = Number.NaN;
    this.wide = this.wasWide = false;
    this.steep = held.steep ?? 0;
    this.round = 0;
    this.over = true;
    this.low.reset(now);
    this.kneeTurn.reset(now);
    this.wasLow = false;
    this.lip.reset(now);
    this.drop.reset(now);
    this.stretch.reset(now);
    shape(held, stance, this.goals);
  }

  /** What changed in what is held: a new movement, or the one under way changed. */
  private hear(now: number, held: HeldInput, stance: StanceName): void {
    const { last } = this;
    const stick = Math.abs(held.stick - last.stick) > CHANGE || (held.stick === 0) !== (last.stick === 0);
    const depth = Math.abs(held.crouch - last.crouch) > CHANGE || Math.abs(deepOf(held) - deepOf(last)) > CHANGE;
    if (this.waits && this.movement === 'stand' && now - this.since >= UP_AT && !stick && !depth) {
      const { waits } = this;
      this.waits = undefined;
      this.begin(now, held, stance, waits);
      return;
    }
    if (!stick && !depth) return;
    if (now - this.changed > QUIET) this.full = turnSize(last);
    this.changed = now;
    let begins: MovementName | undefined;
    if (depth) {
      const heard = this.depth.hear(depthOf(held), now);
      // Within the start or the end of a turn, the buttons are part of it: the player's hands aren't together to the frame.
      if (heard && now - this.stick.began > TOGETHER) begins = heard === 'in' ? 'down' : this.movement === 'down' && depthOf(held) > 0 && now - this.since < PUMPS ? 'rise' : 'up';
    }
    if (stick) {
      const heard = this.stick.hear(Math.abs(held.stick), now, held.stick * last.stick < 0);
      if (heard) begins = heard === 'in' ? 'turn' : 'out';
      if (heard === 'out') {
        this.turned = Math.max(this.full, turnSize(last));
        this.snapped = (last.snap ?? 0) > 0 && toesWay(last.stick, stance) < 0;
        this.wasLow = toesWay(last.stick, stance) > 0 && held.board !== undefined && LowTurn.faces((stance === 'regular' ? 1 : -1) * held.board.heading) > 0.5;
      }
    }
    Object.assign(last, held);
    // Before both feet are down a button only changes what the body stands up to; its own movement starts as they are.
    if (this.movement === 'stand' && now - this.since < UP_AT) {
      this.waits = begins ?? this.waits;
      begins = undefined;
    }
    this.begin(now, held, stance, begins);
  }

  /** Nothing new pressed for a while: the body settles, and again when the board has tipped (`RIDING`). */
  private rideAlong(now: number, held: HeldInput, stance: StanceName): void {
    const { slope } = held;
    if (slope === undefined || held.stick !== 0 || (held.steep ?? 0) > 0 || this.round > 0) return;
    const { movement } = this;
    if (now - this.since < (movement === 'riding' ? RESTS.riding : movement === 'stand' ? RESTS.stand : RESTS.other)) return;
    if ((movement === 'riding' || movement === 'stand') && Math.abs(slope - this.slope) < TIPS) return;
    this.slope = slope;
    this.begin(now, held, stance, 'riding');
  }

  /** Still turning toward the heels: after `WIDE_AT` s, or `WIDE_BACK`, the body settles into the turn (`WIDE`). Off the top it has its own way round. */
  private goOn(now: number, held: HeldInput, stance: StanceName): void {
    const heels = toesWay(held.stick, stance) < 0 && Math.abs(held.stick) >= WIDE_STICK && !((held.steep ?? 0) > 0 || this.round > 0) && this.movement !== 'stand' && !held.snap;
    if (toesWay(held.stick, stance) > 0 && Math.abs(held.stick) >= WIDE_STICK) {
      if (!(now - this.toesTill <= BACK_WITHIN && Number.isFinite(this.toesAt))) this.toesAt = now;
      this.toesTill = now;
    }
    if (!heels) this.heelsAt = Number.NaN;
    else if (!Number.isFinite(this.heelsAt)) {
      this.heelsAt = now;
      this.wideAfter = this.toesTill - this.toesAt >= BACK_AFTER && now - this.toesTill <= BACK_WITHIN ? WIDE_BACK : WIDE_AT;
      this.toesAt = Number.NaN;
    } else if (!this.wide && now - this.heelsAt >= this.wideAfter) {
      this.wide = true;
      this.begin(now, held, stance, 'wide');
    }
  }

  /** To the shape for what is held: by a new movement, or by the one under way. */
  private begin(now: number, held: HeldInput, stance: StanceName, begins: MovementName | undefined): void {
    if (begins === 'out') this.wasWide = this.wide && now - this.heelsAt > this.wideAfter + WIDE_IN;
    this.wide &&= toesWay(held.stick, stance) < 0 && Math.abs(held.stick) >= WIDE_STICK;
    shape(held, stance, this.wanted, this.wide);
    if (begins === 'riding') tipped(this.slope, held, this.wanted);
    if (begins) {
      this.movement = begins;
      this.since = now;
      this.waits = undefined;
      this.steep = held.steep ?? 0;
      if (begins === 'turn') this.over = true;
      this.clocks.forEach((clock, i) => { this.from[i] = clock.value; });
    }
    for (const part of PARTS) this.plan(part, begins !== undefined);
    this.wanted.forEach((value, i) => { this.goals[i] = value; });
  }

  /** The part's steps to the shape wanted, in the movement under way. */
  private plan(part: BodyPart, begins: boolean): void {
    if (this.movement === 'none') this.movement = this.stick.kind === 'in' ? 'turn' : this.depth.kind === 'in' ? 'down' : 'up';
    const { wanted, goals, from, movement: name } = this;
    const own = OWN[part];
    // Going nowhere new, a part keeps what it is doing.
    if (own.every((i) => Math.abs(wanted[i] - goals[i]) < 1e-6)) return;
    const heels = name === 'turn' && toesWay(this.last.stick, this.stance) < 0;
    const snaps = heels && (this.last.snap ?? 0) > 0;
    // A hand goes with its arm, and later.
    const hand = part === 'frontHand' || part === 'rearHand';
    const limb = part === 'frontHand' ? 'front' : part === 'rearHand' ? 'rear' : part;
    const steps: readonly Step[] = limb === 'rear' && name === 'turn' && !heels && this.steep <= 0.3 && wanted[REAR] < BEHIND ? BEHIND_LATER : (MOVEMENTS[snaps ? 'snap' : name === 'out' && this.snapped ? 'outSnap' : heels ? 'heels' : name === 'turn' && this.steep > 0.3 ? 'top' : name === 'out' && this.wasWide ? 'outWide' : name === 'out' && this.wasLow ? 'outLow' : name] as Movement)[limb];
    const size = name === 'stand' || name === 'rise' ? 1 : name === 'out' ? this.turned : name === 'turn' || name === 'wide' ? turnSize(this.last) : Math.min(1, depthOf(this.last));
    // The board is still standing up as the stick goes out.
    const stands = Math.min(1, this.steep / 0.7);
    const at = own.map((i) => from[i]);
    const plan: ClockStep[][] = own.map(() => []);
    for (const step of steps) {
      const passed = step.through && THROUGH[step.through];
      const to = own.map((i, n) => {
        if (step.to && i >= SIDES_AT && i !== ALONE) return wanted[i];
        if (step.to === 'stood') return STOOD_FLAT[i];
        if (step.to === 'snap') return SNAP_FLAT[i];
        if (step.to === 'tall') return (wanted[i] + FLAT.normal[i]) / 2;
        if (step.to === 'ahead') return AHEAD;
        if (step.to === 'wind') return WIND;
        if (step.to === 'top') return wanted[i] + (TOP_FLAT[i] - wanted[i]) * stands;
        if (step.part !== undefined) return from[i] + (wanted[i] - from[i]) * step.part;
        const on = passed && (hand ? handOf(passed) : arm(passed))[n];
        if (passed) return on === undefined ? wanted[i] : wanted[i] + (on - wanted[i]) * (i >= SIDES_AT ? 1 : step.through === 'thrown' || step.through === 'over' ? stands : size);
        return i === TRUNK_TOES && step.ahead ? wanted[i] + step.ahead * size * toesWay(this.last.stick, this.stance) : wanted[i];
      });
      // Standing up is always the same way: its times are the clip's own.
      const way = name === 'stand' ? WAY[part] : Math.hypot(...own.map((i, n) => (to[n] - at[n]) * DEGREES[i]));
      const { at: starts, lasts } = timed(step, way, WAY[part], limb === 'front' || limb === 'rear' ? ARM_LEAST : 0);
      own.forEach((_, n) => {
        plan[n].push({ at: this.since + starts + (hand ? HAND_LATE : 0), goal: to[n], lasts });
        at[n] = to[n];
      });
    }
    own.forEach((i, n) => (begins ? this.clocks[i].move(plan[n]) : this.clocks[i].change(plan[n])));
  }

  private write(held: HeldInput): BodyPose {
    const { pose } = this;
    const v = (i: number) => this.clocks[i].value;
    pose.trunk.nose = v(0);
    pose.trunk.toes = v(1);
    pose.trunk.lean = v(LEAN);
    pose.front.deep = v(LEAN + 1);
    pose.rear.deep = v(LEAN + 2);
    pose.trunk.side = v(SIDES_AT);
    pose.front.side = v(SIDES_AT + 1);
    pose.rear.side = v(SIDES_AT + 2);
    pose.head = v(2);
    pose.chest = v(3);
    pose.hips = v(4);
    pose.sink = v(SINK);
    pose.fold = v(FOLD);
    for (const [a, i] of [[pose.front, 5], [pose.rear, REAR]] as const) {
      a.nose = v(i);
      a.toes = v(i + 1);
      a.reach = v(i + 2);
    }
    for (const [h, i] of [[pose.front.hand, HANDS], [pose.rear.hand, HANDS + 5]] as const) {
      h.drop = v(i);
      h.side = v(i + 1);
      h.turn = v(i + 2);
      h.curl = v(i + 3);
      h.open = v(i + 4);
    }
    for (const [e, i] of [[pose.front.elbow, ELBOWS], [pose.rear.elbow, ELBOWS + 3]] as const) {
      e.nose = v(i);
      e.up = v(i + 1);
      e.toes = v(i + 2);
    }
    const steep = held.steep ?? 0;
    if (steep >= this.round) {
      this.round = steep;
      this.over = false;
    }
    pose.trunk.alone = v(ALONE);
    // Whole for the first quarter of its time.
    const round = Math.min(1, this.round / 0.75);
    this.offTop = Math.max(steep, round * Math.abs(pose.trunk.side));
    if (round > 0) overTop(pose, steep, round * round * (3 - 2 * round));
    const { board } = held;
    pose.look = undefined;
    pose.trunk.straight = 0;
    this.atLip = 0;
    this.upWave = 0;
    if (board) {
      const way = toesWay(held.stick, this.stance);
      const since = way > 0 ? 0 : Number.isFinite(this.toesTill) ? this.clock - this.toesTill : Number.POSITIVE_INFINITY;
      const seen = this.stance === 'regular' ? board : mirrored(board);
      this.low.update(this.clock, seen, way * Math.min(1, Math.abs(held.stick) / WIDE_STICK), this.lip.top);
      this.lip.update(this.clock, seen, way * Math.min(1, Math.abs(held.stick) / WIDE_STICK), since, steep, held.snap ?? 0, Math.min(1, deepOf(held)));
      this.drop.update(this.clock, seen, way * Math.min(1, Math.abs(held.stick) / WIDE_STICK), steep);
      this.kneeTurn.update(this.clock, board.lean);
      const flat = Math.max(0, pose.trunk.side ?? 0) * Math.max(0, Math.min(1, (seen.lean + CLEAR.over) / CLEAR.over));
      pose.rear.nose += CLEAR.nose * flat;
      pose.rear.toes += CLEAR.toes * flat;
      this.low.apply(pose);
      const stretched = RIG_SWITCHES.turnStretch === 'long';
      if (stretched) this.stretch.update(this.clock, seen, way * Math.min(1, Math.abs(held.stick)), Math.max(0, 1 - Math.max(this.drop.share, this.offTop)) * (1 - (held.snap ?? 0)), Math.max(this.lip.takes, Math.min(1, 2 * this.lip.up)));
      this.atLip = Math.max(this.lip.apply(pose, stretched ? 1 - this.stretch.quiets : 1), this.drop.apply(pose));
      if (stretched) this.stretch.apply(pose);
      this.upWave = this.lip.steep;
    }
    return pose;
  }
}
