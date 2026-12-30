import { Quaternion, Vector3 } from 'three';
import { THRUSTER } from '../../physics/finForces';
import { finOutline } from '../board/finGeometry';
import { BEACH_BOARD_SHAPE as BOARD } from '../board/beachBoardShape';

/** The sand's height at a place, in the sitting place's frame, m. */
export type SandAt = (x: number, z: number) => number;

const { width, rocker, thickness } = BOARD.curves;
const { length, centerOfMass } = BOARD;

/** A point of the board in its own frame (its origin the middle of its weight): `s` along it from the tail (0 to 1), `u` across (−1 the right rail, 1 the left), `up` from the bottom (0) to the deck (1). */
export function boardPoint(s: number, u: number, up: number, out: Vector3): Vector3 {
  const deck = up > 0 ? up * thickness(s) * (1 - BOARD.taper * u * u) : 0;
  return out.set((u * width(s)) / 2 - centerOfMass.x, rocker(s) + deck - centerOfMass.y, (s - 0.5) * length - centerOfMass.z);
}

/** The bottom, from tail to nose, its two edges and its middle. */
export const HULL: readonly Vector3[] = Array.from({ length: 25 }, (_, i) => [-1, 0, 1].map((u) => boardPoint(i / 24, u, 0, new Vector3()))).flat();
/** Each fin's two lowest corners and where it leaves the board. */
export const FINS = THRUSTER.map((fin) => {
  const z = fin.fromTail - length / 2;
  const s = fin.fromTail / length;
  const x = fin.side * (width(s) / 2 - fin.fromRail);
  const at = (along: number, down: number) => new Vector3(x + fin.side * along * Math.sin(-fin.toe), rocker(s) - down, z + along * Math.cos(fin.toe)).sub(new Vector3(centerOfMass.x, centerOfMass.y, centerOfMass.z));
  const { points } = finOutline(fin);
  return { name: fin.name, depth: fin.depth, tips: [at(...points[1]), at(...points[2])], base: at(0, 0) };
});
/** Under the middle fin: the point the board is let down on. */
export const TAIL = boardPoint(0.05, 0, 0, new Vector3());

/** How deep the board goes, m, in dry sand and in firm: its bottom, and its fins once a hand has pushed them in. */
export const LAID = {
  /**
   * Its bottom by its own weight: 29 N over about 0.1 m² are 0.3 kPa; dry sand gives way by 1 MPa for each metre a blunt thing is pushed in, about (Stone and
   * others 2004, Phys. Rev. E 70: 041301, and cone tests on beach sand), so it hardly sinks; the rest is ripples pressed flat.
   */
  hull: { dry: 0.006, firm: 0.002 },
  /** Its fins: they'd stand on their tips; a hand on the tail takes about 60 N to push three of 6 mm by 3 to 9 cm in this far (the same 1 MPa a metre). In firm sand less. */
  fins: { dry: 0.088, firm: 0.055 },
};

const turned = new Vector3();

/** How high the board's origin stands at (`x`, `z`), turned by `turn`, when its bottom is let into the sand by `hull` and its fins by `fins` at most, m. */
export function boardHeight(sand: SandAt, x: number, z: number, turn: Quaternion, hull: number, fins: number): number {
  let y = -Infinity;
  for (const p of HULL) {
    turned.copy(p).applyQuaternion(turn);
    y = Math.max(y, sand(x + turned.x, z + turned.z) - hull - turned.y);
  }
  for (const { tips } of FINS) for (const p of tips) {
    turned.copy(p).applyQuaternion(turn);
    y = Math.max(y, sand(x + turned.x, z + turned.z) - fins - turned.y);
  }
  return y;
}
