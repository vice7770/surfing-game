/** What a plan sets on one surfer alone, on a copy of the surfer at the pop-up. (Until commit ee5216c5f the settings of the search stood here too: the lifted limits, the push, the scales of the stick, the caps.) */
import { WET } from '../../../../../src/physics/turnForce';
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
  return told;
}
