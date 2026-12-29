/** What a plan sets on one surfer alone, on a copy of the surfer at the pop-up. (Until commit ee5216c5f the settings of the search stood here too: the lifted limits, the push, the scales of the stick, the caps.) */
import type { Any } from './sea';

export interface Told { before?: (session: Any, since: number) => void }
export function settle(session: Any, set: Any): Told {
  const told: Told = {}, { rider } = session;
  if (!set) return told;
  if (set.quick) rider.setQuickHands(set.quick);
  // On a sea ridden with `turnForce=on`: this surfer without it, as today.
  if (set.today) rider.turnForce = undefined;
  // How softly the way into the lean ends, degrees a second (`TurnForce.softly`).
  if (set.soft !== undefined && rider.turnForce) rider.turnForce.soft = (set.soft * Math.PI) / 180;
  return told;
}
