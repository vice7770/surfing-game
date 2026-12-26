/**
 * Dev only (step 3): a surfer who knows everything. What the balance sends the feet, the hips and the legs is replaced by a handful of numbers over time, held inside the limits the balance itself has: the ankle's rest goes
 * through the same bound, the same muscles' lag and the same spring; the pressure stays under the feet; the twist has the hips' strength and range and the feet's grip; the legs fold and rise by the player's own button.
 * Nothing pushes surfer or board from outside.
 */
import type { FaceRide } from './faceRide';

/**
 * Values one every `every` s from `from` on, straight lines between them, the last one held until `till` (none: to the end). A part left out stays the balance's own, and so does all of it before `from` and after `till`.
 * `on`: a second plan for the parts that go on after `till`.
 * - `across`: where the feet are to press across the board, m from their middle, + to the side of the wall;
 * - `rest`: in place of `across`, the lean off the deck the ankles hold on to, rad, + to the side of the wall (the balance's own command);
 * - `swing`: the upper body's torque across, N m, + pushes the body away from the wall;
 * - `legs`: how far Compress is held, 0 to 1 (0: the legs go up); from 1 to 1.5 the crouch held with it takes the legs down to the tuck's 0.45 m, which needs the game's own `deepen: 'on'`;
 * - `along`: how far the pitch ankle's rest is moved on purpose, rad, + toward the nose;
 * - `hip`: what the hips are asked in pitch, N m, + pushes the body back;
 * - `twist`: the hips' torque on the board about its upright, N m, + turns the nose up the wave.
 * A small mistake in these numbers grows, for nothing answers what the body does. The next ones say where the body is to be, and the muscles go there with the strength they have:
 * - `catch`: with `across`, the feet press so many times as far out as the body is about to fall to (the capture point, `HumanBalance.state.across`), on top of `across`: from 1 on that catches every fall the feet can reach;
 * - `lean`: in place of `swing`, the upper body's angle to the side, rad, as the counting program's `sw`;
 * - `shoulders`: how far the shoulders are turned against the board, rad, - wound up toward the way up the wave, + thrown over; `twist`, where it is there too, is what the hips push on top of that
 *   (going where they are to be alone, the shoulders are held back by their own damping from 370 deg/s on, with half of the hips' strength unused).
 */
export interface BodyPlan { from: number; every: number; till?: number; on?: BodyPlan; across?: number[]; rest?: number[]; swing?: number[]; legs?: number[]; along?: number[]; hip?: number[]; twist?: number[]; catch?: number; lean?: number[]; shoulders?: number[];
  /** The shoulders' own brake on the way to where they are to be, N m s/rad (none: `REACH`'s); with less of it the hips push on for longer and the twist's own stop is the brake. */
  damp?: number }
export const PARTS = ['across', 'rest', 'swing', 'legs', 'along', 'hip', 'twist', 'lean', 'shoulders'] as const;
export type Part = (typeof PARTS)[number];

export function valueAt(list: number[] | undefined, plan: BodyPlan, t: number): number | undefined {
  if (!list || list.length === 0 || t < plan.from - 1e-9 || t > (plan.till ?? Infinity) + 1e-9) return undefined;
  // One number a tick: the tick's own, with nothing of its neighbour's from the last digits of the time. A ride that nothing holds makes a hundredth out of the ninth digit within three seconds.
  if (plan.every < 0.017) return list[Math.min(list.length - 1, Math.max(0, Math.round((t - plan.from) / plan.every)))];
  const x = Math.max(0, (t - plan.from) / plan.every), i = Math.min(list.length - 1, Math.floor(x)), j = Math.min(list.length - 1, i + 1);
  return list[i] + (list[j] - list[i]) * Math.min(1, x - i);
}

/** How far the crouch is held for `share` of Compress's depth with `deepen: 'on'` (`AttachedRider`, manualCrouchShare turned round). */
function crouchFor(share: number): number {
  let a = 0.6, b = 1;
  for (let n = 0; n < 24; n += 1) { const c = (a + b) / 2, t = (c - 0.6) / 0.4; if (0.65 * c + 0.85 * t * t * (3 - 2 * t) < share) a = c; else b = c; }
  return b;
}

/** The ankle across the board as the game has it: N m/rad and N m s/rad (`AttachedRider`, HUMAN_ANKLE_STIFFNESS and _DAMPING). */
const ANKLE = { stiff: 800, damp: 80, rest: 0.25 };
/** How the side swing and the shoulders are taken where they are to be: N m/rad and N m s/rad, slow enough for the muscles' lag of 0.05 s, and the most the hips push, N m. */
export const REACH = { lean: { stiff: 600, damp: 90, most: 200 }, shoulders: { stiff: 150, damp: 20, most: 100 }, sole: 0.13 };

/** Puts `held.plan` between the balance and the body of `ride`, from now on; change `held.plan` at any time. `held.own` is what the balance itself asked for on the last tick a part was its own, in the plan's units;
 * `held.clock` says which moment of the plan it is (the ride's own time, where there is none); `held.more` is added to every number of the plan, and what `held.put` says takes a number's place; `held.used`: what the body was sent on the last tick. */
export function driveBody(ride: FaceRide, held: { plan?: BodyPlan; own?: Partial<Record<Part, number>>; clock?: (t: number) => number; more?: (k: Part) => number; put?: (k: Part) => number | undefined; used?: Partial<Record<Part, number>> }): void {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const rider = ride.session.rider as any, { predictor } = rider, tick = predictor.tick.bind(predictor), swing = rider.humanSwingStep.bind(rider), hands = ride.drive.next.bind(ride.drive), { side } = ride;
  const mine = (held.own ??= {});
  const ask = (k: Part, now: number): number | undefined => { const P = held.plan, t = held.clock ? held.clock(now) : now; const v = P && (valueAt(P[k], P, t) ?? (P.on && valueAt(P.on[k], P.on, t))); const to = v === undefined ? v : held.put?.(k) ?? (held.more ? v + held.more(k) : v); if (held.used) held.used[k] = to; return to; };
  predictor.tick = (sense: number[], ...rest: unknown[]): unknown => {
    const t = ride.time, stand = ask('rest', t), to = ask('shoulders', t), human = rider.human, { shoulders } = REACH;
    let across = ask('across', t), twist = ask('twist', t);
    if (across !== undefined && held.plan?.catch && !human.frozen) across = Math.max(-REACH.sole, Math.min(REACH.sole, across + held.plan.catch * side * human.state.across));
    if (to !== undefined) twist = Math.max(-shoulders.most, Math.min(shoulders.most, (twist ?? 0) + shoulders.stiff * (to + side * rider.twistBody.angle) + (held.plan?.damp ?? shoulders.damp) * side * rider.twistBody.rate));
    // The rest that puts the pressure there now, with the ankle's angle and pace as they are (`sense` has them turned over).
    if (across !== undefined) predictor.held[0] = -Math.max(-ANKLE.rest, Math.min(ANKLE.rest, -sense[5] - (side * across * Math.max(70, rider.feetLoad) + ANKLE.damp * sense[6]) / ANKLE.stiff));
    else predictor.held[0] = stand === undefined ? Number.NaN : -side * Math.max(-ANKLE.rest, Math.min(ANKLE.rest, stand));
    predictor.held[1] = twist === undefined ? Number.NaN : -side * twist;
    const sent = tick(sense, ...rest);
    if (across === undefined && stand === undefined) mine.rest = -side * predictor.raw[0];
    if (twist === undefined) mine.twist = -side * predictor.raw[1];
    return sent;
  };
  rider.humanSwingStep = (h: number, demand: number, range: number, inertia: number): void => {
    const own = ask('swing', ride.time), to = ask('lean', ride.time), { lean } = REACH;
    if (to !== undefined) { swing(h, Math.max(-lean.most, Math.min(lean.most, lean.damp * rider.swing.rate - lean.stiff * (side * to - rider.swing.angle))), range, inertia); return; }
    if (own === undefined) mine.swing = side * demand; swing(h, own === undefined ? demand : side * own, range, inertia);
  };
  ride.drive.next = (t, board, high) => {
    const input = hands(t, board, high), legs = ask('legs', t);
    rider.standingBody.restAsk = ask('along', t) ?? 0;
    rider.standingBody.hipAsk = ask('hip', t) ?? 0;
    if (legs === undefined) mine.legs = input.compress ?? 0;
    else { delete input.crouch; if (legs > 0.005) input.compress = Math.min(1, legs); else delete input.compress; if (legs > 1.001) input.crouch = crouchFor(Math.min(1.5, legs)); }
    return input;
  };
}
