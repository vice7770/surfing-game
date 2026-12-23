/**
 * Dev only (step 3): a surfer who knows everything. What the balance sends the feet, the hips and the legs is replaced by a handful of numbers over time, held inside the limits the balance itself has: the ankle's rest goes
 * through the same bound, the same muscles' lag and the same spring; the pressure stays under the feet; the twist has the hips' strength and range and the feet's grip; the legs fold and rise by the player's own button.
 * Nothing pushes surfer or board from outside.
 */
import type { FaceRide } from './faceRide';

/**
 * Values one every `every` s from `from` on, straight lines between them, the last one held until `till` (none: to the end). A part left out stays the balance's own, and so does all of it before `from` and after `till`.
 * - `across`: where the feet are to press across the board, m from their middle, + to the side of the wall;
 * - `rest`: in place of `across`, the lean off the deck the ankles hold on to, rad, + to the side of the wall (the balance's own command);
 * - `swing`: the upper body's torque across, N m, + pushes the body away from the wall;
 * - `legs`: how far Compress is held, 0 to 1 (0: the legs go up);
 * - `along`: how far the pitch ankle's rest is moved on purpose, rad, + toward the nose;
 * - `hip`: what the hips are asked in pitch, N m, + pushes the body back;
 * - `twist`: the hips' torque on the board about its upright, N m, + turns the nose up the wave.
 */
export interface BodyPlan { from: number; every: number; till?: number; across?: number[]; rest?: number[]; swing?: number[]; legs?: number[]; along?: number[]; hip?: number[]; twist?: number[] }
export const PARTS = ['across', 'rest', 'swing', 'legs', 'along', 'hip', 'twist'] as const;
export type Part = (typeof PARTS)[number];

export function valueAt(list: number[] | undefined, plan: BodyPlan, t: number): number | undefined {
  if (!list || list.length === 0 || t < plan.from - 1e-9 || t > (plan.till ?? Infinity) + 1e-9) return undefined;
  const x = Math.max(0, (t - plan.from) / plan.every), i = Math.min(list.length - 1, Math.floor(x)), j = Math.min(list.length - 1, i + 1);
  return list[i] + (list[j] - list[i]) * Math.min(1, x - i);
}

/** The ankle across the board as the game has it: N m/rad and N m s/rad (`AttachedRider`, HUMAN_ANKLE_STIFFNESS and _DAMPING). */
const ANKLE = { stiff: 800, damp: 80, rest: 0.25 };

/** Puts `held.plan` between the balance and the body of `ride`, from now on; change `held.plan` at any time. */
export function driveBody(ride: FaceRide, held: { plan?: BodyPlan }): void {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const rider = ride.session.rider as any, { predictor } = rider, tick = predictor.tick.bind(predictor), swing = rider.humanSwingStep.bind(rider), hands = ride.drive.next.bind(ride.drive), { side } = ride;
  predictor.tick = (sense: number[], ...rest: unknown[]): unknown => {
    const P = held.plan, t = ride.time, across = P && valueAt(P.across, P, t), stand = P && valueAt(P.rest, P, t), twist = P && valueAt(P.twist, P, t);
    // The rest that puts the pressure there now, with the ankle's angle and pace as they are (`sense` has them turned over).
    if (across !== undefined) predictor.held[0] = -Math.max(-ANKLE.rest, Math.min(ANKLE.rest, -sense[5] - (side * across * Math.max(70, rider.feetLoad) + ANKLE.damp * sense[6]) / ANKLE.stiff));
    else predictor.held[0] = stand === undefined ? Number.NaN : -side * Math.max(-ANKLE.rest, Math.min(ANKLE.rest, stand));
    predictor.held[1] = twist === undefined ? Number.NaN : -side * twist;
    return tick(sense, ...rest);
  };
  rider.humanSwingStep = (h: number, demand: number, range: number, inertia: number): void => { const P = held.plan, own = P && valueAt(P.swing, P, ride.time); swing(h, own === undefined ? demand : side * own, range, inertia); };
  ride.drive.next = (t, board, high) => {
    const input = hands(t, board, high), P = held.plan, legs = P && valueAt(P.legs, P, t);
    rider.standingBody.restAsk = (P && valueAt(P.along, P, t)) ?? 0;
    rider.standingBody.hipAsk = (P && valueAt(P.hip, P, t)) ?? 0;
    if (legs !== undefined) { delete input.crouch; if (legs > 0.005) input.compress = Math.min(1, legs); else delete input.compress; }
    return input;
  };
}
