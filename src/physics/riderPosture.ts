import { REFERENCE_RIDER } from './boardReference';
import type { BoardShape } from './boardShape';
import type { BodyPart } from './DetachedSurfer';
import { WOBBLE } from './wobbleKnobs';

interface Vec { x: number; y: number; z: number }

/** The detached surfer's parts, in its node order, so a fall starts from the same body. */
export const RIDER_PARTS: readonly BodyPart[] = ['pelvis', 'torso', 'head', 'leftArm', 'rightArm', 'leftLeg', 'rightLeg'];
/** The detached surfer's split of a 73 kg body, kg. */
const PART_MASSES = [20, 23, 5, 5, 5, 7.5, 7.5];
/** The detached surfer's default body density, kg/m³. */
export const RIDER_BODY_DENSITY = 950;

export type StanceName = 'regular' | 'goofy';
export type PosePhase = 'prone' | 'push' | 'landing' | 'standing';

/** Where on the deck the body can press: a rectangle in the board frame (x across, z toward the nose). */
export interface SupportRegion {
  xMin: number;
  xMax: number;
  zMin: number;
  zMax: number;
}

/**
 * A body posture on the board: part centres in the board frame when level (x,
 * y, z per part), and its support. An upright posture (standing, landing) is
 * carried at `base`, the stance point on the deck, and keeps its body vertical
 * while the board pitches and rolls under the feet, turning only with the
 * board's heading. Prone and push lie rigid on the deck.
 */
export interface Posture {
  parts: Float64Array;
  support: SupportRegion;
  upright: boolean;
  base: Vec;
}

export function riderPartMasses(total: number = REFERENCE_RIDER.mass): number[] {
  const sum = PART_MASSES.reduce((a, b) => a + b, 0);
  return PART_MASSES.map((mass) => (mass * total) / sum);
}

export function riderPartVolumes(total: number = REFERENCE_RIDER.mass, density = RIDER_BODY_DENSITY): number[] {
  return riderPartMasses(total).map((mass) => mass / density);
}

/** Deck height at the stringer, m, a distance z along the board from mid-length. */
export function deckHeight(shape: BoardShape, z: number): number {
  const s = Math.min(1, Math.max(0, z / shape.length + 0.5));
  return shape.curves.rocker(s) + shape.curves.thickness(s);
}

/**
 * Where the feet stand (a modelling choice): the rear foot 0.30 m from the tail,
 * over the fins, and the front foot 0.63 m ahead of it, the measured pop-up foot
 * spacing (Borgonovo-Santos et al. 2021).
 *
 * Step 3.9b (`?stanceFwd=5|10|15`, `AttachedRiderOptions.stanceFwd`; `docs/research/stability/stance-forward/`):
 * `forward` (m, default 0) moves both feet that far toward the nose, the spacing kept. 0 is today's stance exactly.
 */
export function stanceFeet(shape: BoardShape, forward = 0): { rear: number; front: number } {
  const rear = -shape.length / 2 + 0.3 + forward;
  return { rear, front: rear + 0.63 };
}

export function postureCenter(parts: ArrayLike<number>, masses: readonly number[], out: Vec = { x: 0, y: 0, z: 0 }): Vec {
  let total = 0;
  out.x = 0;
  out.y = 0;
  out.z = 0;
  masses.forEach((mass, i) => {
    out.x += mass * parts[i * 3];
    out.y += mass * parts[i * 3 + 1];
    out.z += mass * parts[i * 3 + 2];
    total += mass;
  });
  out.x /= total;
  out.y /= total;
  out.z /= total;
  return out;
}

type PartPlace = [x: number, heightAboveDeck: number, z: number];

/**
 * The regular-stance postures, as each part's position across the board, its
 * height above the deck there and its position along the board. The heights
 * are illustrative, not measured: a standing crouch with the centre of mass
 * about 0.85 m over the deck, a landing crouch at 0.57 m, the push-up with the
 * hands on the rails at 0.38 m (the arms do most of the lifting), and prone at
 * 0.12 m with the chest arched up and the legs over the tail.
 * A person facing the nose has their right at −x, so prone the left hand is at
 * +x; standing regular (left foot forward) faces the −x rail.
 */
function regularPlaces(shape: BoardShape, phase: PosePhase, forward = 0): { places: PartPlace[]; support: SupportRegion } {
  const { rear, front } = stanceFeet(shape, forward);
  const middle = (rear + front) / 2;
  const feet: SupportRegion = { xMin: -0.13, xMax: 0.13, zMin: rear - 0.06, zMax: front + 0.06 };
  switch (phase) {
    case 'standing':
      return {
        places: [[0, 0.78, middle], [0, 1.05, middle], [0, 1.38, middle], [0, 1.0, middle + 0.45], [0, 1.0, middle - 0.45], [0, 0.35, front - 0.08], [0, 0.35, rear + 0.08]],
        support: feet,
      };
    case 'landing': {
      // Landing loads the front foot (72/28 in the laboratory study), so the trunk sits forward.
      const trunk = middle + 0.08;
      return {
        places: [[0, 0.48, trunk], [0, 0.72, trunk], [0, 1.02, trunk], [0, 0.68, trunk + 0.35], [0, 0.68, trunk - 0.35], [0, 0.22, front - 0.06], [0, 0.22, rear + 0.06]],
        support: feet,
      };
    }
    case 'push':
      return {
        places: [[0, 0.35, -0.25], [0, 0.55, 0.15], [0, 0.75, 0.45], [0.22, 0.2, 0.15], [-0.22, 0.2, 0.15], [0.08, 0.15, -0.55], [-0.08, 0.15, -0.55]],
        support: { xMin: -0.23, xMax: 0.23, zMin: -0.65, zMax: 0.3 },
      };
    case 'prone': {
      // Paddling position: chest arched up, lying far enough back that the nose just clears the water.
      const prone: { places: PartPlace[]; support: SupportRegion } = {
        places: [[0, 0.1, -0.52], [0, 0.18, -0.08], [0, 0.32, 0.25], [0.28, 0.05, -0.1], [-0.28, 0.05, -0.1], [0.08, 0.05, -1.05], [-0.08, 0.05, -1.05]],
        support: { xMin: -0.18, xMax: 0.18, zMin: -0.65, zMax: 0.55 },
      };
      // Step 3.9m's probe-only knob (`WOBBLE.proneShift`, m, 0 off, read by no address): the lying body and its support
      // moved along the board, each part's height over the deck kept.
      if (WOBBLE.proneShift !== 0) {
        const x = WOBBLE.proneShift;
        return {
          places: prone.places.map(([across, height, z]) => [across, height, z + x] as PartPlace),
          support: { ...prone.support, zMin: prone.support.zMin + x, zMax: prone.support.zMax + x },
        };
      }
      return prone;
    }
  }
}

export type DuckPose = 'duckPress' | 'duckKnee';

/**
 * The duck-dive (the wipeout spec, Part A; coaching sources in the gameplay
 * survey §5), as `regularPlaces` gives its postures:
 * - press: hands on the rails about a third of the board back from the nose,
 *   arms straight, the chest up and forward over them (the shoulders an arm's
 *   length, about 0.55 m, over the deck) and the legs trailing: the body's
 *   weight comes out of the water and forward onto the nose, about 0.3 m ahead
 *   of where it lies paddling;
 * - knee: the back knee on the tail pad (on the stringer) and the other leg
 *   kicked up over it, the body forward and low over the board, arms still
 *   long: the tail goes under too. Pulled right down to the deck the body
 *   floats back into the water and lets the board up.
 * Heights are illustrative, like the other postures. While ducking the body is
 * supported from the knee on the tail to the hands.
 *
 * Tried on 2026-09-27 (duck-dive report, Canyon practice swell) and not kept:
 * a low "hug" knee posture (chest and head about 0.25 m over the deck, elbows
 * bent) kept the board through more timed dives (17 % against 0 %) but sank the
 * board less (0.27 m on flat water) and lost both of the test bore's timing
 * checks; the hug as a third stage after the knee changed nothing measurable,
 * as the rider had already left the deck when the knee began. Posture was not
 * what lost the board: each stage started at full acceleration (fixed since;
 * `MinimumJerkTrack`).
 */
function duckPlaces(pose: DuckPose): PartPlace[] {
  switch (pose) {
    case 'duckPress':
      return [[0, 0.35, -0.2], [0, 0.55, 0.2], [0, 0.5, 0.45], [0.2, 0.3, 0.35], [-0.2, 0.3, 0.35], [0.1, 0.1, -0.75], [-0.1, 0.1, -0.75]];
    case 'duckKnee':
      // Regular: the back (right) knee on the tail pad, on the stringer, and the front (left) leg kicked up over it.
      return [[0, 0.3, -0.25], [0, 0.45, 0.15], [0, 0.4, 0.4], [0.2, 0.25, 0.3], [-0.2, 0.25, 0.3], [0.03, 0.5, -0.8], [-0.03, 0.1, -0.55]];
  }
}

/** A duck-dive posture for a stance (goofy mirrors regular), lying rigid on the deck like prone. */
export function duckPose(shape: BoardShape, pose: DuckPose, stance: StanceName): Posture {
  const places = duckPlaces(pose);
  const parts = new Float64Array(RIDER_PARTS.length * 3);
  for (let i = 0; i < RIDER_PARTS.length; i += 1) {
    const [x, height, z] = places[stance === 'regular' ? i : MIRROR[i]];
    parts[i * 3] = stance === 'regular' ? x : -x;
    parts[i * 3 + 1] = deckHeight(shape, z) + height;
    parts[i * 3 + 2] = z;
  }
  const { base } = riderPose(shape, 'prone', stance);
  return { parts, support: { xMin: -0.23, xMax: 0.23, zMin: -shape.length / 2 + 0.15, zMax: 0.3 }, upright: false, base };
}

/** Left and right swap under the goofy mirror. */
const MIRROR = [0, 1, 2, 4, 3, 6, 5];

/**
 * A phase's posture for a stance. Goofy (right foot forward) mirrors regular
 * across the stringer, swapping left and right parts, so steering input can keep
 * one meaning for both.
 *
 * Step 3.9b: `forward` (m, default 0; `stanceFeet`) moves the feet of the upright
 * postures and their parts with them, and the stance point (`base`) in every phase,
 * so the base is one place whatever the phase. The lying and push postures' parts
 * do not move: the base is read only upright and at the remap between them.
 */
export function riderPose(shape: BoardShape, phase: PosePhase, stance: StanceName, forward = 0): Posture {
  const { places, support } = regularPlaces(shape, phase, forward);
  const upright = phase === 'standing' || phase === 'landing';
  const { rear, front } = stanceFeet(shape, forward);
  const middle = (rear + front) / 2;
  const base = { x: 0, y: deckHeight(shape, middle), z: middle };
  const parts = new Float64Array(RIDER_PARTS.length * 3);
  for (let i = 0; i < RIDER_PARTS.length; i += 1) {
    const [x, height, z] = places[stance === 'regular' ? i : MIRROR[i]];
    parts[i * 3] = stance === 'regular' ? x : -x;
    parts[i * 3 + 1] = deckHeight(shape, z) + height;
    parts[i * 3 + 2] = z;
  }
  return { parts, support: stance === 'regular' ? support : { ...support, xMin: -support.xMax, xMax: -support.xMin }, upright, base };
}
