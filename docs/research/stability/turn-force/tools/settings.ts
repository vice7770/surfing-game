/** What a plan sets on one surfer alone, on a copy of the surfer at the pop-up. */
import type { Any } from './sea';

export interface Told { before?: (session: Any, since: number) => void }
export function settle(session: Any, set: Any): Told {
  const told: Told = {}, { rider } = session;
  if (!set) return told;
  if (set.quick) rider.setQuickHands(set.quick);
  // On a sea ridden with `turnForce=on`: this surfer without it, as today.
  if (set.today) rider.turnForce = undefined;
  // The stick asks for this lean, degrees, whatever the speed and the stance.
  if (set.lift) rider.turnForce.lift = set.lift;
  // The rail bites up to this angle to the water, degrees, and not to 48.
  if (set.idle) rider.turnForce.idle = true;
  for (const k of ['over', 'power', 'tells', 'pushTime', 'pace', 'hurry', 'level', 'spare', 'railStop', 'slowOld', 'liftHeld', 'railHold', 'ahead', 'onFrom', 'capCircle', 'capAhead', 'capMost', 'capLow', 'capHigh']) if (set[k] !== undefined) rider.turnForce[k] = set[k];
  if (set.bite) rider.turnForce.bite = (set.bite * Math.PI) / 180;
  return told;
}
