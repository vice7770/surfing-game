/**
 * Dev only: where a real surfer presses, worked out from the places of the body alone (a clip has no force plate). What is taken for granted:
 * - the body is held up by its feet only and is not falling over them: the force goes from between the feet through the body's middle;
 * - across the board the middle of it lies on the line between the two feet's middles. Toes or heels can't be told;
 * - along the board the push stands `TILT` of the way from plumb (0) to square to the deck (1). On our own surfer 1 fits best (`prove.ts`);
 * - the body moves as one piece (no acceleration of the parts against each other).
 * `turn`: the turn's pull, g, where a read of speed and turning rate gives it; else the lean alone says how hard the surfer is pressed.
 */
import { BODY_MASS, GRAVITY, bodyCentre, bodyLoads, soleAt, type BodyLoads, type V } from '../../../../src/scene/rig/bodyLoad';

export const TILT = 1;
const dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const sub = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mul = (a: V, k: number): V => [a[0] * k, a[1] * k, a[2] * k];
const cross = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a: V): V => mul(a, 1 / Math.hypot(...a));

export interface Guess { front: number; raw: number; load: number; lean: number; loads: BodyLoads; along: [number, number]; centre: V }
/** `p`: the places (y up, still), `deck` the deck's normal, `nose` the board's nose; the front foot is the left. */
export function guess(p: ArrayLike<number>, deck: V, nose: V, options: { tilt?: number; turn?: number; along?: [number, number] } = {}): Guess {
  const { tilt = TILT, along = [0.5, 0.5] } = options, centre = bodyCentre(p), front = soleAt(p, 0, deck, along[0]).place, rear = soleAt(p, 1, deck, along[1]).place;
  // The level heading and the way across it; the push's part in the plane across comes from the lean, along from the deck.
  const ahead = unit([nose[0], 0, nose[2]]), side = cross([0, 1, 0], ahead), line = sub(front, rear);
  const pitch = Math.asin(Math.max(-1, Math.min(1, nose[1]))), back = -Math.tan(pitch * tilt);
  // The place between the feet where the plane through the middle of the body, along the push, meets their line.
  // The push's direction: up 1, ahead `back`, sideways `s`; from place r + f line it must reach the centre.
  let f = 0.5, s = 0;
  for (let k = 0; k < 12; k += 1) {
    const foot: V = [rear[0] + f * line[0], rear[1] + f * line[1], rear[2] + f * line[2]], to = sub(centre, foot), high = Math.max(0.05, to[1]);
    s = dot(to, side) / high;
    // Along: how far the centre stands ahead of the place, less what the push's own tilt covers.
    f += (dot(to, ahead) - back * high) / Math.max(0.2, dot(line, ahead) - (line[1] * dot(to, ahead)) / high);
  }
  const lean = Math.atan(s), own = Math.sqrt(1 + s * s + back * back), load = options.turn === undefined ? own : Math.sqrt(1 + options.turn * options.turn);
  const way = unit([side[0] * s + ahead[0] * back, 1, side[2] * s + ahead[2] * back]), force = mul(way, load * BODY_MASS * GRAVITY), share = Math.min(1, Math.max(0, f));
  const loads = bodyLoads(p, new Float64Array(p.length), { force, front: share, along }, deck, 0, mul(force, -1 / BODY_MASS));
  return { front: share, raw: f, load, lean: (lean * 180) / Math.PI, loads, along, centre: [centre[0], centre[1], centre[2]] };
}
