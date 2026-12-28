/** What each recorded surfer's player holds (`record.ts`): L2 is `crouch`, R2 `compress`, + steer turns toward the board's left. */
import type { RideInput } from '../../../../src/physics/RideSession';

export interface Script {
  name: string;
  /** `since` the stand (lying ones: since they were put there), s; `heading` of the nose, degrees, 0 to the beach, + toward the board's left. */
  input(since: number, heading: number): Partial<RideInput>;
  /** Where they are put, m from the usual place, and the nose's heading, rad. */
  at?: { x: number; z: number; heading: number };
}
const between = (t: number, a: number, b: number) => t >= a && t < b;
const WAYS = [['left', 1], ['right', -1]] as const;

export const SCRIPTS: readonly Script[] = [
  { name: 'rest', input: () => ({}) },
  { name: 'crouch', input: (t) => (between(t, 1.5, 6) ? { crouch: 1 } : {}) },
  { name: 'compress', input: (t) => (t >= 0.2 ? { compress: 1 } : {}) },
  { name: 'pump', input: (t) => (t < 1 ? {} : { crouch: 1, ...(t >= 1.5 && (t - 1.5) % 0.8 < 0.4 ? { compress: 1 } : {}) }) },
  { name: 'front-pump', input: (t) => ({ frontPump: [1.5, 2.3, 3.1, 3.9].some((at) => between(t, at, at + 1 / 60)) }) },
  { name: 'near-fall', input: (t) => (between(t, 1.2, 2.2) ? { steer: 1 } : between(t, 2.2, 3.2) ? { steer: -1 } : {}) },
  // The weight kept forward: the nose goes under.
  { name: 'nose', input: () => ({ trim: 1 }) },
  ...[-20, -10, 10, 20].flatMap((x) => [0, 6].map((z): Script => ({ name: `nose-${x}-${z}`, at: { x, z, heading: 0 }, input: () => ({ trim: 1, crouch: 1 }) }))),
  ...WAYS.flatMap(([way, steer]): Script[] => [
    { name: `low-turn-${way}`, input: (t) => ({ ...(t >= 0.2 ? { compress: 1 } : {}), ...(between(t, 1, 2.4) ? { steer } : {}) }) },
    // Down, round and up the face, then over at the top: round to so many degrees, straight on, and back the other way.
    ...[35, 47].map((to): Script => ({
      name: `top-turn-${to}-${way}`,
      input: (t, heading) => ({ ...(t >= 0.2 ? { compress: 1 } : {}), ...(between(t, 1, 2.1) ? { steer: steer * heading < to ? steer : 0 } : between(t, 2.1, 3.6) ? { steer: -steer } : {}) }),
    })),
    { name: `cutback-${way}`, input: (t) => ({ ...(between(t, 0.2, 4) ? { compress: 1 } : {}), ...(between(t, 0.9, 1.8) ? { steer: -steer } : between(t, 1.9, 4) ? { steer } : {}) }) },
    { name: `snap-${way}`, input: (t) => ({ ...(between(t, 0.2, 1.5) ? { compress: 1, steer: t > 0.9 ? -steer : 0 } : {}), ...(between(t, 1.5, 2.6) ? { snap: 1, steer } : {}) }) },
    { name: `crouch-turn-${way}`, input: (t) => ({ ...(t >= 0.8 ? { crouch: 1 } : {}), ...(between(t, 1.5, 2.8) ? { steer } : {}) }) },
  ]),
];

/** Surfers who only lie on the board, shoreward of the break, in the way of the white water. */
export const LYING: readonly Script[] = [
  { name: 'lie-rest', at: { x: 0, z: 20, heading: 0 }, input: () => ({}) },
  { name: 'lie-paddle-out', at: { x: 0, z: 25, heading: Math.PI }, input: (t) => ({ paddle: true, sprint: between(t, 6, 10) }) },
  { name: 'lie-steer', at: { x: 0, z: 15, heading: 0 }, input: (t) => ({ paddle: true, steer: between(t, 2, 5) ? 1 : between(t, 5, 8) ? -1 : 0 }) },
  // Side-on to the white water: rolled off while lying.
  { name: 'lie-across', at: { x: 0, z: 20, heading: Math.PI / 2 }, input: () => ({}) },
  { name: 'lie-duck', at: { x: 0, z: 25, heading: Math.PI }, input: (t) => (between(t, 4, 6.5) ? { duckDive: 1 } : { paddle: true }) },
];
