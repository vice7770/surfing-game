/** What a plan sets on one surfer alone, on a copy of the surfer at the pop-up. (Until commit ee5216c5f the settings of the search stood here too: the lifted limits, the push, the scales of the stick, the caps.) */
import { WET } from '../../../../../src/physics/turnForce';
import { HUMAN_ANKLE_DAMPING, HUMAN_ANKLE_STIFFNESS } from '../../../../../src/physics/humanBalance';
import type { Any } from './sea';

export interface Told { before?: (session: Any, since: number) => void }
export function settle(session: Any, set: Any): Told {
  const told: Told = {}, { rider } = session;
  if (!set) return told;
  if (set.quick) rider.setQuickHands(set.quick);
  // On a sea ridden with `turnForce=on`: this surfer without it, as today.
  if (set.today) rider.turnForce = undefined;
  // How softly the way into the lean ends, s (`TurnForce.softly`).
  if (set.soft !== undefined && rider.turnForce) rider.turnForce.soft = set.soft;
  // The speed the turn is worked out at, at most, m/s (`TurnForce.aimTop`); 99: at the board's own, as before.
  if (set.aimTop !== undefined && rider.turnForce) rider.turnForce.aimTop = set.aimTop;
  // What the board is taken to hold (`TurnForce.holds`): `wet` for the numbers read on the board the water climbs, or tables of one's own.
  if (set.holds !== undefined && rider.turnForce) rider.turnForce.holds = set.holds === 'wet' ? WET : set.holds;
  // The circle of the deepest lean that comes up again, m (`Holds.up`), over the hull's own.
  if (set.up !== undefined && rider.turnForce) rider.turnForce.holds = { ...rider.turnForce.holds, up: set.up };
  // The push of the legs (`TurnForce.legs`): false for none, the legs' own law, or some of its numbers.
  if (set.legs !== undefined && rider.turnForce) rider.turnForce.legs = set.legs ? { ...rider.turnForce.legs, ...set.legs } : undefined;
  // The feet press to the outside first (`outwardFirst`): `{ mm, time, exact }`.
  if (set.out && rider.turnForce) outwardFirst(rider, set.out);
  // The turn back without one part of what the test version does in it (`turnBack`).
  if (set.over && rider.turnForce) turnBack(rider, set.over);
  return told;
}

const DEG = Math.PI / 180, BEYOND = 15 * DEG, WHOLE = 50 * DEG, UPRIGHT = 10 * DEG, STICK = 0.05;
/**
 * A bench word (`turn-rail`; nothing in the game reads it): as the stick goes out for a lean more than 15 degrees past the body's own, the feet press to the outer side for `time` s, by `mm` at a lean asked 50 degrees past it and nothing at 15, and then the
 * balance has them back. Once for each way out of the stick, and only with the body within 10 degrees of upright (or already on its way in): a stick thrown across with the body still over the other side is `comeUp`'s.
 * The press is held as the ankles' rest that gives it on the deck (`predictor.held`), the ankles' own damping carried by the order, with the muscles' own lag after it: the balance itself orders 70 to 90 mm outward in the
 * first 0.15 s, and all of it goes into that damping as the body begins to lean.
 */
function outwardFirst(rider: Any, { mm, time, exact }: { mm: number; time: number; exact?: boolean }): void {
  const turn = rider.turnForce, lean = turn.lean.bind(turn), feel = turn.feel.bind(turn), held = rider.predictor.held as number[];
  let roll = 0, step = 0, side = 0, since = Number.NaN, most = 0;
  turn.feel = (tilt: number, bank: number, rail: number, speed: number, h: number): void => { roll = tilt + rail; step = h; feel(tilt, bank, rail, speed, h); };
  turn.lean = (stick: number, speed: number, length: number, asked = 0, today = 0): number | undefined => {
    const to = lean(stick, speed, length, asked, today) as number | undefined, out = Math.abs(stick) > STICK ? Math.sign(stick) : 0, bank = rider.bank.angle as number;
    if (out !== side) { side = out; since = Number.NaN; most = 0; }
    held[0] = Number.NaN;
    if (out === 0 || to === undefined) return to;
    const beyond = out * (to - bank);
    if (Number.isNaN(since)) { if (beyond <= BEYOND) return to; since = out * bank < -UPRIGHT ? time : 0; }
    if (since < time - 1e-9) {
      most = Math.max(most, Math.min(1, (beyond - BEYOND) / (WHOLE - BEYOND)));
      const turning = rider.bankSpeed / rider.legLength;
      held[0] = -(bank - roll + (HUMAN_ANKLE_DAMPING * turning + out * most * (mm / 1000) * Math.max(0, rider.legLoad)) / HUMAN_ANKLE_STIFFNESS);
      // `exact`: the muscles there at once, within the ankles' range: what the press is worth if it is really on the deck, more than a person can do.
      if (exact) rider.human.rollRest = Math.max(-0.25, Math.min(0.25, -held[0]));
      since += step;
    }
    return to;
  };
}

/**
 * A bench word (`turn-rail`; nothing in the game reads it): the turn back, once the stick has been over to the other side (`TurnForce.back`), with one part of it as in today's game.
 * `ask`: 'today', the lean asked. `plan`: 'today', the balance's plan goes on wherever the ride is and at its own pace; 'reset', it goes on where the ride is, but isn't slowed; 'go', it is slowed but never set to the ride; 'spare', 'rail' and 'feet', it is set to the ride and slowed, but not by the capture point's margin, by the rail near the water, or by what the feet can stop on a fast board.
 * `until`: the quick way over (`comeUp=across`) goes on to this lean on the new side, degrees, in place of 12. `pace`: how many times as fast the lean asked goes on that way, in place of 4; `gains`: how much of the plan's quick gains it holds, 0 to 1, in place of 1.
 * `up`: the circle of the deepest lean that comes up again, m, in the turn back alone, in place of 4.5: with the full stick, and less of it down to three quarters of the stick, where nothing is changed any more.
 */
function turnBack(rider: Any, { ask, plan, until, pace, gains, up }: { ask?: string; plan?: string; until?: number; pace?: number; gains?: number; up?: number }): void {
  const turn = rider.turnForce, planner = rider.waterBalance?.water;
  if (ask === 'today') { const lean = turn.lean.bind(turn); turn.lean = (stick: number, speed: number, length: number, asked = 0, today = 0): number | undefined => { const to = lean(stick, speed, length, asked, today) as number | undefined; return turn.back && to !== undefined ? today : to; }; }
  if (plan && planner) {
    const reference = planner.reference.bind(planner);
    let rail = planner.railNow as number | undefined, reads = 0;
    // The plan reads the rail first to be set to the ride, then twice to be slowed by the margin and the rail, then for the feet.
    Object.defineProperty(planner, 'railNow', { configurable: true, set: (v) => { rail = v; }, get: () => {
      reads += 1;
      if (!turn.back || plan === 'spare' || rail === undefined) return rail;
      if (plan === 'rail') return reads === 3 ? 0 : rail;
      return plan === 'today' || (plan === 'reset' ? reads > 1 : plan === 'feet' ? reads === 4 : reads === 1) ? undefined : rail;
    } });
    planner.reference = (speed: number, bank: number, limits: Any): Any => {
      const felt = planner.feet;
      reads = 0;
      if (plan === 'spare' && turn.back && felt.length > 0) planner.feet = [[felt[0][0], felt[0][1], 1], ...felt.slice(1)];
      try { return reference(speed, bank, limits); } finally { planner.feet = felt; }
    };
  }
  if (up !== undefined) { const lean = turn.lean.bind(turn), own = turn.holds, most = up - own.up; turn.lean = (...a: number[]): number | undefined => { turn.holds = turn.back ? { ...own, up: own.up + most * Math.max(0, Math.min(1, Math.abs(a[0]) * 4 - 3)) } : own; return lean(...a) as number | undefined; }; }
  if (pace !== undefined || gains !== undefined) {
    const step = rider.acrossStep.bind(rider);
    rider.acrossStep = (dt: number, board: Any, water: Any): void => { step(dt, board, water); if (rider.acrossTo !== 0) { rider.askedPace = pace ?? 4; rider.quickLeast = gains ?? 1; } };
  }
  if (until !== undefined) {
    const step = rider.acrossStep.bind(rider);
    let side = 0;
    rider.acrossStep = (dt: number, board: Any, water: Any): void => {
      step(dt, board, water);
      if (rider.acrossTo !== 0) side = rider.acrossTo as number;
      else if (side !== 0 && rider.phase === 'standing' && rider.snap <= 0 && rider.steer * side > STICK && side * rider.bank.angle < until * DEG) { rider.askedPace = 4; rider.quickLeast = 1; rider.acrossTo = side; }
      else side = 0;
    };
  }
}
